/*
 * Regra do contador de acessos (3.11), separada para ser testada.
 * O total fica no servidor (public/contador.php; sem PHP, a função contar_visita do Supabase).
 */
export const BASE_VISITAS = 200;
/** 30 min: voltar antes disso não conta como acesso novo (é a mesma visita). */
export const JANELA_VISITA = 30 * 60 * 1000;
const ROBO = /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|whatsapp|telegram/i;
/**
 * Conta este acesso? Uma vez por sessão (F5 e abas abertas juntas não contam), não antes de 30 min da última
 * contagem neste navegador, e robô não conta.
 * @param {number} agora Date.now()
 * @param {string | null} sessao marca da sessão (sessionStorage)
 * @param {string | null} ultima hora da última contagem (localStorage)
 * @param {string} ua navigator.userAgent
 */
export function deveContarVisita(agora, sessao, ultima, ua) {
  if (sessao) return false;
  if (ROBO.test(String(ua || ''))) return false;
  const t = Number(ultima);
  return !(Number.isFinite(t) && t > 0 && agora - t >= 0 && agora - t < JANELA_VISITA);
}
/** Total válido vindo do servidor (número inteiro, a partir de 200), ou null. */
export function totalValido(v) {
  const n = Number(v);
  return Number.isFinite(n) && n >= BASE_VISITAS && n < 1e12 ? Math.round(n) : null;
}
