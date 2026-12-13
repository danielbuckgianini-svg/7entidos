# 7entidos · regras fixas (ler antes de mexer)

O Daniel é leigo: falar simples, um bloco de cada vez, mostrar a prévia de cada bloco e só publicar no fim, depois do ok dele.
A prévia fica na branch `site-novo-sala33` (já tem os desvios das páginas antigas). O `main` é o que está no ar.
Antes de mexer, conferir o que outras conversas já mudaram no `main` e trazer para a prévia.

## Links para baixar o app (regra de 05/12)
- **Todo link de baixar o app usa `https://7entidos.com.br/baixar` com etiqueta** (`utm_source`, `utm_medium`, `utm_campaign`).
  Nunca o link direto da loja (`play.google.com/store/...`) em página, botão, post, convite, e-mail ou anúncio.
- Botões do site: `https://7entidos.com.br/baixar?utm_source=site&utm_medium=botao&utm_campaign=app`.
- Convite do fim da Fase 1 (app): `https://7entidos.com.br/baixar?utm_source=convite&utm_medium=mensagem&utm_campaign=fase1_retrato`.
- QR Code dos vídeos e cartazes: `https://7entidos.com.br/baixar` (sem etiqueta vira `qrcode / video_cartaz / app`).
- A única página com o link direto da Google Play é a própria `/baixar`, que repassa a etiqueta para a loja.
- Na `/baixar`, quem vem do convite, quem usa Android e quem está dentro do app Android não vê link de planos.

## Instagram
- App: **@app.7entidos** (`https://www.instagram.com/app.7entidos/`).
- Reality: **@reality7entidos** (`https://www.instagram.com/reality7entidos/`).
- 12/12 (Daniel): o site é só do app. O rodapé (`js/rodape.js`) e a página inicial mostram só o @app.7entidos; o @reality7entidos fica só na `/reality`.

## Conteúdo
- Nunca inventar números, depoimentos nem fontes.
- Não usar as palavras terapia, tratamento, cura, ansiedade, depressão. Única frase permitida: "O 7entidos não é terapia nem tratamento."
- Nada de "melhorar" ou "se cuidar". Linguagem neutra.
- Fotos só realistas.

## Visual (linha "Noite que acende", escolhida pelo Daniel em 11/12; a Cafuné saiu)
- Um guia só de cores e letras para o site e o app: dourado `#F5C542`, noite azul `#0A1128` / `#111B3D`, creme `#F4ECDC`, verde `#5CCF8A`; letras Fraunces (títulos) e Nunito Sans (texto), servidas de `/app/fontes/`.
- Fundo azul-noite e foto real grande em primeiro lugar; cartão creme com letra escura só onde se lê; dourado só no que encanta (botão principal com relevo).
- Perspectiva C: fotos como cartões que flutuam (sombra longa + fio de luz em cima); texto nunca inclinado. No site, tudo isso mora em `css/noite.css` (carregado por último nas páginas).
- Logo: a MANDALA colorida, sempre. O "7" sem cor só onde a mandala não dá leitura (favicon, ícone mini).
- Letra mínima de 18 px; botões com no mínimo 56 px de altura.
- Rótulos com letra normal e só a primeira maiúscula (nada em CAIXA ALTA).
- A Brisa nova (`app/brisa-nova.jpg`) em todo lugar; a mandala só como marca.

## App da Google Play (Android)
- Nunca aponta para o site nem para pagamento fora da loja (sem preço, sem botão de compra, sem link de planos).
- A ciência da fase abre dentro do app, sem link para planos.

## Privacidade e código
- Caixas de consentimento (LGPD) sempre desmarcadas.
- Nada de chaves, senhas ou tokens no código.

## IA das Fases 6 e 7 (trava do Daniel, 13/12)
- TRAVA 1 · AVISO ANTES: quem for desligar a IA, ou fazer qualquer mudança que a desligue, avisa o Daniel ANTES ("vou desligar a IA" + o motivo) e espera a decisão dele. Sem o sim dele, a IA não é desligada.
- TRAVA 2 · NO CÓDIGO: `.github/workflows/publicar.yml` roda `ferramentas/checa-ia.js` antes de cada publicação e bloqueia a subida se a Fase 6 ou a Fase 7 não chamarem a IA, ou se a IA estiver desligada.
- A IA só pode ser desligada com o consentimento do Daniel (gravado na Central). Ninguém troca `"ligada"` para `false` em `app/ia.json`, nem baixa `maxPorPessoaDia` para 0, nem tira a chamada da IA da Fase 6 ou da Fase 7 sem esse ok.
- Nenhuma versão nova da Fase 6, nem outra mudança, vai ao ar sem a IA funcionando. Antes de toda subida ao main: `node ferramentas/checa-ia.js --no-ar` tem de passar, e o teste do caminho inteiro em 390 px tem de mostrar a IA gerando texto na Fase 6. Se falhar, não sobe.
