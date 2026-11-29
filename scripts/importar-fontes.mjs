#!/usr/bin/env node
/*
 * Importa as bases abertas de pontos de GTA VI e publica em public/data/fontes/.
 *
 *   npm run importar-fontes                 baixa e converte as bases (hoje: Open GTA 6 Map, CC BY 4.0)
 *   npm run importar-fontes -- --gtadb      também baixa o landmarks.json do gtadb (GitHub) e refaz src/gtadb-base.ts
 *   npm run importar-fontes -- --arquivo=caminho/locations.json   converte um arquivo já baixado (sem internet)
 *   npm run importar-fontes -- --arquivo=locations.json --lugares=places.json   idem, com os lugares com nome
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
  const { marcadores, relatorio } = converterOpenGta6(JSON.parse(texto), { traducoes, lugares });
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
  const cabecalho = { app: 'gta6-leonida-mapa', tipo: 'fonte', fonte: FONTE_OPENGTA6, geradoEm, padrao,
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

const aviso = msg => console.log(process.env.GITHUB_ACTIONS ? `::warning::${msg}` : `  ! ${msg}`);
async function main() {
  const fontes = [];
  let ok = 0, tentou = 0;
  tentou++; try { fontes.push(await importarOpenGta6()); ok++; } catch (e) { aviso(`Open GTA 6 Map: ${e.message}`); }
  if (arg('gtadb', false)) { tentou++; try { await importarGtadb(); ok++; } catch (e) { aviso(`gtadb: ${e.message}`); } }
  if (fontes.length) {
    // mantém no índice as fontes que não foram atualizadas desta vez
    const idxPath = join(SAIDA, 'index.json');
    const antigo = existsSync(idxPath) ? JSON.parse(readFileSync(idxPath, 'utf8')).fontes ?? [] : [];
    const porId = new Map(antigo.map(f => [f.id, f]));
    fontes.forEach(f => porId.set(f.id, f));
    writeFileSync(idxPath, JSON.stringify({ app: 'gta6-leonida-mapa', tipo: 'indice-fontes', atualizadoEm: new Date().toISOString(), fontes: [...porId.values()] }, null, 2));
    console.log(`Índice: public/data/fontes/index.json (${porId.size} fonte${porId.size > 1 ? 's' : ''}).`);
  }
  // só falha de vez se nenhuma base deu certo (o que deu certo é publicado mesmo assim)
  process.exit(ok === 0 && tentou > 0 ? 1 : 0);
}
main();
