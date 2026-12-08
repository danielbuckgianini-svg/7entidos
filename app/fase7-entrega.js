/* =====================================================================
   7entidos · A CHAVE e a FASE 7 · A ENTREGA DO SUCO (08/12, ordem do Daniel 08h36) · SÓ NA PRÉVIA
   Base: infográfico da Fase 7 (guarda-chuva e companhia) e o roteiro aprovado (Fases 6 e 7 · conteúdo para o teste).
   A Chave: o último Coringa, só se ainda sobrar dúvida ("a validação da validação"), e a celebração.
   A Fase 7 para de perguntar e passa a OFERECER: devolve o suco dela em boas sensações e oportunidades de Flow,
   usando SÓ o que está confirmado (forte) no guarda-chuva. Nunca chega com dúvida e nunca explica "por que".
   O que ficou em dúvida (só se a Fase 6 bateu no limite) vira calibração curta: até 2 perguntas por dia.
   A companhia fala no dia a dia; a Brisa aparece nos momentos especiais (Chave, cartinha). A boneca está em espera: desligada.
   Provisório (perguntas do infográfico ainda sem resposta, marcadas como "decidir" na Central):
     "quanto te conhece" = uma barra que enche · o suco de cada fase mora no fim de cada fase · quando ela some, a companhia espera quieta.
   Fora da prévia, continua a Fase 7 antiga (fase7.js). Guardado só no celular: "7e_f7e".
   ===================================================================== */
