/*
 * 3.26 (layout novo): as 22 categorias viram 6 famílias de cor. Cada família tem um formato de pin próprio,
 * para dar para reconhecer até sem enxergar a cor (daltonismo, filtro de cor do celular):
 *   Grana, roubos e armas → hexágono · Colecionáveis → losango · Veículos → placa
 *   Mistérios e easter eggs → selo · Atividades e animais → escudo · Lugares → gota
 * O rosa forte da marca (#FF2A85) fica só no botão principal (Salvar).
 * Os formatos são desenhados numa caixa 40×46 (viewBox "-2 -2 44 50"), com a ponta embaixo em (20, 45).
 */
export type FamiliaId = 'grana' | 'colecao' | 'veiculos' | 'misterios' | 'atividades' | 'lugares' | 'cem';

export interface Familia {
  id: FamiliaId;
  nome: string;
  /** Nome curto (chips do celular). */
  curto: string;
  cor: string;
  /** Nome do formato (legenda). */
  forma: string;
  /** Contorno do pin, em SVG path (caixa 40×46, ponta em 20,45). */
  shape: string;
}

export const COR_MARCA = '#FF2A85';
/** Brilho dourado dos raros (armas únicas, Wyman, destaques, carros escondidos). */
export const COR_RARO = '#FFD84D';
/** Caixa do desenho do pin e do glifo (o glifo é 24×24, centrado no corpo do formato). */
export const VIEWBOX_PIN = '-2 -2 44 50';
export const GLIFO_NO_PIN = 'translate(10 9) scale(.8333)';

const HEXAGONO = 'M20 1 36.5 10.5v17l-12 6.9L20 45l-4.5-10.6-12-6.9v-17Z';
const LOSANGO = 'M20 0 40 19 20 45 0 19Z';
const PLACA = 'M11 3h18a8 8 0 0 1 8 8v16a8 8 0 0 1-8 8h-4l-5 10-5-10h-4a8 8 0 0 1-8-8V11a8 8 0 0 1 8-8Z';
const SELO = 'M15.8 34.6Q9.4 37.4 8.5 30.5Q1.6 29.6 4.4 23.2Q-1.2 19 4.4 14.8Q1.6 8.4 8.5 7.5Q9.4.6 15.8 3.4Q20-2.2 24.2 3.4Q30.6.6 31.5 7.5Q38.4 8.4 35.6 14.8Q41.2 19 35.6 23.2Q38.4 29.6 31.5 30.5Q30.6 37.4 24.2 34.6L20 45Z';
const ESCUDO = 'M20 1 37 6.5V20c0 11-8 19-17 25C11 39 3 31 3 20V6.5Z';
const GOTA = 'M20 45C14 37.5 3 30 3 19a17 17 0 1 1 34 0c0 11-11 18.5-17 26Z';

export const FAMILIAS: Familia[] = [
  { id: 'grana', nome: 'Grana, roubos e armas', curto: 'Grana', cor: '#FF8A1F', forma: 'Hexágono', shape: HEXAGONO },
  { id: 'colecao', nome: 'Colecionáveis', curto: 'Coleção', cor: '#B15CFF', forma: 'Losango', shape: LOSANGO },
  { id: 'veiculos', nome: 'Veículos', curto: 'Veículos', cor: '#22D3EE', forma: 'Placa', shape: PLACA },
  { id: 'misterios', nome: 'Mistérios e easter eggs', curto: 'Mistérios', cor: '#FF7AC6', forma: 'Selo', shape: SELO },
  { id: 'atividades', nome: 'Atividades e animais', curto: 'Atividades', cor: '#A3E635', forma: 'Escudo', shape: ESCUDO },
  { id: 'lugares', nome: 'Lugares', curto: 'Lugares', cor: '#94A3C8', forma: 'Gota', shape: GOTA },
];
/** Rumo aos 100% (troféus no mapa): fora das 6 famílias, dourado. */
export const FAMILIA_CEM: Familia = { id: 'cem', nome: 'Rumo aos 100%', curto: '100%', cor: COR_RARO, forma: 'Gota', shape: GOTA };
export const FAMILIA: Record<FamiliaId, Familia> = Object.fromEntries([...FAMILIAS, FAMILIA_CEM].map(f => [f.id, f])) as Record<FamiliaId, Familia>;

/** Família de cada categoria. */
export const FAMILIA_DA_CATEGORIA: Record<string, FamiliaId> = {
  contratos: 'grana', roubos: 'grana', cofres: 'grana', dinheiro: 'grana',
  cartas: 'colecao', reliquias: 'colecao', midia: 'colecao', exploracao: 'colecao', turismo: 'colecao',
  veiculos: 'veiculos', 'servicos-auto': 'veiculos',
  misterios: 'misterios', acontecimentos: 'misterios',
  fauna: 'atividades', esportes: 'atividades', manobras: 'atividades', corridas: 'atividades',
  lugares: 'lugares', transporte: 'lugares', servicos: 'lugares', estilo: 'lugares', comida: 'lugares',
  cem: 'cem',
};
/** Camadas que ficam numa família diferente da categoria (a Ammu-Nation é das armas). */
export const FAMILIA_DA_CAMADA: Record<string, FamiliaId> = { 'loja-armas': 'grana' };

export function familiaDe(categoria: string, camada?: string): Familia {
  const id = (camada && FAMILIA_DA_CAMADA[camada]) || FAMILIA_DA_CATEGORIA[categoria] || 'lugares';
  return FAMILIA[id];
}

/** Cor com transparência, para fundos e bordas suaves na cor da família. */
export function corComAlfa(hex: string, a: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
