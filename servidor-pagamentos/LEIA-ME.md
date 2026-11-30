# Servidor de pagamento do Presente 7entidos (Worker "7entidos-pagamentos")

Servidor novo e separado. **Não é o "7entidos-ia"** (esse não muda).
Nenhuma chave fica escrita aqui: as chaves ficam só como **segredo** no Cloudflare.

## O que ele faz hoje (Bloco 2)
- Endereço `/presente/criar`: o site pede, ele cria a cobrança no Mercado Pago
  ("Presente 7entidos: 1 mês de Premium"), só Pix, com o valor de `PRECO_PRESENTE`,
  e devolve o link da tela de Pix e o código do presente (ex.: `K7HM-4QRT`).
- Só aceita pedidos de `https://7entidos.com.br` e `https://www.7entidos.com.br`.
- Páginas de volta: `7entidos.com.br/previa-presente/volta/?resultado=aprovado | pendente | recusado`.

## Configurações no Cloudflare

| Nome | Tipo | O que colocar |
|---|---|---|
| `PRECO_PRESENTE` | Texto | o preço, ex.: `1,00` (testes) ou `19,90` |
| `MP_ACCESS_TOKEN` | **Segredo** | o Access Token do Mercado Pago (primeiro o de TESTE) |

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

## Testes locais (sem chave e sem chamar o Mercado Pago)
```
node servidor-pagamentos/testes.mjs
node servidor-pagamentos/testes-servidor.mjs
```
