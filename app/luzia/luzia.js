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
  var FOTOS_LUZIA = ["regua-coloque-audicao","regua-coloque-paladar","regua-ultimo-aprendendo-algo-novo","regua-ultimo-batendo-uma-meta-minha","regua-ultimo-decidindo-tudo-sozinha","regua-ultimo-pelo-que-eu-vejo","regua-ultimo-vendo-que-eu-dou-conta","sentir-livre","regua-5-arrumar-a-cama-de-manha","regua-5-dobrar-as-roupas-do-varal","regua-5-esperar-na-fila-do-mercado","regua-5-esperar-o-elevador-chegar","regua-alongar-o-corpo-devagar","regua-cheiro-de-livro-novo","regua-companhia-com-amigos","regua-conhecer-um-lugar-novo-do-meu-jeito","regua-deitar-na-grama-e-olhar-o-ceu","regua-esperar-na-fila-do-mercado","regua-lugar-num-lugar-conhecido","regua-lugar-viajando","regua-ruim-alarme-tocando-a-noite-toda","regua-ruim-banco-de-tras-em-estrada-de-curvas","regua-ruim-barco-balancando","regua-ruim-bichinhos-na-comida","regua-ruim-comer-algo-que-da-nojo","sit-alongar","sit-cafe","sit-compras","f6n-43-domingo-feira-artesanato","f6n-46-domingo-show-ao-ar-livre","f6n-47-retrato-silencio-agua","teste-mochila-pronta-sem-destino","regua-coloque-corpo","regua-coloque-equilibrio","regua-coloque-tato","regua-ultimo-com-algo-pronto-no-fim","regua-ultimo-com-meu-bichinho-por-perto","regua-ultimo-com-uma-comida-gostosa","regua-ultimo-com-uma-foto-para-guardar","regua-ultimo-do-jeito-que-eu-inventei","regua-ultimo-num-dia-de-folga","regua-ultimo-pelo-cheiro","regua-ultimo-pelo-som","regua-ultimo-sem-ninguem-me-chamar","sentir-calma","sentir-de-boa","sentir-pensativa","sentir-radiante","sentir-sorridente","regua-5-cheiro-de-sabao-em-po","regua-cheiro-de-roupa-limpa","regua-conversar-com-uma-amiga-no-portao","regua-fechar-os-olhos-uns-minutinhos","regua-responder-uma-mensagem-do-grupo","regua-rir-muito-com-as-amigas","regua-motivo-con","regua-ruim-ar-condicionado-gelado-sem-casaco","regua-ruim-banco-apertado-de-aviao","regua-ruim-faca-raspando-na-garrafa","sit-arte","f6n-44-domingo-ceramica","f6n-49-retrato-planejar","f6n-52-ajuste-gente-amiga","f6n-53-ajuste-gente-roda","f6n-55-ajuste-som-baixinha","f6n-56-ajuste-som-festa","teste-festa-com-amigos-dancando","teste-musica-baixinha-no-fone-em-casa","teste-tipo-sol-de-verao"];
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
  /* IA das Fases 6 e 7 (Nizan, F7): o app da Luzia diz à IA a faixa dela ("18 a 29"). Só acrescenta esse campo no pedido;
     a IA continua ligada e o pedido é o mesmo. O servidor só usa a faixa a partir da versão "faixa-luzia-1412". */
  try{ var fetch0 = window.fetch; if(fetch0 && !fetch0._lz){ window.fetch = function(u, o){ try{
        var url = typeof u === "string" ? u : (u && u.url) || "";
        if(o && typeof o.body === "string" && /\/f[67](\?|$)/.test(url)){ var b = JSON.parse(o.body); if(b && typeof b === "object" && !b.faixa){ b.faixa = "18 a 29"; o = Object.assign({}, o, { body: JSON.stringify(b) }); } }
      }catch(e){} return fetch0.call(window, u, o); }; window.fetch._lz = 1; } }catch(e){}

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
  function extras(){ try{ if(document.body) barras(); }catch(e){} var t = document.querySelector("#palco .infotit"); if(t && !t.nextElementSibling.classList.contains("lz-manda")){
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
