/*
 * Conta do jogador (login com e-mail, sem senha): as peças puras, sem React.
 * • lerConfigNuvem: confere o arquivo data/nuvem.json (endereço do Supabase e a chave PÚBLICA).
 * • chaveSecreta: recusa a chave secreta do Supabase, que nunca pode ir para um site.
 * • mensagemDeErroConta: traduz os erros do servidor de contas para o jogador.
 * O login em si (pedir código, confirmar, sincronizar) fica no App.tsx, seção NUVEM.
 */

export interface ConfigNuvem { url: string; chave: string; google: boolean }
export interface ErroConta { status: number; codigo: string; msg: string }

/** true para a chave secreta (sb_secret_… ou a antiga service_role em JWT): essa nunca pode ficar no site. */
export function chaveSecreta(chave: string): boolean {
  const k = chave.trim();
  if (k.startsWith('sb_secret_')) return true;
  if (!k.startsWith('eyJ')) return false;
  try {
    let meio = (k.split('.')[1] ?? '').replace(/-/g, '+').replace(/_/g, '/');
    while (meio.length % 4) meio += '=';
    const corpo = JSON.parse(atob(meio)) as { role?: string };
    return corpo.role === 'service_role';
  } catch { return false; }
}

/**
 * Configuração da nuvem lida de data/nuvem.json:
 *   { "supabaseUrl": "https://SEU-PROJETO.supabase.co", "chavePublica": "sb_publishable_…", "google": false }
 * Devolve null se faltar algo, se o endereço não for https ou se a chave for a secreta.
 */
export function lerConfigNuvem(raw: unknown): ConfigNuvem | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const o = raw as Record<string, unknown>;
  const url = typeof o.supabaseUrl === 'string' ? o.supabaseUrl.trim().replace(/\/+$/, '') : '';
  const bruta = [o.chavePublica, o.supabaseAnonKey, o.anonKey].find(v => typeof v === 'string' && v.trim());
  const chave = typeof bruta === 'string' ? bruta.trim() : '';
  if (!/^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)+(:\d+)?$/i.test(url)) return null;
  if (!chave || /\s/.test(chave) || chave.length > 600) return null;
  if (chaveSecreta(chave)) return null;
  return { url, chave, google: o.google === true };
}

/** E-mail com cara de e-mail (o servidor confere de verdade quando manda o código). */
export const emailValido = (s: string) => { const t = s.trim(); return t.length <= 254 && /^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/.test(t); };
/** Só os dígitos do código (o Supabase manda de 6 a 10, conforme a configuração). */
export const codigoLimpo = (s: string) => s.replace(/\D/g, '').slice(0, 10);

/** Mensagem em português para cada erro do servidor de contas. */
export function mensagemDeErroConta(e: unknown): string {
  const x = (e && typeof e === 'object' ? e : {}) as Partial<ErroConta>;
  const status = x.status ?? -1, codigo = String(x.codigo ?? ''), msg = String(x.msg ?? '');
  const tem = (re: RegExp) => re.test(codigo) || re.test(msg);
  if (status === 0) return 'Sem conexão com o servidor de contas. Confira a internet e tente de novo.';
  if (tem(/not.?authori[sz]ed/i)) return 'O envio de e-mails do site ainda não foi configurado. Avise o responsável pelo site.';
  if (status === 429 || tem(/rate.?limit|too many/i)) return 'Muitos pedidos seguidos. Espere um minuto e tente de novo.';
  if (tem(/email_address_invalid|invalid.{0,20}email|email.{0,20}invalid/i)) return 'Esse e-mail não parece válido. Confira e tente de novo.';
  if (tem(/otp_disabled|signup.?disabled|signups? not allowed/i)) return 'O login por e-mail está desligado no servidor do site.';
  if (tem(/otp_expired|expired|invalid|not found/i) || status === 403) return 'Código errado ou vencido. Confira o e-mail mais recente ou peça outro código.';
  return 'Não deu certo agora. Tente de novo em instantes.';
}
