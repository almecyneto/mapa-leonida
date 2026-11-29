/*
 * Conferido no jogo (3.12): o que foi visto no próprio GTA VI, por quem joga, e corrige ou completa as bases abertas.
 *
 * FICHAS_DO_JOGO — a ficha que o jogo mostra ao mirar o carro (Acesso, Segurança, Rastreador, Valor de venda,
 *   Registro), por MODELO do catálogo (o id de src/veiculos-base.ts). Vale para o modelo inteiro: todos os pins
 *   desse carro e a ficha dele no catálogo mostram os mesmos números. Para acrescentar um carro, copie uma entrada,
 *   troque o id e os valores da tela do jogo e diga quem conferiu e quando.
 *     ferramenta: ['Nenhuma' | 'Slim Jim' | 'Clonador de chave']   (no jogo: "Acesso")
 *     seguranca:  ['Trancado' | 'Alarme' | 'Sem chave (keyless)']  (vazio = nenhuma)
 *     rastreador: 'Sem rastreador' | 'Padrão' | 'Avançado'
 *     venda, registro: em $ do jogo, só o número
 *
 * CORRECOES_DE_PINS — quando a base marca um carro e no jogo o lugar tem outro, por id do pin. O conversor troca o
 *   nome (e com isso a ligação com o catálogo) e o painel avisa o que a fonte dizia.
 */

/** @type {Record<string, { ferramenta?: string[], seguranca?: string[], rastreador?: string, venda?: number, registro?: number, conferido: { em: string, por: string, onde?: string } }>} */
export const FICHAS_DO_JOGO = {
  'v-furia': {
    ferramenta: ['Clonador de chave'],
    seguranca: ['Alarme'],
    rastreador: 'Avançado',
    venda: 20950,
    registro: 66250,
    conferido: { em: '2026-11-29', por: '@eunetomachado', onde: 'og-vehicle-spawn-055' },
  },
};

/** @type {Record<string, { title: string, nomeNaFonte: string, nota: string, em: string, por: string }>} */
export const CORRECOES_DE_PINS = {
  'og-vehicle-spawn-055': {
    title: 'Piccia Furia',
    nomeNaFonte: 'Granforma Zorrusso',
    nota: 'A Open GTA 6 Map marca um GranForma Zorrusso aqui; no jogo, o carro desta garagem é um Piccia Furia.',
    em: '2026-11-29',
    por: '@eunetomachado',
  },
};
