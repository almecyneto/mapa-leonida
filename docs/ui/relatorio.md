# Relatório de UI/UX do O Corre (3.37.2)

Feito em 06/12/2026 com a skill Impeccable 4.13.1: `init` (PRODUCT.md), `document` (DESIGN.md), `critique` (duas avaliações separadas: revisão de design e detector), `audit` e o detector (`detect --json`) no `dist/`, no código e nas páginas servidas. Os testes rodaram no build de produção (`vite preview`) com Playwright e o Chrome do sistema, com toque emulado no celular e teclado no computador, em 360×740, 390×844, 768×1024, 1366×768 e 1920×1080.

- Inventário de telas, botões e estados: [inventario.md](inventario.md)
- Prints: `docs/ui/prints/<largura>x<altura>-<estado>.jpg` (241 prints, 21 MB)
- Medições automáticas por estado (alvos < 44 px, coisas fora da tela, Esc, ordem do Tab, service worker): [medicoes.json](medicoes.json)

**Limites do teste.** Os `.php` não rodam no `vite preview`: a busca com IA foi testada com respostas simuladas (ligada, pensando, resposta, "IA descansando", erro, sem internet) e "Salvar com código" aparece como sem servidor. "Onde estou?" foi testado só até escolher o print (a resposta da IA com foto não foi simulada). Os tempos de carregamento foram medidos com outro teste rodando ao mesmo tempo, então são um teto, não um número exato; falta conferir num Android de verdade.

---

## Notas

### Crítica de design (heurísticas de Nielsen, 0 a 4)

| # | Heurística | Nota | Problema principal |
|---|---|---|---|
| 1 | Visibilidade do estado | 3 | Abrir uma aba troca as camadas do mapa e só um aviso rápido diz isso; a IA não percebe que está sem internet |
| 2 | Linguagem do jogador | 3 | "JSON", "spawns", "Segunda tela", "Calor", nota de versão de programador |
| 3 | Controle e liberdade | 2 | Trocar de aba apaga a seleção do mapa sem "voltar"; importar arquivo substitui o progresso na hora; o × das janelas some ao rolar |
| 4 | Consistência | 2 | Mesma função com dois nomes; abas com nomes diferentes no celular e no PC; guia e privacidade em outra fonte; números diferentes no guia e no app |
| 5 | Prevenção de erro | 2 | Importar sem confirmar; "Peguei ✓" desmarca com um toque sem dizer |
| 6 | Reconhecer em vez de lembrar | 3 | Rótulos curtos e soltos na folha Mais; "Rota" só com ícone na ficha do celular; dica cita botão que não existe |
| 7 | Flexibilidade e eficiência | 3 | Bons atalhos (`/`, `?`, `N`, Esc, link `#id`); falta zoom por botão no celular e atalho para marcar |
| 8 | Estética e minimalismo | 2 | Dois avisos no topo de toda lista, topo do celular espremido, cabeçalho da ficha pesado, degradê em todo botão principal |
| 9 | Recuperação de erros | 2 | Mensagens da IA bem escritas, mas busca sem resultado é beco sem saída quando a IA está desligada |
| 10 | Ajuda | 3 | Ajuda com busca e passo a passo; dicas trocam sozinhas a cada 9 s e falam de teclado no celular |
| | **Total** | **25/40** | **Aceitável** (a base é boa; derrubam controle, consistência e excesso de coisa na tela) |

**Carga cognitiva:** alta (6 de 8 itens do checklist falham). Escolhas com mais de 4 opções à vista: folha Mais (15), menu Ferramentas do PC (13), topo do celular (6 controles), barra de baixo (6), convite do mapa vazio (5).

**Especificidade:** uns 70% feito para este produto (Sunset Noir, cor por família, desenho de pin por tipo, verbo do botão por tipo "Peguei / Já fiz / Já roubei", "a fonte ainda não diz", "Porsche não existe no GTA"). O que soa genérico: a grade de ícones da folha Mais, o degradê em todo botão principal, os cartões "Dica" e as páginas /guia/ em fonte do sistema.

### Auditoria técnica (0 a 4)

