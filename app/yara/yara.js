/* =====================================================================
   7entidos · APP DA YARA (ambiente 1, sem ?amb) · 17/12 · Sala Yara
   O app da Yara está congelado. O Daniel abriu o cadeado só para 2 itens
   (SALA33_YARA_ESCOLHAS_1612_2012, 16/12 20h12):
   (1) F7: as surpresas erravam a hora ("depois do café", "na volta da feira", "hoje à tarde" à noite;
       "À noite eu te pergunto como foi" já de noite) e esqueciam as pessoas dela
       (pista "companhia" nota 10 no Rei e nenhuma surpresa com alguém). Corrige só a F7.
   (5) Vídeo de abertura da Yara (v10) com o som em -16 LUFS (imagem igual, mesma ideia da Luzia).
   Este arquivo só é carregado quando o celular NÃO está no ambiente da Luzia nem da Duda (index.html).
   Entrada, Fases 1 a 6, Coringas e plantinha não mudam.
   ===================================================================== */
(function(){
if(window.AMBIENTE) return;

/* ---------- (1a) a hora certa nas surpresas ----------
   A IA escreve as surpresas uma vez por dia e não sabe a hora. O texto passa a acompanhar a hora do celular
   na hora em que aparece na tela (vale também para as que ela já recebeu de manhã e abre à noite). */
/* começo e fim de palavra que entendem acento (o \b não entende "manhã"); sem "lookbehind", que celular antigo não lê */
function R(t){ return { t:t, g:new RegExp("(^|[^A-Za-zÀ-ÿ])(" + t + ")(?![A-Za-zÀ-ÿ])", "gi"), um:new RegExp("^(?:" + t + ")$", "i") }; }
var NOITE = [
  [R("(depois|antes) do caf[ée] da manh[ãa]"), "$1 do jantar"],
  [R("(na hora|no momento) do caf[ée] da manh[ãa]"), "na hora do jantar"],
  [R("(no|tomando o|tomando) caf[ée] da manh[ãa]"), "no jantar"],
  [R("(depois|antes) do caf[ée]"), "$1 do jantar"],
  [R("(na hora|no momento) do caf[ée]"), "na hora do jantar"],
  [R("(depois|antes) do almo[çc]o"), "$1 do jantar"],
  [R("(na hora|no momento) do almo[çc]o"), "na hora do jantar"],
  [R("(na volta|voltando) (da feira|do mercado|da padaria|do mercadinho)"), "hoje à noite"],
  [R("(ao acordar|logo que acordar|quando acordar|logo cedo|antes de levantar|antes de sair da cama|bem cedinho|cedinho)"), "antes de dormir"],
  [R("hoje de manh[ãa]"), "hoje à noite"],
  [R("hoje (à|a) tarde"), "hoje à noite"],
  [R("no fim da tarde"), "hoje à noite"],
  [R("(n?esta|n?essa) (manh[ãa]|tarde)"), "$1 noite"],
  [R("(de|pela) manh[ãa]"), "à noite"],
  [R("(à|a) tarde"), "à noite"],
  [R("antes de (seguir|começar|encarar) o dia"), "antes de encerrar o dia"],
  [R("para (seguir|começar) o dia"), "para encerrar o dia"],
  [R("(começar|seguir) o dia"), "fechar o dia"]
];
var TARDE = [
  [R("(depois|antes) do caf[ée] da manh[ãa]"), "$1 do café da tarde"],
  [R("(na hora|no momento) do caf[ée] da manh[ãa]"), "na hora do café da tarde"],
  [R("(no|tomando o|tomando) caf[ée] da manh[ãa]"), "no café da tarde"],
  [R("(na hora|no momento) do almo[çc]o"), "no fim da tarde"],
  [R("antes do almo[çc]o"), "antes do jantar"],
  [R("(ao acordar|logo que acordar|quando acordar|logo cedo|antes de levantar|antes de sair da cama|bem cedinho|cedinho)"), "ainda hoje à tarde"],
  [R("hoje de manh[ãa]"), "hoje à tarde"],
  [R("(n?esta|n?essa) manh[ãa]"), "$1 tarde"],
  [R("(de|pela) manh[ãa]"), "à tarde"],
  [R("antes de (começar|encarar) o dia"), "antes de seguir a tarde"],
  [R("para começar o dia"), "para seguir a tarde"],
  [R("começar o dia"), "seguir a tarde"]
];
function parte(){ var h = new Date().getHours(); return h >= 5 && h < 12 ? "manha" : h >= 12 && h < 18 ? "tarde" : "noite"; }
function caixa(m, novo){ return m.charAt(0) !== m.charAt(0).toLowerCase() ? novo.charAt(0).toUpperCase() + novo.slice(1) : novo; }
function trocaHora(t, p){ var lista = p === "noite" ? NOITE : p === "tarde" ? TARDE : null; if(!lista) return t;
  lista.forEach(function(x){ t = t.replace(x[0].g, function(m, antes, nucleo){ return antes + caixa(nucleo, nucleo.replace(x[0].um, x[1])); }); }); return t; }
window.YARA_TROCA_HORA = trocaHora;   /* para o teste (ferramentas) */

/* "À noite eu te pergunto como foi." quando já é noite */
function trocaAviso(t, p){ if(p !== "noite") return t; var madrugada = new Date().getHours() < 5;
  return t.replace(/À noite eu te pergunto como foi\./g, madrugada ? "Amanhã eu te pergunto como foi." : "Mais tarde, antes de dormir, eu te pergunto como foi."); }

var ONDE = "#palco .f7e-carta, #palco .f7c-palco, #palco .f7e-meudia, #palco .f7e-segue, #palco .f7e-escolha, #palco .f7e-prim, #f7cov";
function naF7(){ if(document.getElementById("f7cov")) return true; var r = document.querySelector("#palco .rot"); return !!(r && /^Fase 7/.test((r.textContent || "").trim())); }
function arrumaTela(){ if(!naF7()) return; var p = parte(), cs = document.querySelectorAll(ONDE);
  for(var k = 0; k < cs.length; k++){ var w = document.createTreeWalker(cs[k], NodeFilter.SHOW_TEXT), n;
    while((n = w.nextNode())){ var v = n.nodeValue, v2 = trocaAviso(trocaHora(v, p), p); if(v2 !== v) n.nodeValue = v2; } } }

/* "Seu caminho" aberto na Fase 7 dizia do baú "ele só abre na Fase 7" (ela já está nela) */
function arrumaCaminho(){ var b = document.querySelector(".nc .ncbar span"), c = document.querySelector(".nc .nccap");
  if(b && c && /Fase 7/.test(b.textContent || "") && /ele só abre na Fase 7/.test(c.textContent || "")) c.textContent = c.textContent.replace("ele só abre na Fase 7", "você já está nela"); }

/* ---------- (1b) as pessoas dela ----------
   Quando o Rei aprovou "companhia" ou "gente" (nota 9 ou 10) e nenhuma surpresa do dia tem alguém,
   a última surpresa que não é a certeza ganha o convite para viver com alguém querido. Fica guardado no dia. */
var COM_ALGUEM = /(algu[ée]m|amig[ao]s?|filh[oa]s?|net[oa]s?|marido|esposa|companheir[oa]|namorad[oa]|irm[ãa]o?s?|m[ãa]e|pai|vizinh[ao]s?|fam[ií]lia|junt[oa]s?|com quem|quem voc[êe] ama|lig(ue|ar) para|mensagem para|abra[çc]|chame|convide|a dois|roda de)/i;
function pistaDeGente(){ try{ var r = JSON.parse(localStorage.getItem("7e_rei") || "null"); return ((r && r.pistas) || []).some(function(p){ var h = p && (p.hip || p.hipotese); return (h === "companhia" || h === "gente") && p.nota >= 9; }); }catch(x){ return false; } }
window.F7_ANTES_DE_GUARDAR = function(rei){ var L2 = (rei && rei.sugestoes) || []; if(!L2.length || !pistaDeGente()) return;
  if(L2.some(function(g){ return COM_ALGUEM.test(g.texto || ""); })) return;
  for(var i = L2.length - 1; i >= 0; i--){ var g = L2[i]; if(g.certeza || g.tipo === "certeza" || !g.texto) continue;
    g.texto = String(g.texto).replace(/[\s.!…]+$/, "") + ". Se der, chame alguém que você ama para viver isso junto."; g.yaraPessoas = true; return; }
  var g0 = L2[0]; if(g0 && g0.texto){ g0.texto = String(g0.texto).replace(/[\s.!…]+$/, "") + ". Se der, chame alguém que você ama para viver isso junto."; g0.yaraPessoas = true; } };

/* ---------- (5) vídeo de abertura da Yara com o som em -16 LUFS (mesma imagem) ---------- */
function videoYara(){ var v = document.querySelector('video[src*="video-abertura-v10.mp4"]'); if(!v) return;
  v.setAttribute("src", v.getAttribute("src").replace("video-abertura-v10.mp4", "video-abertura-v10-16.mp4")); try{ v.load(); }catch(e){} }

var pend = 0;
function tudo(){ pend = 0; try{ videoYara(); }catch(e){} try{ arrumaTela(); }catch(e){} try{ arrumaCaminho(); }catch(e){} }
function liga(){ new MutationObserver(function(){ if(!pend) pend = setTimeout(tudo, 30); }).observe(document.documentElement, { childList:true, subtree:true, characterData:true }); tudo(); }
if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", liga); else liga();
})();
