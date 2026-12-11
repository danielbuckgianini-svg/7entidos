/* =====================================================================
   7entidos · O BAÚ DE GUARDADOS · SÓ NA PRÉVIA (08/12, ordem ordem-sala33-fase7-ritual-embrulho-0812)
   Decisões do Daniel (voz 08/12 15:48–15:59): o baú aparece DESDE A FASE 1, ganha luz a cada fase, NUNCA mostra o que tem dentro
   (só o gesto "guardei mais uma coisa sua"), e só ABRE na entrada da Fase 7 com "Desde a Fase 1 eu venho guardando isso pra você...".
   Depois, todo dia, as surpresas da Fase 7 saem do baú (fase7-entrega.js). A boneca fica de fora desta versão.
   Imagem: Baú Redondo Esmaltado com a mandala oficial (Drive, PASTA CENTRAL, v2), recortada em 5 estados: app/bau/bau-0..4.webp
   (0 fechado · 1 fio de luz · 2 luz na fresta e na fechadura · 3 brilhando forte · 4 aberto). Fases 4 e 6 usam a imagem anterior com um brilho a mais.
   Guardado só no celular: "7e_bau" { visto: última fase mostrada, aberto: quando abriu }.
   ===================================================================== */
(function(){
if(typeof PREVIA === "undefined" || !(PREVIA || (typeof F67_NOVAS !== "undefined" && F67_NOVAS))) return;   /* 10/12: no oficial, só o baú da Fase 7 (o baú nas Fases 1 a 6 fica só na prévia) */
var K = "7e_bau";
function img(a){ return ((typeof NO_SITE !== "undefined" && NO_SITE) ? "/app/" : "") + a; }
function ler(){ try{ return JSON.parse(localStorage.getItem(K) || "null") || { visto:0, aberto:null }; }catch(x){ return { visto:0, aberto:null }; } }
function grava(b){ try{ localStorage.setItem(K, JSON.stringify(b)); }catch(x){} }
function feitas(){ try{ return FICHA.fasesFeitas(); }catch(x){ return 0; } }
var CALMO = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
/* fase → imagem e brilho extra */
var EST = { 0:[0,0], 1:[0,0], 2:[1,1], 3:[2,0], 4:[2,1], 5:[3,0], 6:[3,1] };
function estado(k){ return k >= 7 ? [4, 0] : EST[Math.max(0, Math.min(6, k))]; }
var css = document.createElement("style");
css.textContent =
 ".bau{display:flex;gap:14px;align-items:center;margin:14px 0;padding:12px 14px;border-radius:18px;background:rgba(16,26,58,.6);border:1.5px solid rgba(245,197,66,.35);text-align:left}" +
 ".bau img{flex:none;width:96px;height:96px;object-fit:cover;border-radius:50%;-webkit-mask-image:radial-gradient(circle,#000 58%,transparent 72%);mask-image:radial-gradient(circle,#000 58%,transparent 72%)}" +
 ".bau img.b1{filter:drop-shadow(0 0 8px rgba(245,197,66,.55)) brightness(1.08)}" +
 ".bau p{margin:0;font-size:19px;line-height:1.35;font-weight:700;color:#f4ecdc}.bau small{display:block;font-size:18px;font-weight:600;color:#c9d1ea;margin-top:4px}" +
 ".bau.novo img{animation:baupulsa 1.6s ease-in-out 3}" +
 "@keyframes baupulsa{0%,100%{transform:scale(1)}50%{transform:scale(1.08);filter:drop-shadow(0 0 16px #f5c542) brightness(1.2)}}" +
 ".bau-grande{display:block;width:260px;max-width:80%;height:auto;margin:6px auto 4px;-webkit-mask-image:radial-gradient(circle,#000 56%,transparent 71%);mask-image:radial-gradient(circle,#000 56%,transparent 71%)}" +
 ".bau-grande.b1{filter:drop-shadow(0 0 14px rgba(245,197,66,.6)) brightness(1.1)}" +
 "@media (prefers-reduced-motion:reduce){.bau.novo img{animation:none}}";
document.head.appendChild(css);
/* o cartão do baú (nunca mostra o que tem dentro) */
function cartao(k, novo){ var e = estado(k);
  return '<div class="bau' + (novo ? ' novo' : '') + '"><img src="' + img("bau/bau-" + e[0] + (typeof NOITE_ACENDE !== "undefined" && NOITE_ACENDE ? "-r" : "") + ".webp") + '" alt="O seu baú de guardados, fechado"' + (e[1] ? ' class="b1"' : '') + '>' +
    '<p>' + (novo ? "Guardei mais uma coisa sua aqui dentro." : k >= 1 ? "O seu baú de guardados." : "Este é o seu baú de guardados.") +
    '<small>' + (k >= 6 ? "Está quase não cabendo. Ele abre na Fase 7." : "Ele só abre na Fase 7.") + '</small></p></div>'; }
/* imagem grande (para a Fase 7) */
window.BAU_IMG = function(k, cls){ var e = estado(k); return '<img class="bau-grande' + (e[1] ? ' b1' : '') + (cls ? ' ' + cls : '') + '" src="' + img("bau/bau-" + e[0] + (typeof NOITE_ACENDE !== "undefined" && NOITE_ACENDE ? "-r" : "") + ".webp") + '" alt="' + (k >= 7 ? "O baú aberto, com luz saindo de dentro" : "O baú de guardados, brilhando") + '">'; };
window.BAU_ABERTO = function(){ return !!ler().aberto; };
window.BAU_ABRE = function(){ var b = ler(); b.aberto = b.aberto || Date.now(); b.visto = 7; grava(b); };
window.BAU_FECHA_TESTE = function(){ var b = ler(); b.aberto = null; grava(b); };   /* só para o botão de demonstração da prévia */
/* depois de terminar uma fase: "guardei mais uma coisa sua" (uma vez por fase) */
function guardou(){ var b = ler(), k = feitas(); if(b.aberto || k < 1 || k >= 7) return null; var novo = k > (b.visto || 0); if(novo){ b.visto = k; grava(b); } return { k:k, novo:novo }; }
window.BAU_CARTAO = function(){ var g = guardou(); if(!g) return ""; if(g.novo) try{ window.SFX && SFX.depois("bau-luz", 500); }catch(x){}   /* 08/12 · som do baú ganhando luz (prévia): Shine 11 */ return cartao(g.k, g.novo); };
if(!PREVIA) return;
/* fim das Fases 3 a 6: junto com a festa da plantinha */
var festa0 = window.plantaFestaHTML;
if(typeof festa0 === "function") window.plantaFestaHTML = function(f){ var h = festa0.apply(this, arguments); var c = ""; try{ c = window.BAU_CARTAO(); }catch(x){} return h + c; };
/* tela inicial (Fases 1 e 2 também): o baú aparece embaixo da plantinha */
var inicio0 = window.plantaTelaInicio;
if(typeof inicio0 === "function") window.plantaTelaInicio = function(){ var r = inicio0.apply(this, arguments);
  setTimeout(function(){ try{ var c = document.querySelector("#palco .cena:not(.sai)") || document.getElementById("palco"); if(!c || c.querySelector(".bau")) return;
    var h = window.BAU_CARTAO(); if(!h) return; var w = document.createElement("div"); w.innerHTML = h;
    var alvo = c.querySelector(".btn"); if(alvo && alvo.parentNode) alvo.parentNode.insertBefore(w.firstChild, alvo); else c.appendChild(w.firstChild); }catch(x){} }, 450);
  return r; };
})();
