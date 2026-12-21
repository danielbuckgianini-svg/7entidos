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
  var TELAS = ["r-carregando", "r-erro", "r-dono", "r-inicio", "r-luzes", "r-mes", "r-fase1", "r-revela", "r-volta", "r-enviado", "r-fim", "r-ja"];
  var $ = function (id) { return document.getElementById(id); };
  var bruto = (location.hash || "").replace("#", "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  var token = bruto.slice(0, 12);
  // 21/12 (Daniel) · Convite da Paola: o link traz, depois do presente, um código de 3 meses de Recarga
  // (/p/#TOKEN.CODIGO). A caixa abre igual e o "Começar" leva ao app pelo resgate, com o cadastro normal.
  var resgate = /^[23456789A-Z]{8}$/.test(bruto.slice(12, 20)) ? bruto.slice(12, 16) + "-" + bruto.slice(16, 20) : "";
  function linkApp() {
    var pub = ""; try { pub = localStorage.getItem("7e_publico") || ""; } catch (e) {}
    var amb = /^(luzia|duda|yara)$/.test(pub) ? "&amb=" + pub : "";
    return "/app/?resgatar=" + resgate + amb + "&utm_source=convite&utm_medium=mensagem&utm_campaign=paola_amigas";
  }
  var GUARDA = "presente7_recebido:" + token;
  var visao = null, recebido = null, acesas = 0, abrindo = false, timerContagem = null;

  function ver(tela) {
    TELAS.forEach(function (t) { $(t).hidden = t !== tela; });
    // Contagem do Natal: a página toda fica escura.
    document.body.classList.toggle("noite", tela === "r-inicio" && !!visao && !visao.pode_abrir);
    if (recebido && ["r-mes", "r-fase1", "r-revela", "r-volta", "r-enviado", "r-fim"].indexOf(tela) >= 0) { recebido.etapa = tela; guardar(GUARDA, recebido); }
    window.scrollTo(0, 0);
    var h = $(tela).querySelector("h1"); if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
  }
  function erro(titulo, texto) { $("erro-titulo").textContent = titulo; $("erro-texto").textContent = texto; ver("r-erro"); }
  function nomes(n) { document.querySelectorAll(".de-nome").forEach(function (el) { el.textContent = n || "Alguém"; }); }
  function ler(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }
  function guardar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function limpo(t) { return String(t || "").replace(/\s+/g, " ").trim(); }
  function caixa(id, embrulho) { $(id).className = $(id).className.replace(/\bcp-\w+/g, "").trim() + " cp-" + (embrulho || "classico"); }

  // ---------- começo (roda no fim do arquivo, depois que todos os botões estão ligados) ----------
  function comecar() {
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
  }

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
          // Boas-vindas da 1ª semana no app (só neste celular): o nome de quem deu e quando abriu.
          guardar("7e_presente_boasvindas", { de: limpo((d.conteudo || {}).de_nome).slice(0, 40), desde: new Date().toISOString() });
          return mostrarMes();
        }
        if (d && d.erro === "ja_aberto") return jaAberto(d);
        if (d && d.erro === "ainda_nao") { visao = visao || {}; visao.pode_abrir = false; visao.abre_em = d.abre_em; return inicio(); }
        erro("Presente não encontrado", "Confira se o link chegou inteiro.");
      })
      .catch(function () { abrindo = false; erro("Sem internet agora", "Seu presente continua guardado. Abra o link de novo."); });
  }
  function jaAberto(d) {
    if (resgate) { location.href = linkApp(); return; }
    $("ja-texto").textContent = "O presente foi aberto em outro celular." + (d.fim_premium ? " O mês de Recarga vai até " + data(d.fim_premium) + "." : "");
    ver("r-ja");
  }
  function continuarAberto() {
    var c = recebido.conteudo || {}; nomes(c.de_nome);
    var etapa = recebido.etapa;
    if (etapa === "r-fase1") return mostrarFase1();
    if (etapa === "r-enviado" && recebido.recado_enviado) return mostrarEnviado();
    if (etapa === "r-fim") return ver("r-fim");
    if (etapa === "r-revela" || etapa === "r-volta") return mostrarRevelacao();
    mostrarMes();
  }

  // ---------- 3 · 1 mês de um tempo só seu ----------
  function mostrarMes() {
    var c = recebido.conteudo || {};
    nomes(c.de_nome); caixa("caixa-aberta", c.embrulho);
    $("premium-ate").textContent = recebido.fim_premium ? "Recarga ligada neste celular até " + data(recebido.fim_premium) + "." : "";
    $("recado").textContent = c.recado || "";
    $("cartao-recado").hidden = !c.recado;
    if (resgate) {
      $("r-mes").querySelector("h1").textContent = "3 meses de um tempo só seu";
      $("premium-ate").textContent = "São 3 meses de Recarga, só seus. Toque em Começar para entrar no app.";
      $("agora-nao").hidden = true;
      var fim = $("r-fim").querySelector("a.continuar"); if (fim) fim.href = linkApp();
    }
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
    if (resgate) { location.href = linkApp(); return; }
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
  $("agradecer").addEventListener("click", abrirRecado);

  // ---------- Bloco 5 · recado de volta: áudio de até 60 s (R2, apaga em 30 dias). Sem microfone: texto pelo WhatsApp ----------
  var MAX_SEG = 60, gravador = null, pedacos = [], audioBlob = null, timerGravar = null, inicioGravar = 0, enviando = false;
  var podeGravar = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  function abrirRecado() {
    $("autorizo").checked = false; // a autorização sempre começa DESMARCADA
    $("volta-erro").className = "erro";
    if (recebido.recado_enviado) return mostrarEnviado();
    modoTexto(!podeGravar, "Este celular não deixou gravar áudio. Escreva o seu recado:");
    ver("r-volta");
  }
  function modoTexto(sim, motivo) {
    $("modo-audio").hidden = sim; $("modo-texto").hidden = !sim;
    $("enviar-recado").hidden = sim; $("enviar-volta").hidden = !sim;
    if (sim && motivo) $("texto-motivo").textContent = motivo;
  }
  function tipoGravacao() {
    var tipos = ["audio/webm;codecs=opus", "audio/mp4", "audio/ogg;codecs=opus", "audio/webm"];
    for (var i = 0; i < tipos.length; i++) if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(tipos[i])) return tipos[i];
    return "";
  }
  function relogioGravar() {
    var s = Math.min(MAX_SEG, Math.floor((Date.now() - inicioGravar) / 1000));
    $("gravar-texto").textContent = "Gravando... 0:" + dois(s) + " de 1:00. Toque para parar.";
    if (s >= MAX_SEG) pararGravacao();
  }
  function pararGravacao() { if (gravador && gravador.state === "recording") gravador.stop(); clearInterval(timerGravar); }
  $("gravar").addEventListener("click", function () {
    if (gravador && gravador.state === "recording") return pararGravacao();
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (fluxo) {
      var tipo = tipoGravacao();
      try { gravador = tipo ? new MediaRecorder(fluxo, { mimeType: tipo }) : new MediaRecorder(fluxo); }
      catch (e) { fluxo.getTracks().forEach(function (t) { t.stop(); }); return modoTexto(true, "Este celular não deixou gravar áudio. Escreva o seu recado:"); }
      pedacos = []; audioBlob = null;
      gravador.ondataavailable = function (e) { if (e.data && e.data.size) pedacos.push(e.data); };
      gravador.onstop = function () {
        fluxo.getTracks().forEach(function (t) { t.stop(); });
        $("gravar").classList.remove("gravando");
        audioBlob = new Blob(pedacos, { type: (gravador.mimeType || tipo || "audio/webm") });
        if (audioBlob.size < 500) { audioBlob = null; $("gravar-texto").textContent = "Não deu para ouvir. Toque e grave de novo."; return; }
        $("previa-audio").src = URL.createObjectURL(audioBlob);
        $("ouvir").hidden = false; $("gravar").hidden = true;
        $("gravar-texto").textContent = "Pronto! Ouça antes de enviar.";
        $("enviar-recado").disabled = false;
      };
      gravador.start(1000); inicioGravar = Date.now();
      $("gravar").classList.add("gravando"); relogioGravar(); timerGravar = setInterval(relogioGravar, 250);
    }).catch(function () {
      modoTexto(true, "O microfone não foi liberado. Sem problema: escreva o seu recado.");
    });
  });
  $("regravar").addEventListener("click", function () {
    audioBlob = null; $("previa-audio").removeAttribute("src"); $("ouvir").hidden = true; $("gravar").hidden = false;
    $("enviar-recado").disabled = true; $("gravar-texto").textContent = "Toque para gravar (até 1 minuto)";
  });
  $("enviar-recado").addEventListener("click", function () {
    if (!audioBlob || enviando) return;
    enviando = true; var b = this; b.disabled = true; b.textContent = "Enviando...";
    fetch(SERVIDOR + "/natal/recado-audio?t=" + token + ($("autorizo").checked ? "&autorizo=1" : ""), {
      method: "POST", headers: { "Content-Type": audioBlob.type.split(";")[0] || "audio/webm" }, body: audioBlob })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        enviando = false; b.textContent = "Enviar recado";
        if (d && d.ok) { recebido.recado_enviado = { token_recado: d.token_recado, apaga_em: d.apaga_em }; guardar(GUARDA, recebido); return mostrarEnviado(); }
        b.disabled = false;
        var msg = d && d.erro === "ja_enviado" ? "Você já mandou um recado neste presente." : d && d.erro === "audio_grande" ? "O áudio ficou grande demais. Grave um mais curto." : "Não deu certo agora. Tente de novo em 1 minuto.";
        $("volta-erro").textContent = msg; $("volta-erro").className = "erro ver";
      })
      .catch(function () { enviando = false; b.disabled = false; b.textContent = "Enviar recado"; $("volta-erro").textContent = "Sem internet agora. Tente de novo."; $("volta-erro").className = "erro ver"; });
  });
  function mostrarEnviado() {
    var c = recebido.conteudo || {}, r = recebido.recado_enviado;
    var link = location.origin + "/presente/recado/#" + r.token_recado;
    var msg = "Gravei um recado pra você 🎧 Ouça aqui: " + link;
    $("avisar").href = "https://wa.me/?text=" + encodeURIComponent(msg);
    $("apaga-texto").textContent = "O áudio se apaga sozinho em " + data(r.apaga_em) + ". Até lá, dá para ouvir e baixar.";
    nomes(c.de_nome); ver("r-enviado");
  }
  $("recado-agora-nao").addEventListener("click", function () { pararGravacao(); ver("r-fim"); });

  // Reserva: recado em texto pelo WhatsApp de quem recebeu (o servidor não vê; só guarda se a caixinha for marcada).
  $("enviar-volta").addEventListener("click", function (e) {
    var texto = limpo($("recado-volta").value);
    if (!texto) { e.preventDefault(); $("volta-erro").textContent = "Escreva o seu recado."; $("volta-erro").className = "erro ver"; return; }
    $("volta-erro").className = "erro";
    this.href = "https://wa.me/?text=" + encodeURIComponent(texto);
    if ($("autorizo").checked) {
      try { fetch(SERVIDOR + "/natal/recado", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ t: token, recado: texto }), keepalive: true }).catch(function () {}); } catch (x) {}
    }
    setTimeout(function () { ver("r-fim"); }, 800);
  });

  document.querySelectorAll("[data-volta]").forEach(function (b) { b.addEventListener("click", function () { ver(b.dataset.volta); }); });

  comecar();
})();
