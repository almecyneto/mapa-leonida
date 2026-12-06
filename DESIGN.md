---
name: O Corre
description: Mapa 100% do GTA VI (Leonida) em português, identidade Sunset Noir
colors:
  noite: "#070913"
  noite-funda: "#0B0B18"
  vidro: "rgba(13,15,32,.66)"
  vidro-leitura: "rgba(13,15,32,.8)"
  chip-solido: "rgba(13,15,32,.88)"
  superficie: "#12142B"
  borda: "#272B4D"
  borda-forte: "#3A3F6A"
  texto: "#F4F2FF"
  texto-2: "#C4C2E0"
  texto-3: "#ABA9CD"
  coral: "#FF5E62"
  magenta: "#FF2A85"
  dourado: "#FFB84D"
  ciano: "#00F0FF"
  amarelo-progresso: "#FFD84D"
  secreto: "#C77DFF"
  raro: "#FFD166"
typography:
  display:
    fontFamily: "'Bebas Neue', Anton, Oswald, Impact, 'Arial Narrow', sans-serif"
    fontWeight: 400
    letterSpacing: "0.04em"
  body:
    fontFamily: "'Plus Jakarta Sans', Inter, Montserrat, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 500
  label:
    fontFamily: "'Plus Jakarta Sans', Inter, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 700
  map-label:
    fontFamily: "Anton, Oswald, Impact, sans-serif"
    fontSize: "23px"
    letterSpacing: "0.05em"
rounded:
  chip-camada: "8px"
  md: "12px"
  dock: "13px"
  panel: "16px"
  full: "999px"
spacing:
  chip-h: "40px"
  chip-h-mobile: "36px"
  icon-btn: "44px"
  dock-btn: "48px"
components:
  chip:
    backgroundColor: "{colors.chip-solido}"
    textColor: "{colors.texto}"
    rounded: "{rounded.full}"
    height: "40px"
  chip-ligado:
    backgroundColor: "{colors.dourado}"
    textColor: "{colors.noite-funda}"
    rounded: "{rounded.full}"
  icon-btn:
    backgroundColor: "rgba(255,255,255,.04)"
    textColor: "{colors.texto}"
    rounded: "{rounded.md}"
    size: "44px"
  dock-btn:
    textColor: "{colors.texto}"
    rounded: "{rounded.dock}"
    size: "48px"
  dock-btn-ligado:
    backgroundColor: "rgba(0,240,255,.14)"
    textColor: "{colors.ciano}"
  tooltip:
    backgroundColor: "{colors.superficie}"
    textColor: "{colors.texto}"
    rounded: "8px"
---

# Design System: O Corre

<!-- Gerado por /impeccable document a partir do código da 3.37.2 (src/App.tsx GLOBAL_CSS, Tailwind inline, src/dados/tipos-de-pin.tsx). -->

## Overview

**Creative North Star: "Sunset Noir"**

