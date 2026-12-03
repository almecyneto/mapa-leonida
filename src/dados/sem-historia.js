/*
 * Zero spoiler (3.23): textos revisados à mão para pontos cuja descrição na base contava a história.
 * Chave: id do pin. Valor: { 'campo' ou 'campo.subcampo': texto novo (ou lista), null para tirar,
 * e 'aviso': 'depois' | 'antes' | 'momento' | '' para escolher o aviso neutro ("com o avanço do jogo"),
 * ou fora: true para tirar o ponto inteiro: missão de personagem que a base marcou como easter egg (3.24) }.
 * Aplicado antes da limpeza automática (src/fontes/sem-historia.js), então o robô não desfaz.
 */
export const TEXTOS_SEM_HISTORIA = {
  /* missão de personagem marcada como easter egg na base: sai do mapa (3.24) */
  'og-easter-egg-107': { fora: true },
  /* esconderijos */
  'og-safehouse-001': { description: 'A casa sobre palafitas de Jason em Key Lento.', aviso: '' },
  'og-safehouse-002': { description: 'Apartamento em Bayside, perto do Jack of Hearts.', aviso: '' },
  'og-safehouse-003': { description: 'Quarto de motel em Port Gellhorn, Kelly County.', aviso: '' },
  'og-safehouse-005': { description: 'Suíte no hotel Y, em Vice Beach. O quarto 701 fica no 7º andar, no fim do corredor.', aviso: '' },
  'og-safehouse-006': { description: 'Esconderijo nas Pegassi Residences.', aviso: '' },
  'og-landmark-006': { description: 'A penitenciária estadual de Leonida.' },
  /* receptadores e operações */
  'og-fence-006': { description: 'Receptador de mercadoria roubada.', aviso: 'depois' },
  'og-fence-009': { description: 'Receptador de mercadoria roubada.', aviso: 'depois' },
  'og-gang-operation-020': { description: 'Os PTT Youngin$ guardam mercadoria roubada neste centro comunitário; Gangue: PTT Youngin$' },
  'og-gang-operation-024': { description: 'Os Guardia Brothers guardam drogas neste terminal de cargas; Gangue: The Guardia Brothers' },
  /* coisas que só existem em certo trecho do jogo */
  'og-magazine-040': { description: 'No quarto.', aviso: 'antes' },
  'og-magazine-041': { description: 'Na mesa de jantar.', aviso: 'antes' },
  'og-magazine-058': { description: 'No canto do bar da casa de Jason.', aviso: 'antes' },
  'og-magazine-109': { description: 'No armazém: o livro está na mesa do andar de cima.', aviso: 'momento' },
  'og-meditation-002': { description: 'Depois de uma conversa de manhã na cozinha, siga Lucia até a sacada com os aparelhos de treino e aceite o convite para meditar (dá para perder). Conta como 1 das 18 meditações.', aviso: 'antes' },
  'og-hidden-package-090': { description: 'Contêiner SCOOP: precisa do cortador (Cut-Off Tool).', aviso: 'depois' },
  'og-hidden-package-124': { description: 'No esconderijo de itens da casa do Jason, em Key Lento: o dinheiro está dentro da caixa de metal.', aviso: 'depois' },
  'og-garage-016': { description: 'A senha do notebook no apartamento de Vice City é “MuffinsQueen15”; as mensagens dão o código da garagem, 92665. Depois ela vira uma propriedade sua.', aviso: 'depois' },
  'og-garage-018': { description: 'O Randy dá esta garagem para você, junto com o Tempesta, depois que você ajuda ele. 1 vaga.', aviso: '' },
  'og-unique-weapon-039': { description: 'Dá para perder: fica perto do trailer do Donnie.', aviso: 'momento' },
  'og-unique-weapon-073': { description: 'Arma única, prêmio de uma atividade perto do Cottonmouth Lake (só à noite).', aviso: '' },
  'og-unique-weapon-074': { description: 'Na mesa perto do cofre.', aviso: 'momento' },
  'og-unique-weapon-092': { description: 'Arma única, dá para perder: no depósito à esquerda da escada da Club VYB, passando a cabine do DJ.', aviso: 'momento' },
  'og-random-event-534': { description: 'Um cara num carro prateado atira em você e louva Satanás se você mexeu no porta-malas dele com ele dentro do carro, na saída do Rusty Anchor, por volta das 8h.', aviso: 'depois' },
  'og-unique-weapon-078': { description: 'Escopeta única (a polícia de Capri sequestra você): ganhe 1 ou 2 estrelas de procurado da polícia de Capri aqui e se entregue. Depois de fugir das celas escondidas, pegue a arma no porta-malas aberto de uma viatura à direita da saída antes de escapar, ou pode perdê-la para sempre.', aviso: '' },
  /* eventos */
  'og-random-event-026': { description: 'Os Kingfishers fazem uma emboscada na rodovia, fechando a estrada e atirando em você.', aviso: 'depois' },
  'og-random-event-059': { description: 'Alguém revirando a caçamba de lixo do Starlet Motel.', 'guia.etapas': ['Vá até o ponto marcado no mapa, em Port Gellhorn.', 'Procure a cena: alguém revirando a caçamba de lixo do Starlet Motel.'], aviso: 'antes' },
  'og-random-event-075': { description: 'Shirley, a vizinha, oferece dois bicos: levar uma garrafa de rum para ela e roubar a scooter de uma amiga. Em troca, você pode usar o carro dela.', 'guia.etapas': ['Vá até o ponto marcado no mapa.', 'Fale com a Shirley: ela oferece dois bicos (levar uma garrafa de rum para ela e roubar a scooter de uma amiga).', 'Em troca, você pode usar o carro dela.'], aviso: '' },
  'og-random-event-121': { description: 'A Kolt & Associates arma uma emboscada na rodovia: jogam o seu carro para fora da estrada e tentam matar você.' },
  'og-random-event-224': { description: 'Dá para roubar o Jimmy Figg aqui.', 'guia.etapas': ['Vá até o ponto marcado no mapa.', 'Ache o Jimmy Figg e roube ele.'], aviso: 'depois' },
  'og-random-event-319': { description: 'Ganhe 1 ou 2 estrelas de procurado da polícia de Capri no centro da cidade e se entregue. Em vez de uma prisão normal, você acorda em celas escondidas: fuja, derrube os policiais corruptos, liberte os presos e pegue a CPD Moreland 850 no porta-malas de uma viatura antes de escapar.' },
  'og-random-event-420': { description: 'O Kyle aparece aqui depois de matar todo mundo, deixando saque fácil.' },
  /* curiosidades e easter eggs */
  'og-waink-curiosity-038': { description: 'Escaneie o QR code com o WAiNK.' },
  'og-waink-curiosity-039': { description: 'Embaixo da escada: a cobra Dolores com os ovos.', aviso: 'depois' },
  'og-waink-curiosity-071': { description: 'Escaneie para começar uma pequena sequência esquisita do movimento #NoFlushers.' },
  'og-waink-curiosity-072': { description: 'Um papel do movimento #NoFlushers no banheiro masculino.' },
  'og-easter-egg-025': { description: 'A casa de Brian e Lori em Key Lento.' },
  'og-easter-egg-030': { description: 'O barco do Michael De Santa, de GTA V, ao lado da casa do Jason.' },
  'og-easter-egg-037': { description: 'No banheiro da Ajax Gym: escaneie o panfleto com o WAiNK para começar a sequência secreta #NoFlushers.' },
  /* veículos */
  'og-standout-vehicle-245': { description: 'Coleção: Ultraluxo (Ultra-Luxe); Pegassi Tempesta com modificações personalizadas e um acabamento novo de impacto.', 'guia.prerequisitos': {} },
  'og-standout-vehicle-287': { description: 'Coleção: Ripped & Shredded; Imponte Phoenix 1977 de um traficante de maconha.', 'guia.etapas': ['Vá até o ponto marcado no mapa.', 'Procure o veículo: Imponte Phoenix 1977 de um traficante de maconha.', 'Entre no veículo e saia com ele.'] },
};
