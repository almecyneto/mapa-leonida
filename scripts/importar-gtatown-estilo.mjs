#!/usr/bin/env node
/*
 * Looks (roupas) e tatuagens do GTA Town (gtatown.com), com autorização escrita do dono do site
 * (resumo em docs/licencas/gtatown.md). Só dados: nenhuma imagem é baixada (as fotos dos looks são de
 * criadores do YouTube e de jogadores, não do GTA Town).
 *
 *   node scripts/importar-gtatown-estilo.mjs               lê tudo (≈ 975 páginas, 1 por segundo: ~17 min)
 *   node scripts/importar-gtatown-estilo.mjs --limite=20   só os 20 primeiros looks (para testar)
 *   node scripts/importar-gtatown-estilo.mjs --sem-tatuagens | --sem-looks
 *   node scripts/importar-gtatown-estilo.mjs --reprocessar  sem rede: refaz ids, nomes corrigidos, a tradução e o índice
 *                                                           a partir dos arquivos já gravados
 *
 * Looks: só ficam os que têm imagem autorizada (public/data/gtatown/imagens-looks.json, ver src/fontes/imagens-looks.js)
 * e saem em português pelo dicionário feito à mão scripts/dados/gtatown-looks-pt.json (o inglês fica em nomeOriginal e
 * corOriginal). Atenção: o --reprocessar tira de vez do looks.json os looks sem imagem; para trazer de volta um look que
 * ganhou imagem, rode a leitura completa.
 *
 * Grava (pasta própria: apagar public/data/gtatown/ tira tudo, se o GTA Town revogar):
 *   public/data/gtatown/looks.json       um look por linha (id = slug da página do look)
 *   public/data/gtatown/tatuagens.json   uma tatuagem por linha (id = nome + zona + personagens)
 *   public/data/gtatown/indice.json      lojas e estúdios com quantas peças/tatuagens (a ficha dos pins lê só este)
 *
 * Os ajustes (ids, nomes de estúdio que vêm como slug, zona em português) ficam em src/fontes/gtatown-estilo.js.
 *
 * De onde vem cada coisa (o site não tem JSON dos looks; é HTML gerado pelo Astro):
 *   • /style/outfits/all           a lista dos 968 looks (links);
 *   • /style/outfits/<slug>-<id5>  cada look: nome, personagem, estilos, peças ("Shop the look") e vídeo;
 *   • /style/clothes               todas as peças do catálogo com a marca (data-brand) de cada uma;
 *   • /style/brands, /style/stores nome de cada marca e de cada loja (para a marca e o link da loja);
 *   • /appearance/tattoos          as 726 tatuagens numa página só (não têm página própria).
 *
 * Zero spoiler: nomes e textos passam pelo filtro de src/fontes/sem-historia.js (palavras da história, nomes
 * das missões de scripts/dados/nomes-da-historia.json e personagens da história). Look ou tatuagem cujo NOME
 * cita a história sai inteiro; condição de tatuagem que cita a história vira o aviso neutro.
 *
 * Se o site pedir login, mostrar captcha ou bloquear (403, 429 repetido), o script para sem gravar nada.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tirarHistoria, compilarNomes, avisoDeProgresso, RE_HISTORIA } from '../src/fontes/sem-historia.js';
import { ajustarLook, ajustarTatuagem, indiceDe, nomeDaZona, validarGtaTown, semVideoBloqueado, soYoutubersPermitidos, soComImagem, traduzirLook } from '../src/fontes/gtatown-estilo.js';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const PASTA = join(RAIZ, 'public', 'data', 'gtatown');
const SITE = 'https://gtatown.com';
const UA = `MapaLeonidaBot/1.0 (fan map, non-commercial; +https://www.onzeinicial.com.br/mapa-gta6/) node/${process.versions.node}`;
const arg = (nome, padrao) => {
  const a = process.argv.find(x => x === `--${nome}` || x.startsWith(`--${nome}=`));
  return a === undefined ? padrao : a.includes('=') ? a.slice(a.indexOf('=') + 1) : true;
};
const LIMITE = Number(arg('limite', 0)) || 0;
const CABECALHO = {
  fonte: 'gtatown',
  credito: 'Data and content provided by GTA Town – https://gtatown.com',
  licenca: 'docs/licencas/gtatown.md',
  site: SITE,
  idioma: 'en',
};

/* ---------- rede: 1 requisição por segundo, no máximo ---------- */
class Bloqueado extends Error {}
let ultima = 0;
const esperar = ms => new Promise(r => setTimeout(r, ms));
async function pagina(caminho) {
  const url = caminho.startsWith('http') ? caminho : SITE + caminho;
  for (let tentativa = 1; ; tentativa++) {
    const falta = ultima + 1000 - Date.now();
    if (falta > 0) await esperar(falta);
    ultima = Date.now();
    let r;
    try {
      r = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'text/html' }, redirect: 'follow', signal: AbortSignal.timeout(30000) });
    } catch (e) {
      if (tentativa >= 4) throw new Error(`${url}: ${e.message}`);
      await esperar(5000 * tentativa); continue;
    }
    if (r.status === 429) {
      console.warn(`429 em ${url} (tentativa ${tentativa})`);
      if (tentativa >= 3) throw new Bloqueado(`429 repetido em ${url}: o GTA Town pediu para ir mais devagar`);
      await esperar(Number(r.headers.get('retry-after')) * 1000 || 30000 * tentativa); continue;
    }
    if (r.status === 401 || r.status === 403) throw new Bloqueado(`HTTP ${r.status} em ${url} (login ou bloqueio)`);
    if (r.status >= 500 && tentativa < 4) { await esperar(5000 * tentativa); continue; }
    if (!r.ok) throw new Error(`HTTP ${r.status} em ${url}`);
    const html = await r.text();
    if (/cf-challenge|challenge-platform|captcha|turnstile/i.test(html.slice(0, 20000)) && !/<main id="main"/.test(html)) {
      throw new Bloqueado(`captcha ou desafio em ${url}`);
    }
    if (new URL(r.url).pathname.startsWith('/login') || new URL(r.url).pathname.startsWith('/signin')) throw new Bloqueado(`o site pediu login em ${url}`);
    return html;
  }
}

