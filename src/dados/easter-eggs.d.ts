import type { GuiaInteracao } from '../fontes/guias';
/** Temas dos easter eggs, na ordem da lista do painel (3.13). */
export declare const TEMAS_EASTER: { id: string; label: string; dica: string }[];
/** Os 71 easter eggs revisados à mão, pelo id do pin. */
export declare const GUIAS_EASTER: Record<string, Partial<GuiaInteracao> & Record<string, unknown>>;
