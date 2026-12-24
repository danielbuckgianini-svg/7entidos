/* =====================================================================
   7entidos · A CHAVE e a FASE 7 · versão 2 (nova inteligência, Bloco 4 · 08/12) · SÓ NA PRÉVIA
   - A Chave: "Você chegou." + "A partir de agora…" (nunca "você chegou até aqui"). Sem Coringa: a Fase 6 já conferiu tudo.
   - A cartinha: as leituras das PONTES confirmadas na Fase 6 (4 provas). Nunca repete o que ela escolheu.
   - Manhã e noite: "Como você se sente agora?" (uma palavra + nota de 0 a 10), comparando com ontem e com a manhã.
   - Todo dia, 5 surpresas do Coringa Rei. A lógica mora no SERVIDOR (servidor-rei/). Enquanto o servidor não está no ar,
     a prévia carrega o mesmo arquivo do servidor só para teste. Quando REI_URL tiver o endereço do Worker, chama o servidor.
   - Cada surpresa: "Fiz" (só aí pede a nota de 0 a 10) · "Hoje não" · "Não quero". O app nunca diz o degrau nem explica o porquê.
   - Termômetro da semana, memória de um momento nota 10, datas e estações, surpresa dourada, ritual de sexta.
   TEXTOS: PROVISÓRIOS (pendência "decidir" na Central).
   Fora da prévia continua a Fase 7 antiga (fase7.js). Guardado só no celular: "7e_f7e" (v:2).
   ===================================================================== */
