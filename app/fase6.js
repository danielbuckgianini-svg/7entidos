/* =====================================================================
   7entidos · FASE 6 · VALIDAÇÃO (Bloco B, 01/12, branch bloco-b) · Sala 23
   Feita de uma vez (uns 9 minutos), podendo pausar e continuar de onde parou. Ela NUNCA vê "certeza" nem dúvida, só o resultado.
   As mecânicas (na ordem em que aparecem):
     1. Adivinha o que eu acho: 3 fotos; o app aposta em silêncio na que ela vai escolher e depois diz
        "Eu sabia!" ou "Essa eu não esperava." Nunca pergunta "isso é você?".
     2. Pista-isca: numa das rodadas, uma das opções é algo que ela disse NÃO gostar (régua de 0 a 3).
        Se ela escolher a isca, aquela resposta não conta.
     3. Repete e confere: 3 perguntas da Fase 1 voltam com outras fotos ao lado. Igual = pista firme;
        diferente = pergunta de novo no fim (a resposta do fim vale como correção dela).
     4. Desempate: quando a Fase 1 e a Fase 2 apontam sentidos diferentes, as duas cenas lado a lado: "Qual faz mais bem hoje?".
     5. Escolha às cegas: 2 sugestões sem dizer de onde vieram (uma das pistas dela, uma sorteada); ela escolhe uma.
     6. O retrato que ela corrige: frases curtas da Brisa, uma por vez: "Sou eu", "Mais ou menos" ou "Não sou eu, é isso aqui".
   Missão do dia e Caça ao Flow ficam na Fase 7 (pedem o dia seguinte).
   Regras das pistas: vira FORTE com 2 caminhos diferentes; a correção dela vira forte na hora;
   pista que não confirmou fica FRACA e é testada de novo na Fase 7.
   Tudo fica só no celular (localStorage "7e_fase6"). Sem preço, sem compra.
   ===================================================================== */
