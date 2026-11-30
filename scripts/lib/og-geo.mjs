/*
 * Bairros e ruas do Open GTA 6 Map (fbritoferreira, CC BY 4.0) convertidos para o mapa do site.
 * Usado por scripts/importar-fontes.mjs (todo dia, no robô) e pelos testes.
 *
 *   compilarBairros(districts.json)  → linhas para src/bairros-base.ts (nome + contornos, em unidades do mapa)
 *   compilarRuas(roads.json)         → grafo compacto para public/data/ruas.json (a rota pelas ruas)
 *
 * As coordenadas da base são convertidas com a mesma conta dos pontos (src/fontes/opengta6.js):
 * x do mapa = (x da base − 175,4749) / 0,447038; y do mapa = (y da base − 174,9066) / 0,446994.
 */
/** Onde ficam os arquivos públicos da base (o mesmo endereço dos pontos, locations.json). */
export const OG_DADOS = 'https://fbritoferreira.github.io/gta6/data/';
export const OG_PARA_MAPA = { ax: 0.447038, bx: 175.4749, ay: 0.446994, by: 174.9066 };
const L = 1000, A = 1396; // largura e altura do mapa do site

export const ogParaMapa = p => [(p[0] - OG_PARA_MAPA.bx) / OG_PARA_MAPA.ax, (p[1] - OG_PARA_MAPA.by) / OG_PARA_MAPA.ay];
const r1 = v => Math.round(v * 10) / 10;
const ok = v => typeof v === 'number' && Number.isFinite(v);

/** Douglas-Peucker: tira os pontos que não mudam o desenho mais que `tol` unidades. */
export function simplificar(pts, tol) {
  if (pts.length < 3) return pts.slice();
  const manter = new Uint8Array(pts.length); manter[0] = manter[pts.length - 1] = 1;
  const pilha = [[0, pts.length - 1]];
  while (pilha.length) {
    const [i, j] = pilha.pop();
    const [ax, ay] = pts[i], [bx, by] = pts[j], dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy);
    let k = -1, dmax = 0;
    for (let n = i + 1; n < j; n++) {
      const [px, py] = pts[n];
      const d = len > 1e-9 ? Math.abs(dy * (px - ax) - dx * (py - ay)) / len : Math.hypot(px - ax, py - ay);
      if (d > dmax) { dmax = d; k = n; }
    }
    if (k > 0 && dmax > tol) { manter[k] = 1; pilha.push([i, k], [k, j]); }
  }
  return pts.filter((_, n) => manter[n]);
}

/* ---------------- bairros ---------------- */

/**
 * @param {unknown} dados districts.json: [{ name, x, y, rings: [[[x, y], ...], ...] }]
 * @returns {{ bairros: [string, [number, number], number[][]][]; pontos: number }}
 *   cada bairro: [nome, ponto do rótulo, contornos (x, y, x, y… em unidades do mapa, 1 casa decimal)],
 *   do menor para o maior (quem procura o bairro de um ponto para no primeiro que contém o ponto)
 */
export function compilarBairros(dados, { tol = 0.35 } = {}) {
  if (!Array.isArray(dados)) throw new Error('districts.json não é uma lista');
  const bairros = []; let pontos = 0;
  for (const d of dados) {
    const nome = typeof d?.name === 'string' ? d.name.trim().replace(/\s+/g, ' ') : '';
    if (!nome || nome.length > 60 || !Array.isArray(d.rings)) continue;
    const aneis = [];
    for (const anel of d.rings) {
      if (!Array.isArray(anel)) continue;
      const pts = anel.filter(p => Array.isArray(p) && ok(p[0]) && ok(p[1])).map(ogParaMapa);
      const s = simplificar(pts, tol);
      // anel fechado: o último ponto repete o primeiro; aqui fica aberto (o teste de dentro/fora fecha sozinho)
      if (s.length > 3 && s[0][0] === s[s.length - 1][0] && s[0][1] === s[s.length - 1][1]) s.pop();
      if (s.length < 3) continue;
      if (s.every(([x, y]) => x < -50 || x > L + 50 || y < -50 || y > A + 50)) continue;
      aneis.push(s.flatMap(([x, y]) => [r1(x), r1(y)]));
      pontos += s.length;
    }
    if (!aneis.length) continue;
    const rotulo = ok(d.x) && ok(d.y) ? ogParaMapa([d.x, d.y]).map(r1) : [aneis[0][0], aneis[0][1]];
    bairros.push([nome, rotulo, aneis]);
  }
  // o menor primeiro: onde dois bairros se sobrepõem, vale o mais específico (Vice Beach antes de Vice City)
  const area = an => { let s = 0; for (let i = 0, j = an.length - 2; i < an.length; j = i, i += 2) s += (an[j] + an[i]) * (an[j + 1] - an[i + 1]); return Math.abs(s / 2); };
  const tam = new Map(bairros.map(b => [b, b[2].reduce((s, an) => s + area(an), 0)]));
  bairros.sort((a, b) => tam.get(a) - tam.get(b) || a[0].localeCompare(b[0]));
  return { bairros, pontos };
}

