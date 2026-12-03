/*
 * Zero spoiler (3.23): nada que ligue à história do jogo chega ao site — missões (principais e secundárias),
 * capítulos, prólogo e o que acontece neles. O que só aparece (ou some) com o avanço do jogo fica só com o
 * aviso neutro "com o avanço do jogo", sem dizer quando nem por quê.
 *
 * Vale em três lugares: no robô (scripts/importar-*.mjs, que também conhece os nomes das missões), nas páginas
 * do guia (scripts/gerar-paginas.mjs) e no próprio app, como rede de segurança para qualquer base nova.
 * Os textos revisados à mão ficam em src/dados/sem-historia.js.
 */
import { TEXTOS_SEM_HISTORIA } from '../dados/sem-historia.js';

/** Palavras que ligam à história (em português, que é o que o site mostra, e em inglês, das bases). */
export const RE_HISTORIA = /\bcap[íi]tulos?\b|\bpr[óo]logo\b|\bmiss(?:ão|ões|ao|oes)\b|\bhist[óo]ria principal\b|\bantes de a hist[óo]ria\b|\bfinal da hist[óo]ria\b|\bchapters? \d|\bch\.? ?\d\b|\bprologue\b|\bepilogue\b|\bmissions?\b|\bstory ?mode\b|\bstoryline\b|\b(?:main|the) story\b|\bstrangers (?:&|and) freaks\b|\bfinal heist\b|\bheist planning\b|\b(?:his|her|their) (?:own )?death\b|\bcredits roll\b/i;
/**
 * Texto da fonte que ainda não foi traduzido nem revisado (vem marcado "texto da fonte, em inglês" ou "tradução
 * automática"): ali, frase que cita um personagem da história também sai, porque ninguém leu antes. Jason e Lucia
 * ficam (são os protagonistas e aparecem em tudo: estilos, meditação, quem pode fazer).
 */
const RE_PERSONAGENS = /\b(?:Raul|Brian|Boobie|Dre'?Quan|Real Dimez|Valentina|Donnie|Lori|Cal Hampton|Bae-Luxe|Roxy|Yasmani|Mattia|Kordell|Andrea|Karim|Bautista|Heder|DWNPLY)\b/;
const RE_NAO_REVISADO = /em ingl[êe]s\)|tradu[çc][ãa]o autom[áa]tica\)/i;
/** Ids e camadas que são a própria história (as missões): saem inteiros. */
const SUBS_HISTORIA = new Set(['principal', 'secundaria']);
/** Campos que não são texto para gente ler. */
const CHAVES_FIXAS = new Set(['id', 'ids', 'url', 'fonteUrl', 'src', 'foto', 'midia', 'tipo', 'tipoAtivacao', 'nivel', 'subcategory', 'category', 'region', 'status']);

const AVISO_DEPOIS = 'Só aparece com o avanço do jogo.';
const AVISO_ANTES = 'Some com o avanço do jogo: pegue cedo.';
const AVISO_MOMENTO = 'Só aparece em certo momento do jogo.';
/** Para os textos revisados à mão: { aviso: 'depois' | 'antes' | 'momento' | '' }. */
const AVISOS = { depois: AVISO_DEPOIS, antes: AVISO_ANTES, momento: AVISO_MOMENTO, '': '' };
const RE_ANTES = /\bmissable\b|\bduring ch(?:apter)?\.? ?\d|\b(?:só|somente|apenas) (?:no|durante o|em) cap[íi]tulo|\bat[ée] o (?:fim do )?cap[íi]tulo|\bdispon[íi]vel at[ée]\b|\binalcan[çc][áa]vel depois\b|\bdurante a fuga\b|\bonly (?:in|during) chapter|\buntil (?:the end of )?chapter|\bunreachable after\b|\bpega fogo\b/i;
const RE_DEPOIS = /\bafter (?:you )?finish(?:ing)? the (?:main )?story\b|\bonly opens after\b|\bdepois d[oa] (?:cap[íi]tulo|miss[ãa]o)|\bliberad[oa]:? (?:no |em |a partir do )?cap[íi]tulo|\ba partir do cap[íi]tulo|\bdo cap[íi]tulo \d em diante|\bcap[íi]tulo final|\bdepois de concluir a miss|\bdepois de terminar|\bafter (?:the )?(?:chapter|mission)|\bunlocked:? (?:in )?chapter|\bfrom chapter\b|\bfinal chapter of the story\b/i;

