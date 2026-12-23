/* =====================================================================
   7entidos · A JORNADA DAS 7 FASES · Bloco 2 da liberação (01/12, branch liberacao-fases)
   Segue o "Mapa de liberação" fechado em 01/12. Usa o motor de liberacao.js (LIB).

   1. As Fases 3, 4 e 5 saem do "em preparação": cada uma abre para todos no dia certo da régua do plano dela.
   2. Cada fase é feita de uma vez, podendo pausar: ao voltar, ela continua de onde parou.
      A espera da próxima fase só começa a contar quando ela TERMINA a fase.
   3. Tela de espera: "A Fase N abre amanhã às 5h" / "na quinta-feira". Sem preço, sem compra.
   4. Fase 6 · Validação: só a estrutura (abertura, ~9 minutos, o lugar das 8 mecânicas, fim e festa),
      com o aviso "conteúdo em preparação". O conteúdo das mecânicas vem numa etapa própria.
   5. Fim da Fase 6: a Brisa diz quando as sensações ficam prontas ("hoje às", "amanhã às", "na/no [dia]"),
      e a Fase 7 abre no momento certo (3 horas depois no Premium e no teste do Grátis; dias depois no Pro e no Grátis).
   ===================================================================== */
(function(){
if(typeof window.LIB === "undefined" || typeof mostra !== "function") return;

var NOME = ["","Escolhas","Jogos","A sua régua","Motivos","Testes","Validação","Sensações do dia"];
var PASTA = (typeof NO_SITE !== "undefined" && NO_SITE) ? "/app/" : "";
var BRISA_IMG = PASTA + "brisa-nova.jpg";
function e(t){ return typeof esc === "function" ? esc(t) : String(t); }
function tq(){ try{ click(); }catch(x){} }
function livre(){ return !!window.LIB_PULA; }                 /* a barra da prévia pula a espera */
/* 01/12 · Bloco A: as fases que já estão no ar. Se a régua de alguém chegar numa fase que ainda não está no ar,
   ela vê "A Fase N está quase pronta. Volte amanhã!" (sem quebrar nada, sem preço). Para pôr uma fase no ar, some o número aqui. */
var NO_AR = [1, 2, 3, 4, 5, 6, 7];   /* 01/12 · Bloco B: as 7 fases no ar */
function noAr(n){ return NO_AR.indexOf(n) >= 0; }
window.JF_NO_AR = NO_AR;
function quasePronta(n){
  noFim(); topo("fase " + n + " · " + NOME[n].toLowerCase());
  mostra(planta() + '<div class="rot">Fase ' + n + ' · ' + NOME[n] + '</div>' + brisa("Estou terminando de preparar esta fase para você.", "brisa-051.mp3") +
    '<h2>A Fase ' + n + ' está quase pronta. Volte amanhã!</h2><p class="jf-quando">Tudo o que você já fez continua guardado.</p>');
}
function planta(){ try{ return typeof plantaHTML === "function" ? plantaHTML() : ""; }catch(x){ return ""; } }
function brisa(txt, arq){ return '<div class="rg-reforco"><img src="' + BRISA_IMG + '" alt="Brisa"><p><small>Brisa</small>' + txt + '</p></div>' +
  (arq && window.botaoBrisa ? window.botaoBrisa(arq, txt) : ""); }   /* 02/12: arq = a fala gravada */
function noFim(){ try{ entrou = true; pos = R.length - 1; }catch(x){} }
function topo(t){ try{ if(typeof window.rgTopo === "function") window.rgTopo(t); }catch(x){} }

var css = document.createElement("style");
css.textContent =
 ".jf-quando{font-size:21px;line-height:1.35;margin:6px 0 14px}" +
 ".jf-continuar{margin:14px auto 0;max-width:420px}.jf-continuar .btn{width:100%;min-height:56px}.jf-msg{min-height:24px;font-size:18px;margin:8px 0 0;color:#f5e6b8}" +
 ".jf-tag{display:inline-block;margin:4px 0 12px;padding:6px 12px;border-radius:999px;background:rgba(245,197,66,.16);border:1px solid rgba(245,197,66,.55);color:#f5c542;font-weight:800;font-size:15px}" +
 ".jf-mec{display:grid;gap:8px;margin:14px 0}" +
 ".jf-mec div{display:flex;gap:12px;align-items:center;padding:12px 14px;border-radius:14px;border:1.5px dashed rgba(169,179,209,.45);opacity:.85}" +
 ".jf-mec b{flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:rgba(169,179,209,.18);font-size:15px}" +
 ".jf-mec span{flex:1;font-weight:700;font-size:17px}.jf-mec small{display:block;font-weight:600;font-size:14px;opacity:.8}" +
 ".jf-crono{display:flex;flex-direction:column;align-items:center;gap:2px;margin:6px auto 10px}.jf-crono small{font:700 14px Manrope,system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#a9b3d1}" +
 ".jf-crono i{font:700 .55em Manrope,system-ui,sans-serif;font-style:normal;margin:0 .15em}.jf-crono b{font:700 clamp(28px,8.5vw,38px)/1.1 'Space Mono',ui-monospace,monospace;color:#f5c542;letter-spacing:.04em;font-variant-numeric:tabular-nums}";
document.head.appendChild(css);

/* ---------- 3 · a tela de espera ---------- */
var relogio = null;
function vigia(n){ clearInterval(relogio); relogio = setInterval(function(){
  if(!document.querySelector('[data-jf-espera="' + n + '"]')) return clearInterval(relogio);
  if(LIB.aberta(n)){ clearInterval(relogio); espera(n); } }, 20000); }
function espera(n){
  noFim(); var i = LIB.info(n);
  if(i.trancada && !livre()) return portaTrancada(n);       /* 02/12 · Bloco C: Grátis → a porta com a tela da trava */
  if(i.abreEm == null) return segue();                      /* a anterior ainda não terminou: volta para ela */
  if(i.aberta && !noAr(n) && !livre()) return quasePronta(n);
  topo("fase " + n + " · " + NOME[n].toLowerCase());
  if(i.aberta){                                             /* abriu enquanto ela esperava */
    return mostra(planta() + '<div data-jf-espera="' + n + '"></div><div class="rot">Fase ' + n + ' · ' + NOME[n] + '</div>' +
      (n === 7 ? brisa("Suas sensações estão prontas.", "brisa-050.mp3") : brisa("Sua nova fase abriu. Quando quiser, a gente começa.", "brisa-048.mp3")) +
      '<h2>' + (n === 7 ? "Suas sensações estão prontas." : "A Fase " + n + " abriu.") + '</h2>' +
      '<button class="btn" type="button" onclick="jfAbre(' + n + ')">' + (n === 7 ? "Ver as minhas sensações" : "Começar a Fase " + n) + '</button>'); }
  var q = LIB.quando(i.abreEm);
  var h2 = n === 7 ? "Quase lá." : "A Fase " + n + " abre " + q + ".";
  var sub = n === 7 ? "" : '<p class="jf-quando">' + (typeof PREVIA !== "undefined" && PREVIA ? "Volte aqui e a sua plantinha te espera. " : "") + 'Ela leva poucos minutos, e dá para pausar quando quiser.</p>';   /* 10/12 · item 2: tela clara, sem botão que não faz nada */
  mostra(planta() + '<div data-jf-espera="' + n + '"></div><div class="rot">Fase ' + n + ' · ' + NOME[n] + '</div>' +
    brisa(n === 7 ? "Estou preparando as suas sensações. Ficam prontas " + q + "." : "Você terminou mais uma fase. Até lá!", n === 7 ? "" : "brisa-049.mp3") +
    '<h2>' + h2 + '</h2>' + cronometroHTML(i.abreEm) + sub + extrasEspera(n) + procuraHTML(n), function(c){ ligaCronometro(n); return ligaNota(c); });
  vigia(n);
  procuraAbre(n);
}
/* ---------- 02/12 · Bloco C · a porta da fase trancada (Grátis: as Fases 3 a 7 só com plano) ----------
   No fim da Fase 2 (dia 1, com a amostra da Fase 7), a tela da trava abre sozinha UMA vez.
   Nas outras vezes, a porta só mostra o botão "Ver planos" (sem insistir).
   Quem tem plano não chega aqui (a fase abre). No app Android antigo, o planos.js troca o botão por "atualize o app". */
function portaTrancada(n){
  noFim(); topo("fase " + n + " · " + NOME[n].toLowerCase());
  var am = amostraHTML(n), fimF2 = !!am;
  var bloco = window.PLANOS && PLANOS.blocoTela ? PLANOS.blocoTela(fimF2 ? "fimF2" : "porta", n) : "";
  mostra(planta() + '<div data-jf-trava="' + n + '"></div><div class="rot">Fase ' + n + ' · ' + NOME[n] + '</div>' +
    (fimF2 ? brisa("Você terminou mais uma fase. Olha uma sensação que já é sua.", "brisa-049.mp3") : "") +
    '<h2>A Fase ' + n + ' está esperando por você.</h2>' + am +
    '<p class="jf-quando">' + "As Fases 3 a 7 abrem com a Recarga de 30 dias. Paga uma vez, não renova sozinho." + ' Tudo o que você já fez continua guardado.</p>' + bloco +   /* 10/12 · hackathon (regra do app): a Recarga numa tela só dela, entre as fases, com "não renova sozinho" */
    /* 04/12 noite (URGENTE, pedido do Daniel): "Continuar" embaixo de "Ver planos": confere o plano na hora.
       Pago (Pro/Premium, inclusive Pix que acabou de cair) → entra direto na fase; não pago → mostra os planos de novo. */
    '<div class="jf-continuar"><button class="btn sec" type="button" onclick="jfConfere(this)">Continuar</button><p class="jf-msg" role="status" aria-live="polite"></p></div>');
  var K = "7e_oferta_vista", v = {}; try{ v = JSON.parse(localStorage.getItem(K) || "{}") || {}; }catch(x){}
  if(!EH_PREVIA && fimF2 && !v.f2 && window.PLANOS) setTimeout(function(){   /* 10/12 · hackathon (prévia): esta tela JÁ é a da Recarga; não abre outra janela por cima */
    if(!document.querySelector('[data-jf-trava="' + n + '"]') || document.getElementById("pl-tela")) return;
    PLANOS.abre("fimF2").then(function(ok){ if(ok){ v.f2 = LIB.agora(); try{ localStorage.setItem(K, JSON.stringify(v)); }catch(x){} } });
  }, 2600);
}
window.jfConfere = function(bt){ tq(); if(LIB.plano().tipo !== "gratis") return segue();
  var msg = bt && bt.parentNode.querySelector(".jf-msg"), t = bt ? bt.textContent : ""; if(bt){ bt.disabled = true; bt.textContent = "Conferindo…"; }
  var conf = typeof window.confereEAvisa === "function" ? window.confereEAvisa() : Promise.resolve({ ok:false });
  conf.then(function(r){ if(bt){ bt.disabled = false; bt.textContent = t; }
    if(r && r.ok) return;                                   /* boas-vindas na tela; "Ir para a Fase 3" segue */
    if(LIB.plano().tipo !== "gratis") return segue();
    if(r && r.erro === "nao_pago"){ if(msg) msg.textContent = "Seu Pix ainda não caiu. Assim que cair, o app libera sozinho."; return; }
    if(r && r.erro === "rede"){ if(msg) msg.textContent = "Sem conexão agora. Confira a internet e toque de novo."; return; }
    if(window.PLANOS && PLANOS.abre) PLANOS.abre("porta"); });
};
/* 02/12 · teste de procura (app Android sem a compra do Google, régua do Grátis de 01/12): na espera da Fase 3,
   o botão "Ver planos" (sem preço) e, no fim da Fase 2, a tela abre sozinha UMA vez. Depois ela segue a régua normal. */
/* 21/12 16h04 · Daniel: nenhuma oferta no fim da Fase 2 (nem no Android). A Recarga só aparece depois da 1ª surpresa da Fase 7. */
function procuraAqui(n){ return false && n === 3 && window.PLANOS && LIB.androidApp && LIB.androidApp() && !LIB.regraNova() && LIB.plano().tipo === "gratis"; }
function procuraHTML(n){ if(!procuraAqui(n)) return ""; return PLANOS.blocoTela(amostraHTML(3) ? "fimF2" : "espera3", 3); }
function procuraAbre(n){
  if(!procuraAqui(n) || !amostraHTML(3)) return;
  var K = "7e_oferta_vista", v = {}; try{ v = JSON.parse(localStorage.getItem(K) || "{}") || {}; }catch(x){}
  if(v.f2procura) return;
  setTimeout(function(){
    if(!document.querySelector('[data-jf-espera="3"]') || document.getElementById("pl-tela")) return;
    PLANOS.abre("fimF2").then(function(ok){ if(ok){ v.f2procura = LIB.agora(); try{ localStorage.setItem(K, JSON.stringify(v)); }catch(x){} } });
  }, 2600);
}
/* comprou ou restaurou o plano com a porta na tela: segue para a fase */
window.addEventListener("7e-plano", function(){ if(document.querySelector("[data-jf-trava]") && !document.getElementById("pl-tela")) setTimeout(segue, 300); });

/* 02/12 · cronômetro até a hora em que a fase abre (pedido do Daniel). Conta no relógio do app (LIB), que a prévia pode adiantar. */
var cronoTm = null;
function cronometroHTML(ate){ return '<p class="jf-crono" id="jf-crono" data-ate="' + ate + '" aria-live="off"></p>'; }
function dois(x){ return (x < 10 ? "0" : "") + x; }
function pintaCronometro(){ var el = document.getElementById("jf-crono"); if(!el){ clearInterval(cronoTm); return false; }
  var falta = Math.max(0, Math.floor((+el.dataset.ate - LIB.agora()) / 1000));
  var d = Math.floor(falta / 86400), h = Math.floor(falta % 86400 / 3600), m = Math.floor(falta % 3600 / 60), s = falta % 60;
  el.innerHTML = '<small>Faltam</small><b>' + (d ? d + '<i>' + (d === 1 ? " dia " : " dias ") + '</i>' : "") + dois(h) + ':' + dois(m) + ':' + dois(s) + '</b>';
  return falta > 0; }
function ligaCronometro(n){ clearInterval(cronoTm); if(!pintaCronometro()) return;
  cronoTm = setInterval(function(){ if(!pintaCronometro()){ clearInterval(cronoTm); if(document.getElementById("jf-crono") && LIB.aberta(n)) espera(n); } }, 1000); }

/* ---------- para onde ela vai agora (quem volta, ou quem termina uma fase) ---------- */
var ABRE = {};                                              /* as entradas originais de cada fase */
function abreFase(n){ if(!livre() && !noAr(n)) return quasePronta(n);
  if(n >= 5 && typeof window.rgSaiF4 === "function"){ try{ window.rgSaiF4(); }catch(x){} }   /* sai do modo da Fase 4 (o topo diz a fase certa) */
  var f = ABRE[n]; if(typeof f === "function"){ comecou(n); return f(); } }
window.jfAbre = function(n){ tq(); if(LIB.aberta(n)) abreFase(n); else espera(n); };
function segue(){
  var n = LIB.atual();
  if(n <= 2 && !LIB.info(2).terminou){ noFim(); try{ entrou = true; pos = Math.max(0, Math.min(pos, R.length - 1)); }catch(x){} return desenha(); }
  if(LIB.info(7).terminou || n === 7 && LIB.info(6).terminou && LIB.aberta(7)) return abreFase(7);
  if(LIB.aberta(n)) return abreFase(n);
  return espera(n);
}
window.jfSegue = segue;

/* ---------- 1 · as portas das fases ---------- */
/* ---------- 10/12 · correções do time, item 2 (SÓ NA PRÉVIA): passar de fase com 1 toque ----------
   Antes: o "Seguir para a Fase N" da carta só fechava a carta; o botão de baixo caía na espera (modo teste sem a hora do fim)
   e voltava ao começo da fase, ou à Fase 3, sem explicar. Agora: 1 toque abre a próxima fase; se falta algo, a tela diz o quê. */
var EH_PREVIA = typeof PREVIA !== "undefined" && !!PREVIA;
var EH_CORR = EH_PREVIA || (typeof CORR !== "undefined" && !!CORR);   /* 10/12 19h36 · Daniel: as correções valem no oficial */
/* 11/12 · só o LINK DA PRÉVIA (TESTE_PREVIA) pode passar de fase sem a Recarga. Com a versão nova no ar (PREVIA = true para todas),
   o oficial NUNCA abre uma fase sem a Recarga nem antes do dia. */
var EH_TESTE = typeof TESTE_PREVIA !== "undefined" ? !!TESTE_PREVIA : EH_PREVIA;
function terminouMesmo(n){ if(n < 1) return true; if(LIB.info(n).terminou) return true;
  try{ var m = window.FICHA && FICHA.carrega && FICHA.carrega().marcos; if(m && m["f" + n]) return true; }catch(x){}
  try{ if(window.RG && ((n === 3 && RG.fase3Fim) || (n === 4 && RG.fase4Fim))) return true; }catch(x){}
  return false; }
var VOLTA = { 1:function(){ try{ entrou = true; desenha(); }catch(x){} }, 2:function(){ try{ entrou = true; desenha(); }catch(x){} },
  3:function(){ if(typeof window.f3Mapa3 === "function") return window.f3Mapa3(); if(typeof ABRE[3] === "function") ABRE[3](); },
  4:function(){ if(typeof ABRE[4] === "function") ABRE[4](); }, 5:function(){ if(typeof ABRE[5] === "function") ABRE[5](); }, 6:function(){ if(typeof ABRE[6] === "function") ABRE[6](); } };
function faltaAntes(n){ noFim(); var a = n - 1, f = n === 4 && typeof window.rgFaltaRegua === "function" ? window.rgFaltaRegua() : 0;
  topo("fase " + a + " · " + NOME[a].toLowerCase());
  var txt = f ? "Antes, termine a sua régua (falta" + (f === 1 ? " 1 número" : "m " + f + " números") + ")." : "Antes, termine a Fase " + a + ".";
  mostra('<div class="rot">Fase ' + n + ' · ' + NOME[n] + '</div>' +
    '<h2>' + txt + '</h2><p class="jf-quando">Tudo o que você já fez continua guardado.</p>' +
    '<button class="btn" type="button" onclick="jfVoltaAnterior(' + a + ')">' + (f ? "Terminar a minha régua" : "Continuar a Fase " + a) + '</button>'); }
window.jfVoltaAnterior = function(a){ tq(); var f = VOLTA[a]; if(f && !EH_TESTE && !livre() && !LIB.aberta(a)) return espera(a);   /* 11/12: no oficial, a anterior também precisa estar aberta */
  if(f){ window.LIB_PULA = 1; try{ f(); } finally { window.LIB_PULA = 0; } } };
/* a carta do fim da Fase n chama isto no "Seguir para a Fase n+1" */
window.jfSegueDaCarta = function(n){ var m = n + 1; if(!(m >= 2 && m <= 7)) return;
  if(m === 2){ try{ if(typeof comecar2 === "function" && R[pos] && R[pos].f === 1) return comecar2(); entrou = true; var i = R.findIndex(function(x){ return x.t === "abre2"; }); if(i >= 0) return ir(i); }catch(x){} return; }
  if(m === 3 && document.body.classList.contains("emf3")) return;   /* já está na Fase 3 (a carta da Fase 2 abre na porta dela) */
  /* 22/12 · Daniel ("pode buscar o coringa"): quem tocava em "Seguir para a Fase 3" na carta da Fase 2 (antes do "Continuar") pulava o Coringa 2.
     Agora a carta também passa pelo Coringa 2, se ele ainda não foi jogado e a Fase 3 ainda não começou; depois abre a Fase 3 */
  if(m === 3 && window.NOVA_F6 && !window.CORINGAS_DESLIGA && window.CORINGAS && typeof window.CORINGAS.abre === "function"){
    var c2 = null, rgx = {}; try{ c2 = window.CORINGAS.ler(2); rgx = JSON.parse(localStorage.getItem("7e_regua") || "{}") || {}; }catch(x){}
    if(!(c2 && c2.fim) && !rgx.intro && !document.getElementById("crg")){ var foi = false;
      try{ window.CORINGAS.abre(2, function(){ if(foi) return; foi = true; if(typeof window.rgComeca === "function") window.rgComeca(); }); return; }catch(x){ console.warn(x); } } }
  var nome = { 3:"rgComeca", 4:"f4Motivos", 5:"tiAbre", 6:"f6Abre", 7:"f7Abre" }[m];
  if(m === 5 && typeof window.rgSaiF4 === "function"){ try{ window.rgSaiF4(); }catch(x){} }
  if(typeof window[nome] === "function") return window[nome]();
  return segue(); };
/* guarda a entrada original e põe a porta: se a fase ainda não abriu, mostra a espera */
function porta(n, nome, antes){
  var orig = window[nome]; if(typeof orig !== "function") return;
  ABRE[n] = ABRE[n] || function(){ return orig.apply(window, arguments); };
  window[nome] = function(){
    if(antes) antes();
    if(n === 3 && typeof F3_ABERTA !== "undefined" && !F3_ABERTA) return nome === "trava3" ? orig.apply(window, arguments) : window.trava3();   /* 02/12: Fase 3 trancada → vai direto para a porta com a lista de espera (sem a tela de espera) */
    if(n >= 5 && typeof window.rgSaiF4 === "function"){ try{ window.rgSaiF4(); }catch(x){} }
    if(EH_CORR && n >= 4 && !livre() && !LIB.aberta(n)){                  /* 10/12 · correções do time, item 2 (prévia e oficial) */
      if(!terminouMesmo(n - 1) && (EH_TESTE || LIB.aberta(n - 1))) return faltaAntes(n);   /* falta terminar a anterior: diz o que falta. No oficial, só se a anterior já está aberta para ela (nunca pula a Recarga) */
      if(EH_TESTE) LIB.abreJa(n);                              /* SÓ NA PRÉVIA: a próxima abre na hora. No oficial seguem valendo o dia e a Recarga */
    }
    if(!livre() && !LIB.aberta(n)) return espera(n);
    if(!livre() && !noAr(n)) return quasePronta(n);
    comecou(n);
    return orig.apply(window, arguments);
  };
}
/* Fase 2 → 3: no fim da Fase 2, ela terminou a Fase 2 (garante a hora do fim, caso a ficha ainda não tenha marcado) */
porta(3, "trava3", function(){ try{ window.FICHA && FICHA.marcaFase(2); }catch(x){} LIB.terminou(2); });
porta(3, "rgComeca"); window.f3DaBrisa = window.rgComeca;
/* a entrada "Continuar" de quem volta: se a Fase 3 já terminou, segue para a fase de agora */
(function(){ var orig = window.f3Abre; if(typeof orig !== "function") return;
  window.f3Abre = function(){
    if(!livre() && LIB.info(3).terminou) return segue();
    if(typeof F3_ABERTA !== "undefined" && !F3_ABERTA && typeof window.trava3 === "function") return window.trava3();   /* 02/12: Fase 3 trancada → a porta com a lista de espera */
    if(!livre() && !LIB.aberta(3)) return espera(3);
    if(window.RG && RG.intro) comecou(3);
    return orig.apply(window, arguments); }; })();
porta(4, "f4Motivos");
porta(5, "tiAbre");

/* ---------- 4 · Fase 6 · Validação (só a estrutura) ---------- */
var K6 = "7e_fase6";
var MECANICAS = ["Adivinha o que eu acho","Missão do dia","Pista-isca","Repete e confere","Desempate","Escolha às cegas","Retrato que ela corrige","Caça ao Flow"];
function f6(){ var s = null; try{ s = JSON.parse(localStorage.getItem(K6) || "null"); }catch(x){} return s && s.v === 1 ? s : { v:1, intro:false, comecou:null }; }
function f6Salva(s){ try{ localStorage.setItem(K6, JSON.stringify(s)); }catch(x){} }
function f6Entrada(){
  noFim(); try{ localStorage.setItem("7e_fase3_ativa","1"); }catch(x){}
  if(LIB.info(6).terminou) return f6Fim();
  if(typeof window.f6Validacao === "function") return window.f6Validacao();   /* Bloco B: a Fase 6 de verdade (fase6.js) */
  var s = f6(); if(!s.intro) return f6Intro();
  return f6Espaco();
}
window.f6Abre = f6Entrada; ABRE[6] = f6Entrada; porta(6, "f6Abre");
/* 06/12 (fase5Erro1452) · SÓ NA PRÉVIA: quem já terminou a Fase 6 não cai direto na tela do fim.
   Vê a abertura da fase, com "Começar de novo" e o fim só por um botão separado. */
if(typeof PREVIA !== "undefined" && PREVIA){ (function(){ var o = window.f6Abre;
  window.f6VerFim = function(){ tq(); f6Fim(); };
  window.f6Recomeca = function(){ tq(); try{ localStorage.removeItem("7e_fase6"); localStorage.removeItem(K6); }catch(x){}
    if(typeof window.f6Validacao === "function"){ try{ return window.f6Validacao(); }catch(x){ console.error(x); } } f6Intro(); };
  window.f6Abre = function(){ var s = null; try{ s = JSON.parse(localStorage.getItem("7e_fase6") || "null"); }catch(x){}
    if(!(LIB.info(6).terminou || (s && s.fim))) return o.apply(window, arguments);
    noFim(); topo("fase 6 · validação");
    mostra('<div class="rot">Fase 6 · Validação</div>' + brisa("Agora eu confiro com você o que percebi até aqui. Uns 9 minutos, e dá para pausar quando quiser.") +
      '<h2>Vamos conferir juntas?</h2>' +
      '<div class="ti-com" style="display:flex;flex-direction:column;gap:10px;max-width:380px;margin:16px auto 0">' +
      '<button class="btn" type="button" onclick="f6Recomeca()">Começar de novo</button>' +
      '<button class="btn sec" type="button" onclick="f6VerFim()">Ver o fim da Fase 6 (só na prévia)</button></div>'); };
  ABRE[6] = window.f6Abre; })(); }
function f6Intro(){ topo("fase 6 · validação");
  mostra(planta() + '<div class="rot">Fase 6 · Validação</div>' +
    brisa("Agora eu confiro com você o que percebi até aqui. São uns 9 minutos, e dá para pausar quando quiser.") +
    '<h2>Vamos conferir juntas?</h2><span class="jf-tag">conteúdo em preparação</span>' +
    '<p class="sub">Você continua de onde parou, sem perder nada.</p>' +
    '<button class="btn" type="button" onclick="jf6Comeca()">Começar</button>'); }
window.jf6Comeca = function(){ tq(); var s = f6(); s.intro = true; s.comecou = s.comecou || LIB.agora(); f6Salva(s); f6Espaco(); };
function f6Espaco(){ topo("fase 6 · validação");
  mostra('<div class="rot">Fase 6 · Validação · uns 9 minutos</div>' +
    '<h2>O que vem na Fase 6</h2><span class="jf-tag">conteúdo em preparação</span>' +
    '<p class="sub">Estas 8 atividades chegam em breve. Enquanto isso, você pode concluir a fase para seguir a jornada.</p>' +
    '<div class="jf-mec">' + MECANICAS.map(function(m, k){ return '<div><b>' + (k+1) + '</b><span>' + e(m) + '<small>em preparação</small></span></div>'; }).join("") + '</div>' +
    '<button class="btn" type="button" onclick="jf6Conclui()">Concluir a Fase 6</button>'); }
window.jf6Conclui = function(){ tq(); f6Fim(true); };
/* ---------- 5 · fim da Fase 6 e a frase da Brisa ---------- */
function f6Fim(novo){ topo("fase 6 · validação"); noFim();
  var festa = "";
  try{ festa = window.plantaFestaHTML ? plantaFestaHTML(6) : ""; }catch(x){}
  try{ window.FICHA && FICHA.marcaFase(6); }catch(x){} LIB.terminou(6);
  var i7 = LIB.info(7), q = i7.abreEm != null ? LIB.quando(i7.abreEm) : "";
  var fala = i7.aberta ? "Suas sensações estão prontas." : "Estou preparando as suas sensações. Ficam prontas " + q + ".";
  mostra('<div class="rot">Fase 6 completa</div>' + brisa(fala) +
    '<h2>Você terminou a Fase 6.</h2>' + (i7.aberta ? "" : '<div data-jf-espera="7" hidden></div>') + festa +
    (i7.aberta ? '<button class="btn" type="button" onclick="jfAbre(7)">Ver as minhas sensações</button>' : ''),
    function(){ try{ vibra([10,40,10]); if(novo && typeof somVitoria === "function") somVitoria(); }catch(x){} });
  if(!i7.aberta) setTimeout(function(){ vigia(7); }, 50);
}

/* ---------- Fase 7 · a entrada (o conteúdo novo vem no Bloco 4; por enquanto, o rascunho) ---------- */
function f7Entrada(){ noFim(); try{ localStorage.setItem("7e_fase3_ativa","1"); }catch(x){}
  if(typeof window.f7Home === "function") return window.f7Home();   /* Bloco 4: a Fase 7 de verdade (fase7.js) */
  /* na prévia, o rascunho antigo das sugestões; para o público, só a porta (o conteúdo novo vem no Bloco 4) */
  if(typeof PREVIA !== "undefined" && PREVIA && typeof f5Abre === "function"){ try{ f3Carrega(); }catch(x){} return f5Abre(); }
  topo("fase 7 · sensações do dia");
  mostra(planta() + '<div class="rot">Fase 7 · Sensações do dia</div>' + brisa("Suas sensações estão prontas.", "brisa-050.mp3") +
    '<h2>Sensações do dia</h2><span class="jf-tag">conteúdo em preparação</span>'); }
window.f7Abre = f7Entrada; ABRE[7] = f7Entrada; porta(7, "f7Abre");

/* as entradas originais das Fases 3, 4 e 5 (para o "Começar a Fase N" da tela de espera) */
ABRE[3] = function(){ window.LIB_PULA = 1; try{ return window.f3Abre(); } finally { window.LIB_PULA = 0; } };
/* =====================================================================
   BLOCO 3 (01/12) · o Dia 1 e os dias de espera
   1. No fim da Fase 2 (dia 1): 1 sensação de amostra, segura (tirada do que ELA escolheu na Fase 1),
      com a frase "Essa sensação saiu de 2 das 7 fases. Imagine com as 7."
   2. Nos dias de espera: a nota do dia (1 minuto). Ela pinta o dia de uma cor e dá uma nota de 0 a 10.
      Fica só no celular. NÃO adianta fase: a próxima continua abrindo no mesmo dia e hora.
   3. O girassol (a plantinha da tela inicial) mostra "A Fase N abriu" quando a fase nova abriu e ela ainda não começou.
   ===================================================================== */
var KC = "7e_liberacao_comecou";
function comecouLista(){ try{ return JSON.parse(localStorage.getItem(KC) || "{}") || {}; }catch(x){ return {}; } }
function comecou(n){ var c = comecouLista(); if(c[n] == null){ c[n] = LIB.agora(); try{ localStorage.setItem(KC, JSON.stringify(c)); }catch(x){} } }
window.jfComecou = function(n){ return comecouLista()[n] != null; };

/* ---------- 1 · a sensação de amostra (fim da Fase 2) ---------- */
var SENT_NOME = { visao:"Visão", audicao:"Audição", tato:"Tato", paladar:"Paladar", olfato:"Olfato", equilibrio:"Equilíbrio", corpo:"Corpo" };
function amostra(){
  var g = [], j = {};
  try{ var F = FICHA.carrega(); g = (F.gavetas.gostos || []).filter(function(p){ return p.tipo === "gosto" && p.rotulo; });
    (F.gavetas.jogo || []).forEach(function(p){ var sid = (p.pecas && p.pecas.sentidos || [])[0]; if(sid && p.extra && p.extra.curtiu != null) j[sid] = +p.extra.curtiu; }); }catch(x){}
  if(!g.length) return null;
  /* a mais segura: algo que ela mesma escolheu, do sentido que ela mais curtiu nos jogos da Fase 2 */
  g.sort(function(a, b){ var sa = (a.pecas.sentidos || [])[0], sb = (b.pecas.sentidos || [])[0]; return (j[sb] || 0) - (j[sa] || 0); });
  var p = g[0]; return { item:p.rotulo, sentido:(p.pecas.sentidos || [])[0] };
}
function amostraHTML(n){
  if(n !== 3) return "";
  var f2 = LIB.info(2).fimEm; if(f2 == null || LIB.diaDe(f2) !== LIB.hoje()) return "";   /* só no dia 1, logo depois da Fase 2 */
  var a = amostra(); if(!a) return "";
  if(typeof PREVIA !== "undefined" && PREVIA){ var c = cartaAmostra(a); if(c) return c; }
  return '<div class="jf-amostra"><small>Uma sensação para hoje</small><b>' + e(a.item) + '</b>' +
    (SENT_NOME[a.sentido] ? '<span>' + SENT_NOME[a.sentido] + '</span>' : '') +
    '<p>Essa sensação saiu de 2 das 7 fases. Imagine com as 7.</p></div>';
}

/* 10/12 · Bloco F 2 do Vicente (só na prévia; texto provisório até o Elias revisar): no fim da Fase 2, logo antes da porta,
   uma carta pequena feita com o que ela mesma disse. Só pista forte (Augusto): "amo" + "quase nunca faço" da Fase 1,
   ou uma coisa que ela escolheu do sentido que mais curtiu nos jogos. Nada de adivinhar. */
function minus(t){ t = String(t || ""); return t.charAt(0).toLowerCase() + t.slice(1); }
function cartaAmostra(a){
  var nome = ""; try{ nome = (localStorage.getItem("7e_nome") || "").trim().split(/\s+/)[0]; }catch(x){}
  var q = []; try{ q = typeof window.tesouroQuaseNunca === "function" ? window.tesouroQuaseNunca() : []; }catch(x){}
  var frase = q.length ? "Você me contou que ama " + e(minus(q[0])) + " e quase nunca faz."
                       : "Você me contou que " + e(minus(a.item)) + " te faz bem.";
  return '<div class="jf-amostra jf-carta"><small>Uma carta para você</small>' +
    '<p class="jf-carta-t">' + (nome ? e(nome) + ", " + minus(frase) : frase) + '</p>' +
    '<p class="jf-carta-t">Eu guardei. É com coisas assim que as Fases 3 a 7 montam as suas sensações de cada dia.</p>' +
    '<p class="jf-carta-ass">7entidos</p></div>';
}
(function(){ var st = document.createElement("style");
  st.textContent = ".jf-carta{text-align:left}.jf-carta .jf-carta-t{font-size:22px!important;line-height:1.4;margin:8px 0 0}.jf-carta .jf-carta-ass{font-size:18px!important;text-align:right;font-style:italic;margin:10px 0 0;opacity:.85}";
  document.head.appendChild(st); })();

/* ---------- 2 · a nota do dia (dias de espera) ---------- */
var KN = "7e_nota_dia";
var CORES = [["Calma","#5AB8FF"],["Alegria","#FFD23F"],["Energia","#FF8A5C"],["Leveza","#3FE0D0"],["Curiosidade","#A98BFF"],["Saudade","#FF6FA3"],["Cansaço","#8C93B5"]];
function notas(){ try{ return JSON.parse(localStorage.getItem(KN) || "{}") || {}; }catch(x){ return {}; } }
function salvaNota(o){ var t = notas(), d = LIB.hoje(); t[d] = Object.assign(t[d] || {}, o, { quando:LIB.agora() }); try{ localStorage.setItem(KN, JSON.stringify(t)); }catch(x){} }
/* dia de espera = hoje ela não terminou nenhuma fase */
function diaDeEspera(){ var s = LIB._estado(), h = LIB.hoje(); for(var k in s.fim){ if(LIB.diaDe(s.fim[k]) === h) return false; } return true; }
var notaPasso = null;                                        /* "cor" → "nota" enquanto ela preenche */
function notaHTML(){
  var hoje = notas()[LIB.hoje()] || {}, i;
  var dias = []; for(i = 6; i >= 0; i--){ var d = notas()[LIB.hoje() - i]; dias.push(d && d.cor != null ? CORES[d.cor][1] : ""); }
  var fita = '<div class="jf-fita" aria-label="Seus últimos 7 dias">' + dias.map(function(c){ return '<i' + (c ? ' style="background:' + c + '"' : '') + '></i>'; }).join("") + '</div>';
  if(hoje.nota != null && notaPasso == null){
    var c = CORES[hoje.cor] || CORES[0];
    return '<small>Nota do dia</small><p class="jf-nt">Seu dia de hoje: <i class="jf-bola" style="background:' + c[1] + '"></i> <b>' + c[0] + '</b>, nota <b>' + hoje.nota + '</b>.</p>' + fita +
      '<button class="jf-trocar" type="button" onclick="jfNota(\'trocar\')">Trocar a nota de hoje</button>';
  }
  if(notaPasso === "nota" || (hoje.cor != null && hoje.nota == null)){
    return '<small>Nota do dia · 1 minuto</small><p class="jf-nt">E que nota você dá para o seu dia?</p><div class="jf-notas">' +
      [0,1,2,3,4,5,6,7,8,9,10].map(function(k){ return '<button type="button" onclick="jfNota(\'n\',' + k + ')">' + k + '</button>'; }).join("") + '</div>';
  }
  return '<small>Nota do dia · 1 minuto</small><p class="jf-nt">De que cor foi o seu dia?</p><div class="jf-cores">' +
    CORES.map(function(c, k){ return '<button type="button" onclick="jfNota(\'c\',' + k + ')"><i style="background:' + c[1] + '"></i>' + c[0] + '</button>'; }).join("") + '</div>' + fita;
}
window.jfNota = function(acao, v){ tq();
  if(acao === "c"){ salvaNota({ cor:v }); notaPasso = "nota"; }
  else if(acao === "n"){ salvaNota({ nota:v }); notaPasso = null; try{ vibra([10,40,10]); }catch(x){} }
  else if(acao === "trocar"){ notaPasso = "cor"; }
  var el = document.getElementById("jf-nota"); if(el) el.innerHTML = notaHTML();
};
function ligaNota(){ notaPasso = null; }
function extrasEspera(n){
  var h = amostraHTML(n);
  /* 02/12 · a "nota do dia" virou o Fim do dia (fim-do-dia.js): cor, nota, uma coisa boa, uma coisa que pesou */
  if(!h && typeof window.fdCartaoHTML === "function") h = fdCartaoHTML(n);
  else if(!h && diaDeEspera()) h = '<div class="jf-nota" id="jf-nota">' + notaHTML() + '</div>' +
    '<p class="jf-obs">A nota do dia é só sua e fica só no seu celular. Ela não muda quando a próxima fase abre.</p>';
  return h;
}

/* ---------- 3 · o girassol da tela inicial: "A Fase N abriu" ---------- */
function avisoGirassol(){
  if(!LIB.info(2).terminou) return "";
  var n = LIB.atual(), i = LIB.info(n);
  if(n < 3 || !i.aberta || i.terminou || window.jfComecou(n) || !noAr(n)) return "";
  return '<p class="jf-abriu">🌻 ' + (n === 7 ? "Suas sensações estão prontas" : "A Fase " + n + " abriu") + '</p>';
}
window.jfAvisoGirassol = avisoGirassol;
function poeAviso(c){ try{ var bv = c && c.querySelector(".bvolta"); if(bv && !bv.querySelector(".jf-abriu")){ var a = avisoGirassol(); if(a){ var h = bv.querySelector("h2"); var d = document.createElement("div"); d.innerHTML = a; if(h) h.before(d.firstChild); } } }catch(x){} }
(function(){ var m0 = window.mostra;
  window.mostra = function(html, depois){ return m0(html, function(c){ if(depois) depois(c); poeAviso(c); }); };
  poeAviso(document.body);                                   /* o "Que bom te ver" aparece antes deste arquivo carregar */
})();
css.textContent +=
 ".jf-amostra{margin:16px 0;padding:16px 16px 14px;border-radius:18px;background:linear-gradient(160deg,rgba(245,197,66,.20),rgba(245,197,66,.05));border:1.5px solid rgba(245,197,66,.6)}" +
 ".jf-amostra small{display:block;font:700 12px 'Space Mono',monospace;letter-spacing:.08em;text-transform:uppercase;color:#f5c542}" +
 ".jf-amostra b{display:block;font:600 24px/1.25 Fraunces,Georgia,serif;margin:6px 0 4px}.jf-amostra span{font-size:14px;opacity:.8}.jf-amostra p{margin:10px 0 0;font-size:17px;line-height:1.45}" +
 ".jf-nota{margin:16px 0 6px;padding:14px;border-radius:18px;border:1.5px solid rgba(169,179,209,.35);background:rgba(32,48,100,.35)}" +
 ".jf-nota small{display:block;font:700 12px 'Space Mono',monospace;letter-spacing:.08em;text-transform:uppercase;color:#f5c542}.jf-nt{font-size:18px;margin:6px 0 10px}" +
 ".jf-cores{display:grid;grid-template-columns:1fr 1fr;gap:8px}.jf-cores button{all:unset;cursor:pointer;display:flex;align-items:center;gap:10px;min-height:46px;padding:0 12px;border-radius:12px;border:1.5px solid rgba(169,179,209,.35);font-weight:700;font-size:16px}" +
 ".jf-cores i,.jf-bola{display:inline-block;width:22px;height:22px;border-radius:50%;vertical-align:-5px}" +
 ".jf-notas{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}.jf-notas button{all:unset;cursor:pointer;text-align:center;min-height:46px;line-height:46px;border-radius:12px;border:1.5px solid rgba(169,179,209,.35);font-weight:800;font-size:18px}" +
 ".jf-fita{display:flex;gap:6px;margin-top:12px}.jf-fita i{flex:1;height:12px;border-radius:6px;background:rgba(169,179,209,.18)}" +
 ".jf-obs{font-size:14.5px;opacity:.8;margin:6px 0 0}.jf-trocar{all:unset;cursor:pointer;margin-top:12px;font-weight:700;font-size:16px;color:#f5c542;text-decoration:underline;min-height:40px;display:inline-flex;align-items:center}" +
 ".jf-abriu{display:inline-block;margin:0 0 10px;padding:8px 14px;border-radius:999px;background:#f5c542;color:#15110a;font-weight:800;font-size:17px}";
})();
