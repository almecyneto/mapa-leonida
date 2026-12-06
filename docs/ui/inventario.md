# Inventário de UI do O Corre (3.37.2)

Levantado em 06/12/2026 a partir do código (`src/App.tsx`, `src/telas/*.tsx`, `public/*.html`, `scripts/gerar-paginas.mjs`) e conferido rodando o build (`vite preview`) com Playwright em 360×740, 390×844, 768×1024, 1366×768 e 1920×1080. Os prints de cada estado estão em `docs/ui/prints/` com o nome `<tela>-<estado>.jpg`; as medições automáticas (alvos menores que 44 px, coisas fora da tela, Esc fecha, ordem do Tab) estão em `docs/ui/medicoes.json`.

**Como ler os estados.** Para cada item: **N** normal · **F** foco (teclado) · **A** ativo/ligado/selecionado · **C** carregando · **V** vazio · **E** erro · **D** desligado/indisponível. "—" quer dizer que o estado não existe para aquele item (e se deveria existir, está marcado como lacuna ⚠).

**Corte de tela.** Abaixo de 768 px o app usa o layout de celular (`isMobile`): barra de baixo com 6 botões, faixa de filtros no topo e folha "Mais". De 768 px para cima, usa o layout de computador: painel Camadas à esquerda, coluna de botões à direita e abas no topo. O tablet em pé (768×1024) cai no layout de computador.

> Observação: o pedido cita "barra de filtros (Só os importantes, Mostrar tudo, Limpar mapa, grupos)" e "dock de ferramentas". Desde a 3.26 isso mudou de lugar: no computador, os atalhos Importantes / Tudo / Nada estão no topo do painel Camadas e as ferramentas num menu da coluna da direita; no celular, a faixa de cima mostra as 6 famílias + Filtros, e as ferramentas ficam na folha "Mais". O componente `BarraFiltros` ainda recebe `onImportantes/onTudo/onLimpar` e tem um popover "Mais camadas" (`App.tsx:4153`) que nenhum botão abre mais (código morto).

---

## 1. Casca do app

| Item | Onde | Estados |
|---|---|---|
| Raiz (tela cheia, `100dvh`, `GLOBAL_CSS`) | `App.tsx:7998` | N. `data-segunda` liga a "Segunda tela" (pins 1,3×) |
| Carregando inicial ("Carregando O Corre…") | `index.html:45` | C. Sem logo nem cor da marca; usa Inter, que não é carregada |
| Sem JavaScript | `index.html:47` | E (texto simples) |
| Avisos (toast) | `App.tsx:8256` | N, oculto. Sobe/desce com transição; vai para o topo quando há janela, ficha ou painel aberto no celular. `role=status aria-live=polite`. Sem botão de fechar (some sozinho) |
| Atalhos de teclado | `App.tsx:7905` | `/` foca a busca · `?` abre Dúvidas e atalhos · `N` vai ao próximo que falta (com ficha aberta) · `Esc` fecha em cascata: editor → marcador → reportar → janela → posicionar → mover → ficha → ferramenta → painel. Na busca: ↑ ↓ Enter Esc (`App.tsx:3064`). Na ajuda e na janela de fotos: Esc |
| Link direto para um ponto (`#id`) | `App.tsx:7898` | Abre a ficha; `#ajuda/<seção>` e `#visual` abrem as janelas |
| Modo offline (service worker) | `public/sw.js`, `src/main.tsx:10` | Só registra em produção e em https ou `localhost` (não em `127.0.0.1`). Janela que não baixou: `SemJanela` "Recarregar" (`App.tsx:6238`) |

## 2. Barra do topo (`header`, `App.tsx:8038`)

| Item | Onde | Estados |
|---|---|---|
| Logo + "CORRE / MAPA 100% · GTA VI" (volta à visão geral) | `App.tsx:8039` | N, F. Texto do logo só em telas ≥1280 (`xl`); no celular só o desenho (36 px) |
| Abas Mapa · Veículos · Colecionáveis · Easter eggs · Roubos · Novidades (`TABS`) | `App.tsx:8046` | Só computador. N, F, A (fundo claro). Selo amarelo com o número de novidades. `role=tablist`, mas as abas não têm `aria-controls` nem setas ← → |
| Busca (`SearchBox`) | `App.tsx:2951`, input `3060` | ver seção 6 |
| Câmera "Onde estou?" dentro da busca | `App.tsx:3072` | Só aparece se a IA do servidor enxerga imagem (`statusIa().foto`). 32×32 px |
| Limpar busca (×) / tecla `/` | `App.tsx:3076` | × aparece com texto (32×32 px); `kbd /` só ≥640 px |
| Anel de progresso | `App.tsx:8063`, `AnelProgresso 4470` | N, F. Compacto (número dentro) no celular e em telas < "largo"; completo "0% de Leonida". Abre a janela Progresso |
| Botão Salvar com código (`BotaoCodigo`) | `App.tsx:4450` | Sem código: magenta "Salvar" (só ícone no celular). Com código: nuvem com bolinha — salvo (ciano), salvando (dourado), erro/sem servidor (laranja + nuvem cortada). No celular fica ao lado da busca |

