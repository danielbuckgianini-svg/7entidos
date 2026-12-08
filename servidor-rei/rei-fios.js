/* =====================================================================
   7entidos · O CORINGA REI · OS FIOS (ordem da Sala 33, 08/12, Bloco 2)
   ESTE ARQUIVO É DO SERVIDOR (entra no worker.js pelo montar.sh). Na PRÉVIA o site carrega o mesmo arquivo só para teste.

   Liga a Fase 7 ao que o app JÁ SABE com certeza (o "fios" que o app manda em ctx.fios):
     - fortes: tema, sentido, motivo e tipo SÓ quando o guarda-chuva tem certeza (o fraco nem chega aqui);
     - tesouro: o que ela ama e quase nunca faz (Fase 1) + o que atrapalha → uma sugestão que resolve o que atrapalha;
     - dez: o jeito do seu 10 (Fase 3: "quando é 10", ex.: "longe do celular") → vira o "como" de uma sugestão;
     - naos: o que ela recusou → nada com essas palavras;
     - vistos: o que já apareceu para ela (cenas das Cartas Coringa) → nada com essas palavras.
   Cada sugestão leva "origem": de qual fase e de qual resposta veio (o painel da prévia mostra; a pessoa nunca vê).
   A lista fixa (B e BT, em rei-logica.js) só entra se faltar ideia.
   TEXTOS: PROVISÓRIOS (pendência "decidir" na Central). Nunca explicam o porquê.
   ===================================================================== */
