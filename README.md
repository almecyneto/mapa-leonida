# Mapa Interativo de Leonida (GTA VI)

Mapa interativo **gratuito e sem bloqueios** para o 100% em Leonida: missões, roubos, colecionáveis, veículos, mistérios, serviços e atividades.
React 19 + TypeScript + Tailwind CSS v4 + ícones Lucide (via `react-icons/lu`), sem servidor obrigatório.

> Projeto de fã, sem afiliação com a Rockstar Games ou a Take-Two. O mapa-base padrão é o **mapa detalhado** do projeto
> [gtadb.org](https://gtadb.org) (blocos com zoom profundo, licença CC BY 4.0, crédito "gtadb.org e colaboradores" na tela).
> O **pôster oficial de Leonida** (rockstargames.com/VI/media) fica como segunda camada e como reserva se os blocos não carregarem.
> Vêm cadastrados **110 lugares reais** lidos do mapa oficial (cidades, bairros, ilhas, aeroportos e atrações), divididos nos condados reais.
> Missões, colecionáveis e atividades entram pelo modo editor conforme forem confirmados no jogo.

## O que já vem pronto

- 8 seções, 24 categorias e 161 subcategorias próprias; **Destaques** (filtros prontos), **Meus atalhos** (estrela), botão **Só esta** e filtro por **capítulo** na História.
- Abas Leonida / Veículos / Easter Eggs / Platina (troféus), busca com atalho `/`, link direto para cada ponto (`#id`).
- **Ficha completa em cada pin**: fotos com tela cheia, destaques, campos por categoria (veículos com rastreador, venda, registro e desempenho) e o que falta preencher.
- **Catálogo com 329 veículos** (aba Veículos) e **ficha completa em cada pin**: fotos com tela cheia, destaques, campos por categoria e o que falta preencher.
- **Totais do jogo**: 125 subcategorias com o total de itens do jogo (6.922 ao todo; os de colecionáveis conferidos com o GTA Wiki) e contador X/Y; o que ainda não tem local vira lista numerada marcável ("Cofre #142").
- **Missões reais**: as 93 missões principais (por capítulo, com quem passa cada uma) e 71 secundárias (Strangers & Freaks), com nome, marcáveis.
- **Os 55 troféus oficiais** na aba Platina, em português; os ligados a missões, colecionáveis e atividades avançam sozinhos.
- **Fichas dos veículos** (fabricante, lugares, carroceria, preço) lidas do GTA Wiki por script.
- **Tradução**: descrições das bases em inglês viram português automático quando o texto é de molde conhecido; as outras ganham o botão "Traduzir".
- **Páginas do guia para o Google** (`/guia/…`, uma por categoria, troféus e veículos) e sitemap completo, gerados no build.
- **Fotos de 287 veículos** já ligadas no catálogo (`public/imagens/veiculos/`, WebP).
- **Pontos automáticos de três bases abertas**: gtadb.org (926 pontos embutidos: prédios, serviços, 91 lugares para assaltar), Open GTA 6 Map
  (colecionáveis, cofres, caixas amarelas, saltos, eventos…) e os pins do mapa do GTA Wiki (início de 28 missões secundárias, 23 lojas de armas,
  5 pôsteres de playlist…), atualizados todo dia por um GitHub Action, sem cadastro manual.
- Progresso salvo no navegador, notas, marcadores pessoais, save JSON para levar a outro aparelho.
- **Modo editor**: clique no mapa para criar, edite/mova/exclua, troque o mapa-base por uma imagem sua e exporte `markers.json`.
- Mapa fluido com milhares de pins, também no celular: agrupamento até perto do chão + janela de pins (só os da área em volta da vista viram elementos).
- Opcional: **login Google + sincronização** e **relatórios de erro** (Supabase, plano gratuito).
- SEO (Open Graph, sitemap, robots), PWA com modo offline, página de privacidade (LGPD) e aviso de fã.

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

## Publicar de graça (Vercel)

1. Suba esta pasta para um repositório no GitHub.
2. Em vercel.com › Add New › Project, importe o repositório. O Vercel detecta o Vite sozinho (build `npm run build`, saída `dist`).
3. Em Settings › Environment Variables, adicione `VITE_SITE_URL` com o endereço final (ex.: `https://mapaleonida.com.br`) e faça um novo deploy.
4. (Opcional) Conecte seu domínio em Settings › Domains.

Netlify e Cloudflare Pages funcionam igual: comando `npm run build`, pasta `dist`.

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

## Tradução das descrições

As bases abertas escrevem em inglês. O conversor (`src/fontes/opengta6.js`) traduz sozinho as frases de molde conhecido
("A gas station in Port Gellhorn." → "Um posto de gasolina em Port Gellhorn.", "Take value: $X - $Y" → "Valor do roubo: $X a $Y",
códigos, especialidades, Ultimate Edition…) e marca "(tradução automática)". O que não dá para traduzir com segurança fica no original,
com "(texto da fonte, em inglês)", e o painel do pin mostra **Traduzir para português**: usa o tradutor embutido do navegador (Chrome 138+,
roda no aparelho, não manda o texto para ninguém) ou, sem ele, abre o Google Tradutor. Para traduzir mais frases, aumente as listas
`COISAS` e `FRASES` no conversor.

## Páginas do guia (SEO)

O `npm run build` roda `scripts/gerar-paginas.mjs` depois do Vite e gera páginas HTML leves, sem JavaScript, que o Google lê inteiras:

- `/guia/` (índice), `/guia/<categoria>/` (24 páginas: totais do jogo, cada ponto com local e as missões com nome),
  `/guia/trofeus/` (os 55, em português) e `/guia/catalogo-de-veiculos/` (os 329, com a ficha).
- Cada item tem link que abre o mapa direto no ponto (`/#id`). O painel lateral do mapa tem o link **Guia em listas**.
- O `sitemap.xml` passa a listar todas essas páginas. Os links canônicos usam `VITE_SITE_URL`; no Vercel, sem ela, entra o domínio de produção.
- As páginas usam os mesmos dados do app (o script empacota o `src/App.tsx` com o esbuild do Vite) e as bases de `public/data/fontes`.

## Verificação automática (CI)

`.github/workflows/verificar.yml` roda a cada envio e pull request: instala, checa os tipos (`npm run typecheck`), confere os dados,
roda os testes (`npm test`) e faz o build completo, conferindo se as páginas do guia e o sitemap saíram. Se algo quebrar, o GitHub avisa
antes de ir para o ar.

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
| [GTA Wiki](https://gta.wiki) e colaboradores | CC BY-NC-SA 3.0 | pins que o próprio wiki marca nas páginas (`{{LeonidaDayMap}}`): início das missões secundárias, lojas de armas, pôsteres de playlist, onde achar veículos, quartéis, delegacias, hospitais… | `public/data/fontes/gtawiki.json` |

**Atualização automática (configure uma vez):** suba o projeto para o GitHub e, em *Settings › Actions › General › Workflow permissions*,
marque **Read and write permissions**. O workflow `.github/workflows/atualizar-dados.yml` roda todo dia às 6h17 (Brasília): baixa as
bases, converte, confere e faz commit se algo mudou; a Vercel publica sozinha. Dá para rodar na hora em *Actions › Atualizar dados › Run workflow*.

- `npm run importar-fontes` faz a mesma coisa no seu computador (`--gtadb` inclui o gtadb; `--arquivo=locations.json` converte um arquivo já baixado).
- Sem o arquivo local (antes do primeiro Action), o site baixa a base direto da fonte e converte no navegador. Para desligar isso: `VITE_FONTES_REMOTAS=0`.
- **Sem duplicar:** mesmo lugar nas duas bases (mesma subcategoria, quase no mesmo ponto) vira um pin só, com as informações das duas.
  Ex.: a agência do gtadb que a outra base diz ter caixa-forte sobe para "Bancos com cofre-forte" e ganha o valor daquela agência.
- **Nada inventado, nada jogado fora:** todo ponto da Open GTA 6 Map entra. Tipo que o conversor não reconhece vai para
  "Exploração › Outros pontos das bases" (e aparece no relatório do script); carta de série que ainda não existe no site vai para
  "Cartas de série a confirmar". Quando o nome do ponto diz o que ele é (Cocaine Flamingo, Luxury Watch, Book Swap, Message in a Bottle…),
  o nome vale mais que o tipo; depois vem o id da fonte (`easter-egg-…`, `random-event-…`, `luxury-watch-…`), que pega os easter eggs
  cujo nome não diz "Easter Egg". Ponto "other" de tipo desconhecido (ex.: peças dos carros do Wyman) não vira pacote escondido.
  As regras estão em `src/fontes/opengta6.js`.
- **Editor:** ponto de base que você edita ou move vira seu (mesmo id, o progresso dos jogadores continua); ponto que você exclui
  fica escondido (lista `ocultos` no `markers.json`). O `markers.json` exportado leva só os pontos próprios.
- Nomes genéricos são traduzidos (Yellow Loot Box → Caixa amarela, Safe → Cofre…); as descrições também, quando o molde é conhecido (veja "Tradução das descrições").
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
- Na barra lateral, abra a subcategoria pela setinha: aparece o bloco "N sem local" com **+1 / −1** (contar rápido) e os números.
  Cada número abre a ficha do item, com "Marcar como encontrado". Link direto: `#ck-cofre-142`.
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

## Login Google e sincronização (opcional, gratuito)

Sem estas variáveis, o botão de conta nem aparece e tudo continua funcionando localmente.

1. Crie um projeto em supabase.com (plano Free).
2. Em **SQL Editor**, rode `supabase/schema.sql` (cria as tabelas `progresso` e `relatorios` com RLS).
3. Em **Authentication › Providers › Google**, ative o Google com o Client ID e o Secret criados no Google Cloud Console
   (tipo "Aplicativo da Web", URI de redirecionamento autorizado: `https://SEU-PROJETO.supabase.co/auth/v1/callback`).
4. Em **Authentication › URL Configuration**, coloque o endereço do site em *Site URL* e em *Redirect URLs* (inclua `http://localhost:5173` para testar).
5. Em **Project Settings › API**, copie a URL e a `anon key` para `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` (no `.env` e no Vercel).

A `anon key` é pública por design; quem protege os dados são as regras RLS do `schema.sql`.
Os relatórios enviados pelos jogadores aparecem na tabela `relatorios` (Table Editor) para moderação.

## Estatísticas de acesso (opcional)

Defina `VITE_PLAUSIBLE_DOMAIN` com o seu domínio para contar visitas sem cookies (plausible.io). Deixe vazio para não usar.

## Antes de divulgar

- [ ] Trocar as marcações de exemplo pelos dados reais (`npm run validar-dados`).
- [ ] Preencher nome e contato em `public/privacidade.html`.
- [ ] Definir `VITE_SITE_URL` (corrige canonical, Open Graph, sitemap e as páginas do guia).
- [ ] Ligar as permissões do Action (Read and write) e, se quiser, a variável `CONTATO_WIKI`.
- [ ] Se usar login: testar entrar, marcar um achado em um aparelho e conferir no outro.
- [ ] Se trocar o mapa-base: confirmar os direitos de uso da imagem.

## Estrutura

```
index.html                SEO, Open Graph, fontes
src/main.tsx              carrega dados e login, registra o service worker
src/App.tsx               o app inteiro (tipos, catálogo, mapa, painéis, editor, nuvem) + nota técnica no fim
src/gtadb-base.ts         pontos do gtadb (gerado por scripts/gerar_gtadb.py)
src/wiki-base.ts          missões e troféus do GTA Wiki (gerado por scripts/importar-wiki.mjs)
src/veiculos-base.ts      lista de veículos (gerada por scripts/gerar_veiculos.py)
public/data/markers.json  dados publicados (troque pelos reais)
public/data/veiculos.json catálogo de veículos com as fotos
public/imagens/veiculos/  fotos dos veículos (WebP) + creditos.json
public/sw.js              modo offline
public/privacidade.html   privacidade (LGPD) e aviso de fã
supabase/schema.sql       banco opcional (progresso + relatórios)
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
  Alterações: coordenadas convertidas, nomes genéricos traduzidos, tipos reagrupados nas subcategorias do site, pontos repetidos unidos. Capturas de tela da base não são usadas.
- Valores dos assaltos: faixas típicas por tipo de roubo citadas em guias de jogadores (fatos do jogo, reescritos), marcadas como "a confirmar".
- Lista e fichas de veículos, missões, troféus, totais de colecionáveis e os pins do mapa do wiki (nome, posição, link): [GTA Wiki](https://gta.wiki) e colaboradores, sob [CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/deed.pt_BR).
  Essa licença **não permite uso comercial** (nada de anúncios ou venda nessa parte) e pede que `veiculos.json`, `wiki-base.ts` e `gtawiki.json` derivados sigam sob a mesma licença.
  Os requisitos dos troféus foram traduzidos; os resumos das missões do wiki não são usados.
- Imagens de veículos baixadas pelo script: © Rockstar Games, usadas no GTA Wiki como uso justo; exibidas aqui com o crédito "Rockstar Games (via GTA Wiki)".
- Pôster e nomes de Leonida: © Rockstar Games. Projeto de fã, gratuito, sem afiliação com a Rockstar Games ou a Take-Two.
