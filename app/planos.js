/* =====================================================================
   7entidos · A TELA DOS PLANOS · Bloco 3 (02/12, branch planos-venda)
   Decisões do Daniel (sala de 02/12, 10 perguntas + 3 revisões) e o estudo de telas de planos:

   1. Os 3 cartões (Grátis, Pro, Premium). O Premium fica em destaque, com o selo "Mais completo".
      Nos cartões do Pro e do Premium, um botão Mensal/Anual, com o ANUAL já marcado.
      No anual, a letra grande é o total ("R$ 199/ano"), e "dá R$ 16,58 por mês" vai pequeno (regra do Google Play).
      No celular, os cartões ficam lado a lado e a pessoa desliza; a tela abre com o Premium no centro.
      Visual da Sala da Fase 7: fundo noite azul, cartões com volume, bolinhas que brilham, os 6 itens. Letra de 18 px ou mais.
   2. Onde aparece:
      · no fim da Fase 2, logo depois da amostra da Fase 7 (abre sozinha uma vez);
      · na espera da próxima fase ("Quer chegar mais rápido?"): abre sozinha 1 vez por espera;
        nos outros momentos fica só o botão pequeno "Ver planos";
      · na Fase 7 do Grátis, o Hall da Fama com cadeado ("Você já tem X sensações esperando no seu Hall"): abre ao tocar.
   3. Sempre com o X no canto e "Seguir no Grátis" embaixo. Sem culpa e sem insistir.
   4. Quem é Premium não vê oferta, só "Seu plano: Premium até DD/MM".
      Quem é Pro vê "Seu plano: Pro até DD/MM" e só o cartão do Premium ("Passar para o Premium").
   5. Para onde vai a compra (o "canal"):
      · "play"   : dentro do app Android, SÓ a compra pelo Google Play (Bloco 2 liga window.PLANOS_PLAY). Nada de Pix, nada de link para o site.
      · "web"    : fora do app Android (navegador, iPhone, computador): o botão leva para a página de planos do site (Pix).
      · "nenhum" : app Android de versão antiga, sem a cobrança do Google: NENHUMA oferta aparece (regra do Google).
   As regras de liberação (liberacao.js, fase7.js, aviso-plano.js) NÃO mudam: este arquivo só lê o plano (LIB.plano()).
   ===================================================================== */
