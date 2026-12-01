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
var BRISA_IMG = PASTA + "brisa.jpg";
function e(t){ return typeof esc === "function" ? esc(t) : String(t); }
function tq(){ try{ click(); }catch(x){} }
function livre(){ return !!window.LIB_PULA; }                 /* a barra da prévia pula a espera */
function planta(){ try{ return typeof plantaHTML === "function" ? plantaHTML() : ""; }catch(x){ return ""; } }
function brisa(txt){ return '<div class="rg-reforco"><img src="' + BRISA_IMG + '" alt="Brisa"><p><small>Brisa</small>' + txt + '</p></div>'; }
function noFim(){ try{ entrou = true; pos = R.length - 1; }catch(x){} }
function topo(t){ try{ if(typeof window.rgTopo === "function") window.rgTopo(t); }catch(x){} }

var css = document.createElement("style");
css.textContent =
 ".jf-quando{font-size:21px;line-height:1.35;margin:6px 0 14px}" +
 ".jf-tag{display:inline-block;margin:4px 0 12px;padding:6px 12px;border-radius:999px;background:rgba(245,197,66,.16);border:1px solid rgba(245,197,66,.55);color:#f5c542;font-weight:800;font-size:15px}" +
 ".jf-mec{display:grid;gap:8px;margin:14px 0}" +
 ".jf-mec div{display:flex;gap:12px;align-items:center;padding:12px 14px;border-radius:14px;border:1.5px dashed rgba(169,179,209,.45);opacity:.85}" +
 ".jf-mec b{flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:rgba(169,179,209,.18);font-size:15px}" +
 ".jf-mec span{flex:1;font-weight:700;font-size:17px}.jf-mec small{display:block;font-weight:600;font-size:14px;opacity:.8}";
document.head.appendChild(css);

/* ---------- 3 · a tela de espera ---------- */
var relogio = null;
function vigia(n){ clearInterval(relogio); relogio = setInterval(function(){
  if(!document.querySelector('[data-jf-espera="' + n + '"]')) return clearInterval(relogio);
  if(LIB.aberta(n)){ clearInterval(relogio); espera(n); } }, 20000); }
function espera(n){
  noFim(); var i = LIB.info(n);
  if(i.abreEm == null) return segue();                      /* a anterior ainda não terminou: volta para ela */
  topo("fase " + n + " · " + NOME[n].toLowerCase());
  if(i.aberta){                                             /* abriu enquanto ela esperava */
    return mostra(planta() + '<div data-jf-espera="' + n + '"></div><div class="rot">Fase ' + n + ' · ' + NOME[n] + '</div>' +
      (n === 7 ? brisa("Suas sensações estão prontas.") : brisa("A Fase " + n + " abriu. Quando quiser, a gente começa.")) +
      '<h2>' + (n === 7 ? "Suas sensações estão prontas." : "A Fase " + n + " abriu.") + '</h2>' +
      '<button class="btn" type="button" onclick="jfAbre(' + n + ')">' + (n === 7 ? "Ver as minhas sensações" : "Começar a Fase " + n) + '</button>'); }
  var q = LIB.quando(i.abreEm);
  var h2 = n === 7 ? "Quase lá." : "A Fase " + n + " abre " + q + ".";
  var sub = n === 7 ? "" : '<p class="jf-quando">Ela leva uns 10 minutos, e dá para pausar quando quiser.</p>';
  mostra(planta() + '<div data-jf-espera="' + n + '"></div><div class="rot">Fase ' + n + ' · ' + NOME[n] + '</div>' +
    brisa(n === 7 ? "Estou preparando as suas sensações. Ficam prontas " + q + "." : "Você terminou a Fase " + (n-1) + ". Até lá!") +
    '<h2>' + h2 + '</h2>' + sub);
  vigia(n);
}

/* ---------- para onde ela vai agora (quem volta, ou quem termina uma fase) ---------- */
var ABRE = {};                                              /* as entradas originais de cada fase */
function abreFase(n){ if(n >= 5 && typeof window.rgSaiF4 === "function"){ try{ window.rgSaiF4(); }catch(x){} }   /* sai do modo da Fase 4 (o topo diz a fase certa) */
  var f = ABRE[n]; if(typeof f === "function") return f(); }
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
/* guarda a entrada original e põe a porta: se a fase ainda não abriu, mostra a espera */
function porta(n, nome, antes){
  var orig = window[nome]; if(typeof orig !== "function") return;
  ABRE[n] = ABRE[n] || function(){ return orig.apply(window, arguments); };
  window[nome] = function(){
    if(antes) antes();
    if(n >= 5 && typeof window.rgSaiF4 === "function"){ try{ window.rgSaiF4(); }catch(x){} }
    if(!livre() && !LIB.aberta(n)) return espera(n);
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
    if(!livre() && !LIB.aberta(3)) return espera(3);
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
  var s = f6(); if(!s.intro) return f6Intro();
  return f6Espaco();
}
window.f6Abre = f6Entrada; ABRE[6] = f6Entrada; porta(6, "f6Abre");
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
  /* na prévia, o rascunho antigo das sugestões; para o público, só a porta (o conteúdo novo vem no Bloco 4) */
  if(typeof PREVIA !== "undefined" && PREVIA && typeof f5Abre === "function"){ try{ f3Carrega(); }catch(x){} return f5Abre(); }
  topo("fase 7 · sensações do dia");
  mostra(planta() + '<div class="rot">Fase 7 · Sensações do dia</div>' + brisa("Suas sensações estão prontas.") +
    '<h2>Sensações do dia</h2><span class="jf-tag">conteúdo em preparação</span>'); }
window.f7Abre = f7Entrada; ABRE[7] = f7Entrada; porta(7, "f7Abre");

/* as entradas originais das Fases 3, 4 e 5 (para o "Começar a Fase N" da tela de espera) */
ABRE[3] = function(){ window.LIB_PULA = 1; try{ return window.f3Abre(); } finally { window.LIB_PULA = 0; } };
})();
