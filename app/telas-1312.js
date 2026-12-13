/* 13/12 · Sala 33 · Teste dos oito, problema (6): na F4 o toque em "Agora toque na 2ª" não respondeu e precisou de um 2º toque.
   No celular, um toque com o dedo mexendo um pouquinho vira "rolar a tela" e o navegador não manda o clique.
   Aqui: se o dedo encostou e soltou num botão de escolha (F4 motivos e as listas da régua) quase sem sair do lugar
   e o clique não veio, o app faz o clique por ela. Não muda nada no que a tela faz: só garante que o toque conta. */
(function(){
  var SEL = ".rg-mot,.rg-op,.crg-op,.crg-ft";   /* 13/12: também as escolhas dos Coringas (trava do C4 "E qual é menos você?") */
  var pd = null;
  function botao(e){ var t = e.target; return t && t.closest ? t.closest(SEL) : null; }
  document.addEventListener("pointerdown", function(e){ var b = botao(e); pd = b ? { b:b, x:e.clientX, y:e.clientY, mx:0, t:Date.now() } : null; }, true);
  document.addEventListener("pointermove", function(e){ if(!pd) return; pd.mx = Math.max(pd.mx, Math.hypot(e.clientX - pd.x, e.clientY - pd.y)); }, true);
  document.addEventListener("click", function(e){ var b = botao(e); if(b) b.__clk = Date.now(); }, true);
  function talvez(p){ var t0 = Date.now();
    setTimeout(function(){ var b = p.b; if(!b.isConnected || b.disabled) return; if(b.__clk && b.__clk >= t0 - 60) return;
      b.__clk = Date.now(); try{ b.click(); }catch(x){} }, 420); }
  document.addEventListener("pointerup", function(e){ if(!pd) return; var p = pd; pd = null;
    if(Math.hypot(e.clientX - p.x, e.clientY - p.y) > 14 || Date.now() - p.t > 900) return;
    if(botao(e) !== p.b) return; talvez(p); }, true);
  document.addEventListener("pointercancel", function(){ if(!pd) return; var p = pd; pd = null;
    if(p.mx > 10 || Date.now() - p.t > 600) return; talvez(p); }, true);
})();
