/* =====================================================================
   7entidos · CORINGAS 1 A 5 · SÓ NA PRÉVIA (12/12, Sala 33, bloco4_coringas; mecânicas aprovadas pelo Daniel às 13h31)
   Liga com window.NOVA_F6 (index.html). Fora da prévia este arquivo nem é carregado (index.html: if(window.NOVA_F6) document.write).

   Cada Coringa dura ~1 min, no FIM da sua fase (entre o fecho da fase e a abertura da próxima), só toque:
     C1 Melhor e pior   (depois da F1 · gostos e temas)  4 fotos: ♥ na que mais quer, ✕ na que menos (best-worst, Louviere)
     C2 Brinca mais?    (depois da F2 · sentidos)        "Quer mais uma?" com 3 portas livres + "Agora não" (livre escolha, Deci 1971)
     C3 Qual pesa mais? (depois da F3 · régua)           pares de cenas + trio de conferência A>B>C (Thurstone 1927)
     C4 Escolha entre 3 (depois da F4 · motivo)          3 legendas de mesmo apelo sobre uma cena dela, ♥ e ✕ (escolha forçada)
     C5 E se…           (depois da F5 · jeito)           situação nova com foto + 3 botões (julgamento situacional, Motowidlo 1990)
   O AKINATOR escolhe cada jogada: as hipóteses (pistas) vêm do pacote da fase (window.PACOTE_CORINGA, em fase6-nova.js)
   SOMADAS ao que os Coringas anteriores já viram a favor. Primeiro as pistas em dúvida (nota 6 a 8), depois as fortes.
   Regras: mín. 3 e máx. 6 jogadas por Coringa; cada hipótese 2 jogadas ou mais (empate 1×1 ganha uma 3ª); tempo de resposta
   guardado; nunca diz "confirmei". Se qualquer coisa falhar, o Coringa fecha e a fase seguinte abre normalmente.

   O QUE GUARDA (só no celular):
     "7e_coringa_c<n>"   = { v, n, nome, metodo, comecou, fim, ms, pulou, parou, alvos, hipoteses:[{ hipotese, base, de, jogadas,
                             a_favor, contra, neutras, resultado ✓/✗/?, nota, ms_medio }], jogadas:[{ i, hipotese, metodo, resultado, ms, escolha, opcoes, … }] }
     "7e_pacote_f<n>"    = o pacote que a Fase 6 e o Coringa Rei já leem (fase6-nova.js), agora com coringa "C<n>":
                             as pistas testadas trocam a nota pela do Coringa e levam origem { fase:n, jogo:"Coringa n · Nome", coringa:"C<n>" }.
     "7e_pacote_f<n>_bruto" ganha .coringa (as jogadas cruas), só para consulta em caso de dúvida.
   Nota que vai para o pacote: ✓ (2 a favor ou mais, nenhum contra) = 9 (8 se lenta) · ✓ com 1 contra = 7 · 1 a favor só = 7
     · ? = 6 (se a fase já apontava) · ✗ = 3 (2 ou mais contra = 2). O Rei lê ≥8 forte, 6-7 fraca, ≤3 contra.
   ===================================================================== */
