export interface Clausula { termo: string; sing: string; apelidos: string[] | null; parecidas?: string[] }
export interface Consulta { texto: string; clausulas: Clausula[]; parecida?: boolean }
export declare const APELIDOS: string[][];
export declare function normBusca(s: unknown): string;
export declare function indiceBusca(partes: (string | null | undefined | false)[]): string;
export declare function singular(p: string): string;
export declare function prepararBusca(texto: string): Consulta | null;
export declare function bateClausula(c: Clausula, doc: string): boolean;
export declare function bateBusca(consulta: Consulta | null, doc: string): boolean;
export declare function notaBusca(consulta: Consulta, titulo: string, extra?: string): number;
export declare function distancia(a: string, b: string, max?: number): number;
export declare function buscaParecida(consulta: Consulta, vocabulario: Iterable<string>): Consulta | null;
export declare function vocabularioDe(docs: Iterable<string>): Set<string>;