/* ---------- HTML ---------- */
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const txt = s => String(s ?? '')
  .replace(/<[^>]+>/g, '')
  .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : ENT[e.toLowerCase()] ?? m)
  .replace(/\s+/g, ' ').trim();
const attr = (tag, nome) => { const m = tag.match(new RegExp(`\\s${nome}="([^"]*)"`)); return m ? txt(m[1]) : null; };
/** O conteúdo de <main id="main"> sem scripts, svgs e atributos do Astro. Os <template> ficam: as listas longas
 * (peças do catálogo, tatuagens) e as lojas de cada look ("Where to buy it") vêm dentro deles. */
function principal(html) {
  const i = html.indexOf('<main id="main"');
  const j = html.indexOf('</main>', i);
  if (i < 0) throw new Error('página sem <main id="main"> (o layout do GTA Town mudou?)');
  return html.slice(i, j < 0 ? undefined : j)
    .replace(/<script[\s\S]*?<\/script>/g, '')
    .replace(/<svg[\s\S]*?<\/svg>/g, '')
    .replace(/ data-astro-cid-[a-z0-9]+(?:="true")?/g, '');
}
const preco = s => { const m = String(s ?? '').replace(/,/g, '').match(/\$\s?(\d+(?:\.\d+)?)/); return m ? Number(m[1]) : null; };
const iniciais = s => s.replace(/\b\p{Ll}/gu, c => c.toUpperCase());

/* ---------- filtro de spoiler ---------- */
let nomesHistoria = [];
try { nomesHistoria = JSON.parse(readFileSync(join(RAIZ, 'scripts', 'dados', 'nomes-da-historia.json'), 'utf8')).nomes ?? []; } catch { console.warn('sem scripts/dados/nomes-da-historia.json: o filtro usa só as palavras da história'); }
const RE_NOMES = compilarNomes(nomesHistoria);
const MARCA = ' (texto da fonte, em inglês)';
/**
 * Texto sem a história: 1) palavras da história e nomes das missões (do jeito que estão escritos); 2) personagens
 * da história, que o filtro só procura em texto ainda não revisado (por isso a marca, tirada depois).
 */
