# Firebase do Presente de Natal 7entidos

Quem lê e grava no Firebase é **só o servidor** `7entidos-pagamentos` (Cloudflare), com uma conta de serviço.
O site (navegador) nunca fala direto com o Firebase. As regras (`firestore.rules` e `storage.rules`) bloqueiam
todo acesso de fora. **Nenhuma chave fica no GitHub.**

## Onde fica cada presente
Firestore > coleção **`presentes`** > um documento por presente, com o nome igual ao código (ex.: `7S-K7HM`).

| Campo | O que é | Exemplo |
|---|---|---|
| `codigo` | código do presente | `7S-K7HM` |
| `nomeQuemDa` | nome de quem dá | `Daniel` |
| `nomeQuemRecebe` | nome de quem recebe | `Ana` |
| `paraQuem` | `filho`, `mae`, `conjuge`, `pai` ou `irmao` | `mae` |
| `embrulho` | `classico`, `aconchego` ou `brilho` | `brilho` |
| `qualidades` | até 3, da lista fixa de 10 | `["Força","Carinho"]` |
| `quando` | `agora` ou `natal` | `natal` |
| `abreEm` | data e hora em que abre (Natal = 25/12 00:00 de Brasília) | `2026-12-25T03:00:00Z` |
| `statusPagamento` | `aguardando`, `pago`, `expirado` ou `cancelado` | `pago` |
| `valorCentavos` | sempre 3500 (R$ 35,00) | `3500` |
| `pedidoMercadoPago` | número do pedido no Mercado Pago | `ORD01...` |
| `pagoEm` | quando o Pix caiu | `2026-12-01T15:02:00Z` |
| `links.quemRecebe` | link para quem ganha | `https://7entidos.com.br/presente/abrir/#...` |
| `links.quemComprou` | link "Ativar o meu mês" | `https://7entidos.com.br/presente/meu-mes/#...` |
| `chaveRecebe`, `chaveComprou` | a parte secreta de cada link (32 sinais) | — |
| `criadoEm` | quando o presente foi montado | — |

Campos que entram depois: Bloco 5 (recado em áudio, autorização das redes, mês ativado de cada um).

O **código 7S-XXXX não abre o presente**: ele é curto (dá para adivinhar). Quem abre são os links, que têm
uma chave longa e aleatória. A chave vai depois do `#`, então nem aparece nos registros do servidor.

O que quem recebe escreve na "Fase 1" (as 7 linhas) **fica só no celular dela**, como no resto do app
(`METODO-GUARDA-CHUVA.md`). Não vai para o Firebase.

## Como criar (uma vez só)
1. Entre em **console.firebase.google.com** com a conta da empresa > **Adicionar projeto**. Nome: `7entidos-presente`.
   Pode desligar o Google Analytics.
2. Menu da esquerda: **Firestore Database** > **Criar banco de dados** > local **southamerica-east1 (São Paulo)** >
   **Modo de produção**.
3. Aba **Regras**: apague tudo, cole o conteúdo de `firebase/firestore.rules`, **Publicar**.
4. Menu: **Storage** > **Começar** > mesmo local. Aba **Regras**: cole `firebase/storage.rules`, **Publicar**.
   (O Storage pode pedir o plano Blaze, com cartão. Ele só é usado no Bloco 5, para o recado em áudio.)
5. Engrenagem > **Configurações do projeto** > aba **Contas de serviço** > **Gerar nova chave privada**.
   Baixa um arquivo `.json`. **Não mande esse arquivo em nenhuma conversa e não coloque no GitHub.**
6. Do arquivo, copie para o Cloudflare (**7entidos-pagamentos** > Configurações > Variáveis e segredos):
   - `project_id` → `FIREBASE_PROJECT_ID` (Texto)
   - `client_email` → `FIREBASE_CLIENT_EMAIL` (Segredo)
   - `private_key` → `FIREBASE_PRIVATE_KEY` (Segredo, o texto inteiro, de `-----BEGIN` até `KEY-----`)
   Depois, apague o arquivo `.json` do computador.
