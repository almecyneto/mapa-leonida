export type Coords2 = [number, number];
export interface PontoLugar { id: string; titulo: string; endereco?: string; coords: Coords2 }
export interface IndiceLugares { nomes: Map<string, unknown>; titulos: Map<string, unknown> }
export type LugarAchado =
  | { tipo: 'certo'; nome: string; lido: string; endereco: string; centro: Coords2; ids: string[]; area: Coords2[]; ponto?: boolean }
  | { tipo: 'varios'; nome: string; lido: string; ids: string[]; n: number }
  | { tipo: 'nada' };
export declare function normLugar(t: string): string;
export declare function indiceDeLugares(pontos: PontoLugar[], bairros?: [string, Coords2, Coords2[]][]): IndiceLugares;
export declare function acharLugar(textos: string[], indice: IndiceLugares, raio?: number): LugarAchado;
export declare function fraseDoLugar(r: LugarAchado, lidos?: string[], descricao?: string): { titulo: string; detalhe: string };
