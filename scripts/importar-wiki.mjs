#!/usr/bin/env node
/*
 * Troféus, totais e pins do GTA VI a partir do GTA Wiki (gta.wiki).
 * Gera:
 *   src/wiki-base.ts
 *     - a lista oficial de troféus, SEM os da história (3.23, zero spoiler: capítulo, missão e séries de missões);
 *     - os totais dos colecionáveis que o wiki publica (ex.: 125 flamingos, 100 contam para os 100%).
 *   public/data/fontes/gtawiki.json (+ entrada no index.json)
 *     - os pins que o próprio wiki marca no mapa ({{LeonidaDayMap}}): pôsteres de playlist, lojas de armas,
 *       quartéis, delegacias, onde achar veículos… (pontos de início de missão ficam de fora).
 *   scripts/dados/nomes-da-historia.json (não vai para o site)
 *     - nomes das missões principais e dos capítulos, só para o filtro de spoiler (src/fontes/sem-historia.js)
 *       achar frases que citam uma missão pelo nome, sem a palavra "missão".
 *
 * Roda sozinho todo dia no GitHub Action (.github/workflows/atualizar-dados.yml),
 * junto com as bases abertas. Também dá para rodar à mão:
 *   node scripts/importar-wiki.mjs
 *   node scripts/importar-wiki.mjs --contato=seu-contato    (identifica você para o wiki; recomendado)
 *   node scripts/importar-wiki.mjs --arquivo-missoes=m.txt --arquivo-trofeus=t.txt   (sem rede, para testes)
 *   node scripts/importar-wiki.mjs --sem-pins          (só troféus, totais e nomes)
 *
 * Licença: o texto do GTA Wiki é CC BY-NC-SA 3.0. Entram só fatos (nomes,
 * capítulo, contato, grau do troféu e requisito curto), com crédito. Os
 * resumos das missões escritos pelos editores do wiki ficam de fora.
 *
 * Educação com o servidor: só a API oficial do MediaWiki, duas requisições,
 * com identificação. Se o wiki recusar (403), o script não tenta contornar:
 * mantém o arquivo atual e avisa.
 * Proteção contra vandalismo: se a leitura vier bem menor que a anterior, o
 * arquivo atual é mantido.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gravarIndice } from './lib/indice.mjs';
import { lerMissoes, lerTotalColecionavel, lerTrofeus } from './lib/wiki.mjs';
import { trofeuDaHistoria } from '../src/fontes/sem-historia.js';
import { FONTE_GTAWIKI, converterPinsWiki } from './lib/wiki-pins.mjs';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const arg = (nome, padrao) => {
  const a = process.argv.find(x => x === `--${nome}` || x.startsWith(`--${nome}=`));
  if (!a) return padrao;
  return a.includes('=') ? a.slice(a.indexOf('=') + 1) : true;
};
const API = String(arg('api', 'https://gta.wiki/api.php'));
const SAIDA = resolve(RAIZ, String(arg('saida', 'src/wiki-base.ts')));
const NOMES = resolve(RAIZ, String(arg('nomes', 'scripts/dados/nomes-da-historia.json')));
const CONTATO = String(arg('contato', process.env.CONTATO_WIKI ?? '')).replace(/[^\x20-\x7e]/g, '');
const UA = `MapaLeonidaBot/1.1 (fan map, non-commercial${CONTATO ? `; ${CONTATO}` : ''}) node/${process.versions.node}`;
const NO_ACTIONS = !!process.env.GITHUB_ACTIONS;
const aviso = msg => console.log(NO_ACTIONS ? `::warning::${msg}` : `Aviso: ${msg}`);
const PAGINAS = { missoes: 'Missions_in_GTA_VI', trofeus: 'Achievements_and_Trophies_in_GTA_VI' };

async function wikitexto(pagina, arquivo) {
  if (arquivo) return readFileSync(resolve(String(arquivo)), 'utf8');
  const url = `${API}?${new URLSearchParams({ action: 'parse', page: pagina, prop: 'wikitext', format: 'json', formatversion: '2', redirects: '1', maxlag: '5' })}`;
  for (let tentativa = 1; ; tentativa++) {
    const r = await fetch(url, { headers: { 'User-Agent': UA, 'Api-User-Agent': UA, Accept: 'application/json' } });
    if ((r.status === 429 || r.status >= 500) && tentativa < 4) { await new Promise(ok => setTimeout(ok, 4000 * tentativa)); continue; }
    if (r.status === 403) throw new Error('HTTP 403: o wiki recusou o acesso automático (o script não tenta contornar).');
    if (!r.ok) throw new Error(`HTTP ${r.status} em ${pagina}`);
    const j = await r.json();
    if (j.error) throw new Error(`API: ${j.error.code} ${j.error.info ?? ''}`);
    return j.parse.wikitext;
  }
}

async function api(params) {
  const url = `${API}?${new URLSearchParams({ format: 'json', formatversion: '2', maxlag: '5', ...params })}`;
  for (let tentativa = 1; ; tentativa++) {
    const r = await fetch(url, { headers: { 'User-Agent': UA, 'Api-User-Agent': UA, Accept: 'application/json' } });
    if ((r.status === 429 || r.status >= 500) && tentativa < 4) { await new Promise(ok => setTimeout(ok, 4000 * tentativa)); continue; }
    if (r.status === 403) throw new Error('HTTP 403: o wiki recusou o acesso automático (o script não tenta contornar).');
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const j = await r.json();
    if (j.error) throw new Error(`API: ${j.error.code} ${j.error.info ?? ''}`);
    return j;
  }
}
const pausa = () => new Promise(ok => setTimeout(ok, 1000));
/** Lista completa (com continuação) de uma consulta list=… */
async function listar(params, chave) {
  const out = [];
  let cont = {};
  for (let i = 0; i < 20; i++) {
    const j = await api({ action: 'query', ...params, ...cont });
    out.push(...(j.query?.[chave] ?? []));
    if (!j.continue) break;
    cont = j.continue; await pausa();
  }
  return out;
}
/** Wikitexto de várias páginas (50 por pedido). seccao0: só a introdução (onde fica a infobox). */
async function textos(titulos, seccao0 = false) {
  const out = [];
  for (let i = 0; i < titulos.length; i += 50) {
    const j = await api({ action: 'query', prop: 'revisions', rvprop: 'content', rvslots: 'main', redirects: '1', titles: titulos.slice(i, i + 50).join('|'), ...(seccao0 ? { rvsection: '0' } : {}) });
    for (const p of j.query?.pages ?? []) { const t = p.revisions?.[0]?.slots?.main?.content; if (t) out.push({ titulo: p.title, texto: t }); }
    await pausa();
  }
  return out;
}