Vice City à noite: um fundo quase preto azulado (#070913) com o pôr do sol em coral, magenta e dourado e detalhes em ciano neon.
O mapa ocupa a tela inteira e é o protagonista; toda a interface é HUD flutuante em painéis de vidro escuro com desfoque, que deixam
o mapa aparecer por trás. A densidade é de ferramenta: muitos chips, contadores e listas, com títulos em Bebas Neue caixa-alta e o
resto em Plus Jakarta Sans.

**Key Characteristics:**
- Mapa em tela cheia, HUD flutuante (topo, filtros, dock, Camadas, legenda, zoom).
- Vidro escuro (`.vidro`) com desfoque de 20 px e borda clara de 9%.
- Cor por categoria de pin; cor de estado só em ciano (ligado/foco) e dourado (destaque/progresso).
- Pílulas (999 px) para chips; 12 px para botões de ícone; 16 a 20 px para painéis.

## Colors

Paleta noturna com o gradiente do pôr do sol como assinatura e ciano para estado.

### Primary
- **Coral do pôr do sol** (coral) e **Magenta Vice** (magenta): o gradiente `.sunset-bg` / `.sunset-text` (coral → magenta, às vezes a partir do dourado) em títulos e na ação principal.

### Secondary
- **Dourado da hora mágica** (dourado): chip ligado padrão, marcas de aviso no dock, notas.
- **Ciano neon** (ciano): foco (`FOCUS` = contorno ciano 2 px), botão do dock ligado, pin "feito" e "Estou aqui".

### Neutral
- **Noite** (noite) e **Noite funda** (noite-funda): fundo do app e texto sobre cor cheia.
- **Lavanda clara** (texto), **Lavanda média** (texto-2) e **Lavanda apagada** (texto-3): os três níveis de texto.
- **Borda índigo** (borda) e superfície (superficie): divisórias, tooltips e campos.

### Named Rules
**The Pin Owns Its Color Rule.** A cor de cada pin e de cada chip vem da categoria (`var(--c)`); a interface não reaproveita essas cores para outra coisa.

## Typography

**Display Font:** Bebas Neue (com Anton, Oswald, Impact)
**Body Font:** Plus Jakarta Sans (com Inter, system-ui)

**Character:** cartaz de cinema de ação no título, sans geométrica e legível no corpo.

### Hierarchy
- **Display** (400, 22 a 34 px, caixa-alta, 0.04em): títulos de janelas, números do progresso, contagem dos grupos de pins.
- **Body** (500 a 600, 13 a 15 px): fichas, listas, mensagens.
- **Label** (700, 11 a 12.5 px): contadores, dicas do dock, rótulos dos chips.
- **Nomes no mapa** (Anton 23 px nos condados, Oswald 16 px nas cidades, 11.5 px nas áreas), sempre com sombra escura para ler sobre o mapa.

## Layout

Mapa em `position:absolute; inset:0`. HUD: barra do topo e barra de filtros em cima, dock na lateral esquerda (no celular, a
`BarraCelular` embaixo), Camadas flutuante, zoom e camada embaixo à direita, legenda embaixo à esquerda. Corte de celular em 767 px
(`max-width:767px`), com chips de 36 px e botões do dock de 54 px. Faixas horizontais de chips usam `FaixaRolavel` com máscara nas pontas.

## Elevation & Depth

Profundidade por vidro e sombra difusa: o painel `.vidro` tem brilho interno de 1 px no topo e sombra `0 18px 50px rgba(0,0,0,.45)`.
Chips têm sombra menor (`0 8px 22px`). Pins têm halo da própria cor e sombra curta.

## Shapes

Tudo arredondado: chips e pins em pílula/círculo, botões de ícone em 12 px, painéis entre 16 e 20 px, chips de camada em 8 px.
O pin próprio (marcador pessoal) é uma gota inclinada a 45°.

## Components

### Chips (barra de filtros)
- **Style:** pílula de 40 px (36 px no celular) em vidro, ícone redondo na cor da categoria e contador.
- **State:** ligado = cheio na cor da categoria com texto escuro; parcial = borda na cor e fundo 18%; destaque ligado = branco; desligado = vidro neutro.

### Botões de ícone e dock
- **Shape:** 44 px, 12 px de raio (`ICON_BTN`); dock 48 px, 13 px de raio, com dica que aparece no hover (no celular, rótulo embaixo).
- **Ligado:** ciano a 14% com contorno ciano.

### Pins
- **Style:** círculo de 34 px na cor da categoria (24 px no modo denso) ou desenho próprio por tipo (`mp-tipo`, 36×41 px), feito = 42% de opacidade, selecionado = escala 1.3 com ping.

### Painéis e janelas
- **Background:** `.vidro`; raio 16 a 20 px; título em Bebas Neue.

### Regras da 3.38 (conflitos resolvidos com a identidade)
**The Reading Glass Rule.** Painel em que se lê (ficha, listas, Camadas, ferramentas, folha Mais) usa `.vidro-leitura` (fundo a 80%, 86% na ficha do celular); o desfoque continua. Chips e botões pequenos são "vidro sólido" (fundo a 88%, sem desfoque).
**The Dark-on-Sunset Rule.** Texto sobre o degradê coral → magenta é escuro (#0B0B18); branco ali fica em 3,1:1.
**The Big-Number Gradient Rule.** Texto em degradê só em número de destaque com 48 px ou mais; título de página é claro, com um traço de 3 px em degradê embaixo.
**The State Glow Rule.** Brilho (glow) só marca estado (ligado, selecionado, novidade), nunca repouso.
**The 44 Rule.** No toque, todo controle tem 44 px de área (`.alvo` amplia sem mudar o desenho).

## Do's and Don'ts

### Do:
- **Do** usar `.vidro` em todo painel que fica sobre o mapa.
- **Do** usar o contorno ciano de foco (`FOCUS`) em todo controle.
- **Do** dar à cor da categoria só o papel de identificar a categoria.

### Don't:
- **Don't** usar o logo oficial do GTA VI nem imitá-lo.
- **Don't** colocar animação pesada sobre o mapa; toda animação precisa de alternativa em `prefers-reduced-motion`.
