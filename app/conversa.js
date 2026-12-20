/* 09/12 · Sala 33 · "WhatsApp do app" (ordem-sala33-whatsapp-do-app-0912) — SÓ NA PRÉVIA.
   Onde a pessoa escreve ou fala, não tem mais caixinha: ela toca e abre uma TELA INTEIRA de conversa com a Brisa,
   no jeito que ela já conhece (balões, campo embaixo, botão de enviar, ✓✓ depois de enviar, microfone de segurar e soltar).
   Copia o FUNCIONAMENTO, não a marca: cores do 7entidos, Brisa no topo, nada de logo ou nome de outro aplicativo.
   O que ela escreve continua no mesmo lugar de antes (o campo original recebe o texto e a tela segue como já seguia). */
(function(){
if(typeof PREVIA === "undefined" || !PREVIA) return;

var FOTO = (typeof NO_SITE !== "undefined" && NO_SITE ? "/app/" : "") + "brisa-nova.jpg";
var FALA = window.SpeechRecognition || window.webkitSpeechRecognition;

/* cada lugar do app onde se escreve: de onde tirar a pergunta da Brisa e o que fazer depois de enviar */
var CAMPOS = [
  { sel:"#rgtxt", perg:function(c){ return txt(perto(c, "h3")); }, depois:'[onclick^="rgSalvaTexto"]' },
  { sel:"#f7resp", perg:function(c){ return txt(perto(c, "h2")); }, depois:'[onclick="f7CoringaResp(1)"]' },
  { sel:"#fdtxt", perg:function(c){ return txt(perto(c, ".fd-h")); }, depois:'[onclick="fdFrase(true)"]' },
  { sel:"#plduv", perg:function(){ return "Pode perguntar. Escreva ou fale, do seu jeito."; }, depois:'[onclick="plantaEnvia()"]' },
  { sel:"#f6kfr", perg:function(){ return "Complete do seu jeito: Eu me sinto bem quando…"; }, depois:'[onclick="f6kFrase(true)"]' },
  { sel:".f7e-in", perg:function(c){ var L = [].slice.call(document.querySelectorAll(".f7e-in")), i = L.indexOf(c) + 1; return "Uma coisa boa de hoje (" + i + " de 3), se quiser."; } },
  { sel:"#sout", perg:function(){ return "Qual é a sua palavra?"; }, depois:function(c){ return c.parentNode && c.parentNode.querySelector("button"); } },
  { sel:"#out", perg:function(){ return "Qual outro cheiro?"; }, depois:"#add" },
  { sel:"#f5txt", perg:function(){ return "Pode escrever com as suas palavras."; }, depois:'[onclick="f5Ensinou(null)"]' }
  /* 10/12 · Vicente 1.4: o nome da Fase 1 SAIU daqui: ela escreve direto na tela e passa ao enviar (antes: abria a conversa e ainda pedia "Seguir") */
];
var SEL = CAMPOS.map(function(c){ return c.sel; }).join(",");
function conf(el){ for(var i = 0; i < CAMPOS.length; i++) if(el.matches(CAMPOS[i].sel)) return CAMPOS[i]; return null; }
function txt(el){ return el ? el.textContent.replace(/\s+/g, " ").trim() : ""; }
function perto(c, q){ var p = c; while(p && p !== document.body){ var h = p.querySelector && p.querySelector(q); if(h) return h; p = p.parentNode; } return null; }
function e(t){ return String(t == null ? "" : t).replace(/[&<>"]/g, function(c){ return { "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[c]; }); }
function hora(){ var d = new Date(); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); }
function som(n){ try{ if(window.SFX) SFX(n); }catch(x){} }

var css = document.createElement("style");
css.textContent =
  /* o campo original vira uma "barra de conversa" que só abre a tela */
  ".cv-campo{cursor:pointer!important;caret-color:transparent;background:#fff!important;color:#1b2340!important;border:2px solid var(--ouro,#f5c542)!important;border-radius:28px!important;" +
  "min-height:56px!important;font-size:19px!important;padding:14px 20px!important;box-sizing:border-box;resize:none!important}" +
  ".cv-campo::placeholder{color:#5a6488!important;opacity:1}" +
  /* a tela inteira */
  "#cv{position:fixed;left:0;top:0;width:100%;height:100%;z-index:2147483000;display:flex;flex-direction:column;background:#0d1533;font-family:inherit;color:#1b2340}" +
  "#cv .cv-topo{display:flex;align-items:center;gap:12px;padding:10px 12px;background:#111b3d;border-bottom:1px solid rgba(169,179,209,.25);min-height:72px;box-sizing:border-box}" +
  "#cv .cv-volta{min-width:56px;min-height:56px;border:0;background:transparent;color:#f4ecdc;font-size:30px;line-height:1;border-radius:28px;cursor:pointer}" +
  "#cv .cv-topo img{width:48px;height:48px;border-radius:50%;object-fit:cover;border:2px solid #f5c542}" +
  "#cv .cv-nome{color:#f4ecdc;font-size:21px;font-weight:800;line-height:1.2}#cv .cv-nome small{display:block;font-size:18px;font-weight:400;color:#c6cde6}" +
  "#cv .cv-meio{flex:1;overflow-y:auto;padding:18px 12px 8px;display:flex;flex-direction:column;gap:10px;" +
  "background:#0d1533 radial-gradient(rgba(245,197,66,.07) 1.5px,transparent 1.6px) 0 0/26px 26px}" +
  "#cv .cv-b{max-width:84%;padding:12px 16px 8px;border-radius:18px;font-size:20px;line-height:1.4;box-shadow:0 1px 2px rgba(0,0,0,.25);word-wrap:break-word;white-space:pre-wrap}" +
  "#cv .cv-b.ela{align-self:flex-start;background:#f4ecdc;border-top-left-radius:6px}" +
  "#cv .cv-b.eu{align-self:flex-end;background:#f9dc8a;border-top-right-radius:6px}" +
  "#cv .cv-b .cv-h{display:block;text-align:right;font-size:18px;color:#4a536f;margin-top:4px}" +
  "#cv .cv-ok{color:#1f6fd1;font-weight:800;letter-spacing:-3px;margin-left:6px}" +
  "#cv .cv-aviso{align-self:center;background:rgba(244,236,220,.14);color:#f4ecdc;font-size:18px;padding:8px 14px;border-radius:12px;text-align:center;max-width:90%}" +
  "#cv .cv-baixo{display:flex;align-items:flex-end;gap:8px;padding:10px 10px calc(10px + env(safe-area-inset-bottom));background:#111b3d}" +
  "#cv textarea{flex:1;min-height:56px;max-height:180px;font:inherit;font-size:20px;line-height:1.35;padding:14px 18px;border-radius:28px;border:0;background:#fff;color:#1b2340;resize:none;box-sizing:border-box;outline:none}" +
  "#cv textarea:focus{box-shadow:0 0 0 3px rgba(245,197,66,.6)}" +
  "#cv .cv-bt{flex:0 0 60px;width:60px;height:60px;border-radius:50%;border:0;background:#f5c542;color:#0a1128;display:flex;align-items:center;justify-content:center;cursor:pointer;touch-action:none;-webkit-user-select:none;user-select:none}" +
  "#cv .cv-bt svg{width:28px;height:28px}" +
  "#cv .cv-bt.grava{background:#e0645a;color:#fff;transform:scale(1.15)}" +
  "#cv .cv-gravando{flex:1;min-height:56px;display:none;align-items:center;gap:10px;padding:0 18px;border-radius:28px;background:#fff;color:#1b2340;font-size:19px}" +
  "#cv.gravando .cv-gravando{display:flex}#cv.gravando textarea{display:none}" +
  "#cv .cv-pt{width:12px;height:12px;border-radius:50%;background:#e0645a;animation:cvpisca 1s infinite}@keyframes cvpisca{50%{opacity:.25}}" +
  "#cv .cv-dica{color:#c6cde6;font-size:18px;text-align:center;padding:0 12px 8px;background:#111b3d;margin:0}" +
  /* os botões "Falar" antigos saem: o microfone agora fica dentro da conversa */
  "#rgmic,#plmic{display:none!important}" +
  "@media (prefers-reduced-motion:reduce){#cv .cv-pt{animation:none}#cv .cv-bt.grava{transform:none}}";
document.head.appendChild(css);

var MIC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-2.1A7 7 0 0 0 19 12h-2z"/></svg>';
var ENVIA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 20.5 21 12 3 3.5 3 10l12 2-12 2z"/></svg>';

var aberto = null;   /* { campo, conf, rec, gravandoDesde } */

function abre(campo){
  if(aberto) return; var c = conf(campo); if(!c) return;
  som("toque");
  var pergunta = (c.perg(campo) || "Pode escrever ou falar, do seu jeito.").replace(/\s+/g, " ").trim();
  var max = +campo.getAttribute("maxlength") || 300;
  var d = document.createElement("div"); d.id = "cv"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-label", "Conversa com a Brisa");
  d.innerHTML =
    '<div class="cv-topo"><button class="cv-volta" type="button" aria-label="Voltar">←</button><img src="' + FOTO + '" alt=""><div class="cv-nome">Brisa<small>sua companhia no 7entidos</small></div></div>' +
    '<div class="cv-meio" aria-live="polite">' +
      '<div class="cv-aviso">O que você escrever ou falar aqui fica só no seu celular.</div>' +
      '<div class="cv-b ela">' + e(pergunta) + '<span class="cv-h">' + hora() + '</span></div>' +
    '</div>' +
    '<div class="cv-baixo"><textarea rows="1" maxlength="' + max + '" placeholder="Escreva aqui" aria-label="Escreva a sua mensagem"></textarea>' +
      '<div class="cv-gravando"><span class="cv-pt"></span><span class="cv-seg">Ouvindo… solte para enviar</span></div>' +
      '<button class="cv-bt" type="button"></button></div>' +
    (FALA ? '<p class="cv-dica">Para falar, segure o microfone. Solte para enviar.</p>' : '');
  document.body.appendChild(d);
  aberto = { campo:campo, conf:c, d:d };
  var ta = d.querySelector("textarea"), bt = d.querySelector(".cv-bt");
  if(!window.AMBIENTE) ta.setAttribute("enterkeyhint", "send");
  ta.value = campo.value || "";
  function ajusta(){ ta.style.height = "auto"; ta.style.height = Math.min(180, ta.scrollHeight) + "px"; modo(); }
  function modo(){ var tem = ta.value.trim().length > 0 || !FALA; bt.innerHTML = tem ? ENVIA : MIC; bt.setAttribute("aria-label", tem ? "Enviar" : "Segure para falar"); bt.dataset.m = tem ? "envia" : "mic"; }
  ta.addEventListener("input", ajusta); ajusta();
  ta.addEventListener("keydown", function(ev){ if(ev.key === "Enter" && !ev.shiftKey && (c.curto || (!window.AMBIENTE && ta.value.trim()))){ /* 19/12 · rejogo da Yara: no app da Yara o Enter envia (Shift+Enter pula linha) */ ev.preventDefault(); envia(ta.value); } });
  d.querySelector(".cv-volta").addEventListener("click", function(){ fecha(); });
  /* o botão: com texto, envia; sem texto, é o microfone de segurar e soltar */
  bt.addEventListener("click", function(){ if(bt.dataset.m === "envia") envia(ta.value); else if(!aberto.rec) dica(); });
  bt.addEventListener("pointerdown", function(ev){ if(bt.dataset.m !== "mic") return; ev.preventDefault(); try{ bt.setPointerCapture(ev.pointerId); }catch(x){} grava(); });
  ["pointerup","pointercancel"].forEach(function(t){ bt.addEventListener(t, function(){ if(aberto && aberto.rec) solta(t === "pointerup"); }); });
  bt.addEventListener("contextmenu", function(ev){ ev.preventDefault(); });
  /* o teclado do celular não cobre o campo */
  if(window.visualViewport){ aberto.vv = function(){ d.style.height = window.visualViewport.height + "px"; d.style.top = window.visualViewport.offsetTop + "px"; rola(); };
    window.visualViewport.addEventListener("resize", aberto.vv); aberto.vv(); }
  history.pushState({ cv:1 }, ""); aberto.pop = function(){ if(aberto) fecha(true); }; window.addEventListener("popstate", aberto.pop);
  setTimeout(function(){ try{ ta.focus(); }catch(x){} }, 80);
}
function rola(){ var m = aberto && aberto.d.querySelector(".cv-meio"); if(m) m.scrollTop = m.scrollHeight; }
function bolha(t, quem){ var m = aberto.d.querySelector(".cv-meio"), b = document.createElement("div"); b.className = "cv-b " + quem;
  b.innerHTML = e(t) + '<span class="cv-h">' + hora() + (quem === "eu" ? ' <span class="cv-ok" aria-label="enviada">✓✓</span>' : '') + '</span>'; m.appendChild(b); rola(); return b; }
function aviso(t){ var m = aberto.d.querySelector(".cv-meio"), a = document.createElement("div"); a.className = "cv-aviso"; a.textContent = t; m.appendChild(a); rola(); }
function dica(){ aviso("Segure o microfone para falar. Solte para enviar."); }

function grava(){ if(!FALA || !aberto || aberto.rec) return;
  var d = aberto.d, bt = d.querySelector(".cv-bt"), ta = d.querySelector("textarea");
  try{ var r = new FALA(); r.lang = "pt-BR"; r.interimResults = true; r.continuous = true; aberto.ouvido = "";
    r.onresult = function(ev){ var t = ""; for(var i = 0; i < ev.results.length; i++) t += ev.results[i][0].transcript + " "; aberto && (aberto.ouvido = t.trim()); };
    r.onerror = function(){ if(aberto){ aberto.erro = true; } };
    r.onend = function(){ if(!aberto || !aberto.soltou) return; var t = (aberto.ouvido || "").trim(); aberto.rec = null; d.classList.remove("gravando"); bt.classList.remove("grava");
      if(aberto.cancelou){ aviso("Áudio cancelado."); return; }
      if(t) envia(t, true); else aviso("Não deu para ouvir. Pode tentar de novo ou escrever."); };
    aberto.rec = r; aberto.soltou = false; aberto.cancelou = false; r.start(); d.classList.add("gravando"); bt.classList.add("grava"); try{ navigator.vibrate && navigator.vibrate(15); }catch(x){}
  }catch(x){ aberto.rec = null; aviso("Não deu para ouvir. Pode escrever?"); } }
function solta(ok){ var r = aberto.rec; aberto.soltou = true; aberto.cancelou = !ok; try{ r.stop(); }catch(x){} }

function envia(t, falado){ t = String(t || "").replace(/\s+/g, " ").trim(); if(!t || !aberto || aberto.enviado) return;
  var a = aberto, max = +a.campo.getAttribute("maxlength") || 300; t = t.slice(0, max); a.enviado = true;
  som("escolha"); bolha((falado ? "🎤 " : "") + t, "eu");
  var ta = a.d.querySelector("textarea"); ta.value = ""; ta.disabled = true; a.d.querySelector(".cv-bt").disabled = true;
  /* o texto volta para o campo de antes, como se ela tivesse digitado lá */
  a.campo.value = t; try{ a.campo.dispatchEvent(new Event("input", { bubbles:true })); a.campo.dispatchEvent(new Event("change", { bubbles:true })); }catch(x){}
  setTimeout(function(){ if(aberto === a) bolha("Guardei. Obrigada por me contar.", "ela"); }, 500);
  setTimeout(function(){ if(aberto !== a) return; fecha(); var dp = a.conf.depois, b = typeof dp === "function" ? dp(a.campo) : dp ? document.querySelector(dp) : null;
    if(b && !b.disabled) b.click(); }, 1500); }

function fecha(doVoltar){ var a = aberto; if(!a) return; aberto = null;
  try{ a.rec && a.rec.abort(); }catch(x){}
  if(a.vv) window.visualViewport.removeEventListener("resize", a.vv);
  window.removeEventListener("popstate", a.pop); if(!doVoltar){ try{ if(history.state && history.state.cv) history.back(); }catch(x){} }
  a.d.remove(); }
window.CONVERSA = { abre:abre, fecha:fecha, aberta:function(){ return !!aberto; } };

/* os campos de escrever viram "barras de conversa": tocar abre a tela inteira (o teclado não abre por cima da tela antiga) */
function marca(raiz){ (raiz.querySelectorAll ? [].slice.call(raiz.querySelectorAll(SEL)) : []).concat(raiz.matches && raiz.matches(SEL) ? [raiz] : []).forEach(function(c){
  if(c.dataset.cv) return; c.dataset.cv = "1"; c.readOnly = true; c.classList.add("cv-campo"); c.setAttribute("inputmode", "none");
  c.setAttribute("placeholder", FALA ? "Toque para escrever ou falar" : "Toque para escrever"); c.setAttribute("aria-haspopup", "dialog"); }); }
new MutationObserver(function(ms){ ms.forEach(function(m){ [].forEach.call(m.addedNodes, function(n){ if(n.nodeType === 1) marca(n); }); }); })
  .observe(document.documentElement, { childList:true, subtree:true });
if(document.body) marca(document.body);
document.addEventListener("click", function(ev){ var c = ev.target.closest && ev.target.closest(SEL); if(!c || !c.dataset.cv || c.disabled) return; ev.preventDefault(); c.blur(); abre(c); }, true);
document.addEventListener("keydown", function(ev){ var c = ev.target; if(!c.matches || !c.matches(SEL) || !c.dataset.cv) return;
  if(ev.key === "Enter" || ev.key === " "){ ev.preventDefault(); abre(c); } }, true);
})();
