export declare const FONTE_OPENGTA6: {
  id: string; nome: string; autor: string; licenca: string; url: string; dados: string; lugares: string; credito: string; base: string; creditoFoto: string;
};
/** Foto real do lugar (captura do jogo) quando a base tem uma em screenshots/. */
export declare function fotoDe(r: unknown): { src: string; legenda: string; credito: string } | null;
export interface RelatorioConversao {
  total: number; convertidos: number; comFoto?: number; porSub: Record<string, number>; ignorados: Record<string, number>; foraDoMapa: number;
  traduzidos: { nomes: number; descricoes: number; descricoesEmIngles: number };
  lugares?: { total: number; convertidos: number; repetidos: number; genericos: number; ignorados: Record<string, number> };
}
/** Dicionário de tradução (public/data/traducoes/opengta6-pt.json). */
export interface TraducoesOpenGta6 { nomes?: Record<string, string>; frases?: Record<string, string> }
export declare function converterOpenGta6(lista: unknown, opcoes?: { traducoes?: TraducoesOpenGta6; lugares?: unknown; nomesHistoria?: string[] }): { marcadores: Record<string, unknown>[]; relatorio: RelatorioConversao };
/** Espécies citadas numa área de caça ("javalis, panteras de Leonida…"), em português. */
export declare function animaisDe(texto: string): string[];
/** Frases da descrição, divididas do mesmo jeito que o dicionário. */
export declare function frasesDe(texto: string): string[];
/** Descrição pelo dicionário, ou null se faltar alguma frase. */
export declare function traduzirPeloDicionario(texto: string, frases: Record<string, string> | null | undefined): string | null;
/** Descrição traduzida para o português, ou null quando não há tradução segura de todos os trechos. */
export declare function traduzirDescricao(texto: string): string | null;
/** Séries das cartas colecionáveis: [subcategoria, palavras que identificam a série]. */
export declare const SERIES_CARTAS: [string, string[]][];
/** Maior valor em dinheiro citado no texto da fonte (0 se não há). */
export declare function maiorValorDe(texto: string): number;
/** Quando aparece, como a fonte descreve (em português). */
export declare function quandoDe(texto: string): string[];
/** A que o easter egg faz referência, quando a fonte diz. */
export declare function referenciaDe(texto: string): string;
/** Etiquetas dos filtros finos tiradas do texto da fonte (garagem, rosa, homenagem, noite, historia, referencia). */
export declare function etiquetasDe(r: unknown, sub: string): string[];
