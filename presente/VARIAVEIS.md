# Variáveis de ambiente da Loja do Presente de Natal

Todas ficam no Cloudflare: **Workers e Pages** > **7entidos-pagamentos** > **Configurações** > **Variáveis e segredos**.
Nenhuma fica no GitHub. O site em si (GitHub Pages) não tem nenhuma chave.

| Nome | Tipo | Para quê | Já existe? |
|---|---|---|---|
| `MP_ACCESS_TOKEN` | Segredo | Access Token do Mercado Pago (conta da empresa). Primeiro o de **teste** | sim |
| `MP_WEBHOOK_SECRET` | Segredo | "Assinatura secreta" do webhook do Mercado Pago | sim |
| `MP_MODO_TESTE` | Texto | `sim` só durante o teste. **Apagar antes da venda real** | sim (teste) |
| `PRECO_PRESENTE` | Texto | `35,00` | sim (trocar o valor) |
| `FIREBASE_PROJECT_ID` | Texto | ID do projeto do Firebase | **criar** |
| `FIREBASE_CLIENT_EMAIL` | Segredo | e-mail da conta de serviço do Firebase | **criar** |
| `FIREBASE_PRIVATE_KEY` | Segredo | chave privada da conta de serviço | **criar** |
| `FIREBASE_STORAGE_BUCKET` | Texto | nome do Storage (para o recado em áudio, Bloco 5) | **criar** |
| `CODIGO_REVISAO` | Segredo | código da revisão do Google Play (já existe, não mexer) | sim |

Ligação que já existe: `PRESENTES` (KV), usada pelos códigos antigos XXXX-XXXX do app.

Possíveis no Bloco 3 (se escolhermos mandar o comprovante por e-mail): uma chave de um serviço de e-mail
(ex.: `EMAIL_API_KEY`, Segredo). Confirmo antes de criar.
