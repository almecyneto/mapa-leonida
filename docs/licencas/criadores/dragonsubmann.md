# Dragonsubmann: autorização de uso de quadros dos vídeos

- **Criador:** Dragonsubmann — canal https://www.youtube.com/@Dragonsubmann
- **Quem autorizou:** o próprio Dragonsubmann, por escrito, respondendo ao pedido do dono do projeto.
- **Conferência do remetente:** o endereço que respondeu é o mesmo publicado no Impressum e na Datenschutzerklärung
  ligados na aba "Sobre" do canal (links do próprio canal, conferidos sem login em 06/12/2026):
  https://pointy-newsstand-4bd.notion.site/Impressum-3522463aaa708049b2e9c6414faac72d
- **Data:** 06/12/2026.
- **Validade:** sem prazo. O Dragonsubmann pode pedir a remoção a qualquer momento (ver "Como tirar" abaixo).

## O que foi autorizado

Usar **quadros parados (still frames) dos vídeos dele, no segundo em que o look aparece**, como imagem fixa dos
**53 looks** da janela "Looks e tatuagens" que apontam para vídeos do canal. Só no O Corre (site e este
repositório). Não inclui as tatuagens.

Como foi pedido e como é feito:

- só o quadro da roupa, recortado/redimensionado, sem edição e sem tirar marca d'água;
- o nome do canal junto de cada imagem, com link para o canal;
- nada de vídeo, áudio ou miniatura do YouTube;
- os quadros foram tirados do player oficial embutido (youtube-nocookie.com), sem baixar os vídeos.

## Condição

Crédito ao canal **com link para https://www.youtube.com/@Dragonsubmann ao lado de cada imagem**. No site:
"Imagem: Dragonsubmann", logo abaixo de cada quadro, com link para o canal.

## Texto da resposta

> You have my permission to use the 53 still frames from my videos for your outfits catalog. Please make sure to
> credit my channel next to each image with the link https://www.youtube.com/@Dragonsubmann.

A mensagem original fica guardada com o dono do projeto (não vai para o repositório).

## Como tirar (se o Dragonsubmann pedir)

1. Apagar a pasta `public/imagens/looks/dragonsubmann/`.
2. Tirar o Dragonsubmann da lista `CRIADORES_AUTORIZADOS` em `src/fontes/imagens-looks.js` e as entradas dele em
   `public/data/gtatown/imagens-looks.json` (as que têm `"criador": "dragonsubmann"`).
3. Rodar `npm run validar-dados` e `npm run build`.

Só o passo 2 já basta para as imagens sumirem do site (o código ignora criador fora da lista); sem a pasta, o
look volta a mostrar a prévia do vídeo, como antes.
