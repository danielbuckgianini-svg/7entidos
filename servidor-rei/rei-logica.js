/* =====================================================================
   7entidos · O CORINGA REI (a "receita") · LÓGICA
   Nova inteligência, Blocos 4 e 5 (decisões do Daniel em 08/12).
   ESTE ARQUIVO É DO SERVIDOR. O lugar dele é o Worker "7entidos-rei" (Cloudflare): nada desta lógica vai para o app das lojas.
   Na PRÉVIA, enquanto o servidor não está no ar, o site carrega este mesmo arquivo só para teste (ver app/fase7-entrega.js).
   Quando o Daniel publicar o Worker, a prévia passa a chamar o servidor e para de carregar este arquivo.

   O que ele faz: recebe o que a Fase 6 confirmou (as PONTES com 4 provas), a rotina dela, o histórico e o dia de hoje,
   e devolve 5 sugestões. As 5 são surpresas (nunca devolve o que ela respondeu), todas presas a uma ponte confirmada:
     - a maioria "surpresa perto" (o que ela ama, de um jeito novo); a "surpresa longe" cresce aos poucos com notas altas.
     - REGRA DA ROTINA: cada sugestão vem pendurada num momento que ela já vive (café, ônibus, cachorro, louça…), com esforço pequeno.
     - MISSÕES EM 4 DEGRAUS: 1 ela consigo · 2 ela com a casa · 3 ela com alguém · 4 ela com o bairro/cidade.
       Sobe depois de 2 ou 3 missões feitas com nota 7 ou mais; em dia difícil volta um degrau, sem castigo. O app nunca diz o degrau.
     - Não repete em 14 dias. Aprende com a nota e com o "não quero" (muda de rota quando a nota é baixa).
     - Usa: hora, clima, dia da semana, lembranças da época dela, datas dela, novidade no caminho de sempre
       (reparar · desviar · encantar), natureza dentro da rotina, eventos da cidade, e as ampliações aprovadas:
       contraste, série em capítulos, ritual, memória de momentos nota 10, partilha, surpresa dourada rara, estações, termômetro semanal.
     - "Gente parecida": pronta e DESLIGADA (GENTE_PARECIDA = false) até haver usuárias suficientes.
     - "Boa notícia do dia" (sem política e sem guerra, só para quem tem curiosidade no suco): depende de uma fonte de notícias
       no servidor; enquanto não houver, fica desligada.
   TEXTOS: PROVISÓRIOS (pendência "decidir" na Central). Nunca explicam o porquê.
   ===================================================================== */
