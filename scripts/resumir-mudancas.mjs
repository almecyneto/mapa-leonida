#!/usr/bin/env node
/*
 * O que mudou nos dados hoje: roda no robô (atualizar-dados.yml) depois de baixar as bases.
 *
 *   node scripts/resumir-mudancas.mjs           compara com a última leitura e grava o resumo
 *   node scripts/resumir-mudancas.mjs --todas   (fora do GitHub) considera todas as fontes lidas agora
 *
 * Grava:
 *   public/data/mudancas.json   os últimos 30 dias em que algo mudou (janela Novidades e guia/novidades)
 *   scripts/estado/pontos-vistos.json  o que já foi visto (códigos curtos dos ids), para comparar amanhã
 *   .cache/resumo-mudancas.txt         uma linha para o commit do robô ("+12 pontos, 3 saíram · +1 missão")
 *
 * Os dois primeiros ficam fora do zip do projeto: extrair uma versão nova não apaga o histórico do robô.
 * Fonte que não foi lida hoje (site fora do ar) não entra na conta: fica o estado de antes, sem notícia falsa.
 * Primeira vez (sem estado): só guarda o retrato de hoje.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { coletar, compararFonte, diaBrasilia, frase, registrar, retrato } from './lib/mudancas.mjs';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const ARQ_ESTADO = join(RAIZ, 'scripts', 'estado', 'pontos-vistos.json');
const ARQ_RESUMO = join(RAIZ, 'public', 'data', 'mudancas.json');
const ARQ_FRASE = join(RAIZ, '.cache', 'resumo-mudancas.txt');
const aviso = msg => console.log(process.env.GITHUB_ACTIONS ? `::warning::${msg}` : `  ! ${msg}`);
const ler = (arq, json = true) => { try { const t = readFileSync(join(RAIZ, arq), 'utf8'); return json ? JSON.parse(t) : t; } catch { return undefined; } };

const agora = coletar({
  proprios: ler('public/data/markers.json'),
  opengta6: ler('public/data/fontes/opengta6.json'),
  gtawiki: ler('public/data/fontes/gtawiki.json'),
  gtadbTs: ler('src/gtadb-base.ts', false),
  wikiTs: ler('src/wiki-base.ts', false),
  veiculos: ler('public/data/veiculos.json'),
});

// fontes lidas hoje: os importadores deixam .cache/ok/<nome>; os dados do próprio repositório sempre contam
const todas = process.argv.includes('--todas') || !process.env.GITHUB_ACTIONS;
const okDir = join(RAIZ, '.cache', 'ok');
const okHoje = new Set(['proprios', 'veiculos', ...(existsSync(okDir) ? readdirSync(okDir) : [])]);
if (okHoje.has('wiki')) okHoje.add('trofeus');
const lida = f => todas || okHoje.has(f);

let estado;
try { estado = JSON.parse(readFileSync(ARQ_ESTADO, 'utf8')); } catch { estado = null; }
const VERSAO_ESTADO = 3;
const antes = estado && typeof estado.fontes === 'object' ? { ...estado.fontes } : {};
// estado de antes da 3.22.1: os ids de troféus mudaram de formato (sem maiúscula); antes da 3.23 havia missões e os
// troféus da história (zero spoiler: saíram). Missões somem do estado; troféus viram base de novo, sem notícia.
if (estado && (estado.versao ?? 1) < 3) { delete antes.missoes; delete antes.trofeus; }
delete antes.missoes;
const novoEstado = { ...antes };
const entraram = [], sairam = {};
for (const [f, itens] of Object.entries(agora)) {
  if (!antes[f]) { novoEstado[f] = retrato(itens); console.log(`  ${f}: primeira leitura (${itens.length}), guardada como base`); continue; }
  if (!lida(f)) { console.log(`  ${f}: não foi lida hoje, fica como estava`); continue; }
  const r = compararFonte(antes[f], itens);
  if (r.suspeito) {
    aviso(`${f}: ${r.suspeito}. Não entrou no resumo do dia.`);
    if (r.suspeito.includes('sumiram')) continue; // leitura quebrada: amanhã compara com o de antes
    novoEstado[f] = retrato(itens); continue;      // ids trocados: vira a nova base, sem notícia
  }
  novoEstado[f] = retrato(itens);
  entraram.push(...r.entraram);
  for (const [s, n] of Object.entries(r.sairam)) sairam[s] = (sairam[s] ?? 0) + n;
  const ns = Object.values(r.sairam).reduce((a, b) => a + b, 0);
  if (r.entraram.length || ns) console.log(`  ${f}: +${r.entraram.length}, −${ns}`);
}

const total = ['proprios', 'opengta6', 'gtawiki', 'gtadb'].reduce((a, f) => a + (agora[f]?.length ?? 0), 0);
let resumo;
try { resumo = JSON.parse(readFileSync(ARQ_RESUMO, 'utf8')); } catch { resumo = null; }
// 3.23 (zero spoiler): dias antigos com missões perdem essa parte (e o dia que só tinha missão sai)
if (resumo && Array.isArray(resumo.dias)) {
  resumo.dias = resumo.dias.map(d => ({ ...d, entraram: semMissao(d.entraram), sairam: semMissao(d.sairam), novos: (d.novos ?? []).filter(x => x?.[2] !== 'missao') }))
    .filter(d => Object.keys(d.entraram ?? {}).length || Object.keys(d.sairam ?? {}).length);
}
function semMissao(o) { const { missao, ...resto } = o ?? {}; return resto; }
const novoResumo = registrar(resumo, { dia: diaBrasilia(), entraram, sairam, total });
const linha = frase(entraram, sairam);

// só grava o que mudou (sem commit diário à toa)
const gravar = (arq, obj, bonito) => {
  const texto = (bonito ? JSON.stringify(obj, null, 1) : JSON.stringify(obj)) + '\n';
  if (existsSync(arq) && readFileSync(arq, 'utf8') === texto) return false;
  mkdirSync(dirname(arq), { recursive: true }); writeFileSync(arq, texto); return true;
};
const est = { app: 'gta6-leonida-mapa', tipo: 'estado-robo', versao: VERSAO_ESTADO, aviso: 'Gerado pelo robô (scripts/resumir-mudancas.mjs). Códigos curtos dos ids já vistos em cada fonte, por subcategoria. Não edite.', fontes: Object.fromEntries(Object.keys(novoEstado).sort().map(k => [k, novoEstado[k]])) };
gravar(ARQ_ESTADO, est, true);
if (!resumo || linha) gravar(ARQ_RESUMO, novoResumo, false);
mkdirSync(dirname(ARQ_FRASE), { recursive: true });
writeFileSync(ARQ_FRASE, linha);
console.log(linha ? `Mudanças de hoje: ${linha}` : 'Mudanças de hoje: nada de novo nos pontos.');
