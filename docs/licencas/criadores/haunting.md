# HAUNTING: autorização de uso de quadros dos vídeos

- **Criador:** HAUNTING — canal https://www.youtube.com/@HAUNTINGx
- **Quem autorizou:** o próprio HAUNTING, por escrito, respondendo ao pedido do dono do projeto.
- **Data:** 06/12/2026.
- **Validade:** sem prazo. O HAUNTING pode pedir a remoção a qualquer momento (ver "Como tirar" abaixo).

## O que foi autorizado

Usar **quadros parados (screenshots) dos vídeos dele, no segundo em que o look aparece**, como imagem fixa dos
**44 looks** da janela "Looks e tatuagens" que apontam para vídeos do canal. Só no O Corre (site e este
repositório).

Como foi pedido e como é feito:

- só o quadro da roupa, recortado/redimensionado, sem edição e sem tirar marca d'água;
- o nome do canal junto de cada imagem, com link para o canal;
- nada de vídeo, áudio ou miniatura do YouTube;
- os quadros foram tirados do player oficial embutido (youtube-nocookie.com), sem baixar os vídeos.

## Condição

Crédito ao canal **com link para https://www.youtube.com/@HAUNTINGx**. No site: "Imagem: HAUNTING", logo abaixo
de cada quadro, com link para o canal.

## Texto da resposta

> Yes, you have my permission to grab those screenshots for the looks catalog. Only thing I ask is that you drop
> proper credit and link back to my channel (https://www.youtube.com/@HAUNTINGx).

A mensagem original fica guardada com o dono do projeto (não vai para o repositório).

## Como tirar (se o HAUNTING pedir)

1. Apagar a pasta `public/imagens/looks/haunting/`.
2. Tirar o HAUNTING da lista `CRIADORES_AUTORIZADOS` em `src/fontes/imagens-looks.js` e as entradas dele em
   `public/data/gtatown/imagens-looks.json` (as que têm `"criador": "haunting"`).
3. Rodar `npm run validar-dados` e `npm run build`.

Só o passo 2 já basta para as imagens sumirem do site (o código ignora criador fora da lista); sem a pasta, o
look volta a mostrar a prévia do vídeo, como antes.