## 3. Filtros e camadas

### 3.1 Celular: faixa de filtros (`BarraFiltros`, `App.tsx:4105`)

| Item | Onde | Estados |
|---|---|---|
| Faixa rolável (`FaixaRolavel`, máscara nas pontas, setas só com mouse) | `App.tsx:4054`, `4123` | N, rolando. Em 360–390 px só cabem ~3,5 chips; "Mistérios", "Atividades", "Lugares" e "Filtros" ficam fora da tela até rolar |
| Chip Novidades (amarelo, com número) | `App.tsx:4124` | Só quando há pontos novos. N, A |
| 6 chips de família (Grana, Coleção, Veículos, Mistérios, Atividades, Lugares) (`ChipFamilia`) | `App.tsx:4438` | N (neutro com bolinha), A (cheio na cor), parcial (borda na cor). 36 px de altura no celular ⚠ |
| Filtros ▾ (popover: Condado, Pins com foto real, Só da Ultimate Edition, Esconder o que já fiz, Tirar os filtros) | `App.tsx:4131`, popover `4167` | N, A (número de filtros), aberto. Itens de condado com 36 px ⚠ |
| 2ª linha: refino do grupo (Todos / classe / segurança / loja…) | `App.tsx:4137` | Aparece com um grupo sozinho no mapa. Botões de 32 px ⚠ |
| Popover "Mais camadas" (`GRUPOS_MAIS`) | `App.tsx:4153` | Código morto (nenhum botão o abre) |

### 3.2 Computador: painel Camadas (`PainelCamadas`, `App.tsx:4417`; conteúdo `CamadasFamilias`, `4269`)

| Item | Onde | Estados |
|---|---|---|
| Painel recolhido "Camadas · N no mapa ›" | `App.tsx:4418` | N, F |
| Título "CAMADAS · N no mapa" + recolher ‹ (32×32) | `App.tsx:4426` | N, F |
| Novidades no mapa (amarelo) | `App.tsx:4284` | Só com pontos novos. N, A |
| Atalhos Importantes · Tudo · Nada | `App.tsx:4290` | A (branco) quando o mapa está exatamente naquele estado; 36 px de altura |
| 6 famílias: caixinha (tudo/parte/nada) + nome + feitos/total + abrir ▾ | `App.tsx:4296` | N, F, A, parcial ("mixed"). Botão de abrir com 36×36 ⚠ |
| Dentro da família: grupos (`chip-tipo` 32 px) e camadas (`chip-camada` 26 px ⚠) | `App.tsx:4321`, `4336` | N, A, parcial |
| Raros e escondidos (Veículos) | `App.tsx:4349` | N, A |
| Refino "Só <grupo>:" | `App.tsx:4357` | Com um grupo sozinho. 32 px |
| Esconder o que já fiz (switch) | `App.tsx:4378` | N, A. Duplica "Ocultar concluídos" do painel de listas (mesmo estado, nome diferente) ⚠ |
| Mais filtros (`details`: Condado, Só pins com foto, Só da Ultimate Edition) | `App.tsx:4385` | Fechado, aberto, com número de filtros |
| Todas as camadas, uma a uma › | `App.tsx:4404` | Abre o painel de listas na aba Mapa |
| Nota sobre cor/formato do pin | `App.tsx:4408` | texto |

### 3.3 Painel de listas (`Sidebar`, `App.tsx:4796`)

Abre por "Todas as camadas" (computador), pelas abas do topo (computador) ou pela barra de baixo (celular). No celular ocupa a tela entre o topo e a barra, com fundo escurecido.

