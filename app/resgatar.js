/* 01/12 · "Resgatar código": libera 1 mês de Premium com um código do servidor 7entidos-pagamentos.
   Regras do Google Play (combinadas com o suporte): dentro do app NÃO aparece preço, botão de comprar,
   link para comprar código nem qualquer pedido de pagamento. Aqui só existe o campo para digitar o código.
   O que fica guardado no celular (só nele): até quando vai o Premium e o último código usado. Nada da pessoa. */
(function(){
  var SERVIDOR = "https://7entidos-pagamentos.buck-0ab.workers.dev/presente/usar";
  var FORMATO = /^[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}$/;
  var K_ATE = "7e_premium_ate", K_COD = "7e_premium_codigo";

  function premiumAte(){ try{ var v = localStorage.getItem(K_ATE); var d = v ? new Date(v) : null; return d && !isNaN(d) ? d : null; }catch(e){ return null; } }
  function premiumAtivo(){ var d = premiumAte(); return !!(d && d.getTime() > Date.now()); }
  function dataBR(d){ return String(d.getDate()).padStart(2,"0") + "/" + String(d.getMonth()+1).padStart(2,"0") + "/" + d.getFullYear(); }

  /* Soma 1 mês: a partir de hoje, ou a partir do fim do Premium que ainda está valendo. */
  function somaMeses(meses){
    var atual = premiumAte(), base = new Date(Math.max(Date.now(), atual ? atual.getTime() : 0));
    var dia = base.getDate(); base.setMonth(base.getMonth() + meses);
    if(base.getDate() < dia) base.setDate(0); /* 31/01 + 1 mês = 28 ou 29/02 */
    try{ localStorage.setItem(K_ATE, base.toISOString()); }catch(e){}
    return base;
  }

  /* 02/12 · Bloco D: Pro comprado pelo Pix. Fica guardado à parte ("pix" em plano-origens.js): nunca apaga o do Google. */
  function somaMesesPro(meses){
    var o = window.PLANO7E ? PLANO7E.origens() : {}, x = o.pix && o.pix.tipo === "pro" ? Date.parse(o.pix.ate) : 0;
    var base = new Date(Math.max(Date.now(), x || 0)), dia = base.getDate(); base.setMonth(base.getMonth() + meses);
    if(base.getDate() < dia) base.setDate(0);
    if(window.PLANO7E) PLANO7E.grava("pix", { tipo:"pro", ate: base.toISOString() });
    else try{ localStorage.setItem("7e_plano", JSON.stringify({ tipo:"pro", ate: base.toISOString(), origem:"pix" })); }catch(e){}
    return base;
  }

  /* Deixa o texto no formato XXXX-XXXX enquanto a pessoa digita. */
  function arruma(t){ var s = String(t || "").toUpperCase().replace(/[^0-9A-Z]/g, "").slice(0, 8); return s.length > 4 ? s.slice(0,4) + "-" + s.slice(4) : s; }

  var MSG = {
    codigo_invalido: "Esse código não está no formato certo. Confira as letras e os números.",
    nao_encontrado: "Não encontramos esse código. Confira as letras e os números.",
    ja_usado: "Esse código já foi usado.",
    nao_pago: "Esse código ainda não está liberado. Tente de novo daqui a alguns minutos.",
    rede: "Sem conexão agora. Confira a internet e tente de novo.",
    outro: "Não deu certo agora. Tente de novo daqui a pouco."
  };

  /* Linha discreta para as telas de entrada: "Resgatar código" (e, se tiver, até quando vai o Premium). */
  function linkResgatar(){
    var d = premiumAte(), ativo = premiumAtivo(), txt = ativo ? "Premium ativo até " + dataBR(d) : "";
    /* 02/12 · plano do Google Play (ou outro em "7e_plano"): mostra o melhor que estiver valendo */
    try{ if(window.LIB && LIB.plano){ var p = LIB.plano(); if(p.tipo !== "gratis" && p.ate) txt = (p.tipo === "premium" ? "Premium" : "Pro") + " ativo até " + dataBR(new Date(p.ate)); } }catch(e){}
    var play = window.PLANOS_PLAY && window.PLANOS_PLAY.disponivel;
    return '<p class="rsg-linha">' + (txt ? '<span class="rsg-ok">✦ ' + txt + '</span><br>' : '') +
      '<button type="button" class="rsg-link" onclick="abreResgatar()">Resgatar código</button>' +
      (play ? ' · <button type="button" class="rsg-link" onclick="restaurarCompra(this)">Restaurar compra</button>' : '') + '</p>';
  }

  /* 02/12 · "Restaurar compra" (só no app da Google Play): procura as assinaturas desta conta do Google */
  function restaurarCompra(bt){
    if(!window.PLANOS_PLAY || !PLANOS_PLAY.disponivel) return;
    if(typeof click === "function") try{ click(); }catch(e){}
    if(bt){ bt.disabled = true; bt.textContent = "Procurando…"; }
    PLANOS_PLAY.restaurar().then(function(r){
      var t;
      if(r && r.achou && r.ativo) t = "Pronto! Seu " + (r.tipo === "premium" ? "Premium" : "Pro") + " está ativo até " + dataBR(new Date(r.ate)) + ".";
      else if(r && r.achou) t = "Encontramos a sua assinatura, mas ela terminou em " + dataBR(new Date(r.ate)) + ".";
      else if(r && r.erro === "rede") t = MSG.rede;
      else t = "Não encontramos nenhuma assinatura nesta conta do Google.";
      fecha();
      var o = document.createElement("div"); o.id = "rsg"; o.className = "rsg-fundo";
      o.innerHTML = '<div class="rsg-caixa" role="dialog" aria-modal="true" aria-labelledby="rsg-tit"><h2 id="rsg-tit">Restaurar compra</h2>' +
        '<p class="rsg-sub" role="status">' + t + '</p><button class="btn" type="button" id="rsg-fim">Fechar</button></div>';
      document.body.appendChild(o);
      o.querySelector("#rsg-fim").onclick = function(){ fecha(); };
      atualizaLinhas();
    });
  }

  function fecha(){ var o = document.getElementById("rsg"); if(o) o.remove(); document.removeEventListener("keydown", esc); }
  function esc(e){ if(e.key === "Escape") fecha(); }

  function abreResgatar(){
    if(typeof click === "function") try{ click(); }catch(e){}
    fecha();
    var o = document.createElement("div"); o.id = "rsg"; o.className = "rsg-fundo";
    o.innerHTML =
      '<div class="rsg-caixa" role="dialog" aria-modal="true" aria-labelledby="rsg-tit">' +
        '<button type="button" class="rsg-x" aria-label="Fechar">×</button>' +
        '<h2 id="rsg-tit">Resgatar código</h2>' +
        '<p class="rsg-sub">Digite o código de 8 letras e números.</p>' +
        '<form id="rsg-form" novalidate>' +
          '<input id="rsg-cod" type="text" inputmode="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="9" placeholder="XXXX-XXXX" aria-label="Código">' +
          '<p class="rsg-msg" id="rsg-msg" role="status" aria-live="polite"></p>' +
          '<button class="btn" type="submit" id="rsg-ir">Resgatar</button>' +
        '</form>' +
      '</div>';
    document.body.appendChild(o);
    var inp = o.querySelector("#rsg-cod"), msg = o.querySelector("#rsg-msg"), ir = o.querySelector("#rsg-ir");
    o.querySelector(".rsg-x").onclick = fecha;
    o.addEventListener("click", function(e){ if(e.target === o) fecha(); });
    document.addEventListener("keydown", esc);
    inp.addEventListener("input", function(){ inp.value = arruma(inp.value); msg.textContent = ""; msg.className = "rsg-msg"; });
    setTimeout(function(){ inp.focus(); }, 60);

    var ocupado = false;
    o.querySelector("#rsg-form").onsubmit = function(e){
      e.preventDefault(); if(ocupado) return;
      var codigo = arruma(inp.value);
      if(!FORMATO.test(codigo)){ msg.textContent = MSG.codigo_invalido; msg.className = "rsg-msg erro"; return; }
      ocupado = true; ir.disabled = true; ir.textContent = "Conferindo…"; msg.textContent = ""; msg.className = "rsg-msg";
      var ctl = window.AbortController ? new AbortController() : null, t = setTimeout(function(){ if(ctl) ctl.abort(); }, 15000);
      fetch(SERVIDOR, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ codigo: codigo }), signal: ctl ? ctl.signal : undefined })
        .then(function(r){ return r.json().catch(function(){ return { ok: false, erro: "outro" }; }); })
        .then(function(d){
          if(d && d.ok){
            /* 02/12 · Bloco D: código comprado no site pode ser de Pro ou de Premium, de 1 mês ou 1 ano */
            var tipo = d.plano === "pro" ? "pro" : "premium", ate;
            if(tipo === "pro") ate = somaMesesPro(d.meses || 1);
            else ate = somaMeses(d.meses || 1);
            try{ localStorage.setItem(K_COD, codigo); }catch(e){}
            o.querySelector(".rsg-caixa").innerHTML =
              '<h2 id="rsg-tit">Pronto!</h2><p class="rsg-sub">Seu ' + (tipo === "pro" ? "Pro" : "Premium") + ' está ativo até <b>' + dataBR(ate) + '</b>.</p>' +
              '<button class="btn" type="button" id="rsg-fim">Continuar</button>';
            o.querySelector("#rsg-fim").onclick = function(){ fecha(); atualizaLinhas(); segueFase(); };
            if(typeof vibra === "function") try{ vibra(30); }catch(e){}
            marcaUsado(codigo); avisaPlano(tipo, ate);
            return;
          }
          msg.textContent = MSG[d && d.erro] || MSG.outro; msg.className = "rsg-msg erro";
        })
        .catch(function(){ msg.textContent = MSG.rede; msg.className = "rsg-msg erro"; })
        .then(function(){ clearTimeout(t); ocupado = false; ir.disabled = false; if(ir.isConnected) ir.textContent = "Resgatar"; });
    };
  }

  /* 04/12 noite (URGENTE, Pix do Daniel): o Pix pago no site (/planos) não ligava o plano sozinho: só com o "Resgatar código".
     Agora o app confere sozinho a última compra feita NESTE aparelho (a /planos guarda o código em "7e_planos_compra",
     no mesmo site): se o Pix caiu, usa o código e liga o plano, sem a pessoa digitar nada.
     Confere ao abrir o app, ao voltar para ele e no botão "Continuar" da porta da fase. Nunca pede dados de pagamento. */
  var STATUS = "https://7entidos-pagamentos.buck-0ab.workers.dev/presente/status?codigo=", K_USADOS = "7e_pix_usados";
  function usados(){ try{ return JSON.parse(localStorage.getItem(K_USADOS) || "[]") || []; }catch(e){ return []; } }
  function marcaUsado(c){ var u = usados(); if(u.indexOf(c) < 0){ u.push(c); try{ localStorage.setItem(K_USADOS, JSON.stringify(u.slice(-20))); }catch(e){} } }
  function avisaPlano(tipo, ate){
    if(tipo === "premium") try{ window.dispatchEvent(new CustomEvent("7e-premium", { detail: { ate: ate.toISOString() } })); }catch(e){}
    try{ window.dispatchEvent(new CustomEvent("7e-plano", { detail: { tipo: tipo, ate: ate.toISOString() } })); }catch(e){}
  }
  function segueFase(){ try{ if(typeof window.jfSegue === "function" && !document.body.classList.contains("emf3")) window.jfSegue(); }catch(e){} }   /* entra direto na fase em que ela está (a Fase 3) */
  /* usa o código no servidor e liga o plano (o mesmo caminho do "Resgatar código") */
  function usarCodigo(codigo){
    return fetch(SERVIDOR, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ codigo: codigo }) })
      .then(function(r){ return r.json().catch(function(){ return { ok: false, erro: "outro" }; }); })
      .then(function(d){
        if(!(d && d.ok)){ if(d && d.erro === "ja_usado") marcaUsado(codigo); return { ok: false, erro: (d && d.erro) || "outro" }; }
        var tipo = d.plano === "pro" ? "pro" : "premium", ate = tipo === "pro" ? somaMesesPro(d.meses || 1) : somaMeses(d.meses || 1);
        try{ localStorage.setItem(K_COD, codigo); }catch(e){}
        marcaUsado(codigo); avisaPlano(tipo, ate);
        return { ok: true, tipo: tipo, ate: ate };
      }).catch(function(){ return { ok: false, erro: "rede" }; });
  }
  var conferindo = null;
  function confereCompraSite(){
    if(conferindo) return conferindo;
    var a = null; try{ a = JSON.parse(localStorage.getItem("7e_planos_compra") || "null"); }catch(e){}
    if(!a || !a.codigo || !FORMATO.test(a.codigo) || usados().indexOf(a.codigo) >= 0 || localStorage.getItem(K_COD) === a.codigo) return Promise.resolve({ ok: false, erro: "sem_compra" });
    var cod = a.codigo;
    conferindo = fetch(STATUS + encodeURIComponent(cod), { cache: "no-store" }).then(function(r){ return r.json(); })
      .then(function(d){ if(!(d && d.ok && d.pago)) return { ok: false, erro: "nao_pago" }; return usarCodigo(cod); })
      .catch(function(){ return { ok: false, erro: "rede" }; })
      .then(function(r){ conferindo = null; return r; });
    return conferindo;
  }
  /* boas-vindas curtas e, se ela estiver na porta da fase, entra direto */
  function boasVindas(r){
    fecha(); var pl = document.getElementById("pl-tela"); if(pl){ pl.remove(); document.body.classList.remove("pl-aberta"); }
    var o = document.createElement("div"); o.id = "rsg"; o.className = "rsg-fundo";
    o.innerHTML = '<div class="rsg-caixa" role="dialog" aria-modal="true" aria-labelledby="rsg-tit"><div class="rsg-estrela" aria-hidden="true">✦</div><h2 id="rsg-tit">Bem-vindo ao ' + (r.tipo === "pro" ? "Pro" : "Premium") + '!</h2>' +
      '<p class="rsg-sub">Seu pagamento caiu. Seu plano está ativo até <b>' + dataBR(r.ate) + '</b>. A Fase 3 já está aberta para você.</p>' +
      '<button class="btn" type="button" id="rsg-fim">Ir para a Fase 3</button></div>';
    document.body.appendChild(o);
    o.querySelector("#rsg-fim").onclick = function(){ if(typeof click === "function") try{ click(); }catch(e){} fecha(); atualizaLinhas(); segueFase(); };
    if(typeof vibra === "function") try{ vibra(30); }catch(e){}
  }
  function confereEAvisa(){ if(window.__rsgLink) return Promise.resolve({ ok:false, erro:"link" }); return confereCompraSite().then(function(r){ if(r && r.ok) boasVindas(r); return r; }); }
  addEventListener("load", function(){ setTimeout(confereEAvisa, 1500); });
  document.addEventListener("visibilitychange", function(){ if(!document.hidden) confereEAvisa(); });
  addEventListener("pageshow", function(e){ if(e.persisted) confereEAvisa(); });

  /* Depois de resgatar, atualiza a linha que já está na tela. */
  function atualizaLinhas(){ document.querySelectorAll(".rsg-linha").forEach(function(p){ p.outerHTML = linkResgatar(); }); }

  var css = document.createElement("style");
  css.textContent =
    ".rsg-linha{margin:0;font-size:15px;color:var(--azul,#a9b3d1);text-align:center}" +
    ".rsg-link{all:unset;cursor:pointer;min-height:24px;text-decoration:underline;text-underline-offset:3px;padding:10px 6px}" +
    ".rsg-link:focus-visible{outline:2px solid var(--ouro,#f5c542);outline-offset:2px;border-radius:6px}" +
    ".rsg-ok{color:var(--ouro,#f5c542);font-weight:700}" +
    ".rsg-fundo{position:fixed;inset:0;z-index:9999;background:rgba(5,8,24,.78);display:flex;align-items:center;justify-content:center;padding:20px}" +
    ".rsg-caixa{position:relative;width:100%;max-width:380px;background:#121a3d;border:1px solid rgba(255,255,255,.12);border-radius:22px;padding:28px 22px 24px;text-align:center;color:#fff;box-shadow:0 24px 60px -20px rgba(0,0,0,.7)}" +
    ".rsg-caixa h2{margin:0 0 6px;font-size:24px}" +
    ".rsg-sub{margin:0 0 16px;color:#c9d0ea;font-size:16px}" +
    ".rsg-x{all:unset;cursor:pointer;position:absolute;top:8px;right:14px;font-size:30px;line-height:1;color:#c9d0ea;padding:6px}" +
    "#rsg-cod{box-sizing:border-box;width:100%;font:700 26px/1 'Space Mono',monospace;letter-spacing:3px;text-align:center;padding:14px 10px;border-radius:14px;border:2px solid rgba(255,255,255,.2);background:#0a1030;color:#fff;text-transform:uppercase}" +
    "#rsg-cod:focus{outline:none;border-color:var(--ouro,#f5c542)}" +
    ".rsg-msg{min-height:22px;margin:10px 0 14px;font-size:15px;color:#c9d0ea}" +
    ".rsg-msg.erro{color:#ffb4a8}" +
    ".rsg-caixa .btn{width:100%;box-sizing:border-box}" +
    ".rsg-caixa .btn[disabled]{opacity:.6}" +
    ".rsg-estrela{font-size:40px;color:var(--ouro,#f5c542);margin-bottom:4px}" +
    ".rsg-cf{position:fixed;inset:0;z-index:9800;background:#0a1128;display:flex;align-items:center;justify-content:center;padding:20px;overflow-y:auto}" +
    ".rsg-cf-caixa{width:100%;max-width:420px;text-align:center;color:#f4ecdc}.rsg-cf-caixa h2{font:600 28px/1.25 Fraunces,Georgia,serif;margin:12px 0 10px;color:#f4ecdc}" +
    ".rsg-cf-med{display:block;margin:0 auto;width:120px;height:120px;animation:rsgGira 1s ease-out 1}@keyframes rsgGira{from{transform:rotate(-360deg) scale(.9)}to{transform:none}}" +
    "@media (prefers-reduced-motion:reduce){.rsg-cf-med{animation:none}}" +
    ".rsg-cf-vale,.rsg-cf-msg{font-size:22px;margin:0 0 22px}.rsg-cf-vale b{color:#f5c542}.rsg-cf .btn{width:100%;min-height:62px;margin:0 0 12px}" +
    ".rsg-cf-contato{font-size:18px;margin:14px 0 0}.rsg-cf-contato a{color:#f5c542}" + ".rsg-sub{font-size:18px!important}";
  document.head.appendChild(css);


  /* 10/12 · URGENTE (1ª compra real): /app/?resgatar=CÓDIGO SEMPRE mostra primeiro uma tela dizendo se o código valeu.
     Nunca cai direto numa fase sem dizer. (10/12 ~08h15: Vicente ok + Bento ok + Samuel ok → vale para todos, no oficial.) */
  function previa(){ return true; }
  function planoAqui(){ try{ var p = JSON.parse(localStorage.getItem("7e_plano") || "null"); var d = p && p.ate ? new Date(p.ate) : null; return d && d.getTime() > Date.now() ? d : null; }catch(e){ return null; } }
  function faseAgora(){ try{ return window.LIB && LIB.atual ? LIB.atual() : 3; }catch(e){ return 3; } }
  var MEDALHAO = /7entidos\.com\.br$/i.test(location.hostname) ? "/app/mandala-7.webp" : "mandala-7.webp";
  function telaCodigo(html){
    var o = document.getElementById("rsg-cf"); if(!o){ o = document.createElement("div"); o.id = "rsg-cf"; o.className = "rsg-cf"; document.body.appendChild(o); }
    o.innerHTML = '<div class="rsg-cf-caixa" role="dialog" aria-modal="true" aria-live="polite">' + html + '</div>'; return o; }
  function fechaCodigo(){ var o = document.getElementById("rsg-cf"); if(o) o.remove(); }
  var CONTATO = '<p class="rsg-cf-contato">Fale com a gente: <a href="mailto:contato@7entidos.com.br">contato@7entidos.com.br</a></p>';
  function cfOk(ate){
    var f = faseAgora(), seg = f > 3;
    var o = telaCodigo('<img class="rsg-cf-med" src="' + MEDALHAO + '" alt="" width="120" height="120"><h2>Pronto! Sua Recarga está ativa.</h2>' +
      '<p class="rsg-cf-vale">Vale até <b>' + (ate ? dataBR(ate) : "") + '</b></p>' +
      '<button class="btn" type="button" id="rsg-cf-ir">' + (seg ? "Continuar de onde parei" : "Ir para a Fase 3") + '</button>');
    o.querySelector("#rsg-cf-ir").onclick = function(){ if(typeof click === "function") try{ click(); }catch(e){} fechaCodigo(); fecha(); atualizaLinhas(); if(!seg) segueFase(); };
    if(typeof vibra === "function") try{ vibra(30); }catch(e){}
  }
  function cfErro(msg, c){
    var o = telaCodigo('<h2>O código não abriu as fases</h2><p class="rsg-cf-msg">' + msg + '</p>' +
      '<button class="btn" type="button" id="rsg-cf-dig">Digitar o código de novo</button><button class="btn sec" type="button" id="rsg-cf-fim">Fechar</button>' + CONTATO);
    o.querySelector("#rsg-cf-dig").onclick = function(){ fechaCodigo(); abreResgatar(); var i = document.getElementById("rsg-cod"); if(i) i.value = c; };
    o.querySelector("#rsg-cf-fim").onclick = fechaCodigo;
  }
  var MSG = {
    ja_usado: "Este código já foi usado em outro celular ou navegador. Cada código abre as fases uma vez só.",
    nao_encontrado: "Não encontramos este código. Confira as letras e os números.",
    codigo_invalido: "Não encontramos este código. Confira as letras e os números.",
    nao_pago: "O Pix deste código ainda não caiu. Espere alguns minutos e abra o link de novo.",
    rede: "Estamos sem internet agora. Confira a conexão e abra o link de novo."
  };
  function resgateComTela(c){
    window.__rsgLink = true;
    telaCodigo('<img class="rsg-cf-med" src="' + MEDALHAO + '" alt="" width="120" height="120"><h2>Conferindo o seu código…</h2><p class="rsg-cf-vale">' + c + '</p>');
    var aqui = planoAqui();
    if(aqui && (usados().indexOf(c) >= 0 || localStorage.getItem(K_COD) === c)) return cfOk(aqui);   /* já foi usado neste aparelho e está valendo */
    usarCodigo(c).then(function(r){
      if(r.ok) return cfOk(r.ate);
      if(r.erro === "ja_usado" && planoAqui() && usados().indexOf(c) >= 0 && localStorage.getItem(K_COD) === c) return cfOk(planoAqui());
      cfErro(MSG[r.erro] || "Não conseguimos conferir o código agora. Tente de novo em alguns minutos.", c);
    });
  }
  /* 02/12 · Bloco D: /app/?resgatar=XXXX-XXXX (botão "Usar o app neste aparelho" da página /planos) abre o "Resgatar código" já preenchido */
  (function(){ var m = /[?&]resgatar=([^&#]+)/.exec(location.search); if(!m) return; var c = arruma(decodeURIComponent(m[1]));
    if(!FORMATO.test(c)){   /* 10/12 · ajuste do Vicente: código em formato errado também mostra a tela "O código não abriu as fases" */
      var errado = function(){ window.__rsgLink = true; cfErro(MSG.codigo_invalido, c); };
      if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", errado); else errado(); return; }
    var novo = false;   /* na prévia, com link de código, a conferência da compra do site espera (não usa o mesmo código duas vezes) */
    function decide(){ if(previa()){ novo = true; resgateComTela(c); } }
    if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", decide); else decide();
    function manual(){ abreResgatar(); var i = document.getElementById("rsg-cod"); if(i) i.value = c; }
    function vai(){ if(novo || usados().indexOf(c) >= 0) return; usarCodigo(c).then(function(r){ if(r.ok) boasVindas(r); else if(r.erro !== "ja_usado") manual(); }); }
    if(document.readyState === "complete") setTimeout(vai, 1200); else addEventListener("load", function(){ setTimeout(vai, 1200); }); })();
  window.linkResgatar = linkResgatar;
  window.abreResgatar = abreResgatar;
  window.restaurarCompra = restaurarCompra;
  window.atualizaLinhasResgatar = atualizaLinhas;
  window.premiumAtivo = premiumAtivo;
  window.premiumAte = premiumAte;
  window.confereCompraSite = confereCompraSite;
  window.confereEAvisa = confereEAvisa;
})();
