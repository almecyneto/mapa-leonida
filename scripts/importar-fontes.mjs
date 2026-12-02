#!/usr/bin/env node
/*
 * Importa as bases abertas de pontos de GTA VI e publica em public/data/fontes/.
 *
 *   npm run importar-fontes                 baixa e converte as bases (hoje: Open GTA 6 Map, CC BY 4.0)
 *   npm run importar-fontes -- --gtadb      também baixa o landmarks.json do gtadb (GitHub) e refaz src/gtadb-base.ts
 *   npm run importar-fontes -- --arquivo=caminho/locations.json   converte um arquivo já baixado (sem internet)
 *   npm run importar-fontes -- --arquivo=locations.json --lugares=places.json   idem, com os lugares com nome
 *   npm run importar-fontes -- --so-mapa                                         só bairros e ruas (sem mexer nos pontos)
 *   npm run importar-fontes -- --so-mapa --bairros=districts.json --ruas=roads.json   idem, de arquivos já baixados
 *
 * Do Open GTA 6 Map vêm também os bairros (src/bairros-base.ts: o "onde fica" de cada ponto e a busca por bairro)
 * e as ruas (public/data/ruas.json: a rota de coleta pelas ruas). Ver scripts/lib/og-geo.mjs.
 *
 * O site lê public/data/fontes/index.json e junta os pontos por cima dos dados próprios, sem duplicar
 * (mesma subcategoria, quase no mesmo lugar = um ponto só). O GitHub Actions (.github/workflows/
 * atualizar-dados.yml) roda este script todo dia e publica se algo mudou: ninguém precisa mexer.
 *
 * Educação com as fontes: uma requisição por arquivo, com identificação, e cache local em .cache/
 * (se a fonte cair, o arquivo anterior continua valendo). Nada de contornar bloqueio.
 */
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { FONTE_OPENGTA6, converterOpenGta6 } from '../src/fontes/opengta6.js';
import { compactarMarcadores } from '../src/fontes/compactar.js';
import { OG_DADOS, compilarBairros, compilarRuas } from './lib/og-geo.mjs';
import { gravarIndice } from './lib/indice.mjs';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const SAIDA = join(RAIZ, 'public', 'data', 'fontes');
const CACHE = join(RAIZ, '.cache');
const arg = (nome, padrao) => {
  const a = process.argv.find(x => x === `--${nome}` || x.startsWith(`--${nome}=`));
  return a === undefined ? padrao : a.includes('=') ? a.slice(a.indexOf('=') + 1) : true;
};
const GTADB_URL = arg('gtadb-url', 'https://raw.githubusercontent.com/rolux/gtadb.org/main/map/data/6/landmarks.json');
const UA = `MapaLeonidaBot/1.0 (fan map, non-commercial; +https://github.com) node/${process.versions.node}`;

async function baixar(url, destino) {
  const r = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' } });
  if (!r.ok) throw new Error(`HTTP ${r.status} em ${url}`);
  const texto = await r.text();
  JSON.parse(texto); // só aceita JSON válido
  mkdirSync(dirname(destino), { recursive: true });
  writeFileSync(destino, texto);
  return texto;
}

