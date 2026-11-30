#!/usr/bin/env node
/*
 * Missões e troféus do GTA VI a partir do GTA Wiki (gta.wiki).
 * Gera:
 *   src/wiki-base.ts
 *     - os itens nomeados de "Missões principais" e "Missões secundárias" (capítulo e quem passa a missão);
 *     - a lista oficial de troféus da aba Platina;
 *     - os totais dos colecionáveis que o wiki publica (ex.: 125 flamingos, 100 contam para os 100%).
 *   public/data/fontes/gtawiki.json (+ entrada no index.json)
 *     - os pins que o próprio wiki marca no mapa ({{LeonidaDayMap}}): pontos de início das missões
 *       secundárias, pôsteres de playlist, lojas de armas, quartéis, delegacias, onde achar veículos…
 *
 * Roda sozinho todo dia no GitHub Action (.github/workflows/atualizar-dados.yml),
 * junto com as bases abertas. Também dá para rodar à mão:
 *   node scripts/importar-wiki.mjs
 *   node scripts/importar-wiki.mjs --contato=seu-contato    (identifica você para o wiki; recomendado)
 *   node scripts/importar-wiki.mjs --arquivo-missoes=m.txt --arquivo-trofeus=t.txt   (sem rede, para testes)
 *   node scripts/importar-wiki.mjs --sem-pins          (só missões, troféus e totais)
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
import { lerLocalMissao, lerMissoes, lerTotalColecionavel, lerTrofeus } from './lib/wiki.mjs';
import { FONTE_GTAWIKI, converterPinsWiki } from './lib/wiki-pins.mjs';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const arg = (nome, padrao) => {
  const a = process.argv.find(x => x === `--${nome}` || x.startsWith(`--${nome}=`));
  if (!a) return padrao;
  return a.includes('=') ? a.slice(a.indexOf('=') + 1) : true;
};
const API = String(arg('api', 'https://gta.wiki/api.php'));
const SAIDA = resolve(RAIZ, String(arg('saida', 'src/wiki-base.ts')));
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

/**
 * Onde cada missão acontece: o topo de cada página (infobox "location" e a frase de abertura), 50 páginas por pedido.
 * Devolve Map(nome da missão -> "Lugar|Bairro|Condado"). Redirecionamentos e títulos normalizados voltam para o nome pedido.
 */
async function locaisDasMissoes(missoes) {
  const porPagina = new Map(missoes.map(m => [(m.pagina || m.nome), m.nome])), out = new Map();
  const titulos = [...porPagina.keys()];
  for (let i = 0; i < titulos.length; i += 50) {
    const lote = titulos.slice(i, i + 50);
    const j = await api({ action: 'query', prop: 'revisions', rvprop: 'content', rvslots: 'main', rvsection: '0', redirects: '1', titles: lote.join('|') });
    const volta = new Map(); // título final -> título pedido
    for (const t of lote) volta.set(t, t);
    for (const n of j.query?.normalized ?? []) volta.set(n.to, volta.get(n.from) ?? n.from);
    for (const r of j.query?.redirects ?? []) volta.set(r.to, volta.get(r.from) ?? r.from);
    for (const p of j.query?.pages ?? []) {
      const texto = p.revisions?.[0]?.slots?.main?.content, pedido = volta.get(p.title) ?? p.title;
      const nome = porPagina.get(pedido);
      if (!texto || !nome) continue;
      const lugares = lerLocalMissao(texto);
      if (lugares.length) out.set(nome, lugares.join('|'));
    }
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
  const cab = { app: 'gta6-leonida-mapa', tipo: 'fonte', fonte: FONTE_GTAWIKI, geradoEm, aviso: 'Pins marcados no mapa do GTA Wiki ({{LeonidaDayMap}}), CC BY-NC-SA 3.0. Entram nome, posição e o link da página; coordenadas convertidas para o mapa do site.', relatorio };
  writeFileSync(destino, JSON.stringify(cab).replace(/}$/, ',"marcadores":[\n') + linhas.join(',\n') + '\n]}\n');
  // índice: mantém as outras fontes
  const idxPath = join(pasta, 'index.json');
  const antigo = existsSync(idxPath) ? JSON.parse(readFileSync(idxPath, 'utf8')).fontes ?? [] : [];
  const porId = new Map(antigo.map(f => [f.id, f]));
  porId.set(FONTE_GTAWIKI.id, { id: FONTE_GTAWIKI.id, arquivo: 'gtawiki.json', nome: FONTE_GTAWIKI.nome, licenca: FONTE_GTAWIKI.licenca, url: FONTE_GTAWIKI.url, credito: FONTE_GTAWIKI.credito, total: marcadores.length, geradoEm });
  writeFileSync(idxPath, JSON.stringify({ app: 'gta6-leonida-mapa', tipo: 'indice-fontes', atualizadoEm: new Date().toISOString(), fontes: [...porId.values()] }, null, 2));
  console.log(`  pins do mapa do wiki: ${relatorio.convertidos} de ${relatorio.pins} em ${relatorio.paginas} páginas`);
  console.log(`    por subcategoria: ${Object.entries(relatorio.porSub).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(' · ') || '—'}`);
  const sem = Object.entries(relatorio.semRegra ?? {});
  if (sem.length) console.log(`    páginas sem regra (entraram em "Outros pontos das bases"; vale criar regra em scripts/lib/wiki-pins.mjs): ${sem.map(([k, n]) => `${k} (${n})`).join(', ')}`);
  const ign = Object.entries(relatorio.ignoradas);
  if (ign.length) console.log(`    marcações de região (ficaram de fora): ${ign.map(([k, n]) => `${k} (${n})`).join(', ')}`);
}

