/* 22/12 · Sala 33 · "Fases a 9" (teste da Vera na Yara e na Luzia).
   Correções comuns à Yara e à Luzia; a Duda NÃO muda (tudo aqui sai se window.AMBIENTE === "duda").
   Cada regra diz o item do prompt: Y = Yara (pendencias/yara-fases-9-2212), L = Luzia (pendencias/luzia-fases-9-2212). */
(function(){
  if(window.AMBIENTE === "duda") return;
  var LZ = window.AMBIENTE === "luzia";
  var css = document.createElement("style"); css.id = "fases9-css";
  css.textContent = [
    /* Y1.1 · L4.3: o "Pular este jogo" vem depois do conteúdo, sem ficar preso no pé da tela (a regra sticky ganhava por ser mais forte) */
    "html body.emjogo #pularbtn:not(#x0):not(#x1):not(#x2){position:relative!important;bottom:auto!important;top:auto!important;margin:24px 0 calc(24px + env(safe-area-inset-bottom))!important}",
    /* Y1.5 · L4.3: jogo acabou (apareceu Continuar ou Jogar de novo) → some o Pular */
    "html body.emjogo.f9-fimjogo #pularbtn:not(#x0):not(#x1):not(#x2):not(#x3){display:none!important}",
    /* Y1.4 · L4.4: "Na verdade, se passaram": a foto mostra a cabeça; a janela do tempo com espaço para o Fechar */
    "#palco .cena[data-f12='revela'] .f12-foto img{object-position:50% 10%!important}",
    ".flowcx{padding-top:62px!important}",
    /* Y1.5: "Meu momento" — o título ficava embaixo da barra de cima. O conteúdo desce abaixo da barra e, se for alto, começa no topo (margin:auto em vez de centralizar à força) */
    ".saborear{padding-top:calc(88px + env(safe-area-inset-top))!important;place-items:stretch!important}",
    ".saborear>.dentro{margin:auto!important}",
    /* Y3.3: a dica "Escolha duas" da Fase 4 fica no meio da caixinha */
    "#rgmdica{display:flex!important;align-items:center;justify-content:center;text-align:center;min-height:48px;margin:0 0 12px!important;line-height:1.3}",
    "#rgmdica.f9-aviso{font-weight:700;color:#F5C542}",
    /* Y4.4: "Ver as de hoje" com a foto de cada surpresa, pequena, ao lado do texto; a ideia da época num cartão */
    ".f7e-carta.f9-comfoto{display:grid;grid-template-columns:76px 1fr;column-gap:12px;align-items:start}",
    ".f7e-carta.f9-comfoto>.f9-mini{grid-row:1/span 12;width:76px;height:76px;object-fit:cover;border-radius:14px;display:block}",
    ".f7e-carta.f9-comfoto>*:not(.f9-mini){grid-column:2}",
    /* Y4.5: a foto das surpresas da Fase 7 não corta a cabeça */
    ".f7c-foto img{object-position:50% 20%}",
    /* Y5.1: no fim da Fase 1, o "Começar a Fase 2" fica depois da frase da florzinha (não preso por cima dela); a flor aparece na plantinha do topo */
    "#palco #rtfim .ro-pe{position:static!important;box-shadow:none!important}",
    /* Y6.4: "Dois retratos" sem cortar a testa */
    ".n6-ret img{object-position:50% 5%!important}",
    /* Y6.3: "No seu baú tem:" */
    ".f9-bau{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;max-width:420px;margin:8px auto 16px}",
    ".f9-bau figure{margin:0;text-align:center}.f9-bau img{display:block;width:100%;aspect-ratio:1;object-fit:cover;border-radius:16px;background:#1F1F1F}",
    ".f9-bau figcaption{font-size:18px;line-height:1.2;margin-top:6px}",
    /* Y6.5: a foto 33 no Coringa 5 mostra a mala */
    "#crg .crg-foto.f9-mala img{object-position:50% 100%!important}",
    /* Y6.4 · L6.4: o baú do fim da Fase 6 aparece inteiro, com as bordas se apagando no fundo */
    ".n6-porta .n6-b{width:auto!important;max-width:78%!important;max-height:90%!important;-webkit-mask-image:radial-gradient(ellipse at center,#000 62%,transparent 100%);mask-image:radial-gradient(ellipse at center,#000 62%,transparent 100%)}",
    /* Y5.5: sem o tempo, o topo mostra "Fase N de 7" inteiro */
    "html:not(.amb-luzia) #const .l2-fase:not(:has(.l2-conta)) .l2-de7{display:inline!important}",
    /* Y5.2 · L2.3: "O seu dia a dia": a foto mostra o rosto e sai a tarja que repetia o título */
    ".rt-foto>span{display:none!important}",
    ".rt-foto img{object-position:" + (LZ ? "50% 20%" : "50% 12%") + "!important}",
    "#const .l2-pl{position:relative!important;overflow:visible!important}",
    "html #const .l2-pl .pl-flor{display:block!important;position:absolute;left:50%;top:-6px;width:22px;height:22px;transform:translateX(-50%);z-index:2}",
    "html #const .l2-pl .pl-flor svg{display:block!important;width:100%;height:100%}",
    /* Y2.2 · L5.3: a fala da Brisa escrita no cartão; o "Ouvir de novo" pequeno, dentro do cartão */
    ".rg-reforco.f9-brisa .pl-ouvir-lin{display:block;margin:6px 0 0}",
    ".rg-reforco.f9-brisa .pl-denovo{min-height:44px!important;padding:0!important;font-size:18px!important}"
  ].join("\n");
  document.head.appendChild(css);

  /* Y1.5 · L4.3 */
  var FIM = /^(continuar|jogar de novo)\b/i;
  var FIM_TXT = /(Você conseguiu sentir|Seu prato:|Acertou até o último|Você jogou do seu jeito|Você jogou e|De volta\.)/;
  function fimJogo(){ var b = document.body; if(!b) return; var on = false;
    if(b.classList.contains("emjogo")){ var c = document.querySelectorAll("#palco .cena:not(.sai) button, #palco .cena:not(.sai) .btn");
      for(var i = 0; i < c.length; i++){ var x = c[i]; if(x.hidden || !x.getClientRects().length) continue; if(FIM.test((x.textContent || "").trim())){ on = true; break; } } }
    /* 22/12 17h · North (Luzia F2): entre o fim do jogo e o "Continuar" o "Pular" ficava à vista e convidava a pular. Com a mensagem de fim na tela, ele já some */
    if(!on && b.classList.contains("emjogo")){ var cn = document.querySelector("#palco .cena:not(.sai)"); if(cn && FIM_TXT.test(cn.innerText || "")) on = true; }
    /* 23/12 · Ester (Yara F7): o "Pular este jogo" ficava na tela "Guardei mais uma pra tarde", onde não há jogo. Só na Yara; a Luzia não muda. */
    if(!on && !LZ && b.classList.contains("emjogo")){ var c7 = document.querySelector("#palco .cena:not(.sai)"); if(c7 && /Guardei mais uma pra tarde|Por hoje é tudo/.test(c7.innerText || "")) on = true; }
    b.classList.toggle("f9-fimjogo", on); }
  /* Y5.1: a flor nasce no fim da Fase 1, depois da plantinha do topo já existir: ela ganha a flor sem recarregar */
  function florTopo(){ var pl = document.querySelector("#const .l2-pl"); if(!pl || pl.querySelector(".pl-flor")) return;
    try{ if(typeof window.plantaFlor === "function" && window.plantaFlor() && typeof window.plantaMiniHTML === "function"){ var h = window.plantaMiniHTML(); if(/pl-flor/.test(h)) pl.innerHTML = h; } }catch(e){} }
  /* L2.3: na Luzia, a foto de "O seu dia a dia" é a do café na varanda */
  function rotinaLz(){ if(!LZ) return; var im = document.querySelector("#palco .rt-foto img"); if(!im || /teste-cafe-sozinha-na-varanda/.test(im.getAttribute("src") || "")) return;
    im.setAttribute("src", ((typeof NO_SITE !== "undefined" && NO_SITE) ? "/app/" : "") + "luzia/fotos/teste-cafe-sozinha-na-varanda.jpg?v=3"); }
  /* Y5.4: o "Ouvir" das fotos de som vai para o canto de baixo da foto (cobria o rosto da criança em "Risada de criança") */
  function ouvirCanto(){ document.querySelectorAll("#palco .fcard .ouvir3").forEach(function(b){ var c = b.parentNode, im = c && c.querySelector(".foto img"); if(!im || !im.offsetHeight) return;
    var y = im.offsetTop + im.offsetHeight - b.offsetHeight - 8, fo = im.offsetParent; while(fo && fo !== c){ y += fo.offsetTop; fo = fo.offsetParent; }
    /* 23/12 · Ester e Vera (Yara F1): o "Ouvir" cobria o nome ("Barulho do mar"). Na Yara ele fica logo acima do nome; a Luzia não muda. */
    if(!LZ){ var nm = c.querySelector(".foto .nm"); if(nm && nm.offsetHeight){ var yn = nm.offsetTop, fn = nm.offsetParent; while(fn && fn !== c){ yn += fn.offsetTop; fn = fn.offsetParent; } y = yn - b.offsetHeight - 6; } }
    if(y > 0){ b.style.setProperty("top", y + "px", "important"); b.style.setProperty("bottom", "auto", "important"); } }); }
  var pend = 0; function agenda(){ if(pend) return; pend = setTimeout(function(){ pend = 0; fimJogo(); try{ umaPlanta(); }catch(e){} try{ florTopo(); }catch(e){} try{ rotinaLz(); }catch(e){} try{ ouvirCanto(); }catch(e){} }, 120); }
  function liga(){ var p = document.getElementById("palco"); if(p) new MutationObserver(agenda).observe(p, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden", "style", "class"] });
    new MutationObserver(agenda).observe(document.body, { childList: true, subtree: true });
    new MutationObserver(agenda).observe(document.body, { attributes: true, attributeFilter: ["class"] }); agenda(); }
  /* Y2.4 · L5.4: a plantinha das telas da Fase 3 (mapa, fim, janela "A sua plantinha") é a mesma do topo, no mesmo vaso */
  var VELHA = /plantinha-\d-(broto|muda|folhas|botao-fechado)\.jpg/;
  function umaPlanta(){ var t = document.querySelector("#const .l2-pl img, .l2-pl img"); if(!t || !t.getAttribute("src")) return;
    var src = t.getAttribute("src"); document.querySelectorAll("#palco img, #rgmodal img, .rg-plmod img").forEach(function(im){ var s = im.getAttribute("src") || ""; if(VELHA.test(s) && s !== src){ im.setAttribute("src", src); im.classList.add("f9-planta"); } }); }
  css.textContent += "\nimg.f9-planta{object-fit:contain!important;background:transparent!important}";
  addEventListener("resize", agenda); addEventListener("load", agenda); document.addEventListener("load", function(ev){ if(ev.target && ev.target.tagName === "IMG") agenda(); }, true);
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", liga); else liga();
})();
