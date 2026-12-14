# Como colar o servidor novo na Cloudflare (2 minutos)

Arquivo para colar: **ia-previa-worker.js** (versão "vagas-100-1312": conta as 100 vagas da campanha grátis até domingo, e já traz as pistas do Coringa Rei para a F7).

1. Abra **dash.cloudflare.com** (se pedir senha, pare e avise a Sala 33: ninguém digita senha por você).
2. No menu da esquerda, toque em **Workers e Pages** (Workers & Pages).
3. Toque em **7entidos-ia-previa**.
4. Toque em **Editar código** (Edit code), no canto de cima.
5. Clique dentro do código, aperte **Ctrl+A** e depois **Delete** (apaga tudo).
6. Abra o arquivo **ia-previa-worker.js**, copie tudo (**Ctrl+A**, **Ctrl+C**) e cole lá (**Ctrl+V**).
7. Toque em **Implantar** (Deploy), o botão azul.

Não mexa em chave nem em configuração: só troca o código.

Depois, diga **"colei"** para a Sala 33. Ela confere sem gasto se a versão nova entrou (o endereço /avisos passa a mostrar `versao: vagas-100-1312`).
