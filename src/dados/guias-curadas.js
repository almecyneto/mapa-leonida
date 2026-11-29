/*
 * Guias revisados à mão (easterEggsGuides + eventos): completam ou corrigem o guia automático de
 * src/fontes/guias.js, campo a campo, pelo id do pin. Só entra o que as fontes abertas dizem (Open GTA 6 Map:
 * o próprio ponto e os pontos ligados a ele, como a arma que é recompensa do evento), traduzido e organizado
 * em passos com palavras nossas. O que nenhuma fonte diz fica de fora e o painel mostra "a fonte ainda não diz".
 *
 * Campos: os mesmos do guia (tipoAtivacao, prerequisitos, etapas, recompensaOuReferencia, alertas, dicas,
 * cadeia, ligados). "etapas" troca a lista inteira; "prerequisitos" e "recompensaOuReferencia" valem chave a
 * chave; null apaga o que o automático tinha posto. Usado pelo conversor (src/fontes/opengta6.js).
 */

import { GUIAS_EASTER } from './easter-eggs.js';

/** @type {Record<string, Partial<import('../fontes/guias').GuiaInteracao>>} */
export const GUIAS_CURADAS = {
  /* ---------------- Easter eggs: os 71, revisados na 3.13 (src/dados/easter-eggs.js) ---------------- */
  ...GUIAS_EASTER,

  /* ---------------- Eventos aleatórios revisados na 3.10 ---------------- */
  "og-random-event-002": {
    etapas: ["Vá até o ponto marcado no mapa, em Hamlet.", "Escute os rugidos e persiga a criatura pelos brejos."],
    recompensaOuReferencia: { relatos: ["Um jogador conta que achou um homem de vime, desmaiou e acordou no meio do brejo."] },
  },
  "og-random-event-012": {
    tipoAtivacao: "etapas",
    prerequisitos: { outros: ["Ter pegado o mapa no avião caído de Pelican Valley."] },
    etapas: ["Pegue o mapa no avião caído de Pelican Valley.", "Siga o mapa até o iate onde o avião devia entregar a cocaína (o ponto marcado aqui).", "Suba a bordo e pegue o dinheiro e a cocaína."],
    recompensaOuReferencia: { recompensa: ["Dinheiro e cocaína a bordo."] },
  },
  "og-random-event-023": {
    etapas: ["Vá até o ponto marcado no mapa.", "Siga o som do tiro: dois caçadores estão discutindo.", "Coloque os dois no seu veículo.", "Leve os dois ao hospital de Hamlet."],
    recompensaOuReferencia: { desfecho: ["Depois de deixar o caçador ferido no hospital, você ganha um rifle."] },
  },
  "og-random-event-051": {
    alertas: ["Não demore: o caçador ferido piora com o tempo."],
    recompensaOuReferencia: { desfecho: ["Depois de deixar o caçador ferido no hospital, você ganha um rifle."] },
  },
  "og-random-event-026": {
    prerequisitos: { missao: "Ter feito o roubo com o Donnie", outros: null },
    etapas: ["Depois do roubo com o Donnie, passe por este trecho da rodovia.", "Os Kingfishers fecham a estrada e atiram em você."],
    alertas: ["A fonte diz que o evento pode aparecer, não que aparece sempre."],
  },
  "og-random-event-027": {
    etapas: ["Junte as fotos de desaparecidos que aparecem pela região.", "Compare com os cartazes de desaparecidos de Port Gellhorn.", "Descubra onde cada foto foi tirada para ver se há ligação."],
  },
  "og-random-event-093": {
    tipoAtivacao: "pistas",
    prerequisitos: { outros: ["O mergulho atrás da faca é à 1h30 da madrugada (horário do jogo)."] },
    etapas: [
      "Vá ao farol à noite: você ouve vozes e vê fantasmas que deixam pistas de uma faca amaldiçoada no oceano.",
      "Leia o diário de bordo perto do farol de St. Lucia, à noite.",
      "À 1h30 da madrugada, mergulhe até um barquinho afundado no fundo do mar, perto da ponta leste da ilha Little Hardin.",
      "Pegue a faca amaldiçoada no barco.",
      "Com a faca, suba ao topo do farol e olhe para o mar.",
    ],
    recompensaOuReferencia: { desfecho: ["O navio fantasma aparece."] },
  },
  "og-random-event-121": {
    prerequisitos: { outros: ["Poder atacar as operações de drogas da Kolt & Associates (isso é liberado nessa missão)."] },
    etapas: ["Depois da missão, passe por este trecho da rodovia.", "Eles jogam o seu carro para fora da estrada e tentam matar você."],
  },
  "og-random-event-314": {
    prerequisitos: { outros: null },
    recompensaOuReferencia: { custo: null },
  },
  "og-random-event-319": {
    tipoAtivacao: "etapas",
    etapas: [
      "No centro de Capri, ganhe 1 ou 2 estrelas de procurado da polícia local.",
      "Em vez de fugir, se entregue.",
      "Em vez de uma prisão normal, você acorda em celas escondidas: fuja.",
      "Derrube os policiais corruptos.",
      "Liberte os presos.",
      "Antes de escapar, pegue a escopeta CPD Moreland 850 no porta-malas aberto da viatura à direita da saída.",
    ],
    dicas: ["É a missão secreta “By Invitation Only”."],
    alertas: ["Se você escapar sem pegar a escopeta, pode perder a arma para sempre."],
  },
  "og-random-event-420": {
    prerequisitos: { missao: "Ter terminado todas as missões do Kyle e deixado ele vivo", outros: null },
    etapas: ["Vá até o ponto marcado no mapa.", "O Kyle aparece aqui depois de matar todo mundo."],
    recompensaOuReferencia: { recompensa: ["Saque fácil deixado no local."] },
  },
  /* ---------------- Veículos revisados na 3.11 (obtenção por etapas e recompensas) ---------------- */
  "og-vehicle-spawn-030": {
    tipoAtivacao: "recompensa",
    prerequisitos: { outros: ["Achar os 5 murais 1010 pelo mapa (camada “Murais 1010”)."] },
    etapas: [
      "Ache os 5 murais 1010 (estão nos pontos ligados abaixo).",
      "Depois do 5º mural, a garagem Southside Storage passa a ser sua: o prêmio vem com o Cheetah 1010 único dentro.",
      "Vá até a garagem (o ponto marcado aqui).",
      "Entre no Cheetah e saia com ele.",
    ],
    dicas: ["A Southside Storage tem 1 vaga."],
  },
  "og-vehicle-spawn-080": {
    tipoAtivacao: "etapas",
    prerequisitos: { itens: ["O celular com o WAiNK, para escanear"], outros: null },
    etapas: [
      "Escaneie com o WAiNK as 10 marcações de bueiro (Marca no bueiro 1/10 a 10/10, nos pontos ligados abaixo).",
      "No fim da trilha (Marcas nos bueiros: QG), digite o PIN 85584013, fotografe o endereço no computador e examine tudo.",
      "Vá até a garagem do fim da trilha (o ponto marcado aqui).",
      "Entre no carro e saia com ele.",
    ],
    recompensaOuReferencia: { relatos: ["Um membro informa o código 8554013 (em vez de 85584013)."] },
  },
  "og-standout-vehicle-107": {
    etapas: [
      "Vá até o ponto marcado no mapa.",
      "Suba ao andar de cima e veja as fotos: nelas está o código da porta dos fundos da garagem.",
      "Desça e abra a porta dos fundos da garagem com o código.",
      "O Spiderweb Coquette está na garagem do andar de baixo: entre e saia com ele.",
    ],
  },
  "og-standout-vehicle-112": {
    tipoAtivacao: "recompensa",
    prerequisitos: { outros: null },
    etapas: ["Vá até o ponto marcado no mapa.", "Libere aqui o Pfister Growler rosa da Vanessa."],
    recompensaOuReferencia: { desfecho: ["A garagem onde ele fica passa a ser sua."] },
    faltaSaber: ["o que é preciso para liberar"],
  },
  "og-vehicle-request-018": {
    etapas: ["Vá até o ponto marcado no mapa.", "Ache o Transgressor ’67 dentro da garagem.", "Escaneie o carro com o WAiNK para o Wyman."],
    dicas: ["As 3 peças do Transgressor ’67 também estão no mapa (veja a série)."],
  },
  "og-vehicle-request-019": {
    etapas: ["Vá até o ponto marcado no mapa.", "Ache a carroceria do Mamba GT.", "Escaneie com o WAiNK para o Wyman."],
    dicas: ["As 4 peças do Mamba GT ’64 também estão no mapa (veja a série)."],
  },
};