/* ---------------- ruas ---------------- */

/**
 * Grafo das ruas, pronto para a rota (src/ruas.js):
 *   n: nós, x e y em décimos de unidade, com diferença para o anterior (x0, y0, dx1, dy1, …)
 *   e: ligações, pares de índices de nó, com diferença para o par anterior no primeiro índice (a0, b0−a0, Δa1, b1−a1, …)
 *
 * A base desenha as ruas como linhas soltas: cruzamentos sem ponto em comum e pontas que param a poucos metros
 * da rua do lado. Por isso, antes de montar o grafo:
 *   1) ruas que se cruzam viram cruzamento (menos rodovia, que costuma passar por cima, em viaduto);
 *   2) ponta solta a até `encaixe` unidades de outra rua se liga a ela;
 *   3) pedaços que quase se tocam (até `ponte` unidades) se ligam pelo par de nós mais perto;
 *   4) pedaços isolados com menos de `minimo` nós saem (não levam a lugar nenhum).
 */
export function compilarRuas(dados, { tol = 0.25, encaixe = 2, ponte = 6, minimo = 12 } = {}) {
  const feats = Array.isArray(dados?.features) ? dados.features : null;
  if (!feats) throw new Error('roads.json sem "features"');
  // 1. linhas convertidas e simplificadas
  const linhas = [];
  for (const f of feats) {
    const g = f?.geometry;
    const partes = g?.type === 'LineString' ? [g.coordinates] : g?.type === 'MultiLineString' ? g.coordinates : [];
    const rodovia = f?.properties?.kind === 'highway';
    for (const c of partes) {
      if (!Array.isArray(c)) continue;
      const pts = c.filter(p => Array.isArray(p) && ok(p[0]) && ok(p[1])).map(ogParaMapa);
      const s = simplificar(pts, tol);
      if (s.length >= 2) linhas.push({ pts: s, rodovia });
    }
  }
  // nós: posição arredondada a 0,1 unidade (o mesmo ponto em duas linhas vira o mesmo nó)
  const X = [], Y = [], chave = new Map();
  const no = (x, y) => {
    const kx = Math.round(x * 10), ky = Math.round(y * 10), k = kx * 100000 + ky;
    let i = chave.get(k);
    if (i === undefined) { i = X.length; chave.set(k, i); X.push(kx / 10); Y.push(ky / 10); }
    return i;
  };
  // segmentos: [a, b, linha, rodovia]
  let segs = [];
  linhas.forEach((ln, li) => {
    let ant = no(ln.pts[0][0], ln.pts[0][1]);
    for (let k = 1; k < ln.pts.length; k++) {
      const b = no(ln.pts[k][0], ln.pts[k][1]);
      if (b !== ant) segs.push([ant, b, li, ln.rodovia]);
      ant = b;
    }
  });
  const grade = (lista, tam) => {
    const g = new Map();
    lista.forEach((s, i) => {
      const x0 = Math.floor(Math.min(X[s[0]], X[s[1]]) / tam), x1 = Math.floor(Math.max(X[s[0]], X[s[1]]) / tam);
      const y0 = Math.floor(Math.min(Y[s[0]], Y[s[1]]) / tam), y1 = Math.floor(Math.max(Y[s[0]], Y[s[1]]) / tam);
      for (let gx = x0; gx <= x1; gx++) for (let gy = y0; gy <= y1; gy++) {
        const k = gx * 10000 + gy; let c = g.get(k); if (!c) g.set(k, c = []); c.push(i);
      }
    });
    return g;
  };
  // 2. cruzamentos (menos rodovia): parte os dois segmentos no ponto em que se cruzam
  const cortes = new Map(); // segmento → [[t, nó], ...]
  const addCorte = (i, t, n) => { let c = cortes.get(i); if (!c) cortes.set(i, c = []); c.push([t, n]); };
  {
    const g = grade(segs, 4), vistos = new Set();
    for (const ids of g.values()) for (let p = 0; p < ids.length; p++) for (let q = p + 1; q < ids.length; q++) {
      const i = ids[p], j = ids[q], s = segs[i], u = segs[j];
      if (s[2] === u[2] || s[3] || u[3]) continue;
      const k = i < j ? i * 1e6 + j : j * 1e6 + i;
      if (vistos.has(k)) continue; vistos.add(k);
      const ax = X[s[0]], ay = Y[s[0]], rx = X[s[1]] - ax, ry = Y[s[1]] - ay;
      const cx = X[u[0]], cy = Y[u[0]], sx = X[u[1]] - cx, sy = Y[u[1]] - cy;
      const den = rx * sy - ry * sx;
      if (Math.abs(den) < 1e-12) continue;
      const t = ((cx - ax) * sy - (cy - ay) * sx) / den, w = ((cx - ax) * ry - (cy - ay) * rx) / den;
      if (t <= 0.001 || t >= 0.999 || w <= 0.001 || w >= 0.999) continue;
      const n = no(ax + t * rx, ay + t * ry);
      addCorte(i, t, n); addCorte(j, w, n);
    }
  }
  // 3. pontas soltas: liga ao segmento mais perto de outra linha (no ponto mais perto, ou no nó da ponta dele)
  const grau = new Map();
  for (const s of segs) { grau.set(s[0], (grau.get(s[0]) ?? 0) + 1); grau.set(s[1], (grau.get(s[1]) ?? 0) + 1); }
  for (const cs of cortes.values()) for (const [, n] of cs) grau.set(n, (grau.get(n) ?? 0) + 2);
  const extras = [];
  {
    const tam = Math.max(4, encaixe * 2), g = grade(segs, tam), pontas = new Map();
    linhas.forEach((ln, li) => {
      for (const p of [ln.pts[0], ln.pts[ln.pts.length - 1]]) {
        const n = chave.get(Math.round(p[0] * 10) * 100000 + Math.round(p[1] * 10));
        if (n !== undefined && grau.get(n) === 1) pontas.set(n, li);
      }
    });
    for (const [n, li] of pontas) {
      const px = X[n], py = Y[n], gx = Math.floor(px / tam), gy = Math.floor(py / tam);
      let melhor = null;
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (const i of g.get((gx + dx) * 10000 + gy + dy) ?? []) {
        const s = segs[i];
        if (s[2] === li || s[0] === n || s[1] === n) continue;
        const ax = X[s[0]], ay = Y[s[0]], vx = X[s[1]] - ax, vy = Y[s[1]] - ay, l2 = vx * vx + vy * vy;
        const t = l2 ? Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / l2)) : 0;
        const qx = ax + t * vx, qy = ay + t * vy, d = Math.hypot(px - qx, py - qy);
        if (d <= encaixe && (!melhor || d < melhor.d)) melhor = { d, i, t, qx, qy };
      }
      if (!melhor) continue;
      const s = segs[melhor.i], lenS = Math.hypot(X[s[1]] - X[s[0]], Y[s[1]] - Y[s[0]]);
      if (melhor.t * lenS < 0.3) extras.push([n, s[0]]);
      else if ((1 - melhor.t) * lenS < 0.3) extras.push([n, s[1]]);
      else { const m = no(melhor.qx, melhor.qy); addCorte(melhor.i, melhor.t, m); extras.push([n, m]); }
    }
  }
  // arestas finais (sem repetição)
  const arestas = new Set();
  const liga = (a, b) => { if (a !== b) arestas.add(a < b ? a * 1e6 + b : b * 1e6 + a); };
  segs.forEach((s, i) => {
    const cs = cortes.get(i);
    if (!cs) { liga(s[0], s[1]); return; }
    cs.sort((p, q) => p[0] - q[0]);
    let ant = s[0];
    for (const [, n] of cs) { liga(ant, n); ant = n; }
    liga(ant, s[1]);
  });
  for (const [a, b] of extras) liga(a, b);
  segs = null;
  // 4. pedaços que quase se tocam (ponte ou viaduto que termina a poucos metros da rua): liga pelo par de nós
  //    mais perto, até `ponte` unidades; três rodadas, do par mais perto ao mais longe
  let pontes = 0;
  {
    const usados = new Set();
    for (const k of arestas) { usados.add(Math.floor(k / 1e6)); usados.add(k % 1e6); }
    const lista = [...usados], pai = new Map(lista.map(x => [x, x]));
    const raiz = x => { while (pai.get(x) !== x) { pai.set(x, pai.get(pai.get(x))); x = pai.get(x); } return x; };
    for (const k of arestas) { const a = raiz(Math.floor(k / 1e6)), b = raiz(k % 1e6); if (a !== b) pai.set(a, b); }
    const g = new Map();
    for (const i of lista) { const k = Math.floor(X[i] / ponte) * 10000 + Math.floor(Y[i] / ponte); (g.get(k) ?? g.set(k, []).get(k)).push(i); }
    for (let rodada = 0; rodada < 3; rodada++) {
      const melhor = new Map(); // raiz → [d, a, b]
      for (const i of lista) {
        const ri = raiz(i), gx = Math.floor(X[i] / ponte), gy = Math.floor(Y[i] / ponte);
        for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (const j of g.get((gx + dx) * 10000 + gy + dy) ?? []) {
          if (raiz(j) === ri) continue;
          const d = Math.hypot(X[i] - X[j], Y[i] - Y[j]);
          if (d <= ponte && (!melhor.has(ri) || d < melhor.get(ri)[0])) melhor.set(ri, [d, i, j]);
        }
      }
      if (!melhor.size) break;
      for (const [, a, b] of [...melhor.values()].sort((p, q) => p[0] - q[0])) {
        const ra = raiz(a), rb = raiz(b);
        if (ra === rb) continue;
        pai.set(ra, rb); liga(a, b); pontes++;
      }
    }
  }
  // 5. pedaços conectados; os pequenos saem
  const viz = new Map();
  for (const k of arestas) {
    const a = Math.floor(k / 1e6), b = k % 1e6;
    (viz.get(a) ?? viz.set(a, []).get(a)).push(b); (viz.get(b) ?? viz.set(b, []).get(b)).push(a);
  }
  const comp = new Map(), tamanhos = [];
  for (const ini of viz.keys()) {
    if (comp.has(ini)) continue;
    const id = tamanhos.length, pilha = [ini]; comp.set(ini, id); let t = 0;
    while (pilha.length) { const x = pilha.pop(); t++; for (const y of viz.get(x)) if (!comp.has(y)) { comp.set(y, id); pilha.push(y); } }
    tamanhos.push(t);
  }
  // 6. numera de novo só os nós que ficam, seguindo as ruas (nós vizinhos com números vizinhos: arquivo menor)
  const fica = n => tamanhos[comp.get(n)] >= minimo;
  const novo = new Map(), ordem = [];
  for (const ini of [...viz.keys()].filter(fica).sort((a, b) => X[a] - X[b] || Y[a] - Y[b])) {
    if (novo.has(ini)) continue;
    const pilha = [ini];
    while (pilha.length) {
      const x = pilha.pop();
      if (novo.has(x)) continue;
      novo.set(x, ordem.length); ordem.push(x);
      const vs = viz.get(x).filter(y => !novo.has(y)).sort((a, b) => (viz.get(a).length === 2) - (viz.get(b).length === 2));
      pilha.push(...vs);
    }
  }
  const n = [];
  let px = 0, py = 0;
  for (const x of ordem) { const kx = Math.round(X[x] * 10), ky = Math.round(Y[x] * 10); n.push(kx - px, ky - py); px = kx; py = ky; }
  const pares = [];
  for (const k of arestas) {
    const a = Math.floor(k / 1e6), b = k % 1e6;
    if (!novo.has(a) || !novo.has(b)) continue;
    const na = novo.get(a), nb = novo.get(b);
    pares.push(na < nb ? [na, nb] : [nb, na]);
  }
  pares.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  const e = [];
  let pa = 0;
  for (const [a, b] of pares) { e.push(a - pa, b - a); pa = a; }
  const fic = tamanhos.filter(t => t >= minimo).sort((a, b) => b - a);
  return {
    grafo: { n, e },
    relatorio: { linhas: linhas.length, nos: ordem.length, ligacoes: pares.length, pedacos: fic.length, maiorPedaco: fic[0] ?? 0,
      noMaior: ordem.length ? Math.round((fic[0] ?? 0) / ordem.length * 1000) / 1000 : 0, cruzamentos: [...cortes.values()].reduce((s, c) => s + c.length, 0), pontasLigadas: extras.length, pontes },
  };
}
