/* =====================================================================
   05/12 · VISITA DO DIA (pedido do Daniel, Bloco 1)
   1. Libera assim que a Fase 1 termina (localStorage "7e_app_novo_fase1"), sem esperar o Hall da Fama.
   2. 3 cartões, a pessoa escolhe 1 (cerca de 30 segundos). CARTÕES PROVISÓRIOS: PARA O DANIEL VALIDAR.
   3. Depois, uma nota de 1 a 10 para como se sente, que vira uma lembrança na linha do tempo das sensações.
   4. Só 1 visita por dia; o dia vira à meia-noite no horário do celular.
   5. Tudo fica só no celular (localStorage "7e_visita"). Nada vai para o servidor.
   Decisão do Daniel (05/12): a Visita do dia toma o lugar do Fim do dia na tela inicial.
   O que já foi guardado no Fim do dia ("7e_fim_dia") aparece na linha do tempo; nada se perde.
   ===================================================================== */
(function(){
"use strict";
var K = "7e_visita";
var PREVIA_ON = (function(){ try{ return typeof PREVIA !== "undefined" ? !!PREVIA : !!window.PREVIA; }catch(x){ return false; } })();

/* PARA O DANIEL VALIDAR: cartões provisórios, 2 por sentido (cores iguais às do app) */
var CARTOES = [
  {id:"vis1", s:"visao",      t:"Olhe em volta e encontre a cor mais bonita perto de você."},
  {id:"vis2", s:"visao",      t:"Olhe pela janela por alguns segundos. O que chama a sua atenção?"},
  {id:"aud1", s:"audicao",    t:"Fique em silêncio por 10 segundos. Qual som aparece?"},
  {id:"aud2", s:"audicao",    t:"Lembre de uma música que combina com hoje."},
  {id:"tat1", s:"tato",       t:"Toque em algo macio perto de você."},
  {id:"tat2", s:"tato",       t:"Sinta a temperatura das suas mãos."},
  {id:"pal1", s:"paladar",    t:"Qual sabor combina com o seu dia?"},
  {id:"pal2", s:"paladar",    t:"Lembre do gosto mais gostoso desta semana."},
  {id:"olf1", s:"olfato",     t:"Respire fundo. Que cheiro tem o lugar onde você está?"},
  {id:"olf2", s:"olfato",     t:"Lembre de um cheiro que te leva para um lugar bom."},
  {id:"equ1", s:"equilibrio", t:"Fique em pé e sinta os pés no chão por 10 segundos."},
  {id:"equ2", s:"equilibrio", t:"Mexa os ombros devagar, para frente e para trás."},
  {id:"cor1", s:"corpo",      t:"Qual parte do seu corpo pede atenção agora?"},
  {id:"cor2", s:"corpo",      t:"Espreguice o corpo inteiro, bem devagar."}
];
var SENTIDOS = {visao:["Visão","#f5c542"], audicao:["Audição","#dcb6ff"], tato:["Tato","#ff86c0"], paladar:["Paladar","#ff8a3d"],
  olfato:["Olfato","#5ccf8a"], equilibrio:["Equilíbrio","#7fd3ff"], corpo:["Noção do corpo","#a78bfa"]};
var MESES = ["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"];
var SEMANA = ["domingo","segunda","terça","quarta","quinta","sexta","sábado"];

function e(s){ return String(s == null ? "" : s).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
function agora(){ try{ return window.LIB ? LIB.agora() : Date.now(); }catch(x){ return Date.now(); } }
function chave(ms){ var d = new Date(ms); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
function hojeK(){ return chave(agora()); }            /* vira à meia-noite no horário do celular */
function deK(k){ var p = k.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
function ler(){ try{ var t = JSON.parse(localStorage.getItem(K) || "{}") || {}; t.dias = t.dias || {}; return t; }catch(x){ return {dias:{}}; } }
function grava(t){ try{ localStorage.setItem(K, JSON.stringify(t)); }catch(x){} }
function tq(){ try{ window.click && window.click(); }catch(x){} }
function liberada(){ try{ return !!localStorage.getItem("7e_app_novo_fase1"); }catch(x){ return false; } }
function nome(){ try{ return (localStorage.getItem("7e_nome") || "").trim().split(/\s+/)[0]; }catch(x){ return ""; } }
function cartao(id){ for(var i = 0; i < CARTOES.length; i++) if(CARTOES[i].id === id) return CARTOES[i]; return null; }

/* os 3 cartões do dia: sempre os mesmos no mesmo dia, 3 sentidos diferentes */
function doDia(k){
  var h = 0, i; for(i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) >>> 0;
  var rnd = function(){ h = (h * 1103515245 + 12345) >>> 0; return h / 4294967296; };
  var lista = CARTOES.slice(), out = [], usados = {};
  for(i = lista.length - 1; i > 0; i--){ var j = Math.floor(rnd() * (i + 1)); var x = lista[i]; lista[i] = lista[j]; lista[j] = x; }
  for(i = 0; i < lista.length && out.length < 3; i++) if(!usados[lista[i].s]){ usados[lista[i].s] = 1; out.push(lista[i]); }
  return out;
}

/* linha do tempo: as visitas + o que já foi guardado no Fim do dia */
function linha(){
  var t = ler(), it = [], k;
  for(k in t.dias){ var v = t.dias[k], c = cartao(v.c); it.push({k:k, n:v.n, max:10, c:c, tipo:"visita"}); }
  try{
    var fd = JSON.parse(localStorage.getItem("7e_fim_dia") || "{}") || {};
    for(var d in fd){ var r = fd[d]; if(!r || r.nota == null || !window.LIB) continue;
      var kk = chave(LIB.inicioDia(+d)); if(t.dias[kk]) continue;
      it.push({k:kk, n:+r.nota, max:10, c:null, tipo:"fimdia", boa:r.boa}); }
  }catch(x){}
  it.sort(function(a, b){ return a.k < b.k ? 1 : a.k > b.k ? -1 : 0; });
  return it;
}
function quantos(){ return Object.keys(ler().dias).length; }
window.VISITA = { ler:ler, hoje:hojeK, liberada:liberada, quantos:quantos, linha:linha, doDia:doDia, cartao:cartao, CARTOES:CARTOES };

/* ---------- telas ---------- */
var V = null; /* { k, c, saida } */
function semVoltarDoApp(){ var vb = document.getElementById("voltar"); if(vb) vb.hidden = true; }
function topo(){ try{ if(typeof window.rgTopo === "function") window.rgTopo("visita do dia"); }catch(x){} }
function selo(){ return PREVIA_ON ? '<p class="vd-validar">Cartões provisórios · para o Daniel validar</p>' : ""; }
function cab(passo){ return '<div class="vd-cab"><button class="vd-volta" type="button" onclick="vdSai()">← Voltar</button><span class="vd-passo">' + passo + '</span></div>'; }
function bolinha(s){ var x = SENTIDOS[s] || ["", "#F5C542"]; return '<i class="vd-bol" style="background:' + x[1] + '"></i>'; }

function telaCartoes(){
  topo(); var n = nome();
  var html = cab("1 de 2") + '<p class="vd-rot">Visita do dia</p>' +
    '<h2 class="vd-h">' + (n ? "Oi, " + e(n) + ". " : "") + 'Escolha um cartão para hoje.</h2>' +
    '<p class="vd-sub">Leva uns 30 segundos.</p>' + selo() +
    '<div class="vd-cartoes">' + doDia(V.k).map(function(c, i){ var s = SENTIDOS[c.s];
      return '<button type="button" class="vd-c" style="--c:' + s[1] + ';--d:' + (i * 90) + 'ms" onclick="vdEscolhe(\'' + c.id + '\')">' +
        '<span class="vd-c-s">' + bolinha(c.s) + e(s[0]) + '</span><span class="vd-c-t">' + e(c.t) + '</span></button>'; }).join("") + '</div>';
  mostra('<div class="vd">' + html + '</div>', semVoltarDoApp);
}
function telaNota(){
  topo(); var c = cartao(V.c), s = SENTIDOS[c.s];
  var html = cab("2 de 2") +
    '<div class="vd-escolhido" style="--c:' + s[1] + '"><span class="vd-c-s">' + bolinha(c.s) + e(s[0]) + '</span><p>' + e(c.t) + '</p></div>' +
    '<p class="vd-sub">Faça com calma. Quando terminar:</p>' +
    '<h2 class="vd-h">Como você se sente agora?</h2>' +
    '<div class="vd-notas" role="group" aria-label="Nota de 1 a 10">' + [1,2,3,4,5,6,7,8,9,10].map(function(k){
      return '<button type="button" onclick="vdNota(' + k + ')">' + k + '</button>'; }).join("") + '</div>' +
    '<div class="vd-ponta"><span>1 · nada bem</span><span>10 · muito bem</span></div>';
  mostra('<div class="vd">' + html + '</div>', semVoltarDoApp);
}
function dataCurta(k){ var d = deK(k), h = hojeK(), ont = chave(deK(h).getTime() - 864e5);
  return k === h ? "Hoje" : k === ont ? "Ontem" : SEMANA[d.getDay()].charAt(0).toUpperCase() + SEMANA[d.getDay()].slice(1) + ", " + d.getDate() + " " + MESES[d.getMonth()]; }
function itemHTML(it){
  var cor = it.c ? SENTIDOS[it.c.s][1] : "#F4ECDC", tit = it.c ? it.c.t : "Fim do dia" + (it.boa ? ": " + it.boa : "");
  return '<li class="vd-li" style="--c:' + cor + '"><span class="vd-li-d">' + e(dataCurta(it.k)) + '</span>' +
    '<span class="vd-li-t">' + e(tit) + '</span>' +
    '<span class="vd-li-n"><span class="vd-barra" aria-hidden="true"><i style="width:' + Math.round(it.n / it.max * 100) + '%"></i></span><b>' + it.n + '</b></span></li>';
}
function telaLinha(acabou){
  topo(); var it = linha(), q = quantos(), n = nome();
  var html = cab("Linha do tempo") +
    (acabou ? '<p class="vd-rot">Visita do dia</p><h2 class="vd-h">Guardado' + (n ? ", " + e(n) : "") + '.</h2><p class="vd-sub">Volte amanhã para uma nova visita.</p>'
            : '<h2 class="vd-h">Sua linha do tempo das sensações</h2>') +
    '<p class="vd-conta">' + q + (q === 1 ? " dia de visita" : " dias de visita") + '</p>' +
    (it.length ? '<ol class="vd-linha">' + it.slice(0, 30).map(itemHTML).join("") + '</ol>' : '<p class="vd-sub">Ainda não tem nada aqui.</p>') +
    '<p class="vd-obs">Fica só no seu celular.</p>' +
    '<div class="vd-botoes"><button class="btn" type="button" onclick="vdSai()">Voltar ao início</button></div>';
  mostra('<div class="vd">' + html + '</div>', semVoltarDoApp);
}
function sai(){
  var s = V && V.saida; V = null;
  if(typeof s === "number" && window.jfAbre) return jfAbre(s);
  if(typeof window.boasVindas === "function") return boasVindas();
  location.reload();
}

window.vdAbre = function(saida){ tq(); var k = hojeK();
  V = {k:k, c:null, saida:saida};
  if(ler().dias[k]) return telaLinha(false);       /* só 1 visita por dia */
  telaCartoes(); };
window.vdEscolhe = function(id){ tq(); if(!V || !cartao(id)) return; V.c = id; telaNota(); };
window.vdNota = function(n){ tq(); if(!V || !V.c) return;
  var t = ler(); if(!t.dias[V.k]){ t.dias[V.k] = {c:V.c, n:n, t:agora()}; grava(t);
    try{ if(typeof window.vibra === "function") vibra(30); }catch(x){}
    try{ document.dispatchEvent(new CustomEvent("7e:visita", {detail:{k:V.k, c:V.c, n:n}})); }catch(x){} }
  telaLinha(true); };
window.vdLinha = function(saida){ tq(); V = {k:hojeK(), saida:saida}; telaLinha(false); };
window.vdSai = function(){ tq(); sai(); };

/* ---------- o cartão na tela inicial e na espera entre fases (no lugar do Fim do dia) ---------- */
window.vdCartaoHTML = function(saida){
  var s = saida == null ? "null" : JSON.stringify(saida), q = quantos(), feita = !!ler().dias[hojeK()];
  var dias = '<p class="vd-dias"><b>' + q + '</b>' + (q === 1 ? " dia de visita" : " dias de visita") + '</p>';
  if(feita) return '<div class="fd-cartao vd-cartao"><small>Visita do dia</small>' + dias +
    '<p>A visita de hoje está guardada. Amanhã tem outra.</p>' +
    '<button class="btn sec" type="button" onclick=\'vdLinha(' + s + ')\'>Ver minha linha do tempo</button></div>';
  return '<div class="fd-cartao vd-cartao"><small>Visita do dia · 30 segundos</small>' + dias +
    '<button class="btn" type="button" onclick=\'vdAbre(' + s + ')\'>Visita do dia</button></div>';
};
var fdOriginal = window.fdCartaoHTML;
window.fdCartaoHTML = function(saida){ return liberada() ? vdCartaoHTML(saida) : (fdOriginal ? fdOriginal(saida) : ""); };
/* a tela "Que bom te ver" pode já estar aberta com o cartão antigo: troca agora */
(function(){ try{ if(!liberada()) return; var v = document.querySelector(".bvolta .fd-cartao:not(.vd-cartao)"); if(!v) return;
  var d = document.createElement("div"); d.innerHTML = vdCartaoHTML(null); v.replaceWith(d.firstChild); }catch(x){} })();

var css = document.createElement("style");
css.textContent =
".vd{max-width:560px;margin:0 auto;padding:8px 0 24px;text-align:left}" +
".vd-cab{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px}" +
".vd-volta{all:unset;cursor:pointer;min-height:56px;padding:0 6px;font-size:18px;color:#F4ECDC}" +
".vd-passo{font-size:18px;color:rgba(244,236,220,.7)}" +
".vd-rot{font-size:18px;color:#F5C542;margin:0 0 4px;font-weight:700}" +
".vd-h{font-family:Fraunces,Georgia,serif;font-size:clamp(26px,7vw,32px);line-height:1.15;margin:0 0 8px}" +
".vd-sub,.vd-obs{font-size:18px;color:rgba(244,236,220,.8);margin:0 0 14px}" +
".vd-validar{display:inline-block;font-size:18px;background:#F5C542;color:#15110a;border-radius:10px;padding:2px 10px;margin:0 0 12px;font-weight:700}" +
".vd-cartoes{display:grid;gap:12px}" +
".vd-c{all:unset;box-sizing:border-box;cursor:pointer;display:block;min-height:96px;padding:16px 18px;border-radius:20px;background:#111B3D;border:2px solid color-mix(in srgb,var(--c) 55%,transparent);" +
"  animation:vdEntra .45s ease both;animation-delay:var(--d)}" +
".vd-c:focus-visible{outline:3px solid #F4ECDC;outline-offset:3px}.vd-c:active{transform:scale(.98)}" +
".vd-c-s{display:flex;align-items:center;gap:8px;font-size:18px;font-weight:700;color:var(--c);margin-bottom:6px}" +
".vd-c-t{display:block;font-size:20px;line-height:1.35;color:#F4ECDC}" +
".vd-bol{display:inline-block;width:14px;height:14px;border-radius:50%}" +
".vd-escolhido{padding:16px 18px;border-radius:20px;background:#111B3D;border:2px solid var(--c);margin-bottom:18px}" +
".vd-escolhido p{font-size:20px;margin:0;line-height:1.35}" +
".vd-notas{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin:8px 0}" +
".vd-notas button{all:unset;box-sizing:border-box;cursor:pointer;min-height:56px;border-radius:14px;background:#111B3D;border:1.5px solid rgba(245,197,66,.45);text-align:center;font-size:22px;font-weight:700;color:#F4ECDC;display:grid;place-items:center}" +
".vd-notas button:focus-visible{outline:3px solid #F4ECDC;outline-offset:2px}.vd-notas button:active{background:#F5C542;color:#15110a}" +
".vd-ponta{display:flex;justify-content:space-between;font-size:18px;color:rgba(244,236,220,.7)}" +
".vd-conta{font-size:18px;color:#F5C542;font-weight:700;margin:0 0 10px}" +
".vd-linha{list-style:none;margin:0 0 16px;padding:0 0 0 18px;border-left:2px solid rgba(245,197,66,.35)}" +
".vd-li{position:relative;padding:10px 0 12px 8px}" +
".vd-li::before{content:'';position:absolute;left:-26px;top:16px;width:14px;height:14px;border-radius:50%;background:var(--c)}" +
".vd-li-d{display:block;font-size:18px;color:rgba(244,236,220,.7)}" +
".vd-li-t{display:block;font-size:18px;line-height:1.35;margin:2px 0 6px}" +
".vd-li-n{display:flex;align-items:center;gap:10px}.vd-li-n b{font-size:18px;color:#F5C542;min-width:2ch}" +
".vd-barra{flex:1;max-width:220px;height:8px;border-radius:99px;background:rgba(244,236,220,.14);overflow:hidden}.vd-barra i{display:block;height:100%;background:#F5C542;border-radius:99px}" +
".vd-botoes{margin-top:8px}" +
".vd-cartao small{text-transform:none;letter-spacing:0;font-size:18px;font-family:inherit}" +
".vd-cartao .vd-dias{margin:4px 0 10px;font-size:18px}.vd-cartao .vd-dias b{color:#F5C542;font-size:26px;margin-right:4px}" +
"@keyframes vdEntra{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}" +
"@media(prefers-reduced-motion:reduce){.vd-c{animation:none}}";
document.head.appendChild(css);
})();