| Item | Onde | Estados |
|---|---|---|
| Título da aba + fechar (36×36) | `App.tsx:4823` | N, F |
| Ocultar concluídos · Limpar filtros (n) | `App.tsx:4827` | N, A (magenta), D (Limpar filtros sem filtro) |
| Dica (`TipBubble`: próxima ›, esconder ×) | `App.tsx:3224` | N, oculta. Botões 28–32 px ⚠. Dicas citam teclado ("aperte /") também no celular |
| Convite "Salve seu progresso com um código" | `App.tsx:4843` | Só sem código |
| Aba Mapa: "O que mostrar" (= `CamadasFamilias`), Legenda, Meus atalhos (favoritos), categorias com subcamadas, solo ★, marcadores pessoais, platina, rodapé (versão, apoio, ajuda) | `App.tsx:4886`… | N, V (sem favoritos), A |
| Aba Veículos: Catálogo · Raros · No mapa | `App.tsx:4855`, `CatalogoVeiculos 3686`, `ListaCarrosRaros 3505` | Catálogo: busca, chips de tipo, Novos no VI/Voltaram, esconder dirigidos, cartões com foto. V: "nenhum veículo" |
| Aba Colecionáveis (`ListaColecionaveis 3617`) | — | Progresso geral, coleções com barra, ver só esta no mapa, setinha para os itens |
| Aba Roubos (`ListaRoubos 3422`) | — | Chips de tipo, ordem Valor/Segurança/Nome, cartão com valor e segurança ou "a confirmar" |
| Aba Easter eggs: Por tema · Camadas e filtros (`ListaEasterEggs 3561`) | `App.tsx:4864` | Temas com contagem, rota de coleta do tema, ver no mapa |
| Aba Novidades (`ListaNovidades 4736`) | — | Histórico, Ver no mapa, Já vi todas, item "não vista". V: sem novidades |
| Aba Platina (`PlatinaPanel 3239`) | — | Ainda no código (`tab === 'platina'`), sem aba visível desde a 3.x |

## 4. Mapa

| Item | Onde | Estados |
|---|---|---|
| Mapa (`MapViewport`): arrastar, pinça, roda, duplo clique | `App.tsx:2039` | C (testando blocos), E (blocos não carregam → cai no pôster), D (`pinsHidden`) |
| Estilo do mapa: botão 🗺 na coluna direita + popover Detalhado · Pôster · Neon | `ColunaDireita 4188`, popover `4224` | N, A (contorno branco), D (Detalhado indisponível, `aria-disabled`) |
| Ferramentas (computador): botão ▦ + popover (Rota, Estou aqui, Achei aqui, Comparar com amigo, Calor, Fotos, Visual, Onde estou, Marcador, Segunda tela, Pins, Salvar arquivo, Como usar, Versões) | `App.tsx:4211`, `4242`, itens `7954`/`7972` | N, A (✓), marca amarela (rota/estou aqui/amigo ativos) |
| Dúvidas e atalhos (?) | `App.tsx:4216` | N, F |
| Zoom + / − / Ver Leonida inteira (só computador) | `App.tsx:2582` | N, F. No celular não há botão de zoom (só gesto) ⚠ |
| Créditos do mapa-base | `App.tsx:2603` | Texto 10–11 px com sombra sobre o mapa ⚠ |
| Nomes de condados (Anton 23 px), cidades/bairros (Oswald 16 px), áreas (11,5 px) | `GLOBAL_CSS` `App.tsx:1712`–`1717` | Aparecem com o zoom. Oswald e Inter não são carregadas (só Anton, Bebas Neue e Plus Jakarta Sans em `index.html:41`) ⚠ |
| Chip "onde estou olhando" (condado/bairro do centro) | `App.tsx:2622` | Aparece com zoom; some sem zoom |
| Escala do mapa de calor ("Falta pouco → Falta muito") | `App.tsx:2628` | Com Calor ligado |
| Coordenadas ao vivo (posicionar) | `App.tsx:2616` | Só computador, ao posicionar |
| Prévia com foto ao passar o mouse | `App.tsx:2636` | Só com mouse e foto |
| Legenda (`Legenda`, `details`) | `App.tsx:4492` | Fechada/aberta. **Só existe dentro do painel de listas (aba Mapa)**; não fica mais no canto do mapa ⚠ |
| Banner de modo (mover, posicionar marcador, tocar onde está, tocar onde achou, editor) + Cancelar | `App.tsx:7944`, `8080` | `role=status`. Botões de 36 px |
| Aviso de versão nova ("O Corre 3.x: veja as novidades" + ×) | `App.tsx:8090` | Some ao dispensar. × com 32 px ⚠ |
| Aviso "N novidades no mapa: ver quais" + × | `App.tsx:8120` | Some sozinho em 15 s |
| Convite do passo a passo + × | `App.tsx:8110` | Some em 20 s |
| Modo "Só novidades" (Lista · Ver o mapa todo) | `App.tsx:8101` | — |

