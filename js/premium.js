// 7entidos · Premium guardado no aparelho (ponto único de ligação do Premium).
// Quem grava: a página do presente (/p, quem recebe) e a página "Ativar o meu mês" (/presente/meu-mes, quem comprou).
// Quem lê: o app (/app), pelo MESMO lugar que o "Resgatar código" usa: "7e_premium_ate" (data de fim).
// Fica só neste aparelho (localStorage do 7entidos.com.br). Nada de dado pessoal. Nada renova sozinho.
//
//   Premium7.ativo()             -> true/false
//   Premium7.ate()               -> data de fim (Date) ou null
//   Premium7.ativarAte(data, de) -> liga até a data dada, sem encurtar um Premium maior
//   Premium7.somarUmMes(de)      -> +1 mês a partir de hoje (ou do fim atual, se ainda ativo), como o "Resgatar código"
(function () {
  var K_ATE = "7e_premium_ate";   // o mesmo que o app lê (app/resgatar.js)
  var K_INFO = "7e_premium";      // de onde veio (ex.: "presente-natal") e desde quando
  function lerAte() {
    try {
      var v = localStorage.getItem(K_ATE), d = v ? Date.parse(v) : NaN;
      if (!isNaN(d)) return d;
      var antigo = JSON.parse(localStorage.getItem(K_INFO) || "null"); // gravado pela versão anterior desta página
      d = antigo && Date.parse(antigo.ate);
      return d || null;
    } catch (e) { return null; }
  }
  function gravar(fim, origem) {
    try {
      localStorage.setItem(K_ATE, new Date(fim).toISOString());
      localStorage.setItem(K_INFO, JSON.stringify({ ate: new Date(fim).toISOString(), desde: new Date().toISOString(), origem: String(origem || "") }));
    } catch (e) {}
    try { window.dispatchEvent(new CustomEvent("7e-premium", { detail: { ate: new Date(fim).toISOString() } })); } catch (e) {}
    return new Date(fim);
  }
  function umMesDepois(ms) { // 31/01 -> 28/02 (último dia do mês), igual ao servidor
    var d = new Date(ms), dia = d.getDate(); d.setMonth(d.getMonth() + 1);
    if (d.getDate() < dia) d.setDate(0);
    return d.getTime();
  }
  window.Premium7 = {
    ate: function () { var d = lerAte(); return d ? new Date(d) : null; },
    ativo: function () { var d = lerAte(); return !!d && d > Date.now(); },
    ativarAte: function (fimISO, origem) {
      var fim = Date.parse(fimISO); if (!fim) return null;
      var atual = lerAte(); if (atual && atual >= fim) return new Date(atual);
      return gravar(fim, origem);
    },
    somarUmMes: function (origem) {
      var atual = lerAte();
      return gravar(umMesDepois(Math.max(Date.now(), atual || 0)), origem);
    },
  };
})();
