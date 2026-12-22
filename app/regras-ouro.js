/* =====================================================================
   7entidos · AS 3 REGRAS DE OURO (Sala 33, varredura de 10/12) · SÓ NA PRÉVIA
   Ordem do Daniel (10/12 18h06): aplicar no app inteiro os 3 padrões da avaliação.
     (1) Um toque faz uma coisa só e nada cobre o botão: botão principal sempre visível no pé da tela;
         todo toque responde na hora ou mostra "Preparando…".
     (2) O app só diz o que ela disse; o "não" dela manda.
     (3) Ela sempre sabe quanto falta e o que vem depois.
   Este arquivo cuida do que vale para TODAS as telas da regra 1. As mudanças de cada tela ficam no arquivo da tela.
   Fora da prévia (7entidos.com.br sem ?previa) não faz nada. Carregado por último.
   ===================================================================== */
(function(){
if(typeof PREVIA === "undefined" || !PREVIA) return;

var AVANCA = /^(começar|comecar|continuar|vamos|seguir|abrir|entrar|pronto|próxim|proxim|concluir|terminar|entendi|confirmar|ganhar|é isso|ver o meu|ver a minha|girar)/i;

var css = document.createElement("style"); css.id = "regrasourocss";
css.textContent = [
/* Regra 1 · o botão principal que ficaria abaixo da tela fica preso no pé, acima do "Pular" */
"#palco .ro-pe{position:sticky!important;bottom:calc(var(--ro-pe-b,16px) + env(safe-area-inset-bottom));z-index:30;box-shadow:0 0 0 6px rgba(10,17,40,.55),0 -18px 36px 14px rgba(10,17,40,.82)}",
/* Regra 1 · o toque que demora mostra "Preparando…" no próprio botão (pulsa devagar) */
".ro-prep{pointer-events:none;white-space:nowrap;animation:ropulsa 1.4s ease-in-out infinite}",
"@keyframes ropulsa{50%{opacity:.6}}",
"@media (prefers-reduced-motion:reduce){.ro-prep{animation:none;opacity:.8}}"
].join("\n");
document.head.appendChild(css);

function visivel(e){ if(!e || e.hidden) return false; var r = e.getBoundingClientRect(); if(!r.width || !r.height) return false; var cs = getComputedStyle(e); return cs.visibility !== "hidden" && cs.display !== "none" && +cs.opacity > 0.05; }

/* quanto o botão precisa ficar acima do pé: acima do "Pular" fixo, quando ele aparece */
function folgaPe(){
  var H = innerHeight, topoMin = H;
  /* o "Pular" do canto e o aviso "Podemos contar as visitas?" ficam fixos no pé: o botão fica logo acima deles */
  ["pularbtn", "aviso-estatisticas"].forEach(function(id){ var b = document.getElementById(id); if(visivel(b)){ var r = b.getBoundingClientRect(); if(r.top > H * 0.6) topoMin = Math.min(topoMin, r.top); } });
  return Math.max(16, Math.round(H - topoMin + 24));   /* 13/12 · Teste dos oito (2): 10 px deixava o "Pular" colado no botão; agora 24 px */
}

/* Regra 1 · botão principal sempre à vista */
function prendeBotao(){
  var p = document.getElementById("palco"); if(!p) return;
  p.querySelectorAll(".ro-pe").forEach(function(b){ b.classList.remove("ro-pe"); });
  var H = innerHeight;
  var bs = [].slice.call(p.querySelectorAll(".btn")).filter(function(b){
    return !b.classList.contains("sec") && !b.classList.contains("sec-auto") && visivel(b) && AVANCA.test((b.innerText || "").trim()); });
  if(!bs.length) return;
  var b = bs[bs.length - 1], r = b.getBoundingClientRect();
  if(r.top + r.height / 2 <= H - 8) return;        /* já está à vista: nada muda */
  /* 12/12 · erro 10.5 (Vera, Samuel, Ester): no "O seu dia a dia" (toque em quantas quiser) o Seguir preso no pé cobria as opções. Ali ele fica depois delas */
  if(p.querySelector(".cena:not(.sai) .rt-chips")) return;
  /* 22/12 16h30 · Ester (Yara): no fim da Fase 2 o "Continuar" preso no pé cobria "O tempo" e "No corpo"; na abertura da Fase 7 o "Seguir para a minha tarde" (2 linhas) cobria "Olha o que eu já sei de você". Ali o botão fica depois do texto. 17h: também na Luzia e na Duda */
  if(p.querySelector(".cena:not(.sai) .f2f-grade, .cena:not(.sai) .f7e-comeca")) return;
  document.documentElement.style.setProperty("--ro-pe-b", folgaPe() + "px");
  b.classList.add("ro-pe");
}

/* Regra 1 · todo toque responde: se o botão de seguir não muda a tela em 0,7 s, mostra "Preparando…".
   "Mudou a tela" = trocou a cena, o título, abriu ou fechou uma camada, ou o botão sumiu. */
function retrato(){
  var p = document.getElementById("palco"), c = p && (p.querySelector(".cena") || p.firstElementChild);
  var t = p && p.querySelector("h1,h2,h3");
  return { c: c, t: t ? t.textContent : "", n: document.body.childElementCount, s: scrollY, a: avisos() };
}
/* 22/12 · 6 testadores (B): um aviso na tela ("Escreva ou fale alguma coisa", "Falta escolher...") também é resposta: o botão não vira "Preparando…" */
function avisos(){ var L = document.querySelectorAll('.rg-aviso, [role="alert"], [role="status"]'), t = ""; for(var i = 0; i < L.length; i++){ if(visivel(L[i])) t += "|" + (L[i].textContent || "").trim(); } return t + "#" + (window.__roAviso || 0); }
function igual(a, b){ return a.c === b.c && a.t === b.t && a.n === b.n && a.a === b.a; }
document.addEventListener("click", function(ev){
  var b = ev.target && ev.target.closest && ev.target.closest(".btn, button");
  if(!b || b.disabled || !AVANCA.test((b.innerText || "").trim()) || b.closest("#prevnav")) return;
  /* 15/12 (ok do Daniel 07h01): opção de escolha que começa com "Entrar…", "Terminar…" ou "Ganhar…" (ex.: F4 "Entrar no mar e furar as ondas") não é botão de seguir: não vira "Preparando…" */
  if(b.closest(".rg-op, .rg-mot, .crg-ft, .crg-op, .rg-ops button, [data-m], [data-k]") && !/^(seguir|continuar|começar|comecar|vamos|pronto|próxim|proxim)\b/i.test((b.innerText || "").trim())) return;
  var r0 = retrato();
  setTimeout(function(){
    if(b.dataset.roRespondeu){ delete b.dataset.roRespondeu; return; }   /* 11/12: o botão já respondeu do jeito dele (ex.: "Escolha mais 1" na Galeria) */
    if(!b.isConnected || !visivel(b) || !igual(r0, retrato())) return;   /* a tela já respondeu */
    var antes = b.innerHTML;
    b.classList.add("ro-prep"); b.setAttribute("aria-busy", "true"); b.textContent = "Preparando…";
    var t0 = Date.now();
    (function espera(){
      if(!b.isConnected || !igual(r0, retrato()) || Date.now() - t0 > 30000){
        b.classList.remove("ro-prep"); b.removeAttribute("aria-busy"); if(b.isConnected && b.textContent === "Preparando…") b.innerHTML = antes; return; }
      setTimeout(espera, 250);
    })();
  }, 700);
}, true);

var pend = 0;
function agenda(){ if(pend) return; pend = requestAnimationFrame(function(){ pend = 0; prendeBotao(); setTimeout(prendeBotao, 450); }); }
function liga(){
  var p = document.getElementById("palco");
  if(p) new MutationObserver(agenda).observe(p, { childList:true, subtree:true });
  addEventListener("resize", agenda);
  document.addEventListener("click", function(){ setTimeout(prendeBotao, 350); });   /* ex.: o aviso das visitas fecha e o botão desce */
  agenda();
}
if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", liga); else liga();
})();
