# Manual curto · Presente 7entidos (Pix direto na nossa página)

Página de teste: **7entidos.com.br/previa-presente/** (escondida do Google, sem link no site).
Servidor: **7entidos-pagamentos** no Cloudflare. Nenhuma chave fica no GitHub.

Como funciona: a pessoa toca em "Pagar com Pix", a página mostra o QR Code e o botão "Copiar código Pix",
ela paga no app do banco e a página mostra sozinha "Pagamento confirmado" com os 2 códigos do presente.
"Um presente para duas": o código 1 é para quem ganha, o código 2 é para passar adiante.
Cada código vale 1 mês de Premium e só pode ser usado uma vez.
Sem cadastro, sem senha, sem conta no Mercado Pago. O Pix vale 30 minutos.

---

## 1. Como mudar o preço
1. Entre em **dash.cloudflare.com** > **Workers e Pages** > **7entidos-pagamentos**.
2. **Configurações** > **Variáveis e segredos**.
3. Clique no lápis ao lado de **PRECO_PRESENTE**.
4. Escreva o novo valor, por exemplo `19,90` (com vírgula, sem "R$"). Clique em **Implantar**.
5. Pronto. A página já mostra o novo valor e os próximos Pix saem com ele.
   Um Pix que já estava na tela de alguém continua com o valor antigo até vencer (30 minutos).

O menor valor aceito é R$ 1,00. Se o valor estiver escrito errado, a página avisa
"Não deu certo agora" e nada é cobrado.

## 2. Onde ver as vendas
- **No Mercado Pago** (o dinheiro): app ou site do Mercado Pago > **Atividade** (ou **Seu negócio** > **Vendas**).
  Cada venda aparece como "Presente 7entidos: 1 mês de Premium para duas". Abrindo a venda, o **código do presente**
  (ex.: `K7HM-4QRT`) aparece como "referência externa" / "código de referência".
- **No Cloudflare** (os códigos): **Armazenamento e bancos de dados** > **Workers KV** > **7entidos-presentes**.
  Cada linha é `presente:CODIGO`, com status `aguardando` (gerou o Pix e não pagou), `pago` ou `usado`, o valor,
  a data e o número do pedido no Mercado Pago (`ORD...`). Não há nome, e-mail, CPF ou telefone.
  Cada venda paga tem **2 linhas**: o código 1 (com o valor e, em `par`, qual é o código 2) e o código 2
  (com valor 0, para a soma das vendas não contar em dobro). As duas têm o mesmo número de pedido.

## 3. Se um Pix não confirmar
A página confere sozinha a cada 4 segundos enquanto o Pix vale, e também quando a pessoa volta do app do banco.
Se ela disser que pagou e o código não apareceu:

1. **Peça o código** que apareceu na tela dela, ou procure a venda no Mercado Pago (item 2) e copie a referência externa.
2. **Veja no Mercado Pago se a venda está "Aprovada".**
   - **Pendente / vencida / cancelada**: o Pix não foi pago. Ela pode tocar em "Gerar novo Pix".
   - **Aprovada**: abra o link abaixo, trocando CODIGO pelo código. O servidor pergunta de novo ao Mercado Pago
     e marca o presente como pago sozinho. A tela deve mostrar "Pagamento confirmado". Mande o código para a pessoa.
     `https://7entidos.com.br/previa-presente/volta/?external_reference=CODIGO`
3. **Se mesmo assim não confirmar**, veja os registros do servidor: Cloudflare > **7entidos-pagamentos** >
   **Logs** (ou **Observabilidade**). Procure linhas como `mercadopago_erro`, `consulta_pedido_erro`,
   `pedido_diferente` ou `pagamento_valor_diferente` e me mande só essas linhas (nunca mande chaves).
4. **Devolver o dinheiro**, se precisar: Mercado Pago > **Atividade** > abra a venda > **Devolver dinheiro**.

## 4. Se o botão "Pagar com Pix" der erro para todo mundo
Veja os Logs (item 3.3). Os erros mais comuns:
- `preco_nao_configurado`: o PRECO_PRESENTE está vazio ou escrito errado.
- `chave_nao_configurada`: falta o MP_ACCESS_TOKEN.
- `mercadopago_erro 401`: o Access Token está errado ou vencido. Copie de novo no Mercado Pago.
- `mercadopago_erro 400` falando de e-mail: o Mercado Pago passou a recusar o e-mail da empresa
  (`contato@bsgianini.com`). Nesse caso, a página precisa pedir o e-mail da pessoa (opção B).

## Checagens rápidas
- Servidor vivo: `https://7entidos-pagamentos.buck-0ab.workers.dev/` > deve aparecer `"ok":true`.
- Preço: `https://7entidos-pagamentos.buck-0ab.workers.dev/presente/preco` > deve mostrar o valor.
- Avisos do Mercado Pago: Suas integrações > 7entidos Presente > Webhooks, em **Produção**:
  URL `https://7entidos-pagamentos.buck-0ab.workers.dev/presente/aviso`, evento **Order (Mercado Pago)**.
- Em produção **não pode existir** a variável `MP_MODO_TESTE` no Cloudflare.
