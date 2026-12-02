/*
 * Regra do contador de acessos (3.11; 3.22.2: todo acesso conta), separada para ser testada.
 * O total fica no servidor (public/contador.php).
 */
export const BASE_VISITAS = 200;
const ROBO = /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|whatsapp|telegram/i;
/**
 * Conta este acesso? Desde a 3.22.2, toda vez que o mapa abre conta: F5, outra aba e voltar logo depois, tudo soma.
 * Só robô (Google, prévia de link do WhatsApp/Telegram, navegador automático) não conta.
 * @param {string} ua navigator.userAgent
 */
export function deveContarVisita(ua) {
  return !ROBO.test(String(ua || ''));
}
/** Total válido vindo do servidor (número inteiro, a partir de 200), ou null. */
export function totalValido(v) {
  const n = Number(v);
  return Number.isFinite(n) && n >= BASE_VISITAS && n < 1e12 ? Math.round(n) : null;
}
