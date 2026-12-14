/* 14/12 · APP DA LUZIA (ambiente 2, mulheres de 18 a 29) · Sala 33.
   Só carrega para quem entrou pelo link 7entidos.com.br/luzia (ou /app/?amb=luzia). O app da Yara não lê este arquivo.
   Tudo o que é só da Luzia mora aqui (textos, ajustes de tela) e em luzia.css.

   O QUE DEPENDE DO ESCOPO FINAL (conversa Henrique + Bento + Nizan) está nas TABELAS logo abaixo: é só trocar o texto
   da direita (ou apagar a linha) e subir. Fonte dos textos: Nizan, pendencias/nizan-olhar-luzia-1412 (14/12 12h43-13h13).
   Como funciona: o app desenha a tela igual ao da Yara e, só aqui, as frases da esquerda viram as da direita
   na tela (o que fica guardado nas respostas continua com o código de sempre, para a análise e a IA não mudarem). */
(function(){
  if(window.AMBIENTE !== "luzia") return;
  var raiz = document.documentElement;
  raiz.classList.add("amb-luzia");
  try{ document.title = "7entidos · app da Luzia"; }catch(e){}
  try{ if(localStorage.getItem("7e_publico") !== "luzia") localStorage.setItem("7e_publico", "luzia"); }catch(e){}

  /* ---------- TABELA 1 · frases trocadas na tela (hoje → app da Luzia) ---------- */
  var TROCAS = [
    /* Entrada e F0 */
    ["Comece agora: são só poucos minutos.", "Leva uns 7 minutos. Dá pra fazer no ônibus."],
    ["Seus 7 sentidos estão esperando por você.", "Descubra o que te faz bem e ganhe um retrato seu."],
    ["Agora você vai ganhar a sua plantinha do crescimento.", "Aqui você ganha uma plantinha que cresce com você."],
    ["O 7entidos nunca pede senha, dinheiro nem dados do banco.", "O 7entidos nunca pede senha nem dados do banco."],
    /* F1 */
    ["Fotos antigas de família", "Fotos de um dia bom no celular"],
    ["Vejo novela ou série", "Vejo série ou vídeo no celular"],
    ["Vou à igreja", "Vou à igreja ou a um grupo"],
    ["De manhã cedo, antes da casa acordar", "De manhã cedo"],
    ["O que tem gosto de lembrança mexe com você.", "O que traz memória boa mexe com você."],
    /* F2 */
    ["Uma estante de livros antigos", "Uma livraria ou um sebo"],
    /* F3 · a régua */
    ["Tomar um café com a vizinha", "Tomar um café com uma amiga"],
    ["Sentar na praça e olhar o movimento", "Sentar num café e ver o movimento"],
    ["Escolher a roupa do dia com calma", "Montar um look que eu curti"],
    ["Ver novela comentando com alguém", "Ver série comentando no grupo"],
    ["Ver a casa limpinha no fim do dia", "Ver o quarto arrumado no fim do dia"],
    ["Dar bom-dia para o pessoal do bairro", "Mandar bom-dia no grupo"],
    ["Mudar um móvel de lugar", "Mudar o quarto de lugar"],
    ["Ouvir o rádio na estação que eu gosto", "Ouvir a minha playlist"],
    ["Pegar a correspondência", "Buscar uma encomenda"],
    ["Escolher entre dois pacotes de arroz iguais", "Escolher entre dois tons de esmalte iguais"],
    ["ouvir uma música antiga que marcou", "ouvir a música que marcou o meu ano"],
    ["flor de laranjeira", "perfume novo"],
    ["chá de canela", "açaí bem gelado"],
    /* F4 · motivos */
    ["Trocar mudas e conversar com as vizinhas", "Trocar mudas e dicas com as amigas"],
    ["Troco mudas e conversa com as vizinhas", "Troco mudas e dicas com as amigas"],
    ["Terminar aquele tricô ou crochê ouvindo a chuva", "Terminar aquela série ouvindo a chuva"],
    ["Terminar aquele livro ou bordado", "Terminar aquele livro"],
    ["Termino aquele livro ou bordado", "Termino aquele livro"],
    ["Sentir o tempero de antigamente", "Sentir o tempero da casa da vó"],
    ["Sinto o tempero de antigamente", "Sinto o tempero da casa da vó"],
    ["Decido ficar quietinha no meu canto", "Decido ficar no meu canto"],
    ["Ficar quietinha no meu canto", "Ficar no meu canto"],
    ["Ficar abraçadinha com alguém no sofá", "Ficar abraçada com alguém no sofá"],
    ["Fico abraçadinha com alguém no sofá", "Fico abraçada com alguém no sofá"],
    ["Às vezes vir junto um docinho ou presente", "Às vezes vir junto um presente"],
    ["Às vezes vem junto um docinho ou presente", "Às vezes vem junto um presente"],
    ["Dançar com o par ou com a turma", "Dançar com as amigas"],
    ["Danço com o par ou com a turma", "Danço com as amigas"],
    ["Ter petisco gostoso no baile", "Ter um drink gostoso na festa"],
    ["No baile tem petisco gostoso", "Na festa tem um drink gostoso"],
    /* F5 · testes */
    ["ver a novela preferida", "ver a série preferida"],
    ["ajudar a vizinha com as sacolas", "ajudar uma amiga numa mudança"],
    /* F6 e Coringas */
    ["E se uma vizinha pedisse ajuda no jardim?", "E se uma amiga pedisse ajuda numa mudança?"],
    ["Ouvir a música de quando era jovem", "Ouvir a música que marcou o meu ano"],
    ["Dançar música antiga na sala", "Dançar sozinha no quarto"],
    ["Rever fotos antigas com alguém da família", "Rever a galeria do celular com alguém da família"],
    ["Rever fotos antigas sozinha", "Rever a galeria do celular sozinha"],
    ["Rever fotos antigas", "Rever a galeria do celular"],
    ["Aprenda um ponto novo de tricô ou crochê.", "Aprenda um traço novo de desenho."],
    /* 14/12 16h20 · o que faltava do Nizan (Daniel, voz 16h16) */
    ["Ela cresce a cada fase e nunca murcha. Ela vai te acompanhar durante toda a jornada. Se tiver alguma dúvida, é só tocar nela.", "Ela cresce junto com você. Bateu uma dúvida? É só tocar nela."],
    ["Tranquila(o)", "Tranquila"], ["Animada(o)", "Animada"], ["Grata(o)", "Grata"], ["Esperançosa(o)", "Esperançosa"],
    ["Cansada(o)", "Cansada"], ["Preocupada(o)", "Preocupada"], ["Sobrecarregada(o)", "Sobrecarregada"], ["Entediada(o)", "Entediada"],
    ["Almoço barulhento com a família", "Almoço com a família ou brunch com as amigas"],
    ["escute uma música da sua juventude", "escute a música que mais tocou no seu ano"],
    ["ligue o rádio numa estação que você não costuma ouvir", "ponha uma playlist nova, de um estilo que você não costuma ouvir"],
    ["coloque para tocar um disco inteiro enquanto arruma a casa", "ponha um álbum inteiro, sem pular, enquanto arruma o quarto"],
    ["olhe 3 fotos antigas antes de dormir", "olhe 3 fotos da sua galeria antes de dormir"],
    ["puxe conversa com um vizinho ou com alguém da igreja ou do grupo", "puxe conversa com alguém do grupo"],
    ["ensine a alguém um passo de dança antigo", "ensine uma dancinha para alguém"],
    ["dance numa festa ou num baile do bairro", "dance numa festa com as amigas"],
    ["marque o dia da feira do bairro na folhinha", "marque no celular o dia da feira"],
    /* Etapa 3 · Bento: o "Meu momento" vira coisa de postar */
    ["⬇ Baixar minha imagem", "Postar nos stories"],
    /* F7 · ganchos e surpresas prontas */
    ["Antes da novela", "Antes de abrir as redes"],
    ["Na volta da igreja", "Na volta pra casa"],
    ["Quando estiver cuidando de alguém", "No caminho pra aula ou pro trabalho"],
    ["Pega uma foto antiga e conta a história dela para alguém.", "Manda uma foto de um dia bom pra quem estava nele."],
    ["música da sua juventude", "música que mais tocou no seu ano"],
    ["filme que marcou a sua juventude", "filme que você mais indicou pros amigos"]
  ];
  /* ---------- TABELA 2 · rotina da F1: momentos que entram só no app da Luzia (Nizan F1, item 3 e 4) ---------- */
  window.LUZIA_ROTINA = {
    momentos: [["estudo","Estudo ou faço faculdade"], ["treino","Vou à academia ou treino"], ["redes","Mexo nas redes sociais"]],
    horas: [["madrugada","De madrugada"]]
  };

  /* ---------- TABELA 3 · fotos jovens (Etapa 4, planilha 'Fotos Luzia L3-L7 · índice por vaga'). ----------
     Cada nome aqui tem uma foto em app/luzia/fotos/<nome>.jpg, com o MESMO nome da foto do app (fotos-canva/).
     Trocar a foto de uma vaga = trocar o arquivo; tirar a troca = apagar o nome desta lista. */
  var FOTOS_LUZIA = ["regua-coloque-audicao","regua-coloque-paladar","regua-ultimo-aprendendo-algo-novo","regua-ultimo-batendo-uma-meta-minha","regua-ultimo-decidindo-tudo-sozinha","regua-ultimo-pelo-que-eu-vejo","regua-ultimo-vendo-que-eu-dou-conta","sentir-livre","regua-5-arrumar-a-cama-de-manha","regua-5-dobrar-as-roupas-do-varal","regua-5-esperar-na-fila-do-mercado","regua-5-esperar-o-elevador-chegar","regua-alongar-o-corpo-devagar","regua-cheiro-de-livro-novo","regua-companhia-com-amigos","regua-conhecer-um-lugar-novo-do-meu-jeito","regua-deitar-na-grama-e-olhar-o-ceu","regua-esperar-na-fila-do-mercado","regua-lugar-num-lugar-conhecido","regua-lugar-viajando","regua-ruim-alarme-tocando-a-noite-toda","regua-ruim-banco-de-tras-em-estrada-de-curvas","regua-ruim-barco-balancando","regua-ruim-bichinhos-na-comida","regua-ruim-comer-algo-que-da-nojo","sit-alongar","sit-cafe","sit-compras","f6n-43-domingo-feira-artesanato","f6n-46-domingo-show-ao-ar-livre","f6n-47-retrato-silencio-agua","teste-mochila-pronta-sem-destino"];
  var TEM = {}; FOTOS_LUZIA.forEach(function(n){ TEM[n] = 1; });
  var BASE = ((document.currentScript && document.currentScript.src) || "").replace(/luzia\.js.*$/, "") + "fotos/";
  var RE_F = /[^"'()\s]*fotos-canva\/(?:[^\/"'()\s]+\/)*?([^\/"'()\s?]+)\.(?:png|jpe?g|webp)(?:\?[^"'()\s]*)?/g;
  function fotoTroca(u){ if(!u || u.indexOf("fotos-canva/") < 0) return u;
    return u.replace(RE_F, function(tudo, nome){ return TEM[nome] ? BASE + nome + ".jpg?v=1" : tudo; }); }
  window.LUZIA_FOTO = fotoTroca;
  /* fotos criadas pelo código (new Image, canvas do "Meu momento") */
  try { var dS = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src");
    Object.defineProperty(HTMLImageElement.prototype, "src", { configurable:true, enumerable:dS.enumerable, get:dS.get,
      set:function(v){ dS.set.call(this, fotoTroca(String(v))); } }); } catch(e){}
  function fotoEl(el){
    if(el.nodeType !== 1) return;
    var a = el.getAttribute("src"); if(a && a.indexOf("fotos-canva/") >= 0){ var b = fotoTroca(a); if(b !== a) el.setAttribute("src", b); }
    var st = el.getAttribute("style"); if(st && st.indexOf("fotos-canva/") >= 0){ var t = fotoTroca(st); if(t !== st) el.setAttribute("style", t); } }
  /* F2 · "Seus 7 sentidos hoje": 1 linha que puxa o compartilhar (Nizan F2, item 3) */
  function extras(){ var t = document.querySelector("#palco .infotit"); if(t && !t.nextElementSibling.classList.contains("lz-manda")){
    var p = document.createElement("p"); p.className = "lz-manda"; p.textContent = "Salva e manda pra quem te conhece."; t.parentNode.insertBefore(p, t.nextSibling); }
    /* Bento parte B (14/12): na F3 "coloque na régua", a pergunta vem em cima e a foto grande logo abaixo */
    var f = document.querySelector("#palco .rg-colfoto:not(.rg-f4curta)");
    if(f && f.nextElementSibling && f.nextElementSibling.classList.contains("rg-sit")){ f.parentNode.insertBefore(f.nextElementSibling, f); f.classList.add("lz-grande"); } }
  function fotos(no){ if(no.nodeType !== 1) return; fotoEl(no);
    var l = no.querySelectorAll("img[src*='fotos-canva/'],[style*='fotos-canva/']"); for(var i = 0; i < l.length; i++) fotoEl(l[i]); }

  TROCAS.sort(function(a, b){ return b[0].length - a[0].length; });   /* a frase mais longa primeiro */
  function troca(t){ if(!t || t.length < 4) return t; var s = t;
    for(var i = 0; i < TROCAS.length; i++){ if(s.indexOf(TROCAS[i][0]) >= 0) s = s.split(TROCAS[i][0]).join(TROCAS[i][1]); }
    return s; }
  var PULA = { SCRIPT:1, STYLE:1, TEXTAREA:1, INPUT:1, NOSCRIPT:1 };
  function passa(no){
    if(no.nodeType === 3){ var v = no.nodeValue; if(v === no._lz) return; var n = troca(v); no._lz = n; if(n !== v) no.nodeValue = n; return; }   /* _lz: já trocado (não troca duas vezes) */
    if(no.nodeType !== 1 || PULA[no.nodeName]) return;
    for(var f = no.firstChild; f; f = f.nextSibling) passa(f); }
  window.LUZIA_TROCA = troca;
  function liga(){
    passa(document.body); fotos(document.body);
    new MutationObserver(function(ms){ ms.forEach(function(m){
      if(m.type === "characterData") passa(m.target);
      else if(m.type === "attributes") fotoEl(m.target);
      else for(var i = 0; i < m.addedNodes.length; i++){ passa(m.addedNodes[i]); fotos(m.addedNodes[i]); } }); try{ extras(); }catch(e){} })
      .observe(document.body, { childList:true, subtree:true, characterData:true, attributes:true, attributeFilter:["src","style"] }); }
  if(document.body) liga(); else document.addEventListener("DOMContentLoaded", liga);
})();
