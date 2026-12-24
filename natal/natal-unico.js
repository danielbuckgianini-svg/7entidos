// 24/12 · Presente de Natal com um link para muita gente (/natal/#TOKENX, X = a letra de quem manda). O /p/ e os convites já feitos não mudam.
// Cada celular que abre ganha um código só dele; o "Começar" resgata o presente e abre o app no cadastro normal.
// Fica só neste celular: um número sorteado (para o mesmo celular não gastar dois presentes) e o código ganho.
(function () {
  var SERVIDOR = "https://7entidos-pagamentos.buck-0ab.workers.dev/natal/unico";
  var LUZES = [
    { cor: "#E53935", x: 14, y: 22 }, { cor: "#FB8C00", x: 4, y: 52 }, { cor: "#EC407A", x: 16, y: 82 },
    { cor: "#FDD835", x: 50, y: 96 }, { cor: "#8E24AA", x: 84, y: 82 }, { cor: "#1E88E5", x: 96, y: 52 }, { cor: "#43A047", x: 86, y: 22 }
  ];
  var TELAS = ["r-carregando", "r-inicio", "r-luzes", "r-mes", "r-aviso"];
  var $ = function (id) { return document.getElementById(id); };
  var bruto = (location.hash || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  var token = bruto.slice(0, 12), letra = bruto.slice(12, 13);
  // Teste do time (?teste=CHAVE): usa o mesmo caminho, sem gastar presente e sem entrar nos números.
  var teste = (/[?&]teste=([A-Za-z0-9]+)/.exec(location.search) || ["", ""])[1].toUpperCase();
  var GUARDA = "natalunico:" + token + (teste ? ":teste" : ""), memoria = null, acesas = 0, abrindo = false;

  function ler() { try { return JSON.parse(localStorage.getItem(GUARDA) || "null") || memoria || {}; } catch (e) { return memoria || {}; } }
  function guardar(v) { memoria = v; try { localStorage.setItem(GUARDA, JSON.stringify(v)); } catch (e) {} }
  function aparelho() {
    var g = ler(); if (g.aparelho) return g.aparelho;
    var b = new Uint8Array(16), a = ""; crypto.getRandomValues(b);
    b.forEach(function (n) { a += (n < 16 ? "0" : "") + n.toString(16); });
    g.aparelho = a; guardar(g); return a;
  }
  // Quantos meses este celular ganhou (quem abriu primeiro ganhou 3 e fica com os 3).
  function ver(tela) {
    pintarDar();
    var n = ler().meses || 1;
    document.querySelectorAll(".tempo").forEach(function (el) { el.textContent = n > 1 ? n + " meses" : "1 mês"; });
    document.querySelectorAll(".tempo-total").forEach(function (el) { el.textContent = n > 1 ? "São " + n + " meses" : "É 1 mês"; });
    TELAS.forEach(function (t) { $(t).hidden = t !== tela; });
    window.scrollTo(0, 0);
    var h = $(tela).querySelector("h1"); if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
  }
  var AVISOS = {
    prazo: ["Este presente ficou no Natal", "Ele podia ser aberto até 24/12, às 23h59. Obrigado pelo carinho de vir até aqui. O 7entidos continua aberto para você.", "conhecer"],
    esgotado: ["Todos os presentes já foram abertos", "Muita gente chegou antes, e as caixas acabaram. Obrigado pelo carinho de vir até aqui. O 7entidos continua aberto para você.", "conhecer"],
    nao_disponivel: ["Presente não encontrado", "Confira se o link chegou inteiro e toque nele de novo.", ""],
    ocupado: ["Muita gente abrindo agora", "O seu presente ainda não foi aberto. Espere um pouquinho e toque no botão.", "de-novo"],
    rede: ["Sem internet agora", "Confira a internet e toque no botão. Nada se perde.", "de-novo"]
  };
  // "da Paola", "do Daniel": vem do servidor, já com o "da" ou o "do".
  function nomes(de) { document.querySelectorAll(".de-quem").forEach(function (el) { el.textContent = de || "do 7entidos"; }); }
  function aviso(qual) {
    var a = AVISOS[qual] || AVISOS.ocupado;
    $("aviso-titulo").textContent = a[0]; $("aviso-texto").textContent = a[1];
    $("de-novo").hidden = a[2] !== "de-novo"; $("conhecer").hidden = a[2] !== "conhecer";
    ver("r-aviso");
  }
  function pedir(caminho, corpo) {
    return fetch(SERVIDOR + caminho, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo) })
      .then(function (r) { return r.json(); });
  }

  function comecar() {
    if (bruto.length < 13) return aviso("nao_disponivel");
    if (ler().codigo) { nomes(ler().de); return ver("r-mes"); } // já aberto neste celular
    ver("r-carregando");
    pedir("", { t: token, d: letra, x: teste }).then(function (d) {
      if (d && d.de) { nomes(d.de); var g = ler(); g.de = d.de; g.letra = letra; guardar(g); }
      // Já pediu antes neste celular e a resposta se perdeu: o servidor devolve o mesmo código, mesmo com prazo ou limite.
      if (ler().pediu) return abrirNoServidor();
      if (d && d.ok && d.situacao === "aberto") return ver("r-inicio");
      aviso(d && d.ok ? d.situacao : d && d.erro);
    }).catch(function () { aviso("rede"); });
  }

  // ---------- as 7 luzes ----------
  $("abrir").addEventListener("click", function () {
    var roda = $("roda");
    if (!roda.querySelector(".orbe")) LUZES.forEach(function (l) {
      var o = document.createElement("span");
      o.className = "orbe"; o.style.setProperty("--cor", l.cor); o.style.left = l.x + "%"; o.style.top = l.y + "%";
      roda.appendChild(o);
    });
    pintarLuzes(); ver("r-luzes");
  });
  function pintarLuzes() {
    $("roda").querySelectorAll(".orbe").forEach(function (o, i) { o.classList.toggle("acesa", i < acesas); o.classList.toggle("proxima", i === acesas); });
    $("roda").classList.toggle("completa", acesas === 7);
    $("contador-luzes").textContent = acesas === 7 ? "Todas acesas!" : acesas + " de 7 luzes";
  }
  $("acender").addEventListener("click", function () {
    if (acesas >= 7 || abrindo) return;
    acesas++; pintarLuzes();
    if (acesas === 7) { $("acender").disabled = true; setTimeout(abrirNoServidor, 900); }
  });
  $("pular").addEventListener("click", abrirNoServidor);

  // ---------- abrir: ganha o código deste celular ----------
  function abrirNoServidor() {
    if (abrindo) return; abrindo = true;
    ver("r-carregando");
    var a = aparelho(), g = ler(); g.pediu = true; guardar(g);
    var falta = 4;
    (function tenta() {
      pedir("/abrir", { t: token, d: letra, x: teste, a: a }).then(function (d) {
        if (d && d.ok) { abrindo = false; g.codigo = d.codigo; g.meses = d.meses; g.plano = d.plano; guardar(g); return ver("r-mes"); }
        var erro = (d && d.erro) || "ocupado";
        if (erro === "prazo" || erro === "esgotado" || erro === "nao_disponivel") { abrindo = false; g.pediu = false; guardar(g); return aviso(erro); }
        if (--falta > 0) return setTimeout(tenta, 800 + Math.random() * 2200); // muita gente junto: tenta sozinho
        abrindo = false; aviso("ocupado");
      }).catch(function () {
        if (--falta > 0) return setTimeout(tenta, 800 + Math.random() * 2200);
        abrindo = false; aviso("rede");
      });
    })();
  }
  $("de-novo").addEventListener("click", comecar);

  // ---------- Começar: resgata aqui e abre o app pela entrada normal (cadastro e Fase 1) ----------
  // Pelo /app/?resgatar=CÓDIGO, quem nunca usou o app cairia na Fase 2. Por isso o resgate é feito aqui, no mesmo servidor
  // (/presente/usar), e o plano fica guardado do jeito que o app guarda (plano-origens.js é o arquivo do próprio app).
  // Premium e Pro ficam guardados em lugares diferentes, iguais aos do "Resgatar código" do app (resgatar.js).
  function ligarRecarga(meses, codigo, plano) {
    var premium = plano === "premium", o = window.PLANO7E.origens(), x = o.pix && o.pix.tipo === "pro" ? Date.parse(o.pix.ate) : 0;
    if (premium) try { x = Date.parse(localStorage.getItem("7e_premium_ate")); } catch (e) { x = 0; }
    var fim = new Date(Math.max(Date.now(), x || 0)), dia = fim.getDate();
    fim.setMonth(fim.getMonth() + meses); if (fim.getDate() < dia) fim.setDate(0);
    if (premium) try {
      // Marca para o app mostrar a tela "convidado VIP" (app/planos.js). Quem já tinha um plano valendo não é marcado.
      var tinha = x > Date.now(); for (var k in o) if (o[k] && Date.parse(o[k].ate) > Date.now()) tinha = true;
      if (!tinha) localStorage.setItem("7e_presente_natal", JSON.stringify({ ate: fim.toISOString() }));
      localStorage.setItem("7e_premium_ate", fim.toISOString());
    } catch (e) {}
    else window.PLANO7E.grava("pix", { tipo: "pro", ate: fim.toISOString() });
    try { localStorage.setItem("7e_premium_codigo", codigo); } catch (e) {}
    var g = ler(); g.ate = fim.toISOString(); guardar(g);
  }
  function etiqueta() { return encodeURIComponent(String(ler().de || "7entidos").replace(/^d[aoe] /, "").toLowerCase().replace(/[^a-z0-9]+/g, "_")); }
  function irParaOApp() {
    var pub = ""; try { pub = localStorage.getItem("7e_publico") || ""; } catch (e) {}
    location.href = "/app/?utm_source=convite&utm_medium=mensagem&utm_campaign=natal_2412&utm_content=" + etiqueta() + (/^(luzia|duda|yara)$/.test(pub) ? "&amb=" + pub : "");
  }
  var resgatando = false;
  $("comecar").addEventListener("click", function () {
    if (resgatando) return;
    var g = ler(), bt = $("comecar"), falta = 4;
    if (g.ate) return irParaOApp(); // já resgatado neste celular
    var antes = !!g.tentou; g.tentou = true; guardar(g);
    resgatando = true; bt.disabled = true; bt.textContent = "Preparando..."; $("comecar-erro").className = "erro";
    function fim(texto) { resgatando = false; bt.disabled = false; bt.textContent = "Começar"; if (texto) { $("comecar-erro").textContent = texto; $("comecar-erro").className = "erro ver"; } }
    (function tenta() {
      fetch(SERVIDOR.replace("/natal/unico", "/presente/usar"), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ codigo: g.codigo }) })
        .then(function (r) { return r.json(); })
        .then(function (d) {
          // "já usado" depois de uma tentativa daqui: o código é só deste celular; a resposta é que se perdeu no caminho.
          if ((d && d.ok) || (d && d.erro === "ja_usado" && antes)) { ligarRecarga((d.ok && d.meses) || g.meses || 1, g.codigo, (d.ok && d.plano) || g.plano); fim(); return irParaOApp(); }
          if (--falta > 0) { antes = true; return setTimeout(tenta, 1500); }
          fim("Não deu certo agora. Seu presente está guardado: toque de novo em 1 minuto.");
        })
        .catch(function () { if (--falta > 0) { antes = true; return setTimeout(tenta, 1500); } fim("Sem internet agora. Seu presente está guardado: toque de novo."); });
    })();
  });

  // ---------- "Dar um presente a alguém": a mesma montagem de graça, em nome de quem está mandando (no máximo 2) ----------
  document.querySelectorAll("[data-dar]").forEach(function (b) { b.addEventListener("click", function () {
    try {
      if (!localStorage.getItem("natalmontar_nome")) localStorage.setItem("natalmontar_nome", "");
      localStorage.setItem("natalmontar_volta", location.href); localStorage.setItem("natalmontar_novo", "1");
    } catch (e) {}
    location.href = "/natal/montar/?de=convite" + (teste ? "&teste=" + teste : "") + "#" + token + letra;
  }); });
  function pintarDar() {
    var g = ler(), n = g.dar == null ? 2 : g.dar;
    document.querySelectorAll(".dar").forEach(function (el) { el.hidden = !g.codigo || !g.plano || n < 1; }); // sem "plano" = o servidor ainda é o de antes, que não conhece este botão
    document.querySelectorAll(".dar-convite").forEach(function (el) { el.hidden = n < 2; });
    document.querySelectorAll(".dar-texto").forEach(function (el) { el.textContent = n > 1 ? "Agora é a sua vez: você tem 2 presentes para dar." : "Você ainda tem 1 presente para dar."; });
  }
  addEventListener("pageshow", pintarDar); // voltou da montagem pelo botão "voltar" do celular

  comecar();

  // Como nos convites da Paola: primeiro a pergunta da idade (abre o app do público certo). País: Brasil.
  if (bruto.length >= 13) {
    try { if (!localStorage.getItem("7e_pais")) localStorage.setItem("7e_pais", "br"); } catch (e) {}
    var s = document.createElement("script"); s.src = "/js/trava-idade.js?v=20261221b"; document.body.appendChild(s);
  }
})();
