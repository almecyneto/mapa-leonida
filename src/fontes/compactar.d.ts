export interface PadraoBase { fonte: string; tags: string[]; foto?: { base: string; legenda: string; credito: string } }
/** Tira de cada ponto o que se repete em todos (vai uma vez no cabeçalho "padrao"). */
export declare function compactarMarcadores(marcadores: Record<string, unknown>[], padrao: PadraoBase): { padrao: PadraoBase; marcadores: Record<string, unknown>[] };
/** Pontos completos de um arquivo de base (compacto ou não). */
export declare function expandirBase(arquivo: unknown): unknown[];
