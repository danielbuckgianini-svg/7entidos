/* =====================================================================
   7entidos · TRILHAS DAS FASES (02/12)
   1. Cada fase tem a sua trilha (trilha-fase-1.mp3 … trilha-fase-7.mp3), baixinho, no fundo de todas as telas daquela fase.
      Enquanto o arquivo da fase não existir, toca a trilha de hoje (trilha-calma.mp3).
   2. Quando a Brisa fala (vídeo, "Ouvir a Brisa", voz do celular) ou outro som do app toca (sons do "Ouvir", vitória,
      viagens guiadas), a música abaixa bem e volta depois.
   3. Botão fixo "♪ Música: ligada / desligada"; a escolha fica guardada no celular (7e_musica).
   4. A música só começa depois do primeiro toque na tela (o celular não deixa tocar sozinho) e entra suave.
   Nos jogos que dependem de ouvir (Audição, Tato e Noção do corpo) a música fica em silêncio.
   Volume feito com o controle de volume do navegador (Web Audio): no iPhone o volume de uma música não pode ser mudado direto.
   ===================================================================== */
(function () {
  var PASTA = (typeof NO_SITE !== "undefined" && NO_SITE) ? "/app/" : "";
  var VOL = 0.30, VOL_FALA = 0.07;            /* 05/12 (opção A do Daniel): 30% e, quando a Brisa fala, 7% (antes 16% e 3%: quase não se ouvia a diferença entre as fases) */
  var ligada = true; try { ligada = localStorage.getItem("7e_musica") !== "0"; } catch (e) {}
  var ctx = null, ganho = null, au = null, liberado = false, faseTocando = 0, arqTocando = "";
  var faltam = {};                             /* arquivos que não existem (cai na trilha de hoje) */
  var outros = new Set();                      /* outros sons do app tocando agora */

  var CALMA = (typeof NOITE_ACENDE !== "undefined" && NOITE_ACENDE) ? "trilha-calma-18.mp3" : "trilha-calma.mp3";   /* 11/12 · Faixa 11 (só na prévia): trilha calma em -18 LUFS */
  function arqDaFase(n) { var a = "trilha-fase-" + n + ".mp3"; return faltam[a] ? CALMA : a; }

  /* ---- em que fase a pessoa está, pela tela: o topo do app mostra "FASE N" ---- */
  function faseDaTela() {
    var t = "";
    var topo = document.getElementById("const"); if (topo && !topo.hidden) t = topo.innerText || "";
    var m = /FASE\s*(\d)/i.exec(t);
    if (!m) { var rot = document.querySelector("#palco .cena .rot, #palco .rot"); m = rot && /Fase\s*(\d)/i.exec(rot.innerText || ""); }
    return m ? +m[1] : 0;
  }
  /* jogos que dependem de ouvir: música em silêncio */
  function jogoSilencio() {
    try { var p = (typeof R !== "undefined" && typeof pos !== "undefined") ? R[pos] : null;
      return !!(p && p.t === "jogo" && typeof SENT !== "undefined" && /^(audicao|tato|corpo)$/.test(SENT[p.i].id) && !document.body.classList.contains("emf3")); } catch (e) { return false; }
  }
  function brisaFalando() {
    if (document.body.classList.contains("brisa-falando")) return true;
    try { if (window.speechSynthesis && speechSynthesis.speaking) return true; } catch (e) {}
    return outros.size > 0;
  }

  function alvo() { if (!ligada || !liberado) return 0; if (jogoSilencio()) return 0; return brisaFalando() ? VOL_FALA : VOL; }
  function ajusta(seg) { if (!ganho || !ctx) return; var t = ctx.currentTime; try { ganho.gain.cancelScheduledValues(t); ganho.gain.setValueAtTime(ganho.gain.value, t); ganho.gain.linearRampToValueAtTime(alvo(), t + (seg || 0.6)); } catch (e) {} }

  function prepara() {
    if (ctx) return true;
    try {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
      ctx = new AC(); au = new Audio(); au.loop = true; au.preload = "auto"; au.crossOrigin = "anonymous"; au.__trilha = true;
      var src = ctx.createMediaElementSource(au); ganho = ctx.createGain(); ganho.gain.value = 0; src.connect(ganho).connect(ctx.destination);
      au.addEventListener("error", function () { if (arqTocando && arqTocando !== CALMA) { faltam[arqTocando] = true; arqTocando = ""; toca(faseTocando, true); } });
      return true;
    } catch (e) { return false; }
  }
  /* troca para a trilha da fase n: desce suave, troca o arquivo, sobe suave */
  function toca(n, jaDesceu) {
    if (!n || !ligada || !liberado || !prepara()) return;
    var arq = arqDaFase(n); faseTocando = n;
    if (arq === arqTocando && !au.paused) return ajusta(1.2);
    var troca = function () { arqTocando = arq; au.src = PASTA + arq; var pr = au.play(); if (pr && pr.catch) pr.catch(function () {}); ajusta(2.5); };
    if (jaDesceu || au.paused || !arqTocando) { if (ganho) ganho.gain.value = 0; return troca(); }
    try { var t = ctx.currentTime; ganho.gain.cancelScheduledValues(t); ganho.gain.setValueAtTime(ganho.gain.value, t); ganho.gain.linearRampToValueAtTime(0, t + 0.8); } catch (e) {}
    setTimeout(troca, 850);
  }
  function para() { if (!ganho) return; ajusta(0.8); setTimeout(function () { if (!ligada && au) au.pause(); }, 900); }

  /* ---- 4. só depois do primeiro toque na tela ---- */
  function primeiroToque() {
    if (liberado) return; liberado = true;
    if (!prepara()) return;
    try { if (ctx.state === "suspended") ctx.resume(); } catch (e) {}
    var n = faseDaTela() || faseTocando; if (n) toca(n);
  }
  ["pointerdown", "touchend", "keydown"].forEach(function (ev) { document.addEventListener(ev, primeiroToque, { capture: true, passive: true }); });

  /* ---- 2. outros sons do app: a música abaixa enquanto tocam ---- */
  var play0 = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    var el = this;
    if (!el.__trilha && !el.__vigiado) { el.__vigiado = true;
      var sai = function () { outros.delete(el); ajusta(1); };
      el.addEventListener("pause", sai); el.addEventListener("ended", sai); el.addEventListener("error", sai);
      el.addEventListener("playing", function () { if (!el.muted) { outros.add(el); ajusta(0.4); } }); }
    return play0.apply(this, arguments);
  };
  /* vídeos que começam sozinhos (autoplay) também contam */
  document.addEventListener("playing", function (e) { var el = e.target; if (el && el.tagName === "VIDEO" && !el.muted) { outros.add(el); ajusta(0.4); } }, true);
  ["pause", "ended"].forEach(function (ev) { document.addEventListener(ev, function (e) { if (e.target && e.target.tagName === "VIDEO") { outros.delete(e.target); ajusta(1); } }, true); });

  /* a trilha antiga dos jogos (som de fundo do jogo) não toca mais por cima: a trilha da fase já está no fundo */
  try { window.somSuave = function () {}; } catch (e) {}

  /* ---- confere a fase e a fala a cada instante (leve: só lê o topo da tela) ---- */
  setInterval(function () {
    if (!liberado) return;
    var n = faseDaTela();
    if (n && n !== faseTocando) toca(n); else ajusta(0.5);
  }, 700);

  /* ---- 3. botão fixo ---- */
  var b = document.createElement("button");
  b.type = "button"; b.id = "musicabtn"; b.className = "musicabtn";
  function rotulo() { b.innerHTML = '<span aria-hidden="true">' + (ligada ? "♪" : "🔇") + '</span> ' + "Som: " + (ligada ? "ligado" : "desligado");   /* 08/12 · prévia: o mesmo botão desliga música e efeitos */ b.setAttribute("aria-pressed", ligada ? "true" : "false"); }
  b.onclick = function () { ligada = !ligada; try { localStorage.setItem("7e_musica", ligada ? "1" : "0"); } catch (e) {} rotulo();
    if (ligada) { primeiroToque(); toca(faseDaTela() || faseTocando || 1); } else para(); };
  rotulo();
  var css = document.createElement("style");
  css.textContent = ".musicabtn{all:unset;box-sizing:border-box;cursor:pointer;position:fixed;right:12px;top:calc(12px + env(safe-area-inset-top));z-index:25;display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 14px;border-radius:999px;background:rgba(17,27,61,.92);border:1.5px solid rgba(245,197,66,.6);color:#f4ecdc;font:800 15px Manrope,system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.35)}" +
    ".musicabtn span{font-size:18px;color:#f5c542}.musicabtn:focus-visible{outline:3px solid #f5c542;outline-offset:2px}" +
    "#fundobtn{display:none!important}" +   /* o botão antigo "Som de fundo" dos jogos dá lugar ao "Música" */
    ((typeof TESTE_PREVIA!=="undefined"&&TESTE_PREVIA) ? ".musicabtn{top:calc(130px + env(safe-area-inset-top))}" : "");
  document.head.appendChild(css);
  var poe = function () { if (!document.getElementById("musicabtn")) document.body.appendChild(b); };
  if (document.body) poe(); else document.addEventListener("DOMContentLoaded", poe);
  /* 10/12 · ordem da voz da Brisa: com "Som: desligado", NENHUM som do app toca (falas gravadas, vídeos e efeitos ficam mudos).
     10/12: ok escrito do Daniel, vale para todos. */
  try {
    var playSom0 = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () { if (!ligada && this !== au) this.muted = true; return playSom0.apply(this, arguments); };
    /* desligou no meio de uma fala: cala o que estiver tocando agora */
    b.addEventListener("click", function () { if (!ligada) { try { window.brisaPara && window.brisaPara(); } catch (e) {} document.querySelectorAll("video").forEach(function (m) { m.muted = true; }); } });
  } catch (e) {}
  window.trilhas = { fase: function () { return faseTocando; }, arquivo: function () { return arqTocando; }, alvo: alvo, ligada: function () { return ligada; } };   /* para o teste */
})();