(function(){
if((typeof PREVIA === "undefined" || !(PREVIA || (typeof F67_NOVAS !== "undefined" && F67_NOVAS))) || typeof mostra !== "function") return;
var BONECA = false;
var K = "7e_f7e";
var IA_URL = "https://7entidos-ia-previa.buck-0ab.workers.dev/f7";   /* 08/12 · ordem "IA de verdade": a IA escreve a cartinha e as surpresas (só na prévia) */
var REI_URL = "";   /* ex.: "https://7entidos-rei.SEU-USUARIO.workers.dev" — vazio = teste com a lógica carregada no site */
var PALAVRAS = ["Animada","Tranquila","Bem","Cansada","Preocupada","Triste"];

var css = document.createElement("style");
css.textContent =
 ".f7e-comp{display:flex;gap:12px;align-items:flex-start;margin:8px 0 14px}.f7e-comp .av{flex:none;width:52px;height:52px;border-radius:50%;display:grid;place-items:center;font-size:26px;background:radial-gradient(circle at 35% 30%,#ffe9a8,#f5a742);color:#5a3b00}" +
 ".f7e-comp p{margin:0;padding:12px 14px;border-radius:4px 16px 16px 16px;background:#f6efe2;color:#14110a;font-weight:700;font-size:19px;line-height:1.4}.f7e-comp small{display:block;font-size:18px;color:#7a5b00;font-weight:800}" +
 ".f7e-carta{margin:12px 0;padding:16px;border-radius:20px;background:linear-gradient(160deg,#ffe9a8,#f5c542);color:#15110a;box-shadow:0 10px 30px rgba(245,197,66,.25)}" +
 ".f7e-carta small{display:block;font-weight:800;font-size:18px;opacity:.8}.f7e-carta b{display:block;font:600 22px/1.3 Fraunces,Georgia,serif;margin:6px 0}" +
 ".f7e-carta.longe{background:linear-gradient(160deg,#cfe9ff,#7cc4f2)}.f7e-carta.dourada{background:linear-gradient(160deg,#fff3c4,#e0a800);outline:3px solid #fff3c4}" +
 ".f7e-carta.feita{opacity:.75}.f7e-carta a{color:#15110a;font-weight:800;font-size:18px}" +
 ".f7e-notas{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin:10px 0}.f7e-notas button,.f7e-ops button,.f7e-pal button{all:unset;cursor:pointer;min-height:56px;border-radius:14px;display:flex;align-items:center;justify-content:center;text-align:center;font-weight:800;font-size:19px;background:#203064;color:#f4ecdc;border:1.5px solid rgba(169,179,209,.4)}" +
 ".f7e-carta .f7e-notas button,.f7e-carta .f7e-ops button{background:#15110a;color:#f6efe2}" +
 ".f7e-notas button.on,.f7e-pal button.on{outline:3px solid #f5c542}" +
 ".f7e-pal{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin:10px 0}" +
 ".f7e-ops{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:10px 0 2px}.f7e-ops button{padding:0 6px}" +
 ".f7e-in{width:100%;box-sizing:border-box;min-height:56px;margin:6px 0;border-radius:14px;border:1.5px solid rgba(169,179,209,.5);background:#101a3a;color:#f4ecdc;font:400 18px Manrope,system-ui,sans-serif;padding:12px}" +
 ".f7e-barra{height:14px;border-radius:999px;background:rgba(169,179,209,.25);overflow:hidden;margin:4px 0 14px}.f7e-barra i{display:block;height:100%;background:linear-gradient(90deg,#f5c542,#7ddb8b)}" +
 ".f7e-chave{font-size:76px;text-align:center;margin:6px 0;filter:drop-shadow(0 0 22px #f5c542)}" +
"  .f7e-bau1 .bau-grande{max-height:26vh;width:auto;max-width:100%;display:block;margin:0 auto}.f7e-abrebau{margin:6px auto 10px}" +
 ".f7e-prev{all:unset;cursor:pointer;display:block;text-align:center;min-height:56px;line-height:56px;margin-top:8px;color:#a9b3d1;font-size:18px;text-decoration:underline}" +
 ".f7e-nota{font-size:18px;color:#c9d1ea;margin:6px 0}" +
 ".f7e-onde{margin:8px 0 0;padding:8px 10px;border-radius:10px;background:rgba(21,17,10,.08);border:1px dashed rgba(21,17,10,.35);font-size:18px;line-height:1.35;font-weight:600}";
css.textContent +=
 /* 08/12 · ritual do embrulho: o presente fechado, a revelação e a dourada */
 ".f7e-emb{position:relative;margin:12px auto 14px;width:100%;max-width:300px;aspect-ratio:16/10;border-radius:22px;background:linear-gradient(150deg,#1b2a5c,#0e1838);border:1.5px solid rgba(245,197,66,.5);box-shadow:0 14px 40px rgba(0,0,0,.45);overflow:hidden}" +
 ".f7e-emb:before,.f7e-emb:after{content:'';position:absolute;background:linear-gradient(90deg,#c99a2e,#f5c542,#c99a2e)}.f7e-emb:before{left:50%;top:0;bottom:0;width:22px;margin-left:-11px}.f7e-emb:after{top:50%;left:0;right:0;height:22px;margin-top:-11px}" +
 ".f7e-emb img{position:absolute;left:50%;top:50%;width:92px;height:92px;margin:-46px 0 0 -46px;border-radius:50%;z-index:2;box-shadow:0 0 0 5px #f5c542,0 0 22px rgba(245,197,66,.6)}" +
 ".f7e-emb.dourada{background:linear-gradient(150deg,#fff3c4,#e0a800);border-color:#fff3c4;box-shadow:0 0 40px rgba(245,197,66,.65)}.f7e-emb.dourada:before,.f7e-emb.dourada:after{background:linear-gradient(90deg,#8a5a00,#5a3b00,#8a5a00)}" +
 ".f7e-emb.mexe{animation:f7emexe 2.4s ease-in-out infinite}@keyframes f7emexe{0%,86%,100%{transform:rotate(0)}90%{transform:rotate(-2.5deg)}94%{transform:rotate(2.5deg)}}" +
 ".f7e-abre{animation:f7eabre .9s cubic-bezier(.2,.8,.2,1) both}@keyframes f7eabre{0%{opacity:0;transform:scale(.6) rotateY(80deg)}60%{opacity:1}100%{transform:scale(1) rotateY(0)}}" +
 ".f7e-brilho{position:relative}.f7e-brilho:before{content:'';position:absolute;inset:-30px;z-index:-1;background:radial-gradient(circle,rgba(245,197,66,.55),transparent 65%);animation:f7ebr 1.8s ease-out both}@keyframes f7ebr{0%{opacity:0;transform:scale(.4)}40%{opacity:1}100%{opacity:.25;transform:scale(1.15)}}" +
 ".f7e-carta.grande b{font-size:26px;line-height:1.3}" +
 ".f7e-sobe{animation:f7esobe 1.1s cubic-bezier(.2,.8,.2,1) both}@keyframes f7esobe{0%{opacity:0;transform:translateY(60px) scale(.8)}100%{opacity:1;transform:none}}" +
 ".f7e-mais{all:unset;cursor:pointer;display:block;box-sizing:border-box;width:100%;text-align:center;min-height:56px;margin:14px 0 4px;border-radius:16px;border:1.5px dashed rgba(245,197,66,.7);color:#ffe9a8;font-weight:800;font-size:19px;line-height:56px}" +
 /* 12/12 · Bento: a 1ª surpresa (abertura da F7) mais baixa, para o "Começar o meu dia" aparecer sem rolar em 390x844; a frase inteira sempre à vista (letra ≥ 18 px) */
 "#palco .f7e-prim .f7c-palco{margin:2px auto 6px}#palco .f7e-prim .f7c{padding:10px 10px 8px}#palco .f7e-prim .f7c-foto{aspect-ratio:16/10}" +
 "#palco .f7e-prim .f7c-frase{margin:10px 6px 6px;font-size:21px;line-height:1.28}#palco .f7e-prim .f7c-frase.longa{font-size:20px}" +
 "#palco .f7e-prim .f7c-linha{margin:2px 34px 6px}#palco .f7e-prim .f7c-mandala{width:36px;height:36px;margin:0 auto 2px}" +
 ".f7e-bauP{max-width:96px;margin:0 auto}.f7e-comeca{margin-top:6px}" +
 "@media (prefers-reduced-motion:reduce){.f7e-emb.mexe,.f7e-abre,.f7e-brilho:before,.f7e-sobe{animation:none}}";
document.head.appendChild(css);

/* 09/12 · ordem-sala33-fase7-carta-saindo-bau-0912 · BLOCO 1: cada surpresa aberta vira uma CARTA de verdade (imagem aprovada, opção 2 do Canva) */
(function(){ var c3 = document.createElement("style"); c3.textContent =
 ".f7c-palco{position:relative;margin:6px auto 10px;max-width:340px;perspective:900px}" +
 ".f7c{position:relative;box-sizing:border-box;padding:14px 14px 12px;border-radius:22px;background:#F4ECDC;" +
 "background-image:radial-gradient(rgba(140,110,60,.05) 1px,transparent 1.2px);background-size:5px 5px;" +
 "box-shadow:inset 0 0 0 7px #F4ECDC,inset 0 0 0 8.5px #c9a24a,0 1px 0 #e6dcc7,0 2px 0 #ddd0b4,0 3px 0 #d3c39f,0 4px 0 #c7b58c,0 18px 36px rgba(0,0,0,.5),0 0 60px rgba(245,197,66,.18);" +
 "transform-style:preserve-3d;will-change:transform}" +
 ".f7c.dourada{box-shadow:inset 0 0 0 7px #F4ECDC,inset 0 0 0 10px #d9a514,0 1px 0 #e6dcc7,0 2px 0 #ddd0b4,0 3px 0 #d3c39f,0 4px 0 #c7b58c,0 18px 36px rgba(0,0,0,.5),0 0 70px rgba(245,197,66,.55)}" +
 ".f7c-foto{position:relative;aspect-ratio:4/3.3;border-radius:12px;overflow:hidden;background:linear-gradient(160deg,#e9dcc0,#cdb98f)}" +
 ".f7c-foto img{display:block;width:100%;height:100%;object-fit:cover}" +
 ".f7c-frase{margin:16px 8px 10px;font:600 24px/1.32 Fraunces,Georgia,serif;color:#1b2340;text-align:center}" +
 ".f7c-frase.longa{font-size:22px}" +
 ".f7c-linha{height:1px;margin:4px 34px 10px;background:linear-gradient(90deg,transparent,#c9a24a,transparent)}" +
 ".f7c-mandala{display:block;width:58px;height:58px;margin:0 auto 4px;border-radius:50%;box-shadow:0 0 0 2px #c9a24a}" +
 ".f7c-fita{position:absolute;top:22px;left:22px;z-index:2;padding:4px 12px;border-radius:999px;background:rgba(27,35,64,.82);color:#ffe9a8;font-weight:800;font-size:18px}" +
 ".f7c-acoes{max-width:340px;margin:0 auto}" +
 ".f7e-meudia{margin:14px 0;padding:12px 14px;border-radius:16px;background:#F4ECDC;color:#1b2340;box-shadow:inset 0 0 0 1.5px #c9a24a}.f7e-meudia b{display:block;font-size:20px;margin-bottom:4px}.f7e-meudia p{margin:6px 0;font-size:18px;line-height:1.35}.f7e-meudia small{font-size:18px;color:#5a4a20}" +
 /* BLOCO 2 · a carta sai de dentro do baú aberto, inclinada, e para reta na frente dela */
 ".f7c-cena{position:relative;padding-top:4px;scroll-margin-top:112px}.f7c-cena .f7c-palco{z-index:2;max-width:296px}.f7c-cena .f7c{padding-bottom:46px}" +
 ".f7c-cena .f7c-foto{aspect-ratio:4/3}.f7c-cena .f7c-frase{font-size:23px;margin:12px 6px 8px}.f7c-cena .f7c-frase.longa{font-size:22px}.f7c-cena .f7c-mandala{width:50px;height:50px}" +
 ".f7c-bau{position:relative;z-index:3;display:block;width:230px;max-width:66%;margin:-58px auto 0;pointer-events:none;-webkit-mask-image:radial-gradient(circle,#000 56%,transparent 71%);mask-image:radial-gradient(circle,#000 56%,transparent 71%)}" +
 ".f7c-luz{position:absolute;z-index:1;left:50%;bottom:40px;width:380px;height:760px;margin-left:-190px;pointer-events:none;-webkit-mask-image:radial-gradient(ellipse 50% 50% at 50% 70%,#000 55%,transparent 100%);mask-image:radial-gradient(ellipse 50% 50% at 50% 70%,#000 55%,transparent 100%);" +
 "background:radial-gradient(ellipse 34% 46% at 50% 86%,rgba(255,214,110,.75),rgba(245,197,66,.25) 45%,transparent 70%),conic-gradient(from 0deg at 50% 88%,transparent 0deg,rgba(255,220,130,.22) 8deg,transparent 16deg,rgba(255,220,130,.18) 30deg,transparent 40deg,rgba(255,220,130,.2) 320deg,transparent 330deg,rgba(255,220,130,.16) 345deg,transparent 352deg);opacity:.55}" +
 ".f7c-cena.sai .f7c-luz{animation:f7cluz 2.2s ease-out both}@keyframes f7cluz{0%{opacity:0;transform:scaleY(.3)}35%{opacity:1}100%{opacity:.55;transform:none}}" +
 ".f7c-cena.sai .f7c{animation:f7csai 1.7s cubic-bezier(.22,.9,.25,1) both}" +
 "@keyframes f7csai{0%{opacity:0;transform:translateY(330px) scale(.32) rotate(-9deg)}18%{opacity:1}62%{transform:translateY(-18px) scale(1.03) rotate(-6deg) rotateX(10deg)}82%{transform:translateY(4px) scale(.995) rotate(1deg)}100%{transform:none}}" +
 "#f7cov{position:fixed;inset:0;z-index:2147482000;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px 12px calc(14px + env(safe-area-inset-bottom));box-sizing:border-box;" +
 "background:radial-gradient(ellipse at 50% 80%,#1d2a5e 0%,#0a1128 62%);overflow:hidden}" +
 "#f7cov .f7c-cena{width:100%;padding:0}#f7cov .f7c-palco{max-width:min(300px,calc((100vh - 360px) * .62),78vw)}" +
 "#f7cov .f7c-bau{width:min(230px,26vh)}#f7cov .f7c-luz{bottom:30px}" +
 "#f7cov .f7c-bts{display:flex;gap:10px;width:100%;max-width:380px;margin-top:10px}#f7cov .f7c-bts>*{flex:1 1 0;margin:0;min-width:0;padding:0 10px}" +
 "#f7cov .btn{min-height:56px;margin:0}" +
 ".f7c-ouvir{all:unset;cursor:pointer;display:block;box-sizing:border-box;margin:12px auto 4px;min-height:56px;padding:0 22px;border-radius:999px;border:1.5px solid rgba(245,197,66,.7);color:#ffe9a8;font-weight:800;font-size:19px;line-height:1.2;text-align:center;display:flex;align-items:center;justify-content:center;white-space:nowrap}" +
 ".f7c-ouvir.on{background:rgba(245,197,66,.18)}" +
 /* BLOCO 3 · profundidade: o palco inclina (não a carta, que pode estar animando) e um reflexo de luz corre no papel */
 ".f7c-palco{transform-style:preserve-3d;transition:transform .25s ease-out}.f7c-palco.mexendo{transition:transform .06s linear}" +
 ".f7c:after{content:'';position:absolute;inset:0;border-radius:22px;pointer-events:none;background:radial-gradient(circle at var(--gx,30%) var(--gy,20%),rgba(255,255,255,.28),transparent 45%);opacity:var(--go,.0);transition:opacity .3s}" +
 "@media (prefers-reduced-motion:reduce){.f7c-cena.sai .f7c,.f7c-cena.sai .f7c-luz{animation:none}.f7c-palco{transform:none!important;transition:none}.f7c:after{display:none}}"; document.head.appendChild(c3); })();
/* 12/12 · Sala 33 · erro20: a mandala girando na espera da IA (a regra mora na Fase 6, fase6-akinator.js; se ela não carregou, põe aqui a mesma) */
(function(){ if(document.getElementById("esp-mandala")) return; var c = document.createElement("style"); c.id = "esp-mandala";
  c.textContent = window.ESPERA_MANDALA_CSS ? window.ESPERA_MANDALA_CSS() : ".f6k-esp{display:block;width:96px;height:96px;margin:24px auto 12px;background:url('" + ((typeof NO_SITE !== "undefined" && NO_SITE) ? "/app/" : "") + "mandala-7.webp') center/contain no-repeat;animation:espgira 6s linear infinite}" +
    ".f6k-esp i{display:none}@keyframes espgira{to{transform:rotate(360deg)}}@keyframes esppulsa{0%,100%{transform:scale(.94);opacity:.8}50%{transform:scale(1.04);opacity:1}}" +
    "@media (prefers-reduced-motion:reduce){.f6k-esp{animation:esppulsa 2.6s ease-in-out infinite;animation-duration:2.6s!important}}";
  document.head.appendChild(c); })();
(function(){ var c2 = document.createElement("style"); c2.textContent = ".f7e-ia{margin:14px 0;padding:12px 14px;border-radius:14px;background:rgba(32,48,100,.45);font-size:18px;text-align:left}.f7e-ia summary{cursor:pointer;font-weight:800;min-height:44px}.f7e-ia ul{padding-left:20px;margin:8px 0}.f7e-ia li{margin:4px 0}"; document.head.appendChild(c2); })();

function e(t){ return typeof esc === "function" ? esc(t) : String(t == null ? "" : t).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
function tq(){ try{ click(); }catch(x){} }
function fx(n, depois){ try{ if(window.SFX){ if(depois) SFX.depois(n, depois); else SFX(n); } }catch(x){} }   /* 08/12 · sons do Daniel (prévia) */
function noFim(){ try{ entrou = true; pos = R.length - 1; }catch(x){} }
function topo(t){ try{ if(typeof window.rgSaiF4 === "function") window.rgSaiF4(); if(typeof window.rgTopo === "function") window.rgTopo(t || "fase 7 · sensações do dia"); }catch(x){} }
function img(a){ return ((typeof NO_SITE !== "undefined" && NO_SITE) ? "/app/" : "") + a; }
function brisa(t){ return '<div class="rg-reforco"><img src="' + img("brisa-nova.jpg") + '" alt="Brisa"><p><small>Brisa</small>' + t + '</p></div>'; }
/* 22/12 · Vera (Luzia 7.3): "Sua companhia" não dizia quem era. Na Luzia quem fala é a plantinha, e ela se apresenta na 1ª vez */
function companhia(t){ if(window.AMBIENTE === "luzia" && t === "Desde a Fase 1 eu venho guardando isso pra você…") t = "Eu sou a sua plantinha. Desde a Fase 1 eu venho guardando isso pra você.";
  return '<div class="f7e-comp"><span class="av" aria-hidden="true">' + (BONECA ? "" : "✿") + '</span><p><small>' + (window.AMBIENTE === "luzia" ? "Sua plantinha" : "Sua companhia") + '</small>' + t + '</p></div>'; }
function js(k){ try{ return JSON.parse(localStorage.getItem(k) || "null"); }catch(x){ return null; } }
function ler(){ var s = js(K); if(!s || s.v !== 2) s = { v:2, chave:null, cartinha:null, dias:{}, historico:[], hall:[], pulo:0 }; return s; }
function grava(s){ try{ localStorage.setItem(K, JSON.stringify(s)); }catch(x){} }
/* "hoje" (no teste dá para pular dias: s.pulo) */
function base(){ var t = Date.now(); try{ t = LIB.agora(); }catch(x){} var d = new Date(t); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
function soma(d, n){ var x = new Date(d + "T12:00:00"); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); }
function hoje(s){ return soma(base(), (s || ler()).pulo || 0); }
function dia(s, d){ d = d || hoje(s); s.dias[d] = s.dias[d] || {}; return s.dias[d]; }
function minus(t){ t = String(t || ""); return t.charAt(0).toLowerCase() + t.slice(1); }
var CALMO = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
function somAbre(dourada){ var fx = false; try{ if(window.SFX){ SFX(dourada ? "surpresa-dourada" : "embrulho"); fx = true; } }catch(x){}   /* 08/12 · sons (prévia): Magic Spell 02 na dourada; FX Piano Surprise nas outras */
  try{ if(fx || typeof tom !== "function") throw 0; tom(784, .5); setTimeout(function(){ tom(1175, .7); }, 160); if(dourada) setTimeout(function(){ tom(1568, .9); }, 340); }catch(x){} try{ vibra(dourada ? [10,40,10,40,20] : [10,40,10]); }catch(x){} }
function mandala(){ return img("mandala-7.webp"); }
/* a frase da companhia antes de cada presente (Daniel 15:45: "venho guardando" = vínculo). Varia por dia e por presente. */
var GUARDEI = ["Venho guardando uma coisa pra você…","Tinha guardado uma coisa pra você…","Guardei isso pensando em você…","Faz um tempinho que eu venho guardando isto pra você…","Separei com calma uma coisa pra você…","Estava guardando isto pra hoje…"];
var GUARDEI_D = ["Essa eu guardei com um carinho especial…","Essa é das raras. Venho guardando há um tempo…"];
function hashT(t){ var h = 0; for(var k = 0; k < t.length; k++) h = (h * 31 + t.charCodeAt(k)) | 0; return h >>> 0; }
function fraseGuardei(d, i, dourada){ var L = dourada ? GUARDEI_D : GUARDEI; return L[(hashT(d) + i) % L.length]; }
function notasHtml(fn, extra){ return '<div class="f7e-notas">' + [0,1,2,3,4,5,6,7,8,9,10].map(function(n){ return '<button type="button" onclick="' + fn + '(' + (extra != null ? extra + ',' : '') + n + ')">' + n + '</button>'; }).join("") + '</div>'; }

/* ---------- o que vai para o Rei ---------- */
function pontes(){ try{ return (F6_PONTES() || {}).pontes || []; }catch(x){ return []; } }
/* 08/12 · Sala 33 Bloco 2: os FIOS — o que o app já sabe com certeza (só o forte; o fraco fica de fora) */
function tesouro(){ var r = null, t = js("7e_tesouro"); if(t) r = t; else { var a = js("7e_app_novo"); if(a && a.resp) r = { r1:a.resp.tesouro_r1, r2:a.resp.tesouro_r2, atrapalha:a.resp.tesouro_atrapalha }; }
  if(!r || !r.r1) return null; var N = window.TESOURO_NOMES || {};
  var ama = Object.keys(r.r1).filter(function(k){ return r.r1[k] === "amo"; });
  return { itens:ama.filter(function(k){ return (r.r2 || {})[k] === "quase_nunca"; }).slice(0, 3), atrapalha:r.atrapalha || null,
    amaJa:ama.filter(function(k){ return (r.r2 || {})[k] && (r.r2 || {})[k] !== "quase_nunca"; }),
    amaSempre:ama.filter(function(k){ return (r.r2 || {})[k] === "sempre"; }).map(function(k){ return N[k] || k; }),
    naoGosta:Object.keys(r.r1).filter(function(k){ return r.r1[k] === "nao_gosto"; }).map(function(k){ return N[k] || k; }) }; }
function fios(){ var F = { fortes:{}, fracos:[], dez:null, tesouro:null, naos:[], vistos:[] };
  try{ GC.atualiza(); ["tema","sentido","motivo","tipo"].forEach(function(d){ var t = GC.topo(d);
    if(t && t.p >= GC.META) F.fortes[d] = { id:t.id, nome:t.nome, p:Math.round(t.p * 100) }; else F.fracos.push(d); }); }catch(x){}
  try{ var z = GC.dez(); if(z && z.forca !== "fraca"){ var rg = js("7e_regua"), r = rg && rg.reg && rg.reg[10], fin = (r && r.final) || "";
    F.dez = { rotulo:z.rotulo, motivo:z.motivo || null, quando:fin.indexOf(" · ") > 0 ? fin.split(" · ").slice(1).join(" · ") : null, porque:(r && r.porque) || null };
    try{ var q = (FICHA.carrega().gavetas.regua || []).filter(function(p){ return p.id === "f3:regua:10"; })[0], qx = (q && q.extra) || {};
      if(!F.dez.quando && qx.quando_e) F.dez.quando = qx.quando_e; if(!F.dez.porque && qx.porque) F.dez.porque = qx.porque; }catch(x){} } }catch(x){}
  F.tesouro = tesouro();
  try{ F.naos = ((F6_RESUMO() || {}).naos || []).slice(); }catch(x){}
  if(F.tesouro) F.naos = F.naos.concat(F.tesouro.naoGosta);
  try{ F.vistos = Object.keys(GC.estado().perguntadas || {}); }catch(x){}
  return F; }
window.F7_FIOS = fios;
/* ---------- 09/12 · LIÇÃO DO DANIEL (licao-fase7-primeiro-o-que-mais-ama-0812) ----------
   A 1ª surpresa do dia vem do que ELA mais ama e mais REPETE, com prova nos dados dela ("surpresa de saber que você me conhece",
   não "surpresa do fundo da caixa"). A novidade só vem depois. Regras: (1) só dados dela (nunca demonstração/teste);
   (2) contar as repetições: cada lugar onde a mesma coisa aparece é uma prova; ter aparecido uma vez não é amar;
   (3) os "nãos" dela nunca entram. A mesma REGRA para todas; o resultado é único de cada uma. */
var NOME_GAVETA = { gostos:"gostos", jogo:"jogos", regua:"Régua", fase4:"motivos", fase5:"teste de imagens" };
function chaveS(t){ return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim(); }
var NAO_E_COISA = { prova:1, validacao:1, hipotese:1, retrato:1, "jeito-do-tema":1, rotina:1, ontem:1, correcao:1, "correcao-guarda-chuva":1, palpite:1, "palpite-recusado":1,
  negado:1, mudanca:1, missao:1, "sugestao-feita":1, "sugestao-aceita":1, "sugestao-recusada":1, qmf:1, nenhuma:1, "ponte-tirada":1, "pista-negativa":1, deslizar:1, maisoumenos:1 };
var ROTULO_TECNICO = /^(confirmou|disse|n[aã]o\b|sim\b|quase\b|nenhuma|pulou|tipo |situa[cç][aã]o )/i;
/* a voz dela vira a voz da Brisa: "com quem eu amo do lado" → "com quem você ama do lado" */
function naVoce(t){ return String(t || "").replace(/\beu amo\b/gi, "você ama").replace(/\beu gosto\b/gi, "você gosta").replace(/\beu fa[cç]o\b/gi, "você faz").replace(/\beu sinto\b/gi, "você sente")
  .replace(/\beu estou\b/gi, "você está").replace(/\beu tenho\b/gi, "você tem").replace(/\beu quero\b/gi, "você quer").replace(/\bmeus\b/gi, "seus").replace(/\bminhas\b/gi, "suas")
  .replace(/\bmeu\b/gi, "seu").replace(/\bminha\b/gi, "sua").replace(/\bcomigo\b/gi, "com você").replace(/\beu\b/gi, "você"); }
function sinais(s){ var M = {}, F = fios(), naos = {}, T = window.TESOURO_NOMES || {};
  function nao(t){ var k = chaveS(t); if(k) naos[k] = 1; }
  (F.naos || []).forEach(nao); (s.historico || []).forEach(function(x){ if(x.naoQuero && x.sinal) naos[x.sinal] = 1; });
  function poe(nome, onde, peso){ if(!nome || typeof nome !== "string" || nome.length > 80) return; var k = chaveS(nome); if(!k || naos[k]) return;
    var m = M[k] = M[k] || { chave:k, o_que:nome, provas:[], peso:0 }; if(m.provas.indexOf(onde) >= 0) return; m.provas.push(onde); m.peso += peso; }
  try{ var f = FICHA.carrega(); Object.keys(f.gavetas || {}).forEach(function(g){ if(g === "naos" || g === "correcoes") return;
    (f.gavetas[g] || []).forEach(function(p){ if(!p || !p.rotulo || /demo|teste/i.test(String(p.id) + " " + String(p.fonte || ""))) return;
      if(p.tipo === "regua"){ var n = +String(p.id).split(":")[2]; if(n >= 7) poe(p.rotulo, "Fase 3 · nota " + n + " na Régua", n >= 10 ? 3 : 2); return; }   /* nota baixa na Régua não é amar */
      if(p.tipo === "motivo" || p.tipo === "teste-imagens" || p.tipo === "coloque") return;
      if(NAO_E_COISA[p.tipo] || ROTULO_TECNICO.test(String(p.rotulo))) return;   /* 11/12 · erro F7 (Elias): "Você me contou que ama confirmou os motivos." */
      poe(p.rotulo, "Fase " + p.fase + " · " + (NOME_GAVETA[g] || g), p.forca === "forte" ? 2 : 1); }); }); }catch(x){}
  var t = F.tesouro; if(t){ var sempre = {}; (t.amaSempre || []).forEach(function(nm){ sempre[chaveS(nm)] = 1; poe(nm, "Fase 1 · tesouro: ama e faz sempre", 2); });
    (t.amaJa || []).forEach(function(id){ var nm = T[id] || id; if(!sempre[chaveS(nm)]) poe(nm, "Fase 1 · tesouro: ama e faz", 1); });
    (t.itens || []).forEach(function(id){ poe(T[id] || id, "Fase 1 · tesouro: ama e quase nunca faz", 1); }); }
  if(F.dez && F.dez.rotulo){ var kd = M[chaveS(F.dez.rotulo)];   /* o seu 10 é a mesma resposta da nota 10 da Régua: não conta duas vezes */
    if(!(kd && kd.provas.some(function(p){ return p.indexOf("nota 10") >= 0; }))) poe(F.dez.rotulo, "Fase 3 · o seu 10", 3); }
  /* Fase 7: o que ela fez e deu nota alta reforça a coisa de onde a surpresa veio */
  (s.historico || []).forEach(function(x){ if(!(x.nota >= 8)) return; var de = chaveS(x.de || "");
    Object.keys(M).forEach(function(k){ if(x.sinal === k || (de && de.indexOf(k) >= 0)) poe(M[k].o_que, "Fase 7 · fez e deu nota " + x.nota + " (" + x.quando + ")", x.nota >= 10 ? 2 : 1); }); });
  /* 10/12 · trava dos novos (o que ela ESCREVE não chegava nas cartas): as frases dela (FICHA.frases, só no celular, nunca vão para a IA)
     contam como prova da coisa de que falam, e a carta de certeza pode repetir as palavras dela (Elias E1.1) */
  try{ (FICHA.frases.lista() || []).slice(0, 80).forEach(function(fr){ if(!fr || !fr.texto) return; var rf = raizes(fr.texto); if(!rf.length) return;
    Object.keys(M).forEach(function(k){ var m = M[k]; if(!raizes(m.o_que).some(function(x){ return rf.indexOf(x) >= 0; })) return;
      poe(m.o_que, "Fase " + (fr.fase || "?") + " · você escreveu", 2); if(!m.frase && fr.texto.length <= 90) m.frase = fr.texto; }); }); }catch(x){}
  return Object.keys(M).map(function(k){ var m = M[k]; m.vezes = m.provas.length; return m; })
    .sort(function(a, b){ return (b.vezes - a.vezes) || (b.peso - a.peso); }); }
/* a certeza de hoje: a mais forte; se ontem já foi ela e há outra também repetida, a próxima (para não virar sempre a mesma) */
function maisAma(s){ return maisAmaTodas(s).slice(0, 3); }
/* 10/12 · correções do time, item 16: "nunca repetir tema" vale também para a carta "Você me contou": sai o que foi a certeza de ontem
   E o que tem a mesma raiz de qualquer carta que ela abriu ontem (antes só olhava a certeza de ontem) */
function semRepetir(L, certezaOntem, V){ var novo = L.filter(function(m){ var rm = raizes(m.o_que);
    return m.chave !== certezaOntem && !V.some(function(v){ var rv = raizes(v.texto); return rm.some(function(x){ return rv.indexOf(x) >= 0; }); }); });
  return novo.concat(L.filter(function(m){ return novo.indexOf(m) < 0; })); }
function maisAmaTodas(s){ var L = sinais(s), ontem = (s.dias[soma(hoje(s), -1)] || {}).certeza;
  if(L.length > 1 && L[0].chave === ontem) L = [L[1], L[0]].concat(L.slice(2));   /* 10/12 · Íris 7 (Vicente aprova): nunca o mesmo tema em dias seguidos */
  return semRepetir(L, ontem, vistasOntem(s)); }
/* 10/12 · item 10: "cansada" = algo em casa, hoje, em 2 minutos. Almoço de domingo, passeio, praia… não cabem num dia cansado. */
var NAO_CABE = /(almo[cç]o|jantar|domingo|viagem|viajar|festa|churrasco|show|cinema|restaurante|passe(ar|io)|igreja|piquenique|dia (todo|inteiro)|tarde (toda|inteira))/i;
function cabeHoje(t){ t = String(t || ""); return !R_FORA.test(t) && !NAO_CABE.test(t); }
/* a certeza de hoje: 1º a da pista prometida ontem (item 16: a pista se cumpre); senão a mais forte que caiba no humor de hoje */
function escolheCerteza(s){ var L = maisAmaTodas(s); if(!L.length) return null;
  var pr = s.promessa && s.promessa.dia === hoje(s) && s.promessa.chave ? L.filter(function(m){ return m.chave === s.promessa.chave; })[0] : null;
  if(pr) return pr;
  var jaTeve = Object.keys(s.dias || {}).some(function(k){ return k !== hoje(s) && s.dias[k] && s.dias[k].certeza; });
  if(!jaTeve){ var dz = L.filter(function(m){ return m.provas.some(function(p){ return /o seu 10|nota 10/.test(p); }); })[0];   /* 11/12 · Elias 2: a 1ª carta usa o 10 dela da Fase 3 */
    if(dz){ dz.dez = true; return dz; } }
  var hm = humor(dia(s)); return (hm === "cansada" ? L.filter(function(m){ return cabeHoje(m.o_que); })[0] : null) || L[0]; }
window.F7_SINAIS = function(){ return sinais(ler()); };
function origemCerteza(m){ return [{ texto:"Certeza · o que você mais ama (" + m.vezes + (m.vezes === 1 ? " vez" : " vezes") + "): " + m.o_que + " · " + m.provas.join(" + ") }]; }
/* garante que a nº 1 é a certeza: a da IA marcada "certeza"; senão a que fala da mesma coisa; senão uma do próprio app */
function garanteCerteza(r, s, N){ var m = escolheCerteza(s); r.sugestoes = r.sugestoes || []; if(!m) return r;
  var raiz = chaveS(m.o_que).split(" ").filter(function(w){ return w.length >= 4; }).map(function(w){ return w.slice(0, 5); });
  function fala(g){ var t = chaveS(g.texto); return raiz.length && raiz.every(function(w){ return t.indexOf(w) >= 0; }); }
  var i = -1; r.sugestoes.forEach(function(g, k){ if(i < 0 && g.tipo === "certeza") i = k; });
  if(i < 0) r.sugestoes.forEach(function(g, k){ if(i < 0 && fala(g)) i = k; });
  /* 14/12 · pente fino item 1 (Ester, Bento): no dia do 10, a 1ª surpresa TEM que falar do 10 dela. Se a "certeza" da IA não fala, vale outra da IA que fale; senão, a do app com o 10 */
  /* 13/12 21h40 · Daniel (Elias): se a IA respondeu, o baú abre com a "certeza" DA IA, com o texto dela (o servidor já manda a nº 1 nascer do 10) */
  var iIA = -1; r.sugestoes.forEach(function(g, k){ if(iIA < 0 && g.fonte === "ia" && g.tipo === "certeza") iIA = k; });
  if(iIA >= 0){ var cIA = r.sugestoes.splice(iIA, 1)[0];
    cIA = Object.assign({}, cIA, { tipo:"certeza", certeza:true, sinal:m.chave, origem:origemCerteza(m).concat((cIA.origem || []).filter(function(o){ return o.texto && o.texto.indexOf("Certeza") !== 0; })) });
    r.sugestoes = [cIA].concat(r.sugestoes.map(function(g){ return g.certeza ? Object.assign({}, g, { certeza:false, tipo:"aposta" }) : g; })).slice(0, N);
    r.certeza = { chave:m.chave, o_que:m.o_que, vezes:m.vezes, provas:m.provas }; return r; }
  if(m.dez && i >= 0 && !fala(r.sugestoes[i])){ var i2 = -1; r.sugestoes.forEach(function(g, k){ if(i2 < 0 && fala(g)) i2 = k; }); i = i2; }
  var c; if(i >= 0){ c = r.sugestoes.splice(i, 1)[0]; }
  else c = { id:"certeza:" + m.chave + ":" + hoje(s), texto:textoCerteza(m.o_que, humor(dia(s)), m.frase, m.dez), fonte:"app" };
  if(i >= 0){ var hm0 = humor(dia(s)); if(hm0 !== "neutra" || m.frase) c = Object.assign({}, c, { texto:textoCerteza(m.o_que, hm0, m.frase, m.dez) }); }
  else if(i >= 0 && m.dez) c = Object.assign({}, c, { texto:textoCerteza(m.o_que, humor(dia(s)), m.frase, true) });   /* 10/12 · trava dos novos: "cansada" mudava só a ordem; agora muda a carta da IA também */
  c = Object.assign({}, c, { tipo:"certeza", certeza:true, sinal:m.chave, origem:origemCerteza(m).concat((c.origem || []).filter(function(o){ return o.texto && o.texto.indexOf("Certeza") !== 0; })) });
  r.sugestoes = [c].concat(r.sugestoes).slice(0, N); r.certeza = { chave:m.chave, o_que:m.o_que, vezes:m.vezes, provas:m.provas }; return r; }
function escolhidos(){ var L = []; try{ var f = FICHA.carrega(); Object.keys(f.gavetas || {}).forEach(function(k){ (f.gavetas[k] || []).forEach(function(p){ if(p.rotulo) L.push(p.rotulo); if(p.item) L.push(p.item); }); }); }catch(x){} return L; }
function contexto(s){ var d = hoje(s), P = pontes(), sens = [];
  Object.keys(s.dias).forEach(function(k){ var x = s.dias[k]; if(x.manha && x.manha.nota != null) sens.push({ dia:k, nota:x.manha.nota }); if(x.noite && x.noite.nota != null) sens.push({ dia:k, nota:x.noite.nota }); });
  return { pontes:P.filter(function(p){ return p.passou; }), pontesFracas:P.filter(function(p){ return !p.passou && !p.caiu; }),
    rotina:js("7e_rotina") || null, historico:s.historico, sensacoes:sens, manha:(s.dias[d] || {}).manha || null, nasc:js("7e_nasc") || null,
    hoje:{ data:d, diaSemana:new Date(d + "T12:00:00").getDay() }, escolhidos:escolhidos(), cidade:"santos", fios:fios(), quantas:quantas() }; }
/* 10/12 · Daniel (12h50): não existe mais Pro e Premium. Um nível só, a Recarga: 3 surpresas por dia (1 de manhã + 2 a partir do meio-dia,
   recomendação do North enquanto o Daniel não responde aprovar-surpresas-pro-premium-1012). Sem Recarga: 1. */
var COM_RECARGA = 3;
function quantas(){ var t = "gratis"; try{ t = (LIB.plano() || {}).tipo || "gratis"; }catch(x){} var n = t === "gratis" ? 1 : COM_RECARGA;
  try{ if(dia(ler()).volta) n = Math.max(n, 2); }catch(x){} return n; }   /* 10/12 · Íris 6: voltou depois de faltar → no máximo "guardei duas" */
var carregando = null;
function rei(){ if(window.REI) return Promise.resolve(window.REI);
  function um(nome){ return new Promise(function(ok){ var sc = document.createElement("script");
    sc.src = ((typeof NO_SITE !== "undefined" && NO_SITE) ? "/" : "../") + "servidor-rei/" + nome + "?v=7";
    sc.onload = ok; sc.onerror = ok; document.head.appendChild(sc); }); }
  if(!carregando) carregando = um("rei-logica.js").then(function(){ return um("rei-banco-extra.js"); }).then(function(){ return um("rei-fios.js"); }).then(function(){ return window.REI || null; });
  return carregando; }
/* ---------- 08/12 · O SUCO: o que vai para a IA. Só respostas de listas do app; nada que ela escreveu com as próprias palavras ---------- */
var DIAS_SEM = ["domingo","segunda","terça","quarta","quinta","sexta","sábado"];
var ROTINA = { cafe:"Tomo café", onibus:"Pego ônibus ou condução", cachorro:"Passeio com o cachorro", louca:"Lavo a louça", cozinho:"Cozinho", caminho:"Vou a pé a algum lugar",
  cuido:"Cuido de alguém", novela:"Vejo novela ou série", plantas:"Rego as plantas", mercado:"Vou ao mercado ou à feira", igreja:"Vou à igreja", trabalho:"Trabalho fora de casa" };
var ATRAPALHA = ["Falta de tempo","Cansaço","Falta de dinheiro","Não tenho companhia","Esqueço de fazer"];
function listaFixa(t, L){ return L.indexOf(t) >= 0 ? t : null; }
function quandoDaLista(q){ try{ var U = (window.RG_BANCO || {}).ultimo || {}; return Object.keys(U).some(function(k){ return (U[k] || []).indexOf(q) >= 0; }) ? q : null; }catch(x){ return null; } }
function suco(s){ var F = fios(), d = dia(s), t = F.tesouro || {}, h14 = soma(hoje(s), -14);
  var fortes = []; ["tema","sentido","motivo"].forEach(function(k){ var f = F.fortes[k]; if(f) fortes.push(({ tema:"tema", sentido:"sentido", motivo:"motivo" })[k] + ": " + f.nome); });
  var jeito = null; try{ if(F.fortes.tipo && GC.TIPO_FRASE) jeito = GC.TIPO_FRASE[F.fortes.tipo.id] || null; }catch(x){}
  /* 13/12 · Sala 33 · prioridade do Daniel 11h44 ("ligar de novo a F6 à IA da F7"): no teste dos seis, a cidade e o jeito iam vazios
     e nada do que a F6 descobriu chegava ao /f7. Agora vão: o jeito do teste de imagens da F5 (quando o guarda-chuva ainda não o firmou),
     a cidade que ela mesma deu na porta da F7 (GPS ou lista; nunca inventada) e o retrato + as leituras que a IA da F6 escreveu
     (textos do app, nunca texto livre dela). Campos combinados com a Sala 33 B no servidor: f6_frase e f6_leituras. */
  if(!jeito) try{ var pt = js("7e_pistas_tracos"); if(pt && pt.tipo && GC.TIPO_FRASE) jeito = GC.TIPO_FRASE[pt.tipo] || null; }catch(x){}
  var cid = null; try{ var cj = js("7e_cidade"); if(cj && cj.nome) cid = String(cj.nome).slice(0, 60) + (cj.uf ? " (" + String(cj.uf).slice(0, 2) + ")" : ""); }catch(x){}
  var f6 = null; try{ f6 = (typeof window.F6_IA === "function" ? window.F6_IA() : null) || js("7e_f6_ia"); }catch(x){}
  var f6r = f6 && f6.r && f6.r.status === "ok" ? f6.r : null;
  var f6frase = f6r && typeof f6r.retrato === "string" && f6r.retrato.length <= 200 ? f6r.retrato : null;
  var f6leit = f6r ? (f6r.pontes || []).map(function(p){ return p && typeof p.leitura === "string" ? p.leitura : null; }).filter(function(t){ return t && t.length <= 160; }).slice(0, 4) : [];
  /* 13/12 17h39 · Daniel (exceção ao congelamento, erro de verdade: resp_suco_f7_1736): a IA da F7 não recebia o resultado do Coringa Rei.
     Agora vai "rei_pistas": só as pistas que o Rei aprovou ("7e_rei" já guarda só as notas 9 e 10; se não houver, as 8).
     De cada pista vai só o tema, a nota e a frase do app (leitura). Nunca a origem, nunca as respostas dela. Campo combinado com a Sala 33 B no servidor. */
  var reiP = []; try{ var rj = js("7e_rei"); reiP = ((rj && rj.pistas) || []).filter(function(p){ return p && p.nota >= 8 && p.nota <= 10; })
    .map(function(p){ return { tema:String(p.hip || p.hipotese || "").slice(0, 30), nota:p.nota, leitura:typeof p.leitura === "string" ? p.leitura.slice(0, 160) : null }; })
    .filter(function(p){ return p.tema && p.leitura; }).slice(0, 6); }catch(x){ reiP = []; }
  try{ pistasExtra().forEach(function(p){ if(reiP.length < 6) reiP.push({ tema:String(p.tema).slice(0, 30), nota:9, leitura:String(p.leitura).slice(0, 160) }); }); }catch(x){}   /* 22/12: a resposta da pergunta rápida da Brisa */
  var naosF7 = s.historico.filter(function(x){ return x.naoQuero; }).map(function(x){ return x.texto; });
  return { quantas:quantas(), rei_pistas:reiP, dia_semana:DIAS_SEM[new Date(hoje(s) + "T12:00:00").getDay()],
    como_acordou:d.manha && d.manha.palavra ? listaFixa(d.manha.palavra, PALAVRAS) + (d.manha.nota != null ? ", nota " + d.manha.nota : "") : null,
    cidade:cid, fortes:fortes,   /* 10/12: sem cidade inventada. 13/12: só a cidade que ela deu na porta da F7 */ jeito:typeof jeito === "string" ? jeito : null,
    f6_frase:f6frase, f6_leituras:f6leit,
    seu_10:F.dez ? { o_que:F.dez.rotulo, quando:quandoDaLista(F.dez.quando), por_que:F.dez.porque } : null,
    ama_e_quase_nunca_faz:(t.itens || []).map(function(id){ return (window.TESOURO_NOMES || {})[id] || null; }).filter(Boolean),
    o_que_atrapalha:listaFixa(t.atrapalha, ATRAPALHA), ama_e_faz:(t.amaSempre || []).slice(0, 8),
    rotina:(((js("7e_rotina") || {}).momentos) || []).map(function(m){ return ROTINA[m] || (((window.LUZIA_ROTINA || {}).momentos || []).filter(function(x){ return x[0] === m; })[0] || [])[1]; }).filter(Boolean),   /* 14/12: momentos só do app da Luzia */
    gostou_de_fazer:s.historico.filter(function(x){ return x.nota >= 8; }).map(function(x){ return x.texto; }).slice(-10),
    mais_ama:maisAma(s).map(function(m){ return { o_que:m.o_que, vezes:m.vezes, provas:m.provas.slice(0, 4) }; }),
    naos:F.naos.concat(naosF7), ja_sugerido:s.historico.filter(function(x){ return x.quando >= h14 && x.texto; }).map(function(x){ return x.texto; }).concat(F.vistos) }; }
window.F7_SUCO = function(){ return suco(ler()); };
function idDe(t){ var h = 0; for(var k = 0; k < t.length; k++) h = (h * 31 + t.charCodeAt(k)) | 0; return "ia:" + (h >>> 0).toString(36); }
/* uma chamada por dia (guarda a resposta no celular; fechar e abrir o app não chama de novo) */
function pedeIA(s){ var d = dia(s); if(d.ia) return Promise.resolve(d.ia);
  var sc = suco(s);
  if(typeof window.iaPode === "function" && !window.iaPode()) return Promise.resolve({ suco:sc, r:{ status:"usar_banco", motivo:"ia desligada ou limite do dia" }, em:Date.now() });   /* 10/12: não guarda no dia: se religar, tenta de novo */
  var ctrl = window.AbortController ? new AbortController() : null, tm = setTimeout(function(){ try{ ctrl && ctrl.abort(); }catch(x){} }, 45000);
  return fetch(IA_URL, { method:"POST", headers:{ "Content-Type":"application/json" }, body:JSON.stringify(sc), signal:ctrl ? ctrl.signal : undefined })
    .then(function(r){ return r.json(); }).catch(function(){ return { status:"usar_banco", motivo:"sem internet ou demorou" }; })
    .then(function(j){ clearTimeout(tm); var s2 = ler(), d2 = dia(s2); d2.ia = { suco:sc, r:j, em:Date.now() }; grava(s2); return d2.ia; }); }
function origemIA(de){ return (de || []).map(function(x){ return { texto:x }; }); }
/* 10/12 · correções do time, item 15: a IA chegava a deixar a tela parada ~20 s (até 45 s). Agora ela tem no máximo IA_ESPERA;
   se não chegar, as surpresas vêm da lista do app na hora (a resposta que chegar depois fica guardada, mas não muda nada na tela). */
/* 12/12 · Sala 33 · F7 espera: no teste do Elias a IA da F7 levou 35 s no navegador e a cartinha caía na frase pronta.
   Agora espera até 40 s (com a mandala girando e o texto mudando); depois disso, a lista do app. Se a resposta do dia já está guardada (dia(s).ia), é na hora. */
var IA_ESPERA = 40000;
function iaComPrazo(s){ var p = pedeIA(s); return Promise.race([p, new Promise(function(ok){ setTimeout(function(){ ok({ r:{ status:"usar_banco", motivo:"a IA demorou mais de " + (IA_ESPERA / 1000) + " s" } }); }, IA_ESPERA); })]); }
/* enquanto espera, a tela muda (nunca parece travada) */
/* 12/12 · Sala 33 · F7 espera: a espera pode chegar a 40 s, então uma frase nova a cada 6 s (aos 2,5 s, 8,5 s, 14,5 s… 38,5 s) */
function esperaViva(id){ var L = ["Escolhendo o que mais combina com você…","Olhando de novo o que você me mostrou em cada fase…","Separando uma surpresa com calma…",
    "Vendo se ela cabe no seu dia de hoje…","Procurando a foto certa…","Falta pouquinho…","Quase pronta."], k = 0;
  var t = null; function troca(){ var el = document.getElementById(id); if(!el || k >= L.length){ clearInterval(t); return false; } el.textContent = L[k++]; return true; }
  setTimeout(function(){ if(troca()) t = setInterval(troca, 6000); }, 2500); }
/* 12/12 · Sala 33 · porta da F7 (SÓ NA PRÉVIA, window.NOVA_F6): antes de cada sugestão, os 5 portões do Coringa Rei (porta-f7.js).
   No oficial (sem NOVA_F6) nada muda: segue a lista de antes. */
/* 21/12 · Vera (Sala 33, item 1): a IA às vezes inventava gente que ela nunca citou ('Depois de levar seu filho à escola', 'a sua vizinha que está nela').
   Regra: surpresa só usa o que ela respondeu no app. Surpresa da IA que fala de alguém da família, vizinho ou bicho que NÃO aparece nas respostas dela sai
   (no lugar entra outra, da IA ou da lista do app). E 'pra a' vira 'pra'. */
var GENTE_INVENTADA = ["filho","filha","filhos","filhas","neto","neta","netos","netas","marido","esposa","esposo","namorado","namorada","noivo","noiva",
  "vizinho","vizinha","vizinhos","vizinhas","sogra","sogro","genro","nora","sobrinho","sobrinha","afilhado","afilhada","enteado","enteada","cachorro","cachorrinho","gato","gatinho","pet"];
function semAcento(t){ return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
function jaDisse(s){ var t = ""; try{ var sc = Object.assign({}, suco(s)); delete sc.ja_sugerido; delete sc.naos; delete sc.f6_frase; delete sc.f6_leituras; delete sc.rei_pistas; delete sc.gostou_de_fazer; t += JSON.stringify(sc); }catch(x){} try{ t += JSON.stringify(window.resp || {}); }catch(x){}
  try{ t += localStorage.getItem("7e_respostas") || ""; }catch(x){} return semAcento(t); }
function inventa(texto, disse){ var t = semAcento(texto); return GENTE_INVENTADA.some(function(w){ var re = new RegExp("\\b" + w + "\\b"); return re.test(t) && !re.test(disse); }); }
/* 22/12 · 6 testadores (D): a surpresa e a carta não falam "Fase 6" nem "o app" por dentro */
function falaDoApp(t){ return /\bfase\s*\d|\b(?:o|do|no|pelo|neste|nesse|deste|desse)\s+app\b|aplicativo|7entidos/i.test(String(t || "")); }
window.F7_FALA_DO_APP = falaDoApp;
/* antes de jogar fora, tenta dizer do jeito certo: "o app descobriu" vira "eu descobri"; "na Fase 6," sai */
var VERBO1 = { descobriu:"descobri", percebeu:"percebi", viu:"vi", notou:"notei", aprendeu:"aprendi", sabe:"sei", guardou:"guardei", mostrou:"mostrei", achou:"achei" };
function limpaApp(t){ t = String(t || "");
  t = t.replace(/\b(?:o app|o 7entidos|o aplicativo)\s+(descobriu|percebeu|viu|notou|aprendeu|sabe|guardou|mostrou|achou)\b/gi, function(m, v){ return "eu " + VERBO1[v.toLowerCase()]; });
  t = t.replace(/,\s*(?:n|d)a\s+fase\s*\d\s*,/gi, " ").replace(/\b(?:n|d)a\s+fase\s*\d\b\s*,?\s*/gi, "").replace(/\s{2,}/g, " ").replace(/\s+([,.!?])/g, "$1").trim();
  return t.charAt(0).toUpperCase() + t.slice(1); }
window.F7_LIMPA_APP = limpaApp;
function portugues(t){ return String(t || "").replace(/\b([Pp])ra a /g, "$1ra ").replace(/\b([Pp])ra o /g, "$1ro "); }
window.F7_INVENTA = inventa; window.F7_JADISSE = jaDisse;
/* 21/12 · Sala 33 (pedido do Daniel, depois do teste da Vera): a IA da F6 também não inventa gente que ela nunca citou (netos, filho, marido...).
   Tira as cenas e rivais que inventam; ponte cuja leitura inventa sai inteira; fecho e retrato que inventam somem (o app usa o texto dele). */
window.F7_LIMPA_IA6 = function(r){ if(!r || r.status !== "ok") return r; var disse = ""; try{ disse = jaDisse(ler()); }catch(x){ try{ disse = semAcento(JSON.stringify(window.resp || {}) + (localStorage.getItem("7e_respostas") || "")); }catch(y){} }
  function ok(t){ return !t || !inventa(String(t), disse); }
  function lista(L){ return (L || []).filter(function(t){ return ok(t); }).map(portugues); }
  r.pontes = (r.pontes || []).filter(function(q){ return q && ok(q.leitura); }).map(function(q){ q.leitura = q.leitura ? portugues(q.leitura) : q.leitura; q.cenas = lista(q.cenas); q.rivais = lista(q.rivais); if(!ok(q.fecho)) delete q.fecho; else if(q.fecho) q.fecho = portugues(q.fecho); return q; });
  if(!ok(r.retrato)) delete r.retrato; else if(r.retrato) r.retrato = portugues(r.retrato);
  return r; };
/* ===== 22/12 19h · Daniel (f7-surpresa-e-cidade-tres-apps-2212): PISTA OBRIGATÓRIA e CIDADE (os 3 apps) =====
   1) Toda surpresa nasce de uma pista 8, 9 ou 10 dela (o 10, as pistas do Coringa Rei, o que ela mais ama, o tesouro, o que fez e deu nota alta)
      e o TEXTO mostra essa ligação. Frase que serviria para qualquer uma sai (venha da IA ou da lista do app).
   2) Sem pista para uma surpresa: ela não aparece. No lugar, a Brisa diz "Ainda estou te conhecendo nisso" e faz UMA pergunta rápida; a resposta vira pista.
   3) Cidade sem mar: a surpresa que leva a um lugar de mar (praia, orla...) sai; a certeza do 10 de praia leva a sensação (o som das ondas no fone). */
var PISTA_TEMA = { silencio:"silencio quieto quietinho calma pausa sossego", calma:"calma devagar pressa pausa sossego respira", mar:"praia ondas agua maresia areia",
  agua:"agua banho chuva rio cachoeira", paladar:"sabor gosto comida prato receita fruta tempero doce", tato:"toque maos pele macio abraco textura coberta",
  audicao:"som musica ouvir playlist cancao", musica:"musica playlist cancao samba danca", visao:"olhar cores luz ceu foto paisagem", olfato:"cheiro perfume aroma cheirinho",
  companhia:"amiga amigas familia irma mae mensagem ligar junto", familia:"familia mae irma prima mesa almoco", amigas:"amiga amigas junto mensagem", gente:"amiga amigas familia junto roda",
  aprender:"aprender curso novo livro aula descobrir", natureza:"planta jardim arvore parque verde flores", corpo:"corpo caminhada alongar danca movimento", equilibrio:"equilibrio corpo alongar respira",
  danca:"danca dancar musica", cozinhar:"cozinhar receita panela comida", leitura:"livro ler leitura cronica", arte:"pintar desenho arte cores" };
var PISTA_EXP = [[/praia|mar\b|onda|litoral/, "praia ondas agua maresia areia"], [/por do sol|entardecer|ceu/, "entardecer tarde janela laranja horizonte"],
  [/cafe/, "xicara coado cheiro"], [/musica|samba|show|cantar/, "musica playlist cancao danca"], [/danc/, "danca dancar musica"], [/comida|cozinh|receita|prato|bolo/, "sabor receita panela tempero"],
  [/amig/, "amiga amigas"], [/famil|mae|filh/, "familia mesa"], [/plant|jardim|flor/, "planta flores verde jardim"], [/livro|ler|leitura/, "livro pagina leitura"],
  [/cachoeira|rio\b|agua/, "agua correnteza banho"], [/chuva/, "chuva janela gotas"], [/abraco|toque|macio|textura/, "abraco toque maos macio"]];
var PARE7 = { para:1, com:1, voce:1, uma:1, que:1, seu:1, sua:1, dos:1, das:1, por:1, mais:1, hoje:1, hora:1, antes:1, depois:1, minutos:1, alguns:1,
  minuto:1, minutinho:1, minutinhos:1, cinco:1, dois:1, tres:1, quem:1, alguem:1, querido:1, querida:1, isso:1, esse:1, essa:1, este:1, esta:1, tempo:1, tempinho:1, coisa:1, algo:1, dia:1 };
function n7(t){ return semAcento(t).replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim(); }
function raiz7(t){ var o = {}; n7(t).split(" ").forEach(function(w){ if(w.length >= 4 && !PARE7[w]) o[w.slice(0, 5)] = 1; }); return o; }
function exp7(t){ var n = n7(t); return PISTA_EXP.filter(function(x){ return x[0].test(n); }).map(function(x){ return x[1]; }).join(" "); }
function pistasExtra(){ try{ return (JSON.parse(localStorage.getItem("7e_f7_pistas_extra") || "[]") || []).filter(function(p){ return p && p.tema; }).slice(-6); }catch(x){ return []; } }
function pistasF7(s){ var sc = {}; try{ sc = suco(s) || {}; }catch(x){} var P = [];
  function add(nome, extra){ if(!nome) return; nome = String(nome); P.push({ nome:nome, r:raiz7(nome + " " + (extra || "") + " " + exp7(nome)) }); }
  if(sc.seu_10) add(sc.seu_10.o_que, sc.seu_10.quando || "");
  (sc.rei_pistas || []).concat(pistasExtra()).forEach(function(p){ add(p.tema, (PISTA_TEMA[n7(p.tema)] || "") + " " + (p.leitura || "")); });
  (sc.mais_ama || []).forEach(function(m){ add(m.o_que); });
  (sc.ama_e_faz || []).concat(sc.ama_e_quase_nunca_faz || [], sc.gostou_de_fazer || []).forEach(function(x){ add(x); });
  return P; }
function pistaDe7(t, P){ var A = raiz7(t), melhor = null, n = 0; P.forEach(function(p){ var c = 0; for(var w in p.r) if(A[w]) c++; if(c > n){ n = c; melhor = p.nome; } }); return n ? melhor : null; }
var SEM_MAR7 = /\b(sao paulo|belo horizonte|brasilia|goiania|curitiba|campo grande|cuiaba|porto velho|rio branco|manaus|boa vista|palmas|teresina|porto alegre|campinas|ribeirao preto|sorocaba|uberlandia|londrina|juiz de fora|anapolis|aparecida de goiania)\b/;
var LUGAR_MAR7 = /\b(praia|praias|orla|beira mar|calcadao|quiosque|mergulh\w*|na areia|pe na areia|entr\w* no mar|ir ao mar|banho de mar)\b/;
function cidadeSemMar7(){ try{ var c = js("7e_cidade"); return !!(c && c.nome && SEM_MAR7.test(n7(c.nome))); }catch(x){ return false; } }
function sensacaoMar(){ var c = ""; try{ c = (js("7e_cidade") || {}).nome || ""; }catch(x){}
  return "O seu 10 tem mar, e " + (c ? "em " + c : "aí") + " o mar fica longe. Então hoje eu trouxe a sensação: quando o sol baixar, coloque o som das ondas no fone e olhe o céu mudar de cor de uma janela. Se puder, chame quem você ama para ver junto, nem que seja por mensagem."; }
function soComPista(r, s, N){ if(!r) return r; r.sugestoes = r.sugestoes || []; var P = pistasF7(s), sem = cidadeSemMar7(), usadas = {}, fora = [];
  var distintas = {}; P.forEach(function(p){ distintas[p.nome] = 1; }); var nDist = Object.keys(distintas).length;
  r.sugestoes = r.sugestoes.filter(function(g){ if(!g || !g.texto) return false;
    if(sem && LUGAR_MAR7.test(n7(g.texto))){ if(g.certeza || g.tipo === "certeza"){ g.texto = sensacaoMar(); g.id = idDe(g.texto); g.cidade = "sensação, a cidade não tem mar"; } else { fora.push({ texto:g.texto, motivo:"lugar que a cidade dela não tem" }); return false; } }
    var p = pistaDe7(g.texto, P);
    if(!p){ fora.push({ texto:g.texto, motivo:"genérica: não mostra de qual pista dela veio" }); return false; }
    if(usadas[p] && nDist >= N){ fora.push({ texto:g.texto, motivo:"mesma pista de outra de hoje" }); return false; }
    usadas[p] = 1; g.pista = p; return true; });
  r.conhecendo = Math.max(0, N - r.sugestoes.length); r.foraPista = fora; return r; }
window.F7_PISTA_TESTE = function(textos){ var s = ler(), P = pistasF7(s); return (textos || []).map(function(t){ return { texto:t, pista:pistaDe7(t, P), lugarMar:cidadeSemMar7() && LUGAR_MAR7.test(n7(t)) }; }); };
/* a pergunta rápida da Brisa quando falta pista (a resposta vira pista, nota 9, e vai para a IA e para o app a partir de amanhã) */
var PERGUNTA_PISTA = [["musica","Ouvir música"],["agua","Ficar perto da água"],["amigas","Estar com as amigas"],["paladar","Comer algo gostoso"],["silencio","Um tempo em silêncio"],["natureza","Ficar ao ar livre"]];
function conhecendoHtml(r, d){ if(!r || !(r.conhecendo > 0) && (r.sugestoes || []).length) return "";
  if(d.perguntaPista) return companhia("Anotei: " + ((PERGUNTA_PISTA.filter(function(x){ return x[0] === d.perguntaPista; })[0] || [0, "isso"])[1]).toLowerCase() + ". A próxima surpresa nasce daí.");
  return companhia("Ainda estou te conhecendo nisso. Me conta uma coisa rápida?") + '<p class="sub" style="font-weight:800;margin:6px 0 10px">O que mais te fez bem nesta semana?</p>' +
    '<div class="f7e-pq">' + PERGUNTA_PISTA.map(function(x, i){ return '<button type="button" class="btn sec" style="margin:6px 0;width:100%" onclick="f7ePista(' + i + ')">' + e(x[1]) + '</button>'; }).join("") + '</div>'; }
window.f7ePista = function(i){ tq(); var x = PERGUNTA_PISTA[i]; if(!x) return; var L = pistasExtra(); L.push({ tema:x[0], nota:9, leitura:"você contou que " + x[1].toLowerCase() + " te fez bem nesta semana", em:Date.now() });
  try{ localStorage.setItem("7e_f7_pistas_extra", JSON.stringify(L.slice(-6))); }catch(y){} var s = ler(), d = dia(s); d.perguntaPista = x[0]; grava(s); f7eManha(); };
function pedeAoRei(s){ return pedeAoRei1(s).then(function(r){ try{ return soComPista(r, s, quantas()); }catch(x){ return r; } }).then(function(r){ try{ return comPessoas(r, s); }catch(x){ return r; } }); }   /* 17/12 · Sala da Yara: as pessoas dela */
function pedeAoRei1(s){ var p = pedeAoReiSemPortoes(s);
  if(!window.NOVA_F6 || typeof window.F7_PORTOES !== "function") return p;
  return p.then(function(r){ try{ return window.F7_PORTOES(r, s, quantas()); }catch(x){ return r; } }); }
function pedeAoReiSemPortoes(s){ var ctx = contexto(s);
  if(!IA_URL) return pedeAoRei0(s, ctx).then(function(r){ r = r || { sugestoes:[] }; r.sugestoes = arruma(r.sugestoes || [], s); return garanteCerteza(r, s, quantas()); });
  return Promise.all([pedeAoRei0(s, ctx), iaComPrazo(s)]).then(function(x){ var r = x[0] || { sugestoes:[] }, ia = x[1] || {}, j = ia.r || {};
    if(j.status !== "ok") { r.ia = { usou:false, motivo:j.motivo || "a IA não respondeu" }; r.sugestoes = arruma(r.sugestoes || [], s); garanteCerteza(r, s, quantas()); return r; }
    var N = quantas(), disse = jaDisse(s), novas = (j.surpresas || []).map(function(g){ return g && g.texto ? Object.assign({}, g, { texto:limpaApp(g.texto) }) : g; }).filter(function(g){ return g && g.texto && !inventa(g.texto, disse) && !falaDoApp(g.texto); })
      .map(function(g){ var t = portugues(g.texto); return { id:idDe(t), texto:t, tipo:g.tipo, certeza:g.tipo === "certeza", origem:origemIA(g.de), fonte:"ia" }; });
    var cert = novas.filter(function(g){ return g.tipo === "certeza"; }); novas = cert.slice(0, 1).concat(novas.filter(function(g){ return g !== cert[0]; }));   /* a certeza vai na frente */
    novas = semComecoRepetido(novas);
    var resto = (r.sugestoes || []).filter(function(g){ return novas.every(function(n){ return n.id !== g.id; }); });
    var dour = (r.sugestoes || []).some(function(g){ return g.dourada; });
    r.sugestoes = arruma(novas.concat(resto), s).slice(0, N).map(function(g){ var c = Object.assign({}, g); c.dourada = false; return c; });
    garanteCerteza(r, s, N);
    if(dour && r.sugestoes.length > 1) r.sugestoes[r.sugestoes.length - 1].dourada = true;
    if(j.cartinha){ j.cartinha.texto = limpaApp(j.cartinha.texto); if(j.cartinha.que_tal) j.cartinha.que_tal = limpaApp(j.cartinha.que_tal); }
    if(j.cartinha && !inventa(j.cartinha.texto + " " + (j.cartinha.que_tal || ""), disse) && !falaDoApp(j.cartinha.texto + " " + (j.cartinha.que_tal || ""))) r.cartinha = [{ texto:portugues(j.cartinha.texto), ideia:j.cartinha.que_tal.replace(/^que tal\s*/i, "").replace(/^\w/, function(c){ return c.toUpperCase(); }).replace(/[\s.?!…]+$/, "") + ".", origem:origemIA(j.cartinha.de) }];
    r.ia = { usou:true, modelo:j.modelo, custo:j.custo_usd, ms:j.ms, jogadas:j.jogadas || [], daIA:novas.length }; return r; }); }
function pedeAoRei0(s, ctx){
  if(REI_URL) return fetch(REI_URL + "/rei/sugestoes", { method:"POST", headers:{ "Content-Type":"application/json" }, body:JSON.stringify(ctx) })
    .then(function(r){ return r.json(); }).catch(function(){ return null; });
  return rei().then(function(R){ if(!R) return null; var r = R.sugere(ctx); delete r.degrau; return r; }); }

/* BLOCO 1 · a carta: foto grande no alto, uma frase curta, a mandala oficial pequena no rodapé */
/* BLOCO 4 · a foto que combina com o tema da surpresa, do banco de fotos reais do app (fase7-fotos.js).
   Compara as palavras da surpresa com o nome de cada foto (palavras raras valem mais), com alguns parentes de palavra (praia → mar, areia).
   Duas surpresas do mesmo dia nunca usam a mesma foto. Sem nenhuma palavra em comum: foto do sentido da surpresa; senão, uma das cenas do dia a dia. */
var PARA = { para:1, com:1, uma:1, que:1, seu:1, sua:1, seus:1, suas:1, voce:1, hoje:1, mais:1, antes:1, depois:1, quando:1, estiver:1, algum:1, alguma:1, alguem:1, minutos:1, minuto:1,
  pouco:1, coisa:1, momento:1, hora:1, cara:1, escolha:1, couber:1, fazer:1, faca:1, deixe:1, deixa:1, pode:1, enquanto:1, durante:1, junto:1, prestando:1, atencao:1, guardado:1,
  celular:1, outro:1, outra:1, comodo:1, simples:1, nos:1, nas:1, dos:1, das:1, por:1, sem:1, bem:1, tem:1, ela:1, ele:1, aquele:1, aquela:1, esse:1, essa:1, isso:1, tudo:1, vez:1,
  vai:1, ver:1, dar:1, dia:1, meu:1, minha:1, eu:1, num:1, numa:1, the:1, nao:1, sim:1, so:1, ate:1, ao:1, aos:1, pelo:1, pela:1, troca:1, sempre:1, jeito:1,
  nunca:1, algo:1, ali:1, notado:1, fazendo:1, tarde:1, manha:1, noite:1, fim:1, leve:1, devagar:1, inteira:1, inteiro:1, bonita:1, bonito:1, cada:1, tres:1, dois:1, duas:1,
  boa:1, bom:1, boas:1, bons:1, tinha:1, feito:1, feita:1, mostrar:1, mostre:1, cuidando:1, ultimo:1, gostoso:1, gostosa:1, quentinho:1, quentinha:1, casa:1, gente:1, alguns:1, algumas:1, coisas:1, vezes:1, faz:1, tempo:1, perto:1, longe:1 };
/* palavras de sentido (som, cheiro, cor…) ajudam pouco a achar a foto: valem menos */
var FRACA = { som:1, cheiro:1, ouvir:1, olhar:1, sentir:1, gosto:1, toque:1, calor:1, cor:1, luz:1, olho:1, olhos:1, mao:1, maos:1 };
var PARENTES = { praia:["mar","areia","orla","maresia","ondas","boiar"], beira:["mar","orla"], xicara:["cafe"], cozinhar:["cozinhar","bolo","massa"], receita:["cozinhar","bolo"],
  cachorro:["bichinho","pelo"], gato:["bichinho","pelo","ronronando"], plantas:["plantas","flores","terra"], jardim:["plantas","flores","grama"], musica:["musica","samba","radio"],
  cancao:["musica"], janela:["janela","respirar","brisa"], estrelas:["estrelas","ceu","noite"], ceu:["ceu","estrelas"], caminhar:["caminhar","andar"], caminhada:["caminhar","andar"],
  passeio:["caminhar","passear"], netos:["crianca","risada"], neto:["crianca"], crianca:["crianca","brincar"], livro:["livro"], leitura:["livro"], ler:["livro"], amiga:["amiga","conversar"],
  conversa:["conversar","papo"], vizinha:["vizinha"], sol:["sol","manha"], banho:["banho"], cheiro:["cheiro"], abraco:["abraco"], danca:["dancar"], dancar:["dancar"], chuva:["chuva"],
  silencio:["silencio"], fotos:["fotos"], foto:["fotos"], feira:["feira"], padaria:["padaria","pao"], pao:["pao"], fruta:["fruta","manga"], sorvete:["sorvete"], cha:["cha"],
  rede:["rede"], novela:["novela"], respirar:["respirar"], pes:["pes","grama"], areia:["areia"], mar:["mar"], onda:["ondas"], lencol:["lencol"], massagem:["massagem"], cafune:["cafune","carinho"],
  engracada:["rir"], engracado:["rir"], piada:["rir"], rir:["rir"], quarteirao:["caminhar"], bebida:["cha","cafe"], filme:["novela","sofa"], ligue:["voz"], ligar:["voz"], telefone:["voz"],
  historia:["lembranca"], juventude:["lembranca","fotos"], visite:["papo","conversar"], visitar:["papo","conversar"], fronha:["lencol"], travesseiro:["lencol"], erva:["plantas"], ervas:["plantas"] };
function raizF(w){ if(w.length > 4) w = w.replace(/(oes|aes|es|s)$/, ""); return w.slice(0, 5); }
function palavrasF(t){ return chaveS(t).split(" ").filter(function(w){ return w.length >= 3 && !PARA[w]; }); }
/* 13/12 · Sala 33 (sobras do congelamento, Daniel 08h38): a foto da surpresa NUNCA tem homem em destaque (regra: mulher 45+ em destaque).
   As 52 fotos abaixo foram olhadas uma a uma (casal, homem no centro, homem sozinho, homem maior que ela) e saem do sorteio;
   quando a foto do TEMA (noite-acende.js) é uma delas, vale a troca abaixo, do mesmo tema, com ela em destaque. */
var COM_HOMEM = {}; ["movimento-dancar-forro.png", "ouvir-roda-de-samba.png", "ouvir-silencio-da-madrugada.png", "ouvir-torcida-no-gol.png", "ouvir-vento-nas-folhas.png", "ouvir-voz-de-quem-voce-ama.png", "regua-abracar-alguem-que-eu-amo-depois-de-muito-tempo.png", "regua-arrumar-a-cama-de-manha.png", "regua-caminhar-no-meu-ritmo.png", "regua-carinho-no-cabelo.png", "regua-cochilar-a-tarde.png", "regua-comer-num-restaurante-especial.png", "regua-conhecer-um-lugar-novo-do-meu-jeito.png", "regua-cumprimentar-alguem-no-elevador.png", "regua-dancar-uma-musica-que-eu-gosto.png", "regua-esperar-na-fila-do-mercado.png", "regua-fazer-um-lanche-gostoso.png", "regua-ferias-longe-de-tudo.png", "regua-ganhar-um-presente-bonito.png", "regua-ganhar-uma-surpresa-que-eu-queria-muito.png", "regua-minha-comida-preferida-feita-com-carinho.png", "regua-olhar-as-estrelas-deitada.png", "regua-ouvir-a-chuva-no-telhado.png", "regua-pao-quentinho-no-cafe-da-manha.png", "regua-realizar-um-sonho-antigo.png", "regua-responder-uma-mensagem-do-grupo.png", "regua-rir-ate-a-barriga-doer.png", "regua-sentar-na-praca-e-olhar-o-movimento.png", "regua-terminar-algo-que-eu-fiz-com-as-minhas-maos.png", "regua-ultimo-aprendendo-algo-novo.png", "regua-ultimo-com-uma-lembranca-para-mostrar.png", "regua-ultimo-fazendo-algo-que-eu-nunca-tinha-feito.png", "regua-um-banho-de-mar-num-dia-quente.png", "regua-um-banho-demorado-depois-do-trabalho.png", "regua-um-dia-inteiro-sem-compromisso-nenhum.png", "regua-um-dia-nublado-sem-chuva.png", "regua-um-fim-de-semana-sem-pressa.png", "regua-uma-festa-com-as-pessoas-que-eu-mais-amo.png", "regua-uma-viagem-planejada-do-meu-jeito.png", "regua-ver-novela-comentando-com-alguem.png", "regua-ver-o-por-do-sol-de-frente-para-o-mar.png", "sit-arte.jpg", "sit-ceu.jpg", "sit-comidavo.jpg", "sit-correr.jpg", "sit-danca.jpg", "sit-mar.jpg", "sit-prancha.jpg", "sit-rede.jpg", "sit-silencio.jpg", "tesouro-cozinhar-para-quem-eu-gosto.png", "regua-companhia-com-alguem-que-voce-ama.png"].forEach(function(f){ COM_HOMEM[f] = 1; });
var TROCA_TEMA = { "movimento-dancar-forro.png":"tesouro-dancar-em-casa-do-meu-jeito.png", "regua-sentar-na-praca-e-olhar-o-movimento.png":"regua-sentar-um-pouco-depois-de-andar.png",
  "regua-um-dia-inteiro-sem-compromisso-nenhum.png":"regua-uma-tarde-inteira-na-rede.png", "regua-ver-o-por-do-sol-de-frente-para-o-mar.png":"tesouro-ver-o-por-do-sol.png",
  "tesouro-cozinhar-para-quem-eu-gosto.png":"regua-cheiro-de-bolo-saindo-do-forno.png", "regua-companhia-com-alguem-que-voce-ama.png":"sit-abraco.jpg" };
window.F7_COM_HOMEM = COM_HOMEM;
var IDX = null;
function indice(){ if(IDX) return IDX; var L = (window.F7_FOTOS || []).filter(function(f){ return !COM_HOMEM[f]; }), df = {};
  var fotos = L.map(function(f){ var nome = f.replace(/\.(png|jpe?g)$/i, "").replace(/^(regua|tesouro|sit|cheiro|corpo|movimento|olhar|ouvir|pele|sabor)-/, ""), set = {};
    palavrasF(nome.replace(/-/g, " ")).forEach(function(w){ set[raizF(w)] = 1; }); Object.keys(set).forEach(function(r){ df[r] = (df[r] || 0) + 1; }); return { f:f, r:set, pre:f.split("-")[0] }; });
  IDX = { fotos:fotos, df:df, n:fotos.length || 1 }; return IDX; }
var SENT_PRE = { visao:"olhar", audicao:"ouvir", olfato:"cheiro", paladar:"sabor", tato:"pele", corpo:"corpo", equilibrio:"movimento" };
/* 10/12 · correções do time, item 11: a foto vem do TEMA da frase. Conta também o que ela ama (a "certeza" de onde a carta veio);
   só vale foto com pelo menos uma palavra forte em comum (palavra de sentido sozinha, como "som", não escolhe foto);
   sem tema em comum, uma foto calma que não contradiz a frase (antes: uma foto qualquer do sentido, ou o mar por padrão) */
var NEUTRAS = ["olhar-flores-coloridas.png","ouvir-passarinhos-de-manha.png","corpo-respirar-fundo.png","olhar-arco-iris.png","corpo-pes-para-cima-no-fim-do-dia.png"];
/* 19/12 · rejogo da Yara (Daniel): as fotos não batiam com o texto (a frase fala das amigas e a foto mostra ela sozinha na praia; "na hora do café, cante"
   vinha com a foto da louça; passarinhos vinha com a taça de vinho do almoço; "ligue para a sua irmã" vinha com uma foto qualquer).
   Só no app da Yara: quem a frase cita (amigas, netos, irmã, mãe, filha) e o assunto principal escolhem a foto antes do tema. */
var FOTO_YARA = [
  [/passarinh|p[aá]ssaros?\b/i, "ouvir-passarinhos-de-manha.png"],
  [/caf[eé].*(amiga|vizinha)|(amiga|vizinha).*caf[eé]/i, "regua-tomar-um-cafe-com-a-vizinha.png"],
  [/\bamigas?\b/i, "regua-rir-muito-com-as-amigas.png"],
  [/\bnet[oa]s?\b/i, "ouvir-risada-de-crianca.png"],
  [/(lig(ue|ar|a)|mensagem|telefone).*\b(irm[ãa]|m[ãa]e|filh[ao]s?|prima|tia)(?![a-zà-ú])|\b(irm[ãa]|m[ãa]e|filh[ao]s?|prima|tia)(?![a-zà-ú]).*(lig(ue|ar|a)|mensagem|telefone)/i, "regua-receber-uma-mensagem-carinhosa.png"],
  [/\b(irm[ãa]|m[ãa]e|filh[ao]s?|prima|tia)(?![a-zà-ú])/i, "tesouro-bater-papo-com-alguem-querido.png"],
  [/caf[eé].*(cant|m[uú]sica)|(cant|m[uú]sica).*caf[eé]/i, "tesouro-cafe-passado-na-hora.png"]
];
function FOTO_VER(){ return window.AMBIENTE === "luzia" ? 4 : window.AMBIENTE === "duda" ? 3 : window.AMBIENTE ? 2 : 4; }   /* 24/12: na Duda, 3 = escolhe de novo uma vez (estrelas com foto de noite) */   /* 22/12 16h30: na Yara, 4 = escolhe de novo uma vez (foto de dança) */   /* 22/12 · Luzia 7.2: na Luzia, as fotos guardadas são escolhidas de novo uma vez */   /* 19/12: na Yara, as fotos guardadas antes da regra nova são escolhidas de novo uma vez */
function fotoYara(g, usadas){ if(window.AMBIENTE) return null; var t = String(g.texto || ""), L = window.F7_FOTOS || [];
  for(var i = 0; i < FOTO_YARA.length; i++){ var f = FOTO_YARA[i][1]; if(FOTO_YARA[i][0].test(t) && !usadas[f] && !COM_HOMEM[f] && L.indexOf(f) >= 0) return { f:f, como:"quem e o que a frase diz (Yara)" }; }
  return null; }
/* 22/12 · 6 testadores (D): a foto tem que mostrar o ASSUNTO da frase (banho morno vinha com amigas bebendo; sushi com a cidade à noite;
   lençol com café; mudança de móvel com passeio). Vale nos 3 apps: o assunto que aparece primeiro na frase escolhe a foto, antes de quem ela cita. */
var FOTO_ASSUNTO = [
  /* 22/12 17h · Ester (Luzia F7): "pulseira de miçangas" vinha com a foto de um arco-íris. Artesanato pega foto de mãos fazendo arte. Só na Luzia */
  [/mi[cç]anga|pulseir|bijuteri|artesanat|croch[eê]|bordad|tricot|tric[oô]|pintar|pintura|aquarela|cer[aâ]mica|argila|desenh/i, ["teste-aprender-a-pintar-com-tinta.jpg"], "luzia"],
  /* 22/12 16h30 · Ester (Yara, F7 2ª surpresa): "dançar na sala com música" vinha com a foto de uma mulher enxugando pratos. Só na Yara */
  [/dan[cç](ar|e|a|ando|inha)\b/i, ["regua-dancar-sozinha-na-sala.png","tesouro-dancar-em-casa-do-meu-jeito.png","regua-dancar-uma-musica-que-eu-gosto.png","sit-danca.jpg"], "yara"],
  /* 23/12 noite · Ester (Yara F7, B1): "tira o violão da capa e toca" vinha com a cidade à noite, "põe no fone uma música" com a mulher secando louça
     e "segura a mão da pessoa" com a mulher sozinha na poltrona. Só na Yara: o assunto da frase escolhe a foto */
  [/viol[aã]o|cavaquinho|teclado|\bpiano\b|tocar (um |o )?instrumento/i, ["regua-ouvir-a-minha-musica-preferida-ao-vivo.png"], "yara"],
  [/m[aã]os dadas|de m[aã]os|(segur|peg|d[aá])\w* (n)?a m[aã]o/i, ["pele-maos-dadas.png","pele-mao-dada.png"], "yara"],
  [/\bfones?\b|m[uú]sica|can[cç][aã]o|playlist|\br[aá]dio\b/i, ["regua-ouvir-uma-musica-antiga-que-marcou.png","regua-ouvir-o-radio-na-estacao-que-eu-gosto.png"], "yara"],
  /* 24/12 · Ester (Duda F7, 3ª surpresa): "playlist e fogão" vinha com a foto de uma mulher com xícaras. Só na Duda */
  [/playlist|\bfones?\b|m[uú]sica|can[cç][aã]o|\br[aá]dio\b/i, ["tesouro-musica-tocando-enquanto-faco-as-coisas.png","regua-dancar-uma-musica-que-eu-gosto.png"], "duda"],
  [/fog[aã]o|cozinh|panela|receita|refog|\bforno\b/i, ["tesouro-cozinhar-para-quem-eu-gosto.png","sit-cozinhar.jpg"], "duda"],
  [/banho\s+de\s+mar/i, ["regua-um-banho-de-mar-num-dia-quente.png"]],
  [/\bbanho\b|banheira|chuveiro/i, ["regua-banho-morno-demorado.png","pele-banho-morno.png","tesouro-banho-quente-e-demorado.png","corpo-banho-quente-relaxando.png"]],
  [/len[cç](ol|[oó]is)|roupa\s+de\s+cama/i, ["tesouro-lencol-limpinho-na-cama.png","pele-lencol-limpo.png","regua-lencol-que-secou-no-sol.png"]],
  [/m[oó]ve(l|is)|mudan[cç]a\s+(na|no|em)\s+(sala|quarto|casa|cozinha)|mud(ar|e|a)\s+(as\s+coisas|a\s+sala|o\s+quarto)/i, ["regua-mudar-um-movel-de-lugar.png","regua-arrumar-a-casa-do-meu-jeito.png"]],
  [/sushi|comida|prato|receita|jantar|almo[cç]o|cozinh|panela|feijoada|lasanha|pizza|macarr/i, ["regua-minha-comida-preferida-feita-com-carinho.png","regua-ultimo-com-uma-comida-gostosa.png","sit-comidavo.jpg"]],
  [/\bcaf[eé]\b(?!\s+da\s+manh)/i, ["tesouro-cafe-passado-na-hora.png","regua-cafe-coado-na-hora.png","sit-cafe.jpg"]]
];
function fotoAssunto(g, usadas){ var t = String(g.texto || ""), L = window.F7_FOTOS || [], melhor = null;
  FOTO_ASSUNTO.forEach(function(x){ if(x[2] === "yara" && window.AMBIENTE) return; if(x[2] === "luzia" && window.AMBIENTE !== "luzia") return; if(x[2] === "duda" && window.AMBIENTE !== "duda") return; var m = x[0].exec(t); if(!m) return; if(melhor && melhor.i <= m.index) return;
    var f = x[1].filter(function(f){ return !usadas[f] && !COM_HOMEM[f] && L.indexOf(f) >= 0; })[0]; if(f) melhor = { i:m.index, f:f }; });
  return melhor ? { f:melhor.f, como:"assunto da frase" } : null; }
window.F7_FOTO_ASSUNTO = fotoAssunto;
/* 22/12 · Vera (Luzia 7.2): "dança no quarto" vinha com a cidade à noite e "tira o violão da capa" com duas moças num banco.
   Na Luzia, o assunto da frase manda na foto; a cidade à noite só entra se a frase não tiver outro assunto. */
var LZ_ASSUNTO = [[/dan[cç]/i, "regua-dancar-sozinha-na-sala.png"], [/viol[aã]o|cantar junto|cantando junto/i, "regua-ouvir-a-minha-musica-preferida-ao-vivo.png"],
  [/andar a p[eé]|caminhad|caminhar|\ba p[eé]\b/i, "teste-caminhada-no-caminho-de-sempre.jpg"], [/estrela|\blua\b|luar/i, "regua-olhar-as-estrelas-deitada.png"]];
function fotoLuzia(g, usadas){ var t = String(g.texto || ""), m = null;
  LZ_ASSUNTO.forEach(function(x){ var r = x[0].exec(t); if(r && (!m || r.index < m.i)) m = { i:r.index, f:x[1] }; });
  return m ? (usadas[m.f] ? { f:null, como:"assunto da frase (foto já usada hoje: sem foto)" } : { f:m.f, como:"assunto da frase" }) : null; }
/* 23/12 · Vera 21/12 (3 apps): texto de noite nunca com foto de dia. Se a foto escolhida não é de noite, vai uma de noite do banco; sem nenhuma livre, fica sem foto. */
var NOITE_RE7 = /estrela|\bnoite|noitinha|anoitec|madrugada|\blua\b|luar|\bescuro\b|apagar as luzes|luzes apagadas|antes de dormir|na cama/i;
var FOTO_NOITE7 = /noite|estrela|\blua\b|velas|novela|serie|dormir|deitada/i;
var NOITE_BANCO7 = ["regua-olhar-as-estrelas-deitada.png", "olhar-cidade-iluminada-a-noite.png", "regua-hora-a-noite.png", "tesouro-novela-ou-serie-no-sofa.png", "teste-ver-a-novela-preferida.jpg", "teste-jantar-a-dois-a-luz-de-velas.jpg"];
/* 23/12 tarde · Vera (Duda F7, 1ª surpresa): estrelas com as luzes apagadas vinham com a cidade toda acesa. Na Duda, texto de estrela ou de escuro não leva a cidade iluminada; vai o céu estrelado da Duda (foto própria, a da Yara tinha homem). */
var ESCURO_RE7 = /estrela|apagar as luzes|luzes apagadas|\bescuro\b|\blua\b|luar/i;
function escolheFoto(g, usadas){ var r = escolheFoto0(g, usadas), dd = window.AMBIENTE === "duda", esc = dd && ESCURO_RE7.test(String(g.texto || ""));
  if(esc && r && r.f && (/cidade-iluminada/.test(r.f) || !FOTO_NOITE7.test(r.f))) r = null;   /* 24/12 · Ester (Duda F7, 1ª surpresa): estrelas com foto de flores de dia. Na Duda, texto de estrela ou de escuro só fica com foto de noite; senão vai o céu estrelado */
  if(!NOITE_RE7.test(String(g.texto || "")) || (r && r.f && (FOTO_NOITE7.test(r.f) || /^assunto/.test(r.como || "")))) return r;   /* o assunto da frase (dança, violão) continua mandando */
  var L = window.F7_FOTOS || [], n = NOITE_BANCO7.filter(function(f){ return !usadas[f] && (!COM_HOMEM[f] || (dd && f === "regua-olhar-as-estrelas-deitada.png")) && (window.AMBIENTE === "luzia" ? /estrelas|cidade-iluminada/.test(f) : L.indexOf(f) >= 0)
    && !(esc && /cidade-iluminada/.test(f)) && !(dd && window.DUDA_FOTO && /data:image/.test(window.DUDA_FOTO("fotos-canva/" + f))); })[0];
  return n ? { f:n, como:"noite (texto de noite)" } : null; }
function escolheFoto0(g, usadas){ var I = indice(); if(!I.fotos.length) return null; var q = {};
  if(window.AMBIENTE === "luzia"){ var fl = fotoLuzia(g, usadas); if(fl) return fl.f ? fl : null; }
  { var fa = fotoAssunto(g, usadas); if(fa) return fa; }
  { var fy = fotoYara(g, usadas); if(fy) return fy; }
  if(typeof NOITE_ACENDE !== "undefined" && NOITE_ACENDE && window.NOITE_FOTO_TEMA){ var ft = NOITE_FOTO_TEMA(g.texto); if(ft && COM_HOMEM[ft]) ft = TROCA_TEMA[ft] || null; if(ft && !usadas[ft]) return { f:ft, como:"tema da frase" };
    /* 13/12 · Sala 33 C: carta de noite com a foto de noite já usada no dia → a outra foto de noite, nunca uma de dia */
    if(window.NOITE_EH_NOITE && NOITE_EH_NOITE(g.texto)){ var fn = (window.NOITE_FOTOS_NOITE || []).filter(function(f){ return !usadas[f]; })[0]; if(fn) return { f:fn, como:"noite" }; } }   /* 11/12 · Elias 2 */
  function poeQ(t, peso){ palavrasF(t || "").forEach(function(w){ var v = (FRACA[w] ? .3 : 1) * peso; q[raizF(w)] = Math.max(q[raizF(w)] || 0, v); (PARENTES[w] || []).forEach(function(p){ q[raizF(p)] = Math.max(q[raizF(p)] || 0, .8 * peso); }); }); }
  poeQ(g.texto, 1); if(g.sinal) poeQ(String(g.sinal), .9);
  var melhor = null, nota = 0;
  I.fotos.forEach(function(f, k){ if(usadas[f.f]) return; var n = 0, forte = false; Object.keys(q).forEach(function(r){ if(f.r[r]){ n += q[r] * Math.log(1 + I.n / I.df[r]); if(q[r] >= .7) forte = true; } });
    if(!forte) return;
    if(n > nota + 1e-9 || (n > 0 && Math.abs(n - nota) < 1e-9 && hashT(g.id + f.f) % 2)){ nota = n; melhor = f; } });
  if(melhor) return { f:melhor.f, como:"tema" };
  var SN = { som:"ouvir-passarinhos-de-manha.png", ouvir:"ouvir-passarinhos-de-manha.png", cheiro:"cheiro-roupa-limpa.png", olhar:"olhar-flores-coloridas.png", cor:"olhar-arco-iris.png", luz:"olhar-arco-iris.png", respirar:"corpo-respirar-fundo.png" };
  var sn = palavrasF(g.texto || "").map(function(w){ return SN[w]; }).filter(function(f){ return f && !usadas[f] && (window.F7_FOTOS || []).indexOf(f) >= 0; })[0];
  if(sn) return { f:sn, como:"sentido da frase" };   /* "ouça um som" → passarinhos de manhã */
  var N0 = NEUTRAS.filter(function(f){ return !usadas[f] && (window.F7_FOTOS || []).indexOf(f) >= 0; });
  if(N0.length) return { f:N0[hashT(String(g.id || g.texto)) % N0.length], como:"calma" };
  var pre = SENT_PRE[chaveS(g.sentido || "")], L = I.fotos.filter(function(f){ return !usadas[f.f] && (pre ? f.pre === pre : f.pre === "sit"); });
  if(!L.length) L = I.fotos.filter(function(f){ return !usadas[f.f]; });
  return L.length ? { f:L[hashT(String(g.id || g.texto)) % L.length].f, como:pre ? "sentido" : "geral" } : null; }
/* as fotos do dia: em ordem, sem repetir */
function fotosDoDia(L){ var usadas = {}; (L || []).forEach(function(g){ if(g.foto && g.fotoV === FOTO_VER() && !COM_HOMEM[g.foto]){ usadas[g.foto] = 1; return; } var r = escolheFoto(g, usadas); if(r){ g.foto = r.f; g.fotoComo = r.como; g.fotoV = FOTO_VER(); usadas[r.f] = 1; } else if(window.AMBIENTE === "luzia"){ g.foto = null; g.fotoComo = "sem foto do assunto"; } }); }
window.F7_FOTO_TESTE = function(textos){ return textos.map(function(t, i){ var r = escolheFoto({ id:"t" + i, texto:t }, {}) || {}; return { texto:t, foto:r.f, como:r.como }; }); };
function fotoDe(g){ return img("fotos-canva/" + (g.foto && (!COM_HOMEM[g.foto] || (window.AMBIENTE === "duda" && g.foto === "regua-olhar-as-estrelas-deitada.png")) ? g.foto : "olhar-flores-coloridas.png")); }   /* 24/12 · Vicente (Duda F7, 1ª surpresa): a foto de estrelas era escolhida, mas aqui virava flores de dia por estar em COM_HOMEM. Na Duda ela passa, como na escolha (linha do NOITE_BANCO7) */   /* item 11: sem foto, uma calma (antes o mar: nem todo mundo mora na praia) */
/* BLOCO 2 · o momento da revelação: uma tela inteira, por cima de tudo (o topo do app não tampa a carta), com o baú aberto embaixo */
function revela(g, i){ var bau = img("bau/bau-4" + (typeof NOITE_ACENDE !== "undefined" && NOITE_ACENDE ? "-r" : "") + ".webp"), ov = document.createElement("div"); ov.id = "f7cov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", g.dourada ? "Surpresa dourada" : "Surpresa");
  ov.innerHTML = '<div class="f7c-cena sai"><div class="f7c-luz" aria-hidden="true"></div>' + cartaFoto(g, i) + '<img class="f7c-bau" src="' + bau + '" alt="O baú aberto, com luz saindo de dentro"></div>' +
    '<div class="f7c-bts"><button class="f7c-ouvir" type="button" id="f7couvir">▶ Ouvir de novo</button><button class="btn" type="button" id="f7cseg">Continuar</button></div>';
  document.body.appendChild(ov); setTimeout(function(){ mexe(ov.querySelector(".f7c-palco")); }, CALMO ? 0 : 1750);
  var bt = ov.querySelector("#f7couvir"); if(window.BRISA_SEM_ROBO) bt.hidden = true;   /* 10/12: sem gravação, sem voz do celular */
  bt.onclick = function(){ if(window.brisaFala) window.brisaFala(ver(g), bt); };
  ov.querySelector("#f7cseg").onclick = function(){ tq(); try{ window.brisaPara && window.brisaPara(); }catch(x){} ov.remove(); try{ scrollTo(0, 0); }catch(x){} };
  /* a companhia lê a frase sozinha quando a carta para reta (regra: já entra falando) */
  setTimeout(function(){ if(bt.isConnected && window.brisaFala){ bt.dataset.auto = "1"; window.brisaFala(ver(g), bt); } }, CALMO ? 300 : 1700); }
/* BLOCO 3 · a carta mexe de leve com o dedo e quando ela inclina o celular (cartão de verdade). Menos movimento no celular: carta parada e reta. */
var MAX_INC = 9;
function mexe(palco){ if(!palco || CALMO || palco.dataset.mexe) return; palco.dataset.mexe = "1"; var carta = palco.querySelector(".f7c");
  function poe(x, y, dedo){ x = Math.max(-1, Math.min(1, x)); y = Math.max(-1, Math.min(1, y));
    palco.style.transform = "perspective(800px) rotateY(" + (x * MAX_INC).toFixed(2) + "deg) rotateX(" + (-y * MAX_INC).toFixed(2) + "deg)";
    if(carta){ carta.style.setProperty("--gx", (50 + x * 40) + "%"); carta.style.setProperty("--gy", (40 + y * 35) + "%"); carta.style.setProperty("--go", Math.min(1, Math.abs(x) + Math.abs(y)).toFixed(2)); }
    palco.classList.toggle("mexendo", !!dedo); }
  function solta(){ palco.style.transform = ""; if(carta) carta.style.setProperty("--go", "0"); palco.classList.remove("mexendo"); }
  function peloDedo(ev){ var r = palco.getBoundingClientRect(); poe(((ev.clientX - r.left) / r.width - .5) * 2, ((ev.clientY - r.top) / r.height - .5) * 2, true); }
  palco.addEventListener("pointermove", peloDedo); palco.addEventListener("pointerdown", peloDedo);
  ["pointerup","pointerleave","pointercancel"].forEach(function(t){ palco.addEventListener(t, solta); });
  /* inclinar o celular: conta a partir de como ela está segurando agora */
  var base = null; function gira(ev){ if(!palco.isConnected){ removeEventListener("deviceorientation", gira); return; } if(ev.beta == null || ev.gamma == null) return;
    if(!base) base = { b:ev.beta, g:ev.gamma }; if(palco.classList.contains("mexendo")) return; poe((ev.gamma - base.g) / 25, (ev.beta - base.b) / 25, false); }
  addEventListener("deviceorientation", gira); }
window.F7_MEXE = mexe;
window.f7eOuvir = function(i, bt){ var d = dia(ler()), g = ((d.rei || {}).sugestoes || [])[i]; if(!g || !window.brisaFala) return; window.brisaFala(ver(g), bt); };
window.f7eOuvir = function(i, bt){ var d = dia(ler()), g = ((d.rei || {}).sugestoes || [])[i]; if(!g || !window.brisaFala) return; window.brisaFala(ver(g), bt); };
function cartaFoto(g, i){ var fita = g.dourada ? "Surpresa dourada" : g.ritual ? "O ritual da semana" : g.certeza ? "" : "";
  return '<div class="f7c-palco"><div class="f7c' + (g.dourada ? " dourada" : "") + '" id="f7c">' + (fita ? '<span class="f7c-fita">' + fita + '</span>' : '') +
    '<div class="f7c-foto"><img src="' + fotoDe(g) + '" alt="" decoding="async" data-como="' + e(g.fotoComo || "") + '"></div>' +
    '<p class="f7c-frase' + (String(ver(g)).length > 110 ? " longa" : "") + '">' + e(ver(g)) + '</p>' +
    '<div class="f7c-linha"></div><img class="f7c-mandala" src="' + mandala() + '" alt="7entidos"></div></div>'; }
/* =================== A CHAVE =================== */
window.f7Chave = function(){
  noFim(); topo("fase 7 · a chave");   /* 10/12: começa com "fase 7" para o topo não dizer "Fase 3 · hoje" */
  mostra('<div class="rot">A Chave da Fase 7</div><div class="f7e-chave" aria-hidden="true">🔑</div>' +
    brisa("Esta é a última porta antes da Fase 7.") +
    '<h2>Falta só girar a chave.</h2><button class="btn" type="button" onclick="f7eGira()">Girar a chave</button>');
};
window.f7eGira = function(){ tq(); try{ window.SFX && SFX("chave"); }catch(x){}   /* 08/12 · Turning key in the door lock (prévia) */
  var s = ler(); s.chave = s.chave || Date.now(); grava(s);
  if(window.BAU_IMG){   /* 10/12 · Vicente 7.1: baú e botão "Abrir o baú" logo no começo, visíveis sem rolar; a fala da Brisa vem depois */
    var NA7 = typeof NOITE_ACENDE !== "undefined" && NOITE_ACENDE;   /* 11/12 · tela 14 (texto do Nizan): o baú também abre com um toque nele */
    mostra('<div class="rot">Fase 7 aberta</div><h2>Você chegou.</h2><div class="f7e-bau1"' + (NA7 ? ' role="button" tabindex="0" aria-label="Abrir o meu baú" onclick="f7eAbreBau()" style="cursor:pointer"' : '') + '>' + window.BAU_IMG(6) + '</div>' +
      (NA7 ? '<p class="na-dica7">Pode tocar. Ele é seu.</p>' : '') +
      '<button class="btn f7e-abrebau" type="button" onclick="f7eAbreBau()">' + (NA7 ? "Abrir o meu baú" : "Abrir o baú") + '</button>' +
      (PV7 ? "" : companhia("Desde a Fase 1 eu venho guardando isso pra você…") +   /* 10/12 · Vicente (Bloco E, SÓ NA PRÉVIA): saem os 2 balões da entrada */
      brisa("A partir de agora, quase não tem mais teste. Todo dia eu te faço umas surpresas com o que te faz bem.")),
      function(){ try{ vibra([10,40,10,40,10]); if(window.SFX) SFX.depois("voce-chegou", 900); else if(typeof somVitoria === "function") somVitoria(); }catch(x){} });
    return; }
  mostra('<div class="rot">Fase 7 aberta</div><div class="f7e-chave" aria-hidden="true">🔑</div>' +
    '<h2>Você chegou.</h2>' +
    brisa("A partir de agora, quase não tem mais teste. Todo dia eu te faço umas surpresas com o que te faz bem.") +
    (window.BAU_IMG ? '<div class="f7e-bau1">' + window.BAU_IMG(6) + '</div><button class="btn f7e-abrebau" type="button" onclick="f7eAbreBau()">Abrir o baú</button>' + companhia("Desde a Fase 1 eu venho guardando isso pra você…")   /* 10/12 · Vicente 7.1: o botão logo abaixo do baú, visível sem rolar */
      : '<button class="btn" type="button" onclick="f7eCartinha()">Abrir</button>'),
    function(){ try{ vibra([10,40,10,40,10]); if(window.SFX) SFX.depois("voce-chegou", 900); else if(typeof somVitoria === "function") somVitoria(); }catch(x){} });   /* 08/12 · 'Você chegou.': Clean Logo Reveal, depois do clique da chave */
};

/* o baú abre (uma vez na vida): luz, som suave, e a cartinha sobe de dentro dele */
window.f7eAbreBau = function(){ tq(); try{ window.BAU_ABRE && window.BAU_ABRE(); }catch(x){} if(window.SFX){ SFX("bau-abre"); try{ vibra([10,40,10,40,20]); }catch(x){} } else somAbre(true);   /* 08/12 · Bloco 2 dos sons: Magic Portal Open */
  mostra('<div class="rot">Fase 7</div><div class="f7e-brilho">' + window.BAU_IMG(7, "f7e-abre") + '</div>' + companhia("Desde a Fase 1 eu venho guardando isso pra você…"));
  setTimeout(function(){ f7eCartinha(true); }, CALMO ? 300 : 900); };   /* 10/12 · hackathon F7: espera menor (antes 1,6 s) */
/* =================== A CARTINHA (as leituras confirmadas) =================== */
/* 08/12 · Sala 33 Bloco 3: a cartinha CRUZA respostas de fases diferentes (o Rei monta: servidor-rei/rei-fios.js) */
function deOnde(o){ if(!o || !o.length) return '<p class="f7e-onde">De onde veio (só na prévia): lista fixa do app</p>';
  return '<p class="f7e-onde">De onde veio (só na prévia): ' + o.map(function(x){ return x.texto ? e(x.texto) : "Fase " + e(x.fase) + " · " + e(x.de) + ": " + e(x.resposta); }).join(" + ") + '</p>'; }
/* painel da prévia: o que foi para a IA (o suco) e o que voltou */
function painelIA(s){ var ia = dia(s).ia; if(!ia) return "";
  var c = ia.suco || {}, j = ia.r || {}, L = [];
  Object.keys(c).forEach(function(k){ var v = c[k]; if(v == null || (Array.isArray(v) && !v.length)) return; L.push("<li><b>" + e(k.replace(/_/g, " ")) + ":</b> " + e(typeof v === "object" && !Array.isArray(v) ? Object.keys(v).map(function(z){ return z.replace(/_/g, " ") + " " + (v[z] || "—"); }).join(" · ") : Array.isArray(v) ? v.join(" · ") : v) + "</li>"); });
  return '<details class="f7e-ia"><summary>O que foi para a IA (só na prévia)</summary><p>Só respostas de listas do app. Nada do que você escreveu com as suas palavras sai do celular.</p><ul>' + L.join("") + '</ul>' +
    (j.status === "ok" ? '<p>Resposta: ' + e(j.modelo) + ' · ' + e(String(j.ms)) + ' ms · custo US$ ' + e(String(j.custo_usd)) + (j.jogadas && j.jogadas.length ? ' · jogadas fora: ' + j.jogadas.map(function(x){ return e(x.texto) + ' (' + e(x.motivo) + ')'; }).join("; ") : '') + '</p>'
      : '<p>A IA não respondeu (' + e(j.motivo || "?") + '). As surpresas vieram da lista do app.</p>') + '</details>'; }
window.f7eCartinha = function(doBau){ if(doBau !== true) tq(); noFim(); topo();
  var s = ler(); s.cartinha = s.cartinha || Date.now(); grava(s);
  var topoBau = window.BAU_IMG && window.BAU_ABERTO && window.BAU_ABERTO() ? '<div class="f7e-brilho">' + window.BAU_IMG(7) + '</div>' : '';
  if(doBau !== true) mostra('<div class="rot">Fase 7 · Sensações do dia</div>' + topoBau + companhia("Juntando tudo o que eu guardei…") + '<div class="f6k-esp" aria-hidden="true"><i></i><i></i><i></i></div><p class="sub" id="f7eesp" aria-live="polite"></p>');
  else { /* 13/12 · Teste dos oito (7): a mandala entra DENTRO da tela que está à vista (antes ia para o fim do #palco e ninguém via) e desce até ela */
    var cp = document.querySelector("#palco .cena:not(.sai)") || document.querySelector("#palco"); if(cp && !document.getElementById("f7eesp")){ cp.insertAdjacentHTML("beforeend", '<div class="f6k-esp" aria-hidden="true"><i></i><i></i><i></i></div><p class="sub" id="f7eesp" aria-live="polite" style="text-align:center">Estou preparando, leva uns segundos…</p>');
      try{ var ee = document.getElementById("f7eesp"); setTimeout(function(){ ee.isConnected && ee.scrollIntoView({ block:"end", behavior:CALMO ? "auto" : "smooth" }); }, 400); }catch(x){} } }
  esperaViva("f7eesp");
  /* 12/12 · Sala 33 · erro22 (Daniel, 14h15): o baú abria com "Olha o que eu já sei de você" + uma cartinha com a MESMA frase do fim da F6
     ("A sua energia volta quando tem gente querida por perto."): a F7 abria repetindo e não surpreendia. Agora o baú abre com a 1ª SURPRESA
     feita para ela (uma coisa para viver hoje): a nº 1 do Rei (a certeza, que vem do 10 dela / do que mais se repete e passou pelo Rei).
     De onde ela veio fica guardado (d.rei, historico), nunca escrito para ela. Ela já conta como aberta: a manhã não mostra de novo. */
  var d0 = dia(s);
  (d0.rei ? Promise.resolve(d0.rei) : pedeAoRei(s).then(guardaRei)).then(function(r){
    var s2 = ler(), d2 = dia(s2), L = ((d2.rei || {}).sugestoes) || [], i0 = -1, html;
    L.forEach(function(g, k){ if(i0 < 0 && g && g.texto && !ecoF6(g.texto)) i0 = k; });
    if(i0 >= 0){ if(L.some(function(g){ return g.fotoV !== FOTO_VER() || COM_HOMEM[g.foto]; })) fotosDoDia(L);
      if(i0 > 0){ var g0 = L.splice(i0, 1)[0]; L.unshift(g0); }   /* a que não repete a F6 vai na frente */
      if(!d2.abertas){ d2.abertas = 1; d2.vendo = null; }
      grava(s2);
      if(topoBau) topoBau = '<div class="f7e-bauP">' + window.BAU_IMG(7) + '</div>';   /* o baú pequeno: a carta aparece sem rolar (12/12 · Bento: 130 → 96 px) */
      html = brisa("A sua primeira surpresa saiu do baú.") + '<div class="f7e-sobe f7e-prim">' + cartaFoto(L[0], 0) + '</div>';
      /* 13/12 21h40 · Daniel (Elias): a cartinha da IA volta a aparecer (embaixo da 1ª surpresa; nunca a que repete o fim da F6) */
      var ct = ((r && r.cartinha) || [])[0]; if(ct && ct.texto && !cartaCopiaF6(ct.texto)) html += '<div class="f7e-carta f7e-cartaIA"><small>Olha o que eu já sei de você</small><b>' + e(ct.texto) + '</b>' + '</div>';
      else { var cr = cartaReserva(s, L[0] && L[0].texto); if(cr) html += '<div class="f7e-carta f7e-cartaIA"><small>Olha o que eu já sei de você</small><b>' + e(cr) + '</b>' + '</div>'; } }   /* 22/12 · 6 testadores (P): sem a carta da IA, o cartão vem do 10 dela (nunca some) */   /* sem o 'Que tal': a 1ª tela fica com uma sugestão só (o cartão) */
    else {   /* sem surpresa do Rei: a ideia da IA ("que tal…") ou uma frase pronta, nunca a frase do fim da F6 */
      var C = ((r && r.cartinha) || []).map(function(c){ return c.ideia; }).filter(function(t){ return t && t.length > 3 && !ecoF6(t); });
      /* 22/12 · Daniel: sem frase genérica. A ideia da IA só entra se mostra de qual pista dela veio; sem isso, a pergunta rápida da Brisa */
      var P7 = pistasF7(s2); C = C.filter(function(t){ return pistaDe7(t, P7) && !(cidadeSemMar7() && LUGAR_MAR7.test(n7(t))); });
      if(C[0]) html = '<div class="f7e-sobe"><div class="f7e-carta"><small>A sua primeira surpresa</small><b>' + e(C[0]) + '</b></div></div>';
      else html = conhecendoHtml({ conhecendo:1, sugestoes:[] }, d2); }
    mostra('<div class="rot">Fase 7 · Sensações do dia</div>' + topoBau + html +
      '<button class="btn f7e-comeca" type="button" onclick="f7eManha()">' + f9Comeca() + '</button>', function(cena){ fx("cartinha", 200); cabeAbertura(cena || document.querySelector("#palco .cena:not(.sai)")); }); }); };   /* Envelope Opening */
/* 12/12 · Bento: se ainda assim o botão ficar abaixo da tela (frase longa, tela baixa), a FOTO encolhe (até 96 px) — a frase nunca é cortada.
   Mede pela posição de layout (offsetTop), que não sofre com a animação de subida da carta. */
function cabeAbertura(cena){ if(!cena) return;
  function topoDe(el){ var y = 0; while(el){ y += el.offsetTop || 0; el = el.offsetParent; } return y; }
  /* na prévia, a faixa de botões de teste do pé da tela ("Esconder teste", "Validar a prévia") também conta: o botão fica acima dela. No oficial ela não existe. */
  function pe(){ var m = 12, H = window.innerHeight || document.documentElement.clientHeight;
    document.querySelectorAll("#limpabtn,.vbtn").forEach(function(x){ var r = x.getClientRects().length ? x.getBoundingClientRect() : null; if(r && r.height && getComputedStyle(x).position === "fixed") m = Math.max(m, H - r.top + 8); }); return m; }
  function ajusta(){ try{ if(!cena.isConnected){ var nv = document.querySelector("#palco .cena:not(.sai)"); if(!nv || !nv.querySelector(".f7e-prim")) return; cena = nv; }   /* a tela pode ter sido redesenhada igual (o Voltar guarda e refaz o desenho) */
    var b = cena.querySelector(".f7e-comeca"), f = cena.querySelector(".f7e-prim .f7c-foto"), bau = cena.querySelector(".f7e-bauP"); if(!b || !f) return;
    var H = window.innerHeight || document.documentElement.clientHeight, sobra = function(){ return topoDe(b) + b.offsetHeight + pe() - H; };
    if(bau) bau.style.display = ""; f.style.aspectRatio = ""; f.style.height = "";   /* mede sempre do tamanho cheio (as letras e as imagens podem ter chegado depois) */
    b.classList.remove("ro-pe");   /* na prévia, regras-ouro.js prende no pé o botão que ficaria abaixo da tela (e ele cobria a frase): mede no lugar dele de verdade */
    if(sobra() <= 0) return;
    if(bau && sobra() > f.offsetHeight - 96){ bau.style.display = "none"; }   /* muito apertado: o baú pequeno sai (a carta já saiu dele) */
    /* 21/12 (Ester, nos 3 apps; Daniel 14h05): encolhida até 96 px, a foto virava uma faixa (só pescoço e taça, ou só o topo das cabeças).
       Agora ela nunca fica mais baixa que 60% da largura; se ainda faltar lugar, a tela rola até o botão. */
    var x = sobra(); if(x > 0){ var h0 = f.offsetHeight, hm = Math.max(180, Math.round(f.offsetWidth * .6)); if(h0 - x < hm) x = Math.max(0, h0 - hm);
      if(x > 0){ f.style.aspectRatio = "auto"; f.style.height = (h0 - x) + "px"; } } }catch(er){} }
  ajusta(); try{ if(document.fonts && document.fonts.ready) document.fonts.ready.then(ajusta); }catch(x){} setTimeout(ajusta, 400); setTimeout(ajusta, 1200);
  cena.querySelectorAll("img").forEach(function(im){ if(!im.complete) im.addEventListener("load", ajusta, { once:true }); });
  window.F7_CABE_ABERTURA = ajusta; }
/* 12/12 · Sala 33 · erro22: o que a F6 mostrou no fim (as leituras confirmadas). Uma frase "ecoa a F6" quando traz quase todas as palavras de uma delas. */
function frasesF6(){ var L = ((js("7e_f6_fim") || {}).frases || []).slice();   /* o que o fim da F6 mostrou (guardado pela F6) */
  pontes().forEach(function(p){ if(p && p.passou && p.leitura) L.push(p.leitura); });   /* quem terminou a F6 antes de 12/12: as leituras confirmadas */
  ((js("7e_fase6_ak") || {}).rival || []).forEach(function(t){ if(t) L.push(t); });    /* e o lado que ela escolheu ("Qual dessas é você?") */
  return L; }
function ecoF6(t){ var rt = raizes(t); if(!rt.length) return false;
  return frasesF6().some(function(f){ var rf = raizes(f); if(!rf.length) return false; if(chaveS(f) === chaveS(t)) return true;
    var em = rf.filter(function(x){ return rt.indexOf(x) >= 0; }).length; return em >= 2 && em / rf.length >= 0.6; }); }
window.F7_ECO_F6 = ecoF6;
/* 13/12 21h40 · a cartinha da IA CRUZA o 10 com a F6 (é a regra dela): só sai se for quase uma cópia de uma frase do fim da F6 (7 em 10 palavras dela vêm de uma só frase) */
/* 14/12 · Daniel (COMANDO_UNICO item 6, Samuel): duas surpresas do dia nunca começam igual ("Antes da novela, …" duas vezes).
   Se o começo (até a 1ª vírgula) já saiu numa surpresa anterior, ele sai desta e a frase começa no que ela vai fazer. */
function semComecoRepetido(L){ var vistos = [];
  function norm(t){ return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim(); }
  return (L || []).map(function(g){ var t = String(g.texto || ""), m = /^([^,.;:!?]{3,48}),\s*(.+)$/.exec(t);
    var ini = m ? norm(m[1]) : norm(t.split(/\s+/).slice(0, 3).join(" "));
    if(m && vistos.indexOf(ini) >= 0){ var resto = m[2].charAt(0).toUpperCase() + m[2].slice(1); vistos.push(norm(resto.split(/\s+/).slice(0, 3).join(" ")));
      return Object.assign({}, g, { texto:resto, id:idDe(resto) }); }
    vistos.push(ini); return g; }); }
/* 22/12 · 6 testadores (P): o cartão "Olha o que eu já sei de você" quando a IA não mandou carta: vem do 10 dela, com as palavras do app */
function cartaReserva(s, sup){ try{ var dz = (suco(s) || {}).seu_10 || {}, o = String(dz.o_que || "").trim(); if(!o) return "";
  o = o.charAt(0).toLowerCase() + o.slice(1); var base = "Eu sei que o seu 10 é " + o.replace(/[.!…\s]+$/, "") + ".";
  /* 22/12 17h · Ester (Luzia): dizia "trouxe uma coisa que conversa com isso" com a surpresa falando de outra coisa (pizza × pulseira de miçangas). Só diz quando a surpresa fala do 10 dela */
  var conversa = false; try{ var r10 = raizes(o), rs = raizes(sup || ""); conversa = r10.some(function(x){ return rs.indexOf(x) >= 0; }); }catch(y){}
  return base + (conversa ? " Hoje eu trouxe uma coisa que conversa com isso." : " Guardei isso comigo, junto com tudo o que você me contou."); }catch(x){ return ""; } }
function cartaCopiaF6(t){ var rt = raizes(t); if(!rt.length) return false;
  return frasesF6().some(function(f){ var rf = raizes(f); if(!rf.length) return false; if(chaveS(f) === chaveS(t)) return true;
    return rt.filter(function(x){ return rf.indexOf(x) >= 0; }).length / rt.length >= 0.7; }); }   /* para conferir no teste */
/* guarda as surpresas do dia (uma vez por dia) e põe no histórico (não repete em 14 dias) */
function guardaRei(r){ var s2 = ler(), d2 = dia(s2); if(d2.rei) return d2.rei;
  d2.rei = r || { sugestoes:[] }; d2.rei.sugestoes = d2.rei.sugestoes || [];
  /* 22/12 · Vera (Luzia 7.4): na Luzia não entra surpresa com assunto que ela recusou (os "nãos" dos Coringas e as notas 0 a 3 da régua).
     Só tira se sobrar pelo menos uma; o texto da IA não muda. */
  if(window.AMBIENTE === "luzia") try{ if(window.FICHA && FICHA.recusouTexto){ var okL = d2.rei.sugestoes.filter(function(g){ return !(g && g.texto && FICHA.recusouTexto(g.texto)); });
    if(okL.length && okL.length < d2.rei.sugestoes.length){ d2.rei.fora_recusou = d2.rei.sugestoes.length - okL.length; d2.rei.sugestoes = okL; } } }catch(x){}
  if(d2.rei.certeza) d2.certeza = d2.rei.certeza.chave; if(d2.rei.pessoa) d2.pessoa = d2.rei.pessoa;
  /* 17/12 · Sala Yara (item 1): gancho para o app da Yara (app/yara/yara.js) ajustar as surpresas antes de guardar. Na Luzia e na Duda ele não existe: nada muda. */
  if(typeof window.F7_ANTES_DE_GUARDAR === "function"){ try{ window.F7_ANTES_DE_GUARDAR(d2.rei); }catch(x){} }
  d2.rei.sugestoes.forEach(function(g){ s2.historico.push({ id:g.id, quando:hoje(s2), mostrado:true, sentido:g.sentido, tema:g.tema, degrau:g.degrau, fonte:g.fonte, ponte:g.ponte, texto:g.texto, sinal:g.sinal || null, de:(g.origem || []).map(function(o){ return o.texto || o.resposta || ""; }).join(" + ").slice(0, 300) }); });
  grava(s2); return d2.rei; }

/* =================== COMO VOCÊ SE SENTE (manhã e noite) =================== */
/* 10/12 · Vicente 7.4 (Bloco E, SÓ NA PRÉVIA): "Agora só uma perguntinha por dia". De manhã, só a palavra (um toque e segue);
   sem a nota de 0 a 10 e sem perguntar de novo à noite. A palavra continua mudando a surpresa (7.2: Cansada, Preocupada, Triste = leve). */
var PV7 = typeof PREVIA !== "undefined" && !!PREVIA;
function perguntaUma(){ var s = ler();
  mostra('<div class="rot">Fase 7 · ' + periodo() + '</div>' + companhia(saudacaoComeco() + " Agora, só uma perguntinha por dia.") +
    '<h2>Como você está?</h2><div class="f7e-pal" id="f7epal">' + PALAVRAS.map(function(p){ return '<button type="button" data-p="' + p + '">' + p + '</button>'; }).join("") + '</div>',
    function(c){ fx("bom-dia", 150);
      (c || document).querySelectorAll("#f7epal button").forEach(function(b){ b.onclick = function(){ tq(); b.classList.add("on"); setTimeout(function(){ f7eGuardaSente("manha"); }, 350); }; }); }); }
function perguntaSente(quando){
  if(PV7 && quando !== "noite") return perguntaUma();
  var s = ler(), d = dia(s), ant = s.dias[soma(hoje(s), -1)] || {};
  var ref = quando === "noite" ? (d.manha ? "De manhã você estava " + minus(d.manha.palavra || "") + (d.manha.nota != null ? ", nota " + d.manha.nota : "") + "." : "")
    : (ant.noite ? "Ontem à noite você estava " + minus(ant.noite.palavra || "") + (ant.noite.nota != null ? ", nota " + ant.noite.nota : "") + "." : "");
  mostra('<div class="rot">Fase 7 · ' + (quando === "noite" ? "Noite" : periodo()) + '</div>' +
    companhia((quando === "noite" ? "Boa noite!" : saudacaoComeco()) + " Como você se sente agora?") +
    (ref ? '<p class="f7e-nota">' + e(ref) + '</p>' : '') +
    '<div class="f7e-pal" id="f7epal">' + PALAVRAS.map(function(p){ return '<button type="button" data-p="' + p + '">' + p + '</button>'; }).join("") + '</div>' +
    '<p class="sub">E de 0 a 10?</p><div class="f7e-notas" id="f7enotas">' + [0,1,2,3,4,5,6,7,8,9,10].map(function(n){ return '<button type="button" data-n="' + n + '">' + n + '</button>'; }).join("") + '</div>' +
    '<button class="btn" type="button" onclick="f7eGuardaSente(\'' + quando + '\')">Pronto</button>',
    function(c){ if(quando !== "noite") fx("bom-dia", 150);   /* Bom dia: Wind chime small */
      (c || document).querySelectorAll("#f7epal button,#f7enotas button").forEach(function(b){ b.onclick = function(){ tq(); b.parentNode.querySelectorAll("button").forEach(function(x){ x.classList.remove("on"); }); b.classList.add("on"); }; }); });
}
window.f7eGuardaSente = function(quando){ tq(); var s = ler(), d = dia(s);
  var p = document.querySelector("#f7epal button.on"), n = document.querySelector("#f7enotas button.on");
  d[quando] = { palavra:p ? p.dataset.p : null, nota:n ? +n.dataset.n : null, em:Date.now() };
  grava(s);
  try{ FICHA.escreve(7, { id:"f7:sente:" + hoje(s) + ":" + quando, tipo:"como-se-sente", item:quando, rotulo:d[quando].palavra || "", forca:"media", extra:{ nota:d[quando].nota } }); }catch(x){}
  if(quando === "noite") return confereNoite();
  f7eManha(); };

/* =================== MANHÃ: as 5 surpresas =================== */
window.f7eManha = function(){ tq(); noFim(); topo();
  var s = ler(), d = dia(s);
  if(!d.manha) return perguntaSente("manha");
  if(cartaMesPendente(s)) return f7eCartaMes();   /* 10/12 · Íris 8: a carta do mês no 30º dia DELA */
  if(!d.rei && d.volta == null){ d.volta = faltou(s) >= 1; grava(s); }   /* 10/12 · Íris 6 */
  /* 21/12 16h04 · Daniel (trava depois da 1ª surpresa): pagou a Recarga depois da surpresa grátis do dia → as outras de hoje chegam já.
     A que ela já viu fica em 1º lugar; o Rei prepara as que faltam. */
  if(d.rei && !d.reiRecarga && !(d.rei.conhecendo > 0) && quantas() > 1 && (d.rei.sugestoes || []).length < quantas()){ d.reiRecarga = { primeira:(d.rei.sugestoes || [])[0] || null, abertas:d.abertas || 0 }; d.rei = null; grava(s); }
  if(d.rei && d.reiRecarga && !d.reiRecarga.ok){ var p0 = d.reiRecarga.primeira;
    if(p0) d.rei.sugestoes = [p0].concat((d.rei.sugestoes || []).filter(function(g){ return g && g.id !== p0.id; })).slice(0, quantas());
    d.abertas = Math.max(d.abertas || 0, d.reiRecarga.abertas); d.reiRecarga.ok = 1; grava(s); }
  if(!d.rei){ mostra('<div class="rot">Fase 7 · ' + periodo() + '</div>' + companhia("Preparando a sua carta…") + '<div class="f6k-esp" aria-hidden="true"><i></i><i></i><i></i></div><p class="sub" id="f7eesp" aria-live="polite"></p>'); esperaViva("f7eesp");
    return pedeAoRei(s).then(function(r){ guardaRei(r); f7eManha(); }); }   /* 12/12 · erro22: o mesmo guardar da abertura do baú (guardaRei) */
  var r = d.rei, resp = d.resp || {}, N = r.sugestoes.length, ab = Math.min(d.abertas || 0, N), html = '<div class="rot">Fase 7 · ' + periodo() + '</div>';
  if(r.sugestoes.some(function(g){ return g.fotoV !== FOTO_VER() || COM_HOMEM[g.foto]; })){ fotosDoDia(r.sugestoes); grava(s); }   /* BLOCO 4: a foto de cada surpresa fica guardada com ela */
  var bauTopo = window.BAU_IMG ? '<div style="max-width:150px;margin:0 auto">' + window.BAU_IMG(7) + '</div>' : '';
  function cartaHtml(g, i, grande){ var rr = resp[g.id] || {}, h = '';
    var cls = "f7e-carta" + (g.dourada ? " dourada" : g.tipo === "longe" ? " longe" : "") + (rr.feito || rr.hoje || rr.naoQuero ? " feita" : "") + (grande ? " grande" : "");
    var rot = g.dourada ? "Surpresa dourada" : g.ritual ? "O ritual da semana" : "Surpresa " + (i + 1);
    if(g.soAcoes) h += '<div class="f7e-carta' + (rr.feito || rr.hoje || rr.naoQuero ? " feita" : "") + '" style="background:#f6efe2;box-shadow:none">' + (g.link ? '<a href="' + e(g.link) + '" target="_blank" rel="noopener">Ver o evento</a>' : '') + deOnde(g.origem);
    else h += '<div class="' + cls + '"><small>' + rot + '</small><b>' + e(ver(g)) + '</b>' + (g.link ? '<a href="' + e(g.link) + '" target="_blank" rel="noopener">Ver o evento</a>' : '') + deOnde(g.origem);
    if(rr.feito && rr.nota == null) h += '<p style="margin:8px 0 0;font-weight:800;font-size:18px">De 0 a 10, quanto foi bom?</p>' + notasHtml("f7eNota", i);
    else if(rr.feito) h += '<p style="margin:6px 0 0;font-weight:800;font-size:18px">Feito · nota ' + rr.nota + '</p>';
    else if(rr.hoje) h += '<p style="margin:6px 0 0;font-weight:800;font-size:18px">Fica para outro dia.</p>';
    else if(rr.naoQuero) h += '<p style="margin:6px 0 0;font-weight:800;font-size:18px">Combinado. Não volta mais.</p>';
    else h += escolhaHtml(rr, i);
    return h + '</div>'; }
  function rodape(){ var h = meuDia(d);
    if(s.hall.length) h += '<p class="f7e-nota">Os seus momentos nota 10: ' + s.hall.slice(-3).map(e).join(" · ") + '</p>';
    return h + painelIA(s) + '<button class="f7e-prev" type="button" onclick="f7eNoite()">Pular para a noite (só no teste)</button>' +
      '<button class="f7e-prev" type="button" onclick="f7eCartaMes(true)">Ver a carta do mês (só no teste)</button>'; }
  if(!N){ r.conhecendo = r.conhecendo || 1; mostra(html + conhecendoHtml(r, d) + rodape()); return; }
  /* 1) acabou de abrir um presente: ele aparece sozinho, grande, com a revelação */
  if(d.vendo != null && d.vendo < ab){ var gv = r.sugestoes[d.vendo];
    var primeira = d.som !== d.vendo;
    /* 10/12 · hackathon F7 (prévia): menos botões por carta; "Tem mais uma esperando" logo abaixo da carta; o "Acertei?" fica fora da carta
       (a carta nunca cobre ele); o compartilhar sai da carta e vira um texto no fim, na versão "para a amiga" (a carta dela fica no celular dela) */
    var maisHK = (ab < N && ab >= livres(d)) ? companhia(GUARDADA) : (ab < N) ? '<button class="f7e-mais" type="button" onclick="f7eProximo()">Tem mais uma esperando</button>' : '';
    if(PREVIA){
      html += cartaFoto(gv, d.vendo) + (ab < N && ab < livres(d) ? maisHK : '') +
        '<div class="f7c-acoes hk-f7acoes">' + acerteiHtml(gv, resp[gv.id] || {}, d.vendo) + cartaHtml(Object.assign({}, gv, { soAcoes:true }), d.vendo, false) + '</div>' +
        (window.BRISA_SEM_ROBO ? '' : '<button class="f7e-prev" type="button" onclick="f7eOuvir(' + d.vendo + ', this)">▶ Ouvir a carta</button>');
      if(ab < N && ab >= livres(d)) html += maisHK;
      else if(ab >= N) html += companhia(f9Fim(r, resp, N)) + conhecendoHtml(r, d) + (N > 1 ? '<button class="f7e-prev" type="button" onclick="f7eTodas()">Ver as de hoje</button>' : '') +
        '<button class="f7e-prev" type="button" onclick="f7eMandaAmiga(' + d.vendo + ')">Mandar para uma amiga</button>';
    } else {
    html += cartaFoto(gv, d.vendo) + (window.BRISA_SEM_ROBO ? '' : '<button class="f7c-ouvir" type="button" onclick="f7eOuvir(' + d.vendo + ', this)">▶ Ouvir</button>') +
      '<button class="f7c-ouvir" type="button" onclick="f7eManda(' + d.vendo + ')">Mandar no WhatsApp</button>' + '<div class="f7c-acoes">' + acerteiHtml(gv, resp[gv.id] || {}, d.vendo) + cartaHtml(Object.assign({}, gv, { soAcoes:true }), d.vendo, false) + '</div>';
    if(ab < N && ab >= livres(d)) html += companhia(GUARDADA) + '<p class="f7e-nota" style="text-align:center">A outra abre ao meio-dia. Pode fechar o app: ela fica guardada aqui.</p>';   /* 10/12 · Íris 5: uma de manhã + uma guardada (acabou o dia, acabou) */
    else if(ab < N) html += '<button class="f7e-mais" type="button" onclick="f7eProximo()">Tem mais uma esperando</button>';
    else html += companhia(f9Fim(r, resp, N)) + conhecendoHtml(r, d) + (N > 1 ? '<button class="f7e-prev" type="button" onclick="f7eTodas()">Ver as de hoje</button>' : ''); }
    mostra(html + rodape(), function(){ try{ mexe(document.querySelector("#palco .cena:not(.sai) .f7c-palco")); }catch(x){} if(primeira){ var s3 = ler(), d3 = dia(s3); d3.som = d.vendo; grava(s3); somAbre(!!gv.dourada); revela(gv, d.vendo); } }); return; }
  /* 2) ainda tem presente fechado: o embrulho (nunca a lista) */
  if(ab < N && ab >= livres(d)){   /* 10/12 · Íris 5: a guardada abre a partir do meio-dia */
    html += (NA7 ? companhia(GUARDADA) + bauDia(false, null) : bauTopo + companhia(GUARDADA) + '<div class="f7e-emb" role="img" aria-label="Um presente fechado, guardado para a tarde"><img src="' + mandala() + '" alt=""></div>') +
      '<p class="f7e-nota" style="text-align:center">Abre ao meio-dia. Pode fechar o app: ela fica guardada aqui.</p>' + '<button class="f7e-mais" type="button" onclick="f7eTodas()">Ver de novo a carta de hoje</button>';   /* 13/12 · Teste dos oito (1): saída clara, botão de verdade */
    mostra(html + rodape()); return; }
  if(ab < N){ var g = r.sugestoes[ab];
    /* BLOCO 4 · a foto da próxima carta já vai carregando enquanto o presente está fechado (a carta nunca sobe sem foto) */
    try{ (window.__f7pre = window.__f7pre || []).push(Object.assign(new Image(), { src:img("fotos-canva/leve/" + String(g.foto || "").replace(/\.(png|jpe?g)$/i, ".webp")) })); }catch(x){}
    if(NA7){ html += companhia(fraseAbre(s, d, g, ab)) + bauDia(true, g) +
      (ab > 0 ? '<button class="f7e-prev" type="button" onclick="f7eTodas()">Ver as que você já abriu</button>' : ''); mostra(html + rodape()); return; }
    html += bauTopo + companhia(fraseAbre(s, d, g, ab)) +
      '<div class="f7e-emb mexe' + (g.dourada ? ' dourada' : '') + '" role="img" aria-label="' + (g.dourada ? "Um presente dourado, fechado" : "Um presente fechado") + '"><img src="' + mandala() + '" alt=""></div>' +
      '<button class="btn" type="button" onclick="f7eAbrePresente()">' + (g.dourada ? "Abrir o presente dourado" : "Abrir") + '</button>' +
      (ab > 0 ? '<button class="f7e-prev" type="button" onclick="f7eTodas()">Ver as que você já abriu</button>' : '');
    mostra(html + rodape()); return; }
  /* 3) todas abertas: despedida e as de hoje (para marcar Fiz / Hoje não depois) */
  html += companhia(f9Nove() ? f9Fim(r, resp, 2) : "Por hoje é tudo. Amanhã tem mais guardado pra você."); html += conhecendoHtml(r, d);
  if(r.termometro != null) html += '<p class="sub" style="margin:0">A sua semana: ' + String(r.termometro).replace(".", ",") + ' de 10</p><div class="f7e-barra"><i style="width:' + Math.round(r.termometro * 10) + '%"></i></div>';
  (r.extras || []).forEach(function(x){ if(f9Nove() && /natal|fim de ano|ano novo|réveillon|reveillon|esta época|nesta época/i.test(x.texto || "")) html += '<div class="f7e-carta f9-ideia"><small>Uma ideia para esta época</small><b>' + e(x.texto) + '</b></div>'; else html += '<p class="f7e-nota">' + e(x.texto) + '</p>'; }); if(r.memoria) html += '<p class="f7e-nota">' + e(r.memoria.texto) + '</p>';
  if(r.serie && !f9Nove()) html += '<p class="f7e-nota">' + e(r.serie.nome) + ': capítulo ' + r.serie.capitulo + '.</p>';
  /* 13/12 · teste Daniel (item 1): na prévia, as cartas já respondidas não aparecem de novo aqui (ficam em "Ver as de hoje") */
  var faltaResp = 0; r.sugestoes.forEach(function(g, i){ var rr = resp[g.id] || {}; if(PREVIA && (rr.quero || rr.hojeNaoManha || rr.feito || rr.hoje || rr.naoQuero)) return; faltaResp++; html += cartaHtml(g, i, false); });
  if(PREVIA && faltaResp < N) html += '<button class="f7e-mais" type="button" onclick="f7eTodas()">Ver as de hoje</button>';
  mostra(html + rodape()); };
/* 11/12 · Elias 3 (só na prévia/Noite): todo dia o baú GRANDE, como na abertura da Fase 7: ela toca, ele abre e a carta sai de dentro
   (antes: um baú pequeno em cima de um embrulho com a mandala) */
var NA7 = typeof NOITE_ACENDE !== "undefined" && !!NOITE_ACENDE;
function bauDia(pode, g){ if(!window.BAU_IMG) return "";
  return '<button class="f7e-baudia' + (pode ? ' mexe' : '') + (g && g.dourada ? ' dourada' : '') + '" type="button" ' + (pode ? 'onclick="f7eAbrePresente()" aria-label="Abrir o baú"' : 'disabled aria-label="O baú fechado, guardado para a tarde"') + '>' + window.BAU_IMG(6) + '</button>' +
    (pode ? '<button class="btn" type="button" onclick="f7eAbrePresente()">' + (g && g.dourada ? "Abrir o baú: tem um presente dourado" : "Abrir o baú") + '</button>' : ''); }
(function(){ var c = document.createElement("style"); c.textContent = ".f7e-baudia{all:unset;cursor:pointer;display:block;width:min(300px,78vw);margin:6px auto 10px;-webkit-tap-highlight-color:transparent}" +
  ".f7e-baudia img{width:100%;height:auto;display:block;filter:drop-shadow(0 18px 30px rgba(0,0,0,.5)) drop-shadow(0 0 22px rgba(245,197,66,.35))}" +
  ".f7e-baudia.mexe img{animation:f7ebau 2.6s ease-in-out infinite;transform-origin:50% 90%}.f7e-baudia.dourada img{filter:drop-shadow(0 0 30px rgba(245,197,66,.85))}" +
  "@keyframes f7ebau{0%,82%,100%{transform:rotate(0)}86%{transform:rotate(-3deg)}90%{transform:rotate(3deg)}94%{transform:rotate(-2deg)}}" +
  "@media (prefers-reduced-motion:reduce){.f7e-baudia.mexe img{animation:none}}"; document.head.appendChild(c); })();
/* 11/12 · Elias 4: "Pista de amanhã" com um pedaço da foto do tema, desfocado (antes: a palavra solta numa tela vazia) */
function pistaHTML(pr){ var f = NA7 && window.NOITE_FOTO_TEMA && pr.o_que ? NOITE_FOTO_TEMA(pr.o_que) : null;
  if(!f) return '<div class="f7e-pista">Pista: <b>' + e(pr.pista) + '</b></div>';
  return '<div class="f7e-pistaft"><img src="' + img("fotos-canva/" + f) + '" alt=""><span>Pista: <b>' + e(pr.pista) + '</b></span></div><p class="f7e-nota" style="text-align:center">Amanhã você descobre o resto.</p>'; }
/* 11/12 · Elias 5: a noite tem 3 fotos-atalho (gente, lugar, sabor) além de escrever; tocar põe a coisa boa na lista */
var ATALHO = [["gente","Gente querida","Estar com gente querida","regua-companhia-com-alguem-que-voce-ama.png"],["lugar","Um lugar bom","Um lugar bom","tesouro-caminhar-ao-ar-livre.png"],["sabor","Um sabor","Um sabor gostoso","tesouro-cafe-passado-na-hora.png"]];
function atalhosBoas(){ if(!NA7) return "";
  return '<div class="f7e-atalhos">' + ATALHO.map(function(a){ return '<button type="button" class="f7e-at" data-t="' + e(a[2]) + '" onclick="f7eAtalho(this)"><img src="' + img("fotos-canva/" + a[3]) + '" alt=""><span>' + e(a[1]) + '</span></button>'; }).join("") + '</div>'; }
window.f7eAtalho = function(b){ tq(); var t = b.dataset.t, L = [].slice.call(document.querySelectorAll(".f7e-in"));
  if(b.classList.contains("sel")){ b.classList.remove("sel"); L.forEach(function(i){ if(i.value === t) i.value = ""; }); return; }
  var vz = L.filter(function(i){ return !i.value.trim(); })[0]; if(!vz) return; vz.value = t; b.classList.add("sel"); try{ vibra(8); }catch(x){} };
(function(){ var c = document.createElement("style"); c.textContent = ".f7e-pistaft{position:relative;max-width:420px;margin:14px auto 6px;aspect-ratio:5/3;border-radius:20px;overflow:hidden;box-shadow:0 18px 40px rgba(0,0,0,.45)}" +
  ".f7e-pistaft img{width:100%;height:100%;object-fit:cover;filter:blur(9px) saturate(1.1);transform:scale(1.15)}" +
  ".f7e-pistaft span{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:rgba(10,17,40,.82);color:#f4ecdc;font:600 20px 'Nunito Sans',system-ui,sans-serif;padding:10px 18px;border-radius:999px;white-space:nowrap}" +
  ".f7e-pistaft b{color:#f5c542}" +
  ".f7e-atalhos{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-width:440px;margin:4px auto 12px}" +
  ".f7e-at{all:unset;cursor:pointer;position:relative;aspect-ratio:4/5;border-radius:16px;overflow:hidden;border:3px solid transparent;box-shadow:0 10px 24px rgba(0,0,0,.4)}" +
  ".f7e-at img{width:100%;height:100%;object-fit:cover;display:block}.f7e-at.sel{border-color:#f5c542}" +
  ".f7e-at span{position:absolute;left:6px;right:6px;bottom:6px;background:rgba(10,17,40,.85);color:#f4ecdc;font:700 18px/1.15 'Nunito Sans',system-ui,sans-serif;padding:5px 6px;border-radius:12px;text-align:center}"; document.head.appendChild(c); })();
/* 13/12 · teste Daniel (item 12): um toque duplo no baú abria duas surpresas de uma vez (a 2ª "abria logo depois da 1ª"). Agora um toque só conta uma vez */
var abreT = 0;
window.f7eAbrePresente = function(){ if(Date.now() - abreT < 1500 || document.getElementById("f7cov")) return; abreT = Date.now(); tq(); var s = ler(), d = dia(s), N = ((d.rei || {}).sugestoes || []).length; d.abertas = Math.min(N, (d.abertas || 0) + 1); d.vendo = d.abertas - 1; grava(s);
  f7eManha(); };
window.f7eProximo = function(){ tq(); var s = ler(), d = dia(s); d.vendo = null; d.verTodas = false;
  /* 22/12 · Vera (Luzia 7.3): da 2ª surpresa em diante a carta abre direto, sem passar de novo pela tela do baú */
  if(window.AMBIENTE === "luzia"){ var N = ((d.rei || {}).sugestoes || []).length, ab = d.abertas || 0; if(ab < N && ab < livres(d)){ d.abertas = ab + 1; d.vendo = ab; } }
  grava(s); f7eManha(); };
/* 22/12 · Vera (Yara 4.3 e 4.4): "Por hoje é tudo" só depois da última resposta; frases soltas viram cartão ou saem; "Ver as de hoje" com a foto de cada surpresa. Yara e Luzia; a Duda não muda. */
/* 22/12 · Vera (Yara 4.5): o botão segue a hora do celular (às 16h30 dizia "Começar o meu dia"). Só na Yara: a Luzia já tem o dela e a Duda não muda. */
function f9Comeca(){ if(window.AMBIENTE) return "Começar o meu dia"; var h = new Date().getHours(); return h < 12 ? "Começar o meu dia" : h < 18 ? "Seguir para a minha tarde" : "Seguir para a minha noite"; }
function f9Nove(){ return window.AMBIENTE !== "duda"; }
function f9Respondida(rr){ rr = rr || {}; return !!(rr.quero || rr.hojeNaoManha || rr.feito || rr.hoje || rr.naoQuero); }
function f9FaltaResp(r, resp){ return (r && r.sugestoes || []).some(function(g){ return !f9Respondida((resp || {})[g.id]); }); }
function f9Fim(r, resp, N){ if(f9Nove() && f9FaltaResp(r, resp)) return "Estas são as suas surpresas de hoje."; return N > 1 ? "Por hoje é tudo. Amanhã tem mais guardado pra você." : "Amanhã tem mais guardado pra você."; }
window.f7eTodas = function(sem){ if(sem !== true) tq(); var s = ler(), d = dia(s); d.vendo = null; d.verTodas = true; grava(s);
  var r = d.rei, N = r.sugestoes.length, ab = Math.min(d.abertas || 0, N), html = '<div class="rot">Fase 7 · As de hoje</div>' + companhia(ab < N ? "Estas você já abriu. Ainda tem presente fechado esperando." : "As surpresas de hoje.");
  /* só as que ela já abriu */
  var resp = d.resp || {};
  r.sugestoes.slice(0, ab).forEach(function(g, i){ var rr = resp[g.id] || {}; html += '<div class="f7e-carta' + (g.dourada ? " dourada" : "") + (rr.feito || rr.hoje || rr.naoQuero ? " feita" : "") + (f9Nove() ? " f9-comfoto" : "") + '">' + (f9Nove() ? '<img class="f9-mini" src="' + fotoDe(g) + '" alt="" decoding="async" onerror="this.remove()">' : '') + '<small>' + (g.dourada ? "Surpresa dourada" : "Surpresa " + (i + 1)) + '</small><b>' + e(ver(g)) + '</b>' +
    (rr.feito && rr.nota == null ? '<p style="margin:8px 0 0;font-weight:800;font-size:18px">De 0 a 10, quanto foi bom?</p>' + notasHtml("f7eNota", i) : rr.feito ? '<p style="margin:6px 0 0;font-weight:800;font-size:18px">Feito · nota ' + rr.nota + '</p>' : rr.hoje ? '<p style="margin:6px 0 0;font-weight:800;font-size:18px">Fica para outro dia.</p>' : rr.naoQuero ? '<p style="margin:6px 0 0;font-weight:800;font-size:18px">Combinado. Não volta mais.</p>' :
      escolhaHtml(rr, i)) + '</div>'; });
  html += ab < N && ab < livres(d) ? '<button class="btn" type="button" onclick="f7eProximo()">Abrir o próximo presente</button>' : '<button class="btn" type="button" onclick="f7eProximo()">Voltar</button>';
  mostra(html); };
/* ---------- 09/12 · MECÂNICA NOVA (fase7-fiz-nao-fiz-mecanica-0912): de manhã ela ESCOLHE, à noite a Brisa CONFERE ----------
   Manhã: em cada surpresa aberta, "Quero viver hoje" (e um "Hoje não" discreto, para o app aprender). Nada de Fiz / Não quero na hora.
   As escolhidas ficam em "Meu dia". Noite: a Brisa volta só com as escolhidas, uma a uma: "Vivi" (e a nota de 0 a 10) ou "Não deu hoje". */
/* 13/12 · teste Daniel (itens 2 e 3): "Hoje não" vira botão de verdade ("Não, hoje não"); os botões da carta têm cor fixa (não ficam brancos ao tocar de novo) */
/* 22/12 · 6 testadores (D): de noite não diz "À noite eu te pergunto" */
function pergunto(){ var h = horaAgora(); return (h >= 18 || h < 5) ? "Antes de dormir, eu te pergunto como foi." : "À noite eu te pergunto como foi."; }
function escolhaHtml(rr, i){
  if(rr.quero) return '<div class="f7e-escolha"><button class="btn" type="button" onclick="f7eQuero(' + i + ')" aria-pressed="true">' + (window.AMBIENTE === "luzia" ? "✓ Guardada no meu dia" : "✓ Vou viver hoje") + '</button><p class="f7e-nota" style="margin:6px 0 0;text-align:center;color:#5a4a20">Está no Meu dia. ' + pergunto() + '</p></div>';
  if(rr.hojeNaoManha) return '<div class="f7e-escolha"><p style="margin:6px 0 0;font-weight:800;font-size:18px">Fica para outro dia.</p><button class="btn sec" type="button" onclick="f7eQuero(' + i + ')">' + (window.AMBIENTE === "luzia" ? "Mudei de ideia: guardar no meu dia" : "Mudei de ideia: quero viver hoje") + '</button></div>';
  return '<div class="f7e-escolha"><button class="btn" type="button" onclick="f7eQuero(' + i + ')">' + (window.AMBIENTE === "luzia" ? "Guardar no meu dia" : "Quero viver hoje") + '</button><button class="btn sec" type="button" onclick="f7eHojeNaoManha(' + i + ')">Não, hoje não</button></div>'; }
(function(){ var c = document.createElement("style"), B = "html #palco .f7e-escolha .btn:not(#x0)", S = "html #palco .f7e-escolha .btn.sec:not(#x0)", P = "html #palco .f7e-escolha .btn[aria-pressed=true]:not(#x0)";
  function st(sel){ return [sel, sel + ":hover", sel + ":focus", sel + ":active", sel + ":focus-visible"].join(","); }
  c.textContent = st(B) + "{display:block;width:100%;min-height:56px;margin:10px 0 0;background:linear-gradient(180deg,#ffd75e,#f5c542)!important;color:#15110a!important;border:0!important;opacity:1!important;filter:none!important;-webkit-tap-highlight-color:transparent}" +
    st(S) + "{background:transparent!important;color:#15110a!important;border:2px solid #15110a!important;box-shadow:none!important}" +
    st(P) + "{background:#15110a!important;color:#f5c542!important}"; document.head.appendChild(c); })();
function escolhidas(d){ var resp = d.resp || {}; return ((d.rei || {}).sugestoes || []).map(function(g, i){ return { g:g, i:i, rr:resp[g.id] || {} }; }).filter(function(x){ return x.rr.quero; }); }
function meuDia(d){ var L = escolhidas(d); if(!L.length) return '';
  /* 12/12 · Paola C, Ester, Samuel, Vera, Vicente, Rita: depois de "Vou viver hoje" a tela acabava sem botão. Agora diz o que vem e como seguir. */
  var pend = L.some(function(x){ return !x.rr.feito && !x.rr.hoje; });
  var segue = pend ? '<div class="f7e-segue"><p style="margin:14px 0 8px;font-weight:800;font-size:20px;text-align:center">Pronto por agora. ' + pergunto() + '</p>' +
      '<p style="margin:0 0 10px;font-size:18px;text-align:center">É só abrir o 7entidos de novo: eu guardo tudo aqui.</p>' +
      (window.NOITE_CAMINHO ? '<button class="btn" type="button" onclick="NOITE_CAMINHO()">Ver o meu caminho</button>' : '') + '</div>' : '';
  return '<div class="f7e-meudia"><b>Meu dia</b>' + L.map(function(x){ var r = x.rr; return '<p>' + (r.feito ? '✓ ' : r.hoje ? '· ' : '○ ') + e(ver(x.g)) + (r.feito && r.nota != null ? ' <small>(nota ' + r.nota + ')</small>' : r.hoje ? ' <small>(não deu)</small>' : '') + '</p>'; }).join("") + '</div>' + segue; }
window.f7eQuero = function(i){ tq(); var s = ler(), d = dia(s), g = d.rei.sugestoes[i], rr = (d.resp || {})[g.id] || {};
  var x = registra(i, { quero:!rr.quero, hojeNaoManha:false }); if(!rr.quero) fx("fiz");
  if(!rr.quero) return segueDepois(i); volta(); };
window.f7eHojeNaoManha = function(i){ tq(); fx("hoje-nao"); registra(i, { quero:false, hojeNaoManha:true }); segueDepois(i); };
/* 13/12 · teste Daniel (itens 1 e 2): depois de "Quero viver hoje" ou "Não, hoje não" na carta que ela acabou de abrir, a mesma carta voltava (3ª, 4ª vez).
   Agora segue: tem outra surpresa? aparece o baú para abrir a próxima (outra, diferente). Acabaram as de hoje? "Por hoje é tudo", sem repetir a carta. */
function segueDepois(i){ var s = ler(), d = dia(s); if(d.vendo !== i || d.verTodas) return volta(); d.vendo = null; grava(s); try{ scrollTo(0, 0); }catch(x){} f7eManha(); }
/* NOITE: confere uma a uma as escolhidas que ainda não tiveram resposta */
function confereNoite(){ var s = ler(), d = dia(s), L = escolhidas(d).filter(function(x){ return !x.rr.feito && !x.rr.hoje && !DEITAR.test(x.g.texto || ""); });
  if(!L.length) return fechaNoite(s, d);
  var x = L[0], tot = escolhidas(d).length, n = tot - L.length + 1;
  if(x.rr.vivi) return mostra('<div class="rot">Fase 7 · Noite · ' + n + ' de ' + tot + '</div>' + cartaFoto(x.g, x.i) +
    '<p style="margin:12px 0 0;font-weight:800;font-size:20px;text-align:center">De 0 a 10, quanto foi bom?</p>' + notasHtml("f7eNotaNoite", x.i));
  mostra('<div class="rot">Fase 7 · Noite · ' + n + ' de ' + tot + '</div>' + companhia(n === 1 ? "De manhã você escolheu esta. Você viveu?" : "E esta? Você viveu?") + cartaFoto(x.g, x.i) +
    '<button class="btn" type="button" onclick="f7eVivi(' + x.i + ')">Vivi</button><button class="btn sec" type="button" onclick="f7eNaoDeu(' + x.i + ')">Não deu hoje</button>'); }
window.f7eVivi = function(i){ tq(); fx("fiz"); registra(i, { vivi:true }); confereNoite(); };
window.f7eNaoDeu = function(i){ tq(); fx("hoje-nao"); var x = registra(i, { hoje:true }); try{ ensina(x.s, x.g, "nao_deu"); grava(x.s); }catch(z){} confereNoite(); };
window.f7eNotaNoite = function(i, n){ tq(); if(n === 10) fx("nota10"); var x = registra(i, { feito:true, nota:n });
  if(n === 10 && x.s.hall.indexOf(x.g.texto) < 0){ x.s.hall.push(x.g.texto); grava(x.s); }
  try{ ensina(x.s, x.g, "viveu", n); grava(x.s); }catch(z){}
  try{ FICHA.escreve(7, { id:"f7:fez:" + x.g.id, tipo:"sugestao-feita", item:x.g.id, rotulo:x.g.texto, forca:n >= 7 ? "forte" : "media", extra:{ nota:n } }); }catch(z){}
  confereNoite(); };
function registra(i, o){ var s = ler(), d = dia(s), g = d.rei.sugestoes[i]; d.resp = d.resp || {};
  d.resp[g.id] = Object.assign(d.resp[g.id] || {}, o);
  var h = s.historico.filter(function(x){ return x.id === g.id && x.quando === hoje(s); })[0];
  if(!h){ h = { id:g.id, quando:hoje(s), sentido:g.sentido, tema:g.tema, degrau:g.degrau, fonte:g.fonte, ponte:g.ponte, texto:g.texto, sinal:g.sinal || null,
    de:(g.origem || []).map(function(o){ return o.texto || o.resposta || ""; }).join(" + ").slice(0, 300) }; s.historico.push(h); }
  Object.assign(h, o); grava(s); return { s:s, g:g }; }
function volta(){ var d = dia(ler()); if(d.verTodas && d.vendo == null) return f7eTodas(true); f7eManha(); }
window.f7eFiz = function(i){ tq(); fx("fiz"); registra(i, { feito:true }); volta(); };
window.f7eHojeNao = function(i){ tq(); fx("hoje-nao"); registra(i, { hoje:true }); volta(); };
window.f7eNaoQuero = function(i){ tq(); fx("nao-quero"); var x = registra(i, { naoQuero:true });
  try{ FICHA.nao(7, { id:"f7:nao:" + x.g.id, tipo:"sugestao-recusada", item:x.g.id, rotulo:x.g.texto, forca:"forte" }); }catch(z){}
  volta(); };
window.f7eNota = function(i, n){ tq(); if(n === 10) fx("nota10"); var x = registra(i, { nota:n });   /* nota 10 (Hall da Fama): Sparkle */
  if(n === 10 && x.s.hall.indexOf(x.g.texto) < 0){ x.s.hall.push(x.g.texto); grava(x.s); }
  try{ FICHA.escreve(7, { id:"f7:fez:" + x.g.id, tipo:"sugestao-feita", item:x.g.id, rotulo:x.g.texto, forca:n >= 7 ? "forte" : "media", extra:{ nota:n } }); }catch(z){}
  volta(); };

/* =================== NOITE =================== */
window.f7eNoite = function(){ tq(); noFim(); topo(); if(PV7) return confereNoite(); perguntaSente("noite"); };
function fechaNoite(s, d){
  var a = d.manha && d.manha.nota, b = d.noite && d.noite.nota, fala;
  if(a != null && b != null) fala = b > a ? "De manhã " + a + ", agora " + b + ". Que bom." : b < a ? "De manhã " + a + ", agora " + b + ". Obrigada por me contar." : "De manhã e agora, " + b + ".";
  else fala = "Obrigada por me contar do seu dia.";
  if(escolhidas(d).some(function(x){ return !x.rr.feito && DEITAR.test(x.g.texto || ""); })) fala += " A surpresa de antes de dormir ainda está te esperando.";   /* 10/12 · trava dos novos */
  mostra('<div class="rot">Fase 7 · Noite</div>' + companhia(e(fala)) +
    '<p class="sub">3 coisas boas de hoje (se quiser)</p>' + atalhosBoas() + '<input class="f7e-in" maxlength="80" aria-label="Coisa boa 1"><input class="f7e-in" maxlength="80" aria-label="Coisa boa 2"><input class="f7e-in" maxlength="80" aria-label="Coisa boa 3">' +
    '<button class="btn" type="button" onclick="f7eBoaNoite()">Boa noite</button>');
}
window.f7eBoaNoite = function(){ tq(); fx("boa-noite"); var s = ler(), d = dia(s);
  var boas = [].slice.call(document.querySelectorAll(".f7e-in")).map(function(i){ return i.value.trim(); }).filter(Boolean);
  d.boas = boas.length; grava(s);
  try{ boas.forEach(function(t){ FICHA.frases.guarda(t, { onde:"f7-coisa-boa", fase:7 }); }); }catch(x){}   /* 10/12 · fica só no celular; vira prova nas próximas cartas */
  var pr = promete(s, d);
  mostra('<div class="rot">Fase 7 · Noite</div>' + companhia("Amanhã cedo tem uma surpresa que eu escolhi pra você.") +
    (pr ? pistaHTML(pr) : '') +
    '<button class="f7e-prev" type="button" onclick="f7eAmanha()">Passar para amanhã (só no teste)</button>' +
    '<button class="f7e-prev" type="button" onclick="f7eManha()">Voltar para a manhã (só no teste)</button>'); };
window.f7eAmanha = function(){ tq(); var s = ler(); s.pulo = (s.pulo || 0) + 1; grava(s); f7eManha(); };


/* =====================================================================
   10/12 · PACOTE ÚNICO DA FASE 7 · ÍRIS + ELIAS (S3 da Sala 33, só na prévia)
   Decisão do Vicente (vicenteIris): ordem 1 → 2 → 7 → 5 → 4 → 3 → 6 → 8; os itens 7.2 e 7.3 dele moram aqui (4 e 5 da Íris).
   Elias entra sem repetir: E1 (o detalhe que ela disse, filtro "serve para qualquer uma?", 14 dias) e E2 (cartão para o
   WhatsApp, "Acertei?" com resposta leve). Ajuste do Vicente: um "Não" só vira pista negativa depois de 2 sobre o mesmo tema.
   ===================================================================== */
/* --- Íris 4 (7.2 do Vicente) + Elias E1.3: o humor da manhã muda a surpresa --- */
var PESADA = { Cansada:1, Preocupada:1, Triste:1 };
function humor(d){ var m = (d && d.manha) || {};
  if(PESADA[m.palavra] || (m.nota != null && m.nota <= 4)) return "cansada";
  if(m.palavra === "Animada") return "animada";
  return "neutra"; }
/* 11/12 · rodada 2 (Vicente → Sala 33, item 3): a carta usa o que a Fase 6 confirmou (o tema dela) e termina num convite que dá para fazer hoje.
   Só na Noite que acende (prévia). Sem ponte confirmada na F6, fica como antes. */
var F6_DISSE = { pessoas:"a sua energia volta quando tem gente querida por perto", natureza:"o verde e a água são onde você descansa de verdade", calma:"o silêncio é onde você descansa de verdade",
  aconchego:"o seu sossego mora dentro de casa", alegria:"o movimento te devolve a leveza", memoria:"as lembranças são o seu lugar seguro" };
var F6_CONVITE = { pessoas:"Chama quem você ama para viver isso junto, nem que seja por uma mensagem.",
  natureza:"Dá dez minutos para o verde ou para o céu, nem que seja da janela.", calma:"Separa dez minutos de silêncio só seus, com o celular longe.",
  aconchego:"Deixa um canto da casa gostoso e fica ali dez minutos, sem pressa.", alegria:"Coloca uma música que você gosta e deixa o corpo mexer.",
  memoria:"Pega uma foto antiga e conta a história dela para alguém." };
function tema6(){ var R = null; try{ R = F6_PONTES(); }catch(x){} if(!R) return null;
  var P = (R.pontes || []).filter(function(p){ return p.passou && p.ids && p.ids.tema; }).sort(function(a, b){ return (b.dela ? 1 : 0) - (a.dela ? 1 : 0); });
  var t = P[0] ? P[0].ids.tema : (R.confTemas || [])[0];
  /* 11/12 19h20 · Sala 33: se o que ela confirmou fala de gente querida (mesmo junto com outro tema, como "a natureza fica mais bonita com alguém querido"), o convite é com gente */
  if((R.pontes || []).some(function(p){ return p.passou && ((p.ids && (p.ids.tema === "pessoas" || p.ids.motivo === "soc")) || /querid|quem (você|voce) ama|fam[ií]lia|amig/i.test(p.leitura || "")); })) t = "pessoas";
  /* 11/12 19h05 · Sala 33: ela confirmou "o que te faz bem vem dividido" (motivo, sem tema) → é gente querida; senão, o sinal mais forte da F6 */
  if(!t && (R.pontes || []).some(function(p){ return p.passou && p.ids && p.ids.motivo === "soc"; })) t = "pessoas";
  if(!t && R.sinal && R.sinal.tema) t = R.sinal.tema;
  var MOT_T = { pau:"calma", jei:"aconchego", sen:"natureza" };
  if(!t){ var pm = (R.pontes || []).filter(function(p){ return p.passou && p.ids && MOT_T[p.ids.motivo]; })[0]; if(pm) t = MOT_T[pm.ids.motivo]; }
  return F6_CONVITE[t] ? { tema:t } : null; }
/* rejogo 11/12 · item 5 (Samuel, Nizan): a carta em 2 frases: "Hoje é dia de <o 10 dela>." + o convite do que a F6 confirmou. */
function convite6(dx, h){ if(!(typeof NOITE_ACENDE !== "undefined" && NOITE_ACENDE)) return ""; var t = tema6(); if(!t) return "";
  var d = String(dx || "").replace(/,?\s*(com|ao lado de|junto d[eao]s?)\s+(quem|alguém|algu[eé]m que)\s+voc[eê]\s+ama[^,.]*/i, "").replace(/[,\s]+$/, "");
  if(d.split(/\s+/).length < 3) d = String(dx || "").replace(/[,\s]+$/, "");
  if(!d) return F6_CONVITE[t.tema].replace(/ isso /, " um momento ");
  /* 11/12 18h50 · Sala 33 (rejogo2, item 13): se ela disse COM QUEM ("com as amigas"), a carta usa as palavras dela (antes: "alguém");
     e o humor do dia entra ("animada"). */
  var cv = F6_CONVITE[t.tema], m = /,?\s*\bcom\s+((?:as|os|a|o|minhas?|meus?)\s+[a-zà-úç]+(?:\s+[a-zà-úç]+)?)\s*$/i.exec(d);
  if(m && R_GENTE.test(m[1])){ d = d.slice(0, m.index).replace(/[,\s]+$/, ""); var quem = m[1].replace(/^minhas\s/i, "as suas ").replace(/^minha\s/i, "a sua ").replace(/^meus\s/i, "os seus ").replace(/^meu\s/i, "o seu ").replace(/\bminha\b/i, "sua").replace(/\bmeu\b/i, "seu");
    cv = "Chama " + quem + " e marca esse momento, nem que seja por uma mensagem."; }
  return (h === "animada" ? "Você está animada: hoje é dia de " : "Hoje é dia de ") + d + ". " + cv; }
function textoCerteza(oque, h, frase, dez){
  if(!oque || String(oque).trim().length < 3 || ROTULO_TECNICO.test(String(oque).trim())){   /* 11/12 · erro F7: nunca molde pela metade */
    var F0 = null; try{ F0 = fios().dez; }catch(x){}
    if(F0 && F0.rotulo && !ROTULO_TECNICO.test(F0.rotulo)){ oque = F0.rotulo; dez = true; }
    else return h === "cansada" ? "Hoje eu separei uma coisa pequena: dois minutinhos só seus, com um café ou uma música de que você gosta."
      : "Hoje eu separei um momento só seu: escolha uma coisa que te faz bem e dê a ela dez minutinhos, sem pressa."; }
  var x = String(oque || "").charAt(0).toLowerCase() + String(oque || "").slice(1);
  if(dez){ var F1 = null; try{ F1 = fios().dez; }catch(x2){} var q = F1 && F1.quando && x.indexOf(" · ") < 0 ? " · " + F1.quando : "";
    var dx = naVoce((x + q).replace(/\s*·\s*/g, ", ")).replace(/[.!…\s]+$/, "");
    var ini0 = "Você me disse que o seu 10 é " + dx + ".";
    if(h === "cansada") return ini0 + " Hoje, dois minutinhos disso, nem que seja lembrando, já bastam.";
    var cv = convite6(dx, h);   /* 11/12 · rodada 2 (Elias 1-2, Nizan): junta o 10 com o que a F6 confirmou e dá um convite concreto */
    if(cv) return cv;   /* rejogo item 5: no máximo 2 frases curtas */
    if(h === "animada") return ini0 + " Hoje, que tal viver isso com alguém?";
    return ini0 + " Hoje tem um momento pra isso."; }
  var ini = frase ? "Você me contou: “" + String(frase).replace(/[.!…\s]+$/, "") + "”." : "Você me contou que ama " + x + ".";
  if(h === "cansada") return ini + (cabeHoje(oque) ? " Hoje, dois minutinhos disso já bastam." : " Hoje, sem sair de casa: dois minutinhos lembrando de um momento assim.");   /* 10/12 · item 10 */
  if(h === "animada") return ini + " Hoje, que tal viver isso com alguém?";
  return ini + " Hoje tem um momento pra isso."; }
var R_GENTE = /(algu[eé]m|amig[ao]|junt[ao]s?\b|com gente|fam[ií]lia|filh[ao]|net[ao]s?\b|vizinh|marido|irm[aã]|\bm[aã]e\b|\bpai\b|lig(ue|ar) para|cham(e|ar)\b|convid|conversa|abra[cç]o)/i;
var R_CURTA = /([1-5] minut|dois minut|tr[eê]s minut|minutinho|um instante|respir)/i;
var R_FORA = /(\brua\b|praia|orla|parque|pra[cç]a|caminh|passeio|feira|\bmar\b|areia|trilha|sair de casa)/i;
function jeitoDe(g){ var t = String((g && g.texto) || ""); return R_GENTE.test(t) ? "gente" : (R_FORA.test(t) || (g && g.fora)) ? "fora" : "casa"; }
/* --- Íris 7 + Elias E1.5: nunca o mesmo tema em dias seguidos; nada repetido em 14 dias --- */
var COMUM = { casa:1, vida:1, gente:1, tempo:1, lugar:1, nada:1, dias:1, cada:1, isso:1, voce:1, sabe:1, gosta:1, ama:1, viver:1, conta:1, contou:1 };
function raizes(t){ return palavrasF(t).filter(function(w){ return w.length >= 4 && !FRACA[w] && !COMUM[w]; }).map(raizF); }
function vistasOntem(s){ var o = s.dias[soma(hoje(s), -1)] || {}; return ((o.rei || {}).sugestoes || []).slice(0, o.abertas || 0); }
function repete(g, V){ var r = raizes(g.texto);
  return V.some(function(v){ if(g.tema && v.tema && g.tema === v.tema) return true; if(g.sinal && v.sinal && g.sinal === v.sinal) return true;
    var rv = raizes(v.texto); return r.some(function(x){ return rv.indexOf(x) >= 0; }); }); }
/* --- Elias E1.4: "se serve para qualquer uma, não serve para ela" --- */
function pessoal(g, R){ if(g.certeza || (g.origem && g.origem.length)) return true; var r = raizes(g.texto); return r.some(function(x){ return R[x]; }); }
/* --- Íris 3: o que ela põe hoje melhora amanhã (a nota da noite guia por dentro; a frase nunca cita a nota) --- */
function jeitosDeOntem(s){ var o = soma(hoje(s), -1), J = {};
  (s.historico || []).forEach(function(h){ if(h.quando !== o || h.nota == null) return; var j = jeitoDe(h); J[j] = Math.max(J[j] == null ? -1 : J[j], h.nota); }); return J; }
/* 10/12 · correções do time, item 10: a carta não junta dois momentos diferentes do dia ("cuidando de alguém… antes de levantar da cama") */
var MOMENTOS = [/(antes de levantar|ao acordar|logo que acordar|na cama|antes de sair da cama)/i, /(no caf[eé] da manh[aã]|tomando caf[eé]|na hora do caf[eé])/i, /(no [oô]nibus|na condu[cç][aã]o|no caminho)/i,
  /(lavando a lou[cç]a|na lou[cç]a)/i, /(cozinhando|enquanto cozinha|no fog[aã]o)/i, /(cuidando de|enquanto cuida)/i, /(novela|s[eé]rie)/i, /(regando|regar as plantas|rega as plantas)/i,
  /(no mercado|na feira)/i, /(na igreja|na missa|no culto)/i, /(no trabalho|no servi[cç]o)/i, /(antes de dormir|ao deitar|hora de deitar|antes de pegar no sono)/i];
function impossivel(g){ var t = String((g && g.texto) || ""), n = 0; MOMENTOS.forEach(function(r){ if(r.test(t)) n++; }); return n >= 2; }
function arruma(L, s){ L = (L || []).filter(function(g){ return g && (g.certeza || !impossivel(g)); }); if(L.length < 2) return L;
  var d = dia(s), hm = humor(d), V = vistasOntem(s), h14 = soma(hoje(s), -14), J = jeitosDeOntem(s), R = {};
  try{ sinais(s).slice(0, 12).forEach(function(m){ raizes(m.o_que).forEach(function(x){ R[x] = 1; }); }); }catch(x){}
  var ja = {}; (s.historico || []).forEach(function(h){ if(h.quando >= h14 && h.quando < hoje(s)){ ja[h.id] = 1; ja[chaveS(h.texto)] = 1; } });
  var nota = L.map(function(g, i){ var p = i;
    if(!g.certeza && (ja[g.id] || ja[chaveS(g.texto)])) p += 1000;
    if(repete(g, V)) p += 200;
    if(!pessoal(g, R)) p += 60;
    var j = jeitoDe(g), curta = R_CURTA.test(String(g.texto || ""));
    if(hm === "cansada"){ if(curta) p -= 12; if(j === "fora" || j === "gente") p += 12; if(!cabeHoje(g.texto) && !g.certeza) p += 300; }   /* item 10: o que não cabe num dia cansado vai para o fim */
    if(hm === "animada" && j === "gente") p -= 12;
    if(!g.certeza && !cabeNaHora(g.texto)) p += 300;   /* 17/12 · Sala da Yara: de noite, o que só existe de dia vai para o fim */
    if(J[j] != null){ if(J[j] >= 8) p -= 6; else if(J[j] <= 4) p += 6; }
    return { g:g, p:p }; });
  nota.sort(function(a, b){ return a.p - b.p; });
  var bom = null; Object.keys(J).forEach(function(k){ if(J[k] >= 8 && (bom == null || J[k] > J[bom])) bom = k; });
  return nota.map(function(x){ var g = x.g; if(bom && !g.certeza && jeitoDe(g) === bom && !x.marcou){ g = Object.assign({}, g, { investe:bom }); bom = null; } return g; }); }
var INVESTE = { gente:"Hoje eu guardei outra coisa com gente junto.", fora:"Hoje eu guardei outra coisa ao ar livre.", casa:"Hoje eu guardei outra coisa pra fazer em casa." };
/* --- Íris 5 (7.3 do Vicente): uma de manhã + uma guardada; acabou o dia, acabou --- */
var GUARDADA = "Guardei mais uma pra tarde.";
var DEITAR = /(antes de dormir|antes de deitar|hora de deitar|ao deitar|na cama|antes de pegar no sono)/i;
/* 10/12 · correções do time, item 4: a saudação e o nome da parte do dia seguem a HORA REAL do celular (antes: "Manhã" fixo + "Boa noite") */
function horaReal(){ return new Date().getHours(); }
function periodo(){ var h = horaReal(); return h >= 5 && h < 12 ? "Manhã" : h >= 12 && h < 18 ? "Tarde" : "Noite"; }
function saudacao(){ var h = horaReal(); return h >= 5 && h < 12 ? "Bom dia!" : h >= 12 && h < 18 ? "Boa tarde!" : "Boa noite!"; }
/* 23/12 · Vera (Duda e Yara 7): o botão "Começar o meu dia" não leva mais a um "Boa noite!". À noite, quem tocou em "Começar o meu dia" (Luzia e Duda) recebe "Oi!"; na Yara o botão já diz "Seguir para a minha noite". */
function saudacaoComeco(){ var sd = saudacao(); return (sd === "Boa noite!" && f9Comeca() === "Começar o meu dia") ? "Oi!" : sd; }
function horaAgora(){ var t = Date.now(); try{ t = LIB.agora(); }catch(x){} return new Date(t).getHours(); }
function livres(d){ var n = 1 + (d.volta ? 1 : 0), h = horaAgora(); return (h >= 12 || h < 5) ? 99 : n; }
/* =====================================================================
   17/12 · SALA DA YARA (escolha 1 do Daniel, cadeado aberto só para isto): a F7 da Yara errava a hora e esquecia as pessoas dela.
   (Ester, Vicente e Vera, 14/12: "hoje à tarde" de noite; as amigas, a mãe e os netos que ela escreveu não apareciam.)
   1) HORA CERTA: a frase da surpresa segue a hora do celular NA HORA EM QUE ELA ABRE (a surpresa nasce de manhã e pode ser aberta de noite).
      O que já passou hoje ("hoje à tarde" às 21h, "ao acordar" às 15h, "no almoço" de noite) vira a parte do dia de agora.
      O que só existe de dia (pôr do sol, tomar sol) não é escolhido de noite; se já estava guardado, vira "Amanhã, …".
   2) AS PESSOAS DELA: quem ela escreveu antes no jogo (as frases dela, que ficam só no celular, e as escolhas das listas: "com as amigas")
      entra em pelo menos uma surpresa do dia: primeiro troca o "alguém" de uma surpresa pela pessoa dela; se não há "alguém",
      a última surpresa (nunca a certeza) vira um convite com essa pessoa. Com uma surpresa só, a certeza ganha uma frase curta com ela.
      Pessoa que aparece junto de perda ou briga ("minha mãe faleceu", "saudade") nunca é citada.
   Só o app da Yara (sem window.AMBIENTE). Luzia e Duda não mudam.
   ===================================================================== */
function soYara(){ return !window.AMBIENTE; }
function parteDia(h){ return h >= 5 && h < 12 ? "manha" : h >= 12 && h < 18 ? "tarde" : "noite"; }
/* palavra inteira com acento (o \b do JavaScript não enxerga "ã" nem "à") */
var LETRA = "A-Za-z0-9\u00C0-\u00FF";
function palavra(nucleo, fl){ return new RegExp("(^|[^" + LETRA + "])(" + nucleo + ")(?![" + LETRA + "])", fl || "i"); }
var HORA_TROCA = [
  /* [o que a frase diz, de que parte do dia é, como fica de tarde, como fica de noite] */
  ["(?:hoje\\s+)?(?:de|pela|nesta|esta|essa|nessa)\\s+manh[aã]|hoje\\s+cedo|logo\\s+cedo", "manha", "hoje à tarde", "hoje à noite"],
  ["ao\\s+acordar|logo\\s+que\\s+acordar|assim\\s+que\\s+acordar|antes\\s+de\\s+levantar|antes\\s+de\\s+sair\\s+da\\s+cama", "manha", "agora à tarde", "antes de dormir"],
  ["caf[eé]\\s+da\\s+manh[aã]", "manha", "café da tarde", "lanche da noite"],
  ["caf[eé]\\s+de\\s+hoje", "manha", "café da tarde", "chá antes de dormir"],   /* 22/12 · 6 testadores: "café de hoje" às 21h */
  ["(?:no\\s+)?fim\\s+da\\s+tarde", "tarde", null, "hoje à noite"],
  ["(?:hoje\\s+)?(?:[àa]|de|nesta|esta|essa|nessa|pela)\\s+tarde(?!\\s+(?:toda|inteira))", "tarde", null, "hoje à noite"],
  ["(?:na\\s+hora\\s+do|no)\\s+almo[cç]o", "tarde", null, "no jantar"],
  ["depois\\s+do\\s+almo[cç]o", "tarde", null, "depois do jantar"],
  ["antes\\s+do\\s+almo[cç]o", "tarde", null, "antes do jantar"],
  ["bom\\s+dia", "manha", "boa tarde", "boa noite"]
].map(function(x){ return [palavra(x[0], "gi"), x[1], x[2], x[3]]; });
var SO_DE_DIA = /(p[oô]r\s+do\s+sol|tomar\s+(?:um\s+)?sol|ao\s+sol\b|sol\s+da\s+manh|luz\s+do\s+dia|passarinhos\s+de\s+manh)/i;
var COMECA_HORA = /^(?:amanh[aã]|hoje|agora|de\s+noite|[àa]\s+noite|antes\s+de\s+dormir)(?![A-Za-z\u00C0-\u00FF])/i;
function maiuscula(t){ return t.charAt(0).toUpperCase() + t.slice(1); }
function noiteFunda(h){ return h >= 19 || h < 5; }
/* a frase do jeito que ela vê AGORA (o que ficou guardado não muda) */
function naHora(t, h){ t = String(t == null ? "" : t); if(!t) return t;   /* 22/12 · 6 testadores (D): vale nos 3 apps (antes só na Yara) */
  var hh = h == null ? horaAgora() : h, p = parteDia(hh); if(p === "manha") return t;
  if(noiteFunda(hh) && SO_DE_DIA.test(t)){   /* pôr do sol, sol: de noite não dá; vira amanhã (sem "hoje" no meio) */
    if(/^hoje(?![A-Za-z\u00C0-\u00FF])/i.test(t)) return "Amanhã" + t.slice(4).replace(palavra("hoje", "gi"), "$1").replace(/\s{2,}/g, " ");   /* 17/12 · "Hoje é dia de passarinhos de manhã" às 21h */
    if(COMECA_HORA.test(t)) return t;
    return "Amanhã, " + t.replace(palavra("hoje", "gi"), "$1").replace(/\s{2,}/g, " ").replace(/^\s*,?\s*/, "").replace(/^./, function(c){ return c.toLowerCase(); }); }
  HORA_TROCA.forEach(function(x){ var novo = p === "tarde" ? x[2] : x[3]; if(!novo) return;
    t = t.replace(x[0], function(m, pre, nucleo, pos){ var ini = pos + pre.length;
      if(/amanh[aã]\s*$/i.test(t.slice(Math.max(0, ini - 9), ini))) return m;   /* "amanhã à tarde" ainda vai acontecer */
      return pre + (ini === 0 || /[.!?…]\s*$/.test(t.slice(0, ini)) ? maiuscula(novo) : novo); }); });
  t = t.replace(/hoje à noite,?\s+hoje à noite/gi, "hoje à noite").replace(/(hoje à (?:noite|tarde)),?\s+hoje(?![A-Za-z\u00C0-\u00FF])/gi, "$1");
  /* 17/12 · 2ª volta: "Hoje é dia de passarinhos hoje à tarde" (Vera). Com "hoje" duas vezes, o segundo sai: "… à tarde". */
  var HJ = palavra("hoje", "gi"), n = (t.match(HJ) || []).length;
  if(n > 1){ var visto = 0; t = t.replace(HJ, function(m, pre){ visto++; return visto === 1 ? m : pre; })
    .replace(/\s{2,}/g, " ").replace(/\s+([,.!?])/g, "$1"); }
  return t; }
/* 22/12 · Vera (Luzia 7.4): às 17h veio "no caminho da faculdade". Na Luzia, se a frase cita um momento do dia que já passou, ela começa com "Para amanhã:" (o texto da IA não muda) */
var LZ_PASSOU = [[/caf[eé] da manh[aã]|de manh[aã]|ao acordar|logo cedo|no caminho da faculdade|caminho da faculdade|a caminho da aula|caminho do trabalho|antes da aula/i, 12],
  [/\bno almo[cç]o\b|hora do almo[cç]o|depois do almo[cç]o/i, 15], [/à tarde|fim da tarde|p[oô]r do sol/i, 19]];
function verLuzia(t){ if(!t || /^\s*(para amanh[aã]|amanh[aã])/i.test(t)) return t; var h = horaAgora();
  return LZ_PASSOU.some(function(x){ return x[0].test(t) && h >= x[1]; }) ? "Para amanhã: " + t.charAt(0).toLowerCase() + t.slice(1) : t; }
function ver(g){ var t = naHora(g && g.texto); return window.AMBIENTE === "luzia" ? verLuzia(t) : t; }
window.F7_NA_HORA = naHora;   /* para o teste: F7_NA_HORA("Hoje à tarde, …", 21) */
/* o que só existe de dia não é escolhido quando ela vai abrir de noite */
function cabeNaHora(t){ return !(noiteFunda(horaAgora()) && SO_DE_DIA.test(String(t || ""))); }

/* ---------- as pessoas dela ---------- */
var PESSOAS = [
  ["mae", "m[aã]e|mam[aã]e|mainha", "a sua mãe"], ["pai", "pai|papai|painho", "o seu pai"],
  ["netas", "netas", "as suas netas"], ["netos", "netos", "os seus netos"], ["neta", "neta", "a sua neta"], ["neto", "neto", "o seu neto"],
  ["filhas", "filhas", "as suas filhas"], ["filhos", "filhos", "os seus filhos"], ["filha", "filha", "a sua filha"], ["filho", "filho", "o seu filho"],
  ["amigas", "amigas", "as suas amigas"], ["amiga", "amiga", "a sua amiga"], ["amigos", "amigos", "os seus amigos"], ["amigo", "amigo", "o seu amigo"],
  ["marido", "marido|esposo|companheiro|namorado", "o seu marido"], ["esposa", "esposa|companheira|namorada", "a sua companheira"],
  ["irmas", "irm[aã]s", "as suas irmãs"], ["irma", "irm[aã]", "a sua irmã"], ["irmaos", "irm[aã]os", "os seus irmãos"], ["irmao", "irm[aã]o", "o seu irmão"],
  ["sobrinhos", "sobrinh[oa]s?", "os seus sobrinhos"], ["afilhados", "afilhad[oa]s?", "os seus afilhados"],
  ["comadre", "comadres?", "a sua comadre"], ["vizinha", "vizinh[oa]s?", "a sua vizinha"], ["primos", "prim[oa]s?", "os seus primos"],
  ["familia", "fam[ií]lia", "a sua família"]
].map(function(p){ return { chave:p[0], re:palavra(p[1]), quem:p[2] }; });
var DENTRO = { amiga:"amigas", neto:"netos", neta:"netas", filho:"filhos", filha:"filhas", irma:"irmas", irmao:"irmaos", amigo:"amigos" };
/* perda, briga ou distância: aí a pessoa nunca entra numa surpresa */
var DOI = /(falec|morreu|morte|perdi|perda|saudade|luto|partiu|se foi|briga|brigad|n[aã]o fal(o|a) mais|separ|longe|doente|hospital|n[aã]o tenho|barulh|m[uú]sica alta|reclam|incomod|chat[oa]|fofoc)/i;
/* 22/12 · 6 testadores (D): a vizinha vinha de uma frase da régua ("Ouvir a música alta do vizinho tarde da noite") e virava "a sua vizinha" para todo mundo.
   Vizinha, comadre e primos só entram quando ELA escreveu; o que é incômodo (barulho, reclamação) nunca vira pessoa dela. */
var SO_ESCRITO = { vizinha:1, comadre:1, primos:1 };
function pessoasDela(){ var L = [], vistos = {}, fora = {};
  function poe(t, de){ t = String(t || ""); if(!t) return; var doi = DOI.test(t);
    PESSOAS.forEach(function(p){ if(!p.re.test(t)) return; if(doi){ fora[p.chave] = 1; return; } if(SO_ESCRITO[p.chave] && !/escreveu/.test(de)) return;
      if(vistos[p.chave] || (DENTRO[p.chave] && vistos[DENTRO[p.chave]])) return;
      vistos[p.chave] = 1; L.push({ chave:p.chave, quem:p.quem, re:p.re, de:de }); }); }
  try{ (FICHA.frases.lista() || []).slice(0, 120).forEach(function(fr){ if(fr && fr.texto) poe(fr.texto, "Fase " + (fr.fase || "?") + " · você escreveu"); }); }catch(x){}
  try{ var F = fios(); if(F.dez && F.dez.porque) poe(F.dez.porque, "Fase 3 · o seu 10"); if(F.dez && F.dez.rotulo) poe(F.dez.rotulo, "Fase 3 · o seu 10"); }catch(x){}
  try{ var f = FICHA.carrega(); Object.keys(f.gavetas || {}).forEach(function(g){ if(g === "naos" || g === "correcoes") return;
    (f.gavetas[g] || []).forEach(function(p){ if(p && !/demo|teste/i.test(String(p.id) + " " + String(p.fonte || ""))){ poe(p.rotulo, "você escolheu"); poe(p.item, "você escolheu"); } }); }); }catch(x){}
  try{ var t = tesouro() || {}, T = window.TESOURO_NOMES || {}; (t.amaSempre || []).concat((t.amaJa || []).map(function(id){ return T[id] || id; })).forEach(function(n){ poe(n, "Fase 1 · tesouro"); }); }catch(x){}
  L = L.filter(function(p){ return !fora[p.chave]; });
  return L.filter(function(p){ return p.chave !== "familia"; }).concat(L.filter(function(p){ return p.chave === "familia"; })); }
window.F7_PESSOAS = function(){ return pessoasDela().map(function(p){ return { quem:p.quem, de:p.de }; }); };
function citaPessoa(t, P){ t = String(t || ""); return P.some(function(p){ return p.re.test(t); }); }
/* 22/12 · 6 testadores (T): "alguém que você ainda não conhece" não vira "as suas amigas" */
var ALGUEM = palavra("algu[eé]m\\s+(?:mais\\s+(?:velh|nov)[oa]s?|que\\s+voc[eê]\\s+(?:ama|gosta)|querid[oa]|especial|de\\s+quem\\s+voc[eê]\\s+gosta|da\\s+fam[ií]lia)|algu[eé]m(?!\\s+(?:que\\s+(?:voc[eê]\\s+)?(?:ainda\\s+)?n[aã]o|nov[oa]|diferente|desconhecid|de\\s+fora))|quem\\s+voc[eê]\\s+(?:ama|gosta)");
function poePessoa(t, quem){ t = String(t || "").replace(ALGUEM, "$1" + quem);
  return t.replace(/\bde (a|o|as|os) (sua|seu|suas|seus) /gi, function(m, a){ return "d" + a.toLowerCase() + " " + m.split(" ")[2] + " "; })
    .replace(/\bem (a|o|as|os) (sua|seu|suas|seus) /gi, function(m, a){ return "n" + a.toLowerCase() + " " + m.split(" ")[2] + " "; })
    .replace(/(^|[^A-Za-z\u00C0-\u00FF])a a (sua|suas) /g, "$1à $2 "); }
var CONVITE_PESSOA = [
  "Manda uma mensagem para {quem} contando uma coisa boa do seu dia.",
  "Liga para {quem} só para ouvir a voz, uns cinco minutinhos, sem assunto marcado.",
  "Escolhe uma foto com {quem} e manda junto com um recado curto.",
  "Combina um café com {quem}, nem que seja rapidinho, nesta semana."
];
/* 22/12 · 6 testadores (D): o convite saía igual para todo mundo no mesmo dia (só dependia do dia e da pessoa). Agora cada celular tem o seu sorteio. */
function salF7(){ try{ var v = localStorage.getItem("7e_f7_sal"); if(!v){ v = Math.random().toString(36).slice(2, 10); localStorage.setItem("7e_f7_sal", v); } return v; }catch(x){ return ""; } }
function convitePessoa(p, d){ return CONVITE_PESSOA[hashT(d + p.chave + salF7()) % CONVITE_PESSOA.length].replace("{quem}", p.quem); }
/* garante que pelo menos uma surpresa do dia fala de uma pessoa dela (gira a pessoa: não repete a de ontem)
   17/12 · 2ª volta (Vera, Vicente, Ester): "família" sozinha (a do botão "família reunida") contava como pessoa e a mãe, os netos e a irmã
   que ela ESCREVEU na Fase 3 nunca entravam. Agora a pessoa do dia é uma pessoa de verdade (mãe, netos, irmã, amigas…), primeiro a que ela
   escreveu; "família" só vale quando não há nenhuma outra. Uma surpresa que já fala de outra pessoa dela não é trocada. */
function comPessoas(r, s){ if(!r || !soYara()) return r; var L = (r.sugestoes || []).slice(); if(!L.length) return r;
  var P = pessoasDela(), esp = P.filter(function(x){ return x.chave !== "familia"; }), Q = esp.length ? esp : P; if(!Q.length) return r;
  var ontem = (s.dias[soma(hoje(s), -1)] || {}).pessoa, d = hoje(s);
  var fila = Q.filter(function(x){ return x.chave !== ontem; }).concat(Q.filter(function(x){ return x.chave === ontem; }));
  function cita(g, x){ return x.re.test(String(g.texto || "")); }
  function protegida(g){ return esp.some(function(x){ return cita(g, x); }); }
  var alvo = L.length >= 3 ? 2 : 1, ja = fila.filter(function(x){ return L.some(function(g){ return cita(g, x); }); }), feitas = ja.length, pessoa = ja.length ? ja[0].chave : null, convites = 0;
  function insere(p){ var orig = [{ texto:"Pessoas · " + p.quem.replace(/^(a|o|as|os) (sua|seu|suas|seus) /, "") + " · " + p.de }];
    function marca(g, txt){ return Object.assign({}, g, { texto:txt, id:idDe(txt), pessoa:p.chave, origem:orig.concat(g.origem || []) }); }
    /* 1) troca o "alguém" de uma surpresa (da última para a primeira; a certeza por último) pela pessoa dela */
    var ordem = L.map(function(g, i){ return i; }).sort(function(a, b){ return ((L[a].certeza ? 1 : 0) - (L[b].certeza ? 1 : 0)) || (b - a); });
    for(var k = 0; k < ordem.length; k++){ var i = ordem[k], g = L[i]; if(!protegida(g) && ALGUEM.test(String(g.texto || ""))){ L[i] = marca(g, poePessoa(g.texto, p.quem)); return true; } }
    /* 2) a última que não é a certeza (e não fala de outra pessoa dela) vira um convite com a pessoa dela (no máximo uma por dia: as outras surpresas ficam) */
    for(var m = L.length - 1; m >= 0 && !convites; m--){ if(!L[m].certeza && !protegida(L[m])){ convites++;
      L[m] = marca(Object.assign({}, L[m], { tipo:"pessoa", tema:"pessoas", sinal:null, foto:null, fotoV:null, fotoComo:null }), convitePessoa(p, d)); return true; } }
    /* 3) a certeza ganha uma frase curta com a pessoa (se ela ainda não fala de outra pessoa dela) */
    var c = 0; for(var q = 0; q < L.length; q++){ if(L[q].certeza){ c = q; break; } } if(protegida(L[c])) return false;
    var t0 = String(L[c].texto || "").replace(/\s+$/, ""); if(t0.length > 150) return false; L[c] = marca(L[c], t0 + " Se der, conta para " + p.quem + " como foi."); return true; }
  for(var f = 0; f < fila.length && feitas < alvo; f++){ var p = fila[f]; if(L.some(function(g){ return cita(g, p); })) continue;
    if(!insere(p)) break; feitas++; if(!pessoa) pessoa = p.chave; }
  r.sugestoes = L; if(pessoa) r.pessoa = pessoa; return r; }
window.F7_COM_PESSOAS_TESTE = function(textos){ var r = { sugestoes:textos.map(function(t, i){ return { id:"t" + i, texto:t, certeza:i === 0 }; }) }; return comPessoas(r, ler()).sugestoes.map(function(g){ return g.texto; }); };
/* --- Íris 6: sem culpa quando falta (teto: "guardei duas", mesmo depois de 10 dias) --- */
function faltou(s){ var h = hoje(s), ult = null;
  Object.keys(s.dias).forEach(function(k){ var x = s.dias[k]; if(k < h && x && (x.manha || x.abertas) && (!ult || k > ult)) ult = k; });
  if(!ult) return 0; return Math.round((new Date(h + "T12:00:00") - new Date(ult + "T12:00:00")) / 864e5) - 1; }
/* a frase antes de cada presente: a pista de ontem (Íris 1), a volta sem culpa (Íris 6), o investimento (Íris 3) */
function fraseAbre(s, d, g, ab){
  if(ab === 0 && d.volta && ((d.rei || {}).sugestoes || []).length >= 2) return "Que bom te ver. Guardei duas pra você.";
  if(ab === 0 && s.promessa && s.promessa.dia === hoje(s)) return "A pista era " + s.promessa.pista + ". Venho guardando isto pra você…";
  if(g.investe && INVESTE[g.investe]) return INVESTE[g.investe];
  return fraseGuardei(hoje(s), ab, g.dourada); }
/* --- Íris 1: a promessa de amanhã, com uma pista de uma palavra (um sentido) --- */
var PISTA = { olfato:["cheiro","Seu embrulho de hoje tem cheiro de manhã."], audicao:["som","Seu embrulho de hoje tem um som guardado."], paladar:["sabor","Seu embrulho de hoje tem sabor."],
  visao:["cor","Seu embrulho de hoje tem cor."], tato:["toque","Seu embrulho de hoje cabe na palma da mão."], corpo:["movimento","Seu embrulho de hoje tem movimento."], equilibrio:["calma","Seu embrulho de hoje tem calma."] };
function sentidoDe(oque){ var k = chaveS(oque), sid = null;
  try{ var f = FICHA.carrega(); Object.keys(f.gavetas || {}).some(function(gv){ return (f.gavetas[gv] || []).some(function(p){ if(p && chaveS(p.rotulo) === k && p.pecas && (p.pecas.sentidos || [])[0]){ sid = p.pecas.sentidos[0]; return true; } return false; }); }); }catch(x){}
  if(!sid) try{ sid = (FICHA.pecasDe(oque).sentidos || [])[0] || null; }catch(x){}
  return sid; }
function promete(s, d){ var L = []; try{ L = sinais(s); }catch(x){} if(!L.length) return null;
  /* 10/12 · item 16: a pista sai da carta de AMANHÃ: nada do tema de hoje (a certeza de hoje e as cartas que ela abriu hoje); amanhã a certeza honra a chave guardada */
  var V = ((d.rei || {}).sugestoes || []).slice(0, d.abertas || 0), m = semRepetir(L, d.certeza, V)[0];
  var p = PISTA[sentidoDe(m.o_que)] || ["manhã","Seu embrulho de hoje está esperando você."];
  var am = soma(hoje(s), 1); s.promessa = { dia:am, pista:p[0], chave:m.chave, o_que:m.o_que }; grava(s);
  /* Íris 2 (Vicente muda): o aviso único só para quem ligou o aviso; nunca mais de 1 por dia (o service worker conta) */
  try{ var v = js("7e_volta"); if(v && v.aviso && v.aviso.estado === "aceito" && navigator.serviceWorker && !s.pulo){ var dt = new Date(am + "T12:00:00");
    navigator.serviceWorker.ready.then(function(reg){ if(reg.active) reg.active.postMessage({ tipo:"7e-pista", dia:dt.getFullYear() + "-" + (dt.getMonth() + 1) + "-" + dt.getDate(), texto:p[1] }); }).catch(function(){}); } }catch(x){}
  return s.promessa; }
/* --- Elias E2.4/E2.5: "Acertei?" com 1 toque; resposta leve; 2 "Não" no mesmo tema viram pista negativa (ajuste do Vicente) --- */
var ACERTEI = { sim:"Que bom.", meio:"Anotado.", nao:"Anotado. Amanhã eu acerto mais." };
function acerteiHtml(g, rr, i){
  if(rr.acertou) return '<p class="f7e-acertou">' + (rr.acertou === "sim" && window.AMBIENTE === "luzia" ? "Que bom, acertei!" : ACERTEI[rr.acertou]) + '</p>';   /* 22/12 · Luzia 7.5 */
  return '<div class="f7e-acertei"><b>Acertei?</b><div class="f7e-ops"><button type="button" onclick="f7eAcertei(' + i + ',\'sim\')">Sim</button><button type="button" onclick="f7eAcertei(' + i + ',\'meio\')">Mais ou menos</button><button type="button" onclick="f7eAcertei(' + i + ',\'nao\')">Não</button></div></div>'; }
function temaDe(g){ return g.sinal ? "s:" + g.sinal : g.tema ? "t:" + g.tema : "r:" + (raizes(g.texto)[0] || g.id); }
window.f7eAcertei = function(i, v){ tq(); var x = registra(i, { acertou:v, temaA:temaDe(dia(ler()).rei.sugestoes[i]) });
  if(v === "nao"){ var t = temaDe(x.g), n = x.s.historico.filter(function(h){ return h.acertou === "nao" && h.temaA === t; }).length;
    if(n >= 2) try{ FICHA.nao(7, { id:"f7:acertei-nao:" + t, tipo:"pista-negativa", itens:[x.g.texto], rotulos:[x.g.texto], rotulo:x.g.texto, pecas:{ sentidos:x.g.sentido ? [x.g.sentido] : [] }, forca:"forte" }); }catch(z){} }
  /* 13/12 · teste Daniel (item 1): responder o "Acertei?" redesenhava a tela e a mesma carta aparecia de novo. Agora só a resposta troca, no lugar */
  try{ var dd = dia(ler()), pa = document.querySelector("#palco .cena:not(.sai) .f7e-acertei"); if(pa && dd.vendo === i){ pa.outerHTML = acerteiHtml(x.g, (dd.resp || {})[x.g.id] || {}, i); return; } }catch(z){}
  volta(); };
/* --- Elias E2.3: a carta vira um cartão bonito para ela mandar no WhatsApp, se quiser --- */
function cartaImagem(g){ return new Promise(function(ok){ var W = 1080, H = 1350, c = document.createElement("canvas"); c.width = W; c.height = H; var x = c.getContext("2d");
  function car(src){ return new Promise(function(r){ var im = new Image(); im.onload = function(){ r(im); }; im.onerror = function(){ r(null); }; im.src = src; }); }
  function rr(px, py, w, h, r){ x.beginPath(); x.moveTo(px + r, py); x.arcTo(px + w, py, px + w, py + h, r); x.arcTo(px + w, py + h, px, py + h, r); x.arcTo(px, py + h, px, py, r); x.arcTo(px, py, px + w, py, r); x.closePath(); }
  Promise.all([car(fotoDe(g)), car(mandala()), document.fonts && document.fonts.ready ? document.fonts.ready.catch(function(){}) : null]).then(function(a){
    var gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#111B3D"); gr.addColorStop(1, "#0A1128"); x.fillStyle = gr; x.fillRect(0, 0, W, H);
    x.fillStyle = "#F4ECDC"; rr(70, 70, W - 140, H - 140, 44); x.fill(); x.lineWidth = 4; x.strokeStyle = "#c9a24a"; rr(92, 92, W - 184, H - 184, 34); x.stroke();
    var fx0 = 120, fy0 = 120, fw = W - 240, fh = 640;
    if(a[0]){ x.save(); rr(fx0, fy0, fw, fh, 26); x.clip(); var im = a[0], k = Math.max(fw / im.width, fh / im.height), iw = im.width * k, ih = im.height * k; x.drawImage(im, fx0 + (fw - iw) / 2, fy0 + (fh - ih) / 2, iw, ih); x.restore(); }
    x.fillStyle = "#1b2340"; x.textAlign = "center"; var tam = String(ver(g)).length > 110 ? 46 : 54; x.font = "600 " + tam + "px Fraunces, Georgia, serif";
    var pal = String(ver(g)).split(/\s+/), linhas = [], ln = "";
    pal.forEach(function(w){ var t = ln ? ln + " " + w : w; if(x.measureText(t).width > W - 300 && ln){ linhas.push(ln); ln = w; } else ln = t; }); if(ln) linhas.push(ln);
    linhas = linhas.slice(0, 6); var y0 = 840, lh = tam * 1.28; linhas.forEach(function(t, j){ x.fillText(t, W / 2, y0 + j * lh); });
    if(a[1]){ x.save(); x.beginPath(); x.arc(W / 2, H - 175, 46, 0, Math.PI * 2); x.clip(); x.drawImage(a[1], W / 2 - 46, H - 221, 92, 92); x.restore(); }
    x.fillStyle = "#5a4a20"; x.font = "700 30px Manrope, system-ui, sans-serif"; x.fillText("7entidos", W / 2, H - 100);
    c.toBlob(function(b){ ok(b); }, "image/png"); }); }); }
window.f7eManda = function(i){ tq(); var g = (dia(ler()).rei || {}).sugestoes[i]; if(!g || !window.cartaoMostra) return;
  try{ registra(i, { mandou:(((dia(ler()).resp || {})[g.id] || {}).mandou || 0) + 1 }); }catch(x){}
  window.cartaoMostra({ titulo:"A sua carta", gerar:function(){ return cartaImagem(g); }, nome:"carta-7entidos.png", tipo:"image/png",
    texto:"Olha a carta que o 7entidos guardou pra mim. https://7entidos.com.br/baixar?utm_source=whatsapp&utm_medium=mensagem&utm_campaign=fase7_carta" }); };
/* 10/12 · hackathon F7, conflito 2: a versão "para a amiga" (sem a frase pessoal dela); a carta de verdade fica no celular dela */
window.f7eMandaAmiga = function(i){ tq(); var g = (dia(ler()).rei || {}).sugestoes[i]; if(!g || !window.cartaoMostra) return;
  try{ registra(i, { mandouAmiga:(((dia(ler()).resp || {})[g.id] || {}).mandouAmiga || 0) + 1 }); }catch(x){}
  window.cartaoMostra({ titulo:"Para a amiga (a sua carta fica no seu celular)", gerar:function(){ return cartaImagem(Object.assign({}, g, { texto:"Hoje eu tirei um tempo só meu." })); }, nome:"7entidos-para-a-amiga.png", tipo:"image/png",
    texto:"Achei um app que me faz parar um pouco e sentir o dia. Baixe também: https://7entidos.com.br/baixar?utm_source=whatsapp&utm_medium=mensagem&utm_campaign=fase7_amiga" }); };
/* --- Íris 8 (Vicente muda): a carta do mês no 30º dia DELA; só o que ela fez; número baixo → o melhor momento --- */
function diaDela(s){ if(!s.chave) return 0; var c = new Date(s.chave), ini = c.getFullYear() + "-" + String(c.getMonth() + 1).padStart(2, "0") + "-" + String(c.getDate()).padStart(2, "0");
  return Math.round((new Date(hoje(s) + "T12:00:00") - new Date(ini + "T12:00:00")) / 864e5) + 1; }
function cartaMesPendente(s){ var n = diaDela(s), k = Math.floor(n / 30); return k >= 1 && !(s.cartaMes || {})[k]; }
window.f7eCartaMes = function(teste){ tq(); noFim(); topo(); var s = ler(), k = Math.max(1, Math.floor(diaDela(s) / 30)), de = soma(hoje(s), -30);
  if(teste !== true){ s.cartaMes = s.cartaMes || {}; s.cartaMes[k] = hoje(s); grava(s); }
  var visto = {}, F = (s.historico || []).filter(function(h){ if(h.quando < de || !(h.feito || h.vivi) || visto[h.id]) return false; visto[h.id] = 1; return true; });
  var melhor = F.slice().sort(function(a, b){ return (b.nota || 0) - (a.nota || 0); })[0];
  var corpo = F.length >= 5 ? '<b>Neste mês você viveu ' + F.length + ' momentos seus.</b>' + (melhor ? '<p style="margin:8px 0 0;font-size:19px">O melhor: ' + e(melhor.texto) + '</p>' : '')
    : melhor ? '<b>O seu melhor momento do mês:</b><p style="margin:8px 0 0;font-size:19px">' + e(melhor.texto) + '</p>'
    : '<b>Um mês de coisas guardadas pra você.</b>';
  mostra('<div class="rot">Fase 7 · Carta do mês</div>' + companhia("Um mês juntas. Guardei esta pra você.") + '<div class="f7e-carta grande f7e-sobe"><small>Carta do mês</small>' + corpo + '</div>' +
    '<button class="btn" type="button" onclick="f7eManha()">Continuar</button>', function(){ fx("cartinha", 200); }); };
(function(){ var c4 = document.createElement("style"); c4.textContent =
 ".f7e-pista{margin:10px auto 14px;max-width:320px;padding:14px;border-radius:16px;text-align:center;font-size:19px;color:#ffe9a8;border:1.5px dashed rgba(245,197,66,.7)}.f7e-pista b{display:block;font:600 30px Fraunces,Georgia,serif;color:#f5c542;margin-top:2px}" +
 ".f7e-acertei{margin:10px 0 4px;text-align:center}.f7e-acertei b{display:block;font-size:20px;margin-bottom:2px}.f7e-acertei .f7e-ops button{font-size:18px}" +
 ".f7e-acertou{margin:10px 0 4px;text-align:center;font-weight:800;font-size:19px}"; document.head.appendChild(c4); })();
/* só na prévia: rever o baú abrindo e os presentes de hoje (não chama a IA de novo: as surpresas de hoje ficam as mesmas) */
window.f7eDemoRitual = function(){ var s = ler(), d = dia(s); s.cartinha = null; d.abertas = 0; d.vendo = null; d.som = null; d.verTodas = false; grava(s);
  try{ window.BAU_FECHA_TESTE && window.BAU_FECHA_TESTE(); }catch(x){}
  if(!s.chave) return window.f7Chave(); window.f7eGira(); };
/* a entrada da Fase 7 na prévia */
window.f7Home = function(){ var s = ler(); if(!s.chave) return window.f7Chave(); if(!s.cartinha) return window.f7eCartinha(); return window.f7eManha(); };
/* 21/12 16h04 · Daniel: "vamos manter a trava depois da primeira surpresa".
   Sem Recarga, depois da surpresa do dia (a tela "Amanhã tem mais guardado pra você"), a tela da Recarga abre sozinha UMA vez por dia,
   com "Agora não". Na tela fica um botão "Receber mais surpresas" para quem quiser depois. Sem Recarga: 1 surpresa por dia, de graça.
   No app da Google Play, a tela é a da loja (planos.js decide o canal; nada de Pix lá dentro). */
(function(){
  var K = "7e_trava_surpresa", tm = null;
  function gratis(){ try{ return !!window.LIB && LIB.plano().tipo === "gratis"; }catch(x){ return false; } }
  function confere(){
    if(!gratis() || !window.PLANOS || !PLANOS.abre) return;
    var c = document.querySelector("#palco .cena:not(.sai)") || document.getElementById("palco"); if(!c) return;
    if(!/Amanhã tem mais guardado|Estas são as suas surpresas de hoje/.test(c.textContent || "")) return;   /* 23/12 · Daniel: desde 22/12 a Yara e a Luzia fecham o dia com "Estas são as suas surpresas de hoje." enquanto falta marcar; a trava abria só com a frase antiga e sumiu. A Duda não usa essa frase: nada muda nela */
    if(!c.querySelector(".f7e-recarga")){ var bts = c.querySelectorAll("button"), ult = bts.length ? bts[bts.length - 1] : null;
      var b = document.createElement("button"); b.type = "button"; b.className = "f7e-mais f7e-recarga"; b.textContent = "Receber mais surpresas";
      b.onclick = function(){ tq(); PLANOS.abre("surpresa"); };
      if(ult && ult.parentNode) ult.parentNode.insertBefore(b, ult.nextSibling); else c.appendChild(b); }
    if(document.getElementById("pl-tela")) return;
    var v = {}; try{ v = JSON.parse(localStorage.getItem(K) || "{}") || {}; }catch(x){}
    var h = hoje(ler()); if(v.dia === h) return;
    v.dia = h; v.vezes = (v.vezes || 0) + 1; try{ localStorage.setItem(K, JSON.stringify(v)); }catch(x){}
    setTimeout(function(){ if(!document.getElementById("pl-tela") && gratis()) PLANOS.abre("surpresa"); }, 1500);
  }
  function liga(){ var pal = document.getElementById("palco"); if(!pal) return setTimeout(liga, 500);
    new MutationObserver(function(){ clearTimeout(tm); tm = setTimeout(confere, 250); }).observe(pal, { childList:true, subtree:true }); confere(); }
  liga();
  /* pagou com a tela da surpresa aberta: volta para a Fase 7, que já prepara as outras de hoje */
  window.addEventListener("7e-plano", function(){ setTimeout(function(){ try{ if(!gratis() && document.querySelector("#palco .f7e-recarga") && !document.getElementById("pl-tela")) window.f7eManha(); }catch(x){} }, 400); });
})();
/* 24/12 · Daniel (13h22): quem ganhou o mês pelo presente grátis de Natal vê, uma vez só, a tela VIP no ponto em que a trava apareceria:
   ao sair da 1ª surpresa. A trava do Grátis (o bloco de cima) não muda; aqui só entra quem PLANOS.vipNatalPendente() reconhece. */
(function(){
  var tm = null;
  function pode(){ return !!(window.PLANOS && PLANOS.vipNatalPendente && PLANOS.vipNatalPendente()); }
  function noPonto(){
    var c = document.querySelector("#palco .cena:not(.sai)") || document.getElementById("palco"), r = c && c.querySelector(".rot"); if(!r || !/^\s*Fase 7/.test(r.textContent || "")) return false;
    if(c.querySelector(".f7e-prim,#f7epal,#f7eesp") || document.getElementById("f7cov") || document.getElementById("pl-tela")) return false;   /* ainda na 1ª surpresa, na pergunta do dia, preparando ou com a carta subindo */
    var d = dia(ler()); return !!(d.manha && d.rei && (d.abertas || 0) >= 1);
  }
  function confere(){ if(!pode()) return; if(!noPonto()){ if(document.getElementById("f7cov")){ clearTimeout(tm); tm = setTimeout(confere, 800); } return; }
    clearTimeout(tm); tm = setTimeout(function(){ if(pode() && noPonto()) PLANOS.vipNatal(); }, 1500); }
  function liga(){ var pal = document.getElementById("palco"); if(!pal) return setTimeout(liga, 500);
    new MutationObserver(function(){ clearTimeout(tm); tm = setTimeout(confere, 250); }).observe(pal, { childList:true, subtree:true }); confere(); }
  liga();
})();
})();
