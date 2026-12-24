// 24/12 · Daniel: o presente vem primeiro. A pergunta da idade (js/trava-idade.js) só aparece no "Começar".
// IDADE_NATAL.pede(segue, falha): quem já respondeu neste celular segue direto; senão pergunta e só depois segue.
// Se a pessoa fechar na pergunta, nada foi resgatado: o código continua guardado neste celular.
(function () {
  function ler(k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } }
  function gravar(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function publico() { var p = window.PUBLICO_7E || ler("7e_publico"); return /^(luzia|duda|yara)$/.test(p) ? p : ""; }
  var pedindo = false;
  function pede(segue, falha) {
    if (publico()) { gravar("7e_ambiente", publico()); return segue(); }
    if (pedindo) return; pedindo = true;
    var pais = ler("7e_pais"); gravar("7e_pais", "br"); // o presente é em português: pergunta só a idade e não sai desta página
    function pronto() { pedindo = false; if (pais) gravar("7e_pais", pais); segue(); }
    var s = document.createElement("script"); s.src = "/js/trava-idade.js?v=20261221b";
    s.onload = function () {
      if (publico()) return pronto(); // o público veio no próprio link
      new MutationObserver(function (m, o) { if (publico() && !document.getElementById("trava-idade")) { o.disconnect(); pronto(); } }).observe(document.body, { childList: true });
    };
    s.onerror = function () { pedindo = false; s.remove(); falha(); };
    document.body.appendChild(s);
  }
  window.IDADE_NATAL = { pede: pede, publico: publico };
})();
