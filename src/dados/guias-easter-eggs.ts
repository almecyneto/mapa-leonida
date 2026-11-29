/*
 * Banco de guias de easter eggs (easterEggsGuides): o passo a passo de cada segredo, pelo id do pin.
 * Só entra o que a fonte diz (Open GTA 6 Map, traduzido e organizado em passos). O que a fonte não diz
 * fica de fora: o painel mostra "ainda falta saber" em vez de inventar.
 */
export interface GuiaEasterEgg {
  preRequisitos?: string[];
  passos: string[];
  resultado?: string;
  referencia?: { texto: string; confirmada: boolean };
  dicas?: string[];
  avisos?: string[];
}

export const GUIAS_EASTER_EGGS: Record<string, GuiaEasterEgg> = {
  'og-easter-egg-049': {
    preRequisitos: ['Ter uma faca no inventário'],
    passos: ['Pegue uma faca. Se não tiver, compre na Ammu-Nation que fica perto da árvore.', 'Vá até a árvore Old Goliath.', 'Chegue perto do tronco e use a interação que aparece.', 'O personagem grava "J+L" dentro de um coração.'],
    resultado: 'Grande aumento no status de relacionamento.',
  },
  'og-easter-egg-033': {
    preRequisitos: ['Ser noite no jogo'],
    passos: ['Espere anoitecer.', 'Suba ao telhado da Spaceship House.', 'Sente na cadeira do telhado.', 'Espere alguns segundos: a nave espacial aparece no céu.'],
    resultado: 'Você vê a nave espacial.',
    dicas: ['A árvore do coração J+L fica bem perto: dá para fazer os dois de uma vez.'],
  },
  'og-easter-egg-005': {
    preRequisitos: ['Estar lá à meia-noite (horário do jogo)', 'Uma arma: no fim você mata o Satanás'],
    passos: ['À meia-noite, vá até os motoqueiros e beba com eles.', 'Espere: uma van chega.', 'Fique olhando a fogueira.', 'Um portal se abre: entre nele.', 'Do outro lado, mate o Satanás.'],
  },
  'og-easter-egg-057': {
    passos: ['Vá até o vinhedo.', 'Procure o casal bebendo vinho tinto.', 'Chegue perto e escute: ele fala do passado de gângster, diz ter 75 anos e tem sotaque italiano.'],
    resultado: 'Você ouve a conversa do senhor.',
    referencia: { texto: 'Teoria dos jogadores: seria Tommy Vercetti, protagonista de GTA: Vice City (2002).', confirmada: false },
  },
  'og-easter-egg-019': {
    passos: ['Entre no prédio abandonado.', 'Abra a porta com código: é uma variação de 1234 (jogadores relatam 1243 e 4312).', 'Deixe todas as luzes azuis.'],
    resultado: 'Jogadores relatam um aumento nos três status.',
    dicas: ['Segundo os relatos, funciona melhor depois de ser abduzido e terminar a sequência do sonho.'],
  },
  'og-easter-egg-046': {
    passos: ['Estacione o carro paralelo à porta da frente, o mais perto possível.', 'Suba no teto do carro.', 'Desça no vão entre o carro e a porta.', 'Agache e pegue o celular: o personagem atravessa para dentro da casa.', 'Pegue o elevador até o porão.'],
    avisos: ['É um glitch (falha do jogo): pode deixar de funcionar numa atualização.'],
  },
  'og-easter-egg-042': {
    preRequisitos: ['Por volta das 3h da manhã (horário do jogo)'],
    passos: ['Dirija até este trecho de estrada por volta das 3h.', 'A neblina cobre a estrada: pode ficar no carro.'],
    resultado: 'Aparece o fantasma da estrada com neblina.',
  },
  'og-easter-egg-041': {
    passos: ['Vá até a porta da lateral do prédio.', 'Corra contra a porta.'],
    resultado: 'Você solta um urso-pardo do cercado.',
    avisos: ['O urso fica solto perto de você.'],
  },
  'og-easter-egg-037': {
    passos: ['Vá ao banheiro da academia Ajax Gym.', 'Escaneie o panfleto com o WAiNK.'],
    resultado: 'Começa a sequência secreta das missões #NoFlushers.',
  },
  'og-easter-egg-038': {
    passos: ['Pegue o elevador até os depósitos.', 'Ache a bebida roxa num dos depósitos e beba.'],
    resultado: 'A bebida dispara uma cena.',
  },
  'og-easter-egg-054': {
    passos: ['Puxe a alavanca.', 'Aperte o botão.'],
    resultado: 'Uma animação passa na TV do alto da torre.',
  },
  'og-easter-egg-036': {
    passos: ['Vá ao laboratório abandonado no pântano de Pelican Valley.', 'Resolva o quebra-cabeça da energia.', 'Resolva o quebra-cabeça do código.'],
  },
  'og-easter-egg-043': {
    passos: ['Ande até a Hyde Island.', 'Uma cena começa: você leva um dardo tranquilizante.', 'Você acorda sendo caçado: sobreviva.'],
    avisos: ['Chegue preparado: a ilha vira uma caçada contra você.'],
  },
  'og-easter-egg-050': {
    passos: ['Suba na torre.', 'Lá de cima, olhe para a pessoa lá embaixo.'],
    resultado: 'Ela persegue você, não leva tiro e mata o personagem.',
    avisos: ['Não tem como vencer: é um susto.'],
  },
  'og-easter-egg-022': {
    passos: ['Ache a boia amarela.', 'Mergulhe até a base embaixo dela.', 'Abra o cofre com o código 80085.'],
    resultado: 'Dentro do cofre há um meteorito.',
  },
  'og-easter-egg-021': {
    passos: ['Ache a boia amarela.', 'Mergulhe até a base embaixo dela.'],
    resultado: 'Começa a sequência dos meteoritos guardados em cofres.',
  },
  'og-easter-egg-015': {
    passos: ['Mergulhe até a base submarina.', 'Leia o computador da base.'],
    resultado: 'O computador indica mais 3 ou 4 bases pelo mapa, marcadas por boias amarelas.',
  },
  'og-hidden-package-091': {
    passos: ['Chegue perto da baleia encalhada.'],
    resultado: 'A baleia explode e espalha tijolos de cocaína, uma arma e uma cadeira de rodas.',
  },
  'og-hidden-package-129': {
    passos: ['Vá até o bebedouro embaixo do gazebo.', 'Beba um gole.'],
    resultado: 'Vida, fôlego e a terceira barra enchem até o máximo temporário.',
  },
  'og-easter-egg-039': {
    passos: ['Vá até o hotel.', 'A cena começa: três homens fogem com o carro; há uma cadeira no quarto do hotel.'],
    referencia: { texto: 'O filme Scarface (1983).', confirmada: true },
  },
  'og-easter-egg-003': {
    passos: ['Vá até o apartamento.', 'Procure os objetos que lembram a série.'],
    referencia: { texto: 'A série Dexter.', confirmada: true },
  },
  'og-easter-egg-016': {
    passos: ['Entre na garagem.', 'Veja a sala do assassino: plástico, facas, martelos e uma motosserra.'],
    referencia: { texto: 'A série Dexter.', confirmada: true },
  },
  'og-easter-egg-045': {
    passos: ['Vá até o prédio da falsa dedetizadora.'],
    referencia: { texto: 'Breaking Bad, temporada 5, episódio 3 ("Hazard Pay"), e a dedetizadora de fachada Vamonos Pest.', confirmada: true },
  },
  'og-hidden-package-123': {
    passos: ['Vá até a casa.'],
    referencia: { texto: 'Esta casa foi achada em 2021 no GTA San Andreas: The Definitive Edition e parecia antecipar um lugar do GTA VI.', confirmada: true },
  },
  'og-easter-egg-001': {
    passos: ['Vá até a cabana.', 'Leia o que está escrito na parede.'],
    resultado: 'Há várias armas pela área.',
    referencia: { texto: 'Pode falar do Skunk Ape, criatura do folclore da Flórida.', confirmada: false },
  },
  'og-easter-egg-004': {
    passos: ['Vá até a cabana do pântano.', 'Pegue o celular no chão e veja o vídeo.'],
    referencia: { texto: 'O Skunk Ape, criatura do folclore da Flórida.', confirmada: true },
  },
  'og-easter-egg-035': {
    passos: ['Vá até o lugar marcado.', 'Uma pessoa misteriosa ataca você e uma cena começa.'],
    referencia: { texto: 'O filme Jogos Mortais (Saw).', confirmada: false },
  },

  // --- 3.4: mais guias, só com o que a fonte (Open GTA 6 Map) diz ---
  'og-hidden-package-018': {
    passos: [
      'Entre numa zona sem sinal e ligue a caixa de energia (a mesma usada para entrar na casa).',
      'Vá ao cômodo da esquerda e interaja com o papel: a última palavra é a senha do computador.',
      'Entre no computador com essa senha para ver a sua frase.',
      'Vá ao cofre da casa e digite o código 0072 para pegar os itens.',
      'Siga para os fundos: há pequenos itens de vida para explorar.',
      'Ache o cais e continue andando até o código 0212.',
    ],
    resultado: 'No fim você acha uma MP5 e $10 mil.',
  },
  'og-hidden-package-076': {
    passos: ['Suba o mastro até o topo.', 'Lá em cima há um ninho com um ovo.'],
    resultado: 'Não dá para guardar o ovo: você só pode jogá-lo.',
  },
  'og-hidden-package-082': {
    passos: ['Entre na cúpula do observatório pelo alto.', 'Desça até o fim.', 'Sente na cadeira e levante.', 'Vá até a cama no chão: ali há algo para interagir.'],
  },
  'og-hidden-package-097': {
    passos: ['Vá até a casa decorada para o Halloween.'],
    resultado: 'Desbloqueia uma pintura de Halloween para carro.',
  },
  'og-easter-egg-011': {
    preRequisitos: ['Ser noite no jogo'],
    passos: ['Vá até a torre de vigia de incêndio de Moreau.', 'Escute o rádio da torre.'],
    resultado: 'À noite, o rádio toca áudios assustadores. Faz parte do mistério das torres de vigia.',
  },
  'og-easter-egg-010': {
    passos: ['Entre no prédio do Marbelle Hotel.'],
    resultado: 'Manequins assustadores, portas que abrem sozinhas, sussurros e as luzes se apagando.',
  },
  'og-easter-egg-012': {
    passos: ['Entre no poço da mina.', 'Vá até a escada quebrada.'],
    resultado: 'Ao lado dela há pilhas de carcaças e frutas encharcadas de sangue.',
  },
  'og-easter-egg-026': {
    passos: ['Vá para debaixo do viaduto.', 'Abra a porta que se vê de lá.'],
    resultado: 'Você encontra o Domestobot.',
  },
  'og-easter-egg-027': {
    passos: ['Entre na sala: no meio dela há um pássaro-estrela demoníaco.', 'Saia e olhe a parede à esquerda da porta: há uma escrita.'],
    dicas: ['Faz parte da obsessão por pássaros da região. A pista "Don\'t trust the birds" fica no prédio em frente.'],
  },
  'og-easter-egg-028': {
    passos: ['Entre na sala e procure na parede a frase "Don\'t trust the birds" (não confie nos pássaros).'],
    dicas: ['Está ligada ao Ritual da seita dos pássaros, no prédio em frente.'],
  },
  'og-easter-egg-031': {
    passos: ['Nade para muito longe da costa, mar adentro.', 'Um cachorro leva você até este lugar.'],
    resultado: 'Você encontra a família de cachorros.',
  },
  'og-easter-egg-044': {
    passos: ['Ache o bloco no estilo Mario.', 'Quebre o bloco.'],
    resultado: 'Desbloqueia os chapéus do Mario e do Luigi.',
  },
  'og-easter-egg-047': {
    passos: ['Pegue o panfleto do Skunk Ape.'],
    resultado: 'Começa a história do Skunk Ape.',
    dicas: ['As efígies do Skunk Ape aparecem em vários pontos (veja "Eventos aleatórios").'],
  },
  'og-easter-egg-020': {
    passos: ['Ache o galpão trancado.', 'Entre nele.'],
    resultado: 'Lá dentro há outro jacaré adulto de chapéu: o Gary não é o único.',
  },
  'og-easter-egg-018': {
    passos: ['Arrombe a garagem.'],
    resultado: 'Lá dentro há um cantinho de descanso com flamingos de jardim pendurados no teto.',
  },
  'og-easter-egg-023': {
    passos: ['Ache a boia amarela.', 'Mergulhe embaixo dela.'],
    resultado: 'Você chega à Instalação submarina 4.',
  },
  'og-easter-egg-024': {
    passos: ['Ache a boia amarela.', 'Mergulhe embaixo dela.'],
    resultado: 'Você chega à Instalação submarina 3.',
  },
  'og-easter-egg-058': {
    passos: ['Mergulhe até o fundo do mar no ponto marcado.', 'Ache o submarino afundado.'],
    resultado: 'Embaixo dele há um fragmento de meteorito.',
  },
  'og-easter-egg-053': {
    passos: ['Mergulhe até o fundo do mar no ponto marcado.', 'Entre no navio cargueiro afundado.'],
    resultado: 'Dentro dele há um fragmento de meteorito.',
  },
};
