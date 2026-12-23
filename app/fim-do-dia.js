/* =====================================================================
   02/12 · FIM DO DIA (Sala "Fim do dia", decisões do Daniel)
   1. Uma vez por dia, ~1 minuto: cor (obrigatória) → nota de 0 a 10 (obrigatória) → uma coisa boa → uma coisa que pesou.
      As duas frases dão para pular. Frases curtas (até 80 letras).
   2. Cores: Verde (um dia bom), Amarelo (um dia mais ou menos), Vermelho (um dia difícil).
   3. O mês: calendário com a cor de cada dia + "Você registrou X de Y dias". Conta os dias do mês, sem zerar.
   4. O resumo do mês (cores, nota média, coisas boas) só aparece para quem é Premium. Sem preço, sem compra, sem link.
   5. Tudo fica só no celular (localStorage "7e_fim_dia"). Nada vai para o servidor.
   6. O dia vira às 5h (igual ao app). Antes do meio-dia, se ontem ficou em branco, a pergunta é sobre ontem.
   Lembretes (20h e 8h): etapa 2, junto com a versão nova do app. Ainda NÃO existem.
   ===================================================================== */
(function(){
"use strict";
if(!window.LIB) return;
var K = "7e_fim_dia";
var CORES = {
  verde:    { n:"Verde",    s:"Um dia bom",           c:"#3fbf7f" },
  amarelo:  { n:"Amarelo",  s:"Um dia mais ou menos", c:"#f5c542" },
  vermelho: { n:"Vermelho", s:"Um dia difícil",       c:"#e5534b" }
};
var ORDEM = ["verde","amarelo","vermelho"];
var SUG = { boa:["Uma conversa","Uma comida","Um descanso","Uma conquista"], pesou:["Cansaço","Uma discussão","Pressa","Uma preocupação"] };
var MESES = ["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
var MAX = 80;

function e(s){ return String(s == null ? "" : s).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
function ler(){ try{ return JSON.parse(localStorage.getItem(K) || "{}") || {}; }catch(x){ return {}; } }
function grava(t){ try{ localStorage.setItem(K, JSON.stringify(t)); }catch(x){} }
function tq(){ try{ window.click && window.click(); }catch(x){} }
function dataDe(d){ return new Date(LIB.inicioDia(d)); }
function registrado(r){ return !!(r && r.cor && r.nota != null); }
function premium(){ try{ return LIB.plano().tipo === "premium"; }catch(x){ return false; } }

/* qual dia ela está contando agora: hoje; antes do meio-dia, ontem (se ontem ficou em branco e hoje ainda não foi contado) */
function diaAlvo(){
  var h = LIB.hoje(), t = ler(), hora = new Date(LIB.agora()).getHours();
  if(hora < 12 && !registrado(t[h - 1]) && !registrado(t[h])) return h - 1;
  return h;
}
function nomeDia(d){ var h = LIB.hoje(); return d === h ? "hoje" : d === h - 1 ? "ontem" : dataDe(d).getDate() + " de " + MESES[dataDe(d).getMonth()]; }
function diasNoMes(ano, mes){ var t = ler(), n = 0; for(var k in t){ var dt = dataDe(+k); if(dt.getFullYear() === ano && dt.getMonth() === mes && registrado(t[k])) n++; } return n; }

/* ---------- o fluxo ---------- */
var F = null;           /* { dia, passo, cor, nota, boa, pesou, saida } */
var PASSOS = ["cor","nota","boa","pesou"];
function topo(){ try{ if(typeof window.rgTopo === "function") window.rgTopo("fim do dia"); }catch(x){} }
function semVoltarDoApp(){ var vb = document.getElementById("voltar"); if(vb) vb.hidden = true; }
function cab(i){
  return '<div class="fd-cab"><button class="fd-volta" type="button" onclick="fdVolta()">← Voltar</button><span class="fd-passo">' + (i + 1) + ' de 4</span></div>';
}
function selo(){
  var c = F.cor ? CORES[F.cor] : null;
  return '<p class="fd-selo">' + (c ? '<i style="background:' + c.c + '"></i>Dia ' + c.n.toLowerCase() : "Fim do dia") + (F.nota != null ? ' · nota ' + F.nota : "") + '</p>';
}
function tela(){
  topo(); var p = F.passo, i = PASSOS.indexOf(p), html;
  if(p === "cor"){
    html = cab(i) + '<p class="fd-rot">Fim do dia</p><h2 class="fd-h">Que cor teve o seu dia' + (F.dia === LIB.hoje() ? "" : " " + nomeDia(F.dia)) + '?</h2>' +
      '<div class="fd-cores">' + ORDEM.map(function(k){ var c = CORES[k];
        return '<button type="button" class="fd-cor' + (F.cor === k ? " on" : "") + '" style="--c:' + c.c + '" onclick="fdCor(\'' + k + '\')" aria-pressed="' + (F.cor === k) + '">' +
          '<i></i><span><b>' + c.n + '</b><small>' + c.s + '</small></span></button>'; }).join("") + '</div>' +
      '<p class="fd-obs">Escolha a cor e a nota para guardar o seu dia.</p>';
  } else if(p === "nota"){
    html = cab(i) + selo() + '<h2 class="fd-h">Que nota você dá para ' + (F.dia === LIB.hoje() ? "hoje" : nomeDia(F.dia)) + '?</h2><p class="fd-sub">De 0 a 10, do seu jeito.</p>' +
      '<div class="fd-notas">' + [0,1,2,3,4,5,6,7,8,9,10].map(function(k){
        return '<button type="button" class="' + (F.nota === k ? "on" : "") + '" onclick="fdNota(' + k + ')" aria-pressed="' + (F.nota === k) + '">' + k + '</button>'; }).join("") + '</div>' +
      '<div class="fd-ponta"><span>0 · nada</span><span>10 · um dia raro</span></div>';
  } else {
    var boa = p === "boa", v = F[p] || "";
    html = cab(i) + selo() + '<h2 class="fd-h">' + (boa ? "Uma coisa boa de " : "Uma coisa que pesou ") + (F.dia === LIB.hoje() ? "hoje" : nomeDia(F.dia)) + '</h2>' +
      '<p class="fd-sub">' + (boa ? "Pode ser pequena. Uma frase curta basta." : "Se teve. Se não teve, é só pular.") + '</p>' +
      '<label class="fd-lb" for="fdtxt">' + (boa ? "A coisa boa" : "A coisa que pesou") + '</label>' +
      '<textarea id="fdtxt" class="fd-txt ' + (boa ? "boa" : "pesou") + '" rows="3" maxlength="' + MAX + '" oninput="fdConta(this)">' + e(v) + '</textarea>' +
      '<p class="fd-conta" id="fdconta" aria-live="polite">' + v.length + ' de ' + MAX + '</p>' +
      '<div class="fd-sug">' + SUG[p].map(function(s){ return '<button type="button" onclick="fdSug(this)">' + e(s) + '</button>'; }).join("") + '</div>' +
      '<p class="fd-obs">Fica guardado só no seu celular.</p>' +
      '<div class="fd-botoes"><button class="btn" type="button" onclick="fdFrase(true)">' + (boa ? "Continuar" : "Guardar o meu dia") + '</button>' +
      '<button class="fd-pular" type="button" onclick="fdFrase(false)">Pular</button></div>';
  }
  mostra('<div class="fd">' + html + '</div>', function(c){ semVoltarDoApp(); var t = c && c.querySelector("#fdtxt"); if(t){ /* sem foco automático: o teclado não cobre a tela */ } });
}
function salvaDia(){
  var t = ler(), r = t[F.dia] || {};
  r.cor = F.cor; r.nota = F.nota; r.boa = (F.boa || "").trim().slice(0, MAX); r.pesou = (F.pesou || "").trim().slice(0, MAX);
  if(!r.boa) delete r.boa; if(!r.pesou) delete r.pesou;
  r.quando = LIB.agora(); t[F.dia] = r; grava(t);
}
window.fdAbre = function(saida, dia){ tq();
  var d = dia != null ? dia : diaAlvo(), r = ler()[d] || {};
  F = { dia:d, passo:"cor", cor:r.cor || null, nota:r.nota != null ? r.nota : null, boa:r.boa || "", pesou:r.pesou || "", saida:saida || null };
  tela();
};
window.fdCor = function(k){ tq(); F.cor = k; F.passo = "nota"; tela(); };
window.fdNota = function(k){ tq(); F.nota = k; salvaDia(); F.passo = "boa"; try{ window.vibra && vibra(8); }catch(x){} tela(); };   /* a cor e a nota já contam o dia */
window.fdConta = function(t){ var el = document.getElementById("fdconta"); if(el) el.textContent = t.value.length + " de " + MAX; };
window.fdSug = function(b){ tq(); var t = document.getElementById("fdtxt"); if(!t) return; var s = b.textContent;
  t.value = (t.value.trim() ? t.value.trim() + ". " : "") + s; t.value = t.value.slice(0, MAX); fdConta(t); };
window.fdFrase = function(guarda){ tq(); var t = document.getElementById("fdtxt"), p = F.passo;
  F[p] = guarda && t ? t.value.replace(/\s+/g, " ").trim().slice(0, MAX) : (guarda ? F[p] : "");
  salvaDia();
  if(p === "boa"){ F.passo = "pesou"; return tela(); }
  fdPronto(true);
};
window.fdVolta = function(){ tq(); var i = PASSOS.indexOf(F && F.passo);
  if(i > 0){ var t = document.getElementById("fdtxt"); if(t && F) F[F.passo] = t.value; F.passo = PASSOS[i - 1]; return tela(); }
  sai();
};
function sai(){
  var s = F && F.saida; F = null;
  if(typeof s === "number" && window.jfAbre) return jfAbre(s);
  if(typeof window.boasVindas === "function") return boasVindas();
  location.reload();
}
window.fdSai = function(){ tq(); sai(); };

/* ---------- dia guardado ---------- */
window.fdPronto = function(novo){
  topo(); var r = ler()[F.dia] || {}, c = CORES[r.cor] || CORES.verde, dt = dataDe(F.dia);
  var n = diasNoMes(dt.getFullYear(), dt.getMonth());
  var linhas = (r.boa ? '<div class="fd-li"><span class="fd-tag boa">De bom</span><span>' + e(r.boa) + '</span></div>' : "") +
               (r.pesou ? '<div class="fd-li"><span class="fd-tag pesou">Pesou</span><span>' + e(r.pesou) + '</span></div>' : "");
  mostra('<div class="fd"><p class="fd-rot" style="margin-top:18px">Fim do dia</p>' +
    '<div class="fd-bola" style="--c:' + c.c + '" aria-label="' + c.n + ', nota ' + r.nota + '">' + r.nota + '</div>' +
    '<h2 class="fd-h">' + (F.dia === LIB.hoje() ? "Seu dia está guardado." : "Seu dia de " + nomeDia(F.dia) + " está guardado.") + '</h2>' +
    (linhas ? '<div class="fd-cx">' + linhas + '</div>' : "") +
    '<div class="rg-reforco"><img src="' + ((typeof NO_SITE !== "undefined" && NO_SITE) ? "/app/" : "") + 'brisa-nova.jpg" alt="Brisa"><p><small>Brisa</small>Obrigada por me contar. Até amanhã!</p></div>' +
    '<p class="fd-conta-mes">Você registrou ' + n + (n === 1 ? " dia" : " dias") + ' em ' + MESES[dt.getMonth()] + '.</p>' +
    '<div class="fd-botoes"><button class="btn" type="button" onclick="fdMes()">Ver o meu mês</button>' +
    '<button class="fd-pular" type="button" onclick="fdSai()">Fechar</button></div></div>',
    function(){ semVoltarDoApp(); if(novo){ try{ window.vibra && vibra([10,40,10]); }catch(x){} } });
};

/* ---------- o mês ---------- */
var MES = null;   /* { ano, mes, ver } */
window.fdMes = function(delta){ tq();
  if(!MES || delta == null){ var h = dataDe(LIB.hoje()); MES = { ano:h.getFullYear(), mes:h.getMonth(), ver:null }; }
  if(delta){ var m = MES.mes + delta; MES = { ano:MES.ano + Math.floor(m / 12), mes:((m % 12) + 12) % 12, ver:null }; }
  desenhaMes();
};
window.fdVerDia = function(d){ tq(); MES.ver = MES.ver === d ? null : d; desenhaMes(); };
function desenhaMes(){
  topo(); if(!F) F = { saida:null };
  var t = ler(), ano = MES.ano, mes = MES.mes, ult = new Date(ano, mes + 1, 0).getDate(), pri = new Date(ano, mes, 1).getDay();
  var h = LIB.hoje(), base = LIB.diaDe(new Date(ano, mes, 1, 12).getTime());   /* o índice do dia 1 do mês (meio-dia, longe da virada das 5h) */
  var cel = "", i, cont = 0, total = 0, por = { verde:0, amarelo:0, vermelho:0 }, soma = 0, boas = [];
  for(i = 0; i < pri; i++) cel += '<span class="fd-dia vazio" aria-hidden="true"></span>';
  for(i = 1; i <= ult; i++){
    var d = base + i - 1, r = t[d], ok = registrado(r), fut = d > h;
    if(!fut) total++;
    if(ok){ cont++; por[r.cor]++; soma += +r.nota; if(r.boa && boas.indexOf(r.boa) < 0) boas.push(r.boa); }
    var c = ok ? CORES[r.cor] : null;
    cel += '<button type="button" class="fd-dia' + (ok ? " ok" : fut ? " fut" : " branco") + (MES.ver === d ? " ver" : "") + (d === h ? " hoje" : "") + '"' +
      (c ? ' style="--c:' + c.c + '"' : "") + (ok ? ' onclick="fdVerDia(' + d + ')"' : ' disabled') +
      ' aria-label="' + i + ' de ' + MESES[mes] + (ok ? ": " + c.n + ", nota " + r.nota : fut ? "" : ": em branco") + '">' + i + '</button>';
  }
  var ver = "";
  if(MES.ver != null && registrado(t[MES.ver])){ var rv = t[MES.ver], cv = CORES[rv.cor];
    ver = '<div class="fd-cx fd-ver"><p class="fd-ver-t"><i style="background:' + cv.c + '"></i>' + dataDe(MES.ver).getDate() + ' de ' + MESES[mes] + ' · ' + cv.n + ' · nota ' + rv.nota + '</p>' +
      (rv.boa ? '<div class="fd-li"><span class="fd-tag boa">De bom</span><span>' + e(rv.boa) + '</span></div>' : "") +
      (rv.pesou ? '<div class="fd-li"><span class="fd-tag pesou">Pesou</span><span>' + e(rv.pesou) + '</span></div>' : "") +
      (!rv.boa && !rv.pesou ? '<p class="fd-obs" style="margin:6px 0 0">Sem frases neste dia.</p>' : "") + '</div>'; }
  var resumo = "";
  if(premium() && cont){
    var media = (soma / cont).toFixed(1).replace(".", ",");
    resumo = '<div class="fd-cx fd-res"><p class="fd-res-t">O resumo do seu mês</p>' +
      '<p>' + por.verde + (por.verde === 1 ? " dia verde, " : " dias verdes, ") + por.amarelo + (por.amarelo === 1 ? " amarelo e " : " amarelos e ") + por.vermelho + (por.vermelho === 1 ? " vermelho." : " vermelhos.") + ' Nota média: ' + media + '.</p>' +
      (boas.length ? '<p>Algumas coisas boas do mês:</p><ul>' + boas.slice(-3).reverse().map(function(b){ return '<li>' + e(b) + '</li>'; }).join("") + '</ul>' : "") + '</div>';
  }
  var hm = dataDe(h), noAtual = ano === hm.getFullYear() && mes === hm.getMonth();
  mostra('<div class="fd"><div class="fd-cab"><button class="fd-volta" type="button" onclick="fdSai()">← Voltar</button><span class="fd-passo">Fim do dia</span></div>' +
    '<div class="fd-mesnav"><button type="button" onclick="fdMes(-1)" aria-label="Mês anterior">‹</button><h2 class="fd-h" style="margin:0">' + MESES[mes].charAt(0).toUpperCase() + MESES[mes].slice(1) + (ano !== hm.getFullYear() ? " " + ano : "") + '</h2>' +
    '<button type="button" onclick="fdMes(1)" aria-label="Próximo mês"' + (noAtual ? " disabled" : "") + '>›</button></div>' +
    calTopo('<p class="fd-conta-mes">Você registrou ' + cont + ' de ' + (total || ult) + (total === 1 ? " dia." : " dias.") + '</p>') +
    '<div class="fd-sem" aria-hidden="true"><span>D</span><span>S</span><span>T</span><span>Q</span><span>Q</span><span>S</span><span>S</span></div>' +
    '<div class="fd-cal">' + cel + '</div>' +
    '<div class="fd-leg"><span><i style="background:#3fbf7f"></i>Bom</span><span><i style="background:#f5c542"></i>Mais ou menos</span><span><i style="background:#e5534b"></i>Difícil</span><span><i class="br"></i>Em branco</span></div>' +
    ver + resumo +
    (cont ? '<p class="fd-obs" style="text-align:center">Toque em um dia colorido para ver a nota e as frases.</p>' : "") +
    (noAtual && !registrado(t[diaAlvo()]) ? '<div class="fd-botoes"><button class="btn" type="button" onclick="fdAbre(null)">Contar como foi o dia</button></div>' : "") +
    '</div>', semVoltarDoApp);
}

/* 06/12 · Paola (Bloco 2, item 1): no topo do calendário, a plantinha dela (ou a Brisa, para comparar na prévia com ?caltopo=brisa) */
function calTopo(conta){
  if(typeof PREVIA === "undefined" || !PREVIA) return conta;   /* 06/12: por enquanto só na prévia, até o Daniel aprovar */
  var brisa = false; try{ brisa = new URLSearchParams(location.search).get("caltopo") === "brisa"; }catch(x){}
  var fig = brisa ? '<span class="fd-cal-fig fd-cal-brisa"><img src="' + (typeof BRISA !== "undefined" ? BRISA : "brisa-nova.jpg") + '" alt="Brisa"></span>'
          : (window.plantaMiniHTML ? '<span class="fd-cal-fig">' + plantaMiniHTML() + '</span>' : "");
  return fig ? '<div class="fd-cal-topo">' + fig + conta + '</div>' : conta;
}
/* ---------- o cartão (tela de espera e "Que bom te ver") ---------- */
window.fdCartaoHTML = function(saida){
  var t = ler(), d = diaAlvo(), r = t[d], h = LIB.hoje(), fita = "", i;
  for(i = 6; i >= 0; i--){ var x = t[h - i]; fita += '<i' + (registrado(x) ? ' style="background:' + CORES[x.cor].c + '"' : "") + '></i>'; }
  var s = saida == null ? "null" : JSON.stringify(saida);
  if(registrado(r)) return '<div class="fd-cartao"><small>Fim do dia</small><p>Seu dia' + (d === h ? " de hoje" : " de ontem") + ': <i class="fd-b" style="background:' + CORES[r.cor].c + '"></i> <b>' + CORES[r.cor].n + '</b>, nota <b>' + r.nota + '</b>.</p>' +
    '<div class="fd-fita" aria-label="Seus últimos 7 dias">' + fita + '</div>' +
    '<div class="fd-cartao-bt"><button type="button" onclick=\'fdMes()\'>Ver o meu mês</button><button type="button" onclick=\'fdAbre(' + s + ',' + d + ')\'>Mudar</button></div></div>';
  return '<div class="fd-cartao"><small>Fim do dia · 1 minuto</small><p>Como foi o seu dia' + (d === h ? "" : " ontem") + '?</p>' +
    '<div class="fd-fita" aria-label="Seus últimos 7 dias">' + fita + '</div>' +
    '<button class="btn" type="button" onclick=\'fdAbre(' + s + ')\'>Contar como foi o dia</button>' +
    '<p class="fd-obs">Fica só no seu celular.</p></div>';
};
/* na tela "Que bom te ver": o cartão entra antes do "Prefiro começar do zero" */
function poeNaVolta(c){ try{
  var bv = c && c.querySelector(".bvolta"); if(!bv || bv.querySelector(".fd-cartao")) return;
  var alvo = bv.querySelector(".btn.sec"); alvo = alvo ? alvo.parentNode : null;
  var d = document.createElement("div"); d.innerHTML = fdCartaoHTML(null); d.style.margin = "18px 0 4px";
  if(alvo) bv.insertBefore(d, alvo); else bv.appendChild(d);
}catch(x){} }
(function(){ var m0 = window.mostra; window.mostra = function(html, depois){ return m0(html, function(c){ if(depois) depois(c); poeNaVolta(c); }); }; poeNaVolta(document.body); })();

var css = document.createElement("style");
css.textContent =
 ".fd{text-align:left}.fd-cab{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:6px}" +
 ".fd-volta{all:unset;cursor:pointer;min-height:48px;padding:0 18px;border-radius:999px;border:2px solid rgba(255,255,255,.35);font:800 17px Manrope,system-ui,sans-serif;display:inline-flex;align-items:center}" +
 ".fd-passo{font:400 15px 'Space Mono',monospace;color:#a9b3d1}" +
 ".fd-rot,.fd-selo{text-align:center;font:700 15px 'Space Mono',monospace;letter-spacing:.12em;text-transform:uppercase;color:#f5c542;margin:12px 0 4px}" +
 ".fd-selo i,.fd-ver-t i,.fd-b{display:inline-block;width:16px;height:16px;border-radius:50%;vertical-align:-2px;margin-right:8px}" +
 ".fd-h{text-align:center;font-size:clamp(26px,7.4vw,32px);line-height:1.15;margin:6px 0 8px}.fd-sub{text-align:center;font-size:18px;opacity:.85;margin:0 0 12px}" +
 ".fd-cores{display:flex;flex-direction:column;gap:12px;margin:14px 0 8px}" +
 ".fd-cor{all:unset;cursor:pointer;box-sizing:border-box;min-height:84px;padding:0 20px;border-radius:20px;border:2px solid color-mix(in srgb,var(--c) 60%,transparent);background:rgba(22,33,74,.9);display:flex;align-items:center;gap:16px}" +
 ".fd-cor i{width:40px;height:40px;border-radius:50%;background:var(--c);flex:none}.fd-cor b{display:block;font:800 21px Manrope,system-ui,sans-serif}.fd-cor small{display:block;font:600 16px Manrope,system-ui,sans-serif;opacity:.9}" +
 ".fd-cor.on{border:3px solid #f4ecdc;box-shadow:0 0 0 4px color-mix(in srgb,var(--c) 40%,transparent)}.fd-cor:focus-visible,.fd-notas button:focus-visible,.fd-dia:focus-visible{outline:3px solid #f5c542;outline-offset:2px}" +
 ".fd-obs{font-size:15px;opacity:.8;margin:8px 0 0;text-align:center}" +
 ".fd-notas{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:10px 0}" +
 ".fd-notas button{all:unset;cursor:pointer;text-align:center;min-height:64px;line-height:64px;border-radius:16px;border:2px solid rgba(169,179,209,.4);background:rgba(22,33,74,.9);font:700 26px 'Space Mono',monospace}" +
 ".fd-notas button.on{background:#f5c542;color:#0b1430;border:3px solid #f4ecdc}.fd-ponta{display:flex;justify-content:space-between;font-size:15px;opacity:.8}" +
 ".fd-lb{display:block;font-weight:700;font-size:16px;margin:10px 0 6px}" +
 ".fd-txt{box-sizing:border-box;width:100%;border-radius:16px;border:2px solid #3fbf7f;background:rgba(22,33,74,.95);color:inherit;font:600 20px/1.4 Manrope,system-ui,sans-serif;padding:14px 16px;resize:none}.fd-txt.pesou{border-color:#e5534b}" +
 ".fd-conta{text-align:right;font-size:14px;opacity:.75;margin:4px 0 8px}" +
 ".fd-sug{display:flex;flex-wrap:wrap;gap:8px}.fd-sug button{all:unset;cursor:pointer;min-height:44px;padding:0 14px;border-radius:999px;border:1px solid rgba(169,179,209,.5);font:700 16px Manrope,system-ui,sans-serif;display:inline-flex;align-items:center}" +
 ".fd-botoes{display:flex;flex-direction:column;align-items:center;gap:6px;margin-top:20px}" +
 ".fd-pular{all:unset;cursor:pointer;min-height:48px;font:700 18px Manrope,system-ui,sans-serif;text-decoration:underline;display:inline-flex;align-items:center}" +
 ".fd-bola{width:120px;height:120px;margin:10px auto;border-radius:50%;background:var(--c);color:#0b1430;display:flex;align-items:center;justify-content:center;font:700 48px 'Space Mono',monospace;box-shadow:0 0 0 10px color-mix(in srgb,var(--c) 20%,transparent),0 0 60px color-mix(in srgb,var(--c) 45%,transparent)}" +
 ".fd-cx{background:rgba(22,33,74,.9);border-radius:18px;padding:14px 16px;margin:14px 0;display:flex;flex-direction:column;gap:10px}" +
 ".fd-li{display:flex;gap:12px;align-items:flex-start;font-size:17px;line-height:1.4}.fd-tag{flex:none;width:72px;font:800 15px Manrope,system-ui,sans-serif}.fd-tag.boa{color:#3fbf7f}.fd-tag.pesou{color:#ff8a80}" +
 ".fd-conta-mes{text-align:center;font-weight:700;font-size:18px;margin:10px 0}" +
    ".fd-cal-topo{display:flex;align-items:center;justify-content:center;gap:14px;margin:12px 0}.fd-cal-topo .fd-conta-mes{margin:0;text-align:left;font-size:20px}" +
    ".fd-cal-fig{position:relative;flex:none;width:84px;height:84px;border-radius:20px;overflow:hidden;background:#fff4dc;box-shadow:0 0 0 2px rgba(245,197,66,.55)}" +
    ".fd-cal-fig .pl-cal{display:block;width:100%;height:100%}.fd-cal-fig .pl-cal img{width:100%;height:100%;object-fit:cover}" +
    ".fd-cal-fig .pl-flor-p{position:absolute;right:4px;top:4px;width:26px;height:26px}" +
    ".fd-cal-brisa{border-radius:50%}.fd-cal-brisa img{width:100%;height:100%;object-fit:cover;object-position:50% 20%}" +
 ".fd-mesnav{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:8px}" +
 ".fd-mesnav button{all:unset;cursor:pointer;width:48px;height:48px;border-radius:50%;border:2px solid rgba(255,255,255,.3);text-align:center;line-height:44px;font-size:28px}.fd-mesnav button:disabled{opacity:.25;cursor:default}" +
 ".fd-sem,.fd-cal{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}.fd-sem{text-align:center;font:700 13px 'Space Mono',monospace;color:#a9b3d1;margin-bottom:6px}" +
 ".fd-dia{all:unset;box-sizing:border-box;height:44px;border-radius:10px;display:flex;align-items:center;justify-content:center;font:700 15px 'Space Mono',monospace}" +
 ".fd-dia.ok{background:var(--c);color:#0b1430;cursor:pointer}.fd-dia.branco{border:1px dashed rgba(169,179,209,.6);color:#a9b3d1}.fd-dia.fut{opacity:.35}" +
 ".fd-dia.hoje{outline:2px solid #f4ecdc;outline-offset:1px}.fd-dia.ver{box-shadow:0 0 0 3px #f4ecdc inset}" +
 ".fd-leg{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;font-size:14px;margin:12px 0}.fd-leg span{display:flex;align-items:center;gap:6px}" +
 ".fd-leg i{width:14px;height:14px;border-radius:4px;display:inline-block}.fd-leg i.br{border:1px dashed #a9b3d1;box-sizing:border-box}" +
 ".fd-res{border:1px solid rgba(245,197,66,.45)}.fd-res-t{font-weight:800;color:#f5c542;margin:0;font-size:17px}.fd-res p,.fd-res ul{margin:0;font-size:16px;line-height:1.45}.fd-res ul{padding-left:20px}" +
 ".fd-ver-t{margin:0;font-weight:800;font-size:16px}" +
 ".fd-cartao{margin:16px 0 6px;padding:14px;border-radius:18px;border:1.5px solid rgba(169,179,209,.35);background:rgba(32,48,100,.35);text-align:left}" +
 ".fd-cartao small{display:block;font:700 12px 'Space Mono',monospace;letter-spacing:.08em;text-transform:uppercase;color:#f5c542}.fd-cartao p{font-size:18px;margin:6px 0 10px}" +
 ".fd-cartao .btn{margin-top:12px}.fd-cartao .fd-obs{text-align:left}" +
 ".fd-fita{display:flex;gap:6px;margin-top:4px}.fd-fita i{flex:1;height:12px;border-radius:6px;background:rgba(169,179,209,.18)}" +
 ".fd-cartao-bt{display:flex;gap:16px;margin-top:12px}.fd-cartao-bt button{all:unset;cursor:pointer;min-height:44px;font-weight:700;font-size:16px;color:#f5c542;text-decoration:underline;display:inline-flex;align-items:center}";
document.head.appendChild(css);
})();
