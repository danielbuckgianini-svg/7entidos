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
    /* 15/12 13h (Vera) · F7 à noite: "Obrigada por me contar do seu dia" aparecia sem ela ter contado nada */
    ["Obrigada por me contar do seu dia.", "Chegou a noite. Que bom te ver aqui."],
    /* 16/12 20h30 (Daniel, escolha f) · F1, tela da plantinha: "Esta é a sua plantinha!" (título) e "Essa é a sua plantinha." (Brisa) juntas. Fica só o título */
    ["Vamos plantar? Esta é a sua plantinha.", "Vamos plantar?"],
    ["Vamos plantar? Essa é a sua plantinha.", "Vamos plantar?"],
    ["Vamos plantar juntas(os)? Esta é a sua plantinha.", "Vamos plantar juntas?"],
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
    /* 16/12 (Vera) · na F5 a legenda vem com a 1ª letra maiúscula e a troca acima não pegava: "Ajudar a vizinha com as sacolas" aparecia na Luzia */
    ["Ajudar a vizinha com as sacolas", "Ajudar uma amiga com as sacolas"],
    ["Ver a novela preferida", "Ver a série preferida"],
    /* F6 e Coringas */
    ["E se uma vizinha pedisse ajuda no jardim?", "E se uma amiga pedisse ajuda numa mudança?"],
    ["Ouvir a música de quando era jovem", "Ouvir a música que marcou o meu ano"],
    ["Dançar música antiga na sala", "Dançar sozinha no quarto"],
    ["Rever fotos antigas com alguém da família", "Rever a galeria do celular com alguém da família"],
    ["Rever fotos antigas sozinha", "Rever a galeria do celular sozinha"],
    ["Rever fotos antigas", "Rever a galeria do celular"],
    ["Aprenda um ponto novo de tricô ou crochê.", "Aprenda um traço novo de desenho."],
    /* 15/12 · Coringa 5 ("E se…"): saídas da Yara viram do dia a dia dela (a pista de cada saída continua a mesma) */
    /* 15/12 · parte 4: deslizes de texto (fichas de 14/12) */
    ["Pronto por agora. À noite eu te pergunto como foi.", "Pronto por agora. Depois eu te pergunto como foi."],
    ["Começar o meu dia", "Seguir para o meu dia"],
    ["vê novela ou série", "vê uma série"],
    ["Metade feita! Mais 1 e pronto.", "Já passou da metade!"], ["Metade feita! Mais 2 e pronto.", "Já passou da metade!"],
    ["Metade feita! Mais 3 e pronto.", "Já passou da metade!"], ["Metade feita! Mais 4 e pronto.", "Já passou da metade!"],
    ["Fico em casa, quietinha", "Fico em casa vendo série"],
    ["Crochê ou cerâmica", "Cerâmica ou desenho"],
    ["Faço um bolo para a casa", "Testo uma receita nova"],
    ["Livro e chá, em silêncio", "Um livro, em silêncio"],
    ["Faço almoço para todo mundo", "Faço um almoço com a galera"],
    ["Fico na rede, sem hora", "Fico de boa, sem hora"],
    ["Faço um canteiro do meu jeito", "Arrumo as caixas do meu jeito"],
    ["Ajudo e levo um café", "Ajudo e levo um lanche"],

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
  var FOTOS_LUZIA = ["tesouro-bater-papo-com-alguem-querido","tesouro-abraco-apertado","tesouro-cozinhar-para-quem-eu-gosto","tesouro-um-momento-de-silencio-so-meu","tesouro-caminhar-ao-ar-livre","tesouro-musica-tocando-enquanto-faco-as-coisas","cheiro-roupa-limpa","pele-lencol-limpo","corpo-cansaco-bom-depois-de-exercicio","corpo-pes-para-cima-no-fim-do-dia","regua-hora-de-manha-cedo","pele-brisa-no-rosto","regua-coloque-audicao","regua-coloque-paladar","regua-ultimo-aprendendo-algo-novo","regua-ultimo-batendo-uma-meta-minha","regua-ultimo-decidindo-tudo-sozinha","regua-ultimo-pelo-que-eu-vejo","regua-ultimo-vendo-que-eu-dou-conta","sentir-livre","regua-5-arrumar-a-cama-de-manha","regua-5-dobrar-as-roupas-do-varal","regua-5-esperar-na-fila-do-mercado","regua-5-esperar-o-elevador-chegar","regua-alongar-o-corpo-devagar","regua-cheiro-de-livro-novo","regua-companhia-com-amigos","regua-conhecer-um-lugar-novo-do-meu-jeito","regua-deitar-na-grama-e-olhar-o-ceu","regua-esperar-na-fila-do-mercado","regua-lugar-num-lugar-conhecido","regua-lugar-viajando","regua-ruim-alarme-tocando-a-noite-toda","regua-ruim-banco-de-tras-em-estrada-de-curvas","regua-ruim-barco-balancando","regua-ruim-bichinhos-na-comida","regua-ruim-comer-algo-que-da-nojo","sit-alongar","sit-cafe","sit-compras","f6n-43-domingo-feira-artesanato","f6n-46-domingo-show-ao-ar-livre","f6n-47-retrato-silencio-agua","teste-mochila-pronta-sem-destino","regua-coloque-corpo","regua-coloque-equilibrio","regua-coloque-tato","regua-ultimo-com-algo-pronto-no-fim","regua-ultimo-com-meu-bichinho-por-perto","regua-ultimo-com-uma-comida-gostosa","regua-ultimo-com-uma-foto-para-guardar","regua-ultimo-do-jeito-que-eu-inventei","regua-ultimo-num-dia-de-folga","regua-ultimo-pelo-cheiro","regua-ultimo-pelo-som","regua-ultimo-sem-ninguem-me-chamar","sentir-calma","sentir-de-boa","sentir-pensativa","sentir-radiante","sentir-sorridente","regua-5-cheiro-de-sabao-em-po","regua-cheiro-de-roupa-limpa","regua-conversar-com-uma-amiga-no-portao","regua-fechar-os-olhos-uns-minutinhos","regua-responder-uma-mensagem-do-grupo","regua-rir-muito-com-as-amigas","regua-motivo-con","regua-ruim-ar-condicionado-gelado-sem-casaco","regua-ruim-banco-apertado-de-aviao","regua-ruim-faca-raspando-na-garrafa","sit-arte","f6n-44-domingo-ceramica","f6n-49-retrato-planejar","f6n-52-ajuste-gente-amiga","f6n-53-ajuste-gente-roda","f6n-55-ajuste-som-baixinha","f6n-56-ajuste-som-festa","teste-festa-com-amigos-dancando","teste-musica-baixinha-no-fone-em-casa","teste-tipo-sol-de-verao"];
  var TEM = {}; FOTOS_LUZIA.forEach(function(n){ TEM[n] = 1; });
  var BASE = ((document.currentScript && document.currentScript.src) || "").replace(/luzia\.js.*$/, "") + "fotos/";
  var RE_F = /[^"'()\s]*fotos-canva\/(?:[^\/"'()\s]+\/)*?([^\/"'()\s?]+)\.(?:png|jpe?g|webp)(?:\?[^"'()\s]*)?/g;
  function fotoTroca(u){ if(!u || u.indexOf("fotos-canva/") < 0) return u;
    return u.replace(RE_F, function(tudo, nome){ return TEM[nome] ? BASE + nome + ".jpg?v=1" : tudo; }); }
  window.LUZIA_FOTO = fotoTroca;
  /* ---------- 15/12 · CORREÇÃO DA LUZIA, parte 3: fotos que contradiziam o texto ----------
     F3 "Coloque na régua": o vizinho barulhento, o abraço e o ônibus cheio estavam com fotos que dizem o contrário
     (moça curtindo fone, moça com roupa no varal, ioga em casa); e "bichinhos na comida" com moça comendo.
     Essas 4 voltam para a foto do app, que mostra a cena certa (a troca por foto jovem fica para quando houver uma foto da cena). */
  ["regua-coloque-audicao","regua-coloque-tato","regua-coloque-equilibrio","regua-ruim-bichinhos-na-comida"].forEach(function(n){ delete TEM[n]; });
  /* F7 · as fotos das surpresas: só fotos com moça jovem (as da pasta da Luzia) ou paisagem sem gente.
     Antes a foto vinha do banco inteiro e caía em mulher de 50 a 60+ ("no caminho da faculdade" com avó e criança). */
  var F7_LIVRES = ["olhar-arco-iris.png","olhar-cachoeira.png","olhar-cidade-iluminada-a-noite.png","olhar-flores-coloridas.png","olhar-mar-azul.png"];
  function f7Pode(f){ f = String(f || "").replace(/^.*\//, ""); return F7_LIVRES.indexOf(f) >= 0 || !!TEM[f.replace(/\.(png|jpe?g|webp)(\?.*)?$/i, "")]; }
  function f7Luzia(){ try{
      var L = window.F7_FOTOS; if(L && !L._lz){ for(var i = L.length - 1; i >= 0; i--) if(!f7Pode(L[i])) L.splice(i, 1); L._lz = 1; }
      var NT = window.NOITE_FOTO_TEMA; if(NT && !NT._lz){ window.NOITE_FOTO_TEMA = function(){ var f = NT.apply(this, arguments); return f && f7Pode(f) ? f : null; }; window.NOITE_FOTO_TEMA._lz = 1; }
      var NF = window.NOITE_FOTOS_NOITE; if(NF && NF.filter && !NF._lz){ var k = NF.filter(f7Pode); k._lz = 1; window.NOITE_FOTOS_NOITE = k; }
    }catch(e){} }
  f7Luzia();
  document.addEventListener("DOMContentLoaded", f7Luzia);
  addEventListener("load", f7Luzia);
  /* fotos criadas pelo código (new Image, canvas do "Meu momento") */
  try { var dS = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src");
    Object.defineProperty(HTMLImageElement.prototype, "src", { configurable:true, enumerable:dS.enumerable, get:dS.get,
      set:function(v){ dS.set.call(this, fotoTroca(String(v))); } }); } catch(e){}
  function fotoEl(el){
    if(el.nodeType !== 1) return;
    var a = el.getAttribute("src"); if(a && a.indexOf("fotos-canva/") >= 0){ var b = fotoTroca(a); if(b !== a) el.setAttribute("src", b); }
    var st = el.getAttribute("style"); if(st && st.indexOf("fotos-canva/") >= 0){ var t = fotoTroca(st); if(t !== st) el.setAttribute("style", t); } }
  /* F2 · "Seus 7 sentidos hoje": 1 linha que puxa o compartilhar (Nizan F2, item 3) */
  /* IA das Fases 6 e 7 (Nizan, F7): o app da Luzia diz à IA a faixa dela ("18 a 29"). Só acrescenta esse campo no pedido;
     a IA continua ligada e o pedido é o mesmo. O servidor só usa a faixa a partir da versão "faixa-luzia-1412". */
  try{ var fetch0 = window.fetch; if(fetch0 && !fetch0._lz){ window.fetch = function(u, o){ try{
        var url = typeof u === "string" ? u : (u && u.url) || "";
        if(o && typeof o.body === "string" && /\/f[67](\?|$)/.test(url)){ var b = JSON.parse(o.body); if(b && typeof b === "object" && !b.faixa){ b.faixa = "18 a 29"; o = Object.assign({}, o, { body: JSON.stringify(b) }); } }
      }catch(e){} return fetch0.call(window, u, o); }; window.fetch._lz = 1; } }catch(e){}

  /* ---------- 15/12 · CORREÇÃO DA LUZIA, parte 2 (North + Daniel 06h, fichas de Vera, Ester, Samuel e Vicente):
     tirar da Luzia o que ainda era da Yara. Só muda o que APARECE para ela; as respostas guardadas e a análise continuam iguais. ---------- */
  /* F1 · opções dos sentidos: saem as da Yara (foto antiga da família, feira de frutas, risada de criança, passarinhos de manhã, cheirinho de bebê);
     entram opções do próprio app que já têm foto (cidade iluminada à noite, mar azul, fogos de Ano Novo, torcida no gol) */
  var F1_LUZIA = {
    visao: ["Pôr do sol na praia","Céu estrelado","Cidade iluminada à noite","Mar azul","Cachoeira","Arco-íris","Montanha com neblina","Flores coloridas"],
    audicao: ["Barulho do mar","Roda de samba","Violão","Fogos de Ano Novo","Torcida no gol","Chuva no telhado","Vento nas folhas","Silêncio da madrugada"],
    olfato: ["Café passando","Bolo no forno","Roupa limpa","Terra molhada","Grama cortada","Maresia","Perfume de quem você ama","Rosas","Pão quentinho","Pipoca"] };
  try{ if(typeof F1_VISIVEIS === "object") Object.keys(F1_LUZIA).forEach(function(k){
    var s = (typeof SENT !== "undefined") && SENT.find(function(x){ return x.id === k; }), ok = F1_LUZIA[k].filter(function(n){ return s && s.o && s.o.indexOf(n) >= 0; });
    if(ok.length >= 6) F1_VISIVEIS[k] = ok; }); }catch(e){}
  /* F4 · as situações da Yara (feira, café da tarde, plantas, loja, cantinho da casa, hidroginástica, fotos antigas, comida de vó)
     não entram na lista da Luzia: a F4 já pula o que a pessoa "recusou"; aqui essas frases contam como recusadas, só no app dela */
  var F4_FORA = ["vai à feira","ir à feira","toma um café da tarde","tomar um café da tarde","cuida das plantas","cuidar das plantas",
    "passeia numa loja ou no shopping","passear numa loja ou no shopping","arruma um cantinho da casa","arrumar um cantinho da casa",
    "faz hidroginástica","fazer hidroginástica","vê fotos antigas de família","come comida de vó"];
  function f4Fora(){ try{ var F = window.FICHA; if(!F || !F.recusouTexto || F.recusouTexto._lz) return; var r0 = F.recusouTexto;
      F.recusouTexto = function(t){ return F4_FORA.indexOf(String(t || "").trim()) >= 0 || r0.apply(this, arguments); }; F.recusouTexto._lz = 1; }catch(e){} }
  f4Fora();
  /* Coringas · as fotos da Yara (neta, crochê, livro e chá, rede, bolo, receita de família, horta, feira, cozinhar para a casa,
     regar as flores, café na varanda, jardim) ficam por último: o Coringa só usa se não houver outra. A 27 (brisa do mar) também,
     porque aparecia duas vezes no mesmo jogo, uma delas como "Ouvir" (Ester). No "E se…", situação com essas fotos vem sem foto. */
  /* 15/12 10h (Vera) · Coringa 1: "Céu de estrelas" voltava nas 4 rodadas. Para quem disse não ao silêncio, era a única foto
     de "silêncio" livre e entrava toda vez como a foto do contra. Na Luzia ela fica só como céu e natureza */
  function crgLuzia(){ try{ var F = window.CORINGAS && window.CORINGAS.fotos; if(!F || !F["16"]) return;   /* sem marca no objeto: o Coringa lê todas as chaves dele */
      F["16"].h = F["16"].h.filter(function(h){ return h !== "silencio"; }); }catch(e){} }
  crgLuzia(); document.addEventListener("DOMContentLoaded", crgLuzia);
  /* 15/12 10h (Rita) · o vento estava 8 dB abaixo dos outros sons: na Luzia toca vento-18.mp3 (-18 LUFS). A Yara continua com vento.mp3 */
  try{ if(typeof SONS_ARQ !== "undefined" && SONS_ARQ.vento === "vento.mp3") SONS_ARQ.vento = "vento-18.mp3"; }catch(e){}
  /* 16/12 20h30 (Daniel, escolha j; Rita) · os fogos começavam com um estouro alto: na Luzia toca fogos-luzia.mp3 (entrada suave de 0,5 s) */
  try{ if(typeof SONS_ARQ !== "undefined" && SONS_ARQ.fogos === "fogos.mp3") SONS_ARQ.fogos = "fogos-luzia.mp3"; }catch(e){}
  /* 16/12 20h30 (Daniel, escolha e) · Coringa 3: "Feira na rua" (foto da Yara) sai. O Coringa põe no lugar outra cena da mesma pista que já existe no app */
  function crgFeira(){ try{ var F = window.CORINGAS && window.CORINGAS.fotos; if(F && F["20"]) F["20"].h = [];
      var C = window.CORINGAS && window.CORINGAS.cenaC4; if(C && C["20"]) delete C["20"]; }catch(e){} }
  crgFeira(); document.addEventListener("DOMContentLoaded", crgFeira);
  /* 16/12 20h30 (Daniel, escolha k) · Recarga: na Luzia, igual à Yara, tudo grátis até domingo 20/12. Quem chegou depois da 100ª vaga
     ficava com a trava "As Fases 3 a 7 abrem com a Recarga" no fim da F2. Na Luzia a vaga "cheia" não trava até 20/12 (sem preço novo, sem gasto) */
  var LZ_GRATIS_ATE = Date.UTC(2026, 11, 21, 3, 0, 0);
  function lzVagaOk(v){ try{ var o = typeof v === "string" ? JSON.parse(v) : v; if(o && o.status === "cheio"){ o.status = "ok"; o.luzia = 1; return JSON.stringify(o); } }catch(e){} return v; }
  try{ if(Date.now() < LZ_GRATIS_ATE){
    var vg = localStorage.getItem("7e_vaga"); if(vg){ var vg2 = lzVagaOk(vg); if(vg2 !== vg) localStorage.setItem("7e_vaga", vg2); }
    var lzSet = Storage.prototype.setItem;
    Storage.prototype.setItem = function(k, v){ if(this === window.localStorage && k === "7e_vaga" && Date.now() < LZ_GRATIS_ATE) v = lzVagaOk(v); return lzSet.call(this, k, v); };
  } }catch(e){}
  var CRG_FORA = ["10","14","37","06","32","08","30","03","11","23","25","02","38","27","20"];
  try{ var kf = "7e_coringa_fotos_usadas", mf = JSON.parse(localStorage.getItem(kf) || "{}") || {}, mudou = false;
    CRG_FORA.forEach(function(id){ if(mf[id] == null){ mf[id] = 0; mudou = true; } }); if(mudou) localStorage.setItem(kf, JSON.stringify(mf)); }catch(e){}
  /* F6 · o baú sem os objetos da Yara (novelo de lã, receita escrita à mão, vaso com planta) */
  function bauLuzia(){ try{ var B = window.F6_NOVA && window.F6_NOVA.bau; if(!B || B._lz) return;
      for(var i = B.length - 1; i >= 0; i--) if(["novelo","receita","planta"].indexOf(B[i].id) >= 0) B.splice(i, 1); B._lz = 1; }catch(e){} }
  bauLuzia();
  document.addEventListener("DOMContentLoaded", function(){ f4Fora(); bauLuzia(); });
  addEventListener("load", function(){ f4Fora(); bauLuzia(); });
  /* 15/12 · F4 travava em "Preparando…" (Samuel e Vicente, situação da praia): a opção "Entrar no mar e furar as ondas" começa
     com "Entrar", e a regra do "todo toque responde" achava que era um botão de seguir; depois de 0,7 s trocava o texto do
     cartão por "Preparando…" e a marca de 1ª/2ª se perdia. Aqui: tocar numa OPÇÃO (de qualquer fase ou Coringa) já é a resposta. */
  document.addEventListener("click", function(ev){ var b = ev.target && ev.target.closest && ev.target.closest(".rg-op, .rg-mot, .crg-ft, .crg-op, .rg-ops button, [data-m], [data-k]");
    if(b && b.dataset && !/^(seguir|continuar|começar|comecar|vamos|pronto|próxim|proxim)\b/i.test((b.innerText || "").trim())) b.dataset.roRespondeu = "1"; }, true);

  /* Linha 3 Stories: barrinhas no topo, uma por fase (0 a 7); só mostram onde ela está, sem tempo correndo */
  function barras(){ var f = document.querySelector(".l2-fase"), m = f && /Fase\s*(\d)/.exec(f.textContent), n = m ? +m[1] : 0;
    var b = document.querySelector(".lz-barras"); if(!b){ b = document.createElement("div"); b.className = "lz-barras"; b.setAttribute("aria-hidden", "true"); b.innerHTML = "<i></i><i></i><i></i><i></i><i></i><i></i><i></i>"; document.body.appendChild(b); }
    if(b.dataset.n === String(n)) return; b.dataset.n = n; b.style.display = n ? "" : "none";
    var l = b.children; for(var i = 0; i < 7; i++) l[i].className = i + 1 < n ? "on" : (i + 1 === n ? "agora" : ""); }
  /* as letras da linha Stories valem por cima das letras que outros arquivos do app põem depois: a folha da Luzia vai para o fim */
  function letrasPorUltimo(){ try{ var k = document.querySelector('link[href*="luzia/luzia.css"]'); if(k) document.head.appendChild(k); }catch(e){} }
  /* Linha 3 Stories · CORES: o app tem dourado e azul-noite espalhados em muitas regras (algumas criadas depois de abrir).
     Aqui cada regra que usa essas cores ganha uma cópia só para a Luzia: dourado de fundo vira lima, dourado de letra,
     borda ou brilho vira lilás, azul-noite vira tinta. O app da Yara não carrega este arquivo. */
  var LZ_PRE = "html.amb-luzia:not(#lz0):not(#lz1)";
  function lzCor(v, prop){
    var letra = prop === "color" || /border|outline|shadow|fill|stroke|caret|decoration/.test(prop);
    return v.replace(/rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\s*\)/g, function(m, r, g, b, a){
      r = +r; g = +g; b = +b; var al = a == null ? 1 : +a, out = null;
      var ouro = r >= 200 && g >= 150 && g <= 230 && b <= 140 && r - b > 110;           /* famílias do dourado (#f5c542, #ffe082, #dca52a...) */
      var noite = r <= 40 && g <= 55 && b >= 35 && b <= 110 && b - r >= 25;             /* azul-noite (#0a1128, #111b3d, #203064...) */
      if(ouro) out = (letra || al < .6) ? [183,156,255] : (r > 250 && g > 215 ? [228,248,140] : (g < 175 ? [196,222,69] : [217,244,91]));
      else if(noite) out = b > 80 ? [40,40,40] : (b > 50 ? [31,31,31] : [18,18,18]);
      if(!out) return m;
      return al >= 1 ? "rgb(" + out.join(", ") + ")" : "rgba(" + out.join(", ") + ", " + al + ")"; });
  }
  function lzSel(sel){ return sel.split(/,(?![^(]*\))/).map(function(x){ x = x.trim(); if(!x) return x;
      if(/^html(?=[.:#\[\s]|$)/.test(x)) return x.replace(/^html/, LZ_PRE);
      if(/^:root/.test(x)) return x.replace(/^:root/, LZ_PRE);
      return LZ_PRE + " " + x; }).join(","); }
  var lzVistas = typeof WeakSet === "function" ? new WeakSet() : null;
  function lzRegras(lista, out){
    for(var i = 0; i < lista.length; i++){ var r = lista[i];
      if(r.cssRules && !r.selectorText){ if(r.media){ var dentro = []; lzRegras(r.cssRules, dentro); if(dentro.length) out.push("@media " + r.media.mediaText + "{" + dentro.join("") + "}"); } continue; }
      if(!r.style || !r.selectorText) continue; var d = [];
      for(var k = 0; k < r.style.length; k++){ var pr = r.style[k]; if(pr.indexOf("--") === 0) continue; var v = r.style.getPropertyValue(pr), imp = r.style.getPropertyPriority(pr) ? "!important" : "";
        if(pr === "font-family" && v){ var f = /fraunces|georgia|serif$/i.test(v.split(",")[0]) && !/sans/i.test(v.split(",")[0]) ? '"Space Grotesk",Inter,system-ui,sans-serif' : (/mono/i.test(v) ? null : 'Inter,system-ui,sans-serif'); if(f) d.push("font-family:" + f + imp); continue; }
        /* as cores entram todas (as que mudam e as que não mudam), com a mesma força da regra original: assim a ordem entre as regras fica igual à da Yara */
        if(!v || !/^(color|background-color|background-image|border-(top|right|bottom|left)-color|box-shadow|text-shadow|outline-color|fill|stroke)$/.test(pr)) continue;
        d.push(pr + ":" + lzCor(v, pr) + imp); }
      if(d.length) out.push(lzSel(r.selectorText) + "{" + d.join(";") + "}"); } }
  function lzCores(){ try{
      var el = document.getElementById("lzcores"), novas = [];
      for(var i = 0; i < document.styleSheets.length; i++){ var sh = document.styleSheets[i], no = sh.ownerNode;
        if(no && (no.id === "lzcores" || /luzia\/luzia\.css/.test(no.href || ""))) continue;
        if(lzVistas && lzVistas.has(sh)) continue; var rs; try{ rs = sh.cssRules; }catch(e){ continue; }
        if(lzVistas) lzVistas.add(sh); lzRegras(rs, novas); }
      if(!novas.length) return;
      if(!el){ el = document.createElement("style"); el.id = "lzcores"; }
      el.textContent += novas.join("\n"); document.head.appendChild(el);
    }catch(e){} }
  var lzT = 0; function lzDepois(){ clearTimeout(lzT); lzT = setTimeout(function(){ lzCores(); letrasPorUltimo(); }, 60); }
  try{ new MutationObserver(function(ms){ for(var i = 0; i < ms.length; i++) for(var j = 0; j < ms[i].addedNodes.length; j++){ var nd = ms[i].addedNodes[j]; if(nd.id !== "lzcores" && (nd.nodeName === "STYLE" || (nd.nodeName === "LINK" && !/luzia\/luzia\.css/.test(nd.href || "")))){ lzDepois(); return; } } }).observe(document.documentElement, { childList:true, subtree:true }); }catch(e){}
  if(document.readyState !== "loading") lzDepois(); else document.addEventListener("DOMContentLoaded", lzDepois);
  addEventListener("load", function(){ lzDepois(); setTimeout(lzDepois, 2500); });
  /* ---------- 15/12 · CORREÇÃO DA LUZIA, parte 4: deslizes de tela e de texto (fichas de 14/12) ---------- */
  /* frase igual repetida na mesma tela ("Sua régua está montada", "Pronto! Você terminou os testes", o texto do fim da F3):
     fica só a primeira. E botão de passar de fase repetido ("Começar a Fase 2", "Seguir para a Fase 5"): fica só um.
     A tela que está saindo (.cena.sai) não conta; se a primeira sumir, a escondida volta. */
  function lzVisivel(e){ if(!e || e.hidden) return false; var r = e.getBoundingClientRect(); if(!r.width || !r.height) return false; var c = getComputedStyle(e); return c.display !== "none" && c.visibility !== "hidden"; }
  function lzTxt(e){ return (e.innerText || e.textContent || "").replace(/\s+/g, " ").trim(); }
  function lzRepetidos(){
    var l = [].filter.call(document.querySelectorAll("#palco h2, #palco h3, #palco p"), function(el){ return !el.closest(".sai, button") && lzTxt(el).length >= 15; }), vistos = {};
    l.forEach(function(el){ var t = lzTxt(el);
      if(el.dataset.lzRep){ var outro = l.some(function(x){ return x !== el && !x.dataset.lzRep && lzTxt(x) === t && lzVisivel(x); }); if(!outro){ el.hidden = false; delete el.dataset.lzRep; } return; }
      if(!lzVisivel(el)) return;
      if(vistos[t]){ el.hidden = true; el.dataset.lzRep = "1"; } else vistos[t] = el; });
    var bs = [].filter.call(document.querySelectorAll("button, .btn"), function(b){ return /^(Começar a Fase \d|Seguir para a Fase \d)/.test(lzTxt(b)) && !b.closest(".sai") && (lzVisivel(b) || b.dataset.lzRep); }), por = {};
    bs.forEach(function(b){ var t = lzTxt(b); (por[t] = por[t] || []).push(b); });
    Object.keys(por).forEach(function(t){ var g = por[t];
      if(g.length < 2){ g.forEach(function(b){ if(b.dataset.lzRep){ b.style.removeProperty("display"); delete b.dataset.lzRep; } }); return; }
      for(var k = 0; k < g.length - 1; k++) if(!g[k].dataset.lzRep){ g[k].style.setProperty("display", "none"); g[k].dataset.lzRep = "1"; } });
    /* 15/12 · F1: no fim da fase, "Começar a Fase 2" aparecia duas vezes seguidas (no resumo e depois do aviso). No resumo o botão vira "Seguir"; o "Começar a Fase 2" fica só no último passo */
    if(/você concluiu a Fase 1\b/i.test(lzTxt(document.getElementById("palco") || document.body))){ [].forEach.call(document.querySelectorAll("#palco button, #palco .btn"), function(b){ if(/^Começar a Fase \d$/.test(lzTxt(b)) && !b.dataset.lzSeg){ b.dataset.lzSeg = "1"; b.textContent = "Seguir"; } }); }
    /* F2 · tempo: "Você achou 5. Foram 5. Pareceu mais?" quando ela acertou: a pergunta só fica se os números forem diferentes */
    var rv = document.querySelectorAll("#palco p.revela2"); for(var j = 0; j < rv.length; j++){ var b2 = rv[j].querySelectorAll("b");
      if(b2.length >= 2 && parseInt(b2[0].textContent, 10) === parseInt(b2[1].textContent, 10)){ var w = document.createTreeWalker(rv[j], NodeFilter.SHOW_TEXT), n;
        while((n = w.nextNode())) if(n.nodeValue.indexOf("Pareceu mais?") >= 0) n.nodeValue = n.nodeValue.replace(/\s*Pareceu mais\? É que você estava inteira aqui\./, ""); } }
  }
  /* 15/12 10h (Daniel, Vera e Rita) · tela "Esta é a sua plantinha": a voz da Brisa (brisa-001.mp3) fala o texto da Yara.
     Na Luzia o botão "Ouvir" sai (antes de tocar sozinho) e o texto novo fica aberto, até haver gravação com ele */
  function lzPlanta(){ var v = document.getElementById("plganhouvoz"); if(!v) return; v.remove();
    var l = document.getElementById("plganhouler"); if(l) l.remove(); var p = document.getElementById("plganhoutxt"); if(p) p.hidden = false; }
  /* 15/12 10h (Vera) · F2: "Pareceu mais?" seguido de "Você acertou em cheio": quando ela acertou, a pergunta sai */
  function lzAcertou(){ var rv = document.querySelectorAll("#palco p.revela2"); for(var j = 0; j < rv.length; j++){ var ps = rv[j].nextElementSibling;
      if(!ps || !/acertou em cheio/i.test(ps.textContent || "")) continue; var w = document.createTreeWalker(rv[j], NodeFilter.SHOW_TEXT), n;
      while((n = w.nextNode())) if(n.nodeValue.indexOf("Pareceu mais?") >= 0) n.nodeValue = n.nodeValue.replace(/\s*Pareceu mais\? É que você estava inteira aqui\./, ""); } }
  /* 15/12 13h (Vera) · fim da F3: "Sua régua está montada." vinha em duas telas seguidas. Na tela do resumo da Brisa ela sai */
  function lzRegua3(){ if(!document.querySelector('#palco .rsm[data-fase="3"]')) return;
    [].forEach.call(document.querySelectorAll("#palco h2"), function(h){ if(/^Sua régua está montada\.?$/.test((h.textContent || "").trim())) h.style.display = "none"; }); }
  /* 16/12 20h30 (Daniel, escolha c) · F2 "Você reconhece esse bicho?": sai "Flor" (não é bicho). Entra outro bicho que voa
     (a lista fica dentro do jogo; a troca é no botão, antes de ela ver a pergunta. A resposta certa continua "Borboleta") */
  function lzBicho(){ var bs = document.querySelectorAll("#palco .f2j-escop"); for(var k = 0; k < bs.length; k++) if((bs[k].textContent || "").trim() === "Flor") bs[k].textContent = "Libélula"; }
  /* 16/12 20h30 (Daniel, escolha a) · Entrada: a lista de anos (1997 a 2008) abre rolada em 2002, sem marcar o ano por ela */
  function lzAnos(){ var box = document.getElementById("nanos"); if(!box || box.dataset.lz || box.querySelector(".on")) return;
    var alvo = box.querySelector('[data-a="2002"]'); if(!alvo) return; box.dataset.lz = "1";
    requestAnimationFrame(function(){ box.scrollTop = alvo.offsetTop - box.offsetTop - box.clientHeight / 2 + alvo.offsetHeight / 2; }); }
  /* 16/12 20h30 (Daniel, escolha b) · F2 "Bolinha no ritmo": na Luzia começa no "segurar a bolinha" (o botão passa a oferecer "só tocar"),
     e um toque fora da bolinha não acaba mais o jogo: as 2 primeiras escapadas viram "Quase! Tente de novo." */
  var lzErros = 0;
  function lzBolinha(){ var st = document.getElementById("sotoque"), tr = document.getElementById("tr"); if(!st || !tr || tr.dataset.lz) return;
    tr.dataset.lz = "1"; lzErros = 0; if(/segurar/i.test(st.textContent || "")) st.click();
    tr.addEventListener("pointerdown", function(e){ var b = document.getElementById("b2"); if(!b) return; var r = tr.getBoundingClientRect(), rb = b.getBoundingClientRect();
      var bx = rb.left + rb.width / 2, so = /segurar/i.test((document.getElementById("sotoque") || {}).textContent || "");
      if(Math.abs(e.clientX - bx) <= Math.max(so ? 44 : 30, r.width * (so ? .1 : .07))) return;
      if(lzErros >= 2) return; lzErros++; e.stopImmediatePropagation(); e.preventDefault();
      var res = document.getElementById("res"); if(res) res.innerHTML = '<span class="bom">Quase! Tente de novo.</span>'; }, true); }
  /* 16/12 20h30 (Daniel, escolha d) · F3 "Você lembra de um momento real assim?": a ideia ("Foi numa viagem"…) não avança mais sozinha.
     Ela abre o campo de escrever já com o começo da frase, para ela completar */
  var lzSug = null;
  var lzSugOrig = window.rgMomentoSug;
  try{ if(typeof window.rgMomentoConta === "function") window.rgMomentoSug = function(i){ var bs = document.querySelectorAll("#palco .rg-sugs button"), b = bs[i];
      lzSug = { i:i, t:(b ? (b.innerText || b.textContent || "") : "").replace(/\s+/g, " ").trim(), em:Date.now() }; window.rgMomentoConta(false); lzMomento(); }; }catch(e){}
  /* no aviso "Antes de escrever", se ela tocar "Prefiro só escolher", a ideia que ela tocou fica guardada (como antes) */
  document.addEventListener("click", function(e){ var b = e.target && e.target.closest && e.target.closest("button"); if(!b || !lzSug || typeof lzSugOrig !== "function") return;
    if(!/^Prefiro só escolher$/.test(lzTxt(b))) return; var i = lzSug.i; lzSug = null; setTimeout(function(){ try{ if(document.querySelector("#palco .rg-sugs")) lzSugOrig(i); }catch(x){} }, 400); }, true);
  function lzMomento(){ if(!lzSug) return; if(Date.now() - lzSug.em > 120000){ lzSug = null; return; }
    var t = document.getElementById("rgtxt"); if(!t || t.value) return; t.value = lzSug.t + " "; lzSug = null;
    try{ t.focus(); t.setSelectionRange(t.value.length, t.value.length); }catch(e){} try{ t.dispatchEvent(new Event("input", { bubbles:true })); }catch(e){} }
  /* 16/12 20h30 (Daniel, escolha h) · F7: a IA escreve as surpresas de manhã e à noite a carta dizia "antes de seguir o dia".
     Na Luzia o texto acompanha a hora do celular */
  var LZ_HORA = [[/antes de (seguir|começar|encarar) o dia/gi, "antes de encerrar o dia"], [/para (seguir|começar) o dia/gi, "para encerrar o dia"], [/(começar|seguir) o dia/gi, "fechar o dia"]];
  function lzF7Hora(){ var h = new Date().getHours(); if(h >= 5 && h < 17) return;
    var cs = document.querySelectorAll("#palco .f7e-carta b, #palco .f7c-palco, #palco .f7e-carta p"); for(var k = 0; k < cs.length; k++){
      var w = document.createTreeWalker(cs[k], NodeFilter.SHOW_TEXT), n; while((n = w.nextNode())){ var v = n.nodeValue, v2 = v;
        LZ_HORA.forEach(function(x){ v2 = v2.replace(x[0], function(m){ return m.charAt(0) !== m.charAt(0).toLowerCase() ? x[1].charAt(0).toUpperCase() + x[1].slice(1) : x[1]; }); }); if(v2 !== v) n.nodeValue = v2; } } }
  /* 16/12 20h30 (Daniel, escolha i; Rita) · vídeo de abertura da Luzia com o som em -16 LUFS (mesma imagem) */
  function lzVideo(){ var v = document.querySelector('video[src*="video-abertura-luzia-v1.mp4"]'); if(!v) return;
    v.setAttribute("src", v.getAttribute("src").replace("video-abertura-luzia-v1.mp4", "video-abertura-luzia-v1-16.mp4")); try{ v.load(); }catch(e){} }
  /* 16/12 20h30 (Daniel, escolha g) · F7: com a surpresa aberta (tela do baú), a tela de baixo aparecia junto ao rolar:
     "Ouvir/Continuar", "Acertei?" e "Quero viver hoje" ao mesmo tempo, e o "Tem mais uma esperando" ficava coberto.
     Na Luzia, enquanto o baú está aberto, só ele aparece (um caminho só: Continuar). Depois vêm a carta, o "Tem mais uma" e as escolhas */
  (function(){ try{ var st = document.createElement("style"); st.id = "lzf7cov";
    st.textContent = "body:has(#f7cov) #palco,body:has(#f7cov) .lz-barras{visibility:hidden!important}body:has(#f7cov){overflow:hidden!important}" +
      "#f7cov{position:fixed!important;inset:0!important;min-height:100vh;min-height:100dvh}" +
      "#palco .f7e-mais{position:relative;z-index:3;margin:14px auto 18px!important}";
    (document.head || document.documentElement).appendChild(st); }catch(e){} })();
  function extras(){ try{ lzVideo(); }catch(e){} try{ lzAnos(); }catch(e){} try{ lzBolinha(); }catch(e){} try{ lzBicho(); }catch(e){} try{ lzMomento(); }catch(e){} try{ lzF7Hora(); }catch(e){} try{ lzPlanta(); }catch(e){} try{ lzAcertou(); }catch(e){} try{ lzRegua3(); }catch(e){} try{ if(document.body) barras(); }catch(e){} try{ lzRepetidos(); }catch(e){} var t = document.querySelector("#palco .infotit"); if(t && !t.nextElementSibling.classList.contains("lz-manda")){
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
