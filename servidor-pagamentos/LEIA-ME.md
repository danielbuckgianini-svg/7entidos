# Servidor de pagamento do Presente 7entidos (Worker "7entidos-pagamentos")

Servidor novo e separado. **Não é o "7entidos-ia"** (esse não muda).
Nenhuma chave fica escrita aqui: as chaves ficam só como **segredo** no Cloudflare.

## O que ele faz hoje (Bloco 2)
- Endereço `/presente/criar`: o site pede, ele cria a cobrança no Mercado Pago
  ("Presente 7entidos: 1 mês de Premium"), só Pix, com o valor de `PRECO_PRESENTE`,
  e devolve o link da tela de Pix e o código do presente (ex.: `K7HM-4QRT`).
- Só aceita pedidos de `https://7entidos.com.br` e `https://www.7entidos.com.br`.
- Páginas de volta: `7entidos.com.br/previa-presente/volta/?resultado=aprovado | pendente | recusado`.

## O que ele faz a partir do Bloco 3
- Endereço `/presente/aviso`: recebe o aviso do Mercado Pago (Webhook, evento "Pagamentos"),
  confere a assinatura com `MP_WEBHOOK_SECRET` e, em seguida, pergunta direto ao Mercado Pago
  se o pagamento está aprovado. Só então marca o presente como "pago".
- Endereço `/presente/status?codigo=XXXX-XXXX`: responde se aquele presente já foi pago.
  Se o aviso ainda não chegou, ele mesmo pergunta ao Mercado Pago.
- Endereço `/presente/preco`: devolve o preço atual (do `PRECO_PRESENTE`), para a página mostrar antes do botão.
- No armazenamento (KV `PRESENTES`) fica só: código, status, valor e data. Nada de nome, e-mail ou telefone.

## Configurações no Cloudflare

| Nome | Tipo | O que colocar |
|---|---|---|
| `PRECO_PRESENTE` | Texto | o preço, ex.: `1,00` (testes) ou `19,90` |
| `MP_ACCESS_TOKEN` | **Segredo** | o Access Token do Mercado Pago (primeiro o de TESTE) |
| `MP_WEBHOOK_SECRET` | **Segredo** | a "Assinatura secreta" dos Webhooks do Mercado Pago |
| `PRESENTES` | **Ligação KV** | o armazenamento `7entidos-presentes` |

### Como criar o servidor (uma vez só)
1. Entre em **dash.cloudflare.com** e clique em **Workers e Pages** (menu da esquerda, em "Computação").
2. Clique em **Criar** e depois em **Começar com "Hello World!"**.
3. Em nome, escreva `7entidos-pagamentos` e clique em **Implantar**.
4. Clique em **Editar código**, apague tudo o que estiver lá, cole o conteúdo do arquivo
   `servidor-pagamentos/worker.js` e clique em **Implantar**.

### Como colar a chave (segredo)
1. Em **Workers e Pages**, abra **7entidos-pagamentos**.
2. Clique em **Configurações** e depois em **Variáveis e segredos**.
3. Clique em **+ Adicionar**.
4. Em **Tipo**, escolha **Segredo**. Em **Nome**, escreva `MP_ACCESS_TOKEN`.
   Em **Valor**, cole o Access Token. Clique em **Implantar**.
5. De novo **+ Adicionar**: **Tipo** = **Texto**, **Nome** = `PRECO_PRESENTE`, **Valor** = `1,00`. **Implantar**.

Para mudar o preço depois: mesmo lugar, clique no lápis ao lado de `PRECO_PRESENTE`, troque o valor e clique em **Implantar**.
Não precisa mexer no código.

(Se o painel estiver em inglês: Workers & Pages · Create · Start with Hello World · Deploy · Edit code ·
Settings · Variables and Secrets · Add · Type: Secret / Text.)

### Bloco 3 · armazenamento, aviso do Mercado Pago e código novo (nesta ordem)
**A. Criar o armazenamento**
1. No Cloudflare, menu da esquerda: **Armazenamento e bancos de dados** > **Workers KV**.
2. **Criar instância** (ou "Create"). Nome: `7entidos-presentes`. **Criar**.

**B. Ligar o armazenamento ao servidor**
1. **Workers e Pages** > **7entidos-pagamentos** > aba **Ligações** (Bindings).
2. **Adicionar ligação** > **Namespace do KV**.
3. Nome da variável: `PRESENTES`. Namespace: `7entidos-presentes`. **Adicionar ligação**.

**C. Colar o código novo**
1. **7entidos-pagamentos** > **Editar código**, apague tudo, cole o `worker.js` novo, **Implantar**.

**D. Avisos do Mercado Pago (no painel do Mercado Pago)**
1. **Suas integrações** > **7entidos Presente** > menu da esquerda **Webhooks** > **Configurar notificações**.
2. Na aba **Modo de teste**, em URL, cole: `https://7entidos-pagamentos.buck-0ab.workers.dev/presente/aviso`
3. Em eventos, marque só **Pagamentos**. **Salvar configurações**.
4. Vai aparecer a **Assinatura secreta**. Clique para revelar e copie (não cole em nenhuma conversa).

**E. Colar a assinatura secreta no Cloudflare**
1. **7entidos-pagamentos** > **Configurações** > **Variáveis e segredos** > **+ Adicionar**.
2. **Tipo**: Segredo. **Nome**: `MP_WEBHOOK_SECRET`. **Valor**: a assinatura secreta. **Implantar**.

(Inglês: Storage & Databases > Workers KV > Create · Bindings > Add binding > KV namespace.)

## Testes locais (sem chave e sem chamar o Mercado Pago)
```
node servidor-pagamentos/testes.mjs
node servidor-pagamentos/testes-servidor.mjs
node servidor-pagamentos/testes-aviso.mjs
```
