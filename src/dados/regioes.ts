/*
 * Banco de regiões (regionsDatabase): os condados e a cidade do mapa oficial de Leonida,
 * com limites aproximados em unidades do mapa (largura 1000, altura 1396), o ponto do rótulo e o tipo de paisagem.
 */
export interface RegiaoDados {
  id: 'vice-city' | 'vice-dale' | 'leonard' | 'kelly' | 'lummox' | 'mariana';
  label: string;
  labelAt: [number, number];
  bbox: [number, number, number, number];
  scene: 'cidade' | 'ilhas' | 'campo' | 'porto' | 'serra' | 'pantano';
  poly: [number, number][];
}
export const REGIOES: RegiaoDados[] = [
  { id: 'vice-city', label: 'Vice City', labelAt: [682, 728], bbox: [564, 536, 1000, 809], scene: 'cidade',
    poly: [[564, 627], [684, 615], [718, 564], [775, 541], [1000, 536], [1000, 809], [769, 809], [672, 798], [604, 786], [564, 741]] },
  { id: 'vice-dale', label: 'Vice-Dale County', labelAt: [737, 806], bbox: [342, 724, 1000, 1026], scene: 'ilhas',
    poly: [[342, 735], [564, 724], [564, 741], [604, 786], [672, 798], [769, 809], [1000, 809], [1000, 1026], [655, 1026], [598, 1003], [513, 923], [399, 855], [342, 809]] },
  { id: 'leonard', label: 'Leonard County', labelAt: [714, 490], bbox: [564, 311, 1000, 627], scene: 'campo',
    poly: [[564, 348], [655, 311], [1000, 319], [1000, 536], [775, 541], [718, 564], [684, 615], [564, 627]] },
  { id: 'kelly', label: 'Kelly County', labelAt: [418, 544], bbox: [0, 348, 564, 769], scene: 'porto',
    poly: [[0, 399], [319, 393], [433, 370], [564, 348], [564, 724], [342, 735], [142, 769], [0, 769]] },
  { id: 'lummox', label: 'Lummox County', labelAt: [497, 259], bbox: [0, 0, 1000, 399], scene: 'serra',
    poly: [[0, 0], [1000, 0], [1000, 319], [655, 311], [564, 348], [433, 370], [319, 393], [0, 399]] },
  { id: 'mariana', label: 'Mariana County', labelAt: [406, 1035], bbox: [0, 735, 1000, 1396], scene: 'pantano',
    poly: [[0, 769], [142, 769], [342, 735], [342, 809], [399, 855], [513, 923], [598, 1003], [655, 1026], [1000, 1026], [1000, 1396], [0, 1396]] },
];
