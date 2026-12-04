export interface Clausula { termo: string; sing: string; apelidos: string[] | null; parecidas?: string[] }
export interface Consulta { texto: string; clausulas: Clausula[]; parecida?: boolean; /** 3.30: palavras que a busca "quase lá" tirou */ sem?: string[]; /** 3.33: marca escrita errado → certa (["porche", "porsche"]) */ corrigidas?: [string, string][] }
export declare const APELIDOS: string[][];
export declare function normBusca(s: unknown): string;
export declare function indiceBusca(partes: (string | null | undefined | false)[]): string;
export declare function singular(p: string): string;
export declare function prepararBusca(texto: string, existe?: (palavra: string) => boolean): Consulta | null;
export declare function bateClausula(c: Clausula, doc: string): boolean;
export declare function bateBusca(consulta: Consulta | null, doc: string): boolean;
export declare function notaBusca(consulta: Consulta, titulo: string, extra?: string): number;
export declare function distancia(a: string, b: string, max?: number): number;
export declare function buscaParecida(consulta: Consulta, vocabulario: Iterable<string>): Consulta | null;
export declare function vocabularioDe(docs: Iterable<string>): Set<string>;
export declare function buscaSemUma(consulta: Consulta | null, contar: (c: Consulta) => number): Consulta | null;
export declare const SOLTAR_PRIMEIRO: Set<string>;
export declare function corrigirMarcas(textoNormalizado: string, existe?: (palavra: string) => boolean): { texto: string; trocas: [string, string][] };