/** Totais dos colecionáveis do GTA VI (Category:Collectibles, infobox com VI=y). */
async function totaisColecionaveis() {
  const membros = await listar({ list: 'categorymembers', cmtitle: 'Category:Collectibles', cmnamespace: '0', cmlimit: '500' }, 'categorymembers');
  const out = [];
  // a página inteira: o "a total of N collectibles" costuma ficar na seção Overview, não no topo
  for (const p of await textos(membros.map(m => m.title))) {
    const t = lerTotalColecionavel(p.texto);
    if (t) out.push({ pagina: p.titulo, ...t });
  }
  return out.sort((a, b) => a.pagina.localeCompare(b.pagina));
}

/** Pins do mapa do wiki: páginas que usam {{LeonidaDayMap}} -> public/data/fontes/gtawiki.json. */
async function pinsDoWiki(missoes) {
  const paginas = await listar({ list: 'embeddedin', eititle: 'Template:LeonidaDayMap', einamespace: '0', eilimit: '500' }, 'embeddedin');
  const conteudo = await textos(paginas.map(p => p.title));
  const vPath = join(RAIZ, 'public', 'data', 'veiculos.json');
  const veiculos = existsSync(vPath) ? JSON.parse(readFileSync(vPath, 'utf8')).veiculos ?? [] : [];
  const { marcadores, relatorio } = converterPinsWiki(conteudo, { missoes, veiculos });
  const pasta = join(RAIZ, 'public', 'data', 'fontes');
  mkdirSync(pasta, { recursive: true });
  const destino = join(pasta, 'gtawiki.json');
  const linhas = marcadores.map(m => JSON.stringify(m));
  let geradoEm = new Date().toISOString();
  if (existsSync(destino)) {
    try { const a = JSON.parse(readFileSync(destino, 'utf8')); if (a.marcadores?.map(m => JSON.stringify(m)).join('\n') === linhas.join('\n')) geradoEm = a.geradoEm ?? geradoEm; } catch { /* reescreve */ }
  }
  const cab = { app: 'gta6-leonida-mapa', tipo: 'fonte', fonte: FONTE_GTAWIKI, geradoEm, semHistoria: 1, aviso: 'Pins marcados no mapa do GTA Wiki ({{LeonidaDayMap}}), CC BY-NC-SA 3.0. Entram nome, posição e o link da página; coordenadas convertidas para o mapa do site.', relatorio };
  writeFileSync(destino, JSON.stringify(cab).replace(/}$/, ',"marcadores":[\n') + linhas.join(',\n') + '\n]}\n');
  // índice: mantém as outras fontes
  gravarIndice(join(pasta, 'index.json'), [{ id: FONTE_GTAWIKI.id, arquivo: 'gtawiki.json', nome: FONTE_GTAWIKI.nome, licenca: FONTE_GTAWIKI.licenca, url: FONTE_GTAWIKI.url, credito: FONTE_GTAWIKI.credito, total: marcadores.length, geradoEm }]);
  console.log(`  pins do mapa do wiki: ${relatorio.convertidos} de ${relatorio.pins} em ${relatorio.paginas} páginas`);
  console.log(`    por subcategoria: ${Object.entries(relatorio.porSub).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(' · ') || '—'}`);
  const sem = Object.entries(relatorio.semRegra ?? {});
  if (sem.length) console.log(`    páginas sem regra (entraram em "Outros pontos das bases"; vale criar regra em scripts/lib/wiki-pins.mjs): ${sem.map(([k, n]) => `${k} (${n})`).join(', ')}`);
  const ign = Object.entries(relatorio.ignoradas);
  if (ign.length) console.log(`    marcações de região (ficaram de fora): ${ign.map(([k, n]) => `${k} (${n})`).join(', ')}`);
}

