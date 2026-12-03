#!/usr/bin/env node
/*
 * Números de desempenho do GTA Town (gtatown.com) nos carros e nas armas do mapa (3.24).
 *
 *   node scripts/importar-gtatown.mjs                         baixa os dois arquivos públicos e aplica
 *   node scripts/importar-gtatown.mjs --veiculos=v.json --armas=a.json   usa arquivos já baixados (sem internet)
 *
 * Onde entra:
 *   • public/data/fontes/opengta6.json: veículos especiais, de spawn e de encomenda (as 5 barras) e armas para
 *     pegar e armas únicas (dano, cadência, alcance, pente e preço, o que o arquivo trouxer);
 *   • public/data/veiculos.json: os modelos do catálogo de veículos (as 5 barras).
 * Cada item que casou ganha `dadosGtaTown`, o link da página dele no GTA Town: o site mostra "Data: GTA Town"
 * com esse link junto dos números, como a licença pede (https://gtatown.com/licence/data). Nenhum arquivo do
 * GTA Town fica guardado: os números vão só para a ficha de cada item, misturados com os nossos dados.
 *
 * Roda depois do importar-fontes (que refaz o opengta6.json do zero). Se o GTA Town não responder, mantém os
 * números da última leitura (do commit anterior) por até 30 dias; passou disso, tira (a licença não deixa
 * mostrar dado velho no nome deles).
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { FONTE_GTATOWN, registrosDe, aplicar, limparGtaTown } from '../src/fontes/gtatown.js';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const OG = join(RAIZ, 'public', 'data', 'fontes', 'opengta6.json');
const CATALOGO = join(RAIZ, 'public', 'data', 'veiculos.json');
const arg = (nome, padrao) => {
  const a = process.argv.find(x => x === `--${nome}` || x.startsWith(`--${nome}=`));
  return a === undefined ? padrao : a.includes('=') ? a.slice(a.indexOf('=') + 1) : true;
};
const UA = `MapaLeonidaBot/1.0 (fan map, non-commercial; +https://www.onzeinicial.com.br/mapa-gta6/) node/${process.versions.node}`;

const SUBS_VEICULO = new Set(['especial', 'spawn', 'encomenda']);
const SUBS_ARMA = new Set(['arma', 'arma-unica']);
const CAMPOS_VEICULO = ['velocidade', 'aceleracao', 'asfalto', 'offroad', 'resistencia'];
const CAMPOS_ARMA = ['dano', 'cadencia', 'alcance', 'precisao', 'pente', 'precoArma'];

async function baixar(url) {
  const r = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' }, signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw new Error(`HTTP ${r.status} em ${url}`);
  return r.json();
}
async function ler(nomeArg, url) {
  const local = arg(nomeArg, '');
  if (typeof local === 'string' && local) return JSON.parse(readFileSync(local, 'utf8'));
  return baixar(url);
}
/** O arquivo como estava no último commit (para manter os números se o GTA Town cair). */
function doCommit(caminho) {
  const rel = caminho.slice(RAIZ.length + 1).replaceAll('\\', '/');
  const r = spawnSync('git', ['show', `HEAD:${rel}`], { cwd: RAIZ, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
  if (r.status !== 0) return null;
  try { return JSON.parse(r.stdout); } catch { return null; }
}
const lerJson = p => JSON.parse(readFileSync(p, 'utf8'));
/** Mesmo formato do importar-fontes: cabeçalho numa linha e um ponto por linha (diffs pequenos no Git). */
function gravarFonte(p, obj) {
  const { marcadores, ...cab } = obj;
  writeFileSync(p, JSON.stringify(cab).replace(/}$/, ',"marcadores":[\n') + marcadores.map(m => JSON.stringify(m)).join(',\n') + '\n]}\n');
}
const gravarCatalogo = (p, obj) => writeFileSync(p, JSON.stringify(obj, null, 2));
const diasDesde = iso => (Date.now() - Date.parse(iso)) / 86400000;

/** Copia os números do GTA Town de uma versão anterior do arquivo, por id (quando não deu para baixar). */
function manterAnteriores(itens, anteriores, campos) {
  const porId = new Map((anteriores ?? []).filter(a => a?.dadosGtaTown).map(a => [a.id, a]));
  let n = 0;
  const out = itens.map(it => {
    const a = porId.get(it.id);
    if (!a) return it;
    const ficha = { ...(it.ficha || {}) };
    for (const c of campos) if (a.ficha && a.ficha[c] !== undefined) ficha[c] = a.ficha[c];
    n++;
    return { ...it, ficha, dadosGtaTown: a.dadosGtaTown };
  });
  return { itens: out, n };
}

const hoje = new Date().toISOString();
let veiculos = null, armas = null, erro = '';
try { veiculos = registrosDe(await ler('veiculos', FONTE_GTATOWN.veiculos)); } catch (e) { erro += ` veículos: ${e.message};`; }
try { armas = registrosDe(await ler('armas', FONTE_GTATOWN.armas)); } catch (e) { erro += ` armas: ${e.message};`; }
if (erro) console.warn(`GTA Town não respondeu (${erro.trim()}): mantenho a última leitura, se tiver menos de ${FONTE_GTATOWN.validadeDias} dias.`);

/* ---------- pontos do mapa (Open GTA 6 Map) ---------- */
if (existsSync(OG)) {
  const og = lerJson(OG), antes = doCommit(OG);
  let lista = og.marcadores ?? [];
  const veic = lista.filter(m => SUBS_VEICULO.has(m.subcategory)), arm = lista.filter(m => SUBS_ARMA.has(m.subcategory));
  const resto = new Map();
  const info = { lidoEm: og.gtatown?.lidoEm ?? antes?.gtatown?.lidoEm ?? '', veiculos: 0, armas: 0 };
  const nomes = m => [m.tituloOriginal, m.title];
  // carro especial só pega números de outro especial quando o nome casa tirando a observação entre parênteses
  const aceitar = (m, r) => m.subcategory !== 'especial' || /^standout/i.test(String(r.class || ''));
  if (veiculos) { const r = aplicar(veic, veiculos, { tipo: 'veiculo', campoNome: nomes, aceitar }); r.itens.forEach(m => resto.set(m.id, m)); info.veiculos = r.casados; }
  if (armas) { const r = aplicar(arm, armas, { tipo: 'arma', campoNome: nomes }); r.itens.forEach(m => resto.set(m.id, m)); info.armas = r.casados; }
  if (veiculos || armas) info.lidoEm = hoje;
  const valido = info.lidoEm && diasDesde(info.lidoEm) <= FONTE_GTATOWN.validadeDias;
  if ((!veiculos || !armas) && valido && antes?.marcadores) {
    if (!veiculos) { const r = manterAnteriores(veic, antes.marcadores, CAMPOS_VEICULO); r.itens.forEach(m => resto.set(m.id, m)); info.veiculos = r.n; }
    if (!armas) { const r = manterAnteriores(arm, antes.marcadores, CAMPOS_ARMA); r.itens.forEach(m => resto.set(m.id, m)); info.armas = r.n; }
  }
  lista = lista.map(m => {
    const novo = resto.get(m.id) ?? m;
    return valido ? novo : limparGtaTown(limparGtaTown(novo, CAMPOS_VEICULO), CAMPOS_ARMA);
  });
  og.marcadores = lista;
  if (valido) og.gtatown = { ...info, fonte: FONTE_GTATOWN.site, licenca: FONTE_GTATOWN.licenca }; else delete og.gtatown;
  gravarFonte(OG, og);
  console.log(`GTA Town no mapa: ${info.veiculos} veículos e ${info.armas} armas com números${valido ? '' : ' (nenhum: leitura vencida)'}.`);
}

/* ---------- catálogo de veículos (GTA Wiki) ---------- */
if (existsSync(CATALOGO)) {
  const cat = lerJson(CATALOGO), antes = doCommit(CATALOGO);
  let lista = cat.veiculos ?? [], n = 0;
  let lidoEm = cat.gtatown?.lidoEm ?? antes?.gtatown?.lidoEm ?? '';
  if (veiculos) { const r = aplicar(lista, veiculos, { tipo: 'veiculo', campoNome: v => [v.title, v.tituloOriginal] }); lista = r.itens; n = r.casados; lidoEm = hoje; }
  const valido = lidoEm && diasDesde(lidoEm) <= FONTE_GTATOWN.validadeDias;
  if (!veiculos && valido) { const r = manterAnteriores(lista, antes?.veiculos, CAMPOS_VEICULO); lista = r.itens; n = r.n; }
  if (!valido) lista = lista.map(v => limparGtaTown(v, CAMPOS_VEICULO));
  cat.veiculos = lista;
  if (valido) cat.gtatown = { lidoEm, veiculos: n, fonte: FONTE_GTATOWN.site, licenca: FONTE_GTATOWN.licenca }; else delete cat.gtatown;
  gravarCatalogo(CATALOGO, cat);
  console.log(`GTA Town no catálogo: ${n} de ${lista.length} modelos com números.`);
}