async function importarOpenGta6() {
  const local = arg('arquivo', null);
  let texto;
  if (typeof local === 'string') texto = readFileSync(local, 'utf8');
  else {
    const cache = join(CACHE, 'opengta6-locations.json');
    try { texto = await baixar(FONTE_OPENGTA6.dados, cache); }
    catch (e) {
      if (!existsSync(cache)) throw e;
      console.warn(`  ! ${e.message}: usando a cópia anterior em .cache/`);
      texto = readFileSync(cache, 'utf8');
    }
  }
  // dicionário de tradução (feito à mão, no repositório): nomes e frases das descrições em português
  const arqTrad = join(RAIZ, 'public', 'data', 'traducoes', 'opengta6-pt.json');
  let traducoes;
  try { traducoes = JSON.parse(readFileSync(arqTrad, 'utf8')); }
  catch (e) { console.warn(`  ! sem dicionário de tradução (${e.code ?? e.message}): textos novos ficam em inglês`); }
  // lugares com nome (places.json), da mesma base: baixa junto; sem eles, segue só com locations.json
  let lugares;
  const arqLugares = arg('lugares', null);
  try {
    if (typeof arqLugares === 'string') lugares = JSON.parse(readFileSync(arqLugares, 'utf8'));
    else if (typeof local !== 'string') {
      const cacheL = join(CACHE, 'opengta6-places.json');
      try { lugares = JSON.parse(await baixar(FONTE_OPENGTA6.lugares, cacheL)); }
      catch (e) { if (!existsSync(cacheL)) throw e; console.warn(`  ! ${e.message}: usando a cópia anterior dos lugares`); lugares = JSON.parse(readFileSync(cacheL, 'utf8')); }
    }
  } catch (e) { console.warn(`  ! lugares com nome não baixados (${e.message}): seguem só os pontos`); }
  // zero spoiler (3.23): nomes das missões e capítulos guardados pelo importar-wiki (fora do site), para o filtro
  let nomesHistoria = [];
  try { nomesHistoria = JSON.parse(readFileSync(join(RAIZ, 'scripts', 'dados', 'nomes-da-historia.json'), 'utf8')).nomes ?? []; } catch { /* sem o arquivo: só as palavras (missão, capítulo…) */ }
  const { marcadores, relatorio } = converterOpenGta6(JSON.parse(texto), { traducoes, lugares, nomesHistoria });
  if (relatorio.semHistoria) console.log(`  zero spoiler: ${relatorio.semHistoria.textosLimpos} pontos com texto limpo, ${relatorio.semHistoria.fora} fora`);
  if (!marcadores.length) throw new Error('a base veio vazia ou num formato desconhecido; nada foi trocado');
  mkdirSync(SAIDA, { recursive: true });
  const destino = join(SAIDA, 'opengta6.json');
  // arquivo leve: crédito, etiquetas e legenda das fotos vão uma vez no cabeçalho ("padrao"); o site expande ao ler
  const { padrao, marcadores: compactos } = compactarMarcadores(marcadores, {
    fonte: FONTE_OPENGTA6.credito, tags: ['fonte-externa', FONTE_OPENGTA6.id],
    foto: { base: FONTE_OPENGTA6.base, legenda: 'Captura do local no jogo', credito: FONTE_OPENGTA6.creditoFoto },
  });
  // um ponto por linha (diffs legíveis no Git); se os pontos não mudaram, o arquivo fica igual (nada de commit diário à toa)
  const linhas = compactos.map(m => JSON.stringify(m));
  let geradoEm = new Date().toISOString();
  if (existsSync(destino)) {
    try {
      const antigo = JSON.parse(readFileSync(destino, 'utf8'));
      if (Array.isArray(antigo.marcadores) && antigo.marcadores.map(m => JSON.stringify(m)).join('\n') === linhas.join('\n')) geradoEm = antigo.geradoEm ?? geradoEm;
    } catch { /* arquivo antigo estragado: reescreve */ }
  }
  // semHistoria: os pontos já passaram pelo filtro de spoiler aqui (com os nomes das missões): o app não refaz (3.23)
  const cabecalho = { app: 'gta6-leonida-mapa', tipo: 'fonte', fonte: FONTE_OPENGTA6, geradoEm, semHistoria: 1, padrao,
    aviso: 'Pontos convertidos da base Open GTA 6 Map (fbritoferreira), sob CC BY 4.0. Nomes e descrições traduzidos para o português (public/data/traducoes/opengta6-pt.json); coordenadas convertidas para o mapa do site.', relatorio };
  writeFileSync(destino, JSON.stringify(cabecalho).replace(/}$/, ',"marcadores":[\n') + linhas.join(',\n') + '\n]}\n');
  console.log(`Open GTA 6 Map: ${relatorio.convertidos} de ${relatorio.total + (relatorio.lugares?.total ?? 0)} registros convertidos (${relatorio.foraDoMapa} fora do mapa)${relatorio.comFoto ? `, ${relatorio.comFoto} com foto real do lugar` : ""}.`);
  const subs = Object.entries(relatorio.porSub).sort((a, b) => b[1] - a[1]).map(([s, n]) => `${s} ${n}`).join(' · ');
  console.log(`  por subcategoria: ${subs}`);
  if (relatorio.lugares) { const lg = relatorio.lugares; console.log(`  lugares com nome: ${lg.convertidos} no mapa, ${lg.repetidos} já nos pontos, ${lg.genericos} só com nome genérico${Object.keys(lg.ignorados).length ? `, sem regra: ${JSON.stringify(lg.ignorados)}` : ''}`); }
  const tr = relatorio.traduzidos;
  console.log(`  tradução: ${tr.descricoes} descrições pelo dicionário, ${tr.descricoesEmIngles} ainda em inglês; ${tr.nomes} nomes pelo dicionário`);
  if (tr.descricoesEmIngles) console.log('  (frases novas na fonte: rode "npm run frases-novas" para listar o que falta traduzir)');
  const ign = Object.entries(relatorio.ignorados);
  if (ign.length) console.log(`  tipos sem regra (entraram em "Outros pontos das bases"; vale criar regra em src/fontes/opengta6.js): ${ign.map(([k, n]) => `${k} (${n})`).join(', ')}`);
  return { id: FONTE_OPENGTA6.id, arquivo: 'opengta6.json', nome: FONTE_OPENGTA6.nome, licenca: FONTE_OPENGTA6.licenca, url: FONTE_OPENGTA6.url, credito: FONTE_OPENGTA6.credito, total: marcadores.length, geradoEm };
}

