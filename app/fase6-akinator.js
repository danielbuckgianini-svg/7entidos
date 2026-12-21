/* =====================================================================
   7entidos · FASE 6 · A GUARDIÃ DA FASE 7 · SÓ NA PRÉVIA
   v2 (08/12 tarde · nova inteligência, Bloco 3): a Fase 6 valida PONTES, não escolhas.
   - Ponte = hipótese que cruza duas dimensões que os Coringas já aqueceram (tema × sentido, tema × motivo, sentido × motivo,
     … × tipo). O placar de certeza (guarda-chuva) escolhe quais pontes testar (as de placar mais alto).
   - Cada ponte começa com uma LEITURA NOVA sobre ela, que ela nunca disse com essas palavras (ex.: "o silêncio é onde você recarrega").
   - QUATRO PROVAS por ponte, por caminhos diferentes, pelo menos duas invisíveis. Caminhos:
       visíveis:   anti (anti-horóscopo: a leitura × uma frase genérica) · retrato (Sou eu · Quase · Não sou eu)
       invisíveis: cena (duas cenas novas, sem dizer o que está sendo testado) · melhor (a melhor e a pior entre 4 cenas)
                   veloc (escolheu a cena da ponte rápido, sem hesitar) · frase (a frase dela às cegas, "Eu me sinto bem quando…")
     Só vai para a Fase 7 a ponte com 4 provas (e pelo menos 2 invisíveis). Se ela hesita, a ponte ganha mais um teste.
     A missão na vida real entra na Fase 7, como reforço (a nota de 0 a 10 depois do "feito").
   - Mecânicas: Copos que enchem · Ponte numa cena nova (duelo de cenas) · Anti-horóscopo · A melhor e a pior · O ontem de novo ·
     A frase dela às cegas · Desempate (só enquanto faltar prova) · Retrato cruzado + O retrato que ela ajusta · Final de pico.
   - A Fase 6 é dividida em 2 partes (~5 min cada), com pausa no meio. Sem limite fixo de perguntas (precisão antes de brevidade);
     só uma trava de segurança (TRAVA) para nunca ficar em laço.
   - Nada de "Eu sabia", "Anotado" ou "Você me mostrou X": a aposta é invisível, nada de eco, nunca explica o porquê.
   - Termina no ponto alto, com a ponte mais forte; logo depois vem a Chave ("Você chegou." · "A partir de agora…").
   Guardado só no celular: "7e_fase6_ak" (andamento), "7e_pontes" (as pontes, para a Fase 7) e "7e_fase6" (fim).
   Textos das leituras e das telas novas: PROVISÓRIOS (pendência "decidir" na Central).
   ===================================================================== */
