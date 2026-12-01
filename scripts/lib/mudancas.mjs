/*
 * "O que mudou nos dados": compara os pontos de hoje com os da última leitura e monta o resumo do dia.
 * Usado por scripts/resumir-mudancas.mjs (no robô, depois de baixar as bases) e pelos testes.
 *
 * Estado (scripts/estado/pontos-vistos.json): para cada fonte, os ids já vistos (só um código curto de cada id),
 * agrupados por subcategoria. Resumo (public/data/mudancas.json): os últimos dias em que algo mudou.
 */
import { hashId } from '../../src/novos.js';

export const MAX_DIAS = 30, MAX_NOVOS_DIA = 40;
/** Subcategorias "de catálogo" (não são pins do mapa): contam à parte no resumo. */
export const EXTRAS = { missao: ['missão', 'missões'], trofeu: ['troféu', 'troféus'], veiculo: ['veículo', 'veículos'] };

const str = v => (typeof v === 'string' ? v : '');
/** Strings "…" de uma linha de array gerada (JSON), na ordem. */
const textos = linha => [...linha.matchAll(/"(?:[^"\\]|\\.)*"/g)].map(m => JSON.parse(m[0]));
const bloco = (ts, nome) => (str(ts).split(`export const ${nome}`)[1] ?? '').split('\n];')[0];

/**
 * Itens de cada fonte: { fonte: [{ id, sub, t }] }. O id é o mesmo que o site usa (dá para abrir a ficha).
 * @param {{ proprios?: any; opengta6?: any; gtawiki?: any; gtadbTs?: string; wikiTs?: string; veiculos?: any }} d
 */
