/* 7entidos · medição de uso do app (Google Analytics 4)
   - Só envia algo se a pessoa tocou em "OK" no aviso de estatísticas (o gtag só existe depois disso).
   - Não envia nome, respostas escritas nem nada pessoal: só QUE tela/jogo foi usado e QUANTAS vezes.
   - Contagem de uso por dia fica no celular (localStorage "7e_uso") e vai junto como número.
   - Na prévia (PREVIA) não envia nada, para não misturar testes com usuários reais. */
(function () {
  if (typeof PREVIA !== "undefined" && PREVIA) return;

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

  function ev(nome, extra) {
    try {
      if (!window.gtag || window["ga-disable-G-0GPWW3EZZF"]) return;
      var p = { plataforma: plataforma, abertura_no_dia: uso.aberturas_hoje, dias_de_uso: uso.dias };
      if (extra) for (var k in extra) p[k] = extra[k];
      window.gtag("event", nome, p);
    } catch (e) {}
  }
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
  (function abriu() {
    if (window.gtag) return ev("app_aberto");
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
})();
