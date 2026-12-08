/* GERADO por montar.sh — não edite aqui; edite rei-logica.js, rei-banco-extra.js, eventos.js ou worker-base.js */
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
  ctx = ctx || {}; var hoje = ctx.hoje || {}, H = ctx.historico || [], pontes = (ctx.pontes || []).filter(function(p){ return p.passou; });
  var ja = {}; (ctx.escolhidos || []).forEach(function(t){ ja[String(t).toLowerCase()] = 1; });
  var recente = {}, nunca = {}, ruim = {}, boasNotas = 0;
  var feito14 = {}, recente7 = {};
  H.forEach(function(h){ var dd = dias(h.quando, hoje.data); if(dd < NAO_REPETE_DIAS) recente[h.id] = 1; if(dd < 7) recente7[h.id] = 1; if(h.feito && dd < NAO_REPETE_DIAS) feito14[h.id] = 1; if(h.naoQuero) nunca[h.id] = 1;
    if(h.feito && h.nota != null && h.nota <= NOTA_BAIXA && h.sentido) ruim[h.sentido] = (ruim[h.sentido] || 0) + 1;
    if(h.feito && h.nota >= 8) boasNotas++; });
  var dg = degrau(ctx), bomDia = ctx.manha && ctx.manha.nota != null && ctx.manha.nota >= 7;
  var nLonge = Math.min(2, Math.floor(boasNotas / 3)) + (bomDia ? 1 : 0); if(dg.dificil) nLonge = 0;   /* contraste: dia ruim = conforto, dia bom = novidade */
  nLonge = Math.min(nLonge, 2);
  /* os momentos dela (rotina); com chuva, prefere os de casa */
  var momentos = ((ctx.rotina && ctx.rotina.momentos) || []).filter(function(m){ return MOMENTO[m]; });
  var chuva = ctx.clima && ctx.clima.chuva;
  function gancho(fora, sal){ var L = momentos.filter(function(m){ return fora ? !MOMENTO[m].casa : MOMENTO[m].casa; });
    if(!L.length) return HORA_GANCHO[(ctx.rotina && ctx.rotina.hora) || "varia"] || HORA_GANCHO.varia; return MOMENTO[L[hash(sal) % L.length]].g; }
  function cand(fonte, chave, deg, tipo, ponte){ var banco = SENTIDOS.indexOf(chave) >= 0 ? B[chave] : BT[chave]; if(!banco) return [];
    var nivel = banco[Math.min(deg, banco.length) - 1] || []; return nivel.map(function(a, i){ return { id:chave + ":" + deg + ":" + i, acao:a.t, fora:!!a.fora, sentido:SENTIDOS.indexOf(chave) >= 0 ? chave : null,
      tema:SENTIDOS.indexOf(chave) < 0 ? chave : null, degrau:deg, tipo:tipo, ponte:ponte ? ponte.id : null, fonte:fonte }; }); }
  var pool = [];
  var base = pontes.length ? pontes : (ctx.pontesFracas || []);
  base.forEach(function(p){ var s = p.ids.sentido, t = p.ids.tema;
    /* o degrau de hoje e o de baixo; de reserva, o de cima e os mais baixos (só se faltar) */
    var niveis = [dg.hoje, Math.max(1, dg.hoje - 1)], res = [Math.min(4, dg.hoje + 1)]; for(var q = dg.hoje - 2; q >= 1; q--) res.push(q);
    niveis.concat(res).filter(function(x, i, a){ return a.indexOf(x) === i; }).forEach(function(dd){ var reserva = dd !== dg.hoje && dd !== dg.hoje - 1;
      var add = function(L){ L.forEach(function(c){ c.reserva = reserva; }); pool = pool.concat(L); };
      if(s && !ruim[s]) add(cand("ponte", s, dd, "perto", p));
      if(t && (!dg.dificil || CONFORTO.indexOf(t) >= 0)) add(cand("ponte", t, dd, "perto", p));
      if(s && VIZINHO[s]) add(cand("longe", VIZINHO[s], dd, "longe", p)); }); });
  if(dg.dificil) CONFORTO.forEach(function(t){ pool = pool.concat(cand("contraste", t, 1, "perto", base[0])); });
  /* novidade no caminho de sempre: só para quem tem momento fora de casa */
  if(momentos.some(function(m){ return !MOMENTO[m].casa; })) NOVIDADE.forEach(function(n, i){ if(i < dg.hoje) pool.push({ id:"novidade:" + n.n, acao:n.t, fora:!!n.fora, degrau:i + 1, tipo:i ? "longe" : "perto", ponte:base[0] ? base[0].id : null, fonte:"novidade-" + n.n }); });
  /* natureza dentro da rotina, mesmo para quem não é de natureza (esforço pequeno, num momento fora de casa) */
  if(!base.some(function(p){ return p.ids.tema === "natureza"; }) && momentos.some(function(m){ return !MOMENTO[m].casa; }))
    pool.push({ id:"natureza:rotina", acao:"repare numa árvore ou numa planta no caminho", fora:true, degrau:1, tipo:"longe", ponte:base[0] ? base[0].id : null, fonte:"natureza-rotina" });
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
  /* filtros: nada que ela já escolheu (eco), nada em 14 dias, nada que ela disse "não quero"; com chuva, nada na rua */
  var todos = pool.filter(function(c){ return !ja[c.acao.toLowerCase()] && !nunca[c.id] && !feito14[c.id] && !(chuva && c.fora); });
  var vistos = {}; todos = todos.filter(function(c){ if(vistos[c.id]) return false; vistos[c.id] = 1; return true; });
  /* camadas: 0 = novo no degrau de hoje · 1 = novo, degrau de reserva · 2 = só apareceu (sem fazer) há 7 dias ou mais */
  function nivel(c){ return !recente[c.id] ? (c.reserva ? 1 : 0) : (recente7[c.id] ? 9 : 2); }
  var sal = (hoje.data || "") + "|" + (ctx.id || "");
  pool = todos.filter(function(c){ return nivel(c) < 9; });
  pool.sort(function(a, b){ return nivel(a) - nivel(b) || hash(sal + a.id) - hash(sal + b.id); });
  /* escolhe: perto primeiro, até (5 - nLonge); depois longe; se faltar, completa com perto antes de longe */
  var perto = pool.filter(function(c){ return c.tipo !== "longe"; }), longe = pool.filter(function(c){ return c.tipo === "longe"; });
  var out = perto.slice(0, N_SUGESTOES - nLonge).concat(longe.slice(0, nLonge));
  if(out.length < N_SUGESTOES) out = out.concat(perto.filter(function(c){ return out.indexOf(c) < 0; }).slice(0, N_SUGESTOES - out.length));
  if(out.length < N_SUGESTOES) out = out.concat(longe.filter(function(c){ return out.indexOf(c) < 0; }).slice(0, N_SUGESTOES - out.length));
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
    sugestoes:out.slice(0, N_SUGESTOES).map(function(c){ var g = gancho(c.fora, sal + c.id); return { id:c.id, texto:g + ", " + c.acao + ".", tipo:c.tipo, ponte:c.ponte || null,
      sentido:c.sentido || null, tema:c.tema || null, degrau:c.degrau, fonte:c.fonte, ritual:!!c.ritual, dourada:!!c.dourada, link:c.link || null }; }),
    degrau:dg, termometro:termometro(ctx), memoria:memoria, extras:extra, serie:serie,
    desligado:{ genteParecida:!GENTE_PARECIDA, boaNoticia:!BOA_NOTICIA } };
}
raiz.REI = { sugere:sugere, degrau:degrau, termometro:termometro, versao:"2026-12-08", _bancos:{ B:B, BT:BT } };
})(typeof self !== "undefined" ? self : globalThis);
/* =====================================================================
   7entidos · O CORINGA REI · BANCO EXTRA (08/12)
   Mais ideias por sentido e por tema, nos mesmos 4 degraus (1 ela consigo · 2 a casa · 3 alguém · 4 bairro/cidade),
   para dar 5 surpresas novas por dia sem repetir em 14 dias. TEXTOS PROVISÓRIOS (pendência "decidir" na Central).
   Carregar DEPOIS de rei-logica.js: junta as ideias nos bancos dele.
   ===================================================================== */
