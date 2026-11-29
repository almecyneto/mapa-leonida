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

/** @type {Record<string, Partial<import('../fontes/guias').GuiaInteracao>>} */
export const GUIAS_CURADAS = {
  /* ---------------- Easter eggs (os 46 guias da 3.4, no esquema novo) ---------------- */
  "og-easter-egg-049": {
    etapas: ["Pegue uma faca. Se não tiver, compre na Ammu-Nation que fica perto da árvore.","Vá até a árvore Old Goliath.","Chegue perto do tronco e use a interação que aparece.","O personagem grava \"J+L\" dentro de um coração."],
    prerequisitos: {itens:["Uma faca"],outros:["Se não tiver, compre na Ammu-Nation que fica perto da árvore."]},
    recompensaOuReferencia: {desfecho:["Grande aumento no status de relacionamento."]},
  },
  "og-easter-egg-033": {
    etapas: ["Espere anoitecer.","Suba ao telhado da Spaceship House.","Sente na cadeira do telhado.","Espere alguns segundos: a nave espacial aparece no céu."],
    recompensaOuReferencia: {desfecho:["Você vê a nave espacial."]},
    dicas: ["A árvore do coração J+L fica bem perto: dá para fazer os dois de uma vez."],
  },
  "og-easter-egg-005": {
    etapas: ["À meia-noite, vá até os motoqueiros e beba com eles.","Espere: uma van chega.","Fique olhando a fogueira.","Um portal se abre: entre nele.","Do outro lado, mate o Satanás."],
    prerequisitos: {outros:["Uma arma: no fim você mata o Satanás"]},
  },
  "og-easter-egg-057": {
    etapas: ["Vá até o vinhedo.","Procure o casal bebendo vinho tinto.","Chegue perto e escute: ele fala do passado de gângster, diz ter 75 anos e tem sotaque italiano."],
    recompensaOuReferencia: {desfecho:["Você ouve a conversa do senhor."],referencia:"Teoria dos jogadores: seria Tommy Vercetti, protagonista de GTA: Vice City (2002).",confirmada:false},
  },
  "og-easter-egg-019": {
    etapas: ["Entre no prédio abandonado.","Abra a porta com código: é uma variação de 1234 (jogadores relatam 1243 e 4312).","Deixe todas as luzes azuis."],
    recompensaOuReferencia: {desfecho:["Jogadores relatam um aumento nos três status."]},
    dicas: ["Segundo os relatos, funciona melhor depois de ser abduzido e terminar a sequência do sonho."],
  },
  "og-easter-egg-046": {
    etapas: ["Estacione o carro paralelo à porta da frente, o mais perto possível.","Suba no teto do carro.","Desça no vão entre o carro e a porta.","Agache e pegue o celular: o personagem atravessa para dentro da casa.","Pegue o elevador até o porão."],
    alertas: ["É um glitch (falha do jogo): pode deixar de funcionar numa atualização."],
  },
  "og-easter-egg-042": {
    etapas: ["Dirija até este trecho de estrada por volta das 3h.","A neblina cobre a estrada: pode ficar no carro."],
    recompensaOuReferencia: {desfecho:["Aparece o fantasma da estrada com neblina."]},
  },
  "og-easter-egg-041": {
    etapas: ["Vá até a porta da lateral do prédio.","Corra contra a porta."],
    recompensaOuReferencia: {desfecho:["Você solta um urso-pardo do cercado."]},
    alertas: ["O urso fica solto perto de você."],
  },
  "og-easter-egg-037": {
    etapas: ["Vá ao banheiro da academia Ajax Gym.","Escaneie o panfleto com o WAiNK."],
    recompensaOuReferencia: {desfecho:["Começa a sequência secreta das missões #NoFlushers."]},
  },
  "og-easter-egg-038": {
    etapas: ["Pegue o elevador até os depósitos.","Ache a bebida roxa num dos depósitos e beba."],
    recompensaOuReferencia: {desfecho:["A bebida dispara uma cena."]},
  },
  "og-easter-egg-054": {
    etapas: ["Puxe a alavanca.","Aperte o botão."],
    recompensaOuReferencia: {desfecho:["Uma animação passa na TV do alto da torre."]},
  },
  "og-easter-egg-036": {
    etapas: ["Vá ao laboratório abandonado no pântano de Pelican Valley.","Resolva o quebra-cabeça da energia.","Resolva o quebra-cabeça do código."],
  },
  "og-easter-egg-043": {
    etapas: ["Ande até a Hyde Island.","Uma cena começa: você leva um dardo tranquilizante.","Você acorda sendo caçado: sobreviva."],
    alertas: ["Chegue preparado: a ilha vira uma caçada contra você."],
  },
  "og-easter-egg-050": {
    etapas: ["Suba na torre.","Lá de cima, olhe para a pessoa lá embaixo."],
    recompensaOuReferencia: {desfecho:["Ela persegue você, não leva tiro e mata o personagem."]},
    alertas: ["Não tem como vencer: é um susto."],
  },
  "og-easter-egg-022": {
    etapas: ["Ache a boia amarela.","Mergulhe até a base embaixo dela.","Abra o cofre com o código 80085."],
    recompensaOuReferencia: {desfecho:["Dentro do cofre há um meteorito."]},
  },
  "og-easter-egg-021": {
    etapas: ["Ache a boia amarela.","Mergulhe até a base embaixo dela."],
    recompensaOuReferencia: {desfecho:["Começa a sequência dos meteoritos guardados em cofres."]},
  },
  "og-easter-egg-015": {
    etapas: ["Mergulhe até a base submarina.","Leia o computador da base."],
    recompensaOuReferencia: {desfecho:["O computador indica mais 3 ou 4 bases pelo mapa, marcadas por boias amarelas."]},
  },
  "og-hidden-package-091": {
    etapas: ["Chegue perto da baleia encalhada."],
    recompensaOuReferencia: {desfecho:["A baleia explode e espalha tijolos de cocaína, uma arma e uma cadeira de rodas."]},
  },
  "og-hidden-package-129": {
    etapas: ["Vá até o bebedouro embaixo do gazebo.","Beba um gole."],
    recompensaOuReferencia: {desfecho:["Vida, fôlego e a terceira barra enchem até o máximo temporário."]},
  },
  "og-easter-egg-039": {
    etapas: ["Vá até o hotel.","A cena começa: três homens fogem com o carro; há uma cadeira no quarto do hotel."],
    recompensaOuReferencia: {referencia:"O filme Scarface (1983).",confirmada:true},
  },
  "og-easter-egg-003": {
    etapas: ["Vá até o apartamento.","Procure os objetos que lembram a série."],
    recompensaOuReferencia: {referencia:"A série Dexter.",confirmada:true},
  },
  "og-easter-egg-016": {
    etapas: ["Entre na garagem.","Veja a sala do assassino: plástico, facas, martelos e uma motosserra."],
    recompensaOuReferencia: {referencia:"A série Dexter.",confirmada:true},
  },
  "og-easter-egg-045": {
    etapas: ["Vá até o prédio da falsa dedetizadora."],
    recompensaOuReferencia: {referencia:"Breaking Bad, temporada 5, episódio 3 (\"Hazard Pay\"), e a dedetizadora de fachada Vamonos Pest.",confirmada:true},
  },
  "og-hidden-package-123": {
    etapas: ["Vá até a casa."],
    recompensaOuReferencia: {referencia:"Esta casa foi achada em 2021 no GTA San Andreas: The Definitive Edition e parecia antecipar um lugar do GTA VI.",confirmada:true},
  },
  "og-easter-egg-001": {
    etapas: ["Vá até a cabana.","Leia o que está escrito na parede."],
    recompensaOuReferencia: {desfecho:["Há várias armas pela área."],referencia:"Pode falar do Skunk Ape, criatura do folclore da Flórida.",confirmada:false},
  },
  "og-easter-egg-004": {
    etapas: ["Vá até a cabana do pântano.","Pegue o celular no chão e veja o vídeo."],
    recompensaOuReferencia: {referencia:"O Skunk Ape, criatura do folclore da Flórida.",confirmada:true},
  },
  "og-easter-egg-035": {
    etapas: ["Vá até o lugar marcado.","Uma pessoa misteriosa ataca você e uma cena começa."],
    recompensaOuReferencia: {referencia:"O filme Jogos Mortais (Saw).",confirmada:false},
  },
  "og-hidden-package-018": {
    etapas: ["Entre numa zona sem sinal e ligue a caixa de energia (a mesma usada para entrar na casa).","Vá ao cômodo da esquerda e interaja com o papel: a última palavra é a senha do computador.","Entre no computador com essa senha para ver a sua frase.","Vá ao cofre da casa e digite o código 0072 para pegar os itens.","Siga para os fundos: há pequenos itens de vida para explorar.","Ache o cais e continue andando até o código 0212."],
    recompensaOuReferencia: {desfecho:["No fim você acha uma MP5 e $10 mil."]},
  },
  "og-hidden-package-076": {
    etapas: ["Suba o mastro até o topo.","Lá em cima há um ninho com um ovo."],
    recompensaOuReferencia: {desfecho:["Não dá para guardar o ovo: você só pode jogá-lo."]},
  },
  "og-hidden-package-082": {
    etapas: ["Entre na cúpula do observatório pelo alto.","Desça até o fim.","Sente na cadeira e levante.","Vá até a cama no chão: ali há algo para interagir."],
  },
  "og-hidden-package-097": {
    etapas: ["Vá até a casa decorada para o Halloween."],
    recompensaOuReferencia: {desfecho:["Desbloqueia uma pintura de Halloween para carro."]},
  },
  "og-easter-egg-011": {
    etapas: ["Vá até a torre de vigia de incêndio de Moreau.","Escute o rádio da torre."],
    recompensaOuReferencia: {desfecho:["À noite, o rádio toca áudios assustadores. Faz parte do mistério das torres de vigia."]},
  },
  "og-easter-egg-010": {
    etapas: ["Entre no prédio do Marbelle Hotel."],
    recompensaOuReferencia: {desfecho:["Manequins assustadores, portas que abrem sozinhas, sussurros e as luzes se apagando."]},
  },
  "og-easter-egg-012": {
    etapas: ["Entre no poço da mina.","Vá até a escada quebrada."],
    recompensaOuReferencia: {desfecho:["Ao lado dela há pilhas de carcaças e frutas encharcadas de sangue."]},
  },
  "og-easter-egg-026": {
    etapas: ["Vá para debaixo do viaduto.","Abra a porta que se vê de lá."],
    recompensaOuReferencia: {desfecho:["Você encontra o Domestobot."]},
  },
  "og-easter-egg-027": {
    etapas: ["Entre na sala: no meio dela há um pássaro-estrela demoníaco.","Saia e olhe a parede à esquerda da porta: há uma escrita."],
    dicas: ["Faz parte da obsessão por pássaros da região. A pista \"Don't trust the birds\" fica no prédio em frente."],
  },
  "og-easter-egg-028": {
    etapas: ["Entre na sala e procure na parede a frase \"Don't trust the birds\" (não confie nos pássaros)."],
    dicas: ["Está ligada ao Ritual da seita dos pássaros, no prédio em frente."],
  },
  "og-easter-egg-031": {
    etapas: ["Nade para muito longe da costa, mar adentro.","Um cachorro leva você até este lugar."],
    recompensaOuReferencia: {desfecho:["Você encontra a família de cachorros."]},
  },
  "og-easter-egg-044": {
    etapas: ["Ache o bloco no estilo Mario.","Quebre o bloco."],
    recompensaOuReferencia: {desfecho:["Desbloqueia os chapéus do Mario e do Luigi."]},
  },
  "og-easter-egg-047": {
    etapas: ["Pegue o panfleto do Skunk Ape."],
    recompensaOuReferencia: {desfecho:["Começa a história do Skunk Ape."]},
    dicas: ["As efígies do Skunk Ape aparecem em vários pontos (veja \"Eventos aleatórios\")."],
  },
  "og-easter-egg-020": {
    etapas: ["Ache o galpão trancado.","Entre nele."],
    recompensaOuReferencia: {desfecho:["Lá dentro há outro jacaré adulto de chapéu: o Gary não é o único."]},
  },
  "og-easter-egg-018": {
    etapas: ["Arrombe a garagem."],
    recompensaOuReferencia: {desfecho:["Lá dentro há um cantinho de descanso com flamingos de jardim pendurados no teto."]},
  },
  "og-easter-egg-023": {
    etapas: ["Ache a boia amarela.","Mergulhe embaixo dela."],
    recompensaOuReferencia: {desfecho:["Você chega à Instalação submarina 4."]},
  },
  "og-easter-egg-024": {
    etapas: ["Ache a boia amarela.","Mergulhe embaixo dela."],
    recompensaOuReferencia: {desfecho:["Você chega à Instalação submarina 3."]},
  },
  "og-easter-egg-058": {
    etapas: ["Mergulhe até o fundo do mar no ponto marcado.","Ache o submarino afundado."],
    recompensaOuReferencia: {desfecho:["Embaixo dele há um fragmento de meteorito."]},
  },
  "og-easter-egg-053": {
    etapas: ["Mergulhe até o fundo do mar no ponto marcado.","Entre no navio cargueiro afundado."],
    recompensaOuReferencia: {desfecho:["Dentro dele há um fragmento de meteorito."]},
  },

  /* ---------------- Easter eggs revisados na 3.10 ---------------- */
  "og-easter-egg-013": {
    tipoAtivacao: "interacao",
    etapas: ["Vá até o ponto marcado no mapa.", "Ache o QR code no local.", "Aponte a câmera de um celular de verdade para a tela."],
    recompensaOuReferencia: { desfecho: ["O código abre um site real."] },
  },
  "og-hidden-package-022": {
    tipoAtivacao: "interacao",
    etapas: ["Vá até o ponto marcado no mapa.", "Ache o cartaz “Stop! Don't flush” com o QR code.", "Aponte a câmera de um celular de verdade para o código."],
    recompensaOuReferencia: { desfecho: ["Abre uma página “apreendida pelo FIB” no site da Rockstar."] },
  },
  "og-easter-egg-025": {
    etapas: ["Vá até o ponto marcado no mapa, em Key Lento.", "Procure a casa de Brian e Lori."],
    dicas: ["A fonte diz que é a casa como aparece no fim de “Hey Arnold”, sem dizer se é uma missão do jogo ou outra coisa."],
  },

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
