/* 7entidos · selo oficial do Reclame Aqui (RA Verificada), 02/12.
   O selo em si é o código oficial do RA (bundle.js); aqui só cuidamos do lugar:
   - o espaço do selo fica ESCONDIDO até a imagem do selo chegar (internet fraca: a tela continua normal, sem buraco);
   - na página do presente há um selo só, que muda de tela (pagar → Pix): window.seloRaPara("id-do-lugar"). */
(function () {
  function vigia(h) {
    var alvo = h.querySelector("#ra-verified-seal"); if (!alvo) return;
    /* só aparece quando o selo chegou de verdade: um quadro do RA, ou uma imagem que já carregou (imagem quebrada nunca aparece) */
    var mostra = function () { h.classList.add("ok"); };
    var pronto = function () {
      if (alvo.querySelector("iframe")) { mostra(); return true; }
      var im = alvo.querySelector("img"); if (!im) return false;
      if (im.complete && im.naturalWidth > 0) { mostra(); return true; }
      im.addEventListener("load", function () { if (im.naturalWidth > 0) mostra(); }, { once: true });
      return true; };
    if (pronto()) return;
    try { var mo = new MutationObserver(function () { if (pronto()) mo.disconnect(); }); mo.observe(alvo, { childList: true, subtree: true }); } catch (e) {}
  }
  document.querySelectorAll(".selo-ra").forEach(vigia);
  /* o script OFICIAL do RA (o mesmo da página inicial, sem mudar nada) só entra depois que a página inteira carregou:
     o selo nunca deixa a tela mais lenta. Nada do selo é salvo como imagem: ele vem sempre do Reclame Aqui. */
  function poeOficial() {
    var alvo = document.getElementById("ra-verified-seal");
    if (!alvo || document.getElementById("ra-embed-verified-seal")) return;
    var s = document.createElement("script");
    s.type = "text/javascript"; s.id = "ra-embed-verified-seal"; s.async = true;
    s.src = "https://s3.amazonaws.com/raichu-beta/ra-verified/bundle.js";
    s.setAttribute("data-id", "bHUwckItTVQyZlBPWkNHNDpkYmdpYW5pbmktbWFya2V0aW5nLWx0ZGE=");
    s.setAttribute("data-target", "ra-verified-seal");
    s.setAttribute("data-model", "horizontal_3");
    alvo.appendChild(s);
  }
  if (document.readyState === "complete") setTimeout(poeOficial, 300);
  else window.addEventListener("load", function () { setTimeout(poeOficial, 300); });
  window.seloRaPara = function (lugar) {
    var h = document.getElementById("selo-ra"), c = document.getElementById(lugar);
    if (h && c && h.parentNode !== c) c.appendChild(h);
  };
})();
