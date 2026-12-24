// 24/12 · O MESMO montador da /presente, sem cobrar (/natal/montar/#TOKENXCHAVE, X = a letra de quem monta;
// com ?de=convite, quem monta é alguém que ganhou um presente e quer dar outro: a letra só diz de qual link veio).
// As telas 1 a 4 são cópia de /presente/montagem.js. No lugar do Pix, sai direto o link do presente.
// O que a pessoa escreve vai SÓ dentro do link (depois do #): nome, recado e qualidades nunca chegam ao servidor.
(function () {
  var SERVIDOR = "https://7entidos-pagamentos.buck-0ab.workers.dev/natal/unico";
  var bruto = (location.hash || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  var token = bruto.slice(0, 12), letra = bruto.slice(12, 13), chave = bruto.slice(13, 25);
  var teste = (/[?&]teste=([A-Za-z0-9]+)/.exec(location.search) || ["", ""])[1].toUpperCase();
  var convite = /[?&]de=convite\b/.test(location.search), volta = "", meuNome = "";
  if (convite) try { volta = localStorage.getItem("natalmontar_volta") || ""; meuNome = localStorage.getItem("natalmontar_nome") || ""; } catch (e) {}
  var GUARDA = "natalmontar:" + token + letra + (convite ? ":convite" : "") + (teste ? ":teste" : ""), MEUS = "natalpara_meus";
  var QUALIDADES = ["Força", "Generosidade", "Sabedoria", "Carinho", "Garra", "Alegria", "Coragem", "Paciência", "Bom humor", "Inspiração"];
  var EMBRULHOS = ["classico", "aconchego", "brilho"];
  var MAX_Q = 3, RECADO_PADRAO = "Feliz Natal! Agora é a sua vez.";
  var NATAL = Date.parse("2026-12-25T00:00:00-03:00");
  var TELAS = ["t0", "t1", "t2", "t3", "t4", "t8"];
  var $ = function (id) { return document.getElementById(id); };
  var mede = function () {}; // não entra no funil de vendas da /presente

  var m = ler() || { tela: "t1", para: "", de_nome: "", para_nome: "", embrulho: "", recado: RECADO_PADRAO, qualidades: [], quando: "agora" };
  function ler() { try { return JSON.parse(localStorage.getItem(GUARDA) || "null"); } catch (e) { return null; } }
  function salvar() { try { localStorage.setItem(GUARDA, JSON.stringify(m)); } catch (e) {} }

  // Quem recebeu um presente: o número deste celular (o mesmo de /natal) e quantos ainda pode dar (quem confere é o servidor).
  var CELULAR = "natalunico:" + token + (teste ? ":teste" : "");
  function celular() { try { return JSON.parse(localStorage.getItem(CELULAR) || "null") || {}; } catch (e) { return {}; } }
  function restam(n) { var g = celular(); if (n != null && g.aparelho) { g.dar = n; try { localStorage.setItem(CELULAR, JSON.stringify(g)); } catch (e) {} } return g.dar == null ? 2 : g.dar; }
  function pedir(caminho, mais) {
    var q = { t: token, d: letra, x: teste }, k; if (convite) q.a = celular().aparelho || ""; else q.k = chave;
    for (k in mais) q[k] = mais[k];
    return fetch(SERVIDOR + caminho, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(q) }).then(function (r) { return r.json(); });
  }
  function ir(tela) {
    if (m.pronto && tela !== "t0") tela = "t8"; // link já criado: não dá para mudar o que já foi mandado
    if (tela !== "t0") { m.tela = tela; salvar(); }
    if (tela === "t8") mostrarPronto();
    TELAS.forEach(function (t) { $(t).hidden = t !== tela; });
    $("recomecar").hidden = tela === "t0" || (tela === "t1" && !m.para_nome && !m.para) || (tela === "t8" && convite && restam() < 1);
    $("recomecar").textContent = tela === "t8" ? "Dar outro presente" : "Começar de novo";
    window.scrollTo(0, 0);
    if (tela === "t4") previa();
    nomes();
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
    if (!erro) { mede("presente_para_quem", { relacao: m.para }); ir("t2"); }
  });

  // O nome de quem recebe aparece nos títulos ("Quando Ana recebe?"). Sem nome ainda: "essa pessoa".
  function nomes() {
    var n = limpo(m.para_nome) || "Essa pessoa";
    document.querySelectorAll(".nome-r").forEach(function (el) {
      // No meio da frase, "essa pessoa" fica em minúscula.
      el.textContent = !limpo(m.para_nome) && el.closest("h1") ? "essa pessoa" : n;
    });
  }

  // Tela 2: embrulho (as caixas também escolhem) + cartão pronto ou "do meu jeito" (até 140 letras)
  var MAX_RECADO = 140;
  function pintarCaixas() {
    document.querySelectorAll(".caixas .caixa-presente").forEach(function (c) { c.classList.toggle("escolhida", c.dataset.v === m.embrulho); });
  }
  escolhaUnica("embrulhos", "embrulho", pintarCaixas);
  document.querySelectorAll(".caixas .caixa-presente").forEach(function (c) {
    c.addEventListener("click", function () { var b = document.querySelector('#embrulhos [data-v="' + c.dataset.v + '"]'); if (b) b.click(); });
  });
  pintarCaixas();
  function cartao() {
    $("cartao-fixo").hidden = !!m.recado_livre;
    $("cartao-livre").hidden = !m.recado_livre;
    $("recado-conta").textContent = String(m.recado_livre ? ($("recado").value || "").length : 0) + " de " + MAX_RECADO;
  }
  $("recado").value = m.recado_livre ? String(m.recado || "").slice(0, MAX_RECADO) : "";
  $("recado").addEventListener("input", function () { m.recado = $("recado").value.slice(0, MAX_RECADO); salvar(); cartao(); });
  $("meu-jeito").addEventListener("click", function () { m.recado_livre = true; m.recado = $("recado").value; salvar(); cartao(); $("recado").focus(); });
  $("usar-fixo").addEventListener("click", function () { m.recado_livre = false; m.recado = RECADO_PADRAO; salvar(); cartao(); $("meu-jeito").focus(); });
  cartao();
  $("t2-ok").addEventListener("click", function () {
    if (!m.embrulho) m.embrulho = "classico";
    if (!m.recado_livre || !limpo(m.recado)) { m.recado_livre = false; m.recado = RECADO_PADRAO; cartao(); }
    ir("t3");
  });
  $("t2-pular").addEventListener("click", function () { m.embrulho = "classico"; m.recado_livre = false; m.recado = RECADO_PADRAO; salvar(); pintarCaixas(); cartao(); ir("t3"); });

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
  // Prévia no desenho do celular: "No Natal" = tela escura com a contagem; "Agora" = tela clara, toque para abrir.
  function previa() {
    $("previa-de").textContent = limpo(m.de_nome) || "Você";
    $("previa-caixa").className = "caixa-presente pc-caixa cp-" + (m.embrulho || "classico");
    var falta = NATAL - Date.now(), natal = m.quando === "natal" && falta > 0;
    $("previa-tela").classList.toggle("escura", natal);
    $("previa-abre").textContent = natal ? "Abre no Natal" : "Toque para abrir";
    var d = Math.floor(falta / 86400000), h = Math.floor(falta % 86400000 / 3600000);
    $("previa-conta").textContent = natal ? d + (d === 1 ? " dia" : " dias") + " e " + h + (h === 1 ? " hora" : " horas") : "";
  }

  // ---------- no lugar do Pix: cria o link ----------
  function numeroNovo() { // 12 letras/números, como os códigos do servidor
    var A = "23456789ABCDEFGHJKMNPQRSTUVWXYZ", n = "", b = new Uint8Array(1);
    while (n.length < 12) { crypto.getRandomValues(b); if (b[0] < 248) n += A[b[0] % 31]; }
    return n;
  }
  var criando = false;
  function fim() { // registra só o número do presente: os nomes não vão
    if (criando) return; criando = true;
    var bt = $("t4-ok"); bt.disabled = true; bt.textContent = "Preparando..."; $("t4-erro").className = "erro";
    if (!m.numero) m.numero = numeroNovo(); // o mesmo número se tocar de novo: nunca gasta dois
    m.quando = "agora"; salvar();
    function volta() { criando = false; bt.disabled = false; bt.textContent = "Continuar"; }
    pedir("/dar", { p: m.numero }).then(function (d) {
      volta();
      if (d && d.ok) {
        if (convite) restam(d.dar);
        try { var l = JSON.parse(localStorage.getItem(MEUS) || "[]"); if (l.indexOf(m.numero) < 0) l.unshift(m.numero); localStorage.setItem(MEUS, JSON.stringify(l.slice(0, 900))); } catch (e) {}
        m.pronto = true; salvar(); return ir("t8");
      }
      var erro = d && d.erro;
      if (erro === "prazo" || erro === "esgotado" || erro === "ja_deu") { if (erro === "ja_deu") restam(0); return acabou(erro); }
      throw 0;
    }).catch(function () { volta(); $("t4-erro").textContent = "Não deu certo agora. Confira a internet e toque de novo."; $("t4-erro").className = "erro ver"; });
  }
  function linkDoPresente() {
    var recado = limpo(m.recado), dados = [limpo(m.de_nome), limpo(m.para_nome), Math.max(0, EMBRULHOS.indexOf(m.embrulho)),
      m.qualidades.slice(0, MAX_Q).map(function (q) { return QUALIDADES.indexOf(q); }), !recado || recado === RECADO_PADRAO ? "" : recado];
    var bytes = new TextEncoder().encode(JSON.stringify(dados)), s = "";
    bytes.forEach(function (x) { s += String.fromCharCode(x); });
    // o "z" no fim mostra que o link chegou inteiro
    return "https://7entidos.com.br/natal/para/" + (teste ? "?teste=" + teste : "") + "#" + token + letra + m.numero + "." + btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") + "z";
  }
  function mostrarPronto() {
    if (convite && limpo(m.de_nome)) try { localStorage.setItem("natalmontar_nome", limpo(m.de_nome)); } catch (e) {} // já vem escrito no próximo
    $("t8-restam").hidden = !convite || restam() < 1; $("t8-restam").textContent = "Você ainda tem 1 presente para dar.";
    $("meu-presente").hidden = !/^https:\/\/7entidos\.com\.br\/natal\//.test(volta); $("meu-presente").href = volta || "#";
    var para = limpo(m.para_nome), de = limpo(m.de_nome);
    var msg = para + ", tenho um presente de Natal pra você 🎁 Agora é a sua vez. Abra hoje, até as 23h59. É só tocar aqui: " + linkDoPresente() + (de ? "\nCom carinho, " + de : "");
    $("whatsapp").href = "https://wa.me/?text=" + encodeURIComponent(msg);
  }
  $("copiar-link").addEventListener("click", function () { copiar(linkDoPresente(), this, "Copiar o link do presente"); });
  function copiar(texto, botao, rotulo) {
    function feito() { botao.textContent = "Copiado!"; setTimeout(function () { botao.textContent = rotulo; }, 2500); }
    function reserva() {
      var t = document.createElement("textarea"); t.value = texto; t.setAttribute("readonly", ""); t.style.position = "fixed"; t.style.opacity = "0";
      document.body.appendChild(t); t.select(); t.setSelectionRange(0, texto.length);
      try { document.execCommand("copy"); } catch (e) {} document.body.removeChild(t); feito();
    }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(texto).then(feito, reserva); else reserva();
  }
  $("t4-ok").addEventListener("click", fim);
  $("t4-pular").addEventListener("click", fim);

  // Voltar e recomeçar
  document.querySelectorAll("[data-volta]").forEach(function (b) { b.addEventListener("click", function () { ir(b.dataset.volta); }); });
  $("recomecar").addEventListener("click", function () {
    try { localStorage.removeItem(GUARDA); } catch (e) {}
    location.reload();
  });

  function limpo(t) { return String(t || "").replace(/\s+/g, " ").trim(); }

  // ---------- só abre com o endereço completo, no prazo e com presente sobrando ----------
  function aviso(titulo, texto, denovo) { $("t0-titulo").textContent = titulo; $("t0-texto").textContent = texto; $("t0-denovo").hidden = !denovo; ir("t0"); }
  function acabou(erro) {
    if (erro === "prazo") return aviso("O prazo terminou", "Os presentes podiam ser abertos até 24/12, às 23h59.");
    if (erro === "ja_deu") return aviso("Você já deu os seus 2 presentes", "Obrigado por passar o carinho adiante.");
    aviso("Os presentes acabaram", "Todos os presentes de hoje já foram abertos.");
  }
  function comecar() {
    if (bruto.length < (convite ? 13 : 25)) return aviso("Endereço incompleto", "Confira se o link chegou inteiro e toque nele de novo.");
    var novo = ""; try { novo = localStorage.getItem("natalmontar_novo"); localStorage.removeItem("natalmontar_novo"); } catch (e) {}
    if (convite && novo && m.pronto && m.enviado && restam() > 0) { localStorage.removeItem(GUARDA); return location.reload(); } // o anterior já foi enviado: começa outro
    if (convite && !celular().codigo) return aviso("Primeiro, abra o seu presente", "Abra a caixa que você recebeu. Depois, você pode dar presentes também.");
    if (m.pronto) return ir("t8"); // já montado: mostra o link de novo
    pedir("", {}).then(function (d) {
        if (!d || !d.ok) return aviso("Endereço incompleto", "Confira se o link chegou inteiro e toque nele de novo.");
        if (d.situacao !== "aberto") return acabou(d.situacao);
        if (convite) { restam(d.dar); if (!d.dar) return acabou("ja_deu"); }
        else if (!d.monta) return aviso("Endereço incompleto", "Confira se o link chegou inteiro e toque nele de novo.");
        if (!m.de_nome) { m.de_nome = convite ? meuNome : String(d.de || "").replace(/^d[aoe] /, ""); $("de_nome").value = m.de_nome; }
        ir(TELAS.indexOf(m.tela) > 0 ? m.tela : "t1");
      })
      .catch(function () { aviso("Sem internet agora", "Confira a internet e toque no botão.", true); });
  }
  function enviado() { m.enviado = true; salvar(); }
  $("whatsapp").addEventListener("click", enviado); $("copiar-link").addEventListener("click", enviado);
  $("t0-denovo").addEventListener("click", comecar);
  comecar();
  addEventListener("hashchange", function () { location.reload(); }); // outro link aberto na mesma aba
})();
