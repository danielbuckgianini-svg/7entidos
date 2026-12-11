/* =====================================================================
   7entidos · IDENTIDADE NOVA · BLOCO 1 · TRÊS LUZES PELO RELÓGIO (10/12) · SÓ NA PRÉVIA
   ordem-sala33-identidade-nova-1012 (aprovada pelo Daniel 10h04; referência https://claude.ai/artifact/LCw5AfKUiaSsXhVX3oQfLN)
   · MANHÃ 5h-12h: linho e luz de janela · TARDE 12h-18h: pêssego dourado · NOITE 18h-5h: azul com abajur.
   · Troca sozinha pela hora do celular, só ao abrir o app ou trocar de tela (nunca no meio de uma tela), sem piscar.
   · Para conferir: ?previa&luz=manha | tarde | noite (fica guardado; ?luz=auto volta ao relógio).
   · O app tem cores escritas em muitos lugares (feito para o fundo azul). Para a manhã e a tarde, um "acerto de cor"
     passa em cada tela nova: caixa escura vira cartão claro, texto sem contraste ganha a cor de texto da luz
     (contraste 4,5:1 ou mais) e o botão principal ganha a cor de ação da luz. Fotos e o que está por cima de foto não mudam.
   ===================================================================== */
(function(){
if(typeof PREVIA === "undefined" || !PREVIA) return;

var LUZES = {
  manha: { fundo1:"#f7f1e6", fundo2:"#efe5d4", brilho:"rgba(255,196,120,.38)", texto:"#2a2440", suave:"#5a5068", cartao:"#fffdf8", borda:"#e7dcc6",
           acao:"#d9861c", acaoTexto:"#1f1606", destaque:"#8c4a0c", claro:true },
  tarde: { fundo1:"#f6dcb6", fundo2:"#ecc193", brilho:"rgba(255,236,200,.45)", texto:"#3a2418", suave:"#5e3b26", cartao:"#fff6ea", borda:"#e9c79c",
           acao:"#b4541e", acaoTexto:"#ffffff", destaque:"#7f3410", claro:true },
  /* 10/12 noite · identidade A "Cafuné" (aprovada; pendência sala33-hackathon-1012): fixa, não muda com o relógio */
  cafune: { fundo1:"#FBF4EA", fundo2:"#FBF4EA", brilho:"rgba(232,163,61,.10)", texto:"#2B1D16", suave:"#5a463a", cartao:"#F1D9C9", borda:"#e6cdb9",
           acao:"#B4532A", acaoTexto:"#ffffff", destaque:"#B4532A", claro:true },
  noite: { fundo1:"#141c48", fundo2:"#0b1131", brilho:"rgba(242,184,75,.16)", texto:"#f4ead8", suave:"#c9cfe6", cartao:"#1b2457", borda:"#2e3a78",
           acao:"#f2b84b", acaoTexto:"#1a1206", destaque:"#f2b84b", claro:false }
};
function pelaHora(d){ var h = (d || new Date()).getHours(); return h >= 5 && h < 12 ? "manha" : h >= 12 && h < 18 ? "tarde" : "noite"; }
function escolhida(){
  var m = /[?&]luz=(manha|tarde|noite|auto)/.exec(location.search);
  try{ if(m){ if(m[1] === "auto") localStorage.removeItem("7e_luz_teste"); else localStorage.setItem("7e_luz_teste", m[1]); } }catch(e){}
  var t = null; try{ t = localStorage.getItem("7e_luz_teste"); }catch(e){}
  return LUZES[t] ? t : "cafune";   /* 10/12 · identidade A: a prévia fica sempre em Cafuné (?luz=manha|tarde|noite ainda mostra as luzes antigas) */
}
var atual = null, L = null;

/* ---------- cores: ler, luminância, contraste ---------- */
function rgba(s){ var m = /rgba?\(([^)]+)\)/.exec(s || ""); if(!m) return null; var p = m[1].split(/[,\s/]+/).filter(Boolean).map(parseFloat);
  return { r:p[0], g:p[1], b:p[2], a:p.length > 3 ? p[3] : 1 }; }
function hex(h){ h = h.replace("#",""); return { r:parseInt(h.substr(0,2),16), g:parseInt(h.substr(2,2),16), b:parseInt(h.substr(4,2),16), a:1 }; }
function lum(c){ function f(v){ v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); } return .2126 * f(c.r) + .7152 * f(c.g) + .0722 * f(c.b); }
function contraste(a, b){ var x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }
function mistura(c, fundo){ return { r:c.r * c.a + fundo.r * (1 - c.a), g:c.g * c.a + fundo.g * (1 - c.a), b:c.b * c.a + fundo.b * (1 - c.a), a:1 }; }
function ehOuro(c){ return c && c.r > 200 && c.g > 150 && c.b < 140 && c.r - c.b > 110; }   /* o dourado do app (#f5c542 e vizinhos) */
function gradienteEscuro(img){ var cs = (img || "").match(/rgba?\([^)]+\)|#[0-9a-f]{6}\b/gi); if(!cs || !cs.length) return false;
  var n = 0, s = 0; cs.forEach(function(x){ var c = x[0] === "#" ? hex(x) : rgba(x); if(!c || c.a < .25) return; n++; s += lum(c); }); return n > 0 && s / n < .2; }

