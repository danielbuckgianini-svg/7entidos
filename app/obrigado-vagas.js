/* =====================================================================
   7entidos · OBRIGADO ÀS 100 PRIMEIRAS + CONTATO DOS EMBAIXADORES · 17/12
   Daniel (17/12, 15h35): "É um mês de premium grátis. É uma recarga grátis. Pode fazer isso.
   Agora já corrige essa questão do formulário. Precisa testar."

   1) RECADO: quem pegou uma das 100 vagas da campanha (7e_vaga.status === "ok", liberacao.js) e volta ao app
      vê um recado de agradecimento uma vez e ganha 1 mês de Recarga de presente, a contar do fim da campanha
      (domingo 20/12) ou de quando voltar, o que vier depois. O presente fica guardado à parte em plano-origens.js
      (origem "vaga100"): nunca apaga um plano do Google Play nem do Pix.
      Celular do TIME (7e_time) não ganha nem vê o recado.
   2) CONTATO (Embaixadores): no recado e no fim da Fase 2, um pedido OPCIONAL de nome, WhatsApp ou e-mail,
      com a caixa de consentimento (LGPD) DESMARCADA. Vai para a planilha pelo mesmo robô da pesquisa
      (evento "contato", como planos.js). O contato não fica guardado no celular; só a marca de que já foi enviado.
   Regras do Google Play: sem preço, sem compra, sem link para o site.

   TESTE (só no link de teste): ?obrigado-teste faz este celular agir como dono de uma das 100 vagas.
   Nesse link o contato vai para a planilha marcado como TESTE (nome começa com "[TESTE]" e origem "teste-...").
   ===================================================================== */