(function(){
if(typeof mostra !== "function" || typeof SENT === "undefined" || !window.LIB) return;
var K = "7e_fase6";
var NOMES_SENT = { visao:"Visão", audicao:"Audição", tato:"Tato", olfato:"Olfato", paladar:"Paladar", equilibrio:"Equilíbrio", corpo:"Noção do corpo" };
function e(t){ return typeof esc === "function" ? esc(t) : String(t); }
function tq(){ try{ click(); }catch(x){} }
function noFim(){ try{ entrou = true; pos = R.length - 1; }catch(x){} }
function topo(){ try{ if(typeof window.rgSaiF4 === "function") window.rgSaiF4(); if(typeof window.rgTopo === "function") window.rgTopo("fase 6 · validação"); }catch(x){} }
function brisa(t){ return '<div class="rg-reforco"><img src="' + ((typeof NO_SITE !== "undefined" && NO_SITE) ? "/app/" : "") + 'brisa-nova.jpg" alt="Brisa"><p><small>Brisa</small>' + t + '</p></div>'; }
function ler(){ var s = null; try{ s = JSON.parse(localStorage.getItem(K) || "null"); }catch(x){} return s && s.v === 2 ? s : null; }
function grava(s){ try{ localStorage.setItem(K, JSON.stringify(s)); }catch(x){} }
function semente(t){ var h = 2166136261; t = String(t); for(var i = 0; i < t.length; i++){ h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; }
function embaralha(L, sal){ return L.map(function(x, i){ return [semente(sal + "|" + i + "|" + JSON.stringify(x)), x]; }).sort(function(a, b){ return a[0] - b[0]; }).map(function(x){ return x[1]; }); }
var TM = window.F1_TEMAS || { TEMAS:{}, TAG:{}, ORDEM:[], temasDe:function(){ return []; } };

/* ---------- o que ela mostrou nas fases anteriores ---------- */
function dados(){
  var d = { gosto:{}, curtiu:{}, baixas:[], temas:{} };
  try{ var F = FICHA.carrega();
    (F.gavetas.gostos || []).forEach(function(x){ var sid = (x.pecas && x.pecas.sentidos || [])[0]; if(x.tipo === "gosto" && sid && x.rotulo) d.gosto[sid] = x.rotulo; });
    (F.gavetas.jogo || []).forEach(function(x){ var sid = (x.pecas && x.pecas.sentidos || [])[0]; if(sid && x.extra && x.extra.curtiu != null) d.curtiu[sid] = +x.extra.curtiu; });
    (F.gavetas.regua || []).forEach(function(x){ var n = x.extra && x.extra.numero; if(n != null && n <= 3 && x.rotulo){
      var arq = x.tipo === "coloque" ? "regua-coloque-" + (x.pecas && x.pecas.sentidos || [])[0] + ".png" : "regua-ruim-" + window.rgSlug(x.rotulo) + ".png";
      d.baixas.push({ t:x.rotulo, img:window.RG_CANVA + arq }); } });
  }catch(x){}
  Object.keys(d.gosto).forEach(function(sid){ TM.temasDe(d.gosto[sid]).forEach(function(t){ d.temas[t] = (d.temas[t] || 0) + 1 + (d.curtiu[sid] || 0) / 3; }); });
  return d;
}
function opcoes(sid){ var s = SENT.find(function(x){ return x.id === sid; }); if(!s) return [];
  return (window.f1Vis ? f1Vis(sid) : s.o.map(function(_, j){ return j; })).map(function(j){ return { sid:sid, j:j, nome:s.o[j], img:foto(sid, j) }; }); }
function temaTop(d){ return Object.keys(d.temas).sort(function(a, b){ return d.temas[b] - d.temas[a]; }); }
function afinidade(op, d){ return TM.temasDe(op.nome).reduce(function(n, t){ return n + (d.temas[t] || 0); }, 0); }

/* ---------- o plano (montado uma vez; quem pausa continua de onde parou) ---------- */
function monta(){
  var d = dados(), sal = String(LIB.agora()), passos = [], sids = Object.keys(NOMES_SENT);
  var comGosto = sids.filter(function(sid){ return d.gosto[sid] && opcoes(sid).some(function(o){ return o.nome === d.gosto[sid]; }); });
  /* 1 e 2 · Adivinha (2 rodadas; na 2ª, uma das opções é a isca) */
  for(var r = 0; r < 2; r++){
    var trio = embaralha(sids, sal + "a" + r).slice(0, 3).map(function(sid){
      return embaralha(opcoes(sid).filter(function(o){ return o.nome !== d.gosto[sid]; }), sal + sid + r)[0]; }).filter(Boolean);
    var isca = r === 1 && d.baixas.length ? embaralha(d.baixas, sal + "isca")[0] : null;
    if(isca && trio.length) trio[trio.length - 1] = { isca:true, nome:isca.t, img:isca.img };
    var aposta = trio.filter(function(o){ return !o.isca; }).sort(function(a, b){ return afinidade(b, d) - afinidade(a, d); })[0];
    if(trio.length >= 2) passos.push({ tipo:"adivinha", ops:embaralha(trio, sal + "o" + r), aposta:aposta && aposta.nome });
  }
  /* 3 · Repete e confere (3 perguntas da Fase 1, com outras fotos ao lado) */
  embaralha(comGosto, sal + "rep").slice(0, 3).forEach(function(sid){
    var dela = opcoes(sid).find(function(o){ return o.nome === d.gosto[sid]; });
    var outras = embaralha(opcoes(sid).filter(function(o){ return o.nome !== dela.nome; }), sal + "rp" + sid).slice(0, 2);
    passos.push({ tipo:"repete", sid:sid, antes:dela.nome, ops:embaralha([dela].concat(outras), sal + "ro" + sid) });
  });
  /* 4 · Desempate: Fase 1 (o tema mais forte das escolhas) × Fase 2 (o jogo que ela mais curtiu) */
  var t1 = temaTop(d)[0], sF1 = comGosto.slice().sort(function(a, b){ return (TM.temasDe(d.gosto[b]).indexOf(t1) >= 0) - (TM.temasDe(d.gosto[a]).indexOf(t1) >= 0); })[0];
  var sF2 = Object.keys(d.curtiu).filter(function(s){ return d.gosto[s]; }).sort(function(a, b){ return d.curtiu[b] - d.curtiu[a]; })[0];
  if(sF1 && sF2 && sF1 !== sF2){
    var a1 = opcoes(sF1).find(function(o){ return o.nome === d.gosto[sF1]; }), a2 = opcoes(sF2).find(function(o){ return o.nome === d.gosto[sF2]; });
    if(a1 && a2) passos.push({ tipo:"desempate", ops:[a1, a2], de:{ f1:sF1, f2:sF2 } });
  }
  /* 5 · Escolha às cegas (2 vezes): uma das pistas dela, uma sorteada */
  var usados = {}; passos.forEach(function(p){ (p.ops || []).forEach(function(o){ usados[o.nome] = 1; }); });
  var todas = []; sids.forEach(function(sid){ opcoes(sid).forEach(function(o){ if(!usados[o.nome] && o.nome !== d.gosto[sid]) todas.push(o); }); });
  for(var c = 0; c < 2; c++){
    var boa = todas.slice().sort(function(a, b){ return afinidade(b, d) - afinidade(a, d) || semente(sal + a.nome) - semente(sal + b.nome); })[0];
    if(!boa) break; todas = todas.filter(function(o){ return o.nome !== boa.nome; });
    var sorteio = embaralha(todas.filter(function(o){ return o.sid !== boa.sid; }), sal + "s" + c)[0]; if(!sorteio) break;
    todas = todas.filter(function(o){ return o.nome !== sorteio.nome; });
    passos.push({ tipo:"cegas", ops:embaralha([boa, sorteio], sal + "c" + c), pista:boa.nome });
  }
  /* 6 · O retrato que ela corrige: as frases dos temas mais fortes (até 4) */
  var tops = temaTop(d).slice(0, 4); if(tops.length < 3) tops = tops.concat(TM.ORDEM.filter(function(t){ return tops.indexOf(t) < 0; })).slice(0, 3);
  tops.forEach(function(t){ if(TM.TEMAS[t]) passos.push({ tipo:"retrato", tema:t }); });
  return { v:2, passos:passos, i:0, resp:{}, de_novo:[], pistas:{}, comecou:LIB.agora() };
}

/* ---------- as pistas (ela nunca vê) ---------- */
function anota(s, chave, caminho, valor){ var p = s.pistas[chave] = s.pistas[chave] || { caminhos:[], valor:valor };
  if(valor !== undefined) p.valor = valor; if(p.caminhos.indexOf(caminho) < 0) p.caminhos.push(caminho);
  p.forca = (p.corrigida || p.caminhos.length >= 2) ? "forte" : "fraca"; }
function corrige(s, chave, valor, de){ var p = s.pistas[chave] = { caminhos:["correcao"], valor:valor, corrigida:true, forca:"forte" };
  try{ if(window.FICHA && FICHA.anotaCorrecao) FICHA.anotaCorrecao(6, { id:"f6:" + chave, tipo:"correcao", item:String(valor), rotulo:String(valor), de:de || null, para:String(valor) }); }catch(x){} return p; }

/* ---------- as telas ---------- */
var css = document.createElement("style");
css.textContent =
 ".f6-ops{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin:14px 0}" +
 ".f6-op{all:unset;cursor:pointer;display:flex;flex-direction:column;border-radius:16px;overflow:hidden;border:2px solid rgba(169,179,209,.35);background:rgba(32,48,100,.35);text-align:center}" +
 ".f6-op img{width:100%;aspect-ratio:4/5;object-fit:cover;background:rgba(255,255,255,.06)}" +
 ".f6-op span{display:block;padding:10px 8px 12px;font-weight:700;font-size:18px;line-height:1.25}" +
 ".f6-op.sel{border-color:#f5c542;box-shadow:0 0 0 3px rgba(245,197,66,.4)}" +
 ".f6-res{min-height:34px;font-size:22px;font-weight:800;text-align:center;margin:8px 0}" +
 ".f6-pontos{display:flex;gap:6px;justify-content:center;margin:4px 0 10px}.f6-pontos i{width:22px;height:6px;border-radius:4px;background:rgba(169,179,209,.3)}.f6-pontos i.on{background:#f5c542}" +
 ".f6-frase{font:600 26px/1.3 Fraunces,Georgia,serif;margin:14px 0 18px;text-align:center}" +
 ".f6-col{display:grid;gap:10px}.f6-alt{all:unset;cursor:pointer;display:block;padding:14px;border-radius:14px;border:1.5px solid rgba(169,179,209,.4);font-size:18px;font-weight:700}";
document.head.appendChild(css);

function pontos(s){ return '<div class="f6-pontos" aria-hidden="true">' + s.passos.map(function(_, k){ return '<i class="' + (k < s.i ? "on" : "") + '"></i>'; }).join("") + '</div>'; }
function cab(s, t){ return '<div class="rot">Fase 6 · Validação</div>' + pontos(s) + '<h2 class="rg-q">' + t + '</h2>'; }
function grade(ops, acao){ return '<div class="f6-ops">' + ops.map(function(o, k){ return '<button class="f6-op" type="button" onclick="' + acao + '(' + k + ',this)"><img src="' + o.img + '" alt="" onerror="this.style.visibility=\'hidden\'"><span>' + e(o.nome) + '</span></button>'; }).join("") + '</div><div class="f6-res" id="f6res" aria-live="polite"></div>'; }
var ocupado6 = false;
function proximo(s, espera){ s.i++; grava(s); ocupado6 = true; setTimeout(function(){ ocupado6 = false; passo(); }, espera || 0); }

window.f6Validacao = function(){
  noFim(); try{ localStorage.setItem("7e_fase3_ativa","1"); }catch(x){}
  var s = ler(); if(!s){ s = monta(); grava(s); return intro(); }
  passo();
};
function intro(){ topo();
  mostra('<div class="rot">Fase 6 · Validação</div>' + brisa("Agora eu confiro com você o que percebi até aqui. Uns 9 minutos, e dá para pausar quando quiser.") +
    (window.botaoBrisa ? botaoBrisa("brisa-013.mp3", "Agora eu confiro com você o que percebi até aqui. Uns nove minutos, e dá para pausar quando quiser. Vamos conferir juntas? Não tem resposta certa. É só escolher o que tem mais a ver com você hoje.") : "") +
    '<h2>Vamos conferir juntas?</h2><p class="sub">Não tem resposta certa. É só escolher o que tem mais a ver com você hoje.</p>' +
    '<button class="btn" type="button" onclick="f6Comeca()">Começar</button>'); }
window.f6Comeca = function(){ tq(); passo(); };
function passo(){ topo(); var s = ler(); if(!s) return window.f6Validacao();
  var p = s.passos[s.i];
  if(!p){ if(s.de_novo.length) return deNovo(s); return fim(s); }
  if(p.tipo === "adivinha") return mostra(cab(s, "Qual dessas te chama mais agora?") + grade(p.ops, "f6Adivinha"));
  if(p.tipo === "repete"){ var S = SENT.find(function(x){ return x.id === p.sid; }); return mostra(cab(s, e(S.q)) + '<p class="sub">' + NOMES_SENT[p.sid] + '</p>' + grade(p.ops, "f6Repete")); }
  if(p.tipo === "desempate") return mostra(cab(s, "Qual destas faz mais bem hoje?") + grade(p.ops, "f6Desempate"));
  if(p.tipo === "cegas") return mostra(cab(s, "Duas ideias para você. Qual você escolhe?") + grade(p.ops, "f6Cegas"));
  if(p.tipo === "retrato"){ var T = TM.TEMAS[p.tema];
    return mostra('<div class="rot">Fase 6 · Seu retrato</div>' + pontos(s) + brisa("Pelo que você me mostrou, eu acho que…") + (window.botaoBrisa ? botaoBrisa("brisa-046.mp3", "Pelo que você me mostrou, eu acho que…") : "") + '<p class="f6-frase">' + e(T.frase) + '</p>' +
      '<div class="f6-col"><button class="btn" type="button" onclick="f6Retrato(\'sim\')">Sou eu</button><button class="btn sec" type="button" onclick="f6Retrato(\'meio\')">Mais ou menos</button>' +
      '<button class="btn sec" type="button" onclick="f6Retrato(\'nao\')">Não sou eu, é isso aqui</button></div>'); }
  proximo(s);
}
function marca(btn){ try{ btn.parentNode.querySelectorAll(".f6-op").forEach(function(b){ b.disabled = true; }); btn.classList.add("sel"); vibra(10); }catch(x){} }
function diz(t){ var r = document.getElementById("f6res"); if(r) r.textContent = t; }

/* 1 e 2 · Adivinha (com a isca) */
window.f6Adivinha = function(k, btn){ if(ocupado6) return; tq(); var s = ler(), p = s.passos[s.i], o = p.ops[k]; marca(btn);
  if(o.isca){ s.resp[s.i] = { isca:true }; diz("Anotado."); return proximo(s, 1300); }   /* escolheu a isca: esta resposta não conta */
  var acertou = o.nome === p.aposta; s.resp[s.i] = { escolha:o.nome, acertou:acertou };
  TM.temasDe(o.nome).forEach(function(t){ anota(s, "tema:" + t, "adivinha"); }); anota(s, "sentido:" + o.sid, "adivinha");
  diz(acertou ? "Eu sabia!" : "Essa eu não esperava."); proximo(s, 1500); };
/* 3 · Repete e confere */
window.f6Repete = function(k, btn){ if(ocupado6) return; tq(); var s = ler(), p = s.passos[s.i], o = p.ops[k]; marca(btn);
  s.resp[s.i] = { escolha:o.nome, igual:o.nome === p.antes };
  if(o.nome === p.antes){ anota(s, "gosto:" + p.sid, "repete", p.antes); TM.temasDe(p.antes).forEach(function(t){ anota(s, "tema:" + t, "repete"); }); }
  else { s.de_novo.push({ sid:p.sid, antes:p.antes, agora:o.nome }); var pg = s.pistas["gosto:" + p.sid]; if(pg && !pg.corrigida) pg.forca = "fraca"; }
  diz("Anotado."); proximo(s, 1000); };
/* 4 · Desempate */
window.f6Desempate = function(k, btn){ if(ocupado6) return; tq(); var s = ler(), p = s.passos[s.i], o = p.ops[k]; marca(btn);
  s.resp[s.i] = { escolha:o.nome, sentido:o.sid }; anota(s, "sentido:" + o.sid, "desempate"); anota(s, "sentido:" + o.sid, o.sid === p.de.f1 ? "fase1" : "fase2");
  diz("Anotado."); proximo(s, 1000); };
/* 5 · Escolha às cegas */
window.f6Cegas = function(k, btn){ if(ocupado6) return; tq(); var s = ler(), p = s.passos[s.i], o = p.ops[k]; marca(btn);
  var daPista = o.nome === p.pista; s.resp[s.i] = { escolha:o.nome, da_pista:daPista };
  TM.temasDe(o.nome).forEach(function(t){ anota(s, "tema:" + t, daPista ? "cegas" : "cegas-sorteio"); });
  diz("Anotado."); proximo(s, 1000); };
/* 6 · O retrato que ela corrige */
window.f6Retrato = function(r){ if(ocupado6) return; tq(); var s = ler(), p = s.passos[s.i];
  if(r === "sim"){ s.resp[s.i] = { tema:p.tema, resp:"sim" }; anota(s, "tema:" + p.tema, "retrato"); return proximo(s, 300); }
  if(r === "meio"){ s.resp[s.i] = { tema:p.tema, resp:"meio" }; var pm = s.pistas["tema:" + p.tema]; if(pm && !pm.corrigida) pm.forca = "fraca"; return proximo(s, 300); }
  var outros = TM.ORDEM.filter(function(t){ return t !== p.tema && TM.TEMAS[t]; });
  mostra('<div class="rot">Fase 6 · Seu retrato</div>' + pontos(s) + '<h2 class="rg-q">O que tem mais a ver com você?</h2><div class="f6-col">' +
    outros.map(function(t){ return '<button class="f6-alt" type="button" onclick="f6RetratoCorrige(\'' + p.tema + '\',\'' + t + '\')">' + e(TM.TEMAS[t].frase) + '</button>'; }).join("") +
    '<button class="f6-alt" type="button" onclick="f6RetratoCorrige(\'' + p.tema + '\',\'\')">Nenhuma dessas</button></div>'); };
window.f6RetratoCorrige = function(de, para){ if(ocupado6) return; tq(); var s = ler();
  s.resp[s.i] = { tema:de, resp:"nao", corrigiu_para:para || null };
  var pd = s.pistas["tema:" + de]; if(pd && !pd.corrigida){ pd.forca = "fraca"; pd.negada = true; }
  if(para) corrige(s, "tema:" + para, para, de);
  proximo(s, 200); };
/* quem respondeu diferente no "Repete e confere": pergunta de novo, no fim */
function deNovo(s){ var x = s.de_novo[0], S = SENT.find(function(y){ return y.id === x.sid; }), ops = opcoes(x.sid).filter(function(o){ return o.nome === x.antes || o.nome === x.agora; });
  if(ops.length < 2){ s.de_novo.shift(); grava(s); return passo(); }
  mostra('<div class="rot">Fase 6 · Só para eu ter certeza</div>' + pontos(s) + '<h2 class="rg-q">' + e(S.q) + '</h2>' + grade(ops, "f6DeNovo")); }
window.f6DeNovo = function(k, btn){ if(ocupado6) return; tq(); var s = ler(), x = s.de_novo[0], S = SENT.find(function(y){ return y.id === x.sid; });
  var ops = opcoes(x.sid).filter(function(o){ return o.nome === x.antes || o.nome === x.agora; }), o = ops[k]; marca(btn);
  if(o.nome === x.antes) anota(s, "gosto:" + x.sid, "repete-de-novo", x.antes);
  else corrige(s, "gosto:" + x.sid, o.nome, x.antes);                 /* mudou de ideia: a correção dela vale na hora */
  s.de_novo.shift(); grava(s); diz("Anotado."); ocupado6 = true; setTimeout(function(){ ocupado6 = false; passo(); }, 900); };
function fim(s){
  /* o que não confirmou fica fraco e é testado de novo na Fase 7 */
  s.retestar = Object.keys(s.pistas).filter(function(k){ return s.pistas[k].forca !== "forte"; });
  s.fim = s.fim || LIB.agora(); grava(s);
  if(typeof window.jf6Conclui === "function") return window.jf6Conclui();
}
})();
