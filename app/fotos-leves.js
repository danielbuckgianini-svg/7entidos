/* 08/12 · Sala 33 (pendencias/fotos-fase3-vazias-0712) — só na prévia.
   Causa: as fotos do Canva têm 800×800 e ~300 KB cada. No celular com internet fraca, a tela com 8 cartões
   levava de 8 a 20 segundos para mostrar as fotos: os cartões ficavam vazios (fundo escuro).
   Agora a prévia usa a mesma foto em versão leve (fotos-canva/leve/<nome>.webp, 480 px, ~25 KB).
   Se a versão leve não existir, volta sozinha para a foto original (nunca fica sem foto por causa disso). */
(function(){
var PREV = !/^(www\.)?7entidos\.com\.br$/i.test(location.hostname) || /[?&]previa/.test(location.search);
if(!PREV || /[?&]publico/.test(location.search)) return;
var RE = /^(.*fotos-canva\/(?:nova-f6\/)?)([^\/?#]+)\.(png|jpe?g)(\?[^#]*)?$/i;   /* 12/12: + as fotos finais da Fase 6 nova (fotos-canva/nova-f6/leve/) */
function troca(im){
  if(!im || im.tagName !== "IMG" || im.dataset.leve) return;
  var s = im.getAttribute("src") || "", m = s.match(RE); if(!m) return;
  im.dataset.leve = "1"; im.dataset.orig = s; im.decoding = "async";
  im.setAttribute("src", m[1] + "leve/" + m[2] + ".webp");
}
function varre(n){ if(n.nodeType !== 1) return; if(n.tagName === "IMG") troca(n); else if(n.querySelectorAll) n.querySelectorAll('img[src*="fotos-canva/"]').forEach(troca); }
/* se a versão leve falhar, volta para a original antes do aviso de "foto do Canva" */
document.addEventListener("error", function(e){ var im = e.target;
  if(im && im.tagName === "IMG" && im.dataset.leve === "1" && im.dataset.orig){ e.stopImmediatePropagation(); im.dataset.leve = "volta"; im.setAttribute("src", im.dataset.orig); } }, true);
new MutationObserver(function(ms){ ms.forEach(function(m){
  if(m.type === "attributes"){ var im = m.target; if(im.dataset.leve === "1" && im.getAttribute("src") !== im.dataset.orig && !/\/leve\//.test(im.getAttribute("src"))){ delete im.dataset.leve; } troca(im); }
  else m.addedNodes.forEach(varre); }); }).observe(document.documentElement, { childList:true, subtree:true, attributes:true, attributeFilter:["src"] });
})();
