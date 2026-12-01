// Presente de Natal · quem recebe. Abre pelo link, sem instalar e sem cadastro.
// O que a pessoa recebe e o que ela escreve ficam guardados SÓ neste celular.
(function () {
  var SERVIDOR = "https://7entidos-pagamentos.buck-0ab.workers.dev";
  var VALIDO = /^[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{12}$/;
  // As 7 luzes, na ordem em que acendem (em volta da mandala, como nas telas do Canva).
  var LUZES = [
    { cor: "#E53935", x: 14, y: 22 }, // vermelha
    { cor: "#FB8C00", x: 4, y: 52 },  // laranja
    { cor: "#EC407A", x: 16, y: 82 }, // rosa
    { cor: "#FDD835", x: 50, y: 96 }, // amarela
    { cor: "#8E24AA", x: 84, y: 82 }, // roxa
    { cor: "#1E88E5", x: 96, y: 52 }, // azul
    { cor: "#43A047", x: 86, y: 22 }  // verde
  ];
  var CORES_LINHAS = ["#E53935", "#FB8C00", "#FDD835", "#43A047", "#1E88E5", "#8E24AA", "#EC407A"];
  var NATAL = Date.parse("2026-12-25T00:00:00-03:00");
  var TELAS = ["r-carregando", "r-erro", "r-dono", "r-inicio", "r-luzes", "r-mes", "r-fase1", "r-revela", "r-volta", "r-ja"];
  var $ = function (id) { return document.getElementById(id); };
  var token = (location.hash || "").replace("#", "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  var GUARDA = "presente7_recebido:" + token;
  var visao = null, recebido = null, acesas = 0, abrindo = false, timerContagem = null;

  function ver(tela) {
    TELAS.forEach(function (t) { $(t).hidden = t !== tela; });
    // Contagem do Natal: a página toda fica escura.
    document.body.classList.toggle("noite", tela === "r-inicio" && !!visao && !visao.pode_abrir);
    if (recebido && ["r-mes", "r-fase1", "r-revela", "r-volta"].indexOf(tela) >= 0) { recebido.etapa = tela; guardar(GUARDA, recebido); }
    window.scrollTo(0, 0);
    var h = $(tela).querySelector("h1"); if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
  }
  function erro(titulo, texto) { $("erro-titulo").textContent = titulo; $("erro-texto").textContent = texto; ver("r-erro"); }
  function nomes(n) { document.querySelectorAll(".de-nome").forEach(function (el) { el.textContent = n || "Alguém"; }); }
  function ler(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }
  function guardar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function limpo(t) { return String(t || "").replace(/\s+/g, " ").trim(); }
  function caixa(id, embrulho) { $(id).className = $(id).className.replace(/\bcp-\w+/g, "").trim() + " cp-" + (embrulho || "classico"); }

  // ---------- começo ----------
  if (!VALIDO.test(token)) return erro("Presente não encontrado", "Confira se o link chegou inteiro.");
  recebido = ler(GUARDA);
  if (recebido) return continuarAberto(); // já aberto neste celular: volta para onde parou, sem perguntar ao servidor

  var meus = ler("presente7_natal_meus") || [];
  var souDono = meus.some(function (x) { return x && x.token === token; });

  fetch(SERVIDOR + "/natal/ver?t=" + token, { cache: "no-store" })
    .then(function (r) { return r.json(); })
    .then(function (d) {
      if (!d || !d.ok) return erro("Presente não encontrado", d && d.erro === "nao_disponivel" ? "Este presente ainda não está pronto. Tente de novo mais tarde." : "Confira se o link chegou inteiro.");
      if (d.situacao === "aberto") return abrirNoServidor();
      visao = d; nomes(d.de_nome); caixa("caixa-inicio", d.embrulho);
      if (souDono) return ver("r-dono");
      inicio();
    })
    .catch(function () { erro("Sem internet agora", "Confira a internet e abra o link de novo."); });

  $("sou-eu").addEventListener("click", inicio);

  // ---------- 1 · início / contagem até o Natal (horário de Brasília) ----------
  function abreEm() { return Date.parse(visao && visao.abre_em) || NATAL; }
  function inicio() {
    var esperando = !visao.pode_abrir;
    $("espera-natal").hidden = !esperando; $("abrir").hidden = esperando;
    ver("r-inicio");
    if (esperando) { contagem(); clearInterval(timerContagem); timerContagem = setInterval(contagem, 1000); prepararLembrete(); }
  }
  function dois(n) { return (n < 10 ? "0" : "") + n; }
  function contagem() {
    var falta = abreEm() - Date.now();
    if (falta <= 0) { clearInterval(timerContagem); visao.pode_abrir = true; return inicio(); }
    var s = Math.floor(falta / 1000);
    $("c-dias").textContent = Math.floor(s / 86400);
    $("c-horas").textContent = dois(Math.floor(s % 86400 / 3600));
    $("c-min").textContent = dois(Math.floor(s % 3600 / 60));
    $("c-seg").textContent = dois(s % 60);
  }

  // "Me lembre no dia 25": lembrete na agenda do celular, sem cadastro.
  // iPhone: arquivo de agenda (.ics), que o iPhone abre direto na Agenda. Android e outros: Google Agenda já preenchida.
  function prepararLembrete() {
    var link = location.origin + "/p/#" + token;
    var titulo = "Abrir o presente de " + limpo(visao.de_nome || "Natal");
    var texto = "Hoje é Natal! Toque no link para abrir o seu presente: " + link;
    var ini = "20261225T120000Z", fim = "20261225T121500Z"; // 25/12, 9h às 9h15 de Brasília
    var ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    var a = $("lembrar");
    if (ios) {
      var ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//7entidos//Presente de Natal//PT", "CALSCALE:GREGORIAN", "BEGIN:VEVENT",
        "UID:natal-" + token + "@7entidos.com.br", "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, ""),
        "DTSTART:" + ini, "DTEND:" + fim, "SUMMARY:" + titulo.replace(/[,;]/g, " "), "DESCRIPTION:" + texto.replace(/[,;]/g, " "), "URL:" + link,
        "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + titulo.replace(/[,;]/g, " "), "TRIGGER:PT0M", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
      a.href = "data:text/calendar;charset=utf-8," + encodeURIComponent(ics);
      a.setAttribute("download", "presente-de-natal.ics");
      a.removeAttribute("target");
    } else {
      a.href = "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent(titulo) +
        "&dates=" + ini + "/" + fim + "&details=" + encodeURIComponent(texto) + "&ctz=America/Sao_Paulo";
      a.target = "_blank"; a.rel = "noopener";
    }
  }
  $("lembrar").addEventListener("click", function () { setTimeout(function () { $("lembrar-ok").hidden = false; }, 600); });

  // ---------- 2 · sete luzes ----------
  $("abrir").addEventListener("click", function () {
    var roda = $("roda");
    if (!roda.querySelector(".orbe")) {
      LUZES.forEach(function (l) {
        var o = document.createElement("span");
        o.className = "orbe"; o.style.setProperty("--cor", l.cor); o.style.left = l.x + "%"; o.style.top = l.y + "%";
        roda.appendChild(o);
      });
    }
    pintarLuzes(); ver("r-luzes");
  });
  $("acender").addEventListener("click", function () {
    if (acesas >= 7 || abrindo) return;
    acesas++; pintarLuzes();
    if (acesas === 7) { $("acender").disabled = true; setTimeout(abrirNoServidor, 900); }
  });
  function pintarLuzes() {
    $("roda").querySelectorAll(".orbe").forEach(function (o, i) { o.classList.toggle("acesa", i < acesas); o.classList.toggle("proxima", i === acesas); });
    $("roda").classList.toggle("completa", acesas === 7);
    $("contador-luzes").textContent = acesas === 7 ? "Todas acesas!" : acesas + " de 7 luzes";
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
          recebido = { conteudo: d.conteudo, fim_premium: d.fim_premium, ativado_em: d.ativado_em, linhas: [], etapa: "r-mes" };
          guardar(GUARDA, recebido); // guarda primeiro: se a tela fechar agora, nada se perde neste celular
          if (window.Premium7) window.Premium7.ativarAte(d.fim_premium, "presente-natal"); // aqui o Premium liga neste aparelho
          return mostrarMes();
        }
        if (d && d.erro === "ja_aberto") return jaAberto(d);
        if (d && d.erro === "ainda_nao") { visao = visao || {}; visao.pode_abrir = false; visao.abre_em = d.abre_em; return inicio(); }
        erro("Presente não encontrado", "Confira se o link chegou inteiro.");
      })
      .catch(function () { abrindo = false; erro("Sem internet agora", "Seu presente continua guardado. Abra o link de novo."); });
  }
  function jaAberto(d) {
    $("ja-texto").textContent = "O presente foi aberto em outro celular." + (d.fim_premium ? " O mês de Premium vai até " + data(d.fim_premium) + "." : "");
    ver("r-ja");
  }
  function continuarAberto() {
    var c = recebido.conteudo || {}; nomes(c.de_nome);
    var etapa = recebido.etapa;
    if (etapa === "r-fase1") return mostrarFase1();
    if (etapa === "r-revela" || etapa === "r-volta") return mostrarRevelacao();
    mostrarMes();
  }

  // ---------- 3 · 1 mês de um tempo só seu ----------
  function mostrarMes() {
    var c = recebido.conteudo || {};
    nomes(c.de_nome); caixa("caixa-aberta", c.embrulho);
    $("premium-ate").textContent = recebido.fim_premium ? "Premium ligado neste celular até " + data(recebido.fim_premium) + "." : "";
    $("recado").textContent = c.recado || "";
    $("cartao-recado").hidden = !c.recado;
    ver("r-mes");
  }
  function data(iso) { return new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" }); }
  // WhatsApp opcional: abre o WhatsApp da pessoa com o link do presente para ela mesma. Nada vai para o servidor.
  $("comecar").addEventListener("click", function () {
    var num = $("meu-zap").value.replace(/\D/g, "");
    if (num) {
      if (num.length === 10 || num.length === 11) num = "55" + num;
      if (num.length < 12 || num.length > 13) { $("zap-erro").textContent = "Confira o número, com DDD."; $("zap-erro").className = "erro ver"; return; }
      $("zap-erro").className = "erro";
      var texto = "Meu presente de Natal do 7entidos, para abrir de novo quando quiser: " + location.origin + "/p/#" + token;
      window.open("https://wa.me/" + num + "?text=" + encodeURIComponent(texto), "_blank", "noopener");
      $("meu-zap").value = "";
    }
    mostrarFase1();
  });
  $("agora-nao").addEventListener("click", function () { $("meu-zap").value = ""; mostrarFase1(); });

  // ---------- 4 · Fase 1: Como você se vê? (7 linhas, só neste celular) ----------
  function mostrarFase1() {
    var ol = $("sete-linhas");
    if (!ol.children.length) {
      CORES_LINHAS.forEach(function (cor, i) {
        var li = document.createElement("li");
        var bola = document.createElement("span"); bola.className = "bolinha"; bola.style.background = cor; bola.textContent = i + 1; bola.setAttribute("aria-hidden", "true");
        var inp = document.createElement("input"); inp.type = "text"; inp.maxLength = 60; inp.setAttribute("aria-label", "Linha " + (i + 1));
        inp.enterKeyHint = i < 6 ? "next" : "done";
        inp.value = (recebido.linhas && recebido.linhas[i]) || "";
        inp.addEventListener("input", function () { recebido.linhas = linhasDigitadas(); guardar(GUARDA, recebido); });
        inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { var p = ol.querySelectorAll("input")[i + 1]; if (p) p.focus(); else $("ver-revelacao").click(); } });
        li.appendChild(bola); li.appendChild(inp); ol.appendChild(li);
      });
    }
    ver("r-fase1");
  }
  function linhasDigitadas() { return Array.prototype.map.call($("sete-linhas").querySelectorAll("input"), function (i) { return limpo(i.value); }); }
  $("ver-revelacao").addEventListener("click", function () {
    recebido.linhas = linhasDigitadas(); guardar(GUARDA, recebido);
    if (!recebido.linhas.some(Boolean)) { $("fase1-erro").textContent = "Escreva pelo menos uma linha."; $("fase1-erro").className = "erro ver"; return; }
    $("fase1-erro").className = "erro";
    mostrarRevelacao();
  });

  // ---------- 5 · A revelação ----------
  function mostrarRevelacao() {
    var c = recebido.conteudo || {};
    var ol = $("linhas"); ol.innerHTML = "";
    (recebido.linhas || []).forEach(function (l, i) {
      if (!l) return;
      var li = document.createElement("li"); li.style.setProperty("--cor", CORES_LINHAS[i]); li.textContent = l; ol.appendChild(li);
    });
    var ul = $("qualidades"); ul.innerHTML = "";
    var qs = c.qualidades && c.qualidades.length ? c.qualidades : [];
    qs.forEach(function (q) { var li = document.createElement("li"); li.textContent = q; ul.appendChild(li); });
    if (!qs.length) { var li = document.createElement("li"); li.className = "sem"; li.textContent = c.recado || "Feliz Natal! Agora é a sua vez."; ul.appendChild(li); }
    ver("r-revela");
  }
  $("agradecer").addEventListener("click", function () { $("autorizo").checked = false; ver("r-volta"); });

  // ---------- recado de volta (o visual e o áudio entram no Bloco 5) ----------
  $("enviar-volta").addEventListener("click", function (e) {
    var texto = limpo($("recado-volta").value);
    if (!texto) { e.preventDefault(); $("volta-erro").textContent = "Escreva o seu recado."; $("volta-erro").className = "erro ver"; return; }
    $("volta-erro").className = "erro";
    this.href = "https://wa.me/?text=" + encodeURIComponent(texto);
    if ($("autorizo").checked) { // só com a caixinha marcada
      try { fetch(SERVIDOR + "/natal/recado", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ t: token, recado: texto }), keepalive: true }).catch(function () {}); } catch (x) {}
    }
  });

  document.querySelectorAll("[data-volta]").forEach(function (b) { b.addEventListener("click", function () { ver(b.dataset.volta); }); });
})();
