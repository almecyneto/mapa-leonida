/*
 * Leitura do wikitexto do GTA Wiki (gta.wiki): lista de missões, lista de
 * troféus e infobox de veículos. Funções puras, sem rede: o script que baixa
 * é scripts/importar-wiki.mjs (missões e troféus) e
 * scripts/baixar-imagens-veiculos.mjs --fichas (fichas dos veículos).
 *
 * Só fatos entram: nomes, capítulo, quem passa a missão, grau do troféu,
 * requisito curto e dados da ficha. Os resumos das missões no wiki são texto
 * dos editores e ficam fora.
 */

/** [[Página|Rótulo]] -> Rótulo, [[Página]] -> Página, {{Small|x}} -> x, demais predefinições somem. */
export function textoLimpo(s) {
  return String(s)
    .replace(/\[\[(?:File|Image|Arquivo):[^\]]*\]\]/gi, '')
    .replace(/\[\[([^\]|]+)\|([^\]]*)\]\]/g, '$2')
    .replace(/\[\[([^\]]+)\]\]/g, '$1')
    .replace(/\[https?:\/\/\S+\s+([^\]]+)\]/g, '$1')
    .replace(/\{\{(?:WP|Small)\|(?:[^{}|]*\|)?([^{}]*)\}\}/gi, '$1')
    .replace(/\{\{G\}\}/g, '')
    .replace(/\{\{[^{}]*\}\}/g, '')
    .replace(/'''?/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ').trim();
}

/** Primeiro link que não é arquivo: { pagina, rotulo }. */
export function primeiroLink(s) {
  for (const m of String(s).matchAll(/\[\[([^\]|]+)(?:\|([^\]]*))?\]\]/g)) {
    const pagina = m[1].trim();
    if (/^(File|Image|Arquivo|Category|Categoria):/i.test(pagina) || pagina.startsWith(':')) continue;
    return { pagina, rotulo: textoLimpo(m[2] ?? pagina) };
  }
  return null;
}

/** Títulos de seção (== ==, === ===, ==== ====), com ou sem quebras de linha no texto. */
function secoes(txt) {
  const re = /(^|\n|\s)(={2,4})(?!=)\s*([^=\n]+?)\s*\2(?!=)/g, out = [];
  let m, ultimo = null;
  while ((m = re.exec(txt))) {
    if (ultimo) ultimo.corpo = txt.slice(ultimo.fim, m.index);
    ultimo = { nivel: m[2].length, titulo: m[3], fim: m.index + m[0].length, corpo: '' };
    out.push(ultimo);
  }
  if (ultimo) ultimo.corpo = txt.slice(ultimo.fim);
  return out;
}
/** Linhas das tabelas ({| ... |}) de um trecho. */
function linhasDeTabela(trecho) {
  const out = [];
  for (const t of trecho.matchAll(/\{\|([\s\S]*?)(?:^|\n|\s)\|\}/g)) for (const l of t[1].split(/(?:^|\n|\s)\|-+/)) out.push(l);
  return out;
}

/**
 * Lista de missões ("Missions in GTA VI").
 * Saída: { nome, pagina, capitulo (0 = prólogo, 1–5; -1 = secundária), capituloNome, contato, opcional }
 */
export function lerMissoes(wikitexto) {
  const out = [], capNomes = {};
  let capitulo = null, capNome = '', contato = '', dentro = false;
  for (const s of secoes(wikitexto)) {
    const titulo = textoLimpo(s.titulo);
    if (s.nivel === 2) {
      contato = '';
      const cap = titulo.match(/^Chapter\s+(\d+)\s*:\s*(.+)$/i);
      if (/^Prologue$/i.test(titulo)) { capitulo = 0; capNome = 'Prologue'; dentro = true; }
      else if (cap) { capitulo = Number(cap[1]); capNome = cap[2].trim(); capNomes[capitulo] = capNome; dentro = true; }
      else if (/^Side Missions?$/i.test(titulo)) { capitulo = -1; capNome = ''; dentro = true; }
      else dentro = false; // Previewed Missions, References, Navigation…
    } else if (dentro) {
      // nível 3 = contato da história; em secundárias, nível 3 = grupo (Strangers and Freaks) e nível 4 = contato
      if (capitulo === -1 && s.nivel === 3) contato = '';
      else contato = titulo;
    }
    if (!dentro) continue;
    for (const linha of linhasDeTabela(s.corpo)) {
      const l = primeiroLink(linha);
      if (!l) continue;
      const opcional = /\{\{Small\|\(?Optional\)?\}\}|\(Optional\)/i.test(linha.slice(0, linha.indexOf('{{Quote') >= 0 ? linha.indexOf('{{Quote') : undefined));
      out.push({ nome: l.rotulo, pagina: l.pagina, capitulo, capituloNome: capNome, contato, opcional });
    }
  }
  return { missoes: out, capitulos: capNomes };
}

/**
 * Lista de troféus ("Achievements and Trophies in GTA VI").
 * Saída: { nome, pagina, grau (platinum|gold|silver|bronze), gamerscore, requisito }
 */
export function lerTrofeus(wikitexto) {
  const out = [];
  for (const linha of linhasDeTabela(wikitexto)) {
    const grau = linha.match(/\{\{Trophy\|(\w+)\}\}/i);
    const l = primeiroLink(linha);
    if (!grau || !l) continue;
    const gs = linha.match(/\|\s*(\d+)\s*\{\{G\}\}/);
    const fimGrau = linha.indexOf(grau[0]) + grau[0].length;
    const requisito = textoLimpo(linha.slice(fimGrau).replace(/^\s*\n?\|/, ''));
    out.push({ nome: l.rotulo, pagina: l.pagina, grau: grau[1].toLowerCase(), gamerscore: gs ? Number(gs[1]) : 0, requisito });
  }
  return out;
}

/* ---------------------------- infobox de veículo ---------------------------- */

/** Bloco {{Infobox vehicle ...}} com chaves balanceadas. */
function blocoInfobox(txt) {
  const i = txt.search(/\{\{\s*Infobox[ _]vehicle/i);
  if (i < 0) return '';
  let n = 0;
  for (let k = i; k < txt.length - 1; k++) {
    if (txt[k] === '{' && txt[k + 1] === '{') { n++; k++; } else if (txt[k] === '}' && txt[k + 1] === '}') { n--; k++; if (!n) return txt.slice(i + 2, k - 1); }
  }
  return '';
}
/** Parâmetros de primeiro nível (| chave = valor), respeitando {{ }} e [[ ]] dentro dos valores. */
export function parametros(bloco) {
  const out = {}, partes = [];
  let nivel = 0, atual = '';
  for (let k = 0; k < bloco.length; k++) {
    const d = bloco.slice(k, k + 2);
    if (d === '{{' || d === '[[') { nivel++; atual += d; k++; continue; }
    if (d === '}}' || d === ']]') { nivel--; atual += d; k++; continue; }
    if (bloco[k] === '|' && nivel === 0) { partes.push(atual); atual = ''; continue; }
    atual += bloco[k];
  }
  partes.push(atual);
  for (const p of partes.slice(1)) {
    const i = p.indexOf('=');
    if (i > 0) out[p.slice(0, i).trim().toLowerCase()] = p.slice(i + 1).trim();
  }
  return out;
}
/** Valor que vale para o GTA VI: a entrada marcada "GTA VI"; sem marcas de jogo, o valor inteiro. */
function valorDoVI(v) {
  if (!v) return '';
  const entradas = v.split(/\n\s*\*|^\s*\*|<br\s*\/?>/i).map(x => x.trim()).filter(Boolean);
  const marca = e => (e.match(/\{\{Small\|\(?\s*(?:''|")?([^)'"}]+)/i)?.[1] ?? '').trim();
  const doVI = entradas.find(e => /GTA VI\b|Grand Theft Auto VI\b|\{\{VI\}\}/.test(marca(e) || e.match(/\(''([^']+)''\)/)?.[1] || ''));
  if (doVI) return doVI;
  const comMarcaDeJogo = entradas.some(e => /GTA|Grand Theft Auto|\{\{(?:O|V|IV|SA|VC|III|TLAD|TBoGT|LCS|VCS|CW|VI)\}\}/.test(marca(e) || ''));
  return comMarcaDeJogo ? '' : v;
}
const CARROCERIA = {
  'coupe': 'cupê', 'sedan': 'sedã', 'convertible': 'conversível', 'roadster': 'roadster', 'hatchback': 'hatch', 'station wagon': 'perua',
  'pickup truck': 'picape', 'pickup': 'picape', 'suv': 'SUV', 'van': 'van', 'minivan': 'minivan', 'motorcycle': 'moto', 'dirt bike': 'moto de trilha',
  'chopper': 'chopper', 'scooter': 'scooter', 'bicycle': 'bicicleta', 'truck': 'caminhão', 'bus': 'ônibus', 'limousine': 'limusine', 'targa': 'targa',
  'shooting brake': 'shooting brake', 'fastback': 'fastback', 'liftback': 'liftback', 'crossover': 'crossover', 'speedboat': 'lancha', 'yacht': 'iate',
  'jet ski': 'jet ski', 'airboat': 'aerobarco', 'helicopter': 'helicóptero', 'aircraft': 'avião', 'tank': 'tanque',
};
function carroceriaPt(t) {
  let s = textoLimpo(t).replace(/\(.*?\)/g, '').trim();
  if (!s) return '';
  const portas = s.match(/(\d)-door/i)?.[1];
  s = s.replace(/\d-door\s*/i, '').trim().toLowerCase();
  const pt = CARROCERIA[s] ?? Object.entries(CARROCERIA).find(([en]) => s.endsWith(en))?.[1] ?? s;
  return portas ? `${pt} de ${portas} portas` : pt;
}
/**
 * Ficha de um veículo do GTA VI a partir do wikitexto da página.
 * Só entram valores que valem para o GTA VI (fabricante, lugares, carroceria, era, preço).
 * Desempenho fica de fora: o wiki só tem números do GTA Online/GTA V.
 */
export function fichaDoInfobox(wikitexto) {
  const p = parametros(blocoInfobox(wikitexto));
  if (!Object.keys(p).length) return {};
  const soVI = /\{\{games\|[^}]*\bVI=y[^}]*\}\}/i.test(p.games ?? '') && !/\b(?:O|V|IV|SA|VC|III|LCS|VCS|CW|TLAD|TBoGT)=/.test((p.games ?? '').replace(/\bVI=/, ''));
  const ficha = {};
  const fab = textoLimpo(valorDoVI(p.manufacturer).replace(/\{\{Small\|[^}]*\}\}/gi, ''));
  if (fab && !/unknown|none|n\/a/i.test(fab) && fab.length <= 40) ficha.fabricante = fab;
  const lug = textoLimpo(valorDoVI(p.capacity)).match(/\d+/)?.[0];
  if (lug && Number(lug) > 0 && Number(lug) <= 60) ficha.lugares = Number(lug);
  const car = carroceriaPt(valorDoVI(p.body_style));
  if (car && car.length <= 40) ficha.estilo = car;
  const era = textoLimpo(valorDoVI(p.make_year));
  if (era && era.length <= 20) ficha.era = era;
  // preço: só com marca de GTA VI ou em página só do GTA VI
  const precoBruto = p.price ? (valorDoVI(p.price) && (/GTA VI/.test(p.price) || soVI) ? valorDoVI(p.price) : '') : '';
  const preco = textoLimpo(precoBruto.replace(/\{\{Small\|[^}]*\}\}/gi, '')).match(/\$\s?[\d,.]+/)?.[0];
  if (preco) { const n = Number(preco.replace(/[^\d]/g, '')); if (n > 0) ficha.preco = n; }
  return ficha;
}

/* ------------------------ totais dos colecionáveis ------------------------ */
/**
 * Infobox de um colecionável do GTA VI ({{Infobox gameplay | total = N}}) e o texto da página.
 * Saída: { total, para100?, itens? } ou null quando a página não é do GTA VI.
 *   para100: "100 of the 125 ... must be destroyed for 100% Completion"
 *   itens:   "a total of 5 collectibles have to be found" (quando o que se procura não é o que o total conta)
 */
export function lerTotalColecionavel(wikitexto) {
  const t = String(wikitexto);
  const ib = t.match(/\{\{\s*Infobox gameplay([\s\S]*?)\n\}\}/i)?.[1] ?? '';
  if (!/\bVI=y\b/.test(ib)) return null;
  const total = Number(ib.match(/\|\s*total\s*=\s*([\d,.]+)/i)?.[1]?.replace(/[,.]/g, '') || 0);
  if (!total) return null;
  const out = { total };
  const p = t.match(/(\d[\d,]*) of the (\d[\d,]*)\b[^.]{0,80}?(?:must|need|required)[^.]{0,60}100%/i);
  if (p && Number(p[2].replace(/,/g, '')) === total) out.para100 = Number(p[1].replace(/,/g, ''));
  const it = t.match(/a total of (\d+) collectibles (?:have|has|need) to be found/i);
  if (it) out.itens = Number(it[1]);
  return out;
}

/* ------------------- pins do mapa do wiki ({{LeonidaDayMap}}) ------------------- */
/**
 * O GTA Wiki marca posições com {{LeonidaDayMap|x:-682, y:1204, title:...|...}}, no mesmo sistema de
 * coordenadas do jogo usado pelo gtadb. Converte para o mapa do site (1000 × 1396) com a mesma conta dos blocos.
 */
export function paraMundo(x, y) {
  const p0x = (Number(x) + 16384) / 32, p0y = (16384 - Number(y)) / 32;
  return [Math.round(((p0x - 175.4749) / 0.447038) * 10) / 10, Math.round(((p0y - 174.9066) / 0.446994) * 10) / 10];
}
/** Chamadas {{LeonidaDayMap ...}} com o conteúdo entre as chaves e a posição no texto. */
function chamadasMapa(txt) {
  const out = [], re = /\{\{\s*LeonidaDayMap\b/gi;
  let m;
  while ((m = re.exec(txt))) {
    let n = 0, k = m.index;
    for (; k < txt.length - 1; k++) {
      if (txt[k] === '{' && txt[k + 1] === '{') { n++; k++; } else if (txt[k] === '}' && txt[k + 1] === '}') { n--; k++; if (!n) break; }
    }
    out.push({ ini: m.index, corpo: txt.slice(m.index + 2, k - 1) });
    re.lastIndex = k;
  }
  return out;
}
/** Um ponto "x:.., y:.., title:.., description:.., cat:.., type:.." (mesma leitura do Module:MapExtension do wiki). */
function lerPonto(s) {
  const chaves = ['type', 'x', 'y', 'cat', 'title', 'description'], achados = [];
  for (const c of chaves) { let i = 0; for (;;) { const p = s.indexOf(c + ':', i); if (p < 0) break; if (p === 0 || /[\s,|]/.test(s[p - 1])) achados.push({ p, c }); i = p + c.length + 1; } }
  achados.sort((a, b) => a.p - b.p);
  const campos = {};
  achados.forEach((a, i) => { const v = s.slice(a.p + a.c.length + 1, achados[i + 1]?.p ?? s.length).replace(/^\s*,?\s*|\s*,?\s*$/g, ''); if (!(a.c in campos)) campos[a.c] = v; });
  return campos;
}
/**
 * Todos os pins de uma página, com o contexto para classificar: título do ponto, linha da tabela
 * onde a chamada está (nome em negrito ou primeiro link) e a seção (=== ===) em que está.
 * Saída: { x, y, mundo:[wx,wy], titulo, linha, secao, guardar:{nome,categoria}|null }
 */
export function lerPinsLeonida(wikitexto) {
  const txt = String(wikitexto), out = [];
  const titulos = [...txt.matchAll(/(^|\n)(={2,4})\s*([^=\n]+?)\s*\2(?=\s*\n|$)/g)].map(m => ({ i: m.index, t: textoLimpo(m[3]) }));
  for (const ch of chamadasMapa(txt)) {
    const params = parametros('X' + ch.corpo.replace(/^\s*LeonidaDayMap/i, '')); // nomeados (store, name, category, width…)
    const crus = [], partes = [];
    let nivel = 0, atual = '';
    for (let k = 0; k < ch.corpo.length; k++) {
      const d = ch.corpo.slice(k, k + 2);
      if (d === '{{' || d === '[[') { nivel++; atual += d; k++; continue; }
      if (d === '}}' || d === ']]') { nivel--; atual += d; k++; continue; }
      if (ch.corpo[k] === '|' && nivel === 0) { partes.push(atual); atual = ''; continue; }
      atual += ch.corpo[k];
    }
    partes.push(atual);
    for (const p of partes.slice(1)) if (/(^|[\s,])x:/.test(p) && /(^|[\s,])y:/.test(p) && !/^\s*\w+\s*=/.test(p)) crus.push(p);
    // contexto: linha da tabela onde a chamada está
    const iniLinha = Math.max(txt.lastIndexOf('\n|-', ch.ini), txt.lastIndexOf('{|', ch.ini));
    const linhaTxt = iniLinha >= 0 && ch.ini - iniLinha < 2000 ? txt.slice(iniLinha, ch.ini) : '';
    const negrito = linhaTxt.match(/'''\s*\[\[([^\]|]+)(?:\|([^\]]*))?\]\]\s*'''/);
    const linkLinha = negrito ? textoLimpo(negrito[2] ?? negrito[1]) : (() => {
      const ls = [...linhaTxt.matchAll(/\[\[([^\]|]+)(?:\|([^\]]*))?\]\]/g)].filter(l => !/^(File|Image|Arquivo|Category):/i.test(l[1])).map(l => textoLimpo(l[2] ?? l[1]));
      return ls.length ? ls.join(' - ') : '';
    })();
    const secao = [...titulos].reverse().find(t => t.i < ch.ini)?.t ?? '';
    for (const c of crus) {
      const pt = lerPonto(c);
      if (pt.type && /polygon|polyline|rect/i.test(pt.type)) continue;
      const x = Number(pt.x), y = Number(pt.y);
      if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
      out.push({
        x, y, mundo: paraMundo(x, y), titulo: pt.title ? textoLimpo(pt.title) : '', descricao: pt.description ? textoLimpo(pt.description) : '',
        linha: linkLinha, secao, guardar: /^yes$/i.test(params.store ?? '') ? { nome: textoLimpo(params.name ?? ''), categoria: (params.category ?? '').trim() } : null,
      });
    }
  }
  return out;
}

/* ---------------------------- local das missões ---------------------------- */

/** Bloco {{Infobox gameplay ...}} com chaves balanceadas. */
function blocoGameplay(txt) {
  const i = txt.search(/\{\{\s*Infobox[ _]gameplay/i);
  if (i < 0) return '';
  let n = 0;
  for (let k = i; k < txt.length - 1; k++) {
    if (txt[k] === '{' && txt[k + 1] === '{') { n++; k++; } else if (txt[k] === '}' && txt[k + 1] === '}') { n--; k++; if (!n) return txt.slice(i + 2, k - 1); }
  }
  return '';
}
/** Nomes de lugar de um trecho: links ([[Página|Rótulo]] -> Rótulo sem "(business)") e {{Location|vi-hamlet}} -> Hamlet. */
function lugaresDoTrecho(s) {
  const out = [];
  const re = /\[\[([^\]|]+)(?:\|([^\]]*))?\]\]([’']s)?(\s+(?:house|trailer|apartment|home|place|garage|office|shop|store|bar))?|\{\{\s*Location\s*\|\s*vi-([a-z0-9-]+)[^}]*\}\}/gi;
  for (const m of String(s).matchAll(re)) {
    if (m[5]) { out.push(m[5].split('-').map(w => w[0].toUpperCase() + w.slice(1)).join(' ')); continue; }
    const pagina = m[1].trim();
    if (/^(File|Image|Arquivo|Category|Categoria):/i.test(pagina)) continue;
    let nome = textoLimpo(m[2] ?? pagina).replace(/\s*\((business|GTA VI|HD Universe|location|mission)\)$/i, '').trim();
    if (m[4]) nome = `${nome.replace(/[’']s$/i, '')}'s ${m[4].trim()}`; // "[[Mandy|Mandy's]] house" -> "Mandy's house"
    if (nome && !out.includes(nome)) out.push(nome);
  }
  return out;
}
/**
 * Onde a missão acontece, pelo infobox ("|location = [[Starlet Motel]], [[Kelly County]]"). Com vários lugares,
 * vale o marcado "(start)", senão o primeiro. Sem infobox, a frase de abertura ("from the [[Fleeca]] branch in
 * [[Key Lento]]", "arrives at [[Mandy|Mandy's]] house"). Saída: nomes, do lugar mais exato para a região.
 */
export function lerLocalMissao(wikitexto) {
  const t = String(wikitexto), ib = parametros(blocoGameplay(t));
  const loc = String(ib.location ?? '').trim();
  if (loc) {
    const itens = loc.split(/\n\s*\*|^\s*\*/).map(x => x.trim()).filter(Boolean);
    const escolhido = itens.find(x => /\(start\)/i.test(textoLimpo(x))) ?? itens[0];
    const nomes = lugaresDoTrecho(escolhido);
    if (nomes.length) return nomes;
  }
  // frase de abertura (depois do infobox): primeira frase com "from/at/in/inside/enters" seguida de link
  const resto = t.slice(t.search(/\n'''/) >= 0 ? t.search(/\n'''/) : 0);
  const frase = resto.match(/\b(?:from|at|in|inside|enters|outside|takes place at)\s+(?:the\s+|an?\s+|his\s+|her\s+|their\s+)?(?:[a-z]+\s+){0,4}?(\[\[[^\]]+\]\][^.\n]*)/i);
  return frase ? lugaresDoTrecho(frase[1]).filter(n => !/^(Jason|Lucia)\b/.test(n)) : [];
}
