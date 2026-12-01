// Presente de Natal · montagem de quem dá (telas 1 a 4).
// Tudo o que a pessoa escolhe fica guardado SÓ neste celular (localStorage), para continuar de onde parou.
// Nada vai para o servidor antes do pagamento (Bloco 3).
(function () {
  var GUARDA = "presente7_natal_montagem";
  // Sem gênero: quem recebe pode ser homem ou mulher.
  var QUALIDADES = ["Força", "Generosidade", "Sabedoria", "Carinho", "Garra", "Alegria", "Coragem", "Paciência", "Bom humor", "Inspiração"];
  var SERVIDOR = "https://7entidos-pagamentos.buck-0ab.workers.dev";
  var MAX_Q = 3, RECADO_PADRAO = "Feliz Natal! Agora é a sua vez.";
  var NATAL = Date.parse("2026-12-25T00:00:00-03:00");
  var TELAS = ["t1", "t2", "t3", "t4", "t5", "t6", "t7", "t8"];
  var $ = function (id) { return document.getElementById(id); };

  var m = ler() || { tela: "t1", para: "", de_nome: "", para_nome: "", embrulho: "", recado: RECADO_PADRAO, qualidades: [], quando: "", inicio: Date.now() };
  function ler() { try { return JSON.parse(localStorage.getItem(GUARDA) || "null"); } catch (e) { return null; } }
  function salvar() { try { localStorage.setItem(GUARDA, JSON.stringify(m)); } catch (e) {} }

  function ir(tela) {
    // Com um Pix gerado e ainda valendo, a montagem fica travada (não dá para mudar o que já vai ser pago).
    if (m.pago) tela = "t8";
    else if (m.pix && ["t1", "t2", "t3", "t4", "t5"].indexOf(tela) >= 0) tela = Date.now() < m.pix.vence ? "t6" : "t7";
    m.tela = tela; salvar();
    if (tela === "t5") mostrarPreco();
    if (tela === "t6") mostrarPix();
    if (tela === "t8") mostrarPronto();
    TELAS.forEach(function (t) { $(t).hidden = t !== tela; });
    $("recomecar").hidden = (tela === "t1" && !m.de_nome && !m.para) || tela === "t6"; // com Pix na tela, não dá para recomeçar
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
    if (!erro) ir("t2");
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
  function fim() { if (!m.quando) m.quando = "agora"; m.fim_montagem = Date.now(); ir("t5"); }
  $("t4-pular").addEventListener("click", function () { m.quando = "agora"; }, true); // pular = chega agora

  // ---------- Bloco 3: pagamento no Pix ----------
  var timerConferir = null, timerRelogio = null, conferindo = false;
  function mostrarPreco() {
    fetch(SERVIDOR + "/presente/preco", { cache: "no-store" }).then(function (r) { return r.json(); })
      .then(function (d) { if (d && d.ok && d.texto) { $("preco-valor").textContent = d.texto; $("preco").hidden = false; } }).catch(function () {});
  }
  function novaCompra() {
    var a = new Uint8Array(16); (window.crypto || window.msCrypto).getRandomValues(a);
    return Array.prototype.map.call(a, function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
  }
  function gerarPix(botao, erroId) {
    if (!m.compra) { m.compra = novaCompra(); salvar(); } // um número por montagem: clique duplo nunca cobra duas vezes
    var rotulo = botao.textContent; botao.disabled = true; botao.textContent = "Gerando o Pix...";
    $(erroId).className = "erro";
    fetch(SERVIDOR + "/natal/criar", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ compra: m.compra, montagem: window.presenteMontado() }) })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        botao.disabled = false; botao.textContent = rotulo;
        if (d && d.ok && d.ja_pago) { m.token = d.token; m.pago = true; salvar(); return ir("t8"); }
        if (!d || !d.ok || !d.pix_copia_e_cola) throw new Error((d && d.erro) || "sem_pix");
        m.token = d.token;
        m.pix = { codigo: d.codigo, copia: d.pix_copia_e_cola, imagem: d.qr_code_imagem || "", vence: Date.parse(d.expira_em), valor: d.valor || "" };
        salvar(); ir("t6");
      })
      .catch(function () {
        botao.disabled = false; botao.textContent = rotulo;
        $(erroId).textContent = "Não deu certo agora. Espere um minuto e toque de novo."; $(erroId).className = "erro ver";
      });
  }
  function mostrarPix() {
    $("pix-valor").textContent = m.pix.valor;
    if (m.pix.imagem) { $("qr").src = "data:image/png;base64," + m.pix.imagem; $("qr-caixa").hidden = false; } else $("qr-caixa").hidden = true;
    $("pix-texto").value = m.pix.copia;
    pararPix(); relogio(); timerRelogio = setInterval(relogio, 1000); conferir();
  }
  function pararPix() { clearTimeout(timerConferir); clearInterval(timerRelogio); }
  function relogio() {
    var falta = Math.max(0, Math.floor((m.pix.vence - Date.now()) / 1000));
    var mm = Math.floor(falta / 60), ss = falta % 60;
    $("relogio").textContent = "Este Pix vence em " + mm + ":" + (ss < 10 ? "0" : "") + ss;
    if (falta <= 0) conferir(true);
  }
  // Pergunta ao servidor "já foi pago?". Só o servidor diz "pago" (depois de conferir no Mercado Pago).
  function conferir(ultima, depois) {
    if (!m.pix || conferindo) return;
    conferindo = true; clearTimeout(timerConferir);
    fetch(SERVIDOR + "/presente/status?codigo=" + encodeURIComponent(m.pix.codigo), { cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (d) { conferindo = false; if (d && d.ok && d.pago) return pago(); seguir(ultima, depois); })
      .catch(function () { conferindo = false; seguir(ultima, depois); });
  }
  function seguir(ultima, depois) {
    if (depois) return depois();
    if (ultima || Date.now() >= m.pix.vence) { pararPix(); return ir("t7"); }
    if (m.tela === "t6") timerConferir = setTimeout(conferir, 4000);
  }
  function pago() { pararPix(); m.pago = true; if (!m.pago_em) m.pago_em = Date.now(); salvar(); ir("t8"); }

  // ---------- Bloco 4: enviar pelo WhatsApp e comprovante ----------
  var MEUS = "presente7_natal_meus"; // lista dos presentes que ESTE celular deu (só aqui, para reabrir o link)
  function linkDoPresente() { return "https://7entidos.com.br/p/#" + m.token; }
  function lembrarPresente() {
    try {
      var lista = JSON.parse(localStorage.getItem(MEUS) || "[]");
      if (!lista.some(function (x) { return x.token === m.token; })) {
        lista.unshift({ token: m.token, para_nome: limpo(m.para_nome), quando: m.quando || "agora", data: m.pago_em || Date.now() });
        localStorage.setItem(MEUS, JSON.stringify(lista.slice(0, 30)));
      }
    } catch (e) {}
  }
  function mostrarPronto() {
    if (!m.token) return;
    lembrarPresente();
    var link = linkDoPresente();
    var msg = limpo(m.para_nome) + ", tenho um presente de Natal pra você 🎁 Agora é a sua vez. Toca aqui: " + link;
    $("whatsapp").href = "https://wa.me/?text=" + encodeURIComponent(msg);
    $("aviso-natal").hidden = m.quando !== "natal";
    $("comp-para").textContent = limpo(m.para_nome);
    $("comp-valor").textContent = (m.pix && m.pix.valor) || "";
    $("comp-data").textContent = new Date(m.pago_em || Date.now()).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
    $("comp-quando").textContent = m.quando === "natal" ? "No dia 25 de dezembro" : "Na hora em que a pessoa tocar no link";
    $("comp-link").textContent = link;
  }
  $("whatsapp").addEventListener("click", function () {
    // Anota no servidor que foi enviado (não guarda nada novo; se falhar, não atrapalha).
    try { fetch(SERVIDOR + "/natal/enviado", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ t: m.token }), keepalive: true }).catch(function () {}); } catch (e) {}
  });
  $("copiar-link").addEventListener("click", function () { copiar(linkDoPresente(), this, "Copiar o link do presente"); });

  $("pagar").addEventListener("click", function () { gerarPix(this, "t5-erro"); });
  $("novo-pix").addEventListener("click", function () { gerarPix(this, "t7-erro"); });
  $("ja-paguei").addEventListener("click", function () {
    var b = this; b.textContent = "Conferindo...";
    conferir(false, function () { b.textContent = "Ainda não chegou. Tente em 1 minuto"; });
  });
  $("copiar-pix").addEventListener("click", function () { copiar(m.pix.copia, this, "Copiar código"); });
  document.addEventListener("visibilitychange", function () { if (!document.hidden && m.pix && m.tela === "t6") conferir(); });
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

  // Para o Bloco 3 usar: o que foi montado, já pronto para mandar ao servidor
  window.presenteMontado = function () {
    return { para: m.para, de_nome: limpo(m.de_nome), para_nome: limpo(m.para_nome), embrulho: m.embrulho || "classico",
      recado: limpo(m.recado) || RECADO_PADRAO, qualidades: m.qualidades.slice(0, MAX_Q), quando: m.quando || "agora" };
  };

  ir(TELAS.indexOf(m.tela) >= 0 ? m.tela : "t1");
})();
