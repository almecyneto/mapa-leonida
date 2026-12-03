/*
 * Limpeza do mapa (3.25): pontos que não ajudam o jogador e só enchem a tela. Saem do mapa, da busca, das listas e dos
 * arquivos de dados (o robô nem converte). Critério: não conta para os 100%, não dá dinheiro, não é atividade e não
 * serve para achar outra coisa. Para trazer uma camada de volta, é só tirar o id daqui.
 *
 * Ficam, mesmo sendo "de consulta": delegacias, hospitais, quartéis de bombeiros, estações, marinas, helipontos e
 * aeroportos (é onde aparecem viaturas, ambulâncias, trens, barcos e aeronaves do catálogo de veículos), e os
 * lugares com nome (cidades, bairros, ilhas e marcos), que servem para se situar e para a busca.
 */
export const SUBS_FORA = new Set([
  'onibus',      // 287 pontos de ônibus
  'recarga',     // 124 pontos de recarga elétrica
  'atm',         // 158 caixas eletrônicos comuns (os que dá para rebocar e roubar ficam, em "caixa")
  'posto',       // postos de gasolina
  'lavajato',    // lava-rápidos
  'eletronico',  // lojas de eletrônicos
  'celular',     // lojas de celular
  'cafe',        // cafés e comida para viagem
  'bar',         // bares
  'comida-rua',  // comida de rua
  'restaurante', // restaurantes
  'predio',      // prédios e endereços sem nada para fazer
  'outro',       // pontos que nenhuma regra soube encaixar (estacionamentos, páginas sem tipo do wiki)
]);

/** O ponto sai do mapa? */
export const foraDoMapa = m => !!m && SUBS_FORA.has(m.subcategory);
