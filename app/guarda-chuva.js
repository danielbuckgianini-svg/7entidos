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
if(typeof PREVIA === "undefined" || !(PREVIA || (typeof F67_NOVAS !== "undefined" && F67_NOVAS))) return;   /* 10/12: no oficial, só a inteligência que as Fases 6 e 7 leem; a Carta Coringa das Fases 1 a 5 fica só na prévia */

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
   OS CORINGAS 1 A 5 (nova inteligência, Bloco 2, decisões do Daniel em 08/12). Um em cada passagem de fase (1→2 … 5→6).
   1. Bola de neve: cada Coringa olha TUDO o que veio antes (as dimensões de todas as fases até ali) e testa HIPÓTESES
      que cruzam duas dimensões (ex.: tema da Fase 1 × sentido da Fase 2). Nunca devolve uma escolha dela (eco):
      as cenas são sempre novas e nenhuma é igual a algo que ela escolheu.
   2. Formatos: duas cenas ("Sábado à tarde, o que você escolhe?"), trio ("qual fica de fora?") e quente · morno · frio.
      Nunca "isso combina com você?".
   3. Aposta escondida: antes de cada pergunta o app aposta a resposta. 100% invisível (só fica guardada, para medir a calibragem).
   4. Para quando tem certeza: de 1 a 5 perguntas por Coringa, com 1 pegadinha honesta (uma cena que o app aposta que ela NÃO quer).
   5. Entrega para a Fase 6 (GC.entrega()): hipóteses com placar de 0 a 10, a lista do que sobrou e as contradições;
      e a calibragem: quando o app diz 8 de 10, quantas vezes acertou.
   ===================================================================== */
var CORINGA_MIN = 1, CORINGA_MAX = 5;
/* cada Coringa olha as dimensões de todas as fases até ali */
var FASE_DIMS = { 1:["tema","sentido"], 2:["tema","sentido"], 3:["tema","sentido","motivo"], 4:["tema","sentido","motivo"], 5:["tema","sentido","motivo","tipo"] };
var NOVA_DIM = { 1:"tema", 2:"sentido", 3:"motivo", 4:"motivo", 5:"tipo" };   /* a dimensão da fase que acabou entra em toda hipótese */
/* pedaços das cenas (PROVISÓRIOS, o Daniel pode trocar): o jeito de cada sentido e de cada tipo */
var SENT_CENA = { visao:"reparando nas cores e na luz", audicao:"ouvindo os sons em volta", tato:"sentindo tudo com as mãos", olfato:"sentindo o cheiro no ar",
  paladar:"com algo gostoso para provar", equilibrio:"num ritmo bem tranquilo", corpo:"sentindo o corpo relaxar" };
var TIPO_CENA = { ext:"com gente e movimento em volta", abe:"de um jeito que você nunca experimentou", gen:"cuidando de alguém com carinho", org:"no seu lugar de sempre", cal:"sem pressa nenhuma" };
function qualif(dim, h){ return dim === "sentido" ? SENT_CENA[h] : dim === "motivo" ? MOT_FRASE[h] : dim === "tipo" ? TIPO_CENA[h] : ""; }
/* o que ela já escolheu (para nunca devolver) */
function escolhidos(){ var o = {}; try{ var G = FICHA.carrega().gavetas || {};
  ["gostos","jogo","regua","fase4","fase5"].forEach(function(g){ (G[g] || []).forEach(function(p){ [p.rotulo, p.item].forEach(function(t){ if(t) o[String(t).toLowerCase()] = 1; }); }); }); }catch(x){}
  return o; }
