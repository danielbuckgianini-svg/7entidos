# Servidor de pagamento do Presente 7entidos (Worker "7entidos-pagamentos")

Servidor novo e separado. **Não é o "7entidos-ia"** (esse não muda).
Nenhuma chave fica escrita aqui: as chaves ficam só como **segredo** no Cloudflare.

## O que ele faz (Pix direto na nossa página, desde 30/11)
- `/presente/criar`: o site pede e ele cria um **Pix** no Mercado Pago (Checkout Transparente, "Orders API"),
  "Presente 7entidos: 1 mês de Premium", no valor de `PRECO_PRESENTE`, válido por **30 minutos**.
  Devolve para a página: o QR Code, o "Pix copia e cola", a hora em que vence e o código do presente.
  Sem login e sem conta no Mercado Pago. Só Pix.
- O Mercado Pago exige um e-mail de comprador: usamos o da empresa (`contato@bsgianini.com`), nenhum dado da pessoa.
- Só aceita pedidos de `https://7entidos.com.br` e `https://www.7entidos.com.br`.
- `/presente/aviso`: recebe o aviso do Mercado Pago (Webhook, evento **"Order (Mercado Pago)"**), confere a
  assinatura com `MP_WEBHOOK_SECRET` e pergunta direto ao Mercado Pago se o pedido foi pago. Só então marca "pago".
- `/presente/status?codigo=XXXX-XXXX`: "já foi pago?". Se o aviso ainda não chegou, ele mesmo pergunta.
- `/presente/preco`: o preço atual, para a página mostrar antes do botão.
- No armazenamento (KV `PRESENTES`) fica só: código, status, valor, data e o número do pedido no Mercado Pago.

## Presente de Natal (01/12)
Loja em **7entidos.com.br/presente/** (escondida do Google). Detalhes de uso e de atendimento: `MANUAL.md`.
- `/natal/criar`: confere o que a pessoa montou e cria o Pix + o registro `natal:TOKEN` (com o código 7S-XXXX e
  os 2 links). O mesmo número de compra devolve o mesmo Pix: nunca cobra duas vezes.
- `/presente/status`: depois de pago, devolve também o 7S-XXXX e o link "Ativar o meu mês" de quem comprou.
- `/natal/ver` e `/natal/abrir`: o link de quem recebe. Abre uma vez só; na abertura usa o código principal,
  liga 1 mês e **apaga** nomes, qualidades e recado do servidor. Antes do dia 25 (presente "No Natal") não abre.
- `/natal/enviado`: anota que quem deu tocou em "Enviar pelo WhatsApp".
- `/natal/meu-mes`: o link de quem comprou mostra o código do 2º mês (vale uma vez: no site ou no "Resgatar código").
- `/natal/recado-audio`: recado em áudio (até 60 s) de quem recebeu para quem deu, guardado no **R2** (`RECADOS`),
  um por presente, nunca entregue depois de 30 dias. `/natal/recado`: recado em texto, só se autorizado para as redes.

## Configurações no Cloudflare

| Nome | Tipo | O que colocar |
|---|---|---|
| `PRECO_PRESENTE` | Texto | o preço, ex.: `1,00` (testes) ou `19,90` |
| `MP_ACCESS_TOKEN` | **Segredo** | o Access Token do Mercado Pago (primeiro o de TESTE) |
| `MP_WEBHOOK_SECRET` | **Segredo** | a "Assinatura secreta" dos Webhooks do Mercado Pago |
| `PRESENTES` | **Ligação KV** | o armazenamento `7entidos-presentes` |
| `MP_MODO_TESTE` | Texto (**só no teste**) | `sim` = o Mercado Pago aprova o Pix de teste sozinho. **Apagar antes da produção.** |
| `RECADOS` | **Ligação R2** | o bucket `7entidos-recados` (recados em áudio do Presente de Natal) |
| `CODIGO_REVISAO` | **Segredo** | o código da revisão do Google Play (ver abaixo) |

Hoje (01/12): produção, `PRECO_PRESENTE` = `34,90`, sem `MP_MODO_TESTE`.

### Recados em áudio: R2 (uma vez só, já feito em 01/12)
1. **Armazenamento e bancos de dados** > **R2** > **Criar bucket**. Nome: `7entidos-recados`. Local: Automático.
2. No bucket: **Configurações** > **Regras de ciclo de vida** > **Adicionar regra**: prefixo `recado/`,
   **excluir objetos 30 dias** depois de criados. (A política de privacidade promete 30 dias.)
3. **Workers e Pages** > **7entidos-pagamentos** > **Ligações** > **Adicionar ligação** > **Bucket R2**.
   Nome da variável: `RECADOS`. Bucket: `7entidos-recados`.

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
3. Em eventos, marque **Order (Mercado Pago)**. **Salvar configurações**.
4. Vai aparecer a **Assinatura secreta**. Clique para revelar e copie (não cole em nenhuma conversa).

**E. Colar a assinatura secreta no Cloudflare**
1. **7entidos-pagamentos** > **Configurações** > **Variáveis e segredos** > **+ Adicionar**.
2. **Tipo**: Segredo. **Nome**: `MP_WEBHOOK_SECRET`. **Valor**: a assinatura secreta. **Implantar**.

(Inglês: Storage & Databases > Workers KV > Create · Bindings > Add binding > KV namespace.)

## Resgatar código no app (01/12)
- O app (7entidos.com.br/app, o mesmo que abre no app Android) tem o link **"Resgatar código"** na tela de entrada
  e na tela "Que bom te ver". Ele chama `/presente/usar`. Código válido = +1 mês de Premium, guardado só no celular.
- Regra do Google Play: dentro do app **não** aparece preço, botão de comprar, link para comprar código nem pedido de pagamento.

### Código de revisão do Google Play (`CODIGO_REVISAO`)
Um código só para a equipe do Google. Funciona quantas vezes for usado, não é gravado no armazenamento e não guarda
nada de quem usou. **Não escreva esse código no GitHub** (o repositório é público): ele fica só no Cloudflare e no Play Console.
1. **Workers e Pages** > **7entidos-pagamentos** > **Configurações** > **Variáveis e segredos** > **+ Adicionar**.
2. **Tipo**: Segredo. **Nome**: `CODIGO_REVISAO`. **Valor**: o código (formato `XXXX-XXXX`). **Implantar**.
3. Para trocar o código: lápis ao lado de `CODIGO_REVISAO`, novo valor, **Implantar**, e atualize o Play Console no mesmo dia.
Se o segredo não existir, o código de revisão simplesmente não funciona (os códigos normais continuam funcionando).

## Testes locais (sem chave e sem chamar o Mercado Pago)
```
node servidor-pagamentos/testes.mjs
node servidor-pagamentos/testes-servidor.mjs
node servidor-pagamentos/testes-aviso.mjs
node servidor-pagamentos/testes-resgatar.mjs
node servidor-pagamentos/testes-natal.mjs
node servidor-pagamentos/testes-natal-pix.mjs
node servidor-pagamentos/testes-natal-abrir.mjs
node servidor-pagamentos/testes-natal-meumes.mjs
node servidor-pagamentos/testes-natal-recado.mjs
```
