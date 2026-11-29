import type { GuiaInteracao, TipoAtivacao } from './guias';
export declare const TIPOS_ATIVACAO: Record<TipoAtivacao, { label: string; curto: string; dica: string }>;
export declare const ORDEM_TIPOS: TipoAtivacao[];
export declare function naturezaDe(guia: GuiaInteracao, sub: string): string;
export declare function subtituloDe(guia: GuiaInteracao | undefined | null, sub: string): string;
export declare function nomeCompletoDe(titulo: string, guia: GuiaInteracao | undefined | null, sub: string): string;
export declare const SUBS_DE_VEICULO: string[];
export declare function ehVeiculo(sub: string): boolean;
export declare function rotuloTipo(tipo: TipoAtivacao, sub: string): string;
