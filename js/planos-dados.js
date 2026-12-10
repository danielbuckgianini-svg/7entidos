/* 7entidos · PREÇOS E ITENS DOS PLANOS · um lugar só (Sala 33, Bloco 3, 03/12/2026)
   A página /planos e os cartões da página inicial leem DAQUI. Mude o preço só aqui e os dois mudam juntos.
   Atenção: o valor cobrado no Pix vem do servidor de pagamentos (servidor-pagamentos/worker.js).
   Se mudar um preço aqui, mude lá também. */
window.PLANOS7 = {
  PRECO: {
    pro:     { mensal:{ txt:"R$ 19,90", por:"mês" }, anual:{ txt:"R$ 199", por:"ano", mes:"R$ 16,58" } },
    premium: { mensal:{ txt:"R$ 29,90", por:"mês" }, anual:{ txt:"R$ 299", por:"ano", mes:"R$ 24,92" } }
  },
  /* 09/12 · PREÇO OPÇÃO A (ok do Daniel): o site vende UMA coisa só, a Recarga 7entidos.
     É o Pro de 1 mês no servidor de pagamentos (escolha "pro-mensal", R$ 19,90): abre as Fases 3 a 7. */
  RECARGA: { txt:"R$ 19,90", por:"30 dias", frase:"Paga uma vez, vale 30 dias. Sem renovação automática." },
  NOME: { gratis:"Grátis", pro:"Pro", premium:"Premium", recarga:"Recarga 7entidos" },
  FRASE: { recarga:"As Fases 3 a 7 abertas por 30 dias.", gratis:"Para conhecer, no seu tempo.", pro:"Suas sensações começam em 7 dias.", premium:"Suas sensações começam em 3 dias." },
  /* a tabela completa (página /planos) */
  ITENS: [
    /* 03/12 · lista conferida no código do app (fase7.js, liberacao.js, fim-do-dia.js, fase3-regua.js).
       Saíram por NÃO existirem no app hoje: Hall da Fama com foto/áudio, Versão para ouvir e Retrato do mês.
       Refazer uma fase: o Grátis não tem, porque o botão fica dentro da Fase 7. */
    { ic:"✦", t:"Quando a Fase 7 abre",        gratis:"Fases 1 e 2",                  pro:"No dia 7",           premium:"No dia 3" },
    { ic:"☀", t:"Sensações por dia",           gratis:"1 de amostra (fim da Fase 2)", pro:"2 (manhã e tarde)",  premium:"3 (manhã, tarde e noite)" },
    { ic:"✚", t:"Pedir mais",                  gratis:null,                           pro:"Mais 3 por dia",     premium:"Mais 6 por dia" },
    { ic:"🃏", t:"Rodada do Coringa",           gratis:null,                           pro:"2 por semana",       premium:"3 por semana" },
    { ic:"↺", t:"Refazer uma fase",            gratis:null,                           pro:"5 por semana",       premium:"Sem limite" },
    { ic:"◑", t:"Resumo do mês do Fim do dia", gratis:null,                           pro:null,                 premium:"Cores, nota média e coisas boas" },
    { ic:"↩", t:"Rever os resumos das Fases 1 e 2", gratis:null,                      pro:null,                 premium:"Sempre que quiser" }
  ]
};
