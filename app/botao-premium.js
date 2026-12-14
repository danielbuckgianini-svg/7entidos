/* =====================================================================
   7entidos · BOTÃO "MEU MOMENTO / MEU CANTINHO PREMIUM" · SÓ NA PRÉVIA
   08/12 · pendência botao-premium-todas-fases-0712 (ordem do Daniel de 07/12, aprovada por voz)
   Bloco 1 · botão fixo, sempre no mesmo lugar (no topo, à direita da logo), nas telas das Fases 1 a 6.
             Fica dentro da faixa do topo: nunca cobre o texto e nunca interrompe a fase.
             Premium não vê. Pro vê, e o botão leva só ao cartão do Premium.
   Bloco 2 · teste de nome: metade vê "Meu momento Premium", metade "Meu cantinho Premium".
             Sorteio fixo por pessoa (guardado no celular em "7e_premium_nome").
   Bloco 3 · ao tocar: janelinha com o que ela ganha (com foto) → "Ver os planos" → tela dos planos (o preço só aparece lá).
             "Agora não" bem visível.
   Bloco 4 · no fim de cada fase, o botão brilha por alguns segundos (sem pop-up).
   Bloco 5 · medição sem dado pessoal: quantas vezes cada nome foi visto, tocado, levou aos planos e a uma compra.
             Vai para o Google Analytics (o mesmo do Firebase) só fora da prévia e só depois do "OK" das estatísticas.
             Na prévia, conta só no celular ("7e_premium_conta") para o teste.
   Benefícios: tirados da tabela dos planos (planos.js, itens()), sem inventar nada.
   ===================================================================== */