/* ---------- 1) o tema: variáveis + fundo ---------- */
var css = document.createElement("style"); css.id = "luzes-css"; document.head.appendChild(css);
function aplicaTema(nome){
  L = LUZES[nome]; atual = nome;
  var h = document.documentElement; h.classList.remove("luz-manha","luz-tarde","luz-noite"); h.classList.add("luz-" + nome); h.dataset.luz = nome;
  css.textContent =
    ":root{--noite:" + L.fundo2 + ";--noite2:" + L.cartao + ";--ouro:" + L.acao + ";--creme:" + L.texto + ";--azul:" + L.suave + ";--linha:" + L.borda + ";" +
      "--luz-fundo1:" + L.fundo1 + ";--luz-fundo2:" + L.fundo2 + ";--luz-texto:" + L.texto + ";--luz-cartao:" + L.cartao + ";--luz-borda:" + L.borda + ";--luz-acao:" + L.acao + ";--luz-acao-texto:" + L.acaoTexto + ";--luz-destaque:" + L.destaque + "}" +
    "html,body{background:radial-gradient(120% 70% at 88% 0%," + L.brilho + ",transparent 60%),linear-gradient(180deg," + L.fundo1 + "," + L.fundo2 + ") fixed!important;color:" + L.texto + "!important;transition:background-color .6s ease,color .6s ease}" +
    "body::before,body::after{transition:opacity .6s ease}" +
    "#palco .btn:not(.sec),.btn.cta,#rsg-cf .btn:not(.sec){background:" + L.acao + "!important;color:" + L.acaoTexto + "!important;border-color:" + L.acao + "!important;box-shadow:0 6px 16px -8px " + L.acao + "!important;text-shadow:none!important}" +
    "#palco .btn.sec,#palco button.sec{background:" + (L.claro ? L.cartao : "transparent") + "!important;color:" + L.texto + "!important;border:1.5px solid " + (L.claro ? L.borda : "rgba(244,234,216,.45)") + "!important;box-shadow:none!important}" +
    "#palco h1,#palco h2,#palco h3{color:" + L.texto + "}" +
    "#palco h2 em,#palco h1 em,.retratotit em{color:" + L.destaque + "!important}" +
    "a{color:" + L.destaque + "}" +
    "@media (prefers-reduced-motion:reduce){html,body{transition:none}}";
  try{ document.dispatchEvent(new CustomEvent("7e-luz", { detail:{ luz:nome } })); }catch(e){}
}

/* ---------- 2) o acerto de cor (só manhã e tarde; a noite já é azul) ---------- */
var PULA = "img,video,canvas,svg,picture,source,iframe,#idA-barra,#idA-barra *,#previa-nav,#previa-nav *,#libpainel,#libpainel *,.pvbar,.pvbar *,.rt-chips,.rt-chips *,.rg-mot,.rg-mot *";   /* 11/12: as opções do "seu dia a dia" têm cores próprias (o acerto pintava por cima e a escolhida não aparecia) */
function sobreFoto(el){ var p = el.parentElement; if(!p) return false; var pos = getComputedStyle(el).position;
  if((pos === "absolute" || pos === "fixed") && p.querySelector(":scope > img, :scope > picture, :scope > video, :scope > .ts-foto img")) return true;
  return !!el.closest(".ts-foto,.pc,.ph,.sabcol .ph,.f7c-palco,.ct-ver .ct-img"); }
function fundoEfetivo(el){ var fundo = hex(L.fundo1), cadeia = [];
  for(var x = el; x && x.nodeType === 1; x = x.parentElement){ var c = rgba(getComputedStyle(x).backgroundColor); if(c && c.a > 0) cadeia.push(c); if(c && c.a >= .98) break; }
  for(var i = cadeia.length - 1; i >= 0; i--) fundo = mistura(cadeia[i], fundo); return fundo; }