function limpar(t) {
  if (typeof t !== 'string' || !t) return t;
  const a = tirarHistoria(t, RE_NOMES);
  if (!a) return '';
  const b = tirarHistoria(a + MARCA, null);
  return b.endsWith(MARCA) ? b.slice(0, -MARCA.length) : b.replace(/\s*\(texto da fonte, em ingl[êe]s\)\s*$/i, '');
}
const cita = t => typeof t === 'string' && !!t && limpar(t) !== t;
const cortados = { looks: [], tatuagens: [], textosLimpos: [] };

/* ---------- catálogo: marcas, lojas e a marca de cada peça ---------- */
function mapaDeLinks(html, prefixo) {
  const m = new Map();
  for (const x of principal(html).matchAll(new RegExp(`<a [^>]*href="${prefixo}([a-z0-9-]+)"[^>]*>([\\s\\S]*?)</a>`, 'g'))) {
    const nome = txt(x[2]);
    if (nome && !m.has(x[1])) m.set(x[1], nome);
  }
  return m;
}
async function catalogo() {
  const marcas = mapaDeLinks(await pagina('/style/brands'), '/style/brands/');
  const lojas = mapaDeLinks(await pagina('/style/stores'), '/style/stores/');
  const lojaPorNome = new Map([...lojas].map(([slug, nome]) => [nome.toLowerCase(), slug]));
  const marcaDaPeca = new Map(), lojasDaPeca = new Map();
  for (const li of principal(await pagina('/style/clothes')).matchAll(/<li data-owned[^>]*>[\s\S]*?<\/li>/g)) {
    const tag = li[0].slice(0, li[0].indexOf('>') + 1);
    const href = li[0].match(/href="\/style\/clothes\/([a-z0-9-]+)"/);
    const marca = attr(tag, 'data-brand');
    if (href && marca) marcaDaPeca.set(href[1], marca.split(/\s+/)[0]);
    const em = (attr(tag, 'data-at') ?? '').split(/\s+/).filter(Boolean);
    if (href && em.length) lojasDaPeca.set(href[1], em);
  }
  console.log(`catálogo: ${marcas.size} marcas, ${lojas.size} lojas, ${marcaDaPeca.size} peças com marca, ${lojasDaPeca.size} com lojas`);
  return { marcas, lojas, lojaPorNome, marcaDaPeca, lojasDaPeca };
}

/* ---------- looks ---------- */
async function listaDeLooks() {
  const h = principal(await pagina('/style/outfits/all'));
  const slugs = [...new Set([...h.matchAll(/href="\/style\/outfits\/([a-z0-9-]+-[0-9a-f]{5})"/g)].map(m => m[1]))];
  if (!slugs.length) throw new Error('/style/outfits/all sem looks (o layout mudou?)');
  return slugs;
}

