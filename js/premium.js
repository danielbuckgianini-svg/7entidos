// 7entidos · Premium guardado no aparelho (ponto único de ligação do Premium).
// Quem grava: a página do presente (/p) quando a pessoa abre o presente.
// Quem lê: o app (/app), quando a conversa das fases decidir o que o Premium libera.
// Fica só neste aparelho (localStorage do 7entidos.com.br). Nada de dado pessoal.
//
//   Premium7.ativo()            -> true/false
//   Premium7.ate()              -> data de fim (Date) ou null
//   Premium7.ativar(dias, de)   -> soma "dias" a partir de hoje (ou do fim atual, se ainda ativo)
//   Premium7.ativarAte(data, de) -> liga até a data dada (ex.: fim do mês do presente), sem encurtar um Premium maior
(function () {
  var CHAVE = "7e_premium";
  function ler() { try { return JSON.parse(localStorage.getItem(CHAVE) || "null"); } catch (e) { return null; } }
  window.Premium7 = {
    ate: function () { var p = ler(); var d = p && Date.parse(p.ate); return d ? new Date(d) : null; },
    ativo: function () { var d = this.ate(); return !!d && d.getTime() > Date.now(); },
    ativarAte: function (fimISO, origem) {
      var fim = Date.parse(fimISO); if (!fim) return null;
      var atual = this.ate(); if (atual && atual.getTime() >= fim) return atual;
      try { localStorage.setItem(CHAVE, JSON.stringify({ ate: new Date(fim).toISOString(), desde: new Date().toISOString(), origem: String(origem || "") })); } catch (e) {}
      return new Date(fim);
    },
    ativar: function (dias, origem) {
      var base = this.ativo() ? this.ate().getTime() : Date.now();
      var fim = new Date(base + dias * 86400000);
      try { localStorage.setItem(CHAVE, JSON.stringify({ ate: fim.toISOString(), desde: new Date().toISOString(), origem: String(origem || "") })); } catch (e) {}
      return fim;
    },
  };
})();
