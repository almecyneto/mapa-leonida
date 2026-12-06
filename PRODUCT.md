# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Jogadores brasileiros de GTA VI que querem fazer o 100% em Leonida. A maioria abre no celular (Android simples, tela de 360 a 412 px),
muitas vezes com o jogo aberto ao lado, usando com uma mão; uma parte usa no PC. O trabalho deles: achar rápido onde fica algo
(ex.: "cabelo platinado", "porsche", "easter egg"), marcar o que já fizeram e ver o progresso.

## Product Purpose

O Corre é um mapa interativo gratuito do GTA VI (Leonida) para fazer o 100%, todo em português do Brasil. Sucesso é o jogador
achar o ponto que procura em segundos, marcar como feito sem perder o progresso e saber quanto falta.

## Positioning

Gratuito e sem bloqueios, em português de jogador, com fichas completas por pin (guia, fonte, vídeos, "a fonte ainda não diz"),
busca que entende apelidos e palavra parecida, e progresso que vai de um aparelho a outro por código, sem cadastro.

## Operating Context

- Segunda tela: celular ao lado do console ou do PC com o jogo aberto; consultas rápidas e repetidas.
- Rede móvel instável: há modo offline (service worker) e a busca com IA pode estar desligada, descansando ou sem internet.
- Interface de ferramenta (register product). As páginas `/guia/` e a privacidade são páginas de conteúdo (leitura).

## Capabilities and Constraints

- Mapa em tela cheia (mapa detalhado do gtadb.org e pôster oficial como segunda camada) com HUD flutuante: barra do topo, barra de filtros,
  dock de ferramentas, painel Camadas, legenda, zoom.
- Pins com ficha completa, busca (sugestões, resposta direta, ouvir, IA), "Onde estou?" pela câmera ou foto, "Estou aqui", rota de coleta,
  salvar com código (QR), comparar com amigo, editor, catálogo de veículos, páginas do guia.
- Nenhuma função pode sumir: simplificar é reorganizar, não cortar.
- Dados vêm de bases abertas atualizadas por um robô diário (GitHub Action); arquivos do robô, dados e `.php` só mudam com bug confirmado.
- React 19 + TypeScript + Tailwind v4, sem servidor obrigatório (PHP opcional na hospedagem).
- Leve no Android fraco: nada de animação pesada sobre o mapa.

## Brand Commitments

- Nome: O Corre. Logo próprio (`LogoCorre`, `public/icons/`); o logo oficial do GTA VI não é usado nem imitado.
- Identidade "Sunset Noir" é obrigatória (detalhes no DESIGN.md).
- Todo texto em PT-BR, linguagem de jogador, **zero spoiler da história**.
- Projeto de fã, sem afiliação com a Rockstar Games ou a Take-Two; créditos das bases (CC BY 4.0, CC BY-NC-SA 3.0) sempre visíveis.

## Evidence on Hand

- Dados reais: milhares de pontos das bases abertas, 329 veículos (287 com foto), 71 easter eggs revisados à mão, 93 missões principais.
- Fotos dos lugares são capturas do jogo com crédito; quando não há foto, a ficha diz "Ainda sem foto real" (nunca imagem inventada).
- Não há depoimentos, números de uso públicos nem parcerias: não inventar.

## Product Principles

1. Achar primeiro: o caminho do "onde fica X" é o mais curto da interface.
2. O mapa é o protagonista: painéis ajudam a ler sem esconder o mapa.
3. Uma mão, celular simples: alvos grandes, nada atrás da barra do navegador, leve.
4. Nada inventado: só o que as fontes dizem, com "a confirmar" quando falta.
5. Zero spoiler.

## Accessibility & Inclusion

- Alvos de toque de 44 px ou mais; uso com teclado (Tab, Enter, Esc) no PC.
- Toda animação com alternativa para `prefers-reduced-motion`.
- Contraste legível sobre as partes claras e escuras do mapa.
