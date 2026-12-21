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
  var mede = function (nome, extra) { try { window.presenteMede && window.presenteMede(nome, extra); } catch (e) {} };   // 02/12: funil (só depois do "OK")

  var m = ler() || { tela: "t1", para: "", de_nome: "", para_nome: "", embrulho: "", recado: RECADO_PADRAO, qualidades: [], quando: "", inicio: Date.now() };
  function ler() { try { return JSON.parse(localStorage.getItem(GUARDA) || "null"); } catch (e) { return null; } }
  function salvar() { try { localStorage.setItem(GUARDA, JSON.stringify(m)); } catch (e) {} }

  function ir(tela) {
    // Com um Pix gerado e ainda valendo, a montagem fica travada (não dá para mudar o que já vai ser pago).
    if (m.pago) tela = "t8";
    else if (m.pix && ["t1", "t2", "t3", "t4", "t5"].indexOf(tela) >= 0) tela = Date.now() < m.pix.vence ? "t6" : "t7";
    m.tela = tela; salvar();
    if (tela === "t5") { mostrarPreco(); mede("presente_viu_preco"); }
    if (tela === "t6") mostrarPix();
    try { if (window.seloRaPara && (tela === "t5" || tela === "t6")) window.seloRaPara(tela === "t6" ? "selo-t6" : "selo-t5"); } catch (e) {}   // 02/12: o selo do Reclame Aqui vai junto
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
  function fim() { if (!m.quando) m.quando = "agora"; m.fim_montagem = Date.now(); mede("presente_montou", { relacao: m.para, quando: m.quando }); ir("t5"); }
  $("t4-pular").addEventListener("click", function () { m.quando = "agora"; }, true); // pular = chega agora

  // ---------- Bloco 3: pagamento no Pix ----------
  var timerConferir = null, timerRelogio = null, conferindo = false;
  function mostrarPreco() {
    fetch(SERVIDOR + "/presente/preco", { cache: "no-store" }).then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d || !d.ok || !d.texto) return;
        m.preco_texto = d.texto.replace(/,00$/, ""); salvar(); // "R$ 34,90" (o valor vem do PRECO_PRESENTE)
        document.querySelectorAll(".preco-valor").forEach(function (el) { el.textContent = m.preco_texto; });
      }).catch(function () {});
  }
  function novaCompra() {
    var a = new Uint8Array(16); (window.crypto || window.msCrypto).getRandomValues(a);
    return Array.prototype.map.call(a, function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
  }
  /* 02/12 · teste de ponta a ponta de R$ 1,00: só com o código de revisão no fim do link (#teste=XXXX-XXXX).
     O servidor confere o código; sem ele (ou com outro), vale o preço normal. O "#" não vai para nenhum relatório de visita. */
  function codigoTeste() { var m2 = /(?:^#|&)teste=([A-Za-z0-9-]{4,20})/.exec(location.hash || ""); return m2 ? m2[1] : undefined; }
  /* 04/12 · e-mail de quem paga, digitado 2 vezes. Fica só na memória da página (não vai para o salvar()). */
  var emailPagador = "";
  function emailOk(v) { v = String(v || "").trim(); return v.length <= 120 && /^[^\s@<>(),;:"]+@[^\s@<>(),;:"]+\.[a-zA-Z]{2,}$/.test(v); }
  function confereEmail(mostrar) {
    var a = $("email1").value.trim(), b = $("email2").value.trim(), msg = "";
    if (mostrar && a && !emailOk(a)) msg = "Confira o e-mail: parece que falta alguma parte (por exemplo, @gmail.com).";
    else if (mostrar && b && a.toLowerCase() !== b.toLowerCase()) msg = "Os dois e-mails estão diferentes. Confira e digite de novo.";
    $("email-aviso").textContent = msg;
    var ok = emailOk(a) && a.toLowerCase() === b.toLowerCase();
    $("pagar").disabled = !ok; emailPagador = ok ? a : ""; return ok;
  }
  ["email1", "email2"].forEach(function (id) {
    $(id).addEventListener("input", function () { confereEmail(false); });
    $(id).addEventListener("blur", function () { confereEmail(true); });
  });
  function gerarPix(botao, erroId) {
    if (!m.compra) { m.compra = novaCompra(); salvar(); } // um número por montagem: clique duplo nunca cobra duas vezes
    var rotulo = botao.textContent; botao.disabled = true; botao.textContent = "Gerando o Pix...";
    $(erroId).className = "erro";
    fetch(SERVIDOR + "/natal/criar", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ compra: m.compra, montagem: window.presenteMontado(), teste: codigoTeste(), email: emailPagador || undefined }) })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        botao.disabled = false; botao.textContent = rotulo;
        if (d && d.ok && d.ja_pago) { m.token = d.token; m.pago = true; salvar(); medePago(); return ir("t8"); }
        if (!d || !d.ok || !d.pix_copia_e_cola) throw new Error((d && d.erro) || "sem_pix");
        m.token = d.token;
        if (d.codigo_presente) m.codigo_presente = d.codigo_presente;
        m.pix = { codigo: d.codigo, copia: d.pix_copia_e_cola, imagem: d.qr_code_imagem || "", vence: Date.parse(d.expira_em), valor: d.valor || "" };
        salvar(); mede("presente_gerou_pix", { valor: valorNumero(m.pix.valor), currency: "BRL" }); ir("t6");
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
      .then(function (d) { conferindo = false; if (d && d.ok && d.pago) { guardarNatal(d.natal); return pago(); } seguir(ultima, depois); })
      .catch(function () { conferindo = false; seguir(ultima, depois); });
  }
  function seguir(ultima, depois) {
    if (depois) return depois();
    if (ultima || Date.now() >= m.pix.vence) { pararPix(); return ir("t7"); }
    if (m.tela === "t6") timerConferir = setTimeout(conferir, 4000);
  }
  function guardarNatal(n) {
    if (!n) return;
    if (n.codigo_presente) m.codigo_presente = n.codigo_presente;
    if (n.meu_mes) m.meu_mes = n.meu_mes;
    if (n.pago_em && !m.pago_em) m.pago_em = Date.parse(n.pago_em) || m.pago_em;
    salvar();
  }
  function pago() { pararPix(); m.pago = true; if (!m.pago_em) m.pago_em = Date.now(); salvar(); medePago(); ir("t8"); }
  /* conta o pagamento uma vez só por presente (mesmo que a tela de pronto abra de novo) */
  function medePago() { if (m.medido_pago) return; m.medido_pago = true; salvar(); mede("presente_pagou", { valor: valorNumero(m.pix && m.pix.valor), currency: "BRL", relacao: m.para }); }
  function valorNumero(v) { var n = parseFloat(String(v || "").replace(/[^0-9,]/g, "").replace(",", ".")); return isNaN(n) ? undefined : n; }

  // ---------- Bloco 4: enviar pelo WhatsApp e comprovante ----------
  var MEUS = "presente7_natal_meus"; // lista dos presentes que ESTE celular deu (só aqui, para reabrir o link)
  function linkDoPresente() { return "https://7entidos.com.br/p/#" + m.token; }
  function lembrarPresente() {
    try {
      var lista = JSON.parse(localStorage.getItem(MEUS) || "[]");
      if (!lista.some(function (x) { return x.token === m.token; })) {
        lista.unshift({ token: m.token, para_nome: limpo(m.para_nome), quando: m.quando || "agora", data: m.pago_em || Date.now(), meu_mes: m.meu_mes || "" });
        localStorage.setItem(MEUS, JSON.stringify(lista.slice(0, 30)));
      }
    } catch (e) {}
  }
  function mostrarPronto() {
    if (!m.token) return;
    lembrarPresente(); atualizarMeuMesNaLista();
    var link = linkDoPresente(), para = limpo(m.para_nome), de = limpo(m.de_nome);
    // Mensagem curta e carinhosa, sem "ele/ela".
    // 21/12 (Daniel/Diego) · o link que vai pelo WhatsApp leva a etiqueta do presente; o código continua depois do #
    var linkZap = "https://7entidos.com.br/p/?utm_source=whatsapp&utm_medium=presente&utm_campaign=natal_presente#" + m.token;
    var msg = para + ", tenho um presente de Natal pra você 🎁 Agora é a sua vez. É só tocar aqui: " + linkZap + (de ? "\nCom carinho, " + de : "");
    $("whatsapp").href = "https://wa.me/?text=" + encodeURIComponent(msg);
    $("aviso-natal").hidden = m.quando !== "natal";
    $("comp-valor").textContent = valorCheio();
    $("comp-data").textContent = new Date(m.pago_em || Date.now()).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
    $("comp-codigo").textContent = m.codigo_presente || "…";
    $("meu-mes").href = m.meu_mes || "#";
    $("meu-mes").setAttribute("aria-disabled", String(!m.meu_mes));
    // Se a página foi recarregada e ainda falta o código ou o link do mês, pergunta ao servidor de novo.
    if ((!m.meu_mes || !m.codigo_presente) && m.pix && m.pix.codigo && !m.buscou_natal) {
      m.buscou_natal = true;
      fetch(SERVIDOR + "/presente/status?codigo=" + encodeURIComponent(m.pix.codigo), { cache: "no-store" })
        .then(function (r) { return r.json(); })
        .then(function (d) { if (d && d.natal) { guardarNatal(d.natal); m.buscou_natal = false; mostrarPronto(); } })
        .catch(function () { m.buscou_natal = false; });
    }
  }
  function atualizarMeuMesNaLista() { // o link do mês pode chegar depois (quando o servidor confirma)
    if (!m.meu_mes) return;
    try {
      var lista = JSON.parse(localStorage.getItem(MEUS) || "[]");
      lista.forEach(function (x) { if (x.token === m.token) x.meu_mes = m.meu_mes; });
      localStorage.setItem(MEUS, JSON.stringify(lista));
    } catch (e) {}
  }
  function valorCheio() { // "R$ 34,90"
    var v = (m.pix && m.pix.valor) || "";
    return /,\d\d$/.test(v) ? v : (v ? v + ",00" : "");
  }
  $("meu-mes").addEventListener("click", function (e) { if (!m.meu_mes) e.preventDefault(); });

  // "Ver comprovante" (01/12): desenha o comprovante numa imagem e MOSTRA na tela primeiro (nada vai para o servidor).
  // Só depois ela escolhe: "Salvar ou compartilhar" (o Compartilhar do próprio celular) ou, sem ele, "Salvar no aparelho".
  // Nada de download automático. O arquivo se chama sempre "Comprovante-7entidos-presente.png".
  var NOME_COMPROVANTE = "Comprovante-7entidos-presente.png";
  function salvarComprovante() {
    var W = 1080, H = 1350, c = document.createElement("canvas"); c.width = W; c.height = H;
    var x = c.getContext("2d");
    var g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#FFF8EA"); g.addColorStop(1, "#EFE3CC");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.strokeStyle = "#C9962E"; x.lineWidth = 8; x.strokeRect(40, 40, W - 80, H - 80);
    function texto(t, y, fonte, cor) { x.font = fonte; x.fillStyle = cor; x.textAlign = "center"; x.fillText(t, W / 2, y); }
    function linha(rotulo, valor, y) {
      x.textAlign = "left"; x.font = "700 40px Nunito, sans-serif"; x.fillStyle = "#6B4A3F"; x.fillText(rotulo, 120, y);
      x.textAlign = "right"; x.font = "800 42px Nunito, sans-serif"; x.fillStyle = "#3B2414"; x.fillText(valor, W - 120, y);
      x.strokeStyle = "rgba(201,150,46,.35)"; x.lineWidth = 2; x.beginPath(); x.moveTo(120, y + 30); x.lineTo(W - 120, y + 30); x.stroke();
    }
    function desenhar(logo) {
      if (logo) {
        var lw = 560, lh = lw * logo.naturalHeight / logo.naturalWidth;
        x.save(); x.shadowColor = "rgba(74,36,18,.85)"; x.shadowBlur = 3; x.shadowOffsetY = 2; // letras claras do logo legíveis no creme
        x.drawImage(logo, (W - lw) / 2, 90, lw, lh); x.restore();
      }
      texto("Comprovante", 420, "800 76px 'Playfair Display', Georgia, serif", "#4A2412");
      texto("Presente de Natal", 490, "700 44px 'Playfair Display', Georgia, serif", "#B3262F");
      linha("Compra", "2 presentes", 620);
      linha("", "1 mês pra você + 1 mês pra dar", 700);
      linha("Valor", valorCheio(), 800);
      linha("Pagamento", "Pix", 900);
      linha("Data", $("comp-data").textContent, 1000);
      linha("Código", m.codigo_presente || "", 1100);
      texto("Pagamento único. Não renova sozinho.", 1200, "600 34px Nunito, sans-serif", "#6B4A3F");
      texto("Compra feita no site 7entidos.com.br", 1260, "700 34px Nunito, sans-serif", "#1E5A40");
      c.toBlob(function (blob) { if (blob) mostrarComprovante(blob); }, "image/png");
    }
    var fontes = document.fonts && document.fonts.load ? Promise.all([
      document.fonts.load("800 76px 'Playfair Display'"), document.fonts.load("800 42px Nunito")]) : Promise.resolve();
    fontes.catch(function () {}).then(function () {
      var logo = new Image(); logo.onload = function () { desenhar(logo); }; logo.onerror = function () { desenhar(null); };
      logo.src = "/assets/home/logo-7entidos.png";
    });
  }
  function mostrarComprovante(blob) {
    var url = URL.createObjectURL(blob), arquivo = null;
    try { arquivo = new File([blob], NOME_COMPROVANTE, { type: "image/png" }); } catch (e) {}
    var podeCompartilhar = !!(arquivo && navigator.canShare && navigator.share && navigator.canShare({ files: [arquivo] }));
    var v = document.createElement("div"); v.className = "comp-ver"; v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); v.setAttribute("aria-label", "Seu comprovante");
    v.innerHTML = '<div class="comp-caixa"><p class="comp-tit">Seu comprovante</p>' +
      '<img src="' + url + '" alt="Comprovante do Presente de Natal 7entidos, com o resumo da compra, a data e o código">' +
      (podeCompartilhar ? '<button class="continuar" type="button" data-a="compartilhar">Salvar ou compartilhar</button>'
                        : '<button class="continuar" type="button" data-a="salvar">Salvar no aparelho</button>') +
      '<p class="comp-dica">' + (podeCompartilhar ? 'No seu celular, escolha "Salvar imagem" ou envie para quem quiser.' : 'Se preferir, toque e segure na imagem para salvar.') + '</p>' +
      '<button class="secundario" type="button" data-a="fechar">Fechar</button></div>';
    function fechar() { v.remove(); document.body.classList.remove("comp-aberto"); setTimeout(function () { URL.revokeObjectURL(url); }, 1000); $("salvar-comprovante").focus(); }
    v.addEventListener("click", function (e) {
      var a = e.target.closest("[data-a]"); if (!a) { if (e.target === v) fechar(); return; }
      if (a.dataset.a === "fechar") return fechar();
      if (a.dataset.a === "compartilhar") return navigator.share({ files: [arquivo], title: "Comprovante 7entidos" }).catch(function () {});
      if (a.dataset.a === "salvar") { var l = document.createElement("a"); l.href = url; l.download = NOME_COMPROVANTE; document.body.appendChild(l); l.click(); l.remove(); }
    });
    document.addEventListener("keydown", function esc(e) { if (e.key === "Escape" && document.body.contains(v)) { fechar(); document.removeEventListener("keydown", esc); } });
    document.body.appendChild(v); document.body.classList.add("comp-aberto");
    var f = v.querySelector(".continuar"); if (f) f.focus();
  }
  $("salvar-comprovante").addEventListener("click", salvarComprovante);
  $("whatsapp").addEventListener("click", function (e) {
    if (!m.token) { e.preventDefault(); return; }   // sem presente pago ainda, o botão não abre nada
    mede("presente_enviou_whatsapp", { relacao: m.para });
    // Anota no servidor que foi enviado (não guarda nada novo; se falhar, não atrapalha).
    try { fetch(SERVIDOR + "/natal/enviado", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ t: m.token }), keepalive: true }).catch(function () {}); } catch (e) {}
  });
  $("copiar-link").addEventListener("click", function () { copiar(linkDoPresente(), this, "Copiar o link do presente"); });

  $("pagar").addEventListener("click", function () { if (!confereEmail(true)) return; gerarPix(this, "t5-erro"); });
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
