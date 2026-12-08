# Coringa Rei · servidor (Cloudflare Worker "7entidos-rei")

O Rei é a "receita" do 7entidos: escolhe as 5 surpresas do dia da Fase 7. A lógica fica **só no servidor**.

## O que está pronto (08/12)
- `rei-logica.js`: as regras do Rei (surpresas presas às pontes confirmadas, rotina, 4 degraus, 14 dias sem repetir, nota e "não quero", contraste, ritual, surpresa dourada, memória nota 10, estações, datas dela, termômetro semanal, lembranças da época, novidade no caminho, natureza na rotina). "Gente parecida" e "boa notícia" prontas para ligar, mas **desligadas**.
- `eventos.js`: rotina semanal dos eventos de Santos (A Tribuna como fonte principal; prefeitura, Sesc e Sympla de reforço). Só guarda nome, data, local, endereço, preço e link. Só aceita data futura + endereço + preço, em fonte oficial ou em 2 fontes. Apaga o que já passou.
- `worker-base.js`: as rotas `/rei/sugestoes` e `/rei/eventos` e o gatilho semanal.
- `montar.sh`: gera `worker.js` (um arquivo só, para colar no painel).

## O que falta (precisa do Daniel no Cloudflare; nenhuma chave é necessária)
1. Criar o Worker `7entidos-rei` e colar o `worker.js`.
2. Criar um KV chamado `REI` e ligar ao Worker com o nome `REI`.
3. Criar o gatilho semanal (Cron Trigger) `0 9 * * 1`.
4. Conferir o endereço da agenda de cada fonte em `eventos.js` (podem ter mudado).
5. Avisar a Sala 33 o endereço do Worker, para a prévia parar de usar a cópia de teste.

Enquanto isso, só na prévia do site, o app carrega `rei-logica.js` como substituto de teste.
