/* =====================================================================
   7entidos · IDENTIDADE NOVA · BLOCO 2 · LETRA E BOTÕES (10/12) · SÓ NA PRÉVIA
   ordem-sala33-identidade-nova-1012 (referência https://claude.ai/artifact/LCw5AfKUiaSsXhVX3oQfLN)
   1) Títulos em Fraunces 600; textos e botões em Atkinson Hyperlegible; mínimo 18 px; frases importantes 22 px; entrelinha 1,4.
   2) Um botão de ação por tela, na cor de ação da luz (a cor vem do luzes.js; o "um só" vem do umOuro do Bento), toque de 48 dp ou mais.
   3) "Voltar" pequeno, em texto, no topo (sai a pílula grande).
   4) "Pular" sempre no rodapé, à esquerda, em texto; a tela ganha espaço embaixo para ele nunca cobrir conteúdo.
   5) Topo de toda fase: "Fase N · nome da fase" + plantinha pequena à direita (igual em todas as fases, inclusive a 3).
   ===================================================================== */
(function(){
if(typeof PREVIA === "undefined" || !PREVIA) return;
var NOMES = ["", "Escolhas", "Jogos", "A sua régua", "Motivos", "Testes", "Validação", "Sensações do dia"];
document.documentElement.classList.add("letra2");

var css = [
/* 1) letra */
"html.letra2 body{line-height:1.4}",
"html.letra2 #palco h1,html.letra2 #palco h2,html.letra2 #palco h3,html.letra2 .retratotit,html.letra2 #rgmodal h2,html.letra2 .rgmodal h2{font-family:Fraunces,Georgia,serif!important;font-weight:600!important;letter-spacing:0!important;line-height:1.2!important}",
"html.letra2 #palco h2{font-size:max(26px,1em)}",
"html.letra2 #palco p,html.letra2 #palco li,html.letra2 #palco label{line-height:1.4}",
"html.letra2 .btn,html.letra2 button{font-family:'Atkinson Hyperlegible',system-ui,sans-serif}",
"html.letra2 #palco .btn{min-height:56px}",
/* 3) Voltar pequeno em texto, no topo */
"html.letra2 #voltar{background:transparent!important;border:0!important;box-shadow:none!important;min-height:48px!important;padding:0 10px!important;font:700 18px/1 'Atkinson Hyperlegible',system-ui,sans-serif!important;color:var(--luz-texto,#f4ecdc)!important;text-decoration:underline;text-underline-offset:4px}",
/* 4) Pular no rodapé, à esquerda, em texto */
"html.letra2 #pularbtn{left:12px!important;right:auto!important;top:auto!important;bottom:calc(10px + env(safe-area-inset-bottom))!important;background:var(--luz-fundo2,#0b1131)!important;border:0!important;box-shadow:none!important;min-height:48px!important;padding:0 12px!important;font:700 18px/1 'Atkinson Hyperlegible',system-ui,sans-serif!important;color:var(--luz-texto,#f4ecdc)!important;text-decoration:underline;text-underline-offset:4px;border-radius:12px!important}",
"html.letra2 body.tem-pular #palco{padding-bottom:84px!important}",
"html.letra2 body.tem-pular #limpabtn{bottom:calc(68px + env(safe-area-inset-bottom))!important}",   /* só existe na prévia: sobe para não cobrir o Pular */
/* 5) topo: Fase N · nome + plantinha à direita */
"html.letra2 #const{max-width:calc(100% - 178px)}",
"html.letra2 #const .xde7{display:flex!important;align-items:center;gap:10px;min-width:0}",
"html.letra2 #const .l2-fase{font:600 20px/1.2 Fraunces,Georgia,serif;color:var(--luz-texto,#f4ecdc);white-space:normal}",
"html.letra2 #const .xde7 .selo{flex:none}",
"html.letra2 #const #mtopo{display:none!important}",
"html.letra2 #const .l2-pl{all:unset;box-sizing:border-box;cursor:pointer;flex:none;width:48px;height:48px;border-radius:12px;overflow:hidden;display:grid;place-items:center}",
"html.letra2 #const .l2-pl img{width:48px;height:48px;object-fit:cover}",
"html.letra2 #const .l2-pl svg{display:none}",
"html.letra2 #const #plmini{display:none!important}",
"html.letra2 #const .l2-conta{display:block;font:700 18px/1.1 Manrope,system-ui,sans-serif;color:var(--luz-acao,#f5c542);margin-top:2px;white-space:nowrap}"
].join("\n");
var st = document.createElement("style"); st.id = "letra2css"; st.textContent = css; document.head.appendChild(st);

/* a fase que a tela que está aberta diz no rótulo de cima ("Fase 3 · A sua régua", "Fase 5 · Testes · parte 1 de 4") */
function faseDaTela(){
  var p = document.getElementById("palco"); if(!p) return 0;
  var cs = p.querySelectorAll(".cena:not(.sai)"), c = cs.length ? cs[cs.length - 1] : p;   /* a tela que está entrando (a que sai ainda pode estar no palco) */
  var r = c.querySelector(".rot"); if(!r) return 0;
  var m = /^\s*Fase\s*(\d)\b/i.exec(r.textContent || "");
  return m && +m[1] >= 1 && +m[1] <= 7 ? +m[1] : 0;
}
/* topo igual em todas as fases */
var CORES = ["#f5c542","#dcb6ff","#ff86c0","#ff8a3d","#5ccf8a","#7fd3ff","#a78bfa"];
function topo(){
  var x = document.getElementById("xde7"); if(!x) return;
  var proprio = !!x.querySelector(".l2-fase"), txt, n;
  if(proprio){ n = +x.dataset.fonte || 0; txt = x.dataset.fonteTxt || ""; }   /* já é o nosso topo: vale a fase que o app informou por último */
  else {
    txt = x.textContent || ""; var m = /Fase\s*(\d)/i.exec(txt);
    if(!m){ if(x.dataset.l2) { delete x.dataset.l2; } return; }
    n = +m[1]; x.dataset.fonte = n; x.dataset.fonteTxt = txt;
  }
  if(n < 1 || n > 7) return;
  /* 10/12 · o topo segue a fase que a TELA diz: quando uma fase leva para outra (ex.: Fase 4 sem a régua volta para a abertura
     da Fase 3, ou um pulo pela barra da prévia), o rótulo da tela ("Fase 3 · A sua régua") manda; antes o topo ficava na fase anterior */
  var nt = faseDaTela();
  if(nt && nt !== n){ n = nt; txt = ""; }
  /* 10/12 · Regra de ouro 3 (Sala 33, varredura): o topo antigo da Fase 2 dizia quantos jogos ela já fez ("3 de 7"); o topo novo tinha apagado.
     O contador volta embaixo do nome da fase, ("3 de 7 jogos"). Nas outras fases a própria tela já conta. */
  var cm = n === 2 && /(\d+)\s*de\s*(\d+)/.exec(txt.replace(/Fase\s*\d/i, "")), conta = cm ? cm[1] + " de " + cm[2] + " jogos" : "";
  /* 10/12 · hackathon (regra do app): "Fase X de 7 · uns N min" no topo, sempre */
  var MIN = {1:7, 2:10, 3:10, 4:5, 5:8, 6:9, 7:3};
  if (typeof NOITE_ACENDE !== "undefined" && NOITE_ACENDE) { MIN[2] = 8; MIN[3] = 7; MIN[6] = 3; }   /* 11/12 · encurtar: F2 sem 2 momentos de 1 min; F3 ~6-7 min (análise do Vicente) */
  if (window.NOVA_F6) MIN[6] = 3;   /* 13/12 · teste Ester/Daniel: a F6 nova (4 jogos, 19 toques) leva ~2,5 min; antes dizia 8 */
  if (typeof CORR !== "undefined" && CORR && !(typeof TESTE_PREVIA !== "undefined" && TESTE_PREVIA)) MIN[5] = 4;   /* 13/12 · Sala 33 · F5 curta: 10 duplas, ~4 min */   /* 12/12 · a nova Fase 6 (só na prévia): ~8 min */
  if(n === 6 && !window.AMBIENTE && window.NOVA_F6 && typeof window.f6nConta === "function"){ var c6 = window.f6nConta(); if(c6) conta = c6; }   /* 19/12 · rejogo da Yara: a F6 conta os jogos, não "uns 3 min" */
  /* 22/12 · Vera (Yara 5.5): o topo dizia "uns 7 min" do começo ao fim, até em "Fase 1 completa". Na Yara o tempo aparece só na 1ª tela da fase;
     depois o topo mostra "Fase N de 7", sem tempo. As Fases 2 e 6 seguem com a conta de jogos. Luzia e Duda não mudam. */
  if(!window.AMBIENTE && !conta){ var cz = document.querySelector("#palco .cena:not(.sai)") || document.getElementById("palco"), T9 = window.__f9Tempo = window.__f9Tempo || {};
    if(T9.n !== n){ T9.n = n; T9.cena = cz; T9.foi = false; } else if(cz && T9.cena && cz !== T9.cena) T9.foi = true;
    if(T9.foi) conta = "\u200b"; }
  conta = conta || ("uns " + MIN[n] + " min");   /* 13/12 · Teste dos oito (5): "uns 8 min · 3 de 7 jogos" quebrava em 2 linhas no celular; na Fase 2 fica só "3 de 7 jogos" */
  if(conta === "\u200b") conta = "";
  var chave = "f" + n + "|" + conta;
  if(x.dataset.l2 === chave && proprio) return;
  x.dataset.l2 = chave;   /* 13/12 · teste Daniel (item 13): o " de 7" vai num pedaço próprio, que some no topo estreito (topo2.js) */
  x.innerHTML = '<i class="selo" aria-hidden="true" style="--c:' + CORES[n-1] + '">' + n + '</i><span class="l2-fase" aria-label="Fase ' + n + ' de 7, ' + NOMES[n] + '">Fase ' + n + '<span class="l2-de7"> de 7</span>' + (conta ? '<small class="l2-conta">' + conta + '</small>' : '') + '</span>';
  var c = document.getElementById("const"), pl = c && c.querySelector(".l2-pl");
  if(c && !pl && typeof window.plantaMiniHTML === "function"){
    try{
      pl = document.createElement("button"); pl.type = "button"; pl.className = "l2-pl";
      pl.setAttribute("aria-label", "Sua plantinha. Toque para a Brisa dizer em que fase você está.");
      pl.innerHTML = window.plantaMiniHTML();
      pl.onclick = function(){ if(typeof window.plantaToca === "function") window.plantaToca(); };
      c.appendChild(pl);
    }catch(e){}
  }
}
function pular(){ var b = document.getElementById("pularbtn"); document.body.classList.toggle("tem-pular", !!(b && !b.hidden)); }
function liga(){
  var c = document.getElementById("const");
  if(c) new MutationObserver(function(){ topo(); }).observe(c, { childList:true, subtree:true, characterData:true });
  var pa = document.getElementById("palco"), pend = 0;   /* a tela trocou: confere se o topo ainda diz a fase certa */
  if(pa) new MutationObserver(function(){ if(pend) return; pend = requestAnimationFrame(function(){ pend = 0; topo(); }); }).observe(pa, { childList:true, subtree:true });
  var b = document.getElementById("pularbtn");
  if(b) new MutationObserver(pular).observe(b, { attributes:true, attributeFilter:["hidden"] });
  topo(); pular();
}
if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", liga); else liga();
})();
