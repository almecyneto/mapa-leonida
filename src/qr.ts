/*
 * QR Code e Pix, sem biblioteca: o necessário para o QR do apoio.
 *  • brCodePix(): o "Pix copia e cola" (BR Code estático do Banco Central) de uma chave.
 *  • qrMatriz(): os módulos do QR Code (modo byte, correção M), desenhados em SVG pelo app.
 * O codificador segue a especificação do QR Code (ISO/IEC 18004), no desenho do algoritmo de
 * referência de Project Nayuki (MIT): Reed-Solomon em GF(256), blocos intercalados, 8 máscaras.
 */

// ---------- Pix (BR Code) ----------
const tlv = (id: string, v: string) => id + String(v.length).padStart(2, '0') + v;
/** CRC16-CCITT (polinômio 0x1021, início 0xFFFF), como o BR Code pede. */
export function crc16(s: string): string {
  let crc = 0xffff;
  for (const b of new TextEncoder().encode(s)) {
    crc ^= b << 8;
    for (let i = 0; i < 8; i++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}
/** Texto sem acento, só com o que o BR Code aceita, no tamanho máximo do campo. */
const campo = (s: string, max: number) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9 .-]/g, '').trim().toUpperCase().slice(0, max);
/**
 * Pix copia e cola estático, sem valor (quem paga escolhe), reutilizável.
 * O app do banco mostra o nome real do dono da chave na hora de pagar; nome e cidade aqui são só o rótulo do QR.
 */
export function brCodePix({ chave, nome, cidade, txid = '***', reutilizavel = true }: { chave: string; nome: string; cidade: string; txid?: string; reutilizavel?: boolean }): string {
  const p = tlv('00', '01') + (reutilizavel ? tlv('01', '11') : '')
    + tlv('26', tlv('00', 'br.gov.bcb.pix') + tlv('01', chave.trim()))
    + tlv('52', '0000') + tlv('53', '986') + tlv('58', 'BR')
    + tlv('59', campo(nome, 25) || 'PIX') + tlv('60', campo(cidade, 15) || 'BRASIL')
    + tlv('62', tlv('05', txid)) + '6304';
  return p + crc16(p);
}

