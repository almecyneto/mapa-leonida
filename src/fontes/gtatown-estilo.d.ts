export interface LojaGT { nome: string; url: string | null }
export interface VideoGT { criador: string | null; url: string; inicio: number }
export interface PecaGT {
  nome: string; cor: string | null; marca: string | null; loja: string | null; lojaUrl: string | null; lojas: LojaGT[];
  vendidaEmLoja?: false; preco: number | null; url: string | null; identificada: boolean; casadaPor?: string; status?: string;
  /** o nome e a cor em inglês, como na fonte, quando foram traduzidos */
  nomeOriginal?: string; corOriginal?: string | null;
}
export interface LookGT { id: string; nome: string; nomeOriginal?: string; personagem: string; estilos: string[]; pecas: PecaGT[]; video: VideoGT | null; urlGtaTown: string }
export interface TatuagemGT {
  id: string; nome: string; zona: string; zonaNome: string; personagens: string[]; preco: number | null;
  estudio: string | string[]; estudios: LojaGT[]; condicao: string | null; video: VideoGT | null; urlGtaTown: string;
}
export interface IndiceGT {
  lojas: { nome: string; url: string | null; pecas: number; looks: number }[];
  estudios: { nome: string; url: string | null; tatuagens: number }[];
}
export type CasamentoGT =
  | { tipo: 'loja'; nome: string; url: string | null; pecas: number; looks: number }
  | { tipo: 'estudio'; nome: string; url: string | null; tatuagens: number };
export interface FaixaGT { id: string; nome: string; min: number | null; max: number | null }
export interface FiltroLooks { personagem?: string | null; estilo?: string | null; loja?: string | null; faixa?: string | null; busca?: string }
export interface FiltroTatuagens { personagem?: string | null; zona?: string | null; estudio?: string | null; faixa?: string | null; busca?: string }

export declare const GTATOWN: { site: string; credito: string; licenca: string; pasta: string };
export declare const LINK_OK: RegExp;
export declare const VIDEOS_BLOQUEADOS: Record<string, string>;
export declare function videoBloqueado(v: VideoGT | null | undefined): boolean;
export declare function semVideoBloqueado<T extends { video?: VideoGT | null }>(itens: T[] | null | undefined): T[];
export declare function videoPermitido(v: VideoGT | null | undefined): boolean;
export declare function soYoutubersPermitidos<T extends { video?: VideoGT | null }>(itens: T[] | null | undefined, opcoes?: { tirarVazios?: boolean }): { itens: T[]; semVideo: { id: string; criador: string | null }[]; tirados: { id: string; criador: string | null }[] };
export declare function embedDoVideo(v: VideoGT | null | undefined): string | null;
export declare function slug(t: unknown): string;
export declare function idTatuagem(t: { nome: string; zona?: string | null; personagens?: string[] }): string;
export declare const CORRECOES_ESTUDIO: Record<string, { nome: string; url: string }>;
export declare const ZONAS: Record<string, string>;
export declare function nomeDaZona(zona: string | null | undefined, nomeDaFonte?: string | null): string;
/** Tradução à mão dos looks (scripts/dados/gtatown-looks-pt.json): chave em inglês → português. */
export interface TraducaoLooks { looks?: Record<string, string>; pecas?: Record<string, string>; cores?: Record<string, string> }
export declare function soComImagem<T extends { id?: string; slug?: string }>(looks: T[], imagens: Record<string, unknown> | null | undefined): { itens: T[]; tirados: T[] };
export declare function traduzirLook<T extends { nome: string; nomeOriginal?: string; pecas?: { nome: string; cor?: string | null }[] }>(l: T, tr: TraducaoLooks | null | undefined): T;
export declare function ajustarLook<T extends { id?: string; slug?: string }>(l: T): Omit<T, 'slug'> & { id: string };
export declare function ajustarTatuagem<T extends Record<string, unknown>>(t: T): TatuagemGT;
export declare function indiceDe(looks: LookGT[], tatuagens: TatuagemGT[]): IndiceGT;
export declare const SUBS_LOJA_ROUPA: string[];
export declare const SUB_ESTUDIO: string;
export declare function chaveDeLoja(nome: unknown): string;
export declare function casarPin(pin: { title: string; tituloOriginal?: string; subcategory: string } | null | undefined, indice: IndiceGT | null | undefined): CasamentoGT | null;
export declare const FAIXAS_LOOK: FaixaGT[];
export declare const FAIXAS_TATUAGEM: FaixaGT[];
export declare function precoDoLook(l: LookGT): { total: number; faltando: number };
export declare function naFaixa(valor: number, faixa: FaixaGT | undefined): boolean;
export declare function doPersonagem(quem: string | null | undefined, p: string | null | undefined): boolean;
export declare function filtrarLooks(looks: LookGT[], f?: FiltroLooks): LookGT[];
export declare function filtrarTatuagens(tats: TatuagemGT[], f?: FiltroTatuagens): TatuagemGT[];
export declare function validarGtaTown(d?: { looks?: unknown; tatuagens?: unknown; indice?: unknown }): string[];
type Buscar = (url: string) => Promise<{ ok: boolean; json(): Promise<unknown> } | null | undefined>;
export declare function carregarEstilo(base?: string, buscar?: Buscar): Promise<{ looks: LookGT[]; tatuagens: TatuagemGT[] } | null>;
export declare function carregarIndice(base?: string, buscar?: Buscar): Promise<IndiceGT | null>;
