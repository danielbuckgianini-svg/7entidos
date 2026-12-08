/* =====================================================================
   7entidos · O GUARDA-CHUVA COM O AKINATOR (08/12, ordem do Daniel 08h36, pendência fases67-teste-0812)
   SÓ NA PRÉVIA (fora da prévia este arquivo não faz nada).

   A inteligência é uma só e é cumulativa: da Fase 1 à 7, cada fase lê tudo o que veio antes.
   Ela guarda CHANCES para 4 hipóteses (cada uma é o "suco" de uma fase):
     tema    (Fase 1)  natureza, pessoas, aconchego, calma, alegria, memória
     sentido (Fase 2)  visão, audição, tato, olfato, paladar, equilíbrio, corpo
     motivo  (Fases 3 e 4)  soc, pau, sen, con, jei, des
     tipo    (Fase 5)  ext, abe, gen, org, cal
   e um fato: "o seu 10" (Fase 3).
   De onde vêm as chances: TODAS as pistas da ficha (7e_ficha), de todas as mecânicas, pelas peças de cada pista
   (sentidos, motivo, temas do rótulo), pesadas pela força da pista; mais o pacote da Fase 6 (fase6-resumo.js):
   nível nos jogos, os motivos e o tipo. Depois, cada resposta de Akinator (Carta Coringa, Fase 6, Chave, Fase 7)
   multiplica as chances. A correção dela sempre vence (vira certeza na hora; a pista antiga vai para "Os nãos").

   Força de uma hipótese: forte = chegou à META; média = 50% ou mais; fraca = abaixo disso.
   META e LIMITE ficam aqui em cima, fáceis de trocar (ainda vão ser validados por estudo).
   Guardado só no celular: localStorage "7e_guarda_chuva".
   ===================================================================== */
