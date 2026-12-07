/* 03/12 · Ponte com o app Android (Firebase Analytics)
   - Só funciona dentro do app da Google Play: a "casca" manda uma mensagem "7e-ponte" com uma porta,
     e por essa porta a página avisa quando a pessoa COMEÇA e TERMINA a Fase 1.
   - Vai SÓ o nome do evento ("fase1_iniciada" / "fase1_concluida" e, desde 05/12, "fase1_tela_N", "compartilhou_resultado",
     "aviso_aceito", "aviso_recusado", "abriu_dia_2"). Nada de nome, respostas,
     sentimentos, e-mail ou texto digitado. Todo o resto continua só no celular (LGPD).
   - Cada evento vai uma vez por celular (marca em localStorage "7e_ponte_enviados").
   - No navegador e no iPhone não acontece nada (a mensagem da casca nunca chega).
   - 07/12: corrigida a "porta" (ver o comentário no ouvinte abaixo). */
(function () {
  var porta = null, fila = [], K = "7e_ponte_enviados";
  function enviados() { try { return JSON.parse(localStorage.getItem(K) || "{}") || {}; } catch (e) { return {}; } }
  function marca(n) { try { var m = enviados(); m[n] = Date.now(); localStorage.setItem(K, JSON.stringify(m)); } catch (e) {} }
  function manda(n) {
    if (enviados()[n]) return;
    if (!porta) { if (fila.indexOf(n) < 0) fila.push(n); return; }
    try { porta.postMessage(n); marca(n); } catch (e) {}
  }
  /* 07/12 (pendência app-eventos-fase1-nao-chegam): o Chrome abre o canal com uma 1ª mensagem VAZIA (data ""), sem origem
     (origin "") e sem janela de origem (source null), trazendo a porta; o "7e-ponte" da casca chega depois, PELA porta.
     Antes a página só aceitava data "7e-ponte" com origin do site, então nunca pegava a porta e nenhum evento saía.
     Agora: aceita a porta que vem do navegador (source null), com data "" ou "7e-ponte"; recusa mensagens de outras janelas. */
  window.addEventListener("message", function (e) {
    if (!e.ports || !e.ports[0]) return;
    if (e.source) return;                                             /* veio de outra janela/iframe: não é a casca */
    if (e.data !== "" && e.data !== "7e-ponte") return;
    if (e.origin && e.origin !== "https://7entidos.com.br") return;
    porta = e.ports[0];
    var f = fila; fila = []; f.forEach(manda);
  });
  function antes(nome, fn) {
    var o = window[nome];
    if (typeof o !== "function") return;
    window[nome] = function () { try { fn(); } catch (e) {} return o.apply(this, arguments); };
  }
  antes("entrar", function () { manda("fase1_iniciada"); manda("fase1_tela_1"); });   /* a 1ª tela (a Brisa) abre direto pelo "Entrar" */
  antes("fim1", function () { manda("fase1_concluida"); });
  /* 05/12 (pedido do Daniel: descobrir onde as pessoas desistem): um evento por tela da Fase 1, na ordem em que aparecem
     (fase1_tela_1 = a primeira tela, …, até o retrato rápido). Só o nome do evento, uma vez por celular.
     Os outros (compartilhou_resultado, aviso_aceito, aviso_recusado, abriu_dia_2) saem de volta-diaria.js por ponteApp.manda. */
  antes("desenha", function () {
    if (typeof R === "undefined" || typeof pos !== "number") return;
    var fim = -1; for (var i = 0; i < R.length; i++) if (R[i].t === "fim1") { fim = i; break; }
    if (fim >= 0 && pos >= 0 && pos <= fim) manda("fase1_tela_" + (pos + 1));
  });
  window.ponteApp = { manda: manda, _estado: function () { return { porta: !!porta, fila: fila.slice(), enviados: enviados() }; } };
})();