/**
 * Nomes que só o robô conhece (missões e capítulos, lidos do GTA Wiki e guardados fora do site, em
 * scripts/dados/nomes-da-historia.json): uma frase que cita uma missão pelo nome, sem a palavra "missão",
 * também sai. Só nomes com duas palavras ou mais e que não são nome de lugar (ex.: "Ocean Beach").
 * @param {string[]} nomes
 * @param {Iterable<string>} [lugares]
 */
export function compilarNomes(nomes = [], lugares = []) {
  const lug = [...lugares].filter(Boolean);
  // "Hey Arnold!" também pega "Hey Arnold." e "Hey Arnold"; apóstrofo reto e curvo valem igual
  const limpos = nomes.filter(n => typeof n === 'string').map(n => n.trim().replace(/[!?.,;:…]+$/, '').trim());
  const variantes = limpos.flatMap(n => [n, n.replace(/'/g, '’'), n.replace(/’/g, "'")]);
  const ok = [...new Set(variantes)].filter(n => n.split(/\s+/).length >= 2 && !lug.some(l => l === n || l.includes(n)));
  if (!ok.length) return null;
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?<![\\p{L}\\p{N}])(?:${ok.sort((a, b) => b.length - a.length).map(esc).join('|')})(?![\\p{L}\\p{N}])`, 'u');
}

/** Texto da fonte sem revisão: personagem da história também sai, e o nome da missão vale até em minúscula ("after unwanted attention"). */
function extraDe(texto, reNomes) {
  if (!RE_NAO_REVISADO.test(texto)) return null;
  return reNomes ? new RegExp(`${RE_PERSONAGENS.source}|${reNomes.source}`, 'iu') : RE_PERSONAGENS;
}
const temHistoria = (t, reNomes, extra = null) => RE_HISTORIA.test(t) || (!!reNomes && reNomes.test(t)) || (!!extra && extra.test(t));

const ABREV = /(?:^|\s)(?:Mr|Mrs|Ms|Dr|Sr|Sra|Srta|St|Av|Jr|Prof|n[ºo]|Nº|vs|etc)\.$/i;
/** Separa em frases sem cortar "Mr. Mangrove" ou "St. Lucia". */
function frasesDe(t) {
  const out = [];
  for (const p of t.split(/(?<=[.!?…])\s+(?=[\p{Lu}0-9"“'(¡¿$#])/u)) {
    if (out.length && ABREV.test(out[out.length - 1])) out[out.length - 1] += ` ${p}`; else out.push(p);
  }
  return out;
}
const maiuscula = s => s.replace(/^(["“'(¡¿]*)(\p{Ll})/u, (m, a, b) => a + b.toUpperCase());

/**
 * Tira de um texto o que liga à história. Vai do menor pedaço ao maior: parênteses ("(Capítulo 3)"),
 * depois trechos separados por ";", depois orações separadas por ", " ou ": " (quando sobra alguma),
 * e por fim a frase inteira.
 * @param {string} texto
 * @param {RegExp | null} [reNomes]
 */
export function tirarHistoria(texto, reNomes = null) {
  if (typeof texto !== 'string' || !texto) return texto;
  const extra = extraDe(texto, reNomes);
  if (!temHistoria(texto, reNomes, extra)) return texto;
  const marca = extra ? (texto.match(/\s*\((?:texto da fonte, em ingl[êe]s|tradu[çc][ãa]o autom[áa]tica)\)\s*$/i)?.[0] ?? '') : '';
  const t = (marca ? texto.slice(0, -marca.length) : texto).replace(/\s*\(([^()]*)\)/g, (m, dentro) => (temHistoria(dentro, reNomes, extra) ? '' : m));
  const fica = [];
  for (const f of frasesDe(t)) {
    if (!temHistoria(f, reNomes, extra)) { fica.push(f.trim()); continue; }
    const partes = [];
    for (const p of f.split(/;\s*/)) {
      if (!p.trim()) continue;
      if (!temHistoria(p, reNomes, extra)) { partes.push(p.trim()); continue; }
      // orações: "Depois do Capítulo 1, embaixo da escada: a cobra Dolores" → "embaixo da escada: a cobra Dolores"
      const oracoes = p.split(/(,\s+|:\s+)/);
      const boas = [];
      for (let i = 0; i < oracoes.length; i += 2) {
        const o = oracoes[i];
        if (o.trim() && !temHistoria(o, reNomes, extra)) boas.push([o, oracoes[i + 1] ?? '']);
      }
      if (boas.length && boas.length < Math.ceil(oracoes.length / 2)) {
        let r = boas.map(([o, sep], i) => o + (i < boas.length - 1 ? (sep || ', ') : '')).join('').trim();
        r = r.replace(/[,:]\s*$/, '');
        if (r.split(/\s+/).length >= 2) partes.push(r);
      }
    }
    if (partes.length) fica.push(partes.join('; ').trim());
  }
  let out = fica.map(maiuscula).join(' ').replace(/\s+([,.;:!?])/g, '$1').replace(/\s{2,}/g, ' ').trim();
  if (out && /[.!?…]$/.test(texto.trim()) && !/[.!?…)"”]$/.test(out)) out += '.';
  if (out && marca) out = `${/[.!?…)"”]$/.test(out) ? out : `${out}.`}${marca}`;
  return out;
}

/** O texto (antes de limpar) diz que a coisa só existe depois, ou só até, certo ponto da história? */
export function avisoDeProgresso(texto) {
  const t = String(texto || '');
  if (RE_ANTES.test(t)) return AVISO_ANTES;
  if (RE_DEPOIS.test(t)) return AVISO_DEPOIS;
  // capítulo citado sem dizer antes/depois ("precisa do cortador (Capítulo 3)", "Receptador do Capítulo 1"): libera com o avanço
  if (/\bcap[íi]tulo \d|\bchapter \d|\bch\.? ?\d\b/i.test(t)) return AVISO_DEPOIS;
  // só durante uma missão ("na mesa, na missão X"): aparece em certo momento
  if (/\b(?:na|durante a|durante uma) miss[ãa]o\b|\bduring (?:the |a )?mission\b/i.test(t)) return AVISO_MOMENTO;
  return '';
}

function limparValor(v, reNomes, chave = '') {
  if (CHAVES_FIXAS.has(chave)) return v;
  if (typeof v === 'string') return tirarHistoria(v, reNomes);
  if (Array.isArray(v)) {
    const out = [];
    for (const x of v) {
      const y = limparValor(x, reNomes, chave);
      if (y === '' || y === null || y === undefined) continue;
      if (typeof y === 'object' && !Array.isArray(y) && !Object.keys(y).length) continue;
      out.push(y);
    }
    return out;
  }
  if (v && typeof v === 'object') {
    const out = {};
    for (const [k, x] of Object.entries(v)) {
      const y = limparValor(x, reNomes, k);
      if (y === '' || y === null || y === undefined) continue;
      if (Array.isArray(y) && !y.length && Array.isArray(x) && x.length) continue; // lista que esvaziou: sai
      if (y && typeof y === 'object' && !Array.isArray(y) && !Object.keys(y).length && Object.keys(x).length) continue;
      out[k] = y;
    }
    return out;
  }
  return v;
}

/** Título: tira o parêntese com a história ("Cartazes de procurado (missão secundária)"); se sobra história, '' . */
export function tituloSemHistoria(t) {
  if (typeof t !== 'string' || !RE_HISTORIA.test(t)) return t;
  const s = t.replace(/\s*\(([^()]*)\)/g, (m, dentro) => (RE_HISTORIA.test(dentro) ? '' : m)).trim();
  return RE_HISTORIA.test(s) ? '' : s;
}

/** A própria história (missão, capítulo)? Sai inteiro. */
export function ehDaHistoria(m) {
  return !!m && (m.category === 'historia' || SUBS_HISTORIA.has(m.subcategory) || String(m.id || '').startsWith('ms-')
    || (Array.isArray(m.tags) && m.tags.includes('missao'))
    || TEXTOS_SEM_HISTORIA[m.id]?.fora === true); // ponto que é missão disfarçada (3.24): sai inteiro
}

/** Aplica o texto revisado à mão (src/dados/sem-historia.js): campo → texto novo, ou null para tirar. */
function aplicarRevisado(m) {
  const r = TEXTOS_SEM_HISTORIA[m.id];
  if (!r) return m;
  const out = structuredClone(m);
  for (const [caminho, valor] of Object.entries(r)) {
    if (caminho === 'aviso' || caminho === 'fora') continue;
    const partes = caminho.split('.');
    let alvo = out;
    for (const p of partes.slice(0, -1)) { if (!alvo[p] || typeof alvo[p] !== 'object') alvo[p] = {}; alvo = alvo[p]; }
    const ult = partes[partes.length - 1];
    if (valor === null) delete alvo[ult]; else alvo[ult] = valor;
  }
  return out;
}

/**
 * Um ponto sem nada da história: null se ele mesmo é da história (missão); senão, uma cópia com os textos
 * limpos, sem a etiqueta "historia" e, se algo só existe com o avanço do jogo, com o aviso neutro.
 * @param {any} m
 * @param {RegExp | null} [reNomes]
 */
export function semHistoriaMarcador(m, reNomes = null) {
  if (!m || ehDaHistoria(m)) return null;
  const revisado = TEXTOS_SEM_HISTORIA[m.id];
  const rev = aplicarRevisado(m);
  const cheio = rev.guia || rev.ficha || (Array.isArray(rev.howToSteps) && rev.howToSteps.length) || (Array.isArray(rev.rewards) && rev.rewards.length) || rev.requirements?.notes;
  const bruto = `${rev.title ?? ''}\n${rev.tituloOriginal ?? ''}\n${rev.description ?? ''}${cheio ? JSON.stringify([rev.guia, rev.ficha, rev.howToSteps, rev.rewards, rev.requirements]) : ''}`;
  const tags = Array.isArray(rev.tags) ? rev.tags.filter(t => t !== 'historia') : rev.tags;
  const avisoPedido = revisado && 'aviso' in revisado ? AVISOS[revisado.aviso] ?? '' : null;
  if (!temHistoria(bruto, reNomes, extraDe(bruto, reNomes)) && !avisoPedido) return Array.isArray(tags) && tags.length !== rev.tags.length ? { ...rev, tags } : rev;
  const aviso = avisoPedido ?? avisoDeProgresso(`${m.description ?? ''} ${JSON.stringify(m.ficha ?? {})} ${JSON.stringify(m.guia ?? {})}`);
  const out = { ...rev, tags };
  const titulo = tituloSemHistoria(rev.title);
  if (!titulo) return null;
  out.title = titulo;
  if (rev.tituloOriginal !== undefined) { const o = tituloSemHistoria(rev.tituloOriginal); if (o) out.tituloOriginal = o; else delete out.tituloOriginal; }
  for (const k of ['description', 'howToSteps', 'rewards', 'requirements', 'ficha', 'guia']) {
    if (rev[k] === undefined) continue;
    const v = limparValor(rev[k], reNomes, k);
    if (v === '' || v === undefined) { if (k === 'description') out.description = ''; else delete out[k]; } else out[k] = v;
  }
  delete out.chapter;
  if (out.guia?.prerequisitos) delete out.guia.prerequisitos.missao;
  if (out.ficha) delete out.ficha.contato;
  if (aviso && !`${out.description} ${JSON.stringify(out.guia?.alertas ?? [])}`.includes('avanço do jogo')) {
    if (out.guia) out.guia = { ...out.guia, alertas: [...(out.guia.alertas ?? []), aviso] };
    else out.description = `${out.description ? `${out.description.replace(/([^.!?…)"”])$/, '$1.')} ` : ''}${aviso}`;
  }
  return out;
}

/** Vários pontos de uma vez (some os da história e os "ligados" a eles). */
export function semHistoria(marcadores, reNomes = null) {
  const out = [];
  for (const m of marcadores) { const x = semHistoriaMarcador(m, reNomes); if (x) out.push(x); }
  if (out.length === marcadores.length) return out;
  const ids = new Set(out.map(m => m.id));
  for (const m of out) if (Array.isArray(m.guia?.ligados)) m.guia.ligados = m.guia.ligados.filter(l => !l || typeof l !== 'object' || !l.id || ids.has(l.id));
  return out;
}

/** Troféu da história (requisito do wiki, em inglês): capítulo, missão ou série de missões. */
export function trofeuDaHistoria(requisito) {
  const r = String(requisito || '').trim();
  return /\bchapter\b|\bmissions?\b|\bstory\b/i.test(r) || /^Complete (?!\d|an? |each |all |every |the )\p{Lu}/u.test(r);
}
