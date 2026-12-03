/*
 * GTA Town (gtatown.com): números de desempenho dos veículos e das armas, lidos das barras do próprio jogo (0 a 10).
 *
 * Licença (https://gtatown.com/licence/data, versão 1.1 de 02/12/2026): qualquer site pode mostrar os dados de graça
 * se cada página que mostra um registro tiver o texto visível "Data: GTA Town" como link normal (sem nofollow, sem
 * depender só de JavaScript, 10px ou mais) para a página daquele registro no GTA Town. Traduzir e misturar com os
 * nossos dados pode; publicar como arquivo, feed ou API à parte, não. Atualizar pelo menos a cada 30 dias (o robô
 * lê todo dia). Por isso os números entram direto na ficha de cada carro e de cada arma, com o link de cada um em
 * `dadosGtaTown`, e nenhum arquivo do GTA Town é guardado no site nem no repositório.
 *
 * Funções puras: o robô (scripts/importar-gtatown.mjs) baixa os arquivos e chama estas funções.
 */

export const FONTE_GTATOWN = {
  nome: 'GTA Town',
  site: 'https://gtatown.com',
  licenca: 'https://gtatown.com/licence/data',
  veiculos: 'https://gtatown.com/creators/data/vehicles.json',
  armas: 'https://gtatown.com/creators/data/weapons.json',
  /** o texto do link que a licença pede em cada registro */
  credito: 'Data: GTA Town',
  /** depois disso sem conseguir atualizar, os números saem do site (a licença não deixa mostrar dado velho) */
  validadeDias: 30,
};

/** Só aceita link para uma página do próprio GTA Town. */
export function urlGtaTown(u) {
  const s = typeof u === 'string' ? u.trim() : '';
  return /^https:\/\/gtatown\.com\/[\w\-/.?=&%]+$/.test(s) && !s.includes('..') ? s : '';
}

const SEM_ACENTO = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '');

/** Ano de 2 dígitos ('90 → 1990, '07 → 2007). */
const anoCheio = d => { const n = Number(d); return n <= 30 ? 2000 + n : 1900 + n; };

/**
 * Chave para comparar nomes de bases diferentes: minúsculas, sem acento, sem pontuação, com o ano por extenso no fim.
 * "'90 Willard Lasso" → "lasso 1990" (com o fabricante tirado); "Lasso (1990)" → "lasso 1990";
 * "Pegassi Dante's Vitello" → "dantes vitello"; "Cheetah '95" → "cheetah 1995".
 */
