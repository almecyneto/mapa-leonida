/*
 * Fora do mapa: só o que não ajuda em nada no jogo. Saem do mapa, da busca, das listas e dos arquivos de dados (o robô
 * nem converte). Para trazer uma camada de volta, é só tirar o id daqui.
 *
 * 3.28: a limpeza da 3.25 tinha tirado também comida e bebida, caixas eletrônicos, postos, lava-rápidos, recarga
 * elétrica, pontos de ônibus e lojas de eletrônicos e de celular. Voltaram: ajudam na gameplay (curar, sacar dinheiro,
 * abastecer, achar o ônibus do catálogo…). Ficam desligadas ao abrir e não contam para os 100%.
 */
export const SUBS_FORA = new Set([
  'predio',      // prédios e endereços sem nada para fazer
  'outro',       // pontos que nenhuma regra soube encaixar (estacionamentos, páginas sem tipo do wiki)
]);

/** O ponto sai do mapa? */
export const foraDoMapa = m => !!m && SUBS_FORA.has(m.subcategory);
