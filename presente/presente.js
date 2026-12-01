/* 7entidos · Loja do Presente de Natal
   Bloco 1: só a abertura. As telas de quem dá entram no Bloco 2. */
(function () {
  "use strict";
  var comecar = document.getElementById("comecar");
  if (comecar) {
    comecar.addEventListener("click", function () {
      // Bloco 2: aqui abre a tela "Para quem é o presente?".
      comecar.textContent = "Em breve";
      comecar.disabled = true;
    });
  }
})();
