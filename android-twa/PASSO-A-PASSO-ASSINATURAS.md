# Passo a passo: vender as assinaturas no app Android (Google Play)

Escrito em 02/12 para o Daniel. Os nomes dos menus podem mudar um pouco no Play Console. Se algum não bater, me mande um print.

---

## Parte 1 · Deixar o servidor falar com o Google (faça primeiro: o Google pode levar até 36 horas para liberar)

1. Entre em **console.cloud.google.com** com a conta do Google da DBGIANINI.
2. No topo, escolha ou crie um projeto (ex.: "7entidos-pagamentos").
3. Na busca do topo, digite **Google Play Android Developer API**, abra o resultado e clique em **Ativar**.
4. No menu da esquerda: **IAM e administrador → Contas de serviço → Criar conta de serviço**.
   - Nome: `7entidos-pagamentos`. Clique em **Criar e continuar** e depois em **Concluído**. Não precisa dar nenhum papel aqui.
5. Clique na conta criada e vá em **Chaves → Adicionar chave → Criar nova chave → JSON → Criar**.
   Baixa um arquivo `.json`. **Ele é uma senha: não mande no chat, nem por e-mail ou WhatsApp.**
6. Copie o e-mail da conta de serviço. Ele termina em `@...iam.gserviceaccount.com`.
7. No **Play Console**, vá em **Usuários e permissões → Convidar novos usuários**.
   - Cole o e-mail da conta de serviço.
   - Em **Permissões do app**, adicione o app 7entidos.
   - Marque **Ver dados financeiros** e **Gerenciar pedidos e assinaturas**.
   - Clique em **Convidar usuário**.
   - Se o Play Console pedir para "vincular um projeto do Google Cloud" (em **Configuração → Acesso à API**), vincule o projeto do item 2.
8. No **Cloudflare**, abra o Worker **7entidos-pagamentos** e vá em **Configurações → Variáveis e segredos → Adicionar**.
   - Tipo: **Segredo**. Nome: `GOOGLE_PLAY_CONTA`. Valor: abra o arquivo `.json` num bloco de notas, copie **tudo** e cole.
   - Salve.
9. Ainda no Worker, clique em **Editar código**, apague tudo, cole o `servidor-pagamentos/worker.js` novo e clique em **Implantar**.

## Parte 2 · Gerar e enviar o app novo (versão 3, "1.2.0")

1. No GitHub, abra o Codespaces do projeto (branch `main`) e rode no terminal:
   `bash android-twa/assinar-no-codespaces.sh`
   O script pede a senha da chave de envio. É a mesma de sempre.
2. Na pasta `para-baixar`, clique com o botão direito em `app-release.aab` e escolha **Download**.
3. No **Play Console**, vá em **Testar e lançar → Teste interno → Criar nova versão**.
   Envie o `app-release.aab`. Em "Notas da versão", escreva: `Assinaturas Pro e Premium.` Depois clique em **Próxima → Salvar e publicar**.
4. Coloque o seu e-mail na lista de testadores do **Teste interno**, se ainda não estiver, e instale o app pelo link de teste.

## Parte 3 · Cadastrar as 4 assinaturas (Bloco B)

Só funciona **depois** que a versão 3 foi enviada (Parte 2).
Caminho: **Monetizar com o Google Play → Produtos → Assinaturas → Criar assinatura**.

Por que 4 assinaturas, e não 2: em apps como o nosso, a peça do Google sempre cobra o **primeiro** plano de cada assinatura. Com uma assinatura e um plano só em cada, a pessoa consegue escolher entre mensal e anual.

| ID do produto (copie igual) | Nome | Plano básico: ID | Período | Preço no Brasil |
|---|---|---|---|---|
| `premium_mensal` | 7entidos Premium (mensal) | `mensal` | 1 mês | R$ 29,90 |
| `premium_anual`  | 7entidos Premium (anual)  | `anual`  | 1 ano | R$ 299,00 |
| `pro_mensal`     | 7entidos Pro (mensal)     | `mensal` | 1 mês | R$ 19,90 |
| `pro_anual`      | 7entidos Pro (anual)      | `anual`  | 1 ano | R$ 199,00 |

Para cada linha da tabela:
1. **Criar assinatura**: digite o ID do produto e o nome e clique em **Criar**. **O ID não pode ser trocado depois.**
2. Preencha a descrição curta, por exemplo: `Todas as fases do 7entidos no ritmo do Premium.`
3. **Adicionar plano básico**:
   - ID: `mensal` ou `anual`.
   - Tipo: **Renovação automática**.
   - Período de faturamento: **Mensal** ou **Anual**.
   - Deixe ligado o **Permitir que o usuário assine de novo**.
4. Em **Preços**, clique no lápis do **Brasil** e digite o preço da tabela. Para os outros países, deixe o Google converter.
5. **Não crie oferta.** Assim fica **sem dias grátis de teste**.
6. Clique em **Salvar** e depois em **Ativar**.

## Parte 4 · Comprar de teste sem pagar de verdade

1. No Play Console, vá em **Configuração → Teste de licença**. Em alguns lugares aparece como "Configurações → Teste de licença".
2. Adicione o seu e-mail do Google, o mesmo do celular, e salve.
3. No celular, abra o app de teste e compre. Na tela do Google aparece "cartão de teste, sempre aprovado". Nada é cobrado.
   Nas compras de teste, o "mês" passa em poucos minutos e a assinatura renova no máximo 6 vezes. Depois disso ela acaba sozinha, e o app deve voltar ao Grátis.

## Parte 5 · Taxa de 15%

- Pelas páginas de ajuda do Google, **assinaturas que renovam sozinhas já pagam 15%**, sem precisar se inscrever.
- Para as outras vendas pelo Google, a taxa de 15% sobre o primeiro US$ 1 milhão por ano exige inscrição. O caminho é **Play Console → (tela inicial de todos os apps) Configuração → Contas de desenvolvedor associadas**. Se aparecer **Aceitar e inscrever**, leia e aceite. Se aparecer "inscrito", não precisa fazer nada.
- Fontes: [Taxas de serviço do Google Play](https://support.google.com/googleplay/android-developer/answer/112622), [Inscrição nos 15%](https://support.google.com/googleplay/android-developer/answer/10632485).
