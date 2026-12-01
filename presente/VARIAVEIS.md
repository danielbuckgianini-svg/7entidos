# Variáveis de ambiente da Loja do Presente de Natal

Tudo fica no Cloudflare: **Workers e Pages** > **7entidos-pagamentos** > **Configurações** > **Variáveis e segredos**.
Nenhuma fica no GitHub (o repositório é público). O site em si (GitHub Pages) não tem nenhuma chave.

| Nome | Tipo | Para quê | Situação |
|---|---|---|---|
| `MP_ACCESS_TOKEN` | Segredo | Access Token do Mercado Pago (conta da empresa). Primeiro o de **teste** | já existe |
| `MP_WEBHOOK_SECRET` | Segredo | "Assinatura secreta" do webhook do Mercado Pago (o servidor confere antes de liberar) | já existe |
| `MP_MODO_TESTE` | Texto | `sim` só no teste. **Apagar antes da venda real** | já existe (teste) |
| `PRECO_PRESENTE` | Texto | `35,00` | já existe: **trocar o valor para 35,00** |
| `CODIGO_REVISAO` | Segredo | código da revisão do Google Play (não mexer) | já existe |
| `PRESENTES` | Ligação KV | onde ficam os presentes (`7entidos-presentes`) | já existe |

Só no Bloco 5 (recado em áudio), se aprovado: uma ligação de arquivos **R2** (ex.: `RECADOS`) para guardar o áudio.
Confirmo com você antes de criar.
