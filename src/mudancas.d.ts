export interface DiaMudanca { dia: string; entraram: Record<string, number>; sairam: Record<string, number>; novos: { id: string; titulo: string; sub: string }[]; total: number }
export interface Mudancas { desde: string; dias: DiaMudanca[] }
export const EXTRAS_MUDANCA: string[];
export function mudancasValidas(j: unknown): Mudancas | null;
export function pinsNa(o: Record<string, number>): number;
export function diaCurto(dia: string, hoje?: Date): string;
