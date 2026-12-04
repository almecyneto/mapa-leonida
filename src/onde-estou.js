/*
 * "Onde estou?" pela foto (3.34). A IA só LÊ os textos do print (placa de rua, nome do bairro na tela, letreiro).
 * Quem diz onde você está é este arquivo, comparando o que a IA leu com os nomes que existem no mapa:
 *   - ruas e áreas dos endereços dos pontos ("Thompson Ave, Ocean Beach, Vice Beach");
 *   - bairros do mapa (contornos do Open GTA 6 Map);
 *   - nomes de pontos (só quando o nome é único).
 * Regra: só responde "você está aqui" quando o nome lido existe no mapa e fica num lugar só. Se o nome aparece em
 * lugares diferentes, diz isso e mostra todos. Se nada bate, diz que não teve certeza. Nunca adivinha.
 * Arquivo em JS puro para os testes usarem.
 */

/** Abreviações de placa: "Thompson Avenue" e "THOMPSON AVE" viram a mesma coisa. */
const ABREVIA = {
  avenue: 'ave', avenida: 'ave', av: 'ave', drive: 'dr', street: 'st', boulevard: 'blvd', blv: 'blvd', causeway: 'cswy',
  road: 'rd', lane: 'ln', highway: 'hwy', parkway: 'pkwy', court: 'ct', place: 'pl', terrace: 'ter', circle: 'cir',
  expressway: 'expy', freeway: 'fwy', southwest: 'sw', southeast: 'se', northwest: 'nw', northeast: 'ne', saint: 'st', mount: 'mt',
};
/** Nomes que sozinhos não dizem lugar nenhum. */
const GENERICOS = new Set(['vice', 'beach', 'city', 'county', 'leonida', 'park', 'street', 'st', 'ave', 'dr', 'road', 'rd', 'north', 'south', 'east', 'west']);

