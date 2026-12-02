/* =====================================================================
   7entidos · DE ONDE VEM O PLANO · 02/12, Bloco C
   A pessoa pode ter plano por mais de um caminho ao mesmo tempo:
     · "play" : assinatura do Google Play (app Android, cobranca-play.js)
     · "pix"  : código comprado no site e digitado em "Resgatar código" (resgatar.js)
   Cada caminho fica guardado separado em "7e_plano_origens" (um nunca apaga o outro).
   Em "7e_plano" (o que o liberacao.js lê) fica sempre o MELHOR que estiver valendo:
   o plano mais alto (Premium > Pro); empatou, a data mais longe.
   Se nenhum vale mais, fica o que acabou por último (para as regras de fim de plano).
   ===================================================================== */
(function(){
var K = "7e_plano_origens", K_PLANO = "7e_plano", ORDEM = { pro:1, premium:2 };
function ler(k){ try{ return JSON.parse(localStorage.getItem(k) || "null"); }catch(e){ return null; } }
function grava(k,v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
function ms(v){ var t = v ? Date.parse(v) : NaN; return isNaN(t) ? (typeof v === "number" ? v : 0) : t; }

function origens(){
  var o = ler(K) || {};
  /* migração: quem já tinha "7e_plano" antes deste arquivo */
  var p = ler(K_PLANO);
  if(p && ORDEM[p.tipo] && p.ate){ var de = p.origem || "pix"; if(!o[de]) o[de] = { tipo:p.tipo, ate:p.ate }; }
  return o;
}
function melhor(o, agora){
  var ativo = null, ultimo = null, k, x;
  for(k in o){ x = o[k]; if(!x || !ORDEM[x.tipo] || !ms(x.ate)) continue;
    if(ms(x.ate) > agora){ if(!ativo || ORDEM[x.tipo] > ORDEM[ativo.x.tipo] || (x.tipo === ativo.x.tipo && ms(x.ate) > ms(ativo.x.ate))) ativo = { de:k, x:x }; }
    else if(!ultimo || ms(x.ate) > ms(ultimo.x.ate)) ultimo = { de:k, x:x };
  }
  return ativo || ultimo;
}
function recalcula(){
  var o = origens(), m = melhor(o, Date.now());
  grava(K, o);
  if(m) grava(K_PLANO, { tipo:m.x.tipo, ate:new Date(ms(m.x.ate)).toISOString(), origem:m.de });
  return m ? { tipo:m.x.tipo, ate:ms(m.x.ate), origem:m.de } : null;
}
/* grava o plano de um caminho ("play" ou "pix") e recalcula o melhor */
function gravaOrigem(de, p){
  if(!p || !ORDEM[p.tipo] || !ms(p.ate)) return recalcula();
  var o = origens(); o[de] = { tipo:p.tipo, ate:new Date(ms(p.ate)).toISOString() };
  grava(K, o);
  var r = recalcula();
  try{ window.dispatchEvent(new CustomEvent("7e-plano", { detail:r })); }catch(e){}
  return r;
}
window.PLANO7E = { grava:gravaOrigem, recalcula:recalcula, origens:origens };
recalcula();   /* ao abrir: se o plano mais alto acabou, o outro que ainda vale assume */
})();
