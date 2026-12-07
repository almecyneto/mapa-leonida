# NiaDB: autorização de uso (roupas, tatuagens e demais dados)

- **Quem autorizou:** o responsável pela NiaDB (https://meowdb.com), por e-mail.
- **Data:** 06/12/2026.
- **Validade:** sem prazo, mas a NiaDB pode revogar a qualquer momento e pedir a remoção do conteúdo.
  Se isso acontecer, ver "Como tirar tudo" abaixo.

## O que foi autorizado

- Usar **todos os dados e imagens do site deles que a NiaDB possui ou tem direito de distribuir**.
  Vale para todo o banco de dados disponível, não só roupas.
- **Só no O Corre:** no site e no código aberto deste repositório.
- Pode **traduzir** os textos para o português, **cortar ou redimensionar** as imagens e **adaptar** o conteúdo.

## Condição

Crédito visível com link para o site deles. Texto sugerido:

> Database and content provided by NiaDB – https://meowdb.com

No site usamos: "Dados e conteúdo: NiaDB" com link para https://meowdb.com (e, quando houver, o link da
página do item na NiaDB).

## O que NÃO está coberto

- Conteúdo da Rockstar Games ou de terceiros.
- **As imagens da NiaDB:** segundo a página de fontes deles (https://meowdb.com/gta6/sources), as imagens são da
  Rockstar (arte e capturas) ou do criador do vídeo nomeado embaixo de cada quadro. Então nenhuma imagem da NiaDB
  é baixada: quando houver, guardamos só o link do vídeo e o nome do criador.

## Regras de acesso automático

O site da NiaDB tem regras para ferramentas (https://meowdb.com/reuse#tool-rules): no máximo **1 requisição a cada
10 segundos**. Em 06/12/2026 o primeiro acesso do nosso robô já voltou bloqueado (403) com essa regra; o acesso
precisa ser liberado por eles antes de qualquer importação.

## Como tirar tudo (se revogarem)

Todo conteúdo vindo dessa autorização fica marcado com a fonte `niadb` e em arquivos próprios
(`public/data/niadb/`). Apagar esses arquivos e rodar `npm run build` remove tudo do site.

O e-mail original fica guardado com o dono do projeto (não vai para o repositório).