(function(){
var K_VISTO = "7e_obrigado100", K_ENVIOU = "7e_contato_enviado", K_F2 = "7e_contato_f2", DIA = 864e5;
var FIM_CAMPANHA = Date.UTC(2026, 11, 21, 3, 0, 0);   /* 21/12 00h00 em Brasília = fim do domingo 20/12 (igual ao liberacao.js) */
/* mesmo robô de pesquisa/config.js; usado aqui só no link de teste, porque o config.js só liga a planilha no site oficial */
var PLANILHA_TESTE = "https://script.google.com/macros/s/AKfycbzyFvE9Z2YT4L_JvgZNkI3MawQImnZBMysKvtxd6FxxhnTYrZvphnY76SxGkLnUsRQp/exec";
var TESTE = /[?&](obrigado-teste|vagas-teste|esgotado-teste)\b/.test(location.search || "");
var T_OBRIGADO = /[?&]obrigado-teste\b/.test(location.search || ""), T_ESGOTADO = /[?&]esgotado-teste\b/.test(location.search || "");
var T_VAGAS = (function(){ var m = /[?&]vagas-teste=(\d{1,3})\b/.exec(location.search || ""); return m ? +m[1] : null; })();
var VAGA_URL = "https://7entidos-ia-previa.buck-0ab.workers.dev/vaga";

function ler(k){ try{ return JSON.parse(localStorage.getItem(k) || "null"); }catch(e){ return null; } }
function grava(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
function time(){ try{ return localStorage.getItem("7e_time") === "1"; }catch(e){ return false; } }
function temVaga(){ var v = ler("7e_vaga"); return !!(v && v.status === "ok"); }
function dasPrimeiras(){ var v = ler("7e_vaga"); return !!(v && v.status === "ok" && !(v.n > 100)); }   /* o presente é das 100 primeiras */
function semVaga(){ var v = ler("7e_vaga"); return !!(v && v.status === "cheio"); }
function jaEnviou(){ return !!ler(K_ENVIOU); }
function destino(){ return window.PESQUISA_URL || (TESTE ? PLANILHA_TESTE : ""); }
function dataBR(ms){ var d = new Date(ms - 1000); return d.toLocaleDateString("pt-BR", { day:"numeric", month:"long", timeZone:"America/Sao_Paulo" }); }

/* ---------- o presente: 1 mês de Recarga ---------- */
function daPresente(){
  var o = window.PLANO7E ? PLANO7E.origens() : {};
  if(o.vaga100 && o.vaga100.ate) return Date.parse(o.vaga100.ate);
  var base = new Date(Math.max(Date.now(), FIM_CAMPANHA)), dia = base.getUTCDate();   /* 1 mês de calendário: 21/12 00h vira 21/01 00h (Brasília) */
  base.setUTCMonth(base.getUTCMonth() + 1); if(base.getUTCDate() < dia) base.setUTCDate(0);
  var ate = base.getTime();
  if(window.PLANO7E) PLANO7E.grava("vaga100", { tipo:"pro", ate:new Date(ate).toISOString() });
  else grava("7e_plano", { tipo:"pro", ate:new Date(ate).toISOString(), origem:"vaga100" });
  return ate;
}

/* ---------- visual (Noite que acende) ---------- */
function css(){
  if(document.getElementById("ob7-css")) return;
  var s = document.createElement("style"); s.id = "ob7-css";
  s.textContent =
    "#ob7{position:fixed;inset:0;z-index:10000;background:rgba(5,9,22,.78);display:flex;align-items:flex-end;justify-content:center;padding:12px;overflow-y:auto}" +
    "#ob7 .ob7-c{width:100%;max-width:520px;margin:auto 0 0;background:#111B3D;color:#F4ECDC;border:1.5px solid #F5C542;border-radius:24px;padding:22px 20px 18px;" +
      "box-shadow:0 24px 60px -18px rgba(0,0,0,.7);font:18px/1.5 'Nunito Sans',Manrope,system-ui,sans-serif}" +
    "#ob7 h2{margin:0 0 8px;font:700 26px/1.2 Fraunces,Georgia,serif;color:#F5C542}" +
    "#ob7 p{margin:0 0 12px}" +
    "#ob7 .ob7-pres{background:rgba(245,197,66,.12);border:1px solid rgba(245,197,66,.6);border-radius:16px;padding:12px 14px;margin:4px 0 14px}" +
    "#ob7 .ob7-pres b{color:#F5C542}" +
    "#ob7 .ob7-f{border-top:1px solid rgba(244,236,220,.18);padding-top:14px;margin-top:6px}" +
    "#ob7 .ob7-f h3{margin:0 0 4px;font:700 21px/1.3 Fraunces,Georgia,serif;color:#F4ECDC}" +
    "#ob7 .ob7-f .ob7-sub{color:#C9C2B3;margin-bottom:10px}" +
    "#ob7 label.ob7-l{display:block;margin:10px 0 4px;font-weight:700}" +
    "#ob7 input[type=text],#ob7 input[type=tel],#ob7 input[type=email]{width:100%;box-sizing:border-box;min-height:56px;padding:12px 14px;border-radius:14px;" +
      "border:1.5px solid #4A5683;background:#0A1128;color:#F4ECDC;font:18px 'Nunito Sans',Manrope,system-ui,sans-serif}" +
    "#ob7 input:focus{outline:3px solid #F5C542;outline-offset:1px;border-color:#F5C542}" +
    "#ob7 .ob7-lgpd{display:flex;gap:12px;align-items:flex-start;margin:14px 0 4px;cursor:pointer}" +
    "#ob7 .ob7-lgpd input{width:26px;height:26px;flex:none;margin:2px 0 0;accent-color:#5CCF8A}" +
    "#ob7 .ob7-erro{color:#FFB4A8;min-height:1.5em;margin:6px 0 0}" +
    "#ob7 .ob7-b{display:block;width:100%;min-height:56px;margin-top:10px;border-radius:999px;border:0;cursor:pointer;font:800 18px 'Nunito Sans',Manrope,sans-serif}" +
    "#ob7 .ob7-ok{background:#F5C542;color:#0A1128;box-shadow:inset 0 -3px 0 rgba(0,0,0,.18)}" +
    "#ob7 .ob7-ok:disabled{opacity:.45;cursor:default}" +
    "#ob7 .ob7-nao{background:transparent;color:#F4ECDC;border:1.5px solid rgba(244,236,220,.4)}" +
    "#ob7 .ob7-feito{color:#5CCF8A;font-weight:800}" +
    "#ob7 .ob7-conta{display:flex;align-items:baseline;justify-content:center;gap:10px;margin:6px 0 14px;padding:12px;border-radius:16px;background:rgba(245,197,66,.12);border:1px solid rgba(245,197,66,.6)}" +
    "#ob7 .ob7-conta b{font:800 44px/1 Fraunces,Georgia,serif;color:#F5C542}#ob7 .ob7-conta span{font-weight:800;color:#F4ECDC}";
  (document.head || document.documentElement).appendChild(s);
}

/* ---------- o pedido de contato (opcional) ---------- */
var ROTULO = { "vagas-100-obrigado":"Embaixadores · recado das 100 primeiras", "fim-fase2":"Embaixadores · fim da Fase 2",
  "vagas-novas":"Embaixadores · novas 100 vagas", "lista-espera-vagas":"Lista de espera · vagas esgotadas" };
function formulario(origem, txt){
  txt = txt || {};
  var f = document.createElement("form"); f.className = "ob7-f"; f.noValidate = true;
  f.innerHTML =
    '<h3>' + (txt.titulo || 'Quer fazer parte dos Embaixadores do 7entidos?') + '</h3>' +
    '<p class="ob7-sub">' + (txt.sub || 'São as pessoas que ajudam a construir o app. Não precisa saber de tecnologia: a gente só quer saber o que você sente. Se quiser, deixe um contato. É opcional.') + '</p>' +
    '<label class="ob7-l" for="ob7-nome">Seu nome</label><input type="text" id="ob7-nome" autocomplete="given-name" maxlength="60">' +
    '<label class="ob7-l" for="ob7-whats">WhatsApp com DDD</label><input type="tel" id="ob7-whats" autocomplete="tel" inputmode="tel" maxlength="20" placeholder="(13) 99999-9999">' +
    '<label class="ob7-l" for="ob7-email">Ou e-mail</label><input type="email" id="ob7-email" autocomplete="email" inputmode="email" maxlength="120">' +
    '<label class="ob7-lgpd"><input type="checkbox" id="ob7-lgpd"><span>Concordo que o 7entidos guarde este contato só para falar comigo sobre o app. Posso pedir para apagar quando quiser.</span></label>' +
    '<p class="ob7-erro" role="alert"></p>' +
    '<button type="submit" class="ob7-b ob7-ok" disabled>' + (txt.botao || 'Quero participar') + '</button>';
  var nome = f.querySelector("#ob7-nome"), wz = f.querySelector("#ob7-whats"), em = f.querySelector("#ob7-email"),
      lg = f.querySelector("#ob7-lgpd"), bt = f.querySelector(".ob7-ok"), erro = f.querySelector(".ob7-erro");
  function digitos(){ return (wz.value || "").replace(/\D/g, ""); }
  function wzOk(){ var d = digitos(); return d.length >= 10 && d.length <= 13; }
  function emOk(){ return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((em.value || "").trim()); }
  function confere(){ bt.disabled = !(lg.checked && (wzOk() || emOk())); erro.textContent = ""; }
  [nome, wz, em].forEach(function(i){ i.addEventListener("input", confere); }); lg.addEventListener("change", confere);
  f.addEventListener("submit", function(ev){
    ev.preventDefault();
    if(!lg.checked){ erro.textContent = "Para enviar, marque a caixa de concordância."; return; }
    if(!wzOk() && !emOk()){ erro.textContent = "Escreva um WhatsApp com DDD ou um e-mail."; return; }
    var url = destino();
    if(!url){ erro.textContent = "Não foi possível enviar agora. Tente de novo mais tarde."; return; }
    bt.disabled = true; bt.textContent = "Enviando...";
    var corpo = { evento:"contato", pesquisa:"app", origem:(TESTE ? "teste-" : "") + origem,
      /* a planilha grava o nome, o e-mail e o telefone (aba Reality · Lista de espera); o rótulo vai junto do nome para separar de onde veio */
      nome:(TESTE ? "[TESTE] " : "") + ((nome.value || "").trim().slice(0, 60) || "Sem nome") + " · " + (ROTULO[origem] || origem),
      telefone: wzOk() ? digitos() : "", email: emOk() ? em.value.trim().slice(0, 120) : "",
      plano:"embaixadores", de:"app", lgpd:true, quando:new Date().toISOString(),
      /* 17/12 · campanha única: de qual app (Yara, Luzia ou Duda) e de qual campanha veio, para a aba "App · Contatos" */
      ambiente:(function(){ try{ return localStorage.getItem("7e_rota_ano") || window.AMBIENTE || "yara"; }catch(e){ return window.AMBIENTE || "yara"; } })(),
      campanha:(function(){ try{ return campanhaApp(); }catch(e){ return ""; } })() };
    fetch(url, { method:"POST", mode:"no-cors", headers:{ "Content-Type":"text/plain;charset=utf-8" }, body:JSON.stringify(corpo) })
      .then(function(){
        grava(K_ENVIOU, { em:Date.now(), origem:origem });
        f.innerHTML = '<p class="ob7-feito">' + (txt.feito || 'Recebemos! Obrigado. A gente vai falar com você em breve.') + '</p>';
        try{ document.dispatchEvent(new CustomEvent("7e-contato-enviado", { detail:{ origem:origem } })); }catch(e){}
      })
      .catch(function(){ bt.disabled = false; bt.textContent = txt.botao || "Quero participar"; erro.textContent = "Não foi possível enviar agora. Confira a internet e tente de novo."; });
  });
  return f;
}

/* ---------- a caixa ---------- */
function abre(conteudo, rotulo, aoFechar){
  if(document.getElementById("ob7")) return null;
  css();
  var d = document.createElement("div"); d.id = "ob7"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-label", rotulo);
  var c = document.createElement("div"); c.className = "ob7-c"; d.appendChild(c);
  conteudo(c);
  var fecha = document.createElement("button"); fecha.type = "button"; fecha.className = "ob7-b ob7-nao"; fecha.textContent = "Fechar";
  fecha.addEventListener("click", function(){ d.remove(); if(aoFechar) aoFechar(); });
  c.appendChild(fecha);
  document.body.appendChild(d);
  return d;
}
/* não abre por cima de vídeo, carta da fase ou outra janela do app */
function ocupado(){
  if(document.querySelector(".ct-ver")) return true;
  return ["vx","cfx","gccor","pl-tela","rgmodal","f7cov","aviso-fim-plano","novok"].some(function(id){ var m = document.getElementById(id); return m && m.getClientRects().length > 0; });
}
function quandoLivre(fn, espera){
  var vezes = 0, livres = 0;
  (function tenta(){ vezes++; if(ocupado()){ livres = 0; } else if(++livres >= 2){ return fn(); }
    if(vezes < 200) setTimeout(tenta, 1500); })();
}

/* 1) recado para as 100 primeiras */
function recado(){
  if(!T_OBRIGADO && (time() || !dasPrimeiras())) return false;
  var visto = ler(K_VISTO); if(visto && !T_OBRIGADO) return false;
  var ate = daPresente();
  grava(K_VISTO, { em:Date.now(), ate:ate });
  abre(function(c){
    c.insertAdjacentHTML("beforeend",
      '<h2>Obrigado por estar aqui desde o começo!</h2>' +
      '<p>Você foi uma das 100 primeiras pessoas a entrar no 7entidos.</p>' +
      '<div class="ob7-pres">De presente, a <b>Recarga</b> fica liberada para você por mais 1 mês, até <b>' + dataBR(ate) + '</b>.</div>');
    if(!jaEnviou()) c.appendChild(formulario("vagas-100-obrigado"));
  }, "Obrigado às 100 primeiras");
  return true;
}

/* 2) convite no fim da Fase 2 (para todo mundo que ainda não deixou contato) */
document.addEventListener("7e-fase-terminou", function(ev){
  var n = ev && ev.detail && ev.detail.fase; if(n !== 2 || jaEnviou()) return;
  grava(K_F2, { em:Date.now(), visto:false });
  setTimeout(function(){ quandoLivre(conviteF2); }, 3000);
});
function conviteF2(){
  var p = ler(K_F2); if(!p || p.visto || jaEnviou()) return;
  if(!abre(function(c){
    c.insertAdjacentHTML("beforeend", '<h2>Você terminou a Fase 2!</h2>');
    c.appendChild(formulario("fim-fase2"));
  }, "Convite dos Embaixadores")) return;
  p.visto = true; grava(K_F2, p);
}

/* ---------- 17/12 · mais 100 vagas: contador (servidor GET /vaga) ---------- */
var K_NOVAS = "7e_vagas_novas_visto", K_ESG = "7e_vagas_esgotado_visto", INFO = null;
function info(cb){
  if(T_VAGAS != null){ INFO = { total:200 - T_VAGAS, max:200, restam:T_VAGAS }; return cb(INFO); }
  if(T_ESGOTADO){ INFO = { total:200, max:200, restam:0 }; return cb(INFO); }
  if(Date.now() >= FIM_CAMPANHA) return cb(null);
  fetch(VAGA_URL, { cache:"no-store" }).then(function(r){ return r.ok ? r.json() : null; })
    .then(function(j){ INFO = j && j.max ? j : null; cb(INFO); }).catch(function(){ cb(null); });
}
function abertasNovas(){ return !!(INFO && INFO.max > 100 && Date.now() < FIM_CAMPANHA); }
function contador(n){ return '<div class="ob7-conta" aria-live="polite"><b>' + n + '</b><span>' + (n === 1 ? 'vaga restante' : 'vagas restantes') + '</span></div>'; }
/* a frase do aviso: proposta do Nizan, espera o ok do Daniel */
var FRASE = { titulo:"Deu tão certo que abrimos mais 100 vagas!",
  texto:"As 100 primeiras vagas acabaram rápido. Por isso, abrimos mais 100, com o app inteiro grátis até domingo, 20/12." };

/* aviso das vagas novas (uma vez por celular) */
function avisoNovas(){
  if(!(abertasNovas() && INFO.restam > 0)) return false;
  if(!TESTE && (time() || ler(K_NOVAS) || dasPrimeiras())) return false;
  var v = ler("7e_vaga"), sua = v && v.status === "ok";
  if(!abre(function(c){
    c.insertAdjacentHTML("beforeend", '<h2>' + FRASE.titulo + '</h2><p>' + FRASE.texto + '</p>' + contador(INFO.restam) +
      (sua ? '<p class="ob7-feito">A sua vaga está garantida.</p>' : ''));
    if(!jaEnviou()) c.appendChild(formulario("vagas-novas"));
  }, "Mais 100 vagas")) return false;
  grava(K_NOVAS, { em:Date.now() }); return true;
}
/* vagas esgotadas: pede o contato para avisar quando abrir vaga nova (uma vez por dia) */
function avisoEsgotado(){
  var cheio = T_ESGOTADO || (semVaga() && !(abertasNovas() && INFO.restam > 0));
  if(!cheio || jaEnviou()) return false;
  if(!TESTE && (time() || ler(K_ESG) === new Date().toDateString())) return false;
  if(!abre(function(c){
    c.insertAdjacentHTML("beforeend", '<h2>As vagas grátis acabaram por agora</h2>');
    c.appendChild(formulario("lista-espera-vagas", { titulo:"Quer ser avisada quando abrir vaga nova?",
      sub:"Deixe seu WhatsApp ou e-mail. Assim que abrir vaga, a gente avisa você primeiro.", botao:"Quero ser avisada",
      feito:"Pronto! Assim que abrir vaga nova, a gente avisa você." }));
  }, "Vagas esgotadas")) return false;
  grava(K_ESG, new Date().toDateString()); return true;
}
/* o aviso do "Tudo grátis até domingo" (liberacao.js) passa a mostrar as vagas novas e o contador */
var avisoOriginal = window.GRATIS_AVISO;
if(typeof avisoOriginal === "function") window.GRATIS_AVISO = function(){
  var h = avisoOriginal.apply(this, arguments) || "";
  if(!h || !abertasNovas()) return h;
  return h.replace("para as <b>100 primeiras convidadas</b>.", "para as <b>200 primeiras convidadas</b>. " + FRASE.titulo)
          .replace('<span class="gd-conta">', '<span class="gd-conta">' + (INFO.restam > 0 ? 'Restam ' + INFO.restam + ' vagas · ' : 'Vagas esgotadas · '));
};

/* ao abrir o app: recado (100 primeiras) ou aviso das vagas novas ou vagas esgotadas ou convite da Fase 2 que ficou pendente.
   A vaga chega do servidor alguns segundos depois. */
function inicio(){
  var tentativas = 0;
  (function olha(){
    tentativas++;
    if(document.getElementById("ob7")) return;
    if(T_OBRIGADO || (!time() && dasPrimeiras() && !ler(K_VISTO))){ return quandoLivre(recado); }
    if(T_VAGAS != null || T_ESGOTADO || (!time() && (ler("7e_vaga") || tentativas >= 3))){
      return info(function(){ quandoLivre(function(){ avisoNovas() || avisoEsgotado() || conviteF2(); }); });
    }
    var p = ler(K_F2); if(p && !p.visto && !jaEnviou()){ return quandoLivre(conviteF2); }
    if(tentativas < 10) setTimeout(olha, 2000);   /* espera a resposta do servidor das vagas */
  })();
}
window.OBRIGADO7E = { recado:recado, conviteF2:conviteF2, presente:daPresente, info:info };
if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", function(){ setTimeout(inicio, 2500); });
else setTimeout(inicio, 2500);
})();