(function(){
if(typeof PREVIA === "undefined" || !PREVIA) return;

/* ====== números fáceis de trocar ====== */
var META = 0.90;               /* certeza para liberar a Fase 7 (provisório, pendência estudo-certeza-fase6-0812) */
var LIMITE_FASE6 = 15;         /* trava de segurança: a Fase 6 nunca passa disso (para não cansar) */
var CORINGA_POR_FASE = 2;      /* no máximo 2 perguntas na Carta Coringa do fim de cada fase */
var RESPOSTA = { sim:4, prov:2, naosei:1, provnao:0.5, nao:0.25 };   /* quanto cada resposta pesa */
var ESCOLHIDA = 3, NAO_ESCOLHIDA = 0.6;                              /* escolha entre opções */

var K = "7e_guarda_chuva";
function TM(){ return window.F1_TEMAS || { ORDEM:[], temasDe:function(){ return []; } }; }
var DIMS = {
  tema:    { fase:1, ids:["natureza","pessoas","aconchego","calma","alegria","memoria"] },
  sentido: { fase:2, ids:["visao","audicao","tato","olfato","paladar","equilibrio","corpo"] },
  motivo:  { fase:4, ids:["soc","pau","sen","con","jei","des"] },
  tipo:    { fase:5, ids:["ext","abe","gen","org","cal"] }
};
/* textos do roteiro aprovado (https://claude.ai/artifact/LCdm4K35Azxwx1jVkZ7Vor) */
var NOME = {
  tema:    { natureza:"Natureza", pessoas:"Pessoas", aconchego:"Aconchego", calma:"Calma", alegria:"Alegria", memoria:"Memória" },
  sentido: { visao:"Visão", audicao:"Audição", tato:"Tato", olfato:"Olfato", paladar:"Paladar", equilibrio:"Equilíbrio", corpo:"Corpo" },
  motivo:  { soc:"Quem eu amo", pau:"Desligar", sen:"A sensação", con:"Recompensa", jei:"Do meu jeito", des:"Desafio" },
  tipo:    { ext:"Sol de verão", abe:"Mar aberto", gen:"Jardim", org:"Raiz", cal:"Lago calmo" }
};
var LUGAR = { natureza:"perto do verde ou da água", pessoas:"perto de quem você gosta", aconchego:"num cantinho quentinho de casa",
  calma:"no silêncio, sem pressa", alegria:"com música e movimento", memoria:"com coisas que lembram a sua história" };
var MOT_FRASE = { jei:"fazendo do seu jeito, no seu tempo", con:"quando tem um agrado no fim", soc:"com quem você ama do lado",
  sen:"prestando atenção no cheiro, no som e no toque", pau:"quando consegue desligar a cabeça", des:"quando se desafia e vê que consegue" };
var MOT_CENARIO = { jei:"arrumar o seu cantinho, sem hora pra acabar", con:"dar uma geral na casa e depois um doce caprichado", soc:"café com a amiga de sempre",
  sen:"caminhar descalça sentindo a grama", pau:"cochilo na rede, sem celular", des:"aprender uma receita nova e difícil" };
var TIPO_FRASE = { ext:"tem energia pra dar e vender", abe:"gosta de novidade", gen:"cuida de tudo com carinho", org:"valoriza o que é seu de sempre", cal:"precisa de calma pra recarregar" };
var MOT_PERGUNTA = { soc:"Quando o dia foi pesado, você quer alguém por perto?", jei:"Você gosta mais quando ninguém te apressa?", con:"Um agrado no fim te anima a começar?",
  sen:"Você repara no cheiro, no som e na textura das coisas?", pau:"Às vezes o melhor é não pensar em nada?", des:"Você gosta de tentar algo difícil até conseguir?" };
var TRIO = { natureza:["Trilha curta num parque","Pé na areia no fim da tarde","Regar as plantas da varanda"], pessoas:["Almoço de domingo com a família","Café com uma amiga","Conversa na praça"],
  aconchego:["Manta e chá no sofá","Banho quente demorado","Cheiro de bolo no forno"], calma:["Rede na sombra","Ouvir a chuva na janela","Pintar devagar"],
  alegria:["Dançar música antiga na sala","Feira cheia de cor","Rir de vídeo com a família"], memoria:["Rever fotos antigas","Cozinhar a receita da mãe","Ouvir a música de quando era jovem"] };
/* perguntas de sim ou não sobre o sentido (novas, simples; Daniel pode trocar) */
var SENT_PERGUNTA = { visao:"Você repara primeiro no que vê: cores, luz, paisagem?", audicao:"Um som bom muda o seu dia?", tato:"Coisas macias, tipo cobertor, te acalmam?",
  olfato:"Um cheiro bom te leva longe?", paladar:"Um sabor gostoso faz o seu dia valer?", equilibrio:"Você prefere um ritmo mais calmo?", corpo:"Você sente logo quando o corpo pede uma pausa?" };

function ler(){ var s = null; try{ s = JSON.parse(localStorage.getItem(K) || "null"); }catch(e){} if(!s || s.v !== 1) s = { v:1, ev:[], corr:{}, feitas:{}, dez:null, coringa:{} }; return s; }
function grava(s){ try{ localStorage.setItem(K, JSON.stringify(s)); }catch(e){} }
var FPESO = { forte:1, media:0.6, fraca:0.3 };

/* ---------- 1. o que TODAS as pistas da ficha dizem (de todas as mecânicas) ---------- */
function daFicha(){
  var W = { tema:{}, sentido:{}, motivo:{}, tipo:{} }, porFase = {}, lista = [];
  function soma(d, k, v){ if(DIMS[d] && DIMS[d].ids.indexOf(k) >= 0) W[d][k] = (W[d][k] || 0) + v; }
  var R = null; try{ R = window.F6_RESUMO ? F6_RESUMO() : null; }catch(e){}    /* também deixa a ficha em dia */
  var F = null; try{ F = FICHA.carrega(); }catch(e){} if(!F) return { W:W, porFase:porFase, lista:lista, R:R };
  var G = F.gavetas || {};
  ["gostos","jogo","regua","fase4","fase5"].forEach(function(g){ (G[g] || []).forEach(function(p){
    if(!p || p.recomecou) return;
    var w = FPESO[p.forca] || 0.6, x = p.extra || {}, pc = p.pecas || {};
    var n = x.numero != null ? +x.numero : null;                              /* régua: 7 a 10 soma, 0 a 3 tira */
    if(n != null) w *= n >= 7 ? 1 : n <= 3 ? -0.5 : 0.3;
    (pc.sentidos || []).forEach(function(sid){ soma("sentido", sid, w); });
    if(pc.motivo) soma("motivo", pc.motivo, w);
    if(x.segundo) soma("motivo", x.segundo, w / 2);
    if(x.motivo_porque) soma("motivo", x.motivo_porque, w);
    TM().temasDe(p.rotulo || p.item || "").forEach(function(t){ soma("tema", t, w); });
    if(p.tipo === "hipotese" && DIMS.tema.ids.indexOf(p.item) >= 0) soma("tema", p.item, 1.5 * w);
    if(p.tipo === "teste-imagens") soma("tipo", p.rotulo, 3);
    var f = p.fase || ({ gostos:1, jogo:2, regua:3, fase4:4, fase5:5 })[g];
    porFase[f] = porFase[f] || {}; porFase[f][p.tipo] = (porFase[f][p.tipo] || 0) + 1;
    lista.push({ fase:f, tipo:p.tipo, rotulo:p.rotulo || p.item || "", forca:p.forca || "media" });
  }); });
  /* 08/12 (furo apontado pela Central): as telas antigas das Fases 4 e 5 (7e_descoberta_10, 7e_fase5), quando existirem no celular */
  try{ var d10 = JSON.parse(localStorage.getItem("7e_descoberta_10") || "null");
    if(d10){ (d10.top || []).forEach(function(id, i){ soma("motivo", id, i === 0 ? 1 : 0.5); }); if(d10.ingrediente) soma("motivo", d10.ingrediente, 1); porFase[4] = porFase[4] || {}; porFase[4]["descoberta-10"] = 1; } }catch(e){}
  try{ var f5 = JSON.parse(localStorage.getItem("7e_fase5") || "null");
    if(f5){ (f5.ensinou || []).forEach(function(x){ if(x && x.motivo) soma("motivo", x.motivo, 1); });
      (f5.aceitas || []).forEach(function(id){ TM().temasDe(id).forEach(function(t){ soma("tema", t, 0.6); }); });
      Object.keys(f5.nao || {}).forEach(function(id){ TM().temasDe(id).forEach(function(t){ soma("tema", t, -0.3); }); });
      porFase[5] = porFase[5] || {}; porFase[5]["para-agora"] = (f5.aceitas || []).length + (f5.ensinou || []).length + Object.keys(f5.nao || {}).length; } }catch(e){}
  if(R){
    Object.keys(R.fase2.niveis || {}).forEach(function(sid){ soma("sentido", sid, 2 * R.fase2.niveis[sid]); });
    (R.fase2.repetiu || []).forEach(function(sid){ soma("sentido", sid, 0.5); });
    (R.fase4.motivos || []).forEach(function(m){ soma("motivo", m.id, m.pontos); });
    if(R.fase5.tipo) soma("tipo", R.fase5.tipo.id, 2);
  }
  return { W:W, porFase:porFase, lista:lista, R:R };
}

/* ---------- 2. as chances (o que a ficha diz × cada resposta do Akinator) ---------- */
var cache = null;
function calcula(){
  var base = daFicha(), s = ler(), out = { base:base, s:s, P:{} };
  Object.keys(DIMS).forEach(function(d){
    var p = {};
    DIMS[d].ids.forEach(function(k){ p[k] = Math.max(0.2, 1 + (base.W[d][k] || 0)); });
    s.ev.forEach(function(e){ if(e.dim === d && p[e.h] != null) p[e.h] *= e.f; });
    var tot = 0; Object.keys(p).forEach(function(k){ tot += p[k]; }); Object.keys(p).forEach(function(k){ p[k] /= tot; });
    if(s.corr[d]) Object.keys(p).forEach(function(k){ p[k] = k === s.corr[d] ? 1 : 0; });
    out.P[d] = p;
  });
  cache = out; return out;
}
function C(){ return cache || calcula(); }
function dist(d){ var p = C().P[d]; return Object.keys(p).map(function(k){ return { id:k, nome:NOME[d][k], p:p[k] }; }).sort(function(a, b){ return b.p - a.p; }); }
function certeza(d){ return dist(d)[0].p; }
function topo(d){ return dist(d)[0]; }
function forca(p){ return p >= META ? "forte" : p >= 0.5 ? "media" : "fraca"; }

/* o seu 10 (Fase 3): forte se a régua teve certeza ou se ela confirmou; fraco se ela disse que não */
function dez(){ var R = C().base.R, s = C().s; var d = R && R.fase3 && R.fase3.dez; if(!d) return null;
  var n = (R.fase3.notas || []).find(function(x){ return x.numero === 10 && x.rotulo === d.rotulo; });
  var f = s.dez === "sim" ? "forte" : s.dez === "nao" ? "fraca" : (n && n.certeza != null && n.certeza >= 0.5 ? "forte" : "media");
  return { rotulo:d.rotulo, motivo:d.motivo, forca:f }; }

/* ---------- 3. respostas ---------- */
function aplica(lista, fonte, qid){ var s = ler();
  lista.forEach(function(e){ s.ev.push({ dim:e.dim, h:e.h, f:e.f, fonte:fonte, em:Date.now() }); });
  if(qid) s.feitas[qid] = fonte; grava(s); cache = null; }
function respostaSimNao(dim, h, r, fonte, qid){ aplica([{ dim:dim, h:h, f:RESPOSTA[r] || 1 }], fonte, qid); }
/* escolheu uma opção: o que estava nela sobe; o que estava nas outras desce um pouco */
function escolha(opcoes, k, fonte, qid){ var L = [];
  opcoes.forEach(function(o, i){ (o.hip || []).forEach(function(x){ L.push({ dim:x.dim, h:x.h, f:i === k ? ESCOLHIDA : NAO_ESCOLHIDA }); }); });
  aplica(L, fonte, qid); }
/* a correção dela sempre vence: vira certeza; a antiga vai para "Os nãos" */
function corrige(dim, novo, fonte){ var s = ler(), antigo = topo(dim);
  s.corr[dim] = novo; grava(s); cache = null;
  try{ if(antigo && antigo.id !== novo) FICHA.nao(6, { id:"gc:nao:" + dim + ":" + antigo.id, tipo:"correcao-guarda-chuva", item:antigo.id, rotulo:antigo.nome, forca:"forte", extra:{ dim:dim, fonte:fonte } }); }catch(e){}
  try{ FICHA.anotaCorrecao(6, { id:"gc:corr:" + dim, tipo:"correcao", item:novo, rotulo:NOME[dim][novo], de:antigo ? antigo.nome : null, para:NOME[dim][novo] }); }catch(e){} }
function tira(dim, fonte){ var s = ler(), t = topo(dim); s.ev.push({ dim:dim, h:t.id, f:0.05, fonte:fonte, em:Date.now() }); grava(s); cache = null;
  try{ FICHA.nao(6, { id:"gc:nao:" + dim + ":" + t.id, tipo:"correcao-guarda-chuva", item:t.id, rotulo:t.nome, forca:"forte", extra:{ dim:dim, fonte:fonte } }); }catch(e){} }
function confirmaDez(sim){ var s = ler(); s.dez = sim ? "sim" : "nao"; grava(s); cache = null; }
function feita(qid){ return !!ler().feitas[qid]; }

/* ---------- 4. a próxima pergunta (Akinator): a que mais separa as hipóteses em dúvida ---------- */
function perguntaDe(dim, h){
  if(dim === "tema") return "Você se sente bem " + LUGAR[h] + "?";
  if(dim === "motivo") return MOT_PERGUNTA[h];
  if(dim === "tipo") return "Você " + TIPO_FRASE[h] + "?";
  if(dim === "sentido") return SENT_PERGUNTA[h];
}
function proxima(dims, fonte){
  var cand = [];
  dims.forEach(function(d){ if(d === "dez"){ var z = dez(); if(z && z.forca === "media" && !feita("dez")) cand.push({ dim:"dez", h:null, ganho:0.3, texto:"O seu 10 é “" + z.rotulo + "”?", qid:"dez" }); return; }
    if(certeza(d) >= META) return;
    dist(d).slice(0, 3).forEach(function(x){ var qid = "sn:" + d + ":" + x.id; if(feita(qid)) return;
      cand.push({ dim:d, h:x.id, ganho:x.p * (1 - x.p) + (1 - certeza(d)) * 0.1, texto:perguntaDe(d, x.id), qid:qid }); }); });
  cand.sort(function(a, b){ return b.ganho - a.ganho; });
  return cand[0] || null;
}
function duvidas(dims){ return (dims || Object.keys(DIMS)).filter(function(d){ return certeza(d) < META; }); }
function pronto(){ return duvidas().length === 0; }

window.GC = { META:META, LIMITE_FASE6:LIMITE_FASE6, RESPOSTA:RESPOSTA, DIMS:DIMS, NOME:NOME, LUGAR:LUGAR, MOT_FRASE:MOT_FRASE, MOT_CENARIO:MOT_CENARIO,
  TIPO_FRASE:TIPO_FRASE, TRIO:TRIO, MOT_PERGUNTA:MOT_PERGUNTA,
  atualiza:function(){ cache = null; return calcula(); }, dist:dist, certeza:certeza, topo:topo, forca:forca, dez:dez,
  aplica:aplica, respostaSimNao:respostaSimNao, escolha:escolha, corrige:corrige, tira:tira, confirmaDez:confirmaDez, feita:feita,
  marca:function(qid, fonte){ var s = ler(); s.feitas[qid] = fonte || 1; grava(s); },
  perguntaDe:perguntaDe, proxima:proxima, duvidas:duvidas, pronto:pronto,
  porFase:function(){ return C().base.porFase; }, pistas:function(){ return C().base.lista; }, estado:ler, grava:grava };

/* =====================================================================
   A CARTA CORINGA do fim de cada fase (1 a 5): validação fria do suco daquela fase, SÓ do que ficou em dúvida.
   Até 2 perguntas de Sim · Provavelmente · Não sei · Provavelmente não · Não. Se não tem dúvida, não aparece.
   ===================================================================== */
var FASE_DIMS = { 1:["tema"], 2:["sentido"], 3:["dez","motivo"], 4:["motivo"], 5:["tipo"] };
var css = document.createElement("style");
css.textContent =
 "#gccor{position:fixed;inset:0;z-index:9993;background:rgba(5,9,26,.86);display:flex;align-items:center;justify-content:center;padding:16px;font:400 18px/1.45 Manrope,system-ui,sans-serif;color:#f4ecdc}" +
 "#gccor .cx{width:100%;max-width:440px;background:linear-gradient(160deg,#1c2b5e,#101a3a);border:2px solid #b98cff;border-radius:22px;padding:22px 18px;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,.5)}" +
 "#gccor .ct{font:700 15px Manrope,system-ui,sans-serif;color:#d8c4ff;letter-spacing:.04em;margin-bottom:6px}" +
 "#gccor h2{font:600 24px/1.3 Fraunces,Georgia,serif;margin:6px 0 16px}" +
 "#gccor .gr{display:grid;gap:8px}#gccor button{all:unset;cursor:pointer;min-height:56px;border-radius:16px;font-weight:800;font-size:18px;display:flex;align-items:center;justify-content:center;background:#203064;border:1.5px solid rgba(169,179,209,.4)}" +
 "#gccor button.s{background:#f5c542;color:#15110a;border-color:#f5c542}#gccor .pula{min-height:48px;background:none;border:0;color:#a9b3d1;font-size:18px;text-decoration:underline;margin-top:6px}";
document.head.appendChild(css);
function e(t){ return String(t == null ? "" : t).replace(/[&<>"']/g, function(c){ return { "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]; }); }
var OPCOES = [["sim","Sim"],["prov","Provavelmente"],["naosei","Não sei"],["provnao","Provavelmente não"],["nao","Não"]];
function coringa(fase, dims, opts){
  opts = opts || {}; var max = opts.max || CORINGA_POR_FASE, feitas = 0, fonte = opts.fonte || ("coringa-f" + fase);
  return new Promise(function(fim){
    function proximaTela(){
      GC.atualiza(); var q = feitas < max ? proxima(dims, fonte) : null;
      var el = document.getElementById("gccor"); if(el) el.remove();
      if(!q) return fim(feitas);
      el = document.createElement("div"); el.id = "gccor"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Carta Coringa");
      el.innerHTML = '<div class="cx"><div class="ct">' + e(opts.titulo || "Carta Coringa") + '</div><h2>' + e(q.texto) + '</h2><div class="gr">' +
        (q.dim === "dez" ? '<button class="s" data-r="sim">Sim</button><button data-r="nao">Não</button>'
                         : OPCOES.map(function(o, i){ return '<button' + (i === 0 ? ' class="s"' : '') + ' data-r="' + o[0] + '">' + o[1] + '</button>'; }).join("")) +
        '</div><button class="pula" data-r="pula">Agora não</button></div>';
      document.body.appendChild(el);
      el.addEventListener("click", function(ev){ var b = ev.target.closest("button[data-r]"); if(!b) return; var r = b.dataset.r;
        try{ click(); }catch(x){}
        if(r === "pula"){ el.remove(); return fim(feitas); }
        if(q.dim === "dez"){ confirmaDez(r === "sim"); GC.marca("dez", fonte); }
        else respostaSimNao(q.dim, q.h, r, fonte, q.qid);
        feitas++; proximaTela(); });
    }
    proximaTela();
  });
}
GC.coringa = coringa; GC.FASE_DIMS = FASE_DIMS;
document.addEventListener("7e-fase-terminou", function(ev){
  var n = ev.detail && ev.detail.fase; if(!FASE_DIMS[n]) return;
  var s = ler(); if(s.coringa[n]) return; s.coringa[n] = Date.now(); grava(s);
  setTimeout(function(){ coringa(n, FASE_DIMS[n]); }, 1400);
});
})();
