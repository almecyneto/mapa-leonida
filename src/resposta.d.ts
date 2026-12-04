export interface FraseResposta { titulo: string; detalhe: string }
export declare const contagem: (n: number, um: string, varios: string) => string;
export declare const paraFala: (t: string) => string;
export declare function primeiraFrase(t: string, max?: number): string;
export declare function respostaPonto(p: {
  titulo: string; onde: string; camada?: string; descricao?: string; feito?: boolean;
  visual?: { nome: string; personagem: string | null; tatuagem: boolean } | null;
}): FraseResposta;
export declare function respostaVeiculo(p: { titulo: string; classe?: string; pins: number; ondeProcurar?: string | null }): FraseResposta;
export declare function respostaGrupo(p: { n: number; busca: string; camadas: [string, number][]; feitos: number }): FraseResposta;
export declare function respostaMarca(p: { real: string; gta: string; digitado?: string | null; veiculos: number; lugares: number }): FraseResposta;
