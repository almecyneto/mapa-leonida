/** Como o easter egg ou evento começa. */
export type TipoAtivacao = 'passivo' | 'interacao' | 'horario-clima' | 'etapas' | 'encontro' | 'pistas'
  | 'rua' | 'garagem' | 'escondido' | 'container' | 'recompensa' | 'spawn' | 'encomenda';
/** Guia de interação (esquema unificado de easter eggs e eventos aleatórios). */
export interface GuiaInteracao {
  tipoAtivacao: TipoAtivacao;
  prerequisitos: { horario?: string; clima?: string; missao?: string; personagem?: string; itens?: string[]; outros?: string[] };
  etapas: string[];
  recompensaOuReferencia?: {
    desfecho?: string[]; recompensa?: string[]; dinheiro?: number; custo?: number; itens?: string[];
    referencia?: string; explicacao?: string; confirmada?: boolean; relatos?: string[];
  };
  alertas?: string[];
  dicas?: string[];
  faltaSaber?: string[];
  cadeia?: { id: string; nome: string; total?: number };
  ligados?: { id: string; titulo: string }[];
  curado?: boolean;
  repete?: string;
  /** veículos: como a fonte descreve (homenagem, variante rosa/dourada/roxa, única, encomenda do X) */
  variante?: string;
  /** veículos: "secreto" (garagem fechada, galpão, contêiner, etapas, recompensa) ou "raro" (variante especial) */
  raridade?: { nivel: 'secreto' | 'raro'; motivos: string[] };
  /** easter eggs (3.13): temas (o 1º é o principal), ids de TEMAS_EASTER */
  temas?: string[];
  /** easter eggs: o que aparece na foto da própria base, descrito por nós */
  naFoto?: string;
  /** easter eggs: o mundo real por trás do segredo (filme, lenda, lugar que inspirou), escrito por nós */
  contexto?: string[];
  /** como chegar ao lugar, quando não é óbvio (no mar, pelo telhado, pântano…) */
  acesso?: string;
  /** conteúdo adulto (+18): o painel avisa antes */
  adulto?: boolean;
  /** onde fica, a partir dos lugares com nome da mesma base: área, lugar colado (com a inspiração real) ou perto */
  local?: { area?: string; lugar?: { nome: string; id?: string; inspirado?: string; junto: boolean } };
}
export declare const TIPOS_ATIVACAO: Record<TipoAtivacao, { label: string; curto: string; dica: string }>;
export declare const ORDEM_TIPOS: TipoAtivacao[];
export declare const CADEIAS: [string, string, RegExp, string?][];
export declare function ehImperativo(pt: string): boolean;
export declare function horarioDe(texto: string): { texto: string; exato: boolean } | null;
export declare function climaDe(texto: string): string;
export declare function missaoDe(texto: string): string;
export declare function dinheiroDe(texto: string): { ganho: number; custo: number };
export declare function referenciaExplicadaDe(texto: string): { referencia: string; explicacao: string; confirmada: boolean } | null;
export declare function cadeiaDe(texto: string, sub: string): { id: string; nome: string } | null;
export declare function guiaDe(r: unknown, sub: 'easter' | 'evento', opcoes?: { frases?: Record<string, string> | null }): GuiaInteracao;
export declare function ligarGuias(marcadores: Record<string, unknown>[], fontes: Map<string, { name: string; description: string }>): void;
export declare function mesclarGuia(auto: GuiaInteracao, curado?: Partial<GuiaInteracao> | null): GuiaInteracao;
export declare function naturezaDe(guia: GuiaInteracao, sub: string): string;
export declare function subtituloDe(guia: GuiaInteracao | undefined | null, sub: string): string;
export declare function nomeCompletoDe(titulo: string, guia: GuiaInteracao | undefined | null, sub: string): string;
export declare const SUBS_VEICULO: Set<string>;
export declare const TIPOS_VEICULO: TipoAtivacao[];
export declare function guiaVeiculoDe(r: unknown, sub: string, opcoes?: { frases?: Record<string, string> | null }): GuiaInteracao;
export declare function raridadeVeiculoDe(nome: string, desc: string, sub: string, tipo: TipoAtivacao): GuiaInteracao['raridade'] | null;
export declare function varianteDe(nome: string, desc: string, sub: string): string;
export declare function cadeiaVeiculoDe(texto: string, sub: string): { id: string; nome: string } | null;
