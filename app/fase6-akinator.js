/* =====================================================================
   7entidos · FASE 6 · A GUARDIÃ DA FASE 7, jeito Akinator (08/12, ordem do Daniel 08h36) · SÓ NA PRÉVIA
   Mecânicas aprovadas na Sala da Fase 6 (9 de 10; "Monte o seu momento 10" ficou de fora), nesta ordem:
     Copos que enchem (a fase toda) · Eu aposto que… · Anti-horóscopo ×2 · Duelo de cenários ×2 · Situação nova ×2 ·
     Akinator do desempate (só enquanto faltar certeza) · Retrato cruzado + O retrato que ela ajusta · Final de pico → A Chave.
   Regras: só hipóteses que JUNTAM os sucos; cada resposta mexe nas chances do guarda-chuva (guarda-chuva.js);
   a próxima pergunta do desempate é a que mais separa as hipóteses em dúvida; para quando chega à META (90%, em guarda-chuva.js);
   nunca repete pergunta; a correção dela sempre vence; nunca explica "por que".
   Fora da prévia, continua a Fase 6 antiga (fase6.js).
   Guardado só no celular: "7e_fase6_ak" (andamento) e "7e_fase6" (fim, para a jornada saber que terminou).
   ===================================================================== */
(function(){
if(typeof PREVIA === "undefined" || !PREVIA || typeof mostra !== "function") return;
var K = "7e_fase6_ak";
var PASSOS = ["copos","aposta","anti","anti","duelo","duelo","situacao","situacao","desempate","retrato","ajusta","pico"];
var GENERICAS = ["Você gosta de momentos de paz, mas às vezes precisa de agito.","Você dá valor às pessoas próximas, mas também precisa do seu espaço.","Você é forte, mas às vezes se cobra demais."];
var SITUACOES = ["Você ganhou uma tarde livre numa cidade que não conhece. O que faz primeiro?","Choveu o dia todo e a casa está só pra você. O que você faz?"];
function G(){ return window.GC; }
function e(t){ return typeof esc === "function" ? esc(t) : String(t == null ? "" : t); }
function tq(){ try{ click(); }catch(x){} }
function noFim(){ try{ entrou = true; pos = R.length - 1; }catch(x){} }
function topo(){ try{ if(typeof window.rgSaiF4 === "function") window.rgSaiF4(); if(typeof window.rgTopo === "function") window.rgTopo("fase 6"); }catch(x){} }
function img(a){ return ((typeof NO_SITE !== "undefined" && NO_SITE) ? "/app/" : "") + a; }
function brisa(t){ return '<div class="rg-reforco"><img src="' + img("brisa-nova.jpg") + '" alt="Brisa"><p><small>Brisa</small>' + t + '</p></div>'; }
function ler(){ var s = null; try{ s = JSON.parse(localStorage.getItem(K) || "null"); }catch(x){} return s && s.v === 1 ? s : null; }
function grava(s){ try{ localStorage.setItem(K, JSON.stringify(s)); }catch(x){} }
function novo(){ return { v:1, i:0, n:0, atual:null, usadas:{}, comecou:Date.now() }; }
function sorteia(L, sal){ return L.map(function(x, i){ var h = 0, t = sal + "|" + i + "|" + x; for(var k = 0; k < t.length; k++){ h = (h * 31 + t.charCodeAt(k)) | 0; } return [h, x]; }).sort(function(a, b){ return a[0] - b[0]; }).map(function(x){ return x[1]; }); }
var CURTO = { soc:"quem você ama", pau:"o seu jeito de desligar", sen:"as boas sensações", con:"um agrado no fim", jei:"o seu jeito", des:"um bom desafio" };
function minus(t){ t = String(t || ""); return t.charAt(0).toLowerCase() + t.slice(1); }

var css = document.createElement("style");
css.textContent =
 ".f6k-copos{display:flex;gap:10px;justify-content:center;margin:2px 0 12px}" +
 ".f6k-copo{position:relative;width:40px;height:54px;border:2px solid rgba(246,239,226,.6);border-top:0;border-radius:0 0 12px 12px;overflow:hidden}" +
 ".f6k-copo i{position:absolute;left:0;right:0;bottom:0;background:linear-gradient(#ffd56a,#f5a742);transition:height .8s}" +
 ".f6k-copo b{position:absolute;inset:auto 0 -22px;text-align:center;font:700 14px Manrope,system-ui,sans-serif;color:#c9d1ea}" +
 ".f6k-copos.cheio .f6k-copo{box-shadow:0 0 18px #f5c542;border-color:#f5c542}" +
 ".f6k-ops{display:grid;gap:10px;margin:14px 0}" +
 ".f6k-op{all:unset;cursor:pointer;display:block;min-height:56px;box-sizing:border-box;padding:14px 16px;border-radius:16px;border:2px solid rgba(169,179,209,.4);background:rgba(32,48,100,.45);font-weight:700;font-size:19px;line-height:1.35}" +
 ".f6k-op.sel{border-color:#f5c542;box-shadow:0 0 0 3px rgba(245,197,66,.35)}" +
 ".f6k-res{min-height:30px;font-size:22px;font-weight:800;text-align:center;margin:8px 0}" +
 ".f6k-frase{font:600 24px/1.35 Fraunces,Georgia,serif;margin:12px 0 16px;text-align:center}" +
 ".f6k-card{padding:14px 16px;border-radius:16px;background:rgba(32,48,100,.55);border:1.5px solid rgba(169,179,209,.35);margin:10px 0}" +
 ".f6k-card p{margin:0 0 10px;font-size:19px;font-weight:700}.f6k-card.ok{border-color:#7ddb8b}.f6k-card.fora{opacity:.55}" +
 ".f6k-card .lin{display:flex;gap:8px;flex-wrap:wrap}.f6k-card .lin button{all:unset;cursor:pointer;flex:1;min-width:90px;min-height:56px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:18px;background:#203064;border:1.5px solid rgba(169,179,209,.4)}" +
 ".f6k-card .lin button.s{background:#f5c542;color:#15110a;border-color:#f5c542}" +
 ".f6k-txt{width:100%;box-sizing:border-box;min-height:56px;border-radius:14px;border:1.5px solid rgba(169,179,209,.5);background:#101a3a;color:#f4ecdc;font:400 18px Manrope,system-ui,sans-serif;padding:12px}";
document.head.appendChild(css);

/* ---------- Copos que enchem: cada copo é o suco de uma fase; enche com a certeza ---------- */
function nivelCopos(){ var g = G(); g.atualiza(); var m = g.META, z = g.dez();
  var dz = !z ? 0.2 : z.forca === "forte" ? 1 : z.forca === "media" ? 0.6 : 0.3;
  return [g.certeza("tema") / m, g.certeza("sentido") / m, dz, g.certeza("motivo") / m, g.certeza("tipo") / m].map(function(v){ return Math.max(0.12, Math.min(1, v)); }); }
function copos(){ var L = nivelCopos(), cheio = L.every(function(v){ return v >= 1; });
  return '<div class="f6k-copos' + (cheio ? ' cheio' : '') + '" aria-label="Os 5 copos">' + L.map(function(v, k){ return '<div class="f6k-copo"><i style="height:' + Math.round(v * 100) + '%"></i><b>' + (k + 1) + '</b></div>'; }).join("") + '</div><div style="height:18px"></div>'; }
function cab(t){ return '<div class="rot">Fase 6</div>' + copos() + (t ? '<h2 class="rg-q">' + t + '</h2>' : ''); }
function opcoes(L, acao){ return '<div class="f6k-ops">' + L.map(function(o, k){ return '<button class="f6k-op" type="button" onclick="' + acao + '(' + k + ',this)">' + e(o.t) + '</button>'; }).join("") + '</div><div class="f6k-res" id="f6kres" aria-live="polite"></div>'; }
var ocupado = false;
function segue(s, espera){ s.i++; s.atual = null; grava(s); ocupado = true; setTimeout(function(){ ocupado = false; passo(); }, espera || 0); }
function marca(btn){ try{ btn.parentNode.querySelectorAll("button").forEach(function(b){ b.disabled = true; }); btn.classList.add("sel"); vibra(10); }catch(x){} }
function diz(t){ var r = document.getElementById("f6kres"); if(r) r.textContent = t; }

/* ---------- montar cada passo com o que o guarda-chuva acha AGORA ---------- */
function monta(s, tipo){
  var g = G(); g.atualiza();
  var T = g.dist("tema"), M = g.dist("motivo"), P = g.dist("tipo"), sal = String(s.comecou);
  if(tipo === "aposta"){
    var forte = T[0].id, outros = sorteia(T.slice(1).map(function(x){ return x.id; }), sal).slice(0, 2);
    var ops = sorteia([forte].concat(outros), sal + "o").map(function(t){ return { t:sorteia(g.TRIO[t], sal + t)[0], hip:[{ dim:"tema", h:t }] }; });
    return { tipo:tipo, ops:ops, aposta:forte };
  }
  if(tipo === "anti"){
    var k = s.usadas.anti || 0;               /* 1ª vez: as hipóteses de cima · 2ª vez: as que ainda estão em dúvida (a 2ª colocada) */
    function pega(D, dim){ return k === 0 || g.certeza(dim) >= g.META ? D[0].id : D[1].id; }
    var t = pega(T, "tema"), m = pega(M, "motivo"), p = pega(P, "tipo");
    var A = { t:"Você se sente bem " + g.LUGAR[t] + ", " + g.MOT_FRASE[m] + ", e " + g.TIPO_FRASE[p] + ".", hip:[{ dim:"tema", h:t }, { dim:"motivo", h:m }, { dim:"tipo", h:p }] };
    var B = { t:sorteia(GENERICAS, sal)[k % GENERICAS.length], hip:[] };
    s.usadas.anti = k + 1;
    return { tipo:tipo, ops:sorteia([A, B], sal + k), dela:A.t };
  }
  if(tipo === "duelo"){
    var d = s.usadas.duelo || 0, a, b;
    if(d === 0){ a = M[0].id; b = M[1].id; } else { a = s.usadas.venceu || M[0].id; b = M.map(function(x){ return x.id; }).filter(function(x){ return x !== a && x !== s.usadas.perdeu; })[0]; }
    s.usadas.duelo = d + 1;
    return { tipo:tipo, q:"Sábado à tarde, o que você escolhe?", ops:sorteia([a, b], sal + "d" + d).map(function(m){ return { t:cap(g.MOT_CENARIO[m]), m:m, hip:[{ dim:"motivo", h:m }] }; }) };
  }
  if(tipo === "situacao"){
    var q = s.usadas.situacao || 0, ops2;
    if(q === 0) ops2 = M.slice(0, 3).map(function(x){ return { t:cap(g.MOT_CENARIO[x.id]), hip:[{ dim:"motivo", h:x.id }] }; });
    else ops2 = T.slice(0, 3).map(function(x){ return { t:sorteia(g.TRIO[x.id], sal + "s" + x.id)[1], hip:[{ dim:"tema", h:x.id }] }; });
    ops2 = sorteia(ops2.map(function(o){ return o.t; }), sal + "q" + q).map(function(t){ return ops2.find(function(o){ return o.t === t; }); });
    ops2.push({ t:"Outra coisa", outra:true, hip:[] });
    s.usadas.situacao = q + 1;
    return { tipo:tipo, q:SITUACOES[q], ops:ops2 };
  }
}
function cap(t){ t = String(t || ""); return t.charAt(0).toUpperCase() + t.slice(1); }

/* ---------- as telas ---------- */
function passo(){
  topo(); noFim();
  var s = ler(); if(!s){ s = novo(); grava(s); }
  var tipo = PASSOS[s.i]; if(!tipo) return pico(s);
  if(tipo === "copos"){
    return mostra(cab("") + brisa("Seus 5 copos já têm um pouco do que você me mostrou. Vamos encher?") +
      '<button class="btn" type="button" onclick="f6kSegue()">Vamos</button>');
  }
  if(tipo === "desempate") return desempate(s);
  if(tipo === "retrato") return retrato(s);
  if(tipo === "ajusta") return ajusta(s);
  if(tipo === "pico") return pico(s);
  if(!s.atual){ s.atual = monta(s, tipo); grava(s); }
  var a = s.atual;
  if(tipo === "aposta") return mostra(cab("Escolhe uma. Eu já fiz a minha aposta…") + opcoes(a.ops, "f6kAposta"));
  if(tipo === "anti") return mostra(cab("Qual dessas é você?") + opcoes(a.ops, "f6kEscolhe"));
  if(tipo === "duelo") return mostra(cab(a.q) + opcoes(a.ops, "f6kEscolhe"));
  if(tipo === "situacao") return mostra(cab(a.q) + opcoes(a.ops, "f6kEscolhe"));
}
window.f6kSegue = function(){ if(ocupado) return; tq(); var s = ler(); segue(s); };
window.f6kAposta = function(k, btn){ if(ocupado) return; tq(); var s = ler(), a = s.atual, o = a.ops[k]; marca(btn); s.n++;
  G().escolha(a.ops, k, "f6-aposta", "f6:aposta"); grava(s);
  if(o.hip[0].h === a.aposta){ diz("Eu sabia!"); return segue(s, 1500); }
  diz("Essa eu não esperava! O que te puxou nela?");
  setTimeout(function(){ var r = document.getElementById("f6kres"); if(!r) return;
    r.insertAdjacentHTML("afterend", '<input class="f6k-txt" id="f6kpuxou" maxlength="80" placeholder="Se quiser, escreve aqui" aria-label="O que te puxou nela?"><button class="btn" type="button" onclick="f6kPuxou()" style="margin-top:10px">Seguir</button>'); }, 400); };
window.f6kPuxou = function(){ tq(); var s = ler(), v = (document.getElementById("f6kpuxou") || {}).value || "";
  if(v.trim()) try{ FICHA.escreve(6, { id:"f6:puxou", tipo:"resposta-dela", item:v.trim().slice(0, 80), rotulo:v.trim().slice(0, 80), forca:"media" }); }catch(x){}
  segue(s); };
window.f6kEscolhe = function(k, btn){ if(ocupado) return; tq(); var s = ler(), a = s.atual, o = a.ops[k]; marca(btn); s.n++;
  var qid = "f6:" + a.tipo + ":" + s.i;
  if(a.tipo === "anti" && !o.hip.length){            /* escolheu a frase genérica: as pistas da frase dela perdem força */
    var dela = a.ops.find(function(x){ return x.hip.length; });
    G().aplica(dela.hip.map(function(x){ return { dim:x.dim, h:x.h, f:0.5 }; }), "f6-anti", qid);
  } else if(o.outra){ G().marca(qid, "f6-outra"); }
  else G().escolha(a.ops, k, "f6-" + a.tipo, qid);
  if(a.tipo === "duelo"){ s.usadas.venceu = o.m; s.usadas.perdeu = a.ops.find(function(x){ return x !== o; }).m; }
  diz("Anotado."); grava(s);
  if(o.outra){ setTimeout(function(){ var r = document.getElementById("f6kres"); if(!r) return;
    r.insertAdjacentHTML("afterend", '<input class="f6k-txt" id="f6kpuxou" maxlength="80" placeholder="Conta aqui, se quiser" aria-label="Outra coisa"><button class="btn" type="button" onclick="f6kPuxou()" style="margin-top:10px">Seguir</button>'); }, 300); return; }
  segue(s, 900); };

/* ---------- Akinator do desempate: só enquanto faltar certeza; a pergunta que mais separa ---------- */
var OPS5 = [["sim","Sim"],["prov","Provavelmente"],["naosei","Não sei"],["provnao","Provavelmente não"],["nao","Não"]];
function desempate(s){
  var g = G(); g.atualiza();
  var q = s.n < g.LIMITE_FASE6 ? g.proxima(["tema","sentido","motivo","tipo","dez"], "f6-desempate") : null;
  if(!q) return segue(s);
  s.atual = q; grava(s);
  mostra(cab(e(q.texto)) + '<div class="f6k-ops">' +
    (q.dim === "dez" ? '<button class="f6k-op" type="button" onclick="f6kDes(\'sim\',this)">Sim</button><button class="f6k-op" type="button" onclick="f6kDes(\'nao\',this)">Não</button>'
      : OPS5.map(function(o){ return '<button class="f6k-op" type="button" onclick="f6kDes(\'' + o[0] + '\',this)">' + o[1] + '</button>'; }).join("")) + '</div>');
}
window.f6kDes = function(r, btn){ if(ocupado) return; tq(); var s = ler(), q = s.atual; marca(btn); s.n++;
  if(q.dim === "dez"){ G().confirmaDez(r === "sim"); G().marca("dez", "f6-desempate"); }
  else G().respostaSimNao(q.dim, q.h, r, "f6-desempate", q.qid);
  s.atual = null; grava(s); ocupado = true; setTimeout(function(){ ocupado = false; desempate(ler()); }, 350); };

/* ---------- Retrato cruzado (junta 3 sucos) ---------- */
function retrato(s){
  var g = G(); g.atualiza(); var t = g.topo("tema").id, m = g.topo("motivo").id, z = g.dez();
  var fim = z && z.forca !== "fraca" ? ", e o seu 10 é " + minus(z.rotulo) + "." : ", e " + g.TIPO_FRASE[g.topo("tipo").id] + ".";
  var frase = "Pelo que você me mostrou: você recarrega " + g.LUGAR[t] + ", " + g.MOT_FRASE[m] + fim;
  s.atual = { t:t, m:m }; grava(s);
  mostra(cab("") + brisa("Pelo que você me mostrou…") + '<p class="f6k-frase">' + e(frase.replace("Pelo que você me mostrou: ", "")) + '</p>' +
    '<div class="f6k-ops"><button class="f6k-op" type="button" onclick="f6kRetrato(\'sim\',this)">Sou eu</button><button class="f6k-op" type="button" onclick="f6kRetrato(\'quase\',this)">Quase</button><button class="f6k-op" type="button" onclick="f6kRetrato(\'nao\',this)">Não sou eu</button></div>');
}
window.f6kRetrato = function(r, btn){ if(ocupado) return; tq(); var s = ler(), a = s.atual; marca(btn); s.n++;
  var f = r === "sim" ? 4 : r === "quase" ? 1.5 : 0.3;
  G().aplica([{ dim:"tema", h:a.t, f:f }, { dim:"motivo", h:a.m, f:f }], "f6-retrato", "f6:retrato");
  segue(s, 400); };

/* ---------- O retrato que ela ajusta: 5 cartões; tira ou troca o que não for ela (a correção dela vence) ---------- */
function cartoes(){
  var g = G(); g.atualiza(); var z = g.dez(), est = g.estado();
  var L = [
    { dim:"tema", t:"Você se sente bem " + g.LUGAR[g.topo("tema").id] + "." },
    { dim:"motivo", t:"O que te move: " + g.NOME.motivo[g.topo("motivo").id] + ", " + g.MOT_FRASE[g.topo("motivo").id] + "." },
    { dim:"dez", t:z ? "O seu 10: " + z.rotulo + "." : null },
    { dim:"sentido", t:"O seu sentido mais forte: " + g.NOME.sentido[g.topo("sentido").id] + "." },
    { dim:"tipo", t:"Você é " + g.NOME.tipo[g.topo("tipo").id] + ": " + g.TIPO_FRASE[g.topo("tipo").id] + "." } ];
  return L.filter(function(c){ return c.t; }).map(function(c){
    c.ok = c.dim === "dez" ? est.dez === "sim" : !!est.corr[c.dim]; c.fora = c.dim === "dez" ? est.dez === "nao" : !!(est.fora || {})[c.dim]; return c; });
}
function ajusta(s){
  var L = cartoes();
  mostra(cab("O seu retrato") + '<p class="sub">Tira ou troca o que não for você. O que ficar é o que eu vou usar.</p>' +
    L.map(function(c){ return '<div class="f6k-card' + (c.ok ? ' ok' : '') + (c.fora ? ' fora' : '') + '"><p>' + e(c.t) + '</p>' +
      (c.ok ? '<p style="color:#7ddb8b;margin:0">Combinado.</p>' : c.fora ? '<p style="margin:0">Tirei.</p>' :
      '<div class="lin"><button class="s" type="button" onclick="f6kCard(\'' + c.dim + '\',\'ok\')">É isso</button>' +
      (c.dim !== "dez" ? '<button type="button" onclick="f6kCard(\'' + c.dim + '\',\'troca\')">Trocar</button>' : '') +
      '<button type="button" onclick="f6kCard(\'' + c.dim + '\',\'tira\')">Tirar</button></div>') + '</div>'; }).join("") +
    '<button class="btn" type="button" onclick="f6kPronto()">Pronto</button>');
}
window.f6kCard = function(dim, acao){ tq(); var g = G(), st = g.estado();
  if(dim === "dez"){ g.confirmaDez(acao === "ok"); return ajusta(ler()); }
  if(acao === "ok"){ g.corrige(dim, g.topo(dim).id, "f6-retrato-ajusta"); return ajusta(ler()); }
  if(acao === "tira"){ g.tira(dim, "f6-retrato-ajusta"); st = g.estado(); st.fora = st.fora || {}; st.fora[dim] = 1; g.grava(st); g.atualiza(); return ajusta(ler()); }
  /* trocar: ela escolhe a certa */
  var L = g.dist(dim).slice(1);
  function rot(id){ return dim === "tema" ? cap(g.LUGAR[id]) : dim === "motivo" ? g.NOME.motivo[id] + ": " + g.MOT_FRASE[id] : dim === "tipo" ? g.NOME.tipo[id] + ": " + g.TIPO_FRASE[id] : g.NOME[dim][id]; }
  mostra(cab("O que tem mais a ver com você?") + '<div class="f6k-ops">' + L.map(function(x){ return '<button class="f6k-op" type="button" onclick="f6kTroca(\'' + dim + '\',\'' + x.id + '\')">' + e(rot(x.id)) + '</button>'; }).join("") +
    '<button class="f6k-op" type="button" onclick="f6kCard(\'' + dim + '\',\'tira\')">Nenhuma dessas</button></div>'); };
window.f6kTroca = function(dim, id){ tq(); G().corrige(dim, id, "f6-retrato-ajusta"); ajusta(ler()); };
window.f6kPronto = function(){ tq(); var s = ler(); segue(s); };

/* ---------- Final de pico (com festa) → A Chave ---------- */
function pico(s){
  var g = G(); g.atualiza(); var R = null; try{ R = F6_RESUMO(); }catch(x){}
  var coisas = [];
  try{ var t = g.topo("tema").id; Object.keys(R.fase1.gostos).forEach(function(sid){ var r = R.fase1.gostos[sid]; if(coisas.length < 2 && window.F1_TEMAS && F1_TEMAS.temasDe(r).indexOf(t) >= 0) coisas.push(minus(r)); }); }catch(x){}
  var z = g.dez(); if(z && z.forca !== "fraca") coisas.push(minus(z.rotulo)); else coisas.push(CURTO[g.topo("motivo").id]);
  var lista = coisas.length > 1 ? coisas.slice(0, -1).join(", ") + " e " + coisas[coisas.length - 1] : coisas[0];
  try{ localStorage.setItem("7e_fase6", JSON.stringify({ v:3, fim:Date.now(), ak:true })); }catch(x){}
  s.fim = s.fim || Date.now(); grava(s);
  mostra('<div class="rot">Fase 6 completa</div>' + copos() + brisa("Você me mostrou " + e(lista) + ". Agora eu sei o que te faz bem. Vamos começar?") +
    (nivelCopos().every(function(v){ return v >= 1; }) ? '<h2>Seus copos estão cheios.</h2>' : '<h2>Você terminou a Fase 6.</h2>') + (window.plantaFestaHTML ? (function(){ try{ return plantaFestaHTML(6); }catch(x){ return ""; } })() : "") +
    '<button class="btn" type="button" onclick="f6kChave()">Vamos</button>',
    function(){ try{ vibra([10,40,10]); if(typeof somVitoria === "function") somVitoria(); }catch(x){} });
}
window.f6kChave = function(){ tq();
  try{ window.FICHA && FICHA.marcaFase(6); }catch(x){} try{ LIB.terminou(6); }catch(x){}
  if(typeof window.f7Chave === "function") return window.f7Chave();
  if(typeof window.jfAbre === "function") return window.jfAbre(7); };

/* a entrada da Fase 6 na prévia */
window.f6Validacao = function(){
  noFim(); try{ localStorage.setItem("7e_fase3_ativa", "1"); }catch(x){}
  if(!window.GC){ return; }
  var s = ler(), velho = null; try{ velho = JSON.parse(localStorage.getItem("7e_fase6") || "null"); }catch(x){}
  if(s && !velho && s.fim){ s = null; }                      /* "Começar de novo" apagou o fim: recomeça do zero */
  if(!s){ s = novo(); grava(s);
    topo(); return mostra('<div class="rot">Fase 6</div>' + brisa("Agora eu confiro com você o que percebi até aqui. Uns 9 minutos, e dá para pausar quando quiser.") +
      '<h2>Vamos conferir juntas?</h2><p class="sub">Não tem resposta certa. É só escolher o que tem mais a ver com você hoje.</p>' +
      '<button class="btn" type="button" onclick="f6kComeca()">Começar</button>'); }
  passo();
};
window.f6kComeca = function(){ tq(); passo(); };
})();
