/*
 * Rota pelas ruas: lê o grafo de public/data/ruas.json (montado pelo robô a partir do Open GTA 6 Map,
 * CC BY 4.0; ver scripts/lib/og-geo.mjs) e acha o caminho mais curto entre as paradas (A*).
 * Onde não tem rua perto (mato, água, ilha sem ligação), aquele trecho fica em linha reta.
 */

/** Uma unidade do mapa do site ≈ 14,3 metros no jogo (0,447 da base × 32 m). É uma conta aproximada. */
export const METROS_POR_UNIDADE = 14.3;
/** Até quantas unidades (≈ 360 m) uma parada pode ficar da rua mais perto para a rota usar a rua. */
export const RAIO_RUA = 25;
const CEL = 8;

/**
 * @param {unknown} json conteúdo de ruas.json
 * @returns {import('./ruas').Ruas | null}
 */
export function lerRuas(json) {
  const n = json?.n, e = json?.e;
  if (!Array.isArray(n) || !Array.isArray(e) || n.length < 4 || n.length % 2 || e.length % 2) return null;
  const N = n.length / 2, x = new Float32Array(N), y = new Float32Array(N);
  let px = 0, py = 0;
  for (let i = 0; i < N; i++) {
    const dx = n[2 * i], dy = n[2 * i + 1];
    if (!Number.isInteger(dx) || !Number.isInteger(dy)) return null;
    px += dx; py += dy; x[i] = px / 10; y[i] = py / 10;
  }
  const M = e.length / 2, A = new Int32Array(M), B = new Int32Array(M), grau = new Int32Array(N + 1);
  let a = 0;
  for (let k = 0; k < M; k++) {
    const da = e[2 * k], db = e[2 * k + 1];
    if (!Number.isInteger(da) || !Number.isInteger(db)) return null;
    a += da; const b = a + db;
    if (a < 0 || b < 0 || a >= N || b >= N || a === b) return null;
    A[k] = a; B[k] = b; grau[a + 1]++; grau[b + 1]++;
  }
  // lista de vizinhos compacta (CSR): vizinhos de i em viz[ini[i] .. ini[i+1])
  const ini = new Int32Array(N + 1);
  for (let i = 0; i < N; i++) ini[i + 1] = ini[i] + grau[i + 1];
  const viz = new Int32Array(2 * M), pos = ini.slice(0, N);
  for (let k = 0; k < M; k++) { viz[pos[A[k]]++] = B[k]; viz[pos[B[k]]++] = A[k]; }
  // pedaços conectados (ilha sem ponte, por exemplo, é outro pedaço)
  const comp = new Int32Array(N).fill(-1), tamanho = [], fila = new Int32Array(N);
  for (let s = 0; s < N; s++) {
    if (comp[s] >= 0 || ini[s + 1] === ini[s]) continue;
    const id = tamanho.length; let h = 0, t = 0; fila[t++] = s; comp[s] = id;
    while (h < t) { const u = fila[h++]; for (let j = ini[u]; j < ini[u + 1]; j++) { const v = viz[j]; if (comp[v] < 0) { comp[v] = id; fila[t++] = v; } } }
    tamanho.push(t);
  }
  let maior = 0;
  tamanho.forEach((t, i) => { if (t > tamanho[maior]) maior = i; });
  // grade para achar o nó mais perto rápido
  const grade = new Map();
  for (let i = 0; i < N; i++) {
    if (comp[i] < 0) continue;
    const k = Math.floor(x[i] / CEL) * 4096 + Math.floor(y[i] / CEL);
    const c = grade.get(k); if (c) c.push(i); else grade.set(k, [i]);
  }
  return { x, y, ini, viz, comp, tamanho, maior, grade, nos: N, ligacoes: M, marca: new Uint32Array(N), g: new Float64Array(N), de: new Int32Array(N), rodada: 0 };
}

/** Nó de rua mais perto do ponto, até `max` unidades; com `pedaco`, só nesse pedaço. -1 se não tiver. */
export function noMaisPerto(R, [px, py], max = RAIO_RUA, pedaco = -1) {
  const gx = Math.floor(px / CEL), gy = Math.floor(py / CEL), anel = Math.ceil(max / CEL);
  let melhor = -1, dm = max * max;
  for (let r = 0; r <= anel; r++) {
    // a partir do segundo anel, se já achou algo mais perto que a borda do anel, para
    if (melhor >= 0 && (r - 1) * CEL > Math.sqrt(dm)) break;
    for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) {
      if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue;
      const c = R.grade.get((gx + i) * 4096 + gy + j);
      if (!c) continue;
      for (const n of c) {
        if (pedaco >= 0 && R.comp[n] !== pedaco) continue;
        const dx = R.x[n] - px, dy = R.y[n] - py, d = dx * dx + dy * dy;
        if (d <= dm) { dm = d; melhor = n; }
      }
    }
  }
  return melhor;
}

