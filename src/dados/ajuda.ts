/*
 * Guia de ajuda do visitante (3.27): o mesmo texto aparece na janela "Ajuda" do mapa e na página
 * guia/como-usar/ (gerada pelo scripts/gerar-paginas.mjs). Mudou alguma coisa na tela? Atualize aqui.
 *
 * Marcação simples nos textos: **negrito**. "{versao}" vira o número da versão do site.
 * visual: um desenho que acompanha o item (formatos dos pins, estados, a tela…), feito pela janela e pela página.
 */
export type IconeAjuda = 'comecar' | 'tela' | 'pins' | 'camadas' | 'ficha' | 'progresso' | 'listas' | 'ferramentas' | 'atalhos' | 'duvidas';
export type VisualAjuda = 'familias' | 'estados' | 'tipos' | 'agrupamento' | 'tela-pc' | 'tela-celular' | 'verbos' | 'atalhos' | 'estilos';
export interface ItemAjuda {
  id: string;
  titulo: string;
  /** frase antes dos passos ou da lista */
  intro?: string;
  /** texto depois dos passos ou da lista (ou o texto todo, quando não tem) */
  texto?: string;
  /** passos numerados */
  passos?: string[];
  /** pares "nome: o que é" (partes da tela, ferramentas…) */
  lista?: [string, string][];
  visual?: VisualAjuda;
  /** palavras a mais para a busca da ajuda (apelidos, como as pessoas perguntam) */
  busca?: string;
}
export interface SecaoAjuda { id: string; titulo: string; curto: string; resumo: string; icone: IconeAjuda; itens: ItemAjuda[] }

export const ATALHOS_TECLADO: [string, string][] = [
  ['/', 'Buscar'],
  ['Esc', 'Fechar a ficha, o painel ou a janela; cancelar o marcador'],
  ['?', 'Abrir esta ajuda'],
  ['N', 'Com uma ficha aberta: ir para o próximo que falta do mesmo tipo'],
  ['F', 'Com uma ficha aberta: marcar ou desmarcar como feito'],
  ['Duplo clique', 'Aproximar no ponto'],
  ['Roda do mouse', 'Zoom'],
  ['Arrastar', 'Mover o mapa'],
  ['Pinça', 'Zoom no celular (ou os botões + e −, no canto de baixo)'],
];

/** O que tem em cada família de pin (a cor e o formato vêm de dados/familias.ts). */
export const FAMILIAS_AJUDA: Record<'grana' | 'colecao' | 'veiculos' | 'misterios' | 'atividades' | 'lugares', string> = {
  grana: 'roubos, operações ilegais, cofres, dinheiro e armas',
  colecao: 'cartas, relíquias, revistas e livros, exploração e turismo',
  veiculos: 'carros, motos, barcos, aviões, oficinas e garagens',
  misterios: 'easter eggs, eventos aleatórios e lendas',
  atividades: 'animais, caça, pesca, esportes, corridas e manobras',
  lugares: 'lojas de estilo, serviços, transporte e lugares para se situar',
};

/** Os verbos do botão principal da ficha, por tipo de ponto. */
export const VERBOS_AJUDA: [string, string][] = [
  ['Peguei', 'colecionáveis, armas e veículos'],
  ['Já roubei', 'roubos e operações ilegais'],
  ['Já abri', 'cofres, computadores e portas'],
  ['Já fiz', 'easter eggs, eventos e atividades'],
  ['Já fui', 'lugares, lojas e oficinas'],
  ['Já fotografei', 'pontos turísticos'],
  ['Já vi', 'lendas e curiosidades'],
  ['Já dirigi', 'veículos do catálogo'],
];

