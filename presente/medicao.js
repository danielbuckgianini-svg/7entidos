// Presente de Natal · medição do funil (02/12).
// Regra: nada é enviado antes do "OK" no aviso de estatísticas (js/consentimento.js). Até lá, os eventos esperam
// numa fila só na memória; se a pessoa recusar, a fila é jogada fora.
// Nenhum dado pessoal: nunca vai nome, recado, código do presente ou do Pix. Só o nome do passo, a origem da visita
// e, quando ajuda, o tipo de relação escolhido (filho, mãe, amigo...).
(function () {
  var CHAVE_ORIGEM = "presente7_origem", CHAVE_CONSENT = "7entidos-estatisticas-v2";
  var fila = [], enviados = {};

  // ---- de onde veio a visita (o anúncio leva parâmetros no link) ----
  function lerOrigem() { try { return JSON.parse(localStorage.getItem(CHAVE_ORIGEM) || "null"); } catch (e) { return null; } }
  function origemDaUrl() {
    var q = new URLSearchParams(location.search), src = (q.get("utm_source") || "").toLowerCase(), med = (q.get("utm_medium") || "").toLowerCase();
    var camp = (q.get("utm_campaign") || "").slice(0, 80);
    var ehMeta = q.get("fbclid") || /facebook|instagram|meta|^fb$|^ig$/.test(src);
    var ehYoutube = q.get("gclid") || q.get("gbraid") || q.get("wbraid") || /youtube|^yt$|google/.test(src);
    if (ehMeta) return { origem: "anuncio_meta", campanha: camp };
    if (ehYoutube) return { origem: "anuncio_youtube", campanha: camp };
    if (src) return { origem: "outro_" + src.replace(/[^a-z0-9_-]/g, "").slice(0, 30), campanha: camp, meio: med.slice(0, 30) };
    return null;
  }
  // a origem do anúncio vale por 30 dias neste celular (quem chega pelo anúncio e paga outro dia continua contando como anúncio)
  var nova = origemDaUrl(), guardada = lerOrigem(), agora = Date.now();
  if (nova) { nova.quando = agora; try { localStorage.setItem(CHAVE_ORIGEM, JSON.stringify(nova)); } catch (e) {} }
  var origem = nova || (guardada && agora - (guardada.quando || 0) < 30 * 864e5 ? guardada : null) || { origem: "direto", campanha: "" };

  function consentiu() { try { return localStorage.getItem(CHAVE_CONSENT); } catch (e) { return null; } }
  function despeja() {
    var c = consentiu();
    if (c === "recusado") { fila = []; return; }
    if (c !== "aceito" || typeof window.gtag !== "function") return;
    while (fila.length) { var ev = fila.shift(); try { window.gtag("event", ev.nome, ev.dados); } catch (e) {} }
  }
  var relogio = setInterval(function () { despeja(); if (!fila.length && consentiu()) clearInterval(relogio); }, 1000);

  // window.presenteMede("presente_para_quem", {relacao:"amigo"}) · cada passo conta uma vez por visita
  window.presenteMede = function (nome, extra) {
    if (enviados[nome]) return; enviados[nome] = true;
    var dados = { origem: origem.origem, campanha: origem.campanha || "(nenhuma)" };
    if (extra) for (var k in extra) if (Object.prototype.hasOwnProperty.call(extra, k)) dados[k] = extra[k];
    fila.push({ nome: nome, dados: dados }); despeja();
  };
  window.presenteOrigem = origem.origem;   // para conferir no teste

  window.presenteMede("presente_chegou");
})();
