# Conta única · 7entidos + 7entidos Kids (14/12)

Decisão do Daniel (20h28): o Kids é um app separado na loja, com a mesma conta (mesmo e-mail e senha) e o mesmo plano do 7entidos.

## O que está pronto (ramo `sala33-conta-kids`, fora do ar)
- `servidor-conta/worker.js`: servidor novo e separado. Faz criar conta, entrar, sair e apagar a conta (LGPD), e guarda o plano preso à conta.
  - A senha nunca fica guardada, só um embaralhado dela.
  - O plano vem só do que o próprio Google confirma, com o mesmo código do 7entidos-pagamentos.
- `servidor-conta/testes.mjs`: testes automáticos, sem internet de verdade. Para rodar: `node servidor-conta/testes.mjs`.
- `app/conta.js`: a tela "Sua conta" (Entrar / Criar conta), que vale para os dois apps. Está desligada.
- `app/cartao-kids.js`: o cartão "Para os seus filhos". Fica escondido até o Kids ter página na Play.

Nada disso está ligado no app. O app da Yara está congelado, então ligar depende do ok do Daniel.

## Para o Daniel colar no Cloudflare (só quando decidir)
1. No Cloudflare, abra **Armazenamento e bancos de dados → Workers KV → Criar**. Dê o nome `7entidos-contas`. É grátis.
2. Abra **Workers → Criar → Worker** e dê o nome `7entidos-conta`.
3. No Worker, abra **Configurações → Vinculações → Adicionar → KV**:
   - nome: `CONTAS`;
   - armazenamento: `7entidos-contas`.
4. Em **Configurações → Variáveis e segredos → Adicionar**:
   - Tipo: **Segredo**.
   - Nome: `GOOGLE_PLAY_CONTA`.
   - Valor: o mesmo arquivo `.json` que já está no 7entidos-pagamentos.
   - Ninguém daqui digita ou vê esse valor.
5. Clique em **Editar código**. Cole o arquivo `servidor-conta/para-colar.js` (ele sai de `bash servidor-conta/montar.sh`) e clique em **Implantar**.

## Como o plano passa de um app para o outro
1. A pessoa compra na Play, dentro do 7entidos. O servidor de pagamentos confere, como hoje.
2. Se ela entrou na conta, o app manda o recibo para o `7entidos-conta`. O servidor confere de novo no Google e prende o plano à conta.
3. No Kids, ela entra com o mesmo e-mail e senha, e o Kids lê o plano da conta.

Regra do Google: uma assinatura não pode ser dividida entre dois apps da loja. O que se divide é o direito de uso, pela conta.

## Ainda falta (não é da Sala 33 sozinha)
- O nome do pacote do Kids na Play. Ele vai em `KIDS_PACOTE`, no `app/cartao-kids.js`.
- O ok de LGPD do Otávio para a caixa de consentimento e o aviso de privacidade. A conta é sempre de um adulto.
- O "esqueci a senha" precisa de um serviço de envio de e-mail, que pode ter custo e depende do ok do Daniel. Até lá, quem esquecer a senha restaura a compra pela Play.
- Quando o Kids vender pela Play dele, o servidor precisa aceitar também o pacote do Kids.
