// Presente de Natal · quem recebe. Sem cadastro e sem instalar nada.
// O que a pessoa recebe fica guardado SÓ neste celular (para rever o recado e o código depois).
(function () {
  var SERVIDOR = "https://7entidos-pagamentos.buck-0ab.workers.dev";
  var APP_FASE1 = "/app/"; // onde a Fase 1 começa (troca aqui se o caminho do app mudar)
  var VALIDO = /^[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{12}$/;
  var CORES = ["#E53935", "#FB8C00", "#FDD835", "#43A047", "#1E88E5", "#8E24AA", "#EC407A"]; // vermelho, laranja, amarelo, verde, azul, roxo, rosa
  var NATAL = Date.parse("2026-12-25T00:00:00-03:00");
  var TELAS = ["r-carregando", "r-erro", "r-dono", "r-inicio", "r-luzes", "r-aberto", "r-lado", "r-volta", "r-ja"];
  var $ = function (id) { return document.getElementById(id); };
  var token = (location.hash || "").replace("#", "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  var GUARDA = "presente7_recebido:" + token;
  var visao = null, recebido = null, acesas = 0, abrindo = false, timerContagem = null;

  function ver(tela) { TELAS.forEach(function (t) { $(t).hidden = t !== tela; }); window.scrollTo(0, 0); }
  function erro(titulo, texto) { $("erro-titulo").textContent = titulo; $("erro-texto").textContent = texto; ver("r-erro"); }
  function nomes(n) { document.querySelectorAll(".de-nome").forEach(function (el) { el.textContent = n || "Alguém"; }); }
  function ler(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }
  function guardar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  // ---------- começo ----------
  if (!VALIDO.test(token)) return erro("Presente não encontrado", "Confira se o link chegou inteiro.");
  recebido = ler(GUARDA);
  if (recebido) return mostrarAberto(); // já aberto neste celular: mostra de novo, sem perguntar ao servidor

  var meus = ler("presente7_natal_meus") || [];
  var souDono = meus.some(function (x) { return x && x.token === token; });

  fetch(SERVIDOR + "/natal/ver?t=" + token, { cache: "no-store" })
    .then(function (r) { return r.json(); })
    .then(function (d) {
      if (!d || !d.ok) return erro("Presente não encontrado", d && d.erro === "nao_disponivel" ? "Este presente ainda não está pronto. Tente de novo mais tarde." : "Confira se o link chegou inteiro.");
      if (d.situacao === "aberto") return abrirNoServidor(); // devolve o que não é pessoal
      visao = d; nomes(d.de_nome);
      if (souDono) return ver("r-dono");
      inicio();
    })
    .catch(function () { erro("Sem internet agora", "Confira a internet e abra o link de novo."); });

  $("sou-eu").addEventListener("click", inicio);

  function inicio() {
    ver("r-inicio");
    if (!visao.pode_abrir) {
      $("espera-natal").hidden = false; $("abrir").hidden = true;
      contagem(); timerContagem = setInterval(contagem, 30000);
    }
  }
  function contagem() {
    var falta = Math.max(0, (Date.parse(visao.abre_em) || NATAL) - Date.now());
    if (falta <= 0) { clearInterval(timerContagem); $("espera-natal").hidden = true; $("abrir").hidden = false; visao.pode_abrir = true; return; }
    var dias = Math.floor(falta / 86400000), horas = Math.floor((falta % 86400000) / 3600000);
    $("contagem").textContent = "Faltam " + (dias ? dias + (dias === 1 ? " dia" : " dias") + " e " : "") + horas + (horas === 1 ? " hora" : " horas");
  }

  // ---------- sete luzes ----------
  $("abrir").addEventListener("click", function () {
    ver("r-luzes");
    var sete = $("sete");
    CORES.forEach(function (cor, i) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "luz"; b.style.setProperty("--cor", cor);
      b.setAttribute("aria-label", "Luz " + (i + 1) + " de 7");
      b.addEventListener("click", acender);
      sete.appendChild(b);
    });
    pintarLuzes();
  });
  function acender() { if (acesas < 7 && !abrindo) { acesas++; pintarLuzes(); if (acesas === 7) setTimeout(abrirNoServidor, 700); } }
  function pintarLuzes() {
    var luzes = $("sete").querySelectorAll(".luz");
    luzes.forEach(function (b, i) { b.classList.toggle("acesa", i < acesas); b.classList.toggle("proxima", i === acesas); });
    $("contador-luzes").textContent = acesas + " de 7";
  }
  $("pular").addEventListener("click", abrirNoServidor);

  // ---------- abrir (uma vez só) ----------
  function abrirNoServidor() {
    if (abrindo) return; abrindo = true;
    fetch(SERVIDOR + "/natal/abrir", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ t: token }) })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        abrindo = false;
        if (d && d.ok) {
          recebido = { conteudo: d.conteudo, fim_premium: d.fim_premium, codigo_adiante: d.codigo_adiante, ativado_em: d.ativado_em };
          guardar(GUARDA, recebido); // guarda primeiro: se a tela fechar agora, nada se perde neste celular
          if (window.Premium7) window.Premium7.ativarAte(d.fim_premium, "presente-natal"); // <- aqui o Premium liga neste aparelho
          return mostrarAberto();
        }
        if (d && d.erro === "ja_aberto") return jaAberto(d);
        if (d && d.erro === "ainda_nao") return inicio();
        erro("Presente não encontrado", "Confira se o link chegou inteiro.");
      })
      .catch(function () { abrindo = false; erro("Sem internet agora", "Seu presente continua guardado. Abra o link de novo."); });
  }
  function jaAberto(d) {
    $("ja-texto").textContent = "O presente foi aberto em outro celular." + (d.fim_premium ? " O mês de Premium vai até " + data(d.fim_premium) + "." : "");
    if (d.codigo_adiante) { $("ja-codigo").textContent = d.codigo_adiante; $("ja-adiante").hidden = false; }
    ver("r-ja");
  }

  // ---------- aberto ----------
  function mostrarAberto() {
    var c = recebido.conteudo || {};
    nomes(c.de_nome);
    $("premium-ate").textContent = "Premium ligado neste celular até " + data(recebido.fim_premium) + ".";
    $("recado").textContent = c.recado || "";
    $("codigo-adiante").textContent = recebido.codigo_adiante || "";
    $("ir-fase1").href = APP_FASE1; $("ir-fase1-b").href = APP_FASE1;
    ver("r-aberto");
  }
  function data(iso) { return new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" }); }
  $("copiar-adiante").addEventListener("click", function () { copiar(recebido.codigo_adiante, this, "Copiar o código"); });

  // ---------- lado a lado ----------
  // As 7 linhas vêm da Fase 1 do app, que grava "7e_fase1_linhas" (lista de até 7 frases) neste celular.
  $("ver-lado").addEventListener("click", function () {
    var c = recebido.conteudo || {}, linhas = ler("7e_fase1_linhas");
    linhas = Array.isArray(linhas) ? linhas.filter(function (x) { return typeof x === "string" && x.trim(); }).slice(0, 7) : [];
    var ol = $("linhas"); ol.innerHTML = "";
    linhas.forEach(function (l) { var li = document.createElement("li"); li.textContent = l; ol.appendChild(li); });
    ol.hidden = !linhas.length; $("sem-linhas").hidden = !!linhas.length;
    var ul = $("qualidades"); ul.innerHTML = "";
    (c.qualidades || []).forEach(function (q) { var li = document.createElement("li"); li.textContent = q; ul.appendChild(li); });
    ul.hidden = !(c.qualidades || []).length;
    $("recado-lado").textContent = c.recado || "";
    ver("r-lado");
  });

  // ---------- recado de volta (pelo WhatsApp de quem recebe) ----------
  $("ver-recado").addEventListener("click", function () { $("autorizo").checked = false; ver("r-volta"); });
  $("enviar-volta").addEventListener("click", function (e) {
    var texto = $("recado-volta").value.replace(/\s+/g, " ").trim();
    if (!texto) { e.preventDefault(); $("volta-erro").textContent = "Escreva o seu recado."; $("volta-erro").className = "erro ver"; return; }
    $("volta-erro").className = "erro";
    this.href = "https://wa.me/?text=" + encodeURIComponent(texto);
    if ($("autorizo").checked) { // só com a caixinha marcada: guarda o recado, sem nomes
      try { fetch(SERVIDOR + "/natal/recado", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ t: token, recado: texto }), keepalive: true }).catch(function () {}); } catch (x) {}
    }
  });

  document.querySelectorAll("[data-volta]").forEach(function (b) { b.addEventListener("click", function () { ver(b.dataset.volta); }); });
  function copiar(texto, botao, rotulo) {
    function feito() { botao.textContent = "Copiado!"; setTimeout(function () { botao.textContent = rotulo; }, 2500); }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(texto).then(feito, feito); else feito();
  }
})();
