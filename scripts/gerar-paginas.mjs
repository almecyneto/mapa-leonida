#!/usr/bin/env node
/*
 * Páginas do guia para buscadores (SEO), geradas depois do "vite build":
 *   dist/guia/index.html                 índice com todas as categorias
 *   dist/guia/<categoria>/index.html     uma página por categoria, com os totais do jogo,
 *                                        os pontos já no mapa e os itens sem local (missões com nome)
 *   dist/guia/trofeus/index.html         os troféus do jogo, em português
 *   dist/guia/catalogo-de-veiculos/     o catálogo de veículos com a ficha
 *   dist/guia/novidades/index.html     todas as versões (do CHANGELOG.md) · dist/data/novidades.json para a janela "Novidades"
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
import { subtituloDe } from '../src/fontes/guias-rotulos.js';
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
    stdin: { contents: "export { CATEGORIES, CHAPTERS, REGIONS, TOTAL_DO_JOGO, trophiesData, itensDaSub, subTemConteudo, montarConjunto } from './src/App';\nexport { WIKI_FONTE, CAPITULOS_WIKI } from './src/wiki-base';", resolveDir: RAIZ, loader: 'ts' },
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
:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;background:#070913;color:#F4F2FF;font:16px/1.55 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
a{color:#7FE3F7}a:hover{color:#FFB84D}header,main,footer{max-width:980px;margin:0 auto;padding:16px 20px}header{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;border-bottom:1px solid #272B4D}
.marca{font-weight:800;letter-spacing:.02em;color:#FF2A85;text-decoration:none;font-size:18px}.abrir{background:#FF2A85;color:#070913;font-weight:700;padding:9px 14px;border-radius:12px;text-decoration:none}.abrir:hover{background:#FFB84D;color:#070913}
h1{font-size:30px;line-height:1.15;margin:18px 0 8px}h2{font-size:21px;margin:30px 0 8px;color:#FFB84D}h3{font-size:17px;margin:20px 0 6px;color:#FFB84D}p{color:#C4C2E0}
nav.trilha{font-size:14px;color:#9A98BE}nav.trilha a{color:#C4C2E0}.grade{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px;padding:0;list-style:none}
.grade li{border:1px solid #272B4D;border-radius:14px;padding:12px;background:rgba(255,255,255,.02)}.grade b{display:block}.grade span{color:#9A98BE;font-size:14px}
ul.itens{columns:2 260px;column-gap:28px;padding-left:18px}ul.itens li{break-inside:avoid;margin:2px 0}.meta{color:#9A98BE;font-size:14px}
table{border-collapse:collapse;width:100%;font-size:15px}td,th{border-bottom:1px solid #272B4D;padding:8px 6px;text-align:left;vertical-align:top}th{color:#9A98BE;font-weight:600}
code{background:rgba(255,255,255,.07);border-radius:4px;padding:0 4px;font-size:14px}.selo{display:inline-block;border:1px solid #272B4D;border-radius:999px;padding:1px 9px;font-size:13px;color:#C4C2E0}footer{border-top:1px solid #272B4D;font-size:13px;color:#9A98BE;margin-top:40px}footer p{color:#9A98BE}`;
function pagina({ caminho, titulo, descricao, h1, trilha = [], corpo, profundidade }) {
  const raiz = '../'.repeat(profundidade);
  const canon = `${SITE}/${caminho}`;
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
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
<p>Dados: gtadb.org e colaboradores (CC BY 4.0) · Open GTA 6 Map (fbritoferreira, CC BY 4.0) · GTA Wiki e colaboradores (CC BY-NC-SA 3.0) · Rockstar Games. Página gerada em ${HOJE.split('-').reverse().join('/')}.</p>
<p>Desenvolvido por <a href="${AUTOR_URL}" rel="noopener">${AUTOR_NOME}</a> · totalmente grátis · <a href="${raiz}privacidade.html">Privacidade e créditos</a></p>
</footer>
</body>
</html>
`;
}
const linkMapa = (prof, id) => `${'../'.repeat(prof)}#${id}`;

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
  const veiculos = lerJson(join(DIST, 'data', 'veiculos.json'))?.veiculos ?? [];
  // easter eggs e eventos: título com o tipo, passo a passo e o que rende (tudo do guia do pin)
  const itemComGuia = m => {
    const g = m.guia, sub = g ? subtituloDe(g, m.subcategory) : '', rr = g?.recompensaOuReferencia ?? {};
    const meta = [regiao[m.region], sub && `(${sub})`].filter(Boolean).join(' · ');
    if (!g) return `<li class="guia-it"><a href="${linkMapa(2, m.id)}">${esc(m.title)}</a>${meta ? ` <span class="meta">· ${esc(meta)}</span>` : ''}</li>`;
    const pre = [g.prerequisitos.horario, g.prerequisitos.clima, g.prerequisitos.missao, g.prerequisitos.personagem && `só com ${g.prerequisitos.personagem}`, ...(g.prerequisitos.itens ?? []).map(x => `leve: ${x.toLowerCase()}`), ...(g.prerequisitos.outros ?? [])].filter(Boolean);
    const notas = [
      pre.length && `<b>Antes de ir:</b> ${esc(pre.join(' · '))}`,
      rr.desfecho?.length && `<b>O que acontece:</b> ${esc(rr.desfecho.join(' '))}`,
      (rr.recompensa?.length || rr.itens?.length) && `<b>Recompensa:</b> ${esc([...(rr.recompensa ?? []), ...(rr.itens ?? [])].join(' · '))}`,
      rr.referencia && `<b>Referência:</b> ${esc(rr.referencia)}${rr.explicacao ? ` ${esc(rr.explicacao)}` : ''}`,
      g.alertas?.length && `<b>Atenção:</b> ${esc(g.alertas.join(' '))}`,
      g.faltaSaber?.length && `<span class="meta">A fonte ainda não diz: ${esc(g.faltaSaber.join(' · '))}.</span>`,
    ].filter(Boolean).map(x => `<p class="nota">${x}</p>`).join('');
    return `<li class="guia-it"><a href="${linkMapa(2, m.id)}">${esc(m.title)}</a> <span class="meta">· ${esc(meta)}</span>`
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
      corpo += `<h2 id="${esc(s.id)}">${esc(s.label)}</h2>\n<p>${s.total ? `<span class="selo">${num(s.total)} no jogo</span> ` : ''}<span class="selo">${num(pins.length)} no mapa</span>${pend.length && !pend[0].tags?.includes('missao') ? ` <span class="selo">${num(pend.length)} sem local ainda</span>` : ''}</p>\n`;
      if (pins.length) {
        const comGuia = pins.some(m => m.guia);
        const mostra = pins.slice(0, comGuia ? 800 : 400);
        corpo += comGuia
          ? `<ul class="guias">${mostra.map(itemComGuia).join('')}</ul>\n<p class="meta">Passo a passo montado a partir do texto do Open GTA 6 Map (CC BY 4.0); o que a fonte não diz aparece como “a fonte ainda não diz”.</p>\n`
          : `<ul class="itens">${mostra.map(m => `<li><a href="${linkMapa(2, m.id)}">${esc(m.title)}</a>${regiao[m.region] ? ` <span class="meta">· ${esc(regiao[m.region])}</span>` : ''}</li>`).join('')}</ul>\n`;
        if (pins.length > mostra.length) corpo += `<p>E mais ${num(pins.length - mostra.length)} pontos: veja todos no <a href="../../">mapa interativo</a>.</p>\n`;
      }
      if (pend[0]?.tags?.includes('missao')) {
        const grupos = new Map();
        for (const m of pend) { const k = m.chapter !== undefined ? (m.chapter === 0 ? 'Prólogo' : `Capítulo ${m.chapter}${app.CAPITULOS_WIKI[m.chapter] ? `: ${app.CAPITULOS_WIKI[m.chapter]}` : ''}`) : String(m.ficha?.contato ?? 'Outras'); (grupos.get(k) ?? grupos.set(k, []).get(k)).push(m); }
        for (const [g, ms] of grupos) corpo += `<h3>${esc(g)} <span class="meta">(${ms.length})</span></h3>\n<ul class="itens">${ms.map(m => `<li><a href="${linkMapa(2, m.id)}">${esc(m.title)}</a>${m.chapter !== undefined && m.ficha?.contato ? ` <span class="meta">· ${esc(m.ficha.contato)}</span>` : ''}${m.tags?.includes('opcional') ? ' <span class="meta">(opcional)</span>' : ''}</li>`).join('')}</ul>\n`;
        corpo += `<p class="meta">Nomes, capítulos e contatos: <a href="${esc(app.WIKI_FONTE.paginas[0])}" rel="noopener">GTA Wiki</a> (CC BY-NC-SA 3.0).</p>\n`;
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

  // troféus
  const graus = { platina: 'Platina', ouro: 'Ouro', prata: 'Prata', bronze: 'Bronze' };
  const tr = app.trophiesData;
  const gs = tr.reduce((a, t) => a + (t.gamerscore ?? 0), 0);
  gravar('guia/trofeus/', pagina({
    caminho: 'guia/trofeus/', profundidade: 2, h1: `Troféus e conquistas do GTA VI (${tr.length})`, trilha: [{ nome: 'Troféus', caminho: 'guia/trofeus/' }],
    titulo: `Todos os ${tr.length} troféus do GTA VI em português`,
    descricao: `Lista dos ${tr.length} troféus e conquistas do GTA VI (${gs} G) com o requisito de cada um em português e o que conta para a platina.`,
    corpo: `<p>${tr.length} troféus no PlayStation e conquistas no Xbox (${gs} G). No mapa interativo, os troféus ligados a missões e colecionáveis avançam sozinhos conforme você marca o progresso (aba Platina).</p>
<table><thead><tr><th>Troféu</th><th>Grau</th><th>Como conseguir</th></tr></thead><tbody>
${tr.map(t => `<tr><td><b>${esc(t.title)}</b></td><td>${esc(graus[t.tier] ?? t.tier)}${t.gamerscore ? ` <span class="meta">· ${t.gamerscore} G</span>` : ''}</td><td>${esc(t.description)}</td></tr>`).join('\n')}
</tbody></table>
<p class="meta">Lista e requisitos: <a href="${esc(app.WIKI_FONTE.paginas[1])}" rel="noopener">GTA Wiki</a> (CC BY-NC-SA 3.0), traduzidos.</p>`,
  }));

  // veículos
  if (veiculos.length) {
    const comFicha = v => ['fabricante', 'estilo', 'lugares', 'preco'].map(k => v.ficha?.[k] === undefined ? '' : k === 'preco' ? `$${num(v.ficha[k])}` : k === 'lugares' ? `${v.ficha[k]} lugares` : esc(v.ficha[k])).filter(Boolean).join(' · ');
    const porClasse = new Map();
    for (const v of veiculos) { const k = v.ficha?.classe ?? 'Outros'; (porClasse.get(k) ?? porClasse.set(k, []).get(k)).push(v); }
    let corpo = `<p>${num(veiculos.length)} veículos do GTA VI, por classe, com fabricante, carroceria, lugares e preço quando conhecidos. Toque num nome para abrir a ficha completa no mapa interativo.</p>\n`;
    for (const [k, vs] of porClasse) corpo += `<h2>${esc(k)} <span class="meta">(${vs.length})</span></h2>\n<ul class="itens">${vs.filter(v => idOk(v.id)).sort((a, b) => a.title.localeCompare(b.title, 'pt-BR')).map(v => `<li><a href="${linkMapa(2, v.id)}">${esc(v.title)}</a>${v.estreia === 'novo' ? ' <span class="meta">(novo)</span>' : ''}${comFicha(v) ? ` <span class="meta">· ${comFicha(v)}</span>` : ''}</li>`).join('')}</ul>\n`;
    corpo += `<p class="meta">Nomes, classes e fichas: GTA Wiki (CC BY-NC-SA 3.0).</p>`;
    gravar('guia/catalogo-de-veiculos/', pagina({
      caminho: 'guia/catalogo-de-veiculos/', profundidade: 2, h1: `Todos os veículos do GTA VI (${veiculos.length})`, trilha: [{ nome: 'Catálogo de veículos', caminho: 'guia/catalogo-de-veiculos/' }],
      titulo: `Lista de veículos do GTA VI: ${veiculos.length} carros, motos, barcos e aeronaves`,
      descricao: `Catálogo com os ${veiculos.length} veículos do GTA VI por classe, com fabricante, carroceria e preço. Em português, gratuito.`, corpo,
    }));
  }

  // novidades: todas as versões do CHANGELOG.md (página e o JSON da janela "Novidades" do mapa)
  const changelog = join(RAIZ, 'CHANGELOG.md');
  const versoes = existsSync(changelog) ? lerChangelog(readFileSync(changelog, 'utf8')) : [];
  if (versoes.length) {
    mkdirSync(join(DIST, 'data'), { recursive: true });
    writeFileSync(join(DIST, 'data', 'novidades.json'), JSON.stringify({ gerado: HOJE, versoes }));
    const corpo = `<p>Tudo o que mudou no O Corre, da versão mais nova à primeira. Cada versão inclui tudo o que veio antes; o seu progresso salvo continua valendo em todas.</p>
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

  // índice
  const totalJogo = app.TOTAL_DO_JOGO;
  gravar('guia/', pagina({
    caminho: 'guia/', profundidade: 1, h1: 'Guia de Leonida (GTA VI): tudo para os 100%', trilha: [],
    titulo: 'Guia completo do GTA VI: colecionáveis, missões, troféus e mapa',
    descricao: `Guia gratuito em português do GTA VI: ${num(totalJogo)} itens contados para os 100%, missões, troféus, veículos e o mapa interativo de Leonida.`,
    corpo: `<p>Tudo o que conta para os 100% em Leonida, em português e de graça: ${num(totalJogo)} itens com total conhecido no jogo. Cada lista abre o mapa interativo direto no ponto.</p>
<ul class="grade">
${resumo.map(({ c, totalCat, noMapa }) => `<li><a href="${esc(c.id)}/"><b>${esc(c.label)}</b></a><span>${totalCat ? `${num(totalCat)} no jogo · ` : ''}${num(noMapa)} no mapa</span></li>`).join('\n')}
<li><a href="trofeus/"><b>Troféus</b></a><span>${tr.length} troféus · ${gs} G</span></li>
${veiculos.length ? `<li><a href="catalogo-de-veiculos/"><b>Catálogo de veículos</b></a><span>${num(veiculos.length)} veículos com ficha</span></li>` : ''}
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
}
main().catch(e => { console.error('Erro ao gerar as páginas do guia:', e.message); process.exit(1); });