async function importarGtadb() {
  const destino = join(CACHE, 'landmarks.json');
  await baixar(GTADB_URL, destino);
  const py = process.platform === 'win32' ? 'python' : 'python3';
  const r = spawnSync(py, [join('scripts', 'gerar_gtadb.py'), destino], { cwd: RAIZ, stdio: 'inherit' });
  if (r.error || r.status !== 0) throw new Error(`não consegui rodar ${py} scripts/gerar_gtadb.py (precisa de Python 3)`);
  console.log('gtadb: src/gtadb-base.ts atualizado (o site embute esses pontos no próximo build).');
}

/** Marca que a fonte foi lida hoje (scripts/resumir-mudancas.mjs só compara as fontes que deram certo). */
function marcarOk(nome) {
  try { mkdirSync(join(CACHE, 'ok'), { recursive: true }); writeFileSync(join(CACHE, 'ok', nome), new Date().toISOString()); } catch { /* sem cache: segue */ }
}

/** Lê um arquivo da base (local, baixado agora ou a cópia anterior do cache). */
async function lerOg(nome, local) {
  if (typeof local === 'string') return JSON.parse(readFileSync(local, 'utf8'));
  const cache = join(CACHE, `opengta6-${nome}`);
  try { return JSON.parse(await baixar(OG_DADOS + nome, cache)); }
  catch (e) {
    if (!existsSync(cache)) throw e;
    console.warn(`  ! ${e.message}: usando a cópia anterior de ${nome}`);
    return JSON.parse(readFileSync(cache, 'utf8'));
  }
}

