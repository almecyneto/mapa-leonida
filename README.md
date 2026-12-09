# O Corre · mapa 100% do GTA VI (Leonida)

Mapa interativo **gratuito e sem bloqueios** para o 100% em Leonida: missões, roubos, colecionáveis, veículos, mistérios, serviços e atividades.
React 19 + TypeScript + Tailwind CSS v4 + ícones Lucide (via `react-icons/lu`), sem servidor obrigatório.

> Projeto de fã, sem afiliação com a Rockstar Games ou a Take-Two. O mapa-base padrão é o **mapa detalhado** do projeto
> [gtadb.org](https://gtadb.org) (blocos com zoom profundo, licença CC BY 4.0, crédito "gtadb.org e colaboradores" na tela).
> O **pôster oficial de Leonida** (rockstargames.com/VI/media) fica como segunda camada e como reserva se os blocos não carregarem.
> Vêm cadastrados **110 lugares reais** lidos do mapa oficial (cidades, bairros, ilhas, aeroportos e atrações), divididos nos condados reais.
> Missões, colecionáveis e atividades entram pelo modo editor conforme forem confirmados no jogo.

## Versões

O site se chama **O Corre** e tem número de versão (hoje **3.9.0**), que aparece no rodapé do painel Camadas e em "Dúvidas e atalhos". O que mudou em cada uma está
no [CHANGELOG.md](CHANGELOG.md). Cada versão é entregue completa: a mais nova já inclui tudo das anteriores.
O build transforma o CHANGELOG na página `guia/novidades/` e no `data/novidades.json` da janela "Novidades" do mapa
(`scripts/novidades.mjs`): o site publicado sempre mostra o histórico de todas as versões.

- **`o-corre-vX.Y.Z-projeto.zip`**: o projeto inteiro (código, dados, imagens, scripts). Extraia por cima da pasta do repositório e faça commit.
- **`o-corre-vX.Y.Z-site.zip`**: o site pronto para subir (o conteúdo da pasta `dist/`), já com o endereço do site.
- Ao mudar a versão, troque o número em `package.json`, `src/versao.ts` e `public/sw.js` (o teste confere os três com o topo do CHANGELOG).
  Trocar o número no `sw.js` faz quem já visitou o site receber os arquivos novos.
- Marque a versão no Git para achar depois: `git tag v3.9.0 && git push --tags`.

## O que já vem pronto

- **Visual Sunset Noir (3.0)**: fundo #070913, painéis de vidro com desfoque (`.vidro`), pôr do sol em coral #FF5E62, magenta #FF2A85 e
  dourado #FFB84D, detalhes em ciano #00F0FF; letras Bebas Neue e Plus Jakarta Sans. Logo próprio do O Corre (`LogoCorre` e `public/icons/`).
  O logo oficial do GTA VI é da Rockstar e não é usado nem imitado.
- **Mapa em tela cheia com HUD flutuante**: barra do topo (logo, abas, busca, anel de progresso), **barra de filtros** com chips
  (`BarraFiltros` e `GRUPOS_FILTRO`), **dock de ferramentas** na lateral (no celular, embaixo), painel Camadas flutuante, zoom e camada do mapa
  no canto de baixo à direita e **legenda** no canto de baixo à esquerda.
- **O mapa abre limpo** (`PADRAO_CAMADAS = 3`): nenhuma camada ligada. O jogador liga pela barra de filtros (Só os importantes, Mostrar tudo,
  Limpar mapa ou um grupo), pela busca (com 2 letras ou mais, acha em todas as camadas) ou pelas ferramentas. O convite do mapa vazio tem
  **Continuar de onde parei**, que volta as camadas da última visita (`ultimaSelecao` no progresso salvo; saves da 2.x também valem).
- **Desenho próprio por tipo de pin** (`src/dados/tipos-de-pin.tsx`): carro de luxo ≠ carro comum (pela classe no catálogo), moto, barco, avião,
  banco, joalheria, cofre, grana, loja para assaltar, bebidas, operação ilegal, caixa eletrônico, carro-forte, relógio, meteorito, easter egg,
  área de caça, mamífero, peixe, ave, réptil, roupas, calçados, lembranças, tatuagem, evento e WAiNK. A cor do pin é a da categoria.
- **Seções pelo que o jogador quer fazer** no painel Camadas: Grana e roubos, Coleção, Animais e natureza, Carros e veículos, Estilo, Mundo,
  História, Lazer e cidade, Lugares e transporte, com as camadas em chips (toque liga e desliga) e a setinha para a lista detalhada.
- Abas **Mapa / Roubos / Colecionáveis / Veículos / Easter eggs** (a aba Platina saiu), busca com atalho `/`, link direto para cada ponto (`#id`).
  - **Roubos** (`ListaRoubos`, `GRUPOS_ROUBO`): tudo que dá para roubar, com quanto rende e a segurança (ou "a confirmar"), ordem por valor, segurança ou nome.
  - **Colecionáveis** (`ListaColecionaveis`): cada coleção com o progresso; tocar mostra só ela no mapa.
  - Tocar num item das listas (ou em "Onde achar no mapa" do veículo) vai **direto ao ponto**: fecha a tela e destaca o pin.
- **Chips exclusivos**: cada chip da barra de filtros mostra só aquele grupo (Shift/Ctrl + clique soma); tocar de novo ou "Limpar mapa" limpa tudo.
- **Toda camada com pin tem um botão** (`GRUPOS_FILTRO` e `GRUPOS_MAIS`; o teste confere que nenhuma fica de fora nem em dois grupos).
  **Segunda linha de filtros** (`opcoesRefino`): com um grupo sozinho no mapa, filtros finos pela classe do carro, segurança do roubo,
  o que a loja vende, gangue, espécie, tipo de evento e camada. **Filtros ▾**: condado, só com foto real, só da Ultimate Edition.
- **Bairro e condado** em cada ficha e lista (`ondeFica`), e aviso quando o mesmo título aparece em vários lugares (`mesmoItem`).
- **Onde fica no mapa** (`VistaDoLocal`): recorte dos blocos do mapa detalhado com o pin no meio, em toda ficha com posição (aba ao lado da foto).
  **Prévia com foto** ao passar o mouse nos pins com captura. **Mapa de calor** do que falta (botão de chama no dock).
  **Card de progresso** para compartilhar (`cardDeProgresso`, PNG feito no navegador).
- **Créditos e apoio** (`src/dados/autor.ts`): quem faz o site (Instagram), a chave Pix aleatória e o rótulo do QR Code.
  Para trocar, edite só esse arquivo: o app (QR Code e Pix copia e cola, gerados em `src/qr.ts`) e o rodapé das páginas do guia leem dele.
- **Modo sem spoiler** (`escondido`, chave `o-corre:capitulo` no navegador), **Novos no mapa** (`calcularNovos`, chave `o-corre:ids-vistos`)
  e **Instalar como app** (`useInstalar`).
- **Celular**: barra de baixo com as abas e a folha "Mais" (`BarraCelular`, `FolhaMais`); ficha que desliza (`data-folha` baixo/alto).
- **Menus horizontais** (`FaixaRolavel` / `useRolagemHorizontal`): arrastar com o mouse, roda do mouse e setas nas pontas; use em
  qualquer faixa nova de chips em vez de `overflow-x-auto` puro.
- **Ordem dos menus**: chips em `GRUPOS_FILTRO` (o comentário acima dele explica a ordem), abas em `TABS`, seções em `SECTIONS`.
- **Campos tirados do texto da fonte** (`src/fontes/opengta6.js`: `quandoDe`, `maiorValorDe`, `referenciaDe`, `etiquetasDe`):
  onde e como pegar os veículos, quando os eventos aparecem, recompensa e referência; viram filtros finos em `opcoesRefino`.
  `npm run auditar-dados` (`--json=arquivo.json` para o relatório completo) mostra a cobertura e o que está vago na fonte.
- **Veículos (3.11)**: `guiaVeiculoDe` em `src/fontes/guias.js` dá o mesmo guia aos veículos, com o método de obtenção no
  `tipoAtivacao` (rua, garagem, escondido, container, recompensa, spawn, encomenda, etapas…), `variante` e `raridade`
  (`secreto` ou `raro`, com os motivos). O conversor põe as etiquetas `raro` + `secreto`/`variante-rara`; o app desenha o anel roxo/dourado
  (`raridadeDoPin`, `.mp-secreto`/`.mp-raro`), o chip "Carros raros e escondidos" (`verRaros`) e a lista `ListaCarrosRaros` (Veículos › Raros).
- **Ficha do jogo e "conferido no jogo" (3.12)**: `src/dados/conferido-no-jogo.js` guarda o que foi visto no próprio jogo.
  `FICHAS_DO_JOGO` (por modelo do catálogo: acesso/ferramenta, segurança, rastreador, valor de venda, registro, quem conferiu e quando)
  aparece no cartão "Ficha do jogo" de todos os pins daquele carro e no catálogo (`FichaDoJogoCard`, `fichaDoJogoDe`); campo que o
  catálogo já tem não é trocado. `CORRECOES_DE_PINS` (por id do pin) troca o nome de um pin que a base marcou errado e o painel avisa
  "Corrigido no jogo" — fica fora dos dados gerados, então o robô não desfaz. Para acrescentar: mande a foto da tela do jogo e copie uma
  entrada.
- **Contador de acessos (3.11)**: `public/contador.php` (vai no zip do site) guarda o total em `contador-dados/visitas.json`, criado na
  primeira visita (não vem no zip, então subir uma versão nova não zera; não apague essa pasta). Começa em 200. O app (`useVisitas`,
  regra em `src/visitas.js`) pede "somar" toda vez que o mapa abre, F5 incluído (3.22.2); robôs não contam, e o servidor ignora o
  mesmo aparelho repetido no mesmo segundo ou acima de 120 por hora. Para conferir depois de subir:
  abra `https://SEU-SITE/mapa-gta6/contador.php?acao=ler` — deve aparecer `{"total":200}` (ou mais). Se aparecer o código do arquivo
  ou ele baixar, a hospedagem não roda PHP e o contador fica escondido (nunca mostra número inventado).
- **Base compacta** (`src/fontes/compactar.js`): o `opengta6.json` guarda uma vez só, no cabeçalho `padrao`, o que se repete em
  todos os pontos; o site e os scripts expandem de volta ao ler (arquivos antigos, sem `padrao`, continuam valendo).
- **Perto daqui e Próximo** (`faltandoPerto`): na ficha, o que falta em volta do ponto (raio `RAIO_PERTO`) e, depois de marcar,
  o botão Próximo (tecla N) para o que falta da mesma camada mais perto dali.
- **Ficha do pin**: foto real do lugar quando a base tem (capturas do jogo, com crédito); sem foto, a ficha diz "Ainda sem foto real" e pede uma
  (nunca imagem inventada). Atalhos para as partes (Resumo, Passo a passo, Ficha, Requisitos, Notas), **guia de interação dos easter eggs
  e eventos** (`GuiaInteracaoView`: subtítulo com o tipo, selos de horário/clima/missão/dinheiro, passos numerados, desfecho, recompensa,
  referência explicada, alertas, série e "a fonte ainda não diz"), e as ações **Marcar como visitado** e **Rota até aqui**.
- **Guia de interação (3.10)**: esquema único para easter eggs e eventos em `src/fontes/guias.js` (gerado do texto da fonte, frase a frase,
  pelo dicionário de tradução) + `src/dados/guias-curadas.js` (revisados à mão, campo a campo). Campos: `tipoAtivacao` (passivo,
  interacao, horario-clima, etapas, encontro, pistas), `prerequisitos` (horario, clima, missao, personagem, itens, outros), `etapas`,
  `recompensaOuReferencia`, `alertas`, `dicas`, `faltaSaber`, `cadeia` (série) e `ligados` (itens que são recompensa).
  `npm run exportar-guias` grava as listas completas (`exportacao/easter-eggs.json` e `exportacao/eventos-aleatorios.json`) com os
  nomes de campo do portal: `tipo_ativacao`, `prerequisitos`, `etapas`, `recompensa_ou_referencia`, `alertas`.
- **Easter eggs completos (3.13)**: os 71 revisados à mão em `src/dados/easter-eggs.js`, com `temas` (11 temas, o 1º é o principal),
  `naFoto` (o que aparece na captura da base), `contexto` (o filme, a lenda ou o lugar real por trás), `acesso` (como chegar) e `adulto`
  (+18: aviso e foto borrada). O conversor completa `local` (área e lugar com nome colado ou perto, com a inspiração real do lugar, pelos
  lugares e marcos da Open GTA 6 Map) e os títulos dos `ligados`. Na ficha: Onde fica, Na foto, Por trás do segredo, No mesmo lugar e
  Outros segredos por perto; na aba Easter eggs, a lista **Por tema**.
- **Onde fica em tudo (3.14)**: eventos e veículos também ganham `local` e, na ficha, "Onde fica" e "No mesmo lugar" (`SobreOPonto`).
  Cada easter egg tem página própria em `guia/easter-eggs/<nome>/` (gerada por `scripts/gerar-paginas.mjs`, com o índice por tema), e
  cada tema da lista tem o botão de rota de coleta.
- **Site mais leve e carros raros (3.15)**: o conversor (`src/fontes/opengta6.js`, com os guias revisados) entra por `import()` só quando
  o site não tem `public/data/fontes/opengta6.json`; o crédito da base fica em `src/fontes/opengta6-fonte.js` e os temas dos easter eggs em
  `src/dados/temas-easter.js`. `public/.htaccess` liga compressão e cache (Apache/LiteSpeed; apague se a hospedagem der erro 500). Cada
  carro raro tem página em `guia/carros-raros/<nome>/`, com a ficha do jogo.
- **Eu sei como faz, eventos e acessos por dia (3.16)**:
  - as janelas pouco usadas (ajuda, salvar com código, dados, editor de pontos, progresso, salvar em arquivo, Pix, novidades, reportar e a do "Eu sei como faz")
    moram em `src/telas/janelas.tsx` e entram por `React.lazy` (o pedaço vem em segundo plano depois que o mapa abre; sem internet, a
    janela mostra "Recarregar" em vez de quebrar a tela);
  - **"Eu sei como faz"**: onde a ficha diz "a fonte ainda não diz", o botão abre a janela de dica (`ContribuirModal`), que copia o texto
    pronto e abre o Instagram para mandar por mensagem (desde a 3.17, sem login nem moderação no site);
  - **páginas dos eventos** em `guia/eventos/<nome>/`: séries numa página só (Mistério dos OVNIs, Skunk Ape…) e eventos com recompensa,
    referência ou revisados à mão (o mesmo evento em vários lugares divide uma página);
  - **acessos por dia**: o `contador.php` também soma por dia (horário de Brasília, até 400 dias; `?acao=dias`) e a página
    `estatisticas.html` (sem link no mapa, fora do Google) mostra o gráfico.
- **Busca e novos (3.18)**: a busca (`src/busca.js`) aceita palavras em qualquer ordem, plural, acento, ~50 grupos de apelidos
  (OVNI/UFO, pé grande/bigfoot/Skunk Ape, Miami/Vice City…) e, se nada bater, a palavra parecida que existe no mapa (1 letra; 2 nas longas).
  Os apelidos ficam em `APELIDOS`: para incluir um, ponha o grupo já sem acento. Os pontos novos (`src/novos.js`) ficam marcados por 7 dias
  (aviso na abertura, chip **Novos** com a lista e "Já vi todos", selo na ficha), só no aparelho.
- **Salvar com código (3.17)**: sem cadastro, sem e-mail e sem configuração. O botão **Salvar** (a nuvem no topo) cria um código de 16 letras e
  números (sem 0, O, 1, I e L; `src/codigo-salvo.js`) e o progresso vai para o `public/progresso.php` do próprio site, que guarda cada código em
  `progresso-dados/<sha256 do código>.json` (a pasta é criada sozinha e fechada para a web; não vem no zip, então não apague ao subir uma versão
  nova). Em outro aparelho: **Salvar › Já tenho um código**, ou o link/QR (`#codigo=…`), que pergunta antes de usar. O progresso junta sem perder
  nada e grava sozinho a cada mudança (`useCodigoSync`). Limites: 300 KB por código, 120 pedidos por hora do mesmo endereço (resumo do IP que
  troca a cada hora), teto de 50 mil códigos. Sem PHP, a janela avisa e oferece o arquivo.
- **Ferramentas no dock** (com o mapa limpo, a rota e o "Estou aqui" usam os itens importantes):
  - **Rota de coleta**: o caminho mais curto entre o que falta (vizinho mais próximo + 2-opt, 10, 20 ou 30 paradas), desenhado no mapa e
    listado em ordem. Em linha reta, não segue as ruas.
  - **Estou aqui**: você toca onde está no jogo e vê os 12 itens que faltam mais perto, com a direção (a nordeste, a sul…).
  - **Achei aqui**: achou um item que ainda não tem local? Marca no mapa: entra no progresso, vira marcador seu e vai para a comunidade
    conferir pelo mesmo canal do "Reportar problema" (o texto é copiado para mandar por mensagem; com `REPORT_ENDPOINT`, vai direto).
  - **Comparar com amigo**: o link leva a lista do que você achou (compactada, dentro do próprio endereço `#amigo=…`, sem servidor). Quem abre vê
    o que só um ou só o outro achou e pode mostrar no mapa só o que o amigo achou.
  - **Segunda tela**: a tela fica acesa (Wake Lock, quando o navegador deixa), o painel fecha e os pins ficam maiores.
- **Fichas tiradas das descrições** (`fichaDe` em `src/fontes/opengta6.js`): o que cada loja vende ("sapatos sociais, botas, sandálias"),
  estilo da loja ou do estúdio de tatuagem, faixa de preço; nos roubos, quanto rende, tipo (cofre-forte ou caixa do balcão), nível de segurança,
  gangue e o que precisa (bloqueador de tinta). Nada é inventado: só o que a descrição diz.
- **Animais no mapa**: as áreas de caça dizem quais espécies vivem nelas; cada espécie vira um pin em "Animais de caça" e, ao abrir, o mapa mostra
  todas as áreas dela. Os animais únicos (cervo lendário, jacaré albino, crocodilo mutante…) têm ponto próprio, com valor e comprador quando a
  fonte diz. Aves, pets e vida marinha ficam no contador até alguma base publicar onde estão.
- **Veículos por tipo**: chips de tipo (e "Valem a pena": os que têm versão especial, encomenda ou peça do Wyman no mapa) e cartões com foto.
- **Ficha completa em cada pin**: fotos com tela cheia, destaques, campos por categoria (veículos com rastreador, venda, registro e desempenho) e o que falta preencher.
- **Catálogo com 329 veículos** (aba Veículos) e **ficha completa em cada pin**: fotos com tela cheia, destaques, campos por categoria e o que falta preencher.
- **Totais do jogo**: 125 subcategorias com o total de itens do jogo (6.922 ao todo; os de colecionáveis conferidos com o GTA Wiki) e contador X/Y; o que ainda não tem local vira um contador "+N ainda sem local" com +1/−1.
- **Missões reais**: as 93 missões principais (por capítulo, com quem passa cada uma) e 71 secundárias (Strangers & Freaks), com nome, marcáveis.
- **Os 55 troféus oficiais** em português na página do guia (`/guia/trofeus/`); a aba Platina saiu do mapa.
- **Fichas dos veículos** (fabricante, lugares, carroceria, preço) lidas do GTA Wiki por script.
- **Tradução**: nomes e descrições das bases abertas em português, por um dicionário feito à mão (`public/data/traducoes/opengta6-pt.json`); a busca também acha pelo nome original em inglês.
- **Páginas do guia para o Google** (`/guia/…`, uma por categoria, troféus e veículos) e sitemap completo, gerados no build.
- **Fotos de 287 veículos** já ligadas no catálogo (`public/imagens/veiculos/`, WebP).
- **Pontos automáticos de três bases abertas**: gtadb.org (926 pontos embutidos: prédios, serviços, 91 lugares para assaltar), Open GTA 6 Map
  (colecionáveis, cofres, caixas amarelas, saltos, eventos…) e os pins do mapa do GTA Wiki (início de 28 missões secundárias, 23 lojas de armas,
  5 pôsteres de playlist…), atualizados todo dia por um GitHub Action, sem cadastro manual.
- Progresso salvo no navegador, notas, marcadores pessoais, progresso exportável (JSON) para levar a outro aparelho.
- **Modo editor**: clique no mapa para criar, edite/mova/exclua, troque o mapa-base por uma imagem sua e exporte `markers.json`.
- Mapa fluido com milhares de pins, também no celular: agrupamento até perto do chão + janela de pins (só os da área em volta da vista viram elementos).
- Opcional: **salvar com código** (sem cadastro) e sincronização entre aparelhos, no próprio servidor do site (PHP).
- SEO (Open Graph, sitemap, robots), PWA com modo offline, página de privacidade (LGPD) e aviso de fã.

## Bancos de informação

Cada tipo de informação mora num lugar só, para dar para atualizar sem mexer no resto:

| Banco | Onde fica | O que guarda |
|---|---|---|
| Pinos (`pinsDatabase`) | `public/data/` (markers.json, fontes/*.json) e os conversores em `src/fontes/` e `scripts/` | cada ponto: id, tipo (subcategoria), posição, ficha, fotos, fonte. O Action atualiza as bases abertas todo dia. |
| Tipos de pin (`pinTypesConfig`) | `src/dados/tipos-de-pin.tsx` | o desenho de cada tipo, qual camada usa qual desenho e a legenda |
| Guias de interação (`easterEggsGuides` + eventos) | `src/fontes/guias.js` (automático), `src/dados/guias-curadas.js` e `src/dados/easter-eggs.js` (revisados à mão) | tipo de ativação, pré-requisitos, passo a passo, desfecho/recompensa/referência e alertas de cada easter egg e evento, pelo id do pin |
| Regiões (`regionsDatabase`) | `src/dados/regioes.ts` | os condados: nome, contorno, onde fica o rótulo e o cenário |

Todo easter egg e evento novo das bases já ganha um guia automático no robô de dados. Para revisar um à mão, acrescente uma entrada em
`guias-curadas.js` com o id do pin (o teste confere se o pin existe): `etapas` troca a lista inteira, os outros campos valem chave a chave
e `null` apaga o que o automático pôs. Só entra o que a fonte diz; o que ninguém sabe ainda fica em "a fonte ainda não diz".

## Rodar no computador

Precisa do Node.js 20.19 ou mais novo.

```bash
npm install
cp .env.example .env      # ajuste VITE_SITE_URL; o resto é opcional
npm run dev               # http://localhost:5173
npm run build             # gera a pasta dist/ (app + páginas do guia + sitemap)
npm run typecheck         # checagem de tipos
npm test                  # testes dos leitores do wiki e da tradução (sem dependências)
```

## Publicar no seu site

O site é publicado à mão, na pasta `mapa-gta6` do onzeinicial.com.br.

- **Jeito recomendado (zip pronto no GitHub):** a ação `.github/workflows/gerar-site.yml` monta o site completo, com todas as versões
  e os dados do dia, e deixa o zip na release **site-pronto** do repositório
  (`https://github.com/<usuário>/<repositório>/releases/tag/site-pronto`). Ela roda sozinha depois do robô de dados (todo dia),
  a cada envio para a `main` e quando você clica em *Actions › Gerar site › Run workflow*. Baixe o `o-corre-vX.Y.Z-dados-AAAA-MM-DD-site.zip`
  (ou o `o-corre-site.zip`, mesmo arquivo com endereço fixo; a versão só muda com funções novas, a data dos dados muda todo dia), extraia e suba **o conteúdo** para a pasta `mapa-gta6`.
  O endereço do site vem da variável `SITE_URL` (*Settings › Secrets and variables › Actions › Variables*); sem ela, usa
  `https://www.onzeinicial.com.br/mapa-gta6`. Não apague as pastas `contador-dados` e `progresso-dados` do servidor.
- **Zip da entrega:** o `o-corre-vX.Y.Z-site.zip` que vem junto de cada versão também serve (extraia e suba o conteúdo),
  mas leva os dados do dia em que foi montado; o da release site-pronto está sempre com os dados mais novos.
- **Gerando você mesmo:** crie uma vez o arquivo `.env` com `VITE_SITE_URL=https://www.onzeinicial.com.br/mapa-gta6`,
  rode `npm run build` e suba o conteúdo da pasta `dist/`. Os caminhos funcionam dentro de uma subpasta.
- Depois de subir, confira o número da versão no rodapé do painel do mapa.

## Cadastrar os dados reais

1. Abra o site e ligue **Ferramentas › Modo editor** no painel lateral.
2. Clique no mapa para criar cada ponto; use **Editar / Mover / Excluir** no painel do pin.
3. Em **Dados e mapa-base › Baixar markers.json**, salve o arquivo e coloque em `public/data/markers.json`.
4. Rode `npm run validar-dados` e publique. Todos os visitantes passam a ver os dados novos.

Regras importantes:

- O `id` de cada marcação é a chave do progresso dos jogadores: **nunca troque nem reutilize um id**.
- Use `"status": "verificado"` para pontos conferidos no jogo e `"nao-verificado"` para os demais.
- A edição fica guardada só no seu navegador até você exportar. Para trabalhar em equipe, troquem o JSON (ou usem um repositório).

## Ficha completa de cada pin

Ao clicar num pin, o painel mostra:

- **Fotos** com galeria, miniaturas e tela cheia (setas do teclado, arrastar no celular), legenda e crédito de cada foto.
- **Faixa de destaques** com os números principais da categoria (em veículos: rastreador, valor de venda, custo de registro e raridade).
- **Ficha por categoria**: cada uma das 24 categorias tem o seu modelo. Veículos seguem o que o jogo mostra: fabricante, classe, estilo,
  era, oficina especialista, lugares; desempenho de 0 a 10 (velocidade, aceleração, asfalto, fora de estrada, resistência); dados do scanner
  WAiNK (rastreador sem/padrão/avançado, segurança, ferramenta para entrar, valor de venda, custo de registro, quem compra, lista do Randy);
  onde aparece, raridade, preço de compra, se é personalizável e quando libera.
- **O que falta**: contador de campos preenchidos e a lista do que ainda não se sabe, com atalho para o jogador enviar o dado.
- **Fonte** e **data da última atualização**.

Como cadastrar: ligue o **Modo editor**, clique no mapa (ou em **Editar** num pin). O formulário mostra os campos da ficha da categoria
escolhida e a área de **Fotos**: envie as imagens (são reduzidas para até 1600 px em WebP e ficam no navegador) ou informe um caminho/link.
Para publicar, em **Dados e mapa-base** baixe o `markers.json` e o pacote **fotos (.zip)**; descompacte o .zip dentro de `public/`.
`npm run validar-dados` avisa se alguma foto citada não existe em `public/`.

O arquivo `modelo-markers.json` (enviado à parte) traz a lista de campos aceitos por categoria (`camposDaFicha`) e um item de exemplo completo.
Preencha só o que foi conferido no jogo: campo vazio não aparece para quem joga.

## Catálogo de veículos

A aba **Veículos** abre o **catálogo** com os 329 veículos do jogo (136 novos no GTA VI), em 17 classes, com busca, filtro por classe,
novos/retornos e "faltam". Veículos não têm local fixo (aparecem no trânsito), então ficam no catálogo e não no mapa; cada um abre o
mesmo painel com a ficha completa. O botão "Marcar como já dirigi" guarda o progresso da garagem.

- A lista base (nome, variante/ano, classe) está em `src/veiculos-base.ts`, gerada por `scripts/gerar_veiculos.py` a partir do GTA Wiki.
- Preço, registro, rastreador, desempenho e fotos entram pelo **Modo editor** (Editar no painel do veículo; "Adicionar veículo que falta" no catálogo).
- Publique em **Dados e mapa-base › Catálogo de veículos › Baixar veiculos.json** e coloque em `public/data/veiculos.json`.
  Se o arquivo existir, ele substitui a lista base para todos.
- Link direto: `#v-banshee`, `#v-mamba-gt-1964` etc. (o id é fixo: é a chave do progresso).

## Missões e troféus (GTA Wiki)

Tudo automático, sem cadastro manual: `scripts/importar-wiki.mjs` lê duas páginas do [GTA Wiki](https://gta.wiki) pela API oficial
([Missions in GTA VI](https://gta.wiki/w/Missions_in_GTA_VI) e [Achievements and Trophies in GTA VI](https://gta.wiki/w/Achievements_and_Trophies_in_GTA_VI))
e gera `src/wiki-base.ts`. O GitHub Action roda isso todo dia; à mão: `npm run importar-wiki`.

- **Missões principais (93)** e **secundárias (71)** viram itens com nome dentro de História, agrupados por capítulo (principais) ou por quem
  passa a missão (secundárias), cada um marcável e com link para a página da missão no wiki. O filtro de capítulo da História vale para a lista.
  Ids fixos `#ms-gone-fishing`, `#ms-the-cartel-heist`… Se alguém cadastrar o ponto de início de uma missão com o mesmo nome, o item vira esse pin.
- **Missões no mapa:** o script também lê, na página de cada missão, o campo *Location* da caixa de informações (o item marcado "(start)",
  ou o primeiro) e, se não houver, a frase de abertura ("…arrives at Mandy's house"). Isso vai para a 6ª coluna de `MISSOES`
  (`"Gambit Bay|Mariana County"`). No mapa, a missão vira pin no lugar com esse nome que já existe nas bases (mesmo id `ms-…`,
  então o progresso salvo continua valendo). Quando o lugar exato ainda não está em nenhuma base, o pin fica no próximo nome da lista
  (bairro, cidade, condado) e a ficha avisa: **"Local aproximado: o pin marca X"**, com a etiqueta `local-aproximado`.
  Missão sem local no wiki continua na lista, sem pin, e vira pin sozinha quando o wiki informar.
- **Troféus (55, 1000 G)** na aba Platina, com grau, gamerscore e o requisito em português. Regras que avançam sozinhas:
  missões ("Conclua Gone Fishing", capítulos, missão final, séries de Andy/Kenton/Billy/Randy/Tyrone, 8 séries de estranhos),
  colecionáveis e atividades (250 manobras, meditação, estande de tiro, drones, 20 corridas, 3 séries de cartas, 100 WAiNK, 5 cofres de banco,
  carro-forte, garagens, 100 veículos no catálogo) e 100%. Os outros 23 (secretos, de façanha) você marca à mão.
  O botão **Próxima missão** abre a primeira missão que falta do troféu.
- Troféu novo que apareça no wiki entra sozinho: "Complete <missão>." e "Complete Chapter N." viram regra automática.
- **Só fatos:** nomes, capítulo, contato, grau e requisito curto. Os resumos das missões escritos pelos editores do wiki ficam de fora.
- **Proteção:** leitura bem menor que a anterior (página vandalizada, fora do ar) não substitui o arquivo; se o wiki recusar o acesso (403),
  o script avisa e não tenta contornar. Opcional: variável `CONTATO_WIKI` no GitHub (Settings › Secrets and variables › Actions › Variables)
  com um contato seu, que vai na identificação das leituras, como o wiki recomenda.

## Fichas dos veículos (GTA Wiki)

`npm run fichas-veiculos` (o Action também roda todo dia) lê a infobox de cada veículo no wiki e preenche em `public/data/veiculos.json`
o que vale para o GTA VI: **fabricante, lugares, carroceria e era**, e o **preço de compra** quando a página marca o preço do GTA VI.
Campo que já tem valor (do editor ou seu) não é trocado (`--forcar-fichas` troca). Valores marcados como do GTA Online ficam de fora,
e o **desempenho** também (o wiki só tem números do GTA Online/GTA V; entram pelo editor quando alguém medir no GTA VI).

## Tradução (nomes e descrições)

As bases abertas escrevem em inglês. Tudo o que a Open GTA 6 Map traz foi traduzido à mão e guardado num dicionário:
`public/data/traducoes/opengta6-pt.json`, com duas partes:

- `frases`: cada frase das descrições, em inglês → português (frase com tradução vazia = foi juntada na anterior, ex.: "B.A.M." / "flag.").
- `nomes`: nomes descritivos ("Swamp Monster" → "Monstro do pântano", "Hotspot - Cobia" → "Ponto de pesca: bijupirá").
  Nomes próprios (lojas, bares, veículos, lugares do jogo) ficam como no jogo.

O conversor (`src/fontes/opengta6.js`) usa o dicionário primeiro. Nome que não está lá passa por regras (cartas, cestas, pontes,
estações, cofres, caixas amarelas…: a parte genérica vira português e o nome próprio fica). Descrição só sai em português quando
**todas** as frases estão no dicionário; senão fica o original com "(texto da fonte, em inglês)" e o botão **Traduzir para português**.
O nome original fica guardado no pin (`tituloOriginal`): aparece como "Na fonte: …" no painel e a busca também acha por ele
("Jimmy the Drunk" acha "Jimmy, o bêbado").

**Quando a fonte ganha texto novo** (o Action avisa no log: "N ainda em inglês"):

```bash
npm run importar-fontes        # baixa a base (fica em .cache/)
npm run frases-novas           # gera .cache/traduzir.tsv com o que falta (tipo, inglês, tradução vazia)
# preencha a 3ª coluna do .cache/traduzir.tsv (nome próprio: deixe vazio)
npm run frases-novas -- --juntar=.cache/traduzir.tsv
git add public/data/traducoes && git commit -m "Traduções novas" && git push
```

Para corrigir uma tradução, edite o dicionário direto (é JSON comum). O Action usa o arquivo novo na próxima atualização
(ou rode **Run workflow** em "Atualizar dados das bases abertas").

## Catálogo ↔ mapa

Os pins de veículos (especiais, encomendas do Moses/Randy/Wyman, peças dos carros do Wyman, "onde achar") são ligados ao modelo do
catálogo pelo nome original ("Annis '95 Hellion" → Hellion (1995); "Bravado Driveshaft Banshee" → Banshee). Na ficha do catálogo
aparece **Onde achar no mapa** (até 12 locais, cada um abre o pin); no pin aparece **Ficha no catálogo**, com a foto e a classe.

**Clicou, o mapa mostra.** Abrir um veículo do catálogo leva o mapa até os pins dele (um pin: voa até ele; vários: enquadra todos).
Veículo sem pin próprio mostra **onde costuma aparecer**, pelo tipo, usando lugares que já estão no mapa (função `ondeProcurar`):
viaturas → delegacias, ambulâncias → hospitais, bombeiros → quartéis, trens → estações, veículos de aeroporto → aeroportos,
ônibus → pontos de ônibus, salva-vidas → praias, reboque de barco ou jet ski → marinas, barcos → marinas, aeronaves → aeroportos e helipontos.
A ficha diz que não é um ponto exato do veículo. Carro comum de trânsito não tem lugar fixo: a ficha diz isso e o mapa não se move.

**Peixes:** cada espécie tem o seu ponto de pesca no Open GTA 6 Map ("Hotspot - Cobia"). A espécie vira pin ali, na camada Peixes
(`#peixe-cobia`), além do pin em Locais de pesca.

## Páginas do guia (SEO)

O `npm run build` roda `scripts/gerar-paginas.mjs` depois do Vite e gera páginas HTML leves, sem JavaScript, que o Google lê inteiras:

- `/guia/` (índice), `/guia/<categoria>/` (24 páginas: totais do jogo, cada ponto com local e as missões com nome),
  `/guia/trofeus/` (os 55, em português) e `/guia/catalogo-de-veiculos/` (os 329, com a ficha).
- Cada item tem link que abre o mapa direto no ponto (`/#id`). O painel lateral do mapa tem o link **Guia em listas**.
- O `sitemap.xml` passa a listar todas essas páginas. Os links canônicos usam `VITE_SITE_URL` (o `.env` com o endereço do seu site).
- As páginas usam os mesmos dados do app (o script empacota o `src/App.tsx` com o esbuild do Vite) e as bases de `public/data/fontes`.

## Verificação automática (CI)

`.github/workflows/verificar.yml` roda a cada envio e pull request: instala, checa os tipos (`npm run typecheck`), confere os dados,
roda os testes (`npm test`) e faz o build completo, conferindo se as páginas do guia e o sitemap saíram. Se algo quebrar, o GitHub avisa
antes de ir para o ar.

`.github/workflows/gerar-site.yml` monta o site completo e publica o zip na release **site-pronto** (veja "Publicar no seu site").
Se o zip daquele commit já existe, ela não faz nada; pelo *Run workflow* monta de novo mesmo assim.

## Desempenho no celular

Medido com tela de 390 px e CPU 4× mais lenta (emulação), com ~4.400 pins (gtadb + Open GTA 6 Map): mapa em ~2 s e 56–60 quadros por
segundo ao arrastar em todos os níveis de zoom (49–59 com CPU 6× mais lenta). Duas coisas garantem isso:

- **Agrupamento até mais perto do chão** quando há mais de 1.500 pins (antes, perto de Vice City o mapa punha ~3.600 pins na página de uma vez
  e caía para 19 quadros/s).
- **Janela de pins:** sem agrupamento, só os pins de uma área de 2×2 telas em volta da vista viram elementos; a janela anda quando a vista chega
  perto da borda, em baixa prioridade.

## Terceira base: gta6maps.io (não entrou)

O site gta6maps.io diz publicar seus 798 pontos sob CC BY 4.0, mas não achei o link do arquivo (GitHub/Zenodo) para baixar de forma
automática, e os ids dos pontos (`lm-l2872`…) são os do próprio gtadb, que já entra inteiro aqui. Somaria quase nada além de duplicatas.
Se o arquivo aparecer, o caminho é o mesmo da Open GTA 6 Map: um conversor em `src/fontes/` e uma entrada em `scripts/importar-fontes.mjs`.

## Prédios, serviços e roubos (gtadb)

O mapa traz 926 pontos tirados do [gtadb.org](https://gtadb.org) (o mapa colaborativo da comunidade, licença **CC BY 4.0**):

| O quê | Onde fica no mapa | Quantos |
|---|---|---|
| Lugares para assaltar | Crime & Dinheiro › Roubos rápidos | 91 (43 lojas de conveniência e postos, 17 lanchonetes, 5 lojas de bebidas, 10 casas de penhor, 7 joalherias, 9 agências) |
| Serviços e curiosidades | Postos, oficinas, Pay 'n' Spray, lojas de roupa, salões, tatuagem, armas, boates, hospitais, delegacias, bares, restaurantes, marcos e curiosidades | 158 |
| Transporte | Pontos de ônibus e estações de trem/metrô, marinas e campos de pouso | 75 |
| Prédios e endereços | Mapa de Leonida › Prédios e endereços (começa **oculto**: ligue na barra lateral) | 534 |
| Natureza | Rios, lagos, morros, baías | 68 |

- Cada pin traz **endereço no jogo**, **inspiração na vida real** (só o nome do lugar e a cidade, sem número de rua: casas particulares nunca
  aparecem com endereço) e se **dá para entrar**.
- Os pins de **roubo** trazem a faixa típica de cada tipo de assalto publicada em guias de jogadores (por exemplo, casa de penhor
  $1.000 a $12.000, joalheria $10.000 a $25.000, agência $5.000 a $20.000, banco com caixa-forte até $205.000), o que se leva, onde vender,
  quando libera e o passo a passo. Todos entram como **não verificado**: o próprio jogo mostra no mapa quanto cada assalto pode render,
  então confira e corrija pelo editor.
- Pontos em subcategorias **com total do jogo** (postos, ônibus, hospitais, roubos…) contam para os 100%. Os de subcategorias **sem total**
  (Prédios e endereços, natureza, restaurantes) são **pontos de consulta**: dá para marcar como visitado, mas não contam.
- O que falta no gtadb (lojas de empréstimo, bancos grandes, operações de gangues…) vem da outra base aberta (veja abaixo).
- Atualização: automática (GitHub Action). Para rodar na mão: `npm run importar-fontes -- --gtadb` (precisa de Python 3 para o gtadb).

## Bases abertas: os pontos chegam sozinhos

Nada de cadastro manual. O site junta, por cima dos seus dados, os pontos de bases abertas com licença que permite usar:

| Base | Licença | O que traz | Como entra |
|---|---|---|---|
| [gtadb.org](https://gtadb.org) | CC BY 4.0 | prédios, endereços, serviços, lugares para assaltar | embutido em `src/gtadb-base.ts` |
| [Open GTA 6 Map](https://github.com/fbritoferreira/gta6) (fbritoferreira) | CC BY 4.0 | colecionáveis, cofres (com código), caixas amarelas, contêineres SCOOP, saltos, pontes, eventos, armas, bancos com valor por agência, lojas, transporte… | `public/data/fontes/opengta6.json` |
| [Open GTA 6 Map](https://github.com/fbritoferreira/gta6) (bairros e ruas) | CC BY 4.0 | contornos dos bairros (o "onde fica" e a busca por bairro) e as ruas, montadas como grafo para a rota de coleta | `src/bairros-base.ts` e `public/data/ruas.json` |
| [GTA Wiki](https://gta.wiki) e colaboradores | CC BY-NC-SA 3.0 | pins que o próprio wiki marca nas páginas (`{{LeonidaDayMap}}`): início das missões secundárias, lojas de armas, pôsteres de playlist, onde achar veículos, quartéis, delegacias, hospitais… | `public/data/fontes/gtawiki.json` |

**Atualização automática (configure uma vez):** suba o projeto para o GitHub e, em *Settings › Actions › General › Workflow permissions*,
marque **Read and write permissions**. O workflow `.github/workflows/atualizar-dados.yml` roda 4 vezes por dia (0h17, 6h17, 12h17 e 18h17, Brasília; o GTA Wiki só às 6h17): baixa as
bases, converte, confere e faz commit se algo mudou; logo depois a ação "Gerar site" deixa o zip completo na release site-pronto
(veja "Publicar no seu site"). Ele também roda quando um envio para a `main` mexe nos dados ou nos conversores (ex.: ao extrair o zip de uma
versão por cima), para os dados nunca ficarem mais velhos que os da fonte. Dá para rodar na hora em *Actions › Atualizar dados › Run workflow*.

- `npm run importar-fontes` faz a mesma coisa no seu computador (`--gtadb` inclui o gtadb; `--arquivo=locations.json --lugares=places.json` converte arquivos já baixados).
- `npm run importar-fontes -- --so-mapa` refaz só os bairros e as ruas (`--bairros=districts.json --ruas=roads.json` para arquivos já baixados).

**Aba Novidades (3.20.1):** o navegador guarda um resumo (hash curto) dos ids de pontos e veículos já vistos (`src/novos.js`).
O que aparece de novo vai para a aba Novidades: o mapa mostra só aquilo, abrir a ficha tira da aba, "Já vi todas" limpa e, sem abrir,
sai em 30 dias. Nada sai do aparelho.

**O que mais o robô traz sozinho (3.20):**
- **Fotos do jogo do gtadb:** quando o gtadb publica a captura de um lugar (`map/photos/6/<chave>,ig.jpg` no GitHub dele, que
  convida a usar), o pin ganha a aba "Foto do jogo", com crédito à Rockstar via gtadb. A foto da vida real fica de fora.
- **Veículos novos:** veículo que entra na lista do GTA Wiki e ainda não está no catálogo vira item do catálogo (nome, variante,
  classe, novo ou de volta), e a ficha vem na mesma rodada (`scripts/lib/veiculos-novos.mjs`). Mais de 40 de uma vez fica para
  conferir (tabela do wiki mudou de formato). Foto do veículo não entra sozinha (é da Rockstar).
- **Fotos dos veículos:** veículo sem foto ganha a imagem da galeria do GTA Wiki (`--fotos-faltando`, uma vez por dia): só quando a
  galeria liga a imagem à página do veículo, no máximo 60 por vez, com o crédito em `public/imagens/veiculos/creditos.json`.
- **Prédios sem nome com foto (3.21):** do gtadb entram também os prédios sem nome que têm captura no jogo e que interessam (dá para
  entrar, lojas, hotéis, lazer, prédios públicos). A foto da vida real do gtadb fica de fora (muitas são do Google Street View).
- **Pins do wiki sem regra:** página nova do wiki que marca pontos e que o robô ainda não conhece entra em "Outros pontos das bases",
  com o nome e o link da página (só marcação de região fica de fora). O mesmo já valia para tipos novos da Open GTA 6 Map.
- **O que falta classificar** (tipos novos, páginas sem regra, frases em inglês) aparece nas notas da release site-pronto
  (`scripts/notas-robo.mjs`): é a lista do que vale pedir uma regra ou tradução.

**O que mudou nos dados (3.19):** depois de baixar tudo, o robô roda `scripts/resumir-mudancas.mjs`. Ele compara os pontos, missões,
troféus e veículos com o que viu da última vez (`scripts/estado/pontos-vistos.json`, só códigos curtos dos ids) e grava os últimos 30
dias com mudança em `public/data/mudancas.json`. O mapa mostra isso em Novidades ("Dados do mapa"), a página guia/novidades também, a
mensagem do commit do robô diz o resumo ("Dados: +12 pontos, 3 saíram · +1 missão") e a release site-pronto conta a última mudança.
Fonte que falhou no dia não entra na conta (fica como estava), e leitura quebrada (metade dos pontos sumindo) não vira notícia.
Esses dois arquivos são do robô e **não vão no zip do projeto**: extrair uma versão nova por cima não apaga o histórico.

**Rota pelas ruas (3.19):** `scripts/lib/og-geo.mjs` converte as ruas do Open GTA 6 Map para o mapa do site e monta o grafo: cruzamento
sem ponto em comum vira esquina (menos rodovia, que costuma passar por cima), ponta solta a até ~30 m de outra rua se liga a ela e pedaço
que para a até ~85 m de outro ganha uma ligação. Fica cerca de 96% das ruas numa rede só. O app (`src/ruas.js`) só baixa o grafo na
primeira rota e acha o caminho mais curto (A*); trecho sem rua perto fica reto. A distância é aproximada (1 unidade do mapa ≈ 14,3 m).
- Sem o arquivo local (antes do primeiro Action), o site baixa a base direto da fonte e converte no navegador. Para desligar isso: `VITE_FONTES_REMOTAS=0`.
- **Sem duplicar:** mesmo lugar nas duas bases (mesma subcategoria, quase no mesmo ponto) vira um pin só, com as informações das duas.
  Ex.: a agência do gtadb que a outra base diz ter caixa-forte sobe para "Bancos com cofre-forte" e ganha o valor daquela agência.
  Cada pin absorve **no máximo um** ponto de cada base: três cursos de drone no mesmo lugar, numa base, continuam sendo três itens.
- **Lugares com nome** (`places.json` da Open GTA 6 Map: hotéis, prédios, ilhas, lagos, autódromos…): entram junto com os pontos.
  Fica de fora o lugar que a própria base já mostra nos pontos, o de nome só genérico ("Bridge", "Parking Lot", "Bus Stop") e as partes
  repetidas de um mesmo lugar. Lugar que outra base já tem com o mesmo nome perto (em qualquer subcategoria) não vira pin novo: o pin
  que já existe ganha a "inspiração na vida real".
- **Camadas vazias** (sem pin e sem total do jogo, ex.: OVNIs, Radares) não aparecem na lista lateral nem no guia; voltam sozinhas
  quando ganharem pontos (editor ou bases).
- **Nada inventado, nada jogado fora:** todo ponto da Open GTA 6 Map entra. Tipo que o conversor não reconhece vai para
  "Exploração › Outros pontos das bases" (e aparece no relatório do script); carta de série que ainda não existe no site vai para
  "Cartas de série a confirmar". Quando o nome do ponto diz o que ele é (Cocaine Flamingo, Luxury Watch, Book Swap, Message in a Bottle…),
  o nome vale mais que o tipo; depois vem o id da fonte (`easter-egg-…`, `random-event-…`, `luxury-watch-…`), que pega os easter eggs
  cujo nome não diz "Easter Egg". Ponto "other" de tipo desconhecido (ex.: peças dos carros do Wyman) não vira pacote escondido.
  Lojas de roupa seguem o estilo que a base escreve ("Style: Formal/Sportswear/Thrift/Souvenir"); equipamento de mergulho, óculos e
  chapéus para pegar vão para "Roupas para pegar"; "Trial"/"Stunt Run" são "Desafios de corrida"; Pay 'n' Spray sai dos receptadores.
  As regras estão em `src/fontes/opengta6.js`.
- **Editor:** ponto de base que você edita ou move vira seu (mesmo id, o progresso dos jogadores continua); ponto que você exclui
  fica escondido (lista `ocultos` no `markers.json`). O `markers.json` exportado leva só os pontos próprios.
- Nomes e descrições são traduzidos pelo dicionário (veja "Tradução (nomes e descrições)"). Tipos novos na fonte também têm regra: encomendas de veículos, peças do Wyman, laboratórios Kitty Litter, spawns de veículos e marcas No Flusher.
- Cada pin mostra a fonte na ficha, e o rodapé do mapa e a página de privacidade dão o crédito.
- **Procedência:** a Open GTA 6 Map publica os dados sob CC BY 4.0, mas não detalha como os pontos foram coletados (o mantenedor diz
  que um grupo reúne tudo num repositório privado). Se a licença dela mudar ou alguém contestar, desligue a base apagando
  `public/data/fontes/opengta6.json` e a entrada no `index.json`, e definindo `VITE_FONTES_REMOTAS=0`.

## Pins do mapa do GTA Wiki

Além das listas, o GTA Wiki marca pontos no mapa dentro das próprias páginas (`{{LeonidaDayMap|x:…, y:…}}`). O `scripts/importar-wiki.mjs`
lista pela API todas as páginas que usam esse mapa, lê os pontos e grava `public/data/fontes/gtawiki.json` (as coordenadas do wiki são as
mesmas do gtadb, então a conversão é a mesma). Só entram nome, posição e o link da página:

- **Missões secundárias:** o ponto de início vira o pin da missão, com o mesmo id do item da lista (`#ms-catch-a-bigger-fish`), então quem
  já tinha marcado continua marcado. Hoje: 28 das 71.
- **Lojas de armas** (23), **pôsteres de playlist** (5), garagens, quartéis de bombeiro, delegacias, clínicas, aeroportos, campos de golfe…
  pelo tipo que o wiki guarda (`category=gun_store`) ou pelo nome da página.
- **Onde achar veículos:** página de veículo com ponto no mapa vira "Onde achar: <veículo>".
- Páginas sem regra (cidades, bairros, polígonos) ficam de fora e aparecem no relatório. Os mapas interativos do wiki (`Map:…`) são cópia
  da Open GTA 6 Map e não entram, para não duplicar.
- O arquivo que vem no projeto é uma primeira leitura (57 pontos); o Action troca pelo conjunto completo. Para pular: `--sem-pins`.

## Totais do jogo e itens sem local

Cada subcategoria pode ter o **total de itens que existem no jogo** (campo `total` em `CATEGORIES`, no `src/App.tsx`). Hoje são 125
subcategorias com total, somando **6.922 itens** (cofres 306, caixas amarelas 585, eventos aleatórios 512, pontos de ônibus 287, cartas por série,
93 missões principais e 71 secundárias…). As missões vêm com nome (lista do GTA Wiki); as demais, numeradas.

- O contador de cada subcategoria, categoria e o progresso geral usam esse total (`X/306`), não só o que já está no mapa.
- **Ninguém inventa posição.** A diferença entre o total e os pins que já têm local vira **itens sem local**, numerados
  (`Cofre #1` … `Cofre #306`; em Casas de penhor, que já têm 10 no mapa, `Casa de penhor #11` … `#15`).
- Na barra lateral, abra a subcategoria pela setinha: aparece o contador **"+N ainda sem local nas bases · achei K"** com **+1 / −1**.
  Não há lista de números para clicar: um item sem posição não tem nada para mostrar no mapa. Os ids continuam `ck-cofre-142`
  (o progresso salvo e os links antigos `#ck-…` continuam valendo).
- Quando a posição real entra numa base aberta (ou no editor), a lista encolhe sozinha: sai o **último** número
  (marque sempre do menor para o maior e nada se perde).
- Os itens sem local não aparecem no mapa nem na busca, e não têm região (o "Por região" do progresso conta só os pins).
- Se uma subcategoria tiver mais pins do que o total (hoje só Aeroportos: 11 no mapa para 10 no jogo), o contador para no total.
- **Totais do GTA Wiki:** o script também lê as páginas de colecionáveis do wiki (`TOTAIS_WIKI` em `src/wiki-base.ts`) e esses números
  valem mais que os do site: Cocaine Flamingos 125 (100 bastam para os 100%), relógios de luxo 34, playlists 5 pôsteres, revistas, livros e
  quadrinhos 27 (quadrinhos entraram nessa), estilos de revista e tatuagens 45 (13 + 15 + 17), trocas de livros 7.
- **WAiNK:** o wiki fala em 100 escaneamentos; o site tem 109 divididos em 5 subcategorias e ficou como está até o wiki detalhar a divisão.
- "Cidades: 12" da lista não entrou: a subcategoria "Cidades e bairros" tem os 39 nomes do mapa oficial, que incluem bairros.

### Imagens dos veículos (script)

`npm run baixar-imagens-veiculos -- --contato=seu@email` baixa as imagens da galeria do GTA Wiki
([Vehicles in GTA VI/images](https://gta.wiki/w/Vehicles_in_GTA_VI/images)) para a pasta `imagens-veiculos/`, já com o nome
do id de cada veículo (`v-banshee.png`), mais `manifesto.json` (origem, quem enviou, crédito) e `relatorio.json` (o que ficou sem par
e quais veículos ainda não têm imagem no wiki). Usa só a API do wiki, uma requisição por vez, com pausa, e pede versões reduzidas.

- `--aplicar`: copia para `public/imagens/veiculos/` e liga as fotos em `public/data/veiculos.json` (cria o arquivo a partir da lista base,
  se ainda não existir). Fotos que você já tinha continuam na frente; a do wiki entra depois, com o crédito "Rockstar Games (via GTA Wiki)".
- `--largura=1280` (padrão), `--pausa=1500` ms, `--forcar` (baixa de novo), `--sem-webp`. Com `npm i -D sharp`, as imagens viram WebP.
- No fim, o script lista as ligações que valem conferir (feitas pelo nome ou com variante diferente).
- **Já vêm no projeto:** 287 fotos em `public/imagens/veiculos/` (WebP, até 1280 px, 19 MB) e ligadas em `public/data/veiculos.json`,
  com os créditos de cada arquivo em `public/imagens/veiculos/creditos.json`. 42 veículos ainda não têm imagem no wiki.
- **Direitos:** essas imagens são capturas e artes da Rockstar Games. O wiki as usa como uso justo (fair use); elas **não** estão sob a licença
  CC do texto do wiki. Use só com crédito, num site sem fins comerciais, e retire se o dono pedir. Com o tempo, troque por capturas suas.

## Mapa-base

Três camadas no canto superior direito:

- **Mapa detalhado** (padrão): blocos de 256 px do [gtadb.org](https://gtadb.org), níveis 0 a 6 (no nível 6, 0,5 m por pixel: dá para ver
  quarteirões, prédios e heliportos). Licença **CC BY 4.0**, crédito obrigatório "gtadb.org e colaboradores", que o app mostra no rodapé do mapa
  e em `privacidade.html`. Não remova o crédito.
- **Pôster oficial**: `public/mapa/leonida-oficial.webp` (recortado na moldura, 1755 × 2450 px).
- **Modo Neon**: filtro de cor por cima da camada disponível.

As coordenadas continuam nas unidades do pôster (largura 1000, altura 1396); os blocos foram alinhados a elas por correspondência de pontos.
Os condados (Vice City, Vice-Dale, Leonard, Kelly, Lummox e Mariana) têm limites aproximados.

De onde vêm os blocos:

- Sem configuração, do repositório público do gtadb no GitHub, num commit fixo (`raw.githubusercontent.com`). O gtadb pede para **não buscar
  mídia ao vivo do site gtadb.org**, e o app respeita isso.
- Para um site com muito acesso, hospede os blocos você mesmo: `node scripts/baixar-tiles.mjs` (usa git, só a pasta dos blocos), suba a pasta
  para um armazenamento de objetos (ex.: Cloudflare R2, que não cobra tráfego de saída) e defina `VITE_TILES_URL`, por exemplo
  `https://blocos.seu-dominio.com.br/{z}/{z},{y},{x}.jpg`. O nível 6 tem cerca de 23 mil arquivos; muitos hosts de site estático limitam a
  quantidade de arquivos por deploy, por isso o armazenamento de objetos é o caminho indicado. `--nivel-max=5` baixa menos.
- Se nenhum bloco carregar (sem rede, por exemplo), o app mostra o pôster sozinho e desativa a opção "Mapa detalhado".

Em **Dados e mapa-base › Enviar imagem** dá para testar outra imagem (nesse caso os blocos ficam desligados, porque não se alinham a ela);
o botão "Voltar ao mapa oficial" desfaz.

## Salvar com código (sem configuração)

O jogador toca em **Salvar** (a nuvem no topo) e **Criar meu código**: o mapa mostra um código como `K7QM-4XPA-9RTD-2HWE` e o QR.
Em outro aparelho, **Salvar › Já tenho um código** (ou lendo o QR) junta o progresso dos dois, sem perder nada; depois disso, cada mudança
grava sozinha e, ao voltar para a aba, o mapa busca o que mudou no outro aparelho. Não tem e-mail nem senha: quem tiver o código vê e muda
aquele progresso, e quem perder o código não tem como recuperar (a janela avisa para anotar). **Apagar do servidor** apaga o arquivo na hora.

Não precisa configurar nada: o `progresso.php` vai no zip do site e cria a pasta `progresso-dados` na primeira vez. Para conferir depois de
subir, crie um código no site; se a janela disser que o servidor não respondeu, a hospedagem não está rodando PHP (o contador também some).

Quem configurou o login da 3.16 pode apagar o `data/nuvem.json` do servidor e o projeto no Supabase: o site não usa mais.

## Estatísticas de acesso (opcional)

**Acessos por dia (3.16)**: abra `https://SEU-SITE/mapa-gta6/estatisticas.html`. A página não tem link no mapa e não
aparece no Google; mostra hoje, ontem, a média dos últimos 7 dias, o melhor dia e o gráfico de 7, 30 ou 90 dias. Os dias começam a contar
a partir da 3.16 (o total de antes continua). Quem souber o endereço vê os números: são só contagens do dia, sem nada sobre quem acessou.

Defina `VITE_PLAUSIBLE_DOMAIN` com o seu domínio para contar visitas sem cookies (plausible.io). Deixe vazio para não usar.

## Antes de divulgar

- [ ] Trocar as marcações de exemplo pelos dados reais (`npm run validar-dados`).
- [ ] Preencher nome e contato em `public/privacidade.html`.
- [ ] Definir `VITE_SITE_URL` (corrige canonical, Open Graph, sitemap e as páginas do guia).
- [ ] Ligar as permissões do Action (Read and write) e, se quiser, a variável `CONTATO_WIKI`.
- [ ] Testar o código: criar no computador, abrir no celular pelo QR, marcar um achado e conferir no outro.
- [ ] Se trocar o mapa-base: confirmar os direitos de uso da imagem.

## Estrutura

```
index.html                SEO, Open Graph, fontes
src/main.tsx              carrega os dados, registra o service worker
src/App.tsx               o app inteiro (tipos, catálogo, mapa, HUD, painéis, editor, salvar com código) + nota técnica no fim
src/dados/tipos-de-pin.tsx  desenho de cada tipo de pin e a legenda (pinTypesConfig)
src/dados/guias-curadas.js  guias revisados à mão dos eventos e veículos (easterEggsGuides), mais os easter eggs abaixo
src/dados/easter-eggs.js  os 71 easter eggs revisados à mão: tema, passos, foto descrita, contexto, como chegar, +18
src/fontes/guias.js       gerador do guia de interação (tipo de ativação, passos, recompensa…) · guias-rotulos.js: rótulos e subtítulo
src/dados/regioes.ts      os condados de Leonida (regionsDatabase)
src/gtadb-base.ts         pontos do gtadb (gerado por scripts/gerar_gtadb.py)
src/wiki-base.ts          missões e troféus do GTA Wiki (gerado por scripts/importar-wiki.mjs)
src/veiculos-base.ts      lista de veículos (gerada por scripts/gerar_veiculos.py)
public/data/markers.json  dados publicados (troque pelos reais)
public/data/veiculos.json catálogo de veículos com as fotos
public/imagens/veiculos/  fotos dos veículos (WebP) + creditos.json
public/sw.js              modo offline
public/privacidade.html   privacidade (LGPD) e aviso de fã
src/telas/janelas.tsx     janelas pouco usadas (carregam só quando abrem): ajuda, salvar com código, editor, arquivo, Pix, novidades, dicas
src/busca.js              busca: apelidos, ordem livre, plural e palavra parecida · src/novos.js: pontos novos por 7 dias
public/progresso.php      progresso salvo por código (PHP, sem serviço de fora) · src/codigo-salvo.js: o código, o link e as mensagens
public/estatisticas.html  acessos por dia (gráfico) · public/estatisticas.js: lê o contador.php
src/dados/conferido-no-jogo.js  fichas tiradas do jogo (por modelo) e correções de pins
public/contador.php       contador de acessos (PHP, sem serviço de fora) · src/visitas.js: a regra de quando contar
scripts/validar-dados.mjs checagem do markers.json e das bases
scripts/importar-fontes.mjs baixa e converte as bases abertas
scripts/importar-wiki.mjs   missões e troféus do GTA Wiki
scripts/gerar-paginas.mjs   páginas do guia (/guia/) e sitemap, depois do vite build
scripts/lib/wiki.mjs        leitores do wikitexto (missões, troféus, infobox de veículo)
tests/                      testes sem dependências (npm test)
src/fontes/opengta6.js    conversor da Open GTA 6 Map (usado pelo site e pelo script)
public/data/fontes/       bases abertas convertidas (o Action atualiza)
.github/workflows/        atualização automática diária e verificação de cada envio
```

Para usar o pacote oficial `lucide-react` em vez de `react-icons/lu`, troque o bloco de import no topo de `src/App.tsx`
(os nomes são os mesmos, sem o prefixo `Lu`) e o tipo `Icon` para `LucideIcon`.

## Créditos

- Mapa detalhado: blocos de [gtadb.org](https://gtadb.org) e colaboradores, sob [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.pt_BR), exibidos sem alteração.
- Prédios, serviços, transporte e lugares para assaltar: nomes, posições, tipos e inspiração real de [gtadb.org](https://gtadb.org) e colaboradores (CC BY 4.0).
  Alterações: nomes genéricos traduzidos, endereços reais reduzidos a nome do lugar e cidade, pontos repetidos unidos.
- Colecionáveis, atividades e demais pontos: "Map data from Open GTA 6 Map (fbritoferreira), CC BY 4.0" ([repositório](https://github.com/fbritoferreira/gta6)).
  Alterações: coordenadas convertidas, nomes e descrições traduzidos para o português, tipos reagrupados nas subcategorias do site, pontos repetidos unidos.
- Fotos dos lugares: capturas de tela do jogo, © Rockstar Games, hospedadas pela Open GTA 6 Map (que convida o uso dos arquivos em outros mapas,
  mas avisa que a licença dela não cobre as capturas). Aparecem na ficha com o crédito "Rockstar Games (captura via Open GTA 6 Map)", carregadas
  do site do projeto, sem cópia neste repositório. Se o dono pedir, saem (é só tirar o campo `midia` em `fotoDe`, em `src/fontes/opengta6.js`).
- Valores dos assaltos: faixas típicas por tipo de roubo citadas em guias de jogadores (fatos do jogo, reescritos), marcadas como "a confirmar".
- Lista e fichas de veículos, missões, troféus, totais de colecionáveis e os pins do mapa do wiki (nome, posição, link): [GTA Wiki](https://gta.wiki) e colaboradores, sob [CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/deed.pt_BR).
  Essa licença **não permite uso comercial** (nada de anúncios ou venda nessa parte) e pede que `veiculos.json`, `wiki-base.ts` e `gtawiki.json` derivados sigam sob a mesma licença.
  Os requisitos dos troféus foram traduzidos; os resumos das missões do wiki não são usados.
- Imagens de veículos baixadas pelo script: © Rockstar Games, usadas no GTA Wiki como uso justo; exibidas aqui com o crédito "Rockstar Games (via GTA Wiki)".
- Pôster e nomes de Leonida: © Rockstar Games. Projeto de fã, gratuito, sem afiliação com a Rockstar Games ou a Take-Two.
- Looks, peças de roupa e tatuagens: [GTA Town](https://gtatown.com), com autorização por escrito do site (resumo em
  [`docs/licencas/gtatown.md`](docs/licencas/gtatown.md)). Crédito no site: "Dados e conteúdo: GTA Town", com link para o site e para a
  página de cada look ou peça. Veja "Fontes e licenças" abaixo.
- Imagens dos looks (quadros parados dos vídeos): dos criadores do YouTube que autorizaram por escrito, um por um — hoje
  [TJRH](https://www.youtube.com/@TJRH), [HAUNTING](https://www.youtube.com/@HAUNTINGx) e [Dragonsubmann](https://www.youtube.com/@Dragonsubmann). Crédito no site: "Imagem: nome do criador",
  com link para o canal, embaixo de cada imagem. Veja "Imagens dos looks" abaixo.

## Fontes e licenças

### GTA Town (looks, peças e tatuagens)

- **Autorização:** por e-mail do dono do GTA Town, em 06/12/2026, só para o O Corre. Resumo e condições em
  [`docs/licencas/gtatown.md`](docs/licencas/gtatown.md) (o e-mail original fica com o dono do projeto).
- **Crédito obrigatório:** "Dados e conteúdo: GTA Town" com link para https://gtatown.com em toda tela com esses dados (janela
  "Looks e tatuagens", "O que vende aqui" na ficha das lojas, créditos do painel e `privacidade.html`).
- **Não coberto:** as fotos dos looks (quadros de vídeos de criadores do YouTube) e as miniaturas das peças e tatuagens. Nenhuma imagem é
  puxada do YouTube. Fora os looks de criadores que autorizaram (ver "Imagens dos looks" abaixo), o look com vídeo mostra uma prévia
  feita pelo site (só tema e texto) e, ao toque, vira o player do
  `youtube-nocookie.com` já no segundo certo (um player por vez; código e segundo conferidos em `embedDoVideo`). Fica também
  o link "Abrir no YouTube". As tatuagens seguem só com o link.
- **Só os YouTubers principais** (revisão de 06/12/2026): ficam os vídeos dos canais de `src/dados/youtubers-permitidos.js`
  (guia de loja, tutorial ou montagem, com 100 mil inscritos ou mais OU 10 looks ou mais; hoje 29 canais nos looks e 2 nas
  tatuagens). Look de canal fora da lista perde o vídeo (sem player e sem link) e, se não tiver nenhuma peça identificada, sai
  do mapa; tatuagem só perde o vídeo. Vale na importação e no `--reprocessar`; a checagem recusa vídeo de canal fora da lista.
  Vídeos de glitch de nudez ficam bloqueados de vez em `VIDEOS_BLOQUEADOS` (`src/fontes/gtatown-estilo.js`).
- **Só looks com imagem, em português** (07/12/2026): a aba Looks mostra só os looks que têm imagem autorizada
  (`imagens-looks.json`, ver abaixo); os outros saem dos dados no importador e no `--reprocessar` (para trazer de volta um look que
  ganhou imagem, rode a leitura completa). Nome do look, das peças e das cores saem em português pelo dicionário feito à mão
  `scripts/dados/gtatown-looks-pt.json` (chave = texto em inglês; sem tradução clara, fica o original); marcas, lojas e nomes
  próprios ficam como no jogo. O inglês fica ao lado (`nomeOriginal`, `corOriginal`) e a busca acha pelos dois. As tatuagens
  seguem com o nome do jogo. O índice das lojas só tem loja com algum look, então "O que vende aqui" some das outras.
  A janela abre pela aba **Looks** do topo (no celular, na barra de baixo), por Ferramentas e pelo link `#looks`.
- **Arquivos** (apagar tudo isto e rodar `npm run build` tira os dados do site; o resto continua funcionando, e os testes conferem isso):
  - `public/data/gtatown/looks.json`, `tatuagens.json` e `indice.json` (os dados);
  - `scripts/importar-gtatown-estilo.mjs` (o importador: `node scripts/importar-gtatown-estilo.mjs`, 1 página por segundo;
    `--reprocessar` refaz ids, nomes e o índice sem rede);
  - `src/fontes/gtatown-estilo.js` (ids, correções de nome, filtros, casamento loja ↔ pin e checagem),
    `src/telas/looks.tsx` (a janela) e `tests/gtatown.test.mjs`.
- **Chaves:** o look usa o slug da página no GTA Town (o código de 5 letras do fim se repete); a tatuagem usa nome + zona do corpo +
  personagens. `npm run validar-dados` confere campos obrigatórios, ids únicos e links (só gtatown.com e YouTube).
- A ficha de uma loja de roupa ou estúdio de tatuagem mostra "O que vende aqui" quando o nome do pin casa com o do GTA Town
  ("Slinger - Downtown" casa com "Slinger"). O app abre pelo link `#looks` ou `#tatuagens`.

### Imagens dos looks (criadores do YouTube que autorizaram)

- **Quem autorizou** (por escrito, em 06/12/2026, só para o O Corre; um arquivo por criador em `docs/licencas/criadores/`):
  - [TJRH](https://www.youtube.com/@TJRH): quadros dos 60 looks que apontam para os vídeos dele ([`tjrh.md`](docs/licencas/criadores/tjrh.md));
  - [HAUNTING](https://www.youtube.com/@HAUNTINGx): quadros dos 44 looks que apontam para os vídeos dele ([`haunting.md`](docs/licencas/criadores/haunting.md));
  - [Dragonsubmann](https://www.youtube.com/@Dragonsubmann): quadros dos 53 looks que apontam para os vídeos dele ([`dragonsubmann.md`](docs/licencas/criadores/dragonsubmann.md)).
- **Crédito obrigatório:** "Imagem: nome do criador" com link para o canal, logo abaixo de cada imagem na janela "Looks e tatuagens".
- **Como foram feitas:** um quadro do player oficial embutido (`youtube-nocookie.com`), no segundo do look, sem baixar o vídeo; só
  redimensionado (640×360, WebP; os 3 quadros de vídeo vertical só perderam as barras pretas, 360×590), sem edição e sem tirar marca
  d'água. Quadro que não mostra a roupa do look (outra roupa, de costas, tela preta) ou com spoiler de história ficou de fora: hoje são
  147 imagens (TJRH 51 de 60, HAUNTING 43 de 44, Dragonsubmann 53 de 53), cerca de 3 MB; desde 07/12/2026, só esses looks ficam no site.
- **Arquivos:** `src/fontes/imagens-looks.js` (a lista `CRIADORES_AUTORIZADOS`, a checagem e o carregamento),
  `public/data/gtatown/imagens-looks.json` (look → imagem, criador, vídeo e segundo), `public/imagens/looks/<criador>/` (as imagens)
  e `tests/imagens-looks.test.mjs`.
- **Para tirar um criador:** apagar `public/imagens/looks/<criador>/`, tirar o criador de `CRIADORES_AUTORIZADOS` e as entradas dele do
  JSON, e rodar `npm run build`. Sem a pasta ou sem o JSON, o look volta a mostrar a prévia do vídeo (os testes conferem isso).
- **Próximo criador que disser sim:** acrescentar em `CRIADORES_AUTORIZADOS`, criar `docs/licencas/criadores/<id>.md` e pôr as imagens
  em `public/imagens/looks/<id>/`.
