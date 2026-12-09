/* =====================================================================
   7entidos · COBRANÇA DO GOOGLE PLAY (só dentro do app Android) · 02/12, Bloco A
   - Só funciona no app baixado da Google Play (lá existe a "ponte" do Google: Digital Goods API).
     No navegador comum, window.PLANOS_PLAY.disponivel fica false e nada daqui aparece.
   - Preços: vêm do Google (nunca escritos à mão aqui).
   - Comprar: abre a tela de pagamento do Google; o recibo vai para o servidor 7entidos-pagamentos,
     que confere com o Google e confirma a compra. Só então o plano é gravado em "7e_plano" {tipo, ate}.
   - Renovação, cancelamento e reembolso: ao abrir o app (no máximo a cada 6 horas, ou sempre que o
     plano estiver perto de acabar), o app pergunta de novo ao servidor e atualiza a data "ate".
     Cancelou: vale até o fim do período pago e depois acaba sozinho (regras de fim de plano do liberacao.js).
   - "Restaurar compra": procura no Google as assinaturas desta conta e grava o plano de novo.
   Regra do Google Play: aqui dentro só a compra pelo Google. Nada de Pix e nada de link para o site.
   ===================================================================== */
(function(){
var METODO = "https://play.google.com/billing";
var SERVIDOR = "https://7entidos-pagamentos.buck-0ab.workers.dev/play/verificar";
var SKUS = ["premium_mensal", "premium_anual", "pro_mensal", "pro_anual"];
/* 05/12 · PASSE de 30 dias (decisão do Daniel): Pro R$ 19,90 e Premium R$ 29,90, NÃO renova sozinho; ela recarrega quando quiser.
   No Play Console são PRODUTOS AVULSOS (compra única): "passe_pro_30" e "passe_premium_30". Cada compra vale 30 dias;
   comprar de novo antes de acabar soma os dias (o servidor refaz a conta com a lista de compras guardada no celular, "7e_play_passes",
   e "consome" cada compra no Google para ela poder comprar de novo).
   Ligado para todos. Dá para desligar neste celular no Diagnóstico da loja (7 toques no nome 7entidos).
   As 4 assinaturas que renovam continuam iguais (viram a opção secundária). */
var SKUS_PASSE = ["passe_premium_30", "passe_pro_30"];
/* 06/12 (ok do Daniel: "Recarga escondida"): no ar, a Recarga fica DESLIGADA para todo mundo.
   Só liga no celular de quem tocar em "Ligar a Recarga neste celular" no Diagnóstico da loja (7 toques no nome 7entidos). */
/* 09/12 · preço opção A (Daniel): na PRÉVIA a Recarga fica ligada (é a única oferta da porta da Fase 3). No ar, segue escondida até o ok escrito. */
function recargaPrevia(){ try{ return !/^(www\.)?7entidos\.com\.br$/i.test(location.hostname) || (/[?&]previa/.test(location.search) && !/[?&]publico/.test(location.search)); }catch(e){ return false; } }
function passeLigado(){ try{ return recargaPrevia() || localStorage.getItem("7e_passe_ligado") === "1"; }catch(e){ return false; } }
function todos(){ return passeLigado() ? SKUS.concat(SKUS_PASSE) : SKUS; }
var ultimosPrecos = {};
var K_PLANO = "7e_plano", K_PLAY = "7e_play", K_PASSES = "7e_play_passes", HORA = 3600e3, DIA = 864e5;

function ler(k){ try{ return JSON.parse(localStorage.getItem(k) || "null"); }catch(e){ return null; } }
function grava(k,v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
function ms(v){ var t = v ? Date.parse(v) : NaN; return isNaN(t) ? 0 : t; }

var servico = null;
/* 04/12 · diagnóstico (abrir o app com ?diagplay=1): o que o Google respondeu neste celular. Só nomes de produtos e preços, nada da pessoa. */
var DIAG = { ponte:null, tentativas:0, devolvidos:[], faltam:SKUS.slice(), erro:"", quando:"" };
var API = window.PLANOS_PLAY = {
  disponivel: false,     /* a "ponte" do Google existe (app versão 3 ou mais nova) */
  vende: false,          /* 02/12: as 4 assinaturas já estão cadastradas e o Google devolveu os 4 preços: a compra funciona de verdade */
  pronto: null,          /* Promise<boolean>: true quando a cobrança do Google está pronta */
  precos: precos,
  comprar: comprar,
  restaurar: restaurar,
  sincronizar: sincronizar,
  SKUS: SKUS.slice(),
  SKUS_PASSE: SKUS_PASSE.slice(),
  passeLigado: passeLigado,
  /* o Passe só aparece quando os 2 preços dele vieram do Google */
  vendePasse: function(){ return API.disponivel && passeLigado() && SKUS_PASSE.every(function(k){ return ultimosPrecos[k] && ultimosPrecos[k].texto; }); },
  diag: DIAG
};

API.pronto = (function(){
  if(!("getDigitalGoodsService" in window) || !window.PaymentRequest){ DIAG.ponte = false; DIAG.erro = "sem a ponte do Google (fora do app da Play Store ou app antigo)"; return Promise.resolve(false); }
  return window.getDigitalGoodsService(METODO).then(function(s){
    if(!s){ DIAG.ponte = false; DIAG.erro = "a ponte do Google não abriu"; return false; }
    DIAG.ponte = true;
    servico = s; API.disponivel = true;
    if(typeof window.atualizaLinhasResgatar === "function") try{ window.atualizaLinhasResgatar(); }catch(e){}
    /* só "vende" quando o Google devolve os 4 preços (antes de cadastrar as assinaturas no Play Console, não devolve) */
    return buscaPrecos().then(function(r){
      API.vende = !!r && SKUS.every(function(k){ return r[k] && r[k].texto; });
      if(API.vende){ document.documentElement.classList.add("tem-play");
        try{ window.dispatchEvent(new CustomEvent("7e-play-pronto")); }catch(e){} }
      return API.vende;
    }).catch(function(e){ DIAG.erro = "erro ao pedir os preços: " + ((e && (e.name + " " + e.message)) || "sem detalhe"); return false; });
  }).catch(function(e){ DIAG.ponte = false; DIAG.erro = "a ponte do Google recusou: " + ((e && (e.name + " " + e.message)) || "sem detalhe"); return false; });
})();

/* ---------- preços (do Google) ---------- */
var cachePrecos = null;
function textoPreco(p){
  if(!p || p.value == null) return "";
  try{ return new Intl.NumberFormat("pt-BR", { style:"currency", currency: p.currency || "BRL" }).format(Number(p.value)); }
  catch(e){ return (p.currency === "BRL" ? "R$ " : (p.currency + " ")) + String(p.value).replace(".", ","); }
}
function precos(){ return API.pronto.then(function(ok){ return ok ? buscaPrecos() : null; }); }
/* 04/12: se o Google devolver menos que os 4 (ou falhar), pergunta de novo uma vez, 2,5 s depois (a loja às vezes demora a acordar) */
function buscaPrecos(){
  if(cachePrecos) return Promise.resolve(cachePrecos);
  if(!servico) return Promise.resolve(null);
  return pede().then(function(r){
    if(r && SKUS.every(function(k){ return r[k] && r[k].texto; })) return r;
    return new Promise(function(ok){ setTimeout(ok, 2500); }).then(pede).then(function(r2){ return r2 && Object.keys(r2).length >= Object.keys(r || {}).length ? r2 : r; }, function(){ return r; });
  });
}
function pede(){
  DIAG.tentativas++; DIAG.quando = new Date().toISOString();
  return Promise.resolve().then(function(){
    return servico.getDetails(todos()).then(function(lista){
      var r = {};
      (lista || []).forEach(function(it){
        var v = it.price ? Number(it.price.value) : NaN;
        var anual = /P1Y|P12M/i.test(it.subscriptionPeriod || "") || /_anual$/.test(it.itemId);
        r[it.itemId] = {
          sku: it.itemId, titulo: it.title || "", valor: v, moeda: it.price && it.price.currency,
          texto: textoPreco(it.price), periodo: it.subscriptionPeriod || "", anual: anual,
          porMes: anual && !isNaN(v) ? textoPreco({ currency: it.price.currency, value: Math.round(v / 12 * 100) / 100 }) : ""
        };
      });
      DIAG.devolvidos = Object.keys(r).map(function(k){ return k + " = " + (r[k].texto || "sem preço") + (r[k].periodo ? " (" + r[k].periodo + ")" : ""); });
      DIAG.faltam = todos().filter(function(k){ return !(r[k] && r[k].texto); });
      for(var k in r) ultimosPrecos[k] = r[k];
      if(!DIAG.faltam.length) cachePrecos = r;   /* só guarda quando vieram os 4: se faltar algum, a próxima vez pergunta de novo */
      return r;
    });
  });
}
/* tela de diagnóstico: aparece com ?diagplay=1 no endereço OU (05/12, para o app instalado, que não deixa mudar o endereço)
   com 7 toques rápidos no nome "7entidos" (tela de entrada ou topo das fases) ou no "Que bom te ver". Escondido: ninguém acha sem saber. */
var diagAberto = false;
function diagAbre(){ if(diagAberto) return; diagAberto = true; API.pronto.then(function(){ return buscaPrecos().catch(function(){}); }, function(){}).then(function(){
  var d = document.createElement("div"); d.setAttribute("role","dialog");
  d.style.cssText = "position:fixed;inset:0;z-index:99999;background:#0a1128;color:#f4ecdc;font:18px/1.5 Manrope,system-ui,sans-serif;padding:20px;overflow:auto";
  var li = function(t){ return "<li>" + String(t).replace(/[&<>]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;"}[c]; }) + "</li>"; };
  d.innerHTML = "<h2 style='font:600 24px Fraunces,Georgia,serif;color:#f5c542;margin:0 0 12px'>Diagnóstico da loja</h2><ul style='padding-left:20px'>" +
    li("Ponte do Google: " + (DIAG.ponte ? "sim" : "não")) + li("Vendas ligadas: " + (API.vende ? "sim" : "não")) + li("Tentativas: " + DIAG.tentativas) +
    li("O Google devolveu: " + (DIAG.devolvidos.length ? DIAG.devolvidos.join("; ") : "nenhum produto")) +
    li("Faltam: " + (DIAG.faltam.length ? DIAG.faltam.join(", ") : "nenhum")) + (DIAG.erro ? li("Erro: " + DIAG.erro) : "") +
    li("Navegador: " + navigator.userAgent.replace(/^.*?(Chrome\/[\d.]+).*$/, "$1")) + "</ul>" +
    li("Recarga de 30 dias neste celular: " + (passeLigado() ? "ligado" : "desligado")) +
    "<p>Tire um print desta tela e mande na conversa.</p><button type='button' data-a='fechar' style='min-height:56px;padding:0 28px;border:0;border-radius:999px;background:#f5c542;color:#15110a;font:800 18px Manrope,sans-serif'>Fechar</button>" +
    "<p style='margin-top:22px'><button type='button' data-a='passe' style='min-height:56px;padding:0 22px;border:1.5px solid #a9b3d1;border-radius:999px;background:transparent;color:#f4ecdc;font:700 18px Manrope,sans-serif'>" + (passeLigado() ? "Desligar o Recarga neste celular" : "Ligar o Recarga neste celular") + "</button></p>";
  d.querySelector("[data-a=fechar]").onclick = function(){ d.remove(); diagAberto = false; };
  /* 05/12: liga/desliga o Passe SÓ neste celular (para o Daniel testar no app instalado antes de publicar para todos) */
  d.querySelector("[data-a=passe]").onclick = function(){ try{ if(passeLigado()) localStorage.removeItem("7e_passe_ligado"); else localStorage.setItem("7e_passe_ligado", "1"); }catch(e){} location.reload(); };
  document.body.appendChild(d);
}); }
window.diagPlayAbre = diagAbre;
if(/[?&]diagplay=1/.test(location.search)) diagAbre();
(function(){ var toques = [];
  document.addEventListener("click", function(e){ if(!e.target.closest || !e.target.closest(".marcatxt b, .pal, .bvolta h2, #xde7")) return;
    var t = Date.now(); toques = toques.filter(function(x){ return t - x < 5000; }); toques.push(t);
    if(toques.length >= 7){ toques = []; diagAbre(); } }, true); })();

/* ---------- conferir no servidor e gravar ---------- */
/* 05/12 · Passe avulso: as compras de Passe ficam numa lista no celular; o servidor soma os 30 dias de cada uma */
function passesGuardados(){ var l = ler(K_PASSES); return Array.isArray(l) ? l : []; }
function guardaPasse(token, produto){
  if(!token || SKUS_PASSE.indexOf(produto) < 0) return;
  var l = passesGuardados(); if(l.some(function(x){ return x.token === token; })) return;
  l.push({ token: token, produto: produto }); grava(K_PASSES, l.slice(-24));
}
function conferir(token, produto){
  var ctl = window.AbortController ? new AbortController() : null, t = setTimeout(function(){ if(ctl) ctl.abort(); }, 20000);
  var corpo = produto === "passes" ? { passes: passesGuardados() } : { token: token };
  return fetch(SERVIDOR, { method:"POST", headers:{ "Content-Type":"application/json" }, body: JSON.stringify(corpo), signal: ctl ? ctl.signal : undefined })
    .then(function(r){ return r.json().catch(function(){ return { ok:false, erro:"outro" }; }); })
    .catch(function(){ return { ok:false, erro:"rede" }; })
    .then(function(d){ clearTimeout(t); return d; });
}
/* grava o plano vindo do Google. O Pix ("Resgatar código") fica guardado à parte: um nunca apaga o outro;
   em "7e_plano" fica o plano mais alto e, no empate, a data mais longe (plano-origens.js). */
function gravaPlano(d, token){
  grava(K_PLAY, { token: token, produto: d.produto, ate: d.ate, renova: !!d.renova, conferido: Date.now() });
  if(window.PLANO7E) PLANO7E.grava("play", { tipo: d.tipo, ate: d.ate });
  else grava(K_PLANO, { tipo: d.tipo, ate: d.ate, origem: "play" });
  if(typeof window.avisoFimPlanoConfere === "function") try{ window.avisoFimPlanoConfere(); }catch(e){}
  return true;
}

/* ---------- comprar ---------- */
function comprar(sku){
  var passe = SKUS_PASSE.indexOf(sku) >= 0;
  if(SKUS.indexOf(sku) < 0 && !(passe && passeLigado())) return Promise.resolve({ ok:false, erro:"produto" });
  return API.pronto.then(function(ok){
    if(!ok) return { ok:false, erro:"sem_play" };
    var dados = { sku: sku };
    /* já assina outro plano pelo Google? troca em vez de criar uma segunda assinatura */
    var ja = ler(K_PLAY);
    /* o Passe (pré-pago) não "troca" de plano: é uma compra nova; comprar o mesmo Passe de novo = RECARREGAR (soma mais 30 dias) */
    if(!passe && ja && ja.token && ja.produto && ja.produto !== sku && SKUS_PASSE.indexOf(ja.produto) < 0 && ms(ja.ate) > Date.now()){
      dados.oldSku = ja.produto; dados.purchaseToken = ja.token; dados.replacementMode = "withTimeProration";
    }
    var req;
    try{
      req = new PaymentRequest([{ supportedMethods: METODO, data: dados }],
                               { total: { label: "Total", amount: { currency: "BRL", value: "0" } } });
    }catch(e){ return { ok:false, erro:"outro" }; }
    return req.show().then(function(resp){
      var token = resp && resp.details && resp.details.purchaseToken;
      if(!token){ try{ resp.complete("fail"); }catch(e){} return { ok:false, erro:"outro" }; }
      if(passe) guardaPasse(token, sku);
      return conferir(token, passe ? "passes" : null).then(function(d){
        if(d && d.ok){
          gravaPlano(d, token);
          try{ resp.complete("success"); }catch(e){}
          medir("compra_play", sku);
          return { ok:true, tipo:d.tipo, ate:d.ate, renova:d.renova };
        }
        try{ resp.complete(d && d.erro === "pendente" ? "unknown" : "fail"); }catch(e){}
        /* o pagamento foi feito no Google, mas a conferência falhou (internet): guarda o recibo e tenta de novo depois */
        if(!passe) grava(K_PLAY, { token: token, produto: sku, ate: null, conferido: 0 });
        return { ok:false, erro: (d && d.erro) || "outro" };
      });
    }).catch(function(e){
      var n = e && e.name;
      return { ok:false, erro: n === "AbortError" ? "desistiu" : "outro" };
    });
  });
}

/* ---------- restaurar / sincronizar ---------- */
function tokensDoGoogle(){
  return API.pronto.then(function(ok){
    if(!ok || !servico.listPurchases) return [];
    return servico.listPurchases().then(function(l){
      /* Passe que o Google ainda mostra (não consumido): entra na lista de Passes; o resto são as assinaturas */
      (l || []).forEach(function(p){ if(SKUS_PASSE.indexOf(p.itemId) >= 0) guardaPasse(p.purchaseToken, p.itemId); });
      return (l || []).filter(function(p){ return SKUS.indexOf(p.itemId) >= 0; }).map(function(p){ return p.purchaseToken; }); })
      .catch(function(){ return []; });
  });
}
function conferirTodos(){
  var guardado = ler(K_PLAY);
  return tokensDoGoogle().then(function(tokens){
    if(guardado && guardado.token && SKUS_PASSE.indexOf(guardado.produto) < 0 && tokens.indexOf(guardado.token) < 0) tokens.push(guardado.token);
    var pedidos = tokens.map(function(t){ return conferir(t).then(function(d){ return { d:d, token:t }; }); });
    var ps = passesGuardados();
    if(ps.length) pedidos.push(conferir(null, "passes").then(function(d){ return { d:d, token: ps[ps.length - 1].token }; }));
    if(!pedidos.length) return { ok:true, achou:false };
    return Promise.all(pedidos).then(function(rs){
      var melhor = null, rede = false;
      rs.forEach(function(x){
        if(!x.d || !x.d.ok){ if(x.d && x.d.erro === "rede") rede = true; return; }
        if(!melhor || ms(x.d.ate) > ms(melhor.d.ate)) melhor = x;
      });
      if(!melhor) return { ok: !rede, achou:false, erro: rede ? "rede" : null };
      gravaPlano(melhor.d, melhor.token);
      return { ok:true, achou:true, tipo:melhor.d.tipo, ate:melhor.d.ate, ativo: ms(melhor.d.ate) > Date.now() };
    });
  });
}
function restaurar(){ return conferirTodos(); }

/* ao abrir: confere de novo (renovou? cancelou? foi reembolsado?) */
function sincronizar(forcar){
  return API.pronto.then(function(ok){
    if(!ok) return null;
    var g = ler(K_PLAY), agora = Date.now();
    if(!forcar && g && g.conferido && agora - g.conferido < 6*HORA && ms(g.ate) - agora > 3*DIA) return null;
    if(!g && !forcar) return tokensDoGoogle().then(function(t){ return t.length ? conferirTodos() : null; });
    return conferirTodos();
  });
}

function medir(evento, sku){ try{ if(typeof gtag === "function") gtag("event", evento, { item_id: sku }); }catch(e){} }

function aoAbrir(){ setTimeout(function(){ sincronizar(false); }, 2500); }
if(document.readyState !== "loading") aoAbrir(); else addEventListener("DOMContentLoaded", aoAbrir);
document.addEventListener("visibilitychange", function(){ if(!document.hidden) sincronizar(false); });
})();