function acerta(raiz){
  if(!L || !L.claro || !raiz || raiz.nodeType !== 1) return;
  var els = [raiz].concat([].slice.call(raiz.querySelectorAll("*")));
  var texto = hex(L.texto), cartao = hex(L.cartao);
  /* a) caixas escuras viram cartão claro */
  els.forEach(function(el){
    if(el.matches(PULA) || el.dataset.luzOk === atual || sobreFoto(el)) return;
    var cs = getComputedStyle(el); if(cs.display === "none") return;
    var bg = rgba(cs.backgroundColor), escura = bg && bg.a > .2 && lum(bg) < .2, grad = cs.backgroundImage && cs.backgroundImage.indexOf("gradient") >= 0 && gradienteEscuro(cs.backgroundImage);
    if(el.id === "palco" || el === document.body) return;
    if(escura || grad){
      if(el.classList.contains("btn") && !el.classList.contains("sec")) return;   /* botão principal: já tem a cor de ação */
      el.style.setProperty("background", L.cartao, "important");
      el.style.setProperty("border-color", L.borda, "important");
      if(parseFloat(cs.borderTopWidth) === 0 && (parseFloat(cs.paddingTop) > 4 || parseFloat(cs.paddingLeft) > 4)) el.style.setProperty("border", "1px solid " + L.borda, "important");
      el.style.setProperty("box-shadow", "0 6px 20px -14px rgba(60,40,20,.45)", "important");
    }
    el.dataset.luzOk = atual;
  });
  /* b) texto sem contraste: dourado vira a cor de destaque; o resto, a cor de texto da luz */
  els.forEach(function(el){
    if(el.matches(PULA)) return;
    if(sobreFoto(el)){   /* nome escrito em cima da foto: fica claro, com sombra (a cor "--creme" virou escura na manhã e na tarde) */
      var pp = getComputedStyle(el).position, pai = el.parentElement;
      if((pp === "absolute" || pp === "fixed") && pai && pai.querySelector(":scope > img, :scope > picture, :scope > video")){ el.style.setProperty("color", "#ffffff", "important"); el.style.setProperty("text-shadow", "0 1px 4px rgba(0,0,0,.85)", "important"); }
      return; }
    var temTexto = false; for(var n = el.firstChild; n; n = n.nextSibling){ if(n.nodeType === 3 && n.textContent.trim()){ temTexto = true; break; } }
    if(!temTexto) return;
    var cs = getComputedStyle(el), c = rgba(cs.color); if(!c) return;
    if(el.classList.contains("btn") && !el.classList.contains("sec") && el.closest("#palco,#rsg-cf")) return;
    var fundo = fundoEfetivo(el), cor = mistura(c, fundo);
    var grande = parseFloat(cs.fontSize) >= 24 || (parseFloat(cs.fontSize) >= 18.66 && +cs.fontWeight >= 700), meta = grande ? 3 : 4.5;
    if(contraste(cor, fundo) >= meta) return;
    var nova = ehOuro(c) ? L.destaque : L.texto;
    if(contraste(hex(nova), fundo) < meta) nova = lum(fundo) > .4 ? "#1d1a2a" : "#ffffff";
    el.style.setProperty("color", nova, "important"); el.style.setProperty("text-shadow", "none", "important");
  });
}
var pend = false, alvos = new Set();
function agenda(n){ if(n) alvos.add(n); if(pend) return; pend = true;
  requestAnimationFrame(function(){ pend = false; var lista = [].slice.call(alvos); alvos.clear();
    lista.forEach(function(x){ if(document.body.contains(x)) acerta(x); });
    clearTimeout(tarde2); tarde2 = setTimeout(function(){ acerta(document.body); }, 450); }); }
var tarde2 = 0;

/* ---------- 3) troca de luz: ao abrir e ao trocar de tela (nunca no meio da tela) ---------- */
function confereHora(){ var nova = escolhida(); if(nova !== atual){ aplicaTema(nova); document.querySelectorAll("[data-luz-ok]").forEach(function(x){ x.removeAttribute("data-luz-ok"); x.style.removeProperty("background"); x.style.removeProperty("border-color"); x.style.removeProperty("border"); x.style.removeProperty("box-shadow"); x.style.removeProperty("color"); x.style.removeProperty("text-shadow"); }); agenda(document.body); } }
aplicaTema(escolhida());
function liga(){
  var palco = document.getElementById("palco");
  new MutationObserver(function(ms){
    var trocouTela = false;
    ms.forEach(function(m){
      if(m.type === "attributes"){ if(m.target.nodeType === 1 && !m.target.matches(PULA)) agenda(m.target); return; }
      m.addedNodes.forEach(function(n){ if(n.nodeType !== 1){ if(m.target && m.target.nodeType === 1) agenda(m.target); return; } if(n.classList && n.classList.contains("cena")) trocouTela = true; agenda(n); }); });
    if(trocouTela) confereHora();
  }).observe(document.body, { childList:true, subtree:true, attributes:true, attributeFilter:["class"] });
  agenda(document.body);
}
if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", liga); else liga();

/* para conferência e para o perfil de teste */
window.LUZ = { atual:function(){ return atual; }, forca:function(n){ try{ if(n && LUZES[n]) localStorage.setItem("7e_luz_teste", n); else localStorage.removeItem("7e_luz_teste"); }catch(e){} confereHora(); }, cores:LUZES, pelaHora:pelaHora, acerta:function(){ agenda(document.body); }, _acerta:acerta };
})();