(function(raiz){
var MAIS_B = {
  visao:[ ["olhe pela janela e procure a coisa mais bonita que dá para ver dali","repare na luz do sol batendo em alguma coisa da casa"],
          ["coloque uma flor ou uma folha num copo com água à vista","arrume a mesa com uma toalha ou um pano bonito"],
          ["mostre a alguém uma foto antiga de que você gosta","chame alguém para olhar o céu do fim da tarde com você"],
          [{t:"passe por uma rua com casas antigas e repare nas janelas",fora:true},{t:"visite uma praça e procure a árvore mais bonita",fora:true}] ],
  audicao:[ ["escute uma música inteira de olhos fechados","preste atenção no som da água enquanto ela cai"],
          ["deixe um rádio tocando baixinho num canto da casa","coloque para tocar uma música que você não ouve faz tempo"],
          ["cante uma música junto com alguém","ligue para alguém só para ouvir a voz dele"],
          [{t:"escute o barulho do mar ou do vento por uns minutos",fora:true},{t:"entre numa igreja ou num lugar quieto e escute o silêncio",fora:true}] ],
  tato:[ ["passe um creme nas mãos devagar, sentindo cada dedo","segure uma xícara quente com as duas mãos"],
          ["vista hoje a roupa mais macia que você tem","deixe uma almofada gostosa no lugar onde você senta"],
          ["faça um carinho demorado num bicho ou numa pessoa querida","penteie o cabelo de alguém com calma"],
          [{t:"coloque os pés na água do mar ou de uma fonte",fora:true},{t:"sinta a areia ou a grama com as mãos",fora:true}] ],
  olfato:[ ["cheire uma fruta antes de comer","sinta o cheiro da roupa limpa ao dobrar"],
          ["acenda uma vela ou um incenso de cheiro suave","coloque umas gotas de perfume no travesseiro"],
          ["dê para alguém um cheiro bom para guardar na gaveta","cozinhe algo cheiroso e chame alguém para sentir"],
          [{t:"passe perto de uma floricultura e sinta o cheiro",fora:true},{t:"sinta o cheiro da chuva ou da terra molhada lá fora",fora:true}] ],
  paladar:[ ["tome o café de hoje em silêncio, sentindo o gosto","coma um pedaço de chocolate bem devagar"],
          ["faça hoje uma receita simples que você ama","arrume o prato bonito, mesmo comendo sozinha"],
          ["convide alguém para um café da tarde","faça um bolo e leve um pedaço para alguém"],
          [{t:"tome um caldo de cana ou um suco num lugar novo",fora:true},{t:"prove um doce de uma confeitaria que você não conhece",fora:true}] ],
  equilibrio:[ ["fique na ponta dos pés por alguns segundos, devagar","balance o corpo de um lado para o outro com uma música calma"],
          ["mude um móvel de lugar e veja o espaço novo","ande descalça pela casa um pouco"],
          ["chame alguém para uma volta no quarteirão","ensine a alguém um passo de dança antigo"],
          [{t:"ande de bicicleta ou de balanço numa praça",fora:true},{t:"caminhe pela beira da praia sem pressa",fora:true}] ],
  corpo:[ ["alongue os braços para cima como quem acorda","massageie as mãos devagar por um minuto"],
          ["deite no chão da sala e sinta as costas apoiadas","prepare um escalda-pés com água morna"],
          ["caminhe um pouco ao lado de alguém querido","proponha a alguém um alongamento de 3 minutos"],
          [{t:"faça uma caminhada curta à sombra das árvores",fora:true},{t:"sente num banco ao sol da manhã por uns minutos",fora:true}] ]
};
var MAIS_BT = {
  natureza:[ ["procure um passarinho da janela","toque a terra de um vaso com os dedos"],["regue as plantas com calma, uma por uma","plante uma semente num copinho"],["dê uma mudinha de planta para alguém","mostre a alguém uma flor bonita que você viu"],[{t:"vá até a praia ou um parque só para olhar",fora:true},{t:"procure uma árvore florida no bairro",fora:true}] ],
  pessoas:[ ["escreva o nome de 3 pessoas que te fazem bem","olhe uma foto de alguém querido"],["prepare algo gostoso pensando em alguém da casa","deixe um bilhete carinhoso para alguém de casa"],["mande uma mensagem de bom dia para alguém","convide alguém para um café"],[{t:"cumprimente pelo nome alguém do seu caminho",fora:true},{t:"visite alguém que mora perto",fora:true}] ],
  aconchego:[ ["enrole-se numa manta por uns minutos","tome algo quente devagar, olhando pela janela"],["arrume a cama com capricho","acenda uma luz amarela e baixa à noite"],["chame alguém para ver um filme juntinho","prepare um lanche quentinho para dividir"],[{t:"sente num lugar tranquilo do bairro com uma bebida quente",fora:true},{t:"passe numa livraria ou num lugar calmo sem pressa",fora:true}] ],
  calma:[ ["respire devagar contando até 4 na entrada e na saída","olhe para o céu por um minuto sem pensar em nada"],["arrume uma gaveta com calma, sem pressa","deixe o celular em outro cômodo por meia hora"],["sente com alguém em silêncio por uns minutos","faça uma tarefa devagar junto com alguém"],[{t:"sente num banco de praça e só olhe em volta",fora:true},{t:"vá até um lugar com água e fique quieta um pouco",fora:true}] ],
  alegria:[ ["lembre de uma coisa engraçada e ria sozinha","cante alto uma música de que você gosta"],["coloque uma roupa colorida hoje","enfeite um cantinho da casa com algo alegre"],["conte uma história engraçada para alguém","faça uma brincadeira com alguém de casa"],[{t:"vá a uma feira ou a um lugar movimentado do bairro",fora:true},{t:"dance numa festa ou num baile do bairro",fora:true}] ],
  memoria:[ ["lembre de um cheiro da sua infância","escute uma música da sua juventude"],["faça uma receita da sua mãe ou da sua avó","arrume uma caixinha com lembranças boas"],["mostre a alguém uma foto e conte a história dela","pergunte a alguém mais velho uma lembrança boa"],[{t:"passe pela rua onde você morou ou estudou",fora:true},{t:"visite um lugar antigo da cidade",fora:true}] ]
};
function junta(banco, mais){ Object.keys(mais).forEach(function(k){ banco[k] = banco[k] || [[],[],[],[]];
  mais[k].forEach(function(nivel, i){ banco[k][i] = banco[k][i] || []; nivel.forEach(function(x){ banco[k][i].push(typeof x === "string" ? { t:x } : x); }); }); }); }
if(raiz.REI && raiz.REI._bancos){ junta(raiz.REI._bancos.B, MAIS_B); junta(raiz.REI._bancos.BT, MAIS_BT); raiz.REI.versao += "+extra"; }
})(typeof self !== "undefined" ? self : globalThis);
/* =====================================================================
   7entidos · CORINGA REI · EVENTOS DA CIDADE (rotina automática no servidor, toda semana)
   Nova inteligência, Bloco 5, item 1 (decisão do Daniel, 08/12 11h50).
   - Começa por Santos. Fonte principal: o maior jornal da cidade (em Santos, A Tribuna). Reforço: agenda da prefeitura, Sesc e Sympla.
   - Do jornal guardamos SÓ nome, data, local e link (sem copiar texto).
   - Só aceita evento com data futura, endereço e preço (ou "grátis"), e que esteja em fonte oficial OU em 2 fontes.
   - Apaga sozinho o que já passou.
   Como lê as páginas: procura os eventos que as próprias páginas publicam no formato padrão da internet
   (schema.org "Event", dentro de <script type="application/ld+json">). Página que não tiver isso fica de fora (nada de adivinhar).
   AS PÁGINAS DE CADA FONTE (FONTES abaixo) PRECISAM SER CONFERIDAS quando o Worker for publicado: o endereço exato da agenda
   de cada site muda com o tempo. Enquanto não forem conferidas, a lista pode vir vazia, e o Rei simplesmente não sugere eventos.
   ===================================================================== */
