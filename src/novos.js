/*
 * Novidades no mapa (3.18; aba "Novidades" na 3.20.1). O navegador guarda um resumo (hash curto) de todos os ids de
 * ponto e de veículo que já viu. Quando aparece um id que não estava lá, ele é novidade e fica na aba Novidades até a
 * pessoa abrir a ficha dele (ou tocar em "Já vi todas"); depois de 30 dias sem abrir, sai sozinho.
 * Tudo fica só no aparelho. Testado em tests/leitores.test.mjs.
 *
 * Cuidados:
 * • primeira visita: nada é novo, e o que chega nos primeiros 30 minutos (bases que carregam depois) também entra
 *   como já visto;
 * • os vistos só crescem (uma base que falhou num dia não faz os pontos dela parecerem novos no outro);
 * • se a fonte trocar os ids de quase metade do mapa de uma vez, não chama isso de novo (uma leva grande de
 *   pontos novos, como 1.500 depois de dias sem publicar, continua sendo novidade).
 */
export const CHAVE_NOVOS = 'o-corre:novos:v2';
export const CHAVE_VISTOS_ANTIGA = 'o-corre:ids-vistos';
export const DIAS_NOVO = 30;
/** Versão do que fica guardado: 2 = os veículos do catálogo também contam (3.20.1). */
export const VERSAO_NOVOS = 2;
export const JANELA_INICIAL_MS = 30 * 60 * 1000;
export const MAX_VISTOS = 40000;
const DIA_MS = 864e5;

/** Resumo curto de um id (FNV-1a, 32 bits, em base 36). */
export function hashId(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(36);
}

const dataValida = s => typeof s === 'string' && !Number.isNaN(Date.parse(s));

/** Lê o estado guardado. Aceita o formato antigo (só os vistos, de antes da 3.18). Sem nada: null. */
export function lerEstado(raw, antigo = null) {
  try {
    const g = raw ? JSON.parse(raw) : null;
    if (g && typeof g === 'object' && typeof g.h === 'string' && dataValida(g.em)) {
      const novos = {};
      if (g.novos && typeof g.novos === 'object') for (const [id, q] of Object.entries(g.novos)) if (typeof id === 'string' && dataValida(q)) novos[id] = q;
      return { em: g.em, vistos: new Set(g.h ? g.h.split('.') : []), novos, versao: Number.isInteger(g.v) ? g.v : 1 };
    }
  } catch { /* estragado: tenta o antigo */ }
  try {
    const a = antigo ? JSON.parse(antigo) : null;
    if (a && typeof a.h === 'string' && a.h) return { em: dataValida(a.em) ? a.em : new Date(0).toISOString(), vistos: new Set(a.h.split('.')), novos: {}, versao: 1 };
  } catch { /* sem nada que preste */ }
  return null;
}

/** Texto para guardar no localStorage. */
export function serializar(estado) {
  return JSON.stringify({ v: VERSAO_NOVOS, em: estado.em, h: [...estado.vistos].slice(-MAX_VISTOS).join('.'), novos: estado.novos });
}

/**
 * Junta os ids de agora ao que já foi visto. Devolve o estado novo e os ids novos ainda valendo
 * (do que chegou por último para o mais antigo).
 * `silenciosos`: ids que entram como já vistos sem virar novidade (ex.: os veículos, na primeira vez que passam a contar).
 */
export function atualizarNovos(estado, ids, agora = new Date(), { silenciosos = [] } = {}) {
  const t = agora.getTime(), iso = agora.toISOString();
  if (!estado) return { estado: { em: iso, vistos: new Set(ids.map(hashId)), novos: {}, versao: VERSAO_NOVOS }, novos: [] };
  const quietos = new Set(silenciosos);
  const desconhecidos = ids.filter(id => !quietos.has(id) && !estado.vistos.has(hashId(id)));
  const inicio = t - Date.parse(estado.em) < JANELA_INICIAL_MS;
  // 3.38.1: sem o teto de 1.500 (uma leva grande de verdade, depois de dias sem publicar, era confundida com troca de ids)
  const trocouTudo = desconhecidos.length > ids.length * 0.45;
  const novos = {};
  for (const [id, q] of Object.entries(estado.novos)) if (t - Date.parse(q) < DIAS_NOVO * DIA_MS) novos[id] = q;
  if (!inicio && !trocouTudo) for (const id of desconhecidos) if (!novos[id]) novos[id] = iso;
  const vistos = new Set(estado.vistos);
  for (const id of ids) vistos.add(hashId(id));
  return { estado: { em: estado.em, vistos, novos, versao: VERSAO_NOVOS }, novos: ordenarNovos(novos) };
}

/** Ids do mais recente para o mais antigo. */
export function ordenarNovos(novos) {
  return Object.keys(novos).sort((a, b) => Date.parse(novos[b]) - Date.parse(novos[a]) || a.localeCompare(b));
}

/** 3.38.2: marca de novo, uma vez, os ids atuais cujo resumo está em `hashes` (novidades que não apareceram na aba). */
export const CHAVE_RECUPERADO = 'o-corre:novos-recuperados';
export function recuperarNovos(estado, ids, hashes, quando) {
  if (!estado) return estado;
  const alvo = new Set(hashes), novos = { ...estado.novos };
  for (const id of ids) if (!novos[id] && alvo.has(hashId(id))) novos[id] = quando;
  return { ...estado, novos };
}

/** "Já vi": tira a marca de novo de tudo (ou só dos ids passados). */
export function dispensarNovos(estado, ids = null) {
  if (!estado) return estado;
  const novos = {};
  if (ids) { const tira = new Set(ids); for (const [id, q] of Object.entries(estado.novos)) if (!tira.has(id)) novos[id] = q; }
  return { ...estado, novos };
}