export const SECOES_AJUDA: SecaoAjuda[] = [
  {
    id: 'comecar', titulo: 'Primeiros passos', curto: 'Começar', icone: 'comecar',
    resumo: 'O que é o O Corre e como usar em menos de um minuto.',
    itens: [
      {
        id: 'o-que-e', titulo: 'O que é o O Corre?',
        texto: 'Um mapa interativo de Leonida, do GTA VI, **em português e de graça**, feito para chegar aos 100%. Ele mostra onde estão os colecionáveis, os roubos, os cofres, os veículos, os easter eggs, os animais e os lugares do jogo, e guarda o que você já fez. Os pontos vêm de bases abertas da comunidade e são conferidos várias vezes por dia. **Sem spoiler da história e sem cadastro.**',
        busca: 'sobre o site mapa gta 6 leonida gratis',
      },
      {
        id: 'por-onde-comecar', titulo: 'Por onde começo?',
        passos: [
          '**Escolha o que ver.** No painel **Camadas** (no computador, à esquerda; no celular, os chips embaixo da busca), toque em **Importantes**, numa família inteira ou só num tipo, como Cofres ou Cartas.',
          '**Toque num pin.** A ficha abre com o que importa daquele ponto: foto, onde fica, código do cofre, quanto rende, passo a passo.',
          '**Achou no jogo? Marque.** Toque no botão grande do rodapé da ficha (Peguei, Já roubei, Já fiz…). Conta para os seus 100%.',
          '**Não perca o progresso.** Toque em **Salvar** (no topo) e crie um código. Assim ele vai junto para o celular e o computador.',
        ],
        texto: 'Quer ver cada parte da tela apontada? Abra **Como usar o mapa: passo a passo**, no alto desta ajuda.',
        busca: 'primeira vez inicio tutorial como usar comecar',
      },
      {
        id: 'abre-sem-pins', titulo: 'Por que o mapa abre sem pins?',
        texto: 'Para você ver só o que interessa agora: com milhares de pontos ligados, ninguém acha nada. Ao abrir, escolha **Só os importantes**, **Mostrar tudo** ou **Continuar de onde parei** (volta as camadas da última visita). **Só o mapa** fecha o convite. Depois é só ligar e desligar pelo painel Camadas ou pela busca.',
        busca: 'mapa vazio sem marcadores limpo convite',
      },
      {
        id: 'pagar', titulo: 'Preciso pagar ou criar conta?',
        texto: 'Não. Tudo é gratuito e funciona sem cadastro. O código de salvamento é opcional e só serve para levar o progresso para outros aparelhos.',
        busca: 'gratis gratuito conta cadastro login preço',
      },
      {
        id: 'spoiler', titulo: 'O mapa tem spoiler da história?',
        texto: 'Não. Nada que ligue à história do jogo aparece no site: nem missões, nem capítulos, nem o que acontece com os personagens. Onde algo só aparece (ou some) com o avanço do jogo, a ficha avisa só isso, sem dizer quando nem por quê. Os guias de easter eggs e eventos contam o que acontece neles, porque é para isso que servem.',
        busca: 'spoiler historia missao enredo',
      },
    ],
  },
  {
    id: 'tela', titulo: 'Conhecendo a tela', curto: 'A tela', icone: 'tela',
    resumo: 'Onde fica cada coisa, no computador e no celular.',
    itens: [
      {
        id: 'nomes-no-mapa', titulo: 'Nomes no mapa: onde você está olhando',
        lista: [
          ['Condados', 'Vice City, Kelly County, Mariana County… aparecem com o mapa inteiro e somem ao chegar perto.'],
          ['Cidades e bairros', 'Port Gellhorn, Vice Beach, Key Lento… aparecem com um pouco de zoom.'],
          ['Áreas', 'Ocean Beach, Little Cuba, Downtown… aparecem com mais zoom, sem um nome cobrir o outro.'],
          ['No alto do mapa', 'com zoom, um aviso diz onde fica o meio da tela, por exemplo “Downtown · Vice City · Vice-Dale County”.'],
        ],
        texto: 'Os nomes vêm dos contornos do Open GTA 6 Map e dos endereços dos pontos do gtadb. Aparecem no mapa detalhado e no neon.',
        busca: 'nomes bairros cidades areas onde estou olhando rotulos legenda mapa detalhado',
      },
      {
        id: 'computador', titulo: 'No computador', visual: 'tela-pc',
        lista: [
          ['No topo', 'o logo, as abas (Mapa, Veículos, Colecionáveis, Easter eggs, Roubos, Looks e Novidades), a **busca**, o **anel de progresso** e o botão **Salvar**.'],
          ['À esquerda', 'o painel **Camadas**: o que aparece no mapa. A setinha no alto recolhe o painel.'],
          ['À direita', 'três botões: **Estilo do mapa**, **Ferramentas** e **Ajuda**. Quando uma ficha abre, ela aparece desse lado.'],
          ['Embaixo, à direita', 'o zoom (+ e −) e o botão que volta para **Leonida inteira**.'],
        ],
        busca: 'pc desktop notebook layout onde fica',
      },
      {
        id: 'celular', titulo: 'No celular', visual: 'tela-celular',
        lista: [
          ['No topo', 'a busca, o **Salvar** (a nuvem) e o anel de progresso.'],
          ['Logo abaixo', 'os chips das famílias (Grana, Coleção, Veículos…): um toque liga ou desliga a família inteira. O último chip, **Filtros**, traz o condado, só com foto e esconder o que já fez.'],
          ['À direita', 'o botão de **estilo do mapa** e, embaixo, o zoom (+, − e Leonida inteira), que dá para usar com uma mão.'],
          ['Embaixo', 'a barra com **Camadas** (o painel completo, com os tipos de cada família), **Veículos, Coleção, Segredos, Roubos, Looks** e **Mais**, com as ferramentas em três grupos: No mapa, Meu progresso e Ajuda e site.'],
        ],
        texto: 'A ficha de um ponto abre baixa, só com o nome e o botão principal, para o mapa continuar à vista. Toque no nome ou arraste a alça para cima para ver tudo; arraste para baixo para baixar ou fechar.',
        busca: 'celular telefone mobile android iphone barra de baixo',
      },
      {
        id: 'estilos', titulo: 'Os três estilos do mapa', visual: 'estilos',
        lista: [
          ['Detalhado', 'o mapa com ruas e nomes, que aguenta mais zoom (blocos do gtadb.org). É o que abre primeiro.'],
          ['Pôster', 'o mapa oficial de Leonida, da Rockstar.'],
          ['Neon', 'um visual escuro, roxo e rosa, com o contorno da ilha brilhando.'],
        ],
        texto: 'Troque no botão **Estilo do mapa**, na coluna da direita. Se os blocos do mapa detalhado não carregarem, o site usa o pôster sozinho.',
        busca: 'camada do mapa satelite poster neon detalhado fundo',
      },
      {
        id: 'barra-nao-cabe', titulo: 'Uma barra não cabe na tela. Como vejo o resto?',
        texto: 'No computador: clique, segure e arraste a barra para os lados, use a roda do mouse em cima dela ou as setas ‹ › que aparecem nas pontas. No celular, é só deslizar o dedo. Vale para os chips, os filtros finos, os tipos de veículo e as fotos.',
        busca: 'rolar arrastar chips escondidos',
      },
    ],
  },
  {
    id: 'pins', titulo: 'Os pins: formato, cor e desenho', curto: 'Os pins', icone: 'pins',
    resumo: 'Bate o olho e já sabe o que é: o formato diz a família, o desenho diz o tipo.',
    itens: [
      {
        id: 'familias', titulo: 'O formato e a cor dizem a família', visual: 'familias',
        texto: 'São 6 famílias, cada uma com um formato e uma cor. Assim dá para separar de longe um cofre de um carro, mesmo com o mapa cheio.',
        busca: 'cores formatos legenda hexagono losango placa selo escudo gota significado',
      },
      {
        id: 'tipos', titulo: 'O desenho de dentro diz o tipo', visual: 'tipos',
        texto: 'Cada tipo tem o seu desenho: cofre, carta, relógio, meteorito, cada animal, as lojas, os eventos… Nos veículos, o desenho muda com a classe: carro de luxo, carro, moto, barco, avião e helicóptero. A legenda completa fica no fim do painel Camadas.',
        busca: 'icone desenho simbolo legenda',
      },
      {
        id: 'estados', titulo: 'Feito, aberto e raro', visual: 'estados',
        lista: [
          ['Normal', 'ainda falta fazer.'],
          ['Apagado, com ✓', 'você já fez.'],
          ['Cheio e maior', 'é o ponto que está aberto na ficha.'],
          ['Estrelinha dourada', 'é raro: escondido, por etapas, variante rara, arma única ou clássico do Wyman.'],
        ],
        busca: 'concluido marcado raro dourado estrela check apagado',
      },
      {
        id: 'agrupamento', titulo: 'Por que alguns pins viram um círculo com número?', visual: 'agrupamento',
        texto: 'É o agrupamento: pins vizinhos se juntam quando o mapa está afastado. O número é quantos pontos tem ali, e a cor é a da família que mais aparece. No computador, passe o mouse para ver o que tem dentro; toque no círculo para chegar mais perto.',
        busca: 'cluster bolinha numero circulo agrupado',
      },
      {
        id: 'varios-lugares', titulo: 'Por que uma revista ou carta aparece em vários lugares?',
        texto: 'O mesmo título pode estar em mais de um ponto do mapa, e as cartas têm versões de cor e raridade. Por isso uma coleção pode ter mais pins que itens. A ficha avisa quando o título aparece em vários lugares e mostra todos.',
        busca: 'repetido duplicado varias vezes',
      },
      {
        id: 'bairro', titulo: 'O que é o bairro que aparece nos pins?',
        texto: 'É o bairro onde o ponto fica (Vice Beach, Port Gellhorn, Hamlet…), pelos contornos do Open GTA 6 Map. Dá para buscar por ele também: “cofre vice beach”, “oficina port gellhorn”. Fora dos bairros conhecidos, aparece só o condado.',
        busca: 'regiao condado endereco',
      },
    ],
  },
  {
    id: 'camadas', titulo: 'Escolher o que aparece', curto: 'Camadas', icone: 'camadas',
    resumo: 'O painel Camadas liga e desliga o que você quer ver no mapa.',
    itens: [
      {
        id: 'painel', titulo: 'O painel Camadas',
        lista: [
          ['Importantes · Tudo · Nada', 'atalhos no alto: só o essencial para os 100%, tudo de uma vez ou o mapa limpo.'],
          ['Caixinha da família', 'liga ou desliga a família inteira. Ao lado, quanto você já fez (ex.: 12/310).'],
          ['Setinha da família', 'abre os grupos dela (Cartas, Cofres, Atividades…) e, embaixo de cada um, cada camada (Meditação, Sinuca, Postos…). Grupo e camada ligam e desligam sozinhos.'],
          ['Esconder o que já fiz', 'tira do mapa os pontos que você já marcou.'],
          ['Mais filtros', 'só um condado, só pins com foto real do lugar e só itens da Ultimate Edition.'],
          ['Todas as camadas, uma a uma', 'a lista completa, com a estrela de **Meus atalhos** e as ferramentas do editor.'],
          ['Voltar ao que eu tinha', 'abrir Roubos, Coleção ou Easter eggs deixa no mapa só aquilo; o botão **Voltar ao que eu tinha** devolve as camadas que você tinha ligado.'],
        ],
        busca: 'filtro filtrar mostrar esconder ligar desligar camada',
      },
      {
        id: 'so-uma-coisa', titulo: 'Como vejo só uma coisa no mapa?',
        passos: [
          'No painel Camadas, toque em **Nada**.',
          'Abra a família pela setinha.',
          'Toque no grupo (Cartas, Cofres, Atividades…) ou só na camada que você quer, embaixo dele (Meditação, Pesca, Caixas eletrônicos…). Para juntar outras, é só tocar nelas também.',
        ],
        texto: 'Pela busca também dá: digite o nome do tipo e toque nele.',
        busca: 'somente apenas um tipo isolar',
      },
      {
        id: 'filtros-finos', titulo: 'Os filtros finos de cada tipo',
        intro: 'Quando só um tipo está no mapa, aparecem os filtros dele (no computador, dentro da família, no painel Camadas; no celular, numa linha embaixo dos chips). Tocando numa opção, o mapa mostra só aquilo.',
        lista: [
          ['Carros e veículos', 'superesportivos e luxo, off-road, motos, aviões e barcos; em garagens, carros rosa, homenagens e só à noite.'],
          ['Grana e roubos', 'o nível de segurança, quem precisa do bloqueador de tinta e, nas operações ilegais, a gangue.'],
          ['Estilo', 'o que a loja vende (calçados, acessórios…) e a faixa de preço.'],
          ['Animais', 'a espécie.'],
          ['Easter eggs e eventos', 'o jeito de ativar (só ver, interação, horário, etapas, encontro, pistas) e a série (Skunk Ape, OVNIs…).'],
        ],
        busca: 'refinar segunda linha opcoes filtro fino',
      },
      {
        id: 'raros', titulo: 'Carros raros e escondidos',
        texto: 'São os veículos que ficam em garagens fechadas, galpões, celeiros, hangares ou contêineres, que saem por etapas ou como prêmio, e as variantes rosa, douradas e roxas. No mapa eles têm a estrelinha dourada. No painel Camadas, abra **Veículos** e toque em **Raros e escondidos**; na aba Veículos, **Raros** traz a lista com o passo a passo de cada um.',
        busca: 'garagem rosa dourado paul walker cheetah escondido carro raro',
      },
      {
        id: 'consulta', titulo: 'Comer, sacar dinheiro, abastecer: onde ficam?',
        intro: 'Estão no mapa, mas desligadas ao abrir, para não encher a tela. Ligue quando precisar. Não contam para os 100%.',
        lista: [
          ['Comer e beber', 'restaurantes, cafés, comida de rua e bares (família Lugares).'],
          ['Serviços', 'caixas eletrônicos, academias, hospitais, delegacias, bombeiros, boates e esconderijos (Lugares).'],
          ['Oficinas, postos e garagens', 'postos de gasolina, lava-rápidos, recarga elétrica, Pay ’n’ Spray, oficinas e aluguel (Veículos).'],
          ['Transporte', 'pontos de ônibus, estações, balsas, marinas e helipontos (Lugares). É onde aparecem ônibus, trens, barcos e aeronaves.'],
          ['Estilo', 'lojas de roupa, calçados, salões, tatuagem, eletrônicos e celulares (Lugares).'],
        ],
        texto: 'Só os prédios sem nada para fazer ficaram de fora.',
        busca: 'comida restaurante cafe bar lanche fome vida curar onibus predio posto gasolina abastecer caixa eletronico atm sacar dinheiro lava rapido recarga celular sumiu',
      },
    ],
  },
  {
    id: 'ficha', titulo: 'A ficha de cada ponto', curto: 'A ficha', icone: 'ficha',
    resumo: 'O que aparece quando você toca num pin, e o que dá para fazer ali.',
    itens: [
      {
        id: 'videos', titulo: 'Vídeos do YouTube',
        texto: 'No fim da ficha, “Vídeos”: quando o ponto tem vídeo de referência conferido, ele aparece ali, com o título e o canal. Todo ponto tem também “Procurar vídeos no YouTube”, que abre a busca do YouTube com o nome do ponto (em inglês quando existe). É uma busca: confira se o vídeo é mesmo daquele lugar. Nada do YouTube carrega no site sem você tocar.',
        busca: 'video videos youtube assistir referencia tutorial como chegar',
      },
      {
        id: 'o-que-aparece', titulo: 'O que aparece na ficha',
        intro: 'Só o que existe para aquele ponto, nesta ordem:',
        passos: [
          '**O nome**, o tipo e o bairro (e o nome em inglês, quando é diferente).',
          '**Avisos importantes**, em amarelo, quando tem.',
          '**A foto do jogo**, quando já tem.',
          '**O código do cofre**, grande, com botão Copiar.',
          '**Os destaques do tipo**: quanto rende, segurança, gangue, o que a loja vende…',
          '**O passo a passo**, nos easter eggs e eventos: o que você precisa, os passos, o que acontece e o que você ganha.',
          '**A história** por trás do segredo e o que mais tem **no mesmo lugar**.',
          '**O seu progresso** naquele tipo e quantas coisas **faltam por perto**.',
        ],
        busca: 'detalhes painel do pin informacoes',
      },
      {
        id: 'botao-principal', titulo: 'O botão do rodapé', visual: 'verbos',
        texto: 'Marca o ponto como feito e conta para os 100%. O nome muda com o tipo. Tocar de novo desmarca.',
        busca: 'marcar visitado concluido achado peguei feito desmarcar',
      },
      {
        id: 'proximo', titulo: 'Para que serve o botão “Próximo”?',
        texto: 'Depois de marcar um ponto, ele aparece no rodapé da ficha e leva ao que falta do mesmo tipo mais perto dali (o próximo meteorito, o próximo relógio…). No quadro do progresso do tipo, **Ir para o próximo mais perto** faz o mesmo. No computador, a tecla **N** também.',
        busca: 'seguinte proximo mais perto tecla n',
      },
      {
        id: 'menu', titulo: 'O menu ⋯ (três pontinhos)',
        lista: [
          ['Copiar link do ponto', 'quem abre o link cai direto naquele ponto.'],
          ['Centralizar no mapa', 'leva o mapa até o ponto.'],
          ['Minhas notas', 'anotações suas, só neste aparelho (e no progresso exportado).'],
          ['Enviar uma foto', 'manda uma captura do jogo para o ponto.'],
          ['Reportar problema', 'avisa que algo está errado (posição, nome, informação).'],
        ],
        busca: 'tres pontinhos link compartilhar nota reportar erro foto',
      },
      {
        id: 'passo-a-passo', titulo: 'O passo a passo dos easter eggs e eventos',
        texto: 'Os avisos vêm primeiro. Depois: o que você precisa, os passos numerados, o que acontece e o que você ganha. Quando é parte de uma série, a ficha mostra em qual passo você está e leva para os outros. Tudo sai do texto das bases abertas; o que nenhuma fonte diz aparece numa linha só, **Ainda não se sabe**, sem inventar. Os +18 avisam antes e a foto só aparece se você pedir.',
        busca: 'easter egg evento etapas serie como fazer guia',
      },
      {
        id: 'perto', titulo: 'O que é “Faltam N coisas por perto”?',
        texto: 'No fim da ficha: quantas coisas ainda faltam para os 100% em volta daquele ponto, de qualquer categoria. Toque em **Mostrar no mapa** para ver todas e pegar tudo de uma vez quando passar pela área.',
        busca: 'perto daqui proximidade aproveite',
      },
      {
        id: 'sem-foto', titulo: 'Por que alguns pins não têm foto?',
        texto: 'Só entra captura de verdade do jogo, nunca imagem inventada. Onde ainda não há, a ficha abre direto no que importa. Para mandar uma, use o menu ⋯ e **Enviar uma foto**.',
        busca: 'imagem foto falta',
      },
      {
        id: 'eu-sei', titulo: 'Sei como faz uma coisa que a ficha não diz',
        texto: 'Quando a ficha mostra **Ainda não se sabe**, toque em **Sabe? Conte pra gente**. Escreva com as suas palavras; a dica vai por mensagem e, se conferir no jogo, entra no mapa para todo mundo.',
        busca: 'contribuir dica ajudar enviar informacao',
      },
    ],
  },
  {
    id: 'progresso', titulo: 'Progresso e salvar', curto: 'Progresso', icone: 'progresso',
    resumo: 'Onde fica o que você já fez e como levar para outro aparelho.',
    itens: [
      {
        id: 'onde-salva', titulo: 'Onde meu progresso fica salvo?',
        texto: 'Neste navegador, automaticamente, a cada ponto marcado. Para não perder (trocar de aparelho, limpar o navegador) e ter o mesmo progresso no celular e no computador, crie um código.',
        busca: 'salvo perdi sumiu navegador',
      },
      {
        id: 'codigo', titulo: 'Como funciona o código?',
        passos: [
          'Toque em **Salvar**, no topo, e crie um código: 16 letras e números, sem cadastro e sem e-mail.',
          'No outro aparelho, toque em **Salvar** › **Já tenho um código** e digite (ou leia o QR Code).',
          'Pronto: o progresso junta sozinho, sem perder nada, e continua salvando a cada mudança.',
        ],
        texto: '**Guarde o código.** Quem tiver ele vê e muda o seu progresso, e se você perder não tem como recuperar.',
        busca: 'codigo salvar sincronizar outro aparelho qr celular computador',
      },
      {
        id: 'ver-progresso', titulo: 'Ver quanto falta',
        texto: 'Toque no **anel de progresso**, no topo: aparece a sua porcentagem, categoria por categoria, e a lista do que falta. O painel Camadas também mostra, em cada família, quanto você já fez.',
        busca: 'porcentagem 100% quanto falta estatistica',
      },
      {
        id: 'compartilhar', titulo: 'Compartilhar meu progresso',
        texto: 'No anel de progresso, toque em **Compartilhar meu progresso**: o site monta uma imagem com a sua porcentagem e as categorias em que você mais avançou, pronta para postar.',
        busca: 'postar imagem story instagram',
      },
      {
        id: 'amigo', titulo: 'Comparar com um amigo',
        texto: 'Em Ferramentas › **Comparar com amigo**, copie o seu link e mande. Quem abre vê o que só um ou só o outro achou. A lista vai dentro do próprio link, sem servidor.',
        busca: 'amigo comparar link',
      },
      {
        id: 'arquivo', titulo: 'Exportar ou importar em arquivo',
        texto: 'Em Ferramentas (no celular, em Mais) › **Salvar em arquivo**, baixe um arquivo com tudo o que você marcou (e as suas notas) ou abra um arquivo salvo antes. Antes de abrir, o mapa mostra quantos achados o arquivo tem e pergunta se soma aos seus ou substitui; o aviso tem **Desfazer**.',
        busca: 'backup copia arquivo json exportar importar',
      },
    ],
  },
  {
    id: 'listas', titulo: 'Listas e busca', curto: 'Listas', icone: 'listas',
    resumo: 'Tudo organizado em listas, e uma busca que entende do seu jeito.',
    itens: [
      {
        id: 'abas', titulo: 'As abas do topo',
        texto: 'No celular, as mesmas listas ficam na barra de baixo. Tocando num item de qualquer lista, o mapa vai direto ao ponto.',
        lista: [
          ['Veículos', 'o catálogo com a ficha de cada um (desempenho, preço, onde achar) e os raros.'],
          ['Colecionáveis', 'cada coleção com o seu progresso.'],
          ['Easter eggs', 'os segredos por tema: filmes e séries, homenagens ao GTA, lendas da Flórida, sobrenatural, alienígenas, enigmas, debaixo d’água, bichos, crimes, curiosidades e +18.'],
          ['Roubos', 'tudo que dá para roubar, com quanto rende e a segurança.'],
          ['Novidades', 'o que entrou no mapa desde a sua última visita.'],
        ],
        busca: 'aba lista catalogo colecao roubos easter',
      },
      {
        id: 'busca', titulo: 'Como funciona a busca?',
        texto: 'Digite do seu jeito: as palavras podem vir em qualquer ordem, sem acento e no plural. Apelidos e nomes em inglês também valem (OVNI, pé grande, carro de ouro, Miami, ATM, cabelo platinado), e o bairro também (“cofre vice beach”). Errou uma letra? O mapa mostra o que tiver o nome parecido. Nenhum ponto tem todas as palavras? A busca tira a que está travando e avisa qual foi. Marca da vida real também vale: “ferrari” acha os carros da **Grotti**, a marca do jogo inspirada nela, e “carro clássico”, “conversível” e “picape” acham pelo tipo. Atalho no computador: tecla **/**.',
        busca: 'procurar pesquisar encontrar buscar',
      },
      {
        id: 'resposta', titulo: 'A busca responde: onde fica, quantos tem e Ouvir',
        intro: 'No topo da busca aparece uma resposta numa frase, escrita com os dados do mapa (nada é adivinhado):',
        lista: [
          ['Um ponto só', '“cabelo platinado” → onde fica a revista de estilo que libera o mullet platinado (Port Gellhorn) e se é do Jason ou da Lucia. **Ver no mapa** abre o ponto.'],
          ['Marca da vida real', '“carro porche” → “Porsche não existe no GTA. A marca inspirada nela é a Pfister”. Vale com erro de digitação: porche, ferari, lamborgini, mercedez.'],
          ['Muitos pontos', '“easter egg” → “Achei N pontos no mapa”, de que tipo são e quantos você já marcou. **Mostrar os N no mapa** acende todos.'],
          ['Ouvir', 'lê a resposta em voz alta com a voz do seu próprio aparelho. Tocando de novo, para. Não gasta nada e o texto não sai do aparelho quando ele tem voz em português instalada.'],
        ],
        texto: 'Sem som no Ouvir? O site tenta mais de uma voz do aparelho e, se nenhuma tocar, avisa o motivo e quais vozes testou: navegador sem voz instalada (no computador com Linux é comum; no celular costuma funcionar) ou volume baixo. No iPhone, tire do modo silencioso.',
        busca: 'resposta onde fica onde encontrar quantos ouvir audio voz falar ler em voz alta sem som mudo porsche porche erro digitacao',
      },
      {
        id: 'novidades', titulo: 'A aba Novidades',
        texto: 'É tudo o que entrou no mapa desde as suas visitas anteriores: pontos e veículos (as bases são conferidas 4 vezes por dia). Quando tem novidade, o site avisa ao abrir. O mapa mostra só o que é novo e a lista fica do lado. Abriu a ficha, ela sai da aba; **Já vi todas** limpa de uma vez. Nada sai do seu aparelho.',
        busca: 'novo novos pontos recentes atualizacao',
      },
      {
        id: 'visual', titulo: 'Monte o visual: cabelo, barba, maquiagem e tatuagem',
        intro: 'Cortes de cabelo, barbas, maquiagens e tatuagens são liberados pelas **revistas de estilo** espalhadas pelo mapa: pegou a revista, o estilo fica liberado. Em Ferramentas › **Monte o visual** estão todos:',
        lista: [
          ['Jason ou Lucia', 'de quem é cada estilo. Barba e bigode são do Jason; maquiagem, da Lucia. Quando a fonte não diz de quem é, aparece assim.'],
          ['Tipo', 'cabelo, barba e bigode, maquiagem ou tatuagem.'],
          ['Só o que falta', 'esconde o que você já pegou.'],
          ['Ver no mapa', 'leva até a revista; “Ver os N no mapa” mostra todas as do filtro.'],
        ],
        texto: 'A busca também entende: “cabelo platinado”, “barba do jason”, “maquiagem da lucia”, “tatuagem de caveira”. Link direto: **#visual** (ou #visual/jason, #visual/lucia).',
        busca: 'visual look cabelo platinado loiro barba bigode cavanhaque maquiagem tatuagem revista de estilo corte penteado jason lucia',
      },
      {
        id: 'looks', titulo: 'Looks e tatuagens: roupa peça por peça',
        intro: 'Na aba **Looks**, no topo, entre Roubos e Novidades (no celular, na barra de baixo; também em Ferramentas › Looks e tatuagens), estão os looks prontos do Jason e da Lucia e as tatuagens de cada estúdio, com os dados do GTA Town. Carrega só quando você abre.',
        lista: [
          ['Looks', 'só os looks com imagem dos criadores que autorizaram, em português: cada peça com marca, cor, loja e preço, e o total do look. O que a fonte ainda não sabe aparece como “a confirmar”.'],
          ['Tatuagens', 'zona do corpo, para quem, estúdio e preço; algumas dizem como liberar (em inglês, como na fonte).'],
          ['Filtros', 'personagem, estilo (balada, praia, social…), loja e faixa de preço; nas tatuagens, zona do corpo e estúdio. A busca acha pelo nome do look, da peça, da cor ou da marca, em português ou no nome em inglês do jogo.'],
          ['Ver o look no vídeo', 'quando o look aparece num vídeo, toque na prévia e o vídeo do criador toca ali mesmo, já no segundo do look (um por vez). Nada do YouTube carrega antes do toque. “Abrir no YouTube” abre no site deles. Nos looks dos criadores que autorizaram (TJRH, HAUNTING e Dragonsubmann), a prévia é um quadro do vídeo, com o crédito e o link do canal.'],
          ['O que vende aqui', 'na ficha de uma loja de roupa ou de um estúdio de tatuagem do mapa, mostra quantas peças ou tatuagens tem e abre a lista já filtrada.'],
        ],
        texto: 'Os looks foram traduzidos à mão; marcas, lojas e nomes próprios ficam como no jogo, e as tatuagens seguem com o nome do jogo. Dados e conteúdo: GTA Town (gtatown.com), com autorização do site; cada look e peça tem o link da página dele lá. Link direto: **#looks** ou **#tatuagens**.',
        busca: 'looks look roupa roupas outfit peca pecas marca loja comprar preco quanto custa tatuagem tatuagens estudio tattoo gtatown gta town video',
      },
      {
        id: 'onde-estou', titulo: 'Onde estou? (pelo print do jogo)',
        intro: 'Quando a IA do site está ligada, aparece uma câmera na busca (e em Ferramentas). Mande um print da tela do jogo:',
        lista: [
          ['A IA olha tudo', 'placas, letreiros, nomes na tela, prédios, praia, pontes, vegetação, relevo. E diz onde acha que é, com o que viu na imagem.'],
          ['Placa = certeza', 'se ela lê uma rua ou lugar que existe no mapa: “Você está na Thompson Ave, em Ocean Beach”, com **Ver no mapa** e **Marcar “Estou aqui”**.'],
          ['Paisagem = palpite', 'sem placa: “Parece que você está em Ocean Beach” (ou “Talvez…”, quando a IA tem pouca certeza). Se não souber o bairro, diz a região (Vice City, Mariana County…).'],
          ['Referências', '“O que a IA viu na imagem” e “Perto daqui no mapa”: pontos de verdade do mapa perto dali; tocando, abre o ponto.'],
          ['Sem certeza', 'se o nome aparece em vários lugares, mostra todos; se não achou nome nenhum, diz isso e pede outro print.'],
        ],
        texto: 'Funciona melhor com placa de rua ou nome do lugar na tela. A imagem é reduzida no seu aparelho (sem GPS nem dados da foto) e não fica guardada. Tem limite de prints por hora e por dia.',
        busca: 'onde estou foto print imagem camera localizar onde eu to perdido placa rua',
      },
      {
        id: 'fotos', titulo: 'Achar um lugar pela foto',
        texto: 'Em Ferramentas › **Explorar por fotos**: as capturas do jogo dos lugares e veículos do mapa. Filtre pelo tipo ou pelo bairro, marque **Só o que falta** ou embaralhe, e toque na foto para abrir o ponto no mapa.',
        busca: 'galeria fotos imagens explorar',
      },
    ],
  },
  {
    id: 'ferramentas', titulo: 'Ferramentas', curto: 'Ferramentas', icone: 'ferramentas',
    resumo: 'No computador, no botão Ferramentas (coluna da direita). No celular, no Mais da barra de baixo.',
    itens: [
      {
        id: 'lista-ferramentas', titulo: 'O que tem em Ferramentas',
        lista: [
          ['Rota de coleta', 'monta um caminho pelas ruas para pegar o que falta, com a distância aproximada.'],
          ['Estou aqui', 'marque onde você está no jogo e veja o que falta por perto, do mais perto ao mais longe.'],
          ['Achei aqui', 'achou um item que ainda não tem local no mapa? Marque onde foi: entra no seu progresso e vira um marcador seu.'],
          ['Comparar com amigo', 'um link que mostra o que só um ou só o outro achou.'],
          ['Mapa de calor', 'pinta o mapa onde mais falta coisa: quanto mais quente, mais itens faltando.'],
          ['Explorar por fotos', 'as fotos do jogo dos lugares e veículos.'],
          ['Monte o visual', 'todos os cortes, barbas, maquiagens e tatuagens das revistas de estilo, do Jason e da Lucia.'],
          ['Looks e tatuagens', 'looks prontos peça por peça (marca, cor, loja, preço) e as tatuagens de cada estúdio.'],
          ['Criar marcador pessoal', 'um pin só seu, com nome, cor e nota (no computador).'],
          ['Tela sempre acesa', 'a tela não apaga e os pins ficam maiores, para deixar o celular ao lado do jogo.'],
          ['Esconder os pins', 'mostra só o mapa, sem nenhum pin (no computador).'],
          ['Salvar em arquivo', 'o seu progresso em arquivo, para guardar uma cópia ou levar a outro navegador.'],
          ['Como usar o mapa', 'o passo a passo que aponta cada parte da tela.'],
          ['O que mudou no site', 'as novidades de cada versão.'],
        ],
        busca: 'ferramentas mais menu segunda tela tela acesa',
      },
      {
        id: 'rota', titulo: 'Como uso a rota de coleta?',
        passos: [
          'Abra Ferramentas › **Rota de coleta**.',
          'Escolha o que coletar e quantas paradas.',
          'A rota começa onde você marcou **Estou aqui** (ou no centro do mapa) e segue as ruas, com a distância aproximada em km.',
        ],
        texto: 'Onde não tem rua perto (mato, água, ilha), aquele trecho fica em linha reta; desmarque **Seguir as ruas** para ver tudo em linha reta. Com o mapa limpo, a rota usa os itens importantes. Na ficha de um ponto, o botão **Rota** traça o caminho só até ele.',
        busca: 'caminho trajeto percurso coleta rota gps',
      },
      {
        id: 'calor', titulo: 'O mapa de calor',
        texto: 'Pinta o mapa onde mais falta coisa para pegar: quanto mais quente, mais itens faltando. Com camadas ligadas, conta só elas; com o mapa limpo, conta tudo o que vale para os 100%.',
        busca: 'calor quente vermelho onde falta',
      },
      {
        id: 'marcador', titulo: 'Marcadores pessoais',
        texto: 'Pins que só você vê, com nome, cor e nota: um lugar para voltar, um esconderijo, uma dica sua. No computador, Ferramentas › **Criar marcador pessoal** e toque no mapa.',
        busca: 'marcador meu pin pessoal estrela anotar',
      },
    ],
  },
  {
    id: 'atalhos', titulo: 'Atalhos de teclado', curto: 'Atalhos', icone: 'atalhos',
    resumo: 'Para quem usa o mapa no computador.',
    itens: [
      { id: 'teclas', titulo: 'Teclas e gestos', visual: 'atalhos', busca: 'teclado tecla atalho mouse' },
    ],
  },
  {
    id: 'duvidas', titulo: 'Outras dúvidas', curto: 'Dúvidas', icone: 'duvidas',
    resumo: 'App, versões, de onde vêm os dados e como ajudar.',
    itens: [
      {
        id: 'app', titulo: 'Dá para usar como aplicativo?',
        texto: 'Dá. No Android e no computador (Chrome ou Edge), toque em **Instalar o app**, aqui no fim da ajuda (no celular, também no Mais). No iPhone, abra no Safari, toque em Compartilhar › **Adicionar à Tela de Início**. Depois da primeira visita, ele abre até sem internet.',
        busca: 'instalar app aplicativo tela inicial offline sem internet',
      },
      {
        id: 'ponto-errado', titulo: 'Achei um ponto errado. E agora?',
        texto: 'Abra o ponto, toque nos três pontinhos (⋯) ao lado do nome e em **Reportar problema**. Conte o que está errado: a posição, o nome ou a informação.',
        busca: 'erro errado corrigir reportar bug',
      },
      {
        id: 'dados', titulo: 'De onde vêm os pontos?',
        texto: 'De bases abertas da comunidade: gtadb.org, Open GTA 6 Map e GTA Wiki, com os números de desempenho de carros e armas e os looks, peças e tatuagens do GTA Town (com autorização do site), e o mapa oficial da Rockstar. O robô do site confere as bases 4 vezes por dia: quando entra ou sai algum ponto, troféu ou veículo, aparece em **O que mudou no site**, em “Dados do mapa”. Os créditos completos ficam em Privacidade e créditos.',
        busca: 'fonte fontes creditos gtadb wiki open gta atualizado',
      },
      {
        id: 'versao', titulo: 'Qual versão do site estou usando?',
        texto: '{versao} A versão só muda quando o site ganha funções novas; os pontos são atualizados todo dia. O número também aparece no rodapé do painel Camadas.',
        busca: 'versao atualizacao numero',
      },
      {
        id: 'ia', titulo: 'O que é o “Perguntar à IA” da busca?',
        texto: 'Quando ligado no site, aparece na busca para perguntas que ela não entende sozinha. Tocando nele, só o texto da pergunta vai para um serviço de IA gratuito (o botão diz qual: Cloudflare ou Google Gemini), que traduz o pedido para o que existe no mapa; quem acha os pontos é a própria busca, então ela não inventa lugar nem item. Tem limite de perguntas por hora e por dia, e pergunta repetida não gasta de novo. Se a cota grátis do dia acabar, a busca normal continua funcionando. Não escreva dados pessoais na busca.',
        busca: 'ia inteligencia artificial perguntar gemini cloudflare chat gratis',
      },
      {
        id: 'acessos', titulo: 'O que é o número de acessos?',
        texto: 'Quantas vezes o mapa foi aberto desde que o contador começou. Toda vez que o mapa abre conta, inclusive ao atualizar a página ou abrir outra aba. Robôs (Google, prévia de link) não contam. Não usa cookie nem guarda dado pessoal.',
        busca: 'contador visitas acessos',
      },
      {
        id: 'editor', titulo: 'O que é o Modo editor?',
        texto: 'É a ferramenta de quem cuida do mapa para cadastrar e corrigir pontos (fica em Todas as camadas, uma a uma › Ferramentas). O que você muda nele fica só no seu navegador: não altera o mapa de ninguém.',
        busca: 'editor editar cadastrar pontos',
      },
      {
        id: 'apoiar', titulo: 'Como ajudar o projeto?',
        texto: 'Mandando fotos e dicas pelos pontos, reportando o que estiver errado e, se quiser, com um Pix de qualquer valor (o botão fica aqui embaixo). O mapa é e continua totalmente grátis.',
        busca: 'apoiar doar pix ajudar contribuir',
      },
    ],
  },
];

