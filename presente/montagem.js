// Presente de Natal · montagem de quem dá (telas 1 a 4).
// Tudo o que a pessoa escolhe fica guardado SÓ neste celular (localStorage), para continuar de onde parou.
// Nada vai para o servidor antes do pagamento (Bloco 3).
(function () {
  var GUARDA = "presente7_natal_montagem";
  var QUALIDADES = ["Forte", "Generosa", "Sábia", "Carinhosa", "Batalhadora", "Alegre", "Corajosa", "Paciente", "Divertida", "Inspiradora"];
  var MAX_Q = 3, RECADO_PADRAO = "Feliz Natal! Agora é a sua vez.";
  var NATAL = Date.parse("2026-12-25T00:00:00-03:00");
  var TELAS = ["t1", "t2", "t3", "t4", "t5"];
  var $ = function (id) { return document.getElementById(id); };

  var m = ler() || { tela: "t1", para: "", de_nome: "", para_nome: "", embrulho: "", recado: RECADO_PADRAO, qualidades: [], quando: "", inicio: Date.now() };
  function ler() { try { return JSON.parse(localStorage.getItem(GUARDA) || "null"); } catch (e) { return null; } }
  function salvar() { try { localStorage.setItem(GUARDA, JSON.stringify(m)); } catch (e) {} }

  function ir(tela) {
    m.tela = tela; salvar();
    TELAS.forEach(function (t) { $(t).hidden = t !== tela; });
    $("recomecar").hidden = tela === "t1" && !m.de_nome && !m.para;
    window.scrollTo(0, 0);
    if (tela === "t4") previa();
    var h = $(tela).querySelector("h1"); if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
  }

  // Grupo de botões de escolha única
  function escolhaUnica(grupoId, campo, aoMudar) {
    var botoes = $(grupoId).querySelectorAll("button[data-v]");
    function pintar() { botoes.forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.v === m[campo])); }); }
    botoes.forEach(function (b) { b.addEventListener("click", function () { m[campo] = b.dataset.v; salvar(); pintar(); if (aoMudar) aoMudar(); }); });
    pintar();
  }

  // Tela 1
  escolhaUnica("relacoes", "para");
  ["de_nome", "para_nome"].forEach(function (id) {
    $(id).value = m[id] || "";
    $(id).addEventListener("input", function () { m[id] = $(id).value; salvar(); });
  });
  $("de_nome").addEventListener("keydown", function (e) { if (e.key === "Enter") $("para_nome").focus(); });
  $("t1-ok").addEventListener("click", function () {
    var erro = !m.para ? "Toque em para quem é o presente." : !limpo(m.de_nome) ? "Escreva o seu nome." : !limpo(m.para_nome) ? "Escreva o nome de quem vai receber." : "";
    $("t1-erro").textContent = erro; $("t1-erro").className = erro ? "erro ver" : "erro";
    if (!erro) ir("t2");
  });

  // Tela 2
  escolhaUnica("embrulhos", "embrulho");
  $("recado").value = m.recado || RECADO_PADRAO;
  $("recado").addEventListener("input", function () { m.recado = $("recado").value; salvar(); });
  $("t2-ok").addEventListener("click", function () { if (!m.embrulho) { m.embrulho = "classico"; } if (!limpo(m.recado)) m.recado = RECADO_PADRAO; ir("t3"); });
  $("t2-pular").addEventListener("click", function () { m.embrulho = "classico"; m.recado = RECADO_PADRAO; $("recado").value = RECADO_PADRAO; ir("t3"); });

  // Tela 3: até 3 qualidades
  var grade = $("qualidades");
  QUALIDADES.forEach(function (q) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "opcao"; b.textContent = q; b.dataset.q = q;
    b.addEventListener("click", function () {
      var i = m.qualidades.indexOf(q);
      if (i >= 0) m.qualidades.splice(i, 1); else if (m.qualidades.length < MAX_Q) m.qualidades.push(q);
      salvar(); pintarQualidades();
    });
    grade.appendChild(b);
  });
  function pintarQualidades() {
    var cheio = m.qualidades.length >= MAX_Q;
    grade.querySelectorAll("button").forEach(function (b) {
      var marcada = m.qualidades.indexOf(b.dataset.q) >= 0;
      b.setAttribute("aria-pressed", String(marcada));
      b.disabled = cheio && !marcada;
    });
    var n = m.qualidades.length;
    $("contador").textContent = n === 0 ? "Nenhuma marcada" : n + " de " + MAX_Q + " marcada" + (n > 1 ? "s" : "");
  }
  pintarQualidades();
  $("t3-ok").addEventListener("click", function () { ir("t4"); });

  // Tela 4: quando + prévia
  escolhaUnica("quando", "quando", previa);
  function previa() {
    $("previa-de").textContent = limpo(m.de_nome) || "Você";
    var dias = Math.ceil((NATAL - Date.now()) / 86400000);
    $("previa-abre").textContent = m.quando === "natal" && dias > 0 ? (dias === 1 ? "Abre amanhã" : "Abre em " + dias + " dias") : "Abre na hora";
  }
  function fim() { if (!m.quando) m.quando = "agora"; m.fim_montagem = Date.now(); ir("t5"); }
  $("t4-ok").addEventListener("click", fim);
  $("t4-pular").addEventListener("click", fim);

  // Voltar e recomeçar
  document.querySelectorAll("[data-volta]").forEach(function (b) { b.addEventListener("click", function () { ir(b.dataset.volta); }); });
  $("recomecar").addEventListener("click", function () {
    try { localStorage.removeItem(GUARDA); } catch (e) {}
    location.reload();
  });

  function limpo(t) { return String(t || "").replace(/\s+/g, " ").trim(); }

  // Para o Bloco 3 usar: o que foi montado, já pronto para mandar ao servidor
  window.presenteMontado = function () {
    return { para: m.para, de_nome: limpo(m.de_nome), para_nome: limpo(m.para_nome), embrulho: m.embrulho || "classico",
      recado: limpo(m.recado) || RECADO_PADRAO, qualidades: m.qualidades.slice(0, MAX_Q), quando: m.quando || "agora" };
  };

  ir(TELAS.indexOf(m.tela) >= 0 ? m.tela : "t1");
})();