/** Bairros (src/bairros-base.ts) e ruas (public/data/ruas.json) do Open GTA 6 Map. */
async function importarBairrosERuas() {
  const credito = 'Open GTA 6 Map (fbritoferreira), CC BY 4.0';
  // bairros: um por linha, sem data dentro (se nada mudou, o arquivo fica igual e não tem commit)
  const { bairros, pontos } = compilarBairros(await lerOg('districts.json', arg('bairros', null)));
  if (bairros.length < 3) throw new Error(`bairros: só ${bairros.length} na base; mantive o arquivo atual`);
  const ts = `/*
 * GERADO por scripts/importar-fontes.mjs a partir do districts.json do Open GTA 6 Map. Não edite à mão:
 * o GitHub Action refaz todo dia. Fonte: Open GTA 6 Map (fbritoferreira e colaboradores), CC BY 4.0
 * (https://github.com/fbritoferreira/gta6). Contornos convertidos para o mapa do site e simplificados.
 */
export const BAIRROS_FONTE = { nome: 'Open GTA 6 Map (fbritoferreira)', licenca: 'CC BY 4.0', url: 'https://github.com/fbritoferreira/gta6', credito: '${credito}' } as const;
/** [nome, ponto do rótulo, contornos (x, y, x, y…)] em unidades do mapa (largura 1000, altura 1396), do menor bairro para o maior. */
export type BairroLinha = [nome: string, rotulo: [number, number], aneis: number[][]];
export const BAIRROS: BairroLinha[] = [
${bairros.map(b => '  ' + JSON.stringify(b) + ',').join('\n')}
];
`;
  const arqTs = join(RAIZ, 'src', 'bairros-base.ts');
  if (!existsSync(arqTs) || readFileSync(arqTs, 'utf8') !== ts) writeFileSync(arqTs, ts);
  console.log(`Bairros: ${bairros.length} (${bairros.map(b => b[0]).join(', ')}), ${pontos} pontos de contorno → src/bairros-base.ts`);

  // ruas: grafo compacto; a data só muda quando o grafo muda
  const { grafo, relatorio } = compilarRuas(await lerOg('roads.json', arg('ruas', null)));
  if (relatorio.nos < 2000) throw new Error(`ruas: só ${relatorio.nos} nós no grafo; mantive o arquivo atual`);
  mkdirSync(SAIDA, { recursive: true });
  const destino = join(RAIZ, 'public', 'data', 'ruas.json');
  let geradoEm = new Date().toISOString();
  if (existsSync(destino)) {
    try { const a = JSON.parse(readFileSync(destino, 'utf8')); if (JSON.stringify(a.n) === JSON.stringify(grafo.n) && JSON.stringify(a.e) === JSON.stringify(grafo.e)) geradoEm = a.geradoEm ?? geradoEm; }
    catch { /* arquivo antigo estragado: reescreve */ }
  }
  const cab = { app: 'gta6-leonida-mapa', tipo: 'ruas', versao: 1, fonte: { nome: 'Open GTA 6 Map', licenca: 'CC BY 4.0', url: 'https://github.com/fbritoferreira/gta6', credito }, geradoEm,
    aviso: 'Ruas do Open GTA 6 Map (fbritoferreira), CC BY 4.0, convertidas para o mapa do site e montadas como grafo para a rota (scripts/lib/og-geo.mjs). n: nós em décimos de unidade, com diferença para o anterior; e: pares de nós, com diferença para o par anterior.',
    relatorio };
  writeFileSync(destino, JSON.stringify({ ...cab, n: grafo.n, e: grafo.e }) + '\n');
  console.log(`Ruas: ${relatorio.nos} nós e ${relatorio.ligacoes} ligações (${Math.round(relatorio.noMaior * 100)}% na rede principal; ${relatorio.cruzamentos} cortes em cruzamentos, ${relatorio.pontasLigadas} pontas e ${relatorio.pontes} pedaços ligados) → public/data/ruas.json`);
}

const aviso = msg => console.log(process.env.GITHUB_ACTIONS ? `::warning::${msg}` : `  ! ${msg}`);
async function main() {
  if (arg('so-mapa', false)) { // só bairros e ruas (sem mexer nos pontos)
    try { await importarBairrosERuas(); process.exit(0); } catch (e) { aviso(`bairros e ruas: ${e.message}`); process.exit(1); }
  }
  const fontes = [];
  let ok = 0, tentou = 0;
  tentou++; try { fontes.push(await importarOpenGta6()); ok++; marcarOk('opengta6'); } catch (e) { aviso(`Open GTA 6 Map: ${e.message}`); }
  if (!arg('sem-ruas', false) && (typeof arg('arquivo', null) !== 'string' || arg('ruas', null) || arg('bairros', null))) {
    try { await importarBairrosERuas(); } catch (e) { aviso(`bairros e ruas do Open GTA 6 Map: ${e.message}`); }
  }
  if (arg('gtadb', false)) { tentou++; try { await importarGtadb(); ok++; marcarOk('gtadb'); } catch (e) { aviso(`gtadb: ${e.message}`); } }
  if (fontes.length) {
    // mantém no índice as fontes que não foram atualizadas desta vez
    const { gravou, total } = gravarIndice(join(SAIDA, 'index.json'), fontes);
    console.log(`Índice: public/data/fontes/index.json (${total} fonte${total > 1 ? 's' : ''}${gravou ? '' : ', sem mudança'}).`);
  }
  // só falha de vez se nenhuma base deu certo (o que deu certo é publicado mesmo assim)
  process.exit(ok === 0 && tentou > 0 ? 1 : 0);
}
main();
