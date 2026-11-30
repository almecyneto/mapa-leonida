/*
 * Busca que entende apelido (3.18). Testada em tests/leitores.test.mjs.
 * • Cada palavra pode estar em qualquer ordem ("ouro carro" acha "carro de ouro").
 * • Apelidos e nomes em inglês: "OVNI" também procura UFO, alien e nave; "pé grande", bigfoot e skunk ape.
 * • Plural e acento não atrapalham ("jacarés" = "jacare").
 * • Errou uma letra? Se não achar nada, tenta a palavra parecida que existe no mapa ("skunck" → "skunk").
 * As palavras que o jogador digita valem em qualquer parte da palavra (como antes: "ellion" acha "Hellion");
 * as que vêm dos apelidos valem só como palavra inteira (com plural), para não trazer sujeira.
 */

/** Minúsculas, sem acento e só letras e números separados por espaço. */
export function normBusca(s) {
  return String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

/** Texto do índice de um ponto: com espaço nas pontas, para achar começo de palavra. */
export const indiceBusca = partes => ` ${normBusca(partes.filter(Boolean).join(' '))} `;

/** Palavras que não ajudam a achar nada (só saem se a busca tiver outras). */
const PARADAS = new Set(['de', 'da', 'do', 'das', 'dos', 'o', 'a', 'os', 'as', 'em', 'no', 'na', 'nos', 'nas', 'e', 'um', 'uma',
  'com', 'para', 'pra', 'onde', 'fica', 'tem', 'achar', 'acho', 'como', 'qual', 'the', 'of']);

/** Grupos de apelidos: quem digita qualquer um procura todos. Tudo já normalizado (sem acento). */
export const APELIDOS = [
  ['ovni', 'ovnis', 'ufo', 'ufos', 'alien', 'aliens', 'alienigena', 'alienigenas', 'extraterrestre', 'disco voador', 'nave espacial'],
  ['pe grande', 'pegrande', 'bigfoot', 'skunk ape', 'sasquatch', 'monstro do pantano'],
  ['baleia', 'baleias', 'whale'],
  ['jacare', 'jacares', 'crocodilo', 'crocodilos', 'alligator', 'gator', 'gators'],
  ['tubarao', 'tubaroes', 'shark', 'sharks'],
  ['fantasma', 'fantasmas', 'ghost', 'ghosts', 'assombrado', 'assombrada', 'assombracao'],
  ['ouro', 'dourado', 'dourada', 'gold', 'golden'],
  ['cofre', 'cofres', 'safe', 'vault'],
  ['caixa eletronico', 'caixas eletronicos', 'atm', 'saque'],
  ['posto', 'postos', 'gasolina', 'combustivel', 'gas station'],
  ['oficina', 'mecanico', 'tunagem', 'tuning', 'pay n spray'],
  ['tatuagem', 'tatuagens', 'tattoo', 'tatuador'],
  ['barbearia', 'cabeleireiro', 'barber', 'salao'],
  ['academia', 'gym', 'musculacao'],
  ['boate', 'balada', 'nightclub', 'night club', 'strip'],
  ['policia', 'delegacia', 'police', 'cop', 'cops'],
  ['hospital', 'pronto socorro', 'clinica'],
  ['aeroporto', 'airport', 'aviao', 'avioes', 'hangar'],
  ['helicoptero', 'helicopteros', 'heli', 'helicopter'],
  ['barco', 'barcos', 'lancha', 'iate', 'boat', 'jet ski', 'jetski'],
  ['moto', 'motos', 'motocicleta', 'motorcycle'],
  ['carro', 'carros', 'veiculo', 'veiculos', 'car', 'cars'],
  ['missao', 'missoes', 'mission', 'missions'],
  ['trofeu', 'trofeus', 'conquista', 'conquistas', 'trophy', 'achievement', 'platina'],
  ['easter egg', 'easter eggs', 'segredo', 'segredos', 'curiosidade'],
  ['esqueleto', 'ossada', 'skeleton'],
  ['tesouro', 'treasure', 'bau'],
  ['pacote', 'pacotes', 'package'],
  ['grafite', 'grafites', 'pichacao', 'mural', 'murais', 'graffiti'],
  ['cachorro', 'cachorros', 'cao', 'dog', 'dogs'],
  ['gato', 'gatos', 'cat', 'cats'],
  ['cobra', 'cobras', 'piton', 'python', 'serpente'],
  ['peixe boi', 'manatee', 'manatees'],
  ['vice city', 'miami'],
  ['leonida', 'florida'],
  ['leonida keys', 'florida keys', 'keys'],
  ['grassrivers', 'everglades'],
  ['golfe', 'golf'],
  ['tenis', 'tennis'],
  ['basquete', 'basketball', 'cesta', 'cestas', 'hoop', 'hoops'],
  ['praia', 'praias', 'beach'],
  ['ponte', 'pontes', 'bridge'],
  ['arma', 'armas', 'weapon', 'weapons', 'armaria'],
  ['comida', 'restaurante', 'lanchonete', 'food', 'fast food', 'hamburguer'],
  ['corrida', 'corridas', 'racha', 'race', 'races'],
  ['salto', 'saltos', 'rampa', 'stunt', 'stunts', 'manobra', 'manobras'],
  ['dinheiro', 'grana', 'cash', 'money'],
];
const GRUPO_DE = new Map();
for (const g of APELIDOS) for (const t of g) if (!GRUPO_DE.has(t)) GRUPO_DE.set(t, g);
const FRASES = [...GRUPO_DE.keys()].filter(t => t.includes(' ')).sort((a, b) => b.length - a.length);

/** "jacares" → "jacare"; "missoes" → "missao"; palavras curtas ficam como estão. */
export function singular(p) {
  if (p.length <= 3) return p;
  if (p.endsWith('oes') || p.endsWith('aes')) return `${p.slice(0, -3)}ao`;
  if (p.endsWith('ais')) return `${p.slice(0, -3)}al`;
  if (p.endsWith('eis')) return `${p.slice(0, -3)}el`;
  if (p.endsWith('res') || p.endsWith('zes') || p.endsWith('ses')) return p.slice(0, -2);
  if (p.endsWith('s') && !p.endsWith('ss')) return p.slice(0, -1);
  return p;
}

/**
 * Prepara a busca: cada parte vira uma "cláusula" com o que o jogador digitou e os apelidos.
 * Um ponto aparece se TODAS as cláusulas baterem. Sem nada para buscar: null.
 */
export function prepararBusca(texto) {
  const n = normBusca(texto);
  if (!n) return null;
  let resto = ` ${n} `;
  const clausulas = [];
  for (const f of FRASES) {
    if (resto.includes(` ${f} `)) { clausulas.push({ termo: f, sing: f, apelidos: GRUPO_DE.get(f) }); resto = resto.replace(` ${f} `, ' '); }
  }
  const palavras = resto.trim().split(' ').filter(Boolean);
  const uteis = palavras.filter(p => !PARADAS.has(p));
  for (const p of (uteis.length || clausulas.length ? uteis : palavras)) {
    const sing = singular(p);
    clausulas.push({ termo: p, sing, apelidos: GRUPO_DE.get(p) ?? GRUPO_DE.get(sing) ?? null });
  }
  return { texto: n, clausulas };
}

/** O apelido bate só como palavra inteira (aceita o plural: "ovni" acha "ovnis"; "gato" não acha "gator"). */
const bateApelido = (doc, a) => doc.includes(` ${a} `) || doc.includes(` ${a}s `) || doc.includes(` ${a}es `);

/** true se a cláusula bate no texto do índice (com espaço nas pontas). */
export function bateClausula(c, doc) {
  return doc.includes(c.termo) || (c.sing !== c.termo && c.sing.length >= 3 && doc.includes(c.sing))
    || !!c.apelidos?.some(a => bateApelido(doc, a)) || !!c.parecidas?.some(a => doc.includes(` ${a} `));
}

/** true se o ponto aparece na busca. */
export function bateBusca(consulta, doc) {
  return !!consulta && consulta.clausulas.length > 0 && consulta.clausulas.every(c => bateClausula(c, doc));
}

/**
 * Nota para ordenar: o nome com o texto inteiro vem primeiro, depois o nome com as palavras, depois o tipo do
 * ponto (extra: o nome da camada e o nome em inglês), depois o resto.
 */
export function notaBusca(consulta, titulo, extra = '') {
  const t = ` ${normBusca(titulo)} `, x = ` ${normBusca(extra)} `;
  const bate = (txt, c) => (txt.includes(c.termo) || txt.includes(c.sing) ? 2 : c.apelidos?.some(a => bateApelido(txt, a)) || c.parecidas?.some(a => txt.includes(` ${a} `)) ? 1 : 0);
  let nota = 0;
  if (t.includes(` ${consulta.texto}`)) nota += 120; else if (t.includes(consulta.texto)) nota += 80;
  for (const c of consulta.clausulas) {
    const no = bate(t, c);
    nota += no === 2 ? 20 : no === 1 ? 12 : bate(x, c) ? 8 : 0;
  }
  return nota;
}

/** Distância de edição até `max` (para quando a palavra tem uma letra errada). */
export function distancia(a, b, max = 2) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let ant2 = null, ant = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let menor = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(ant[j] + 1, cur[j - 1] + 1, ant[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (ant2 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) cur[j] = Math.min(cur[j], ant2[j - 2] + 1); // letras trocadas
      menor = Math.min(menor, cur[j]);
    }
    if (menor > max) return max + 1;
    ant2 = ant; ant = cur;
  }
  return ant[b.length];
}

/**
 * Segunda tentativa, quando nada bateu: cada palavra de 5 letras ou mais ganha as palavras parecidas que
 * existem no mapa (1 letra de diferença; 2 para palavras de 8 ou mais). Devolve null se não houver o que tentar.
 */
export function buscaParecida(consulta, vocabulario) {
  let mudou = false;
  const clausulas = consulta.clausulas.map(c => {
    if (c.termo.length < 5 || c.termo.includes(' ')) return c;
    const max = c.termo.length >= 8 ? 2 : 1;
    const parecidas = [];
    for (const v of vocabulario) {
      if (v.length < 4 || Math.abs(v.length - c.termo.length) > max) continue;
      if (distancia(c.termo, v, max) <= max) { parecidas.push(v); if (parecidas.length >= 6) break; }
    }
    if (!parecidas.length) return c;
    mudou = true;
    return { ...c, parecidas };
  });
  return mudou ? { ...consulta, clausulas, parecida: true } : null;
}

/** As palavras do índice (para a busca parecida). */
export function vocabularioDe(docs) {
  const v = new Set();
  for (const d of docs) for (const p of d.split(' ')) if (p.length >= 4) v.add(p);
  return v;
}
