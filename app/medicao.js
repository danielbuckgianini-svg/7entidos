/* 7entidos · medição de uso do app (Google Analytics 4)
   - Só envia algo se a pessoa tocou em "OK" no aviso de estatísticas (o gtag só existe depois disso).
   - Não envia nome, respostas escritas nem nada pessoal: só QUE tela/jogo foi usado e QUANTAS vezes.
   - Contagem de uso por dia fica no celular (localStorage "7e_uso") e vai junto como número.
   - Na prévia (PREVIA) não envia nada, para não misturar testes com usuários reais. */
(function () {
  /* 10/12 · Bloco F do Vicente, item 1 (medir onde as pessoas param): na prévia nada vai para o Google;
     os eventos ficam só no celular ("7e_medicao_previa", os últimos 80) para o teste. */
  var NA_PREVIA = (typeof TESTE_PREVIA!=="undefined"&&TESTE_PREVIA) || (typeof RECARGA_TESTE!=="undefined"&&RECARGA_TESTE);   /* 11/12: o código de teste da Recarga também não envia */   /* 10/12 noite: só o link da prévia deixa de enviar */
  /* Liga as medições novas (fases 3 a 7, porta e "saiu do app") no oficial: só com Vicente ok + Bento ok + Samuel ok.
     12/12 · Sala 33 B (pedido do Daniel 15h53, "dados primeiro"): ligado no oficial. Só medição: nada muda na tela. */
  var MEDIR_FASES = true;

  var plataforma = (document.referrer || "").indexOf("android-app://") === 0 ? "app_android"
    : (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone ? "atalho_tela_inicio"
    : "navegador";

  function hoje() { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }

  /* uso: { dia, aberturas_hoje, dias: n de dias diferentes em que abriu, primeiro } */
  var uso = {};
  try { uso = JSON.parse(localStorage.getItem("7e_uso") || "{}") || {}; } catch (e) {}
  if (uso.dia !== hoje()) { uso.dia = hoje(); uso.aberturas_hoje = 0; uso.dias = (uso.dias || 0) + 1; uso.acoes_hoje = 0; }
  if (!uso.primeiro) uso.primeiro = hoje();
  uso.aberturas_hoje++;
  function salva() { try { localStorage.setItem("7e_uso", JSON.stringify(uso)); } catch (e) {} }
  salva();

  /* 12/12 · teste A x B da campanha da Duda (teste-recarga-duda-1212): a etiqueta do link (utm_campaign, ex.: duda_30-45_A / duda_30-45_B)
     fica guardada no celular na chegada e vai junto em todo evento, como "link". Só a etiqueta: nada da pessoa. */
  var link = "";
  try { var q = new URLSearchParams(location.search), uc = q.get("utm_campaign");
    if (uc && /^[A-Za-z0-9_-]{1,40}$/.test(uc)) localStorage.setItem("7e_link", uc);
    link = localStorage.getItem("7e_link") || "";
    if (localStorage.getItem("7e_oferta_depois")) link = (link || "sem_etiqueta") + "|oferta_depois"; } catch (e) {}
  /* 14/12 · ordem-sala33-etiqueta-origem-no-app-0912: as 3 etiquetas de origem (guardadas pelo app ou pela /baixar em "7e_origem")
     vão em todo evento, inclusive início e fim de cada fase. Sem etiqueta = (direto). */
  var origem = { utm_source: "(direto)", utm_medium: "(direto)", utm_campaign: "(direto)" };
  try { var og = JSON.parse(localStorage.getItem("7e_origem") || "null");
    if (og && (og.s || og.c)) origem = { utm_source: og.s || "(direto)", utm_medium: og.m || "(direto)", utm_campaign: og.c || "(direto)" };
    else if (uc) origem.utm_campaign = String(uc).slice(0, 60); } catch (e) {}

  /* 14/12 · Sala 33 B (Daniel 12h13: "o Caio e a etiqueta no app, isso para mim é prioridade"; PRIORIDADE_CAIO_ETIQUETA_1412_1217):
     CONTAGEM ANÔNIMA, sem depender do aviso de cookies. Os marcos da jornada vão também para a planilha App·Passos
     (o mesmo caminho do "app_abriu", que já não depende do aviso). Vai SÓ: o nome do evento, a fase, a etiqueta de origem,
     a plataforma e a versão. NÃO vai código da pessoa, nome, resposta, IP nem cookie. Telas e jogos soltos não vão
     (só os marcos abaixo), para a planilha não encher. Na prévia e no código de teste da Recarga não envia nada. */
  var ANON = { app_aberto: 1, fase1_iniciada: 1, fase1_concluida: 1, fase2_iniciada: 1, fase2_concluida: 1,
    fase3_iniciada: 1, fase3_concluida: 1, fase4_iniciada: 1, fase4_concluida: 1, fase5_iniciada: 1, fase5_concluida: 1,
    fase6_iniciada: 1, fase6_concluida: 1, fase7_iniciada: 1, f7_primeira_surpresa: 1, porta_vista: 1, tocou_pagar: 1,
    voltou_d1: 1, voltou_d7: 1, compartilhar_aberto: 1, convite_aberto: 1,
    saiu_do_app: 1 };   /* 17/12 · conserto da contagem: "saiu do app" também vai para a App·Passos, só com o nome da última tela */
  /* o link do vídeo de apresentação já conta sozinho, sem cookies (video-abertura.js → App·Passos "video_apresentacao_<acao>"): não entra aqui, para não contar 2 vezes */
  function anon(nome, extra) {
    if (!ANON[nome] || NA_PREVIA) return;
    try {
      if (typeof registraPassoApp !== "function") return;
      var d = { contagem: "anonima", plataforma: plataforma };
      ["fase", "origem", "plano", "acao", "onde"].forEach(function (k) { if (extra && extra[k] != null) d[k] = String(extra[k]).slice(0, 40); });
      registraPassoApp("anon_" + nome, d);
    } catch (e) {}
  }
  window.anon7 = anon;

  function ev(nome, extra) {
    anon(nome, extra);
    if (link) { extra = extra || {}; if (extra.link == null) extra.link = link; }
    extra = extra || {}; for (var ko in origem) if (extra[ko] == null) extra[ko] = origem[ko];
    if (NA_PREVIA) { try { var l = JSON.parse(localStorage.getItem("7e_medicao_previa") || "[]"); var q = { e: nome, t: Date.now() };
      if (extra) for (var k2 in extra) q[k2] = extra[k2]; l.push(q); localStorage.setItem("7e_medicao_previa", JSON.stringify(l.slice(-80))); } catch (e) {} return; }
    try {
      if (!window.gtag || window["ga-disable-G-0GPWW3EZZF"]) return;
      var p = { plataforma: plataforma, abertura_no_dia: uso.aberturas_hoje, dias_de_uso: uso.dias };
      if (extra) for (var k in extra) p[k] = extra[k];
      window.gtag("event", nome, p);
    } catch (e) {}
  }
  window.MED_EV = ev;   /* 14/12 · contagem do link do vídeo de apresentação (video-abertura.js) */
  /* conta "ações" (jogos, fases) do dia: é esse número que vai mostrar onde colocar o limite do plano grátis */
  function acao(nome, extra) {
    uso.acoes_hoje = (uso.acoes_hoje || 0) + 1; salva();
    var p = { acao_no_dia: uso.acoes_hoje };
    if (extra) for (var k in extra) p[k] = extra[k];
    ev(nome, p);
  }
  window.ev7 = ev;

  /* envolve funções do app sem mudar o comportamento delas */
  function antes(nome, fn) {
    var o = window[nome];
    if (typeof o !== "function") return;
    window[nome] = function () { try { fn.apply(this, arguments); } catch (e) {} return o.apply(this, arguments); };
  }
  function sentido(p) { try { return p && p.i != null && typeof SENT !== "undefined" ? SENT[p.i].id : undefined; } catch (e) { return undefined; } }

  /* abriu o app: espera o aviso de estatísticas (gtag) por até 60 s */
  var t0 = Date.now();
  anon("app_aberto");
  /* 14/12 · contagem anônima: voltou no dia seguinte ao 1º dia (d1) e voltou 7 dias ou mais depois (d7). Calculado no celular, 1 vez cada. */
  try { var pr = String(uso.primeiro || "").split("-").map(Number), hj = hoje().split("-").map(Number);
    var dif = Math.round((new Date(hj[0], hj[1] - 1, hj[2]) - new Date(pr[0], pr[1] - 1, pr[2])) / 864e5);
    if (dif === 1 && !uso.voltou_d1) { uso.voltou_d1 = 1; salva(); anon("voltou_d1"); }
    if (dif >= 7 && !uso.voltou_d7) { uso.voltou_d7 = 1; salva(); anon("voltou_d7"); } } catch (e) {}
  (function abriu() {
    if (window.gtag) { try { if (window.gtag && !window["ga-disable-G-0GPWW3EZZF"]) { var pq = { plataforma: plataforma, abertura_no_dia: uso.aberturas_hoje, dias_de_uso: uso.dias };
      if (link) pq.link = link; for (var ko in origem) pq[ko] = origem[ko]; window.gtag("event", "app_aberto", pq); } } catch (e) {} return; }   /* 14/12: o app_aberto anônimo já foi contado acima; aqui só o GA */
    if (Date.now() - t0 < 60000) setTimeout(abriu, 1000);
  })();

  /* 03/12 · Sala 33, Bloco 6: quem chega pelo teste de 30 s do site (?inicio=site) entra direto na Fase 1, sem passar
     por "Entrar". Conta UMA vez "fase1_vinda_do_site", só com o nome do evento (nada da pessoa), e só depois do "OK". */
  var doSite = false; try { doSite = typeof DO_SITE !== "undefined" && DO_SITE && !voltou; } catch (e) {}
  if (doSite) { var t1 = Date.now(); (function fase1Site() {
    if (window.gtag && !window["ga-disable-G-0GPWW3EZZF"]) { try { window.gtag("event", "fase1_vinda_do_site"); } catch (e) {} return; }
    if (Date.now() - t1 < 60000) setTimeout(fase1Site, 1000);
  })(); }

  /* telas: uma vez por tela por sessão, para montar o funil (onde as pessoas param) */
  var vistas = {};
  antes("desenha", function () {
    var p = typeof R !== "undefined" ? R[pos] : null; if (!p) return;
    var chave = p.t + "_" + pos;
    if (vistas[chave]) return; vistas[chave] = 1;
    ev("tela_app", { tela: p.t, passo: pos, sentido: sentido(p) });
  });

  antes("entrar", function () { acao("fase1_iniciada"); });
  antes("fim1", function () { ev("fase1_concluida"); });
  antes("comecar2", function () { acao("fase2_iniciada"); });
  antes("jogo", function (p) { acao("jogo_iniciado", { sentido: sentido(p) }); });
  antes("jogarDeNovo", function () { var p = R[pos]; acao("jogo_repetido", { sentido: sentido(p) }); });
  antes("f3Abre", function () { acao("fase3_aberta"); });
  antes("abreFlow", function () { ev("abriu_flow"); });
  antes("recomecar", function () { ev("recomecou_app"); });

  /* 12/12 · Sala 33 B, "dados primeiro" (Daniel 15h53): o funil até a Recarga. Só medição, nada muda na tela.
     - "fase2_concluida": uma vez por celular, quando ela chega ao fim da Fase 2 (a tela da porta da Fase 3)
     - "tocou_pagar": toque no botão de comprar/assinar da tela da Recarga (antes de ir ao Google Play ou ao Pix)
     "terminou F1" já existe ("fase1_concluida"); "viu a Recarga" já existe ("planos_aberta") e ganha "porta_vista";
     "saiu sem terminar" é o "saiu_do_app" (com a última tela vista). */
  window.addEventListener("load", function () { setTimeout(function () {
    antes("trava3", function () {
      try { if (localStorage.getItem("7e_med_f2") === "1") return; localStorage.setItem("7e_med_f2", "1"); } catch (e) {}
      ev("fase2_concluida");
    });
  }, 0); });
  /* 12/12 18h · JORNADA INTEIRA (Daniel 18h02, sala33b-correcoes-1212 JORNADA_INTEIRA_1804): só ACRESCENTA eventos, 1 vez por celular.
     - fase3_iniciada a fase7_iniciada: quando ela começa a fase de verdade (o app já guarda isso em "7e_liberacao_comecou")
     - fase3_concluida a fase6_concluida: quando ela termina a fase (o app já guarda a hora em "7e_liberacao")
     - f7_primeira_surpresa: quando ela abre a 1ª surpresa da Fase 7 ("7e_f7e")
     (fase1_iniciada, fase1_concluida, fase2_iniciada e fase2_concluida já existem.) Cada um leva "link" e "fase". Nada muda na tela. */
  var KJ = "7e_med_jornada";
  function jornadaVer() {
    try {
      var feito = JSON.parse(localStorage.getItem(KJ) || "{}") || {}, mudou = false;
      function manda(nome, fase) { if (feito[nome]) return; feito[nome] = 1; mudou = true; ev(nome, { fase: fase, transport_type: "beacon" }); }
      var com = JSON.parse(localStorage.getItem("7e_liberacao_comecou") || "{}") || {};
      var lib = JSON.parse(localStorage.getItem("7e_liberacao") || "{}") || {}, fim = lib.fim || {};
      for (var n = 3; n <= 7; n++) { if (com[n] != null || fim[n] != null) manda("fase" + n + "_iniciada", n); }
      for (var m = 3; m <= 6; m++) { if (fim[m] != null) manda("fase" + m + "_concluida", m); }
      var f7 = JSON.parse(localStorage.getItem("7e_f7e") || "{}") || {}, dias = f7.dias || {};
      for (var d in dias) { if (dias[d] && dias[d].abertas >= 1) { manda("f7_primeira_surpresa", 7); break; } }
      if (mudou) localStorage.setItem(KJ, JSON.stringify(feito));
    } catch (e) {}
  }
  window.addEventListener("load", function () { setTimeout(function () {
    jornadaVer();
    var m0 = window.mostra;
    if (typeof m0 === "function" && !m0._medJ) { window.mostra = function () { var r = m0.apply(this, arguments); setTimeout(jornadaVer, 300); return r; }; window.mostra._medJ = 1; }
  }, 0); });
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") jornadaVer(); });

  /* 14/12 · contagem anônima: abriu o cartão de compartilhar / o convite */
  window.addEventListener("load", function () { setTimeout(function () {
    antes("cartaoMostra", function () { anon("compartilhar_aberto"); });
    antes("convidaAlguem", function () { anon("convite_aberto"); });
  }, 0); });

  document.addEventListener("click", function (e) {
    try {
      var b = e.target && e.target.closest && e.target.closest("#pl-tela [data-acao=compra]"); if (!b || b.disabled) return;
      var c = b.closest(".pl-c"); var qual = c ? (c.classList.contains("pl-recarga") ? "recarga" : c.dataset.p || "") : "";
      ev("tocou_pagar", { plano: qual, transport_type: "beacon" });
    } catch (x) {}
  }, true);

  /* 10/12 · Bloco F, item 1: onde as pessoas param. Só o nome da tela e o número da fase (nada da pessoa).
     - "fase_aberta" (fase 3 a 7, e se já estava liberada ou bateu na porta)
     - "porta_vista" (a tela da Recarga abriu, e de onde)
     - "saiu_do_app" (uma vez por visita: a última tela vista antes de sair) */
  if (MEDIR_FASES) {
    var ultima = "abertura";
    var antesDesenha = function () { var p = typeof R !== "undefined" ? R[pos] : null; if (p) ultima = "f12_" + p.t + "_" + pos; };
    antes("desenha", antesDesenha);
    function liga() {
      var o = window.jfAbre;
      if (typeof o === "function" && !o._med) { window.jfAbre = function (n) {
        try { var lib = window.LIB && LIB.aberta ? !!LIB.aberta(n) : null; ultima = "fase" + n + (lib === false ? "_porta" : "");
          ev("fase_aberta", { fase: n, liberada: lib }); } catch (e) {}
        return o.apply(this, arguments); }; window.jfAbre._med = 1; }
      var P = window.PLANOS;
      if (P && typeof P.abre === "function" && !P.abre._med) { var pa = P.abre; P.abre = function (origem) {
        var r = pa.apply(this, arguments);
        /* 12/12: só conta quando a tela da Recarga aparece de verdade (no link B e para quem já tem plano ela não abre) */
        try { Promise.resolve(r).then(function (ok) { if (ok === false) return; ultima = "porta_" + origem; ev("porta_vista", { origem: String(origem) }); }); } catch (e) {}
        return r; }; P.abre._med = 1; }
    }
    window.addEventListener("load", function () { setTimeout(liga, 0); });
    var saiu = false;
    function sai() { if (saiu) return; saiu = true;
      var t = document.getElementById("xde7"); var topo = t && !t.hidden ? (t.innerText || "").replace(/\s+/g, " ").trim().slice(0, 40) : "";
      ev("saiu_do_app", { onde: ultima, topo: topo, transport_type: "beacon" }); }
    document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") sai(); else saiu = false; });
    window.addEventListener("pagehide", sai);
    window._medUltima = function () { return ultima; };
  }
})();
