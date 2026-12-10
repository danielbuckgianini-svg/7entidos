/* =====================================================================
   7entidos · CORREÇÕES DO HACKATHON (10/12) · Sala 33 · branch hackathon-1012
   Pendência "sala33-hackathon-1012" (campo specCorrecoes). Carregado por último.
   PARTE 1 · TRAVAS: o que vale para várias telas fica aqui; o que é de uma tela só fica no arquivo da tela
   (procure "hackathon, trava N" no código).
   ===================================================================== */
(function(){
if(typeof PREVIA === "undefined" || !PREVIA) return;
function tq(){ try{ click(); }catch(x){} }

var css = document.createElement("style"); css.id = "hackathon1012css";
css.textContent = [
/* trava 3 · a tela que sai não segura o toque (a nova entra em ~0,2 s, antes 0,45 s) */
".cena.sai{animation-duration:.18s!important;pointer-events:none!important}",
/* trava 3 · Texturas: as 4 fotos e o "Nenhuma dessas" cabem sem rolar; o cartão inteiro é o botão */
".f2j-tex{gap:10px}.f2j-tex button{aspect-ratio:4/3!important}.f2j-tex img,.f2j-tex span{pointer-events:none}",
/* trava 4 · "Isso leva 1 minuto" nos momentos de olhos fechados */
".vleva{font-size:19px;font-weight:700;margin:10px 0 2px;color:#f5e6b8}",
/* trava 9 · a lista da Fase 4 não pula quando a dica muda de tamanho */
"#rgmdica{min-height:2.9em;display:flex;align-items:center;justify-content:center;margin:6px 0}",
".rg-mot .rg-mtag{min-width:5.2em;text-align:right;flex:none}",
".rg-mot,.rg-mot.sel,.rg-mot.sel2{transform:none!important;transition:background .15s,border-color .15s!important}"
].join("\n");
document.head.appendChild(css);

/* trava 3 · fim da Fase 1: o "Seguir" responde desde o 1º segundo (antes, só depois da animação) */
(function(){
  var p = document.getElementById("palco"); if(!p) return;
  new MutationObserver(function(){
    var c = p.querySelector(".cena:not(.sai)"); if(!c || !c.querySelector("#rtfim") || c.dataset.hk1) return; c.dataset.hk1 = "1";
    setTimeout(function(){ var f = c.querySelector("#rtfim"); if(f && c.isConnected) f.classList.add("on"); }, 400);
  }).observe(p, { childList:true });
})();

/* trava 1 · "Seguir para a Fase 7" (carta do fim da Fase 6) abre a Fase 7 direto: sem a tela extra da chave */
(function(){
  var segue = window.jfSegueDaCarta;
  if(typeof segue === "function") window.jfSegueDaCarta = function(n){ if(n === 6) window.HK_F7_DIRETO = Date.now(); return segue.apply(this, arguments); };
  var chave = window.f7Chave;
  if(typeof chave === "function") window.f7Chave = function(){
    if(window.HK_F7_DIRETO && Date.now() - window.HK_F7_DIRETO < 8000 && typeof window.f7eGira === "function"){ window.HK_F7_DIRETO = 0; return window.f7eGira(); }
    return chave.apply(this, arguments); };
})();

/* trava 10 · nunca janelas empilhadas: o que abre SOZINHO (planos, carta) espera a janela que está aberta fechar.
   O que abre pelo toque dela abre na hora (e fecha a outra janela de compartilhar, que nunca fica embaixo). */
var ultimoToque = 0;
document.addEventListener("pointerdown", function(){ ultimoToque = Date.now(); }, true);
document.addEventListener("click", function(){ ultimoToque = Date.now(); }, true);
function temJanela(){ return !!document.querySelector(".ct-ver,#cfx") || ["pl-tela","gccor","rgmodal","f7cov","vx"].some(function(id){ var m = document.getElementById(id); return m && m.getClientRects().length > 0 && getComputedStyle(m).display !== "none"; }); }
window.HK_TEM_JANELA = temJanela;
function esperaLivre(fn){ var n = 0; (function tenta(){ if(temJanela() && n++ < 80) return setTimeout(tenta, 1500); fn(); })(); }
function liga10(){
  if(window.PLANOS && typeof PLANOS.abre === "function" && !PLANOS.abre._hk){
    var ab = PLANOS.abre;
    PLANOS.abre = function(){ var a = arguments, self = this;
      if(Date.now() - ultimoToque < 900 || !temJanela()) return ab.apply(self, a);
      return new Promise(function(ok){ esperaLivre(function(){ Promise.resolve(ab.apply(self, a)).then(ok, function(){ ok(false); }); }); }); };
    PLANOS.abre._hk = 1; }
}
liga10(); setTimeout(liga10, 1500);
})();