/* as atividades já mostradas ficam guardadas: a próxima cena usa uma que ela ainda não viu */
/* 10/12 · Vicente 3.5 (Bloco E): nunca oferecer o que ela recusou. Palavras de tudo o que está nos "nãos" e do que ela pôs de 0 a 3 na régua */
function recusadas(){ var o = {}; try{ var G = FICHA.carrega().gavetas || {};
  (G.naos || []).forEach(function(p){ if(p.tipo === "correcao-guarda-chuva") return; [].concat(p.rotulos || [], p.itens || [], p.rotulo || [], p.item || []).forEach(function(t){ Object.assign(o, palavras(t)); }); });
  (G.regua || []).forEach(function(p){ if(p.extra && p.extra.numero != null && +p.extra.numero <= 3) [p.rotulo, p.item].forEach(function(t){ Object.assign(o, palavras(t)); }); });
  ["situacao","quando","nenhuma","jogo"].forEach(function(w){ delete o[w]; }); }catch(x){}
  return o; }
function recusou(t){ try{ if(FICHA.recusouTexto) return FICHA.recusouTexto(t); }catch(x){} var R = recusadas(); return Object.keys(palavras(t)).some(function(w){ return R[w]; }); }
function atividade(tema){ var ja = escolhidos(), L = (TRIO[tema] || []).filter(function(t){ return !ja[t.toLowerCase()] && !recusou(t); });
  if(!L.length){ L = Object.keys(TRIO).filter(function(k){ return k !== tema; }).reduce(function(a, k){ return a.concat(TRIO[k]); }, []).filter(function(t){ return !ja[t.toLowerCase()] && !recusou(t); }).slice(0, 3); }
  if(!L.length) L = ["Uma tarde livre"];
  var s = ler(), u = (s.usadas = s.usadas || {}), n = u[tema] = (u[tema] || 0) + 1; grava(s); return L[(n - 1) % L.length]; }
/* o que já foi perguntado (o texto das cenas): nunca repete */
function jaPerguntou(q){ var s = ler(), P = s.perguntadas || {}; return q.cenas.some(function(c){ return P[c.t]; }); }
function marcaPerguntada(q){ var s = ler(); s.perguntadas = s.perguntadas || {}; q.cenas.forEach(function(c){ s.perguntadas[c.t] = Date.now(); }); grava(s); }
/* uma cena = a atividade do tema + o jeito das outras dimensões */
/* 10/12 · Vicente 3.5: frase clara. "iguais" = o que é igual em todas as opções da pergunta: não aparece (não ajuda a escolher) */
function cena(h, iguais){ var tema = h.tema || topo("tema").id, partes = [];
  var t = atividade(tema);
  /* 08/12 · revisão da Fase 6: sem pedaço que repete palavra ("Cheiro de bolo no forno, sentindo o cheiro no ar, prestando atenção no cheiro…") */
  var vistas = palavras(t);
  ["sentido","motivo","tipo"].forEach(function(d){ if(!h[d] || (iguais && iguais[d])) return; var q = qualif(d, h[d]), w = palavras(q);
    if(Object.keys(w).some(function(x){ return vistas[x]; })) return; partes.push(q); Object.keys(w).forEach(function(x){ vistas[x] = 1; }); });
  return t + (partes.length ? ", " + partes.join(", ") : ""); }
function palavras(t){ var o = {}; String(t || "").toLowerCase().replace(/[^a-zà-ú ]/g, " ").split(/\s+/).forEach(function(w){ if(w.length >= 5) o[w] = 1; }); return o; }
/* as chances de uma cena (produto das chances das suas peças) */
function pCena(h){ var p = 1; Object.keys(h).forEach(function(d){ p *= (C().P[d] || {})[h[d]] || 0; }); return p; }
function segundo(d){ return dist(d)[1]; }
function terceiro(d){ return dist(d)[2]; }
/* hipóteses cruzadas: a dimensão nova × cada dimensão anterior */
function pares(fase){ var ds = FASE_DIMS[fase] || [], nv = NOVA_DIM[fase], L = [];
  ds.forEach(function(d){ if(d !== nv) L.push([nv, d]); }); if(!L.length && ds.length > 1) L.push([ds[0], ds[1]]); return L; }