## 5. Pins e ficha

| Item | Onde | Estados |
|---|---|---|
| Pin (`MarkerPin`): círculo ou desenho por tipo | `App.tsx:1982`, CSS `1719`… | N, F (contorno), hover (dica + 1,14×), A (selecionado 1,3× + ping), feito (42% + check), raro/secreto (anel), nota (bolinha), modo denso, foco (outros apagados) |
| Grupo (`ClusterPin`): número, dica com mistura por família | `App.tsx:1999` | N, F, hover. Toque aproxima |
| Pins em canvas (>300 sem agrupar) | `App.tsx:8007` | Sem foco de teclado nem leitor de tela ⚠ |
| Marcador pessoal (gota) / "Você está aqui" | `App.tsx:2573`, `2568` | — |
| Ficha (`PinDrawer`) | `App.tsx:5852`; raiz `section[data-ficha-nova]` `5911` | Computador: painel à direita (444 px). Celular: folha baixa (nome + ações) que sobe por alça ou toque no nome |
| Alça / "Abrir a ficha inteira" (celular) | `App.tsx:5920`, `5928` | baixo, alto |
| Fechar (44 px) e Mais opções ⋯ (Copiar link, Centralizar, Minhas notas, Enviar foto, Reportar) | `App.tsx:5936`, `5947`, menu `5954`–`5958` | N, F, aberto |
| Editor na ficha: Editar · Mover · Excluir (confirma 2×) | `App.tsx:5965` | Só no modo editor |
| Mídia: Galeria (ampliar, ‹ ›, miniaturas), "Onde fica no mapa" (`VistaDoLocal`, zoom ±), Sem foto ("Ainda sem foto real" + pedir), Tela cheia | `MidiaDoPin 5262`, `Galeria 5161`, `VistaDoLocal 5230`, `SemFoto 5212`, `TelaCheia 5537` | C (imagem), E (`onFalha`), V (sem foto). Botões ‹ › e zoom da vista com 32 px ⚠ |
| Código do cofre + Copiar | `App.tsx:5997` | — |
| Visual (cabelo/barba…) + Ver todos | `App.tsx:6009` | — |
| Descrição + "Ler tudo" | `App.tsx:6021` | Recolhida/aberta (>240 letras) |
| Mesmo item em vários lugares: Ver os N | `App.tsx:6028` | — |
| Série (Parte de uma série, X de N, Ver a série inteira) | `App.tsx:6037` | — |
| Guia de interação (`GuiaInteracaoView`): selos, passo a passo, desfecho, recompensa, referência, alertas, "a fonte ainda não diz" + "Sabe? Conte pra gente" | `App.tsx:5316` | V ("Ainda não se sabe…") |
| Sobre o ponto / Aqui também / No mesmo lugar (`SobreOPonto 5445`, `AquiTambem 5512`) | — | Lista com › |
| Ficha do jogo (`FichaDoJogoCard 5773`), campos (`FichaView 5643`), veículo no mapa (`VeiculoNoMapa 5702`) | — | "falta preencher" |
| Progresso da camada + "Ir para o próximo mais perto" | `App.tsx:6081` | V (nada falta) |
| "Faltam N coisas por perto · Mostrar no mapa" | `App.tsx:6088` | — |
| Requisitos | `App.tsx:6059` | — |
| Vídeos: referências conferidas + "Procurar vídeos deste ponto no YouTube" | `VideosDoPin 2887` | C (lista carrega em segundo plano), V (só a busca) |
| Notas (textarea) | `App.tsx:6094` | V, com texto |
| Fonte (crédito da base) | `App.tsx:6105` | — |
| Barra de ações fixa: Marcar (Peguei / Já fiz / Já roubei… / "✓"), Próximo (N), Rota até aqui | `App.tsx:6113`, `6120`, `6126` | N, F, A (feito: contorno + "Peguei ✓"), Próximo só depois de marcar. No celular "Rota" vira só ícone |

## 6. Busca (`SearchBox`, `App.tsx:2951`)

