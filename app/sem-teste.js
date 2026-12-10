/* =====================================================================
   7entidos · NO AR PARA TODOS (10/12 noite, ok do Daniel) · tira do app oficial o que é só de teste
   A versão nova (antes só na prévia) agora vale para todas. Algumas telas ainda trazem botões e notas de teste
   escritos no meio do conteúdo ("(só na prévia)", "(só no teste)", "De onde veio", "O que foi para a IA").
   Fora do link da prévia (TESTE_PREVIA), eles somem assim que aparecem. No link da prévia, nada muda.
   ===================================================================== */
(function(){
if(typeof TESTE_PREVIA === "undefined" || TESTE_PREVIA) return;
var RE = /\((só na prévia|só no teste)\)|^\s*só na prévia\s*:|^\s*só na prévia\b|modo teste|vídeo (novo )?da brisa em gravação|validar a prévia/i;
var SEL = "button,a,details,summary,p,small,span,label,.f7e-prev,.f7e-ia,.f7e-onde,.rg-nota,.rg-tag,.cj-trocar";
var css = document.createElement("style");
css.textContent = ".f7e-prev,.f7e-ia,.f7e-onde,.cj-trocar,.rg-tag,#f3cerebro,#prevnav,.vbtn,#libbtn,#pl-prev,#limpabtn,#libpainel{display:none!important}";
document.head.appendChild(css);
function limpa(raiz){
  if(!raiz || !raiz.querySelectorAll) return;
  raiz.querySelectorAll(SEL).forEach(function(el){
    if(el.dataset.semTeste) return;
    var t = (el.textContent || "").trim(); if(!t || t.length > 140) return;
    if(!RE.test(t)) return;
    var alvo = el.tagName === "SUMMARY" ? el.closest("details") || el : el;
    /* a caixinha que só existe para o botão de teste some junto */
    var pai = alvo.parentElement;
    alvo.dataset.semTeste = "1"; alvo.style.setProperty("display", "none", "important");
    if(pai && pai !== document.body && pai.id !== "palco" && !pai.classList.contains("cena") && [].every.call(pai.children, function(c){ return c.dataset.semTeste || getComputedStyle(c).display === "none"; }) && (pai.textContent || "").trim().length <= t.length + 2)
      pai.style.setProperty("display", "none", "important");
  });
}
var fila = null;
new MutationObserver(function(){ if(fila) return; fila = requestAnimationFrame(function(){ fila = null; limpa(document.body); }); })
  .observe(document.documentElement, { childList:true, subtree:true, characterData:true });
document.addEventListener("DOMContentLoaded", function(){ limpa(document.body); });
limpa(document.body);
})();
