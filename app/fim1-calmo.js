/* =====================================================================
   7entidos · FIM DA FASE 1 MAIS CALMO (10/12, avaliação do time, itens 17 e 18) · PRÉVIA E OFICIAL (10/12 19h36, ordem do Daniel)
   Item 17: a animação do retrato não segura mais o botão: em 3 s tudo fica à vista (a voz da Brisa continua).
   Item 18: uma coisa por vez. "Começar a Fase 2" em destaque logo depois do retrato; "Compartilhar meu retrato"
   e "Convidar alguém" ficam atrás de um botão só ("Mandar para alguém"); o pedido de aviso no celular
   sai daqui e fica para o fim da Fase 2 (o volta-diaria.js já oferece lá).
   ===================================================================== */
(function(){
if(!((typeof PREVIA !== "undefined" && PREVIA) || (typeof CORR !== "undefined" && CORR))) return;   /* 10/12 19h36: vale também no oficial */
var css = document.createElement("style");
css.textContent = ".f1-mais{display:flex;flex-direction:column;gap:10px;margin-top:10px}.f1-mais[hidden]{display:none}" +
  "#rtfim .f1-maisbt{margin-top:14px}#rtfim .f1-c2{margin:14px auto 4px}";
document.head.appendChild(css);
function tq(){ try{ click(); }catch(x){} }
function arruma(c){
  var fim = c.querySelector("#rtfim"); if(!fim) return;
  fim.querySelectorAll(".vd-aviso").forEach(function(a){ a.remove(); });   /* o aviso fica para o fim da Fase 2 */
  var alvo = fim.querySelector("#hipsegue") || fim;
  var bts = [].slice.call(alvo.querySelectorAll("button"));
  var c2 = bts.find(function(b){ return /comecar2/.test(b.getAttribute("onclick") || ""); }); if(!c2) return;
  var comp = bts.find(function(b){ return /compartilhaRetrato/.test(b.getAttribute("onclick") || ""); });
  var conv = bts.find(function(b){ return /convidaAlguem/.test(b.getAttribute("onclick") || ""); });
  var mb = alvo.querySelector(".f1-maisbt"), box = alvo.querySelector(".f1-mais");
  if(!mb && (comp || conv)){
    var mapa = alvo.querySelector(".mapaex");
    c2.classList.add("f1-c2");
    if(mapa) mapa.insertAdjacentElement("afterend", c2); else alvo.insertAdjacentElement("afterbegin", c2);
    mb = document.createElement("button"); mb.type = "button"; mb.className = "btn sec f1-maisbt"; mb.textContent = "Mandar para alguém";
    box = document.createElement("div"); box.className = "f1-mais"; box.hidden = true;
    if(comp) box.appendChild(comp); if(conv) box.appendChild(conv);
    var mi = alvo.querySelector(".miud");
    if(mi) mi.insertAdjacentElement("beforebegin", mb); else alvo.appendChild(mb);
    mb.insertAdjacentElement("afterend", box);
  }
  /* a cópia que o bloco das hipóteses faz da tela perde os toques: liga de novo */
  if(mb && box && !mb._lig){ mb._lig = true; box.hidden = true; mb.setAttribute("aria-expanded", "false");
    mb.onclick = function(){ tq(); box.hidden = !box.hidden; mb.setAttribute("aria-expanded", String(!box.hidden)); }; }
  /* o "amanhã sua plantinha cresce" fica logo abaixo do botão principal */
  var am = alvo.querySelector(".vd-amanha"); if(am && c2.nextElementSibling !== am) c2.insertAdjacentElement("afterend", am);
}
function liga(){
  var c = document.querySelector("#palco .cena:not(.sai)"); if(!c || !c.querySelector("#rtfim") || c.dataset.f1calmo) return;
  c.dataset.f1calmo = "1";
  /* item 17: em 3 s, o retrato inteiro e o botão aparecem (a voz da Brisa pode continuar) */
  setTimeout(function(){ if(!c.isConnected) return; var f = c.querySelector("#rtfim"); if(f) f.classList.add("on");
    c.querySelectorAll(".mosaico .pc").forEach(function(x){ x.classList.add("rt-on"); });
    var v = c.querySelector("#rtvoz"); if(v) v.hidden = false; }, 3000);
  new MutationObserver(function(){ arruma(c); }).observe(c, { childList:true, subtree:true });
  arruma(c);
}
var p = document.getElementById("palco");
if(p) new MutationObserver(liga).observe(p, { childList:true });
})();