/** Quantidades do arquivo atual (para a proteção contra leituras ruins). */
function atual() {
  if (!existsSync(SAIDA)) return { missoes: 0, trofeus: 0, texto: '' };
  const t = readFileSync(SAIDA, 'utf8');
  const bloco = nome => (t.split(`export const ${nome}`)[1] ?? '').split('\n];')[0];
  return { missoes: (bloco('MISSOES').match(/^\s*\["/gm) ?? []).length, trofeus: (bloco('TROFEUS_WIKI').match(/^\s*\["/gm) ?? []).length, texto: t };
}

const j = v => JSON.stringify(v);
function gerar({ missoes, capitulos, trofeus, totais, geradoEm }) {
  const linhasM = missoes.map(m => `  [${j(m.nome)}, ${m.capitulo}, ${j(m.contato)}, ${j(m.pagina === m.nome ? '' : m.pagina)}, ${m.opcional ? 1 : 0}${m.local ? `, ${j(m.local)}` : ''}],`);
  const linhasT = trofeus.map(t => `  [${j(t.nome)}, ${j(t.grau)}, ${t.gamerscore}, ${j(t.requisito)}, ${j(t.pagina === t.nome ? '' : t.pagina)}],`);
  return `/*
 * GERADO por scripts/importar-wiki.mjs. Não edite à mão: rode o script (o GitHub Action roda todo dia).
 * Fonte: GTA Wiki (https://gta.wiki), texto sob CC BY-NC-SA 3.0. Só fatos: nomes, capítulo,
 * quem passa a missão, grau do troféu, gamerscore e requisito curto. Este arquivo segue a mesma licença.
 */
export interface WikiFonte { nome: string; url: string; licenca: string; credito: string; geradoEm: string; paginas: string[] }
export const WIKI_FONTE: WikiFonte = ${JSON.stringify({ nome: 'GTA Wiki', url: 'https://gta.wiki', licenca: 'CC BY-NC-SA 3.0', credito: 'GTA Wiki e colaboradores (CC BY-NC-SA 3.0)', geradoEm, paginas: Object.values(PAGINAS).map(p => `https://gta.wiki/w/${p}`) })};
/** Nomes dos capítulos da história (0 = prólogo). */
export const CAPITULOS_WIKI: Record<number, string> = ${JSON.stringify({ 0: 'Prologue', ...capitulos })};
/** [nome, capítulo (0 = prólogo, 1–5; -1 = missão secundária), quem passa, página no wiki ('' = o próprio nome), opcional (1/0), onde acontece ("Lugar|Bairro|Condado", do infobox)] */
export type WikiMissao = [nome: string, capitulo: number, contato: string, pagina: string, opcional: number, local?: string];
export const MISSOES: WikiMissao[] = [
${linhasM.join('\n')}
];
/** [nome oficial, grau (platinum | gold | silver | bronze), gamerscore, requisito (inglês), página no wiki ('' = o próprio nome)] */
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
async function main() {
  console.log('Missões e troféus do GTA VI (GTA Wiki)');
  const antes = atual();
  let mt, tt;
  try {
    mt = await wikitexto(PAGINAS.missoes, arg('arquivo-missoes', ''));
    tt = await wikitexto(PAGINAS.trofeus, arg('arquivo-trofeus', ''));
  } catch (e) {
    aviso(`não consegui ler o GTA Wiki (${e.message}). Mantive ${SAIDA.replace(RAIZ + '/', '')} como está.`);
    process.exit(antes.missoes ? 0 : 1);
  }
  const { missoes, capitulos } = lerMissoes(mt);
  const trofeus = lerTrofeus(tt);
  const principais = missoes.filter(m => m.capitulo >= 0).length, secundarias = missoes.length - principais;
  console.log(`  missões: ${principais} principais + ${secundarias} secundárias · troféus: ${trofeus.length} (gamerscore ${trofeus.reduce((a, t) => a + t.gamerscore, 0)})`);

  // proteção: leitura bem menor que a anterior (página vandalizada ou fora do ar) não substitui o arquivo
  const ruim = [];
  if (principais < 40) ruim.push(`só ${principais} missões principais`);
  if (trofeus.length < 30) ruim.push(`só ${trofeus.length} troféus`);
  if (antes.missoes && missoes.length < antes.missoes * 0.8) ruim.push(`missões caíram de ${antes.missoes} para ${missoes.length}`);
  if (antes.trofeus && trofeus.length < antes.trofeus * 0.8) ruim.push(`troféus caíram de ${antes.trofeus} para ${trofeus.length}`);
  if (ruim.length) { aviso(`leitura do wiki parece incompleta (${ruim.join('; ')}). Mantive o arquivo atual.`); process.exit(antes.missoes ? 0 : 1); }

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

  // ids estáveis: nome repetido ganha o capítulo
  const vistos = new Set();
  for (const m of missoes) { const k = m.nome.toLowerCase(); if (vistos.has(k)) m.nome = `${m.nome} (${m.capitulo >= 0 ? `cap. ${m.capitulo}` : 'secundária'})`; vistos.add(m.nome.toLowerCase()); }

  // onde cada missão acontece (topo da página de cada uma); se falhar, fica o que já estava no arquivo
  const locaisAntes = new Map([...(antes.texto.split('export const MISSOES')[1] ?? '').split('\n];')[0].matchAll(/^\s*\[("(?:[^"\\]|\\.)*"), -?\d+, "(?:[^"\\]|\\.)*", "(?:[^"\\]|\\.)*", \d, ("(?:[^"\\]|\\.)*")\]/gm)].map(m => [JSON.parse(m[1]), JSON.parse(m[2])]));
  let locais = locaisAntes;
  if (!arg('arquivo-missoes', '')) {
    try { locais = await locaisDasMissoes(missoes); console.log(`  local no wiki: ${locais.size} de ${missoes.length} missões`); }
    catch (e) { aviso(`local das missões: ${e.message}. Mantive os do arquivo atual.`); }
  }
  for (const m of missoes) { const l = locais.get(m.nome); if (l) m.local = l; }

  // mantém a data quando nada mudou (evita commit diário sem mudança)
  const semData = t => t.replace(/"geradoEm":"[^"]*"/, '');
  let texto = gerar({ missoes, capitulos, trofeus, totais, geradoEm: new Date().toISOString().slice(0, 10) });
  if (antes.texto && semData(antes.texto) === semData(texto)) console.log('  missões, troféus e totais: nada mudou.');
  else { writeFileSync(SAIDA, texto); console.log(`  gravado em ${SAIDA.replace(RAIZ + '/', '')}`); }
  marcarOk('wiki');

  if (!arg('sem-pins', false) && !arg('arquivo-missoes', '')) {
    try { await pinsDoWiki(missoes); marcarOk('gtawiki'); } catch (e) { aviso(`pins do mapa do wiki: ${e.message}. Mantive o arquivo atual.`); }
  }
}
main().catch(e => { console.error('Erro:', e.message); process.exit(1); });
