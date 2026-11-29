#!/usr/bin/env node
/*
 * Lista o que a Open GTA 6 Map ganhou de texto novo e ainda não está no dicionário de tradução
 * (public/data/traducoes/opengta6-pt.json).
 *
 *   npm run frases-novas                       usa a cópia baixada pelo importar-fontes (.cache/)
 *   npm run frases-novas -- --arquivo=locations.json
 *
 * Gera .cache/traduzir.tsv (inglês<TAB>vazio). Preencha a 2ª coluna e rode
 *   npm run frases-novas -- --juntar=.cache/traduzir.tsv
 * para levar as traduções para o dicionário. Linha sem tradução é ignorada (nome próprio, como
 * o de uma loja ou de um lugar do jogo, fica como está: é só deixar a 2ª coluna vazia).
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { frasesDe } from '../src/fontes/opengta6.js';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIC = join(RAIZ, 'public', 'data', 'traducoes', 'opengta6-pt.json');
const arg = nome => process.argv.find(x => x.startsWith(`--${nome}=`))?.split('=').slice(1).join('=');
const dic = JSON.parse(readFileSync(DIC, 'utf8'));

const juntar = arg('juntar');
if (juntar) {
  let n = 0;
  for (const linha of readFileSync(juntar, 'utf8').split('\n')) {
    const [tipo, en, pt] = linha.split('\t');
    if (!en || pt === undefined || !pt.trim()) continue;
    (tipo === 'nome' ? dic.nomes : dic.frases)[en] = pt.trim();
    n++;
  }
  const ordenar = o => Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
  dic.frases = ordenar(dic.frases); dic.nomes = ordenar(dic.nomes);
  writeFileSync(DIC, JSON.stringify(dic, null, 1) + '\n');
  console.log(`${n} traduções levadas para ${DIC}`);
  process.exit(0);
}

const fonte = arg('arquivo') ?? join(RAIZ, '.cache', 'opengta6-locations.json');
if (!existsSync(fonte)) { console.error(`Sem ${fonte}: rode antes "npm run importar-fontes" (ou passe --arquivo=).`); process.exit(1); }
const lista = JSON.parse(readFileSync(fonte, 'utf8'));
// tipos cujo nome é descritivo (os outros são nomes próprios: lojas, bares, veículos…)
const DESCRITIVOS = /^(random event|easter egg|hidden package|yellow loot box|scoop container|safe|treasure|meteorite|weapon pickup|waink curiosity|hunting|fishing spot|cocaine flamingo|parachuting|meditation spot|vehicle request|wyman car|kitty litter lab|collectible card|style magazine|gang operation|vehicle spawn|landmark|waink landmark|waink sculpture|luxury watch)$/i;
const frases = new Set(), nomes = new Set();
for (const r of Array.isArray(lista) ? lista : []) {
  for (const f of frasesDe(r?.description)) if (!(f in dic.frases)) frases.add(f);
  const nome = String(r?.name ?? '').trim();
  if (nome && DESCRITIVOS.test(String(r?.type ?? '')) && !(nome in dic.nomes)) nomes.add(nome);
}
mkdirSync(join(RAIZ, '.cache'), { recursive: true });
const saida = join(RAIZ, '.cache', 'traduzir.tsv');
writeFileSync(saida, [...[...frases].map(f => `frase\t${f}\t`), ...[...nomes].map(n => `nome\t${n}\t`)].join('\n') + '\n');
console.log(`${frases.size} frases e ${nomes.size} nomes sem tradução → ${saida}`);
