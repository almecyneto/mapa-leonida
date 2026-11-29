export interface FichaDoJogo {
  ferramenta?: string[]; seguranca?: string[]; rastreador?: string; venda?: number; registro?: number;
  conferido: { em: string; por: string; onde?: string };
}
export declare const FICHAS_DO_JOGO: Record<string, FichaDoJogo>;
export declare const CORRECOES_DE_PINS: Record<string, { title: string; nomeNaFonte: string; nota: string; em: string; por: string }>;