/** Quantidades do arquivo atual (para a proteção contra leituras ruins). */
function atual() {
  if (!existsSync(SAIDA)) return { trofeus: 0, texto: '' };
  const t = readFileSync(SAIDA, 'utf8');
  const bloco = nome => (t.split(`export const ${nome}`)[1] ?? '').split('\n];')[0];
  return { trofeus: (bloco('TROFEUS_WIKI').match(/^\s*\["/gm) ?? []).length, texto: t };
}

const j = v => JSON.stringify(v);
function gerar({ trofeus, totais, geradoEm }) {
  const linhasT = trofeus.map(t => `  [${j(t.nome)}, ${j(t.grau)}, ${t.gamerscore}, ${j(t.requisito)}, ${j(t.pagina === t.nome ? '' : t.pagina)}],`);
  return `/*
 * GERADO por scripts/importar-wiki.mjs. Não edite à mão: rode o script (o GitHub Action roda todo dia).
 * Fonte: GTA Wiki (https://gta.wiki), texto sob CC BY-NC-SA 3.0. Só fatos: nome do troféu, grau,
 * gamerscore e requisito curto. Este arquivo segue a mesma licença.
 * Zero spoiler (3.23): nada da história (missões, capítulos e os troféus ligados a eles) entra aqui.
 */
export interface WikiFonte { nome: string; url: string; licenca: string; credito: string; geradoEm: string; paginas: string[] }
export const WIKI_FONTE: WikiFonte = ${JSON.stringify({ nome: 'GTA Wiki', url: 'https://gta.wiki', licenca: 'CC BY-NC-SA 3.0', credito: 'GTA Wiki e colaboradores (CC BY-NC-SA 3.0)', geradoEm, paginas: Object.values(PAGINAS).map(p => `https://gta.wiki/w/${p}`) })};
/** [nome oficial, grau (platinum | gold | silver | bronze), gamerscore, requisito (inglês), página no wiki ('' = o próprio nome)]; sem os da história */
export type WikiTrofeu = [nome: string, grau: string, gamerscore: number, requisito: string, pagina: string];
export const TROFEUS_WIKI: WikiTrofeu[] = [
${linhasT.join('\n')}
];
/** Totais dos colecionáveis publicados no wiki: [página, total, quantos contam para os 100% (0 = todos), itens a procurar (0 = o total)] */
export type WikiTotal = [pagina: string, total: number, para100: number, itens: number];
export const TOTAIS_WIKI: WikiTotal[] = [
${(totais ?? []).map(t => `  [${j(t.pagina)}, ${t.total}, ${t.para100 ?? 0}, ${t.itens ?? 0}],`).join('\n')}
];
`;
}

/** Marca que a leitura deu certo hoje (scripts/resumir-mudancas.mjs só compara o que foi lido). */
function marcarOk(nome) {
  try { const d = join(RAIZ, '.cache', 'ok'); mkdirSync(d, { recursive: true }); writeFileSync(join(d, nome), new Date().toISOString()); } catch { /* segue */ }
}
/** Lugares com nome (bairros, prédios): nome de missão igual a nome de lugar não entra no filtro. */
function lugaresConhecidos() {
  const out = new Set();
  for (const f of ['src/bairros-base.ts', 'src/gtadb-base.ts']) {
    try { for (const m of readFileSync(join(RAIZ, f), 'utf8').matchAll(/"([^"\\]{3,80})"/g)) out.add(m[1]); } catch { /* sem o arquivo */ }
  }
  try {
    const og = JSON.parse(readFileSync(join(RAIZ, 'public', 'data', 'fontes', 'opengta6.json'), 'utf8'));
    for (const m of og.marcadores ?? []) if (m?.title) { out.add(m.title); if (m.tituloOriginal) out.add(m.tituloOriginal); } // lugares e pontos com nome
  } catch { /* sem a base */ }
  return out;
}
function gravarNomes(nomes) {
  const lug = [...lugaresConhecidos()];
  const lista = [...new Set(nomes.map(n => String(n || '').trim()))]
    .filter(n => n.split(/\s+/).length >= 2 && !lug.some(l => l === n || l.includes(n)))
    .sort((a, b) => a.localeCompare(b));
  const texto = JSON.stringify({ aviso: 'Gerado por scripts/importar-wiki.mjs. Não vai para o site: só serve para o filtro de spoiler (src/fontes/sem-historia.js).', nomes: lista }, null, 1) + '\n';
  mkdirSync(dirname(NOMES), { recursive: true });
  if (!existsSync(NOMES) || readFileSync(NOMES, 'utf8') !== texto) { writeFileSync(NOMES, texto); console.log(`  nomes para o filtro de spoiler: ${lista.length} (${NOMES.replace(RAIZ + '/', '')})`); }
}

async function main() {
  console.log('Troféus, totais e pins do GTA VI (GTA Wiki), sem a história');
  const antes = atual();
  let mt, tt;
  try {
    mt = await wikitexto(PAGINAS.missoes, arg('arquivo-missoes', ''));
    tt = await wikitexto(PAGINAS.trofeus, arg('arquivo-trofeus', ''));
  } catch (e) {
    aviso(`não consegui ler o GTA Wiki (${e.message}). Mantive ${SAIDA.replace(RAIZ + '/', '')} como está.`);
    process.exit(antes.trofeus ? 0 : 1);
  }
  const { missoes, capitulos } = lerMissoes(mt);
  const todosTrofeus = lerTrofeus(tt);
  const trofeus = todosTrofeus.filter(t => !trofeuDaHistoria(t.requisito));
  const principais = missoes.filter(m => m.capitulo >= 0).length, secundarias = missoes.length - principais;
  console.log(`  missões lidas (só para o filtro de spoiler): ${principais} principais + ${secundarias} secundárias · troféus: ${trofeus.length} fora da história (de ${todosTrofeus.length})`);

  // proteção: leitura bem menor que a anterior (página vandalizada ou fora do ar) não substitui o arquivo
  const ruim = [];
  if (todosTrofeus.length < 30) ruim.push(`só ${todosTrofeus.length} troféus`);
  if (antes.trofeus && trofeus.length < antes.trofeus * 0.8) ruim.push(`troféus caíram de ${antes.trofeus} para ${trofeus.length}`);
  if (ruim.length) { aviso(`leitura do wiki parece incompleta (${ruim.join('; ')}). Mantive o arquivo atual.`); process.exit(antes.trofeus ? 0 : 1); }

  // totais dos colecionáveis e pins do mapa do wiki (cada parte falha sozinha, sem derrubar o resto)
  let totais = null;
  if (!arg('arquivo-missoes', '')) {
    try { totais = await totaisColecionaveis(); console.log(`  totais de colecionáveis: ${totais.map(t => `${t.pagina} ${t.total}${t.para100 ? ` (${t.para100} p/ 100%)` : ''}`).join(' · ')}`); }
    catch (e) { aviso(`totais dos colecionáveis: ${e.message}`); }
  }
  if (totais === null) { // mantém os do arquivo atual
    const bloco = (antes.texto.split('export const TOTAIS_WIKI')[1] ?? '').split('\n];')[0];
    totais = [...bloco.matchAll(/^\s*\[("(?:[^"\\]|\\.)*"), (\d+), (\d+), (\d+)\]/gm)].map(m => ({ pagina: JSON.parse(m[1]), total: +m[2], para100: +m[3], itens: +m[4] }));
  }

  // nomes da história, só para o filtro de spoiler (fora do site): missões principais e capítulos;
  // nome de lugar ("Ocean Beach") e nome de uma palavra ficam de fora, para não apagar frase sem história
  if (arg('arquivo-missoes', '') && !arg('nomes', '')) { /* teste sem rede: não mexe no arquivo de nomes do projeto */ }
  else if (principais >= 40) gravarNomes([...missoes.filter(m => m.capitulo >= 0).map(m => m.nome), ...Object.values(capitulos ?? {})]);
  else aviso(`só ${principais} missões principais na leitura: mantive ${NOMES.replace(RAIZ + '/', '')} como estava.`);

  // mantém a data quando nada mudou (evita commit diário sem mudança)
  const semData = t => t.replace(/"geradoEm":"[^"]*"/, '');
  let texto = gerar({ trofeus, totais, geradoEm: new Date().toISOString().slice(0, 10) });
  if (antes.texto && semData(antes.texto) === semData(texto)) console.log('  troféus e totais: nada mudou.');
  else { writeFileSync(SAIDA, texto); console.log(`  gravado em ${SAIDA.replace(RAIZ + '/', '')}`); }
  marcarOk('wiki');

  if (!arg('sem-pins', false) && !arg('arquivo-missoes', '')) {
    try { await pinsDoWiki(missoes); marcarOk('gtawiki'); } catch (e) { aviso(`pins do mapa do wiki: ${e.message}. Mantive o arquivo atual.`); }
  }
}
main().catch(e => { console.error('Erro:', e.message); process.exit(1); });