const tirarAcento = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
/** Texto puro de um item (para a busca e para a página). */
export const textoDoItem = (it: ItemAjuda) => [it.titulo, it.intro ?? '', it.texto ?? '', ...(it.passos ?? []), ...(it.lista ?? []).map(([a, b]) => `${a} ${b}`), it.busca ?? ''].join(' ').replace(/\*\*/g, '');
/** Busca na ajuda: todas as palavras (sem acento) precisam aparecer no item; o título pesa mais. */
export function buscarAjuda(consulta: string): { secao: SecaoAjuda; item: ItemAjuda }[] {
  const palavras = tirarAcento(consulta).split(/[^a-z0-9%]+/).filter(p => p.length >= 2);
  if (!palavras.length) return [];
  const out: { secao: SecaoAjuda; item: ItemAjuda; nota: number }[] = [];
  for (const secao of SECOES_AJUDA) for (const item of secao.itens) {
    const corpo = tirarAcento(textoDoItem(item) + ' ' + secao.titulo), titulo = tirarAcento(item.titulo);
    if (!palavras.every(p => corpo.includes(p))) continue;
    out.push({ secao, item, nota: palavras.filter(p => titulo.includes(p)).length * 2 + palavras.filter(p => tirarAcento(item.busca ?? '').includes(p)).length });
  }
  return out.sort((a, b) => b.nota - a.nota).map(({ secao, item }) => ({ secao, item }));
}
/** Total de itens do guia (para o "N respostas"). */
export const TOTAL_ITENS_AJUDA = SECOES_AJUDA.reduce((n, s) => n + s.itens.length, 0);
