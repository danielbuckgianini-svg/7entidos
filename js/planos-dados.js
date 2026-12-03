/* 7entidos · PREÇOS E ITENS DOS PLANOS · um lugar só (Sala 33, Bloco 3, 03/12/2026)
   A página /planos e os cartões da página inicial leem DAQUI. Mude o preço só aqui e os dois mudam juntos.
   Atenção: o valor cobrado no Pix vem do servidor de pagamentos (servidor-pagamentos/worker.js).
   Se mudar um preço aqui, mude lá também. */
window.PLANOS7 = {
  PRECO: {
    pro:     { mensal:{ txt:"R$ 19,90", por:"mês" }, anual:{ txt:"R$ 199", por:"ano", mes:"R$ 16,58" } },
    premium: { mensal:{ txt:"R$ 29,90", por:"mês" }, anual:{ txt:"R$ 299", por:"ano", mes:"R$ 24,92" } }
  },
  NOME: { gratis:"Grátis", pro:"Pro", premium:"Premium" },
  FRASE: { gratis:"Para conhecer, no seu tempo.", pro:"Suas sensações começam em 7 dias.", premium:"Suas sensações começam em 3 dias." },
  /* a tabela completa (página /planos) */
  ITENS: [
    { ic:"☀", t:"Sensações por dia",    gratis:"1 de amostra (fim da Fase 2)", pro:"2 (manhã e tarde)", premium:"3 (manhã, tarde e noite)" },
    { ic:"✚", t:"Pedir mais",           gratis:null,          pro:"Mais 3 por dia",    premium:"Mais 6 por dia" },
    { ic:"♛", t:"Hall da Fama",         gratis:null,          pro:"Aberto, com foto",  premium:"Aberto, com foto ou áudio" },
    { ic:"♪", t:"Versão para ouvir",    gratis:null,          pro:null,                premium:"Áudio de 1 minuto" },
    { ic:"◐", t:"Retrato do mês",       gratis:null,          pro:"Completo",          premium:"Completo + cartão para WhatsApp" },
    { ic:"✦", t:"Quando a Fase 7 abre", gratis:"Fases 1 e 2", pro:"No dia 7",          premium:"No dia 3" }
  ],
  /* as bolinhas curtas dos cartões da página inicial (ícone + 2 ou 3 palavras), tiradas da tabela acima */
  BOLINHAS: {
    gratis:  [["✦","Fases 1 e 2"],["☀","Sensação de amostra"]],
    pro:     [["✦","As 7 fases"],["☀","2 sensações/dia"],["♛","Hall da Fama"]],
    premium: [["✦","As 7 fases"],["☀","3 sensações/dia"],["♪","Versão para ouvir"]]
  }
};
