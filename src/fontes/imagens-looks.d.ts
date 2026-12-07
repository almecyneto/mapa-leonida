import type { LookGT } from './gtatown-estilo.js';

export interface CriadorAutorizado { id: string; nome: string; canal: string; licenca: string; desde: string }
export interface EntradaImagemLook { arquivo: string; criador: string; canal: string; video: string; segundo: number; largura?: number; altura?: number }
export interface DadosImagensLooks { imagens: Record<string, EntradaImagemLook>; [k: string]: unknown }
export interface ImagemLook { src: string; criador: string; canal: string; video: string; segundo: number; largura?: number; altura?: number }

export declare const CRIADORES_AUTORIZADOS: CriadorAutorizado[];
export declare const ARQUIVO_IMAGENS_LOOKS: string;
export declare function validarImagensLooks(dados: unknown, looks?: LookGT[]): string[];
export declare function imagemDoLook(dados: DadosImagensLooks | null | undefined, id: string): ImagemLook | null;
type Buscar = (url: string) => Promise<{ ok: boolean; json(): Promise<unknown> } | null | undefined>;
export declare function carregarImagensLooks(base?: string, buscar?: Buscar): Promise<DadosImagensLooks | null>;
