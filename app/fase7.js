/* =====================================================================
   7entidos · FASE 7 · SENSAÇÕES DO DIA · Bloco 4 da liberação (01/12, branch liberacao-fases)
   Segue o "Mapa de liberação" fechado em 01/12. Usa LIB (liberacao.js) para o relógio, o dia (vira às 5h),
   a semana (recomeça na segunda-feira às 5h) e o plano.

   1. Sensações fixas do dia: Grátis = manhã · Pro = manhã e tarde · Premium = manhã, tarde e noite.
      Manhã a partir das 5h, tarde a partir das 12h, noite a partir das 18h. Cada uma fica a mesma o dia todo.
      As sensações vêm das opções dos 7 sentidos (as mesmas da Fase 1, cada uma com a sua foto), escolhidas
      pelo que ELA mostrou: o que escolheu na Fase 1, o jogo que mais curtiu na Fase 2, a régua e a Rodada do Coringa.
      Nunca volta o que ela marcou como "Não é para mim" (nem os "nãos" das outras fases).
   2. "Pedir mais": Grátis não tem · Pro até 3 por dia · Premium até 6 por dia (zera às 5h).
      Quando acaba: "Por hoje é só. Amanhã tem sensações novas esperando por você." Sem preço, sem compra, sem falar de plano.
   3. Refazer uma fase: Grátis 1 por semana · Pro 5 por semana · Premium sem limite.
   4. Rodada do Coringa (uns 5 minutos): perguntas e desafios que ela ainda não viu. Grátis 1 · Pro 2 · Premium 3 por semana.
   Planos que ela não tem nunca aparecem (nada de "isto é do Premium"). Tudo fica só no celular (localStorage "7e_fase7").
   ===================================================================== */
