/* =====================================================================
   7entidos · LINK VIP DA PESQUISA (Daniel 11/12, 17h12-18h17 · pendencias/sala33-link-pesquisa-1112)
   Link: 7entidos.com.br/app/?vip=1&utm_source=whatsapp&utm_campaign=vip-festa
   · jornada-teste.js liga o modo VIP (começa do zero neste celular; F1 a F7 + baú liberados, sem espera e sem Recarga).
   · NO COMEÇO: tela "Você é VIP" + "Quanto você pagaria no app?" (R$ 14,90 · R$ 24,90 · R$ 34,90 · Não pagaria).
   · NO FIM (depois da 1ª surpresa do baú da Fase 7, ou pelo botão "Responder a pesquisa" quando ela chega na Fase 7):
     a mesma pergunta de preço + nota 0-10 + nota 0-10 da surpresa da Fase 7 (a última) + fase que mais gostou + onde quase desistiu + indicaria.
   · GRAVA na planilha da pesquisa (o mesmo robô do Google que o app já usa, pesquisa/config.js): ao abrir, ao responder o preço,
     a cada fase terminada (quem parar no meio fica gravado até onde chegou) e no fim. Só a faixa de idade: nada de nome, e-mail ou telefone.
   · Quem responde o fim ganha a Recarga de Natal (30 dias no app, uma por celular) e o app volta ao normal.
   ===================================================================== */