| Item | Onde | Estados |
|---|---|---|
| Campo (placeholder "O que você procura em Leonida?" / "Buscar em Leonida…") | `App.tsx:3060` | N, F (borda ciano), com texto. No celular o placeholder corta em "Buscar em Leoni" por causa da câmera ⚠ |
| Lista de sugestões (até 8 pontos + 6 veículos + 4 marcadores) | `App.tsx:3149` | N, A (item ativo magenta), V ("Nada encontrado para …") |
| Resposta direta (um ponto / grupo "Achei N pontos…" / marca real "Porsche não existe no GTA…") + Ver no mapa / Mostrar os N no mapa | `App.tsx:3081` | — |
| Ouvir (`BotaoOuvir`) | `App.tsx:2843` | parado, preparando, falando (Parar), aviso (sem voz, Linux, iPhone silencioso), D (navegador sem voz: some) |
| "Nenhum ponto tem todas as palavras. Mostrando sem …" / "resultados parecidos com …" | `App.tsx:3141`, `3148` | — |
| Monte o visual (atalho na busca) | `App.tsx:3119` | — |
| Perguntar à IA / "Não era isso? Perguntar à IA" | `App.tsx:3167` | D (servidor sem chave: o botão não aparece), N, C ("A IA está pensando…", desabilitado), pronto ("A IA entendeu: …" + Voltar), V ("O mapa não tem nada disso ainda"), E: limite por hora, limite do dia, "IA descansando", erro genérico. Sem internet cai na mensagem genérica ("A IA não respondeu agora") ⚠ |

## 7. "Onde estou?" (`OndeEstouModal`, `src/telas/onde-estou.tsx:48`)

| Item | Onde | Estados |
|---|---|---|
| Abrir: câmera da busca, Ferramentas › Onde estou, folha Mais | `App.tsx:3072`, `7962` | D (sem IA de imagem: os três somem) |
| Escolher print (área tracejada) / colar com Ctrl+V / Trocar o print | `onde-estou.tsx:137`–`149`, colar `79` | V, pronto (com imagem), E ("não é imagem") |
| Descobrir onde estou | `onde-estou.tsx:199` | D (sem imagem), C, pronto |
| Resposta: lugar certo (placa lida), palpite ("parece"), só a região; referências da imagem; "Perto daqui no mapa" (abre ponto); Ver no mapa; Marcar "Estou aqui"; Ver os N | `onde-estou.tsx:168`–`186` | — |
| Erro (IA indisponível, limites) | `onde-estou.tsx:195` | E |

## 8. Ferramentas (`PainelFerramentas`, `App.tsx:4594`)

| Item | Onde | Estados |
|---|---|---|
| Painel + fechar | `App.tsx:4624` | Computador: flutuante; celular: acima da barra |
| Rota de coleta: Seguir as ruas, O que coletar (select), Paradas 10/20/30, Começa no centro · marcar onde estou, Traçar rota, Limpar rota, lista em ordem, `InfoRota` (pelas ruas / linha reta / carregando / erro) | `App.tsx:4630`–`4652`, `4582` | V (nada falta), C, E |
| Estou aqui: Tocar no mapa onde estou / Cancelar, 12 mais perto com direção, Ver no mapa | `App.tsx:4667`–`4675` | esperando toque, pronto |
| Achei aqui: tipo (select), tocar no mapa, Confirmar | `App.tsx:4691`–`4702` | esperando toque, pronto |
| Comparar com amigo: Copiar meu link, Só o que o amigo achou, Parar | `App.tsx:4712`–`4722` | sem amigo, com amigo |
| Mapa de calor (liga/desliga) | `App.tsx:7958` | A |
| Segunda tela (Wake Lock) | `App.tsx:7965` | A, D (navegador sem Wake Lock) |
| Esconder/mostrar pins; Criar marcador pessoal (computador) | `App.tsx:7964`, `7967` | A |

## 9. Celular: barra de baixo e folha "Mais"

| Item | Onde | Estados |
|---|---|---|
| Barra (Camadas · Veículos · Coleção · Segredos · Roubos · Mais) | `BarraCelular 4527`, itens `8134` | N, A (ciano). Rótulos de 10 px ⚠ |
| Folha Mais (15 itens em 4 colunas: Rota, Estou aqui, Achei, Amigo, Calor, Fotos, Visual, Onde estou, Segunda tela, Ajuda, Como usar, Novidades, Versões, Salvar progresso, Instalar app, Apoiar) | `FolhaMais 4539`, itens `8142` | N, A, marca magenta. Fecha tocando fora |

## 10. Janelas