(function(){

/* ---------- preços (iguais no app e no site) ---------- */
var PRECO = {
  pro:     { mensal:{ txt:"R$ 19,90", por:"mês" }, anual:{ txt:"R$ 199", por:"ano", mes:"R$ 16,58" } },
  premium: { mensal:{ txt:"R$ 29,90", por:"mês" }, anual:{ txt:"R$ 299", por:"ano", mes:"R$ 24,92" } }
};
/* os identificadores das assinaturas no Google Play (Bloco 1): assinatura "pro" e "premium", cada uma com plano mensal e anual */
var SKU = { pro:{ mensal:"pro_mensal", anual:"pro_anual" }, premium:{ mensal:"premium_mensal", anual:"premium_anual" } };
var NOME = { gratis:"Grátis", pro:"Pro", premium:"Premium" };

/* ---------- os 6 itens (iguais aos cartões da Sala da Fase 7) ---------- */
function f7Gratis(){ try{ return window.LIB && LIB.grupoF7() === "d10" ? "Em até 10 dias" : "Em até 14 dias"; }catch(e){ return "Em até 14 dias"; } }
function itens(){ return [
  { ic:"☀", t:"Sensações por dia",  gratis:"1 (manhã)",          pro:"2 (manhã e tarde)",  premium:"3 (manhã, tarde e noite)" },
  { ic:"✚", t:"Pedir mais",         gratis:null,                 pro:"Mais 3 por dia",     premium:"Mais 6 por dia" },
  { ic:"♛", t:"Hall da Fama",       gratis:"Com cadeado",        pro:"Aberto, com foto",   premium:"Aberto, com foto ou áudio", gratisApagado:true },
  { ic:"♪", t:"Versão para ouvir",  gratis:null,                 pro:null,                 premium:"Áudio de 1 minuto" },
  { ic:"◐", t:"Retrato do mês",     gratis:"Só a capa",          pro:"Completo",           premium:"Completo + cartão para WhatsApp" },
  { ic:"✦", t:"Quando a Fase 7 abre", gratis:f7Gratis(),         pro:"No dia 7",           premium:"No dia 3" }
]; }
var FRASE = { gratis:"Para começar, no seu tempo.", pro:"Descubra em 7 dias.", premium:"Descubra em 3 dias." };

/* ---------- onde ela está: app Android (Google Play) ou navegador ---------- */
function ehPrevia(){ return (typeof PREVIA !== "undefined" && PREVIA) || (typeof PREVIA_SITE !== "undefined" && PREVIA_SITE); }
function ehAndroidApp(){
  try{
    if(/^android-app:\/\//.test(document.referrer)) sessionStorage.setItem("7e_twa", "1");
    if(sessionStorage.getItem("7e_twa") === "1") return true;
    /* por segurança: Android com o app aberto "em tela cheia" conta como app Android (nunca mostrar Pix lá dentro) */
    var android = /Android/i.test(navigator.userAgent);
    var cheia = matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: fullscreen)").matches;
    return android && cheia;
  }catch(e){ return false; }
}
function playPronto(){ return !!(window.PLANOS_PLAY && PLANOS_PLAY.pronto); }
function canal(){
  if(ehPrevia()){ var q = new URLSearchParams(location.search).get("canal"); if(q === "play" || q === "web" || q === "nenhum") return q; }
  if(ehAndroidApp()) return playPronto() ? "play" : "nenhum";
  return "web";
}

/* ---------- o plano dela (só leitura) ---------- */
function plano(){ try{ return window.LIB ? LIB.plano() : { tipo:"gratis" }; }catch(e){ return { tipo:"gratis" }; } }
function dataCurta(ts){ var d = new Date(ts); return String(d.getDate()).padStart(2,"0") + "/" + String(d.getMonth()+1).padStart(2,"0"); }
function linhaPlano(){
  var p = plano(); if(p.tipo === "gratis") return "";
  var ate = p.ate && p.ate - Date.now() < 3000*864e5 ? " até " + dataCurta(p.ate) : "";
  return '<p class="pl-seu">Seu plano: <b>' + NOME[p.tipo] + ate + '</b></p>';
}

/* ---------- "já viu" (para não insistir) ---------- */
var KV = "7e_oferta_vista";
function vistas(){ try{ return JSON.parse(localStorage.getItem(KV) || "{}") || {}; }catch(e){ return {}; } }
function marca(k){ var v = vistas(); v[k] = Date.now(); try{ localStorage.setItem(KV, JSON.stringify(v)); }catch(e){} }

/* ---------- os cartões ---------- */
var ciclo = { pro:"anual", premium:"anual" };
function bolinhas(p){
  return '<ul class="pl-itens">' + itens().map(function(it){
    var v = it[p], on = v != null && !(p === "gratis" && it.gratisApagado);
    return '<li class="' + (on ? "on" : "off") + '"><i aria-hidden="true">' + it.ic + '</i><span><small>' + it.t + '</small><b>' + (v == null ? "Não tem" : v) + '</b></span></li>';
  }).join("") + '</ul>';
}
function precoHTML(p){
  var c = ciclo[p], x = PRECO[p][c], g = (window.PLANOS_PLAY && PLANOS_PLAY.precos && PLANOS_PLAY.precos[SKU[p][c]]) || null;
  var grande = g || x.txt;   /* no app Android, o preço que o Google mostra (Bloco 2); senão, o nosso */
  return '<div class="pl-preco"><b>' + grande + '</b><span>/' + x.por + '</span></div>' +
    (c === "anual" ? '<p class="pl-mes">dá ' + x.mes + ' por mês · 2 meses de desconto</p>' : '<p class="pl-mes">cobrado todo mês</p>');
}
function regraCobranca(cn, c){
  if(cn === "play") return c === "anual" ? "Renova sozinho todo ano pelo Google Play. Cancele quando quiser." : "Renova sozinho todo mês pelo Google Play. Cancele quando quiser.";
  return "Pagamento único por Pix. Não renova sozinho.";
}
function cartao(p, cn, eraPro){
  var pago = p !== "gratis", meu = plano().tipo === p;
  var cab = (p === "premium" ? '<span class="pl-selo">Mais completo</span>' : '') +
    '<h3>' + NOME[p] + '</h3><p class="pl-frase">' + FRASE[p] + '</p>';
  if(!pago) return '<article class="pl-c pl-gratis" data-p="gratis">' + cab +
    '<div class="pl-preco"><b>R$ 0</b></div><p class="pl-mes">' + (meu ? "Seu plano agora" : "&nbsp;") + '</p>' + bolinhas(p) +
    '<button type="button" class="pl-bt sec" data-acao="fecha">Seguir no Grátis</button></article>';
  var bt = eraPro ? "Passar para o Premium" : (cn === "play" ? "Assinar o " : "Quero o ") + NOME[p];
  return '<article class="pl-c pl-' + p + '" data-p="' + p + '">' + cab +
    '<div class="pl-ciclo" role="group" aria-label="Mensal ou anual">' +
      '<button type="button" data-ciclo="mensal" aria-pressed="' + (ciclo[p] === "mensal") + '">Mensal</button>' +
      '<button type="button" data-ciclo="anual" aria-pressed="' + (ciclo[p] === "anual") + '">Anual</button></div>' +
    '<div class="pl-valor">' + precoHTML(p) + '</div>' + bolinhas(p) +
    '<button type="button" class="pl-bt" data-acao="compra">' + bt + '</button>' +
    '<p class="pl-regra">' + regraCobranca(cn, ciclo[p]) + '</p></article>';
}

/* ---------- títulos de cada lugar ---------- */
function titulo(origem, extra){
  if(origem === "hall"){ var n = extra || 0; return n === 1 ? "Você já tem 1 sensação esperando no seu Hall." : "Você já tem " + n + " sensações esperando no seu Hall."; }
  if(origem === "fimF2") return "Imagine com as 7 fases.";
  if(origem === "espera") return "Quer chegar mais rápido?";
  return "Escolha o seu ritmo.";
}
function subtitulo(origem){
  if(origem === "hall") return "Com o Pro ou o Premium, o Hall abre cheio, com tudo o que você guardou.";
  if(origem === "fimF2") return "Com um plano, as fases chegam mais rápido e as sensações vêm em dobro ou em triplo.";
  if(origem === "espera") return "Com um plano, a próxima fase chega antes.";
  return "Todas as fases continuam grátis. O plano muda a velocidade e o que você recebe na Fase 7.";
}

/* ---------- a tela ---------- */
function fecha(){ var o = document.getElementById("pl-tela"); if(o){ o.remove(); document.body.classList.remove("pl-aberta"); } document.removeEventListener("keydown", tecla); }
function tecla(e){ if(e.key === "Escape") fecha(); }
function tq(){ try{ click(); }catch(e){} }

function abre(origem, extra){
  var cn = canal(), p = plano();
  if(cn === "nenhum" || p.tipo === "premium") return false;            /* app Android antigo, ou quem já é Premium: nada de oferta */
  fecha();
  var eraPro = p.tipo === "pro";
  var lista = eraPro ? ["premium"] : ["gratis", "pro", "premium"];
  var o = document.createElement("div"); o.id = "pl-tela"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-labelledby", "pl-tit");
  o.innerHTML = '<div class="pl-ceu" aria-hidden="true"></div>' +
    '<button type="button" class="pl-x" data-acao="fecha" aria-label="Fechar e seguir no Grátis">×</button>' +
    '<div class="pl-miolo"><header class="pl-cab">' + (eraPro ? linhaPlano() : '') +
      '<h2 id="pl-tit">' + (eraPro ? "Quer o Premium?" : titulo(origem, extra)) + '</h2>' +
      '<p class="pl-sub">' + (eraPro ? "As 3 sensações do dia, mais 6 por dia, a versão para ouvir e o cartão do Retrato do mês." : subtitulo(origem)) + '</p></header>' +
      '<div class="pl-trilho' + (eraPro ? ' um' : '') + '">' + lista.map(function(k){ return cartao(k, cn, eraPro); }).join("") + '</div>' +
      '<div class="pl-pontos" aria-hidden="true">' + (eraPro ? "" : '<i></i><i></i><i class="on"></i>') + '</div>' +
      '<button type="button" class="pl-seguir" data-acao="fecha">' + (eraPro ? "Agora não" : "Seguir no Grátis") + '</button>' +
      (cn === "web" ? '<p class="pl-rodape">Já tem um código? Use "Resgatar código" na tela inicial do app.</p>' : '') +
    '</div>';
  document.body.appendChild(o); document.body.classList.add("pl-aberta");
  document.addEventListener("keydown", tecla);

  o.addEventListener("click", function(e){
    var b = e.target.closest("button"); if(!b) return;
    var c = b.closest(".pl-c"), qual = c && c.dataset.p;
    if(b.dataset.acao === "fecha"){ tq(); return fecha(); }
    if(b.dataset.ciclo && qual){ tq(); ciclo[qual] = b.dataset.ciclo;
      c.querySelectorAll("[data-ciclo]").forEach(function(x){ x.setAttribute("aria-pressed", String(x.dataset.ciclo === ciclo[qual])); });
      c.querySelector(".pl-valor").innerHTML = precoHTML(qual); c.querySelector(".pl-regra").textContent = regraCobranca(cn, ciclo[qual]); return; }
    if(b.dataset.acao === "compra" && qual){ tq(); return compra(qual, ciclo[qual], cn, origem); }
  });

  /* abre com o Premium no centro (celular) e acende o pontinho do cartão que está na tela */
  var tr = o.querySelector(".pl-trilho"), pts = o.querySelectorAll(".pl-pontos i");
  requestAnimationFrame(function(){
    var pm = tr.querySelector(".pl-premium"); if(pm && tr.scrollWidth > tr.clientWidth + 4) tr.scrollLeft = pm.offsetLeft - (tr.clientWidth - pm.offsetWidth) / 2;
  });
  if(pts.length) tr.addEventListener("scroll", function(){
    var meio = tr.scrollLeft + tr.clientWidth / 2, cs = tr.querySelectorAll(".pl-c"), k = 0, d = 1e9;
    cs.forEach(function(c, i){ var dd = Math.abs(c.offsetLeft + c.offsetWidth / 2 - meio); if(dd < d){ d = dd; k = i; } });
    pts.forEach(function(x, i){ x.classList.toggle("on", i === k); });
  }, { passive:true });
  setTimeout(function(){ var x = o.querySelector(".pl-x"); if(x) x.focus({ preventScroll:true }); }, 50);
  try{ if(window.MEDICAO && MEDICAO.evento) MEDICAO.evento("planos_aberta", { origem:origem }); }catch(e){}
  return true;
}

function compra(p, c, cn, origem){
  if(cn === "play"){                                                   /* Bloco 2: Google Play */
    if(!playPronto()) return;
    return PLANOS_PLAY.comprar(SKU[p][c], { eraPro: plano().tipo === "pro" }).then(function(r){
      if(r && r.ok){ fecha(); if(typeof window.avisoFimPlanoConfere === "function") try{ avisoFimPlanoConfere(); }catch(e){} obrigado(p); }
    }).catch(function(){});
  }
  /* navegador: a página de planos do site, com o Pix (Bloco 4) */
  var base = /7entidos\.com\.br$/i.test(location.hostname) ? "https://" + location.hostname + "/planos/" : "../planos/index.html";
  location.href = base + "?plano=" + p + "&ciclo=" + c + "&de=app-" + origem;
}
function obrigado(p){
  var d = document.createElement("div"); d.id = "pl-tela"; d.className = "pl-ok";
  d.innerHTML = '<div class="pl-ceu" aria-hidden="true"></div><div class="pl-miolo"><h2>Pronto! Seu ' + NOME[p] + ' está ativo.</h2>' + linhaPlano() +
    '<button type="button" class="pl-bt" data-acao="fecha">Continuar</button></div>';
  d.addEventListener("click", function(e){ if(e.target.closest("[data-acao=fecha]")){ tq(); d.remove(); document.body.classList.remove("pl-aberta"); try{ if(typeof window.jfSegue === "function") jfSegue(); }catch(x){} } });
  document.body.appendChild(d); document.body.classList.add("pl-aberta");
}

/* ---------- os 3 lugares ---------- */
function botaoVer(origem){
  var cn = canal(), p = plano();
  if(p.tipo === "premium") return linhaPlano();
  if(cn === "nenhum") return linhaPlano();
  return '<div class="pl-ver">' + linhaPlano() + '<button type="button" class="pl-link" onclick="PLANOS.abre(\'' + origem + '\')">' +
    (p.tipo === "pro" ? "Conhecer o Premium" : "Ver planos") + '</button></div>';
}
/* tela de espera (jornada-fases.js): coloca o botão pequeno e, 1 vez por espera, abre a tela sozinha */
function naEspera(c){
  var el = c && c.querySelector("[data-jf-espera]"); if(!el || c.querySelector(".pl-ver,.pl-seu")) return;
  var n = +el.getAttribute("data-jf-espera"); if(!window.LIB || LIB.aberta(n)) return;
  var fimF2 = n === 3 && !!c.querySelector(".jf-amostra"), origem = fimF2 ? "fimF2" : "espera";
  var lugar = c.querySelector(".jf-amostra") || c.querySelector(".jf-quando") || c.querySelector("h2");
  var d = document.createElement("div"); d.innerHTML = botaoVer(origem); if(!d.firstChild) return;
  if(lugar) lugar.after(d.firstChild); else c.appendChild(d.firstChild);
  var chave = fimF2 ? "f2" : "e" + n + ":" + (LIB.info(n - 1).fimEm || 0);   /* 1 vez por espera (cada fase terminada abre uma espera nova) */
  if(vistas()[chave] || canal() === "nenhum" || plano().tipo === "premium") return;
  setTimeout(function(){
    if(!document.body.contains(el) || document.getElementById("pl-tela")) return;
    if(abre(origem)){ marca(chave); if(fimF2) marca("e3:" + (LIB.info(2).fimEm || 0)); }
  }, fimF2 ? 2600 : 1200);
}
/* Fase 7 do Grátis: o Hall com cadeado (as sensações que ela marcou "Gostei" esperando no Hall) */
function noHall(){ var s = null; try{ s = JSON.parse(localStorage.getItem("7e_fase7") || "null"); }catch(e){}
  var n = 0; if(s && s.reac) for(var k in s.reac){ if(s.reac[k] === "gostei") n++; } return n; }
function naFase7(c){
  if(!c || c.querySelector(".pl-hall") || plano().tipo !== "gratis" || canal() === "nenhum") return;
  var h2 = c.querySelector("h2"); if(!h2 || h2.textContent.indexOf("Suas sensações de hoje") < 0) return;
  var n = noHall(); if(n < 1) return;
  var d = document.createElement("button"); d.type = "button"; d.className = "pl-hall";
  d.innerHTML = '<i aria-hidden="true">🔒</i><span><b>' + titulo("hall", n) + '</b><small>Toque para ver como abrir o seu Hall da Fama.</small></span>';
  d.onclick = function(){ tq(); abre("hall", n); };
  var ext = c.querySelector(".f7-ext"); if(ext) ext.before(d); else c.appendChild(d);
}
/* liga nos 3 lugares sem mexer nos outros arquivos: olha cada tela nova que aparece */
(function(){ var m0 = window.mostra; if(typeof m0 !== "function") return;
  window.mostra = function(html, depois){ return m0(html, function(c){ if(depois) depois(c); try{ naEspera(c); naFase7(c); }catch(e){} }); };
})();

/* ---------- só na prévia: botão para testar a tela ---------- */
function botaoPrevia(){
  if(!ehPrevia() || document.getElementById("pl-prev")) return;
  var b = document.createElement("button"); b.id = "pl-prev"; b.type = "button"; b.textContent = "💳 Planos";
  b.onclick = function(){
    var m = document.createElement("div"); m.id = "pl-tela"; m.className = "pl-menu";
    m.innerHTML = '<div class="pl-miolo"><h2>Testar a tela dos planos</h2><p class="pl-sub">Canal agora: <b>' + canal() + '</b> · Plano: <b>' + NOME[plano().tipo] + '</b><br>(troque com ?canal=play, ?canal=web ou ?canal=nenhum no endereço; troque o plano no ⏱ Liberação)</p>' +
      '<button type="button" class="pl-bt" data-o="fimF2">Fim da Fase 2</button><button type="button" class="pl-bt" data-o="espera">Espera da próxima fase</button>' +
      '<button type="button" class="pl-bt" data-o="hall">Hall com cadeado</button><button type="button" class="pl-bt sec" data-o="zera">Esquecer o "já viu"</button>' +
      '<button type="button" class="pl-bt sec" data-o="sai">Fechar</button></div>';
    m.addEventListener("click", function(e){ var x = e.target.closest("[data-o]"); if(!x) return; var o = x.dataset.o; m.remove();
      if(o === "zera"){ try{ localStorage.removeItem(KV); }catch(y){} return; } if(o !== "sai" && !abre(o, o === "hall" ? Math.max(1, noHall()) : 0)) alert("Neste canal/plano a oferta não aparece (canal " + canal() + ", plano " + NOME[plano().tipo] + ")."); });
    document.body.appendChild(m);
  };
  document.body.appendChild(b);
}
if(document.readyState !== "loading") botaoPrevia(); else addEventListener("DOMContentLoaded", botaoPrevia);

/* ---------- o visual ---------- */
var css = document.createElement("style");
css.textContent =
 "body.pl-aberta{overflow:hidden}" +
 "#pl-tela{position:fixed;inset:0;z-index:10000;overflow-y:auto;-webkit-overflow-scrolling:touch;color:#f6efe2;font:18px/1.45 Manrope,system-ui,sans-serif;background:radial-gradient(120% 80% at 50% 0%,#1c2b63 0%,#0e1740 45%,#070c24 100%)}" +
 ".pl-ceu{position:fixed;inset:0;pointer-events:none;opacity:.7;background-image:radial-gradient(1.5px 1.5px at 12% 18%,#fff8,transparent),radial-gradient(1px 1px at 72% 12%,#fff9,transparent),radial-gradient(1.5px 1.5px at 40% 30%,#f5c54299,transparent),radial-gradient(1px 1px at 86% 40%,#fff7,transparent),radial-gradient(1.5px 1.5px at 22% 64%,#fff6,transparent),radial-gradient(1px 1px at 60% 80%,#f5c54288,transparent),radial-gradient(1px 1px at 94% 88%,#fff6,transparent)}" +
 ".pl-x{all:unset;cursor:pointer;position:fixed;top:max(10px,env(safe-area-inset-top));right:12px;z-index:2;width:52px;height:52px;border-radius:50%;display:grid;place-items:center;font-size:34px;line-height:1;color:#f6efe2;background:rgba(255,255,255,.12);border:1.5px solid rgba(255,255,255,.35)}" +
 ".pl-x:focus-visible,.pl-bt:focus-visible,.pl-seguir:focus-visible,.pl-ciclo button:focus-visible{outline:3px solid #f5c542;outline-offset:3px}" +
 ".pl-miolo{position:relative;max-width:1040px;margin:0 auto;padding:calc(max(10px,env(safe-area-inset-top)) + 64px) 0 34px;text-align:center}" +
 ".pl-cab{padding:0 20px}.pl-cab h2{margin:0 0 8px;font:600 30px/1.2 Fraunces,Georgia,serif}.pl-sub{margin:0 auto 18px;max-width:560px;font-size:18px;color:#d6dcf2}" +
 ".pl-seu{margin:0 0 10px;font-size:18px;color:#f5c542}.pl-seu b{color:#f6efe2}" +
 /* trilho: no celular desliza, no computador fica tudo à vista */
 ".pl-trilho{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;padding:18px max(11vw,20px) 18px;scrollbar-width:none}.pl-trilho::-webkit-scrollbar{display:none}" +
 ".pl-trilho.um{justify-content:center}" +
 ".pl-c{flex:0 0 min(78vw,330px);scroll-snap-align:center;box-sizing:border-box;position:relative;text-align:left;padding:22px 18px 18px;border-radius:24px;background:linear-gradient(170deg,#223473 0%,#152154 60%,#111a45 100%);border:1.5px solid rgba(169,179,209,.35);box-shadow:0 18px 40px -18px rgba(0,0,0,.85),inset 0 1px 0 rgba(255,255,255,.12),inset 0 -6px 18px rgba(0,0,0,.25)}" +
 ".pl-c.pl-premium{border:2px solid #f5c542;background:linear-gradient(170deg,#2b3a80 0%,#1b275e 55%,#141d4c 100%);box-shadow:0 0 0 4px rgba(245,197,66,.14),0 22px 50px -16px rgba(245,197,66,.35),inset 0 1px 0 rgba(255,255,255,.16)}" +
 ".pl-selo{position:absolute;top:-15px;left:50%;transform:translateX(-50%);white-space:nowrap;background:#f5c542;color:#15110a;font-weight:800;font-size:18px;padding:5px 16px;border-radius:999px;box-shadow:0 6px 16px rgba(245,197,66,.4)}" +
 ".pl-c p,.pl-c h3{text-align:left}.pl-c .pl-regra{text-align:center}.pl-c h3{margin:2px 0 2px;font:600 30px/1.15 Fraunces,Georgia,serif}.pl-frase{margin:0 0 12px;font-size:18px;color:#d6dcf2}" +
 ".pl-ciclo{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;border-radius:999px;background:rgba(0,0,0,.28);margin:0 0 12px}" +
 ".pl-ciclo button{all:unset;cursor:pointer;text-align:center;min-height:44px;border-radius:999px;font-weight:800;font-size:18px;color:#d6dcf2}" +
 ".pl-ciclo button[aria-pressed=true]{background:#f6efe2;color:#15110a}" +
 ".pl-preco{display:flex;align-items:baseline;gap:4px}.pl-preco b{font:700 38px/1.1 Manrope,system-ui,sans-serif;letter-spacing:-.5px}.pl-preco span{font-size:20px;font-weight:700;color:#d6dcf2}" +
 ".pl-mes{margin:2px 0 12px;font-size:18px;color:#f5c542;font-weight:700;min-height:26px}" +
 ".pl-itens{list-style:none;margin:6px 0 16px;padding:0;display:grid;gap:10px}" +
 ".pl-itens li{display:flex;gap:12px;align-items:center}" +
 ".pl-itens i{flex:none;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:18px;color:#15110a;background:radial-gradient(circle at 35% 30%,#fff3c4,#f5c542 55%,#c98d10);box-shadow:0 0 12px rgba(245,197,66,.75),0 0 26px rgba(245,197,66,.35);animation:plBrilho 3.2s ease-in-out infinite}" +
 ".pl-itens li:nth-child(2n) i{animation-delay:.8s}.pl-itens li:nth-child(3n) i{animation-delay:1.6s}" +
 ".pl-itens li.off i{background:rgba(169,179,209,.16);color:#8f98bb;box-shadow:none;animation:none}" +
 ".pl-itens small{display:block;font-size:18px;color:#c3cae6;line-height:1.25}.pl-itens b{display:block;font-size:18px;line-height:1.3}" +
 ".pl-itens li.off b{color:#8f98bb;font-weight:600}" +
 "@keyframes plBrilho{0%,100%{box-shadow:0 0 10px rgba(245,197,66,.6),0 0 22px rgba(245,197,66,.25)}50%{box-shadow:0 0 16px rgba(245,197,66,.95),0 0 34px rgba(245,197,66,.45)}}" +
 "@media (prefers-reduced-motion:reduce){.pl-itens i{animation:none}}" +
 ".pl-bt{all:unset;cursor:pointer;box-sizing:border-box;display:flex;align-items:center;justify-content:center;width:100%;min-height:56px;border-radius:999px;background:#f5c542;color:#15110a;font-weight:800;font-size:19px;text-align:center;box-shadow:0 8px 20px -8px rgba(245,197,66,.7)}" +
 ".pl-bt.sec{background:transparent;color:#f6efe2;border:1.5px solid rgba(246,239,226,.5);box-shadow:none}" +
 ".pl-regra{margin:10px 0 0;font-size:18px;line-height:1.35;color:#c3cae6;text-align:center}" +
 ".pl-pontos{display:flex;justify-content:center;gap:8px;margin:2px 0 8px}.pl-pontos i{width:10px;height:10px;border-radius:50%;background:rgba(246,239,226,.3)}.pl-pontos i.on{background:#f5c542}" +
 ".pl-seguir{all:unset;cursor:pointer;display:inline-flex;align-items:center;min-height:52px;padding:0 20px;font-size:19px;font-weight:700;color:#f6efe2;text-decoration:underline;text-underline-offset:4px}" +
 ".pl-rodape{margin:6px 20px 0;font-size:18px;color:#c3cae6}" +
 "@media (min-width:900px){.pl-trilho{justify-content:center;overflow:visible;padding:24px 20px}.pl-c{flex:1 1 0;max-width:330px}.pl-c.pl-premium{transform:scale(1.04)}.pl-pontos{display:none}}" +
 /* nas telas do app */
 ".pl-ver{margin:14px 0 4px;text-align:center}.pl-link{all:unset;cursor:pointer;display:inline-flex;align-items:center;min-height:48px;padding:0 22px;border-radius:999px;border:1.5px solid rgba(245,197,66,.7);color:#f5c542;font-weight:800;font-size:18px}" +
 ".pl-hall{all:unset;cursor:pointer;box-sizing:border-box;width:100%;display:flex;gap:14px;align-items:center;margin:16px 0 4px;padding:16px;border-radius:18px;border:1.5px dashed rgba(245,197,66,.7);background:rgba(245,197,66,.08);text-align:left}" +
 ".pl-hall i{font-style:normal;font-size:28px}.pl-hall b{display:block;font:600 20px/1.3 Fraunces,Georgia,serif}.pl-hall small{display:block;font-size:18px;opacity:.85;margin-top:2px}" +
 ".pl-ok .pl-miolo,.pl-menu .pl-miolo{max-width:440px;padding:90px 22px;display:grid;gap:12px}" +
 "#pl-prev{all:unset;position:fixed;right:10px;top:calc(var(--navh,0px) + 84px);z-index:9990;cursor:pointer;font:800 14px Manrope,system-ui,sans-serif;color:#15110a;background:#7ddb8b;border-radius:999px;padding:10px 14px;box-shadow:0 6px 20px rgba(0,0,0,.45)}";
document.head.appendChild(css);

window.PLANOS = { abre:abre, fecha:fecha, canal:canal, linhaPlano:linhaPlano, botaoVer:botaoVer, PRECO:PRECO, SKU:SKU, itens:itens, NOME:NOME };
})();
