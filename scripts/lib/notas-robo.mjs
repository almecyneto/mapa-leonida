/*
 * Texto do robô para a release site-pronto (gerar-site.yml): a última mudança nos dados e o que ele ainda não sabe
 * classificar sozinho (tipos novos, páginas sem regra, frases em inglês). Lê só arquivos que já estão no repositório.
 */
const soma = o => Object.values(o ?? {}).reduce((a, b) => a + (Number.isInteger(b) ? b : 0), 0);
const EXTRA = { missao: ['missão', 'missões'], trofeu: ['troféu', 'troféus'], veiculo: ['veículo', 'veículos'] };
const pins = o => Object.entries(o ?? {}).filter(([k]) => !(k in EXTRA)).reduce((a, [, n]) => a + (Number.isInteger(n) ? n : 0), 0);
const lista = (o, max = 6) => {
  const e = Object.entries(o ?? {}).filter(([, n]) => Number.isInteger(n) && n > 0).sort((a, b) => b[1] - a[1]);
  return e.slice(0, max).map(([k, n]) => `${k} (${n})`).join(', ') + (e.length > max ? ` e mais ${e.length - max}` : '');
};

/**
 * @param {{ mudancas?: any; opengta6?: any; gtawiki?: any }} d mudancas.json e os "relatorio" das bases
 * @returns {string} markdown (vazio se não tiver nada para contar)
 */
export function notasRobo({ mudancas, opengta6, gtawiki } = {}) {
  const out = [];
  const d = Array.isArray(mudancas?.dias) ? mudancas.dias[0] : null;
  if (d && typeof d.dia === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d.dia)) {
    const [a, m, dd] = d.dia.split('-');
    const partes = [];
    const e = pins(d.entraram), s = pins(d.sairam);
    if (e) partes.push(`+${e} ${e > 1 ? 'pontos' : 'ponto'}`);
    if (s) partes.push(`${s} ${s > 1 ? 'saíram' : 'saiu'}`);
    for (const [k, [um, varios]] of Object.entries(EXTRA)) { const n = d.entraram?.[k]; if (Number.isInteger(n) && n > 0) partes.push(`+${n} ${n > 1 ? varios : um}`); }
    if (partes.length) out.push(`**Última mudança nos dados (${dd}/${m}/${a}):** ${partes.join(', ')}. O detalhe fica no mapa, em Novidades (toque no número da versão, no rodapé do painel Camadas).`);
  }
  const pend = [];
  const tipos = opengta6?.ignorados;
  if (soma(tipos)) pend.push(`Open GTA 6 Map, tipos novos sem regra (entraram em "Outros pontos das bases"): ${lista(tipos)}`);
  const ingles = opengta6?.traduzidos?.descricoesEmIngles;
  if (Number.isInteger(ingles) && ingles > 0) pend.push(`${ingles} ${ingles > 1 ? 'descrições ainda em inglês' : 'descrição ainda em inglês'} (frases novas da Open GTA 6 Map)`);
  const sem = gtawiki?.semRegra;
  if (soma(sem)) pend.push(`GTA Wiki, páginas sem regra (entraram em "Outros pontos das bases"): ${lista(sem)}`);
  if (pend.length) out.push(['**O que o robô ainda não sabe classificar** (já aparece no mapa, mas vale pedir uma regra ou tradução):', ...pend.map(p => `- ${p}`)].join('\n'));
  return out.join('\n\n');
}
