# Manual curto · Presente de Natal 7entidos (Pix direto na nossa página)

Loja: **7entidos.com.br/presente/** (escondida do Google, sem link no site).
Quem recebe abre: **7entidos.com.br/p/#TOKEN**. Quem comprou ativa o mês: **7entidos.com.br/presente/meu-mes/#TOKEN**.
Recado em áudio para quem deu: **7entidos.com.br/presente/recado/#TOKEN**. Presentes dados neste celular: **/presente/reabrir/**.
Servidor: **7entidos-pagamentos** no Cloudflare. Nenhuma chave fica no GitHub.

Como funciona, em uma frase: a pessoa monta o presente, paga **um Pix** (R$ 34,90, pagamento único, não renova),
a tela muda sozinha para "Presente pronto!", ela manda o link pelo WhatsApp, quem recebe acende as 7 luzes,
ganha **1 mês de Premium** e pode gravar um recado em áudio. Quem comprou ganha **o outro mês** ("Ativar o meu mês").

---

## 1. Como mudar o preço
1. **dash.cloudflare.com** > **Workers e Pages** > **7entidos-pagamentos** > **Configurações** > **Variáveis e segredos**.
2. Lápis ao lado de **PRECO_PRESENTE** > escreva o valor com vírgula e sem "R$" (ex.: `34,90`) > **Implantar**.
3. A loja já mostra o novo valor. Um Pix que já estava na tela de alguém continua com o valor antigo até vencer (30 min).
O menor valor aceito é R$ 1,00. Valor escrito errado: a loja mostra "Não deu certo agora" e nada é cobrado.

## 2. Onde ver as vendas
- **Mercado Pago** (o dinheiro): **Atividade** (ou **Seu negócio** > **Vendas**). A venda aparece como
  "Presente 7entidos: 1 mês de Premium para duas". A "referência externa" é o código do Pix (ex.: `K7HM-4QRT`).
- **Cloudflare** (os presentes): **Armazenamento e bancos de dados** > **Workers KV** > **7entidos-presentes**.

### O que é cada linha no KV
| Linha | O que guarda |
|---|---|
| `presente:XXXX-XXXX` | o Pix: status (`aguardando`, `pago`, `usado`), valor, data, número do pedido (`ORD...`), o `par` (o mês de quem comprou) e o `natal` (o TOKEN do presente) |
| `natal:TOKEN` | o presente de Natal: nomes, para quem é, embrulho, qualidades, recado do cartão, quando abre, `situacao`, `codigo_presente` (7S-XXXX). **Os nomes, as qualidades e o recado somem quando o presente é aberto.** |
| `natalcodigo:7S-XXXX` | aponta para o TOKEN (para achar o presente pelo código do comprovante) |
| `natalmeumes:TOKEN2` | aponta para o TOKEN (o link "Ativar o meu mês" de quem comprou) |
| `natalrecado:TOKEN3` | aponta para o TOKEN (o link do recado em áudio) |
| `natalcompra:...` | evita cobrar duas vezes no clique duplo (some em 2 dias) |
| `recado_redes:...` | recado em TEXTO autorizado para as redes, sem nomes (some em 30 dias) |

`situacao` do presente: `aguardando` (Pix não pago) → `pago` → `enviado` (quem deu tocou em "Enviar pelo WhatsApp")
→ `aberto`/`ativado` (quem recebeu abriu e ganhou o mês).
Quanto tempo cada um fica: não pago, 3 dias; pago e ainda não aberto, **sem prazo** (02/12: sem prazo para ativar), mas os nomes, as qualidades e o recado ficam à parte (`natalpessoal:TOKEN`) e se apagam em 120 dias (depois disso o presente abre com o recado padrão); aberto (já sem nomes), 90 dias.
Teste de ponta a ponta de R$ 1,00: abra `7entidos.com.br/presente/#teste=` + o segredo `CODIGO_REVISAO`. Sem o código certo, vale o preço do painel.

## 3. Como achar um presente pelo código 7S-XXXX
A pessoa manda o código que aparece no comprovante (ex.: `7S-SNC5`).
1. Cloudflare > **Workers KV** > **7entidos-presentes**. No campo de busca (prefixo), digite `natalcodigo:7S-SNC5`.
2. O valor dessa linha é o **TOKEN** (12 letras). Copie.
3. Busque `natal:TOKEN`. Veja a `situacao`, o `quando` (agora/natal), o `abre_em` e o `codigo` (o código do Pix, `XXXX-XXXX`).
4. Busque `presente:XXXX-XXXX` (o `codigo` do passo 3). Veja o `status` e o `pedido` (`ORD...`): é com ele que se acha a venda no Mercado Pago.
5. O link de quem recebe é `https://7entidos.com.br/p/#TOKEN`. Se a pessoa perdeu a mensagem, mande esse link de novo.
   O link "Ativar o meu mês" de quem comprou é `https://7entidos.com.br/presente/meu-mes/#` + o valor de `token_meu_mes`.

## 4. Se um presente não abrir
Peça um print da tela de quem recebe e veja qual mensagem aparece:

| A tela mostra | O que é | O que fazer |
|---|---|---|
| "Este presente ainda não está pronto" | o Pix ainda não foi confirmado (`situacao: aguardando`) | Veja no Mercado Pago se a venda está **Aprovada**. Se sim, abra no navegador `https://7entidos-pagamentos.buck-0ab.workers.dev/presente/status?codigo=XXXX-XXXX` (o código do Pix): o servidor pergunta de novo ao Mercado Pago e marca como pago. Depois é só abrir o link do presente de novo. Se a venda não está aprovada, o Pix não foi pago. |
| "Presente não encontrado" | o link chegou cortado (presente pago não tem mais prazo para abrir) | Ache o presente pelo 7S-XXXX (item 3) e mande o link inteiro de novo. Se `natal:TOKEN` não existe mais, ele passou do prazo. |
| "Daniel te deu um presente / Abre no Natal" com a contagem | é um presente "No Natal" | Normal. Ele abre sozinho no dia 25 à meia-noite (Brasília). |
| "Este presente já foi aberto" | já foi aberto em outro celular | O mês de Premium está no celular onde foi aberto. Cada presente abre uma vez só. |
| "Este é o presente que você deu" | o link foi aberto no celular de quem comprou | Normal: é para não abrir sem querer. Se for mesmo para essa pessoa, ela toca em "Este presente é para mim". |
| "Sem internet agora" | sem conexão | Abrir de novo com internet. Nada se perde. |

**O Premium não aparece no app?** O mês fica guardado no celular e no navegador onde o presente foi aberto.
Se foi aberto dentro do WhatsApp (iPhone), peça para abrir o mesmo link no Safari ou no Chrome e tocar em "Abrir o 7entidos".
Quem comprou também pode usar o código do seu mês no **"Resgatar código"** do app (a página "Ativar o meu mês" mostra o código).

## 5. Recados em áudio (R2)
- Ficam no Cloudflare: **Armazenamento e bancos de dados** > **R2** > **7entidos-recados**. Ligação no servidor: `RECADOS`.
- **Regra de ciclo de vida:** apagar tudo da pasta `recado/` **30 dias** depois de criado. Não mexer nessa regra:
  a política de privacidade promete 30 dias.
- `recado/redes/`: quem gravou **autorizou** usar nas redes. Para publicar, baixe o arquivo **antes dos 30 dias**.
- `recado/privado/`: **não** autorizou. Só quem deu o presente ouve, pelo link do recado. Não usar para nada.
- Um recado por presente, até 60 segundos. Quem deu ouve e baixa pelo link `/presente/recado/#TOKEN3`
  (também aparece na página "Ativar o meu mês").
- Pedido de apagar antes (LGPD): ache o presente (item 3), veja `recado_audio.chave` dentro de `natal:TOKEN` e apague
  esse arquivo no R2 (abrir o arquivo > **Excluir**).

## 6. Se o botão "Pagar com Pix" der erro para todo mundo
Cloudflare > **7entidos-pagamentos** > **Logs** (ou **Observabilidade**). Os erros mais comuns:
- `preco_nao_configurado`: o PRECO_PRESENTE está vazio ou escrito errado.
- `chave_nao_configurada`: falta o MP_ACCESS_TOKEN.
- `mercadopago_erro 401`: o Access Token está errado ou vencido. Copie de novo no Mercado Pago.
- `mercadopago_erro 400` falando de e-mail: o Mercado Pago passou a recusar o e-mail da empresa (`contato@bsgianini.com`).
Outras linhas úteis: `presente_pago`, `natal_pago`, `natal_ativado`, `recado_audio`, `pedido_diferente`,
`pagamento_valor_diferente`, `consulta_pedido_erro`. Nunca mande chaves; mande só essas linhas.

**Devolver o dinheiro**, se precisar: Mercado Pago > **Atividade** > abra a venda > **Devolver dinheiro**.

## Checagens rápidas
- Servidor vivo: `https://7entidos-pagamentos.buck-0ab.workers.dev/` > deve aparecer `"ok":true`.
- Preço: `https://7entidos-pagamentos.buck-0ab.workers.dev/presente/preco` > deve mostrar o valor.
- Avisos do Mercado Pago: Suas integrações > 7entidos Presente > Webhooks, em **Produção**:
  URL `https://7entidos-pagamentos.buck-0ab.workers.dev/presente/aviso`, evento **Order (Mercado Pago)**.
- Em produção **não pode existir** a variável `MP_MODO_TESTE` no Cloudflare.
- Regras do Google Play: dentro do app **não** aparece preço, botão de comprar nem link para a loja.
  O app Android só abre endereços que começam com `/app/`; a loja (/presente, /p) sempre abre no navegador.