(function(raiz){
"use strict";
var CIDADES = { santos:{ nome:"Santos", fontes:[
  { id:"atribuna", nome:"A Tribuna", oficial:false, principal:true, url:"https://www.atribuna.com.br/" },
  { id:"prefeitura", nome:"Prefeitura de Santos", oficial:true, url:"https://www.santos.sp.gov.br/" },
  { id:"sesc", nome:"Sesc Santos", oficial:true, url:"https://www.sescsp.org.br/unidades/santos/" },
  { id:"sympla", nome:"Sympla", oficial:false, url:"https://www.sympla.com.br/eventos/santos-sp" } ] } };
/* palavras → temas do 7entidos (para o Rei saber com qual ponte o evento combina) */
var TEMA_PALAVRAS = { natureza:/parque|trilha|praia|jardim|orquid|aquário|aquario|ecol|natureza|mar\b/i, pessoas:/encontro|roda|baile|comunidade|famíl|famil/i,
  aconchego:/café|cafe|chá|cha\b|culinár|culinar|gastr|receita/i, calma:/medita|yoga|ioga|leitura|exposi|museu|bibliot/i,
  alegria:/show|samba|dança|danca|forró|forro|festa|música|musica|carnaval/i, memoria:/histór|histor|antig|memória|memoria|nostalg|seresta/i };

function jsonLd(html){ var L = [], re = /<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi, m;
  while((m = re.exec(html))){ try{ var j = JSON.parse(m[1].trim()); (Array.isArray(j) ? j : j["@graph"] || [j]).forEach(function(x){ L.push(x); }); }catch(e){} }
  return L; }
function ehEvento(x){ var t = x && x["@type"]; return t && (t === "Event" || /Event$/.test(String(t)) || (Array.isArray(t) && t.some(function(y){ return /Event$/.test(y); }))); }
function texto(v){ return typeof v === "string" ? v : v && (v.name || v["@value"]) || ""; }
function endereco(loc){ if(!loc) return null; var a = loc.address; if(typeof a === "string") return a;
  if(a && (a.streetAddress || a.addressLocality)) return [a.streetAddress, a.addressLocality].filter(Boolean).join(", "); return null; }
function preco(x){ if(x.isAccessibleForFree === true || x.isAccessibleForFree === "true") return "grátis";
  var o = Array.isArray(x.offers) ? x.offers[0] : x.offers; if(!o) return null; var p = o.price != null ? o.price : o.lowPrice;
  if(p === 0 || p === "0" || p === "0.00") return "grátis"; return p != null ? "R$ " + String(p).replace(".", ",") : null; }
function normaliza(x, fonte, hojeISO){
  var nome = texto(x.name).trim(), data = String(x.startDate || "").slice(0, 10), loc = x.location || {}, local = texto(loc.name).trim(), end = endereco(loc), pr = preco(x), link = x.url || null;
  if(!nome || !data || data < hojeISO || !end || !pr) return null;          /* data futura, endereço e preço: obrigatórios */
  var tudo = nome + " " + local; var temas = Object.keys(TEMA_PALAVRAS).filter(function(t){ return TEMA_PALAVRAS[t].test(tudo); });
  return { id:(nome + "|" + data).toLowerCase().replace(/[^a-z0-9|]+/g, "-").slice(0, 90), nome:nome.slice(0, 120), data:data, local:(local || end).slice(0, 120),
    endereco:end.slice(0, 160), preco:pr, link:link, fontes:[fonte.id], oficial:!!fonte.oficial, temas:temas }; }
/* junta tudo, confere e limpa */
function junta(listas, hojeISO){ var por = {};
  listas.forEach(function(L){ L.forEach(function(ev){ var k = ev.id; if(!por[k]) por[k] = ev; else { por[k].fontes = por[k].fontes.concat(ev.fontes.filter(function(f){ return por[k].fontes.indexOf(f) < 0; })); por[k].oficial = por[k].oficial || ev.oficial; } }); });
  return Object.keys(por).map(function(k){ return por[k]; }).filter(function(ev){ return ev.data >= hojeISO && (ev.oficial || ev.fontes.length >= 2); })
    .sort(function(a, b){ return a.data < b.data ? -1 : 1; }); }
/* a rotina semanal: busca, confere e guarda (KV "REI", chave "eventos:<cidade>") */
async function atualiza(env, cidade, hojeISO){
  var C = CIDADES[cidade || "santos"]; if(!C) return [];
  var listas = await Promise.all(C.fontes.map(async function(f){ try{
    var r = await fetch(f.url, { headers:{ "User-Agent":"7entidos-agenda/1.0" }, cf:{ cacheTtl:3600 } }); if(!r.ok) return [];
    var html = await r.text(); return jsonLd(html).filter(ehEvento).map(function(x){ return normaliza(x, f, hojeISO); }).filter(Boolean);
  }catch(e){ return []; } }));
  var L = junta(listas, hojeISO);
  if(env && env.REI) await env.REI.put("eventos:" + (cidade || "santos"), JSON.stringify({ em:new Date().toISOString(), eventos:L }));
  return L; }
async function le(env, cidade, hojeISO){ if(!env || !env.REI) return []; try{ var j = JSON.parse(await env.REI.get("eventos:" + (cidade || "santos")) || "null");
  return ((j && j.eventos) || []).filter(function(ev){ return ev.data >= hojeISO; }); }catch(e){ return []; } }   /* o que já passou some sozinho */
raiz.REI_EVENTOS = { CIDADES:CIDADES, atualiza:atualiza, le:le, _teste:{ jsonLd:jsonLd, normaliza:normaliza, junta:junta } };
})(typeof self !== "undefined" ? self : globalThis);
/* =====================================================================
   7entidos · WORKER "7entidos-rei" (Cloudflare) · o Coringa Rei no servidor
   Este é o roteador. Para publicar colando no painel do Cloudflare, rode:  bash servidor-rei/montar.sh
   (ele junta rei-logica.js + eventos.js + este arquivo em servidor-rei/worker.js).
   NENHUMA chave aqui. Precisa só de:
     - um armazenamento KV chamado REI (Workers KV), ligado ao Worker com o nome "REI";
     - um gatilho semanal (Cron Trigger), por exemplo "0 9 * * 1" (toda segunda, 6h da manhã em Brasília), para os eventos.
   Rotas:
     POST /rei/sugestoes   corpo: { pontes, rotina, historico, sensacoes, manha, nasc:{d,m,a}, hoje:{data,diaSemana}, escolhidos, cidade }
                           responde: { sugestoes:[5], termometro, memoria, extras, serie }   (o degrau nunca volta para o app)
     GET  /rei/eventos?cidade=santos   a lista conferida (só para conferência)
   Só aceita chamadas do site 7entidos (e da prévia).
   ===================================================================== */
