#!/usr/bin/env node
/*
 * Páginas do guia para buscadores (SEO), geradas depois do "vite build":
 *   dist/guia/index.html                 índice com todas as categorias
 *   dist/guia/<categoria>/index.html     uma página por categoria, com os totais do jogo,
 *                                        os pontos já no mapa e os itens sem local
 *   dist/guia/trofeus/index.html         os troféus do jogo, em português
 *   dist/guia/catalogo-de-veiculos/     o catálogo de veículos com a ficha
 *   dist/guia/novidades/index.html     todas as versões (do CHANGELOG.md) · dist/data/novidades.json para a janela "Novidades"
 *   dist/guia/easter-eggs/             os easter eggs por tema e uma página por segredo (passo a passo, onde fica, contexto)
 *   dist/guia/carros-raros/            os carros raros e escondidos por grupo e uma página por carro (3.15)
 *   dist/guia/eventos/                 os eventos mais procurados (séries, com recompensa, referências) e uma página por evento ou série (3.16)
 *   dist/guia/como-usar/               o guia de ajuda do visitante, o mesmo texto da janela "Ajuda" (src/dados/ajuda.ts, 3.27)
 *   dist/arquivos-do-site.json         a lista de todos os arquivos do site, para a limpeza automática no servidor (3.29)
 *   dist/sitemap.xml                     o mapa do site com todas essas páginas
 *
 * HTML puro, leve, sem JavaScript: o Google lê tudo, e cada item tem link que abre o mapa
 * já no ponto (#id). Os dados são os mesmos do app: o script empacota o src/App.tsx com o
 * esbuild (já vem com o Vite) e lê os arquivos de dist/data (pins próprios, bases abertas,
 * veículos). Endereço público: VITE_SITE_URL (ou, no Vercel, o domínio de produção).
 *
 * Uso: npm run build  (roda sozinho depois do vite build)   ·   node scripts/gerar-paginas.mjs
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { lerChangelog, mdParaHtml } from './novidades.mjs';
import { expandirBase } from '../src/fontes/compactar.js';
import { subtituloDe, nomeCompletoDe, rotuloTipo } from '../src/fontes/guias-rotulos.js';
// quem faz o site (o mesmo de src/dados/autor.ts, lido como texto para não precisar do TypeScript aqui)
const AUTOR_TS = readFileSync(new URL('../src/dados/autor.ts', import.meta.url), 'utf8');
const AUTOR_NOME = (AUTOR_TS.match(/nome: '(@[\w.]+)'/) ?? [])[1] ?? '';
const AUTOR_URL = (AUTOR_TS.match(/instagram: '(https:\/\/www\.instagram\.com\/[\w.]+\/?)'/) ?? [])[1] ?? '';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = resolve(RAIZ, process.argv.find(a => a.startsWith('--dist='))?.slice(7) ?? 'dist');
const lerJson = p => (existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : null);

/* endereço público: o mesmo critério do vite.config.ts */
function lerEnv() {
  const env = { ...process.env };
  for (const f of ['.env', '.env.production', '.env.local', '.env.production.local']) {
    const p = join(RAIZ, f);
    if (!existsSync(p)) continue;
    for (const l of readFileSync(p, 'utf8').split(/\r?\n/)) { const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*"?([^"#]*)"?\s*$/); if (m && env[m[1]] === undefined) env[m[1]] = m[2].trim(); }
  }
  return env;
}
const ENV = lerEnv();
const SITE = (ENV.VITE_SITE_URL || (ENV.VERCEL_PROJECT_PRODUCTION_URL ? `https://${ENV.VERCEL_PROJECT_PRODUCTION_URL}` : '') || 'https://seu-dominio.com.br').replace(/\/$/, '');

/* ---------- 1. dados do app (mesmo código do mapa) ---------- */
async function carregarApp() {
  const esbuild = await import('esbuild');
  const cache = join(RAIZ, '.cache'); mkdirSync(cache, { recursive: true });
  const saida = join(cache, 'seo-app.mjs');
  await esbuild.build({
    stdin: { contents: "export { CATEGORIES, REGIONS, TOTAL_DO_JOGO, trophiesData, itensDaSub, subTemConteudo, montarConjunto, setVeiculos, sanitizeVeiculos, raridadeDoPin, GRUPOS_RAROS, fichaDoJogoDe, guiaComFichaDoJogo, CAMPOS_DO_JOGO, textoCampoJogo, bairroDe, SUB } from './src/App';\nexport { WIKI_FONTE } from './src/wiki-base';\nexport { SECOES_AJUDA, ATALHOS_TECLADO, VERBOS_AJUDA, FAMILIAS_AJUDA } from './src/dados/ajuda';\nexport { FAMILIAS, VIEWBOX_PIN } from './src/dados/familias';\nexport { BAIRROS } from './src/bairros-base';\nexport { MARCAS_REAIS } from './src/dados/marcas.js';\nexport { GTADB_BASE, GTADB_TIPOS } from './src/gtadb-base';", resolveDir: RAIZ, loader: 'ts' },
    bundle: true, platform: 'node', format: 'esm', outfile: saida, jsx: 'automatic', logLevel: 'error',
    define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{"VITE_FONTES_REMOTAS":"0"}' },
    loader: { '.css': 'empty', '.png': 'empty', '.webp': 'empty', '.svg': 'empty' },
  });
  // o App usa o navegador ao carregar (localStorage, window): um ambiente mínimo basta
  const mem = {};
  globalThis.localStorage = { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } };
  globalThis.window ??= globalThis;
  globalThis.document ??= { documentElement: { style: {} }, addEventListener() {}, removeEventListener() {}, createElement: () => ({ getContext: () => null, style: {} }) };
  globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  globalThis.addEventListener ??= () => {}; globalThis.removeEventListener ??= () => {};
  const app = await import(pathToFileURL(saida).href + `?t=${Date.now()}`);
  rmSync(saida, { force: true });
  return app;
}

/* ---------- 2. HTML ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const idOk = id => /^[a-z0-9][a-z0-9-]{0,120}$/i.test(id);
const num = n => Number(n).toLocaleString('pt-BR');
const HOJE = new Date().toISOString().slice(0, 10);
const CSS = `.guia-it{margin-bottom:6px}.guia-it details{margin:2px 0 8px}.guia-it summary{cursor:pointer;color:#C4C2E0;font-size:14px}.guia-it ol{margin:6px 0;padding-left:22px}.guia-it .nota{font-size:14px;color:#C4C2E0;margin:4px 0}
:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;background:#070913;color:#F4F2FF;font:16px/1.55 'Plus Jakarta Sans',system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
a{color:#7FE3F7}a:hover{color:#FFB84D}header,main,footer{max-width:980px;margin:0 auto;padding:16px 20px}header{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;border-bottom:1px solid #272B4D}
.marca{font-weight:800;letter-spacing:.02em;color:#FF2A85;text-decoration:none;font-size:18px}.abrir{background:#FF2A85;color:#070913;font-weight:700;padding:9px 14px;border-radius:12px;text-decoration:none}.abrir:hover{background:#FFB84D;color:#070913}
h1{font:400 36px/1.05 'Bebas Neue',Anton,Impact,sans-serif;letter-spacing:.03em;margin:18px 0 8px}h2{font:400 25px/1.1 'Bebas Neue',Anton,Impact,sans-serif;letter-spacing:.04em;margin:30px 0 8px;color:#FFB84D}h3{font-size:17px;margin:20px 0 6px;color:#FFB84D}p{color:#C4C2E0}
nav.trilha{font-size:14px;color:#9A98BE}nav.trilha a{color:#C4C2E0}.grade{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px;padding:0;list-style:none}
.grade li{border:1px solid #272B4D;border-radius:14px;padding:12px;background:rgba(255,255,255,.02)}.grade b{display:block}.grade span{color:#9A98BE;font-size:14px}
ul.itens{columns:2 260px;column-gap:28px;padding-left:18px}ul.itens li{break-inside:avoid;margin:2px 0}.meta{color:#9A98BE;font-size:14px}
table{border-collapse:collapse;width:100%;font-size:15px}td,th{border-bottom:1px solid #272B4D;padding:8px 6px;text-align:left;vertical-align:top}th{color:#9A98BE;font-weight:600}
code{background:rgba(255,255,255,.07);border-radius:4px;padding:0 4px;font-size:14px}.selo{display:inline-block;border:1px solid #272B4D;border-radius:999px;padding:1px 9px;font-size:13px;color:#C4C2E0}
.ajuda-it{border:1px solid #272B4D;border-radius:14px;padding:4px 16px 8px;margin:10px 0;background:rgba(255,255,255,.02)}.ajuda-it h3{color:#F4F2FF}.ajuda-it li{color:#C4C2E0;margin:4px 0}.ajuda-it b{color:#F4F2FF}
ul.fams{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:8px}ul.fams li{display:flex;gap:10px;align-items:center;border:1px solid #272B4D;border-radius:12px;padding:8px 10px}
ol.indice li{margin:4px 0}footer{border-top:1px solid #272B4D;font-size:13px;color:#9A98BE;margin-top:40px}footer p{color:#9A98BE}`;
function pagina({ caminho, titulo, descricao, h1, trilha = [], corpo, profundidade }) {
  const raiz = '../'.repeat(profundidade);
  const canon = `${SITE}/${caminho}`;
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap" rel="stylesheet">
<title>${esc(titulo)} · O Corre</title>
<meta name="description" content="${esc(descricao)}">
<link rel="canonical" href="${esc(canon)}">
<meta name="robots" content="index,follow">
<meta property="og:type" content="website"><meta property="og:locale" content="pt_BR">
<meta property="og:title" content="${esc(titulo)}"><meta property="og:description" content="${esc(descricao)}">
<meta property="og:url" content="${esc(canon)}"><meta property="og:image" content="${esc(SITE)}/og-image.png">
<meta name="theme-color" content="#070913">
<link rel="icon" href="${raiz}icons/icon-192.png">
<style>${CSS}</style>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ name: 'Mapa', url: `${SITE}/` }, { name: 'Guia', url: `${SITE}/guia/` }, ...trilha.map(t => ({ name: t.nome, url: `${SITE}/${t.caminho}` }))].map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, item: t.url })) }).replace(/</g, '\\u003c')}</script>
</head>
<body>
<header><a class="marca" href="${raiz}"><img src="${raiz}icons/favicon.svg" width="30" height="30" alt="" style="vertical-align:middle;margin-right:8px">O Corre · mapa 100% do GTA VI</a><a class="abrir" href="${raiz}">Abrir o mapa interativo</a></header>
<main>
<nav class="trilha" aria-label="Você está em"><a href="${raiz}">Mapa</a> › <a href="${raiz}guia/">Guia</a>${trilha.map(t => ` › ${esc(t.nome)}`).join('')}</nav>
<h1>${esc(h1)}</h1>
${corpo}
</main>
<footer>
<p>Projeto de fã, gratuito e sem fins comerciais. Não é afiliado à Rockstar Games nem à Take-Two. Grand Theft Auto, GTA VI e Leonida são marcas da Take-Two Interactive.</p>
<p>Dados: gtadb.org e colaboradores (CC BY 4.0) · Open GTA 6 Map (fbritoferreira, CC BY 4.0) · GTA Wiki e colaboradores (CC BY-NC-SA 3.0) · desempenho de carros: GTA Town (gtatown.com) · Rockstar Games. Página gerada em ${HOJE.split('-').reverse().join('/')}.</p>
<p>Desenvolvido por <a href="${AUTOR_URL}" rel="noopener">${AUTOR_NOME}</a> · totalmente grátis · <a href="${raiz}privacidade.html">Privacidade e créditos</a></p>
</footer>
</body>
</html>
`;
}
const linkMapa = (prof, id) => `${'../'.repeat(prof)}#${id}`;
const slugify = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70);
const distancia = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/* o que só enche a lista "no mesmo lugar" (o mesmo critério do painel do mapa) */
const SO_ENCHE = new Set(['atm', 'recarga', 'onibus', 'basquete', 'ponte', 'posto']); // 3.28: os de consulta que voltaram não enchem a lista

