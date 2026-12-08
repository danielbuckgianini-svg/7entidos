/* 08/12 · Sala 33 · ordem-sala33-sons-0812 (SÓ NA PRÉVIA)
   Efeitos sonoros escolhidos pelo Daniel (Pixabay, licença livre para app), cortados na duração pedida, em app/sons/fx/.
   Regras: volume baixo; o botão do topo ("Som: ligado/desligado", o antigo "Música") desliga música e efeitos juntos;
   quem pediu menos movimento continua com som. Tocam pelo Web Audio (não abaixam a música a cada toque e respondem na hora).
   Uso: SFX("nome"). Nomes = arquivos de sons/fx sem o .mp3. */
(function(){
  if(typeof PREVIA === "undefined" || !PREVIA) return;
  var BASE = ((typeof NO_SITE !== "undefined" && NO_SITE) ? "/app/" : "") + "sons/fx/";
  var NOMES = ["girar-mandala","girar","folhinha","fim-fase","fim-curto","surpresa-dourada",
               "chave","voce-chegou","bau-luz","bau-abre","embrulho",
               "fiz","hoje-nao","nao-quero","nota10","bom-dia","boa-noite","cartinha",
               "toque","escolha","carta-vira","planta-sobe","plim","acerto","olhos-fim","saborear"];
  /* volume de cada um (0 a 1); os arquivos já vêm com o mesmo volume entre si */
  var VOL = { toque:.22, escolha:.3, "hoje-nao":.3, "nao-quero":.3, plim:.35, acerto:.35 };
  var GERAL = .55;
  var buf = {}, pedindo = {}, ultimo = {};
  function ligado(){ try{ return localStorage.getItem("7e_musica") !== "0"; }catch(e){ return true; } }
  function ctx(){ return (typeof somPronto === "function") ? somPronto() : Promise.reject(); }
  function carrega(n){
    if(buf[n] || pedindo[n]) return pedindo[n] || Promise.resolve(buf[n]);
    pedindo[n] = ctx().then(function(c){
      return fetch(BASE + n + ".mp3").then(function(r){ if(!r.ok) throw 0; return r.arrayBuffer(); })
        .then(function(a){ return new Promise(function(ok, nao){ c.decodeAudioData(a, ok, nao); }); })
        .then(function(b){ buf[n] = b; pedindo[n] = null; return b; });
    }).catch(function(){ pedindo[n] = null; return null; });
    return pedindo[n];
  }
  window.SFX = function(n, vol){
    if(!ligado() || NOMES.indexOf(n) < 0) return;
    var agora = Date.now(); if(ultimo[n] && agora - ultimo[n] < 90) return; ultimo[n] = agora;   /* dois toques colados não somam */
    ctx().then(function(c){
      return carrega(n).then(function(b){
        if(!b) return;
        var s = c.createBufferSource(), g = c.createGain();
        g.gain.value = (vol != null ? vol : (VOL[n] != null ? VOL[n] : .45)) * GERAL;
        s.buffer = b; s.connect(g).connect(c.destination); s.start(0);
        if(b.duration > .9) livreEm = Math.max(livreEm, Date.now() + b.duration * 1000);
      });
    }).catch(function(){});
  };
  /* SFX.depois: espera o som mais longo que está tocando acabar (ex.: a folhinha e a luz do baú vêm depois do som do fim da fase) */
  var livreEm = 0;
  function agora(n){ var ms2 = livreEm - Date.now(); if(ms2 > 0) return setTimeout(function(){ agora(n); }, ms2 + 150);
    livreEm = Date.now() + (buf[n] ? buf[n].duration : 1.2) * 1000;   /* reserva a vez já agora: dois sons na fila não tocam juntos */
    SFX(n); }
  window.SFX.depois = function(n, minimo){ setTimeout(function(){ agora(n); }, Math.max(minimo || 0, livreEm - Date.now() + 150)); };
  window.SFX_NOMES = NOMES.slice();
  /* deixa os sons prontos depois do primeiro toque (o celular só libera o som depois de um toque) */
  var pre = function(){ document.removeEventListener("pointerdown", pre, true);
    setTimeout(function(){ NOMES.forEach(function(n, i){ setTimeout(function(){ carrega(n); }, i * 60); }); }, 300); };
  document.addEventListener("pointerdown", pre, true);

  /* Bloco 1 · item 4: o fim de todas as fases toca o Level win (antes: trilha-vitoria.mp3) */
  window.somVitoria = function(){ SFX("fim-fase"); };
})();
