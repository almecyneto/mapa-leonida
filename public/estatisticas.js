/*
 * Acessos por dia (3.16) — página estatisticas.html.
 * Lê contador.php?acao=dias (hospedagem com PHP); sem PHP, a função acessos_por_dia do Supabase
 * (com a chave PÚBLICA de data/nuvem.json). Só números do dia: nada sobre quem acessou.
 * As funções de cálculo são exportadas para os testes (tests/leitores.test.mjs).
 */
export const FUSO = 'America/Sao_Paulo';

/** Data de hoje (AAAA-MM-DD) no fuso de Brasília. */
export function hojeEm(agora = new Date(), fuso = FUSO) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: fuso, year: 'numeric', month: '2-digit', day: '2-digit' }).format(agora);
}
/** Soma n dias a uma data AAAA-MM-DD. */
export function somarDias(iso, n) {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
/** Série contínua dos últimos n dias até hoje; dia sem registro vale 0. */
export function serieDeDias(mapa, n, hoje) {
  const out = [];
  for (let i = n - 1; i >= 0; i--) {
    const dia = somarDias(hoje, -i), v = Number(mapa && mapa[dia]);
    out.push({ dia, visitas: Number.isFinite(v) && v > 0 ? Math.round(v) : 0 });
  }
  return out;
}
/** Números do topo da página. */
export function resumo(serie) {
  const soma = serie.reduce((s, d) => s + d.visitas, 0);
  const melhor = serie.reduce((m, d) => (d.visitas > m.visitas ? d : m), { dia: '', visitas: 0 });
  const ult7 = serie.slice(-7);
  const media7 = ult7.length ? Math.round((ult7.reduce((s, d) => s + d.visitas, 0) / ult7.length) * 10) / 10 : 0;
  return { soma, melhor, media7, hoje: serie.at(-1)?.visitas ?? 0, ontem: serie.at(-2)?.visitas ?? 0, comAcesso: serie.filter(d => d.visitas > 0).length };
}
/** Linhas do Supabase [{dia, visitas}] → {dia: visitas}. */
export function deLinhas(linhas) {
  const m = {};
  if (Array.isArray(linhas)) for (const l of linhas) if (l && /^\d{4}-\d{2}-\d{2}$/.test(String(l.dia))) m[String(l.dia)] = Number(l.visitas) || 0;
  return m;
}
/** Chave secreta do Supabase nunca vai no navegador (sb_secret_ ou JWT service_role). */
export function chaveSecreta(k) {
  if (/^sb_secret_/i.test(k)) return true;
  if (k.startsWith('eyJ')) { try { return /service_role/.test(atob(k.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); } catch { return false; } }
  return false;
}
const num = n => Number(n).toLocaleString('pt-BR');
const dm = iso => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
const SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const diaSemana = iso => SEMANA[new Date(`${iso}T12:00:00Z`).getUTCDay()];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** Gráfico de barras em SVG (sem biblioteca). */
export function graficoSvg(serie, hoje) {
  const L = 22, gap = 4, larg = serie.length * L, alt = 220, topo = 16, base = 30;
  const max = Math.max(1, ...serie.map(d => d.visitas));
  const passo = max <= 5 ? 1 : Math.ceil(max / 4 / 5) * 5;
  const teto = Math.ceil(max / passo) * passo;
  const y = v => topo + (alt - topo - base) * (1 - v / teto);
  const rotulo = Math.max(1, Math.ceil(serie.length / 10));
  let s = `<svg viewBox="-34 0 ${larg + 40} ${alt}" width="${larg + 40}" height="${alt}" role="img" aria-label="Acessos por dia, últimos ${serie.length} dias">`;
  for (let v = 0; v <= teto; v += passo)
    s += `<line x1="0" x2="${larg}" y1="${y(v)}" y2="${y(v)}" class="grade"/><text x="-8" y="${y(v) + 4}" class="eixo" text-anchor="end">${num(v)}</text>`;
  serie.forEach((d, i) => {
    const x = i * L + gap / 2, h = y(0) - y(d.visitas);
    s += `<rect x="${x}" y="${y(d.visitas)}" width="${L - gap}" height="${Math.max(h, d.visitas ? 2 : 0)}" rx="4" class="${d.dia === hoje ? 'barra hoje' : 'barra'}"><title>${diaSemana(d.dia)} ${dm(d.dia)}: ${num(d.visitas)} ${d.visitas === 1 ? 'acesso' : 'acessos'}</title></rect>`;
    if ((serie.length - 1 - i) % rotulo === 0) s += `<text x="${x + (L - gap) / 2}" y="${alt - 10}" class="eixo" text-anchor="middle">${dm(d.dia)}</text>`;
  });
  return `${s}</svg>`;
}

async function doServidor(n) {
  const r = await fetch(`contador.php?acao=dias&n=${n}`, { cache: 'no-store' });
  if (!r.ok || !(r.headers.get('content-type') || '').includes('json')) return null;
  const j = await r.json();
  return j && j.dias && typeof j.dias === 'object' ? { fonte: 'servidor', total: j.total, dias: j.dias, desde: j.desde } : null;
}
async function doSupabase(n) {
  const r = await fetch('data/nuvem.json', { cache: 'no-cache' });
  if (!r.ok) return null;
  const c = await r.json();
  const url = String(c.supabaseUrl || '').trim().replace(/\/+$/, ''), chave = String(c.chavePublica || c.supabaseAnonKey || c.anonKey || '').trim();
  if (!/^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)+(:\d+)?$/i.test(url) || !chave || chaveSecreta(chave)) return null;
  const h = { apikey: chave, 'Content-Type': 'application/json' };
  if (chave.startsWith('eyJ')) h.Authorization = `Bearer ${chave}`;
  const rpc = (fn, corpo) => fetch(`${url}/rest/v1/rpc/${fn}`, { method: 'POST', headers: h, body: JSON.stringify(corpo) }).then(x => (x.ok ? x.json() : null));
  const [linhas, total] = await Promise.all([rpc('acessos_por_dia', { p_dias: n }), rpc('contar_visita', { somar: false })]);
  return Array.isArray(linhas) ? { fonte: 'supabase', total, dias: deLinhas(linhas), desde: null } : null;
}
/** Tenta o contador.php; sem PHP, o Supabase. */
export async function carregar(n) {
  try { const a = await doServidor(n); if (a) return a; } catch { /* sem PHP */ }
  try { const b = await doSupabase(n); if (b) return b; } catch { /* sem nuvem */ }
  return null;
}

function cartao(rotulo, valor, extra = '') {
  return `<div class="cartao"><span>${esc(rotulo)}</span><b>${valor}</b>${extra ? `<small>${extra}</small>` : ''}</div>`;
}
async function montar(n) {
  const alvo = document.getElementById('painel');
  alvo.setAttribute('aria-busy', 'true');
  const d = await carregar(n);
  alvo.removeAttribute('aria-busy');
  if (!d) {
    alvo.innerHTML = `<p class="aviso">Não deu para ler os acessos. Confira se o <b>contador.php</b> está no servidor (hospedagem com PHP) ou, sem PHP, se o <b>data/nuvem.json</b> está preenchido e o <b>supabase/schema.sql</b> da versão 3.16 foi rodado.</p>`;
    return;
  }
  const hoje = hojeEm(), serie = serieDeDias(d.dias, n, hoje), r = resumo(serie);
  const vazio = !Object.keys(d.dias).length;
  alvo.innerHTML =
    `<div class="cartoes" data-cartoes>
      ${cartao('Hoje', num(r.hoje), `ontem: ${num(r.ontem)}`)}
      ${cartao('Média por dia', num(r.media7), 'últimos 7 dias')}
      ${cartao('Melhor dia', r.melhor.visitas ? num(r.melhor.visitas) : '—', r.melhor.visitas ? `${diaSemana(r.melhor.dia)} ${dm(r.melhor.dia)}` : '')}
      ${cartao(`Últimos ${n} dias`, num(r.soma), `${r.comAcesso} ${r.comAcesso === 1 ? 'dia' : 'dias'} com acesso`)}
      ${cartao('Total no mapa', d.total != null ? num(d.total) : '—', 'o número que aparece no site')}
    </div>
    ${vazio ? '<p class="aviso" data-sem-dias>Ainda não há dias registrados. A contagem por dia começou na versão 3.16: os números aparecem a partir do primeiro acesso depois de publicar.</p>' : ''}
    <figure class="grafico" data-grafico>${graficoSvg(serie, hoje)}</figure>
    <details><summary>Ver dia a dia</summary><table><tr><th>Dia</th><th>Acessos</th></tr>
      ${serie.slice().reverse().map(x => `<tr><td>${diaSemana(x.dia)} ${dm(x.dia)}/${x.dia.slice(0, 4)}</td><td>${num(x.visitas)}</td></tr>`).join('')}
    </table></details>
    <p class="muted">Fonte: ${d.fonte === 'servidor' ? 'contador.php (servidor do site)' : 'Supabase'} · dias no horário de Brasília · atualizado às ${new Date().toLocaleTimeString('pt-BR', { timeZone: FUSO, hour: '2-digit', minute: '2-digit' })}.</p>`;
  const fig = alvo.querySelector('[data-grafico]');
  if (fig) fig.scrollLeft = fig.scrollWidth; // no celular, começa mostrando os dias mais recentes
}

if (typeof document !== 'undefined') {
  let n = 30;
  const botoes = [...document.querySelectorAll('[data-periodo]')];
  const marcar = () => botoes.forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.periodo) === n)));
  botoes.forEach(b => b.addEventListener('click', () => { n = Number(b.dataset.periodo); marcar(); void montar(n); }));
  marcar(); void montar(n);
}