| Janela | Onde | Estados e botões |
|---|---|---|
| Moldura comum (`Modal`) | `App.tsx:6139` | Foca o ×; fecha com ×, toque fora e Esc. Sem prender o Tab dentro ⚠ |
| Dúvidas e atalhos (`HelpModal` → `GuiaAjuda`) | `janelas.tsx:770`, `ajuda.tsx:227` | Busca na ajuda (+ limpar), chips de seção, índice lateral (computador), Passo a passo na tela, Abrir como página, O que mudou, Instalar o app, Privacidade e créditos. V: busca sem resultado |
| Passo a passo (`TourPrimeiroAcesso`, 9 passos) | `janelas.tsx:1063` | Pular, Voltar, Próximo, último passo: Ver o mapa / Ligar os importantes |
| Salvar com código (`CodigoModal`) | `janelas.tsx:851` | Sem código: Criar meu código, Já tenho um código (campo + Usar), Prefere um arquivo?. Com código: copiar, QR, copiar link, Salvar agora, Esquecer, Apagar (confirma). Pedido pelo link: Usar este código / Agora não. C (criando), E (sem servidor, rede, código errado) |
| Progresso (`ProgressModal`) | `janelas.tsx:20` | % geral, Compartilhar meu progresso (imagem), convite do código, por categoria, Mostrar mais |
| Salvar em arquivo (`SaveModal`) | `janelas.tsx:87` | Exportar (Copiar, Baixar .json), Importar (colar ou arquivo), Zerar (confirma) |
| Novidades / O que mudou no site (`NovidadesModal`) | `janelas.tsx:720` | C, E ("Não deu para carregar a lista agora"), Dados do mapa por dia (`MudancasDados 679`), Abrir como página |
| Apoie com um Pix (`PixModal`) | `janelas.tsx:644` | QR, Copiar chave, Copiar Pix copia e cola |
| Dica "Sabe? Conte pra gente" (`ContribuirModal`) | `janelas.tsx:781` | Sobre o quê, texto, @, "a foto é minha", Copiar e abrir o Instagram |
| Reportar problema (`ReportModal`) | `janelas.tsx:141` | Tipo, texto, Enviar/copiar |
| Marcador pessoal (`CustomMarkerModal`) | `janelas.tsx:187` | Nome, nota, cor, Salvar, Excluir |
| Editor de ponto (`MarkerEditorModal`) e Dados e mapa-base (`DatasetModal`) | `janelas.tsx:374`, `536` | Só no modo editor (lançado por "Modo editor" no rodapé do painel) |
| Explorar por fotos (`FotosModal`) | `janelas.tsx:961` | Grupos, Onde, Só o que falta, Embaralhar, Mostrar mais |
| Monte o visual (`VisualModal`) | `telas/visual.tsx:16` | Personagem (Todos/Jason/Lucia/A fonte não diz), tipo, só o que falta, Ver no mapa, Peguei, Ver os N no mapa. Cartões sem foto mostram só um ícone |
| Instalar no iPhone (`InstalarIphoneModal`) | `janelas.tsx:628` | — |
| Janela que não baixou (`SemJanela`) | `App.tsx:6238` | E: Recarregar / Fechar |

## 11. Primeira visita e mapa vazio

| Item | Onde | Estados |
|---|---|---|
| Convite do mapa vazio "O QUE VOCÊ QUER VER?" + × | `App.tsx:8013` | Só os importantes (principal), Continuar de onde parei (com a contagem, só se houver última seleção), Mostrar tudo, Só o mapa, sem nenhum pin; bloco de apoio (Pix) |
| Passo a passo por cima do convite na 1ª visita | `App.tsx:8226` | Os dois aparecem juntos (o cartão do tour cobre o convite) ⚠ |
| Pins escondidos: "Todos os pins estão ocultos" + Mostrar pins | `App.tsx:8014` | — |
| Filtro sem resultado: "Nenhuma marcação com esses filtros" + Limpar filtros | `App.tsx:8030` | — |

## 12. Páginas fora do app

| Página | Onde | Observação |
|---|---|---|
| `/guia/` e páginas de cada guia (categorias, easter eggs, carros raros, eventos, troféus, veículos, novidades, ajuda) | `scripts/gerar-paginas.mjs` (gera `dist/guia/**`, 428 páginas) | Páginas de leitura; rodapé com autor e Pix de `src/dados/autor.ts` |
| Privacidade (LGPD) e aviso de fã | `public/privacidade.html` | Conteúdo |
| Estatísticas de acesso | `public/estatisticas.html`, `estatisticas.js` | Sem link no mapa; gráfico por dia |
