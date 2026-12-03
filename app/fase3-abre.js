/* =====================================================================
   7entidos · FASE 3 NO APP DO AR (01/12, branch fase3-no-ar)
   Só a Fase 3 (Régua) abre para todos. As Fases 4 a 7 continuam fechadas.

   - A Fase 3 abre às 5h do dia seguinte ao fim da Fase 2 (igual para todo mundo).
   - Quem terminou a Fase 2 antes da publicação encontra a Fase 3 aberta no dia seguinte à publicação, às 5h.
   - Antes disso, a tela de espera: "A Fase 3 abre amanhã às 5h".
   - Quem volta ao app depois de terminar a Fase 2 segue direto para a Fase 3 (ou para a espera).
   - Só na prévia (fora do 7entidos.com.br): um botão para adiantar o relógio e testar. Nunca aparece no app do ar.
   Tudo fica só no celular (localStorage "7e_fase3_abre"). Sem preço, sem compra, sem link de compra.
   ===================================================================== */
(function(){
if(typeof mostra !== "function" || typeof F3_ABERTA === "undefined") return;

var HORA = 3600e3, DIA = 864e5, VIRADA = 5;
/* dia seguinte à publicação, às 5h: quem terminou a Fase 2 antes encontra a Fase 3 aberta a partir daqui */
var LANCAMENTO = new Date(2026, 11, 2, VIRADA).getTime();     /* 02/12/2026, 5h */
var K = "7e_fase3_abre", K_PREVIA = "7e_fase3_abre_previa";
var NA_PREVIA = typeof PREVIA_SITE !== "undefined" && PREVIA_SITE;   /* fora do 7entidos.com.br (prévia), com ou sem ?publico */

function ler(k){ try{ return JSON.parse(localStorage.getItem(k) || "null"); }catch(e){ return null; } }
function grava(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
function agora(){ var p = NA_PREVIA ? (ler(K_PREVIA) || {}) : {}; return Date.now() + (p.desloc || 0); }
/* o dia começa às 5h */
function diaDe(ts){ var d = new Date(ts - VIRADA*HORA); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DIA); }
function inicioDia(dn){ var u = new Date(dn*DIA); return new Date(u.getUTCFullYear(), u.getUTCMonth(), u.getUTCDate(), VIRADA).getTime(); }

/* quando ela terminou a Fase 2 */
function fimF2(){
  var s = ler(K); if(s && s.fimF2) return s.fimF2;
  try{ var d = window.FICHA && FICHA.carrega().marcos.f2;          /* quem terminou antes desta versão: a data guardada na ficha */
    if(d){ var p = String(d).split("-"); return new Date(+p[0], +p[1]-1, +p[2], 12).getTime(); } }catch(e){}
  return null;
}
function marcaFimF2(){ if(fimF2() != null) return; var s = ler(K) || {}; s.fimF2 = agora(); grava(K, s); }   /* nunca troca uma data que já existe */
function abreEm(){ var f = fimF2(); if(f == null) return null; return Math.max(inicioDia(diaDe(f) + 1), LANCAMENTO); }
function aberta(){ var t = abreEm(); return t != null && agora() >= t; }
function hora(ts){ var d = new Date(ts), m = d.getMinutes(); return d.getHours() + "h" + (m ? String(m).padStart(2,"0") : ""); }
function quando(ts){
  var a = new Date(agora()), d = new Date(ts);
  var dc = Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()) - Date.UTC(a.getFullYear(),a.getMonth(),a.getDate())) / DIA);
  if(dc <= 0) return "hoje às " + hora(ts);
  if(dc === 1) return "amanhã às " + hora(ts);
  return ["no domingo","na segunda-feira","na terça-feira","na quarta-feira","na quinta-feira","na sexta-feira","no sábado"][d.getDay()] + " às " + hora(ts);
}
window.F3ABRE = { aberta:aberta, abreEm:abreEm, quando:quando, terminouF2:function(){ return fimF2() != null; } };

/* ---------- a tela de espera ---------- */
var css = document.createElement("style");
css.textContent = ".f3a-quando{font-size:19px;line-height:1.4;margin:6px 0 14px}";
document.head.appendChild(css);
var relogio = null;
function espera(){
  try{ entrou = true; pos = R.length - 1; }catch(e){}
  try{ if(typeof window.rgTopo === "function") window.rgTopo("fase 3"); }catch(e){}
  var t = abreEm(), planta = "";
  try{ planta = typeof plantaHTML === "function" ? plantaHTML() : ""; }catch(e){}
  var brisa = '<div class="rg-reforco"><img src="' + ((typeof NO_SITE !== "undefined" && NO_SITE) ? "/app/" : "") + 'brisa-nova.jpg" alt="Brisa"><p><small>Brisa</small>Você terminou mais uma fase. Até lá!</p></div>' +
    (window.botaoBrisa ? window.botaoBrisa("brisa-049.mp3", "Você terminou mais uma fase. Até lá!") : "");
  mostra(planta + '<div data-f3a-espera></div><div class="rot">Fase 3 · A sua régua</div>' + brisa +
    '<h2>A Fase 3 abre ' + quando(t) + '.</h2><p class="f3a-quando">Ela leva uns 10 minutos, e dá para pausar quando quiser.</p>');
  clearInterval(relogio);
  relogio = setInterval(function(){
    if(!document.querySelector("[data-f3a-espera]")) return clearInterval(relogio);
    if(aberta()){ clearInterval(relogio); abriu(); } }, 20000);
}
function abriu(){
  mostra('<div class="rot">Fase 3 · A sua régua</div><h2>A Fase 3 abriu.</h2>' +
    '<button class="btn" type="button" onclick="click();f3Abre()">Começar a Fase 3</button>');
}

/* ---------- as portas da Fase 3 ---------- */
/* fim da Fase 2 → guarda a hora; se a Fase 3 ainda não abriu, mostra a espera */
(function(){ var orig = window.trava3; if(typeof orig !== "function") return;
  window.trava3 = function(){ marcaFimF2(); if(!aberta()) return espera(); return orig.apply(window, arguments); }; })();
["rgComeca","f3Abre"].forEach(function(nome){ var orig = window[nome]; if(typeof orig !== "function") return;
  window[nome] = function(){ if(fimF2() != null && !aberta()) return espera(); return orig.apply(window, arguments); }; });
window.f3DaBrisa = window.rgComeca;

/* ---------- só na prévia: adiantar o relógio para testar ---------- */
if(!NA_PREVIA) return;
function poeBotao(){
  if(document.getElementById("f3abtn")) return;
  var b = document.createElement("button"); b.id = "f3abtn"; b.type = "button"; b.textContent = "⏱ +1 dia (prévia)";
  b.style.cssText = "all:unset;position:fixed;right:10px;top:calc(var(--navh,0px) + 10px);z-index:9990;cursor:pointer;font:800 14px Manrope,system-ui,sans-serif;color:#15110a;background:#f5c542;border-radius:999px;padding:10px 14px;box-shadow:0 6px 20px rgba(0,0,0,.45)";
  b.onclick = function(){ var p = ler(K_PREVIA) || {}; p.desloc = (p.desloc || 0) + DIA; grava(K_PREVIA, p); alert("Relógio da prévia adiantado 1 dia. Agora: " + new Date(agora()).toLocaleString("pt-BR")); location.reload(); };
  b.oncontextmenu = function(e){ e.preventDefault(); grava(K_PREVIA, {}); location.reload(); };
  document.body.appendChild(b);
}
if(document.body) poeBotao(); else addEventListener("DOMContentLoaded", poeBotao);
})();