(function(){
if((typeof PREVIA === "undefined" || !(PREVIA || (typeof F67_NOVAS !== "undefined" && F67_NOVAS))) || typeof mostra !== "function") return;
var K = "7e_fase6_ak", KP = "7e_pontes";
var PROVAS_PARA_PASSAR = 4, INVISIVEIS_MIN = 2, RAPIDO_MS = 5000, HESITOU_MS = 9000, TRAVA = 40, N_PONTES = 3, MAX_PONTES = 5, TENTATIVAS = 4;
var INVISIVEIS = { cena:1, melhor:1, veloc:1, frase:1 };
/* 08/12 · ordem "IA de verdade", Bloco 2: a IA escolhe as 3 pontes que mais valem testar e escreve, para cada uma, a leitura nova,
   as cenas (e as rivais) e a frase de fecho. Vai só o suco (respostas de listas) e as pontes candidatas. Se a IA não responder, segue o banco. */
/* 11/12 19h15 · Sala 33 (conectarIA_1832): a IA responde em ~13-14 s e a F6 só esperava 10 s, então caía sempre nas frases prontas
   (a mesma frase para a Cida e para a Neide). Agora espera até 25 s, com a tela mudando. */
var IA6_URL = "https://7entidos-ia-previa.buck-0ab.workers.dev/f6", IA6_ESPERA = 25000, pedido6 = null, pedido6em = 0;
/* 08/12 · revisão da Fase 6 (Daniel e Paola): sem a tela dos copos; progresso em bolinhas pintadas */
/* 10/12 · S4 · Bloco G2 (Augusto + Vicente): a Parte 1 não repete a pergunta (as 3 telas de cena viram 1); saem "a melhor e a pior" e a frase;
   ficam o anti-horóscopo, o desempate (agora o tira-teima do portão, no máximo 2) e o retrato (só com pistas aprovadas). ~9 telas. */
var PASSOS = ["cenas","anti:0","pausa","ontem","desempate","retrato","ajusta","pico"];
var GENERICAS = ["Você gosta de momentos de paz, mas às vezes precisa de agito.","Você dá valor às pessoas próximas, mas também precisa do seu espaço.","Você é forte, mas às vezes se cobra demais."];
/* leituras novas (PROVISÓRIAS): o que cada peça diz sobre ela, com palavras que ela nunca usou */
var LEIT = {
  tema:{ natureza:"o verde e a água são onde você recarrega", pessoas:"a sua energia volta quando tem gente querida por perto", aconchego:"o seu sossego mora dentro de casa",
    calma:"o silêncio é onde você recarrega", alegria:"o movimento te devolve a leveza", memoria:"as lembranças são o seu lugar seguro" },
  sentido:{ visao:"os seus olhos chegam antes de tudo", audicao:"um som muda o seu dia antes de você perceber", tato:"o toque é o seu jeito de saber que está tudo bem",
    olfato:"um cheiro te leva longe em um segundo", paladar:"você repara no sabor das coisas e aproveita cada pedaço", equilibrio:"o seu corpo pede um ritmo mais lento", corpo:"o seu corpo avisa antes da cabeça" },
  motivo:{ soc:"o que te faz bem vem dividido: sozinha, vale menos", pau:"você precisa desligar para voltar inteira", sen:"você vive o momento pelos sentidos, não pela cabeça",
    con:"um agrado no fim te dá força para começar", jei:"você floresce quando ninguém te apressa", des:"vencer um desafio te enche de orgulho" },
  tipo:{ ext:"a sua energia cresce com gente e movimento", abe:"o novo te acende", gen:"cuidar é o seu jeito de estar bem", org:"o que é seu de sempre te dá chão", cal:"a calma é o seu combustível" }
};
/* 11/12 · Noite (Nizan): "recarrega" confunde com a Recarga paga; troca o verbo */
if(typeof NOITE_ACENDE!=="undefined" && NOITE_ACENDE){ LEIT.tema.natureza="o verde e a água são onde você descansa de verdade"; LEIT.tema.calma="o silêncio é onde você descansa de verdade"; }

/* 10/12 · Vicente 6.1: no máximo 2 pistas por frase, e nunca duas opostas (quieto × agito, sozinha × com gente) */
var OPOSTO = { quieto:"agito", agito:"quieto", so:"junto", junto:"so" };
var TAGS = { tema:{ calma:["quieto"], aconchego:["quieto"], alegria:["agito"], pessoas:["junto"] }, motivo:{ soc:["junto"], pau:["quieto"], des:["agito"] },
  tipo:{ ext:["junto","agito"], cal:["quieto"], abe:["agito"] }, sentido:{ equilibrio:["quieto"] } };
var TAGS_JEITO = { comp:[["so"],["junto"]], mov:[["quieto"],["agito"]] };
function tagsPeca(d, id){ return ((TAGS[d] || {})[id]) || []; }
function briga(a, b){ return a.some(function(t){ return b.indexOf(OPOSTO[t]) >= 0; }); }
/* recebe [{t:texto, g:[tags]}] na ordem de força; devolve até 2 que não brigam */
function duasPistas(L){ var ok = [], tg = []; L.forEach(function(x){ if(ok.length >= 2 || !x || !x.t || ok.indexOf(x.t) >= 0 || briga(x.g || [], tg)) return; ok.push(x.t); tg = tg.concat(x.g || []); }); return ok; }
/* 10/12 · S4 · G2.4: "Lembra de ontem?" com no máximo 6 botões (antes 6 momentos × 3 = 18): ela toca no melhor momento */
var ONTEM = ["Quando você acordou","As tarefas do dia","O almoço","O fim da tarde","A noite"];
var COMO = [["bem","Bem"],["meio","Mais ou menos"],["mal","Mal"]];
function G(){ return window.GC; }
function e(t){ return typeof esc === "function" ? esc(t) : String(t == null ? "" : t); }
function tq(){ try{ click(); }catch(x){} }
function noFim(){ try{ entrou = true; pos = R.length - 1; }catch(x){} }
function topo(){ try{ if(typeof window.rgSaiF4 === "function") window.rgSaiF4(); if(typeof window.rgTopo === "function") window.rgTopo("fase 6"); }catch(x){} }
function img(a){ return ((typeof NO_SITE !== "undefined" && NO_SITE) ? "/app/" : "") + a; }
function brisa(t){ return '<div class="rg-reforco"><img src="' + img("brisa-nova.jpg") + '" alt="Brisa"><p><small>Brisa</small>' + t + '</p></div>'; }
function ler(){ var s = null; try{ s = JSON.parse(localStorage.getItem(K) || "null"); }catch(x){} return s && s.v === 2 ? s : null; }
function grava(s){
  /* 11/12 18h40 · Sala 33 (conectarIA_1832, item 10 do rejogo2): a resposta da IA chega enquanto ela já joga; depois a F6 gravava por cima
     com uma cópia antiga, sem a IA, e o fim mostrava "IA: não foi pedida". Agora a resposta da IA já guardada nunca se perde. */
  try{ if(s && !s.ia){ var v0 = JSON.parse(localStorage.getItem(K) || "null"); if(v0 && v0.v === 2 && v0.ia && v0.comecou === s.comecou) s.ia = v0.ia; } }catch(x){}
  try{ if(s && s.pontes) atualizaGaveta(s); }catch(x){} try{ localStorage.setItem(K, JSON.stringify(s)); }catch(x){} try{ localStorage.setItem(KP, JSON.stringify(resumoPontes(s))); }catch(x){} }
function novo(){ return { v:2, i:0, n:0, atual:null, pontes:null, usadas:{}, comecou:Date.now(), log:[] }; }
function rotPeca(d, id){ var g = G(); return d + ": " + (((g.NOME || {})[d] || {})[id] || id); }
function candidatas(){ var g = G(); g.atualiza(); return g.entrega().hipoteses.slice(0, 6).map(function(h){
  return { dims:h.dims, ids:h.ids, c:{ pecas:h.dims.map(function(d){ return rotPeca(d, h.ids[d]); }), ja_sabe:h.dims.filter(function(d){ return g.certeza(d) >= g.META; }).map(function(d){ return rotPeca(d, h.ids[d]); }) } }; }); }
function pedeIA6(){ if(pedido6) return pedido6; var s0 = ler(); if(s0 && s0.ia) return (pedido6 = Promise.resolve(s0.ia));
  if(s0 && s0.pontes) return Promise.resolve(null);
  var C = candidatas(), sc = {}; try{ sc = window.F7_SUCO ? window.F7_SUCO() : {}; }catch(x){}
  sc = { fortes:sc.fortes, jeito:sc.jeito, seu_10:sc.seu_10, ama_e_quase_nunca_faz:sc.ama_e_quase_nunca_faz, o_que_atrapalha:sc.o_que_atrapalha, ama_e_faz:sc.ama_e_faz, rotina:sc.rotina, naos:sc.naos };   /* 10/12 · item 1: sem a "cidade" inventada */
  var ctrl = window.AbortController ? new AbortController() : null, tm = setTimeout(function(){ try{ ctrl && ctrl.abort(); }catch(x){} }, 45000);
  pedido6em = Date.now();
  if(typeof window.iaPode === "function" && !window.iaPode()){ clearTimeout(tm);   /* 10/12: IA desligada ou passou do limite do dia → cartas prontas */
    return (pedido6 = Promise.resolve({ em:Date.now(), ms:0, suco:sc, cands:C, r:{ status:"usar_banco", motivo:"ia desligada ou limite do dia" } })); }
  pedido6 = fetch(IA6_URL, { method:"POST", headers:{ "Content-Type":"application/json" }, body:JSON.stringify({ suco:sc, candidatas:C.map(function(x){ return x.c; }) }), signal:ctrl ? ctrl.signal : undefined })
    .then(function(r){ return r.json(); }).catch(function(){ return { status:"usar_banco", motivo:"sem internet ou demorou" }; })
    .then(function(j){ clearTimeout(tm); if(typeof window.F7_LIMPA_IA6 === "function"){ try{ j = window.F7_LIMPA_IA6(j); }catch(x){} } var ia = { em:Date.now(), ms:Date.now() - pedido6em, suco:sc, cands:C, r:j }; var s2 = ler(); if(s2){ s2.ia = ia; grava(s2); } return ia; });
  return pedido6; }
function sorteia(L, sal){ return L.map(function(x, i){ var h = 0, t = sal + "|" + i + "|" + JSON.stringify(x); for(var k = 0; k < t.length; k++){ h = (h * 31 + t.charCodeAt(k)) | 0; } return [h, x]; }).sort(function(a, b){ return a[0] - b[0]; }).map(function(x){ return x[1]; }); }
function cap(t){ t = String(t || ""); return t.charAt(0).toUpperCase() + t.slice(1); }
/* 09/12 · melhorias Bloco 1 (Vicente): o que atrapalha ela pesa nas cenas. Sem tempo = nada que peça tempo livre. */
function atrapalha(){ var L = []; try{ var v = window.F7_SUCO ? window.F7_SUCO().o_que_atrapalha : null; L = Array.isArray(v) ? v.slice() : v ? [v] : []; }catch(x){} try{ if(typeof resp !== "undefined" && resp && resp.tesouro_atrapalha && resp.tesouro_atrapalha !== "pulou") L = L.concat([resp.tesouro_atrapalha]); }catch(x){}
  var o = {}; L.forEach(function(t){ t = String(t).toLowerCase(); if(/tempo/.test(t)) o.tempo = 1; if(/cansa/.test(t)) o.cansaco = 1; if(/dinheiro/.test(t)) o.dinheiro = 1; if(/companhia/.test(t)) o.companhia = 1; }); return o; }
/* 10/12 · S4 · G2.3: quem disse "pouco tempo" só vê cena de 5 minutos ou menos (sai "dez minutos", "meia hora", almoço, passeio…) */
var PEDE = { tempo:/o dia todo|a tarde toda|a manhã toda|demorad|viagem|viajar|fim de semana|horas?\b|tarde livre|tarde inteira|dia inteiro|sem hora para|dez minutos|meia hora|\b([6-9]|[1-9]\d)\s*min|almoço|jantar|passe(ar|io)|filme|série|piquenique|sem destino|sem compromisso|caminh|parque|bairro|festa|feira|praia|muita gente|bolo|cozinhar|receita/i,
  cansaco:/dançar|trilha|correr|academia|pedalar|bicicleta|subir|escalar|nadar/i, dinheiro:/viagem|viajar|restaurante|show|spa|comprar|loja|hotel|cinema/i };
function cenaPode(t){ var a = atrapalha(); return !Object.keys(PEDE).some(function(k){ return a[k] && PEDE[k].test(String(t || "")); }); }
/* cada cena com uma pergunta diferente; a que combina com o que atrapalha vem primeiro */
var PERG_CENA = ["Domingo de manhã, o que você escolhe?","Depois de um dia cansado, o que te faz bem?","Quando sobram uns minutinhos, o que você escolhe?","Numa noite de chuva, o que você escolhe?",
  "Num sábado à tarde, o que você escolhe?","Num feriado em casa, o que você escolhe?","Quando você acorda descansada, o que escolhe?","Numa tarde de sol, o que você escolhe?"];
function perguntaCena(s){ var a = atrapalha(), L = PERG_CENA.slice();
  if(a.tempo) L = [L[2]].concat(L.filter(function(q, i){ return i !== 2; })); else if(a.cansaco) L = [L[1]].concat(L.filter(function(q, i){ return i !== 1; }));
  s.perg = s.perg || 0; var q = L[s.perg % L.length]; s.perg++; return q; }
/* um tema só pode ter 1 ponte. Se ela tem um tema forte só, as outras pontes testam JEITOS diferentes dele */
var JEITOS = [
  { id:"comp", leit:["e o melhor é quando você está sozinha, no seu tempo","e fica ainda melhor com alguém querido do lado"], cenas:{
    natureza:["Caminhar no parque sozinha, no seu tempo","Caminhar no parque com alguém querido"], pessoas:["Um café a dois com uma amiga","Um almoço com muita gente querida"],
    aconchego:["Um tempinho no sofá sozinha, no seu tempo","Um tempinho no sofá com alguém querido"], calma:["Um momento de silêncio só seu","Um momento calmo ao lado de alguém querido"],
    alegria:["Dançar sozinha na sala","Dançar com alguém querido"], memoria:["Rever fotos antigas sozinha","Rever fotos antigas com alguém da família"] } },
  { id:"mov", leit:["de preferência parada, só aproveitando","e melhor ainda em movimento"], cenas:{
    natureza:["Sentar num banco do parque","Caminhar num parque"], pessoas:["Conversar sentada com uma amiga","Passear com uma amiga"],
    aconchego:["Ficar no sofá com uma manta","Arrumar a casa ouvindo música boa"], calma:["Rede na sombra","Caminhar devagar, sem destino"],
    alegria:["Ouvir música alegre no sofá","Dançar música antiga na sala"], memoria:["Rever fotos antigas","Passear pelo bairro onde você cresceu"] } },
  { id:"dur", leit:["e bastam 10 minutos para fazer efeito","e o ideal é ter o dia todo para isso"], cenas:{
    natureza:["Dez minutos no verde perto de casa","Um dia inteiro num parque"], pessoas:["Um café rápido com uma amiga","Um dia inteiro com quem você ama"],
    aconchego:["Dez minutos de chá quentinho","Um dia inteiro de pijama em casa"], calma:["Dez minutos de silêncio","Um dia inteiro sem compromisso"],
    alegria:["Uma música alegre logo cedo","Um dia inteiro de festa"], memoria:["Dez minutos olhando uma foto antiga","Um dia inteiro revendo lembranças"] },
    /* 10/12 · S4 · G2.3: para quem tem pouco tempo, os dois lados cabem em 5 minutos (antes era 10 min × meia hora) */
    leit2:["e dois minutos já fazem efeito","e cinco minutos já fazem o seu dia"],
    cenas2:{ natureza:["Dois minutos olhando uma planta","Cinco minutos no verde perto de casa"], pessoas:["Uma mensagem para uma amiga","Cinco minutos de ligação com quem você ama"],
    aconchego:["Dois minutos de chá quentinho","Cinco minutos de sofá com uma manta"], calma:["Dois minutos de silêncio","Cinco minutos de olhos fechados"],
    alegria:["Uma música alegre logo cedo","Cinco minutos dançando na sala"], memoria:["Dois minutos olhando uma foto antiga","Cinco minutos revendo lembranças"] } } ];
function ponteJeito(tema, j){ var sem = atrapalha().tempo && j.cenas2, C = (sem ? j.cenas2 : j.cenas)[tema] || j.cenas.calma, leit = sem && j.leit2 ? j.leit2 : j.leit;
  if(atrapalha().tempo && !C.every(cenaPode)) return null;   /* 10/12 · S4 · G2.3: com pouco tempo, nenhum lado passa de 5 minutos */
  var p = { id:"jeito:" + j.id + ":" + tema, dims:["tema"], ids:{ tema:tema }, placar:0, provas:{}, contra:0, hes:0, fora:false, ok:false, jeito:{ id:j.id, lados:C, leit:leit, lado:null } };
  p.leitura = cap(LEIT.tema[tema] || "isso te faz bem") + ", " + leit[0] + "."; return p; }
function temaDe(p){ return p && p.ids ? p.ids.tema : null; }

var css = document.createElement("style");
css.textContent =
 ".f6k-bol{display:flex;gap:10px;justify-content:center;margin:4px 0 14px}.f6k-bol i{width:14px;height:14px;border-radius:50%;border:2px solid rgba(246,239,226,.55)}.f6k-bol i.on{background:#f5c542;border-color:#f5c542}" +
 ".f6k-copos{display:flex;gap:10px;justify-content:center;margin:2px 0 12px}" +
 ".f6k-copo{position:relative;width:40px;height:54px;border:2px solid rgba(246,239,226,.6);border-top:0;border-radius:0 0 12px 12px;overflow:hidden}" +
 ".f6k-copo i{position:absolute;left:0;right:0;bottom:0;background:linear-gradient(#ffd56a,#f5a742);transition:height .8s}" +
 ".f6k-copo b{position:absolute;inset:auto 0 -22px;text-align:center;font:700 14px Manrope,system-ui,sans-serif;color:#c9d1ea}" +
 ".f6k-copos.cheio .f6k-copo{box-shadow:0 0 18px #f5c542;border-color:#f5c542}" +
 ".f6k-ops{display:grid;gap:10px;margin:14px 0}" +
 ".f6k-op{all:unset;cursor:pointer;display:block;min-height:56px;box-sizing:border-box;padding:14px 16px;border-radius:16px;border:2px solid rgba(169,179,209,.4);background:rgba(32,48,100,.45);font-weight:700;font-size:19px;line-height:1.35}" +
 ".f6k-op.sel{border-color:#f5c542;box-shadow:0 0 0 3px rgba(245,197,66,.35)}.f6k-op.pior{border-color:#9b8cc4;opacity:.7;box-shadow:none}" +
 ".f6k-frase{font:600 24px/1.35 Fraunces,Georgia,serif;margin:12px 0 16px;text-align:center}" +
 ".f6k-card{padding:14px 16px;border-radius:16px;background:rgba(32,48,100,.55);border:1.5px solid rgba(169,179,209,.35);margin:10px 0}" +
 ".f6k-card p{margin:0 0 10px;font-size:19px;font-weight:700}.f6k-card.ok{border-color:#7ddb8b}.f6k-card.fora{opacity:.55}" +
 ".f6k-card .lin{display:flex;gap:8px;flex-wrap:wrap}.f6k-card .lin button{all:unset;cursor:pointer;flex:1;min-width:90px;min-height:56px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:18px;background:#203064;border:1.5px solid rgba(169,179,209,.4)}" +
 ".f6k-card .lin button.s{background:#f5c542;color:#15110a;border-color:#f5c542}" +
 ".f6k-ontem{display:grid;gap:12px;margin:14px 0}.f6k-ontem>div{padding:12px;border-radius:16px;background:rgba(32,48,100,.45)}" +
 ".f6k-ontem p{margin:0 0 8px;font-weight:700;font-size:19px}.f6k-ontem .lin{display:flex;gap:8px}" +
 ".f6k-ontem .lin button{all:unset;cursor:pointer;flex:1;min-height:56px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:18px;background:#203064;border:1.5px solid rgba(169,179,209,.4);text-align:center}" +
 ".f6k-ontem .lin button.sel{background:#f5c542;color:#15110a;border-color:#f5c542}" +
 ".f6k-txt{width:100%;box-sizing:border-box;min-height:56px;border-radius:14px;border:1.5px solid rgba(169,179,209,.5);background:#101a3a;color:#f4ecdc;font:400 19px Manrope,system-ui,sans-serif;padding:12px}" +
 ".f6k-sn{display:flex;flex-direction:column;gap:12px;margin-top:22px}.f6k-sn .btn{min-height:56px;font-size:20px}"+
 ".f6k-pico{font:600 26px/1.35 Fraunces,Georgia,serif;margin:16px 0;text-align:center;color:#ffe9a8}";
document.head.appendChild(css);
/* 12/12 · Sala 33 · erro20: em toda espera da IA, no lugar das 3 bolinhas amarelas, a mandala colorida do 7entidos girando devagar
   (1 volta a cada 6 s), com o texto embaixo. Quem pede menos movimento vê a mandala só "respirando" (o !important vence a regra geral do index.html que zera as animações). A mesma regra (id "esp-mandala")
   também é posta pela Fase 7 se faltar; as telas continuam usando <div class="f6k-esp"> (as bolinhas <i> ficam escondidas). */
window.ESPERA_MANDALA_CSS = function(){ return ".f6k-esp{display:block;width:96px;height:96px;margin:24px auto 12px;background:url('" + img("mandala-7.webp") + "') center/contain no-repeat;animation:espgira 6s linear infinite}" +
  ".f6k-esp i{display:none}@keyframes espgira{to{transform:rotate(360deg)}}" +
  "@keyframes esppulsa{0%,100%{transform:scale(.94);opacity:.8}50%{transform:scale(1.04);opacity:1}}" +
  "@media (prefers-reduced-motion:reduce){.f6k-esp{animation:esppulsa 2.6s ease-in-out infinite;animation-duration:2.6s!important}}"; };
if(!document.getElementById("esp-mandala")){ var cEsp = document.createElement("style"); cEsp.id = "esp-mandala"; cEsp.textContent = window.ESPERA_MANDALA_CSS(); document.head.appendChild(cEsp); }

/* ---------- as pontes ---------- */
/* só o pedaço em dúvida (o que o app já sabe não aparece de novo) */
function leituraDuvida(p){ if(p.ia || p.jeito) return p.leitura; var g = G(), ds = p.dims.filter(function(d){ return g.certeza(d) < g.META; }); if(!ds.length || ds.length === p.dims.length) return p.leitura;
  return cap(ds.map(function(d){ return LEIT[d][p.ids[d]]; }).join(", e ")) + "."; }
function leitura(p){ if(briga(tagsPeca(p.dims[0], p.ids[p.dims[0]]), tagsPeca(p.dims[1], p.ids[p.dims[1]]))) return cap(LEIT[p.dims[0]][p.ids[p.dims[0]]]) + ".";   /* 10/12 · 6.1: nunca opostas */
  return cap(LEIT[p.dims[0]][p.ids[p.dims[0]]]) + ", e " + LEIT[p.dims[1]][p.ids[p.dims[1]]] + "."; }
function novaPonte(h){ var p = { id:h.dims.join("+") + ":" + h.dims.map(function(d){ return h.ids[d]; }).join("+"), dims:h.dims, ids:h.ids, placar:h.placar,
  provas:{}, contra:0, hes:0, fora:false, ok:false }; p.leitura = leitura(p); return p; }
function jaSabe(h){ if(h.jeito) return false; var g = G(); return h.dims.every(function(d){ return g.certeza(d) >= g.META; }); }
/* 11/12 · rodada 2: o tema que ela mais repetiu (força na gaveta + o motivo que anda junto: pessoas ↔ "quem eu amo", calma ↔ "desligar").
   Só troca o tema da conta geral quando o da gaveta é claramente mais forte (2 pontos a mais). Só na Noite (prévia). */
var TEMA_MOTIVO = { pessoas:"soc", calma:"pau" };
function sinalForte(s, H){ if(!(typeof NOITE_ACENDE !== "undefined" && NOITE_ACENDE)) return null;
  var Gv = null; try{ Gv = montaGaveta(s); }catch(x){ return null; } if(!Gv) return null;
  var pt = function(id){ var x = Gv["tema:" + id], m = TEMA_MOTIVO[id] ? Gv["motivo:" + TEMA_MOTIVO[id]] : null; if(!x && !m) return 0; if((x && x.nao) || (m && m.nao)) return -99;
    var f = (x ? x.forca : 0) + (m ? m.forca : 0), fs = [].concat(x ? x.fases : [], m ? m.fases : []).filter(function(v, i, a){ return a.indexOf(v) === i; }); return fs.length >= 2 ? f : 0; };
  var ids = []; try{ ids = G().DIMS.tema.ids; }catch(x){ ids = Object.keys(LEIT.tema); }
  var melhor = ids.map(function(id){ return { id:id, f:pt(id) }; }).sort(function(a, b){ return b.f - a.f; })[0];
  var atual = ((H || []).filter(function(h){ return h.ids && h.ids.tema != null; })[0] || { ids:{} }).ids.tema;
  if(!melhor || melhor.f < PORTAO_CORTE || melhor.id === atual || melhor.f < pt(atual) + 2) return null;
  s.sinal = { tema:melhor.id, forca:melhor.f, antes:atual || null }; return melhor.id; }
function montaPontes(s){ if(s.pontes) return; var E = G().entrega(), usados = {};
  s.pontes = [];
  var ia = s.ia && s.ia.r && s.ia.r.status === "ok" ? s.ia : null;
  if(ia && typeof window.F7_LIMPA_IA6 === "function"){ try{ ia.r = window.F7_LIMPA_IA6(ia.r); }catch(x){} }   /* 21/12 · sem gente inventada */
  if(ia){ (ia.r.pontes || []).forEach(function(q){ var c = ia.cands[q.ref]; if(!c || s.pontes.length >= N_PONTES) return; var k = c.dims.join("+"); if(usados[k]) return; usados[k] = 1;
      var tm = c.ids && c.ids.tema; if(tm && usados["tema:" + tm]) return; if(tm) usados["tema:" + tm] = 1;   /* 1 ponte por tema */
      var h = E.hipoteses.filter(function(x){ return x.dims.join("+") === k; })[0] || { dims:c.dims, ids:c.ids, placar:0 };
      var p = novaPonte({ dims:c.dims, ids:c.ids, placar:h.placar }); p.leitura = q.leitura; p.ia = { cenas:q.cenas, rivais:q.rivais, fecho:q.fecho, de:q.de };
      if(jaSabe(p)) p.ja = true; s.pontes.push(p); });
    if(ia.r.retrato && s.pontes.length >= 2) s.retratoIA = { frase:ia.r.retrato, ids:[s.pontes[0].id, s.pontes[1].id] }; }
  /* 08/12 · Daniel: se o app já sabe, não pergunta de novo. Primeiro as pontes em dúvida; as já confirmadas entram prontas, sem tela */
  var H = E.hipoteses.filter(function(h){ return !jaSabe(h); }).concat(E.hipoteses.filter(jaSabe));
  /* 11/12 · rodada 2 (Augusto 1): o tema é o SINAL MAIS REPETIDO dela nas fases (gaveta), não só o mais alto da conta geral.
     Ex.: "gente querida" no Tesouro, 5 de 5 na F4 e o 10 com quem ela ama vence "o verde e a água". */
  var tf0 = sinalForte(s, H);
  if(tf0){ H = H.map(function(h){ if(!h.ids || h.ids.tema == null || h.ids.tema === tf0) return h; var ids = {}; Object.keys(h.ids).forEach(function(d){ ids[d] = h.ids[d]; }); ids.tema = tf0; return { dims:h.dims, ids:ids, placar:h.placar, sinal:true }; });
    H = H.filter(function(h){ return h.ids && h.ids.tema === tf0; }).concat(H.filter(function(h){ return !(h.ids && h.ids.tema === tf0); })); }
  H.forEach(function(h){ if(s.pontes.length >= N_PONTES) return; var k = h.dims.join("+"); if(usados[k]) return; var tm = h.ids && h.ids.tema; if(tm && usados["tema:" + tm]) return;
    usados[k] = 1; if(tm) usados["tema:" + tm] = 1; var p = novaPonte(h); if(jaSabe(h) && !h.sinal) p.ja = true; s.pontes.push(p); });
  /* ela só tem UM tema forte: fica 1 ponte do tema e as outras testam jeitos diferentes dele (sozinha/com alguém, parada/em movimento, 10 min/o dia todo) */
  var dt = []; try{ dt = G().dist("tema"); }catch(x){}
  var temasFortes = dt.filter(function(x){ return x.p >= 0.2; }).length;
  if(temasFortes <= 1 && dt.length){ var t1 = tf0 || dt[0].id, p0 = s.pontes.filter(function(p){ return temaDe(p) === t1; })[0]; s.pontes = p0 ? [p0] : s.pontes.slice(0, 1); s.umTema = t1; }
  /* sobrou vaga: as outras pontes testam jeitos diferentes do tema dela */
  var tf = s.umTema || temaDe(s.pontes[0]) || tf0 || (dt[0] && dt[0].id);
  for(var jj = 0; tf && s.pontes.length < N_PONTES && jj < JEITOS.length; jj++){ var pj = ponteJeito(tf, JEITOS[jj]); if(pj) s.pontes.push(pj); }
  s.coringas = { sobrou:E.sobrou, contradicoes:E.contradicoes, calibragem:E.calibragem }; }
function invis(p){ return Object.keys(p.provas).filter(function(k){ return p.provas[k] && INVISIVEIS[k]; }).length; }
function nProvas(p){ return Object.keys(p.provas).filter(function(k){ return p.provas[k]; }).length; }
function caiu(p){ return p.fora || p.contra >= 2; }

/* =====================================================================
   10/12 · S4 · BLOCO G1 · O PORTÃO DO AUGUSTO (guardião da Fase 6), com os ajustes do Vicente
   1) GAVETA ÚNICA de pistas (junta com a J2 do Vicente): cada peça (tema, sentido, motivo, tipo) com 4 campos:
      as palavras dela (os rótulos que ela escolheu), as fases em que apareceu, quantas vezes, e se ela confirmou.
   2) FORÇA = 2 por fase em que apareceu + 1 por vez (até 3) + 3 se ela confirmou − 5 se outra pista forte contradiz.
   3) PASSA com 6 pontos ou mais E pelo menos 2 fases (ou ela confirmou direto). Só ponte com TODAS as peças aprovadas
      chega à Fase 7 (a Fase 7 lê "passou" em 7e_pontes; nenhuma mudança na Fase 7).
   4) TIRA-TEIMA para a pista em dúvida: 1 pergunta, 2 opções (com as palavras dela) + "Nenhuma das duas". No máximo 2 (Vicente).
      Se ainda faltar prova, a Fase 7 começa só com o que está provado (melhor menos do que errado).
   5) Nunca: peça que está nos "nãos" (fica travada) e nunca duas pistas opostas (a mais fraca perde 5).
   As cenas e o anti-horóscopo da Fase 6 contam como mais uma vez (não como fase nova): sozinhos não abrem o portão.
   ===================================================================== */
var PORTAO_CORTE = 6, PORTAO_FASES = 2, TIRA_TEIMA_MAX = 2, GAV = null;
function NOITE6(){ return typeof NOITE_ACENDE !== "undefined" && !!NOITE_ACENDE; }
var R_QUERIDO = /querid|famíl|famil|amig|quem (você|eu) ama|quem (você|eu) gosta|filh|net[oa]s?\b|marido|mãe|\bpai\b/i;
/* rejogo 11/12 · item 2: o que cada coisa do Tesouro (Fase 1) diz, quando ela responde "Amo" */
var TESOURO_PECAS = [ [/querid|quem-eu-gosto|quem-eu-amo|abraco|familia|amig|netos|filhos/, ["tema:pessoas","motivo:soc"]], [/silencio|sossego|so-meu/, ["tema:calma","motivo:pau"]],
  [/ar-livre|planta|jardim|natureza|praia|\bmar\b|verde/, ["tema:natureza"]], [/musica|danc|cantar/, ["tema:alegria"]], [/novela|serie|sofa|cobertor|casa/, ["tema:aconchego"]], [/foto|lembranc|antig/, ["tema:memoria"]] ];
function TESOURO_NOME(slug){ var t = String(slug).replace(/-/g, " "); t = t.replace(/\balguem\b/, "alguém").replace(/\bsilencio\b/, "silêncio").replace(/\bso meu\b/, "só meu").replace(/\babraco\b/, "abraço").replace(/\bmusica\b/, "música").replace(/\bfaco\b/, "faço"); return t.charAt(0).toUpperCase() + t.slice(1); }
var NUM_FASE = { gostos:1, jogo:2, regua:3, fase4:4, fase5:5 };
function pecasDaPista(p){ var L = [], pc = p.pecas || {}, x = p.extra || {}, g = G(), ok = function(d, id){ return g && g.DIMS && g.DIMS[d] && g.DIMS[d].ids.indexOf(id) >= 0; };
  (pc.sentidos || []).forEach(function(sid){ if(ok("sentido", sid)) L.push("sentido:" + sid); });
  if(pc.motivo && ok("motivo", pc.motivo)) L.push("motivo:" + pc.motivo);
  if(x.motivo_porque && ok("motivo", x.motivo_porque)) L.push("motivo:" + x.motivo_porque);
  try{ (window.F1_TEMAS ? F1_TEMAS.temasDe(p.rotulo || p.item || "") : []).forEach(function(tm){ if(ok("tema", tm)) L.push("tema:" + tm); }); }catch(e){}
  if(p.tipo === "hipotese" && ok("tema", p.item)) L.push("tema:" + p.item);
  /* rejogo 11/12 · item 2: cena com alguém querido ("um abraço apertado de quem você ama", "foto antiga da família") também é pista de gente querida */
  if(NOITE6() && pc.quem && R_QUERIDO.test(String(pc.quem)) && ok("tema", "pessoas")) L.push("tema:pessoas");
  if(p.tipo === "teste-imagens" && ok("tipo", p.rotulo)) L.push("tipo:" + p.rotulo);
  return L.filter(function(k, i){ return L.indexOf(k) === i; }); }
function pecasDaPonte(p){ return p.jeito ? ["tema:" + p.ids.tema] : p.dims.map(function(d){ return d + ":" + p.ids[d]; }); }
function tagsChave(k){ var a = k.split(":"); return tagsPeca(a[0], a[1]); }
function montaGaveta(s){
  var Gv = {}, naos = {};
  function pega(k){ return Gv[k] = Gv[k] || { chave:k, palavras:[], fases:[], vezes:0, confirmou:false }; }
  function viu(k, fase, palavra, conta){ var x = pega(k); if(fase && x.fases.indexOf(fase) < 0) x.fases.push(fase); if(conta !== false) x.vezes++;
    if(palavra && x.palavras.indexOf(palavra) < 0 && x.palavras.length < 4) x.palavras.push(palavra); }
  var F = null; try{ F = FICHA.carrega(); }catch(e){}
  if(F && F.gavetas){
    ["gostos","jogo","regua","fase4","fase5"].forEach(function(gv){ (F.gavetas[gv] || []).forEach(function(p){
      if(!p || p.recomecou || p.forca === "fraca") return;
      var n = p.extra && p.extra.numero != null ? +p.extra.numero : null; if(n != null && n <= 3) return;   /* régua baixa não é prova a favor */
      var fase = +p.fase || NUM_FASE[gv], rot = String(p.rotulo || "").slice(0, 60);
      if(NOITE6() && p.tipo === "motivo" && /^f3:motivo:/.test(p.id || "")) fase = 4;   /* rejogo 11/12 · item 2: as situações da Fase 4 ficam guardadas com o número 3; contam como Fase 4 */
      pecasDaPista(p).forEach(function(k){ var d = k.split(":")[0], pal = (fase <= 2 && (d === "tema" || d === "sentido") && rot && rot !== k.split(":")[1]) ? rot : null;
        viu(k, fase, pal);
        /* 10/12 · S4 · trava 1 (novos): o que ela ESCREVEU ou falou (Fase 3, "Escrever o meu" / momento contado) vale como confirmação
           com as próprias palavras (+3 no portão). Só as peças entram; a frase continua só no celular (Bloco 8). */
        if(p.confirmada || (p.extra && (p.extra.contou_do_jeito_dela === true || p.extra.de === "contou"))) pega(k).confirmou = true; }); }); });
    (F.gavetas.naos || []).forEach(function(p){ var x = p.extra || {}; if(x.dim && p.item) naos[x.dim + ":" + p.item] = 1; }); }
  /* rejogo 11/12 · item 2: o TESOURO da Fase 1 ("Amo" papo, abraço, cozinhar para quem gosta...) fica em 7e_tesouro e não chegava aqui */
  if(NOITE6()){ var TS = null; try{ TS = JSON.parse(localStorage.getItem("7e_tesouro") || "null"); }catch(e){}
    if(TS){ var rr = {}; [TS.r1 || {}, TS.r2 || {}].forEach(function(o){ Object.keys(o).forEach(function(k){ rr[k] = o[k]; }); });
      Object.keys(rr).forEach(function(slug){ if(rr[slug] !== "amo") return; var nome = TESOURO_NOME(slug);
        TESOURO_PECAS.forEach(function(t){ if(t[0].test(slug)) t[1].forEach(function(k){ var d = k.split(":")[0]; viu(k, 1, d === "tema" ? nome : null); }); }); }); } }
  /* o pacote das Fases 2, 4 e 5 (fase6-resumo.js): marca a fase, sem contar vez de novo */
  var R = null; try{ R = window.F6_RESUMO ? F6_RESUMO() : null; }catch(e){}
  if(R){ Object.keys((R.fase2 || {}).niveis || {}).forEach(function(sid){ if(R.fase2.niveis[sid] >= 0.5) viu("sentido:" + sid, 2, null, false); });
    ((R.fase4 || {}).motivos || []).forEach(function(m, i){ if(i < 2 && m && m.id) viu("motivo:" + m.id, 4, null, false); });
    if(R.fase5 && R.fase5.tipo && R.fase5.tipo.id) viu("tipo:" + R.fase5.tipo.id, 5, null, false); }
  /* o que ela já confirmou ou corrigiu no guarda-chuva (Cartas Coringa: "Sim"; correção dela) */
  try{ var e = G().estado() || {};
    Object.keys(e.corr || {}).forEach(function(d){ pega(d + ":" + e.corr[d]).confirmou = true; });
    (e.ev || []).forEach(function(v){ var m = /^coringa-f(\d)/.exec(v.fonte || ""); if(m && v.f >= ((G().RESPOSTA || {}).sim || 4)){ viu(v.dim + ":" + v.h, +m[1], null, false); pega(v.dim + ":" + v.h).confirmou = true; } }); }catch(e2){}
  /* a Fase 6: cena e anti-horóscopo = mais uma vez; tira-teima, retrato "Sou eu" e "É isso" = ela confirmou */
  (s && s.pontes || []).forEach(function(p){ var ks = pecasDaPonte(p);
    ks.forEach(function(k){ var x = pega(k); if(p.provas.cena) x.vezes++; if(p.provas.anti) x.vezes++; if(p.dela || p.provas.retrato) x.confirmou = true; }); });
  Object.keys((s && s.conf) || {}).forEach(function(k){ pega(k).confirmou = true; });
  Object.keys((s && s.negou) || {}).forEach(function(k){ naos[k] = 1; });
  /* 11/12 19h05 · Sala 33 (teste de verdade da Cida): "o que te faz bem vem dividido" (motivo:soc) É gente querida. As fases de um contam
     para o outro; e os sentidos (sabor, cheiro…) aparecem em toda fase só por existirem, então valem metade das fases (antes o "sabor bom"
     passava na frente de gente querida, que ela escolheu no Tesouro, nas situações da F4 e na F6). */
  if(NOITE6() && Gv["motivo:soc"] && !naos["motivo:soc"]){ var gq = pega("tema:pessoas"), so = Gv["motivo:soc"];
    so.fases.forEach(function(f){ if(gq.fases.indexOf(f) < 0) gq.fases.push(f); }); gq.fases.forEach(function(f){ if(so.fases.indexOf(f) < 0) so.fases.push(f); });
    gq.vezes += so.vezes; if(so.confirmou) gq.confirmou = true; }
  /* a força e o corte */
  Object.keys(Gv).forEach(function(k){ var x = Gv[k]; x.nao = !!naos[k];
    var nf = NOITE6() && k.indexOf("sentido:") === 0 ? Math.ceil(x.fases.length / 2) : x.fases.length;
    x.forca = 2 * nf + Math.min(3, x.vezes) + (x.confirmou ? 3 : 0); });
  /* contradição: se uma pista FORTE (que passa no corte) e mais forte diz o oposto, esta perde 5 (conta sobre a força antes do desconto) */
  Object.keys(Gv).forEach(function(k){ Gv[k].base = Gv[k].forca; });
  Object.keys(Gv).forEach(function(k){ var x = Gv[k], tg = tagsChave(k); if(!tg.length) return;
    x.contradiz = Object.keys(Gv).some(function(o){ var y = Gv[o]; return o !== k && !y.nao && y.base >= PORTAO_CORTE && y.base > x.base && briga(tg, tagsChave(o)); });
    if(x.contradiz) x.forca -= 5; });
  Object.keys(Gv).forEach(function(k){ var x = Gv[k]; x.passa = !x.nao && x.forca >= PORTAO_CORTE && (x.fases.length >= PORTAO_FASES || x.confirmou); });
  return Gv; }
function atualizaGaveta(s){ GAV = montaGaveta(s); return GAV; }
function peca(k){ return (GAV || {})[k] || { chave:k, palavras:[], fases:[], vezes:0, confirmou:false, forca:0, passa:false }; }
function travadaNao(p){ return pecasDaPonte(p).some(function(k){ return peca(k).nao; }); }
/* a ponte passa no portão quando TODAS as peças passam (e, se for um "jeito", quando ela escolheu o lado) */
function passou(p){ if(!p || caiu(p) || travadaNao(p) || (p.negada && !p.dela)) return false;
  if(p.quase && !p.dela) return false;   /* 11/12 · rodada 2 (Augusto 2): "Quase" no retrato não vira confirmado; só o "É isso" dela no ajuste confirma */
  if(p.rejeitou && !p.dela && !(p.provas && p.provas.retrato) && !(p.jeito && p.jeito.conf)) return false;   /* 11/12 · erro F6 (Augusto/Vicente): ela escolheu o outro lado → não confirma este; vai para o tira-teima */   /* 10/12 · item 1: o "Não sou eu" dela vence */ if(p.jeito && !(p.jeito.conf && p.jeito.lado != null)) return false;
  return pecasDaPonte(p).every(function(k){ return peca(k).passa; }); }
function prova(s, k, caminho){ var p = s.pontes[k]; if(!p) return; p.provas[caminho] = 1; atualizaGaveta(s); p.ok = passou(p); }
function contra(s, k){ var p = s.pontes[k]; if(!p) return; var antes = caiu(p); p.contra++; atualizaGaveta(s); p.ok = passou(p); if(!antes && caiu(p)) troca(s); }
/* se uma ponte cai, entra a próxima hipótese (até MAX_PONTES) */
function troca(s){ if(s.pontes.length >= MAX_PONTES) return; G().atualiza(); var E = G().entrega(), tem = {};
  s.pontes.forEach(function(p){ tem[p.id] = 1; });
  var temas = {}; s.pontes.forEach(function(p){ if(!caiu(p) && temaDe(p) && !p.jeito) temas[temaDe(p)] = 1; });
  var h = E.hipoteses.find(function(h){ return !tem[novaPonte(h).id] && !(h.ids && temas[h.ids.tema]); }); if(h) s.pontes.push(novaPonte(h)); }
function resumoPontes(s){ if(!s || !s.pontes) return null;
  return { v:1, em:Date.now(), pontes:s.pontes.map(function(p){ return { id:p.id, dims:p.dims, ids:p.ids, leitura:p.leitura, placar:p.placar, provas:p.provas, n:nProvas(p), invisiveis:invis(p),
    contra:p.contra, hesitou:p.hes, passou:passou(p), caiu:caiu(p), dela:!!p.dela, ia:!!p.ia, de:p.ia ? p.ia.de : null, ja:!!p.ja, jeito:p.jeito ? { id:p.jeito.id, lado:p.jeito.lado } : null,
    portao:pecasDaPonte(p).map(function(k){ var x = peca(k); return { chave:k, forca:x.forca, fases:x.fases, vezes:x.vezes, confirmou:x.confirmou, nao:!!x.nao, passa:!!x.passa }; }) }; }),
    confTemas:Object.keys(s.conf || {}).filter(function(k){ return k.indexOf("tema:") === 0 && !peca(k).nao; }).map(function(k){ return k.slice(5); }), sinal:s.sinal || null,   /* 11/12 · rodada 2: o que ela escolheu no tira-teima, para a carta da F7 */
    ontem:s.ontem || null, frase:!!s.frase, coringas:s.coringas || null, perguntas:s.n, tiraTeimas:s.tt || 0,
    gaveta:Object.keys(GAV || {}).map(function(k){ var x = GAV[k]; return { chave:k, palavras:x.palavras, fases:x.fases, vezes:x.vezes, confirmou:x.confirmou, forca:x.forca, contradiz:!!x.contradiz, nao:!!x.nao, passa:!!x.passa }; }) }; }
function confirmadas(s){ return (s.pontes || []).filter(passou); }
function vivas(s){ return (s.pontes || []).map(function(p, k){ return { p:p, k:k }; }).filter(function(x){ return !caiu(x.p) && !(x.p.ja && passou(x.p)); }); }
function vistas(s){ s.vistas = s.vistas || {}; return s.vistas; }
var NUCLEO_MAX = 2;   /* a mesma atividade (ex.: bolo no forno) aparece no máximo 2 vezes na Fase 6 */
function jaVista(s, t){ var P = {}; try{ P = G().estado().perguntadas || {}; }catch(x){} var v = vistas(s); return !!(v[t] || P[t] || (v["n:" + nucleo(t)] || 0) >= NUCLEO_MAX); }
function nucleo(t){ return String(t).split(",")[0].trim(); }
function marcaVistas(s, L){ var v = vistas(s); L.forEach(function(t){ v[t] = 1; if(t.indexOf(",") > 0 || L.length > 1) v["n:" + nucleo(t)] = (v["n:" + nucleo(t)] || 0) + 1; }); if(L.length === 2) v["par:" + L.map(nucleo).sort().join("|")] = 1; }
function parVisto(s, a, b){ return !!vistas(s)["par:" + [nucleo(a), nucleo(b)].sort().join("|")]; }
/* uma cena para a ponte (ou para a rival: as 2ªs colocadas nas duas dimensões) */
function cenaDe(p, rival, s, pula){ var g = G(), h = {};
  if(p.jeito){ var lado = p.jeito.lado == null ? 0 : p.jeito.lado; if(rival) lado = 1 - lado; return { h:{ tema:p.ids.tema }, t:p.jeito.lados[lado] }; }
  if(p.ia && s){ var L = (rival ? p.ia.rivais : p.ia.cenas) || []; for(var i = 0; i < L.length; i++){ if(!jaVista(s, L[i]) && !(pula && pula[nucleo(L[i])]) && cenaPode(L[i])) return { h:h, t:L[i], ia:true }; } }
  for(var tc = 0; tc < 6; tc++){ var c = g.cena(h); if(cenaPode(c)) return { h:h, t:c }; }
  return { h:h, t:g.cena(h) }; }

/* ---------- copos: os 4 sucos + o copo das pontes ---------- */
function nivelCopos(s){ var g = G(); g.atualiza(); var m = g.META, ps = (s && s.pontes) || [];
  var base = [g.certeza("tema") / m, g.certeza("sentido") / m, g.certeza("motivo") / m, g.certeza("tipo") / m];
  var pt = ps.length ? ps.reduce(function(a, p){ return a + (caiu(p) ? 0 : Math.min(1, nProvas(p) / PROVAS_PARA_PASSAR)); }, 0) / Math.max(1, ps.filter(function(p){ return !caiu(p); }).length) : 0.12;
  return base.concat([pt]).map(function(v){ return Math.max(0.12, Math.min(1, v)); }); }
function copos(s){ var L = nivelCopos(s), cheio = L.every(function(v){ return v >= 1; });
  return '<div class="f6k-copos' + (cheio ? ' cheio' : '') + '" aria-label="Os 5 copos">' + L.map(function(v, k){ return '<div class="f6k-copo"><i style="height:' + Math.round(v * 100) + '%"></i><b>' + (k + 1) + '</b></div>'; }).join("") + '</div><div style="height:18px"></div>'; }
/* 11/12 15h · Sala 33, faixa 1 (testadores): eram 5 bolinhas e, em "Primeira parte pronta", só 1 acesa. Na Noite que acende,
   2 bolinhas = as 2 partes: a 1ª acende quando a parte 1 termina, a 2ª no fim. */
function bolinhas(s){ var noite = typeof NOITE_ACENDE !== "undefined" && NOITE_ACENDE, n = noite ? 2 : 5, i = s ? (s.i || 0) : 0, h = '',
    f = !s ? 0 : noite ? (i >= PASSOS.length ? 2 : i >= PASSOS.indexOf("pausa") ? 1 : 0) : Math.min(n, Math.round(n * i / PASSOS.length));
  for(var k = 0; k < n; k++) h += '<i' + (k < f ? ' class="on"' : '') + '></i>'; return '<div class="f6k-bol" aria-hidden="true">' + h + '</div>'; }
function cab(s, t){ return '<div class="rot">Fase 6' + (s && s.parte ? ' · parte ' + s.parte + ' de 2' : '') + '</div>' + bolinhas(s) + (t ? '<h2 class="rg-q">' + t + '</h2>' : ''); }
var ocupado = false, t0 = 0;
function segue(s, espera){ s.i++; s.atual = null; grava(s); ocupado = true; setTimeout(function(){ ocupado = false; passo(); }, espera || 0); vigia(espera); }
/* proteção: se a próxima tela não aparecer (toque muito rápido no meio da troca), mostra de novo a tela certa */
window.f6kPasso = function(){ passo(); };
function vigia(espera){ var s0 = ler(), i0 = s0 && s0.i;
  setTimeout(function(){ var s = ler(); if(!s || s.i !== i0 || s.fim || !document.body.contains(document.querySelector("#palco .f6k-prog, #palco .cena"))) return;
    var c = document.querySelectorAll("#palco .cena"); if(c.length && [].every.call(c, function(x){ return x.classList.contains("sai"); }) && PASSOS[s.i]) passo(); }, (espera || 0) + 1600); }
function volta(s, espera){ s.atual = null; grava(s); ocupado = true; setTimeout(function(){ ocupado = false; desempate(ler()); }, espera || 0); }
function marca(btn){ try{ btn.parentNode.querySelectorAll("button").forEach(function(b){ b.disabled = true; }); btn.classList.add("sel"); vibra(10); }catch(x){} }
var FORA_FOTO = /^(nenhuma|n[aã]o lembro)/i;   /* 11/12 · "Nenhuma das duas" e "Não lembro" ficam como botão de texto, embaixo das fotos */
function botoes(L, acao){
  if(window.NOITE_FOTOS && typeof NOITE_ACENDE !== "undefined" && NOITE_ACENDE){ var idx = L.map(function(t, k){ return k; }).filter(function(k){ return !FORA_FOTO.test(L[k]); }), Ff = NOITE_FOTOS(idx.map(function(k){ return L[k]; }));
    if(Ff) return '<div class="rg-ops fotos f6k-ops f6k-fotos' + (idx.length % 2 ? ' impar' : '') + '">' + idx.map(function(k, j){ var t = L[k], longa = t.split(/\s+/).length > 4;
        return '<button class="rg-op rg-opf' + (longa ? ' f6k-longa' : '') + '" type="button" onclick="' + acao + '(' + k + ',this)"><span class="rg-ft"><img src="' + NOITE_FOTO_SRC(Ff[j]) + '" alt=""></span><span class="rg-cap" data-t="' + e(longa ? NOITE_PILULA(t) : t) + '">' + e(longa ? NOITE_PILULA(t) : t) + '</span>' + (longa ? '<span class="f6k-txt">' + e(t) + '</span>' : '') + '</button>'; }).join("") +
      L.map(function(t, k){ return FORA_FOTO.test(t) ? '<button class="btn sec f6k-nenhuma" type="button" onclick="' + acao + '(' + k + ',this)">' + e(t) + '</button>' : ''; }).join("") + '</div>'; }
  var F = window.NOITE_FOTOS ? NOITE_FOTOS(L) : null;   /* 11/12 · Noite que acende (tela 7): com foto para todas as opções, a pergunta vira fotos */
  if(F) return '<div class="rg-ops fotos f6k-ops f6k-fotos' + (L.length % 2 ? ' impar' : '') + '">' + L.map(function(t, k){ return '<button class="rg-op rg-opf" type="button" onclick="' + acao + '(' + k + ',this)"><span class="rg-ft"><img src="' + NOITE_FOTO_SRC(F[k]) + '" alt=""></span><span class="rg-cap">' + e(t) + '</span></button>'; }).join("") + '</div>';
  return '<div class="f6k-ops">' + L.map(function(t, k){ return '<button class="f6k-op" type="button" onclick="' + acao + '(' + k + ',this)">' + e(t) + '</button>'; }).join("") + '</div>'; }
function registra(s, o){ o.em = Date.now(); s.log.push(o); s.n++; }
/* 09/12 · Bloco 1: sempre pelo menos 1 tela de cada mecânica */
function mec(s, n){ s.mec = s.mec || {}; s.mec[n] = (s.mec[n] || 0) + 1; }

/* ---------- as telas ---------- */
function passo(){
  topo(); noFim();
  var s = ler(); if(!s){ s = novo(); grava(s); }
  montaPontes(s);
  (s.pontes || []).forEach(function(p){ if(!p.ja && !p.fora && jaSabe(p)) p.ja = true; });   /* ficou certo no meio do caminho: para de perguntar */
  s.parte = s.i <= PASSOS.indexOf("pausa") ? 1 : 2; grava(s);
  var tp = PASSOS[s.i]; if(!tp) return pico(s);
  var nome = tp.split(":")[0], k = tp.indexOf(":") > 0 ? +tp.split(":")[1] : null;
  if(nome === "copos") return mostra(cab(s, "") + brisa("Seus 5 copos já têm um pouco do que você me mostrou. Vamos encher?") + '<button class="btn" type="button" onclick="f6kSegue()">Vamos</button>');
  if(nome === "cenas") return telaCenas(s);
  if(nome === "cena") return telaCena(s, k, null, false);
  if(nome === "anti"){ if(!(s.atual && s.atual.tipo === "anti")){ var dv = vivas(s).filter(function(x){ return !passou(x.p) && !x.p.jeito; })[0]; if(dv) k = dv.k; } return telaAnti(s, k, false); }   /* 10/12 · S4: o anti testa a ponte em mais dúvida */
  if(nome === "melhor") return telaMelhor(s);
  if(nome === "pausa") return telaPausa(s);
  if(nome === "ontem") return telaOntem(s);
  if(nome === "frase") return telaFrase(s);
  if(nome === "desempate") return desempate(s);
  if(nome === "retrato") return retrato(s);
  if(nome === "ajusta") return ajusta(s);
  return pico(s);
}
window.f6kSegue = function(){ if(ocupado) return; tq(); segue(ler()); };

/* Ponte numa cena nova: a cena da ponte × a cena rival. Ela não sabe o que está sendo testado (invisível). */
function telaCena(s, k, pergunta, extra){
  var p = s.pontes[k]; if(!p || caiu(p)) return extra ? volta(s) : segue(s);
  if(s.atual && s.atual.tipo === "cena" && s.atual.k === k && s.atual.extra === !!extra){ pergunta = s.atual.q || pergunta; mostra(cab(s, pergunta) + botoes(s.atual.ops.map(function(o){ return o.t; }), "f6kCena")); t0 = Date.now(); return; }
  var A = null, B = null;
  if(p.jeito){ var a2 = p.jeito.lados[0], b2 = p.jeito.lados[1]; if(!jaVista(s, a2) && !jaVista(s, b2)){ A = { t:a2, h:{ tema:p.ids.tema }, lado:0 }; B = { t:b2, h:{ tema:p.ids.tema }, lado:1 }; } }
  for(var t = 0; t < 8 && !A && !p.jeito; t++){ var a1 = cenaDe(p, false, s), b1 = cenaDe(p, true, s); if(a1.t === b1.t) continue;
    if(jaVista(s, a1.t) || jaVista(s, b1.t) || parVisto(s, a1.t, b1.t)) continue; A = a1; B = b1; break; }
  if(!A) return extra ? volta(s) : segue(s);   /* não tem par novo: não repete, segue */
  marcaVistas(s, [A.t, B.t]); pergunta = perguntaCena(s); mec(s, "cena");
  s.atual = { tipo:"cena", k:k, extra:!!extra, q:pergunta, ops:sorteia(p.jeito ? [{ t:A.t, h:A.h, ponte:true, lado:0 }, { t:B.t, h:B.h, ponte:true, lado:1 }] : [{ t:A.t, h:A.h, ponte:true }, { t:B.t, h:B.h }], s.comecou + "c" + k + "|" + s.n) }; grava(s);
  mostra(cab(s, pergunta) + botoes(s.atual.ops.map(function(o){ return o.t; }), "f6kCena")); t0 = Date.now(); }
window.f6kCena = function(i, btn){ if(ocupado) return; tq(); var s = ler(), a = s.atual, o = a.ops[i], p = s.pontes[a.k], ms = Date.now() - t0; marca(btn);
  var L = []; a.ops.forEach(function(x, j){ Object.keys(x.h).forEach(function(d){ if(a.ops[1 - j].h[d] !== x.h[d]) L.push({ dim:d, h:x.h[d], f:j === i ? 3 : 0.6 }); }); });
  G().aplica(L, "f6-cena");
  if(p.jeito && o.lado != null){ var antes = p.jeito.lado; p.jeito.lado = o.lado; p.leitura = cap(LEIT.tema[p.ids.tema] || "isso te faz bem") + (briga(tagsPeca("tema", p.ids.tema), (TAGS_JEITO[p.jeito.id] || [])[o.lado] || []) ? "" : ", " + p.jeito.leit[o.lado]) + ".";   /* 10/12 · 6.1: nunca opostas */
    if(antes != null && antes !== o.lado) p.hes++;   /* mudou de jeito: mais um teste */
    try{ FICHA.escreve(6, { id:"f6:jeito:" + p.jeito.id, tipo:"jeito-do-tema", item:p.jeito.leit[o.lado], rotulo:p.jeito.leit[o.lado], pecas:{}, forca:"media", extra:{ tema:p.ids.tema, jeito:p.jeito.id } }); }catch(x){} }
  if(o.ponte){
    if(ms > HESITOU_MS) p.hes++;                       /* hesitou: a ponte ganha mais um teste */
    else { if(p.hes > 0 && a.extra) p.hes--; prova(s, a.k, "cena"); if(ms < RAPIDO_MS) prova(s, a.k, "veloc"); }
  } else { p.rejeitou = (p.rejeitou || 0) + 1; contra(s, a.k); }
  p.ok = passou(p);
  registra(s, { tela:"cena", ponte:p.id, escolheu:o.t, daPonte:!!o.ponte, ms:ms });
  if(a.extra) return volta(s, 350);
  segue(s, 350); };

/* 10/12 · S4 · G2.1: as 3 telas de cena viram 1. Uma cena de cada ponte (e uma rival, se faltar); ela escolhe uma. */
function telaCenas(s){
  if(s.atual && s.atual.tipo === "cenas"){ mostra(cab(s, s.atual.q) + botoes(s.atual.ops.map(function(o){ return o.t; }), "f6kCenas")); t0 = Date.now(); return; }
  var ops = [], usou = {};
  (s.pontes || []).forEach(function(p, k){ if(caiu(p) || p.jeito || ops.length >= 3) return;
    for(var tc = 0; tc < 6; tc++){ var c = cenaDe(p, false, s, usou); if(c && !jaVista(s, c.t) && !usou[nucleo(c.t)] && cenaPode(c.t)){ usou[nucleo(c.t)] = 1; ops.push({ t:c.t, k:k }); break; } } });
  var g = G(); for(var tr = 0; ops.length < 3 && tr < 12; tr++){ var tmx = ["natureza","pessoas","aconchego","calma","alegria","memoria"][tr % 6], rr = g.cena({ tema:tmx });
    if(!jaVista(s, rr) && !usou[nucleo(rr)] && cenaPode(rr)){ usou[nucleo(rr)] = 1; ops.push({ t:rr, k:-1 }); } }
  if(ops.length < 2) return segue(s);
  marcaVistas(s, ops.map(function(o){ return o.t; })); mec(s, "cena");
  s.atual = { tipo:"cenas", q:perguntaCena(s), ops:sorteia(ops, s.comecou + "cs") }; grava(s);
  mostra(cab(s, s.atual.q) + botoes(s.atual.ops.map(function(o){ return o.t; }), "f6kCenas")); t0 = Date.now(); }
window.f6kCenas = function(i, btn){ if(ocupado) return; tq(); var s = ler(), a = s.atual, o = a.ops[i], ms = Date.now() - t0; marca(btn);
  a.ops.forEach(function(x, j){ var p = s.pontes[x.k]; if(!p) return; G().aplica(p.dims.map(function(d){ return { dim:d, h:p.ids[d], f:j === i ? 3 : 0.6 }; }), "f6-cena"); });
  var p = s.pontes[o.k];
  if(p){ if(ms > HESITOU_MS) p.hes++; else { prova(s, o.k, "cena"); if(ms < RAPIDO_MS) prova(s, o.k, "veloc"); } }
  registra(s, { tela:"cenas", ponte:p ? p.id : null, escolheu:o.t, ms:ms }); segue(s, 350); };

function rivalDela(s, p, k, lt){
  try{ var g = G(), vis = vistas(s);
    for(var a = 0; a < p.dims.length; a++){ var d = p.dims[a], L = (g.dist(d) || []);
      for(var b = 0; b < L.length && b < 4; b++){ var id = L[b].id; if(id === p.ids[d] || !LEIT[d] || !LEIT[d][id]) continue;
        var t = cap(LEIT[d][id]) + "."; if(t !== lt && !vis[t]) return t; } }
    var outras = (s.pontes || []).filter(function(q, j){ return j !== k && q && !q.fora; });
    for(var c = 0; c < outras.length; c++){ var t2 = leituraDuvida(outras[c]); if(t2 && t2 !== lt && !vis[t2]) return t2; }
  }catch(e){}
  return null; }
/* Anti-horóscopo: a leitura da ponte (específica, pode estar errada) × uma frase que serve para todo mundo */
function telaAnti(s, k, extra){
  var p = s.pontes[k];
  if(p && s.atual && s.atual.tipo === "anti" && s.atual.k === k){ mostra(cab(s, "Qual dessas é você?") + botoes(s.atual.ops.map(function(o){ return o.t; }), "f6kAnti")); t0 = Date.now(); return; }
  var ultimo = !extra && PASSOS.indexOf("anti:" + k) >= 0 && PASSOS.slice(s.i + 1).every(function(x){ return x.indexOf("anti") !== 0; }) && !(s.mec && s.mec.anti);
  if(ultimo && (!p || caiu(p) || vistas(s)[leituraDuvida(p)])){ var alt = (s.pontes || []).map(function(q, j){ return { q:q, j:j }; }).filter(function(x){ return !x.q.fora && !vistas(s)[leituraDuvida(x.q)]; })[0]; if(alt){ k = alt.j; p = alt.q; } }
  if(!p || (caiu(p) && !ultimo) || (p.ja && passou(p) && !ultimo)) return extra ? volta(s) : segue(s);
  var lt = leituraDuvida(p); if(vistas(s)[lt]) return extra ? volta(s) : segue(s);
  mec(s, "anti");   /* a mesma leitura não volta (nem o pedaço que o app já sabe) */
  marcaVistas(s, [lt]);
  /* 10/12 · Vicente 6.2 (Bloco C): sem frase de horóscopo. A outra opção também vem de uma pista dela:
     a 2ª hipótese mais forte (do que ela já mostrou) no mesmo pedaço, ou a leitura de outra ponte dela. Sem pista, a tela não aparece. */
  var gen = rivalDela(s, p, k, lt); if(!gen) return extra ? volta(s) : segue(s);
  marcaVistas(s, [gen]);   /* 11/12 · F6 sem repetir: o par (ex.: silêncio × verde e água) não volta na parte 2, nem invertido */
  s.atual = { tipo:"anti", k:k, extra:!!extra, ops:sorteia([{ t:lt, ponte:true }, { t:gen }], s.comecou + "a" + k) }; grava(s);
  mostra(cab(s, "Qual dessas é você?") + botoes(s.atual.ops.map(function(o){ return o.t; }), "f6kAnti")); t0 = Date.now(); }
window.f6kAnti = function(i, btn){ if(ocupado) return; tq(); var s = ler(), a = s.atual, o = a.ops[i], p = s.pontes[a.k], ms = Date.now() - t0; marca(btn);
  s.rival = s.rival || []; if(o.ponte && s.rival.indexOf(o.t) < 0) s.rival.push(o.t);   /* 12/12 · erro 10.1 (Ester, rodada 2): o lado que ELA escolheu na parte 1 fica no fecho mesmo quando é a frase da Brisa e a pista não passou no portão (antes só o outro lado era guardado) */
  if(o.ponte){ vivas(s).forEach(function(x){ if(x.k !== a.k && leituraDuvida(x.p) === o.t) prova(s, x.k, "anti"); }); prova(s, a.k, "anti"); G().aplica(p.dims.map(function(d){ return { dim:d, h:p.ids[d], f:2 }; }), "f6-anti"); }
  else { p.rejeitou = (p.rejeitou || 0) + 1; s.rival = s.rival || []; if(s.rival.indexOf(o.t) < 0) s.rival.push(o.t); contra(s, a.k); G().aplica(p.dims.map(function(d){ return { dim:d, h:p.ids[d], f:0.5 }; }), "f6-anti"); }
  registra(s, { tela:"anti", ponte:p.id, escolheu:o.t, daPonte:!!o.ponte, ms:ms });
  if(a.extra) return volta(s, 350);
  segue(s, 350); };

/* A melhor e a pior: 4 cenas (as das pontes + uma rival); ela marca a mais e a menos a cara dela */
function telaMelhor(s){
  if(s.atual && s.atual.tipo === "melhor"){ s.atual.melhor = null; grava(s); mostra(cab(s, "Qual destas é a mais a sua cara?") + '<p class="sub" id="f6kmsub">Toque na melhor.</p>' + botoes(s.atual.ops.map(function(o){ return o.t; }), "f6kMelhor")); t0 = Date.now(); return; }
  var vv = vivas(s).slice(0, 3); if(!vv.length) vv = (s.pontes || []).map(function(p, k){ return { p:p, k:k }; }).filter(function(x){ return !x.p.fora; }).slice(0, 3);
  var ops = [], usou = {};
  vv.forEach(function(x){ for(var t = 0; t < 6; t++){ var c = cenaDe(x.p, false, s, usou); if(!jaVista(s, c.t) && !usou[nucleo(c.t)]){ usou[nucleo(c.t)] = 1; ops.push({ t:c.t, k:x.k }); return; } } });
  var g = G(), h = {}; vv[0].p.dims.forEach(function(d){ var dd = g.dist(d); h[d] = dd[dd.length - 1].id; });
  var rIA = vv[0].p.ia ? cenaDe(vv[0].p, true, s, usou) : null; if(rIA && rIA.ia) ops.push({ t:rIA.t, k:-1 });
  else for(var t = 0; t < 6; t++){ var r = g.cena(h); if(!jaVista(s, r) && !usou[nucleo(r)]){ ops.push({ t:r, k:-1 }); break; } }
  for(var tr = 0; ops.length < 4 && tr < 12; tr++){ var tmx = ["natureza","pessoas","aconchego","calma","alegria","memoria"][tr % 6], rr = g.cena({ tema:tmx });   /* completa até 4 cenas: a mecânica sempre aparece */
    if(!jaVista(s, rr) && !usou[nucleo(rr)] && cenaPode(rr)){ usou[nucleo(rr)] = 1; ops.push({ t:rr, k:-1 }); } }
  if(ops.length < 3) return segue(s);
  marcaVistas(s, ops.map(function(o){ return o.t; })); mec(s, "melhor");
  s.atual = { tipo:"melhor", ops:sorteia(ops, s.comecou + "m"), melhor:null }; grava(s);
  mostra(cab(s, "Qual destas é a mais a sua cara?") + '<p class="sub" id="f6kmsub">Toque na melhor.</p>' + botoes(s.atual.ops.map(function(o){ return o.t; }), "f6kMelhor")); t0 = Date.now(); }
window.f6kMelhor = function(i, btn){ if(ocupado) return; tq(); var s = ler(), a = s.atual, o = a.ops[i];
  if(a.melhor == null){ a.melhor = i; a.msMelhor = Date.now() - t0; grava(s); btn.classList.add("sel"); btn.disabled = true; try{ vibra(10); }catch(x){}
    var h2 = document.querySelector(".rg-q"); if(h2) h2.textContent = "E qual é a menos a sua cara?"; var sb = document.getElementById("f6kmsub"); if(sb) sb.textContent = "Agora toque na pior.";
    return; }
  if(i === a.melhor) return; marca(btn); btn.classList.add("pior");
  var m = a.ops[a.melhor]; if(m.k >= 0){ prova(s, m.k, "melhor"); if(a.msMelhor < RAPIDO_MS) prova(s, m.k, "veloc"); }
  if(o.k >= 0) contra(s, o.k);
  registra(s, { tela:"melhor-pior", melhor:m.t, pior:o.t }); segue(s, 450); };

/* Pausa entre as partes (~5 min cada) */
function telaPausa(s){
  mostra(cab(s, "Primeira parte pronta.") + '<p class="sub">Quer seguir agora? Se preferir, a Fase 6 fica guardada e continua daqui.</p>' +
    '<button class="btn" type="button" onclick="f6kSegue()">Seguir agora</button><div style="height:12px"></div>' +
    '<button class="btn sec" type="button" onclick="f6kDepois()">Continuar depois</button>'); }
window.f6kDepois = function(){ tq(); var s = ler(); s.i++; grava(s);
  mostra('<div class="rot">Fase 6</div><h2>Tudo guardado.</h2><p class="sub">Quando você voltar, a gente continua daqui.</p>' +
    '<button class="btn" type="button" onclick="f6kSai()">Ok</button>'); };
window.f6kSai = function(){ try{ if(typeof window.plantaTelaInicio === "function") return window.plantaTelaInicio(); }catch(x){} passo(); };

/* O ontem de novo: ela relembra uns momentos de ontem e diz como se sentiu (vai para o Coringa Rei) */
function telaOntem(s){
  /* 10/12 · correções do time, item 1: no 1º dia dela no app não existe "ontem" no app: não pergunta */
  try{ var f1 = LIB.info(1).fimEm; if(f1 == null || LIB.diaDe(f1) >= LIB.hoje()) return segue(s); }catch(x){ return segue(s); }
  s.atual = { tipo:"ontem", r:{} }; mec(s, "ontem"); grava(s);
  mostra(cab(s, "Lembra de ontem?") + '<p class="sub">Qual foi o melhor momento do seu dia?</p>' +
    botoes(ONTEM.concat(["Não lembro"]), "f6kOntem")); }
window.f6kOntem = function(i, btn){ if(ocupado) return; tq(); marca(btn); var s = ler(), r = {}; if(ONTEM[i]) r[ONTEM[i]] = "bem"; s.ontem = { dia:new Date().toISOString().slice(0, 10), r:r };
  try{ FICHA.escreve(6, { id:"f6:ontem", tipo:"ontem", item:"ontem", rotulo:null, pecas:{}, forca:"media", extra:{ momentos:r, para:"coringa-rei" } }); }catch(x){}
  registra(s, { tela:"ontem", r:r }); segue(s, 350); };

/* A frase dela às cegas: "Eu me sinto bem quando…" (o app confere em silêncio se bate com as pontes) */
function telaFrase(s){
  mec(s, "frase"); grava(s);   /* 09/12 · Bloco 1: a frase sempre aparece (antes saía quando o "seu 10" já era forte) */
  mostra(cab(s, "Complete do seu jeito:") + '<p class="f6k-frase">Eu me sinto bem quando…</p>' +
    '<input class="f6k-txt" id="f6kfr" maxlength="120" aria-label="Eu me sinto bem quando…"><div style="height:12px"></div>' +
    '<button class="btn" type="button" onclick="f6kFrase(true)">Seguir</button><div style="height:8px"></div><button class="btn sec" type="button" onclick="f6kFrase(false)">Agora não</button>'); }
window.f6kFrase = function(ok){ if(ocupado) return; tq(); var s = ler(), v = ok ? ((document.getElementById("f6kfr") || {}).value || "").trim() : "";
  if(v){ var pc = {}, temas = []; try{ pc = FICHA.pecasDe ? FICHA.pecasDe(v) : {}; }catch(x){} try{ temas = window.F1_TEMAS ? F1_TEMAS.temasDe(v) : []; }catch(x){}
    var bate = { tema:temas || [], sentido:pc.sentidos || [], motivo:pc.motivo ? [pc.motivo] : [], tipo:[] };
    s.pontes.forEach(function(p, k){ if(p.dims.some(function(d){ return (bate[d] || []).indexOf(p.ids[d]) >= 0; })) prova(s, k, "frase"); });
    var L = []; Object.keys(bate).forEach(function(d){ bate[d].forEach(function(h){ L.push({ dim:d, h:h, f:1.5 }); }); }); if(L.length) G().aplica(L, "f6-frase");
    s.frase = true;
    try{ FICHA.escreve(6, { id:"f6:frase", tipo:"frase-dela", item:v.slice(0, 120), rotulo:null, pecas:pc, forca:"forte", extra:{ temas:temas } }); }catch(x){} }
  registra(s, { tela:"frase", escreveu:!!v }); segue(s); };

/* 10/12 · S4 · G1.4: o desempate agora é o TIRA-TEIMA do portão. Para a ponte travada (pista fraca), 1 pergunta só:
   2 opções com as palavras dela + "Nenhuma das duas". No máximo 2 tira-teimas (Vicente). Nunca o que está nos "nãos". */
function weakPeca(p){ return pecasDaPonte(p).filter(function(k){ return !peca(k).passa; }).sort(function(a, b){ return peca(a).forca - peca(b).forca; })[0]; }
function textoDe(k){ var x = peca(k), a = k.split(":"); return x.palavras[0] || (LEIT[a[0]] && LEIT[a[0]][a[1]] ? cap(LEIT[a[0]][a[1]]) + "." : null); }
function rivalDe(k){ var d = k.split(":")[0];
  return Object.keys(GAV || {}).filter(function(o){ var y = GAV[o]; return o !== k && o.split(":")[0] === d && !y.nao && textoDe(o) && (y.palavras.length || !peca(k).palavras.length); })
    .sort(function(a, b){ return GAV[b].forca - GAV[a].forca; })[0] || null; }
function desempate(s){
  if(s.atual && s.atual.tipo === "tt"){ mostra(cab(s, s.atual.q) + (s.atual.foto ? fotoQ(s.atual.foto) : "") + botoes(s.atual.ops.map(function(o){ return o.t; }), "f6kTT")); return; }
  s.tt = s.tt || 0; atualizaGaveta(s);
  if(s.tt >= TIRA_TEIMA_MAX) return segue(s);
  var L = (s.pontes || []).map(function(p, k){ return { p:p, k:k }; }).filter(function(x){ return !caiu(x.p) && !x.p.ttFeito && !passou(x.p) && !travadaNao(x.p); })
    .sort(function(a, b){ return b.p.placar - a.p.placar; });
  for(var n = 0; n < L.length; n++){ var x = L[n], p = x.p, A = null, B = null, kA = null, kB = null;
    if(p.jeito){ A = p.jeito.lados[0]; B = p.jeito.lados[1]; }
    else { kA = weakPeca(p); if(!kA) continue; var pa = peca(kA); kB = rivalDe(kA);
      if(pa.forca + (pa.confirmou ? 0 : 3) < PORTAO_CORTE){ p.ttFeito = true; continue; }
      if(pa.palavras.length){ p.ttFeito = true; s.conf = s.conf || {}; s.conf[kA] = 1; atualizaGaveta(s); continue; }   /* 10/12 · item 1: ela já disse com as palavras dela (ex.: feijoada): não pergunta de novo */   /* nem com o "sim" dela passaria: não gasta pergunta */
      A = textoDe(kA) || (cenaDe(p, false, s) || {}).t; B = kB ? textoDe(kB) : (cenaDe(p, true, s) || {}).t; }
    if(!A || !B || A === B || (p.jeito && !(cenaPode(A) && cenaPode(B)))){ p.ttFeito = true; continue; }
    var ttK = function(t){ return "tt:" + String(nucleo(t)).toLowerCase().split(/\s+/).slice(0, 3).join(" "); };
    if(PREVIA && (vistas(s)[ttK(A)] || vistas(s)[ttK(B)])){ p.ttFeito = true; continue; }   /* 11/12 · Augusto 3: a mesma pergunta não volta (ex.: "Rever fotos antigas" 2 vezes seguidas) */
    vistas(s)[ttK(A)] = 1; vistas(s)[ttK(B)] = 1;   /* as palavras dela valem como ela disse */
    p.ttFeito = true; s.tt++;
    var q = atrapalha().tempo ? "O que te faz bem num dia de pouco tempo?" : "O que te faz mais bem num dia comum?";
    s.atual = { tipo:"tt", k:x.k, q:q, ops:sorteia([{ t:A, lado:0, ponte:true, chave:kA }, { t:B, lado:1, chave:kB }], s.comecou + "tt" + x.k).concat([{ t:"Nenhuma das duas", nenhuma:true }]) };
    if(p.jeito && typeof NOITE_ACENDE !== "undefined" && NOITE_ACENDE && LEIT.tema[p.ids.tema]) s.atual.foto = cap(LEIT.tema[p.ids.tema]);   /* 11/12 · rodada 2 (Augusto 3): a parte 2 com foto também no "jeito" (só texto antes) */
    mec(s, "desempate"); grava(s);
    return mostra(cab(s, q) + (s.atual.foto ? fotoQ(s.atual.foto) : "") + botoes(s.atual.ops.map(function(o){ return o.t; }), "f6kTT")); }
  grava(s); return segue(s);
}
window.f6kTT = function(i, btn){ if(ocupado) return; tq(); var s = ler(), a = s.atual, o = a.ops[i], p = s.pontes[a.k]; marca(btn);
  s.conf = s.conf || {}; s.negou = s.negou || {};
  if(p && p.jeito){ if(!o.nenhuma){ p.jeito.lado = o.lado; p.jeito.conf = true; s.conf["tema:" + p.ids.tema] = 1;
      p.leitura = cap(LEIT.tema[p.ids.tema] || "isso te faz bem") + (briga(tagsPeca("tema", p.ids.tema), (TAGS_JEITO[p.jeito.id] || [])[o.lado] || []) ? "" : ", " + p.jeito.leit[o.lado]) + ".";
      try{ FICHA.escreve(6, { id:"f6:jeito:" + p.jeito.id, tipo:"jeito-do-tema", item:p.jeito.leit[o.lado], rotulo:p.jeito.leit[o.lado], pecas:{}, forca:"forte", extra:{ tema:p.ids.tema, jeito:p.jeito.id, tira_teima:true } }); }catch(x){} } }
  else if(p){ if(o.ponte && o.chave) s.conf[o.chave] = 1;
    else if(!o.nenhuma){ if(o.chave) s.conf[o.chave] = 1;
      /* 11/12 · rodada 2 (Augusto 1): ela escolheu o OUTRO lado (ex.: "Gente querida" no lugar de "Silêncio"): o lado dela entra na ponte
         e pode ser confirmado no fim; antes a escolha dela sumia. Só na Noite (prévia). */
      var ab = o.chave ? o.chave.split(":") : [], troca = typeof NOITE_ACENDE !== "undefined" && NOITE_ACENDE && p.ids && p.ids[ab[0]] != null && LEIT[ab[0]] && LEIT[ab[0]][ab[1]];
      if(troca){ p.ids[ab[0]] = ab[1]; p.id = p.dims.join("+") + ":" + p.dims.map(function(d){ return p.ids[d]; }).join("+"); p.leitura = leitura(p); p.contra = 0; p.rejeitou = 0; p.negada = false; p.ia = null; p.trocou = true; p.provas = { tt:1 }; atualizaGaveta(s); p.ok = passou(p); }
      else contra(s, a.k); } }
  if(p) G().aplica(p.dims.map(function(d){ return { dim:d, h:p.ids[d], f:o.ponte || (p.jeito && !o.nenhuma) || (o.chave && p.ids[d] === o.chave.split(":")[1] && d === o.chave.split(":")[0]) ? 3 : o.nenhuma ? 0.8 : 0.4 }; }), "f6-tira-teima");
  registra(s, { tela:"tira-teima", ponte:p ? p.id : null, escolheu:o.t, nenhuma:!!o.nenhuma });
  atualizaGaveta(s); return volta(s, 350); };

/* Retrato cruzado: junta as duas pontes mais fortes numa leitura só (Sou eu · Quase · Não sou eu) */
function retrato(s){
  if(s.atual && s.atual.tipo === "retrato" && s.atual.frase){ mostra(cab(s, "") + fotoQ(s.atual.frase) + '<p class="f6k-frase">' + e(s.atual.frase) + '</p>' + botoes(["Sou eu","Quase","Não sou eu"], "f6kRetrato")); return; }
  /* 10/12 · S4 · Vicente: o retrato fica como tela final, curto, SÓ com pistas aprovadas no portão */
  atualizaGaveta(s);
  var vv = (s.pontes || []).map(function(p, k){ return { p:p, k:k }; }).filter(function(x){ return passou(x.p); })
    .sort(function(a, b){ return pecasDaPonte(b.p).reduce(function(n, k){ return n + peca(k).forca; }, 0) - pecasDaPonte(a.p).reduce(function(n, k){ return n + peca(k).forca; }, 0) || b.p.placar - a.p.placar; }).slice(0, 2);
  if(!vv.length){ s.retratoResp = "sem"; return segue(s); }
  /* junta as peças das duas pontes sem repetir (ex.: tema igual nas duas) */
  var porPonte = [], vistos = {}; vv.forEach(function(x){ var L = []; x.p.dims.forEach(function(d){ var k = d + ":" + x.p.ids[d]; if(vistos[k]) return; vistos[k] = 1; L.push({ t:LEIT[d][x.p.ids[d]], g:tagsPeca(d, x.p.ids[d]) }); });
    if(x.p.jeito && x.p.jeito.lado != null) L.push({ t:x.p.jeito.leit[x.p.jeito.lado].replace(/^e /, ""), g:(TAGS_JEITO[x.p.jeito.id] || [])[x.p.jeito.lado] || [] }); porPonte.push(L); });
  /* 10/12 · Vicente 6.1: a 1ª pista de cada ponte primeiro (a mais forte antes); no máximo 2 pistas, nunca opostas */
  var cand = [], n = Math.max.apply(null, porPonte.map(function(L){ return L.length; }).concat([0])); for(var i = 0; i < n; i++) porPonte.forEach(function(L){ if(L[i]) cand.push(L[i]); });
  var pecas = duasPistas(cand); if(!pecas.length && cand[0]) pecas = [cand[0].t];
  var frase = cap(pecas.length > 1 ? pecas.slice(0, -1).join(", ") + " e " + pecas[pecas.length - 1] : pecas[0]) + ".";
  if(s.retratoIA && vv.length === 2 && vv.every(function(x){ return s.retratoIA.ids.indexOf(x.p.id) >= 0; }) && !briga(vv[0].p.dims.reduce(function(L, d){ return L.concat(tagsPeca(d, vv[0].p.ids[d])); }, []), vv[1].p.dims.reduce(function(L, d){ return L.concat(tagsPeca(d, vv[1].p.ids[d])); }, []))) frase = s.retratoIA.frase;
  marcaVistas(s, [frase]); mec(s, "retrato");   /* 09/12 · Bloco 1: o retrato sempre aparece */
  s.atual = { tipo:"retrato", ks:vv.map(function(x){ return x.k; }), frase:frase }; grava(s);
  mostra(cab(s, "") + fotoQ(frase) + '<p class="f6k-frase">' + e(frase) + '</p>' + botoes(["Sou eu","Quase","Não sou eu"], "f6kRetrato")); }
/* 11/12 · Augusto 2: toda pergunta com foto (o retrato e o "Sou eu" ganham a foto do tema da frase) */
/* 11/12 19h15 · Sala 33 (rejogo, item 3): a parte 2 da F6 sempre com foto (retrato e "Tira o que não for você"). Cada leitura tem a sua foto;
   sem tema reconhecido, uma foto calma (nunca tela só de texto). */
var FOTO_LEIT = [[/gente querida|quem você ama|alguém querido|vem dividid/i,"regua-companhia-com-alguem-que-voce-ama.png"],[/cuidar|cuida de/i,"tesouro-cozinhar-para-quem-eu-gosto.png"],
  [/sabor/i,"regua-comer-uma-fruta-docinha.png"],[/cheiro/i,"cheiro-roupa-limpa.png"],[/\bsom\b/i,"ouvir-passarinhos-de-manha.png"],[/toque/i,"pele-maos-dadas.png"],[/olhos/i,"olhar-flores-coloridas.png"],
  [/sentidos/i,"olhar-flores-coloridas.png"],[/movimento|agito/i,"regua-dancar-sozinha-na-sala.png"],[/desligar|ritmo mais lento|calma/i,"regua-balancar-na-rede.png"],[/novo te acende|desafio/i,"movimento-subir-uma-trilha.png"],
  [/agrado/i,"regua-pao-quentinho-com-manteiga.png"],[/apressa|seu jeito|de sempre/i,"regua-arrumar-a-casa-do-meu-jeito.png"]];
/* 12/12 · erro 10.2 (Vicente, Bento): a mesma foto servia para pistas diferentes ("Cuidar" e "Silêncio" com a mulher na varanda) e "Verde e água"
   era uma mulher no calçadão. Agora cada pista (a pílula) tem a SUA foto; só o que não for pista usa o assunto da frase. */
var FOTO_PISTA = { "Silêncio":"tesouro-um-momento-de-silencio-so-meu.png", "Verde e água":"olhar-cachoeira.png", "Ar livre":"tesouro-caminhar-ao-ar-livre.png",
  "Gente querida":"regua-companhia-com-alguem-que-voce-ama.png", "Família":"regua-almoco-de-domingo-com-a-familia-toda.png", "Amigas":"regua-rir-muito-com-as-amigas.png",
  "Alegria":"corpo-coracao-acelerado-de-alegria.png", "Lembranças":"regua-estado-com-uma-lembranca-boa-junto.png", "Cuidar":"tesouro-cozinhar-para-quem-eu-gosto.png",
  "Sabor":"regua-comer-uma-fruta-docinha.png", "Música":"ouvir-roda-de-samba.png", "Dança":"tesouro-dancar-em-casa-do-meu-jeito.png", "Descanso":"corpo-deitar-na-rede.png" };
function fotoArq(t){ t = String(t || ""); var pp = window.NOITE_PILULA ? NOITE_PILULA(t) : null; if(pp && FOTO_PISTA[pp]) return FOTO_PISTA[pp];
  var f = window.NOITE_FOTO_TEMA ? NOITE_FOTO_TEMA(t) : null; if(f) return f;
  for(var i = 0; i < FOTO_LEIT.length; i++){ if(FOTO_LEIT[i][0].test(t)) return FOTO_LEIT[i][1]; } return "corpo-respirar-fundo.png"; }
function fotoQ(t){ if(!(typeof NOITE_ACENDE !== "undefined" && NOITE_ACENDE && window.NOITE_FOTO_SRC)) return ""; return '<div class="f6k-fotoq"><img src="' + NOITE_FOTO_SRC(fotoArq(t)) + '" alt=""></div>'; }
window.f6kRetrato = function(i, btn){ if(ocupado) return; tq(); var s = ler(), a = s.atual; marca(btn);
  a.ks.forEach(function(k){ var p = s.pontes[k]; if(i === 0) prova(s, k, "retrato"); if(i === 2) contra(s, k);
    G().aplica(p.dims.map(function(d){ return { dim:d, h:p.ids[d], f:i === 0 ? 3 : i === 1 ? 1.3 : 0.4 }; }), "f6-retrato"); });
  s.retratoResp = ["sim","quase","nao"][i];
  if(i === 1 && typeof NOITE_ACENDE !== "undefined" && NOITE_ACENDE) a.ks.forEach(function(k){ var p = s.pontes[k]; if(p && !p.dela){ p.quase = true; p.ok = false; } });
  registra(s, { tela:"retrato", resposta:s.retratoResp });
  if(i === 2){ s.reperguntar = true; a.ks.forEach(function(k){ var p = s.pontes[k]; if(p && !p.dela){ p.negada = true; p.ok = false; } }); grava(s); corrigiu(); return segue(s, 1600); }   /* 10/12 · item 1: "Não sou eu" vale: essas pontes não fecham a fase */   /* 10/12 · S4 · G2.5: depois de uma correção dela */
  segue(s, 350); };
/* 10/12 · S4 · G2.5 (Vicente): depois de uma correção dela, a Brisa diz isto (1,5 s) */
function corrigiu(){ try{ var b = document.querySelector("#palco .f6k-ops") || document.querySelector("#palco"); if(!b) return; var p = document.createElement("p"); p.className = "f6k-frase"; p.setAttribute("aria-live", "polite"); p.textContent = "Anotado. Agora eu te conheço melhor."; b.parentNode.insertBefore(p, b.nextSibling); }catch(x){} }

/* O retrato que ela ajusta: as pontes vivas como cartões; ela tira o que não for ela (a correção dela vence) */
function ajusta(s){
  /* 10/12 · S4 · G2: só aparece se ela NÃO disse "Sou eu" no retrato; mostra só o que passou no portão, para ela tirar o que não for ela */
  if(!s.ajustando && (s.retratoResp === "sim" || s.retratoResp === "sem" || !s.retratoResp)) return segue(s);
  var L = (s.pontes || []).map(function(p, k){ return { p:p, k:k }; }).filter(function(x){ return x.p.fora || x.p.dela || x.p.quase || passou(x.p); });
  if(!L.length || (!s.ajustando && L.every(function(x){ return x.p.dela || x.p.fora; }))) return segue(s);
  if(!s.ajustando) mec(s, "ajusta");
  s.ajustando = true; grava(s);
  /* 11/12 · Daniel ("repetido"): dois cartões começavam com a mesma frase ("As lembranças são o seu lugar seguro, …").
     A parte igual aparece só no 1º; os seguintes mostram só o que muda ("E também …"). */
  var ja = {};
  function semRepetir(t){ t = String(t || ""); var i = t.indexOf(", "); if(i < 0) return t; var ini = t.slice(0, i), resto = t.slice(i + 2);
    if(!ja[ini]){ ja[ini] = 1; return t; } return "E também " + resto.replace(/^e\s+/i, ""); }
  mostra(cab(s, "O seu retrato") + '<p class="sub">Tira o que não for você.</p>' +
    L.map(function(x){ var p = x.p; return '<div class="f6k-card' + (p.dela ? ' ok' : '') + (p.fora ? ' fora' : '') + '">' + fotoQ(p.leitura) + '<p>' + e(semRepetir(p.leitura)) + '</p>' +
      (p.dela ? '<p style="color:#7ddb8b;margin:0">Combinado.</p>' : p.fora ? '<p style="margin:0">Anotado. Agora eu te conheço melhor.</p>' :
      '<div class="lin"><button class="s" type="button" onclick="f6kCard(' + x.k + ',\'ok\')">É isso</button><button type="button" onclick="f6kCard(' + x.k + ',\'tira\')">Tirar</button></div>') + '</div>'; }).join("") +
    '<button class="btn" type="button" onclick="f6kPronto()">Pronto</button>'); }
window.f6kCard = function(k, acao){ tq(); var s = ler(), p = s.pontes[k];
  if(acao === "ok"){ p.dela = true; G().aplica(p.dims.map(function(d){ return { dim:d, h:p.ids[d], f:2 }; }), "f6-ajusta"); }
  else { p.fora = true; G().aplica(p.dims.map(function(d){ return { dim:d, h:p.ids[d], f:0.3 }; }), "f6-ajusta");
    try{ FICHA.nao(6, { id:"f6:nao:ponte:" + p.id, tipo:"ponte-tirada", itens:[p.id], rotulos:[p.leitura], forca:"forte" }); }catch(x){} }
  p.ok = passou(p); grava(s); ajusta(s); };
window.f6kPronto = function(){ tq(); segue(ler()); };

/* Final de pico: fecha com a ponte mais forte; depois, a Chave ("Você chegou.") */
function forcaPonte(p){ return typeof NOITE_ACENDE !== "undefined" && NOITE_ACENDE ? pecasDaPonte(p).reduce(function(n, k){ return n + (peca(k).forca || 0); }, 0) : 0; }
function pico(s){
  /* 10/12 · correções do time, item 1: só fecha com o que passou e ela não negou; se nada ficou forte, a Brisa diz a verdade
     ("Ainda estou te conhecendo") e a pergunta volta outro dia. Nunca "Agora eu sei o que te faz bem" com nada na mão. */
  var tocou = function(p){ return p.dela || (p.provas && (p.provas.cena || p.provas.anti || p.provas.retrato)) || (p.jeito && p.jeito.conf) || pecasDaPonte(p).some(function(k){ return (s.conf || {})[k]; }); };
  var conf = confirmadas(s).filter(function(p){ return (!p.negada || p.dela) && (!PREVIA || tocou(p)); })   /* 11/12 · erro F6: o fecho usa só o que ela tocou */.sort(function(a, b){ return (b.dela ? 1 : 0) - (a.dela ? 1 : 0) || forcaPonte(b) - forcaPonte(a) || nProvas(b) - nProvas(a) || b.placar - a.placar; });   /* 11/12 · rodada 2: o sinal mais repetido dela vem primeiro */
  var forte = conf[0] || null;
  if(!conf.length){ s.reperguntar = true; try{ localStorage.setItem("7e_f6_reperguntar", JSON.stringify({ em:Date.now() })); }catch(x){} }
  try{ localStorage.setItem("7e_fase6", JSON.stringify({ v:4, fim:Date.now(), ak:true, pontes:conf.length })); }catch(x){}
  s.fim = s.fim || Date.now(); mec(s, "pico"); grava(s);
  var nova = conf.filter(function(p){ return (p.ia && p.ia.fecho) || !vistas(s)[p.leitura]; })[0] || conf[0];
  var fim = nova ? (nova.ia && nova.ia.fecho ? nova.ia.fecho : nova.leitura) : "";
  var dez = ""; try{ var sc10 = window.F7_SUCO ? window.F7_SUCO().seu_10 : null; if(sc10 && sc10.o_que) dez = sc10.o_que; }catch(x){}
  var falaFim = conf.length ? "Agora eu sei o que te faz bem. Vamos começar?" : (dez ? "Ainda estou te conhecendo. Por enquanto, eu fico com o seu 10: " + e(String(dez).toLowerCase()) + ". Outro dia eu te pergunto de outro jeito." : "Ainda estou te conhecendo. Outro dia eu te pergunto de outro jeito.");
  /* 10/12 · hackathon F6 (prévia): o fecho diz o que ela ganhou ("Confirmei N coisas sobre você") e mostra o que eu guardo, em frases curtas;
     se ela tirou tudo, o "não" dela vence: "Ainda não acertei, vamos com calma amanhã". O botão diz para onde vai. */
  if(PREVIA){ try{ window.FICHA && FICHA.marcaFase(6); }catch(x){} try{ LIB.terminou(6); }catch(x){}   /* a carta do fim da Fase 6 vem por cima deste fecho, com "Seguir para a Fase 7" */
    /* 11/12 18h45 · Sala 33 (rejogo2, item 12): frase de DUAS partes ("…, e fica ainda melhor com alguém querido do lado") era cortada na vírgula
       e a parte da gente querida sumia. Agora as duas partes ficam (a 2ª vira "E também…"). */
    var guardo = []; conf.slice(0, 3).forEach(function(p){ partes(p.leitura).forEach(function(t){ if(t && guardo.indexOf(t) < 0) guardo.push(t); }); });
    var jaIni = {}; guardo = guardo.map(function(t){ var i = t.indexOf(", "); if(i < 0) return t; var ini = t.slice(0, i);   /* a parte igual aparece só uma vez */
      if(!jaIni[ini]){ jaIni[ini] = 1; return t; } var r = t.slice(i + 2).replace(/^e\s+/i, ""); return "E também " + r; });
    /* 11/12 · rodada 2: o que ELA escolheu no tira-teima (ex.: "Gente querida") vale, mesmo se o retrato juntou demais e ela disse "Quase" */
    if(typeof NOITE_ACENDE !== "undefined" && NOITE_ACENDE) Object.keys(s.conf || {}).forEach(function(k){ var a = k.split(":"); if(a[0] !== "tema" || peca(k).nao || !(LEIT.tema[a[1]])) return;
      if(guardo.some(function(t){ return t.toLowerCase().indexOf(String(LEIT.tema[a[1]]).split(" ").slice(1, 3).join(" ")) >= 0; })) return;
      var c = curta(cap(LEIT.tema[a[1]]) + "."); if(guardo.length < 3 && c && guardo.indexOf(c) < 0) guardo.unshift(c); });
    if(!NOITE6()) (s.rival || []).forEach(function(t){ var c = curta(t); if(guardo.length < 3 && c && guardo.indexOf(c) < 0) guardo.push(c); });   /* o lado que ELA escolheu no "Qual dessas é você?" */
    /* 11/12 19h10 · Sala 33 (teste de verdade da Cida): o fecho dizia "Confirmei 6 coisas", repetia "Gente querida" e punha o sabor na frente.
       Agora: uma ideia aparece uma vez só (a mesma pílula conta uma vez), o sinal mais repetido dela (gente querida) vem primeiro, no máximo 3. */
    if(NOITE6()){ var pil = function(t){ return window.NOITE_PILULA ? NOITE_PILULA(String(t).replace(/^E também /, "")) : t; }, visto = {}, gq = [], resto = [];
      guardo.forEach(function(t){ var k = pil(t); if(visto[k]) return; visto[k] = 1; (R_QUERIDO.test(t) || /gente querida|vem dividid/i.test(t) ? gq : resto).push(t.replace(/^E também (.)/, function(_, c){ return c.toUpperCase(); })); });
      /* 12/12 · erro 10.1 (Samuel, Rita): no caminho "Sou eu" o lado que ELA escolheu na parte 1 (silêncio / verde e água) sumia, porque a lista
         já estava cheia com as 2 partes da frase de gente querida. Agora o que ela escolheu entra depois de juntar as repetidas, logo após a 1ª. */
      var dela = []; (s.rival || []).forEach(function(t){ var c = curta(t), k = pil(c); if(c && !visto[k]){ visto[k] = 1; dela.push(c); } });
      guardo = gq.concat(resto); guardo = guardo.slice(0, 1).concat(dela, guardo.slice(1)).slice(0, 3); }
    var n = guardo.length;
    /* 12/12 · Sala 33 · erro22: guarda as frases que o fim da F6 mostrou, para a abertura da F7 nunca repetir nenhuma delas */
    try{ localStorage.setItem("7e_f6_fim", JSON.stringify({ em:Date.now(), frases:guardo.map(function(t){ return String(t).replace(/^E também /, ""); }) })); }catch(x){}
    falaFim = n ? (n === 1 ? "Confirmei 1 coisa sobre você." : "Confirmei " + n + " coisas sobre você.") : "Ainda não acertei. Vamos com calma amanhã.";
    if(!n && dez) falaFim += " Por enquanto, eu fico com o seu 10: " + e(String(dez).toLowerCase()) + ".";
    return mostra('<div class="rot">Fase 6 completa</div><h2>' + e(falaFim) + '</h2>' +
      (guardo.length && typeof NOITE_ACENDE !== "undefined" && NOITE_ACENDE && window.NOITE_FOTO_TEMA ? leque(guardo) :
      guardo.length ? '<div class="f6k-guardo"><p class="sub">O que eu guardo sobre você:</p><ul>' + guardo.map(function(t){ return '<li>' + e(t) + '</li>'; }).join("") + '</ul></div>' : '') +
      (window.plantaFestaHTML ? (function(){ try{ return plantaFestaHTML(6); }catch(x){ return ""; } })() : "") +
      '<button class="btn" type="button" onclick="f6kChave()">Seguir para a Fase 7 →</button>' + painelIA6(s),
      function(){ try{ vibra([10,40,10]); if(typeof somVitoria === "function") somVitoria(); }catch(x){} }); }
  try{ localStorage.setItem("7e_f6_fim", JSON.stringify({ em:Date.now(), frases:fim ? [fim] : [] })); }catch(x){}   /* 12/12 · erro22 */
  mostra('<div class="rot">Fase 6 completa</div>' + (fim ? '<p class="f6k-pico">' + e(fim) + '</p>' : '') +
    brisa(falaFim) + (window.plantaFestaHTML ? (function(){ try{ return plantaFestaHTML(6); }catch(x){ return ""; } })() : "") +
    '<button class="btn" type="button" onclick="f6kChave()">Vamos</button>' + painelIA6(s),
    function(){ try{ vibra([10,40,10]); if(typeof somVitoria === "function") somVitoria(); }catch(x){} });
}
/* 11/12 · Augusto 4 (Samuel: no máximo 3 fotos e 1 frase): "Confirmei 3 coisas sobre você" com as fotos dela em leque, a frase dela entre aspas e "Isso vai para o seu baú." */
var LEQUE_EXTRA = { "Só seu":"tesouro-um-momento-de-silencio-so-meu.png", "Gente querida":"regua-companhia-com-alguem-que-voce-ama.png", "Família":"regua-almoco-de-domingo-com-a-familia-toda.png", "Descanso":"corpo-cochilo-da-tarde.png", "Movimento":"regua-dancar-sozinha-na-sala.png", "Som":"ouvir-passarinhos-de-manha.png", "Novidade":"teste-trilha-num-lugar-desconhecido.jpg", "Casa":"tesouro-novela-ou-serie-no-sofa.png" };
function fotoLivre(t, usadas){ var resto = String(t || "").replace(/^E também /i, ""), f = null, p = null;   /* a foto da 1ª ideia da frase; se já foi usada, a da ideia seguinte */
  for(var g = 0; g < 4 && resto; g++){ p = NOITE_PILULA(resto); f = FOTO_PISTA[p] || NOITE_FOTO_TEMA(resto); if(!f || usadas[f]) f = LEQUE_EXTRA[p] || null; if(f && !usadas[f]) return { f:f, p:p };
    var i = resto.search(/,\s|\se\s/); resto = i > 0 ? resto.slice(i + 2).replace(/^e\s+/, "") : ""; }
  return null; }
window.F6_LEQUE = function(g){ return leque(g); };   /* para conferir na prévia */
function leque(guardo){ var usadas = {}, F = guardo.slice(0, 3).map(function(t){ var x = fotoLivre(t, usadas);
    /* 11/12 · rejogo item 4: "Confirmei 2 coisas" e mostrava 1 (a 2ª não achava foto). Agora cada coisa confirmada aparece: sem foto do tema, usa uma das fotos da Brisa ainda não usada, com o nome da coisa */
    if(!x){ var pl = (window.NOITE_PILULA && NOITE_PILULA(t)) || cap(String(t).replace(/^E também /i, "").split(/[,.]/)[0].split(/\s+/).slice(0, 3).join(" ")), f2 = LEQUE_EXTRA[pl] || Object.keys(LEQUE_EXTRA).map(function(k){ return LEQUE_EXTRA[k]; }).filter(function(f){ return !usadas[f]; })[0];
      x = f2 ? { f:f2, p:pl } : null; }
    if(!x) return null; usadas[x.f] = 1; return x; }).filter(Boolean);
  var fr = String(guardo[0] || "").replace(/^E também /, "");
  return (F.length ? '<div class="f6k-leque n' + F.length + '">' + F.map(function(x){ return '<figure><img src="' + NOITE_FOTO_SRC(x.f) + '" alt=""><span>' + e(x.p) + '</span></figure>'; }).join("") + '</div>' : '') +
    '<p class="f6k-aspas">“' + e(fr.replace(/[.!…\s]+$/, "")) + '”</p><p class="f6k-bau">Isso vai para o seu baú.</p>'; }
/* 10/12 · hackathon F6: frase curta, sem cortar no meio (até o 1º ponto, no máximo ~14 palavras inteiras) */
function partes(t){ t = String(t || "").trim(); if(!t) return []; var a = t.split(/(?<=[.!?])\s+/)[0];
  if(a.split(/\s+/).length <= 16) return [curta(a)]; var i = a.indexOf(", "); if(i < 0) return [curta(a)];
  if(!/^e\s/i.test(a.slice(i + 2))) return [curta(a)];   /* só separa as frases de 2 partes do banco (", e …"); frase da IA com "mas" fica inteira */
  var c1 = a.slice(0, i), c2 = a.slice(i + 2).replace(/^e\s+/i, "").replace(/[.!?]*$/, "");
  if(c1.split(/\s+/).length < 4 || c2.split(/\s+/).length < 3) return [curta(a)];
  return [cap(c1) + ".", "E também " + c2 + "."]; }
function curta(t){ t = String(t || "").trim(); if(!t) return ""; var a = t.split(/(?<=[.!?])\s+/)[0], w = a.split(/\s+/);
  if(w.length > 16){ var c = a.split(/[,;:]\s+/)[0]; if(c.split(/\s+/).length >= 4 && c.split(/\s+/).length <= 16) a = c; }
  return a.replace(/[,;:]$/, "").replace(/([^.!?])$/, "$1."); }
window.f6kChave = function(){ tq();
  try{ window.FICHA && FICHA.marcaFase(6); }catch(x){} try{ LIB.terminou(6); }catch(x){}
  if(typeof window.f7Chave === "function") return window.f7Chave();
  if(typeof window.jfAbre === "function") return window.jfAbre(7); };
/* só na prévia: o que foi para a IA e o que voltou */
function painelIA6(s){ var ia = s.ia; if(!ia) return '<p class="sub" style="margin-top:14px">IA: não foi pedida (Fase 6 começou antes desta versão).</p>';
  var r = ia.r || {}, ok = r.status === "ok";
  return '<details style="margin-top:16px;text-align:left"><summary style="font-size:18px;min-height:56px;display:flex;align-items:center">O que foi para a IA (só na prévia)</summary>' +
    '<p style="font-size:18px">' + (ok ? "A IA escreveu as pontes (" + e(r.modelo || "") + ", " + Math.round((r.ms || ia.ms || 0) / 1000) + " s, US$ " + e(r.custo_usd) + ")." : "A IA não respondeu (" + e(r.motivo || "?") + "): usei o banco.") + '</p>' +
    '<pre style="white-space:pre-wrap;font-size:15px;background:#101a3a;padding:10px;border-radius:12px">' + e(JSON.stringify({ suco:ia.suco, candidatas:(ia.cands || []).map(function(c){ return c.c; }) }, null, 1)) + '</pre>' +
    (ok ? '<pre style="white-space:pre-wrap;font-size:15px;background:#101a3a;padding:10px;border-radius:12px">' + e(JSON.stringify({ pontes:r.pontes, retrato:r.retrato, jogadas:r.jogadas }, null, 1)) + '</pre>' : '') + '</details>'; }
window.F6_PONTES = function(){ return resumoPontes(ler()); };

/* a entrada da Fase 6 na prévia */
window.f6Validacao = function(){
  noFim(); try{ localStorage.setItem("7e_fase3_ativa", "1"); }catch(x){}
  if(!window.GC){ return; }
  var s = ler(), velho = null; try{ velho = JSON.parse(localStorage.getItem("7e_fase6") || "null"); }catch(x){}
  if(s && !velho && s.fim){ s = null; }
  if(s && !s.pontes && !s.ia && !s.fim){ pedeIA6(); return window.f6kComeca(); }   /* voltou antes de começar: pede à IA e espera */
  if(!s){ s = novo(); grava(s); pedeIA6();
    topo(); return mostra('<div class="rot">Fase 6</div>' + brisa("Agora eu confiro com você o que percebi até aqui. Uns 3 minutos, em duas partes curtas, e dá para pausar quando quiser.") +
      '<h2>Vamos conferir juntas?</h2><p class="sub">Não tem resposta certa. É só escolher o que tem mais a ver com você hoje.</p>' +
      '<button class="btn" type="button" onclick="f6kComeca()">Começar</button>'); }
  passo();
};
/* 08/12 · pendência fase6-pistas-jogos-sim-nao-0612: as pistas FORTES dos jogos da Fase 2 viram perguntas de sim/não,
   feitas logo no começo (enquanto a IA prepara as pontes). "Sim" confirma a pista; "Não" vai para "Os nãos". No máximo 3. */
var JOGO_PERG = { bolhinhas:"Mexer com as mãos, sem pressa, como estourar plástico bolha, te faz bem?",
  mandala:"Você costuma reparar nos detalhes que quase ninguém vê?",
  bichos:"Você gosta de procurar coisas escondidas, como no jogo dos sete erros?" };
var JOGO_ROT = { bolhinhas:"Mexer com as mãos, sem pressa", mandala:"Reparar nos detalhes", bichos:"Procurar coisas escondidas" };
function pistasJogo(){ var F = window.FICHA; if(!F) return [];
  var j = []; try{ j = F.le(6).jogo || []; }catch(x){}
  var temTex = j.some(function(p){ return p.tipo === "preferencia-no-jogo" && p.forca === "forte" && /^Toque /.test(p.rotulo || ""); });
  return j.filter(function(p){ if(p.forca !== "forte" || !p.rotulo || p.confirmada || p.recusada) return false;
    if(p.tipo === "preferencia-no-jogo") return true;
    if(p.tipo === "jogo-da-paola"){ var ch = (p.extra || {}).jogo; return !!JOGO_PERG[ch] || (ch === "texturas" && !temTex && (p.extra || {}).mostrou); }
    return false; }).map(function(p){ var ch = (p.extra || {}).jogo, r = p.tipo === "jogo-da-paola" ? (ch === "texturas" ? p.extra.mostrou : JOGO_ROT[ch]) : p.rotulo;
      var q = p.tipo === "jogo-da-paola" && JOGO_PERG[ch] ? JOGO_PERG[ch] : "Você gosta de " + r.charAt(0).toLowerCase() + r.slice(1) + "?";
      return { id:p.id, q:q, rotulo:r, pecas:p.pecas }; }).slice(0, 3); }
function perguntaJogo(s){ s.jogoPerg = s.jogoPerg || {}; var fila = pistasJogo().filter(function(p){ return !s.jogoPerg[p.id]; });
  if(!fila.length || Object.keys(s.jogoPerg).length >= 1) return false;   /* 10/12 · S4 · G2: no máximo 1 (antes 3), para a fase caber em ~9 telas */
  var p = fila[0], n = Object.keys(s.jogoPerg).length + 1; topo();
  mostra('<div class="rot">Fase 6 · antes de começar</div>' + (n === 1 ? brisa("Enquanto eu junto tudo, me conta uma coisa rápida.") : '') +
    '<h2>' + e(p.q) + '</h2>' +
    '<div class="f6k-sn"><button class="btn" type="button" data-r="sim">Sim</button><button class="btn sec" type="button" data-r="nao">Não</button></div>',
    function(c){ c.querySelectorAll(".f6k-sn button").forEach(function(b){ b.onclick = function(){ tq(); respondeJogo(p, b.dataset.r); }; }); });
  return true; }
function respondeJogo(p, r){ var s = ler(); if(!s) return passo(); s.jogoPerg = s.jogoPerg || {}; s.jogoPerg[p.id] = r; s.log = s.log || []; s.log.push({ jogo:p.id, r:r }); grava(s);
  try{ var I = FICHA._interno, f = I.carrega(), x = (f.gavetas.jogo || []).find(function(q){ return q.id === p.id; });
    if(x){ if(r === "sim"){ x.confirmada = I.hoje(); x.forca = "forte"; } else { x.forca = "fraca"; x.recusada = I.hoje(); } I.salva(); }
    if(r === "nao") FICHA.nao(6, { id:"f6:nao:" + p.id, tipo:"pista-do-jogo-recusada", itens:[p.rotulo], rotulos:[p.rotulo], pecas:p.pecas }); }catch(x){}
  window.f6kComeca(true); }
window.f6kComeca = function(semToque){ if(!semToque) tq(); var s = ler();
  if(s && !s.pontes && perguntaJogo(s)) return;
  if(!s || s.pontes || s.ia || !pedido6) return passo();
  /* 10/12 · S4 · trava 5 (novos): antes eram até 30 s parados em "Só um instante…". Agora no máximo 10 s, com a tela mudando;
     se a IA não chegar, segue com o banco do celular (a resposta da IA, se vier depois, não muda nada no meio). */
  mostra((PREVIA ? '<p class="sub" style="margin-top:28vh">Só um instante…</p>' : '<div class="rot">Fase 6</div>' + brisa("Estou juntando tudo o que você me mostrou nas outras fases. Só um instante…")) + '<div class="f6k-esp" aria-hidden="true"><i></i><i></i><i></i></div><p class="sub" id="f6kesp" aria-live="polite"></p>');
  var resta = Math.max(1500, IA6_ESPERA - (Date.now() - pedido6em)), feito = false;
  setTimeout(function(){ var el = document.getElementById("f6kesp"); if(el && !feito) el.textContent = "Separando o que mais combina com você…"; }, 3000);
  setTimeout(function(){ var el = document.getElementById("f6kesp"); if(el && !feito) el.textContent = "Lendo o que você escolheu em cada fase…"; }, 7000);
  setTimeout(function(){ var el = document.getElementById("f6kesp"); if(el && !feito) el.textContent = "Quase pronto."; }, 13000);
  function vai(){ if(feito) return; feito = true; passo(); }
  pedido6.then(vai); setTimeout(vai, resta); };
})();
