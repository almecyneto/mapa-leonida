/*
 * Visuais (3.30): o que cada revista de estilo libera (cabelo, barba e bigode, maquiagem, tatuagem) e para quem.
 * Serve para a busca entender "cabelo platinado do jason" e para o catálogo "Monte o visual".
 *
 * Só usa o que as fontes dizem:
 *   • o tipo sai do nome e da descrição (em inglês e em português);
 *   • o personagem só quando o texto diz (Jason, Lucia) ou quando o tipo já diz: barba e bigode são do Jason,
 *     maquiagem é da Lucia (é assim que o GTA Wiki separa os 13 estilos do Jason e os 15 da Lucia);
 *   • quando não dá para saber de quem é, fica null ("a fonte não diz").
 * Arquivo em JS puro para os testes e os scripts usarem sem montar o app.
 */

const norm = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export const TIPOS_VISUAL = {
  cabelo: { nome: 'Cabelo', plural: 'cortes e penteados' },
  barba: { nome: 'Barba e bigode', plural: 'barbas e bigodes' },
  maquiagem: { nome: 'Maquiagem', plural: 'maquiagens' },
  tatuagem: { nome: 'Tatuagem', plural: 'tatuagens' },
  estilo: { nome: 'Estilo', plural: 'estilos' },
};
export const PERSONAGENS_VISUAL = { jason: 'Jason', lucia: 'Lucia' };

const TEM = {
  tatuagem: /\b(tattoo|tattoos|tatuagem|tatuagens)\b/,
  barba: /\b(beard|barba|mustache|moustache|bigode|goatee|cavanhaque|van dyke|mutton chops|costeletas?|lumberjack|lenhador)\b/,
  maquiagem: /\b(make ?-?up|maquiagem|cat eyes|olho de gatinho|lipstick|batom|eyeliner)\b/,
  cabelo: /\b(hair|hairstyle|cabelo|penteado|cut|corte|mullet|spikes?|espetado|buns?|coques?|curtains|cortininha|buzz|raspado|pixie|framing|mechas|undercut|mohawk|moicano|braids?|tranca|franja|bangs)\b/,
};

/** Rótulo das revistas no começo do nome ("Revista de estilo: …") */
const PREFIXO = /^(revista de estilo|revista de tatuagem|livro de tatuagem|estilo de tatuagem|tatuagens|revista)\s*[:\-–]?\s*/i;

/**
 * O visual que um ponto libera, ou null se o ponto não é de visual.
 * @param {{ subcategory?: string, title?: string, tituloOriginal?: string, description?: string }} m
 */
export function visualDe(m) {
  if (!m || m.subcategory !== 'revista-estilo') return null;
  const texto = ` ${norm(`${m.title ?? ''} | ${m.tituloOriginal ?? ''} | ${m.description ?? ''}`).replace(/[^a-z0-9]+/g, ' ')} `;
  const nomes = ` ${norm(`${m.title ?? ''} | ${m.tituloOriginal ?? ''}`).replace(/[^a-z0-9]+/g, ' ')} `;
  // o nome manda: "Revista de tatuagem…" é tatuagem mesmo que a descrição fale de cabelo
  let tipo = TEM.tatuagem.test(nomes) ? 'tatuagem' : TEM.barba.test(nomes) ? 'barba' : TEM.maquiagem.test(nomes) ? 'maquiagem' : TEM.cabelo.test(nomes) ? 'cabelo' : null;
  if (!tipo) tipo = TEM.tatuagem.test(texto) ? 'tatuagem' : TEM.barba.test(texto) ? 'barba' : TEM.maquiagem.test(texto) ? 'maquiagem' : TEM.cabelo.test(texto) ? 'cabelo' : 'estilo';
  const jason = /\bjason\b/.test(texto), lucia = /\blucia\b/.test(texto);
  let personagem = jason && !lucia ? 'jason' : lucia && !jason ? 'lucia' : null;
  if (!personagem && tipo === 'barba') personagem = 'jason';
  if (!personagem && tipo === 'maquiagem') personagem = 'lucia';
  let nome = String(m.title ?? '').replace(PREFIXO, '').replace(/\s*\((jason|lucia)\)\s*$/i, '').replace(/^(da|de|do)\s+/i, '').trim();
  // "Revista de tatuagem (embaixo da ponte)" → "Tatuagem (embaixo da ponte)"; "(maquiagem da Lucia)" → "Maquiagem da Lucia"
  const parenteses = nome.match(/^\((.+)\)$/);
  if (parenteses) nome = norm(parenteses[1]).includes(norm(TIPOS_VISUAL[tipo].nome.split(' ')[0])) ? parenteses[1] : `${TIPOS_VISUAL[tipo].nome} (${parenteses[1]})`;
  if (!nome) nome = String(m.title ?? '');
  return { tipo, personagem, nome: nome.charAt(0).toUpperCase() + nome.slice(1) };
}

/** Palavras a mais no índice da busca de um ponto de visual. */
export function termosVisual(v) {
  if (!v) return '';
  const porTipo = {
    cabelo: 'cabelo penteado corte visual look',
    barba: 'barba bigode visual look',
    maquiagem: 'maquiagem make visual look',
    tatuagem: 'tatuagem visual',
    estilo: 'estilo visual look',
  };
  return `${porTipo[v.tipo] ?? ''} ${v.personagem ?? ''}`;
}

/** Palavras que, na busca, mostram que a pessoa procura um visual (para o cartão de resposta). */
export const PALAVRAS_VISUAL = new Set(['cabelo', 'cabelos', 'penteado', 'penteados', 'corte', 'cortes', 'barba', 'barbas', 'bigode', 'bigodes',
  'cavanhaque', 'maquiagem', 'maquiagens', 'make', 'makeup', 'tatuagem', 'tatuagens', 'tattoo', 'visual', 'visuais', 'look', 'looks',
  'coque', 'coques', 'franja', 'raspado', 'raspada', 'careca', 'mullet', 'moicano', 'platinado', 'platinada', 'loiro', 'loira', 'hair',
  'hairstyle', 'beard', 'costeleta', 'costeletas', 'undercut', 'pixie', 'estilo']);

/** A pessoa procura um visual? (recebe as palavras já normalizadas da busca) */
export const buscaDeVisual = palavras => palavras.some(p => PALAVRAS_VISUAL.has(p));

/** Personagem citado na busca ("do jason", "da lucia"), ou null. */
export function personagemNaBusca(palavras) {
  const j = palavras.includes('jason'), l = palavras.includes('lucia');
  return j && !l ? 'jason' : l && !j ? 'lucia' : null;
}

/** Tipo citado na busca ("barba", "maquiagem"…), ou null. */
export function tipoNaBusca(palavras) {
  const tem = re => palavras.some(p => re.test(p));
  if (tem(/^(tatuage[mn]s?|tattoos?)$/)) return 'tatuagem';
  if (tem(/^(barbas?|bigodes?|cavanhaque|costeletas?|beard)$/)) return 'barba';
  if (tem(/^(maquiage[mn]s?|make|makeup)$/)) return 'maquiagem';
  if (tem(/^(cabelos?|penteados?|cortes?|coques?|franja|raspad[oa]|careca|mullet|moicano|platinad[oa]|loir[oa]s?|hair|hairstyle|undercut|pixie)$/)) return 'cabelo';
  return null;
}
