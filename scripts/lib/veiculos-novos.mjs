/*
 * Veículos novos da lista do GTA Wiki entram sozinhos no catálogo (public/data/veiculos.json).
 * Usado por scripts/baixar-imagens-veiculos.mjs --fichas (o robô roda todo dia) e pelos testes.
 * Entra só o que é fato da lista: nome, variante, classe e se é novo no GTA VI ou volta de outro jogo.
 * A ficha (fabricante, lugares, carroceria, preço) a mesma rodada preenche pela infobox; foto não (é da Rockstar).
 */
const ID_OK = /^v-[a-z0-9-]{1,76}$/;
export const MAX_NOVOS_POR_DIA = 40;
const wikiUrl = t => `https://gta.wiki/w/${encodeURIComponent(String(t).replace(/ /g, '_')).replace(/%2F/g, '/').replace(/'/g, '%27')}`;

/**
 * @param {{ veiculos: any[]; fonteDaLista?: any }} arq conteúdo de veiculos.json (é alterado)
 * @param {{ id: string; titulo: string; href?: string; classe: number; novo: number }[]} novos itens da tabela do wiki fora do catálogo
 * @param {readonly string[]} classes nomes das classes em português (mesma ordem da tabela do wiki)
 * @returns {{ adicionados: any[]; motivo: string }}
 */
export function incluirNovosVeiculos(arq, novos, classes, { hoje = new Date().toISOString().slice(0, 10), max = MAX_NOVOS_POR_DIA } = {}) {
  if (!arq || !Array.isArray(arq.veiculos)) return { adicionados: [], motivo: 'arquivo sem lista de veículos' };
  const ja = new Set(arq.veiculos.map(v => v?.id));
  // mesmo nome e mesma classe com outro id = o mesmo veículo com o nome escrito diferente: não duplica
  const nome = t => String(t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const jaNome = new Set(arq.veiculos.map(v => `${nome(v?.title)}|${v?.ficha?.classe ?? ''}`));
  const vistos = new Set();
  const validos = (Array.isArray(novos) ? novos : []).filter(t => t && ID_OK.test(t.id) && typeof t.titulo === 'string' && t.titulo.trim()
    && Number.isInteger(t.classe) && t.classe >= 0 && t.classe < classes.length && !ja.has(t.id) && !jaNome.has(`${nome(t.titulo)}|${classes[t.classe]}`)
    && !vistos.has(t.id) && vistos.add(t.id));
  // muitos de uma vez = a tabela do wiki mudou de formato (ou os nomes mudaram): melhor uma pessoa olhar
  if (validos.length > max) return { adicionados: [], motivo: `${validos.length} de uma vez (mais que ${max}): ficou para conferir` };
  const adicionados = validos.map(t => {
    const titulo = t.titulo.trim().slice(0, 120);
    const pagina = typeof t.href === 'string' ? t.href.replace(/^\/w(iki)?\//, '').trim() : '';
    return {
      id: t.id, title: titulo, estreia: t.novo ? 'novo' : 'retorno', status: 'nao-verificado',
      ficha: { classe: classes[t.classe] },
      fonte: 'Nome e classe: GTA Wiki (CC BY-NC-SA 3.0)',
      ...(pagina ? { fonteUrl: wikiUrl(pagina) } : {}),
      atualizadoEm: hoje,
    };
  });
  if (adicionados.length) {
    arq.veiculos.push(...adicionados);
    if (arq.fonteDaLista && typeof arq.fonteDaLista === 'object') arq.fonteDaLista.data = hoje;
  }
  return { adicionados, motivo: '' };
}
