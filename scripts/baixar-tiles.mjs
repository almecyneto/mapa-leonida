#!/usr/bin/env node
/*
 * Baixa os blocos do mapa detalhado (gtadb.org, dados sob CC BY 4.0) do
 * repositório público no GitHub, no mesmo commit que o app usa. O gtadb pede
 * para não buscar mídia ao vivo do site deles e sim usar o git, então este
 * script usa clone parcial + sparse-checkout (só a pasta dos blocos).
 *
 * Uso:
 *   node scripts/baixar-tiles.mjs [pasta-destino] [--nivel-max=6]
 *
 * Padrão: pasta "tiles-gtadb", níveis 0 a 6. O nível 6 sozinho tem cerca de
 * 23 mil arquivos; se o seu host tiver limite de arquivos, use um
 * armazenamento de objetos (ex.: Cloudflare R2) e aponte VITE_TILES_URL para
 * ele, por exemplo https://blocos.seu-dominio.com.br/{z}/{z},{y},{x}.jpg
 * Precisa do git instalado.
 */
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const COMMIT = '3e7fac70f7cfef612d5958ba2253133e60095e26'; // o mesmo de GTADB_COMMIT em src/App.tsx
const REPO = 'https://github.com/rolux/gtadb.org.git';
const PASTA = 'maps/tiles/6/day';

const args = process.argv.slice(2);
const destino = resolve(args.find(a => !a.startsWith('--')) ?? 'tiles-gtadb');
const nivelArg = args.find(a => a.startsWith('--nivel-max='));
const nivelMax = Math.min(6, Math.max(1, Number(nivelArg ? nivelArg.split('=')[1] : 6) || 6));
const niveis = Array.from({ length: nivelMax + 1 }, (_, z) => z);

const tmp = mkdtempSync(join(tmpdir(), 'gtadb-'));
const git = (...a) => execFileSync('git', a, { cwd: tmp, stdio: 'inherit' });
try {
  console.log(`Baixando os níveis ${niveis.join(', ')} do gtadb (commit ${COMMIT.slice(0, 7)})…`);
  git('init', '-q');
  git('remote', 'add', 'origin', REPO);
  git('sparse-checkout', 'set', '--no-cone', ...niveis.map(z => `/${PASTA}/${z}/`));
  git('fetch', '--depth=1', '--filter=blob:none', 'origin', COMMIT);
  git('checkout', '-q', 'FETCH_HEAD');
  const origem = join(tmp, PASTA);
  if (!existsSync(origem)) throw new Error(`a pasta ${PASTA} não veio no commit ${COMMIT}`);
  mkdirSync(destino, { recursive: true });
  cpSync(origem, destino, { recursive: true });
  writeFileSync(join(destino, 'CREDITOS.txt'),
    'Blocos do mapa de Leonida (GTA VI): gtadb.org and all contributors.\n' +
    'Licença: Creative Commons Attribution 4.0 International (CC BY 4.0) — https://creativecommons.org/licenses/by/4.0/\n' +
    `Fonte: ${REPO} (commit ${COMMIT}, pasta ${PASTA}). Arquivos sem alteração.\n` +
    'Leonida, Grand Theft Auto e nomes relacionados são da Rockstar Games.\n');
  console.log(`Pronto: ${destino}`);
  console.log('Modelo para VITE_TILES_URL: https://SEU-HOST/CAMINHO/{z}/{z},{y},{x}.jpg');
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
