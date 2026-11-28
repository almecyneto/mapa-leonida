export declare const FONTE_OPENGTA6: {
  id: string; nome: string; autor: string; licenca: string; url: string; dados: string; credito: string;
};
export interface RelatorioConversao {
  total: number; convertidos: number; porSub: Record<string, number>; ignorados: Record<string, number>; foraDoMapa: number;
}
export declare function converterOpenGta6(lista: unknown): { marcadores: Record<string, unknown>[]; relatorio: RelatorioConversao };
/** Descrição traduzida para o português, ou null quando não há tradução segura de todos os trechos. */
export declare function traduzirDescricao(texto: string): string | null;
/** Séries das cartas colecionáveis: [subcategoria, palavras que identificam a série]. */
export declare const SERIES_CARTAS: [string, string[]][];