(function(raiz){
"use strict";
var NAO_REPETE_DIAS = 14, SOBE_COM = 2, NOTA_BOA = 7, NOTA_BAIXA = 4, N_SUGESTOES = 5, GENTE_PARECIDA = false, BOA_NOTICIA = false, DOURADA_CADA = 10;

/* os momentos da rotina (iguais aos de app/fase1-rotina.js) e o gancho de cada um */
var MOMENTO = {
  cafe:{ g:"Na hora do café", casa:true }, onibus:{ g:"No caminho de ônibus", casa:false }, cachorro:{ g:"No passeio com o cachorro", casa:false },
  louca:{ g:"Enquanto lava a louça", casa:true }, cozinho:{ g:"Enquanto cozinha", casa:true }, caminho:{ g:"No seu caminho a pé", casa:false },
  cuido:{ g:"Quando estiver cuidando de alguém", casa:true }, novela:{ g:"Antes da novela", casa:true }, plantas:{ g:"Quando for regar as plantas", casa:true },
  mercado:{ g:"Na ida ao mercado", casa:false }, igreja:{ g:"Na volta da igreja", casa:false }, trabalho:{ g:"Na volta do trabalho", casa:false }
};
var HORA_GANCHO = { manha:"De manhã cedo, antes da casa acordar", almoco:"Na hora do almoço", tarde:"No meio da tarde", noite:"À noite, antes de dormir", varia:"Num tempinho seu hoje" };

/* o banco: por sentido e por tema, nos 4 degraus. "fora" = precisa estar na rua. Textos curtos, começando em minúscula (vêm depois do gancho). */
var B = {
  visao:[ [{t:"repare em uma cor que você nunca tinha notado ali"},{t:"procure o céu e conte quantas cores ele tem agora"}],
          [{t:"mude um objeto de lugar para a luz bater bonito nele"},{t:"deixe a janela aberta e olhe a luz entrar por 2 minutos"}],
          [{t:"mostre para alguém uma coisa bonita que você viu hoje"},{t:"tire uma foto de algo bonito e mande para alguém querido"}],
          [{t:"descubra uma rua com árvores ou flores perto de você",fora:true},{t:"olhe o pôr do sol de um lugar novo do bairro",fora:true}] ],
  audicao:[ [{t:"feche os olhos e conte 3 sons diferentes em volta"},{t:"cantarole baixinho uma música que você gosta"}],
          [{t:"coloque uma música de fundo enquanto faz as coisas da casa"},{t:"abra a janela e escute a rua por 1 minuto"}],
          [{t:"mande um áudio carinhoso para alguém"},{t:"peça para alguém te mostrar uma música que ele ama"}],
          [{t:"procure um lugar do bairro onde dá para ouvir passarinho",fora:true},{t:"pare um minuto num lugar com música ao vivo",fora:true}] ],
  tato:[ [{t:"passe a mão devagar numa textura gostosa"},{t:"sinta a água morna nas mãos por um minuto, sem pressa"}],
          [{t:"troque a fronha por uma bem macia hoje"},{t:"deixe uma manta gostosa no seu canto preferido"}],
          [{t:"dê um abraço demorado em alguém"},{t:"segure a mão de alguém por um instante"}],
          [{t:"tire o sapato num gramado ou na areia",fora:true},{t:"encoste a mão numa árvore grande no caminho",fora:true}] ],
  olfato:[ [{t:"cheire devagar o café ou um tempero antes de usar"},{t:"respire fundo 3 vezes perto de uma janela"}],
          [{t:"deixe a casa com cheiro de algo bom: casca de laranja, canela ou café"},{t:"coloque um raminho de erva perto da pia"}],
          [{t:"pergunte a alguém qual cheiro lembra a infância dele"},{t:"leve um cheirinho bom para alguém: uma flor, um sabonete"}],
          [{t:"passe por uma padaria ou uma feira só para sentir o cheiro",fora:true},{t:"procure um jardim e cheire uma flor nova",fora:true}] ],
  paladar:[ [{t:"coma a primeira garfada bem devagar, prestando atenção no sabor"},{t:"prove uma fruta que você não come faz tempo"}],
          [{t:"tempere a comida de hoje com uma erva diferente"},{t:"faça um chá com algo da cozinha: canela, cravo ou casca de fruta"}],
          [{t:"prepare um lanchinho e divida com alguém"},{t:"peça a alguém a receita de um prato que ele ama"}],
          [{t:"experimente um sabor novo numa padaria do bairro",fora:true},{t:"compre uma fruta da estação na feira",fora:true}] ],
  equilibrio:[ [{t:"espreguice devagar, do jeito que o corpo pedir"},{t:"fique 1 minuto parada, só respirando, sem fazer nada"}],
          [{t:"dance uma música inteira na sala, do seu jeito"},{t:"arrume um cantinho da casa para sentar sem pressa"}],
          [{t:"convide alguém para uma caminhada curta"},{t:"dance uma música com alguém de casa"}],
          [{t:"caminhe 10 minutos sem destino pelo bairro",fora:true},{t:"sente num banco de praça e veja o movimento",fora:true}] ],
  corpo:[ [{t:"solte os ombros e respire fundo 3 vezes"},{t:"tome um copo de água bem devagar"}],
          [{t:"tome um banho morno sem pressa"},{t:"deite 5 minutos com as pernas para cima"}],
          [{t:"peça uma massagem rápida nos ombros a alguém"},{t:"faça um alongamento junto com alguém"}],
          [{t:"faça uma caminhada leve no fim da tarde",fora:true},{t:"suba uma ladeira devagar e olhe a vista lá de cima",fora:true}] ]
};
/* por tema (quando a ponte não tem sentido): a mesma ideia de degraus */
var BT = {
  natureza:[ [{t:"olhe uma planta de perto e repare num detalhe novo"}],[{t:"coloque uma planta ou uma flor perto da janela"}],[{t:"chame alguém para ver o céu com você"}],[{t:"procure uma praça com árvores perto de você",fora:true}] ],
  pessoas:[ [{t:"lembre de alguém querido e sorria"}],[{t:"arrume a mesa bonita para quem mora com você"}],[{t:"ligue para alguém que você não ouve faz tempo"}],[{t:"converse com um vizinho que você só cumprimenta",fora:true}] ],
  aconchego:[ [{t:"faça um momento só seu com uma bebida quentinha"}],[{t:"deixe a luz mais baixa e a casa mais quentinha à noite"}],[{t:"faça um chá para alguém e sente junto"}],[{t:"descubra um café pequeno e tranquilo no bairro",fora:true}] ],
  calma:[ [{t:"fique 2 minutos em silêncio, sem celular"}],[{t:"desligue a televisão por meia hora e escute a casa"}],[{t:"proponha a alguém 5 minutos de silêncio juntos"}],[{t:"procure um lugar quieto no bairro para ficar um pouco",fora:true}] ],
  alegria:[ [{t:"coloque uma música animada e balance o corpo"}],[{t:"deixe uma playlist alegre tocando enquanto arruma a casa"}],[{t:"mande uma piada ou um vídeo engraçado para alguém"}],[{t:"vá a um lugar com gente e música no fim de semana",fora:true}] ],
  memoria:[ [{t:"pegue uma foto antiga e olhe com calma"}],[{t:"coloque à vista um objeto que tem uma boa história"}],[{t:"conte para alguém uma história boa da sua juventude"}],[{t:"passe por um lugar da cidade que tem uma lembrança boa",fora:true}] ]
};
var SENTIDOS = ["visao","audicao","tato","olfato","paladar","equilibrio","corpo"];
var VIZINHO = { visao:"audicao", audicao:"tato", tato:"olfato", olfato:"paladar", paladar:"visao", equilibrio:"corpo", corpo:"equilibrio" };   /* a "surpresa longe" */
var NOVIDADE = [ { n:"reparar", t:"repare numa coisa do caminho que você nunca tinha notado", fora:true }, { n:"desviar", t:"volte por uma rua diferente da de sempre", fora:true },
  { n:"encantar", t:"pare um minuto para olhar o céu ou o mar", fora:true } ];
var CONFORTO = ["aconchego","calma"];

function hash(t){ var h = 0; t = String(t); for(var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0; return Math.abs(h); }
function dias(a, b){ return Math.round((Date.parse(b) - Date.parse(a)) / 864e5); }
function minusc(t){ return t.charAt(0).toLowerCase() + t.slice(1); }

/* o degrau (nunca mostrado): sobe com 2 missões nota 7+ no degrau; dia difícil volta 1, sem castigo */
function degrau(ctx){ var d = 1, boas = 0;
  (ctx.historico || []).filter(function(h){ return h.feito && h.nota != null; }).sort(function(a, b){ return a.quando < b.quando ? -1 : 1; }).forEach(function(h){
    if((h.degrau || 1) < d) return; if(h.nota >= NOTA_BOA){ boas++; if(boas >= SOBE_COM && d < 4){ d++; boas = 0; } } });
  var dificil = (ctx.manha && ctx.manha.nota != null && ctx.manha.nota <= 3) || (ctx.historico || []).some(function(h){ return h.feito && h.nota != null && h.nota <= 3 && dias(h.quando, ctx.hoje.data) <= 1; });
  return { base:d, hoje:dificil ? Math.max(1, d - 1) : d, dificil:!!dificil }; }
/* o termômetro semanal (0 a 10): média das notas das sugestões feitas e das sensações da semana */
function termometro(ctx){ var L = [];
  (ctx.historico || []).forEach(function(h){ if(h.feito && h.nota != null && dias(h.quando, ctx.hoje.data) < 7) L.push(h.nota); });
  (ctx.sensacoes || []).forEach(function(s){ if(s.nota != null && dias(s.dia, ctx.hoje.data) < 7) L.push(s.nota); });
  return L.length ? Math.round(L.reduce(function(a, b){ return a + b; }, 0) / L.length * 10) / 10 : null; }

function sugere(ctx){
  ctx = ctx || {};
  /* 08/12 · decisão do Daniel: quantas surpresas por dia depende do plano (grátis 1 · Pro 3 · Premium 6); o app manda em ctx.quantas */
  var N = Math.max(1, Math.min(6, +ctx.quantas || N_SUGESTOES)); var hoje = ctx.hoje || {}, H = ctx.historico || [], pontes = (ctx.pontes || []).filter(function(p){ return p.passou; });
  var ja = {}; (ctx.escolhidos || []).forEach(function(t){ ja[String(t).toLowerCase()] = 1; });
  var recente = {}, nunca = {}, ruim = {}, boasNotas = 0;
  var feito14 = {}, recente7 = {};
  H.forEach(function(h){ var dd = dias(h.quando, hoje.data); if(dd < NAO_REPETE_DIAS) recente[h.id] = 1; if(dd < 7) recente7[h.id] = 1; if(h.feito && dd < NAO_REPETE_DIAS) feito14[h.id] = 1; if(h.naoQuero) nunca[h.id] = 1;
    if(h.feito && h.nota != null && h.nota <= NOTA_BAIXA && h.sentido) ruim[h.sentido] = (ruim[h.sentido] || 0) + 1;
    if(h.feito && h.nota >= 8) boasNotas++; });
  var dg = degrau(ctx), bomDia = ctx.manha && ctx.manha.nota != null && ctx.manha.nota >= 7;
  var nLonge = Math.min(2, Math.floor(boasNotas / 3)) + (bomDia ? 1 : 0); if(dg.dificil) nLonge = 0;   /* contraste: dia ruim = conforto, dia bom = novidade */
  /* o tipo da Fase 5 só entra se estiver FORTE (o app manda em fios.fortes só o que tem certeza) */
  var FI = ctx.fios || null, tipoF = FI && FI.fortes && FI.fortes.tipo ? (FI.fortes.tipo.id || FI.fortes.tipo) : null;
  if(tipoF === "abe" || tipoF === "ext") nLonge++; if(tipoF === "cal" || tipoF === "org") nLonge = Math.min(nLonge, 1);
  nLonge = Math.min(nLonge, 2, N - 1);
  /* os momentos dela (rotina); com chuva, prefere os de casa */
  var momentos = ((ctx.rotina && ctx.rotina.momentos) || []).filter(function(m){ return MOMENTO[m]; });
  var chuva = ctx.clima && ctx.clima.chuva;
  function gancho(fora, sal){ var L = momentos.filter(function(m){ return fora ? !MOMENTO[m].casa : MOMENTO[m].casa; });
    if(!L.length) return HORA_GANCHO[(ctx.rotina && ctx.rotina.hora) || "varia"] || HORA_GANCHO.varia; return MOMENTO[L[hash(sal) % L.length]].g; }
  function cand(fonte, chave, deg, tipo, ponte){ var banco = SENTIDOS.indexOf(chave) >= 0 ? B[chave] : BT[chave]; if(!banco) return [];
    var nivel = banco[Math.min(deg, banco.length) - 1] || []; return nivel.map(function(a, i){ return { id:chave + ":" + deg + ":" + i, acao:a.t, fora:!!a.fora, sentido:SENTIDOS.indexOf(chave) >= 0 ? chave : null,
      tema:SENTIDOS.indexOf(chave) < 0 ? chave : null, degrau:deg, tipo:tipo, ponte:ponte ? ponte.id : null, fonte:fonte, prio:2,
      origem:origemDe(ponte, chave, tipo) }; }); }
  function origemDe(ponte, chave, tipo){ if(!ponte) return [];
    if(ponte.origemDe){ var eS = SENTIDOS.indexOf(chave) >= 0, o = ponte.origemDe[eS ? "sentido" : "tema"];
      if(tipo === "longe" && ponte.origemDe.sentido) return [{ fase:"2 a 6", de:"Surpresa longe: sentido vizinho do forte", resposta:ponte.origemDe.sentido.resposta }];
      return o ? [o] : []; }
    return [{ fase:6, de:"Ponte confirmada", resposta:ponte.leitura || ponte.id }]; }
  var pool = [];
  var base = pontes.length ? pontes : (ctx.pontesFracas || []);
  /* 08/12 · Sala 33 Bloco 2: o que o guarda-chuva diz que está FORTE vale como uma ponte (fraco fica de fora) */
  if(FI && FI.fortes && (FI.fortes.tema || FI.fortes.sentido)){ var ft = FI.fortes;
    base = [{ id:"forte", passou:true, ids:{ tema:ft.tema ? ft.tema.id || ft.tema : null, sentido:ft.sentido ? ft.sentido.id || ft.sentido : null },
      origemDe:{ tema:ft.tema ? { fase:"1 a 6", de:"Tema forte (guarda-chuva)", resposta:ft.tema.nome || ft.tema } : null,
        sentido:ft.sentido ? { fase:"2 a 6", de:"Sentido forte (guarda-chuva)", resposta:ft.sentido.nome || ft.sentido } : null } }]
      .concat(base.filter(function(p){ return p.id !== "forte"; })); }
  base.forEach(function(p){ var s = p.ids.sentido, t = p.ids.tema;
    /* o degrau de hoje e o de baixo; de reserva, o de cima e os mais baixos (só se faltar) */
    var niveis = [dg.hoje, Math.max(1, dg.hoje - 1)], res = [Math.min(4, dg.hoje + 1)]; for(var q = dg.hoje - 2; q >= 1; q--) res.push(q);
    if(FI) [1, 2, 3, 4].forEach(function(x){ if(res.indexOf(x) < 0) res.push(x); });   /* com os fios: a lista fixa inteira fica de reserva */
    niveis.concat(res).filter(function(x, i, a){ return a.indexOf(x) === i; }).forEach(function(dd){ var reserva = dd !== dg.hoje && dd !== dg.hoje - 1;
      var add = function(L){ L.forEach(function(c){ c.reserva = reserva; }); pool = pool.concat(L); };
      if(s && !ruim[s]) add(cand("ponte", s, dd, "perto", p));
      if(t && (!dg.dificil || CONFORTO.indexOf(t) >= 0)) add(cand("ponte", t, dd, "perto", p));
      if(s && VIZINHO[s]) add(cand("longe", VIZINHO[s], dd, "longe", p)); }); });
  if(dg.dificil) CONFORTO.forEach(function(t){ pool = pool.concat(cand("contraste", t, 1, "perto", base[0])); });
  /* novidade no caminho de sempre: só para quem tem momento fora de casa */
  if(momentos.some(function(m){ return !MOMENTO[m].casa; })) NOVIDADE.forEach(function(n, i){ if(i < dg.hoje) pool.push({ id:"novidade:" + n.n, acao:n.t, fora:!!n.fora, degrau:i + 1, tipo:i ? "longe" : "perto", ponte:base[0] ? base[0].id : null, fonte:"novidade-" + n.n, origem:[{ fase:1, de:"Seu dia a dia", resposta:"tem momentos fora de casa" }] }); });
  /* natureza dentro da rotina, mesmo para quem não é de natureza (esforço pequeno, num momento fora de casa) */
  if(!base.some(function(p){ return p.ids.tema === "natureza"; }) && momentos.some(function(m){ return !MOMENTO[m].casa; }))
    pool.push({ id:"natureza:rotina", acao:"repare numa árvore ou numa planta no caminho", fora:true, degrau:1, tipo:"longe", ponte:base[0] ? base[0].id : null, fonte:"natureza-rotina", origem:[{ fase:1, de:"Seu dia a dia", resposta:"tem momentos fora de casa" }] });
  /* lembranças da época dela (música, novela, receita) */
  if(ctx.nasc && ctx.nasc.a && base.some(function(p){ return p.ids.tema === "memoria" || p.ids.sentido === "audicao" || p.ids.sentido === "paladar"; })){
    var ano = ctx.nasc.a + 20;
    pool.push({ id:"epoca:musica", acao:"coloque para tocar uma música que fazia sucesso em " + ano, degrau:1, tipo:"perto", sentido:"audicao", fonte:"lembranca-da-epoca" });
    pool.push({ id:"epoca:receita", acao:"faça uma receita que era comum na sua juventude", degrau:2, tipo:"perto", sentido:"paladar", fonte:"lembranca-da-epoca" }); }
  /* partilha (só do 3º degrau em diante) */
  if(dg.hoje >= 3) pool.push({ id:"partilha:surpresa", acao:"prepare uma pequena surpresa para alguém de quem você gosta", degrau:3, tipo:"perto", fonte:"partilha" });
  /* eventos da cidade (lista do servidor, já conferida): só no 4º degrau e se combinar com uma ponte */
  (ctx.eventos || []).forEach(function(ev, i){ if(dg.hoje < 4) return; var bate = base.some(function(p){ return (ev.temas || []).indexOf(p.ids.tema) >= 0; });
    if(bate) pool.push({ id:"evento:" + (ev.id || i), acao:"que tal ir a " + ev.nome + " (" + ev.data + ", " + ev.local + ")", fora:true, degrau:4, tipo:"longe", fonte:"evento", link:ev.link }); });
  /* 08/12 · Sala 33 Bloco 2: as sugestões que nascem do que ela contou (tesouro escondido) vêm antes da lista fixa */
  var FIOS = raiz.REI_FIOS && FI ? raiz.REI_FIOS : null;
  if(FIOS) pool = FIOS.candidatos(ctx, dg).concat(pool);
  var barra = FIOS ? FIOS.barrado(ctx) : function(){ return false; };
  /* filtros: nada que ela já escolheu (eco), nada em 14 dias, nada que ela disse "não quero"; com chuva, nada na rua */
  var todos = pool.filter(function(c){ return !ja[c.acao.toLowerCase()] && !nunca[c.id] && !feito14[c.id] && !(chuva && c.fora) && !barra(c.acao); });
  var vistos = {}; todos = todos.filter(function(c){ if(vistos[c.id]) return false; vistos[c.id] = 1; return true; });
  /* camadas: 0 = novo no degrau de hoje · 1 = novo, degrau de reserva · 2 = só apareceu (sem fazer) há 7 dias ou mais */
  function nivel(c){ return !recente[c.id] ? (c.reserva ? 1 : 0) : (FI || recente7[c.id] ? 9 : 2); }   /* com os fios: nada que apareceu nos últimos 14 dias (resposta 6 do Daniel) */
  var sal = (hoje.data || "") + "|" + (ctx.id || "");
  pool = todos.filter(function(c){ return nivel(c) < 9; });
  function prio(c){ return c.prio == null ? 2 : c.prio; }
  pool.sort(function(a, b){ return nivel(a) - nivel(b) || prio(a) - prio(b) || hash(sal + a.id) - hash(sal + b.id); });
  /* escolhe: perto primeiro, até (5 - nLonge); depois longe; se faltar, completa com perto antes de longe */
  /* uma ideia por grupo no dia (ex.: só uma de cozinhar) */
  var grupos = {}; pool = pool.filter(function(c){ if(!c.grupo) return true; if(grupos[c.grupo]) return false; grupos[c.grupo] = 1; return true; });
  var perto = pool.filter(function(c){ return c.tipo !== "longe"; }), longe = pool.filter(function(c){ return c.tipo === "longe"; });
  var out = perto.slice(0, N - nLonge).concat(longe.slice(0, nLonge));
  if(out.length < N) out = out.concat(perto.filter(function(c){ return out.indexOf(c) < 0; }).slice(0, N - out.length));
  if(out.length < N) out = out.concat(longe.filter(function(c){ return out.indexOf(c) < 0; }).slice(0, N - out.length));
  /* o "como" do seu 10 (ou do motivo forte) entra na primeira sugestão */
  var cm = FIOS ? FIOS.como(ctx) : null;
  /* só nas que nascem do que ela contou: o tesouro; ou a do motivo forte, quando o "como" vem do seu 10. Nunca "alguém" + "com alguém" */
  var social = cm && /alguém|quem você ama|família|amiga/.test(cm.t);
  var ic = -1; for(var q2 = 0; q2 < out.length && ic < 0; q2++){ var o2 = out[q2];
    if(o2.fora || (social && /alguém|quem você ama/.test(o2.acao))) continue;
    if(o2.fonte === "tesouro" || (o2.fonte === "motivo-forte" && cm && cm.origem.fase === 3)) ic = q2; }
  if(cm && ic >= 0){ out[ic] = Object.assign({}, out[ic], { acao:out[ic].acao + ", " + cm.t, origem:(out[ic].origem || []).concat([cm.origem]) }); }
  /* ritual (sexta-feira): a sugestão da ponte mais forte vira um ritual da semana */
  if(hoje.diaSemana === 5 && out[0]) out[0].ritual = true;
  /* surpresa dourada rara (mais ou menos 1 a cada 10 dias) */
  if(out[0] && hash("dourada|" + sal) % DOURADA_CADA === 0) out[0].dourada = true;
  /* memória de um momento nota 10 (há uns 30 dias) */
  var m10 = H.filter(function(h){ return h.feito && h.nota === 10 && Math.abs(dias(h.quando, hoje.data) - 30) <= 2; })[0];
  var memoria = m10 ? { texto:"Faz um mês daquele momento nota 10: " + minusc(m10.texto || "") } : null;
  /* estações e datas */
  var mes = +(String(hoje.data || "").slice(5, 7)), extra = [];
  if(mes === 12) extra.push({ tipo:"estacao", texto:"Clima de Natal: que tal enfeitar um cantinho do seu jeito?" });
  if(ctx.nasc && ctx.nasc.d && ctx.nasc.m && hoje.data){ var a = +hoje.data.slice(0, 4), niver = new Date(a, ctx.nasc.m - 1, ctx.nasc.d), d0 = new Date(hoje.data + "T12:00:00");
    var falta = Math.round((niver - d0) / 864e5); if(falta >= 0 && falta <= 3) extra.push({ tipo:"data-dela", texto:falta === 0 ? "Hoje é o seu dia." : "O seu dia está chegando." }); }
  /* série em capítulos (paladar): uma receita por semana, até formar um caderno */
  var serie = base.some(function(p){ return p.ids.sentido === "paladar"; }) ? { nome:"O seu caderno de receitas", capitulo:Math.floor((H.filter(function(h){ return h.fonte === "serie"; }).length)) + 1 } : null;
  return {
    sugestoes:out.slice(0, N).map(function(c){ var g = gancho(c.fora, sal + c.id); return { id:c.id, texto:g + ", " + c.acao + ".", tipo:c.tipo, ponte:c.ponte || null,
      sentido:c.sentido || null, tema:c.tema || null, degrau:c.degrau, fonte:c.fonte, ritual:!!c.ritual, dourada:!!c.dourada, link:c.link || null, origem:c.origem || [] }; }),
    degrau:dg, termometro:termometro(ctx), memoria:memoria, extras:extra, serie:serie, cartinha:FIOS ? FIOS.cartinha(ctx) : null,
    desligado:{ genteParecida:!GENTE_PARECIDA, boaNoticia:!BOA_NOTICIA } };
}
raiz.REI = { sugere:sugere, degrau:degrau, termometro:termometro, versao:"2026-12-08", _bancos:{ B:B, BT:BT } };
})(typeof self !== "undefined" ? self : globalThis);