(function(){

function ic7(g){ var m = { "✦":"brilho", "♥":"coracoes" }; return window.IC7 && m[g] ? IC7(g, m[g]) : g; }   /* 10/12 prévia: ícone de traço fino */
if(typeof PREVIA === "undefined" || !PREVIA) return;
/* 10/12 · hackathon (regra do app): a Recarga NUNCA aparece no meio de uma fase. O botão fixo do topo ("Abrir as fases" / "Ver a Recarga")
   sai das telas das fases; a Recarga fica só na tela própria, entre a Fase 2 e a Fase 3. */
if(window.HK_SEM_BOTAO_RECARGA !== false) return;
var KN = "7e_premium_nome", KC = "7e_premium_conta";
/* 10/12 · aviso-geral-sem-pro-premium-1012: não existe mais Pro nem Premium, só a Recarga (abre as Fases 3 a 7). */
var NOMES = { momento:"Abrir as fases", cantinho:"Ver a Recarga" };
var NOMES_BR = { momento:"Abrir<br>as fases", cantinho:"Ver a<br>Recarga" };
function lsGet(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
function lsSet(k, v){ try{ localStorage.setItem(k, v); }catch(e){} }
var qual = lsGet(KN); if(!NOMES[qual]){ qual = Math.random() < 0.5 ? "momento" : "cantinho"; lsSet(KN, qual); }
function tq(){ try{ click(); }catch(e){} }
function img(a){ return ((typeof NO_SITE !== "undefined" && NO_SITE) ? "/app/" : "") + a; }
function plano(){ try{ return window.LIB ? LIB.plano().tipo : "gratis"; }catch(e){ return "gratis"; } }

/* ---------- Bloco 5 · medição ---------- */
function ev(nome, extra){
  var c = {}; try{ c = JSON.parse(lsGet(KC) || "{}") || {}; }catch(e){}
  c[qual] = c[qual] || {}; c[qual][nome] = (c[qual][nome] || 0) + 1; lsSet(KC, JSON.stringify(c));
  var real = !(typeof TESTE_PREVIA!=="undefined"&&TESTE_PREVIA) && !(typeof RECARGA_TESTE!=="undefined"&&RECARGA_TESTE);
  if(real) try{ if(window.gtag && !window["ga-disable-G-0GPWW3EZZF"]) gtag("event", nome, Object.assign({ nome_botao:qual, plano:plano() }, extra || {})); }catch(e){}
}
var visto = false;

/* ---------- Bloco 1 · o botão ---------- */
var b = document.createElement("button"); b.type = "button"; b.id = "prembtn"; b.className = "prembtn";
b.innerHTML = '<span aria-hidden="true">✦</span><b>' + NOMES_BR[qual] + '</b>';
b.setAttribute("aria-label", NOMES[qual]);
b.onclick = function(){ tq(); ev("premium_botao_toque"); janela(); };

function faseDaTela(){ var t = document.getElementById("const"); if(!t || t.hidden) return 0;
  var m = /FASE\s*(\d)/i.exec(t.innerText || ""); return m ? +m[1] : 0; }
function confere(){
  var topo = document.querySelector(".topo"), n = faseDaTela(), p = plano();
  var camp = false; try{ camp = !!(window.LIB && LIB.plano().gratis7); }catch(e){}   /* 13/12 21h20: na campanha grátis até domingo o botão da Recarga aparece (a janela mostra a contagem regressiva) */
  var mostra = topo && !topo.hidden && n >= 3 && n <= 6 && (p === "gratis" || camp) && !document.getElementById("pl-tela");   /* 10/12 · item 20: não aparece nas Fases 1 e 2 (cedo demais) */
  if(mostra && b.parentNode !== topo) topo.appendChild(b);
  b.hidden = !mostra;
  if(mostra && !visto){ visto = true; ev("premium_botao_visto"); }
  if(mostra && brilhaPendente){ brilhaPendente = false; brilha(); }
  /* Bloco 4 · terminou uma fase (de 1 a 6)? */
  var f = 0; try{ f = window.FICHA ? FICHA.fasesFeitas() : 0; }catch(e){}
  if(feitas == null) feitas = f;
  else if(f > feitas){ feitas = f; if(f <= 6){ if(mostra) brilha(); else brilhaPendente = true; } }
}
var feitas = null, brilhaPendente = false;
function brilha(){ b.classList.remove("brilha"); void b.offsetWidth; b.classList.add("brilha"); setTimeout(function(){ b.classList.remove("brilha"); }, 4200); }
setInterval(confere, 800);

/* ---------- Bloco 3 · a janelinha ---------- */
function janela(){
  fechaJ(); var pro = false;
  var itens = [["✦","As Fases 3 a 7 abrem","por 30 dias"],["♥","Tudo o que você fez","fica com você"],["↺","Sem renovação automática","renova só se quiser"]];
  var o = document.createElement("div"); o.id = "premjan"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-labelledby", "premjan-t");
  o.innerHTML = '<div class="cx">' +
    '<div class="ft"><img src="' + img("fotos-canva/sentir-radiante.png") + '" alt=""></div>' +
    '<h2 id="premjan-t">Recarga 7entidos</h2>' + (window.GRATIS_AVISO ? GRATIS_AVISO() : "") +
    '<p class="sub">' + "O que a Recarga abre:" + '</p>' +
    '<ul>' + itens.map(function(i){ return '<li><i aria-hidden="true">' + ic7(i[0]) + '</i><span><b>' + i[1] + '</b><small>' + i[2] + '</small></span></li>'; }).join("") + '</ul>' +
    '<button type="button" class="btn" data-a="planos">' + "Ver a Recarga" + '</button>' +
    '<button type="button" class="btn sec" data-a="nao">Agora não</button></div>';
  document.body.appendChild(o);
  o.addEventListener("click", function(e){ var x = e.target.closest("button");
    if(!x){ if(e.target === o){ tq(); fechaJ(); } return; }
    tq(); fechaJ();
    if(x.dataset.a === "planos"){ ev("premium_botao_planos");
      try{ sessionStorage.setItem("7e_premium_veio", qual); }catch(e){}
      if(window.PLANOS) PLANOS.abre("botao_premium", { soPremium:pro, nome:qual }); }
    else ev("premium_botao_agora_nao"); });
  document.addEventListener("keydown", esc);
  setTimeout(function(){ var x = o.querySelector("[data-a=planos]"); if(x) x.focus({ preventScroll:true }); }, 50);
}
function esc(e){ if(e.key === "Escape") fechaJ(); }
function fechaJ(){ var o = document.getElementById("premjan"); if(o) o.remove(); document.removeEventListener("keydown", esc); }

/* chamado pelo planos.js quando a compra dá certo (ou quando vai para o Pix do site) */
window.PREMIUM_BTN = { nome:function(){ return qual; },
  comprou:function(origem, p){ if(origem === "botao_premium") ev("premium_botao_compra", { plano_comprado:p }); },
  foiAoPix:function(origem, p){ if(origem === "botao_premium") ev("premium_botao_pix", { plano_escolhido:p }); },
  contagem:function(){ try{ return JSON.parse(lsGet(KC) || "{}"); }catch(e){ return {}; } },
  _sorteia:function(q){ qual = NOMES[q] ? q : qual; lsSet(KN, qual); b.innerHTML = '<span aria-hidden="true">✦</span><b>' + NOMES_BR[qual] + '</b>'; b.setAttribute("aria-label", NOMES[qual]); },
  _brilha:brilha, _janela:janela };

var css = document.createElement("style");
css.textContent =
 ".prembtn{all:unset;box-sizing:border-box;pointer-events:auto;cursor:pointer;position:absolute;right:12px;bottom:12px;min-height:56px;padding:6px 10px 6px 10px;border-radius:18px;" +
 "display:flex;align-items:center;gap:6px;background:rgba(17,27,61,.92);border:1.5px solid rgba(245,197,66,.55);color:#f4ecdc;font:800 18px/1.05 Manrope,system-ui,sans-serif;text-align:left;box-shadow:0 6px 16px rgba(0,0,0,.35)}" +
 ".prembtn[hidden]{display:none}.prembtn span{color:#f5c542;font-size:20px}.prembtn b{font-weight:800}" +
 ".prembtn:focus-visible{outline:3px solid #f5c542;outline-offset:2px}" +
 ".prembtn.brilha{animation:premb 1.4s ease-in-out 3}" +
 "@keyframes premb{0%,100%{box-shadow:0 6px 16px rgba(0,0,0,.35);border-color:rgba(245,197,66,.55)}50%{box-shadow:0 0 0 4px rgba(245,197,66,.35),0 0 26px 6px rgba(245,197,66,.55);border-color:#f5c542}}" +
 "@media (prefers-reduced-motion:reduce){.prembtn.brilha{animation:none;border-color:#f5c542;box-shadow:0 0 0 3px rgba(245,197,66,.4)}}" +
 "#premjan{position:fixed;inset:0;z-index:9995;background:rgba(5,9,26,.78);display:flex;align-items:flex-end;justify-content:center}" +
 "#premjan .cx{width:100%;max-width:520px;max-height:92vh;overflow-y:auto;background:#101a3a;color:#f4ecdc;border-radius:24px 24px 0 0;padding:18px 18px 26px;border-top:2px solid #f5c542;font:18px/1.45 Manrope,system-ui,sans-serif}" +
 "#premjan .ft{border-radius:18px;overflow:hidden;aspect-ratio:2/1;background:#0b1236}#premjan .ft img{width:100%;height:100%;object-fit:cover;object-position:50% 30%;display:block}" +
 "#premjan h2{font:600 26px/1.2 Fraunces,Georgia,serif;margin:16px 0 4px;text-align:center}#premjan .sub{margin:0 0 10px;text-align:center;color:#d9d2c3}" +
 "#premjan ul{list-style:none;margin:0 0 16px;padding:0;display:grid;gap:10px}#premjan li{display:flex;gap:12px;align-items:center;background:rgba(32,48,100,.55);border-radius:14px;padding:10px 12px}" +
 "#premjan li i{font-style:normal;font-size:24px;color:#f5c542;width:30px;text-align:center}#premjan li b{display:block;font-size:19px}#premjan li small{display:block;font-size:18px;color:#c9c2b4}" +
 "#premjan .btn{display:flex;width:100%;box-sizing:border-box;justify-content:center;margin:8px 0 0}#premjan li{padding:8px 12px}#premjan h2{margin-top:12px}";
document.head.appendChild(css);
})();