function placar(par){ return Math.round(10 * certeza(par[0]) * certeza(par[1])); }
function hipotese(par){ var h = {}; h[par[0]] = topo(par[0]).id; h[par[1]] = topo(par[1]).id; return h; }
function txtHip(par){ return par.map(function(d){ return NOME[d][topo(d).id]; }).join(" + "); }
function incerto(par){ return certeza(par[0]) <= certeza(par[1]) ? par[0] : par[1]; }
/* monta a próxima pergunta */
function montaPergunta(fase, k, pegaJa){
  var L = pares(fase).filter(function(par){ return certeza(par[0]) < META || certeza(par[1]) < META; })
    .map(function(par){ var u = incerto(par), c = certeza(u); return { par:par, u:u, ganho:c * (1 - c) + (1 - certeza(par[0]) * certeza(par[1])) * 0.2 }; })
    .sort(function(a, b){ return b.ganho - a.ganho; });
  if(!L.length) return null; var it = L[0], par = it.par, u = it.u, A = hipotese(par);
  if(pegaJa){   /* pegadinha honesta: a cena que o app aposta que ela NÃO quer (o último colocado nas duas dimensões) */
    var H = {}; par.forEach(function(d){ var dd = dist(d); H[d] = dd[dd.length - 1].id; });
    return { tipo:"qmf", par:par, cenas:[{ h:H, t:cena(H) }], pegadinha:true, aposta:"frio" }; }
  var fmt = ["duas","trio","qmf"][k % 3];
  if(fmt === "trio" && dist(u).length >= 3){
    var igT = {}; par.forEach(function(d){ if(d !== u) igT[d] = 1; });
    var cs = [topo(u), segundo(u), terceiro(u)].map(function(x){ var h = Object.assign({}, A); h[u] = x.id; return { h:h, t:cena(h, igT) }; });
    var menor = cs.slice().sort(function(a, b){ return pCena(a.h) - pCena(b.h); })[0];
    return { tipo:"trio", par:par, u:u, cenas:embaralha(cs), aposta:menor.t }; }
  if(fmt === "qmf"){ var pa = pCena(A) / Math.max(1e-6, certeza(par[0]) * certeza(par[1]));
    return { tipo:"qmf", par:par, cenas:[{ h:A, t:cena(A) }], aposta:certeza(par[0]) * certeza(par[1]) >= 0.5 ? "quente" : "morno" }; }
  var B = Object.assign({}, A); B[u] = segundo(u).id;
  var outra = par[0] === u ? par[1] : par[0]; if(certeza(outra) < META) B[outra] = segundo(outra).id;   /* as duas em dúvida: a cena B muda as duas */
  var igD = {}; par.forEach(function(d){ if(A[d] === B[d]) igD[d] = 1; });
  var cA = { h:A, t:cena(A, igD) }, cB = { h:B, t:cena(B, igD) };
  return { tipo:"duas", par:par, u:u, cenas:embaralha([cA, cB]), aposta:pCena(A) >= pCena(B) ? cA.t : cB.t }; }
/* só para o modo demonstração da prévia: uma pergunta de exemplo com o que o app acha hoje (não grava nada) */
function perguntaDemo(fase){ var u0 = JSON.stringify(ler().usadas || {}), q = perguntaDemo2(fase), s = ler(); s.usadas = JSON.parse(u0); grava(s); return q; }   /* devolve o contador de cenas como estava */
function perguntaDemo2(fase){ var par = pares(fase)[0], A = hipotese(par), u = incerto(par), B = Object.assign({}, A); B[u] = segundo(u).id;
  return { tipo:"duas", par:par, u:u, cenas:embaralha([{ h:A, t:cena(A) }, { h:B, t:cena(B) }]), aposta:cena(A), demo:true }; }
