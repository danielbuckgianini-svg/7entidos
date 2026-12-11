/* =====================================================================
   7entidos · SÓ NA PRÉVIA (Noite que acende) · Faixa 5 · Tela 13, a volta ("Guardei o seu lugar.")
   O cartão, a frase e o "Continuar" falam da MESMA fase: a do "Você parou em" (a mesma que o Continuar abre).
   · cartão: "Fase N · nome" (nomes do caminho da Noite); na Fase 7 o cartão também aparece (antes sumia);
   · frase: "Termine a Fase N e a sua plantinha cresce." / "Faltam X telas da Fase N para a sua plantinha crescer.";
   · botão: "Continuar a Fase N" (igual ao botão do "Ver o meu caminho");
   · o "Você parou em" escondido (leitor de tela) usa o mesmo nome do cartão.
   Fora da prévia (NOITE_ACENDE desligado) este arquivo não faz nada.
   ===================================================================== */
(function(){
if(typeof NOITE_ACENDE === "undefined" || !NOITE_ACENDE) return;
var PASTA = (typeof NO_SITE !== "undefined" && NO_SITE) ? "/app/" : "";
var NOME = { 1:"O que te faz bem", 2:"Seus sentidos", 3:"Sua nota", 4:"Seus porquês", 5:"Sua prova", 6:"Seu retrato", 7:"Sua surpresa" };
function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return { "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[c]; }); }
function acerta(){ var v = document.querySelector("#palco .bvolta"); if(!v) return;
  var onde = v.querySelector(".bvonde"); if(!onde) return;
  var m = /Fase\s*(\d)/.exec(onde.getAttribute("data-f5") || onde.textContent || ""); if(!m) return;
  var n = +m[1]; if(n < 1 || n > 7) return; var rot = "Fase " + n + " · " + NOME[n];
  if(!onde.hasAttribute("data-f5")) onde.setAttribute("data-f5", "Fase " + n);
  /* "Você parou em" (fica escondido quando o cartão aparece) */
  var b = onde.querySelector("b"); if(b && b.textContent !== rot) b.textContent = rot;
  /* o cartão */
  var card = v.querySelector(".na-volta");
  if(!card && n === 7){ card = document.createElement("div"); card.className = "na-volta";
    card.innerHTML = '<img src="' + PASTA + 'fotos-canva/regua-ver-o-por-do-sol-de-frente-para-o-mar.png" alt=""><span class="lbp"><span class="tag"></span><span>Guardei o seu lugar.</span></span>';
    onde.classList.add("na-esc"); onde.parentNode.insertBefore(card, onde); }
  var tag = card && card.querySelector(".tag"); if(tag && tag.textContent !== rot) tag.textContent = rot;
  /* a frase */
  var fr = v.querySelector(".bvfalta > span:last-child");
  if(fr){ var t = fr.textContent, novo = t, q = /^Falta(?:m)?\s+(\d+)\s+tela/.exec(t);
    if(/^Termine a Fase/.test(t)) novo = "Termine a Fase " + n + " e a sua plantinha cresce.";
    else if(q) novo = (q[1] === "1" ? "Falta 1 tela" : "Faltam " + q[1] + " telas") + " da Fase " + n + " para a sua plantinha crescer.";
    if(novo !== t) fr.textContent = novo; }
  /* o Continuar */
  var c = v.querySelector('.btn:not(.sec)[onclick*="seguirDeOnde"]'), ct = "Continuar a Fase " + n;
  if(c && c.textContent.trim() !== ct) c.textContent = ct; }
var pend = false;
new MutationObserver(function(){ if(pend) return; pend = true; requestAnimationFrame(function(){ pend = false; try{ acerta(); }catch(x){} }); })
  .observe(document.documentElement, { childList:true, subtree:true });
try{ acerta(); }catch(x){}
})();