export function coletar(d) {
  const out = {};
  const pins = ms => (Array.isArray(ms) ? ms : [])
    .filter(m => m && typeof m.id === 'string' && typeof m.subcategory === 'string')
    .map(m => ({ id: m.id, sub: m.subcategory, t: str(m.title).slice(0, 80) || m.id }));
  if (d.proprios) out.proprios = pins(d.proprios.marcadores);
  if (d.opengta6) out.opengta6 = pins(d.opengta6.marcadores);
  if (d.gtawiki) out.gtawiki = pins(d.gtawiki.marcadores);
  if (typeof d.gtadbTs === 'string') {
    out.gtadb = bloco(d.gtadbTs, 'GTADB_BASE').split('\n').filter(l => /^\s*\["/.test(l)).map(l => {
      const [chave, sub, titulo] = textos(l);
      return chave && sub ? { id: `gd-${chave.toLowerCase()}`, sub, t: str(titulo).slice(0, 80) || chave } : null;
    }).filter(Boolean);
  }
  if (typeof d.wikiTs === 'string') {
    const missoes = bloco(d.wikiTs, 'MISSOES').split('\n').filter(l => /^\s*\["/.test(l)).map(l => textos(l)[0]).filter(Boolean);
    const trofeus = bloco(d.wikiTs, 'TROFEUS_WIKI').split('\n').filter(l => /^\s*\["/.test(l)).map(l => textos(l)[0]).filter(Boolean);
    // id sem diferença de maiúscula: "Bird In The Hand" → "Bird in the Hand" no wiki é a mesma missão (3.22.1)
    if (missoes.length) out.missoes = missoes.map(n => ({ id: `missao:${n.toLowerCase()}`, sub: 'missao', t: n.slice(0, 80) }));
    if (trofeus.length) out.trofeus = trofeus.map(n => ({ id: `trofeu:${n.toLowerCase()}`, sub: 'trofeu', t: n.slice(0, 80) }));
  }
  if (d.veiculos && Array.isArray(d.veiculos.veiculos)) {
    out.veiculos = d.veiculos.veiculos.filter(v => v && typeof v.id === 'string').map(v => ({ id: v.id, sub: 'veiculo', t: str(v.title).slice(0, 80) || v.id }));
  }
  // id repetido dentro da mesma fonte conta uma vez
  for (const k of Object.keys(out)) { const vistos = new Set(); out[k] = out[k].filter(x => !vistos.has(x.id) && vistos.add(x.id)); }
  return out;
}

/** Estado de uma fonte: { sub: "cod1 cod2 …" } (códigos em ordem, para o arquivo mudar só quando os pontos mudam). */
export function retrato(itens) {
  const porSub = {};
  for (const x of itens) (porSub[x.sub] ??= []).push(hashId(x.id));
  const out = {};
  for (const s of Object.keys(porSub).sort()) out[s] = [...new Set(porSub[s])].sort().join(' ');
  return out;
}

const codigos = r => { const m = new Map(); for (const [s, v] of Object.entries(r ?? {})) for (const h of String(v).split(' ')) if (h) m.set(h, s); return m; };

/**
 * Compara uma fonte com o estado anterior.
 * @returns {{ entraram: {id: string; sub: string; t: string}[]; sairam: Record<string, number>; suspeito: string }}
 */
export function compararFonte(antes, itens) {
  const velhos = codigos(antes), atuais = new Set(), entraram = [];
  for (const x of itens) { const h = hashId(x.id); atuais.add(h); if (!velhos.has(h)) entraram.push(x); }
  const sairam = {};
  let nSairam = 0;
  for (const [h, s] of velhos) if (!atuais.has(h)) { sairam[s] = (sairam[s] ?? 0) + 1; nSairam++; }
  // leitura quebrada (metade sumiu) ou ids trocados (mais da metade "nova"): não vira notícia
  let suspeito = '';
  if (velhos.size >= 20 && nSairam > velhos.size * 0.5) suspeito = `${nSairam} de ${velhos.size} sumiram`;
  else if (velhos.size >= 50 && entraram.length > velhos.size * 0.5) suspeito = `${entraram.length} novos de uma vez (ids trocados?)`;
  return { entraram, sairam, suspeito };
}

/** Dia no horário de Brasília (AAAA-MM-DD). */
export const diaBrasilia = (d = new Date()) => d.toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });

/**
 * Junta o resultado do dia no resumo (mesmo dia: soma). Devolve o resumo novo (não mexe no antigo).
 * @param {any} resumo mudancas.json atual (ou null)
 * @param {{ dia: string; entraram: {id: string; sub: string; t: string}[]; sairam: Record<string, number>; total: number }} hoje
 */
export function registrar(resumo, hoje) {
  const r = resumo && typeof resumo === 'object' && Array.isArray(resumo.dias)
    ? { ...resumo, dias: resumo.dias.map(d => ({ ...d, entraram: { ...d.entraram }, sairam: { ...d.sairam }, novos: [...(d.novos ?? [])] })) }
    : { app: 'gta6-leonida-mapa', tipo: 'mudancas', versao: 1, desde: hoje.dia, dias: [] };
  const nSairam = Object.values(hoje.sairam).reduce((a, b) => a + b, 0);
  if (!hoje.entraram.length && !nSairam) return r;
  let d = r.dias.find(x => x.dia === hoje.dia);
  if (!d) { d = { dia: hoje.dia, entraram: {}, sairam: {}, novos: [], total: hoje.total }; r.dias.unshift(d); }
  for (const x of hoje.entraram) d.entraram[x.sub] = (d.entraram[x.sub] ?? 0) + 1;
  for (const [s, n] of Object.entries(hoje.sairam)) d.sairam[s] = (d.sairam[s] ?? 0) + n;
  const ja = new Set(d.novos.map(x => x[0]));
  // pins do mapa primeiro (missões, troféus e veículos depois)
  const ordem = [...hoje.entraram].sort((a, b) => (a.sub in EXTRAS) - (b.sub in EXTRAS));
  for (const x of ordem) { if (d.novos.length >= MAX_NOVOS_DIA) break; if (!ja.has(x.id)) { d.novos.push([x.id, x.t, x.sub]); ja.add(x.id); } }
  d.total = hoje.total;
  r.dias.sort((a, b) => (a.dia < b.dia ? 1 : -1));
  r.dias = r.dias.slice(0, MAX_DIAS);
  return r;
}

/** Uma linha para o commit e para a release: "+12 pontos, 3 saíram · +1 missão". Vazia se nada mudou. */
export function frase(entraram, sairam) {
  const pins = entraram.filter(x => !(x.sub in EXTRAS)).length;
  const saiPins = Object.entries(sairam).filter(([s]) => !(s in EXTRAS)).reduce((a, [, n]) => a + n, 0);
  const partes = [];
  if (pins || saiPins) partes.push([pins ? `+${pins} ponto${pins > 1 ? 's' : ''}` : '', saiPins ? `${saiPins} ${saiPins > 1 ? 'saíram' : 'saiu'}` : ''].filter(Boolean).join(', '));
  for (const [s, [um, varios]] of Object.entries(EXTRAS)) {
    const e = entraram.filter(x => x.sub === s).length, sa = sairam[s] ?? 0;
    if (e) partes.push(`+${e} ${e > 1 ? varios : um}`);
    if (sa) partes.push(`−${sa} ${sa > 1 ? varios : um}`);
  }
  return partes.join(' · ');
}