/** Caminho mais curto entre dois nós (A*). Devolve os nós do caminho, ou null se não tiver ligação. */
export function caminho(R, de, para) {
  if (de === para) return [de];
  if (de < 0 || para < 0 || R.comp[de] !== R.comp[para]) return null;
  const { x, y, ini, viz, marca, g, de: veio } = R;
  if (++R.rodada >= 0x7ffffff0) { marca.fill(0); R.rodada = 1; }
  const vivo = R.rodada * 2, fechado = vivo + 1; // marca[n] = vivo (na fila) ou fechado (resolvido)
  const tx = x[para], ty = y[para], h = n => Math.hypot(x[n] - tx, y[n] - ty);
  // fila de prioridade (heap binário) com [f, nó]
  const hf = [], hn = [];
  const push = (f, n) => {
    let i = hf.length; hf.push(f); hn.push(n);
    while (i > 0) { const p = (i - 1) >> 1; if (hf[p] <= f) break; hf[i] = hf[p]; hn[i] = hn[p]; i = p; }
    hf[i] = f; hn[i] = n;
  };
  const pop = () => {
    const n = hn[0], f = hf.pop(), m = hn.pop(), L = hf.length;
    if (L) {
      let i = 0;
      for (;;) { let c = 2 * i + 1; if (c >= L) break; if (c + 1 < L && hf[c + 1] < hf[c]) c++; if (hf[c] >= f) break; hf[i] = hf[c]; hn[i] = hn[c]; i = c; }
      hf[i] = f; hn[i] = m;
    }
    return n;
  };
  marca[de] = vivo; g[de] = 0; veio[de] = -1; push(h(de), de);
  while (hf.length) {
    const u = pop();
    if (marca[u] === fechado) continue;
    marca[u] = fechado;
    if (u === para) {
      const out = [];
      for (let n = para; n >= 0; n = veio[n]) out.push(n);
      return out.reverse();
    }
    const gu = g[u];
    for (let j = ini[u]; j < ini[u + 1]; j++) {
      const v = viz[j];
      if (marca[v] === fechado) continue;
      const gv = gu + Math.hypot(x[v] - x[u], y[v] - y[u]);
      if (marca[v] !== vivo || gv < g[v]) { marca[v] = vivo; g[v] = gv; veio[v] = u; push(gv + h(v), v); }
    }
  }
  return null;
}

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const comprimento = pts => { let s = 0; for (let i = 1; i < pts.length; i++) s += dist(pts[i - 1], pts[i]); return s; };

/**
 * Um trecho entre duas paradas, pelas ruas quando dá.
 * @returns {{ pontos: [number, number][]; ruas: boolean }}
 */
export function trecho(R, a, b, max = RAIO_RUA) {
  const reto = { pontos: [a, b], ruas: false };
  if (!R) return reto;
  let na = noMaisPerto(R, a, max), nb = na >= 0 ? noMaisPerto(R, b, max, R.comp[na]) : -1;
  if (na < 0 || nb < 0) {
    // tenta os dois na rede principal (a maior), se ela estiver perto dos dois
    na = noMaisPerto(R, a, max, R.maior); nb = na >= 0 ? noMaisPerto(R, b, max, R.maior) : -1;
    if (na < 0 || nb < 0) return reto;
  }
  const nos = caminho(R, na, nb);
  if (!nos) return reto;
  const pontos = [a];
  for (const n of nos) { const p = [R.x[n], R.y[n]]; if (dist(p, pontos[pontos.length - 1]) > 0.05) pontos.push(p); }
  if (dist(b, pontos[pontos.length - 1]) > 0.05) pontos.push(b); else pontos[pontos.length - 1] = b;
  const reta = dist(a, b);
  // volta enorme (rua que falta na base, por exemplo): melhor a linha reta
  if (reta > 20 && comprimento(pontos) > reta * 4) return reto;
  return { pontos, ruas: true };
}

/**
 * Rota inteira: começo e paradas, em ordem.
 * @returns {{ pontos: [number, number][]; unidades: number; reta: number; trechos: number; retos: number }}
 */
export function rotaPelasRuas(R, paradas, max = RAIO_RUA) {
  const pontos = [], ps = paradas.filter(p => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]));
  let retos = 0, reta = 0;
  for (let i = 1; i < ps.length; i++) {
    const t = trecho(R, ps[i - 1], ps[i], max);
    if (!t.ruas) retos++;
    reta += dist(ps[i - 1], ps[i]);
    pontos.push(...(pontos.length ? t.pontos.slice(1) : t.pontos));
  }
  if (ps.length === 1) pontos.push(ps[0]);
  return { pontos, unidades: comprimento(pontos), reta, trechos: Math.max(0, ps.length - 1), retos };
}

/** "1,8 km" / "650 m" a partir de unidades do mapa. */
export function textoDistancia(unidades) {
  const m = unidades * METROS_POR_UNIDADE;
  if (m < 950) return `${Math.max(10, Math.round(m / 10) * 10)} m`;
  return `${(m / 1000).toLocaleString('pt-BR', { maximumFractionDigits: m < 9950 ? 1 : 0 })} km`;
}