function pecaDe(li, cat) {
  const rn = li.match(/<(a|span) class="sty-rn"(?: href="([^"]*)")?>([\s\S]*?)<\/\1>/);
  const nome = rn ? txt(rn[3]) : '';
  const meta = txt(li.match(/<span class="t-meta">([\s\S]*?)<\/span>\s*<\/span>/)?.[1] ?? li.match(/<span class="t-meta">([\s\S]*?)<\/span>/)?.[1] ?? '');
  const partes = meta.split(' · ').map(s => s.trim()).filter(Boolean);
  const via = li.match(/data-via="([^"]*)"/)?.[1] ?? null;
  const fim = li.match(/<span class="sty-end">([\s\S]*?)<\/span>\s*(?:<span class="sty-own-gap|<button|$)/)?.[1] ?? '';
  const valor = preco(txt(fim));
  const href = rn?.[2] && rn[2].startsWith('/style/clothes/') ? rn[2] : null;
  if (!href) {
    // "Not identified yet" (sem cor) ou "black · Not in our catalog yet" (descrita, mas fora do catálogo)
    const cor = partes.length > 1 ? partes[0] : null;
    return { nome, cor, marca: null, loja: null, lojaUrl: null, lojas: [], preco: valor, url: null, identificada: false, status: 'a confirmar' };
  }
  const slug = href.slice('/style/clothes/'.length);
  // "Navy & Cream · Adorn · Suburban · Matched by look" (cor · marca · lojas) ou "Black · Callus" (cor · lojas)
  const semVia = partes.filter(p => !/^matched by|^confirmed|^from the|^seen in|^via /i.test(p));
  const cor = semVia[0] ?? null;
  const naoVende = semVia.some(p => /^not sold in stores$/i.test(p));
  const marcaSlug = cat.marcaDaPeca.get(slug);
  const nomesDeMarca = new Set([...cat.marcas.values()]);
  const marca = (marcaSlug ? cat.marcas.get(marcaSlug) : null) ?? (semVia.length >= 3 && nomesDeMarca.has(semVia[1]) ? semVia[1] : null);
  // lojas: as do catálogo (data-at de /style/clothes; a linha da peça corta em "Alpha Sports, Ferruccio Tucci +2");
  // se a peça não estiver lá, os nomes visíveis na linha
  let lojas = (cat.lojasDaPeca.get(slug) ?? []).map(s2 => ({ nome: cat.lojas.get(s2) ?? s2, url: `${SITE}/style/stores/${s2}` }));
  if (!lojas.length && !naoVende && semVia.length >= 2) {
    lojas = semVia[semVia.length - 1].replace(/\s*\+\d+$/, '').split(/\s*,\s*/).filter(Boolean).map(n => {
      const s2 = cat.lojaPorNome.get(n.toLowerCase());
      return { nome: n, url: s2 ? `${SITE}/style/stores/${s2}` : null };
    });
  }
  return {
    nome, cor, marca,
    loja: lojas[0]?.nome ?? null,
    lojaUrl: lojas[0]?.url ?? null,
    lojas,
    ...(naoVende ? { vendidaEmLoja: false } : {}),
    preco: valor,
    url: SITE + href,
    identificada: true,
    ...(via ? { casadaPor: via } : {}),
  };
}

function lookDe(slug, html, cat) {
  const m = principal(html);
  const nome = txt(m.match(/<h1 class="ph3-title">([\s\S]*?)<\/h1>/)?.[1]);
  const estilos = txt(m.match(/<span class="cr-ctx">([\s\S]*?)<\/span>/)?.[1] ?? '').split(/\s*,\s*/).filter(Boolean);
  const quem = new Set([...m.matchAll(/<span class="sty-who">([\s\S]*?)<\/span>/g)].map(x => txt(x[1])));
  const jump = m.match(/aria-label="Hair, makeup and tattoos for ([^"]+)"/)?.[1];
  if (!quem.size && jump) quem.add(txt(jump));
  const personagem = [...quem].filter(q => /^(Jason|Lucia)$/.test(q)).join(' e ') || null;
  const sec = m.slice(m.indexOf('id="shop-h"'), m.indexOf('</section>', m.indexOf('id="shop-h"')));
  const pecas = [...sec.matchAll(/<li [^>]*class="sty-pc"[^>]*>[\s\S]*?<\/li>/g)].map(x => pecaDe(x[0], cat));
  let video = null;
  const yt = m.match(/<button[^>]*class="vid-frame"[^>]*>/)?.[0];
  if (yt) {
    const id = attr(yt, 'data-yt');
    const ini = Number(attr(yt, 'data-start')) || 0;
    const criador = txt(m.match(/<figcaption class="vid-credit">Video by <a [^>]*>([\s\S]*?)<\/a>/)?.[1]) || null;
    if (id) video = { criador, url: `https://www.youtube.com/watch?v=${id}${ini ? `&t=${ini}s` : ''}`, inicio: ini };
  } else {
    // sem a seção do vídeo: o crédito da foto às vezes traz o link do vídeo no minuto certo
    const cap = m.match(/<figcaption class="sty-credit">([\s\S]*?)<\/figcaption>/)?.[1] ?? '';
    const link = cap.match(/href="(https:\/\/www\.youtube\.com\/watch\?v=[^"]+)"/)?.[1];
    if (link) {
      const u = new URL(txt(link));
      const ini = Number(String(u.searchParams.get('t') ?? '').replace(/s$/, '')) || 0;
      video = { criador: txt(cap.match(/<a class="person-n"[^>]*>([\s\S]*?)<\/a>/)?.[1]) || null, url: `https://www.youtube.com/watch?v=${u.searchParams.get('v')}${ini ? `&t=${ini}s` : ''}`, inicio: ini };
    }
  }
  return { id: slug.slice(-5), slug, nome, personagem, estilos, pecas, video, urlGtaTown: `${SITE}/style/outfits/${slug}` };
}

