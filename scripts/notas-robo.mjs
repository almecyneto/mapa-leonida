#!/usr/bin/env node
/* Imprime o texto do robô para a release site-pronto (ver scripts/lib/notas-robo.mjs). Nunca falha: sem dados, imprime nada. */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { notasRobo } from './lib/notas-robo.mjs';
const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const ler = f => { try { return JSON.parse(readFileSync(join(RAIZ, f), 'utf8')); } catch { return undefined; } };
try {
  process.stdout.write(notasRobo({ mudancas: ler('public/data/mudancas.json'), opengta6: ler('public/data/fontes/opengta6.json')?.relatorio, gtawiki: ler('public/data/fontes/gtawiki.json')?.relatorio }) + '\n');
} catch { process.stdout.write('\n'); }