export function normLugar(t) {
  return String(t ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[’'`´]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().split(/\s+/).filter(Boolean)
    .map(p => ABREVIA[p] ?? p).join(' ');
}

const contem = (texto, nome) => ` ${texto} `.includes(` ${nome} `);
const centro = cs => [cs.reduce((a, c) => a + c[0], 0) / cs.length, cs.reduce((a, c) => a + c[1], 0) / cs.length];
const espalhado = cs => { const c = centro(cs); return Math.max(0, ...cs.map(p => Math.hypot(p[0] - c[0], p[1] - c[1]))); };

/**
 * Índice dos nomes do mapa. `pontos` = [{ id, titulo, endereco, coords: [x, y] }]; `bairros` = [[nome, [x, y], pontosDoContorno]];
 * `regioes` (3.36) = [[nome, [x, y], contorno]].
 */
export function indiceDeLugares(pontos, bairros = [], regioes = []) {
  const nomes = new Map(); // nome normalizado → { nome, nivel, ids, coords, enderecos: Map(endereço a partir do nome → quantos) }
  const titulos = new Map(); // título normalizado → [{ id, titulo, coords, endereco }]
  const add = (nome, nivel, p, resto) => {
    const k = normLugar(nome);
    if (k.length < 4 || GENERICOS.has(k)) return;
    let e = nomes.get(k);
    if (!e) nomes.set(k, e = { nome, nivel, ids: [], coords: [], enderecos: new Map(), area: null });
    e.nivel = Math.min(e.nivel, nivel);
    if (p) { e.ids.push(p.id); e.coords.push(p.coords); }
    if (resto) e.enderecos.set(resto, (e.enderecos.get(resto) ?? 0) + 1);
  };
  for (const p of pontos) {
    if (!Array.isArray(p.coords)) continue;
    const partes = String(p.endereco ?? '').split(',').map(x => x.trim()).filter(Boolean);
    partes.forEach((nome, i) => add(nome, i, p, partes.slice(i).join(', ')));
    const t = normLugar(p.titulo);
    if (t.length >= 3) { const l = titulos.get(t) ?? []; l.push({ id: p.id, titulo: p.titulo, coords: p.coords, endereco: partes.join(', ') }); titulos.set(t, l); }
  }
  for (const [nome, rotulo, contorno] of bairros) {
    add(nome, 1, null, null);
    const e = nomes.get(normLugar(nome));
    if (e) { e.area = { rotulo, contorno: contorno ?? [rotulo] }; if (!e.enderecos.size) e.enderecos.set(nome, 1); }
  }
  const reg = new Map(regioes.map(([nome, rotulo, contorno]) => [normLugar(nome), { nome, centro: rotulo, area: contorno?.length ? contorno : [rotulo] }]));
  // pontos com nome de verdade, para "Perto daqui no mapa" (sem os genéricos do site, como "Ponto de ônibus · Bayside")
  const comNome = pontos.filter(p => Array.isArray(p.coords) && p.titulo && p.titulo.length >= 4 && !p.titulo.includes('·') && !/#\d/.test(p.titulo));
  return { nomes, titulos, regioes: reg, pontos: comNome };
}

/** 3.36: a região que a IA disse (das 6 do mapa): { tipo: 'regiao', nome, centro, area } ou null. */
export function acharRegiao(nome, indice) {
  const r = indice.regioes?.get(normLugar(nome));
  return r ? { tipo: 'regiao', nome: r.nome, centro: r.centro, ids: [], area: r.area } : null;
}

/**
 * 3.36: pontos do mapa perto de um lugar, para servir de referência ("Perto daqui no mapa: Vice Beach Marina…").
 * Primeiro os pontos do próprio lugar (`ids`), depois os mais perto do centro; nomes repetidos uma vez só.
 */
export function pertoDaqui(centro, indice, ids = [], n = 3, raio = 60) {
  if (!Array.isArray(centro)) return [];
  const dist = p => Math.hypot(p.coords[0] - centro[0], p.coords[1] - centro[1]);
  const doLugar = new Set(ids);
  const lista = (indice.pontos ?? []).filter(p => doLugar.has(p.id) || dist(p) <= raio)
    .sort((a, b) => Number(doLugar.has(b.id)) - Number(doLugar.has(a.id)) || dist(a) - dist(b));
  const vistos = new Set(), out = [];
  for (const p of lista) {
    const k = normLugar(p.titulo);
    if (vistos.has(k)) continue;
    vistos.add(k); out.push({ id: p.id, titulo: p.titulo });
    if (out.length >= n) break;
  }
  return out;
}

/**
 * O que a IA leu → onde você está.
 *   { tipo: 'certo', nome, lido, endereco, centro, ids, area }  — um lugar só
 *   { tipo: 'varios', nome, lido, ids, n }                       — o nome existe, mas em lugares diferentes
 *   { tipo: 'nada' }
 */
export function acharLugar(textos, indice, raio = 90) {
  const lidos = (textos ?? []).map(t => [String(t), normLugar(t)]).filter(([, n]) => n.length >= 3);
  // o nome de um ponto, igualzinho e único ("Vice City Mall"), é o mais certeiro de todos
  for (const [lido, n] of lidos) {
    const l = n.length >= 6 ? indice.titulos.get(n) : null; // nome curto lido ("COVE") não basta
    if (l?.length === 1) return { tipo: 'certo', nome: l[0].titulo, lido, endereco: l[0].endereco, centro: l[0].coords, ids: [l[0].id], area: [l[0].coords], ponto: true };
  }
  const achados = [];
  for (const [lido, n] of lidos) for (const [k, e] of indice.nomes) if (contem(n, k)) achados.push({ lido, k, e });
  // o mais específico primeiro: rua antes de bairro antes de cidade; com menos pontos; nome mais comprido
  achados.sort((a, b) => a.e.nivel - b.e.nivel || (a.e.ids.length || 1e6) - (b.e.ids.length || 1e6) || b.k.length - a.k.length);
  for (const { lido, e } of achados) {
    const [endereco, vezes] = [...e.enderecos].sort((a, b) => b[1] - a[1])[0] ?? [e.nome, 0];
    const total = [...e.enderecos.values()].reduce((a, b) => a + b, 0) || 1;
    if (e.area) return { tipo: 'certo', nome: e.nome, lido, endereco, centro: e.area.rotulo, ids: [], area: e.area.contorno };
    if (!e.coords.length) continue;
    // um lugar só: os pontos com esse nome estão perto uns dos outros; ou o nome é a própria área ("Vice City", "Mariana County")
    const ehArea = endereco === e.nome;
    if (vezes / total >= 0.6 && (ehArea || espalhado(e.coords) <= raio)) return { tipo: 'certo', nome: e.nome, lido, endereco, centro: centro(e.coords), ids: e.ids, area: e.coords };
    return { tipo: 'varios', nome: e.nome, lido, ids: e.ids, n: e.ids.length };
  }
  // nenhum endereço: um nome de ponto que se repete ("Ammu-Nation") não diz qual é
  for (const [lido, n] of lidos) {
    const l = n.length >= 6 ? indice.titulos.get(n) : null;
    if (l) return { tipo: 'varios', nome: l[0].titulo, lido, ids: l.map(x => x.id), n: l.length };
  }
  return { tipo: 'nada' };
}

/**
 * 3.35: o lugar que a IA reconheceu pela paisagem (um nome da lista que o servidor mandou para ela). É palpite, e o
 * site mostra como palpite: { tipo: 'parece', nome, endereco, centro, ids, area }. Nome que não existe no mapa: null.
 */
export function acharPelaPaisagem(lugar, indice) {
  const n = normLugar(lugar);
  if (n.length < 3) return null;
  const e = indice.nomes.get(n);
  if (e?.area) return { tipo: 'parece', nome: e.nome, endereco: e.nome, centro: e.area.rotulo, ids: [], area: e.area.contorno };
  if (e?.coords.length) {
    const [endereco] = [...e.enderecos].sort((a, b) => b[1] - a[1])[0] ?? [e.nome];
    return { tipo: 'parece', nome: e.nome, endereco, centro: centro(e.coords), ids: e.ids, area: e.coords };
  }
  const l = indice.titulos.get(n);
  if (l?.length) return { tipo: 'parece', nome: l[0].titulo, endereco: l[0].endereco, centro: l[0].coords, ids: l.map(x => x.id), area: l.map(x => x.coords), ponto: true };
  return null;
}

/** Nome de rua (placa): "Thompson Ave", "SW 4th St", "Route 1", "Catalan Blvd". */
const RUA = /\b(ave|st|dr|blvd|cswy|rd|ln|hwy|pkwy|ct|pl|ter|cir|way|route|expy|fwy)\b/;
/** A frase da resposta (a voz lê a mesma). */
export function fraseDoLugar(r, lidos = [], descricao = '', extra = {}) {
  if (r.tipo === 'certo') {
    const partes = String(r.endereco || r.nome).split(',').map(x => x.trim()).filter(Boolean);
    const rua = partes.length > 1 && RUA.test(normLugar(partes[0]));
    const onde = r.ponto ? `perto de ${r.nome}${r.endereco ? `, em ${r.endereco}` : ''}`
      : rua ? `na ${partes[0]}, em ${partes.slice(1).join(', ')}` : `em ${partes.join(', ')}`;
    return { titulo: `Você está ${onde}.`, detalhe: `Li na imagem: “${r.lido}”.` };
  }
  if (r.tipo === 'parece' || r.tipo === 'regiao') {
    // 3.36: o tamanho do palpite vem da confiança que a IA deu; as referências (o que ela viu) aparecem à parte
    const conf = extra.confianca ?? 'media';
    const [prep, onde] = r.tipo === 'regiao' ? ['na ', `região de ${r.nome}`]
      : r.ponto ? ['', `perto de ${r.nome}${r.endereco ? `, em ${r.endereco}` : ''}`] : ['em ', r.endereco || r.nome];
    const titulo = conf === 'alta' ? `Você deve estar ${prep}${onde}.` : conf === 'baixa' ? `Talvez você esteja ${prep}${onde} (palpite fraco).` : `Parece que você está ${prep}${onde}.`;
    const viu = String(descricao ?? '').trim();
    const como = r.tipo === 'regiao' ? 'A IA reconheceu a paisagem, mas não o bairro' : 'A IA reconheceu pela paisagem, sem placa';
    return { titulo, detalhe: `${como}: é um palpite, confira no mapa.${!extra.referencias?.length && viu ? ` Ela viu: ${/[.!?]$/.test(viu) ? viu : `${viu}.`}` : ''}` };
  }
  if (r.tipo === 'varios') return { titulo: `Li “${r.lido}”, mas esse nome aparece em ${r.n} lugares do mapa.`, detalhe: 'Não dá para ter certeza de qual é. Veja todos no mapa ou mande um print com outra placa.' };
  const li = lidos.length ? `A IA leu: ${lidos.slice(0, 4).map(t => `“${t}”`).join(', ')}, mas nenhum desses nomes está no mapa.` : 'A IA não achou placa nem nome de lugar legível na imagem.';
  const viu = String(descricao ?? '').trim();
  return { titulo: 'Não consegui ter certeza de onde você está.', detalhe: `${li}${viu ? ` Ela viu: ${/[.!?]$/.test(viu) ? viu : `${viu}.`}` : ''} Tente um print que mostre uma placa de rua ou o nome do lugar na tela.` };
}
