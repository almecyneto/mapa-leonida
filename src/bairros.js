/*
 * Em que bairro fica um ponto. Os contornos vêm de src/bairros-base.ts, que o robô refaz todo dia a partir do
 * Open GTA 6 Map (fbritoferreira, CC BY 4.0; ver scripts/lib/og-geo.mjs). Fora deles, o ponto fica só com o condado.
 */
const caixas = new WeakMap();

/** Caixa (x0, y0, x1, y1) de cada contorno, guardada para não refazer a conta. */
function caixasDe(bairro) {
  let c = caixas.get(bairro);
  if (!c) {
    c = bairro[2].map(anel => {
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (let i = 0; i < anel.length; i += 2) { x0 = Math.min(x0, anel[i]); x1 = Math.max(x1, anel[i]); y0 = Math.min(y0, anel[i + 1]); y1 = Math.max(y1, anel[i + 1]); }
      return [x0, y0, x1, y1];
    });
    caixas.set(bairro, c);
  }
  return c;
}

/** Dentro do contorno (x, y, x, y…)? Regra par-ímpar: buraco dentro de outro contorno conta como fora. */
export function dentroDoAnel(anel, x, y) {
  let dentro = false;
  for (let i = 0, j = anel.length - 2; i < anel.length; j = i, i += 2) {
    const xi = anel[i], yi = anel[i + 1], xj = anel[j], yj = anel[j + 1];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) dentro = !dentro;
  }
  return dentro;
}

/**
 * Nome do bairro onde fica o ponto, ou '' se não estiver em nenhum.
 * @param {[string, [number, number], number[][]][]} bairros
 * @param {[number, number]} p
 */
export function bairroEm(bairros, p) {
  if (!Array.isArray(p) || !Number.isFinite(p[0]) || !Number.isFinite(p[1])) return '';
  const [x, y] = p;
  for (const b of bairros) {
    const cx = caixasDe(b);
    let dentro = false;
    for (let k = 0; k < b[2].length; k++) {
      const [x0, y0, x1, y1] = cx[k];
      if (x < x0 || x > x1 || y < y0 || y > y1) continue;
      if (dentroDoAnel(b[2][k], x, y)) dentro = !dentro;
    }
    if (dentro) return b[0];
  }
  return '';
}
