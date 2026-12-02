/*
 * Leitura de public/data/mudancas.json ("o que mudou nos dados", gravado pelo robô em
 * scripts/resumir-mudancas.mjs). Tudo é conferido: arquivo estranho ou quebrado vira null (a janela só não mostra).
 */
const DIA = /^\d{4}-\d{2}-\d{2}$/;
const contagem = o => {
  const out = {};
  if (o && typeof o === 'object' && !Array.isArray(o)) for (const [k, v] of Object.entries(o)) if (/^[a-z0-9-]{1,40}$/.test(k) && Number.isInteger(v) && v > 0 && v < 100000) out[k] = v;
  return out;
};
const soma = o => Object.values(o).reduce((a, b) => a + b, 0);
/** Subcategorias que não são pins do mapa (contam à parte). */
export const EXTRAS_MUDANCA = ['missao', 'trofeu', 'veiculo'];

/** @returns {import('./mudancas').Mudancas | null} */
export function mudancasValidas(j) {
  if (!j || typeof j !== 'object' || j.tipo !== 'mudancas' || !Array.isArray(j.dias)) return null;
  const dias = [];
  for (const d of j.dias.slice(0, 60)) {
    if (!d || typeof d.dia !== 'string' || !DIA.test(d.dia)) continue;
    const entraram = contagem(d.entraram), sairam = contagem(d.sairam);
    delete entraram.missao; delete sairam.missao; // 3.23 (zero spoiler): missão não aparece, nem em resumo antigo
    const novos = (Array.isArray(d.novos) ? d.novos : []).slice(0, 60)
      .filter(x => Array.isArray(x) && typeof x[0] === 'string' && typeof x[1] === 'string' && typeof x[2] === 'string' && x[0].length < 200 && x[2] !== 'missao')
      .map(x => ({ id: x[0], titulo: x[1].slice(0, 120), sub: x[2].slice(0, 40) }));
    if (!soma(entraram) && !soma(sairam)) continue;
    dias.push({ dia: d.dia, entraram, sairam, novos, total: Number.isInteger(d.total) && d.total >= 0 ? d.total : 0 });
  }
  dias.sort((a, b) => (a.dia < b.dia ? 1 : -1));
  return { desde: typeof j.desde === 'string' && DIA.test(j.desde) ? j.desde : '', dias };
}

/** Pins (sem missões, troféus e veículos) numa contagem. */
export const pinsNa = o => Object.entries(o).filter(([k]) => !EXTRAS_MUDANCA.includes(k)).reduce((a, [, n]) => a + n, 0);

/** "30/11" (ou "30/11/2025" se for de outro ano que o de `hoje`). */
export function diaCurto(dia, hoje = new Date()) {
  const [a, m, d] = dia.split('-');
  return a === String(hoje.getFullYear()) ? `${d}/${m}` : `${d}/${m}/${a}`;
}