function embaralha(a){ a = a.slice(); for(var i = a.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
/* aplica a resposta (a evidência cruza as dimensões da cena) */
var QMF = { quente:2.5, morno:1, frio:0.4 };
function aplicaResposta(q, r, fonte){ var L = [];
  if(q.tipo === "duas"){ q.cenas.forEach(function(c, i){ Object.keys(c.h).forEach(function(d){ var outra = q.cenas[1 - i].h[d]; if(outra === c.h[d]) return;
      L.push({ dim:d, h:c.h[d], f:i === r ? ESCOLHIDA : NAO_ESCOLHIDA }); }); }); }
  else if(q.tipo === "trio"){ q.cenas.forEach(function(c, i){ L.push({ dim:q.u, h:c.h[q.u], f:i === r ? 0.45 : 1.35 }); }); }
  else { var c = q.cenas[0]; Object.keys(c.h).forEach(function(d){ L.push({ dim:d, h:c.h[d], f:QMF[r] }); }); }
  aplica(L, fonte); }
function respostaTexto(q, r){ return q.tipo === "qmf" ? r : q.cenas[r].t; }

/* ---------- a tela da Carta Coringa ---------- */
var css = document.createElement("style");
css.textContent =
 "#gccor{position:fixed;inset:0;z-index:9993;background:rgba(5,9,26,.86);display:flex;align-items:center;justify-content:center;padding:16px;font:400 18px/1.45 Manrope,system-ui,sans-serif;color:#f4ecdc}" +
 "#gccor .cx{width:100%;max-width:440px;max-height:92vh;overflow:auto;background:linear-gradient(160deg,#1c2b5e,#101a3a);border:2px solid #b98cff;border-radius:22px;padding:22px 18px;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,.5)}" +
 "#gccor .ct{font:700 16px Manrope,system-ui,sans-serif;color:#d8c4ff;letter-spacing:.04em;margin-bottom:6px}" +
 "#gccor .sub{font-size:18px;color:#c9d0e6;margin:0 0 10px}" +
 "#gccor h2{font:600 24px/1.3 Fraunces,Georgia,serif;margin:6px 0 16px}" +
 "#gccor .cena1{font:600 21px/1.35 Manrope,system-ui,sans-serif;background:#203064;border-radius:16px;padding:16px;margin:0 0 14px}" +
 "#gccor .gr{display:grid;gap:10px}#gccor button{all:unset;cursor:pointer;min-height:56px;padding:10px 14px;box-sizing:border-box;border-radius:16px;font-weight:700;font-size:19px;line-height:1.35;display:flex;align-items:center;justify-content:center;text-align:center;background:#203064;border:1.5px solid rgba(169,179,209,.4)}" +
 "#gccor .qmf{grid-template-columns:1fr 1fr 1fr}#gccor .qmf button{font-weight:800}" +
 "#gccor .pula{min-height:56px;background:none;border:0;color:#a9b3d1;font-size:18px;text-decoration:underline;margin-top:8px}" +
 /* 08/12 · ordem do Daniel: a Carta Coringa virou TIRA-TEIMA (roleta da mandala, versão 3 do Canva). Não é jogo: sem prêmio, sem moeda, sem confete. */
 "#gccor .tt{background:linear-gradient(180deg,#0A1128,#111B3D);border-color:rgba(245,197,66,.55)}" +
 "#gccor .tt-t{font:600 40px/1.1 Fraunces,Georgia,serif;color:#F4ECDC;margin:4px 0 8px}#gccor .tt .ct{font:600 24px Fraunces,Georgia,serif;color:#F4ECDC;letter-spacing:0}" +
 "#gccor .tt-f{font:500 22px/1.35 Manrope,system-ui,sans-serif;color:#A9B3D1;margin:0 0 6px}" +
 "#gccor .tt-m{position:relative;width:min(78vw,300px);margin:6px auto 14px;padding-top:30px}" +
 "#gccor .tt-m:before{content:'';position:absolute;left:50%;top:0;width:14px;height:14px;margin-left:-7px;border-radius:50%;background:#F5C542}" +
 "#gccor .tt-m:after{content:'';position:absolute;left:50%;top:6px;margin-left:-8px;border:8px solid transparent;border-top:22px solid #F5C542;border-bottom:0;height:0;z-index:2}" +
 "#gccor .tt-m img{display:block;width:100%;height:auto;border-radius:50%;filter:drop-shadow(0 10px 24px rgba(0,0,0,.55)) drop-shadow(0 0 18px rgba(245,197,66,.18));transform:rotate(0deg)}" +
 "#gccor .tt-g{background:#F5C542!important;color:#15110a;border-color:#F5C542!important;border-radius:999px!important;font-size:22px!important;font-weight:800;width:78%;margin:0 auto}" +
 "#gccor .tt-g[disabled]{opacity:.6;cursor:default}" +
 /* 08/12 · Paola: as opções do Tira-Teima uma em cada linha, com um pontinho na frente */
 "#gccor .tt .qmf{grid-template-columns:1fr}#gccor .tt .gr button:not(.tt-g){justify-content:flex-start;text-align:left;padding-left:18px}" +
 "#gccor .tt .gr button:not(.tt-g):before{content:'';flex:0 0 10px;height:10px;border-radius:50%;background:#F5C542;margin-right:14px}" +
 "#gccor .tt-demo{font-size:18px;color:#F5C542;margin:0 0 8px}";
document.head.appendChild(css);
function e(t){ return String(t == null ? "" : t).replace(/[&<>"']/g, function(c){ return { "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]; }); }
function telaPergunta(q, titulo, primeira){
  var cab = '<div class="ct">' + e(titulo) + '</div>';
  /* 14/12 · Sala 33 (Vera 16h39, ordem do Daniel 17h25): 'Sábado à tarde' com a opção 'Almoço de domingo' não combinava.
     Quando uma das cenas já diz o dia ou a hora, a pergunta não fixa o sábado à tarde. Nas outras, segue igual. */
  var temDia = q.tipo === "duas" && q.cenas.some(function(c){ return /domingo|segunda|terça|quarta|quinta|sexta|sábado|manhã|noite|madrugada|almoço|jantar|café da manhã/i.test(c.t); });
  if(q.tipo === "duas") return cab + '<h2>' + (temDia ? 'Qual destas você escolhe?' : 'Sábado à tarde, o que você escolhe?') + '</h2><div class="gr">' + q.cenas.map(function(c, i){ return '<button data-r="' + i + '">' + e(c.t) + '</button>'; }).join("") + '</div>';
  if(q.tipo === "trio") return cab + '<h2>Qual destas você não faria?</h2><div class="gr">' + q.cenas.map(function(c, i){ return '<button data-r="' + i + '">' + e(c.t) + '</button>'; }).join("") + '</div>';
  return cab + '<div class="cena1">' + e(q.cenas[0].t) + '</div><h2>Você gostaria disso?</h2><div class="gr qmf"><button data-r="quente">Sim, muito</button><button data-r="morno">Um pouco</button><button data-r="frio">Não</button></div>';
}
/* um Coringa inteiro: de 1 a 5 perguntas, para quando tem certeza */
function coringa(fase, dims, opts){
  opts = opts || {}; var fonte = opts.fonte || ("coringa-f" + fase), max = Math.min(CORINGA_MAX, opts.max || CORINGA_MAX);
  if(!FASE_DIMS[fase]){ fase = 5; }
  var reg = { fase:fase, fonte:fonte, em:Date.now(), perguntas:[], contradicoes:[] }, k = 0;
  var posPega = 1 + Math.floor(Math.random() * Math.min(2, max - 1));   /* a pegadinha entra na 2ª ou 3ª pergunta */
  if(max < 2) posPega = -1;
  var demo = !!opts.demo;   /* 08/12 · Daniel: na prévia, ver o Tira-Teima mesmo quando o app já tem certeza (modo demonstração: não grava nada) */
  if(demo) max = 1;
  function certo(){ if(demo) return false; return pares(fase).every(function(par){ return certeza(par[0]) >= META && certeza(par[1]) >= META; }); }
  return new Promise(function(fim){
    function termina(){ var el = document.getElementById("gccor"); if(el) el.remove();
      if(demo) return fim(-1);
      GC.atualiza(); reg.hipoteses = pares(fase).map(function(par){ return { dims:par, hipotese:txtHip(par), ids:hipotese(par), placar:placar(par) }; });
      reg.sobrou = duvidas(FASE_DIMS[fase]); var s = ler(); (s.coringas = s.coringas || {})[fonte] = reg; grava(s); fim(reg.perguntas.length); }
    function proximaTela(){
      GC.atualiza();
      if(k >= max || certo() || (k >= CORINGA_MIN && k !== posPega && certo())) return termina();
      var q = null;
      if(demo) q = perguntaDemo(fase);
      else { for(var t = 0; t < 4 && (!q || jaPerguntou(q)); t++) q = montaPergunta(fase, k + t, k === posPega && t === 0);
        if(!q || jaPerguntou(q)) return termina(); marcaPerguntada(q); } GC.ultima = q;   /* só para o robô de teste das personas */
      var antes = q.par ? +(certeza(q.par[0]) * certeza(q.par[1])).toFixed(3) : null;
      var el = document.getElementById("gccor"); if(el) el.remove();
      el = document.createElement("div"); el.id = "gccor"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Tira-Teima");
      var titulo = opts.titulo || "Tira-Teima", t0 = Date.now();
      /* o Tira-Teima: a mandala gira como roleta (2 a 3 segundos, desacelerando) e para com um dos 7 círculos sob o marcador; então vem a pergunta */
      el.innerHTML = '<div class="cx tt"><div class="tt-t">' + e(titulo) + '</div><p class="tt-f">Me ajuda a entender uma coisa sobre você</p>' +
        '<div class="tt-m"><img src="' + ((typeof NO_SITE !== "undefined" && NO_SITE) ? "/app/" : "") + 'mandala-7.webp" alt="Mandala do 7entidos"></div>' +
        '<div class="gr"><button class="tt-g" type="button" data-g="1">Girar</button></div><button class="pula" data-r="pula">Agora não</button></div>';
      document.body.appendChild(el);
      /* 08/12 · Daniel: a mandala gira SÓ UMA VEZ por fase, antes da 1ª pergunta; as outras seguem direto */
      if(k > 0) el.innerHTML = '<div class="cx tt">' + telaPergunta(q, titulo, false) + '<button class="pula" data-r="pula">Agora não</button></div>';
      else el.querySelector("[data-g]").addEventListener("click", function(ev){ ev.stopPropagation(); var b = ev.currentTarget; if(b.disabled) return; b.disabled = true;
        try{ click(); }catch(x){}
        var img = el.querySelector(".tt-m img"), calmo = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
        try{ if(window.SFX){ SFX("girar"); if(!calmo) setTimeout(function(){ SFX("girar-mandala"); }, 120); } }catch(x){}   /* 08/12 · sons (prévia): Magical Whoosh no Girar + Spinner Sound enquanto a mandala gira */
        var ms = calmo ? 500 : 2600, alvo = (calmo ? 1 : 4) * 360 + Math.floor(Math.random() * 7) * (360 / 7);
        img.style.transition = "transform " + ms + "ms cubic-bezier(.12,.62,.2,1)"; img.getBoundingClientRect(); img.style.transform = "rotate(" + alvo + "deg)";
        setTimeout(function(){ if(!el.isConnected) return; t0 = Date.now();
          el.innerHTML = '<div class="cx tt">' + (demo ? '<p class="tt-demo">Demonstração: nada do que você tocar aqui será gravado.</p>' : '') + telaPergunta(q, titulo, k === 0) + '<button class="pula" data-r="pula">Agora não</button></div>'; }, ms + 350); });
      el.addEventListener("click", function(ev){ var b = ev.target.closest("button[data-r]"); if(!b) return; var r = b.dataset.r;
        try{ click(); }catch(x){}
        if(r === "pula"){ reg.pulou = true; return termina(); }
        if(demo) return termina();
        var rr = q.tipo === "qmf" ? r : +r, txt = respostaTexto(q, rr), acertou = txt === q.aposta;
        reg.perguntas.push({ tipo:q.tipo, pegadinha:!!q.pegadinha, dims:q.par, cenas:q.cenas.map(function(c){ return c.t; }), resposta:txt,
          aposta:q.aposta, acertou:acertou, certezaAntes:antes, ms:Date.now() - t0 });
        if(q.pegadinha && r === "quente") reg.contradicoes.push({ dims:q.par, o_que:"Disse quente para a cena que o app apostava que ela não queria: " + q.cenas[0].t });
        else if(!acertou && antes != null && antes >= 0.7) reg.contradicoes.push({ dims:q.par, o_que:"O app tinha " + Math.round(antes * 10) + " de 10 de certeza e errou: escolheu " + txt });
        aplicaResposta(q, rr, fonte); k++; proximaTela(); });
    }
    proximaTela();
  });
}
/* o que os Coringas entregam para a Fase 6 */
function entrega(){ GC.atualiza(); var s = ler(), cs = s.coringas || {}, apostas = [];
  Object.keys(cs).forEach(function(f){ (cs[f].perguntas || []).forEach(function(p){ if(p.certezaAntes != null && !p.pegadinha) apostas.push(p); }); });
  var faixas = {}; apostas.forEach(function(p){ var b = Math.min(9, Math.floor(p.certezaAntes * 10)); var x = faixas[b] = faixas[b] || { n:0, acertos:0 }; x.n++; if(p.acertou) x.acertos++; });
  var todos = ["tema","sentido","motivo","tipo"], hip = [];
  for(var i = 0; i < todos.length; i++) for(var j = i + 1; j < todos.length; j++){ var par = [todos[i], todos[j]]; hip.push({ dims:par, hipotese:txtHip(par), ids:hipotese(par), placar:placar(par) }); }
  hip.sort(function(a, b){ return b.placar - a.placar; });
  return { coringas:cs, hipoteses:hip, sobrou:duvidas(), contradicoes:Object.keys(cs).reduce(function(a, f){ return a.concat(cs[f].contradicoes || []); }, []),
    calibragem:{ apostas:apostas.length, acertos:apostas.filter(function(p){ return p.acertou; }).length, faixas:faixas } }; }
GC.coringa = coringa; GC.FASE_DIMS = FASE_DIMS; GC.entrega = entrega; GC.cena = cena; GC.montaPergunta = montaPergunta; GC.SENT_CENA = SENT_CENA; GC.TIPO_CENA = TIPO_CENA;
document.addEventListener("7e-fase-terminou", function(ev){
  if(!PREVIA) return;
  var n = ev.detail && ev.detail.fase; if(!FASE_DIMS[n]) return;
  var s = ler(); if(s.coringa[n]) return; s.coringa[n] = Date.now();
  /* 10/12 · Vicente 3.2: o Tira-Teima só aparece NO FIM de uma fase, na tela do fim, com 1 pergunta, no máximo 1 por dia.
     Nunca antes da 1ª cena da fase seguinte nem por cima de uma escolha. Se não der hoje, fica guardado para o fim da próxima fase. */
  s.ttPend = (s.ttPend || []).filter(function(x){ return x !== n; }).concat([n]);
  var dia = new Date().toDateString();
  if(s.ttDia === dia){ grava(s); return; }
  grava(s);
  var p = document.getElementById("palco"), fimTela = p && p.querySelector(".cena:not(.sai)"), voltas = 0;
  var tenta = function(){
    if(document.getElementById("cfx")) return;   /* 10/12 · hackathon F1: com a carta do fim da fase (o Parabéns) na tela, o Tira-Teima vem DEPOIS dela, no "Seguir" da carta (GC.ttPendente) */
    var agora = p && p.querySelector(".cena:not(.sai)");
    if(fimTela && agora && agora !== fimTela) return;   /* ela já saiu da tela do fim: fica para o fim da próxima fase */
    if(telaDeEscolha(true)){ if(++voltas < 80) setTimeout(tenta, 1500); return; }
    var st = ler(); if(st.ttDia === dia) return; var f = (st.ttPend || []).pop(); if(f == null) return;
    st.ttPend = []; st.ttDia = dia; grava(st);   /* 1 por dia: as outras fases pendentes saem (sem fila de perguntas) */
    coringa(f, FASE_DIMS[f], { max:1 }); };
  setTimeout(tenta, PREVIA ? 3500 : 1400);   /* 10/12 · hackathon: a carta do fim (1,5 s) aparece antes */
});
function telaDeEscolha(fim){
  if(document.querySelector(".ct-ver")) return true;   /* 10/12: cartão dourado do fim da fase aberto */
  if(fim){ /* 10/12 · Vicente 3.2: na tela do fim da fase, os botões de seguir não contam; só escolha ainda não respondida segura */
    if(["gccor","pl-tela","rgmodal","f7cov","rsg-cf"].some(function(id){ var m = document.getElementById(id); return m && m.getClientRects().length > 0 && getComputedStyle(m).display !== "none"; })) return true;
    var q = document.getElementById("palco"); if(!q) return false;
    var hip = q.querySelector(".hip-ops"); if(hip && hip.offsetParent !== null && !hip.querySelector(".sel")) return true;
    return !!q.querySelector(".ti-gal,.rg-ops,.opts,.g22,.escala,.rg-esc,.rg-desl-n,.rg-palavras,.scol,.chips,.curtiu,.rg-sugs,input:not([type=hidden]),textarea,canvas"); }
  if(["gccor","pl-tela","rgmodal","f7cov"].some(function(id){ var m = document.getElementById(id); return m && m.getClientRects().length > 0 && getComputedStyle(m).display !== "none"; })) return true;
  var p = document.getElementById("palco"); if(!p) return false;
  if(p.querySelector(".ti-gal,.rg-ops,.opts,.g22,.escala,.rg-esc,.rg-desl-n,.rg-palavras,.scol,.chips,.curtiu,.rg-sugs,input:not([type=hidden]),textarea,canvas")) return true;
  var bts = [].filter.call(p.querySelectorAll("button"), function(b){ return b.offsetParent !== null && !b.disabled; });
  return bts.length >= 3;   /* 3 ou mais botões na tela = ela está escolhendo */
}
GC.telaDeEscolha = telaDeEscolha;
/* 10/12 · hackathon F1: "Parabéns antes do Tira-Teima". A carta do fim da fase chama isto no "Seguir": se há um Tira-Teima esperando
   (e hoje ainda não teve), ele aparece agora, depois do Parabéns; quando ela responde ou toca "Agora não", a fase seguinte abre. */
GC.ttPendente = function(){ if(!PREVIA) return Promise.resolve();
  var st = ler(), dia = new Date().toDateString(); if(st.ttDia === dia) return Promise.resolve();
  var f = (st.ttPend || []).pop(); if(f == null || !FASE_DIMS[f]) return Promise.resolve();
  st.ttPend = []; st.ttDia = dia; grava(st);
  return coringa(f, FASE_DIMS[f], { max:1 }).catch(function(){}); };
})();
