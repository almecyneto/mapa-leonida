export declare const FONTE_GTATOWN: { nome: string; site: string; licenca: string; veiculos: string; armas: string; credito: string; validadeDias: number };
export interface RegistroGtaTown { name: string; url: string; manufacturer?: string; class?: string; [k: string]: unknown }
export declare function urlGtaTown(u: unknown): string;
export declare function chaveNome(nome: string, fabricante?: string): string;
export declare function registrosDe(json: unknown): RegistroGtaTown[];
export declare function desempenhoVeiculo(e: RegistroGtaTown): Record<string, number>;
export declare function desempenhoArma(e: RegistroGtaTown): Record<string, number>;
export declare function indice(registros: RegistroGtaTown[]): Map<string, RegistroGtaTown> & { fabricantes?: string[] };
export declare function acharRegistro(idx: Map<string, RegistroGtaTown> & { fabricantes?: string[] }, nome: string, fabricante?: string, opcoes?: { arma?: boolean; aceitar?(r: RegistroGtaTown): boolean }): RegistroGtaTown | null;
export declare function aplicar<T extends { ficha?: Record<string, unknown>; dadosGtaTown?: string }>(itens: T[], registros: RegistroGtaTown[], opcoes: { tipo: 'veiculo' | 'arma'; campoNome(item: T): string | string[] | undefined; aceitar?(item: T, r: RegistroGtaTown): boolean }): { itens: T[]; casados: number };
export declare function limparGtaTown<T extends { ficha?: Record<string, unknown>; dadosGtaTown?: string }>(it: T, campos: string[]): T;
