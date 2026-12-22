# Como colar o servidor novo na Cloudflare (2 minutos)

Arquivo para colar: **servidor-rei/ia-previa-worker.js** (versão "pista-cidade-credito-2212", 22/12).

O que muda (Yara, Luzia e Duda):
- Toda surpresa da Fase 7 tem que nascer de uma pista forte dela (nota 8, 9 ou 10) e o texto mostra a ligação. Frase que serve para qualquer uma é recusada.
- Se faltar surpresa, a IA tenta de novo UMA vez, escondido, sabendo o que foi recusado.
- Cidade: praia, orla e mar só em cidade com mar. Em São Paulo, BH, Brasília etc. a surpresa leva a sensação (o som das ondas no fone), não o lugar.
- Crédito: com o saldo que você informar, a IA não trava mais no teto do mês; ela segue até o crédito acabar e avisa antes.

1. Abra **dash.cloudflare.com** (se pedir senha, pare e avise a Sala 33: ninguém digita senha por você).
2. No menu da esquerda, toque em **Workers e Pages** (Workers & Pages).
3. Toque em **7entidos-ia-previa**.
4. Toque em **Editar código** (Edit code), no canto de cima.
5. Clique dentro do código, aperte **Ctrl+A** e depois **Delete** (apaga tudo).
6. Abra o arquivo **ia-previa-worker.js** no GitHub (pasta servidor-rei), toque em **Raw**, copie tudo (**Ctrl+A**, **Ctrl+C**) e cole lá (**Ctrl+V**).
7. Toque em **Implantar** (Deploy), o botão azul.

Não mexa em chave: só troca o código.

## Para a IA seguir até o crédito acabar e avisar antes (opcional, sem gasto)

1. Veja o saldo de hoje no **Console da Anthropic**, em **Faturamento** (Billing). Se pedir senha, pare.
2. Na Cloudflare, em **7entidos-ia-previa**, abra **Configurações** (Settings) > **Variáveis e segredos** (Variables and Secrets) > **Adicionar** (Add), tipo **Texto** (Text):
   - `SALDO_USD` = o saldo que você viu, só o número (ex.: `20` ou `18.50`).
   - `SALDO_EM` = a data de hoje, assim: `2026-12-22`.
   - Opcional: `AVISO_SALDO_USD` = com quanto sobrando quer o aviso (sem ela: `3`).
   - Opcional: `SALDO_RESERVA_USD` = quanto deixar sem usar (sem ela: `0.30`).
3. Toque em **Implantar** (Deploy).

Com `SALDO_USD` preenchido, o `LIMITE_MENSAL_USD` deixa de travar (fica só de registro). Sem `SALDO_USD`, tudo continua como antes.
Cada vez que puser crédito novo, troque `SALDO_USD` e `SALDO_EM` (a conta recomeça dali).
O aviso aparece no endereço /avisos e é lido pela Central. Se a Anthropic recusar por falta de crédito, sai também o aviso "TRAVOU: crédito da Anthropic".

Depois, diga **"colei"** para a Sala 33. Ela confere sem gasto se a versão nova entrou (o endereço /avisos passa a mostrar `versao: pista-cidade-credito-2212`).

Atenção ao gasto: em 22/12 às 19h30 (antes do saldo informado) o mês estava em US$ 13,74 de US$ 15. A nova tentativa só acontece quando falta surpresa, mas cada uma é mais um pedido à IA. Quando chegar a US$ 15, a IA para e o app segue sem ela (sem frase genérica: a Brisa faz a pergunta rápida). Subir o teto é decisão sua.
