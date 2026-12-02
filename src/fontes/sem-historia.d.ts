export declare const RE_HISTORIA: RegExp;
export declare function compilarNomes(nomes?: string[], lugares?: Iterable<string>): RegExp | null;
export declare function tirarHistoria(texto: string, reNomes?: RegExp | null): string;
export declare function avisoDeProgresso(texto: string): string;
export declare function tituloSemHistoria(t: string): string;
export declare function ehDaHistoria(m: unknown): boolean;
export declare function semHistoriaMarcador<T>(m: T, reNomes?: RegExp | null): T | null;
export declare function semHistoria<T>(marcadores: T[], reNomes?: RegExp | null): T[];
export declare function trofeuDaHistoria(requisito: string): boolean;