(function(raiz){
"use strict";
/* o tesouro (Fase 1): para cada coisa que ela ama, um jeito pequeno de fazer, conforme o que atrapalha */
var TESOURO = {
  "bater-papo-com-alguem-querido": { nome:"Bater papo com alguém querido", tema:"pessoas",
    base:"mande uma mensagem chamando alguém querido para um café", tempo:"ligue 10 minutos para alguém querido, só para saber como está",
    cansaco:"mande um áudio curtinho para alguém querido, do sofá mesmo", dinheiro:"chame alguém querido para uma conversa no portão ou na praça",
    companhia:"puxe conversa com um vizinho ou com alguém da igreja ou do grupo", esqueco:"escolha um dia fixo da semana para ligar para alguém querido" },
  "dancar-em-casa-do-meu-jeito": { nome:"Dançar em casa, do meu jeito", tema:"alegria",
    base:"coloque uma música de que você gosta e dance uma inteira na sala", tempo:"dance uma música só, de 3 minutos, enquanto o café passa",
    cansaco:"balance só os ombros e os braços numa música lenta, sem levantar", dinheiro:"coloque a rádio e dance uma música na cozinha",
    companhia:"chame alguém de casa ou por vídeo para dançar uma música junto", esqueco:"deixe uma música separada para tocar sempre na mesma hora" },
  "um-momento-de-silencio-so-meu": { nome:"Um momento de silêncio só meu", tema:"calma",
    base:"separe 10 minutos de silêncio só seus, sem televisão", tempo:"fique 3 minutos em silêncio antes de levantar da cama",
    cansaco:"deite 5 minutos em silêncio, de olhos fechados", dinheiro:"sente num banco de praça por 10 minutos, só ouvindo",
    companhia:"combine com quem mora com você 10 minutos de silêncio na casa", esqueco:"marque o seu silêncio na mesma hora todo dia, depois do café" },
  "cozinhar-para-quem-eu-gosto": { nome:"Cozinhar para quem eu gosto", tema:"pessoas",
    base:"cozinhe um prato simples para alguém de quem você gosta", tempo:"faça uma receita de 15 minutos e leve um pouco para alguém",
    cansaco:"prepare só um lanche gostoso e divida com alguém", dinheiro:"cozinhe com o que já tem em casa e chame alguém para provar",
    companhia:"chame alguém para cozinhar junto com você uma receita simples", esqueco:"escolha hoje o dia da semana em que vai cozinhar para alguém" },
  "caminhar-ao-ar-livre": { nome:"Caminhar ao ar livre", tema:"natureza",
    base:"caminhe 15 minutos num lugar com árvores ou perto do mar", tempo:"desça do ônibus um ponto antes e caminhe o resto", fora:true,
    cansaco:"caminhe só até a esquina e volte, sem pressa", dinheiro:"caminhe pela orla ou pela praça mais perto",
    companhia:"chame alguém para caminhar junto 15 minutos", esqueco:"deixe o tênis na porta para a caminhada de amanhã" },
  "musica-tocando-enquanto-faco-as-coisas": { nome:"Música tocando enquanto faço as coisas", tema:"alegria",
    base:"coloque para tocar um disco inteiro enquanto arruma a casa", tempo:"coloque 2 músicas para tocar enquanto se arruma",
    cansaco:"deixe uma música calma tocando enquanto descansa", dinheiro:"ligue o rádio numa estação que você não costuma ouvir",
    companhia:"peça para alguém escolher a música enquanto vocês fazem as coisas juntos", esqueco:"deixe o rádio perto da pia para lembrar" },
  "cuidar-de-plantas": { nome:"Cuidar de plantas", tema:"natureza",
    base:"cuide de uma planta com calma: tire as folhas secas e regue", tempo:"regue uma planta só, olhando as folhas de perto",
    cansaco:"coloque uma planta perto de onde você descansa", dinheiro:"plante um galhinho ou uma semente que já tem em casa",
    companhia:"troque uma muda de planta com uma vizinha", esqueco:"deixe o regador à vista, perto da janela" },
  "passear-na-feira": { nome:"Passear na feira", tema:"alegria", fora:true,
    base:"passe na feira só para olhar as cores e provar uma fruta", tempo:"passe 10 minutos na feira e escolha uma fruta da estação",
    cansaco:"vá à feira no fim, sem pressa, e compre uma coisa só", dinheiro:"passeie na feira só olhando e sentindo os cheiros",
    companhia:"chame alguém para ir à feira com você", esqueco:"marque o dia da feira do bairro na folhinha" },
  "ver-fotos-antigas": { nome:"Ver fotos antigas", tema:"memoria",
    base:"escolha uma foto antiga e olhe com calma", tempo:"olhe 3 fotos antigas antes de dormir",
    cansaco:"olhe uma foto antiga na cama, sem pressa", dinheiro:"abra a caixa de fotos e escolha a sua preferida",
    companhia:"mostre uma foto antiga para alguém e conte a história dela", esqueco:"deixe uma foto antiga à vista na sala" },
  "abraco-apertado": { nome:"Abraço apertado", tema:"pessoas",
    base:"dê um abraço apertado e demorado em alguém de quem você gosta", tempo:"dê um abraço de 10 segundos em alguém hoje",
    cansaco:"peça um abraço a alguém de casa", dinheiro:"visite alguém querido só para dar um abraço",
    companhia:"abrace alguém da família ou do grupo que você encontrar hoje", esqueco:"combine um abraço na hora de sair ou de chegar em casa" }
};
/* o que ela ama e JÁ faz: um jeito novo de fazer (nunca devolve a mesma coisa) */
var NOVO = {
  "bater-papo-com-alguem-querido":"converse com alguém querido num lugar diferente do de sempre",
  "dancar-em-casa-do-meu-jeito":"dance uma música de uma época diferente da sua",
  "um-momento-de-silencio-so-meu":"faça o seu silêncio num lugar novo: na varanda, na janela ou num banco de praça",
  "cozinhar-para-quem-eu-gosto":"cozinhe uma receita que você nunca fez para alguém de quem gosta",
  "caminhar-ao-ar-livre":"caminhe por uma rua onde você nunca passou",
  "musica-tocando-enquanto-faco-as-coisas":"procure uma música nova de um cantor de que você já gosta",
  "cuidar-de-plantas":"descubra o nome de uma planta que você vê sempre no caminho",
  "passear-na-feira":"prove na feira uma fruta que você nunca comprou",
  "ver-fotos-antigas":"escolha uma foto antiga e mande para quem está nela",
  "abraco-apertado":"dê um abraço em alguém que você não abraça faz tempo"
};
/* o jeito do seu 10 (pelo motivo do 10): ideias pequenas no mesmo espírito, sem repetir o 10 */
var DEZ_IDEIA = {
  soc:["marque um café com alguém que você ama","mande uma foto de algo bonito para quem você ama"],
  pau:["fique 5 minutos na janela olhando o céu, sem fazer nada","deite 10 minutos sem televisão e sem rádio, só descansando a cabeça","sente na varanda ou na janela e olhe as luzes de longe"],
  sen:["escolha uma coisa para sentir bem devagar hoje","pare 1 minuto para sentir o vento ou o sol no rosto"],
  con:["faça uma tarefa pequena e depois se dê um agrado","termine uma coisa parada e comemore com um café"],
  jei:["escolha uma hora do dia que é só sua, sem ninguém decidir por você","faça uma coisa de casa do seu jeito, sem pressa"],
  des:["tente uma coisa pequena que você nunca fez","aprenda uma palavra ou um passo novo hoje"]
};
/* o motivo forte (Fase 4): ideias no espírito do motivo */
var MOT_IDEIA = {
  soc:["chame alguém para um café no fim da tarde","faça uma visita curta para alguém querido"],
  pau:["fique 5 minutos sem fazer nada, só olhando o movimento","tome um café devagar, sem fazer outra coisa ao mesmo tempo"],
  sen:["prepare um café prestando atenção no cheiro, no som e no calor da xícara","passe a mão na água morna e sinta a temperatura, sem pressa","abra a janela e repare no cheiro e no som do dia"],
  con:["guarde um doce para comer depois de terminar uma tarefa"],
  jei:["arrume um cantinho da casa do jeito que você gosta"],
  des:["tente uma receita nova e um pouco difícil"]
};
var ATRAPALHA = { "falta de tempo":"tempo", "cansaço":"cansaco", "falta de dinheiro":"dinheiro", "não tenho companhia":"companhia", "esqueço de fazer":"esqueco" };

/* o jeito do seu 10 (Fase 3, "quando é…"): vira o "como" de uma sugestão */
var COMO = {
  "com quem eu amo do lado":"com alguém que você ama do lado", "com a família reunida":"com a família por perto", "com as amigas":"com uma amiga",
  "com gente nova para conhecer":"puxando conversa com alguém novo", "com alguém para conversar":"com alguém para conversar", "com meu bichinho por perto":"com o seu bichinho por perto",
  "sem hora para acabar":"sem olhar o relógio", "longe do celular":"com o celular guardado em outro cômodo", "depois de um dia cheio":"no fim do dia",
  "sem ninguém me chamar":"num horário em que ninguém vai te chamar", "num dia de folga":"no seu dia de folga", "em silêncio":"em silêncio",
  "pelo que eu vejo":"reparando no que vê", "pelo som":"prestando atenção nos sons", "pelo cheiro":"prestando atenção nos cheiros",
  "pelo sabor":"sentindo bem o sabor", "pelo toque na pele":"sentindo o toque na pele", "pelo movimento do corpo":"sentindo o corpo se mexer",
  "com uma comida gostosa":"e depois um docinho", "ganhando um presentinho":"e depois um agrado para você", "levando algo para casa":"e traga uma lembrança",
  "com uma foto para guardar":"e tire uma foto para guardar", "com algo pronto no fim":"até ficar pronto", "com uma lembrança para mostrar":"e guarde uma lembrança",
  "na hora que eu escolho":"na hora que você escolher", "no meu ritmo":"no seu ritmo", "do jeito que eu inventei":"do seu jeito",
  "sem ninguém dar palpite":"do seu jeito, sem palpite de ninguém", "no lugar que eu escolhi":"no lugar que você escolher", "decidindo tudo sozinha":"decidindo tudo você"
};
/* o motivo forte (Fase 4) também dá o "como", quando o seu 10 não deu */
var COMO_MOTIVO = { soc:"com alguém que você ama do lado", pau:"sem pressa, desligando a cabeça", sen:"prestando atenção no cheiro, no som e no toque",
  con:"e depois um agrado para você", jei:"do seu jeito, no seu tempo", des:"tentando um jeito novo" };

var PARADA = { "para":1, "com":1, "uma":1, "umas":1, "você":1, "voce":1, "que":1, "quem":1, "das":1, "dos":1, "num":1, "numa":1, "meu":1, "minha":1, "sem":1, "mais":1, "muito":1, "coisa":1, "coisas":1, "fazer":1, "tarde":1, "quando":1, "jeito":1, "momento":1, "gosto":1 };
var SENSO = { cheiro:1, cheiros:1, sabor:1, sabores:1, cores:1, musica:1, toque:1 };
function sem(t){ return String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
function palavras(t){ return sem(t).split(/[^a-z]+/).filter(function(w){ return w.length >= 5 && !PARADA[w]; }); }
function slug(t){ return sem(t).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }

/* os candidatos que nascem do que ela contou (antes da lista fixa) */
function candidatos(ctx, dg){
  var f = ctx.fios || {}, L = [], t = f.tesouro || {};
  var atr = ATRAPALHA[String(t.atrapalha || "").toLowerCase()] || null;
  (t.itens || []).forEach(function(id){ var T = TESOURO[slug(id)] || TESOURO[id]; if(!T) return;
    var orig = [{ fase:1, de:"Tesouro escondido", resposta:T.nome + " (ama e quase nunca faz)" }];
    if(t.atrapalha && t.atrapalha !== "pulou") orig.push({ fase:1, de:"O que atrapalha", resposta:t.atrapalha });
    if(atr && T[atr]) L.push({ id:"tesouro:" + slug(T.nome) + ":" + atr, acao:T[atr], fora:!!T.fora && atr !== "cansaco", degrau:atr === "companhia" ? 3 : 2, tipo:"perto", tema:T.tema, fonte:"tesouro", prio:0, grupo:"tesouro:" + slug(T.nome), origem:orig });
    ["base","tempo","cansaco","dinheiro","companhia","esqueco"].forEach(function(v){ if(v === atr || !T[v]) return;
      L.push({ id:"tesouro:" + slug(T.nome) + ":" + v, acao:T[v], fora:!!T.fora && v !== "cansaco", degrau:v === "companhia" ? 3 : 2, tipo:"perto", tema:T.tema, fonte:"tesouro", prio:1, grupo:"tesouro:" + slug(T.nome), origem:orig.slice(0, 1) }); }); });
  /* o que ela ama e já faz: um jeito novo */
  (t.amaJa || []).forEach(function(id){ var T = TESOURO[slug(id)] || TESOURO[id]; if(!T || !NOVO[slug(T.nome)]) return;
    L.push({ id:"novo:" + slug(T.nome), acao:NOVO[slug(T.nome)], fora:!!T.fora, degrau:2, tipo:"longe", tema:T.tema, fonte:"novo-jeito", prio:1, origem:[{ fase:1, de:"Tesouro · ama e já faz", resposta:T.nome }] }); });
  /* o jeito do seu 10 */
  var z = f.dez; if(z && z.motivo && DEZ_IDEIA[z.motivo]) DEZ_IDEIA[z.motivo].forEach(function(a, i){
    L.push({ id:"dez:" + z.motivo + ":" + i, acao:a, degrau:1, tipo:"perto", fonte:"seu-10", prio:1, grupo:"dez", origem:[{ fase:3, de:"O seu 10 · o motivo do 10", resposta:(z.rotulo || "") + (z.porque ? " · " + z.porque : "") }] }); });
  /* o motivo forte */
  var m = f.fortes && f.fortes.motivo, mid = m && (m.id || m);
  if(mid && MOT_IDEIA[mid]) MOT_IDEIA[mid].forEach(function(a, i){
    L.push({ id:"motivo:" + mid + ":" + i, acao:a, degrau:1, tipo:"perto", fonte:"motivo-forte", prio:1, grupo:"motivo", origem:[{ fase:4, de:"Motivo forte (guarda-chuva)", resposta:m.nome || mid }] }); });
  /* o tesouro escondido não aparece dois dias seguidos */
  var ontem = {}; (ctx.historico || []).forEach(function(h){ if(h.quando && ctx.hoje && ctx.hoje.data && (Date.parse(ctx.hoje.data) - Date.parse(h.quando)) / 864e5 < 2 && /^tesouro:/.test(h.id)) ontem[h.id.split(":").slice(0, 2).join(":")] = 1; });
  return L.filter(function(c){ return !(c.grupo && ontem[c.grupo] && (Date.parse(ctx.hoje.data) > 0)); }); }
/* o "como" que o seu 10 (ou o motivo forte) empresta a uma sugestão */
function como(ctx){ var f = ctx.fios || {}, z = f.dez;
  if(z && z.quando){ var k = Object.keys(COMO).filter(function(x){ return sem(x) === sem(z.quando); })[0]; if(k) return { t:COMO[k], origem:{ fase:3, de:"O seu 10 · quando é 10", resposta:(z.rotulo ? z.rotulo + " · " : "") + z.quando } }; }
  var m = f.fortes && f.fortes.motivo; if(m && COMO_MOTIVO[m.id || m]) return { t:COMO_MOTIVO[m.id || m], origem:{ fase:4, de:"Motivo forte", resposta:m.nome || m } };
  return null; }
/* nada que ela recusou nem o que já apareceu (pelas palavras) */
function barrado(ctx){ var f = ctx.fios || {}, P = {};
  (f.naos || []).forEach(function(t){ palavras(t).forEach(function(w){ P[w] = 1; }); });
  /* o que já apareceu (cenas das Cartas Coringa): a palavra principal da cena (ex.: "Banho quente demorado" → banho) */
  (f.vistos || []).forEach(function(t){ var w = palavras(String(t).split(",")[0]).filter(function(x){ return !SENSO[x]; })[0]; if(w) P[w] = 1; });
  return function(texto){ return palavras(texto).some(function(w){ return P[w]; }); }; }

/* ---------- BLOCO 3 · A CARTINHA: cruza respostas de fases diferentes numa frase nova ---------- */
var VOCE = { "bater-papo-com-alguem-querido":"bater papo com alguém querido", "dancar-em-casa-do-meu-jeito":"dançar em casa, do seu jeito",
  "um-momento-de-silencio-so-meu":"um momento de silêncio só seu", "cozinhar-para-quem-eu-gosto":"cozinhar para quem você gosta",
  "caminhar-ao-ar-livre":"caminhar ao ar livre", "musica-tocando-enquanto-faco-as-coisas":"música tocando enquanto faz as coisas",
  "cuidar-de-plantas":"cuidar de plantas", "passear-na-feira":"passear na feira", "ver-fotos-antigas":"ver fotos antigas", "abraco-apertado":"um abraço apertado" };
var ATR_FRASE = { tempo:"falta tempo", cansaco:"bate o cansaço", dinheiro:"pesa no bolso", companhia:"falta companhia", esqueco:"acaba esquecendo" };
var MOT_CURTO = { soc:"estar com quem você ama", pau:"desligar e descansar a cabeça", sen:"a sensação: o cheiro, o som e o toque",
  con:"um agrado no fim", jei:"fazer do seu jeito, no seu tempo", des:"um desafio" };
function cap(t){ t = String(t || ""); return t.charAt(0).toUpperCase() + t.slice(1); }
function cartinha(ctx){ var f = ctx.fios || {}, L = [], t = f.tesouro || {}, cm = como(ctx), z = f.dez;
  var atr = ATRAPALHA[String(t.atrapalha || "").toLowerCase()] || null;
  var T = (t.itens || []).map(function(id){ return TESOURO[slug(id)] || TESOURO[id]; }).filter(Boolean)[0];
  /* 1 · tesouro escondido (Fase 1) × o que atrapalha (Fase 1) × o jeito do seu 10 (Fase 3) */
  if(T){ var o = [{ fase:1, de:"Tesouro escondido", resposta:T.nome + " (ama e quase nunca faz)" }];
    if(atr) o.push({ fase:1, de:"O que atrapalha", resposta:t.atrapalha });
    var usaDez = cm && z && z.quando; if(usaDez) o.push(cm.origem);
    L.push({ texto:"Você ama " + VOCE[slug(T.nome)] + " e quase nunca faz" + (atr ? ", porque " + ATR_FRASE[atr] : "") + "." + (usaDez ? " E o seu 10 acontece " + z.quando + "." : ""),
      ideia:cap((atr && T[atr]) || T.base) + (cm ? ", " + cm.t : "") + ".", origem:o }); }
  /* 2 · o motivo do seu 10 (Fase 3) × o motivo forte de todas as fases (Fase 4 + guarda-chuva) */
  var m = f.fortes && f.fortes.motivo, mid = m && (m.id || m);
  if(z && z.motivo && mid && z.motivo !== mid && MOT_CURTO[z.motivo] && MOT_CURTO[mid]){
    var id2 = (MOT_IDEIA[mid] || [])[0];
    L.push({ texto:"No seu 10, o que pesa é " + MOT_CURTO[z.motivo] + ". E nas outras fases, o que mais te move é " + MOT_CURTO[mid] + ".",
      ideia:id2 ? cap(id2) + (cm && z.quando ? ", " + cm.t : "") + "." : null,
      origem:[{ fase:3, de:"O seu 10 · o motivo do 10", resposta:(z.rotulo || "") + (z.porque ? " · " + z.porque : "") }, { fase:4, de:"Motivo forte (guarda-chuva)", resposta:m.nome || mid }] }); }
  return L; }
raiz.REI_FIOS = { cartinha:cartinha, candidatos:candidatos, como:como, barrado:barrado, TESOURO:TESOURO, COMO:COMO, palavras:palavras };
})(typeof self !== "undefined" ? self : globalThis);