(function(){
if(typeof PREVIA === "undefined" || !PREVIA || typeof mostra !== "function") return;
var BONECA = false;                 /* a boneca está em espera (Daniel ainda vai rever): desligada */
var CALIBRA_POR_DIA = 2;
var K = "7e_f7e";
function G(){ return window.GC; }
function e(t){ return typeof esc === "function" ? esc(t) : String(t == null ? "" : t); }
function tq(){ try{ click(); }catch(x){} }
function noFim(){ try{ entrou = true; pos = R.length - 1; }catch(x){} }
function topo(t){ try{ if(typeof window.rgSaiF4 === "function") window.rgSaiF4(); if(typeof window.rgTopo === "function") window.rgTopo(t || "fase 7 · sensações do dia"); }catch(x){} }
function img(a){ return ((typeof NO_SITE !== "undefined" && NO_SITE) ? "/app/" : "") + a; }
function brisa(t){ return '<div class="rg-reforco"><img src="' + img("brisa-nova.jpg") + '" alt="Brisa"><p><small>Brisa</small>' + t + '</p></div>'; }
function companhia(t){ return '<div class="f7e-comp"><span class="av" aria-hidden="true">' + (BONECA ? "" : "✿") + '</span><p><small>Sua companhia</small>' + t + '</p></div>'; }
function ler(){ var s = null; try{ s = JSON.parse(localStorage.getItem(K) || "null"); }catch(x){} if(!s || s.v !== 1) s = { v:1, chave:null, cartinha:null, dias:{}, hall:[], naos:{}, feitas:{} }; return s; }
function grava(s){ try{ localStorage.setItem(K, JSON.stringify(s)); }catch(x){} }
function hoje(){ try{ return String(LIB.hoje()); }catch(x){ return new Date().toISOString().slice(0, 10); } }
function dia(s){ var d = hoje(); s.dias[d] = s.dias[d] || { calibrou:0 }; return s.dias[d]; }
function cap(t){ t = String(t || ""); return t.charAt(0).toUpperCase() + t.slice(1); }
function minus(t){ t = String(t || ""); return t.charAt(0).toLowerCase() + t.slice(1); }

var css = document.createElement("style");
css.textContent =
 ".f7e-comp{display:flex;gap:12px;align-items:flex-start;margin:8px 0 14px}.f7e-comp .av{flex:none;width:52px;height:52px;border-radius:50%;display:grid;place-items:center;font-size:26px;background:radial-gradient(circle at 35% 30%,#ffe9a8,#f5a742);color:#5a3b00}" +
 ".f7e-comp p{margin:0;padding:12px 14px;border-radius:4px 16px 16px 16px;background:#f6efe2;color:#14110a;font-weight:700;font-size:19px;line-height:1.4}.f7e-comp small{display:block;font-size:15px;color:#7a5b00;font-weight:800}" +
 ".f7e-carta{margin:12px 0;padding:18px 16px;border-radius:20px;background:linear-gradient(160deg,#ffe9a8,#f5c542);color:#15110a;box-shadow:0 10px 30px rgba(245,197,66,.25)}" +
 ".f7e-carta small{display:block;font-weight:800;font-size:15px;opacity:.75}.f7e-carta b{display:block;font:600 24px/1.3 Fraunces,Georgia,serif;margin:6px 0}" +
 ".f7e-flow{background:linear-gradient(160deg,#cfe9ff,#7cc4f2)}" +
 ".f7e-notas{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin:10px 0}.f7e-notas button,.f7e-cores button,.f7e-ops button{all:unset;cursor:pointer;min-height:56px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:19px;background:#203064;border:1.5px solid rgba(169,179,209,.4)}" +
 ".f7e-notas button.on,.f7e-cores button.on{outline:3px solid #f5c542}" +
 ".f7e-cores{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0}.f7e-cores .v{background:#2f8f4e}.f7e-cores .a{background:#c9a227;color:#15110a}.f7e-cores .r{background:#b2473e}" +
 ".f7e-ops{display:grid;gap:8px;margin:10px 0}.f7e-ops button{padding:0 14px}" +
 ".f7e-in{width:100%;box-sizing:border-box;min-height:56px;margin:6px 0;border-radius:14px;border:1.5px solid rgba(169,179,209,.5);background:#101a3a;color:#f4ecdc;font:400 18px Manrope,system-ui,sans-serif;padding:12px}" +
 ".f7e-barra{height:14px;border-radius:999px;background:rgba(169,179,209,.25);overflow:hidden;margin:4px 0 14px}.f7e-barra i{display:block;height:100%;background:linear-gradient(90deg,#f5c542,#7ddb8b)}" +
 ".f7e-chave{font-size:76px;text-align:center;margin:6px 0;filter:drop-shadow(0 0 22px #f5c542)}" +
 ".f7e-prev{all:unset;cursor:pointer;display:block;text-align:center;min-height:48px;line-height:48px;margin-top:12px;color:#a9b3d1;font-size:18px;text-decoration:underline}" +
 ".f7e-hall{font-size:18px;color:#c9d1ea}";
document.head.appendChild(css);

/* ---------- só o que está confirmado (forte) e não foi tirado por ela ---------- */
function forte(){ var g = G(); g.atualiza(); var st = g.estado(), fora = st.fora || {}, o = {};
  Object.keys(g.DIMS).forEach(function(d){ var t = g.topo(d); if(!fora[d] && t.p >= g.META) o[d] = t.id; });
  var z = g.dez(); if(z && z.forca === "forte") o.dez = z.rotulo;
  return o; }
function quantoConhece(){ var g = G(); var L = Object.keys(g.DIMS).map(function(d){ return Math.min(1, g.certeza(d) / g.META); }); var z = g.dez();
  L.push(!z ? 0 : z.forca === "forte" ? 1 : 0.5); return L.reduce(function(a, b){ return a + b; }, 0) / L.length; }

/* =================== A CHAVE =================== */
window.f7Chave = function(){
  noFim(); topo("a chave da fase 7");
  var g = G(); g.atualiza();
  var duv = g.duvidas().filter(function(d){ return !((g.estado().fora || {})[d]); });
  if(g.dez() && g.dez().forca === "media") duv.push("dez");
  mostra('<div class="rot">A Chave da Fase 7</div><div class="f7e-chave" aria-hidden="true">🔑</div>' +
    brisa("Parabéns, você chegou até aqui! Esta é a última atividade antes da Fase 7.") +
    '<h2>Falta só girar a chave.</h2><button class="btn" type="button" onclick="f7eGira()">Girar a chave</button>');
  window.f7eGira = function(){ tq();
    if(!duv.length) return celebra();
    g.coringa(7, duv, { max:3, titulo:"Carta Coringa · a última", fonte:"chave" }).then(celebra); };
};
function celebra(){
  var s = ler(); s.chave = s.chave || Date.now(); grava(s);
  topo("a chave da fase 7");
  mostra('<div class="rot">Fase 7 aberta</div><div class="f7e-chave" aria-hidden="true">🔑</div>' +
    brisa("Você abriu a Fase 7! A partir de agora eu paro de perguntar e começo a te oferecer o que você me mostrou.") +
    companhia("Oi! Eu vou estar com você todos os dias.") +
    '<button class="btn" type="button" onclick="f7eCartinha()">Abrir</button>',
    function(){ try{ vibra([10,40,10,40,10]); if(typeof somVitoria === "function") somVitoria(); }catch(x){} });
}

/* =================== FASE 7 =================== */
/* a cartinha "Olha o que eu já sei de você" (Brisa, momento especial) */
window.f7eCartinha = function(){ tq(); noFim(); topo();
  var g = G(), f = forte(), L = [];
  if(f.tema) L.push("Você se sente bem " + g.LUGAR[f.tema] + ".");
  if(f.motivo) L.push("O que te move: " + minus(g.MOT_FRASE[f.motivo]) + ".");
  if(f.dez) L.push("O seu 10: " + minus(f.dez) + ".");
  else if(f.tipo) L.push("Você " + g.TIPO_FRASE[f.tipo] + ".");
  else if(f.sentido) L.push("O seu sentido mais forte: " + minus(g.NOME.sentido[f.sentido]) + ".");
  var s = ler(); s.cartinha = s.cartinha || Date.now(); grava(s);
  mostra('<div class="rot">Fase 7 · Sensações do dia</div>' + brisa("Olha o que eu já sei de você") +
    '<div class="f7e-carta"><small>Cartinha</small>' + L.slice(0, 3).map(function(t){ return '<b>' + e(t) + '</b>'; }).join("") + '</div>' +
    '<button class="btn" type="button" onclick="f7eManha()">Ver a minha sensação de hoje</button>'); };

/* a sensação do dia e a oportunidade de Flow: só do que é forte; nunca o que ela já fez nem o que disse que não */
function sugestoes(s){ var g = G(), f = forte(), feitas = s.feitas || {}, naos = s.naos || {};
  var pool = [];
  if(f.tema) (g.TRIO[f.tema] || []).forEach(function(t){ pool.push(t); });
  var gostos = {}; try{ gostos = (F6_RESUMO().fase1 || {}).gostos || {}; }catch(x){}
  if(f.sentido && gostos[f.sentido]) pool.push(gostos[f.sentido]);
  pool = pool.filter(function(t){ return !feitas[t] && !naos[t]; });
  var flow = f.motivo ? cap(g.MOT_CENARIO[f.motivo]) : null; if(flow && (naos[flow])) flow = null;
  var d = dia(s); if(!d.sens && pool.length){ d.sens = pool[Object.keys(s.dias).length % pool.length]; }
  if(d.flow === undefined) d.flow = flow; grava(s);
  return { sens:d.sens || null, flow:d.flow || null }; }
var PEGOU = ["Falta de tempo","Cansaço","Esqueci","Não era pra mim hoje"];
window.f7eManha = function(){ tq(); noFim(); topo();
  var s = ler(), d = dia(s), sg = sugestoes(s), g = G(), duv = g.duvidas().filter(function(x){ return !((g.estado().fora || {})[x]); });
  var nada = !sg.sens && !sg.flow;
  var html = '<div class="rot">Fase 7 · Manhã</div>' + '<p class="sub" style="margin:0">O quanto eu te conheço</p><div class="f7e-barra"><i style="width:' + Math.round(quantoConhece() * 100) + '%"></i></div>' +
    companhia(nada ? "Hoje eu ainda estou te conhecendo. Me conta um pouco mais aqui embaixo?" : d.fez ? "Que bom! Hoje você já fez a sua sensação." : "Bom dia! Separei isto para você hoje.");
  if(sg.sens) html += '<div class="f7e-carta"><small>A sensação do dia</small><b>Hoje: ' + e(minus(sg.sens)) + '.</b></div>';
  if(sg.flow) html += '<div class="f7e-carta f7e-flow"><small>Uma oportunidade de Flow</small><b>' + e(sg.flow) + '.</b></div>';
  if(sg.sens && d.fez == null) html += '<div class="f7e-ops"><button type="button" onclick="f7eFez()" style="background:#f5c542;color:#15110a;border-color:#f5c542">Fiz!</button><button type="button" onclick="f7eNaoFez()">Hoje não deu</button></div>';
  else if(d.nota != null) html += '<p class="sub">Você deu ' + d.nota + '.' + (d.nota >= 9 ? ' Foi para o seu Hall da Fama.' : '') + '</p>';
  if(duv.length && d.calibrou < CALIBRA_POR_DIA) html += '<div class="f7e-carta" style="background:linear-gradient(160deg,#e6d8ff,#b98cff)"><small>Ainda estou te conhecendo nisso</small><b style="font-size:20px">Quanto mais você responde, mais eu acerto.</b><div class="f7e-ops"><button type="button" onclick="f7eCalibra()" style="background:#15110a;color:#f6efe2">Responder</button></div></div>';
  if(s.hall.length) html += '<p class="f7e-hall">Hall da Fama: ' + s.hall.slice(-5).map(e).join(" · ") + '</p>';
  html += '<button class="f7e-prev" type="button" onclick="f7eNoite()">Pular para a noite (só no teste)</button>';
  mostra(html); };
window.f7eFez = function(){ tq(); mostra('<div class="rot">Fase 7 · Manhã</div>' + companhia("Que delícia! De 0 a 10, quanto foi bom?") +
  '<div class="f7e-notas">' + [0,1,2,3,4,5,6,7,8,9,10].map(function(n){ return '<button type="button" onclick="f7eNota(' + n + ')">' + n + '</button>'; }).join("") + '</div>'); };
window.f7eNota = function(n){ tq(); var s = ler(), d = dia(s); d.fez = true; d.nota = n; s.feitas = s.feitas || {}; if(d.sens) s.feitas[d.sens] = n;
  if(n >= 9 && d.sens && s.hall.indexOf(d.sens) < 0) s.hall.push(d.sens);
  grava(s);
  try{ FICHA.escreve(7, { id:"f7:fez:" + d.sens, tipo:"sugestao-aceita", item:d.sens, rotulo:d.sens, forca:n >= 7 ? "forte" : "media", extra:{ nota:n } }); }catch(x){}
  f7eManha(); };
window.f7eNaoFez = function(){ tq(); mostra('<div class="rot">Fase 7 · Manhã</div>' + companhia("Tudo bem. O que pegou?") +
  '<div class="f7e-ops">' + PEGOU.map(function(p, k){ return '<button type="button" onclick="f7ePegou(' + k + ')">' + e(p) + '</button>'; }).join("") + '</div>'); };
window.f7ePegou = function(k){ tq(); var s = ler(), d = dia(s); d.fez = false; d.pegou = PEGOU[k];
  if(k === 3 && d.sens){ s.naos[d.sens] = Date.now(); try{ FICHA.nao(7, { id:"f7:nao:" + d.sens, tipo:"sensacao-recusada", item:d.sens, rotulo:d.sens, forca:"forte" }); }catch(x){} }
  grava(s); f7eManha(); };
/* calibração: até 2 perguntas por dia, só do que ficou em dúvida */
window.f7eCalibra = function(){ tq(); var s = ler(), d = dia(s), g = G();
  var duv = g.duvidas().filter(function(x){ return !((g.estado().fora || {})[x]); });
  g.coringa(7, duv, { max:CALIBRA_POR_DIA - d.calibrou, titulo:"Ainda estou te conhecendo nisso", fonte:"f7-calibra" }).then(function(n){ var s2 = ler(); dia(s2).calibrou += n || 0; grava(s2); f7eManha(); }); };

/* a noite: pintar o dia, nota, 3 coisas boas (opcional) e a frase carinhosa da companhia */
window.f7eNoite = function(){ tq(); noFim(); topo();
  mostra('<div class="rot">Fase 7 · Noite</div>' + companhia("Como foi o seu dia?") +
    '<p class="sub">Pinte o seu dia</p><div class="f7e-cores"><button class="v" type="button" data-c="verde">Verde</button><button class="a" type="button" data-c="amarelo">Amarelo</button><button class="r" type="button" data-c="vermelho">Vermelho</button></div>' +
    '<p class="sub">Uma nota para o dia</p><div class="f7e-notas" id="f7enotas">' + [0,1,2,3,4,5,6,7,8,9,10].map(function(n){ return '<button type="button" data-n="' + n + '">' + n + '</button>'; }).join("") + '</div>' +
    '<p class="sub">3 coisas boas de hoje (se quiser)</p><input class="f7e-in" maxlength="80" aria-label="Coisa boa 1"><input class="f7e-in" maxlength="80" aria-label="Coisa boa 2"><input class="f7e-in" maxlength="80" aria-label="Coisa boa 3">' +
    '<button class="btn" type="button" onclick="f7eGuardaNoite()">Pronto</button>',
    function(c){ (c || document).querySelectorAll(".f7e-cores button,#f7enotas button").forEach(function(b){ b.onclick = function(){ tq(); b.parentNode.querySelectorAll("button").forEach(function(x){ x.classList.remove("on"); }); b.classList.add("on"); }; }); });
};
window.f7eGuardaNoite = function(){ tq(); var s = ler(), d = dia(s);
  var c = document.querySelector(".f7e-cores button.on"), n = document.querySelector("#f7enotas button.on");
  d.noite = { cor:c ? c.dataset.c : null, nota:n ? +n.dataset.n : null, boas:[].slice.call(document.querySelectorAll(".f7e-in")).map(function(i){ return i.value.trim(); }).filter(Boolean).length };
  grava(s);
  var fala = d.noite.cor === "verde" ? (d.fez && d.sens ? "Dia verde! Aposto que " + minus(d.sens) + " ajudou." : "Dia verde! Que bom.")
    : d.noite.cor === "amarelo" ? "Dia amarelo. Obrigada por me contar." : d.noite.cor === "vermelho" ? "Dia vermelho. Amanhã a gente recomeça, no seu tempo." : "Obrigada por me contar do seu dia.";
  mostra('<div class="rot">Fase 7 · Noite</div>' + companhia(e(fala)) + '<button class="btn" type="button" onclick="f7eManha()">Voltar para a manhã (só no teste)</button>'); };

/* a entrada da Fase 7 na prévia */
window.f7Home = function(){ var s = ler(); if(!s.chave) return window.f7Chave(); if(!s.cartinha) return window.f7eCartinha(); return window.f7eManha(); };
})();