/** Look sem a história: null se o nome cita a história; senão, as peças e os estilos limpos. */
function lookSemHistoria(l) {
  if (cita(l.nome)) { cortados.looks.push(l.nome); return null; }
  const estilos = l.estilos.filter(e => !cita(e));
  const pecas = l.pecas.map(p => {
    if (!cita(p.nome) && !cita(p.cor)) return p;
    cortados.textosLimpos.push(`peça "${p.nome}" (${l.nome})`);
    return { ...p, nome: limpar(p.nome) || 'a confirmar', cor: p.cor ? limpar(p.cor) || null : null };
  });
  return { ...l, estilos, pecas };
}

/* ---------- tatuagens ---------- */
async function tatuagens() {
  const url = `${SITE}/appearance/tattoos`;
  const m = principal(await pagina('/appearance/tattoos'));
  const lis = [...m.matchAll(/<li data-kind="tattoo"[^>]*>[\s\S]*?<\/li>/g)].map(x => x[0]);
  // nome de cada estúdio: dos links das tatuagens que só existem em um
  const estudios = new Map();
  for (const x of m.matchAll(/href="\/style\/parlors\/([a-z0-9-]+)"[^>]*>([\s\S]*?)<\/a>/g)) if (!estudios.has(x[1])) estudios.set(x[1], txt(x[2]));
  // o filtro "Parlor" da página tem o nome de todos (inclusive dos que só aparecem em data-at, com slug diferente do link)
  for (const x of m.matchAll(/data-v="([a-z0-9-]+)"><span class="lbl">([^<]+)/g)) if (!estudios.has(x[1])) estudios.set(x[1], txt(x[2]));
  const out = [];
  for (const li of lis) {
    const tag = li.slice(0, li.indexOf('>') + 1);
    const nome = txt(li.match(/<span class="sty-rn">([\s\S]*?)<\/span>/)?.[1]);
    const metaZona = txt(li.match(/<span class="t-meta">([\s\S]*?)<\/span>/)?.[1] ?? '').split(' · ')[0] || null;
    const zona = attr(tag, 'data-zone');
    const personagens = (attr(tag, 'data-who') ?? '').split(/\s+/).filter(Boolean).map(iniciais);
    const em = (attr(tag, 'data-at') ?? '').split(/\s+/).filter(Boolean);
    const fim = li.match(/<span class="sty-end">([\s\S]*?)<\/span>\s*(?:<a class="sty-map"|<\/li>)/)?.[1] ?? '';
    const todos = /<span class="t-meta">All \d+<\/span>/.test(fim);
    const condicao = txt(li.match(/<span class="t-meta sty-how">([\s\S]*?)<\/span>/)?.[1]) || null;
    const v = li.match(/<a class="sty-map" href="(https:\/\/www\.youtube\.com\/watch\?v=[^"]+)"[^>]*aria-label="[^"]*? in ([^"]*?)'s video"/);
    let video = null;
    if (v) { const u = new URL(txt(v[1])); const ini = Number(String(u.searchParams.get('t') ?? '').replace(/s$/, '')) || 0; video = { criador: txt(v[2]), url: `https://www.youtube.com/watch?v=${u.searchParams.get('v')}${ini ? `&t=${ini}s` : ''}`, inicio: ini }; }
    out.push({
      nome, zona, zonaNome: nomeDaZona(zona, metaZona), personagens,
      preco: preco(txt(fim)),
      estudio: todos ? 'todos' : em.length === 1 ? estudios.get(em[0]) ?? em[0] : em.map(s => estudios.get(s) ?? s),
      estudios: em.map(s => ({ nome: estudios.get(s) ?? s, url: `${SITE}/style/parlors/${s}` })),
      condicao, video, urlGtaTown: url,
    });
  }
  return out;
}
function tatuagemSemHistoria(t) {
  if (cita(t.nome)) { cortados.tatuagens.push(t.nome); return null; }
  if (t.condicao && cita(t.condicao)) {
    cortados.textosLimpos.push(`condição da tatuagem "${t.nome}"`);
    const limpo = limpar(t.condicao);
    const aviso = avisoDeProgresso(t.condicao) || 'Só aparece com o avanço do jogo.';
    return { ...t, condicao: limpo && !RE_HISTORIA.test(limpo) ? `${limpo} ${aviso}` : aviso };
  }
  return t;
}

