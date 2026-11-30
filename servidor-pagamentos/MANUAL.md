# Manual curto · Presente 7entidos (Pix)

Página de teste: **7entidos.com.br/previa-presente/** (escondida do Google, sem link no site).
Servidor: **7entidos-pagamentos** no Cloudflare. Nenhuma chave fica no GitHub.

---

## 1. Como mudar o preço
1. Entre em **dash.cloudflare.com** > **Workers e Pages** > **7entidos-pagamentos**.
2. **Configurações** > **Variáveis e segredos**.
3. Clique no lápis ao lado de **PRECO_PRESENTE**.
4. Escreva o novo valor, por exemplo `19,90` (com vírgula, sem "R$"). Clique em **Implantar**.
5. Pronto. A página já mostra o novo valor e as próximas cobranças saem com ele.
   Quem já abriu a tela do Pix antes da troca paga o valor antigo.

O menor valor aceito é R$ 1,00. Se o valor estiver escrito errado, o botão de pagar avisa
"Não deu certo agora" e nada é cobrado.

## 2. Onde ver as vendas
- **No Mercado Pago** (o dinheiro): app ou site do Mercado Pago > **Atividade** (ou **Seu negócio** > **Vendas**).
  Cada venda aparece como "Presente 7entidos: 1 mês de Premium". Ao abrir uma venda, o
  **código do presente** (ex.: `K7HM-4QRT`) aparece como "referência externa" / "código de referência".
- **No Cloudflare** (os códigos): **Armazenamento e bancos de dados** > **Workers KV** > **7entidos-presentes**.
  Cada linha é `presente:CODIGO`, com status `aguardando` (abriu o Pix e não pagou) ou `pago`,
  o valor e a data. Não há nome, e-mail ou telefone.

## 3. Se um Pix não confirmar
A página de volta confere sozinha por uns 10 minutos. Se a pessoa disser que pagou e o código não apareceu:

1. **Peça o código** que apareceu para ela (está na tela "Estamos confirmando seu Pix" do aparelho dela)
   ou procure a venda no Mercado Pago (item 2) e copie a referência externa.
2. **Veja no Mercado Pago se o pagamento está "Aprovado".**
   - Se estiver **pendente** ou **expirado**: o Pix não foi pago. Ela pode tentar de novo.
   - Se estiver **aprovado**: abra o link abaixo, trocando CODIGO pelo código. Ao abrir, o servidor
     pergunta de novo ao Mercado Pago e marca o presente como pago sozinho:
     `https://7entidos.com.br/previa-presente/volta/?external_reference=CODIGO`
     A tela deve mostrar "Pagamento confirmado". Mande o código para a pessoa.
3. **Se mesmo assim não confirmar**, veja os registros do servidor: Cloudflare > **7entidos-pagamentos** >
   **Logs** (ou **Observabilidade**). Procure linhas como `mercadopago_erro`, `consulta_pagamento_erro`
   ou `pagamento_valor_diferente` e me mande só essas linhas (nunca mande chaves).
4. **Devolver o dinheiro**, se precisar: Mercado Pago > **Atividade** > abra a venda > **Devolver dinheiro**.

## Checagens rápidas
- Servidor vivo: abra `https://7entidos-pagamentos.buck-0ab.workers.dev/` > deve aparecer `"ok":true`.
- Preço configurado: `https://7entidos-pagamentos.buck-0ab.workers.dev/presente/preco` > deve mostrar o valor.
- Avisos do Mercado Pago: Suas integrações > 7entidos Presente > Webhooks: URL
  `https://7entidos-pagamentos.buck-0ab.workers.dev/presente/aviso`, evento **Pagamentos**.
