export interface EstadoNovos { em: string; vistos: Set<string>; novos: Record<string, string>; versao?: number }
export declare const CHAVE_NOVOS: string;
export declare const CHAVE_VISTOS_ANTIGA: string;
export declare const DIAS_NOVO: number;
export declare const VERSAO_NOVOS: number;
export declare const JANELA_INICIAL_MS: number;
export declare const MAX_VISTOS: number;
export declare function hashId(s: string): string;
export declare function lerEstado(raw: string | null, antigo?: string | null): EstadoNovos | null;
export declare function serializar(estado: EstadoNovos): string;
export declare function atualizarNovos(estado: EstadoNovos | null, ids: string[], agora?: Date, opcoes?: { silenciosos?: string[] }): { estado: EstadoNovos; novos: string[] };
export declare function ordenarNovos(novos: Record<string, string>): string[];
export declare function dispensarNovos(estado: EstadoNovos | null, ids?: string[] | null): EstadoNovos | null;
export declare const CHAVE_RECUPERADO: string;
export declare function recuperarNovos(estado: EstadoNovos | null, ids: string[], hashes: string[], quando: string): EstadoNovos | null;