(function(){
if(typeof window.LIB === "undefined" || typeof mostra !== "function" || typeof SENT === "undefined") return;

var LIMITES = {
  gratis:  { slots:["manha"],                 mais:0, refazer:1,        coringa:1 },
  pro:     { slots:["manha","tarde"],         mais:3, refazer:5,        coringa:2 },
  premium: { slots:["manha","tarde","noite"], mais:6, refazer:Infinity, coringa:3 }
};
var SLOT = { manha:{ nome:"manhã", hora:5 }, tarde:{ nome:"tarde", hora:12 }, noite:{ nome:"noite", hora:18 } };
var FIM_LIMITE = "Por hoje é só. Amanhã tem sensações novas esperando por você.";
var K = "7e_fase7";
function lim(){ return LIMITES[LIB.plano().tipo] || LIMITES.gratis; }
function e(t){ return typeof esc === "function" ? esc(t) : String(t); }
function tq(){ try{ click(); }catch(x){} }
function brisa(t){ return '<div class="rg-reforco"><img src="' + ((typeof NO_SITE !== "undefined" && NO_SITE) ? "/app/" : "") + 'brisa-nova.jpg" alt="Brisa"><p><small>Brisa</small>' + t + '</p></div>'; }
function topo(){ try{ if(typeof window.rgSaiF4 === "function") window.rgSaiF4(); if(typeof window.rgTopo === "function") window.rgTopo("fase 7 · sensações do dia"); }catch(x){} }
function noFim(){ try{ entrou = true; pos = R.length - 1; }catch(x){} }

/* ---------- o que fica guardado ---------- */
function ler(){ var s = null; try{ s = JSON.parse(localStorage.getItem(K) || "null"); }catch(x){}
  if(!s || s.v !== 1) s = { v:1, dias:{}, reac:{}, vistas:{}, coringa:{ rodadas:[], perguntas:{}, desafios:{} }, refazer:[] };
  return s; }
function grava(s){ try{ localStorage.setItem(K, JSON.stringify(s)); }catch(x){} }
function hojeDe(s){ var d = LIB.hoje(); s.dias[d] = s.dias[d] || { pediu:0, extras:[] }; return s.dias[d]; }

/* ---------- as sensações possíveis (as opções dos 7 sentidos, com foto) ---------- */
/* só à noite / só de manhã ou à tarde / só na época certa / com esforço (só se ela mesma escolheu na Fase 1) */
var SO_NOITE = ["Céu estrelado","Cidade iluminada à noite","Silêncio da madrugada","Pés para cima no fim do dia"];
var NAO_NOITE = ["Passarinhos de manhã","Espreguiçar ao acordar","Pôr do sol na praia","Cochilo da tarde","Café passando"];
var ESFORCO = ["Correr","Nadar no mar","Subir uma trilha","Pular ondas","Andar de bicicleta","Cansaço bom depois de exercício","Hidroginástica"];
function daEpoca(nome){ var d = new Date(LIB.agora()), m = d.getMonth(), dia = d.getDate();
  if(nome === "Árvore de Natal acesa") return m === 11;
  if(nome === "Fogos de Ano Novo") return (m === 11 && dia >= 26) || (m === 0 && dia <= 1);
  return true; }
function todas(){ var L = []; SENT.forEach(function(s){ (window.f1Vis ? f1Vis(s.id) : (s.o || []).map(function(_, j){ return j; })).forEach(function(j){ var nome = s.o[j]; L.push({ k:s.id + "|" + nome, sid:s.id, j:j, nome:nome, som:(s.sons || [])[j] || "" }); }); }); return L; }
function porChave(k){ var p = String(k).split("|"), s = SENT.find(function(x){ return x.id === p[0]; }); if(!s) return null; var j = s.o.indexOf(p[1]); return j < 0 ? null : { k:k, sid:s.id, j:j, nome:p[1], som:(s.sons || [])[j] || "" }; }

/* ---------- o que ela mostrou (a ficha) ---------- */
function pistas(){
  var p = { gosto:{}, curtiu:{}, regua:{}, coringa:{}, f6sent:{}, f6tema:{}, f6retesta:{} };
  try{ var F = FICHA.carrega();
    (F.gavetas.gostos || []).forEach(function(x){ if(x.tipo === "gosto" && x.rotulo){ var sid = (x.pecas && x.pecas.sentidos || [])[0]; if(sid) p.gosto[sid] = x.rotulo; } });
    (F.gavetas.jogo || []).forEach(function(x){ var sid = (x.pecas && x.pecas.sentidos || [])[0]; if(sid && x.extra && x.extra.curtiu != null) p.curtiu[sid] = +x.extra.curtiu; });
    (F.gavetas.regua || []).forEach(function(x){ if(x.forca === "fraca") return; ((x.pecas && x.pecas.sentidos) || []).forEach(function(sid){ p.regua[sid] = (p.regua[sid] || 0) + 1; }); });
  }catch(x){}
  var s = ler(); Object.keys(s.coringa.perguntas).forEach(function(q){ var r = s.coringa.perguntas[q]; if(!r || !r.sentidos) return; r.sentidos.forEach(function(sid){ p.coringa[sid] = (p.coringa[sid] || 0) + 1; }); });
  /* Bloco B · o que a Fase 6 (Validação) confirmou: forte pesa mais; correção dela vale na hora; o que não confirmou volta para ser testado */
  try{ var v6 = JSON.parse(localStorage.getItem("7e_fase6") || "null"); if(v6 && v6.v === 2 && v6.pistas) Object.keys(v6.pistas).forEach(function(k){ var x = v6.pistas[k], a = k.split(":");
    if(a[0] === "gosto" && x.forca === "forte" && x.valor) p.gosto[a[1]] = x.valor;
    else if(a[0] === "sentido") (x.forca === "forte" ? p.f6sent : p.f6retesta)[a[1]] = 1;
    else if(a[0] === "tema"){ if(x.forca === "forte") p.f6tema[a[1]] = 1; else if(!x.negada) p.f6retesta["tema:" + a[1]] = 1; } }); }catch(x){}
  return p;
}
function semente(t){ var h = 2166136261; t = String(t); for(var i = 0; i < t.length; i++){ h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; }
function nota(it, slot, P, s, hoje){
  if(s.reac[it.k] === "nao") return -1e9;
  try{ if(window.FICHA && FICHA.podeSugerir && !FICHA.podeSugerir(it.nome)) return -1e9; }catch(x){}
  if(!daEpoca(it.nome)) return -1e9;
  if(slot !== "noite" && SO_NOITE.indexOf(it.nome) >= 0) return -1e9;
  if(slot === "noite" && NAO_NOITE.indexOf(it.nome) >= 0) return -1e9;
  if(ESFORCO.indexOf(it.nome) >= 0 && P.gosto[it.sid] !== it.nome) return -1e9;   /* com esforço: só se ela mesma escolheu */
  var n = 0;
  if(P.gosto[it.sid] === it.nome) n += 8;
  if(P.f6sent[it.sid]) n += 2;
  if(window.F1_TEMAS){ var tt = F1_TEMAS.temasDe(it.nome); tt.forEach(function(t){ if(P.f6tema[t]) n += 1.5; else if(P.f6retesta["tema:" + t]) n += 0.5; }); }   /* o que ela mesma escolheu na Fase 1 vem primeiro */
  n += 1.5 * (P.curtiu[it.sid] || 0) + Math.min(3, P.regua[it.sid] || 0) + Math.min(3, P.coringa[it.sid] || 0);
  if(s.reac[it.k] === "gostei") n += 2;
  var v = s.vistas[it.k]; if(v != null && hoje - v < 7) n -= 40 - 4*(hoje - v);   /* não repete na mesma semana */
  return n + 2.5 * semente(hoje + "|" + slot + "|" + it.k);                       /* um pouco de variedade */
}
function escolhe(slot, s, evita){
  var hoje = LIB.hoje(), P = pistas(), L = todas().filter(function(it){ return evita.indexOf(it.k) < 0; });
  L.sort(function(a, b){ return nota(b, slot, P, s, hoje) - nota(a, slot, P, s, hoje); });
  var it = L[0]; if(!it || nota(it, slot, P, s, hoje) < -1e8) return null;
  s.vistas[it.k] = hoje; return it.k;
}
function doDia(s){ var d = hojeDe(s); return ["manha","tarde","noite"].map(function(x){ return d[x]; }).concat(d.extras).filter(Boolean); }
/* o horário de agora (o dia começa às 5h): manhã, tarde ou noite */
function periodo(){ var h = new Date(LIB.agora()).getHours(); return (h >= 18 || h < 5) ? 3 : h >= 12 ? 2 : 1; }

/* ---------- 1 · a tela do dia ---------- */
function cartao(k, rot){
  var it = porChave(k); if(!it) return "";
  var s = ler(), r = s.reac[k], img = "";
  try{ img = '<img class="f7-ft" src="' + foto(it.sid, it.j) + '" alt="" onerror="this.remove()">'; }catch(x){}
  var sentido = (SENT.find(function(x){ return x.id === it.sid; }) || {}).s || "";
  var ouvir = it.som && typeof SONS_OK !== "undefined" && SONS_OK.indexOf(it.som) >= 0 ? '<button class="ouvir f7-ouvir" type="button" onclick="tocarAmbiente(\'' + it.som + '\',this)">Ouvir</button>' : "";
  return '<div class="f7-c">' + img + '<div class="f7-tx"><small>' + e(rot) + ' · ' + e(sentido) + '</small><b>' + e(it.nome) + '</b>' + ouvir +
    '<div class="f7-bt">' + (r === "gostei" ? '<span class="f7-ok">' + (window.IC7?IC7("💛","coracoes"):"💛") + ' Você gostou</span>' : r === "nao" ? '<span class="f7-ok">Anotado: não é para você</span>' :
      '<button type="button" onclick="f7Reage(\'' + encodeURIComponent(k) + '\',\'gostei\')">Gostei</button><button type="button" class="sec" onclick="f7Reage(\'' + encodeURIComponent(k) + '\',\'nao\')">Não é para mim</button>') +
    '</div></div></div>';
}
window.f7Home = function(){
  noFim(); topo();
  try{ localStorage.setItem("7e_fase3_ativa","1"); }catch(x){}
  try{ if(window.FICHA && FICHA.marcaFase) FICHA.marcaFase(7); }catch(x){}
  var s = ler(), d = hojeDe(s), L = lim(), per = periodo(), html = "", falta = [];
  L.slots.forEach(function(sl, i){
    if(i + 1 <= per){ if(!d[sl]) d[sl] = escolhe(sl, s, doDia(s)); if(d[sl]) html += cartao(d[sl], "Sua sensação da " + SLOT[sl].nome); }
    else falta.push("A da " + SLOT[sl].nome + " chega às " + SLOT[sl].hora + "h.");
  });
  if(L.mais > 0) d.extras.forEach(function(k){ html += cartao(k, "Mais uma para hoje"); });   /* Bloco 5: quando o plano acaba, as extras do dia saem junto com o "Pedir mais" */
  grava(s);
  var resta = L.mais - d.pediu, mais;
  if(L.mais > 0 && resta > 0) mais = '<div class="f7-mais"><button class="btn" type="button" onclick="f7PedeMais()">Pedir mais uma</button><p class="sub">Você ainda pode pedir mais ' + resta + ' hoje.</p></div>';
  else mais = (falta.length ? "" : '<p class="f7-fim">' + FIM_LIMITE + '</p>');
  mostra('<div class="rot">Fase 7 · Sensações do dia</div>' + brisa("Escolhi estas pensando em tudo o que você me mostrou. Quando puder, vá atrás delas.") +
    (window.botaoBrisa ? botaoBrisa("brisa-014.mp3", "Escolhi estas pensando em tudo o que você me mostrou. Quando puder, vá atrás delas.") : "") +
    '<h2>Suas sensações de hoje</h2>' + html + (falta.length ? '<p class="f7-falta">' + falta.join(" ") + '</p>' : "") + mais + missaoHTML() + flowHTML() + extrasHTML(),
    function(){ try{ document.querySelectorAll(".f7-c").forEach(function(c){ c.classList.add("on"); }); }catch(x){} });
};
window.f7Reage = function(kk, r){ tq(); var k = decodeURIComponent(kk), s = ler(); s.reac[k] = r; grava(s);
  if(r === "nao"){ try{ var it = porChave(k); if(it && window.FICHA && FICHA.nao) FICHA.nao(7, { id:"f7:nao:" + k, tipo:"sensacao-recusada", itens:[it.nome], rotulos:[it.nome], pecas:{ sentidos:[it.sid] } }); }catch(x){} }
  f7Home(); };

/* ---------- 2 · pedir mais ---------- */
window.f7PedeMais = function(){ tq(); var s = ler(), d = hojeDe(s), L = lim();
  if(d.pediu >= L.mais) return f7Home();
  var k = escolhe(["manha","tarde","noite"][periodo() - 1], s, doDia(s));
  if(k){ d.extras.push(k); d.pediu++; }
  grava(s); f7Home();
  setTimeout(function(){ var c = document.querySelectorAll(".f7-c"); if(c.length) c[c.length - 1].scrollIntoView({ behavior:"smooth", block:"center" }); }, 120); };

/* ---------- 3 e 4 · refazer uma fase e Rodada do Coringa (contadas por semana, desde segunda-feira às 5h) ---------- */
function daSemana(lista){ var w = LIB.semanaDe(LIB.agora()); return (lista || []).filter(function(t){ return LIB.semanaDe(t) === w; }).length; }
/* ---------- Bloco B · Missão do dia e Caça ao Flow (vieram da Fase 6 / Sala 23, porque pedem o dia seguinte) ----------
   Missão do dia: uma sugestão para fazer hoje ("Topo!" ou "Hoje não"); no dia seguinte, 1 pergunta com nota de 0 a 10.
   Caça ao Flow: só dentro do app, sem aviso extra: "Hoje teve um momento em que o tempo voou?". Uma vez por dia.
   A nota da missão e o flow viram pista (forte com nota 8 ou mais) para as próximas sensações. Tudo só no celular. */
var MISSOES = (typeof OFERTAS !== "undefined" ? OFERTAS : []);
function missaoDoDia(s){ var d = LIB.hoje(); s.missao = s.missao || {}; if(s.missao[d]) return s.missao[d];
  var usadas = {}; Object.keys(s.missao).forEach(function(k){ usadas[s.missao[k].id] = 1; });
  var L = MISSOES.filter(function(o){ return !usadas[o.id]; }); if(!L.length) L = MISSOES.slice();
  if(!L.length) return null;
  var o = L[Math.floor(semente(d + "|missao") * L.length)]; s.missao[d] = { id:o.id }; grava(s); return s.missao[d]; }
function missaoHTML(){ var s = ler(); if(!MISSOES.length) return "";
  var ontem = (s.missao || {})[LIB.hoje() - 1];
  if(ontem && ontem.topo && ontem.nota == null){ var oo = MISSOES.find(function(x){ return x.id === ontem.id; }) || { t:"" };
    return '<div class="f7-ext"><div class="rot">A missão de ontem</div><p class="f7-mis">' + e(oo.t) + '</p><p class="sub">De 0 a 10, como foi?</p><div class="f7-notas">' +
      [0,1,2,3,4,5,6,7,8,9,10].map(function(n){ return '<button type="button" onclick="f7MissaoNota(' + n + ')">' + n + '</button>'; }).join("") +
      '</div><button class="f7-sem" type="button" onclick="f7MissaoNota(-1)">Não deu para fazer</button></div>'; }
  var m = missaoDoDia(s); if(!m) return ""; var o = MISSOES.find(function(x){ return x.id === m.id; }) || { t:"" };
  return '<div class="f7-ext"><div class="rot">Missão do dia</div><p class="f7-mis">' + e(o.t) + '</p>' +
    (m.topo ? '<p class="sub">Combinado! Amanhã eu te pergunto como foi.</p>' : m.topo === false ? '<p class="sub">Tudo bem. Amanhã tem outra.</p>' :
      '<div class="f7-bt"><button type="button" onclick="f7Missao(1)">Topo!</button><button type="button" class="sec" onclick="f7Missao(0)">Hoje não</button></div>') + '</div>'; }
window.f7Missao = function(ok){ tq(); var s = ler(), m = missaoDoDia(s); m.topo = !!ok; grava(s); f7Home(); };
window.f7MissaoNota = function(n){ tq(); var s = ler(), m = s.missao[LIB.hoje() - 1]; if(!m) return f7Home();
  m.nota = n < 0 ? "nao-fez" : n; grava(s);
  try{ var o = MISSOES.find(function(x){ return x.id === m.id; }); if(o && n >= 0 && window.FICHA && FICHA.escreve) FICHA.anotaCorrecao && FICHA.anotaCorrecao(7, { id:"f7:missao:" + m.id, tipo:"missao", item:o.t, rotulo:o.t, de:null, para:String(n) }); }catch(x){}
  f7Home(); };
function flowHTML(){ var s = ler(), d = LIB.hoje(); s.flow = s.flow || {}; var f = s.flow[d];
  if(f) return f.sim ? '<div class="f7-ext"><div class="rot">Caça ao Flow</div><p class="sub">Anotado: hoje o tempo voou' + (f.oque ? ' com ' + e(f.oque.toLowerCase()) : '') + '. ' + (window.IC7?IC7("💛","coracoes"):"💛") + '</p></div>' : "";
  return '<div class="f7-ext"><div class="rot">Caça ao Flow</div><p class="f7-mis">Hoje teve um momento em que o tempo voou?</p>' +
    '<div class="f7-bt"><button type="button" onclick="f7Flow(1)">Teve sim</button><button type="button" class="sec" onclick="f7Flow(0)">Hoje não</button></div></div>'; }
window.f7Flow = function(sim){ tq(); var s = ler(), d = LIB.hoje(); s.flow = s.flow || {};
  if(!sim){ s.flow[d] = { sim:false }; grava(s); return f7Home(); }
  var hoje = doDia(s).map(porChave).filter(Boolean);
  topo(); mostra('<div class="rot">Caça ao Flow</div><h2 class="rg-q">O tempo voou fazendo o quê?</h2><div class="f7-ext">' +
    hoje.map(function(it){ return '<button class="f7-it" type="button" onclick="f7FlowO(\'' + encodeURIComponent(it.k) + '\')"><b>' + e(it.nome) + '</b></button>'; }).join("") +
    '<button class="f7-it" type="button" onclick="f7FlowO(\'\')"><b>Outra coisa</b></button></div>'); };
window.f7FlowO = function(kk){ tq(); var s = ler(), d = LIB.hoje(), k = decodeURIComponent(kk || ""), it = k ? porChave(k) : null; s.flow = s.flow || {};
  s.flow[d] = { sim:true, oque:it ? it.nome : null }; if(it){ s.reac[k] = s.reac[k] || "gostei"; } grava(s); f7Home(); };

function extrasHTML(){
  var s = ler(), L = lim(), cRest = L.coringa - daSemana(s.coringa.rodadas), rRest = L.refazer - daSemana(s.refazer);
  var cTxt = cRest > 0 ? (cRest === 1 ? "Você tem 1 nesta semana." : "Você tem " + cRest + " nesta semana.") : "A próxima rodada chega na segunda-feira.";
  var rTxt = rRest === Infinity ? "Quando quiser." : rRest > 0 ? (rRest === 1 ? "Você pode refazer 1 fase nesta semana." : "Você pode refazer " + rRest + " fases nesta semana.") : "Na segunda-feira você pode refazer de novo.";
  return '<div class="f7-ext"><div class="rot">Mais para você</div>' +
    '<button class="f7-it" type="button" ' + (cRest > 0 ? 'onclick="f7Coringa()"' : 'disabled') + '><b>🃏 Rodada do Coringa</b><small>Uns 5 minutos de perguntas e desafios que você ainda não viu. ' + cTxt + '</small></button>' +
    '<button class="f7-it" type="button" ' + (rRest > 0 ? 'onclick="f7Refazer()"' : 'disabled') + '><b>↺ Refazer uma fase</b><small>' + rTxt + '</small></button></div>';
}
var NOMES = ["","Escolhas","Jogos","A sua régua","Motivos","Testes","Validação"];
window.f7Refazer = function(){ tq(); topo(); noFim();
  var L = []; if(LIB.info(2).terminou) L.push([1, "Fases 1 e 2 · Escolhas e Jogos", "Recomeça das escolhas da Fase 1."]);
  [3,4,5,6].forEach(function(n){ if(LIB.info(n).terminou) L.push([n, "Fase " + n + " · " + NOMES[n], ""]); });
  mostra('<div class="rot">Refazer uma fase</div><h2>Qual fase você quer fazer de novo?</h2>' +
    '<p class="sub">As respostas daquela fase são apagadas e você faz de novo. O resto da sua jornada continua igual.</p>' +
    '<div class="f7-ext">' + L.map(function(x){ return '<button class="f7-it" type="button" onclick="' + (x[0] <= 2 ? 'f7Refaz12()' : 'f7RefazerConfirma(' + x[0] + ')') + '"><b>' + x[1] + '</b>' + (x[2] ? '<small>' + x[2] + '</small>' : '') + '</button>'; }).join("") + '</div>' +
    '<button class="btn sec" type="button" onclick="f7Home()">Voltar</button>'); };
/* 01/12 (decisão do Daniel): antes de recomeçar as Fases 1 e 2, um aviso simples com "Sim" e "Não" */
window.f7Refaz12 = function(){ tq(); topo();
  mostra('<div class="rot">Refazer uma fase</div><h2>Isso recomeça as Fases 1 e 2. Quer continuar?</h2>' +
    '<div class="f7-ext"><button class="btn" type="button" onclick="f7RefazerConfirma(1)">Sim</button><button class="btn sec" type="button" onclick="f7Refazer()">Não</button></div>'); };
window.f7RefazerConfirma = function(n){ tq(); var s = ler(), L = lim(); if(L.refazer - daSemana(s.refazer) <= 0) return f7Home();
  s.refazer.push(LIB.agora()); grava(s);
  try{
    if(n <= 2){ if(typeof recomecar === "function") return recomecar(); }
    if(n === 3 && typeof window.rgZera === "function"){ window.rgZera(); return; }
    if(n === 4 && typeof window.rgRecomecaF4 === "function"){ window.rgRecomecaF4(); return; }
    if(n === 5 && typeof window.tiZera === "function"){ window.tiZera(); return window.tiAbre(); }
    if(n === 6){ localStorage.removeItem("7e_fase6"); return window.f6Abre(); }
  }catch(x){}
  f7Home(); };

/* Rodada do Coringa: 2 perguntas + 1 desafio que ela ainda não viu */
var PERGUNTAS = ["Qual cheiro te leva para a infância?","Que música te faz dançar sozinha?","Qual comida tem gosto de casa de vó?","Que paisagem você queria ver da janela hoje?","Que som te acalma na hora de dormir?","Qual sobremesa você nunca recusa?","Onde você tiraria um cochilo agora?","Qual cor te deixa de bom humor?","Qual foi o último pôr do sol que você parou para ver?","Qual toque te acalma num dia difícil?"];
var DESAFIOS = (typeof OFERTAS !== "undefined" ? OFERTAS : []).map(function(o){ return [o.id, o.t]; });
var rodada = null;
window.f7Coringa = function(){ tq(); var s = ler(), L = lim(); if(L.coringa - daSemana(s.coringa.rodadas) <= 0) return f7Home();
  /* 01/12 (decisão do Daniel): primeiro as que ela nunca viu; quando acabarem, voltam as vistas há mais tempo */
  var vis = s.coringa.vistos || {};
  var quando = function(k, antigo){ return vis[k] != null ? vis[k] : (antigo ? 0 : -1); };
  var qs = PERGUNTAS.slice().sort(function(a, b){ return quando(a, a in s.coringa.perguntas) - quando(b, b in s.coringa.perguntas); }).slice(0, 2);
  var ds = DESAFIOS.slice().sort(function(a, b){ return quando(a[0], a[0] in s.coringa.desafios) - quando(b[0], b[0] in s.coringa.desafios); }).slice(0, 1);
  if(!qs.length && !ds.length){ topo(); return mostra('<div class="rot">Rodada do Coringa</div><h2>Você já viu todas as perguntas e desafios por enquanto.</h2><p class="sub">Logo chegam novos.</p><button class="btn" type="button" onclick="f7Home()">Voltar</button>'); }
  s.coringa.rodadas.push(LIB.agora()); grava(s);
  rodada = { passos:qs.map(function(q){ return ["q", q]; }).concat(ds.map(function(x){ return ["d", x[0], x[1]]; })), i:0 };
  coringaPasso(); };
function coringaPasso(){ topo(); noFim(); var p = rodada && rodada.passos[rodada.i]; if(!p) return coringaFim();
  var n = rodada.i + 1, t = rodada.passos.length;
  if(p[0] === "q") return mostra('<div class="rot">Rodada do Coringa · ' + n + ' de ' + t + '</div><h2>' + e(p[1]) + '</h2>' +
    '<p class="sub">Escreva do seu jeito. O que você escrever fica só no seu celular.</p><textarea id="f7resp" class="f7-txt" rows="3" maxlength="300"></textarea>' +
    '<button class="btn" type="button" onclick="f7CoringaResp(1)">Seguir</button><button class="btn sec" type="button" onclick="f7CoringaResp(0)">Prefiro pular</button>');
  mostra('<div class="rot">Rodada do Coringa · ' + n + ' de ' + t + ' · desafio</div><h2>' + e(p[2]) + '</h2><p class="sub">Topa fazer isso nos próximos dias?</p>' +
    '<button class="btn" type="button" onclick="f7CoringaDes(1)">Topo!</button><button class="btn sec" type="button" onclick="f7CoringaDes(0)">Agora não</button>');
}
window.f7CoringaResp = function(ok){ tq(); var p = rodada.passos[rodada.i], s = ler(), t = ok ? ((document.getElementById("f7resp") || {}).value || "").trim() : "";
  var sent = []; try{ if(t && window.FICHA && FICHA.pecasDe) sent = FICHA.pecasDe(t).sentidos || []; if(t && FICHA.frases) FICHA.frases.guarda(t, { onde:"coringa", fase:7 }); }catch(x){}
  s.coringa.perguntas[p[1]] = t ? { sentidos:sent, quando:LIB.agora() } : (s.coringa.perguntas[p[1]] || null); s.coringa.vistos = s.coringa.vistos || {}; s.coringa.n = (s.coringa.n || 0) + 1; s.coringa.vistos[p[1]] = LIB.agora() + s.coringa.n / 1000;   /* desempata na ordem em que viu */ grava(s); rodada.i++; coringaPasso(); };
window.f7CoringaDes = function(ok){ tq(); var p = rodada.passos[rodada.i], s = ler(); s.coringa.desafios[p[1]] = ok ? "topo" : "agora-nao"; s.coringa.vistos = s.coringa.vistos || {}; s.coringa.n = (s.coringa.n || 0) + 1; s.coringa.vistos[p[1]] = LIB.agora() + s.coringa.n / 1000;   /* desempata na ordem em que viu */ grava(s); rodada.i++; coringaPasso(); };
function coringaFim(){ rodada = null; try{ vibra([10,40,10]); }catch(x){}
  mostra('<div class="rot">Rodada do Coringa</div>' + brisa("Obrigada! Com isso, as suas próximas sensações vão chegar mais certeiras.") + (window.botaoBrisa ? botaoBrisa("brisa-047.mp3", "Obrigada! Com isso, as suas próximas sensações vão chegar mais certeiras.") : "") +
    '<h2>Rodada feita.</h2><button class="btn" type="button" onclick="f7Home()">Ver as minhas sensações</button>'); }

var css = document.createElement("style");
css.textContent =
 ".f7-c{display:flex;gap:12px;margin:12px 0;padding:12px;border-radius:18px;border:1.5px solid rgba(245,197,66,.45);background:rgba(32,48,100,.35);text-align:left}" +
 ".f7-ft{width:104px;height:130px;object-fit:cover;border-radius:12px;flex:none}.f7-tx{flex:1;min-width:0}" +
 ".f7-tx small{display:block;font:700 12px 'Space Mono',monospace;letter-spacing:.06em;text-transform:uppercase;color:#f5c542}" +
 ".f7-tx b{display:block;font:600 22px/1.25 Fraunces,Georgia,serif;margin:6px 0 8px}" +
 ".f7-bt{display:flex;flex-wrap:wrap;gap:6px}.f7-bt button{all:unset;cursor:pointer;min-height:42px;padding:0 14px;border-radius:12px;background:#f5c542;color:#15110a;font-weight:800;font-size:15px}" +
 ".f7-bt button.sec{background:transparent;color:inherit;border:1.5px solid rgba(169,179,209,.45)}.f7-ok{font-weight:700;font-size:15px;opacity:.9}.f7-c .ouvir.f7-ouvir{position:static!important;display:inline-flex!important;align-items:center;justify-content:center;width:auto!important;height:44px!important;min-height:0!important;padding:0 18px!important;border-radius:999px!important;margin:0 0 10px}" +
 ".f7-falta{font-size:16px;opacity:.85;margin:4px 0 12px}.f7-fim{font-size:18px;line-height:1.45;margin:14px 0;padding:12px 14px;border-radius:14px;background:rgba(245,197,66,.12)}" +
 ".f7-mais{margin:14px 0}.f7-ext{display:grid;gap:8px;margin:18px 0}.f7-it{all:unset;cursor:pointer;display:block;padding:14px;border-radius:14px;border:1.5px solid rgba(169,179,209,.35);text-align:left}" +
 ".f7-it[disabled]{opacity:.55;cursor:default}.f7-it b{display:block;font-size:18px}.f7-it small{display:block;font-size:15px;opacity:.85;margin-top:4px}" +
 ".f7-mis{font:600 21px/1.35 Fraunces,Georgia,serif;margin:4px 0 10px}.f7-notas{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin:8px 0}.f7-notas button{all:unset;cursor:pointer;text-align:center;min-height:46px;line-height:46px;border-radius:12px;border:1.5px solid rgba(169,179,209,.4);font-weight:800;font-size:18px}.f7-sem{all:unset;cursor:pointer;margin-top:6px;font-weight:700;text-decoration:underline;color:#f5c542;min-height:40px;display:inline-flex;align-items:center}" +
 ".f7-txt{width:100%;box-sizing:border-box;font:inherit;font-size:18px;padding:12px;border-radius:12px;margin:6px 0 12px}";
document.head.appendChild(css);
})();