/* ---------- gravar ---------- */
/** Cabeçalho numa linha e um item por linha (diffs pequenos no Git), como as outras bases. */
function gravar(nome, cab, chave, itens) {
  mkdirSync(PASTA, { recursive: true });
  const p = join(PASTA, nome);
  writeFileSync(p, JSON.stringify(cab).replace(/}$/, `,"${chave}":[\n`) + itens.map(i => JSON.stringify(i)).join(',\n') + '\n]}\n');
  return p;
}

/* ---------- main ---------- */
const hoje = new Date().toISOString();
const lerGravado = nome => { try { return JSON.parse(readFileSync(join(PASTA, nome), 'utf8')); } catch { return null; } };
/** índice das lojas e estúdios, com o que acabou de ser lido ou o que já estava gravado */
function gravarIndice(looks, tats) {
  const l = looks ?? lerGravado('looks.json')?.looks, t = tats ?? lerGravado('tatuagens.json')?.tatuagens;
  if (!l || !t) { console.warn('indice.json não refeito: falta looks.json ou tatuagens.json'); return; }
  const indice = indiceDe(l, t);
  writeFileSync(join(PASTA, 'indice.json'), JSON.stringify({ ...CABECALHO, atualizadoEm: hoje, ...indice }) + '\n');
  console.log(`índice: ${indice.lojas.length} lojas e ${indice.estudios.length} estúdios`);
}
/** Tira looks e tatuagens de vídeo bloqueado (VIDEOS_BLOQUEADOS, em src/fontes/gtatown-estilo.js) e avisa quantos saíram. */
const bloqueados = { look: 0, tatuagem: 0 };
function bloquear(itens, tipo) {
  const fica = semVideoBloqueado(itens);
  for (const x of itens) if (!fica.includes(x)) { bloqueados[tipo]++; console.log(`  ${tipo} tirado (vídeo bloqueado): ${x.id ?? x.slug ?? x.nome}`); }
  return fica;
}
/** Só YouTubers principais (src/dados/youtubers-permitidos.js): fora da lista, o item perde o vídeo; look sem peça identificada sai. */
const foraDaLista = { semVideo: { look: 0, tatuagem: 0 }, tirados: 0 };
function soPrincipais(itens, tipo) {
  const r = soYoutubersPermitidos(itens, { tirarVazios: tipo === 'look' });
  foraDaLista.semVideo[tipo] += r.semVideo.length; foraDaLista.tirados += r.tirados.length;
  const porCanal = {};
  for (const x of [...r.semVideo, ...r.tirados]) porCanal[x.criador] = (porCanal[x.criador] ?? 0) + 1;
  if (r.semVideo.length || r.tirados.length) console.log(`  ${tipo}s de canal fora da lista: ${r.semVideo.length} sem vídeo${tipo === 'look' ? `, ${r.tirados.length} tirados (sem peça identificada)` : ''} — ${Object.entries(porCanal).map(([c, n]) => `${c} ${n}`).join(', ')}`);
  return r.itens;
}
/** Só looks com imagem autorizada, em português (scripts/dados/gtatown-looks-pt.json). */
const semImagem = { tirados: 0 };
let traducao = null;
try { traducao = JSON.parse(readFileSync(join(RAIZ, 'scripts', 'dados', 'gtatown-looks-pt.json'), 'utf8')); } catch { console.warn('sem scripts/dados/gtatown-looks-pt.json: os looks ficam em inglês'); }
const imagensLooks = lerGravado('imagens-looks.json')?.imagens ?? null;
if (!imagensLooks) console.warn('sem public/data/gtatown/imagens-looks.json: nenhum look é tirado por falta de imagem');
function comImagemEmPortugues(looks) {
  const r = soComImagem(looks, imagensLooks);
  semImagem.tirados += r.tirados.length;
  if (r.tirados.length) console.log(`  looks sem imagem autorizada tirados: ${r.tirados.length}`);
  const out = r.itens.map(l => traduzirLook(l, traducao));
  const faltam = new Set();
  for (const l of out) {
    if (!l.nomeOriginal) faltam.add(`look "${l.nome}"`);
    for (const p of l.pecas) if (!p.nomeOriginal) faltam.add(`peça "${p.nome}"`);
  }
  if (faltam.size) console.log(`  sem tradução (ficam em inglês): ${faltam.size}\n    ${[...faltam].slice(0, 30).join('\n    ')}`);
  return out;
}
if (arg('reprocessar', false)) {
  const L = lerGravado('looks.json'), T = lerGravado('tatuagens.json');
  if (!L || !T) { console.error('--reprocessar precisa de public/data/gtatown/looks.json e tatuagens.json'); process.exit(1); }
  const looks = comImagemEmPortugues(soPrincipais(bloquear(L.looks, 'look'), 'look').map(ajustarLook)), tats = soPrincipais(bloquear(T.tatuagens, 'tatuagem'), 'tatuagem').map(ajustarTatuagem);
  const { looks: _l, ...cabL } = L, { tatuagens: _t, ...cabT } = T;
  const pecasR = looks.flatMap(l => l.pecas ?? []);
  if (cabL.contagem) cabL.contagem = { ...cabL.contagem, looks: looks.length, pecas: pecasR.length, pecasIdentificadas: pecasR.filter(x => x.identificada).length, pecasAConfirmar: pecasR.filter(x => !x.identificada).length, lojas: new Set(pecasR.flatMap(p => (p.lojas ?? []).map(l => l.nome))).size, semVideo: looks.filter(l => !l.video).length, tiradosPorVideoBloqueado: (cabL.contagem.tiradosPorVideoBloqueado ?? 0) + bloqueados.look, videoTiradoPorCanalForaDaLista: (cabL.contagem.videoTiradoPorCanalForaDaLista ?? 0) + foraDaLista.semVideo.look, tiradosPorCanalForaDaLista: (cabL.contagem.tiradosPorCanalForaDaLista ?? 0) + foraDaLista.tirados, tiradosSemImagem: (cabL.contagem.tiradosSemImagem ?? 0) + semImagem.tirados };
  cabL.idioma = 'pt-BR'; cabL.traducao = 'scripts/dados/gtatown-looks-pt.json';
  if (cabT.contagem) cabT.contagem = { ...cabT.contagem, tatuagens: tats.length, videoTiradoPorCanalForaDaLista: (cabT.contagem.videoTiradoPorCanalForaDaLista ?? 0) + foraDaLista.semVideo.tatuagem };
  gravar('looks.json', cabL, 'looks', looks);
  gravar('tatuagens.json', cabT, 'tatuagens', tats);
  gravarIndice(looks, tats);
  const erros = validarGtaTown({ looks: { ...cabL, looks }, tatuagens: { ...cabT, tatuagens: tats } });
  console.log(`reprocessado: ${looks.length} looks e ${tats.length} tatuagens${erros.length ? `; ${erros.length} problema(s):\n${erros.slice(0, 20).join('\n')}` : ', sem problemas'}`);
  process.exit(erros.length ? 1 : 0);
}
try {
  let looks = null, tats = null;
  if (!arg('sem-looks', false)) {
    const cat = await catalogo();
    let slugs = await listaDeLooks();
    console.log(`${slugs.length} looks na lista${LIMITE ? ` (lendo só ${LIMITE})` : ''}`);
    if (LIMITE) slugs = slugs.slice(0, LIMITE);
    looks = [];
    let falhas = 0;
    for (const [i, slug] of slugs.entries()) {
      try { looks.push(lookDe(slug, await pagina(`/style/outfits/${slug}`), cat)); }
      catch (e) { if (e instanceof Bloqueado) throw e; falhas++; console.warn(`  pulei ${slug}: ${e.message}`); }
      if ((i + 1) % 50 === 0) console.log(`  ${i + 1}/${slugs.length}`);
    }
    if (falhas > slugs.length / 10) throw new Error(`${falhas} looks falharam: não gravo`);
    looks = comImagemEmPortugues(soPrincipais(bloquear(looks.map(lookSemHistoria).filter(Boolean), 'look'), 'look').map(ajustarLook));
  }
  if (!arg('sem-tatuagens', false)) tats = soPrincipais(bloquear((await tatuagens()).map(tatuagemSemHistoria).filter(Boolean), 'tatuagem'), 'tatuagem').map(ajustarTatuagem);

  if (looks) {
    const pecas = looks.flatMap(l => l.pecas);
    const lojas = new Set(pecas.flatMap(p => p.lojas.map(l => l.nome)));
    const p = gravar('looks.json', {
      ...CABECALHO, idioma: 'pt-BR', traducao: 'scripts/dados/gtatown-looks-pt.json', atualizadoEm: hoje, ...(LIMITE ? { parcial: true } : {}),
      contagem: { looks: looks.length, pecas: pecas.length, pecasIdentificadas: pecas.filter(x => x.identificada).length, pecasAConfirmar: pecas.filter(x => !x.identificada).length, lojas: lojas.size, semVideo: looks.filter(l => !l.video).length, cortadosPorSpoiler: cortados.looks.length, tiradosPorVideoBloqueado: bloqueados.look, videoTiradoPorCanalForaDaLista: foraDaLista.semVideo.look, tiradosPorCanalForaDaLista: foraDaLista.tirados, tiradosSemImagem: semImagem.tirados },
    }, 'looks', looks);
    console.log(`looks: ${looks.length} (${pecas.length} peças, ${pecas.filter(x => !x.identificada).length} a confirmar, ${lojas.size} lojas, ${looks.filter(l => !l.video).length} sem vídeo) → ${p}`);
  }
  if (tats) {
    const p = gravar('tatuagens.json', { ...CABECALHO, atualizadoEm: hoje, contagem: { tatuagens: tats.length, cortadasPorSpoiler: cortados.tatuagens.length, videoTiradoPorCanalForaDaLista: foraDaLista.semVideo.tatuagem } }, 'tatuagens', tats);
    console.log(`tatuagens: ${tats.length} → ${p}`);
  }
  if (looks || tats) gravarIndice(looks, tats);
  console.log(`spoiler: ${cortados.looks.length} looks e ${cortados.tatuagens.length} tatuagens cortados; ${cortados.textosLimpos.length} textos limpos`);
  for (const n of cortados.looks) console.log(`  look cortado: ${n}`);
  for (const n of cortados.tatuagens) console.log(`  tatuagem cortada: ${n}`);
  for (const n of cortados.textosLimpos) console.log(`  limpo: ${n}`);
} catch (e) {
  if (e instanceof Bloqueado) { console.error(`PAREI: ${e.message}. Nada foi gravado.`); process.exit(2); }
  throw e;
}
