export type Bairro = [nome: string, rotulo: [number, number], aneis: number[][]];
export function dentroDoAnel(anel: number[], x: number, y: number): boolean;
export function bairroEm(bairros: readonly Bairro[], p: [number, number]): string;
