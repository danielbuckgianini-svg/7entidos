/* =====================================================================
   7entidos · AVISO DE FIM DO PLANO · Bloco 5, item 1 (01/12, branch liberacao-fases)
   2 dias antes de o Pro ou o Premium (pago ou de presente) acabar, o app avisa uma vez:
   "Seu plano acaba em 2 dias, no dia DD/MM." + o que continua com ela.
   Regra do Google Play: sem preço, sem botão de compra, sem link para o site. Só o texto e "Fechar".
   Mostra uma vez por fim de plano (localStorage "7e_aviso_fim_plano" guarda o fim já avisado).
   Item 2: quando o plano acaba, uma tela "Seu plano terminou." (localStorage "7e_aviso_plano_acabou").
   ===================================================================== */
(function(){
if(typeof window.LIB === "undefined") return;
var K = "7e_aviso_fim_plano", DIA = 864e5;
function dataBR(ts){ var d = new Date(ts); return String(d.getDate()).padStart(2,"0") + "/" + String(d.getMonth()+1).padStart(2,"0"); }
function quandoAcaba(ate){ var a = new Date(LIB.agora()), d = new Date(ate);
  var dc = Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()) - Date.UTC(a.getFullYear(),a.getMonth(),a.getDate())) / DIA);
  return dc <= 0 ? "hoje" : dc === 1 ? "amanhã, no dia " + dataBR(ate) : "em " + dc + " dias, no dia " + dataBR(ate); }
function confere(){
  var p = LIB.plano(); if(p.tipo === "gratis" || !p.ate) return;
  var falta = p.ate - LIB.agora(); if(falta <= 0 || falta > 2*DIA) return;
  var ja = null; try{ ja = localStorage.getItem(K); }catch(e){}
  if(ja === String(p.ate) || document.getElementById("aviso-fim-plano")) return;
  try{ localStorage.setItem(K, String(p.ate)); }catch(e){}
  /* 02/12 · Bloco C: assinatura do Google Play que renova sozinha → "A gente te avisa 2 dias antes de renovar" */
  var g = null; try{ g = JSON.parse(localStorage.getItem("7e_play") || "null"); }catch(e){}
  var renova = g && g.renova && g.ate && Math.abs(Date.parse(g.ate) - p.ate) < 60e3;
  if(renova) return avisoRenova(p, g);
  /* 05/12 · PASSE de 30 dias (só no teste): faltando 2 dias, botão "Recarregar" que abre a compra do próprio Google Play (sem link, sem site) */
  var passe = g && g.produto && /^passe_/.test(g.produto) && g.ate && Math.abs(Date.parse(g.ate) - p.ate) < 60e3 &&
    window.PLANOS_PLAY && PLANOS_PLAY.passeLigado && PLANOS_PLAY.passeLigado() && PLANOS_PLAY.disponivel;
  if(passe) return avisoPasse(p, g);
  var d = document.createElement("div"); d.id = "aviso-fim-plano"; d.setAttribute("role","dialog"); d.setAttribute("aria-label","Aviso do seu plano");
  d.innerHTML = '<div class="afp-cx"><b class="afp-t">Seu plano acaba ' + quandoAcaba(p.ate) + '.</b>' +
    '<p>Tudo o que você já fez continua com você, e as fases que já abriram continuam abertas.</p>' +
    '<button type="button" class="afp-ok">Fechar</button></div>';
  d.querySelector(".afp-ok").onclick = function(){ try{ click(); }catch(e){} d.remove(); };
  document.body.appendChild(d);
}
/* o aviso do Passe: acaba em X; "Recarregar" soma mais 30 dias pela Google Play */
function avisoPasse(p, g){
  var nome = p.tipo === "premium" ? "Premium" : "Pro";
  var d = document.createElement("div"); d.id = "aviso-fim-plano"; d.setAttribute("role","dialog"); d.setAttribute("aria-label","Aviso da sua Recarga");
  d.innerHTML = '<div class="afp-cx"><b class="afp-t">Sua Recarga ' + (p.tipo === "premium" ? "Premium " : "") + 'acaba ' + quandoAcaba(p.ate) + '.</b>' +
    '<p>Sem mensalidade. Sem cobrança escondida. Acabou? Recarrega se quiser.</p>' +
    '<p>Se não recarregar, tudo o que você já fez continua com você, e as fases que já abriram continuam abertas.</p>' +
    '<p class="afp-msg" aria-live="polite"></p>' +
    '<button type="button" class="afp-ok afp-rec">Recarregar</button><br><button type="button" class="afp-ok afp-sec">Agora não</button></div>';
  var msg = d.querySelector(".afp-msg"), bt = d.querySelector(".afp-rec");
  d.querySelector(".afp-sec").onclick = function(){ try{ click(); }catch(e){} d.remove(); };
  bt.onclick = function(){
    bt.disabled = true; msg.textContent = "Abrindo a Google Play…";
    PLANOS_PLAY.comprar(g.produto).then(function(r){
      if(r && r.ok){ msg.textContent = "Pronto! Sua Recarga vale até " + dataBR(Date.parse(r.ate) || r.ate) + "."; bt.remove();
        d.querySelector(".afp-sec").textContent = "Fechar";
        try{ window.dispatchEvent(new CustomEvent("7e-plano")); }catch(e){} }
      else { bt.disabled = false; msg.textContent = r && r.erro === "desistiu" ? "" : "Não deu certo agora. Tente de novo daqui a pouco."; }
    }).catch(function(){ bt.disabled = false; msg.textContent = "Não deu certo agora. Tente de novo daqui a pouco."; });
  };
  document.body.appendChild(d);
}
/* o aviso de renovação (só assinatura do Google Play): quando renova, quanto custa (preço do Google) e onde cancelar */
function avisoRenova(p, g){
  var nome = p.tipo === "premium" ? "Premium" : "Pro";
  function mostra(preco){
    if(document.getElementById("aviso-fim-plano")) return;
    var d = document.createElement("div"); d.id = "aviso-fim-plano"; d.setAttribute("role","dialog"); d.setAttribute("aria-label","Aviso do seu plano");
    d.innerHTML = '<div class="afp-cx"><b class="afp-t">Seu ' + nome + ' renova ' + quandoAcaba(p.ate) + '.</b>' +
      '<p>A renovação é feita pelo Google Play' + (preco ? ', no valor de <b>' + preco + '</b>' : '') + '.</p>' +
      '<p>Se quiser cancelar, é na Play Store: toque na sua foto › Pagamentos e assinaturas › Assinaturas. Tudo o que você já fez continua com você.</p>' +
      '<button type="button" class="afp-ok">Fechar</button></div>';
    d.querySelector(".afp-ok").onclick = function(){ try{ click(); }catch(e){} d.remove(); };
    document.body.appendChild(d);
  }
  var pp = window.PLANOS_PLAY && PLANOS_PLAY.precos ? PLANOS_PLAY.precos() : Promise.resolve(null);
  var limite = new Promise(function(r){ setTimeout(function(){ r(null); }, 2500); });
  Promise.race([pp, limite]).catch(function(){ return null; }).then(function(r){ var x = r && g.produto && r[g.produto]; mostra(x ? x.texto + (x.anual ? " por ano" : " por mês") : ""); });
}
var css = document.createElement("style");
css.textContent = "#aviso-fim-plano{position:fixed;inset:0;z-index:9995;background:rgba(5,9,26,.72);display:flex;align-items:center;justify-content:center;padding:16px}" +
  ".afp-cx{width:100%;max-width:440px;background:#111b3d;border:1.5px solid rgba(245,197,66,.6);border-radius:20px;padding:22px 20px;color:#f6efe2;font:17px/1.5 Manrope,system-ui,sans-serif;text-align:center}" +
  ".afp-t{display:block;font:600 22px/1.3 Fraunces,Georgia,serif;margin-bottom:10px}.afp-cx p{margin:0 0 16px}" +
  ".afp-ok{all:unset;cursor:pointer;min-height:56px;padding:0 28px;border-radius:999px;background:#f5c542;color:#15110a;font-weight:800;font-size:17px;display:inline-flex;align-items:center;font-size:18px}" +
  ".afp-sec{background:transparent;color:#f6efe2;border:1.5px solid rgba(246,239,226,.5);margin-top:12px}.afp-ok[disabled]{opacity:.6}.afp-msg:empty{display:none}";
