/* 22/12 · Sala 33 · 6 testadores (itens A, C e E · North 10h57)
   Botões que ficam presos no pé da tela ("Pular este jogo", "Seguir", "Começar o meu dia", "Responder a pesquisa", a fala da Brisa)
   cobriam o fim do texto e das opções: em celular mais baixo não dava para rolar o conteúdo para cima deles.
   Agora a tela ganha, embaixo, uma folga do tamanho do que está preso no pé: rolando até o fim, nada fica escondido atrás dele.
   Não muda nenhum botão nem texto; só acrescenta espaço no fim da página. Vale nos 3 apps (Yara, Luzia e Duda). */
(function(){
  if(window.FOLGA_PE) return; window.FOLGA_PE = 1;
  var tm = null, ult = -1;
  function visivel(e){ if(!e || e.hidden) return false; var r = e.getBoundingClientRect(); if(!r.width || !r.height) return false;
    var cs = getComputedStyle(e); return cs.display !== "none" && cs.visibility !== "hidden" && +cs.opacity > 0.05; }
  function mede(){
    var H = innerHeight, topo = H, L = document.querySelectorAll("body *");
    for(var i = 0; i < L.length; i++){ var e = L[i];
      if(e.id === "folgape" || e.closest("#prevnav")) continue;
      var cs = getComputedStyle(e); if(cs.position !== "fixed" && cs.position !== "sticky") continue;
      if(!visivel(e)) continue;
      var r = e.getBoundingClientRect();
      /* só o que está preso no pé e é baixo (uma tela inteira por cima, como uma janela, não conta) */
      if(r.bottom < H - 48 || r.top < H * 0.45 || r.height > H * 0.4 || r.width < 40) continue;
      if(!/BUTTON|^A$/.test(e.tagName) && !e.querySelector("button,a,.btn")) continue;
      if(r.top < topo) topo = r.top; }
    return topo < H ? Math.ceil(H - topo + 16) : 0; }
  function aplica(){ tm = null;
    var f = 0; try{ f = mede(); }catch(x){ return; }
    if(f === ult) return; ult = f;
    var d = document.getElementById("folgape");
    if(!d){ d = document.createElement("div"); d.id = "folgape"; d.setAttribute("aria-hidden", "true"); d.style.cssText = "width:1px;pointer-events:none;flex:none"; document.body.appendChild(d); }
    else if(d.nextElementSibling){ document.body.appendChild(d); }
    d.style.height = f + "px"; }
  function agenda(){ if(!tm) tm = setTimeout(aplica, 200); }
  function liga(){ new MutationObserver(agenda).observe(document.body, { childList:true, subtree:true, attributes:true, attributeFilter:["class","hidden","style"] });
    addEventListener("resize", agenda); addEventListener("scroll", function(){ if(ult <= 0) agenda(); }, { passive:true }); agenda(); }
  if(document.body) liga(); else document.addEventListener("DOMContentLoaded", liga);
})();