var ORIGENS = /^https:\/\/(www\.)?7entidos\.com\.br$/;
function cors(origem){ return { "Access-Control-Allow-Origin":ORIGENS.test(origem || "") ? origem : "https://7entidos.com.br", "Access-Control-Allow-Methods":"GET, POST, OPTIONS",
  "Access-Control-Allow-Headers":"Content-Type", "Content-Type":"application/json; charset=utf-8" }; }
function hojeBR(){ return new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10); }
async function climaSantos(){ try{ var r = await fetch("https://api.open-meteo.com/v1/forecast?latitude=-23.96&longitude=-46.33&current=precipitation,weather_code&timezone=America%2FSao_Paulo");
  var j = await r.json(); var c = j.current || {}; return { chuva:(c.precipitation || 0) > 0.2 || (c.weather_code >= 51 && c.weather_code <= 99) }; }catch(e){ return null; } }
export default {
  async fetch(request, env){
    var url = new URL(request.url), h = cors(request.headers.get("Origin"));
    if(request.method === "OPTIONS") return new Response(null, { headers:h });
    if(url.pathname === "/rei/sugestoes" && request.method === "POST"){
      var ctx = {}; try{ ctx = await request.json(); }catch(e){}
      var hoje = (ctx.hoje && ctx.hoje.data) || hojeBR();
      ctx.hoje = Object.assign({ data:hoje, diaSemana:new Date(hoje + "T12:00:00").getDay() }, ctx.hoje || {});
      ctx.eventos = await REI_EVENTOS.le(env, ctx.cidade || "santos", hoje);
      ctx.clima = await climaSantos();
      var r = REI.sugere(ctx); delete r.degrau;
      return new Response(JSON.stringify(r), { headers:h }); }
    if(url.pathname === "/rei/eventos" && request.method === "GET"){
      return new Response(JSON.stringify(await REI_EVENTOS.le(env, url.searchParams.get("cidade") || "santos", hojeBR())), { headers:h }); }
    return new Response(JSON.stringify({ ok:true, servico:"7entidos-rei", versao:REI.versao }), { headers:h });
  },
  async scheduled(evento, env, ctx){ ctx.waitUntil(REI_EVENTOS.atualiza(env, "santos", hojeBR())); }
};
