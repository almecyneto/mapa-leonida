/*
 * Código de salvamento (3.17): as peças puras, sem React (testadas em tests/leitores.test.mjs).
 * O código tem 16 letras e números de um alfabeto sem os parecidos (sem 0, O, 1, I e L), mostrado em
 * quatro blocos: K7QM-4XPA-9RTD-2HWE. São 31^16 combinações (cerca de 79 bits): ninguém acerta no chute,
 * e o servidor ainda limita os pedidos. O progresso fica no public/progresso.php do próprio site.
 */
export const ALFABETO = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
export const TAMANHO_CODIGO = 16;
export const CODIGO_KEY = 'gta6-leonida-codigo:v1';

/** Sorteia um código novo (crypto do navegador; sem viés: descarta os bytes que não dividem por igual). */
export function gerarCodigo(sortear = n => crypto.getRandomValues(new Uint8Array(n))) {
  const limite = 256 - (256 % ALFABETO.length);
  let out = '';
  while (out.length < TAMANHO_CODIGO) {
    for (const b of sortear(32)) {
      if (b < limite && out.length < TAMANHO_CODIGO) out += ALFABETO[b % ALFABETO.length];
    }
  }
  return out;
}

/** Só as letras e números, em maiúsculas (aceita com traço, espaço ou minúscula). */
export function normalizarCodigo(s) {
  return String(s ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
}

/** true se for um código no formato certo (16 caracteres do alfabeto). */
export function codigoValido(s) {
  const c = normalizarCodigo(s);
  return c.length === TAMANHO_CODIGO && [...c].every(ch => ALFABETO.includes(ch));
}

/** K7QM4XPA9RTD2HWE → K7QM-4XPA-9RTD-2HWE (o que ainda está sendo digitado também). */
export function formatarCodigo(s) {
  return (normalizarCodigo(s).slice(0, TAMANHO_CODIGO).match(/.{1,4}/g) ?? []).join('-');
}

/** Para mostrar sem expor o código inteiro: ••••-••••-••••-2HWE. */
export function mascararCodigo(s) {
  const c = normalizarCodigo(s);
  return c.length === TAMANHO_CODIGO ? `••••-••••-••••-${c.slice(-4)}` : '';
}

/** Link que abre o mapa já oferecendo o código (vai no QR). */
export function linkDoCodigo(base, codigo) {
  return `${String(base).split('#')[0]}#codigo=${formatarCodigo(codigo)}`;
}

/** Lê o código de um endereço com #codigo=… (ou null). */
export function codigoDoLink(hash) {
  const m = /^#codigo=([A-Za-z0-9-]{16,24})$/.exec(String(hash ?? ''));
  return m && codigoValido(m[1]) ? normalizarCodigo(m[1]) : null;
}

/** Mensagem em português para cada erro do progresso.php. */
export function mensagemDoCodigo(erro) {
  switch (erro) {
    case 'rede': return 'Sem internet agora. O progresso continua salvo neste aparelho e vai para o código quando a conexão voltar.';
    case 'sem-servidor': return 'O site não conseguiu guardar o código agora (o servidor não respondeu). Para levar o progresso, use o arquivo ("Prefere um arquivo?", logo abaixo).';
    case 'nao-achei': return 'Não achei esse código. Confira as letras e os números.';
    case 'codigo': return 'O código tem 16 letras e números (sem 0, O, 1, I e L). Confira e tente de novo.';
    case 'muitos': return 'Muitos pedidos seguidos. Espere um minuto e tente de novo.';
    case 'grande': return 'O progresso ficou grande demais para o código. Use o arquivo ("Prefere um arquivo?", logo abaixo).';
    case 'cheio': return 'O servidor está sem espaço para códigos novos. Por enquanto, use o arquivo ("Prefere um arquivo?", logo abaixo).';
    default: return 'Não deu certo agora. Tente de novo em instantes.';
  }
}