/* ---------- 3. páginas ---------- */
async function main() {
  if (!existsSync(join(DIST, 'index.html'))) { console.error(`Sem ${DIST}/index.html: rode o "vite build" antes.`); process.exit(1); }
  const app = await carregarApp();
  const proprios = lerJson(join(DIST, 'data', 'markers.json'));
  const idx = lerJson(join(DIST, 'data', 'fontes', 'index.json'));
  const fontes = [];
  for (const f of idx?.fontes ?? []) {
    const j = typeof f.arquivo === 'string' && /^[a-z0-9-]+\.json$/.test(f.arquivo) ? lerJson(join(DIST, 'data', 'fontes', f.arquivo)) : null;
    if (j) fontes.push({ ...f, marcadores: expandirBase(j) });
  }
  const { marcadores, pendentes } = app.montarConjunto(proprios?.marcadores ?? proprios ?? [], fontes);
  const regiao = Object.fromEntries(app.REGIONS.map(r => [r.id, r.label]));
  // bairro + condado (3.19): "Vice Beach · Vice City", "Capri · Kelly County"; sem bairro, só o condado
  const local = m => { const r = regiao[m.region] ?? '', b = app.bairroDe ? app.bairroDe(m) : ''; return b && !r.startsWith(b) ? (r ? `${b} · ${r}` : b) : r; };
  const veiculosJson = lerJson(join(DIST, 'data', 'veiculos.json'));
  const veiculos = veiculosJson?.veiculos ?? [];
  if (veiculosJson) app.setVeiculos(app.sanitizeVeiculos(veiculosJson)); // a ficha do jogo de cada carro vem do modelo do catálogo
  // easter eggs (3.14): cada um ganha uma página própria; o endereço sai do nome ("orca", "scarface")
  const ees = marcadores.filter(m => m.subcategory === 'easter' && m.guia && idOk(m.id) && !m.pendente);
  const slugEE = new Map(), usados = new Set();
  for (const m of ees) {
    let sl = slugify(m.title) || m.id;
    if (usados.has(sl) && m.ficha?.endereco) sl = `${sl}-${slugify(m.ficha.endereco)}`; // dois com o mesmo nome: o lugar desempata
    while (usados.has(sl)) sl += '-2';
    usados.add(sl); slugEE.set(m.id, sl);
  }
  // carros raros e escondidos (3.15): também ganham página própria
  const raros = marcadores.filter(m => app.raridadeDoPin(m) && m.guia && idOk(m.id) && !m.pendente);
  const slugRaro = new Map();
  for (const m of raros) {
    let sl = slugify(m.title) || m.id;
    if (usados.has(sl) && m.ficha?.endereco) sl = `${sl}-${slugify(m.ficha.endereco)}`;
    while (usados.has(sl)) sl += '-2';
    usados.add(sl); slugRaro.set(m.id, sl);
  }
  // eventos mais procurados (3.16): série (uma página com todas as partes) ou evento com recompensa, referência ou revisado à mão.
  // Eventos com o mesmo nome (o mesmo evento em vários lugares) dividem uma página só.
  const rrDe = m => m.guia?.recompensaOuReferencia ?? {};
  const eventoProcurado = m => m.subcategory === 'evento' && m.guia && idOk(m.id) && !m.pendente
    && !!(m.guia.cadeia || rrDe(m).recompensa?.length || rrDe(m).itens?.length || rrDe(m).dinheiro || rrDe(m).referencia || m.guia.curado);
  const evGrupos = [], slugEv = new Map();
  {
    const porChave = new Map();
    for (const m of marcadores.filter(eventoProcurado)) {
      const k = m.guia.cadeia ? `cadeia:${m.guia.cadeia.id}` : `nome:${slugify(m.title)}`;
      if (!porChave.has(k)) porChave.set(k, { k, nome: m.guia.cadeia?.nome ?? m.title, cadeia: m.guia.cadeia ?? null, ms: [] });
      porChave.get(k).ms.push(m);
    }
    for (const g of porChave.values()) {
      let sl = slugify(g.nome) || g.ms[0].id;
      while (usados.has(sl)) sl += '-2';
      usados.add(sl); g.slug = sl; g.ms.forEach(m => slugEv.set(m.id, sl)); evGrupos.push(g);
    }
  }
  // easter eggs e eventos: título com o tipo, passo a passo e o que rende (tudo do guia do pin)
  const itemComGuia = m => {
    const g = m.guia, sub = g ? subtituloDe(g, m.subcategory) : '', rr = g?.recompensaOuReferencia ?? {};
    const meta = [local(m), sub && `(${sub})`].filter(Boolean).join(' · ');
    if (!g) return `<li class="guia-it"><a href="${linkMapa(2, m.id)}">${esc(m.title)}</a>${meta ? ` <span class="meta">· ${esc(meta)}</span>` : ''}</li>`;
    const pre = [g.acesso, g.prerequisitos.horario, g.prerequisitos.clima, g.prerequisitos.personagem && `só com ${g.prerequisitos.personagem}`, ...(g.prerequisitos.itens ?? []).map(x => `leve: ${x.toLowerCase()}`), ...(g.prerequisitos.outros ?? [])].filter(Boolean);
    const lugar = g.local?.lugar, onde = [g.local?.area, lugar && `${lugar.junto ? 'fica em' : 'perto de'} ${lugar.nome}${lugar.inspirado ? ` (inspirado em ${lugar.inspirado})` : ''}`].filter(Boolean).join(' · ');
    const notas = [
      g.adulto && `<b>Conteúdo adulto (+18).</b>`,
      onde && `<b>Onde fica:</b> ${esc(onde)}`,
      pre.length && `<b>Antes de ir:</b> ${esc(pre.join(' · '))}`,
      rr.desfecho?.length && `<b>O que acontece:</b> ${esc(rr.desfecho.join(' '))}`,
      (rr.recompensa?.length || rr.itens?.length) && `<b>Recompensa:</b> ${esc([...(rr.recompensa ?? []), ...(rr.itens ?? [])].join(' · '))}`,
      rr.referencia && `<b>Referência:</b> ${esc(rr.referencia)}${rr.explicacao ? ` ${esc(rr.explicacao)}` : ''}`,
      g.alertas?.length && `<b>Atenção:</b> ${esc(g.alertas.join(' '))}`,
      g.contexto?.length && `<b>Por trás do segredo:</b> ${esc(g.contexto.join(' '))}`,
      g.faltaSaber?.length && `<span class="meta">A fonte ainda não diz: ${esc(g.faltaSaber.join(' · '))}.</span>`,
    ].filter(Boolean).map(x => `<p class="nota">${x}</p>`).join('');
    const pag = slugEE.get(m.id) ? ` · <a href="../easter-eggs/${slugEE.get(m.id)}/">guia completo</a>` : slugRaro.get(m.id) ? ` · <a href="../carros-raros/${slugRaro.get(m.id)}/">guia completo</a>` : slugEv.get(m.id) ? ` · <a href="../eventos/${slugEv.get(m.id)}/">guia completo</a>` : '';
    return `<li class="guia-it"><a href="${linkMapa(2, m.id)}">${esc(m.title)}</a> <span class="meta">· ${esc(meta)}</span>${pag}`
      + `<details><summary>Passo a passo (${g.etapas.length})</summary><ol>${g.etapas.map(e => `<li>${esc(e)}</li>`).join('')}</ol>${notas}</details></li>`;
  };

  const base = join(DIST, 'guia');
  rmSync(base, { recursive: true, force: true });
  const urls = [];
  const gravar = (caminho, html) => { const d = join(DIST, caminho); mkdirSync(d, { recursive: true }); writeFileSync(join(d, 'index.html'), html); urls.push(caminho); };

  // categorias
  const resumo = [];
  for (const c of app.CATEGORIES) {
    const daCat = marcadores.filter(m => m.category === c.id);
    let corpo = '', totalCat = 0, noMapa = 0;
    const subs = c.subs.filter(s => app.subTemConteudo(s.id)); // camada vazia (sem pin e sem total) não vira seção
    if (!subs.length) continue;
    for (const s of subs) {
      const it = app.itensDaSub(s.id);
      const pins = daCat.filter(m => m.subcategory === s.id && idOk(m.id)).sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));
      const pend = pendentes.filter(m => m.subcategory === s.id);
      totalCat += s.total ?? 0; noMapa += pins.length;
      corpo += `<h2 id="${esc(s.id)}">${esc(s.label)}</h2>\n<p>${s.total ? `<span class="selo">${num(s.total)} no jogo</span> ` : ''}<span class="selo">${num(pins.length)} no mapa</span>${pend.length ? ` <span class="selo">${num(pend.length)} sem local ainda</span>` : ''}</p>\n`;
      if (pins.length) {
        const comGuia = pins.some(m => m.guia);
        const mostra = pins.slice(0, comGuia ? 800 : 400);
        corpo += comGuia
          ? `<ul class="guias">${mostra.map(itemComGuia).join('')}</ul>\n<p class="meta">Passo a passo montado a partir do texto do Open GTA 6 Map (CC BY 4.0); o que a fonte não diz aparece como “a fonte ainda não diz”.</p>\n`
          : `<ul class="itens">${mostra.map(m => `<li><a href="${linkMapa(2, m.id)}">${esc(m.title)}</a>${local(m) ? ` <span class="meta">· ${esc(local(m))}</span>` : ''}</li>`).join('')}</ul>\n`;
        if (pins.length > mostra.length) corpo += `<p>E mais ${num(pins.length - mostra.length)} pontos: veja todos no <a href="../../">mapa interativo</a>.</p>\n`;
      }
    }
    const intro = `<p>${esc(c.label)} em Leonida (GTA VI): ${totalCat ? `${num(totalCat)} itens no jogo, ` : ''}${num(noMapa)} já com local no mapa interativo. Toque num item para abrir o mapa direto no ponto e marcar o seu progresso, sem cadastro.</p>\n<p>${subs.map(s => `<a href="#${esc(s.id)}">${esc(s.label)}</a>`).join(' · ')}</p>\n`;
    const caminho = `guia/${c.id}/`;
    gravar(caminho, pagina({
      caminho, profundidade: 2, h1: `${c.label} no GTA VI: lista completa e mapa`, trilha: [{ nome: c.label, caminho }],
      titulo: `${c.label} no GTA VI (Leonida): lista e mapa interativo`,
      descricao: `${c.label} no GTA VI: ${c.subs.map(s => s.label.toLowerCase()).slice(0, 5).join(', ')}${totalCat ? ` · ${num(totalCat)} itens no jogo` : ''}. Lista em português com link para o mapa interativo gratuito.`,
      corpo: intro + corpo,
    }));
    resumo.push({ c, totalCat, noMapa });
  }


  // easter eggs (3.14): o índice por tema e uma página por segredo
  if (ees.length) {
    const { TEMAS_EASTER } = await import('../src/dados/easter-eggs.js');
    const TEMA = Object.fromEntries(TEMAS_EASTER.map(t => [t.id, t]));
    const subLabel = Object.fromEntries(app.CATEGORIES.flatMap(c => c.subs.map(x => [x.id, x.label])));
    const porId = new Map(marcadores.map(x => [x.id, x]));
    const linkPin = (prof, id) => (slugEE.get(id) ? `${'../'.repeat(prof - 2)}${slugEE.get(id)}/` : linkMapa(prof, id));
    const onde = m => (m.ficha?.endereco ? [m.ficha.endereco, regiao[m.region]].filter(Boolean).filter((x, i, a) => !(i > 0 && String(a[0]).includes(x))).join(' · ') : local(m));
    for (const m of ees) {
      const g = m.guia, sl = slugEE.get(m.id), caminho = `guia/easter-eggs/${sl}/`, P = 3, rr = g.recompensaOuReferencia ?? {};
      const sub = subtituloDe(g, m.subcategory), lugar = g.local?.lugar, temas = (g.temas ?? []).filter(t => TEMA[t]);
      const pre = [g.prerequisitos.horario, g.prerequisitos.clima, g.prerequisitos.personagem && `só com ${g.prerequisitos.personagem}`, ...(g.prerequisitos.itens ?? []).map(x => `leve: ${x.toLowerCase()}`), ...(g.prerequisitos.outros ?? [])].filter(Boolean);
      const colados = marcadores.filter(x => x.id !== m.id && !x.pendente && idOk(x.id) && !SO_ENCHE.has(x.subcategory) && distancia(x.coordinates, m.coordinates) <= 3).sort((a, b) => distancia(a.coordinates, m.coordinates) - distancia(b.coordinates, m.coordinates));
      const ligados = (g.ligados ?? []).filter(l => porId.has(l.id));
      const serie = g.cadeia ? marcadores.filter(x => x.guia?.cadeia?.id === g.cadeia.id && x.id !== m.id) : [];
      const jaListados = new Set([...ligados.map(l => l.id), ...serie.map(x => x.id)]);
      const perto = ees.filter(x => x.id !== m.id && !jaListados.has(x.id)).map(x => ({ x, d: distancia(x.coordinates, m.coordinates) })).filter(o => o.d > 3 && o.d <= 45).sort((a, b) => a.d - b.d).slice(0, 4);
      const foto = m.midia?.[0]?.src && /^https:\/\//.test(m.midia[0].src) ? m.midia[0] : null;
      const lista = (itens, f) => `<ul>${itens.map(f).join('')}</ul>`;
      let corpo = `<p>${[sub && `<span class="selo">${esc(sub)}</span>`, ...temas.map(t => `<span class="selo">${esc(TEMA[t].label)}</span>`), g.adulto && '<span class="selo">Conteúdo adulto (+18)</span>'].filter(Boolean).join(' ')}</p>
<p><a class="abrir" href="${linkMapa(P, m.id)}">Ver este segredo no mapa interativo</a></p>\n`;
      if (foto && !g.adulto) corpo += `<figure style="margin:16px 0"><img src="${esc(foto.src)}" alt="${esc(`${m.title} no GTA VI`)}" loading="lazy" width="640" style="max-width:100%;height:auto;border-radius:12px;border:1px solid #272B4D"><figcaption class="meta">${g.naFoto ? `Na foto: ${esc(g.naFoto)} ` : ''}Foto: ${esc(foto.credito || 'Rockstar Games')}.</figcaption></figure>\n`;
      if (m.description) corpo += `<p>${esc(m.description)}</p>\n`;
      corpo += `<h2>Onde fica</h2>\n<p>${esc(onde(m) || 'Região ainda sem nome na base')}${lugar ? ` · ${lugar.junto ? 'fica em' : 'perto de'} <b>${esc(lugar.nome)}</b>` : ''}.</p>\n`;
      if (lugar?.inspirado) corpo += `<p class="meta">Esse lugar é inspirado em ${esc(lugar.inspirado)}, segundo a Open GTA 6 Map.</p>\n`;
      if (g.acesso) corpo += `<p><b>Como chegar:</b> ${esc(g.acesso)}</p>\n`;
      if (pre.length) corpo += `<h2>Antes de ir</h2>\n${lista(pre, x => `<li>${esc(x)}</li>`)}\n`;
      corpo += `<h2>Passo a passo</h2>\n<ol>${g.etapas.map(e => `<li>${esc(e)}</li>`).join('')}</ol>\n`;
      if (rr.desfecho?.length) corpo += `<p><b>O que acontece:</b> ${esc(rr.desfecho.join(' '))}</p>\n`;
      if (rr.recompensa?.length || rr.itens?.length) corpo += `<h3>Recompensa</h3>\n${lista([...(rr.recompensa ?? []), ...(rr.itens ?? [])], x => `<li>${esc(x)}</li>`)}\n`;
      if (rr.relatos?.length) corpo += `<p class="meta"><b>Relatos de jogadores (não confirmados):</b> ${esc(rr.relatos.join(' '))}</p>\n`;
      if (g.alertas?.length) corpo += `<p><b>Atenção:</b> ${esc(g.alertas.join(' '))}</p>\n`;
      if (g.dicas?.length) corpo += lista(g.dicas, x => `<li><b>Dica:</b> ${esc(x)}</li>`) + '\n';
      if (rr.referencia) corpo += `<h2>Referência</h2>\n<p>${esc(rr.referencia)}${rr.confirmada === false ? ' <span class="selo">teoria, não confirmada</span>' : ''}</p>${rr.explicacao ? `\n<p>${esc(rr.explicacao)}</p>` : ''}\n`;
      if (g.contexto?.length) corpo += `<h2>Por trás do segredo</h2>\n${g.contexto.map(x => `<p>${esc(x)}</p>`).join('\n')}\n<p class="meta">Contexto escrito pelo O Corre: o filme, a lenda ou o lugar real por trás do segredo.</p>\n`;
      if (ligados.length) corpo += `<h2>Pontos ligados</h2>\n${lista(ligados, l => `<li><a href="${linkPin(P, l.id)}">${esc(l.titulo)}</a> <span class="meta">· ${esc(subLabel[porId.get(l.id).subcategory] ?? '')}</span></li>`)}\n`;
      if (serie.length) corpo += `<h2>Série: ${esc(g.cadeia.nome)} <span class="meta">(${serie.length + 1} pontos)</span></h2>\n${lista(serie, x => `<li><a href="${linkPin(P, x.id)}">${esc(x.title)}</a> <span class="meta">· ${esc(subLabel[x.subcategory] ?? '')}</span></li>`)}\n`;
      const soColados = colados.filter(x => !jaListados.has(x.id) && x.id !== lugar?.id);
      if (soColados.length) corpo += `<h2>No mesmo lugar</h2>\n<p>Outros pontos que a base marca colados a este segredo:</p>\n${lista(soColados.slice(0, 12), x => `<li><a href="${linkMapa(P, x.id)}">${esc(x.title)}</a> <span class="meta">· ${esc(subLabel[x.subcategory] ?? '')}${x.description ? ` · ${esc(x.description)}` : ''}</span></li>`)}\n`;
      if (perto.length) corpo += `<h2>Outros segredos por perto</h2>\n${lista(perto, ({ x, d }) => `<li><a href="${linkPin(P, x.id)}">${esc(x.title)}</a> <span class="meta">· ${d <= 16 ? 'bem perto' : 'perto'}</span></li>`)}\n`;
      if (g.faltaSaber?.length) corpo += `<p class="meta">A fonte ainda não diz: ${esc(g.faltaSaber.join(' · '))}. Viu no jogo? Abra o ponto no mapa e toque em “Eu sei como faz”.</p>\n`;
      corpo += `<p class="meta">Passo a passo revisado à mão pelo O Corre a partir da <a href="https://github.com/fbritoferreira/gta6" rel="noopener">Open GTA 6 Map</a> (CC BY 4.0) e dos pontos que ela marca no mesmo lugar. <a href="../">Todos os easter eggs</a>.</p>`;
      const resumoTxt = (rr.desfecho?.[0] ?? g.etapas[0] ?? '').replace(/\s+/g, ' ');
      gravar(caminho, pagina({
        caminho, profundidade: P, h1: `${m.title}: easter egg do GTA VI`, trilha: [{ nome: 'Easter eggs', caminho: 'guia/easter-eggs/' }, { nome: m.title, caminho }],
        titulo: `${m.title} no GTA VI: como fazer o easter egg e onde fica`,
        descricao: `Easter egg "${m.title}" no GTA VI${onde(m) ? ` (${onde(m)})` : ''}: passo a passo em português. ${resumoTxt}`.slice(0, 158),
        corpo,
      }));
    }
    const porTema = TEMAS_EASTER.map(t => ({ t, ms: ees.filter(m => m.guia.temas?.[0] === t.id).sort((a, b) => a.title.localeCompare(b.title, 'pt-BR')) })).filter(x => x.ms.length);
    gravar('guia/easter-eggs/', pagina({
      caminho: 'guia/easter-eggs/', profundidade: 2, h1: `Todos os ${ees.length} easter eggs do GTA VI`, trilha: [{ nome: 'Easter eggs', caminho: 'guia/easter-eggs/' }],
      titulo: `Easter eggs do GTA VI: os ${ees.length} segredos com passo a passo e onde fica`,
      descricao: `Lista com os ${ees.length} easter eggs do GTA VI por tema (filmes, homenagens ao GTA, lendas, sobrenatural, alienígenas, enigmas, debaixo d'água...), com passo a passo em português.`,
      corpo: `<p>Os ${ees.length} easter eggs de Leonida que as bases abertas marcam no mapa, separados pelo tema principal. Cada um tem página própria com o passo a passo, onde fica, o que está por trás do segredo e o que mais tem no mesmo lugar.</p>
<p>${porTema.map(({ t }) => `<a href="#${esc(t.id)}">${esc(t.label)}</a>`).join(' · ')}</p>
${porTema.map(({ t, ms }) => `<h2 id="${esc(t.id)}">${esc(t.label)} <span class="meta">(${ms.length})</span></h2>\n<p class="meta">${esc(t.dica)}</p>\n<ul class="itens">${ms.map(m => `<li><a href="${slugEE.get(m.id)}/">${esc(m.title)}</a>${onde(m) ? ` <span class="meta">· ${esc(onde(m))}</span>` : ''}${m.guia.adulto ? ' <span class="meta">(+18)</span>' : ''}</li>`).join('')}</ul>`).join('\n')}
<p class="meta">Pontos: Open GTA 6 Map (CC BY 4.0). Passo a passo e contexto revisados à mão pelo O Corre.</p>`,
    }));
  }

  // carros raros e escondidos (3.15): o índice por grupo e uma página por carro
  if (raros.length) {
    const subLabel = Object.fromEntries(app.CATEGORIES.flatMap(c => c.subs.map(x => [x.id, x.label])));
    const porId = new Map(marcadores.map(x => [x.id, x]));
    const linkPin = (prof, id) => (slugRaro.get(id) ? `${'../'.repeat(prof - 2)}${slugRaro.get(id)}/` : slugEE.get(id) ? `${'../'.repeat(prof - 2)}../easter-eggs/${slugEE.get(id)}/` : linkMapa(prof, id));
    const onde = m => (m.ficha?.endereco ? [m.ficha.endereco, regiao[m.region]].filter(Boolean).filter((x, i, a) => !(i > 0 && String(a[0]).includes(x))).join(' · ') : local(m));
    const usadosG = new Set();
    const grupos = app.GRUPOS_RAROS.map(g => { const ms = raros.filter(m => !usadosG.has(m.id) && g.teste(m)); ms.forEach(m => usadosG.add(m.id)); return { g, ms: ms.sort((a, b) => a.title.localeCompare(b.title, 'pt-BR')) }; }).filter(x => x.ms.length);
    const resto = raros.filter(m => !usadosG.has(m.id));
    if (resto.length) grupos.push({ g: { id: 'outros', label: 'Outros raros', dica: '' }, ms: resto });
    const grupoDe = new Map(grupos.flatMap(({ g, ms }) => ms.map(m => [m.id, g.label])));
    for (const m of raros) {
      const g0 = m.guia, g = app.guiaComFichaDoJogo(m, g0), sl = slugRaro.get(m.id), caminho = `guia/carros-raros/${sl}/`, P = 3, rr = g.recompensaOuReferencia ?? {};
      const nivel = app.raridadeDoPin(m), lugar = g.local?.lugar, metodo = rotuloTipo(g.tipoAtivacao, m.subcategory);
      const { valores, modelo, conferido } = app.fichaDoJogoDe(m);
      const pre = [g.prerequisitos.horario, g.prerequisitos.clima, g.prerequisitos.personagem && `só com ${g.prerequisitos.personagem}`, ...(g.prerequisitos.itens ?? []).map(x => `leve: ${x.toLowerCase()}`), ...(g.prerequisitos.outros ?? [])].filter(Boolean);
      const ligados = (g.ligados ?? []).filter(l => porId.has(l.id));
      const serie = g.cadeia ? marcadores.filter(x => x.guia?.cadeia?.id === g.cadeia.id && x.id !== m.id) : [];
      const jaListados = new Set([...ligados.map(l => l.id), ...serie.map(x => x.id), lugar?.id]);
      const colados = marcadores.filter(x => x.id !== m.id && !x.pendente && idOk(x.id) && !SO_ENCHE.has(x.subcategory) && !jaListados.has(x.id) && distancia(x.coordinates, m.coordinates) <= 3).sort((a, b) => distancia(a.coordinates, m.coordinates) - distancia(b.coordinates, m.coordinates));
      const perto = raros.filter(x => x.id !== m.id && !jaListados.has(x.id)).map(x => ({ x, d: distancia(x.coordinates, m.coordinates) })).filter(o => o.d > 3 && o.d <= 45).sort((a, b) => a.d - b.d).slice(0, 4);
      const foto = [m.midia?.[0], modelo?.midia?.[0]].find(f => f?.src && /^https:\/\//.test(f.src));
      const lista = (itens, f) => `<ul>${itens.map(f).join('')}</ul>`;
      const classe = typeof modelo?.ficha?.classe === 'string' ? modelo.ficha.classe : '';
      let corpo = `<p>${[`<span class="selo">${nivel === 'secreto' ? 'Raro · escondido ou por etapas' : 'Raro · variante especial'}</span>`, `<span class="selo">${esc(metodo)}</span>`, g.variante && `<span class="selo">${esc(g.variante)}</span>`, classe && `<span class="selo">${esc(classe)}</span>`, grupoDe.get(m.id) && `<span class="selo">${esc(grupoDe.get(m.id))}</span>`].filter(Boolean).join(' ')}</p>
<p><a class="abrir" href="${linkMapa(P, m.id)}">Ver este carro no mapa interativo</a></p>\n`;
      if (g.raridade?.motivos?.length) corpo += `<p><b>Por que é raro:</b> ${esc(g.raridade.motivos.join(' · '))}.</p>\n`;
      if (foto) corpo += `<figure style="margin:16px 0"><img src="${esc(foto.src)}" alt="${esc(`${m.title} no GTA VI`)}" loading="lazy" width="640" style="max-width:100%;height:auto;border-radius:12px;border:1px solid #272B4D"><figcaption class="meta">Foto: ${esc(foto.credito || 'Rockstar Games')}.</figcaption></figure>\n`;
      if (m.description) corpo += `<p>${esc(m.description)}</p>\n`;
      corpo += `<h2>Onde fica</h2>\n<p>${esc(onde(m) || 'Região ainda sem nome na base')}${lugar ? ` · ${lugar.junto ? 'fica em' : 'perto de'} <b>${esc(lugar.nome)}</b>` : ''}.</p>\n`;
      if (lugar?.inspirado) corpo += `<p class="meta">Esse lugar é inspirado em ${esc(lugar.inspirado)}, segundo a Open GTA 6 Map.</p>\n`;
      const linhas = app.CAMPOS_DO_JOGO.map(([k, label]) => `<tr><th>${esc(label)}</th><td>${valores[k] !== undefined ? esc(app.textoCampoJogo(k, valores[k])) : '<span class="meta">a conferir</span>'}</td></tr>`).join('');
      corpo += `<h2>Ficha do jogo</h2>\n<table><tbody>${linhas}</tbody></table>\n<p class="meta">${conferido ? `Conferido no jogo: ${esc(conferido)}.` : `O que está "a conferir" ainda ninguém mandou. Viu este carro no jogo? Mande a foto da ficha (a tela ao mirar o carro) para o ${esc(AUTOR_NOME)}.`}${modelo ? ` Modelo no catálogo: <a href="${linkMapa(P, modelo.id)}">${esc(modelo.title)}</a>.` : ''}</p>\n`;
      if (pre.length) corpo += `<h2>Antes de ir</h2>\n${lista(pre, x => `<li>${esc(x)}</li>`)}\n`;
      corpo += `<h2>Como conseguir · passo a passo</h2>\n<ol>${g.etapas.map(e => `<li>${esc(e)}</li>`).join('')}</ol>\n`;
      if (rr.desfecho?.length) corpo += `<p><b>O que acontece:</b> ${esc(rr.desfecho.join(' '))}</p>\n`;
      if (rr.recompensa?.length) corpo += lista(rr.recompensa, x => `<li>${esc(x)}</li>`) + '\n';
      if (g.alertas?.length) corpo += `<p><b>Atenção:</b> ${esc(g.alertas.join(' '))}</p>\n`;
      if (g.dicas?.length) corpo += lista(g.dicas, x => `<li><b>Dica:</b> ${esc(x)}</li>`) + '\n';
      if (rr.referencia) corpo += `<h2>Homenagem ou referência</h2>\n<p>${esc(rr.referencia)}</p>${rr.explicacao ? `\n<p>${esc(rr.explicacao)}</p>` : ''}\n`;
      if (ligados.length) corpo += `<h2>Pontos ligados</h2>\n${lista(ligados, l => `<li><a href="${linkPin(P, l.id)}">${esc(l.titulo)}</a> <span class="meta">· ${esc(subLabel[porId.get(l.id).subcategory] ?? '')}</span></li>`)}\n`;
      if (serie.length) corpo += `<h2>Série: ${esc(g.cadeia.nome)} <span class="meta">(${serie.length + 1} pontos)</span></h2>\n${lista(serie, x => `<li><a href="${linkPin(P, x.id)}">${esc(x.title)}</a> <span class="meta">· ${esc(subLabel[x.subcategory] ?? '')}</span></li>`)}\n`;
      if (colados.length) corpo += `<h2>No mesmo lugar</h2>\n${lista(colados.slice(0, 12), x => `<li><a href="${linkPin(P, x.id)}">${esc(x.title)}</a> <span class="meta">· ${esc(subLabel[x.subcategory] ?? '')}${x.description ? ` · ${esc(x.description)}` : ''}</span></li>`)}\n`;
      if (perto.length) corpo += `<h2>Outros carros raros por perto</h2>\n${lista(perto, ({ x, d }) => `<li><a href="${linkPin(P, x.id)}">${esc(x.title)}</a> <span class="meta">· ${d <= 16 ? 'bem perto' : 'perto'}</span></li>`)}\n`;
      if (g.faltaSaber?.length) corpo += `<p class="meta">A fonte ainda não diz: ${esc(g.faltaSaber.join(' · '))}.</p>\n`;
      corpo += `<p class="meta">Passo a passo montado a partir da <a href="https://github.com/fbritoferreira/gta6" rel="noopener">Open GTA 6 Map</a> (CC BY 4.0), com a ficha do jogo do catálogo. <a href="../">Todos os carros raros</a>.</p>`;
      gravar(caminho, pagina({
        caminho, profundidade: P, h1: `${nomeCompletoDe(m.title, g0, m.subcategory)}`, trilha: [{ nome: 'Carros raros', caminho: 'guia/carros-raros/' }, { nome: m.title, caminho }],
        titulo: `${m.title} no GTA VI: onde achar e como pegar`,
        descricao: `Onde achar o ${m.title} no GTA VI${onde(m) ? ` (${onde(m)})` : ''}: ${metodo.toLowerCase()}, passo a passo em português e a ficha do jogo.`.slice(0, 158),
        corpo,
      }));
    }
    gravar('guia/carros-raros/', pagina({
      caminho: 'guia/carros-raros/', profundidade: 2, h1: `Carros raros e escondidos do GTA VI (${raros.length})`, trilha: [{ nome: 'Carros raros', caminho: 'guia/carros-raros/' }],
      titulo: `Carros raros e escondidos do GTA VI: os ${raros.length} com onde achar e passo a passo`,
      descricao: `Os ${raros.length} carros raros e escondidos do GTA VI: em garagens, galpões e contêineres, por etapas e as variantes rosa, douradas e roxas. Onde achar, em português.`,
      corpo: `<p>Os ${raros.length} veículos que as bases abertas marcam como escondidos (garagem fechada, galpão, contêiner, etapas ou prêmio) ou como variante especial (rosa, dourada, roxa, homenagem). Cada um tem página com onde fica, o passo a passo e a ficha do jogo.</p>
<p>${grupos.map(({ g }) => `<a href="#${esc(g.id)}">${esc(g.label)}</a>`).join(' · ')}</p>
${grupos.map(({ g, ms }) => `<h2 id="${esc(g.id)}">${esc(g.label)} <span class="meta">(${ms.length})</span></h2>\n${g.dica ? `<p class="meta">${esc(g.dica)}</p>\n` : ''}<ul class="itens">${ms.map(m => `<li><a href="${slugRaro.get(m.id)}/">${esc(m.title)}</a>${onde(m) ? ` <span class="meta">· ${esc(onde(m))}</span>` : ''}</li>`).join('')}</ul>`).join('\n')}
<p class="meta">Pontos: Open GTA 6 Map (CC BY 4.0). Fichas do jogo: catálogo do O Corre e o que os jogadores conferiram.</p>`,
    }));
  }

  // eventos mais procurados (3.16): uma página por série ou por evento, e o índice
  if (evGrupos.length) {
    const subLabel = Object.fromEntries(app.CATEGORIES.flatMap(c => c.subs.map(x => [x.id, x.label])));
    const onde = m => (m.ficha?.endereco ? [m.ficha.endereco, regiao[m.region]].filter(Boolean).filter((x, i, a) => !(i > 0 && String(a[0]).includes(x))).join(' · ') : local(m));
    const lista = (itens, f) => `<ul>${itens.map(f).join('')}</ul>`;
    const unicos = arr => [...new Set(arr.filter(Boolean))];
    const ordemId = (a, b) => a.id.localeCompare(b.id, 'en', { numeric: true });
    const linkPin = (prof, id) => (slugEv.get(id) ? `${'../'.repeat(prof - 2)}${slugEv.get(id)}/` : slugEE.get(id) ? `${'../'.repeat(prof - 2)}../easter-eggs/${slugEE.get(id)}/` : slugRaro.get(id) ? `${'../'.repeat(prof - 2)}../carros-raros/${slugRaro.get(id)}/` : linkMapa(prof, id));
    const preDe = g => [g.prerequisitos.horario, g.prerequisitos.clima, g.prerequisitos.personagem && `só com ${g.prerequisitos.personagem}`, ...(g.prerequisitos.itens ?? []).map(x => `leve: ${x.toLowerCase()}`), ...(g.prerequisitos.outros ?? [])].filter(Boolean);
    const tipoDe = gr => (gr.cadeia ? 'serie' : gr.ms.some(m => rrDe(m).recompensa?.length || rrDe(m).itens?.length || rrDe(m).dinheiro) ? 'recompensa' : gr.ms.some(m => rrDe(m).referencia) ? 'referencia' : 'revisado');
    const TIPOS_EV = [
      { id: 'serie', label: 'Séries e mistérios em partes', dica: 'Eventos que continuam em outros lugares ou em outros dias. A página junta todas as partes.' },
      { id: 'recompensa', label: 'Eventos que dão recompensa', dica: 'Dinheiro, itens ou veículo no final.' },
      { id: 'referencia', label: 'Referências e homenagens', dica: 'Eventos que lembram filmes, lendas ou outros jogos.' },
      { id: 'revisado', label: 'Outros eventos revisados', dica: 'Passo a passo revisado à mão.' },
    ];
    for (const gr of evGrupos) {
      const ms = gr.ms.slice().sort(ordemId), P = 3, caminho = `guia/eventos/${gr.slug}/`, um = ms.length === 1, m0 = ms[0];
      const etapasIguais = ms.every(m => JSON.stringify(m.guia.etapas) === JSON.stringify(m0.guia.etapas));
      const pre = um || etapasIguais ? unicos(ms.flatMap(m => preDe(m.guia))) : []; // partes diferentes: o "antes de ir" vai em cada parte
      const recompensas = unicos(ms.flatMap(m => [...(rrDe(m).recompensa ?? []), ...(rrDe(m).itens ?? []), rrDe(m).dinheiro ? `Dinheiro: ${rrDe(m).dinheiro}` : ''].map(x => x && x.replace(/^Recompensa:\s*/i, '').replace(/^./, c => c.toUpperCase()))));
      const refs = unicos(ms.map(m => rrDe(m).referencia)), explic = unicos(ms.map(m => rrDe(m).explicacao));
      const desfechos = unicos(ms.flatMap(m => rrDe(m).desfecho ?? []));
      const alertas = unicos(ms.flatMap(m => m.guia.alertas ?? [])), dicas = unicos(ms.flatMap(m => m.guia.dicas ?? []));
      const falta = unicos(ms.flatMap(m => m.guia.faltaSaber ?? [])).filter(x => !(x === 'recompensa' && recompensas.length));
      const ligados = unicos(ms.flatMap(m => (m.guia.ligados ?? []).map(l => l.id))).filter(id => !ms.some(x => x.id === id)).map(id => marcadores.find(x => x.id === id)).filter(Boolean);
      const ids = new Set([...ms.map(x => x.id), ...ligados.map(x => x.id)]);
      const colados = um ? marcadores.filter(x => !ids.has(x.id) && !x.pendente && idOk(x.id) && !SO_ENCHE.has(x.subcategory) && x.id !== m0.guia.local?.lugar?.id && distancia(x.coordinates, m0.coordinates) <= 3).sort((a, b) => distancia(a.coordinates, m0.coordinates) - distancia(b.coordinates, m0.coordinates)) : [];
      const perto = um ? evGrupos.filter(o => o !== gr).map(o => ({ o, d: Math.min(...o.ms.map(x => distancia(x.coordinates, m0.coordinates))) })).filter(x => x.d > 3 && x.d <= 45).sort((a, b) => a.d - b.d).slice(0, 4) : [];
      const tipo = tipoDe(gr), rotulo = TIPOS_EV.find(t => t.id === tipo).label;
      const areas = unicos(ms.map(m => regiao[m.region]));
      let corpo = `<p>${[`<span class="selo">${esc(rotulo.replace(/^Eventos que dão /, 'Com '))}</span>`, gr.cadeia && `<span class="selo">${ms.length} ${ms.length === 1 ? 'parte no mapa' : 'partes no mapa'}${gr.cadeia.total && gr.cadeia.total !== ms.length ? ` de ${gr.cadeia.total}` : ''}</span>`, !gr.cadeia && !um && `<span class="selo">${ms.length} lugares</span>`, ...areas.map(a => `<span class="selo">${esc(a)}</span>`)].filter(Boolean).join(' ')}</p>
<p><a class="abrir" href="${linkMapa(P, m0.id)}">Ver ${um ? 'este evento' : gr.cadeia ? 'a primeira parte' : 'o primeiro lugar'} no mapa interativo</a></p>\n`;
      if (um && m0.description) corpo += `<p>${esc(m0.description)}</p>\n`;
      if (gr.cadeia) corpo += `<p>${esc(gr.nome)} é uma série de eventos do GTA VI: cada parte acontece num lugar, às vezes só depois da anterior. Abaixo, todas as partes que as bases abertas marcam, na ordem da fonte.</p>\n`;
      if (pre.length) corpo += `<h2>Antes de ir</h2>\n${lista(pre, x => `<li>${esc(x)}</li>`)}\n`;
      if (um || etapasIguais) {
        corpo += `<h2>${um ? 'Onde acontece' : `Onde acontece (${ms.length} lugares)`}</h2>\n`;
        corpo += um ? `<p>${esc(onde(m0) || 'Região ainda sem nome na base')}${m0.guia.local?.lugar ? ` · ${m0.guia.local.lugar.junto ? 'fica em' : 'perto de'} <b>${esc(m0.guia.local.lugar.nome)}</b>` : ''}.</p>\n`
          : lista(ms, m => `<li><a href="${linkMapa(P, m.id)}">${esc(onde(m) || m.title)}</a>${m.guia.local?.lugar ? ` <span class="meta">· perto de ${esc(m.guia.local.lugar.nome)}</span>` : ''}</li>`) + '\n';
        if (um && m0.guia.acesso) corpo += `<p><b>Como chegar:</b> ${esc(m0.guia.acesso)}</p>\n`;
        corpo += `<h2>Como acontece · passo a passo</h2>\n<ol>${m0.guia.etapas.map(e => `<li>${esc(e)}</li>`).join('')}</ol>\n`;
      } else {
        corpo += `<h2>${gr.cadeia ? 'As partes, uma a uma' : 'Onde acontece e como'}</h2>\n`;
        ms.forEach((m, i) => {
          corpo += `<h3>${gr.cadeia ? `${i + 1}. ` : ''}${esc(m.title)}${onde(m) ? ` <span class="meta">· ${esc(onde(m))}</span>` : ''}</h3>\n`;
          if (m.description && m.description !== m.title) corpo += `<p>${esc(m.description)}</p>\n`;
          const preM = preDe(m.guia);
          if (preM.length) corpo += `<p class="nota"><b>Antes de ir:</b> ${esc(preM.join(' · '))}</p>\n`;
          corpo += `<ol>${m.guia.etapas.map(e => `<li>${esc(e)}</li>`).join('')}</ol>\n<p class="meta"><a href="${linkMapa(P, m.id)}">Ver esta parte no mapa</a></p>\n`;
        });
      }
      if (desfechos.length) corpo += `<p><b>O que acontece:</b> ${esc(desfechos.join(' '))}</p>\n`;
      if (recompensas.length) corpo += `<h2>Recompensa</h2>\n${lista(recompensas, x => `<li>${esc(x)}</li>`)}\n`;
      if (alertas.length) corpo += `<p><b>Atenção:</b> ${esc(alertas.join(' '))}</p>\n`;
      if (dicas.length) corpo += lista(dicas, x => `<li><b>Dica:</b> ${esc(x)}</li>`) + '\n';
      if (refs.length) corpo += `<h2>Referência</h2>\n${refs.map(x => `<p>${esc(x)}</p>`).join('\n')}${explic.length ? `\n${explic.map(x => `<p>${esc(x)}</p>`).join('\n')}` : ''}\n`;
      if (ligados.length) corpo += `<h2>Pontos ligados</h2>\n${lista(ligados, x => `<li><a href="${linkPin(P, x.id)}">${esc(x.title)}</a> <span class="meta">· ${esc(subLabel[x.subcategory] ?? '')}</span></li>`)}\n`;
      if (colados.length) corpo += `<h2>No mesmo lugar</h2>\n${lista(colados.slice(0, 12), x => `<li><a href="${linkPin(P, x.id)}">${esc(x.title)}</a> <span class="meta">· ${esc(subLabel[x.subcategory] ?? '')}${x.description ? ` · ${esc(x.description)}` : ''}</span></li>`)}\n`;
      if (perto.length) corpo += `<h2>Outros eventos por perto</h2>\n${lista(perto, ({ o, d }) => `<li><a href="${'../'.repeat(P - 2)}${o.slug}/">${esc(o.nome)}</a> <span class="meta">· ${d <= 16 ? 'bem perto' : 'perto'}</span></li>`)}\n`;
      if (falta.length) corpo += `<p class="meta">A fonte ainda não diz: ${esc(falta.join(' · '))}. Viu no jogo? Abra o ponto no mapa e toque em “Eu sei como faz”.</p>\n`;
      corpo += `<p class="meta">${ms.some(m => m.guia.curado) ? 'Passo a passo revisado à mão pelo O Corre' : 'Passo a passo montado frase a frase'} a partir da <a href="https://github.com/fbritoferreira/gta6" rel="noopener">Open GTA 6 Map</a> (CC BY 4.0). <a href="../">Todos os eventos</a>.</p>`;
      const resumoTxt = (desfechos[0] ?? m0.guia.etapas.at(-1) ?? '').replace(/\s+/g, ' ');
      gravar(caminho, pagina({
        caminho, profundidade: P, h1: gr.cadeia ? `${gr.nome}: série de eventos do GTA VI` : `${gr.nome}: evento do GTA VI`, trilha: [{ nome: 'Eventos', caminho: 'guia/eventos/' }, { nome: gr.nome, caminho }],
        titulo: gr.cadeia ? `${gr.nome} no GTA VI: todas as partes e onde ficam` : `${gr.nome} no GTA VI: como ativar o evento${recompensas.length ? ' e a recompensa' : ''}`,
        descricao: `${gr.cadeia ? `Série "${gr.nome}" do GTA VI: as ${ms.length} partes` : `Evento "${gr.nome}" do GTA VI${um && onde(m0) ? ` (${onde(m0)})` : ''}`}, passo a passo em português. ${resumoTxt}`.slice(0, 158),
        corpo,
      }));
    }
    const porTipo = TIPOS_EV.map(t => ({ t, gs: evGrupos.filter(g => tipoDe(g) === t.id).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')) })).filter(x => x.gs.length);
    const totalEv = evGrupos.reduce((a, g) => a + g.ms.length, 0);
    gravar('guia/eventos/', pagina({
      caminho: 'guia/eventos/', profundidade: 2, h1: `Eventos do GTA VI: os ${evGrupos.length} mais procurados`, trilha: [{ nome: 'Eventos', caminho: 'guia/eventos/' }],
      titulo: `Eventos aleatórios do GTA VI: séries, recompensas e referências (${evGrupos.length} guias)`,
      descricao: `Os eventos do GTA VI que mais rendem: mistérios em partes (OVNIs, Skunk Ape), eventos com recompensa e referências, com passo a passo em português.`,
      corpo: `<p>Dos eventos aleatórios de Leonida, estes são os que têm mais o que fazer: séries em várias partes, os que dão recompensa e os que fazem referência a filmes e lendas. São ${evGrupos.length} guias cobrindo ${totalEv} pontos do mapa. A lista completa de eventos fica em <a href="../acontecimentos/#evento">Acontecimentos</a>.</p>
<p>${porTipo.map(({ t }) => `<a href="#${t.id}">${esc(t.label)}</a>`).join(' · ')}</p>
${porTipo.map(({ t, gs }) => `<h2 id="${t.id}">${esc(t.label)} <span class="meta">(${gs.length})</span></h2>\n<p class="meta">${esc(t.dica)}</p>\n<ul class="itens">${gs.map(g => `<li><a href="${g.slug}/">${esc(g.nome)}</a> <span class="meta">· ${g.cadeia ? `${g.ms.length} partes` : g.ms.length > 1 ? `${g.ms.length} lugares` : esc(onde(g.ms[0]) || '')}</span></li>`).join('')}</ul>`).join('\n')}
<p class="meta">Pontos: Open GTA 6 Map (CC BY 4.0). Passo a passo em português pelo O Corre.</p>`,
    }));
  }

  // troféus
  const graus = { platina: 'Platina', ouro: 'Ouro', prata: 'Prata', bronze: 'Bronze' };
  const tr = app.trophiesData;
  const gs = tr.reduce((a, t) => a + (t.gamerscore ?? 0), 0);
  gravar('guia/trofeus/', pagina({
    caminho: 'guia/trofeus/', profundidade: 2, h1: `Troféus e conquistas do GTA VI (${tr.length})`, trilha: [{ nome: 'Troféus', caminho: 'guia/trofeus/' }],
    titulo: `${tr.length} troféus do GTA VI em português, sem spoiler`,
    descricao: `Os ${tr.length} troféus e conquistas do GTA VI fora da história (${gs} G), com o requisito de cada um em português. Sem spoiler: os troféus de missões e capítulos ficam de fora.`,
    corpo: `<p>${tr.length} troféus no PlayStation e conquistas no Xbox (${gs} G), sem os da história: para não dar spoiler, os troféus de missões, capítulos e séries de missões ficam de fora desta lista. No mapa interativo, os ligados a colecionáveis e atividades avançam sozinhos conforme você marca o progresso.</p>
<table><thead><tr><th>Troféu</th><th>Grau</th><th>Como conseguir</th></tr></thead><tbody>
${tr.map(t => `<tr><td><b>${esc(t.title)}</b></td><td>${esc(graus[t.tier] ?? t.tier)}${t.gamerscore ? ` <span class="meta">· ${t.gamerscore} G</span>` : ''}</td><td>${esc(t.description)}</td></tr>`).join('\n')}
</tbody></table>
<p class="meta">Lista e requisitos: <a href="${esc(app.WIKI_FONTE.paginas[1])}" rel="noopener">GTA Wiki</a> (CC BY-NC-SA 3.0), traduzidos.</p>`,
  }));

  // veículos
  if (veiculos.length) {
    const comFicha = v => ['fabricante', 'estilo', 'lugares', 'preco'].map(k => v.ficha?.[k] === undefined ? '' : k === 'preco' ? `$${num(v.ficha[k])}` : k === 'lugares' ? `${v.ficha[k]} lugares` : esc(v.ficha[k])).filter(Boolean).join(' · ');
    // 3.24: as barras do jogo (do GTA Town), com o link "Data: GTA Town" que a licença pede em cada registro
    const BARRAS = [['velocidade', 'velocidade'], ['aceleracao', 'aceleração'], ['asfalto', 'asfalto'], ['offroad', 'fora de estrada'], ['resistencia', 'resistência']];
    const dec = n => String(n).replace('.', ',');
    const desempenho = v => {
      const url = typeof v.dadosGtaTown === 'string' && /^https:\/\/gtatown\.com\//.test(v.dadosGtaTown) ? v.dadosGtaTown : '';
      const bs = BARRAS.filter(([k]) => typeof v.ficha?.[k] === 'number').map(([k, r]) => `${r} ${dec(v.ficha[k])}`);
      return url && bs.length ? ` <span class="meta">· ${bs.join(', ')} (de 0 a 10) · <a href="${esc(url)}" rel="noopener">Data: GTA Town</a></span>` : '';
    };
    const porClasse = new Map();
    for (const v of veiculos) { const k = v.ficha?.classe ?? 'Outros'; (porClasse.get(k) ?? porClasse.set(k, []).get(k)).push(v); }
    let corpo = `<p>${num(veiculos.length)} veículos do GTA VI, por classe, com fabricante, carroceria, lugares e preço quando conhecidos. Toque num nome para abrir a ficha completa no mapa interativo.</p>\n`;
    for (const [k, vs] of porClasse) corpo += `<h2>${esc(k)} <span class="meta">(${vs.length})</span></h2>\n<ul class="itens">${vs.filter(v => idOk(v.id)).sort((a, b) => a.title.localeCompare(b.title, 'pt-BR')).map(v => `<li><a href="${linkMapa(2, v.id)}">${esc(v.title)}</a>${v.estreia === 'novo' ? ' <span class="meta">(novo)</span>' : ''}${comFicha(v) ? ` <span class="meta">· ${comFicha(v)}</span>` : ''}${desempenho(v)}</li>`).join('')}</ul>\n`;
    corpo += `<p class="meta">Nomes, classes e fichas: GTA Wiki (CC BY-NC-SA 3.0).${veiculos.some(v => v.dadosGtaTown) ? ' Barras de desempenho: <a href="https://gtatown.com" rel="noopener">GTA Town</a>, lidas do jogo (o link de cada carro está ao lado dos números).' : ''}</p>`;
    gravar('guia/catalogo-de-veiculos/', pagina({
      caminho: 'guia/catalogo-de-veiculos/', profundidade: 2, h1: `Todos os veículos do GTA VI (${veiculos.length})`, trilha: [{ nome: 'Catálogo de veículos', caminho: 'guia/catalogo-de-veiculos/' }],
      titulo: `Lista de veículos do GTA VI: ${veiculos.length} carros, motos, barcos e aeronaves`,
      descricao: `Catálogo com os ${veiculos.length} veículos do GTA VI por classe, com fabricante, carroceria, preço e as barras de desempenho do jogo. Em português, gratuito.`, corpo,
    }));
  }

  // zero spoiler (3.23): o dicionário de tradução que vai junto com o site (só usado se o site precisar converter a base
  // no navegador) não leva frase nem nome que ligue à história
  {
    const arqDic = join(DIST, 'data', 'traducoes', 'opengta6-pt.json'), dic = lerJson(arqDic);
    if (dic && typeof dic.frases === 'object') {
      const { RE_HISTORIA, compilarNomes } = await import(pathToFileURL(join(RAIZ, 'src', 'fontes', 'sem-historia.js')).href);
      const nomesH = lerJson(join(RAIZ, 'scripts', 'dados', 'nomes-da-historia.json'))?.nomes ?? [];
      const reN = compilarNomes(nomesH);
      const ruim = (...ts) => ts.some(t => typeof t === 'string' && (RE_HISTORIA.test(t) || (reN && reN.test(t))));
      let fora = 0;
      for (const campo of ['frases', 'nomes']) for (const [en, pt] of Object.entries(dic[campo] ?? {})) if (ruim(en, pt)) { delete dic[campo][en]; fora++; }
      writeFileSync(arqDic, JSON.stringify(dic));
      console.log(`Dicionário publicado sem história: ${fora} frases e nomes ficaram de fora.`);
    }
  }

  // novidades: todas as versões do CHANGELOG.md (página e o JSON da janela "Novidades" do mapa)
  const changelog = join(RAIZ, 'CHANGELOG.md');
  const versoes = existsSync(changelog) ? lerChangelog(readFileSync(changelog, 'utf8')) : [];
  if (versoes.length) {
    mkdirSync(join(DIST, 'data'), { recursive: true });
    writeFileSync(join(DIST, 'data', 'novidades.json'), JSON.stringify({ gerado: HOJE, versoes }));
    // o que mudou nos dados (3.19): resumo do robô, se existir (public/data/mudancas.json)
    const mud = lerJson(join(DIST, 'data', 'mudancas.json'));
    const EXTRA = { trofeu: ['troféu', 'troféus'], veiculo: ['veículo', 'veículos'] };
    const nomeSub = (k, n) => (EXTRA[k] ? EXTRA[k][n > 1 ? 1 : 0] : app.SUB?.[k]?.label ?? k);
    const diasMud = Array.isArray(mud?.dias) ? mud.dias.filter(d => typeof d?.dia === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d.dia)).slice(0, 14) : [];
    const blocoMud = diasMud.length ? `<h2 id="dados">Dados do mapa: o que mudou nos últimos dias</h2>
<p>O robô do site confere as bases abertas todo dia e conta o que entrou e o que saiu.</p>
<ul>${diasMud.map(d => {
      const ent = Object.entries(d.entraram ?? {}).filter(([k, n]) => k !== 'missao' && Number.isInteger(n) && n > 0), sai = Object.entries(d.sairam ?? {}).filter(([k, n]) => k !== 'missao' && Number.isInteger(n) && n > 0);
      const [a, m, dd] = d.dia.split('-');
      const novos = (Array.isArray(d.novos) ? d.novos : []).filter(x => Array.isArray(x) && typeof x[1] === 'string' && x[2] !== 'missao').slice(0, 8);
      return `<li><b>${dd}/${m}/${a}</b>: ${[ent.length ? `entraram ${ent.map(([k, n]) => `${n} ${esc(nomeSub(k, n))}`).join(', ')}` : '', sai.length ? `saíram ${sai.map(([k, n]) => `${n} ${esc(nomeSub(k, n))}`).join(', ')}` : ''].filter(Boolean).join('; ')}${novos.length ? `<br><span class="meta">${novos.map(x => esc(x[1])).join(' · ')}</span>` : ''}</li>`;
    }).join('\n')}</ul>` : '';
    const corpo = `<p>Tudo o que mudou no O Corre, da versão mais nova à primeira. Cada versão inclui tudo o que veio antes; o seu progresso salvo continua valendo em todas.</p>
${blocoMud}
<p>${versoes.map(v => `<a href="#v${v.versao.replace(/\./g, '-')}">${esc(v.versao)}</a>`).join(' · ')}</p>
${versoes.map(v => `<h2 id="v${v.versao.replace(/\./g, '-')}">${esc(v.versao)}${v.titulo ? ` · ${esc(v.titulo)}` : ''}</h2>
<p class="meta">${esc(v.data)}${v.nota ? ` · ${mdParaHtml(v.nota)}` : ''}</p>
<ul>${v.itens.map(i => `<li>${mdParaHtml(i.t)}${i.sub?.length ? `<ul>${i.sub.map(x => `<li>${mdParaHtml(x)}</li>`).join('')}</ul>` : ''}</li>`).join('\n')}</ul>`).join('\n')}`;
    gravar('guia/novidades/', pagina({
      caminho: 'guia/novidades/', profundidade: 2, h1: `Novidades do O Corre (${versoes.length} versões)`, trilha: [{ nome: 'Novidades', caminho: 'guia/novidades/' }],
      titulo: 'Novidades: todas as versões do mapa 100% do GTA VI',
      descricao: `O que mudou em cada versão do O Corre, o mapa interativo gratuito do GTA VI. Versão atual: ${versoes[0].versao}${versoes[0].titulo ? ` (${versoes[0].titulo})` : ''}.`,
      corpo,
    }));
  }

  // 3.27: como usar o mapa (o mesmo texto da janela "Ajuda" do app)
  const secoesAjuda = app.SECOES_AJUDA ?? [];
  if (secoesAjuda.length) {
    const VERSAO_TS = readFileSync(new URL('../src/versao.ts', import.meta.url), 'utf8');
    const vNum = (VERSAO_TS.match(/VERSAO = '([\d.]+)'/) ?? [])[1] ?? '', vData = (VERSAO_TS.match(/VERSAO_DATA = '([\d-]+)'/) ?? [])[1] ?? '';
    const rico = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    const svgFamilia = f => `<svg width="26" height="30" viewBox="${esc(app.VIEWBOX_PIN)}" aria-hidden="true" style="vertical-align:middle;flex:none"><path d="${esc(f.shape)}" fill="${esc(f.cor)}" stroke="${esc(f.cor)}" stroke-width="2" stroke-linejoin="round"/></svg>`;
    const visual = v => {
      if (v === 'familias') return `<ul class="fams">${app.FAMILIAS.map(f => `<li>${svgFamilia(f)}<span><b style="color:${esc(f.cor)}">${esc(f.nome)}</b><br><span class="meta">${esc(f.forma)} · ${esc(app.FAMILIAS_AJUDA[f.id] ?? '')}</span></span></li>`).join('')}</ul>`;
      if (v === 'verbos') return `<table><tbody>${app.VERBOS_AJUDA.map(([a, b]) => `<tr><th scope="row"><span class="selo">✓ ${esc(a)}</span></th><td>${esc(b)}</td></tr>`).join('')}</tbody></table>`;
      if (v === 'atalhos') return `<table><tbody>${app.ATALHOS_TECLADO.map(([a, b]) => `<tr><th scope="row"><code>${esc(a)}</code></th><td>${esc(b)}</td></tr>`).join('')}</tbody></table>`;
      return '';
    };
    const item = it => `<section class="ajuda-it" id="${esc(it.id)}">
<h3>${esc(it.titulo)}</h3>
${it.visual ? visual(it.visual) : ''}${it.intro ? `<p>${rico(it.intro)}</p>` : ''}${it.passos?.length ? `<ol>${it.passos.map(p => `<li>${rico(p)}</li>`).join('')}</ol>` : ''}${it.lista?.length ? `<ul>${it.lista.map(([a, b]) => `<li><b>${esc(a)}:</b> ${rico(b)}</li>`).join('')}</ul>` : ''}${it.texto ? `<p>${rico(it.texto.replace('{versao}', vNum ? `É a ${vNum}, de ${vData.split('-').reverse().join('/')}.` : ''))}</p>` : ''}
</section>`;
    const total = secoesAjuda.reduce((n, x) => n + x.itens.length, 0);
    gravar('guia/como-usar/', pagina({
      caminho: 'guia/como-usar/', profundidade: 2, h1: 'Como usar o O Corre, o mapa 100% do GTA VI', trilha: [{ nome: 'Como usar', caminho: 'guia/como-usar/' }],
      titulo: 'Como usar o mapa interativo do GTA VI: guia completo',
      descricao: `Como funciona o O Corre, o mapa gratuito do GTA VI em português: as camadas, o que quer dizer cada pin, a ficha de cada ponto, como salvar o progresso com um código, as listas e as ferramentas. ${total} respostas.`,
      corpo: `<p>Tudo o que dá para fazer no mapa, organizado em ${secoesAjuda.length} partes. No mapa, este mesmo guia abre no botão <b>Ajuda</b> (o “?”), com busca. Link direto: <a href="../../#ajuda">abrir a ajuda no mapa</a>.</p>
<nav aria-label="Partes deste guia"><ol class="indice">${secoesAjuda.map(x => `<li><a href="#${esc(x.id)}">${esc(x.titulo)}</a> <span class="meta">${esc(x.resumo)}</span></li>`).join('')}</ol></nav>
${secoesAjuda.map(x => `<h2 id="${esc(x.id)}">${esc(x.titulo)}</h2>
<p class="meta">${esc(x.resumo)}</p>
${x.itens.map(item).join('\n')}`).join('\n')}
<p><a class="abrir" href="../../">Abrir o mapa</a></p>`,
    }));
  }

  // índice
  const totalJogo = app.TOTAL_DO_JOGO;
  gravar('guia/', pagina({
    caminho: 'guia/', profundidade: 1, h1: 'Guia de Leonida (GTA VI): tudo para os 100%', trilha: [],
    titulo: 'Guia completo do GTA VI sem spoiler: colecionáveis, troféus e mapa',
    descricao: `Guia gratuito em português do GTA VI, sem spoiler da história: ${num(totalJogo)} itens contados para os 100%, troféus, veículos e o mapa interativo de Leonida.`,
    corpo: `<p>Tudo o que conta para os 100% em Leonida, em português e de graça: ${num(totalJogo)} itens com total conhecido no jogo. Cada lista abre o mapa interativo direto no ponto.</p>
<ul class="grade">
${resumo.map(({ c, totalCat, noMapa }) => `<li><a href="${esc(c.id)}/"><b>${esc(c.label)}</b></a><span>${totalCat ? `${num(totalCat)} no jogo · ` : ''}${num(noMapa)} no mapa</span></li>`).join('\n')}
<li><a href="trofeus/"><b>Troféus</b></a><span>${tr.length} troféus · ${gs} G</span></li>
${ees.length ? `<li><a href="easter-eggs/"><b>Easter eggs</b></a><span>${ees.length} segredos, cada um com página própria</span></li>` : ''}
${raros.length ? `<li><a href="carros-raros/"><b>Carros raros e escondidos</b></a><span>${raros.length} carros, cada um com página própria</span></li>` : ''}
${evGrupos.length ? `<li><a href="eventos/"><b>Eventos mais procurados</b></a><span>${evGrupos.length} guias: séries, recompensas e referências</span></li>` : ''}
${veiculos.length ? `<li><a href="catalogo-de-veiculos/"><b>Catálogo de veículos</b></a><span>${num(veiculos.length)} veículos com ficha</span></li>` : ''}
${secoesAjuda.length ? `<li><a href="como-usar/"><b>Como usar o mapa</b></a><span>o guia de ajuda: camadas, pins, ficha, progresso e ferramentas</span></li>` : ''}
${versoes.length ? `<li><a href="novidades/"><b>Novidades</b></a><span>${versoes.length} versões · atual ${esc(versoes[0].versao)}</span></li>` : ''}
</ul>`,
  }));

  // sitemap (substitui o do vite.config.ts, que só tem a home)
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${esc(SITE)}/</loc><lastmod>${HOJE}</lastmod><changefreq>daily</changefreq><priority>1.0</priority></url>
${urls.map(u => `  <url><loc>${esc(`${SITE}/${u}`)}</loc><lastmod>${HOJE}</lastmod><changefreq>${u === 'guia/' ? 'daily' : 'weekly'}</changefreq><priority>${u === 'guia/' ? '0.9' : '0.7'}</priority></url>`).join('\n')}
  <url><loc>${esc(SITE)}/privacidade.html</loc><lastmod>${HOJE}</lastmod><changefreq>yearly</changefreq><priority>0.2</priority></url>
</urlset>
`;
  writeFileSync(join(DIST, 'sitemap.xml'), xml);
  const kb = urls.reduce((a, u) => a + readFileSync(join(DIST, u, 'index.html')).length, 0) / 1024;
  console.log(`Páginas do guia: ${urls.length} (${Math.round(kb)} KB) · sitemap com ${urls.length + 2} endereços · site: ${SITE}`);
  if (SITE.includes('seu-dominio')) console.log('Aviso: defina VITE_SITE_URL (endereço público do site) para os links canônicos e o sitemap.');
  escreverVocabularioIa(app);
  escreverLugaresIa(app);
  escreverListaDoSite();
}

/*
 * 3.31: o vocabulário que a IA da busca (public/ia-busca.php) pode usar: os nomes que existem no mapa. A IA só traduz a
 * pergunta para estas palavras; quem acha os pontos é a busca do site. Vai em data/vocabulario-ia.json.
 */
function escreverVocabularioIa(app) {
  const uniq = xs => [...new Set(xs.filter(Boolean).map(x => String(x).trim()).filter(Boolean))];
  let veiculos = [];
  try { veiculos = JSON.parse(readFileSync(join(DIST, 'data', 'veiculos.json'), 'utf8')).veiculos ?? []; } catch { /* sem catálogo */ }
  const vocab = {
    'Camadas do mapa': uniq(app.CATEGORIES.flatMap(c => [c.label, ...c.subs.map(x => x.label)])),
    'Marcas de veículos do jogo': uniq(veiculos.map(v => v.ficha?.fabricante).filter(f => typeof f === 'string' && !f.includes('*'))),
    'Veículos do catálogo': uniq(veiculos.map(v => v.title)),
    'Classes de veículos': uniq(veiculos.map(v => v.ficha?.classe)),
    'Marcas da vida real e a do jogo inspirada nelas': (app.MARCAS_REAIS ?? []).map(([gta, real]) => `${real} → ${veiculos.find(v => String(v.ficha?.fabricante ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase() === gta)?.ficha?.fabricante ?? gta}`),
    'Bairros e regiões': uniq([...(app.BAIRROS ?? []).map(b => b[0]), ...Object.values(app.REGIONS ?? {}).map(r => r.label)]),
    'Visual (revistas de estilo)': ['cabelo', 'barba', 'bigode', 'maquiagem', 'tatuagem', 'Jason', 'Lucia', 'platinado', 'loiro', 'raspado', 'coque'],
  };
  mkdirSync(join(DIST, 'data'), { recursive: true });
  writeFileSync(join(DIST, 'data', 'vocabulario-ia.json'), JSON.stringify(vocab));
  const n = Object.values(vocab).reduce((t, l) => t + l.length, 0);
  console.log(`Vocabulário da IA da busca: ${n} nomes (data/vocabulario-ia.json)`);
}

/*
 * 3.35: os lugares que a IA pode citar quando reconhece um print pela paisagem ("Onde estou?"): bairros e regiões,
 * áreas dos endereços dos pontos (sem as ruas, que vêm de placa) e os marcos do gtadb. O ia-busca.php só aceita
 * um nome desta lista, e o site ainda confere no mapa.
 */
function escreverLugaresIa(app) {
  const RUA = /\b(ave|avenue|st|street|dr|drive|blvd|boulevard|cswy|causeway|rd|road|ln|lane|hwy|highway|pkwy|ct|pl|ter|cir|way|route|expy|fwy|interstate)\b/i;
  const conta = new Map();
  for (const l of app.GTADB_BASE ?? []) for (const parte of String(l[5] ?? '').split(',').map(x => x.trim()))
    if (parte.length >= 4 && !RUA.test(parte) && !/^\d/.test(parte)) conta.set(parte, (conta.get(parte) ?? 0) + 1);
  // marcos, lazer, natureza (lagos, morros, baías), prédios públicos, hotéis e transporte com nome (aeroportos, marinas)
  const TIPOS = new Set(['Marco', 'Lazer', 'Natureza', 'Prédio público', 'Espaço público', 'Hotel', 'Transporte'].map(t => (app.GTADB_TIPOS ?? []).indexOf(t)).filter(i => i >= 0));
  const areas = [...conta].filter(([, n]) => n >= 2).map(([nome]) => nome);
  const marcos = (app.GTADB_BASE ?? []).filter(l => TIPOS.has(l[8]) && l[2] && !(l[7] & 8) && !/^Ponto de ônibus/.test(l[2])).map(l => l[2]);
  const lugares = [...new Set([...(app.BAIRROS ?? []).map(b => b[0]), ...Object.values(app.REGIONS ?? {}).map(r => r.label), ...areas, ...marcos])]
    .filter(n => typeof n === 'string' && n.length >= 3).sort((a, b) => a.localeCompare(b));
  // 3.36: as regiões, com o tipo de paisagem de cada uma (o "scene" de src/dados/regioes.ts)
  const CENA = { cidade: 'cidade', ilhas: 'ilhas e mar', campo: 'campo', porto: 'porto', serra: 'serra e montanhas', pantano: 'pântano' };
  const regioes = (app.REGIONS ?? []).map(r => ({ nome: r.label, cena: CENA[r.scene] ?? r.scene ?? '' }));
  writeFileSync(join(DIST, 'data', 'lugares-ia.json'), JSON.stringify({ lugares, regioes }));
  console.log(`Lugares que a IA pode citar pela paisagem: ${lugares.length} e ${regioes.length} regiões (data/lugares-ia.json)`);
}

/*
 * 3.29: a lista de todos os arquivos do site, a última coisa da montagem. Vai no zip; no servidor, o limpeza.php
 * (chamado pelo contador.php na primeira visita depois de subir a versão) apaga da pasta o que não está nela.
 * Assim, extrair o zip por cima já deixa a pasta igual ao pacote: sem lista de arquivos para apagar à mão.
 */
function escreverListaDoSite() {
  const NOME = 'arquivos-do-site.json';
  // o resultado de uma limpeza (de um teste local) nunca vai no zip: no servidor, faria a limpeza achar que já rodou
  for (const f of ['.limpeza-feita', '.limpeza-trava']) rmSync(join(DIST, f), { force: true });
  for (const d of ['contador-dados', 'progresso-dados', 'ia-dados']) if (existsSync(join(DIST, d))) throw new Error(`a pasta ${d} (dados do servidor) não pode ir no zip do site`);
  const arquivos = [];
  const andar = (pasta, prefixo) => {
    for (const e of readdirSync(pasta, { withFileTypes: true })) {
      const rel = prefixo ? `${prefixo}/${e.name}` : e.name;
      if (e.isDirectory()) andar(join(pasta, e.name), rel);
      else if (e.isFile()) arquivos.push(rel);
    }
  };
  andar(DIST, '');
  if (!arquivos.includes(NOME)) arquivos.push(NOME);
  arquivos.sort();
  const versao = JSON.parse(readFileSync(join(RAIZ, 'package.json'), 'utf8')).version;
  writeFileSync(join(DIST, NOME), JSON.stringify({ versao, gerado: new Date().toISOString(), arquivos }));
  console.log(`Lista do site: ${arquivos.length} arquivos (a limpeza automática apaga do servidor o que não estiver nela)`);
}
main().catch(e => { console.error('Erro ao gerar as páginas do guia:', e.message); process.exit(1); });
