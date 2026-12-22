/* =====================================================================
   7entidos · VOLTAR NO DIA SEGUINTE (05/12, pedido do Daniel) · LIGADO PARA TODOS na versão 1.4.0 (antes só na prévia)
   Junta duas pendências da Central:
     · "app-tecnicas-instalar-e-voltar-0512" (3 blocos: vitória no 1º dia, avisos no celular, eventos do Firebase)
     · "app-recompensa-diaria-2026-12-05" (hábito desde o 1º dia; recompensa = carta dourada + plantinha crescendo;
        o lembrete é oferecido logo depois da Fase 1)
   BLOCO 1 · Vitória no primeiro dia
     1. Fim da Fase 1 vira comemoração: fogos (parados para quem pediu menos movimento no celular) e
        "Parabéns, você concluiu a Fase 1!". A Brisa continua falando sozinha (o retrato rápido), sem botão "pronto".
     2. "Compartilhar meu retrato": a mesma imagem pronta (1080 x 1350, serve para WhatsApp e Instagram), agora com o link
        https://7entidos.com.br/baixar?utm_source=whatsapp&utm_medium=mensagem&utm_campaign=app no texto.
     3. Logo abaixo: "Amanhã sua plantinha cresce e tem uma carta nova esperando." E isso é verdade: a partir do dia
        seguinte, ao abrir o app, aparece a CARTA DO DIA (uma das escolhas dela na Fase 1, com foto) e a plantinha
        ganha uma folha nova. Uma carta por dia (o dia vira às 5h, como no resto do app).
   BLOCO 2 · Aviso no celular (ver a parte "AVISO")
   BLOCO 3 · Eventos (ver a parte "EVENTOS"): só o nome do evento, pela ponte do app Android (ponte-app.js).
   Tudo fica só no celular (localStorage "7e_volta"). Nada da pessoa sai do aparelho.
   ===================================================================== */