export function chaveNome(nome, fabricante = '') {
  let s = SEM_ACENTO(nome).toLowerCase().replace(/[’`´]/g, "'");
  let ano = '';
  s = s.replace(/(?:^|\s)'(\d{2})(?=\s|$)/g, (_, d) => { ano = String(anoCheio(d)); return ' '; });
  s = s.replace(/\((\d{4})\)/g, (_, d) => { ano = d; return ' '; });
  s = s.replace(/\('(\d{2})\)/g, (_, d) => { ano = String(anoCheio(d)); return ' '; });
  s = s.replace(/(?:^|\s)((?:19|20)\d{2})(?=\s|$)/g, (_, d) => { ano = d; return ' '; });
  const fab = SEM_ACENTO(fabricante).toLowerCase().trim();
  s = s.replace(/'s\b/g, 's').replace(/[^a-z0-9]+/g, ' ').trim();
  if (fab) { const f = fab.replace(/[^a-z0-9]+/g, ' ').trim(); if (f && s.startsWith(f + ' ')) s = s.slice(f.length + 1); }
  return (s + (ano ? ' ' + ano : '')).trim();
}

const num = v => { const n = typeof v === 'string' ? Number(v.replace(',', '.')) : v; return typeof n === 'number' && Number.isFinite(n) ? n : null; };
const barra = v => { const n = num(v); return n !== null && n >= 0 && n <= 10 ? Math.round(n * 10) / 10 : null; };
const pegar = (e, chaves) => { for (const k of chaves) if (e && e[k] !== undefined && e[k] !== null && e[k] !== '') return e[k]; return null; };

/** Registros do arquivo do GTA Town (aceita a lista direto ou { entries }). */
export function registrosDe(json) {
  const lista = Array.isArray(json) ? json : Array.isArray(json?.entries) ? json.entries : [];
  return lista.filter(e => e && typeof e === 'object' && typeof e.name === 'string' && urlGtaTown(e.url));
}

/** As 5 barras do veículo, como no jogo. Vazio se o GTA Town ainda não tem os números. */
export function desempenhoVeiculo(e) {
  const out = {};
  const campos = { velocidade: ['speed'], aceleracao: ['acceleration'], asfalto: ['handling', 'asphalt_handling'], offroad: ['offroad', 'off_road', 'offroad_handling'], resistencia: ['strength'] };
  for (const [id, ks] of Object.entries(campos)) { const v = barra(pegar(e, ks)); if (v !== null) out[id] = v; }
  return out;
}

/** Desempenho da arma: barras de 0 a 10 (dano, cadência, alcance), pente e preço quando o arquivo traz. */
export function desempenhoArma(e) {
  const out = {};
  const barras = { dano: ['damage'], cadencia: ['fire_rate', 'firerate', 'rate_of_fire', 'rate'], alcance: ['range'], precisao: ['accuracy'] };
  for (const [id, ks] of Object.entries(barras)) { const v = barra(pegar(e, ks)); if (v !== null) out[id] = v; }
  const pente = num(pegar(e, ['clip', 'clip_size', 'magazine', 'mag']));
  if (pente !== null && pente > 0 && pente < 10000) out.pente = Math.round(pente);
  const preco = num(pegar(e, ['price']));
  if (preco !== null && preco > 0) out.precoArma = Math.round(preco);
  return out;
}

/**
 * Índice por nome: chave com e sem o fabricante. Nome que aparece em dois registros diferentes fica de fora
 * (melhor sem número do que com o número do carro errado).
 */
export function indice(registros) {
  const m = new Map(), dup = new Set();
  const por = (k, e) => { if (!k) return; if (m.has(k) && m.get(k) !== e) dup.add(k); else m.set(k, e); };
  const semAno = k => k.replace(/ (?:19|20)\d{2}$/, '');
  for (const e of registros) {
    const a = chaveNome(e.name, e.manufacturer), b = chaveNome(e.name);
    por(a, e); por(b, e);
    if (semAno(a) !== a) por('~' + semAno(a), e); // "dominator buggy 1967" também como "~dominator buggy" (se for o único)
    por('#' + ordenada(a), e); // "turbo ruiner" e "ruiner turbo" (a ordem das palavras muda de uma base para outra)
  }
  for (const k of dup) m.delete(k);
  /** fabricantes conhecidos ("pegassi", "jack sheepe"…), para tirar do começo dos nossos nomes */
  m.fabricantes = [...new Set(registros.map(e => chaveNome(e.manufacturer || '')).filter(Boolean))].sort((a, b) => b.length - a.length);
  return m;
}

const ordenada = k => k.split(' ').filter(Boolean).sort().join(' ');
const TIPO_ARMA = / (?:heavy |compact )?(?:sniper rifle|assault rifle|rifle|pistols?|revolver|shotgun|smg|machine gun|rocket launcher)$/;

/** Acha o registro de um nome nosso (título original em inglês, de preferência). */
export function acharRegistro(idx, nome, fabricante = '', opcoes = {}) {
  if (!nome) return null;
  const direto = acharExato(idx, nome, fabricante);
  if (direto) return direto;
  // o nosso nome com uma observação entre parênteses: "Karin Cheshire Rebel (Barn Find)", "Vatra (Heavy SMG)".
  // Só vale se o que sobrou for o registro certo: num carro especial, só outro especial (o modelo comum tem outros números)
  const semObs = String(nome).replace(/\s*\((?!\d{4}\)|'\d{2}\))[^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
  const aceitar = opcoes.aceitar ?? (() => true);
  const tentativas = semObs !== nome ? [semObs] : [];
  if (opcoes.arma) { const t = chaveNome(semObs).replace(TIPO_ARMA, ''); if (t && t !== chaveNome(semObs)) tentativas.push(t); }
  for (const t of tentativas) { const r = acharExato(idx, t, fabricante); if (r && aceitar(r)) return r; }
  return null;
}
function acharExato(idx, nome, fabricante = '') {
  if (!nome) return null;
  const k = chaveNome(nome, fabricante);
  if (idx.has(k)) return idx.get(k);
  const sem = chaveNome(nome);
  if (idx.has(sem)) return idx.get(sem);
  for (const f of idx.fabricantes ?? []) if (sem.startsWith(f + ' ') && idx.has(sem.slice(f.length + 1))) return idx.get(sem.slice(f.length + 1));
  // o nosso nome sem ano ("Dominator Buggy") e o deles com ano ("'67 Vapid Dominator Buggy"), quando só existe um
  if (!/ (?:19|20)\d{2}$/.test(k) && idx.has('~' + k)) return idx.get('~' + k);
  for (const c of [k, sem, ...(idx.fabricantes ?? []).filter(f => sem.startsWith(f + ' ')).map(f => sem.slice(f.length + 1))])
    if (idx.has('#' + ordenada(c))) return idx.get('#' + ordenada(c));
  return null;
}

/**
 * Põe os números na ficha de cada item que casar. `campoNome(item)` diz por qual nome procurar (pode devolver
 * vários). Tira antes os números antigos do GTA Town, para nunca sobrar dado velho. Devolve a lista nova e quantos casaram.
 */
export function aplicar(itens, registros, { tipo, campoNome, aceitar }) {
  const idx = indice(registros), desempenho = tipo === 'arma' ? desempenhoArma : desempenhoVeiculo;
  const camposGt = tipo === 'arma' ? ['dano', 'cadencia', 'alcance', 'precisao', 'pente', 'precoArma'] : ['velocidade', 'aceleracao', 'asfalto', 'offroad', 'resistencia'];
  let casados = 0;
  const out = itens.map(it => {
    const limpo = limparGtaTown(it, camposGt);
    let reg = null;
    for (const n of [].concat(campoNome(it) || [])) { reg = acharRegistro(idx, n, it?.ficha?.fabricante, { arma: tipo === 'arma', aceitar: aceitar ? r => aceitar(it, r) : undefined }); if (reg) break; }
    if (!reg) return limpo;
    const d = desempenho(reg);
    if (!Object.keys(d).length) return limpo;
    casados++;
    return { ...limpo, ficha: { ...(limpo.ficha || {}), ...d }, dadosGtaTown: urlGtaTown(reg.url) };
  });
  return { itens: out, casados };
}

/** Tira o que veio do GTA Town (números e link), para reaplicar do zero ou quando a licença venceu. */
export function limparGtaTown(it, campos) {
  if (!it || !it.dadosGtaTown) return it;
  const { dadosGtaTown, ...resto } = it;
  if (resto.ficha) { resto.ficha = { ...resto.ficha }; for (const c of campos) delete resto.ficha[c]; }
  return resto;
}