(function(){
if(!window.VIP) return;
var PASTA = (typeof NO_SITE !== "undefined" && NO_SITE) ? "/app/" : "";
var KR = "7e_vip_resp", KE = "7e_vip_envios";
function ler(){ try{ return JSON.parse(localStorage.getItem(KR) || "{}") || {}; }catch(e){ return {}; } }
function grava(r){ try{ localStorage.setItem(KR, JSON.stringify(r)); }catch(e){} }
function id(){ var r = ler(); if(!r.id){ r.id = "vip-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8); grava(r); } return r.id; }
function faixa(){ try{ if(typeof resp !== "undefined" && resp && resp.faixa_idade) return resp.faixa_idade; }catch(e){}
  try{ var v = JSON.parse(localStorage.getItem("7e_nasc") || "{}"); if(v && v.a){ var i = new Date().getFullYear() - v.a; return i < 25 ? "18-24" : i < 35 ? "25-34" : i < 45 ? "35-44" : i < 55 ? "45-54" : i < 65 ? "55-64" : "65+"; } }catch(e){}
  return localStorage.getItem("7e_nasc_ok") === "pulou" ? "prefere não dizer" : "ainda não disse"; }
function chegou(){ try{ var s = JSON.parse(localStorage.getItem("7e_liberacao") || "{}"), f = s.fim || {}, n = 0; for(var k = 1; k <= 7; k++){ if(f[k] != null) n = k; } return n; }catch(e){ return 0; } }
function aparelho(){ var u = navigator.userAgent || ""; return /iPhone|iPad/i.test(u) ? "iPhone" : /Android/i.test(u) ? ((window.LIB && LIB.androidApp && LIB.androidApp()) ? "Android (app da Play)" : "Android (navegador)") : "computador"; }
/* manda para a planilha (e guarda uma cópia no celular, para conferir) */
function envia(etapa){
  var r = ler(), o = {}; try{ o = JSON.parse(localStorage.getItem("7e_vip_origem") || "{}") || {}; }catch(e){}
  var d = { evento:"pesquisa-vip", pesquisa:"vip-11-12", etapa:etapa, vip_id:id(), hora:new Date().toISOString(), origem:o.utm_source || "", campanha:o.utm_campaign || "",
    faixa_idade:faixa(), chegou_ate_fase:chegou(), aparelho:aparelho(), preco_antes:r.preco_antes || "", preco_depois:r.preco_depois || "", nota:r.nota == null ? "" : r.nota,
    surpresa_fase7_0a10:r.estrelas == null ? "" : r.estrelas, fase_que_mais_gostou:r.fase_gostou || "", quase_desistiu:r.quase || "", indicaria:r.indicaria || "" };
  try{ var L = JSON.parse(localStorage.getItem(KE) || "[]"); L.push(d); localStorage.setItem(KE, JSON.stringify(L.slice(-40))); }catch(e){}
  var url = window.PESQUISA_URL || ""; if(!url) return;   /* prévia, outro endereço ou ?teste: não grava na planilha de verdade */
  try{ fetch(url, { method:"POST", mode:"no-cors", headers:{ "Content-Type":"text/plain" }, body:JSON.stringify(d) }).catch(function(){}); }catch(e){}
}
window.VIP_ENVIA = envia;

var css = document.createElement("style");
css.textContent =
  "#vipx{position:fixed;inset:0;z-index:2147483000;background:rgba(8,13,36,.97);overflow-y:auto;-webkit-overflow-scrolling:touch;color:#f4ecdc;font-size:19px;line-height:1.4}" +
  "#vipx .vp{max-width:460px;margin:0 auto;padding:calc(22px + env(safe-area-inset-top)) 18px 40px;text-align:center}" +
  "#vipx .vp-md{width:84px;height:84px;margin:0 auto 8px;display:block}" +
  "#vipx h2{font:600 27px/1.25 Fraunces,Georgia,serif;margin:6px 0 10px;color:#f5c542}" +
  "#vipx h3{font:700 21px/1.3 inherit;margin:26px 0 10px}" +
  "#vipx p{margin:8px 0;font-size:19px}#vipx .vp-pq{font-size:18px;opacity:.85}" +
  "#vipx .vp-pres{background:rgba(245,197,66,.12);border:1.5px solid #f5c542;border-radius:18px;padding:12px 14px;margin:14px 0;font-weight:700}" +
  "#vipx .vp-ops{display:grid;gap:10px;grid-template-columns:1fr 1fr}#vipx .vp-ops.um{grid-template-columns:1fr}#vipx .vp-ops.n11{grid-template-columns:repeat(6,1fr);gap:6px}#vipx .vp-ops.n5{grid-template-columns:repeat(5,1fr);gap:6px}" +
  "#vipx .vp-ops button{font:inherit;font-size:19px;font-weight:700;min-height:56px;border-radius:16px;border:1.5px solid rgba(169,179,209,.45);background:rgba(255,255,255,.05);color:inherit;padding:6px 8px;cursor:pointer}" +
  "#vipx .vp-ops button.on{background:#f5c542;color:#15110a;border-color:#f5c542}" +
  "#vipx .vp-depois{display:block;width:100%;min-height:56px;margin:12px 0 0;border:2px solid rgba(244,236,220,.55);border-radius:18px;background:transparent;color:inherit;font:inherit;font-size:19px;font-weight:700;cursor:pointer}" +
  "#vipx .vp-go{display:block;width:100%;min-height:60px;margin:26px 0 0;border:0;border-radius:18px;background:#f5c542;color:#15110a;font:inherit;font-size:20px;font-weight:800;cursor:pointer}" +
  "#vipx .vp-go[disabled]{opacity:.4}#vipx .vp-err{color:#ffb4a8;min-height:24px;font-size:18px}" +
  "#vipbt{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147482500;min-height:56px;padding:0 22px;border-radius:30px;border:2px solid #15110a;background:#f5c542;color:#15110a;font:inherit;font-size:19px;font-weight:800;box-shadow:0 10px 30px rgba(0,0,0,.5);cursor:pointer}" +
  "#vipbt.vp-fluxo{position:relative;left:auto;bottom:auto;transform:none;display:block;margin:22px auto calc(28px + env(safe-area-inset-bottom));z-index:2}";
document.head.appendChild(css);

var PRECOS = ["R$ 14,90", "R$ 24,90", "R$ 34,90", "Não pagaria"];
function bts(nome, L, cls){ return '<div class="vp-ops ' + (cls || "") + '" data-q="' + nome + '">' + L.map(function(x){ return '<button type="button" data-v="' + x + '">' + x + '</button>'; }).join("") + '</div>'; }
function liga(c, cb){ c.querySelectorAll(".vp-ops").forEach(function(g){ g.onclick = function(ev){ var b = ev.target.closest("button"); if(!b) return; try{ click(); }catch(x){}
  g.querySelectorAll("button").forEach(function(x){ x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); }); cb(g.dataset.q, b.dataset.v); }; }); }
function tela(html){ var d = document.getElementById("vipx"); if(d) d.remove(); d = document.createElement("div"); d.id = "vipx"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true");
  d.innerHTML = '<div class="vp"><img class="vp-md" src="' + PASTA + 'mandala-7.webp" alt="7entidos">' + html + '</div>'; document.body.appendChild(d); d.scrollTop = 0; return d; }

/* ---------- 1 · o começo ---------- */
function comeco(){
  var d = tela('<h2>Você é VIP</h2><p>Esta pesquisa é só para vocês, o grupo VIP que está testando o 7entidos.</p>' +
    '<p class="vp-pres">Jogue até o fim, responda 6 perguntinhas e ganhe 1 mês de presente: a Recarga de Natal de 30 dias (R$ 19,90) no app.</p>' +
    '<p class="vp-pq">Pode inventar qualquer nome: a gente não quer saber quem você é, só a sua faixa de idade e a sua opinião sincera.</p>' +
    '<h3>Antes de começar: quanto você pagaria no app?</h3>' + bts("preco_antes", PRECOS) +
    '<p class="vp-err" role="status"></p><button type="button" class="vp-go" disabled>Começar o jogo</button>');
  var r = ler(), go = d.querySelector(".vp-go");
  liga(d, function(q, v){ r[q] = v; go.disabled = false; d.querySelector(".vp-err").textContent = ""; });
  go.onclick = function(){ if(!r.preco_antes) return; try{ click(); }catch(x){} r.inicio = r.inicio || new Date().toISOString(); grava(r); envia("comeco"); d.remove(); };
}

/* ---------- 2 · o fim ---------- */
var FASES = ["Fase 1","Fase 2","Fase 3","Fase 4","Fase 5","Fase 6","Fase 7"];
function fim(){
  if(document.getElementById("vipx") || localStorage.getItem("7e_vip_fim")) return;
  var bt = document.getElementById("vipbt"); if(bt) bt.remove();
  var d = tela('<h2>Agora, a sua opinião</h2><p>São 6 perguntinhas. No fim, o seu mês de presente fica ativo.</p>' +
    '<h3>Agora que você conheceu: quanto pagaria no app?</h3>' + bts("preco_depois", PRECOS) +
    '<h3>Que nota você dá para o app, de 0 a 10?</h3>' + bts("nota", ["0","1","2","3","4","5","6","7","8","9","10"], "n11") +
    '<h3>De qual fase você mais gostou?</h3>' + bts("fase_gostou", FASES) +
    '<h3>Em que momento você quase desistiu?</h3>' + bts("quase", ["Em nenhum"].concat(FASES)) +
    '<h3>Indicaria o 7entidos para uma amiga?</h3>' + bts("indicaria", ["Sim","Talvez","Não"], "um") +
    '<h3>Por último: de 0 a 10, quanto a Fase 7 te surpreendeu?</h3>' + bts("estrelas", ["0","1","2","3","4","5","6","7","8","9","10"], "n11") +
    '<p class="vp-err" role="status"></p><button type="button" class="vp-go">Enviar e ganhar o meu mês de presente</button>' +
    '<button type="button" class="vp-depois">Depois</button>');
  var r = ler();
  /* 21/12 · Vera (item 2): dá para responder depois; o botão 'Responder a pesquisa' continua na tela */
  d.querySelector(".vp-depois").onclick = function(){ try{ click(); }catch(x){} d.remove(); botaoFim(); };
  liga(d, function(q, v){ r[q] = (q === "nota" || q === "estrelas") ? +v : v; d.querySelector(".vp-err").textContent = ""; });
  d.querySelector(".vp-go").onclick = function(){
    var falta = ["preco_depois","nota","estrelas","fase_gostou","quase","indicaria"].filter(function(k){ return r[k] == null || r[k] === ""; });
    if(falta.length){ d.querySelector(".vp-err").textContent = "Falta responder " + (falta.length === 1 ? "1 pergunta" : falta.length + " perguntas") + "."; var g = d.querySelector('.vp-ops[data-q="' + falta[0] + '"]'); if(g) g.scrollIntoView({ block:"center", behavior:"smooth" }); return; }
    try{ click(); }catch(x){}
    r.fim = new Date().toISOString(); grava(r); envia("fim");
    /* a Recarga de Natal: 30 dias no app, uma por celular */
    var ate = Date.now() + 30 * 864e5, dt = new Date(ate);
    try{ if(!localStorage.getItem("7e_vip_recarga")){ var ja = Date.parse(localStorage.getItem("7e_premium_ate") || "") || 0; if(ja < ate) localStorage.setItem("7e_premium_ate", dt.toISOString()); localStorage.setItem("7e_vip_recarga", dt.toISOString()); } }catch(x){}
    try{ localStorage.setItem("7e_vip_fim", r.fim); localStorage.removeItem("7e_jornada_teste"); }catch(x){}
    var quando = String(dt.getDate()).padStart(2, "0") + "/" + String(dt.getMonth() + 1).padStart(2, "0");
    var t = tela('<h2>Obrigada!</h2><p>A sua opinião já chegou para a gente.</p><p class="vp-pres">O seu mês de presente (Recarga de Natal) está ativo até ' + quando + '.</p>' +
      '<p class="vp-pq">Pode continuar usando o app normalmente.</p><button type="button" class="vp-go">Voltar ao app</button>');
    t.querySelector(".vp-go").onclick = function(){ try{ click(); }catch(x){} t.remove(); };
  };
}
window.VIP_FIM = fim;
var agendou = false;
/* 21/12 · Vera (Sala 33, item 2): a pesquisa abria sozinha no meio da F7 (depois do 'Acertei? Sim' ou do 'Tem mais uma esperando') e cobria a surpresa seguinte.
   Agora ela só abre sozinha quando a F7 do dia termina ('Por hoje é tudo' / 'Amanhã tem mais guardado'); antes disso fica só o botão 'Responder a pesquisa'. */
var FIM_DIA = /Por hoje é tudo|Amanhã tem mais guardado/i;
function fimDoDia(){ var p = document.getElementById("palco") || document.body; if(!FIM_DIA.test(p.innerText || "")) return false;
  /* 22/12 · Vera (Yara 4.1, Luzia 7.1): na Yara e na Luzia a pesquisa só abre sozinha com a surpresa fechada (#f7cov) e nenhuma surpresa do dia sem resposta. A Duda não muda. */
  if(window.AMBIENTE !== "duda"){ var cov = document.getElementById("f7cov"); if(cov && cov.getClientRects().length) return false; }
  return true; }
function depoisDaSurpresa(){ try{ localStorage.setItem("7e_vip_f7", "1"); }catch(x){} if(agendou || localStorage.getItem("7e_vip_fim")) return; agendou = true;
  setTimeout(botaoFim, 600);
  var n = 0, t = setInterval(function(){ n++; if(localStorage.getItem("7e_vip_fim") || document.getElementById("vipx")){ clearInterval(t); return; }
    if(fimDoDia()){ clearInterval(t); setTimeout(fim, 2500); } else if(n > 900) clearInterval(t); }, 2000); }
/* 12/12 · Paola D: a pesquisa aparecia no fim da F6, ANTES da Fase 7, e pedia a nota da F7. Agora o botão só aparece depois que ela abriu a surpresa da F7 */
function botaoFim(){ if(document.getElementById("vipbt") || localStorage.getItem("7e_vip_fim") || localStorage.getItem("7e_vip_f7") !== "1") return;
  var b = document.createElement("button"); b.id = "vipbt"; b.type = "button"; b.textContent = "Responder a pesquisa"; b.onclick = function(){ try{ click(); }catch(x){} fim(); };
  /* 22/12 · Vera (Yara 4.1, Luzia 7.1): na Yara e na Luzia o botão entra no fim da página, depois do conteúdo, sem ficar preso por cima de "Ouvir de novo" e "Continuar". A Duda não muda. */
  if(true){ /* 22/12 17h · Ester: na Duda também */ b.className = "vp-fluxo"; var pl = document.getElementById("palco"), pb = document.getElementById("pularbtn"); var ref = pb && pl && pl.nextElementSibling === pb ? pb : pl;
    if(ref && ref.parentNode){ ref.parentNode.insertBefore(b, ref.nextSibling); return; } }
  document.body.appendChild(b); }

function liga7(){ ["f7eAcertei","f7eQuero","f7eHojeNao","f7eHojeNaoManha"].forEach(function(n){ var f = window[n]; if(typeof f !== "function" || f.__vip) return;
  var g = function(){ var x = f.apply(this, arguments); depoisDaSurpresa(); return x; }; g.__vip = true; window[n] = g; }); }

document.addEventListener("7e-fase-terminou", function(ev){ var n = ev && ev.detail && ev.detail.fase; setTimeout(function(){ envia("terminou a fase " + n); if(n >= 7) botaoFim(); }, 300); });
function inicia(){ liga7(); var r = ler();
  if(!r.aberto){ r.aberto = new Date().toISOString(); grava(r); envia("abriu o link"); }
  if(!r.preco_antes) comeco(); else botaoFim(); }
if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", function(){ setTimeout(inicia, 300); }); else setTimeout(inicia, 300);
setInterval(liga7, 3000);
})();
