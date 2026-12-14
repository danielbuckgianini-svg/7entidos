/* 14/12 · APP DA LUZIA (ambiente 2, mulheres de 18 a 29) · Sala 33.
   Só carrega para quem entrou pelo link 7entidos.com.br/luzia (ou /app/?amb=luzia). O app da Yara não lê este arquivo.
   Tudo o que é só da Luzia mora aqui (textos, ajustes de tela) e em luzia.css. O que ainda depende do escopo final
   (conversa Henrique + Bento + Nizan) fica nas tabelas do começo deste arquivo, fáceis de trocar. */
(function(){
  if(window.AMBIENTE !== "luzia") return;
  document.documentElement.classList.add("amb-luzia");
  try{ document.title = "7entidos · app da Luzia"; }catch(e){}
  try{ if(localStorage.getItem("7e_publico") !== "luzia") localStorage.setItem("7e_publico", "luzia"); }catch(e){}
})();