// ---------- QR Code ----------
type Nivel = 'L' | 'M';
const FORMATO: Record<Nivel, number> = { L: 1, M: 0 };
// codewords de correção por bloco e número de blocos, por versão (índice 0 não usado)
const ECC_POR_BLOCO: Record<Nivel, number[]> = {
  L: [-1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  M: [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
};
const BLOCOS: Record<Nivel, number[]> = {
  L: [-1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
  M: [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
};
function modulosDeDados(v: number) {
  let r = (16 * v + 128) * v + 64;
  if (v >= 2) { const n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; }
  return r;
}
const codewordsDeDados = (v: number, n: Nivel) => Math.floor(modulosDeDados(v) / 8) - ECC_POR_BLOCO[n][v] * BLOCOS[n][v];
function gfMul(x: number, y: number) {
  let z = 0;
  for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= ((y >>> i) & 1) * x; }
  return z;
}
function rsDivisor(grau: number) {
  const r = new Array<number>(grau).fill(0); r[grau - 1] = 1;
  let raiz = 1;
  for (let i = 0; i < grau; i++) {
    for (let j = 0; j < grau; j++) { r[j] = gfMul(r[j], raiz); if (j + 1 < grau) r[j] ^= r[j + 1]; }
    raiz = gfMul(raiz, 0x02);
  }
  return r;
}
function rsResto(dados: number[], div: number[]) {
  const r = new Array<number>(div.length).fill(0);
  for (const b of dados) {
    const f = b ^ (r.shift() as number); r.push(0);
    div.forEach((c, i) => { r[i] ^= gfMul(c, f); });
  }
  return r;
}
function posicoesDeAlinhamento(v: number, tam: number) {
  if (v === 1) return [];
  const n = Math.floor(v / 7) + 2, passo = Math.floor((v * 8 + n * 3 + 5) / (n * 4 - 4)) * 2;
  const r = [6];
  for (let p = tam - 7; r.length < n; p -= passo) r.splice(1, 0, p);
  return r;
}
const MASCARAS: ((x: number, y: number) => boolean)[] = [
  (x, y) => (x + y) % 2 === 0, (_x, y) => y % 2 === 0, x => x % 3 === 0, (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0, (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

/** Matriz do QR Code (true = módulo escuro), sem a margem branca. */
export function qrMatriz(texto: string, nivel: Nivel = 'M'): boolean[][] {
  const bytes = [...new TextEncoder().encode(texto)];
  // menor versão que cabe (modo byte: 4 bits de modo + 8 ou 16 bits de tamanho)
  let v = 1;
  for (; v <= 40; v++) if (4 + (v < 10 ? 8 : 16) + bytes.length * 8 <= codewordsDeDados(v, nivel) * 8) break;
  if (v > 40) throw new Error('Texto grande demais para um QR Code');
  const cap = codewordsDeDados(v, nivel) * 8;
  const bits: number[] = [];
  const poe = (val: number, n: number) => { for (let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
  poe(0b0100, 4); poe(bytes.length, v < 10 ? 8 : 16); bytes.forEach(b => poe(b, 8));
  poe(0, Math.min(4, cap - bits.length));
  poe(0, (8 - (bits.length % 8)) % 8);
  for (let pad = 0xec; bits.length < cap; pad ^= 0xec ^ 0x11) poe(pad, 8);
  const dados: number[] = [];
  for (let i = 0; i < bits.length; i += 8) dados.push(bits.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0));

  // correção de erros em blocos, intercalados
  const nBlocos = BLOCOS[nivel][v], eccLen = ECC_POR_BLOCO[nivel][v], brutos = Math.floor(modulosDeDados(v) / 8);
  const curtos = nBlocos - (brutos % nBlocos), tamCurto = Math.floor(brutos / nBlocos), div = rsDivisor(eccLen);
  const blocos: number[][] = [];
  for (let i = 0, k = 0; i < nBlocos; i++) {
    const d = dados.slice(k, k + tamCurto - eccLen + (i < curtos ? 0 : 1)); k += d.length;
    const ecc = rsResto(d, div);
    if (i < curtos) d.push(0);
    blocos.push(d.concat(ecc));
  }
  const final: number[] = [];
  for (let i = 0; i < blocos[0].length; i++) blocos.forEach((b, j) => { if (i !== tamCurto - eccLen || j >= curtos) final.push(b[i]); });

  // desenho
  const tam = v * 4 + 17;
  const m = Array.from({ length: tam }, () => new Array<boolean>(tam).fill(false));
  const fixo = Array.from({ length: tam }, () => new Array<boolean>(tam).fill(false));
  const fx = (x: number, y: number, escuro: boolean) => { m[y][x] = escuro; fixo[y][x] = true; };
  for (let i = 0; i < tam; i++) { fx(6, i, i % 2 === 0); fx(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [tam - 4, 3], [3, tam - 4]]) {
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const d = Math.max(Math.abs(dx), Math.abs(dy)), x = cx + dx, y = cy + dy;
      if (x >= 0 && x < tam && y >= 0 && y < tam) fx(x, y, d !== 2 && d !== 4);
    }
  }
  const al = posicoesDeAlinhamento(v, tam), ult = al.length - 1;
  al.forEach((ax, i) => al.forEach((ay, j) => {
    if ((i === 0 && j === 0) || (i === 0 && j === ult) || (i === ult && j === 0)) return;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) fx(ax + dx, ay + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
  }));
  const formato = (mascara: number) => {
    const d = (FORMATO[nivel] << 3) | mascara;
    let r = d; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
    const b = ((d << 10) | r) ^ 0x5412, bit = (i: number) => ((b >>> i) & 1) === 1;
    for (let i = 0; i <= 5; i++) fx(8, i, bit(i));
    fx(8, 7, bit(6)); fx(8, 8, bit(7)); fx(7, 8, bit(8));
    for (let i = 9; i < 15; i++) fx(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) fx(tam - 1 - i, 8, bit(i));
    for (let i = 8; i < 15; i++) fx(8, tam - 15 + i, bit(i));
    fx(8, tam - 8, true);
  };
  formato(0);
  if (v >= 7) {
    let r = v; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25);
    const b = (v << 12) | r;
    for (let i = 0; i < 18; i++) { const bit = ((b >>> i) & 1) === 1, a = tam - 11 + (i % 3), c = Math.floor(i / 3); fx(a, c, bit); fx(c, a, bit); }
  }
  // dados em zigue-zague, de baixo para cima, duas colunas por vez
  let i = 0;
  for (let dir = tam - 1; dir >= 1; dir -= 2) {
    if (dir === 6) dir = 5;
    for (let vert = 0; vert < tam; vert++) for (let j = 0; j < 2; j++) {
      const x = dir - j, sobe = ((dir + 1) & 2) === 0, y = sobe ? tam - 1 - vert : vert;
      if (!fixo[y][x] && i < final.length * 8) { m[y][x] = ((final[i >>> 3] >>> (7 - (i & 7))) & 1) === 1; i++; }
    }
  }
  // escolhe a máscara com menos penalidade (sequências, blocos 2×2, padrões parecidos com o localizador, equilíbrio)
  const aplica = (k: number) => { for (let y = 0; y < tam; y++) for (let x = 0; x < tam; x++) if (!fixo[y][x] && MASCARAS[k](x, y)) m[y][x] = !m[y][x]; };
  const penalidade = () => {
    let p = 0, escuros = 0;
    const linha = (get: (a: number) => boolean) => {
      let corrida = 1;
      for (let a = 1; a < tam; a++) {
        if (get(a) === get(a - 1)) { corrida++; if (corrida === 5) p += 3; else if (corrida > 5) p++; } else corrida = 1;
      }
      for (let a = 0; a + 10 < tam; a++) {
        const s = Array.from({ length: 11 }, (_, k) => (get(a + k) ? '1' : '0')).join('');
        if (s === '10111010000' || s === '00001011101') p += 40;
      }
    };
    for (let y = 0; y < tam; y++) linha(x => m[y][x]);
    for (let x = 0; x < tam; x++) linha(y => m[y][x]);
    for (let y = 0; y + 1 < tam; y++) for (let x = 0; x + 1 < tam; x++) { const c = m[y][x]; if (c === m[y][x + 1] && c === m[y + 1][x] && c === m[y + 1][x + 1]) p += 3; }
    m.forEach(l => l.forEach(c => { if (c) escuros++; }));
    const total = tam * tam;
    p += Math.max(0, Math.ceil(Math.abs(escuros * 20 - total * 10) / total) - 1) * 10;
    return p;
  };
  let melhor = 0, menor = Infinity;
  for (let k = 0; k < 8; k++) { aplica(k); formato(k); const p = penalidade(); if (p < menor) { menor = p; melhor = k; } aplica(k); }
  aplica(melhor); formato(melhor);
  return m;
}

/** Caminho SVG dos módulos escuros (um retângulo por sequência na linha), com margem de 4 módulos. */
export function qrCaminhoSvg(m: boolean[][], margem = 4): { caminho: string; lado: number } {
  let d = '';
  m.forEach((l, y) => {
    for (let x = 0; x < l.length; x++) {
      if (!l[x]) continue;
      let w = 1; while (x + w < l.length && l[x + w]) w++;
      d += `M${x + margem} ${y + margem}h${w}v1h-${w}z`; x += w - 1;
    }
  });
  return { caminho: d, lado: m.length + margem * 2 };
}
