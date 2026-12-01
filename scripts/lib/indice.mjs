/*
 * public/data/fontes/index.json: a lista das bases que o site junta por cima dos dados próprios.
 * Só regrava quando alguma base mudou (3.22.1): antes, a data do índice mudava a cada rodada do robô e gerava
 * um commit (e uma release site-pronto) sem nada novo.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

/**
 * Junta as bases atualizadas agora às que já estavam no índice e grava, se algo mudou.
 * @param {string} idxPath caminho do index.json
 * @param {object[]} novas entradas das bases lidas agora (com id)
 * @returns {{ gravou: boolean; total: number }}
 */
export function gravarIndice(idxPath, novas, agora = new Date()) {
  let antes = null;
  try { antes = existsSync(idxPath) ? JSON.parse(readFileSync(idxPath, 'utf8')) : null; } catch { antes = null; }
  const antigo = Array.isArray(antes?.fontes) ? antes.fontes : [];
  const porId = new Map(antigo.map(f => [f.id, f]));
  for (const f of novas) porId.set(f.id, f);
  const fontes = [...porId.values()];
  if (antes && JSON.stringify(antigo) === JSON.stringify(fontes)) return { gravou: false, total: fontes.length };
  writeFileSync(idxPath, JSON.stringify({ app: 'gta6-leonida-mapa', tipo: 'indice-fontes', atualizadoEm: agora.toISOString(), fontes }, null, 2));
  return { gravou: true, total: fontes.length };
}