(function(){
if(!window.NOVA_F6) return;
var PASTA = (typeof NO_SITE !== "undefined" && NO_SITE) ? "/app/" : "";
var LEVE = !/[?&]publico/.test(location.search);
var V = 1, MIN = 3, MAX = 4;   /* 13/12 · Sala 33 B (Teste dos oito: Coringa repetido): máx. 6 → 4 jogadas, dentro da faixa 3-6 aprovada */
var NOME = ["", "Melhor e pior", "Brinca mais?", "Qual pesa mais?", "Escolha entre 3", "E se…"];
var METODO = ["", "best-worst (Louviere): ♥ na que mais quer e ✕ na que menos, entre 4 fotos novas",
  "livre escolha (Deci 1971): 3 portas de sentido, pode parar quando quiser; tempo que fica conta",
  "comparação em pares (Thurstone 1927) com trio de conferência A>B>C",
  "escolha forçada entre 3 frases de motivo de mesmo apelo (♥ e ✕)",
  "julgamento situacional (Motowidlo 1990): situação nova e 3 saídas"];
var BRISA = ["",
  "Um jogo rápido antes da Fase 2. É só tocar.",
  "Antes da Fase 3: sobrou um tempinho? Tem mais uma brincadeira, se você quiser.",
  "Antes da Fase 4, um jogo rápido: dois sábados de cada vez. Qual vale mais?",
  "Antes da Fase 5, um jogo rápido: escolha a legenda que mais combina com você.",
  "Antes da Fase 6, um jogo rápido: e se fosse assim? Toque no que você faria."];   /* 13/12 · Sala 33 B: a Brisa diz antes de qual fase vem o jogo (ela tocava em "Seguir para a Fase 5" e caía num Coringa sem aviso) */

function js(k){ try{ return JSON.parse(localStorage.getItem(k) || "null"); }catch(x){ return null; } }
function poe(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(x){} }
function e(t){ return String(t == null ? "" : t).replace(/[&<>"]/g, function(c){ return { "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[c]; }); }
function tq(){ try{ click(); }catch(x){} }
function vb(p){ try{ vibra(p); }catch(x){} }
function embaralha(L){ L = L.slice(); for(var i = L.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = L[i]; L[i] = L[j]; L[j] = t; } return L; }
function uniq(L){ return L.filter(function(x, i){ return L.indexOf(x) === i; }); }

/* as hipóteses e os opostos vêm da nova Fase 6 (fase6-nova.js); cópia mínima se faltar */
var F6 = window.F6_NOVA || {};
var HIP = F6.hip || {};
var OPOSTO = F6.oposto || { silencio:["agito"], calma:["agito"], agito:["silencio","calma"], sozinha:["gente"], gente:["sozinha"], planejar:["deixar"], deixar:["planejar"] };

/* ---------- as fotos reservadas para os Coringas (app/fotos-canva/nova-f6/f6n-01..38-coringa-NN; na prévia, a leve em leve/*.webp) ----------
   t = legenda curta (até 4 palavras) · h = as pistas que a foto mostra. A 34 (violão na praça: o músico é um homem em destaque) e a 36 (fachada de teatro, com homens) ficam de fora. */
var FT = {
  "01":{ t:"Pôr do sol no mar",        h:["mar","sozinha","visao","calma"] },
  "02":{ t:"Café na varanda",          h:["paladar","olfato","calma"] },
  "03":{ t:"Colher da horta",          h:["natureza","cuidar","tato"] },
  "04":{ t:"Noite na rua com amiga",   h:["gente","companhia","agito"] },
  "05":{ t:"Roda de samba",            h:["musica","agito","gente","audicao"] },
  "06":{ t:"Rede e leitura",           h:["calma","aprender","sozinha","silencio"] },
  "07":{ t:"Dançar com as amigas",     h:["movimento","agito","gente"] },
  "08":{ t:"Bolo saindo do forno",     h:["paladar","olfato","cuidar"] },
  "09":{ t:"Cachoeira no verde",       h:["natureza","novidade","viagem","visao"] },
  "10":{ t:"Brincar com uma criança querida",   /* 21/12 · Vera (Sala 33, item 1): não supor que ela tem neta */ h:["familia","companhia","cuidar"] },
  "11":{ t:"Feira de frutas",          h:["paladar","visao","gente"] },
  "12":{ t:"Museu de arte",            h:["visao","aprender","novidade"] },
  "13":{ t:"Entrar no mar",            h:["mar","tato","movimento"] },
  "14":{ t:"Crochê sem pressa",        h:["criar","calma","tato"] },
  "15":{ t:"Piquenique com amiga",     h:["companhia","natureza","paladar"] },
  "16":{ t:"Céu de estrelas",          h:["visao","silencio","natureza"] },
  "17":{ t:"Trilha na mata",           h:["movimento","natureza","novidade"] },
  "18":{ t:"Almoço com as amigas",     h:["gente","paladar","companhia"] },
  "19":{ t:"Andar na beira do mar",    h:["mar","sozinha","movimento","calma"] },
  "20":{ t:"Feira na rua",             h:["gente","novidade","visao"] },
  "21":{ t:"Cinema com pipoca",        h:["visao","audicao","paladar"] },
  "22":{ t:"Show ao ar livre",         h:["agito","musica","gente","audicao"] },
  "23":{ t:"Cozinhar para a casa",     h:["paladar","cuidar","familia"] },
  "24":{ t:"Massagem nos ombros",      h:["tato","calma"] },
  "25":{ t:"Regar as flores",          h:["cuidar","natureza","olfato"] },
  "26":{ t:"Barco com as amigas",      h:["viagem","gente","mar"] },
  "27":{ t:"Brisa do mar no rosto",    h:["mar","calma","tato"] },
  "28":{ t:"Café na padaria",          h:["paladar","olfato","companhia"] },
  "29":{ t:"Caminhada no parque",      h:["movimento","natureza"] },
  "30":{ t:"Receita de família",       h:["lembranca","paladar","familia","planejar"] },
  "31":{ t:"Chuva na janela",          h:["silencio","calma","audicao"] },
  "32":{ t:"Rede na varanda",          h:["calma","sozinha","silencio"] },
  "33":{ t:"Arrumar a mala",           h:["viagem","planejar","novidade"] },
  "35":{ t:"Música ao vivo",           h:["musica","gente","agito"] },
  "37":{ t:"Livro e chá",              h:["aprender","silencio","calma"] },
  "38":{ t:"Jardim de flores",         h:["natureza","novidade","visao"] }
};
function arq(id){ return "f6n-" + id + "-coringa-" + id; }
function orig(id){ return PASTA + "fotos-canva/nova-f6/" + arq(id) + ".jpg"; }
var FOCO = { "37":"50% 78%", "01":"30% 50%", "02":"40% 60%", "16":"50% 70%", "32":"50% 60%" };   /* o que fica à vista quando a foto é cortada */
/* 22/12 · Vera (Yara 2.5): na Yara, o recorte de cada foto conferido no formato 16:9 (as fotos da Luzia e da Duda são outras e ficam como estão) */
var FOCO_YARA = { "03":"50% 0%", "13":"50% 0%", "17":"50% 0%", "23":"50% 0%", "29":"50% 0%", "33":"50% 0%", "25":"50% 5%",
  "15":"50% 8%", "19":"50% 8%", "21":"50% 8%", "30":"50% 8%", "08":"50% 10%", "11":"50% 10%", "14":"50% 10%", "06":"50% 15%", "07":"50% 15%", "26":"50% 15%", "05":"50% 20%" };
function foco(id){ return FOCO[id] || (!window.AMBIENTE && FOCO_YARA[id]) || ""; }
function img(id, cls){ var o = orig(id), s = LEVE ? PASTA + "fotos-canva/nova-f6/leve/" + arq(id) + ".webp" : o;
  return '<img' + (cls ? ' class="' + cls + '"' : "") + (foco(id) ? ' style="object-position:' + foco(id) + '"' : "") + ' src="' + s + '" data-orig="' + o + '" alt="' + e(FT[id] ? FT[id].t : "") + '" onerror="if(this.dataset.orig&&this.src.indexOf(this.dataset.orig)<0)this.src=this.dataset.orig">'; }
function fotosDe(h){ return Object.keys(FT).filter(function(id){ return FT[id].h.indexOf(h) >= 0; }); }
/* 12/12 · Bento: a MESMA foto (a do crochê) aparecia no C1, no C4 e no C5. Agora cada foto mostrada fica marcada em
   "7e_coringa_fotos_usadas" = { "14":1, "05":1, … } (foto → o Coringa que a mostrou primeiro). Na hora de escolher, o peso de cada foto:
   já saiu num Coringa ANTERIOR = 100 (só se não houver outra) · nova, mas este Coringa já gastou a sua cota de fotos novas = 20 ·
   já saiu neste Coringa = 10 (30 no C4 e no C5) · guardada para a cena de uma situação do C5 = 25 · nova = 0. Ganha a de menor peso (sorteio entre as empatadas).
   São 36 fotos para ~45 lugares nos 5 Coringas: por isso cada Coringa tem uma COTA de fotos novas (C1 7, C2 6, C3 5, C4 5, C5 6 = 29; sobram 6 para as pistas que pedem uma foto certa);
   passada a cota, ele repete uma foto que ELE MESMO já mostrou (no melhor-e-pior e nos pares isso é do próprio método: o mesmo item volta
   em outro conjunto) e nunca uma de outro Coringa, a não ser que não exista outra saída. */
var KF = "7e_coringa_fotos_usadas";
function fotosVistas(){ var m = js(KF); return m && typeof m === "object" && !Array.isArray(m) ? m : {}; }
var COTA = { 1:7, 2:6, 3:5, 4:5, 5:6 };
/* 14/12 · pente fino item 4 (Ester, Vicente, Samuel, Bento): a mesma dupla voltava 2 ou 3 vezes na mesma rodada.
   Agora cada Coringa lembra quantas vezes mostrou cada foto e quais fotos já apareceram JUNTAS: a mesma dupla não volta, e a 3ª vez de uma foto pesa mais */
function chavePar(a, b){ return a < b ? a + "|" + b : b + "|" + a; }
function juntou(st, id, L){ var J = st.juntos || {}; return (L || []).some(function(x){ return x && x !== id && J[chavePar(x, id)]; }); }
function marca(st, ids){ st.vezes = st.vezes || {}; st.juntos = st.juntos || {};
  (ids || []).forEach(function(id){ if(id) st.vezes[id] = (st.vezes[id] || 0) + 1; });
  (ids || []).forEach(function(a, i){ (ids || []).slice(i + 1).forEach(function(b){ if(a && b) st.juntos[chavePar(a, b)] = 1; }); });
  var m = fotosVistas(); (ids || []).forEach(function(id){ if(!id) return; if(st.usadas.indexOf(id) < 0){ st.usadas.push(id); if(!st.vistas || st.vistas[id] == null || st.vistas[id] === st.n) st.novas = (st.novas || 0) + 1; } if(m[id] == null) m[id] = st.n; }); poe(KF, m); }
/* 22/12 · Vera (Luzia 5.5): no Coringa 1 a foto que já saiu nele só volta se não houver nenhuma outra (nem as de outros Coringas). Yara 3.5, Luzia 5.5: no Coringa 4 a foto do próprio jogo não volta (custa 110, como no Coringa 3); antes voltava sempre e parecia travado. A Duda não muda. */
function peso(st, id){ var m = st.vistas || {}, p = 0;
  if(m[id] != null && m[id] !== st.n) p += 100;
  if(st.usadas.indexOf(id) >= 0) p += (st.n === 1 && window.AMBIENTE !== "duda" ? 160 : st.n === 4 && window.AMBIENTE !== "duda" ? 110 : st.n >= 4 ? 30 : st.n === 3 ? 110 : st.n === 1 ? 60 : 10) + ((st.vezes || {})[id] >= 2 ? 50 : 0);   /* 14/12 · Daniel (COMANDO_UNICO itens 2b e 4): no C1 e no C3 a foto que já saiu não volta enquanto houver foto nova (mesmo passada a cota); no C3, antes de repetir uma foto dele mesmo, usa uma que outro Coringa já mostrou */   /* 14/12 · item 4: a 3ª vez da mesma foto só se não houver outra */   /* no C4 e no C5 a foto é a cena inteira: repetir dentro dele pesa mais */
  else if(p < 100 && (st.novas || 0) >= (COTA[st.n] || 99)) p += 20;
  if(st.n < 5 && p < 100 && RESERVA_C5.indexOf(id) >= 0 && st.usadas.indexOf(id) < 0) p += 25;
  return p; }
function melhor(st, L){ if(!L || !L.length) return null; var min = Infinity; L.forEach(function(id){ min = Math.min(min, peso(st, id)); });
  var T = L.filter(function(id){ return peso(st, id) === min; }); return T[Math.floor(Math.random() * T.length)]; }
var RESERVA_C5 = [];   /* preenchida mais abaixo, com as fotos das situações do C5 */
function temAlgum(id, hs){ return FT[id].h.some(function(x){ return hs.indexOf(x) >= 0; }); }

/* ---------- o que já se sabe dela: o pacote da fase (recalculado) + as fases e Coringas anteriores ---------- */
function basePacote(n){ var p = null;
  try{ localStorage.removeItem("7e_pacote_f" + n); if(typeof window.PACOTE_CORINGA === "function") p = window.PACOTE_CORINGA(n); }catch(x){}
  return p && p.pistas ? p : { v:1, fase:n, em:Date.now(), coringa:null, pistas:[] }; }
function notasAntes(n){ var M = {}; for(var k = 1; k < n; k++){ var p = null; try{ p = window.PACOTE_CORINGA ? window.PACOTE_CORINGA(k) : null; }catch(x){}
    ((p && p.pistas) || []).forEach(function(x){ if(M[x.hipotese] == null || Math.abs(x.nota - 5) > Math.abs(M[x.hipotese] - 5)) M[x.hipotese] = x.nota; }); }
  return M; }
function doCoringa(k){ var s = js("7e_coringa_c" + k); return s && s.fim ? s : null; }
function aFavorAntes(n){ var L = []; for(var k = 1; k < n; k++){ var s = doCoringa(k); ((s && s.hipoteses) || []).forEach(function(h){ if(h.resultado === "✓") L.push({ h:h.hipotese, de:"C" + k }); }); } return L; }

/* O AKINATOR escolhe as hipóteses do Coringa: pista da fase em dúvida (6 a 8) pesa mais; depois as fortes (9-10);
   depois o que os Coringas anteriores viram a favor (bola de neve). Até 3 hipóteses; se a fase não deu nada, as de reserva. */
function escolheAlvos(n, base, dom, pode, reserva, max){ var C = {};
  base.pistas.forEach(function(p){ var h = p.hipotese; if(p.nota < 6 || !dom(h) || !pode(h)) return;
    C[h] = { h:h, base:p.nota, de:"Fase " + n, pri:p.nota <= 8 ? 3 : 2 }; });
  aFavorAntes(n).forEach(function(a){ if(!dom(a.h) || !pode(a.h)) return; if(C[a.h]){ C[a.h].pri += 1; C[a.h].de += " + " + a.de; } else C[a.h] = { h:a.h, base:null, de:a.de, pri:1.5 }; });
  var L = Object.keys(C).map(function(h){ return C[h]; }).sort(function(a, b){ return b.pri - a.pri || (b.base || 0) - (a.base || 0); }).slice(0, max || 3);
  (reserva || []).forEach(function(h){ if(L.length < 2 && pode(h) && !L.some(function(x){ return x.h === h; })) L.push({ h:h, base:null, de:"reserva", pri:0 }); });
  return L; }
/* as rivais de uma hipótese: o oposto, o que ela disse que não, e o que ainda não apareceu */
function rivais(h, alvos, notas){ var fora = alvos.map(function(a){ return a.h; });
  var L = (OPOSTO[h] || []).slice();
  Object.keys(notas).filter(function(x){ return notas[x] <= 3; }).forEach(function(x){ L.push(x); });
  Object.keys(HIP).forEach(function(x){ if(notas[x] == null) L.push(x); });
  Object.keys(FT).forEach(function(id){ FT[id].h.forEach(function(x){ L.push(x); }); });
  return uniq(L).filter(function(x){ return x !== h && fora.indexOf(x) < 0 && !(notas[x] >= 7); }); }

/* =====================================================================
   o estilo (linha "Noite que acende": azul-noite, foto primeiro, creme só onde se lê, dourado só no que encanta)
   ===================================================================== */
var css = document.createElement("style"); css.id = "coringas-css";
css.textContent =
"html.crg-aberto,html.crg-aberto body{overflow:hidden}" +
"#crg{position:fixed;inset:0;z-index:99990;background:#0A1128;background:radial-gradient(120% 70% at 50% 0,#111B3D 0,#0A1128 62%);color:#F4ECDC;overflow-y:auto;-webkit-overflow-scrolling:touch;font:400 18px/1.4 'Nunito Sans',system-ui,sans-serif}" +
"#crg *{box-sizing:border-box}" +
".crg-in{max-width:460px;margin:0 auto;padding:16px 16px 28px;min-height:100%;display:flex;flex-direction:column}" +
".crg-top{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 10px}" +
".crg-rot{font:700 18px/1.2 'Nunito Sans',system-ui,sans-serif;color:#c9d1ea}" +
".crg-cp{display:flex;gap:5px}.crg-cp i{width:13px;height:17px;border-radius:0 0 5px 5px;border:2px solid #5a6aa0;display:block}.crg-cp i.on{background:#F5C542;border-color:#F5C542}" +
".crg-br{display:flex;gap:10px;align-items:center;margin:0 0 12px;padding:10px 12px;border-radius:16px;background:rgba(244,236,220,.07);border:1px solid rgba(244,236,220,.14)}" +
".crg-br img{width:46px;height:46px;border-radius:50%;object-fit:cover;flex:none;border:2px solid rgba(245,197,66,.6)}.crg-br p{margin:0;font:600 18px/1.35 'Nunito Sans',system-ui,sans-serif}" +
".crg-q{font:600 26px/1.2 Fraunces,Georgia,serif;color:#F4ECDC;text-align:center;margin:4px 0 14px;text-wrap:balance}" +
".crg-g4{display:grid;grid-template-columns:1fr 1fr;gap:10px}" +
".crg-ft{all:unset;box-sizing:border-box;cursor:pointer;position:relative;display:block;border-radius:18px;overflow:hidden;background:#111B3D;border-top:1px solid rgba(255,255,255,.4);box-shadow:0 2px 3px rgba(0,0,0,.45),0 18px 28px -12px rgba(0,0,0,.85);transition:transform .12s,opacity .2s,box-shadow .15s;min-height:56px}" +
".crg-ft img{display:block;width:100%;aspect-ratio:4/5;object-fit:cover;object-position:50% 30%;background:#0A1128}" +
".crg-ft.lg img{aspect-ratio:16/9}.crg-ft.pt img{aspect-ratio:2/1;object-position:50% 25%}" +
".crg-ft .pil{position:absolute;left:8px;right:8px;bottom:8px;display:flex;pointer-events:none}.crg-ft .pil b{background:rgba(5,8,26,.88);color:#fff;font:800 18px/1.2 'Nunito Sans',system-ui,sans-serif;padding:6px 10px;border-radius:12px;border:1px solid rgba(255,255,255,.14)}" +
".crg-ft:active{transform:scale(.98)}" +
/* 12/12 · Vicente: nenhuma opção pode parecer já escolhida. Sem anel de foco no toque; anel só para teclado (focus-visible), diferente do dourado da escolha */
"#crg button{-webkit-tap-highlight-color:transparent}#crg button:focus{outline:none}#crg button:focus-visible{outline:3px dashed #F4ECDC;outline-offset:3px}" +
"#crg .crg-g4.tres .crg-ft:nth-child(3){grid-column:1/-1;justify-self:center;width:calc(50% - 5px)}" +
"#crg .crg-ja{display:flex;align-items:center;justify-content:center;gap:8px;margin:-6px 0 12px;font:700 18px/1.3 'Nunito Sans',system-ui,sans-serif;color:#c9d1ea}#crg .crg-ja b{color:#F5C542;font-size:20px}" +
"#crg .respondida .crg-ft:not(.amo):not(.menos),#crg .respondida .crg-op:not(.amo):not(.menos){opacity:.35}" +
".crg-ft .mk{position:absolute;top:8px;right:8px;width:44px;height:44px;border-radius:50%;display:none;place-items:center;font:900 24px/1 'Nunito Sans',system-ui,sans-serif}" +
".crg-ft.amo{box-shadow:0 0 0 4px #F5C542,0 18px 28px -12px rgba(0,0,0,.85)}.crg-ft.amo .mk{display:grid;background:#F5C542;color:#14110a}" +
".crg-ft.menos{opacity:.55}.crg-ft.menos .mk{display:grid;background:#F4ECDC;color:#14110a}" +
".crg-ou{text-align:center;color:#F5C542;font:800 20px/1 'Nunito Sans',system-ui,sans-serif;margin:8px 0}" +
".crg-col{display:flex;flex-direction:column;gap:10px}" +
".crg-op{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:60px;padding:12px 16px;border-radius:16px;background:#F4ECDC;color:#1b1630;font:700 20px/1.25 'Nunito Sans',system-ui,sans-serif;box-shadow:0 10px 20px -10px rgba(0,0,0,.8);transition:transform .12s,opacity .2s}" +
".crg-op:active{transform:scale(.98)}.crg-op .mk{flex:none;width:36px;height:36px;border-radius:50%;display:none;place-items:center;font:900 20px/1 'Nunito Sans',system-ui,sans-serif}" +
".crg-op.amo{box-shadow:0 0 0 4px #F5C542}.crg-op.amo .mk{display:grid;background:#F5C542;color:#14110a}.crg-op.menos{opacity:.55}.crg-op.menos .mk{display:grid;background:#1b1630;color:#F4ECDC}" +
".crg-foto{border-radius:20px;overflow:hidden;margin:0 0 12px;border-top:1px solid rgba(255,255,255,.4);box-shadow:0 2px 3px rgba(0,0,0,.45),0 18px 28px -12px rgba(0,0,0,.85);background:#0A1128}" +
".crg-foto img{display:block;width:100%;aspect-ratio:3/2;object-fit:cover;object-position:50% 30%}.crg-foto.alta img{aspect-ratio:4/5}" +
".crg-card{background:#F4ECDC;color:#1b1630;border-radius:16px;padding:12px 16px;margin:0 0 12px;font:600 22px/1.3 Fraunces,Georgia,serif;text-align:center}" +
".crg-sec{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;justify-content:center;min-height:56px;padding:0 20px;border-radius:999px;border:2px solid #5a6aa0;color:#F4ECDC;font:700 19px/1.2 'Nunito Sans',system-ui,sans-serif;margin-top:12px;text-align:center}" +
".crg-ouro{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;justify-content:center;min-height:58px;padding:0 24px;border-radius:999px;background:linear-gradient(180deg,#ffe08a,#F5C542 55%,#d99a1e);color:#14110a;font:800 20px/1.2 'Nunito Sans',system-ui,sans-serif;margin-top:14px;box-shadow:0 4px 0 #9a6a0e,0 12px 20px -8px rgba(0,0,0,.8)}" +
".crg-pula{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;justify-content:center;min-height:56px;margin:14px auto 0;padding:0 16px;color:#c9d1ea;font:600 18px/1.2 'Nunito Sans',system-ui,sans-serif;text-decoration:underline;text-underline-offset:4px}" +
".crg-esp{flex:1}" +
"@media (prefers-reduced-motion:reduce){.crg-ft,.crg-op{transition:none}}";
document.head.appendChild(css);

/* =====================================================================
   a tela por cima (overlay), independente da tela de cada fase
   ===================================================================== */
var ov = null, t0 = 0, trava = false;
function abre(){ ov = document.createElement("div"); ov.id = "crg"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Coringa");
  document.body.appendChild(ov); document.documentElement.classList.add("crg-aberto"); }
function fecha(){ if(ov){ ov.remove(); ov = null; } document.documentElement.classList.remove("crg-aberto"); trava = false; }
function copos(n, tot){ var h = ""; tot = tot || 5; for(var k = 1; k <= tot; k++) h += "<i" + (k <= n ? ' class="on"' : "") + "></i>"; return '<div class="crg-cp" aria-hidden="true">' + h + "</div>"; }
/* 13/12 · teste Ester/Daniel: os copos mostravam o número do Coringa (1 de 5 depois da Fase 1) e pareciam travados. Agora andam com as jogadas deste Coringa (máx. MAX) */
function cab(st){ return '<div class="crg-top"><span class="crg-rot">Fase ' + st.n + " · Coringa</span>" + copos(Math.min(MAX, st.jogadas.length + 1), MAX) + "</div>" +
  (st.jogadas.length === 0 ? '<div class="crg-br"><img src="' + PASTA + 'brisa-nova.jpg" alt="Brisa"><p>' + e(BRISA[st.n]) + "</p></div>" : ""); }
function tela(st, html, liga, semPular){
  try{ var af = document.activeElement; if(af && af !== document.body && af.blur) af.blur(); }catch(x){}   /* 12/12 · Vicente: nada vem "marcado" da jogada anterior */
  ov.innerHTML = '<div class="crg-in">' + cab(st) + html + '<div class="crg-esp"></div>' + (semPular ? "" : '<button type="button" class="crg-pula" id="crgpula">Pular esta parte</button>') + "</div>";
  ov.scrollTop = 0; t0 = Date.now(); trava = false;
  var p = ov.querySelector("#crgpula"); if(p) p.onclick = function(){ if(trava) return; trava = true; tq(); st.pulou = true; termina(st); };
  try{ liga(ov); }catch(x){ console.warn("coringa", x); termina(st); } }

/* depois do toque: a escolhida fica dourada e as outras apagam, para a tela não parecer a próxima pergunta com algo já marcado */
function respondeu(c){ try{ var x = c.querySelector(".crg-col,.crg-g4") || c; x.classList.add("respondida"); var af = document.activeElement; if(af && af.blur) af.blur(); }catch(e2){} }

/* =====================================================================
   o motor: o Akinator escolhe a próxima jogada, até ficar claro (mín. 3, máx. 6)
   ===================================================================== */
function conta(st, h){ var r = { n:0, f:0, c:0, m:0, ms:[] }; st.jogadas.forEach(function(j){ if(j.hipotese !== h) return; r.n++; if(j.resultado === "✓") r.f++; else if(j.resultado === "✗") r.c++; else r.m++; if(j.ms) r.ms.push(j.ms); }); return r; }
function precisa(st, a){ var c = conta(st, a.h); return c.n < 2 || (c.n === 2 && c.f === 1 && c.c === 1); }
function proximoAlvo(st){ var feitas = st.jogadas.length; if(feitas >= MAX) return null;
  var resta = MAX - feitas, ult = feitas ? st.jogadas[feitas - 1].hipotese : null;
  var pend = st.alvos.filter(function(a){ return !a.semConteudo && precisa(st, a); });
  /* não começa uma hipótese nova se não couberem as 2 jogadas dela + o que as outras já começadas ainda pedem */
  pend = pend.filter(function(a){ if(conta(st, a.h).n > 0) return true;
    var outras = st.alvos.filter(function(b){ return b !== a && !b.semConteudo && conta(st, b.h).n > 0 && precisa(st, b); }).reduce(function(s, b){ return s + Math.max(1, 2 - conta(st, b.h).n); }, 0);
    return resta >= 2 + outras; });
  if(pend.length){ pend.sort(function(a, b){ return conta(st, a.h).n - conta(st, b.h).n || (a.h === ult) - (b.h === ult) || st.alvos.indexOf(a) - st.alvos.indexOf(b); }); return pend[0]; }
  if(feitas < MIN){ var L = st.alvos.filter(function(a){ return !a.semConteudo; }).sort(function(a, b){ var x = conta(st, a.h), y = conta(st, b.h); return Math.abs(x.f - x.c) - Math.abs(y.f - y.c) || x.n - y.n; }); return L[0] || null; }
  return null; }
function roda(st){
  if(st.acabou) return;
  /* C3: o trio de conferência entra logo que as 2 hipóteses jogaram 2 vezes (antes de qualquer desempate) */
  if(st.extra && !st.extraFeito && st.jogadas.length < MAX && st.alvos.filter(function(a){ return !a.semConteudo; }).every(function(a){ return conta(st, a.h).n >= 2; })){
    st.extraFeito = true; try{ if(st.extra(st, depois)) return; }catch(x){ console.warn("coringa", x); } }
  var a = proximoAlvo(st);
  if(!a){ if(st.extra && !st.extraFeito && st.jogadas.length < MAX){ st.extraFeito = true; try{ if(st.extra(st, depois)) return; }catch(x){ console.warn("coringa", x); } } return termina(st); }
  var ok = false; try{ ok = st.jogada(st, a, depois); }catch(x){ console.warn("coringa", x); }
  if(!ok){ a.semConteudo = true; return roda(st); }
  function depois(j){ if(st.acabou) return; if(j){ j.i = st.jogadas.length + 1; j.metodo = j.metodo || METODO[st.n]; j.em = Date.now(); st.jogadas.push(j); salvaParcial(st); }
    if(j && j.parar){ st.parou = true; return termina(st); }
    setTimeout(function(){ roda(st); }, 380); } }

function resultadoDe(st, a){ var c = conta(st, a.h), med = c.ms.length ? c.ms.slice().sort(function(x, y){ return x - y; })[Math.floor(c.ms.length / 2)] : null, r, nota;
  if(c.f >= 2 && c.c === 0){ r = "✓"; nota = med != null && med > 8000 ? 8 : 9; }
  else if(c.f >= 1 && c.c === 0){ r = "✓"; nota = 7; }
  else if(c.f > c.c){ r = "✓"; nota = 7; }
  else if(c.c >= 2 && c.f === 0){ r = "✗"; nota = 2; }
  else if(c.c > c.f){ r = "✗"; nota = 3; }
  else { r = "?"; nota = (a.base != null && a.base >= 6) || /C\d/.test(a.de) ? 6 : 5; }
  if(st.incoerente && st.incoerente.indexOf(a.h) >= 0 && nota >= 8) nota = 7;   /* trio incoerente (C3) ou ♥ na isca (C1): baixa a certeza */
  if(st.distraida && nota >= 8) nota = 7;
  return { hipotese:a.h, base:a.base, de:a.de, jogadas:c.n, a_favor:c.f, contra:c.c, neutras:c.m, resultado:r, nota:nota, ms_medio:med }; }

function salvaParcial(st){ poe("7e_coringa_c" + st.n, registro(st, null)); }
function registro(st, hips){ return { v:V, n:st.n, nome:NOME[st.n], metodo:METODO[st.n], comecou:st.comecou, fim:st.fim || null, ms:st.fim ? st.fim - st.comecou : null,
  pulou:!!st.pulou, parou:!!st.parou, alvos:st.alvos.map(function(a){ return { hipotese:a.h, base:a.base, de:a.de, sem_conteudo:!!a.semConteudo }; }),
  hipoteses:hips || [], jogadas:st.jogadas, fotos:st.usadas.slice(), conferencia:st.conferencia || null, incoerente:st.incoerente || [], distraida:!!st.distraida }; }

/* fecha o Coringa: grava o resultado no formato do pacote que a Fase 6 e o Rei já leem, enche os copos, e segue a jornada */
function termina(st){ if(st.acabou) return; st.acabou = true; st.fim = Date.now();
  try{
    var hips = st.alvos.filter(function(a){ return conta(st, a.h).n > 0; }).map(function(a){ return resultadoDe(st, a); });
    poe("7e_coringa_c" + st.n, registro(st, hips));
    var pac = JSON.parse(JSON.stringify(st.base)), por = {};
    (pac.pistas || []).forEach(function(p){ por[p.hipotese] = p; });
    var jogo = "Coringa " + st.n + " · " + NOME[st.n];
    hips.forEach(function(r){ if(r.nota === 5 && r.base == null) return;
      por[r.hipotese] = { hipotese:r.hipotese, nota:r.nota, origem:{ fase:st.n, jogo:jogo, coringa:"C" + st.n },
        coringa:{ resultado:r.resultado, a_favor:r.a_favor, contra:r.contra, jogadas:r.jogadas, ms_medio:r.ms_medio, antes:r.base, de:r.de } }; });
    pac.pistas = Object.keys(por).map(function(h){ return por[h]; }).filter(function(p){ return p.nota !== 5; }).sort(function(a, b){ return Math.abs(b.nota - 5) - Math.abs(a.nota - 5); });
    pac.v = 1; pac.fase = st.n; pac.em = st.fim; pac.coringa = "C" + st.n; pac.testadas = hips.map(function(r){ return r.hipotese; });
    if(st.pulou) pac.coringaPulado = true;
    poe("7e_pacote_f" + st.n, pac);
    var br = js("7e_pacote_f" + st.n + "_bruto") || { v:1, fase:st.n, respostas:[] }; br.coringa = { em:st.fim, jogadas:st.jogadas, conferencia:st.conferencia || null }; poe("7e_pacote_f" + st.n + "_bruto", br);
    if(window.GC && GC.aplica){ var L = []; hips.forEach(function(r){ var g = HIP[r.hipotese] && HIP[r.hipotese].gc; if(!g) return;
        if(r.resultado === "✓") L.push({ dim:g[0], h:g[1], f:2 }); else if(r.resultado === "✗") L.push({ dim:g[0], h:g[1], f:0.5 }); });
      if(L.length) GC.aplica(L, "coringa-c" + st.n); }
    try{ document.dispatchEvent(new CustomEvent("7e-coringa-terminou", { detail:{ n:st.n, hipoteses:hips } })); }catch(x){}
  }catch(x){ console.warn("coringa", x); }
  /* 12/12 · Vicente (regra "fluir"): sem tela de pausa ("Pronto. Vamos seguir." saiu). Depois da última jogada, a fase seguinte abre direto */
  if(!st.pulou) vb([10, 40, 10]);
  fecha(); var f = st.segue; st.segue = null; if(f) try{ f(); }catch(x){ console.warn("coringa", x); } }

/* =====================================================================
   C1 · MELHOR E PIOR (4 fotos: ♥ e ✕)
   ===================================================================== */
var DOM_C1 = function(h){ return ["visao","audicao","olfato","tato","paladar"].indexOf(h) < 0; };
function jogadaC1(st, a, depois){
  var alvoF = fotosDe(a.h); if(!alvoF.length) return false;
  var fa = melhor(st, alvoF);
  var riv = rivais(a.h, st.alvos, st.notas), esc = [fa];
  /* as fotos das outras hipóteses em jogo ficam guardadas para as jogadas delas */
  var guarda = st.alvos.map(function(x){ return x.h; }).filter(function(h){ return h !== a.h; });
  function cabe(id){ return esc.indexOf(id) < 0 && FT[id].h.indexOf(a.h) < 0; }
  function cabe2(id){ return cabe(id) && !juntou(st, id, esc); }
  function livre(id){ return cabe(id) && !temAlgum(id, guarda) && !juntou(st, id, esc); }
  /* isca: algo que ela já disse que não (nota até 3), sem a pista; senão um rival. Fica com a 1ª pista que tiver foto nova */
  var iscaH = Object.keys(st.notas).filter(function(h){ return st.notas[h] <= 3; });
  function pega(hs){ var best = null, bp = Infinity; for(var i = 0; i < hs.length; i++){ var id = melhor(st, fotosDe(hs[i]).filter(livre));
      if(id != null && peso(st, id) < bp){ best = id; bp = peso(st, id); if(bp === 0) break; } } return best; }
  var isca = pega(embaralha(iscaH)); if(isca) esc.push(isca);
  var r1 = pega(riv); if(r1) esc.push(r1);
  while(esc.length < 4){ var id = melhor(st, Object.keys(FT).filter(livre));
    if(id == null || peso(st, id) >= 100){ var id2 = melhor(st, Object.keys(FT).filter(cabe2)); if(id2 == null) id2 = melhor(st, Object.keys(FT).filter(cabe)); if(id2 != null && (id == null || peso(st, id2) < peso(st, id))) id = id2; }
    if(id == null) break; esc.push(id); }
  if(esc.length < 4) return false;
  marca(st, esc);
  var ordem = embaralha(esc), amo = null, t1 = 0;
  function cartao(id){ return '<button type="button" class="crg-ft" data-id="' + id + '">' + img(id) + '<span class="pil"><b>' + e(FT[id].t) + '</b></span><span class="mk" aria-hidden="true"></span></button>'; }
  /* 12/12 · Vicente: as 2 perguntas do melhor-e-pior ficam claras. 1º "Qual você mais quer?" (♥); depois, as MESMAS fotos sem a escolhida:
     "E a que você menos quer?" (✕). Grava as duas: ♥ na foto da pista = ✓ · ✕ na foto da pista = ✗ · as outras = neutra */
  tela(st, '<h2 class="crg-q" id="crgq">Qual você mais quer?</h2><div class="crg-g4" id="crgg">' + ordem.map(cartao).join("") + "</div>",
    function(c){ var q = c.querySelector("#crgq"), g = c.querySelector("#crgg");
      function liga(){ g.querySelectorAll(".crg-ft").forEach(function(b){ b.onclick = function(){ if(trava) return; var id = b.dataset.id; tq();
        if(!amo){ amo = id; t1 = Date.now() - t0; vb(8); trava = true; b.classList.add("amo"); b.querySelector(".mk").textContent = "♥"; b.setAttribute("aria-pressed", "true");
          setTimeout(function(){ if(st.acabou || !ov) return;
            try{ var af = document.activeElement; if(af && af.blur) af.blur(); }catch(x){}
            q.textContent = "E a que você menos quer?";
            q.insertAdjacentHTML("afterend", '<p class="crg-ja"><b aria-hidden="true">♥</b><span>Você escolheu: ' + e(FT[amo].t) + '</span></p>');
            g.classList.add("tres"); g.innerHTML = ordem.filter(function(x){ return x !== amo; }).map(cartao).join("");
            trava = false; liga(); }, 360);
          return; }
        if(id === amo) return; trava = true; b.classList.add("menos"); b.querySelector(".mk").textContent = "✕"; g.classList.add("respondida"); vb(8);
        var res = amo === fa ? "✓" : id === fa ? "✗" : "·";
        if(isca && amo === isca){ st.distraida = true; }
        setTimeout(function(){ depois({ hipotese:a.h, resultado:res, ms:t1, ms_menos:Date.now() - t0, escolha:{ mais:amo, menos:id }, opcoes:ordem, alvo:fa, isca:isca || null }); }, 420); }; }); }
      liga(); });
  return true; }

/* =====================================================================
   C2 · BRINCA MAIS? (3 portas livres de sentido, com os temas do C1; pode parar quando quiser)
   ===================================================================== */
var SENT = {
  visao:     { t:"Olhar",           f:{ "16":"Olhe o céu cheio de estrelas.", "12":"Repare nas cores do quadro.", "01":"Veja o sol descendo no mar.", "38":"Passeie os olhos pelas flores." } },
  audicao:   { t:"Ouvir",           f:{ "31":"Escute a chuva na janela.", "21":"Ouça o filme começando.", "27":"Escute as ondas chegando." } },
  musica:    { t:"Ouvir música",    f:{ "05":"Escute a roda de samba.", "35":"Ouça a música ao vivo.", "22":"Ouça o show ao ar livre." } },
  tato:      { t:"Sentir na pele",  f:{ "24":"Sinta as mãos nos ombros.", "27":"Sinta a brisa no rosto.", "13":"Sinta a água do mar.", "14":"Sinta a lã entre os dedos." } },
  paladar:   { t:"Saborear",        f:{ "28":"Prove o pão quentinho.", "08":"Prove o bolo saindo do forno.", "11":"Prove a manga madura.", "23":"Prove a comida da panela." } },
  olfato:    { t:"Sentir o cheiro", f:{ "02":"Sinta o cheiro do café.", "25":"Sinta o perfume das flores.", "37":"Sinta o cheiro do chá." } },
  movimento: { t:"Mexer o corpo",   f:{ "07":"Dance com as amigas.", "17":"Suba a trilha no verde.", "29":"Caminhe no parque.", "19":"Caminhe na beira do mar." } } };
var PAR_SENT = { audicao:"musica", musica:"audicao" };
var DOM_C2 = function(h){ return !!SENT[h]; };
function portaDe(st, h, sem){ var ids = Object.keys(SENT[h].f).filter(function(id){ return !sem || sem.indexOf(id) < 0; }); if(!ids.length) return null;
  /* a de menor peso (nova > já vista neste Coringa > vista num Coringa anterior); entre as empatadas, as dos temas dela */
  var min = Infinity; ids.forEach(function(id){ min = Math.min(min, peso(st, id)); }); ids = ids.filter(function(id){ return peso(st, id) === min; });
  var temas = st.temas || [], comTema = ids.filter(function(id){ return temAlgum(id, temas); }); if(comTema.length) ids = comTema;
  return ids[Math.floor(Math.random() * ids.length)]; }
function jogadaC2(st, a, depois){
  /* 22/12 · 6 testadores (F): dentro do mesmo "Quer mais uma?" a mesma cena não volta ("Chuva na janela", "Prove o pão quentinho" repetiam) */
  var jaSaiu = (st.usadas || []).slice();
  var fa = portaDe(st, a.h, jaSaiu); if(!fa) return false;
  var alvosH = st.alvos.map(function(x){ return x.h; }), cands = embaralha(Object.keys(SENT).filter(function(h){ return h !== a.h && h !== PAR_SENT[a.h]; }));
  cands.sort(function(x, y){ return (alvosH.indexOf(y) >= 0) - (alvosH.indexOf(x) >= 0); });   /* as outras portas também testam o que está em jogo */
  var portas = [{ h:a.h, id:fa }];
  /* as outras portas: primeiro os sentidos que ainda têm foto nova (para nenhuma foto repetir) */
  var vez = cands.map(function(h, i){ var id = portaDe(st, h, [fa].concat(jaSaiu)); return { h:h, i:i, p:id == null ? 999 : peso(st, id) }; });
  vez.sort(function(x, y){ return (x.p >= 100) - (y.p >= 100) || x.i - y.i; }); cands = vez.map(function(x){ return x.h; });
  for(var i = 0; i < cands.length && portas.length < 3; i++){ var h = cands[i]; if(portas.some(function(p){ return p.h === h || PAR_SENT[p.h] === h; })) continue; var id = portaDe(st, h, portas.map(function(p){ return p.id; }).concat(jaSaiu)); if(id) portas.push({ h:h, id:id }); }
  if(portas.length < 3) return false;
  marca(st, portas.map(function(p){ return p.id; })); portas = embaralha(portas);
  tela(st, '<h2 class="crg-q">Quer mais uma?</h2><div class="crg-col">' + portas.map(function(p, k){ return '<button type="button" class="crg-ft pt" data-k="' + k + '">' + img(p.id) + '<span class="pil"><b>' + e(SENT[p.h].t) + "</b></span></button>"; }).join("") + "</div>" +
    '<button type="button" class="crg-sec" id="crgnao">Agora não</button>',
    function(c){
      c.querySelector("#crgnao").onclick = function(){ if(trava) return; trava = true; tq();
        depois({ hipotese:a.h, resultado:"·", ms:Date.now() - t0, escolha:{ porta:null, agora_nao:true }, opcoes:portas.map(function(p){ return p.h; }), parar:true }); };
      c.querySelectorAll(".crg-ft").forEach(function(b){ b.onclick = function(){ if(trava) return; trava = true; tq(); vb(8); b.classList.add("amo"); respondeu(c);
        var p = portas[+b.dataset.k], ms = Date.now() - t0;
        setTimeout(function(){ dentro(p, ms); }, 260); }; }); });
  function dentro(p, ms){
    tela(st, '<div class="crg-foto alta">' + img(p.id) + '</div><div class="crg-card">' + e(SENT[p.h].f[p.id]) + '</div><p style="margin:0;text-align:center;color:#c9d1ea;font-size:18px">Fique o quanto quiser.</p>' +
      '<button type="button" class="crg-ouro" id="crgseg">Seguir</button>',
      function(c){ c.querySelector("#crgseg").onclick = function(){ if(trava) return; trava = true; tq(); var fica = Date.now() - t0;
        /* escolheu a porta do sentido em jogo = a favor; escolheu outra com a porta dela ali = contra (a escolha livre mostra o que dá prazer) */
        var res = p.h === a.h || PAR_SENT[p.h] === a.h ? "✓" : "✗";
        depois({ hipotese:a.h, resultado:res, ms:ms, fica_ms:fica, escolha:{ porta:p.h, foto:p.id }, opcoes:portas.map(function(x){ return x.h; }) }); }; }, true); }
  return true; }

/* =====================================================================
   C3 · QUAL PESA MAIS? (pares de cenas; trio de conferência A>B>C)
   ===================================================================== */
var DOM_C3 = function(h){ return fotosDe(h).length >= 2; };
function cenaDe(st, h, sem, fora){ return melhor(st, fotosDe(h).filter(function(id){ return (!fora || fora.indexOf(id) < 0) && !(sem || []).some(function(x){ return FT[id].h.indexOf(x) >= 0; }); })); }
function par(st, A, B, meta, depois){   /* A e B = { h, id } */
  marca(st, [A.id, B.id]); var dois = embaralha([A, B]);
  tela(st, '<h2 class="crg-q">' + (window.AMBIENTE !== "duda" ? "Qual deixaria o seu sábado mais gostoso?" : "Qual vale mais o seu sábado?") + '</h2>' +
    '<button type="button" class="crg-ft lg" data-k="0">' + img(dois[0].id) + '<span class="pil"><b>' + e(FT[dois[0].id].t) + "</b></span></button>" +
    '<div class="crg-ou" aria-hidden="true">ou</div>' +
    '<button type="button" class="crg-ft lg" data-k="1">' + img(dois[1].id) + '<span class="pil"><b>' + e(FT[dois[1].id].t) + "</b></span></button>",
    function(c){ c.querySelectorAll(".crg-ft").forEach(function(b){ b.onclick = function(){ if(trava) return; trava = true; tq(); vb(8); b.classList.add("amo"); respondeu(c);
      var g = dois[+b.dataset.k], ms = Date.now() - t0; setTimeout(function(){ depois(meta(g, ms, dois)); }, 380); }; }); }); }
function rivalC3(st, a){ st.rivais = st.rivais || {}; var usados = st.rivais[a.h] = st.rivais[a.h] || [];
  /* o mesmo rival R1 para as 2 primeiras hipóteses (fecha o trio), depois um R2 */
  if(!usados.length && st.R1 && st.R1 !== a.h && cenaDe(st, st.R1, [a.h])){ usados.push(st.R1); return st.R1; }
  var L = rivais(a.h, st.alvos, st.notas).filter(function(h){ return usados.indexOf(h) < 0 && cenaDe(st, h, [a.h]); });
  var semRep = L.filter(function(h){ return peso(st, cenaDe(st, h, [a.h])) < 100; });   /* 12/12 · Bento: primeiro um rival com foto que nenhum Coringa anterior mostrou */
  var r = semRep[0] || L[0] || null; if(r){ usados.push(r); if(!st.R1) st.R1 = r; } return r; }
function jogadaC3(st, a, depois){
  var r = rivalC3(st, a); if(!r) return false;
  var A = { h:a.h, id:cenaDe(st, a.h, [r]) }; if(!A.id) return false; var B = { h:r, id:cenaDe(st, r, [a.h], [A.id]) }; if(!B.id) return false;
  if(juntou(st, A.id, [B.id])){   /* 14/12 · item 4: a mesma dupla não volta */
    var B2 = melhor(st, fotosDe(r).filter(function(id){ return id !== A.id && id !== B.id && FT[id].h.indexOf(a.h) < 0 && !juntou(st, id, [A.id]); }));
    if(B2) B.id = B2; else { var A2 = melhor(st, fotosDe(a.h).filter(function(id){ return id !== A.id && id !== B.id && FT[id].h.indexOf(r) < 0 && !juntou(st, id, [B.id]); })); if(A2) A.id = A2; else return false; } }
  par(st, A, B, function(g, ms, dois){ st.ganhos = st.ganhos || []; st.ganhos.push({ a:a.h, b:r, venceu:g.h });
    return { hipotese:a.h, resultado:g.h === a.h ? "✓" : "✗", ms:ms, escolha:{ venceu:g.h, foto:g.id }, opcoes:dois.map(function(x){ return x.h + ":" + x.id; }), rival:r }; }, depois);
  return true; }
/* trio de conferência: A x B (as 2 hipóteses que já enfrentaram o mesmo rival R1). Se A>R1, R1>B e B>A, é incoerente (baixa a certeza) */
function extraC3(st, depois){ var T = st.alvos.filter(function(a){ return conta(st, a.h).n > 0; }).map(function(a){ return a.h; }); if(T.length < 2 || !st.R1) return false;
  var A = { h:T[0], id:cenaDe(st, T[0], [T[1]]) }; if(!A.id) return false; var B = { h:T[1], id:cenaDe(st, T[1], [T[0]], [A.id]) }; if(!B.id) return false;
  par(st, A, B, function(g, ms, dois){ var R1 = st.R1, G = st.ganhos || [];
    function venceu(x, y){ var m = G.filter(function(z){ return (z.a === x && z.b === y) || (z.a === y && z.b === x); })[0]; return m ? m.venceu === x : null; }
    var perde = g.h === T[0] ? T[1] : T[0];   /* g > perde; se R1 > g e perde > R1 → ciclo */
    var ciclo = venceu(R1, g.h) === true && venceu(perde, R1) === true;
    st.conferencia = { trio:[T[0], T[1], R1], venceu:g.h, coerente:!ciclo }; if(ciclo) st.incoerente = T.slice();
    return { hipotese:T[0] + ">" + T[1], conferencia:true, resultado:ciclo ? "✗" : "✓", ms:ms, escolha:{ venceu:g.h }, opcoes:dois.map(function(x){ return x.h + ":" + x.id; }), metodo:"trio de conferência (A>B>C, Thurstone 1927)" }; }, function(j){ depois(j); });
  return true; }

/* =====================================================================
   C4 · ESCOLHA ENTRE 3 (frases de motivo, igualmente bonitas, sobre uma cena dela: ♥ e ✕)
   ===================================================================== */
var MOT = {
  soc:{ h:["companhia","gente","familia"], f:["Pra rir com quem eu gosto","Pra dividir com alguém querido","Pra ter boa companhia do lado","Pra juntar quem eu amo","Pra conversar sem olhar o relógio"] },
  pau:{ h:["calma","silencio","sozinha"],  f:["Pra respirar sem pressa","Pra ficar quietinha um pouco","Pra descansar sem ninguém chamar","Pra desacelerar de verdade","Pra ter um tempo só meu"] },
  sen:{ h:["tato"],                        f:["Pra sentir tudo na pele","Pra sentir o corpo relaxar","Pra sentir o calor do momento","Pra sentir o vento no rosto","Pra sentir o abraço apertado"] },
  con:{ h:["paladar"],                     f:["Pra saborear cada pedaço","Pra provar algo gostoso","Pra sentir o gosto bom do dia","Pra comer devagar, sem pressa","Pra lembrar de um sabor bom"] },
  jei:{ h:["criar"],                       f:["Pra fazer do meu jeito","Pra criar com as minhas mãos","Pra inventar algo só meu","Pra deixar a minha marca","Pra montar tudo como eu quero"] },
  des:{ h:["aprender","novidade"],         f:["Pra aprender algo novo","Pra ir um pouco além","Pra descobrir o que eu não sabia","Pra ver que eu dou conta","Pra conhecer um jeito diferente"] } };
var MOT_RIVAL = { soc:"pau", pau:"soc", des:"pau", jei:"soc", sen:"des", con:"des" };
function motDe(h){ for(var k in MOT) if(MOT[k].h.indexOf(h) >= 0) return k; return null; }
var DOM_C4 = function(h){ return !!motDe(h); };
/* 12/12 · Bento + Nizan: a foto e as 3 legendas têm de ser da MESMA cena (antes saía o crochê com "Pra saborear cada pedaço").
   CENA_C4 diz, para cada foto, quais legendas cabem nela: motivo → índices das frases de MOT que combinam com o que a foto mostra.
   O C4 escolhe primeiro a foto (nova, com o motivo em jogo e mais 2 motivos que caibam nela) e só depois as 3 legendas, todas dessa foto.
   A 34 e a 36 (homens em destaque) ficam de fora; fotos que só aceitam 2 motivos não entram no C4. */
var CENA_C4 = {
  "02":{ pau:[0,1,3,4], con:[1,2,4], sen:[2] },                 /* café na varanda */
  "03":{ jei:[0,1,3], pau:[0,3], des:[0,2] },                   /* colher da horta */
  "06":{ pau:[0,1,2,3,4], des:[0,2], sen:[1] },                 /* rede e leitura */
  "07":{ soc:[0,2], sen:[0,2], des:[0,3], jei:[0] },            /* dançar com as amigas */
  "08":{ con:[0,1,4], jei:[0,1,3], soc:[1,3] },                 /* bolo saindo do forno */
  "09":{ des:[1,2,4], pau:[0,3], sen:[0,3] },                   /* cachoeira */
  "10":{ soc:[1,3], jei:[4], des:[3] },                         /* quebra-cabeça com a neta */
  "11":{ con:[0,1,4], des:[2,4], sen:[2] },                     /* feira de frutas */
  "13":{ sen:[0,1,2,3], pau:[0,3,4], des:[1,3] },               /* entrar no mar */
  "14":{ jei:[0,1,2,3], pau:[0,1,3,4], sen:[1] },               /* crochê */
  "15":{ soc:[0,1,2,3,4], con:[1,2,3], pau:[0,3], sen:[2,3] },  /* piquenique com amiga */
  "16":{ pau:[0,1,2,3,4], des:[2], sen:[1,3] },                 /* céu de estrelas */
  "17":{ des:[1,2,3,4], sen:[3], pau:[0] },                     /* trilha */
  "18":{ soc:[0,1,2,3,4], con:[1,2,3,4], sen:[2] },             /* almoço com as amigas */
  "20":{ des:[2,4], soc:[0,1,2], con:[1] },                     /* feira na rua */
  "21":{ con:[1,2], pau:[0,3,4], des:[2] },                     /* cinema com pipoca */
  "23":{ con:[0,1,3,4], jei:[0,1,2,4], soc:[1,3] },             /* cozinhar para a casa */
  "25":{ jei:[0,3], pau:[0,1,3,4], sen:[3] },                   /* regar as flores */
  "26":{ soc:[0,1,2,3,4], sen:[2,3], des:[1,4] },               /* barco com as amigas */
  "28":{ con:[0,1,2,3,4], soc:[1,2,4], pau:[0,3] },             /* café na padaria */
  "29":{ sen:[1,3], pau:[0,3,4], des:[3] },                     /* caminhada no parque */
  "30":{ con:[1,4], jei:[0,1,4], des:[0,2] },                   /* receita de família */
  "31":{ pau:[0,1,2,3,4], con:[2], sen:[2] },                   /* chuva na janela, xícara */
  "33":{ jei:[0,4], des:[1,2,4], pau:[4] },                     /* arrumar a mala */
  "35":{ soc:[0,1,2,3,4], con:[1,2], sen:[2] },                 /* música ao vivo */
  "37":{ pau:[0,1,2,3,4], des:[0,2], con:[2,4] },               /* livro e chá */
  "38":{ des:[2,4], pau:[0,3], sen:[0,3] } };                   /* jardim de flores */
function jogadaC4(st, a, depois){
  var m = motDe(a.h); if(!m) return false; st.frUsadas = st.frUsadas || {};
  var alvosM = st.alvos.map(function(x){ return motDe(x.h); }), temas = st.temas || [];
  /* 1) a foto: tem o motivo em jogo e mais 2 que cabem nela; nova antes de repetida; o rival do motivo e os temas dela pesam a favor */
  var cand = Object.keys(CENA_C4).filter(function(id){ return FT[id] && CENA_C4[id][m] && Object.keys(CENA_C4[id]).length >= 3; });
  if(!cand.length) return false;
  var min = Infinity; cand.forEach(function(id){ min = Math.min(min, peso(st, id)); }); cand = cand.filter(function(id){ return peso(st, id) === min; });
  function nota(id){ var c = CENA_C4[id]; return (c[MOT_RIVAL[m]] ? 2 : 0) + Object.keys(c).filter(function(k){ return k !== m && alvosM.indexOf(k) >= 0; }).length + (temAlgum(id, temas) ? 1 : 0); }
  cand = embaralha(cand).sort(function(x, y){ return nota(y) - nota(x); });
  var foto = cand[0], cena = CENA_C4[foto];
  /* 2) as 3 legendas, todas desta cena: a do motivo em jogo + 2 outros motivos que cabem na foto (o rival primeiro) */
  function frase(k){ var ok = cena[k], L = ok.map(function(i){ return MOT[k].f[i]; });
    L.sort(function(x, y){ return (st.frUsadas[x] || 0) - (st.frUsadas[y] || 0); }); var t = L[0]; st.frUsadas[t] = (st.frUsadas[t] || 0) + 1; return t; }
  var outras = embaralha(Object.keys(cena).filter(function(k){ return k !== m; }));
  outras.sort(function(x, y){ return ((y === MOT_RIVAL[m]) * 2 + (alvosM.indexOf(y) >= 0)) - ((x === MOT_RIVAL[m]) * 2 + (alvosM.indexOf(x) >= 0)); });
  var ops = [{ k:m, t:frase(m) }]; for(var i = 0; i < outras.length && ops.length < 3; i++) ops.push({ k:outras[i], t:frase(outras[i]) });
  if(ops.length < 3) return false;
  marca(st, [foto]);
  ops = embaralha(ops); var amo = null, t1 = 0;
  tela(st, '<div class="crg-foto">' + img(foto) + '</div><h2 class="crg-q" id="crgq">Qual legenda é mais você?</h2><div class="crg-col">' +
    ops.map(function(o, k){ return '<button type="button" class="crg-op" data-k="' + k + '"><span>' + e(o.t) + '</span><span class="mk" aria-hidden="true"></span></button>'; }).join("") + "</div>",
    function(c){ var q = c.querySelector("#crgq");
      c.querySelectorAll(".crg-op").forEach(function(b){ b.onclick = function(){ if(trava) return; var k = +b.dataset.k; tq();
        if(amo == null){ amo = k; t1 = Date.now() - t0; b.classList.add("amo"); b.querySelector(".mk").textContent = "♥"; b.setAttribute("aria-pressed", "true"); q.textContent = "E qual é menos você?"; try{ b.blur(); }catch(x){} vb(8);
          /* 13/12 · Sala 33 · trava do C4 (Augusto, Elias, Nizan): a pergunta nova fica no alto e some da tela no celular; o aviso aparece logo abaixo das legendas */
          var col = c.querySelector(".crg-col"), dc = c.querySelector(".crg-dica"); if(col && !dc){ dc = document.createElement("p"); dc.className = "crg-dica"; dc.setAttribute("role", "status"); dc.style.cssText = "font-size:20px;font-weight:700;color:#F5C542;text-align:center;margin:14px 0 0"; col.parentNode.insertBefore(dc, col.nextSibling); }
          if(dc){ dc.textContent = "Agora toque na legenda que é menos você."; try{ dc.scrollIntoView({ block:"nearest", behavior:"smooth" }); }catch(x){} } return; }
        if(k === amo){ /* tocou de novo na mesma: desmarca, para ela poder trocar (antes não acontecia nada e parecia travado) */
          amo = null; b.classList.remove("amo"); b.querySelector(".mk").textContent = ""; b.setAttribute("aria-pressed", "false"); q.textContent = "Qual legenda é mais você?"; var dd = c.querySelector(".crg-dica"); if(dd) dd.textContent = ""; vb(8); return; } trava = true; b.classList.add("menos"); b.querySelector(".mk").textContent = "✕"; vb(8);
        var res = ops[amo].k === m ? "✓" : ops[k].k === m ? "✗" : "·";
        setTimeout(function(){ depois({ hipotese:a.h, motivo:m, resultado:res, ms:t1, ms_menos:Date.now() - t0, escolha:{ mais:ops[amo].k, menos:ops[k].k }, opcoes:ops.map(function(o){ return o.k + ":" + o.t; }), foto:foto }); }, 420); }; }); });
  return true; }

/* =====================================================================
   C5 · E SE… (situação nova com foto + 3 saídas; cada saída mistura motivo, sentido e jeito)
   ===================================================================== */
var SIT = [
  { id:"chuva",  f:"31", q:"E se chovesse no seu sábado livre?", ops:[
    { t:"Chamo uma amiga para um café", h:["companhia","gente","paladar"] }, { t:"Livro e chá, em silêncio", h:["silencio","calma","aprender","sozinha"] },
    { t:"Faço um bolo para a casa", h:["cuidar","paladar","olfato"] }, { t:"Organizo a semana com calma", h:["planejar"] },
    { t:"Ponho música e danço na sala", h:["musica","agito","movimento"] } ] },
  { id:"viagem", f:"33", q:"E se ganhasse uma viagem para amanhã?", ops:[
    { t:"Faço a lista do que levar", h:["planejar"] }, { t:"Vou sem roteiro nenhum", h:["deixar","novidade","viagem"] },
    { t:"Chamo a família para ir junto", h:["familia","companhia"] }, { t:"Escolho um lugar quieto perto do mar", h:["mar","calma","silencio"] },
    { t:"Junto as amigas numa aventura", h:["gente","agito","novidade"] } ] },
  { id:"cidade", f:"20", q:"E se tivesse 2 horas livres numa cidade nova?", ops:[
    { t:"Ando sem rumo, descobrindo", h:["deixar","novidade","movimento"] }, { t:"Procuro música ao vivo", h:["musica","agito","audicao"] },
    { t:"Sento num café e observo", h:["calma","paladar","visao"] }, { t:"Visito um museu", h:["aprender","visao"] },
    { t:"Puxo conversa com alguém de lá", h:["gente","companhia"] } ] },
  { id:"danca",  f:"07", q:"E se as amigas chamassem para dançar hoje?", ops:[
    { t:"Vou na hora", h:["agito","gente","movimento"] }, { t:"Prefiro um jantar só nós duas", h:["companhia","paladar","calma"] },
    { t:"Fico em casa, quietinha", h:["silencio","sozinha","calma"] }, { t:"Vou, se eu escolher o lugar", h:["planejar"] } ] },
  { id:"manha",  f:"19", q:"E se o dia amanhecesse lindo e sem compromisso?", ops:[
    { t:"Vou ver o mar", h:["mar","calma","visao"] }, { t:"Faço uma trilha no verde", h:["natureza","movimento","novidade"] },
    { t:"Cuido das minhas plantas", h:["cuidar","natureza"] }, { t:"Chamo a família para almoçar", h:["familia","paladar","gente"] },
    { t:"Deixo o dia me levar", h:["deixar"] } ] },
  { id:"mes",    f:"14", q:"E se pudesse aprender uma coisa nova este mês?", ops:[
    { t:"Crochê ou cerâmica", h:["criar","tato","calma"] }, { t:"Uma dança nova", h:["movimento","agito","musica"] },
    { t:"Uma receita de outro país", h:["paladar","novidade"] }, { t:"Um curso junto com uma amiga", h:["aprender","companhia"] },
    { t:"Montar o meu roteiro de passeios", h:["planejar","viagem"] } ] },
  { id:"domingo", f:"32", q:"E se o domingo inteiro fosse só seu?", ops:[
    { t:"Fico na rede, sem hora", h:["calma","sozinha","silencio"] }, { t:"Pego a estrada para um lugar novo", h:["viagem","novidade","deixar"] },
    { t:"Faço almoço para todo mundo", h:["familia","cuidar","paladar"] }, { t:"Planejo a semana com calma", h:["planejar"] },
    { t:"Chamo as amigas para sair", h:["gente","agito"] } ] },
  { id:"barco", f:"26", q:"E se ganhasse um passeio de barco?", ops:[
    { t:"Levo as amigas comigo", h:["gente","companhia","agito"] }, { t:"Vou sozinha, olhando o mar", h:["mar","sozinha","calma"] },
    { t:"Pergunto tudo do roteiro antes", h:["planejar"] }, { t:"Topo na hora, sem saber aonde vai", h:["deixar","novidade","viagem"] } ] },
  { id:"jardim", f:"25", q:"E se uma vizinha pedisse ajuda no jardim?", ops:[
    { t:"Ajudo e aprendo com ela", h:["aprender","cuidar"] }, { t:"Ajudo e levo um café", h:["companhia","paladar","cuidar"] },
    { t:"Ajudo, mas no meu horário", h:["planejar"] }, { t:"Chamo mais gente para ajudar", h:["gente"] },
    { t:"Faço um canteiro do meu jeito", h:["criar","natureza"] } ] } ];
/* 12/12 · Bento: cada situação aceita outras fotos da mesma cena; sai a que ainda não apareceu em nenhum Coringa */
var SIT_ALT = { chuva:["31"], viagem:["33","09"], cidade:["20","12"], danca:["07","05"], manha:["19","29","01"], mes:["14","30"], domingo:["32","06"], barco:["26"], jardim:["25","38"] };
function fotoSit(st, s){ return melhor(st, SIT_ALT[s.id] || [s.f]); }
SIT.forEach(function(s){ if(RESERVA_C5.indexOf(s.f) < 0) RESERVA_C5.push(s.f); });   /* as fotos principais das situações ficam por último para os Coringas 1 a 4 */
var DOM_C5 = function(h){ return SIT.filter(function(s){ return s.ops.some(function(o){ return o.h.indexOf(h) >= 0; }); }).length >= 2; };   /* 2 situações ou mais: cada hipótese joga 2 vezes */
function jogadaC5(st, a, depois){ st.sitUsadas = st.sitUsadas || [];
  var cand = SIT.filter(function(s){ return st.sitUsadas.indexOf(s.id) < 0 && s.ops.some(function(o){ return o.h.indexOf(a.h) >= 0; }) && s.ops.filter(function(o){ return o.h.indexOf(a.h) < 0; }).length >= 2; });
  if(!cand.length) cand = SIT.filter(function(s){ return s.ops.some(function(o){ return o.h.indexOf(a.h) >= 0; }) && s.ops.filter(function(o){ return o.h.indexOf(a.h) < 0; }).length >= 2; });   /* acabaram as novas: repete uma situação */
  if(!cand.length) return false;
  /* prefere a situação que as outras hipóteses em jogo menos precisam (para cada uma ter as 2 jogadas dela) */
  var outras = st.alvos.filter(function(x){ return x !== a && precisa(st, x); }).map(function(x){ return x.h; });
  function pesa(s){ return outras.filter(function(h){ return s.ops.some(function(o){ return o.h.indexOf(h) >= 0; }); }).length; }
  cand = embaralha(cand).sort(function(x, y){ return pesa(x) - pesa(y); });
  cand.sort(function(x, y){ return (peso(st, fotoSit(st, x)) >= 100) - (peso(st, fotoSit(st, y)) >= 100); });   /* a situação com foto ainda não vista vem antes */
  cand.sort(function(x, y){ return (st.sitUsadas.indexOf(x.id) >= 0) - (st.sitUsadas.indexOf(y.id) >= 0); });
  var s = cand[0], sf = fotoSit(st, s); st.sitUsadas.push(s.id);
  /* 22/12 · Vera (Yara 6.5, Luzia 6.1): sem foto, meia tela ficava vazia. Na Yara e na Luzia, se todas as fotos da situação já saíram, entra a que saiu há mais tempo
     (sem repetir dentro do Coringa 5). A Duda não muda: lá a situação continua só com o cartão. */
  /* 23/12 · Vicente (Duda F5 Coringa: as 4 perguntas sem foto): a Duda passa a usar a mesma regra da Yara e da Luzia */
  if(sf && peso(st, sf) >= 100){ if(true){ var vv = st.vistas || {}, alt = (SIT_ALT[s.id] || [s.f]).filter(function(id){ return FT[id] && st.usadas.indexOf(id) < 0; });
      alt.sort(function(x, y){ return (vv[x] == null ? 99 : vv[x]) - (vv[y] == null ? 99 : vv[y]); }); sf = alt[0] || null; } else sf = null; }
  if(sf) marca(st, [sf]);
  var alvo = embaralha(s.ops.filter(function(o){ return o.h.indexOf(a.h) >= 0; }))[0];
  var opp = OPOSTO[a.h] || [], resto = embaralha(s.ops.filter(function(o){ return o.h.indexOf(a.h) < 0; }));
  resto.sort(function(x, y){ return temAlgum2(y.h, opp) - temAlgum2(x.h, opp); });   /* uma saída do lado oposto, quando houver */
  var ops = embaralha([alvo, resto[0], resto[1]]);
  tela(st, (sf ? '<div class="crg-foto' + (sf === "33" && !window.AMBIENTE ? ' f9-mala' : '') + '">' + img(sf) + '</div>' : '') + '<div class="crg-card">' + e(s.q) + '</div><div class="crg-col">' +
    ops.map(function(o, k){ return '<button type="button" class="crg-op" data-k="' + k + '"><span>' + e(o.t) + "</span></button>"; }).join("") + "</div>",
    function(c){ c.querySelectorAll(".crg-op").forEach(function(b){ b.onclick = function(){ if(trava) return; trava = true; tq(); vb(8); b.classList.add("amo"); respondeu(c);
      var o = ops[+b.dataset.k], ms = Date.now() - t0;
      setTimeout(function(){ depois({ hipotese:a.h, resultado:o === alvo ? "✓" : "✗", ms:ms, escolha:{ saida:o.t, pistas:o.h }, opcoes:ops.map(function(x){ return x.t; }), situacao:s.id, foto:sf }); }, 380); }; }); });
  return true; }
function temAlgum2(L, hs){ return L.some(function(x){ return hs.indexOf(x) >= 0; }) ? 1 : 0; }

/* =====================================================================
   começar um Coringa
   ===================================================================== */
var CFG = {
  1:{ dom:DOM_C1, pode:function(h){ return fotosDe(h).length >= 2; }, reserva:["calma","gente","natureza"], jogada:jogadaC1 },
  2:{ dom:DOM_C2, pode:function(h){ return !!SENT[h]; }, reserva:["audicao","visao","paladar"], jogada:jogadaC2 },
  3:{ dom:DOM_C3, pode:function(h){ return fotosDe(h).length >= 2; }, reserva:["mar","companhia"], jogada:jogadaC3, extra:extraC3, max:2 },   /* 2 hipóteses × 2 pares + o trio de conferência (+1 desempate) */
  4:{ dom:DOM_C4, pode:function(h){ return !!motDe(h); }, reserva:["companhia","calma"], jogada:jogadaC4 },
  5:{ dom:DOM_C5, pode:DOM_C5, reserva:["planejar","novidade"], jogada:jogadaC5 } };
function joga(n, segue){
  var c = CFG[n], base = basePacote(n);
  var st = { n:n, comecou:Date.now(), jogadas:[], usadas:[], vistas:fotosVistas(), base:base, notas:notasAntes(n), segue:segue, jogada:c.jogada, extra:c.extra || null };
  base.pistas.forEach(function(p){ if(st.notas[p.hipotese] == null || Math.abs(p.nota - 5) > Math.abs(st.notas[p.hipotese] - 5)) st.notas[p.hipotese] = p.nota; });
  st.temas = uniq(aFavorAntes(n).map(function(x){ return x.h; }).concat(base.pistas.filter(function(p){ return p.nota >= 8; }).map(function(p){ return p.hipotese; }))).filter(function(h){ return fotosDe(h).length; });
  st.alvos = escolheAlvos(n, base, c.dom, c.pode, c.reserva, c.max);
  /* 14/12 · Daniel (COMANDO_UNICO item 2a, Vicente): quem tem a família forte na Fase 1 (nota 7+) vê família já na 1ª rodada do Coringa 1 */
  if(n === 1 && st.notas.familia >= 7 && c.pode("familia")){ st.alvos = st.alvos.filter(function(x){ return x.h !== "familia"; });
    st.alvos.unshift({ h:"familia", base:st.notas.familia, de:"Fase 1 (família)", pri:4 }); st.alvos = st.alvos.slice(0, 3); }
  /* 14/12 · Vera: o Coringa 3 não conversava com quem ama flor, casa e família (só cachoeira, mar, cinema, feira).
     Se ela deu 8 ou mais a família ou a cuidar (flores, horta, cozinhar para a casa), a mais forte das duas entra como 1ª hipótese do C3. */
  if(n === 3){ var cs = ["familia", "cuidar"].filter(function(h){ return st.notas[h] >= 8 && c.pode(h); }).sort(function(a, b){ return st.notas[b] - st.notas[a]; })[0];
    if(cs){ st.alvos = st.alvos.filter(function(x){ return x.h !== cs; }); st.alvos.unshift({ h:cs, base:st.notas[cs], de:"fases anteriores (" + cs + ")", pri:4 }); st.alvos = st.alvos.slice(0, c.max || 3); } }
  if(!st.alvos.length) throw new Error("sem hipóteses");
  salvaParcial(st);
  abre(); roda(st); }

/* =====================================================================
   OS GANCHOS: entre o fecho da fase n e a abertura da fase n+1 (só na prévia; fora dela este arquivo nem carrega).
   Em vez de mexer no código das Fases 1 a 5, envolve a ENTRADA da fase seguinte:
     C1 → comecar2 (o "Começar a Fase 2" do fim da F1 e a carta)   C2 → trava3 (a porta da F3, fim da F2)
     C3 → f4Motivos ("Seguir para a Fase 4")                        C4 → tiAbre ("Seguir para a Fase 5")
     C5 → f6Abre ("Seguir para a Fase 6")                           e jfAbre(n) (a tela de espera "Começar a Fase n")
   Só roda uma vez, só se a fase terminou e a seguinte ainda não andou. Falhou → a fase seguinte abre normalmente.
   ===================================================================== */
function feito(n){ var s = js("7e_coringa_c" + n); return !!(s && s.fim); }
function terminouFase(n){
  try{ if(window.LIB && LIB.info(n).terminou) return true; }catch(x){}
  try{ var m = window.FICHA && FICHA.carrega && FICHA.carrega().marcos; if(m && m["f" + n]) return true; }catch(x){}
  var rg = js("7e_regua") || {}, ti = js("7e_teste_img") || {};
  if(n === 1){ try{ return !!(typeof resp !== "undefined" && resp && resp.fase1_completa); }catch(x){ return false; } }
  if(n === 2){ try{ return !!(typeof R !== "undefined" && typeof pos !== "undefined" && R[pos] && R[pos].t === "trava3"); }catch(x){ return false; } }
  if(n === 3) return !!rg.fase3Fim;
  if(n === 4) return !!rg.fase4Fim;
  if(n === 5) return (ti.dia || 0) >= 4 || !!ti.pronto;
  return false; }
function jaSeguiu(n){ var rg = js("7e_regua") || {}, ti = js("7e_teste_img") || {};
  if(n === 1){ try{ return !!(typeof resp !== "undefined" && resp && resp.inicio_fase2); }catch(x){ return false; } }
  if(n === 2) return !!rg.intro;
  if(n === 3) return (rg.f4Rodada || []).length > 0 || !!rg.fase4Fim;
  if(n === 4) return Object.keys(ti.resp || {}).length > 0 || (ti.dia || 0) > 0;
  if(n === 5){ var f6 = js("7e_f6nova"); return !!(f6 && f6.jogadas && f6.jogadas.length) || !!(js("7e_fase6") || {}).fim; }
  return true; }
function deve(n){ try{ return !!window.NOVA_F6 && !window.CORINGAS_DESLIGA && !feito(n) && terminouFase(n) && !jaSeguiu(n); }catch(x){ return false; } }
function antes(n, segue){
  if(ov) return true;   /* já tem um Coringa na tela: ignora o toque repetido */
  if(!deve(n)) return false;
  var foi = false, uma = function(){ if(foi) return; foi = true; segue(); };
  try{ joga(n, uma); }catch(x){ console.warn("coringa " + n + " não abriu; segue a jornada", x); fecha(); uma(); }
  return true; }
function gancho(nome, n){ var o = window[nome]; if(typeof o !== "function" || o.coringa) return;
  var w = function(){ var self = this, args = arguments; if(antes(n, function(){ o.apply(self, args); })) return; return o.apply(self, args); };
  w.coringa = n; window[nome] = w; }
gancho("comecar2", 1);
gancho("trava3", 2);
gancho("f4Motivos", 3);
gancho("tiAbre", 4);
gancho("f6Abre", 5);
(function(){ var o = window.jfAbre; if(typeof o !== "function" || o.coringa) return;
  var w = function(m){ var self = this, args = arguments; if(m >= 2 && m <= 6 && antes(m - 1, function(){ o.apply(self, args); })) return; return o.apply(self, args); };
  w.coringa = "jf"; window.jfAbre = w; })();

/* para testar e para o Rei: window.CORINGAS.ler(n) · .abre(n) joga o Coringa n agora (só prévia) */
window.CORINGAS = { ler:function(n){ return js("7e_coringa_c" + n); }, deve:deve,
  abre:function(n, depois){ if(ov) return; try{ joga(+n, depois || function(){}); }catch(x){ console.warn(x); fecha(); } },
  fotos:FT, cenaC4:CENA_C4, motivos:MOT, vistas:fotosVistas };
})();