| # | Dimensão | Nota | Achado principal |
|---|---|---|---|
| 1 | Acessibilidade | 2 | Janelas não prendem o Tab (sai em 4 Tabs) nem devolvem o foco; texto lavanda-apagado sobre vidro fica entre 2,4 e 4,1:1 no mapa claro; texto branco nos botões de degradê com 3,1 a 3,5:1; o Tab começa pelo zoom e pelos créditos, antes do topo |
| 2 | Desempenho | 2 | Até o convite aparecer: ~1,0 s sem limite, ~3,4 s com processador 4× mais lento e ~6,9 s em 3G lento + processador 4× mais lento (corrigido na fase 4: a 1ª medição, de 6,7 s e 17,6 s, foi feita com outro teste rodando junto e estava errada); o app baixa ~1 MB (`opengta6.json` 2,5 MB cru / 441 KB comprimido + JS principal de 860 KB / 263 KB) antes de mostrar o mapa; 10+ áreas com desfoque sobre o mapa no celular |
| 3 | Tema / tokens | 2 | Cores escritas à mão em todo lugar (#F4F2FF 207×, #9A98BE 207×, #C4C2E0 182×) e 20 tamanhos de letra diferentes (13, 13,5, 14, 14,5, 15 px…); Inter e Oswald pedidas e nunca carregadas |
| 4 | Responsivo | 2 | Em 768–~1000 px a busca encolhe para 94 px e o anel de progresso fica embaixo dela (não dá para tocar); sem `safe-area` com `viewport-fit=cover`; 140 a 250 alvos menores que 44 px por tamanho de tela |
| 5 | Integridade | 3 | Sistema coerente e próprio; código morto (popover "Mais camadas", aba Platina) e páginas do guia fora da identidade |
| | **Total** | **11/20** | **Aceitável** |

### Resumo em 10 linhas

1. O caminho principal funciona e é o ponto forte: a busca responde direto ("cabelo platinado", "porsche", "easter egg"), a ficha é honesta e o "Peguei" é grande e fica embaixo.
2. Um P0: no tablet em pé e em janela de PC estreita (768 a ~1000 px) a busca vira um quadradinho e o anel de progresso fica inalcançável.
3. Abrir uma aba (Roubos, Coleção, Segredos, Veículos) troca as camadas do mapa sem jeito de voltar: o jogador perde a montagem que fez.
4. Importar um arquivo de progresso substitui tudo na hora, sem confirmar nem desfazer.
5. No celular falta zoom por botão (afastar exige dois dedos) e nada respeita a área do entalhe e da barra de gestos.
6. A primeira tela demora uns 7 s num Android fraco com 3G (cerca de 1 MB antes do mapa), mostrando só "Carregando O Corre…" sem a marca. *Corrigido na fase 4: a 1ª medição (7 s no PC e 18 s no Android) foi feita com outro teste rodando junto e exagerava.*
7. Toda lista do celular abre com dois avisos ("Dica" e "Salve com código") antes do conteúdo; a folha Mais tem 15 ícones sem grupo e com nomes que não explicam ("Calor", "Achei", "Segunda tela").
8. Contraste: o texto lavanda-apagado sobre o vidro e o texto branco nos botões de degradê não passam no mapa claro e no pôster; os créditos do mapa têm 10 px.
9. Teclado: o Tab começa pelo zoom e escapa das janelas; o resto (/, ?, N, Esc, setas na busca) funciona bem.
10. Nada some no plano: tudo é reorganizar, encurtar texto, aumentar alvo e proteger o progresso, mantendo a identidade Sunset Noir.

---

## O que está funcionando (manter)

1. **Busca que responde, não só lista** (`App.tsx:3081`): resposta direta para nome popular, marca real e grupos, com "Ver no mapa", "Mostrar os N no mapa" e "Ouvir".
2. **Ficha honesta e de ação** (`App.tsx:5852`, ações em `6113`–`6129`): "Ainda não se sabe… Sabe? Conte pra gente", crédito em cada foto, série "8 de 29", botão principal fixo de 48 px e "Próximo" (tecla N).
3. **Mapa limpo com um convite claro e código sem cadastro** (`App.tsx:8013`, `janelas.tsx:851`). Modo offline funcionando: com o service worker, o mapa recarrega sem internet (`29-offline-recarregado`).
4. **Estados da IA bem escritos** (pensando, resposta, descansando, limites) e **Esc fecha todas as janelas** nos 5 tamanhos.

---

## Problemas

Formato: **ID · prioridade · título** · onde · print · por que importa para o jogador · correção proposta · subcomando. Prioridades: **P0** quebra · **P1** atrapalha muito · **P2** melhora · **P3** detalhe.

### P0 (quebra)

**U01 · P0 · Busca e progresso quebrados entre 768 e ~1000 px**
- Onde: topo `App.tsx:8038`–`8068` (abas `8046`, busca `8056`, anel `8063`).
- Print: `768x1024-01-mapa-limpo.jpg`, `768x1024-05-busca-porsche.jpg`.
- O que acontece: as 6 abas ocupam a barra; o campo de busca fica com 94 px (só a lupa e o "0" aparecem) e o anel de progresso fica embaixo do campo, então tocar nele não abre nada (medido: o elemento no centro do anel é o campo de busca). "Novidades" encosta na busca.
- Por que importa: a busca é o caminho nº 1. Quem usa tablet em pé ou o navegador do PC pela metade da tela não consegue buscar nem ver o progresso.
- Correção: entre 768 e ~1100 px, abas num seletor "Mapa ▾" (ou busca numa 2ª linha de largura cheia) e `min-width` de 240 px na busca; ou subir o corte do layout de celular para ~1000 px. Nenhuma aba sai.
- Subcomando: `adapt`.

### P1 (atrapalha muito)

**U02 · P1 · Abrir uma aba troca as camadas do mapa sem desfazer**
- Onde: `App.tsx:7715`–`7721` (`solo(SUBS_DA_ABA(t))`).
- Print: `390x844-27-aba-colecionaveis.jpg` ("Mostrando só: Colecionáveis (2020)"), `390x844-27-aba-roubos.jpg`.
- Por que importa: o jogador abre "Roubos" só para consultar e perde as camadas que tinha montado. Ninguém espera que ver uma lista mude o mapa.
- Correção: guardar a seleção anterior e mostrar uma faixa fixa "Mostrando só Roubos · Voltar ao que eu tinha" (ou abrir a lista sem mexer no mapa, com "Ver só isto no mapa" no topo da lista). A função continua; só fica reversível.
- Subcomando: `harden`.

**U03 · P1 · Importar progresso substitui tudo na hora**
- Onde: `janelas.tsx:113`–`121` (escolher arquivo já importa), `App.tsx:7848`–`7861`.
- Print: `390x844-26-salvar-arquivo.jpg`.
- Por que importa: perder progresso é o maior medo de quem faz 100%. Um arquivo errado apaga tudo.
- Correção: prévia "Este arquivo tem X achados; você tem Y agora" com **Somar aos meus** (padrão, igual ao código) ou **Substituir**, e "Desfazer" no aviso.
- Subcomando: `harden`.

**U04 · P1 · Sem zoom por botão no celular**
- Onde: `App.tsx:2582` (zoom só no computador).
- Print: `360x740-02-importantes.jpg`, `360x740-14-zoom-bairros.jpg`.
- Por que importa: com uma mão só dá para aproximar (toque duplo); afastar exige dois dedos. Depois de abrir um grupo, o jogador fica preso no zoom.
- Correção: + / − / "Ver Leonida inteira" com 44 px na coluna do botão de estilo do mapa, no alcance do polegar direito.
- Subcomando: `adapt`.

**U05 · P1 · Nada respeita o entalhe e a barra de gestos**
- Onde: `index.html:5` (`viewport-fit=cover`), sem nenhum `env(safe-area-inset-*)` no código; topo `App.tsx:8038` (`top-2`), barra de baixo `App.tsx:4529` (`bottom-2`), ficha e folha Mais.
- Print: não aparece no emulador (ele não simula entalhe); conferido no código.
- Por que importa: em celular com entalhe ou barra de gestos, o topo fica atrás da câmera e a barra de baixo embaixo da barra de gestos do Android/iPhone.
- Correção: somar `env(safe-area-inset-top/bottom/left/right)` às posições do topo, da barra de baixo, da ficha, da folha Mais, do toast e dos créditos.
- Subcomando: `adapt`.

**U06 · P1 · Primeira tela demora no Android fraco**
- Onde: `src/main.tsx` (carrega os dados antes de montar), `dist/data/fontes/opengta6.json` (2,5 MB cru, 441 KB comprimido), `dist/assets/index-*.js` (860 KB, 263 KB comprimido); tela de espera `index.html:45`.
- Print: medição de rede (não há print). Medição refeita na fase 4, sem outro teste junto: ~1,0 s até o convite sem limite, ~3,4 s com processador 4× mais lento, ~6,9 s em 3G lento + processador 4× mais lento, ~1 MB baixado. A medição da fase 2 (6,7 s e 17,6 s) estava inflada.
- Por que importa: o jogador abre entre uma missão e outra; 7 s de "Carregando O Corre…" em fonte genérica, numa tela branca até o CSS chegar, parece site quebrado.
- Correção: mostrar o mapa e o convite primeiro e processar a base grande depois (ou em pedaços / num worker); separar o JS do editor e das listas; tela de espera com o fundo #070913 e o logo em SVG embutido (~1 KB). Medir de novo num Android real.
- Subcomando: `optimize` (tela de espera: `polish`).

**U07 · P1 · Dois avisos antes de toda lista no celular**
- Onde: `TipBubble` `App.tsx:3224`, convite do código `App.tsx:4843`.
- Print: `360x740-27-aba-colecionaveis.jpg`, `-27-aba-roubos.jpg`, `-27-aba-veiculos.jpg`, `-03-camadas.jpg`.
- Por que importa: "Dica" + "Salve seu progresso" ocupam ~230 de 740 px; a lista começa no último terço. Isso em toda aba, toda vez.
- Correção: no máximo um por sessão, numa linha compacta; o convite do código aparece depois do 1º "Peguei" (junto do aviso); a dica vai para o fim da lista. Nada sai, só muda de lugar.
- Subcomando: `distill` (dentro do lote `layout`).

**U08 · P1 · Busca espremida no topo do celular**
- Onde: `App.tsx:3060`–`3076`, `8056`–`8061`.
- Print: `360x740-04-busca-cabelo-platinado.jpg` (aparece "ılo platir"), `360x740-01-mapa-limpo.jpg` ("Buscar em L").
- Por que importa: em 360 px sobram ~110 px para o texto; o jogador não confere o que digitou. Câmera e × de 32 px colados, Salvar magenta cheio e o anel disputam o espaço.
- Correção: no celular, o Salvar vira ícone neutro até o 1º achado (ele já existe na folha Mais e nos convites); a câmera passa para dentro da lista de sugestões ("Achar pelo print"); placeholder "Buscar…".
- Subcomando: `layout`.

**U09 · P1 · Texto apagado e botões de degradê sem contraste no mapa claro**
- Onde: `.vidro` `App.tsx:1610` (fundo a 66%); texto `#9A98BE` em contadores, "Fonte:", "Em inglês", subtítulos; `.sunset-bg` `App.tsx:1612` e `PRIMARY` `App.tsx:6327`; Salvar `#FF2A85` `App.tsx:4452`.
- Print: `1366x768-13b-poster-com-pins.jpg`, `390x844-11c-ficha-meio.jpg`, `1366x768-01-mapa-limpo.jpg`.
- Medido: `#9A98BE` sobre vidro = 6,1:1 no mar escuro, 3,1:1 na terra clara do mapa detalhado, 2,7:1 na areia do pôster, 2,4:1 sobre o branco do pôster (precisa 4,5:1). `#C4C2E0` passa no mapa detalhado e cai para 3,8–4,4:1 no pôster claro. Branco sobre o degradê coral→magenta: 3,1–3,2:1; branco sobre o magenta do Salvar: 3,5:1. Texto direto sobre o mapa claro (créditos): 1,1 a 1,7:1.
- Por que importa: leitura no celular, de dia, olhando de relance com o jogo ao lado.
- Correção: ver os conflitos C1 e C5 abaixo (duas opções cada, sem tirar o vidro nem o degradê).
- Subcomando: `colorize`.

**U10 · P1 · Janelas: Tab escapa, foco não volta, × some ao rolar**
- Onde: `Modal` `App.tsx:6139`–`6153` (cabeçalho dentro da área que rola; só foca o × ao abrir).
- Print: `1366x768-19-codigo.jpg`; medição `28b-modal-prende-foco`: "saiu do modal em 4 Tabs" (1366 e 1920).
- Por que importa: no PC, o Tab vai parar no mapa atrás da janela; no celular, o × some ao rolar Progresso, Ajuda e Novidades, e a margem de fora para fechar é de 16 px.
- Correção: cabeçalho fixo (sticky) com o ×; prender o foco dentro (o resto `inert`, como a ficha já faz); devolver o foco ao botão que abriu.
- Subcomando: `harden`.

### P2 (melhora)

**U11 · P2 · Ordem do Tab começa pelo zoom e pelos créditos** · `App.tsx:8003` (o mapa vem antes do `header` no DOM) · medição `28-teclado-ordem` (1366: Aproximar, Afastar, Ver Leonida inteira, gtadb, CC BY, GTA Wiki, Open GTA 6 Map, só depois o convite e o topo) · quem usa teclado precisa de 14 Tabs até a busca · pôr o topo primeiro no DOM ou um link "Pular para a busca" · `harden`.

**U12 · P2 · Folha Mais com 15 ícones sem grupo e nomes que não explicam** · `FolhaMais` `App.tsx:4539`, itens `8142`; menu Ferramentas do PC `7972` (13 itens) · `390x844-15-ferramentas.jpg`, `1366x768-15-ferramentas.jpg` · o jogador não sabe o que é "Calor" ou "Segunda tela" sem tocar · 3 grupos com título: "No mapa", "Meu progresso", "Ajuda e site"; nomes inteiros ("Mapa de calor", "Achei aqui", "Comparar com amigo", "Tela sempre acesa") · `clarify`.

**U13 · P2 · "Segunda tela" não diz o que faz** · `App.tsx:7965` · a função feita para o uso real (celular ao lado do jogo) fica escondida · "Tela sempre acesa" com "pins maiores, não apaga"; oferecer depois do 3º "Peguei" · `clarify`.

**U14 · P2 · Convite "Não perca seu progresso" quebra uma palavra por linha** · `ConviteConta` `App.tsx:6158`–`6173` · `390x844-20-progresso.jpg`, `390x844-26-salvar-arquivo.jpg` · é o convite que protege o progresso e aparece quebrado · base de largura no texto e botão de largura cheia no celular · `adapt`.

**U15 · P2 · Ficha do celular: cabeçalho pesado e conteúdo cortado por baixo dele** · `App.tsx:5937`–`5948` · `390x844-11c-ficha-meio.jpg`, `390x844-11g-ficha-easter-meio.jpg` (texto aparece por baixo do cabeçalho) · ~170 px fixos de cabeçalho; parece bug de sobreposição · título em 24 px com no máximo 2 linhas, tipo e lugar numa linha, "Em inglês" no corpo, borda ou sombra no fim do cabeçalho · `layout`.

**U16 · P2 · Aviso de "Concluído!" cobre o cabeçalho da ficha no celular** · toast `App.tsx:8256` (vai para `top-6` com ficha aberta) · `390x844-12-ficha-feito.jpg` · esconde o nome do ponto no momento da conquista · no celular com ficha aberta, mostrar o aviso logo acima da barra de ações · `layout`.

**U17 · P2 · Estado "feito" parece mais fraco que o "não feito"** · `App.tsx:6113`–`6125` · `390x844-12-ficha-feito.jpg` · "Peguei" branco cheio vira contorno "Peguei ✓ ✓" (check em dobro) e o "Próximo" vira o botão forte; a conquista parece desligada · feito cheio na cor da família ou ciano com um ✓ só; "Próximo" como secundário · `polish`.

**U18 · P2 · "Peguei ✓" desmarca com um toque sem avisar** · `App.tsx:6113` (o `title` "Toque para desmarcar" só aparece com mouse) · polegar parado em cima do botão grande desfaz sem querer · aviso de desmarcar com "Refazer" · `harden`.

**U19 · P2 · Chips e botões abaixo de 44 px** · chips de família 36 px (`App.tsx:1663`, `4438`), refino 32 px (`4137`), condados 36 px (`4167`), câmera e × da busca 32 px (`3072`, `3076`), dica ‹ × 28 px (`3233`), `SMALL_BTN` 32 px, × dos avisos 32 px (`8097`), ‹ › da galeria e zoom da vista 32 px (`5183`, `5251`), recolher Camadas 32 px (`4426`), `chip-camada` 26 px · `medicoes.json` (`pequenos`) · erro de toque com uma mão, sobretudo × da busca colado na câmera · área de toque de 44 px em todos (o desenho pode continuar menor) · `adapt`.

**U20 · P2 · Faixa de famílias some depois do 3º chip no celular** · `BarraFiltros` `App.tsx:4123` · `360x740-01-mapa-limpo.jpg` ("Mistérios" fora da tela, medido) · Mistérios, Atividades, Lugares e Filtros ficam escondidos; não há sinal de que rola além do esmaecido · chips mais curtos (só cor + nome curto), "Filtros" fixo à direita fora da rolagem · `adapt`.

**U21 · P2 · Busca sem resultado é beco sem saída sem a IA** · `App.tsx:3147` · `390x844-04e-ia-desligada-nada.jpg` · o jogador não sabe se errou ou se não existe · "Você quis dizer…", 3 buscas populares, "Explorar por fotos" e "Avisar que falta isto" · `harden`.

**U22 · P2 · A IA não percebe que está sem internet** · `App.tsx:2983` · `390x844-10-ia-sem-internet.jpg` · oferece "Perguntar à IA" e responde "A IA não respondeu agora" · checar `navigator.onLine`: "Sem internet: a busca normal continua funcionando" e esconder o botão · `harden`.

**U23 · P2 · Primeira visita: passo a passo de 9 passos por cima do convite** · `App.tsx:8226`, `janelas.tsx:1063` · `390x844-00-primeira-visita.jpg`, `-00b-tour-passo4.jpg` · duas camadas de instrução antes de tocar em qualquer coisa · convite primeiro, com "Como usar (1 min)" nele; passo a passo com 4–5 passos que começa por "Só os importantes" · `onboard`.

**U24 · P2 · Pedido de Pix dentro da primeira escolha** · convite `App.tsx:8028` · `390x844-01-mapa-limpo.jpg` · 5 opções na chegada e sensação de cobrança antes de entregar valor · tirar o Pix do convite e mostrar depois de um marco (ex.: 10 achados ou ao compartilhar), mantendo o crédito @eunetomachado e o "Apoiar" na folha Mais e no rodapé · `onboard`. (Se o apoio for essencial ali para você, vira P3.)

**U25 · P2 · Salvar magenta cheio sempre aceso** · `BotaoCodigo` `App.tsx:4450` · todos os prints · rouba o olhar da busca mesmo com 0 achados · neutro com 0 achados; acende (marca dourada "não salvo") a partir do 1º achado; com código, como já é · `quieter`.

**U26 · P2 · Degradê em todo botão principal** · `PRIMARY` `App.tsx:6327`, `.sunset-bg` · `390x844-20-progresso.jpg` ("Compartilhar meu progresso" com 0%) · se tudo é degradê, nada se destaca, e induz a ação errada · ver conflito C5 · `quieter`.

**U27 · P2 · A aba do topo fica acesa depois de fechar o painel** · `App.tsx:8048` · `1366x768-27-aba-easter.jpg` · o jogador não sabe onde está nem por que o mapa só mostra uma coisa · aba ativa = painel aberto; com painel fechado e "só X" ligado, chip "Só Easter eggs ×" sobre o mapa · `clarify`.

**U28 · P2 · "JSON" e mensagens de programador** · `janelas.tsx:102` ("Progresso salvo (JSON)"), `App.tsx:7850` ("JSON inválido"), `7852` · `390x844-26-salvar-arquivo.jpg` · "Salvar em arquivo"; "Esse texto não é um progresso do O Corre. Cole o texto inteiro que você copiou ou escolha o arquivo .json" · `clarify`.

**U29 · P2 · Dicas: botão que não existe, teclado no celular e troca a cada 9 s** · `TIPS` `App.tsx:1045`–`1056`, `setInterval` `3227` · "botão de pin + no canto do mapa" não existe; "clique duas vezes", "aperte /" no celular; texto muda enquanto a pessoa lê · dicas por aparelho, apontando onde a coisa realmente fica; trocar só no › · `clarify` (a troca automática: `quieter`).

**U30 · P2 · Números que não batem** · guia "Todos os 163 easter eggs" × app "176"; guia "5.621 itens" × progresso "0 de 5700" · prints do guia em `scratchpad/critica-a/g-*` (não copiados) e `390x844-27-aba-easter.jpg` · quem faz 100% confere número; divergência parece dado errado · mesmo número nos dois, ou "163 com local + 13 a confirmar" · `clarify`. (Pode exigir mexer em `scripts/gerar-paginas.mjs`; não toca nos dados.)

**U31 · P2 · Fontes pedidas e não carregadas** · `.mp-label-cidade` pede Oswald e `.mp-label-area` pede Inter (`App.tsx:1715`, `1717`); `index.html:45`, `public/privacidade.html:12`–`16` e `estatisticas.html` pedem Inter/Anton; só Anton, Bebas Neue e Plus Jakarta Sans são carregadas (`index.html:41`) · nomes de bairros e páginas caem em fonte genérica, diferente em cada aparelho · trocar por Bebas/Anton/Plus Jakarta (já carregadas) · `typeset`.

**U32 · P2 · Páginas /guia/ e privacidade fora da identidade** · `scripts/gerar-paginas.mjs:81` (`system-ui`), `public/privacidade.html` · quem chega pelo Google entra pelo guia e vê outro site · carregar Bebas Neue + Plus Jakarta e usar Bebas nos títulos · `typeset`.

**U33 · P2 · Desfoque em 10+ áreas sobre o mapa no celular** · `.vidro` `App.tsx:1610`, `.chip` `1636` (cada chip com seu próprio blur) · palpite sem medição em aparelho real · arrastar o mapa recompõe todas as áreas desfocadas · ver conflito C1 · `optimize`.

**U34 · P2 · Grupos de pins cobrem os nomes dos condados** · `390x844-02-importantes.jpg` ("LUMM◯X COUNTY", "VI◯E-DALE") · com a visão aberta, nome do condado por cima dos grupos com sombra mais forte · `layout`.

### P3 (detalhe)

**U35 · P3 · Mesma função, dois nomes** · "Esconder o que já fiz" (`App.tsx:4382`) × "Ocultar concluídos" (`4838`) · um nome só · `clarify`.

**U36 · P3 · Nomes das abas diferentes no celular e no PC** · "Colecionáveis/Easter eggs" × "Coleção/Segredos"; botão "Camadas" abre "CAMADAS E LISTAS" · "Coleção" e "Easter eggs" nos dois · `clarify`.

**U37 · P3 · "Rota" só com ícone na ficha do celular** · `App.tsx:6126` · `390x844-11-ficha.jpg` · rótulo curto embaixo do ícone · `clarify`.

**U38 · P3 · Anel de progresso no celular mostra só "0"** · `AnelProgresso` `App.tsx:4470` · parece contador de notificação · "0%" · `clarify`.

**U39 · P3 · Janela "PROGRESSO 100%" mostrando 0%** · `janelas.tsx:25` · "Rumo aos 100%" · `clarify`.

**U40 · P3 · Termos em inglês e de programador** · "Pontos de veículos (spawns)", "Cocaine container" nas novidades, "A checagem volta a passar" como nota de versão · nomes em PT-BR com o original menor; notas de versão para o jogador · `clarify`.

**U41 · P3 · Créditos do mapa com 10 px e cortados por painéis** · `App.tsx:2603` · `360x740-05-busca-porsche.jpg` ("Ma… Rockstar Games") · com painel aberto, esconder os créditos do mapa e mostrá-los no painel; ou "ⓘ Créditos" de 44 px · `polish`.

**U42 · P3 · Rótulos de 10 px na barra de baixo** · `App.tsx:1665`–`1668` · 11–11,5 px peso 700 · `typeset`.

**U43 · P3 · "Descobrir onde estou" desligado parece ativo** · `onde-estou.tsx:199` · `390x844-23-onde-estou.jpg` · cinza com "Escolha um print primeiro" · `polish`.

**U44 · P3 · Sem atalho de teclado para marcar feito** · `App.tsx:7905` · com a ficha aberta, `F` marca/desmarca · `polish`.

**U45 · P3 · Placeholder cortado no PC de 1366** · `App.tsx:3060` · `1366x768-01-mapa-limpo.jpg` ("O que você procura em L") · texto mais curto · `clarify`.

**U46 · P3 · Código morto e restos** · popover "Mais camadas" que nenhum botão abre (`App.tsx:4153`), aba Platina sem botão (`4873`), `onImportantes/onTudo/onLimpar` sem uso em `BarraFiltros` · tirar o código morto (não é função visível) · `polish`.

**U47 · P3 · Pins em canvas sem teclado** · `App.tsx:8007` (só com o agrupamento desligado e mais de 300 pins) · conferido só no código · avisar e apontar para a lista "Todas as camadas" · `harden`.

**Fora do escopo de UI, mas visto de passagem:** o build sai com o canonical, o sitemap e o robots apontando para `https://seu-dominio.com.br` (falta `VITE_SITE_URL`). Já está no "Antes de divulgar" do README; não entra nos lotes.

---

## Conflitos com a identidade Sunset Noir (nada é removido; 2 opções cada)

**C1 · Vidro com desfoque (`.vidro`, `.chip`)**
A skill desconfia de vidro com desfoque (contraste instável e custo no celular). Aqui ele tem função: ler sem esconder o mapa. O problema medido é o contraste do texto apagado no mapa claro (U09) e o custo dos blurs pequenos (U33), não o vidro em si.
- **Opção A (recomendada):** vidro com desfoque só nos painéis grandes (topo, Camadas, ficha, barra de baixo), com o fundo de 66% subindo para ~78% nos painéis de leitura (ficha e listas). Chips e botões pequenos viram "vidro sólido" (fundo 84%, mesma borda clara e brilho de 1 px, sem blur). Quase igual de longe; o texto passa de 4,5:1 e o celular fica mais leve.
- **Opção B:** manter tudo como está e trocar o blur por fundo sólido só quando o sistema pede menos transparência (`prefers-reduced-transparency`), em aparelho fraco e durante o arraste do mapa; e clarear o texto apagado (#9A98BE → ~#AEACD0) em todo o app.

**C2 · Texto em degradê (`.sunset-text`)**
Só aparece no "0%" da janela Progresso e no título da privacidade. A skill evita texto em degradê por legibilidade.
- **Opção A (recomendada):** degradê só em números grandes de destaque (48 px ou mais, como o % do progresso), nunca em título de página; na privacidade, título claro com um traço de 3 px em degradê embaixo.
- **Opção B:** número em coral sólido (#FF5E62) e o degradê vai para a barra de progresso logo abaixo; a assinatura continua no mesmo lugar.

**C3 · Brilho (glow) e halos**
Botão do dock ligado, marca dourada, ping e halo dos pins (`App.tsx:1655`–`1660`, `1719`…). A skill trata glow como enfeite; no neon de Vice City ele é identidade.
- **Opção A (recomendada):** glow só para estado (ligado, selecionado, novidade), nunca em repouso; registrar como regra no DESIGN.md.
- **Opção B:** trocar o brilho difuso por anel sólido de 1,5 px + halo curto de 4 px: lê igual no mapa claro e custa menos.

**C4 · Bebas Neue caixa-alta em títulos longos**
Ex.: "REVISTA DE ESTILO: MULLET PLATINADO COM UNDERCUT" em 3 linhas de 30 px na ficha.
- **Opção A:** Bebas em nomes até ~28 letras; acima disso, Plus Jakarta 18 px negrito com o tipo em Bebas como sobretítulo.
- **Opção B (recomendada):** Bebas sempre, com no máximo 2 linhas e 24 px na ficha do celular; o nome inteiro aparece no corpo.

**C5 · Degradê coral → magenta em todo botão principal (`.sunset-bg`, `PRIMARY`)**
A skill pede uma ação principal por tela e contraste de 4,5:1 no texto; branco sobre o degradê dá 3,1–3,2:1.
- **Opção A (recomendada):** degradê só na ação principal de cada tela, com texto escuro (#0B0B18 dá mais de 6:1 sobre o coral e o magenta) ou texto branco em 16 px negrito (conta como texto grande, 3:1); as outras ações viram coral sólido ou contorno.
- **Opção B:** degradê só em ações de conquista e salvamento (Criar código, Compartilhar com algo feito, Só os importantes); ações de ferramenta (Traçar rota, Marcar onde estou) em ciano sólido com texto escuro, a cor de estado da identidade.

Não há faixa lateral colorida (`border-left`) no código, então não há conflito desse tipo.

---

## Plano em lotes (fase 4, só depois do seu "pode")

Na ordem que você pediu. Cada lote: `npm run validar-dados && npm test && npm run build`, `npm run typecheck` (não pode piorar), prints de antes e depois nos mesmos tamanhos, e um commit pequeno. Antes do lote 5 rodo o `live` com variantes da barra do topo com a busca, da barra de filtros e da ficha do pin para você escolher.

| Lote | Subcomando | Itens | Prioridades |
|---|---|---|---|
| 1 | `harden` (erros, sem internet, IA desligada, estados vazios, proteção do progresso) | U02 voltar depois de abrir aba · U03 importar com prévia e desfazer · U10 janelas (× fixo, foco preso e devolvido) · U11 ordem do Tab · U18 desmarcar com "Refazer" · U21 busca vazia com saída · U22 IA sem internet · U47 canvas | 3× P1, 5× P2, 1× P3 |
| 2 | `adapt` (celular, tablet e entalhe) | **U01 busca e progresso em 768–1000 px** · U04 zoom no celular · U05 safe-area · U14 convite quebrado · U19 alvos de 44 px · U20 faixa de famílias | 1× P0, 2× P1, 3× P2 |
| 3 | `clarify` (textos e mensagens) | U12 folha Mais em 3 grupos com nomes inteiros · U13 "Tela sempre acesa" · U27 aba acesa · U28 sem "JSON" · U29 dicas certas por aparelho · U30 números iguais · U35–U40 nomes, abas, Rota, "0%", título do progresso, termos · U45 placeholder | 6× P2, 7× P3 |
| 4 | `onboard` (primeira visita, mapa vazio) | U23 passo a passo curto depois do convite · U24 Pix depois de um marco | 2× P2 |
| 5 | `layout` / `typeset` / `colorize` (+ `distill`/`quieter` onde cabe) | U07 um aviso por lista · U08 topo do celular · U09 contraste (conforme C1 e C5) · U15 cabeçalho da ficha · U16 aviso na ficha · U25 Salvar · U26 degradê · U31 fontes carregadas · U32 guia e privacidade na identidade · U34 nomes de condado · U42 rótulos da barra | 3× P1, 7× P2, 1× P3 |
| 6 | `animate` (sempre com reduced motion) | ✓ curto ao marcar feito (junto do U17); a dica deixa de trocar sozinha (U29); conferir que o "matar tudo" do `prefers-reduced-motion` (`App.tsx:1776`) não apaga a seleção do pin (troca o ping por anel fixo) | P2/P3 |
| 7 | `optimize` | U06 primeira tela (mapa antes da base grande, JS do editor separado, tela de espera com a marca) · U33 menos áreas com desfoque (conforme C1) · medir de novo | 1× P1, 1× P2 |
| 8 | `polish` (por último) | U17 estado feito · U41 créditos · U43 "Descobrir" desligado · U44 atalho F · U46 código morto · revisão final nos 5 tamanhos e `critique` de novo para comparar a nota | 1× P2, 4× P3 |

Fecho com a versão 3.38.0 (package.json, `src/versao.ts`, `public/sw.js` e CHANGELOG em linguagem de jogador), atualizo `src/dados/ajuda.ts` no que mudar de lugar (folha Mais, zoom, dicas) e te mostro tudo antes do push.

**Precisa da sua decisão antes do lote 1:** uma opção para cada conflito C1 a C5 (as recomendadas estão marcadas), e se o Pix sai do convite da primeira visita (U24).
