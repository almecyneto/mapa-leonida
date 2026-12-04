export type TipoVisual = 'cabelo' | 'barba' | 'maquiagem' | 'tatuagem' | 'estilo';
export type PersonagemVisual = 'jason' | 'lucia';
export interface Visual { tipo: TipoVisual; personagem: PersonagemVisual | null; nome: string }
export declare const TIPOS_VISUAL: Record<TipoVisual, { nome: string; plural: string }>;
export declare const PERSONAGENS_VISUAL: Record<PersonagemVisual, string>;
export declare function visualDe(m: { subcategory?: string; title?: string; tituloOriginal?: string; description?: string } | null | undefined): Visual | null;
export declare function termosVisual(v: Visual | null): string;
export declare const PALAVRAS_VISUAL: Set<string>;
export declare function buscaDeVisual(palavras: string[]): boolean;
export declare function personagemNaBusca(palavras: string[]): PersonagemVisual | null;
export declare function tipoNaBusca(palavras: string[]): TipoVisual | null;