document.head.appendChild(css);
/* ---------- Bloco 5, item 2 · quando o Pro ou o Premium acaba ----------
   Uma tela, uma vez: o que continua com ela e quando a próxima fase abre (régua sem castigo, de liberacao.js).
   Só texto e "Fechar": sem preço, sem compra, sem link para o site, sem nome de plano. */
var K2 = "7e_aviso_plano_acabou";
function confereFim(){
  var p = LIB.plano(), a = p.anterior; if(p.tipo !== "gratis" || !a) return;
  if(LIB.agora() - a.ate > 60*DIA) return;                       /* só para quem acabou de perder o plano */
  var ja = null; try{ ja = localStorage.getItem(K2); }catch(e){}
  if(ja === String(a.ate) || document.getElementById("aviso-fim-plano")) return;
  try{ localStorage.setItem(K2, String(a.ate)); }catch(e){}
  var n = LIB.atual(), i = LIB.info(n), prox = "";
  if(n >= 3 && !i.terminou && i.trancada) prox = '<p>As próximas fases abrem de novo quando você tiver um plano.</p>';   /* 02/12 · regra nova do Grátis */
  else if(n >= 3 && !i.terminou && !i.aberta && i.abreEm != null) prox = '<p>A Fase ' + n + ' abre ' + LIB.quando(i.abreEm) + '.</p>';
  else if(n >= 3 && i.aberta && n < 7 && !i.terminou) prox = '<p>A Fase ' + n + ' já está aberta para você.</p>';
  var f7 = LIB.info(7).aberta ? '<p>Na Fase 7, você continua recebendo a sua sensação da manhã.</p>' : '';
  var d = document.createElement("div"); d.id = "aviso-fim-plano"; d.setAttribute("role","dialog"); d.setAttribute("aria-label","Aviso do seu plano");
  d.innerHTML = '<div class="afp-cx"><b class="afp-t">Seu plano terminou.</b>' +
    '<p>Tudo o que você já fez continua com você, e as fases que já abriram continuam abertas.</p>' + prox + f7 +
    '<button type="button" class="afp-ok">Fechar</button></div>';
  d.querySelector(".afp-ok").onclick = function(){ try{ click(); }catch(e){} d.remove(); };
  document.body.appendChild(d);
}
function confereTudo(){ confere(); confereFim(); }
window.avisoFimPlanoConfere = confereTudo;
if(document.readyState !== "loading") setTimeout(confereTudo, 1500); else addEventListener("DOMContentLoaded", function(){ setTimeout(confereTudo, 1500); });
document.addEventListener("visibilitychange", function(){ if(!document.hidden) confereTudo(); });

})();
