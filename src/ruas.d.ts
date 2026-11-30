export type Ponto = [number, number];
export interface Ruas {
  x: Float32Array; y: Float32Array; ini: Int32Array; viz: Int32Array; comp: Int32Array;
  tamanho: number[]; maior: number; grade: Map<number, number[]>; nos: number; ligacoes: number;
  marca: Uint32Array; g: Float64Array; de: Int32Array; rodada: number;
}
export const METROS_POR_UNIDADE: number;
export const RAIO_RUA: number;
export function lerRuas(json: unknown): Ruas | null;
export function noMaisPerto(R: Ruas, p: Ponto, max?: number, pedaco?: number): number;
export function caminho(R: Ruas, de: number, para: number): number[] | null;
export function trecho(R: Ruas | null, a: Ponto, b: Ponto, max?: number): { pontos: Ponto[]; ruas: boolean };
export function rotaPelasRuas(R: Ruas | null, paradas: Ponto[], max?: number): { pontos: Ponto[]; unidades: number; reta: number; trechos: number; retos: number };
export function textoDistancia(unidades: number): string;
