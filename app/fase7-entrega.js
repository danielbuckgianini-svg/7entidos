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
if(typeof PREVIA === "undefined" || !PREVIA || typeof mostra !== "function") return;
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
 "@media (prefers-reduced-motion:reduce){.f7e-emb.mexe,.f7e-abre,.f7e-brilho:before,.f7e-sobe{animation:none}}";
document.head.appendChild(css);
(function(){ var c2 = document.createElement("style"); c2.textContent = ".f7e-ia{margin:14px 0;padding:12px 14px;border-radius:14px;background:rgba(32,48,100,.45);font-size:18px;text-align:left}.f7e-ia summary{cursor:pointer;font-weight:800;min-height:44px}.f7e-ia ul{padding-left:20px;margin:8px 0}.f7e-ia li{margin:4px 0}"; document.head.appendChild(c2); })();

function e(t){ return typeof esc === "function" ? esc(t) : String(t == null ? "" : t).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
function tq(){ try{ click(); }catch(x){} }
function fx(n, depois){ try{ if(window.SFX){ if(depois) SFX.depois(n, depois); else SFX(n); } }catch(x){} }   /* 08/12 · sons do Daniel (prévia) */
function noFim(){ try{ entrou = true; pos = R.length - 1; }catch(x){} }
function topo(t){ try{ if(typeof window.rgSaiF4 === "function") window.rgSaiF4(); if(typeof window.rgTopo === "function") window.rgTopo(t || "fase 7 · sensações do dia"); }catch(x){} }
function img(a){ return ((typeof NO_SITE !== "undefined" && NO_SITE) ? "/app/" : "") + a; }
function brisa(t){ return '<div class="rg-reforco"><img src="' + img("brisa-nova.jpg") + '" alt="Brisa"><p><small>Brisa</small>' + t + '</p></div>'; }
function companhia(t){ return '<div class="f7e-comp"><span class="av" aria-hidden="true">' + (BONECA ? "" : "✿") + '</span><p><small>Sua companhia</small>' + t + '</p></div>'; }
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
function sinais(s, semForca){ var M = {}, F = fios(), naos = {}, T = window.TESOURO_NOMES || {};
  function nao(t){ var k = chaveS(t); if(k) naos[k] = 1; }
  (F.naos || []).forEach(nao); (s.historico || []).forEach(function(x){ if(x.naoQuero && x.sinal) naos[x.sinal] = 1; });
  function poe(nome, onde, peso){ if(!nome || typeof nome !== "string" || nome.length > 80) return; var k = chaveS(nome); if(!k || naos[k]) return;
    var m = M[k] = M[k] || { chave:k, o_que:nome, provas:[], peso:0 }; if(m.provas.indexOf(onde) >= 0) return; m.provas.push(onde); m.peso += peso; }
  try{ var f = FICHA.carrega(); Object.keys(f.gavetas || {}).forEach(function(g){ if(g === "naos" || g === "correcoes") return;
    (f.gavetas[g] || []).forEach(function(p){ if(!p || !p.rotulo || /demo|teste/i.test(String(p.id) + " " + String(p.fonte || ""))) return;
      if(p.tipo === "regua"){ var n = +String(p.id).split(":")[2]; if(n >= 7) poe(p.rotulo, "Fase 3 · nota " + n + " na Régua", n >= 10 ? 3 : 2); return; }   /* nota baixa na Régua não é amar */
      if(p.tipo === "motivo" || p.tipo === "teste-imagens" || p.tipo === "coloque") return;
      poe(p.rotulo, "Fase " + p.fase + " · " + (NOME_GAVETA[g] || g), p.forca === "forte" ? 2 : 1); }); }); }catch(x){}
  var t = F.tesouro; if(t){ var sempre = {}; (t.amaSempre || []).forEach(function(nm){ sempre[chaveS(nm)] = 1; poe(nm, "Fase 1 · tesouro: ama e faz sempre", 2); });
    (t.amaJa || []).forEach(function(id){ var nm = T[id] || id; if(!sempre[chaveS(nm)]) poe(nm, "Fase 1 · tesouro: ama e faz", 1); });
    (t.itens || []).forEach(function(id){ poe(T[id] || id, "Fase 1 · tesouro: ama e quase nunca faz", 1); }); }
  if(F.dez && F.dez.rotulo){ var kd = M[chaveS(F.dez.rotulo)];   /* o seu 10 é a mesma resposta da nota 10 da Régua: não conta duas vezes */
    if(!(kd && kd.provas.some(function(p){ return p.indexOf("nota 10") >= 0; }))) poe(F.dez.rotulo, "Fase 3 · o seu 10", 3); }
  /* Fase 7: o que ela fez e deu nota alta reforça a coisa de onde a surpresa veio */
  (s.historico || []).forEach(function(x){ if(!(x.nota >= 8)) return; var de = chaveS(x.de || "");
    Object.keys(M).forEach(function(k){ if(x.sinal === k || (de && de.indexOf(k) >= 0)) poe(M[k].o_que, "Fase 7 · fez e deu nota " + x.nota + " (" + x.quando + ")", x.nota >= 10 ? 2 : 1); }); });
  return Object.keys(M).map(function(k){ var m = M[k]; m.vezes = m.provas.length; m.forca = forcaDe(s, k); return m; })
    .sort(function(a, b){ return (b.vezes * b.forca - a.vezes * a.forca) || (b.vezes - a.vezes) || (b.peso - a.peso); }); }   /* 09/12 · Melhoria 1: as vezes contam junto com a força que as noites ensinaram */
/* a certeza de hoje: a mais forte; se ontem já foi ela e há outra também repetida, a próxima (para não virar sempre a mesma) */
function maisAma(s){ var L = sinais(s), ontem = (s.dias[soma(hoje(s), -1)] || {}).certeza;
  if(L.length > 1 && L[0].chave === ontem && L[1].vezes >= 2) L = [L[1], L[0]].concat(L.slice(2));
  return L.slice(0, 3); }
window.F7_SINAIS = function(){ return sinais(ler()); };
function origemCerteza(m){ return [{ texto:"Certeza · o que você mais ama (" + m.vezes + (m.vezes === 1 ? " vez" : " vezes") + "): " + m.o_que + " · " + m.provas.join(" + ") }]; }
/* garante que a nº 1 é a certeza: a da IA marcada "certeza"; senão a que fala da mesma coisa; senão uma do próprio app */
function garanteCerteza(r, s, N){ var L = maisAma(s), m = L[0]; r.sugestoes = r.sugestoes || []; if(!m) return r;
  var raiz = chaveS(m.o_que).split(" ").filter(function(w){ return w.length >= 4; }).map(function(w){ return w.slice(0, 5); });
  function fala(g){ var t = chaveS(g.texto); return raiz.length && raiz.every(function(w){ return t.indexOf(w) >= 0; }); }
  var i = -1; r.sugestoes.forEach(function(g, k){ if(i < 0 && g.tipo === "certeza") i = k; });
  if(i < 0) r.sugestoes.forEach(function(g, k){ if(i < 0 && fala(g)) i = k; });
  var c; if(i >= 0){ c = r.sugestoes.splice(i, 1)[0]; }
  else c = { id:"certeza:" + m.chave + ":" + hoje(s), texto:"Hoje tem um momento que é a sua cara: " + m.o_que.charAt(0).toLowerCase() + m.o_que.slice(1) + ". Escolha a hora que couber no seu dia.", fonte:"app" };
  c = Object.assign({}, c, { tipo:"certeza", certeza:true, sinal:m.chave, origem:origemCerteza(m).concat((c.origem || []).filter(function(o){ return o.texto && o.texto.indexOf("Certeza") !== 0; })) });
  r.sugestoes = [c].concat(r.sugestoes).slice(0, N); r.certeza = { chave:m.chave, o_que:m.o_que, vezes:m.vezes, provas:m.provas }; return r; }
function escolhidos(){ var L = []; try{ var f = FICHA.carrega(); Object.keys(f.gavetas || {}).forEach(function(k){ (f.gavetas[k] || []).forEach(function(p){ if(p.rotulo) L.push(p.rotulo); if(p.item) L.push(p.item); }); }); }catch(x){} return L; }
function contexto(s){ var d = hoje(s), P = pontes(), sens = [];
  Object.keys(s.dias).forEach(function(k){ var x = s.dias[k]; if(x.manha && x.manha.nota != null) sens.push({ dia:k, nota:x.manha.nota }); if(x.noite && x.noite.nota != null) sens.push({ dia:k, nota:x.noite.nota }); });
  return { pontes:P.filter(function(p){ return p.passou; }), pontesFracas:P.filter(function(p){ return !p.passou && !p.caiu; }),
    rotina:js("7e_rotina") || null, historico:s.historico, sensacoes:sens, manha:(s.dias[d] || {}).manha || null, nasc:js("7e_nasc") || null,
    hoje:{ data:d, diaSemana:new Date(d + "T12:00:00").getDay() }, escolhidos:escolhidos(), cidade:"santos", fios:fios(), quantas:quantas() }; }
/* 08/12 · Daniel: grátis 1 surpresa por dia · Pro 3 · Premium 6 */
var POR_PLANO = { gratis:1, pro:3, premium:6 };
function quantas(){ var t = "gratis"; try{ t = (LIB.plano() || {}).tipo || "gratis"; }catch(x){} return POR_PLANO[t] || 1; }
var carregando = null;
function rei(){ if(window.REI) return Promise.resolve(window.REI);
  function um(nome){ return new Promise(function(ok){ var sc = document.createElement("script");
    sc.src = ((typeof NO_SITE !== "undefined" && NO_SITE) ? "/" : "../") + "servidor-rei/" + nome + "?v=6";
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
  var naosF7 = s.historico.filter(function(x){ return x.naoQuero; }).map(function(x){ return x.texto; });
  return { quantas:quantas(), dia_semana:DIAS_SEM[new Date(hoje(s) + "T12:00:00").getDay()],
    como_acordou:d.manha && d.manha.palavra ? listaFixa(d.manha.palavra, PALAVRAS) + (d.manha.nota != null ? ", nota " + d.manha.nota : "") : null,
    cidade:"Santos (litoral)", fortes:fortes, jeito:typeof jeito === "string" ? jeito : null,
    seu_10:F.dez ? { o_que:F.dez.rotulo, quando:quandoDaLista(F.dez.quando), por_que:F.dez.porque } : null,
    ama_e_quase_nunca_faz:(t.itens || []).map(function(id){ return (window.TESOURO_NOMES || {})[id] || null; }).filter(Boolean),
    o_que_atrapalha:listaFixa(t.atrapalha, ATRAPALHA), ama_e_faz:(t.amaSempre || []).slice(0, 8),
    rotina:(((js("7e_rotina") || {}).momentos) || []).map(function(m){ return ROTINA[m]; }).filter(Boolean),
    gostou_de_fazer:s.historico.filter(function(x){ return x.nota >= 8; }).map(function(x){ return x.texto; }).slice(-10),
    mais_ama:maisAma(s).map(function(m){ return { o_que:m.o_que, vezes:m.vezes, forca:m.forca, provas:m.provas.slice(0, 4) }; }),
    forca_pistas:Object.keys(s.forca || {}).filter(function(k){ return s.forca[k].v !== 1; }).sort(function(a, b){ return s.forca[b].v - s.forca[a].v; })
      .slice(0, 12).map(function(k){ var f = s.forca[k]; return f.nome.slice(0, 60) + " · força " + f.v; }),
    naos:F.naos.concat(naosF7), ja_sugerido:s.historico.filter(function(x){ return x.quando >= h14 && x.texto; }).map(function(x){ return x.texto; }).concat(F.vistos) }; }
window.F7_SUCO = function(){ return suco(ler()); };
function idDe(t){ var h = 0; for(var k = 0; k < t.length; k++) h = (h * 31 + t.charCodeAt(k)) | 0; return "ia:" + (h >>> 0).toString(36); }
/* uma chamada por dia (guarda a resposta no celular; fechar e abrir o app não chama de novo) */
function pedeIA(s){ var d = dia(s); if(d.ia) return Promise.resolve(d.ia);
  var sc = suco(s), ctrl = window.AbortController ? new AbortController() : null, tm = setTimeout(function(){ try{ ctrl && ctrl.abort(); }catch(x){} }, 45000);
  return fetch(IA_URL, { method:"POST", headers:{ "Content-Type":"application/json" }, body:JSON.stringify(sc), signal:ctrl ? ctrl.signal : undefined })
    .then(function(r){ return r.json(); }).catch(function(){ return { status:"usar_banco", motivo:"sem internet ou demorou" }; })
    .then(function(j){ clearTimeout(tm); var s2 = ler(), d2 = dia(s2); d2.ia = { suco:sc, r:j, em:Date.now() }; grava(s2); return d2.ia; }); }
function origemIA(de){ return (de || []).map(function(x){ return { texto:x }; }); }
function pedeAoRei(s){ var ctx = contexto(s);
  if(!IA_URL) return pedeAoRei0(s, ctx).then(function(r){ return garanteCerteza(r || { sugestoes:[] }, s, quantas()); });
  return Promise.all([pedeAoRei0(s, ctx), pedeIA(s)]).then(function(x){ var r = x[0] || { sugestoes:[] }, ia = x[1] || {}, j = ia.r || {};
    if(j.status !== "ok") { r.ia = { usou:false, motivo:j.motivo || "a IA não respondeu" }; garanteCerteza(r, s, quantas()); return r; }
    var N = quantas(), novas = (j.surpresas || []).map(function(g){ return { id:idDe(g.texto), texto:g.texto, tipo:g.tipo, origem:origemIA(g.de), fonte:"ia" }; });
    var cert = novas.filter(function(g){ return g.tipo === "certeza"; }); novas = cert.slice(0, 1).concat(novas.filter(function(g){ return g !== cert[0]; }));   /* a certeza vai na frente */
    var resto = (r.sugestoes || []).filter(function(g){ return novas.every(function(n){ return n.id !== g.id; }); });
    var dour = (r.sugestoes || []).some(function(g){ return g.dourada; });
    r.sugestoes = novas.concat(resto).slice(0, N).map(function(g){ var c = Object.assign({}, g); c.dourada = false; return c; });
    garanteCerteza(r, s, N);
    if(dour && r.sugestoes.length > 1) r.sugestoes[r.sugestoes.length - 1].dourada = true;
    if(j.cartinha) r.cartinha = [{ texto:j.cartinha.texto, ideia:j.cartinha.que_tal.replace(/^que tal\s*/i, "").replace(/^\w/, function(c){ return c.toUpperCase(); }), origem:origemIA(j.cartinha.de) }];
    r.ia = { usou:true, modelo:j.modelo, custo:j.custo_usd, ms:j.ms, jogadas:j.jogadas || [], daIA:novas.length }; return r; }); }
function pedeAoRei0(s, ctx){
  if(REI_URL) return fetch(REI_URL + "/rei/sugestoes", { method:"POST", headers:{ "Content-Type":"application/json" }, body:JSON.stringify(ctx) })
    .then(function(r){ return r.json(); }).catch(function(){ return null; });
  return rei().then(function(R){ if(!R) return null; var r = R.sugere(ctx); delete r.degrau; return r; }); }

/* ---------- 09/12 · MELHORIA 1 (ordem-sala33-noite-ensina-ia-0912): CADA NOITE ENSINA A IA (base: HeartSteps, Liao 2020) ----------
   Cada pista (tema, sentido, motivo, tesouro, seu 10, rotina, o que ela mais ama) tem uma FORÇA, que começa em 1.
   Viveu e gostou (nota 7 a 10) = sobe · viveu e não gostou (nota 0 a 4) = desce um pouco · não quis = desce um pouco ·
   não escolheu de manhã = desce bem pouco · "não deu hoje" = NÃO muda (falta de tempo não é falta de gosto).
   A IA da manhã seguinte recebe as pistas com a força nova. A mesma surpresa avaliada de novo no mesmo dia troca o efeito (não soma duas vezes). */
var FORCA_MIN = 0.3, FORCA_MAX = 3;
var PASSO = { gostou:0.25, amou:0.4, nao_gostou:-0.1, nao_quis:-0.15, nao_escolheu:-0.05, nao_deu:0 };
function pistas(s){ var F = fios(), L = [], T = window.TESOURO_NOMES || {}, t = F.tesouro || {}, vistas = {};
  function poe(nome, tipo){ if(!nome || typeof nome !== "string" || nome.length > 80) return; var k = chaveS(nome); if(!k) return;
    if(vistas[k]){ if(vistas[k].tipos.indexOf(tipo) < 0) vistas[k].tipos.push(tipo); return; } vistas[k] = { chave:k, nome:nome, tipos:[tipo] }; L.push(vistas[k]); }
  ["tema","sentido","motivo"].forEach(function(d){ var f = F.fortes[d]; if(f) poe(f.nome, d); });
  (t.amaSempre || []).forEach(function(nm){ poe(nm, "tesouro"); }); (t.amaJa || []).forEach(function(id){ poe(T[id] || id, "tesouro"); });
  (t.itens || []).forEach(function(id){ poe(T[id] || id, "tesouro"); });
  if(F.dez && F.dez.rotulo) poe(F.dez.rotulo, "seu 10");
  (((js("7e_rotina") || {}).momentos) || []).forEach(function(m){ poe(ROTINA[m], "rotina"); });
  try{ sinais(s, true).slice(0, 8).forEach(function(m){ poe(m.o_que, "o que mais ama"); }); }catch(x){}
  return L; }
function forcaDe(s, k){ var f = (s.forca || {})[k]; return f ? f.v : 1; }
function raizes(t){ return chaveS(t).split(" ").filter(function(w){ return w.length >= 4; }).map(function(w){ return w.slice(0, 5); }); }
/* de quais pistas veio esta surpresa: o sinal marcado + toda pista cujas palavras aparecem no texto ou na origem */
function pistasDa(s, g){ var txt = chaveS((g.texto || "") + " " + (g.origem || []).map(function(o){ return o.texto || ((o.de || "") + " " + (o.resposta || "")); }).join(" "));
  return pistas(s).filter(function(p){ if(g.sinal && g.sinal === p.chave) return true; var r = raizes(p.nome); return r.length && r.every(function(w){ return txt.indexOf(w) >= 0; }); }); }
function ensina(s, g, evento, nota){ if(!g) return; s.forca = s.forca || {}; s.ensinou = s.ensinou || {};
  var d = hoje(s), chave = d + "|" + g.id, antes = s.ensinou[chave];
  if(antes) Object.keys(antes.deltas).forEach(function(k){ var f = s.forca[k]; if(!f) return; f.v = Math.round((f.v - antes.deltas[k]) * 100) / 100;
    f.hist = (f.hist || []).filter(function(h){ return !(h.dia === d && h.id === g.id); }); });   /* troca, não soma */
  var passo = evento === "viveu" ? (nota >= 10 ? PASSO.amou : nota >= 7 ? PASSO.gostou : nota <= 4 ? PASSO.nao_gostou : 0) : PASSO[evento] || 0;
  var por = evento === "viveu" ? "viveu, nota " + nota : evento === "nao_quis" ? "não quis" : evento === "nao_escolheu" ? "não escolheu de manhã" : "não deu hoje";
  var deltas = {};
  pistasDa(s, g).forEach(function(p){ var f = s.forca[p.chave] = s.forca[p.chave] || { nome:p.nome, tipos:p.tipos, v:1, hist:[] };
    var de = f.v, para = Math.max(FORCA_MIN, Math.min(FORCA_MAX, Math.round((de + passo) * 100) / 100));
    deltas[p.chave] = Math.round((para - de) * 100) / 100; f.v = para;
    f.hist.push({ dia:d, id:g.id, de:de, para:para, por:por, surpresa:String(g.texto || "").slice(0, 90) }); if(f.hist.length > 60) f.hist = f.hist.slice(-60); });
  s.ensinou[chave] = { deltas:deltas, evento:evento }; }
window.F7_ENSINA = function(g, evento, nota){ var s = ler(); ensina(s, g, evento, nota); grava(s); return s.forca; };
window.F7_FORCA = function(){ return ler().forca || {}; };
function fmtF(v){ return String(Math.round(v * 100) / 100).replace(".", ","); }
function painelForca(s){ var F = s.forca || {}, ks = Object.keys(F).sort(function(a, b){ return F[b].v - F[a].v; });
  if(!ks.length) return '<details class="f7e-ia"><summary>Força das pistas (só na prévia)</summary><p>Ainda não mudou nada: toda pista começa com força 1. Cada noite, o que você viveu e gostou sobe; o que você não quis desce um pouco; "não deu hoje" não muda.</p></details>';
  return '<details class="f7e-ia"><summary>Força das pistas (só na prévia)</summary><p>Começa em 1. Viveu e gostou: sobe. Não quis: desce um pouco. Não deu hoje: não muda. A IA de amanhã recebe estes números.</p><ul>' +
    ks.map(function(k){ var f = F[k]; return '<li><b>' + e(f.nome) + ' · força ' + fmtF(f.v) + '</b> (' + e((f.tipos || []).join(", ")) + ')<br>' +
      (f.hist || []).slice(-14).map(function(h){ return e(h.dia.slice(8, 10) + "/" + h.dia.slice(5, 7)) + ': ' + fmtF(h.de) + ' → ' + fmtF(h.para) + ' (' + e(h.por) + ')'; }).join("<br>") + '</li>'; }).join("") + '</ul></details>'; }
/* =================== A CHAVE =================== */
window.f7Chave = function(){
  noFim(); topo("a chave da fase 7");
  mostra('<div class="rot">A Chave da Fase 7</div><div class="f7e-chave" aria-hidden="true">🔑</div>' +
    brisa("Esta é a última porta antes da Fase 7.") +
    '<h2>Falta só girar a chave.</h2><button class="btn" type="button" onclick="f7eGira()">Girar a chave</button>');
};
window.f7eGira = function(){ tq(); try{ window.SFX && SFX("chave"); }catch(x){}   /* 08/12 · Turning key in the door lock (prévia) */
  var s = ler(); s.chave = s.chave || Date.now(); grava(s);
  mostra('<div class="rot">Fase 7 aberta</div><div class="f7e-chave" aria-hidden="true">🔑</div>' +
    '<h2>Você chegou.</h2>' +
    brisa("A partir de agora, eu paro de perguntar. Todo dia eu te faço umas surpresas com o que te faz bem.") +
    (window.BAU_IMG ? window.BAU_IMG(6) + companhia("Desde a Fase 1 eu venho guardando isso pra você…") + '<button class="btn" type="button" onclick="f7eAbreBau()">Abrir o baú</button>'
      : '<button class="btn" type="button" onclick="f7eCartinha()">Abrir</button>'),
    function(){ try{ vibra([10,40,10,40,10]); if(window.SFX) SFX.depois("voce-chegou", 900); else if(typeof somVitoria === "function") somVitoria(); }catch(x){} });   /* 08/12 · 'Você chegou.': Clean Logo Reveal, depois do clique da chave */
};

/* o baú abre (uma vez na vida): luz, som suave, e a cartinha sobe de dentro dele */
window.f7eAbreBau = function(){ tq(); try{ window.BAU_ABRE && window.BAU_ABRE(); }catch(x){} if(window.SFX){ SFX("bau-abre"); try{ vibra([10,40,10,40,20]); }catch(x){} } else somAbre(true);   /* 08/12 · Bloco 2 dos sons: Magic Portal Open */
  mostra('<div class="rot">Fase 7</div><div class="f7e-brilho">' + window.BAU_IMG(7, "f7e-abre") + '</div>' + companhia("Desde a Fase 1 eu venho guardando isso pra você…"));
  setTimeout(function(){ f7eCartinha(true); }, CALMO ? 300 : 1600); };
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
  if(doBau !== true) mostra('<div class="rot">Fase 7 · Sensações do dia</div>' + topoBau + companhia("Juntando tudo o que eu guardei…"));
  pedeAoRei(s).then(function(r){
    var C = (r && r.cartinha) || [], html;
    if(C.length) html = C.map(function(c){ return '<div class="f7e-carta"><small>Cartinha</small><b>' + e(c.texto) + '</b>' +
      (c.ideia ? '<p style="margin:8px 0 0;font-weight:800;font-size:19px">Que tal? ' + e(c.ideia) + '</p>' : '') + deOnde(c.origem) + '</div>'; }).join("");
    else { var L = pontes().filter(function(p){ return p.passou; }).map(function(p){ return p.leitura; }).filter(Boolean).slice(0, 3);
      html = L.length ? '<div class="f7e-carta"><small>Cartinha</small>' + L.map(function(t){ return '<b>' + e(t) + '</b>'; }).join("") + '</div>' : ''; }
    mostra('<div class="rot">Fase 7 · Sensações do dia</div>' + topoBau + brisa("Olha o que eu já sei de você") + '<div class="f7e-sobe">' + html + '</div>' +
      '<button class="btn" type="button" onclick="f7eManha()">Começar o meu dia</button>', function(){ fx("cartinha", 200); }); }); };   /* Envelope Opening */

/* =================== COMO VOCÊ SE SENTE (manhã e noite) =================== */
function perguntaSente(quando){
  var s = ler(), d = dia(s), ant = s.dias[soma(hoje(s), -1)] || {};
  var ref = quando === "noite" ? (d.manha ? "De manhã você estava " + minus(d.manha.palavra || "") + (d.manha.nota != null ? ", nota " + d.manha.nota : "") + "." : "")
    : (ant.noite ? "Ontem à noite você estava " + minus(ant.noite.palavra || "") + (ant.noite.nota != null ? ", nota " + ant.noite.nota : "") + "." : "");
  mostra('<div class="rot">Fase 7 · ' + (quando === "noite" ? "Noite" : "Manhã") + '</div>' +
    companhia((quando === "noite" ? "Boa noite!" : "Bom dia!") + " Como você se sente agora?") +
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
  if(quando === "noite") return fechaNoite(s, d);
  f7eManha(); };

/* =================== MANHÃ: as 5 surpresas =================== */
window.f7eManha = function(){ tq(); noFim(); topo();
  var s = ler(), d = dia(s);
  if(!d.manha) return perguntaSente("manha");
  if(!d.rei){ mostra('<div class="rot">Fase 7 · Manhã</div>' + companhia("Separando as suas surpresas de hoje…"));
    return pedeAoRei(s).then(function(r){ var s2 = ler(), d2 = dia(s2); d2.rei = r || { sugestoes:[] }; if(d2.rei.certeza) d2.certeza = d2.rei.certeza.chave;
      /* o que apareceu hoje entra no histórico (não repete em 14 dias) */
      d2.rei.sugestoes.forEach(function(g){ s2.historico.push({ id:g.id, quando:hoje(s2), mostrado:true, sentido:g.sentido, tema:g.tema, degrau:g.degrau, fonte:g.fonte, ponte:g.ponte, texto:g.texto, sinal:g.sinal || null, de:(g.origem || []).map(function(o){ return o.texto || o.resposta || ""; }).join(" + ").slice(0, 300) }); });
      grava(s2); f7eManha(); }); }
  var r = d.rei, resp = d.resp || {}, N = r.sugestoes.length, ab = Math.min(d.abertas || 0, N), html = '<div class="rot">Fase 7 · Manhã</div>';
  var bauTopo = window.BAU_IMG ? '<div style="max-width:150px;margin:0 auto">' + window.BAU_IMG(7) + '</div>' : '';
  function cartaHtml(g, i, grande){ var rr = resp[g.id] || {}, h = '';
    var cls = "f7e-carta" + (g.dourada ? " dourada" : g.tipo === "longe" ? " longe" : "") + (rr.feito || rr.hoje || rr.naoQuero ? " feita" : "") + (grande ? " grande" : "");
    var rot = g.dourada ? "Surpresa dourada" : g.ritual ? "O ritual da semana" : "Surpresa " + (i + 1);
    h += '<div class="' + cls + '"><small>' + rot + '</small><b>' + e(g.texto) + '</b>' + (g.link ? '<a href="' + e(g.link) + '" target="_blank" rel="noopener">Ver o evento</a>' : '') + deOnde(g.origem);
    if(rr.feito && rr.nota == null) h += '<p style="margin:8px 0 0;font-weight:800;font-size:18px">De 0 a 10, quanto foi bom?</p>' + notasHtml("f7eNota", i);
    else if(rr.feito) h += '<p style="margin:6px 0 0;font-weight:800;font-size:18px">Feito · nota ' + rr.nota + '</p>';
    else if(rr.hoje) h += '<p style="margin:6px 0 0;font-weight:800;font-size:18px">Fica para outro dia.</p>';
    else if(rr.naoQuero) h += '<p style="margin:6px 0 0;font-weight:800;font-size:18px">Combinado. Não volta mais.</p>';
    else h += '<div class="f7e-ops"><button type="button" onclick="f7eFiz(' + i + ')">Fiz</button><button type="button" onclick="f7eHojeNao(' + i + ')">Hoje não</button><button type="button" onclick="f7eNaoQuero(' + i + ')">Não quero</button></div>';
    return h + '</div>'; }
  function rodape(){ var h = '';
    if(s.hall.length) h += '<p class="f7e-nota">Os seus momentos nota 10: ' + s.hall.slice(-3).map(e).join(" · ") + '</p>';
    return h + painelIA(s) + painelForca(s) + '<button class="f7e-prev" type="button" onclick="f7eNoite()">Pular para a noite (só no teste)</button>'; }
  if(!N){ mostra(html + companhia("Hoje eu ainda estou te conhecendo.") + rodape()); return; }
  /* 1) acabou de abrir um presente: ele aparece sozinho, grande, com a revelação */
  if(d.vendo != null && d.vendo < ab){ var gv = r.sugestoes[d.vendo];
    html += '<div class="f7e-brilho f7e-abre">' + cartaHtml(gv, d.vendo, true) + '</div>';
    if(ab < N) html += '<button class="f7e-mais" type="button" onclick="f7eProximo()">Tem mais uma esperando</button>';
    else html += companhia(N > 1 ? "Por hoje é tudo. Amanhã tem mais guardado pra você." : "Amanhã tem mais guardado pra você.") + (N > 1 ? '<button class="f7e-prev" type="button" onclick="f7eTodas()">Ver as de hoje</button>' : '');
    mostra(html + rodape(), function(){ if(d.som !== d.vendo){ var s3 = ler(), d3 = dia(s3); d3.som = d.vendo; grava(s3); somAbre(!!gv.dourada); } }); return; }
  /* 2) ainda tem presente fechado: o embrulho (nunca a lista) */
  if(ab < N){ var g = r.sugestoes[ab];
    html += bauTopo + companhia(fraseGuardei(hoje(s), ab, g.dourada)) +
      '<div class="f7e-emb mexe' + (g.dourada ? ' dourada' : '') + '" role="img" aria-label="' + (g.dourada ? "Um presente dourado, fechado" : "Um presente fechado") + '"><img src="' + mandala() + '" alt=""></div>' +
      '<button class="btn" type="button" onclick="f7eAbrePresente()">' + (g.dourada ? "Abrir o presente dourado" : "Abrir") + '</button>' +
      (ab > 0 ? '<button class="f7e-prev" type="button" onclick="f7eTodas()">Ver as que você já abriu</button>' : '');
    mostra(html + rodape()); return; }
  /* 3) todas abertas: despedida e as de hoje (para marcar Fiz / Hoje não depois) */
  html += companhia("Por hoje é tudo. Amanhã tem mais guardado pra você.");
  if(r.termometro != null) html += '<p class="sub" style="margin:0">A sua semana: ' + String(r.termometro).replace(".", ",") + ' de 10</p><div class="f7e-barra"><i style="width:' + Math.round(r.termometro * 10) + '%"></i></div>';
  (r.extras || []).forEach(function(x){ html += '<p class="f7e-nota">' + e(x.texto) + '</p>'; }); if(r.memoria) html += '<p class="f7e-nota">' + e(r.memoria.texto) + '</p>';
  if(r.serie) html += '<p class="f7e-nota">' + e(r.serie.nome) + ': capítulo ' + r.serie.capitulo + '.</p>';
  r.sugestoes.forEach(function(g, i){ html += cartaHtml(g, i, false); });
  mostra(html + rodape()); };
window.f7eAbrePresente = function(){ tq(); var s = ler(), d = dia(s), N = ((d.rei || {}).sugestoes || []).length; d.abertas = Math.min(N, (d.abertas || 0) + 1); d.vendo = d.abertas - 1; grava(s);
  f7eManha(); };
window.f7eProximo = function(){ tq(); var s = ler(), d = dia(s); d.vendo = null; d.verTodas = false; grava(s); f7eManha(); };
window.f7eTodas = function(sem){ if(sem !== true) tq(); var s = ler(), d = dia(s); d.vendo = null; d.verTodas = true; grava(s);
  var r = d.rei, N = r.sugestoes.length, ab = Math.min(d.abertas || 0, N), html = '<div class="rot">Fase 7 · As de hoje</div>' + companhia(ab < N ? "Estas você já abriu. Ainda tem presente fechado esperando." : "As surpresas de hoje.");
  /* só as que ela já abriu */
  var resp = d.resp || {};
  r.sugestoes.slice(0, ab).forEach(function(g, i){ var rr = resp[g.id] || {}; html += '<div class="f7e-carta' + (g.dourada ? " dourada" : "") + (rr.feito || rr.hoje || rr.naoQuero ? " feita" : "") + '"><small>' + (g.dourada ? "Surpresa dourada" : "Surpresa " + (i + 1)) + '</small><b>' + e(g.texto) + '</b>' +
    (rr.feito && rr.nota == null ? '<p style="margin:8px 0 0;font-weight:800;font-size:18px">De 0 a 10, quanto foi bom?</p>' + notasHtml("f7eNota", i) : rr.feito ? '<p style="margin:6px 0 0;font-weight:800;font-size:18px">Feito · nota ' + rr.nota + '</p>' : rr.hoje ? '<p style="margin:6px 0 0;font-weight:800;font-size:18px">Fica para outro dia.</p>' : rr.naoQuero ? '<p style="margin:6px 0 0;font-weight:800;font-size:18px">Combinado. Não volta mais.</p>' :
      '<div class="f7e-ops"><button type="button" onclick="f7eFiz(' + i + ')">Fiz</button><button type="button" onclick="f7eHojeNao(' + i + ')">Hoje não</button><button type="button" onclick="f7eNaoQuero(' + i + ')">Não quero</button></div>') + '</div>'; });
  html += ab < N ? '<button class="btn" type="button" onclick="f7eProximo()">Abrir o próximo presente</button>' : '<button class="btn" type="button" onclick="f7eProximo()">Voltar</button>';
  mostra(html); };
function registra(i, o){ var s = ler(), d = dia(s), g = d.rei.sugestoes[i]; d.resp = d.resp || {};
  d.resp[g.id] = Object.assign(d.resp[g.id] || {}, o);
  var h = s.historico.filter(function(x){ return x.id === g.id && x.quando === hoje(s); })[0];
  if(!h){ h = { id:g.id, quando:hoje(s), sentido:g.sentido, tema:g.tema, degrau:g.degrau, fonte:g.fonte, ponte:g.ponte, texto:g.texto, sinal:g.sinal || null,
    de:(g.origem || []).map(function(o){ return o.texto || o.resposta || ""; }).join(" + ").slice(0, 300) }; s.historico.push(h); }
  Object.assign(h, o); grava(s); return { s:s, g:g }; }
function volta(){ var d = dia(ler()); if(d.verTodas && d.vendo == null) return f7eTodas(true); f7eManha(); }
window.f7eFiz = function(i){ tq(); fx("fiz"); registra(i, { feito:true }); volta(); };
window.f7eHojeNao = function(i){ tq(); fx("hoje-nao"); var x = registra(i, { hoje:true }); ensina(x.s, x.g, "nao_deu"); grava(x.s); volta(); };
window.f7eNaoQuero = function(i){ tq(); fx("nao-quero"); var x = registra(i, { naoQuero:true });
  try{ FICHA.nao(7, { id:"f7:nao:" + x.g.id, tipo:"sugestao-recusada", item:x.g.id, rotulo:x.g.texto, forca:"forte" }); }catch(z){}
  ensina(x.s, x.g, "nao_quis"); grava(x.s); volta(); };
window.f7eNota = function(i, n){ tq(); if(n === 10) fx("nota10"); var x = registra(i, { nota:n });   /* nota 10 (Hall da Fama): Sparkle */
  if(n === 10 && x.s.hall.indexOf(x.g.texto) < 0) x.s.hall.push(x.g.texto);
  ensina(x.s, x.g, "viveu", n); grava(x.s);   /* 09/12 · Melhoria 1 */
  try{ FICHA.escreve(7, { id:"f7:fez:" + x.g.id, tipo:"sugestao-feita", item:x.g.id, rotulo:x.g.texto, forca:n >= 7 ? "forte" : "media", extra:{ nota:n } }); }catch(z){}
  volta(); };

/* =================== NOITE =================== */
window.f7eNoite = function(){ tq(); noFim(); topo(); perguntaSente("noite"); };
function fechaNoite(s, d){
  var a = d.manha && d.manha.nota, b = d.noite && d.noite.nota, fala;
  if(a != null && b != null) fala = b > a ? "De manhã " + a + ", agora " + b + ". Que bom." : b < a ? "De manhã " + a + ", agora " + b + ". Obrigada por me contar." : "De manhã e agora, " + b + ".";
  else fala = "Obrigada por me contar do seu dia.";
  mostra('<div class="rot">Fase 7 · Noite</div>' + companhia(e(fala)) +
    '<p class="sub">3 coisas boas de hoje (se quiser)</p><input class="f7e-in" maxlength="80" aria-label="Coisa boa 1"><input class="f7e-in" maxlength="80" aria-label="Coisa boa 2"><input class="f7e-in" maxlength="80" aria-label="Coisa boa 3">' +
    '<button class="btn" type="button" onclick="f7eBoaNoite()">Boa noite</button>');
}
window.f7eBoaNoite = function(){ tq(); fx("boa-noite"); var s = ler(), d = dia(s);
  d.boas = [].slice.call(document.querySelectorAll(".f7e-in")).map(function(i){ return i.value.trim(); }).filter(Boolean).length; grava(s);
  mostra('<div class="rot">Fase 7 · Noite</div>' + companhia("Até amanhã. Vou separar novas surpresas para você.") +
    '<button class="f7e-prev" type="button" onclick="f7eAmanha()">Passar para amanhã (só no teste)</button>' +
    '<button class="f7e-prev" type="button" onclick="f7eManha()">Voltar para a manhã (só no teste)</button>'); };
window.f7eAmanha = function(){ tq(); var s = ler(); s.pulo = (s.pulo || 0) + 1; grava(s); f7eManha(); };

/* só na prévia: rever o baú abrindo e os presentes de hoje (não chama a IA de novo: as surpresas de hoje ficam as mesmas) */
window.f7eDemoRitual = function(){ var s = ler(), d = dia(s); s.cartinha = null; d.abertas = 0; d.vendo = null; d.som = null; d.verTodas = false; grava(s);
  try{ window.BAU_FECHA_TESTE && window.BAU_FECHA_TESTE(); }catch(x){}
  if(!s.chave) return window.f7Chave(); window.f7eGira(); };
/* a entrada da Fase 7 na prévia */
window.f7Home = function(){ var s = ler(); if(!s.chave) return window.f7Chave(); if(!s.cartinha) return window.f7eCartinha(); return window.f7eManha(); };
})();
