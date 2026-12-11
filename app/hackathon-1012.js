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
  var f6c = window.f6kChave;
  if(typeof f6c === "function") window.f6kChave = function(){ window.HK_F7_DIRETO = Date.now(); return f6c.apply(this, arguments); };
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

/* ===================== PARTE 2 · PLANOS CONSOLIDADOS ===================== */
var css2 = document.createElement("style");
css2.textContent = [
".hk-aviso{max-width:440px;margin:0 auto;text-align:center}.hk-aviso .vd-aviso{text-align:left}",
".hk-aviso .vd-bts{grid-template-columns:1fr}.hk-aviso .vd-bts .btn.sec{all:unset;cursor:pointer;min-height:48px;font:700 18px Manrope,system-ui,sans-serif;color:#f4ecdc;text-decoration:underline;text-underline-offset:4px;text-align:center}",
".hk-um{max-width:440px;margin:18px auto 0}"
].join("\n");
document.head.appendChild(css2);

/* Conflito 4 · aviso diário (Fase 1): tela própria entre o retrato e a Fase 2, com um botão só;
   depois, "Começar a Fase 2", também sozinho. */
(function(){
  var c2 = window.comecar2; if(typeof c2 !== "function" || !window.VD || !VD.avisoHTML) return;
  var feito = false;
  window.comecar2 = function(){
    var h = feito ? "" : VD.avisoHTML(1);
    if(!h) return c2.apply(this, arguments);
    feito = true; tq();
    mostra('<div class="hk-aviso"><div class="rot">Fase 1 completa</div><h2>Um aviso por dia?</h2>' + h + '</div>', function(c){
      VD.ligaAviso(c, 1);
      var cx = c.querySelector("[data-vd-aviso]");
      new MutationObserver(function(_, mo){ if(!c.querySelector(".vd-ok")) return; mo.disconnect();
        c.insertAdjacentHTML("beforeend", '<div class="hk-um"><button class="btn" type="button" onclick="comecar2()">Começar a Fase 2 →</button></div>'); }).observe(cx, { childList:true, subtree:true });
    });
  };
})();

/* F2 · o momento do cheiro com 3 opções (a 1ª é o cheiro dela, larga) */
css2.textContent += "\n.viagens.tres{display:grid;grid-template-columns:1fr 1fr;gap:10px}.viagens.tres>.opt:first-child{grid-column:1/-1}.viagens.tres>.opt:first-child img{aspect-ratio:16/9;object-fit:cover}" +
  "\n.hk-som{max-width:440px;margin:12px auto 0;padding:10px 14px;border-radius:16px;border:1.5px solid rgba(245,197,66,.45);background:rgba(245,197,66,.08)}.hk-som p{margin:0 0 8px;font:700 19px/1.35 Manrope,system-ui,sans-serif}" +
  ".hk-som .hk-sb{display:flex;gap:10px;justify-content:center}.hk-som button{all:unset;cursor:pointer;min-height:48px;padding:0 20px;border-radius:999px;border:1.5px solid rgba(244,236,220,.6);font:800 18px Manrope,system-ui,sans-serif}";

/* F2 · checar o som antes dos jogos: na abertura da Fase 2, "Está ouvindo a Brisa?" (Não → dica do volume e legenda ligada) */
(function(){
  var p = document.getElementById("palco"); if(!p) return;
  new MutationObserver(function(){
    var c = p.querySelector(".cena:not(.sai)"); if(!c || c.dataset.hkSom) return;
    var r = (typeof R !== "undefined" && typeof pos !== "undefined") ? R[pos] : null; if(!r || r.t !== "abre2") return;
    c.dataset.hkSom = "1"; var alvo = c.querySelector(".prontos"); if(!alvo) return;
    /* 11/12 · bloco1_listaSala33, erro 3 (Vera): o quadro entrava ACIMA do "Começar os jogos" depois que a tela já estava pronta e empurrava o botão do dedo. Agora entra embaixo do botão: o botão não se mexe. */
    alvo.insertAdjacentHTML("afterend", '<div class="hk-som" role="group" aria-label="Teste do som"><p>Está ouvindo a Brisa?</p><div class="hk-sb"><button type="button" data-s="sim">Sim</button><button type="button" data-s="nao">Não</button></div></div>');
    var bx = c.querySelector(".hk-som");
    bx.addEventListener("click", function(ev){ var b = ev.target.closest("[data-s]"); if(!b) return; tq();
      try{ resp.som_ok = b.dataset.s; }catch(x){}
      if(b.dataset.s === "sim"){ bx.innerHTML = "<p>Ótimo. Os jogos têm som.</p>"; return; }
      bx.innerHTML = "<p>Aumente o volume e confira se o celular não está no silencioso. Enquanto isso, a legenda fica ligada.</p>";
      try{ var lb = c.querySelector(".vlegb,[id*=leg]"); if(lb && lb.getAttribute("aria-pressed") !== "true") lb.click(); }catch(x){} });
  }).observe(p, { childList:true });
})();

/* F3 · a legenda dos números antes das cenas e o nome da faixa embaixo do número */
css2.textContent += "\n.rg-legenda{display:grid;gap:6px;max-width:380px;margin:14px auto 6px;text-align:left}.rg-legenda div{display:flex;align-items:center;gap:12px;padding:6px 12px;border-radius:12px;background:rgba(255,255,255,.05)}" +
  ".rg-legenda b{flex:none;min-width:58px;text-align:center;padding:4px 0;border-radius:10px;background:var(--k);color:#15110a;font:800 19px Manrope,system-ui,sans-serif}.rg-legenda span{font:700 19px Manrope,system-ui,sans-serif}" +
  "\n.rg-esc.rg-esc-nome button{display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.1}.rg-esc.rg-esc-nome button small{display:block;font-size:13px;font-weight:700;margin-top:3px;opacity:.9}";

css2.textContent += "\n.ti-liga{list-style:none;padding:0;margin:10px auto 4px;max-width:420px;text-align:left}.ti-liga li{font:600 19px/1.4 Manrope,system-ui,sans-serif;padding:6px 0 6px 26px;position:relative}.ti-liga li:before{content:'';position:absolute;left:6px;top:15px;width:10px;height:10px;border-radius:50%;background:#f5c542}" +
  "\n.f6k-guardo{max-width:440px;margin:10px auto;text-align:left}.f6k-guardo ul{margin:6px 0 0;padding:0;list-style:none}.f6k-guardo li{font:600 20px/1.4 Fraunces,Georgia,serif;padding:10px 14px;margin:8px 0;border-radius:14px;background:rgba(245,197,66,.1);border:1px solid rgba(245,197,66,.4)}" +
  "\n.hk-pisca{animation:hkpisca .5s ease 2}@keyframes hkpisca{50%{color:#f5c542;transform:scale(1.04)}}";
})();
