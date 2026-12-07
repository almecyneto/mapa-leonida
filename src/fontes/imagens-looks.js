/*
 * Imagens dos looks: quadros parados dos vídeos de criadores do YouTube que autorizaram por escrito
 * (um arquivo por criador em docs/licencas/criadores/). Só os criadores da lista abaixo aparecem; quem não
 * está nela é ignorado, mesmo que tenha entrada no JSON. Para o próximo criador que disser sim: acrescentar
 * aqui, criar docs/licencas/criadores/<id>.md e pôr as imagens em public/imagens/looks/<id>/.
 *
 * Os dados ficam em public/data/gtatown/imagens-looks.json e as imagens em public/imagens/looks/<id>/.
 * Tudo carrega sob demanda: sem o JSON, sem a pasta ou com uma imagem faltando, o look volta a mostrar a
 * prévia do vídeo (nada quebra).
 */

/** Criadores que autorizaram o uso de quadros dos vídeos (id = nome da pasta em public/imagens/looks/). */
export const CRIADORES_AUTORIZADOS = [
  { id: 'tjrh', nome: 'TJRH', canal: 'https://www.youtube.com/@TJRH', licenca: 'docs/licencas/criadores/tjrh.md', desde: '2026-12-06' },
  { id: 'haunting', nome: 'HAUNTING', canal: 'https://www.youtube.com/@HAUNTINGx', licenca: 'docs/licencas/criadores/haunting.md', desde: '2026-12-06' },
  { id: 'dragonsubmann', nome: 'Dragonsubmann', canal: 'https://www.youtube.com/@Dragonsubmann', licenca: 'docs/licencas/criadores/dragonsubmann.md', desde: '2026-12-06' },
];

export const ARQUIVO_IMAGENS_LOOKS = 'data/gtatown/imagens-looks.json';

const CANAL_OK = /^https:\/\/www\.youtube\.com\/@[A-Za-z0-9._-]+$/;
const VIDEO_OK = /^https:\/\/(?:www\.youtube\.com\/watch\?v=|youtu\.be\/)[A-Za-z0-9_-]{11}(?:[&?]t=\d+s?)?$/;
const criadorPorId = id => CRIADORES_AUTORIZADOS.find(c => c.id === id) ?? null;
const arquivoOk = (a, criador) => typeof a === 'string' && new RegExp(`^imagens/looks/${criador}/[a-z0-9-]+\\.webp$`).test(a);

/**
 * Confere o JSON das imagens: cada entrada de um criador da lista, arquivo dentro da pasta dele, links do canal e do
 * vídeo do YouTube e, se a lista de looks vier, que o look exista e aponte para o mesmo vídeo. Devolve os problemas.
 */
export function validarImagensLooks(dados, looks) {
  const erros = [];
  if (!dados || typeof dados !== 'object' || !dados.imagens || typeof dados.imagens !== 'object') return ['imagens-looks.json: falta o objeto "imagens"'];
  const porId = looks ? new Map(looks.map(l => [l.id, l])) : null;
  for (const [id, im] of Object.entries(dados.imagens)) {
    const c = criadorPorId(im?.criador);
    if (!c) { erros.push(`imagens-looks: ${id}: criador "${im?.criador}" não está em CRIADORES_AUTORIZADOS`); continue; }
    if (!arquivoOk(im.arquivo, c.id)) erros.push(`imagens-looks: ${id}: arquivo inválido (${im.arquivo})`);
    if (im.canal !== c.canal || !CANAL_OK.test(im.canal)) erros.push(`imagens-looks: ${id}: canal diferente do autorizado`);
    if (!VIDEO_OK.test(String(im.video))) erros.push(`imagens-looks: ${id}: link do vídeo inválido`);
    if (!Number.isInteger(im.segundo) || im.segundo < 0) erros.push(`imagens-looks: ${id}: segundo inválido`);
    if (porId) {
      const l = porId.get(id);
      if (!l) erros.push(`imagens-looks: ${id}: look não existe em looks.json`);
      else if (!l.video || l.video.criador !== c.nome) erros.push(`imagens-looks: ${id}: o look não aponta para um vídeo de ${c.nome}`);
    }
  }
  return erros;
}

/**
 * Imagem do look pronta para a tela, ou null: { src, criador, canal, video, segundo, largura?, altura? }.
 * Só para criador autorizado e arquivo dentro da pasta dele.
 */
export function imagemDoLook(dados, id) {
  const im = dados?.imagens?.[id];
  const c = criadorPorId(im?.criador);
  if (!c || !arquivoOk(im.arquivo, c.id)) return null;
  const dim = n => (Number.isInteger(n) && n > 0 ? n : undefined);
  return { src: im.arquivo, criador: c.nome, canal: c.canal, video: im.video, segundo: im.segundo, largura: dim(im.largura), altura: dim(im.altura) };
}

/** Carrega o JSON das imagens (sob demanda). null se não existir ou vier algo inesperado. */
export async function carregarImagensLooks(base = '', buscar = globalThis.fetch) {
  try {
    const r = await buscar(`${base}${ARQUIVO_IMAGENS_LOOKS}`);
    if (!r || !r.ok) return null;
    const d = await r.json();
    return d && typeof d === 'object' && d.imagens && typeof d.imagens === 'object' ? d : null;
  } catch { return null; }
}