(function(){

var K = "7e_volta";
function ler(){ try{ return JSON.parse(localStorage.getItem(K) || "null") || {}; }catch(e){ return {}; } }
function grava(v){ try{ localStorage.setItem(K, JSON.stringify(v)); }catch(e){} }
/* o "dia" do app vira às 5h (igual à liberação das fases); na prévia o relógio pode ser adiantado pelo painel (LIB.agora) */
function agora(){ try{ return window.LIB && LIB.agora ? LIB.agora() : Date.now(); }catch(e){ return Date.now(); } }
function diaN(ts){ var d = new Date((ts || agora()) - 5 * 3600e3); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); }
function e(t){ return String(t == null ? "" : t).replace(/[&<>"]/g, function(c){ return { "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[c]; }); }
function tq(){ try{ click(); }catch(x){} }
function ev(nome){ try{ if(window.ponteApp) ponteApp.manda(nome); }catch(x){} }
var MENOS = false; try{ MENOS = matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(x){}
var PASTA = (typeof NO_SITE !== "undefined" && NO_SITE ? "/app/" : "") + "fotos-canva/";
var PLANTAS = ["plantinha-1-broto.jpg","plantinha-2-muda.jpg","plantinha-3-folhas.jpg","plantinha-4-botao-fechado.jpg","plantinha-5-abrindo.jpg","plantinha-6-flor.jpg","plantinha-7-flor-cheia.jpg"];
if(typeof PREVIA !== "undefined" && PREVIA) PLANTAS = ["plantinha-traco-1.webp","plantinha-traco-2.webp","plantinha-traco-3.webp","plantinha-traco-4.webp","plantinha-traco-5.webp","plantinha-traco-6.webp","plantinha-traco-7.webp"];   /* 10/12 · Bloco 5: plantinha em traço fino, só na prévia */
function plantaArq(){ var k = 0; try{ k = window.FICHA && FICHA.fasesFeitas ? FICHA.fasesFeitas() : 0; }catch(x){} return PLANTAS[Math.max(0, Math.min(6, k))]; }
var FOLHA = '<svg class="vd-folha" viewBox="0 0 40 40" aria-hidden="true"><path d="M8 33 C8 17 18 7 34 6 C34 22 24 32 8 33 Z" fill="#7fd38a"/><path d="M8 33 C15 25 22 18 30 11" stroke="#2f7a45" stroke-width="2" fill="none"/></svg>';
var SINO = '<svg class="vd-sino" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 6c-7 0-12 5-12 12v9l-4 6h32l-4-6v-9c0-7-5-12-12-12z" fill="none" stroke="#f5c542" stroke-width="3" stroke-linejoin="round"/><path d="M19 37a5 5 0 0 0 10 0" fill="none" stroke="#f5c542" stroke-width="3" stroke-linecap="round"/></svg>';

var css = document.createElement("style");
css.textContent =
 ".vd-fogos{position:fixed;inset:0;pointer-events:none;z-index:40;overflow:hidden}" +
 ".vd-fogos i{position:absolute;width:8px;height:8px;border-radius:50%;background:var(--c);left:var(--x);top:var(--y);opacity:0;animation:vdEstoura 1.5s ease-out var(--d) 2 both}" +
 "@keyframes vdEstoura{0%{transform:translate(0,0) scale(.4);opacity:1}80%{opacity:1}100%{transform:translate(var(--dx),var(--dy)) scale(1);opacity:0}}" +
 ".vd-parabens{font:600 clamp(28px,7.5vw,36px)/1.2 Fraunces,Georgia,serif;color:#f5c542;margin:4px 0 2px;text-align:center}" +
 ".vd-amanha{display:flex;align-items:center;gap:14px;max-width:440px;margin:14px auto;padding:12px 16px;border-radius:20px;background:rgba(127,211,138,.10);border:1.5px solid rgba(127,211,138,.45);text-align:left}" +
 ".vd-amanha img{width:64px;height:80px;object-fit:cover;border-radius:14px;flex:none}" +
 ".vd-amanha p{margin:0;font:700 19px/1.35 Manrope,system-ui,sans-serif;color:#f4ecdc}" +
 ".vd-folha{width:26px;height:26px;vertical-align:-6px;margin-right:4px}" +
 ".vd-sino{width:46px;height:46px;flex:none}" +
 ".vd-aviso{max-width:440px;margin:10px auto 14px;padding:14px 16px;border-radius:20px;background:rgba(245,197,66,.08);border:1.5px solid rgba(245,197,66,.45);text-align:left}" +
 ".vd-aviso .vd-l{display:flex;gap:12px;align-items:center}.vd-aviso p{margin:0;font:600 19px/1.4 Manrope,system-ui,sans-serif;color:#f4ecdc}" +
 ".vd-aviso .vd-bts{display:grid;gap:10px;margin-top:12px}.vd-aviso .btn{width:100%;min-height:56px;box-sizing:border-box}" +
 ".vd-aviso label{display:block;font:700 18px Manrope,system-ui,sans-serif;margin:12px 0 6px;color:#f5e6b8}" +
 ".vd-aviso select{width:100%;min-height:56px;font:700 20px Manrope,system-ui,sans-serif;border-radius:14px;background:#0a1128;color:#f4ecdc;border:1.5px solid rgba(245,197,66,.6);padding:0 12px}" +
 ".vd-ok{font:700 19px/1.4 Manrope,system-ui,sans-serif;color:#7ee0a1;margin:10px 0 0}" +
 ".vd-par{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:6px 0 4px}" +
 ".vd-foto{all:unset;cursor:pointer;display:flex;flex-direction:column;border-radius:18px;overflow:hidden;background:#0b1236;border:2px solid rgba(169,179,209,.35);box-shadow:0 5px 0 rgba(3,6,18,.7)}" +
 ".vd-foto img{width:100%;aspect-ratio:1/1;object-fit:cover;display:block}.vd-foto span{padding:10px 8px;font:700 18px/1.3 Manrope,system-ui,sans-serif;color:#f4ecdc;min-height:56px;display:grid;place-items:center}" +
 ".vd-foto.sel{border-color:#f5c542;box-shadow:0 0 0 3px rgba(245,197,66,.4)}" +
 ".vd-esc{font:600 22px/1.4 Fraunces,Georgia,serif;color:#f4ecdc;margin:0 0 14px}.vd-estrela{color:#f5c542;font-size:24px;margin-right:6px}" +
 ".vd-fundo{position:fixed;inset:0;z-index:9500;background:rgba(5,9,26,.86);display:flex;align-items:flex-start;justify-content:center;padding:14px;overflow-y:auto}" +
 ".vd-caixa{margin:auto;width:100%;max-width:440px;background:#111b3d;border:1.5px solid rgba(245,197,66,.6);border-radius:24px;padding:20px 18px;text-align:center;color:#f4ecdc;font-family:Manrope,system-ui,sans-serif}" +
 ".vd-caixa h2{font:600 28px/1.2 Fraunces,Georgia,serif;color:#f5c542;margin:0 0 6px}.vd-caixa .vd-sub{font-size:19px;margin:0 0 14px}" +
 ".vd-carta{all:unset;cursor:pointer;display:block;width:min(240px,70vw);aspect-ratio:3/4;margin:0 auto 12px;perspective:700px}" +
 ".vd-carta .in{display:block;position:relative;width:100%;height:100%;transition:transform .7s;transform-style:preserve-3d}" +
 ".vd-carta.vira .in{transform:rotateY(180deg)}" +
 ".vd-carta .f,.vd-carta .v{position:absolute;inset:0;border-radius:18px;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden;border:3px solid #f5c542;box-shadow:0 0 40px rgba(245,197,66,.4)}" +
 ".vd-carta .f{background:radial-gradient(circle at 50% 40%,#3a3210,#141006);display:grid;place-items:center;color:#f5c542;font:600 22px Fraunces,Georgia,serif}" +
 ".vd-carta .f b{display:block;font-size:56px;line-height:1}" +
 ".vd-carta .v{transform:rotateY(180deg);background:#111b3d}.vd-carta .v img{width:100%;height:100%;object-fit:cover;display:block}" +
 ".vd-carta .v span{position:absolute;left:0;right:0;bottom:0;padding:22px 10px 10px;font:800 19px/1.25 Manrope,system-ui,sans-serif;color:#fff;background:linear-gradient(transparent,rgba(5,8,22,.92))}" +
 ".vd-texto{font:600 20px/1.4 Manrope,system-ui,sans-serif;margin:4px 0 12px}" +
 ".vd-planta{display:flex;align-items:center;justify-content:center;gap:12px;margin:6px 0 14px;font:700 19px/1.35 Manrope,system-ui,sans-serif;color:#bfeccb}" +
 ".vd-planta img{width:58px;height:72px;object-fit:cover;border-radius:12px}" +
 ".vd-caixa .btn{width:100%;min-height:56px;box-sizing:border-box;margin-top:8px}" +
 "@media (prefers-reduced-motion: reduce){.vd-fogos{display:none}.vd-carta .in{transition:none}}";
document.head.appendChild(css);

/* ---------------- BLOCO 1 · a comemoração do fim da Fase 1 ---------------- */
function fogos(){
  if(MENOS) return;
  var d = document.createElement("div"), cores = ["#f5c542","#7fd38a","#ff8a3d","#8fb8ff","#f4ecdc","#e57ac8"], h = "";
  for(var b = 0; b < 5; b++){
    var x = 15 + Math.random() * 70, y = 12 + Math.random() * 35, c = cores[b % cores.length], atraso = (b * .35).toFixed(2);
    for(var i = 0; i < 14; i++){ var a = i / 14 * Math.PI * 2, r = 70 + Math.random() * 40;
      h += '<i style="--x:' + x + '%;--y:' + y + '%;--c:' + c + ';--d:' + atraso + 's;--dx:' + Math.round(Math.cos(a) * r) + 'px;--dy:' + Math.round(Math.sin(a) * r) + 'px"></i>'; }
  }
  d.className = "vd-fogos"; d.setAttribute("aria-hidden", "true"); d.innerHTML = h; document.body.appendChild(d);
  setTimeout(function(){ d.remove(); }, 5200);
  try{ if(typeof somVitoria === "function") somVitoria(); }catch(x){}
}
var LINK_WHATS = "https://7entidos.com.br/baixar?utm_source=whatsapp&utm_medium=mensagem&utm_campaign=app";
/* item 2: a mesma imagem do retrato, com o link da /baixar (etiqueta whatsapp) no texto */
window.compartilhaRetrato = function(){ tq(); try{ resp.retrato_compartilhou = (resp.retrato_compartilhou || 0) + 1; }catch(x){}
  ev("compartilhou_resultado");
  cartaoMostra({ titulo:"Meu retrato rápido", gerar:window.imagemRetrato, nome:"Meu-retrato-7entidos.jpg", tipo:"image/jpeg",
    texto:"Este é o meu retrato no 7entidos. Faça o seu também: " + LINK_WHATS }); };
function amanhaHTML(){
  return '<div class="vd-amanha"><img src="' + PASTA + plantaArq() + '" alt="Sua plantinha"><p>' + FOLHA +
    (window.AMBIENTE === "luzia" ? 'Sua plantinha cresce a cada fase.' : 'Amanhã sua plantinha cresce e tem uma carta nova esperando.') + '</p></div>';   /* 22/12 · Luzia 3.3 */
}
function enfeitaFim1(c){
  var rot = c.querySelector(".rot"); if(rot && !c.querySelector(".vd-parabens")){ var p = document.createElement("p"); p.className = "vd-parabens"; p.textContent = "Parabéns, você concluiu a Fase 1!"; rot.replaceWith(p); }
  /* "amanhã" logo abaixo do "Compartilhar meu retrato" (e depois dele, o convite ao aviso: Bloco 2) */
  var bt = Array.prototype.find.call(c.querySelectorAll("#rtfim button"), function(b){ return /compartilhaRetrato/.test(b.getAttribute("onclick") || ""); });
  if(bt && !c.querySelector(".vd-amanha")){ bt.insertAdjacentHTML("afterend", amanhaHTML() + avisoHTML(1)); ligaAviso(c, 1); }
}
var fim1Antes = window.fim1;
if(typeof fim1Antes === "function") window.fim1 = function(){
  var r = fim1Antes.apply(this, arguments);
  var v = ler(); if(!v.f1) v.f1 = diaN(); grava(v);
  fogos();
  /* espera a tela (e o bloco das hipóteses da prévia) e então enfeita */
  var n = 0; (function espera(){ var c = document.querySelector("#palco .cena:not(.sai)");
    if(c && c.querySelector("#rtfim") && (c.querySelector("#rtfim").dataset.hip || n > 15)) return enfeitaFim1(c);
    if(++n < 50) setTimeout(espera, 80); })();
  return r;
};

/* ---------------- BLOCO 1 (cont.) · a carta do dia + a folha nova ---------------- */
function escolhasF1(){ var L = [];
  try{ SENT.forEach(function(s){ var nome = resp["gosto_" + s.id];
    if(!nome && window.FICHA){ var g = (FICHA.carrega().gavetas.gostos || []).find(function(x){ return x.id === "f1:gosto:" + s.id; }); nome = g && g.rotulo; }
    var j = nome ? s.o.indexOf(nome) : -1; if(j >= 0) L.push({ s:s, j:j, nome:nome }); }); }catch(x){}
  return L; }
/* a carta de cada dia: uma das 7 escolhas dela (na ordem dos dias); passadas as 7, outras opções do mesmo sentido */
function cartaDoDia(n){ var L = escolhasF1(); if(!L.length) return null;
  var x = L[n % L.length], volta = Math.floor(n / L.length);
  if(volta > 0){ var outras = x.s.o.map(function(o, j){ return j; }).filter(function(j){ return j !== x.j; }); var j = outras[(volta - 1) % outras.length]; x = { s:x.s, j:j, nome:x.s.o[j] }; }
  return { src:foto(x.s.id, x.j), nome:x.nome, sentido:(typeof PALAVRA_SENT !== "undefined" && PALAVRA_SENT[x.s.id]) || x.s.s }; }
function folhaDoDia(dia){ try{ var I = FICHA._interno, f = I.carrega(); f.planta.folhas = f.planta.folhas || {}; if(!f.planta.folhas["d:" + dia]){ f.planta.folhas["d:" + dia] = new Date().toISOString().slice(0,10); I.salva(); } }catch(x){} }
function mostraCarta(){
  var v = ler(), hoje = diaN(); if(!v.f1 || hoje <= v.f1) return;          /* só a partir do dia seguinte ao fim da Fase 1 */
  v.cartas = v.cartas || {}; if(v.cartas[hoje] || document.querySelector(".vd-fundo")) return;
  if(!v.dia2){ v.dia2 = hoje; ev("abriu_dia_2"); }
  var n = Object.keys(v.cartas).length, c = cartaDoDia(n); if(!c) return;
  v.cartas[hoje] = { n:n, nome:c.nome }; grava(v); folhaDoDia(hoje);
  var o = document.createElement("div"); o.className = "vd-fundo"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-labelledby", "vd-tit");
  o.innerHTML = '<div class="vd-caixa"><h2 id="vd-tit">Sua carta do dia</h2><p class="vd-sub">Toque na carta para virar.</p>' +
    '<button class="vd-carta" type="button" aria-label="Virar a carta"><span class="in"><span class="f"><span><b>✦</b>7entidos</span></span>' +
    '<span class="v"><img src="' + e(c.src) + '" alt=""><span><small style="display:block;font-weight:700;color:#f5c542">' + e(c.sentido) + '</small>' + e(c.nome) + '</span></span></span></button>' +
    '<p class="vd-texto" hidden>Hoje, procure um momento assim: <b>' + e(c.nome.toLowerCase()) + '</b>.</p>' +
    '<div class="vd-planta"><img src="' + PASTA + plantaArq() + '" alt="Sua plantinha"><span>' + FOLHA + 'Sua plantinha ganhou uma folha nova.</span></div>' +
    (bonusPode() ? '<button class="btn" type="button" data-a="bonus">Quer uma Rodada Bônus?</button><div style="height:10px"></div><button class="btn sec" type="button" data-a="ok">Agora não</button></div>'
                 : '<button class="btn" type="button" data-a="ok">Continuar</button></div>');
  document.body.appendChild(o);
  var ct = o.querySelector(".vd-carta"); ct.onclick = function(){ tq(); try{ window.SFX && SFX("carta-vira"); }catch(x){} ct.classList.add("vira");   /* 08/12 · prévia: Page flip */ o.querySelector(".vd-texto").hidden = false; try{ vibra(15); }catch(x){} };
  setTimeout(function(){ if(ct.isConnected && !ct.classList.contains("vira")) ct.click(); }, 2500);   /* vira sozinha se ela não tocar */
  o.querySelector("[data-a=ok]").onclick = function(){ tq(); o.remove(); };
  var bb = o.querySelector("[data-a=bonus]"); if(bb) bb.onclick = function(){ tq(); bonus(o, hoje); };
}
/* ---------------- RODADA BÔNUS · "Este ou aquele" (SÓ NA PRÉVIA) ----------------
   08/12 · pendência app-tecnicas-instalar-e-voltar-0512 (escolha do Daniel em 05/12: opção 1).
   Num dia novo, depois da carta do dia: 3 pares de fotos ligados aos sentidos que ela escolheu na Fase 1
   (as duas fotos de cada par são outras opções do mesmo sentido, nunca a escolha dela). Toca numa foto e já passa.
   No fim: "Hoje você escolheu: …" e uma estrelinha na plantinha. Menos de 1 minuto. Fica guardado só no celular. */
function bonusPode(){ return typeof PREVIA !== "undefined" && PREVIA && escolhasF1().length >= 1; }
function paresBonus(dia){ var L = escolhasF1(), P = [];
  for(var k = 0; k < L.length && P.length < 3; k++){ var x = L[(dia + k) % L.length], outras = x.s.o.map(function(o, j){ return j; }).filter(function(j){ return j !== x.j; });
    if(outras.length < 2) continue; var a = outras[(dia * 2) % outras.length], b = outras[(dia * 2 + 1) % outras.length]; if(a === b) b = outras[(dia * 2 + 2) % outras.length];
    P.push({ s:x.s, ops:[a, b] }); }
  return P; }
function bonus(o, dia){ var P = paresBonus(dia), i = 0, esc = [], cx = o.querySelector(".vd-caixa");
  if(!P.length){ o.remove(); return; }
  function sent(s){ return (typeof PALAVRA_SENT !== "undefined" && PALAVRA_SENT[s.id]) || s.s; }
  function tela(){ var p = P[i];
    cx.innerHTML = '<h2 id="vd-tit">Rodada Bônus</h2><p class="vd-sub">' + (i + 1) + ' de ' + P.length + ' · ' + e(sent(p.s)) + '<br>Qual você prefere?</p>' +
      '<div class="vd-par">' + p.ops.map(function(j){ return '<button type="button" class="vd-foto" data-j="' + j + '"><img src="' + e(foto(p.s.id, j)) + '" alt=""><span>' + e(p.s.o[j]) + '</span></button>'; }).join("") + '</div>';
    cx.querySelectorAll(".vd-foto").forEach(function(b){ b.onclick = function(){ tq(); try{ vibra(10); }catch(x){} esc.push(p.s.o[+b.dataset.j]); b.classList.add("sel");
      setTimeout(function(){ i++; if(i < P.length) tela(); else fim(); }, 350); }; }); }
  function fim(){ var v = ler(); v.bonus = v.bonus || {}; v.bonus[dia] = esc; grava(v);
    try{ var I = FICHA._interno, f = I.carrega(); f.planta.estrelas = f.planta.estrelas || {}; f.planta.estrelas["d:" + dia] = 1; I.salva(); }catch(x){}
    var lista = esc.map(function(t){ return t.charAt(0).toLowerCase() + t.slice(1); });
    var frase = lista.length > 1 ? lista.slice(0, -1).join(", ") + " e " + lista[lista.length - 1] : lista[0];
    cx.innerHTML = '<h2 id="vd-tit">Hoje você escolheu:</h2><p class="vd-esc">' + e(frase) + '.</p>' +
      '<div class="vd-planta"><img src="' + PASTA + plantaArq() + '" alt="Sua plantinha"><span><b class="vd-estrela" aria-hidden="true">★</b>Sua plantinha ganhou uma estrelinha.</span></div>' +
      '<button class="btn" type="button" data-a="ok">Continuar</button>';
    cx.querySelector("[data-a=ok]").onclick = function(){ tq(); o.remove(); }; }
  tela(); }
/* quando o app abre (ou volta para a frente) num dia novo */
function talvezCarta(){ setTimeout(function(){ try{ if(document.body.classList.contains("emf3")) return; mostraCarta(); }catch(x){} }, 1800); }
addEventListener("load", talvezCarta);
document.addEventListener("visibilitychange", function(){ if(!document.hidden) talvezCarta(); });

/* ---------------- BLOCO 2 · AVISO no celular ----------------
   4. Nunca pede ao abrir o app: só logo depois da comemoração da Fase 1 (e, se ela recusar, de novo só no fim da Fase 2).
   5. Aceitou: escolhe o horário (sugestão 20h). Recusou: não insiste. */
var HORAS = ["08:00","09:00","12:00","13:00","18:00","19:00","20:00","21:00","22:00"];
function avisoPossivel(){ return "Notification" in window && "serviceWorker" in navigator; }
function avisoHTML(fase){
  var v = ler(); if(!avisoPossivel()) return "";
  if(v.aviso && v.aviso.estado === "aceito") return "";
  if(v.aviso && v.aviso.estado === "recusado" && (v.aviso.fase >= fase || fase - v.aviso.fase > 1)) return "";
  if(v.aviso && v.aviso.estado === "recusado" && typeof PREVIA !== "undefined" && PREVIA) return "";   /* 10/12 · Vicente 2.4 (SÓ NA PRÉVIA): recusou uma vez, não pergunta de novo */   /* recusou: só oferece de novo no fim da fase seguinte */
  return '<div class="vd-aviso" data-vd-aviso="' + fase + '"><div class="vd-l">' + SINO +
    '<p>Quer que eu te avise quando a sua carta do dia chegar? Um aviso por dia, no horário que você escolher.</p></div>' +
    '<div class="vd-bts"><button class="btn" type="button" data-a="sim">Sim, me avise</button><button class="btn sec" type="button" data-a="nao">Agora não</button></div></div>';
}
function ligaAviso(c, fase){
  var cx = c.querySelector('[data-vd-aviso="' + fase + '"]'); if(!cx) return;
  cx.addEventListener("click", function(evt){ var b = evt.target.closest("[data-a]"); if(!b) return; tq(); var a = b.dataset.a;
    if(a === "nao"){ var v = ler(); v.aviso = { estado:"recusado", fase:fase }; grava(v); ev("aviso_recusado");
      cx.innerHTML = '<p class="vd-ok">Tudo bem. Sua carta fica esperando aqui no app.</p>'; return; }
    if(a === "sim"){
      cx.querySelector(".vd-bts").outerHTML = '<label for="vd-hora">Que horas?</label><select id="vd-hora">' +
        HORAS.map(function(h){ return '<option' + (h === "20:00" ? " selected" : "") + '>' + h + '</option>'; }).join("") + '</select>' +
        '<div class="vd-bts"><button class="btn" type="button" data-a="confirma">Confirmar</button></div>'; return; }
    if(a === "confirma"){ var hora = cx.querySelector("#vd-hora").value;
      Notification.requestPermission().then(function(p){ var v = ler();
        if(p === "granted"){ v.aviso = { estado:"aceito", fase:fase, hora:hora, em:Date.now() }; grava(v); ev("aviso_aceito");
          cx.innerHTML = '<p class="vd-ok">Combinado! Todo dia, às ' + e(hora.replace(":00", "h")) + ', eu te aviso.</p>';
          programa(hora); }
        else { v.aviso = { estado:"recusado", fase:fase }; grava(v); ev("aviso_recusado");
          cx.innerHTML = '<p class="vd-ok">Tudo bem. Sua carta fica esperando aqui no app.</p>'; } }); }
  });
}
/* entrega: o service worker mostra o aviso; ver a nota "ENTREGA" no fim deste arquivo */
function programa(hora){
  if(!("serviceWorker" in navigator)) return;
  navigator.serviceWorker.ready.then(function(reg){
    try{ if(reg.active) reg.active.postMessage({ tipo:"7e-lembrete", hora:hora }); }catch(x){}
    try{ if(reg.periodicSync) reg.periodicSync.register("7e-lembrete", { minInterval: 12 * 3600e3 }).catch(function(){}); }catch(x){}
  }).catch(function(){});
}
/* recusou no fim da Fase 1: oferece de novo UMA vez, no fim da Fase 2 (tela do resultado da Fase 2) */
if(typeof window.desenha === "function"){ var dsAntes = window.desenha;
  window.desenha = function(){ var r = dsAntes.apply(this, arguments);
    try{ var p = R[pos]; if(p && p.t === "grafico") setTimeout(function(){ var c = document.querySelector("#palco .cena:not(.sai)"); if(!c || c.querySelector("[data-vd-aviso]")) return;
      var h = avisoHTML(2); if(!h) return; var alvo = c.querySelector(".btn:last-of-type") || c.lastElementChild; if(!alvo) return;
      alvo.insertAdjacentHTML("beforebegin", h); ligaAviso(c, 2); }, 900); }catch(x){}
    return r; }; }

/* ---------------- BLOCO 3 · EVENTOS da Fase 1 (só o nome; vão pela ponte do app Android) ----------------
   fase1_tela_1, fase1_tela_2, … uma por tela da Fase 1 (na ordem em que aparecem), até o retrato (fim1). */
window.VD = { ler:ler, diaN:diaN, mostraCarta:mostraCarta, cartaDoDia:cartaDoDia, avisoHTML:avisoHTML, ligaAviso:ligaAviso };   /* 10/12 · hackathon: o aviso ganha tela própria no fim da Fase 1 */
})();
/* ENTREGA DO AVISO (05/12): o "sim" e o horário ficam guardados no celular, e o celular já mostra um aviso de verdade
   (o service worker). Para o aviso chegar TODO DIA, no horário, com o app fechado, falta uma destas duas peças
   (nenhuma existe ainda): (a) o app Android ganhar o lembrete do próprio celular (nova versão na Google Play) ou
   (b) o servidor 7entidos-pagamentos mandar o aviso (Web Push), o que pede chaves novas guardadas como segredo no Cloudflare. */
