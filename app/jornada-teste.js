/* =====================================================================
   7entidos · SÓ NA PRÉVIA · teste da jornada inteira (Fase 1 à 7), pedido do Daniel em 08/12
   Link: /app/?previa&limpo&jornada&zero
     · jornada → tudo liberado neste celular: sem esperas entre as fases e sem trava do Pro/Premium.
                 Fica guardado ("7e_jornada_teste") até apagar os dados do navegador.
     · zero    → começa do zero como usuária nova: apaga tudo o que o app guardou neste celular (só as chaves "7e_"),
                 uma vez por aba, e tira o "zero" do endereço (recarregar a página não apaga de novo).
   Fora da prévia (7entidos.com.br sem ?previa, ou com ?publico) este arquivo não faz nada.
   Carrega antes de todos os outros arquivos do app.
   ===================================================================== */
(function(){
var q = location.search;
var previa = (!/^(www\.)?7entidos\.com\.br$/i.test(location.hostname) || /[?&]previa/.test(q)) && !/[?&]publico/.test(q);
window.JORNADA_TESTE = false;
/* 11/12 · CÓDIGO DE TESTE DA RECARGA (ok do Daniel 08h47, só para o time): /app/?previa&recarga-teste
   O app fica igual ao oficial (sem barra nem botões de teste), com a Recarga de teste neste celular e sem espera entre as fases.
   Não passa pelo servidor de pagamento, não é venda, não é o VOLTEI e não envia nada para a medição. */
var recargaTeste = /[?&]recarga-teste\b/.test(q) && (/[?&]previa/.test(q) || !/^(www\.)?7entidos\.com\.br$/i.test(location.hostname));
if(recargaTeste){ try{ localStorage.setItem("7entidos-estatisticas-v2", "recusado");   /* celular de teste: as visitas não entram nas estatísticas */
  localStorage.setItem("7e_jornada_teste", "1"); window.JORNADA_TESTE = true; sessionStorage.setItem("7e_previa_fase1", "1"); }catch(e){} return; }
/* 11/12 19h · LINK VIP DA PESQUISA (Daniel 17h12-18h17, pendencias/sala33-link-pesquisa-1112): /app/?vip=1
   Vale no site oficial. Na 1ª vez neste celular: começa do zero (fica só o que ela pagou, o consentimento e o som), e o app inteiro
   (F1 a F7 + baú) fica liberado, sem esperar o dia e sem trava de Recarga, até ela responder a pesquisa do fim (vip.js).
   Depois de responder: ganha a Recarga de Natal (30 dias) e o app volta ao normal. */
try{
  var VIP_FICA = /^7e_(origem|plano|planos_compra|play|play_passes|premium|pix_usados|passe_ligado|twa|pessoa|app_campanha|uso$|ia_uso|fila_envio|publico|musica|fundo|guia_ios|video_abertura|vip_recarga)/;
  if(/[?&]vip\b/.test(q) && !localStorage.getItem("7e_vip")){
    var tv = []; for(var iv = 0; iv < localStorage.length; iv++){ var kv = localStorage.key(iv); if(kv && kv.indexOf("7e_") === 0 && !VIP_FICA.test(kv)) tv.push(kv); }
    tv.forEach(function(k){ localStorage.removeItem(k); });
    localStorage.setItem("7e_vip", "1"); localStorage.setItem("7e_vip_desde", String(Date.now()));
    var utm = {}; q.replace(/[?&](utm_[a-z]+)=([^&]*)/g, function(_, a, b){ utm[a] = decodeURIComponent(b); return _; }); localStorage.setItem("7e_vip_origem", JSON.stringify(utm));
  }
  if(localStorage.getItem("7e_vip") === "1" && !localStorage.getItem("7e_vip_fim")){
    window.VIP = true; window.JORNADA_TESTE = true; localStorage.setItem("7e_jornada_teste", "1"); sessionStorage.setItem("7e_previa_fase1", "1"); return; }
}catch(e){}
if(!previa) return;
var K = "7e_jornada_teste";
try{
  if(/[?&]zero\b/.test(q) && sessionStorage.getItem("7e_zero_feito") !== "1"){
    var tira = [];
    for(var i = 0; i < localStorage.length; i++){ var k = localStorage.key(i); if(k && k.indexOf("7e_") === 0) tira.push(k); }
    tira.forEach(function(k){ localStorage.removeItem(k); });
    sessionStorage.setItem("7e_zero_feito", "1");
  }
  if(/[?&]jornada\b/.test(q)) localStorage.setItem(K, "1");
  if(/[?&]zero\b/.test(q) && history.replaceState){
    var nq = q.replace(/([?&])zero\b(=[^&]*)?&?/, "$1").replace(/[?&]$/, "");
    history.replaceState(null, "", location.pathname + nq + location.hash);
  }
  window.JORNADA_TESTE = localStorage.getItem(K) === "1";
  /* a prévia costuma abrir direto na Fase 3 em modo teste; na jornada, começa pela Fase 1 de verdade (ficha de verdade) */
  if(window.JORNADA_TESTE) sessionStorage.setItem("7e_previa_fase1", "1");
}catch(e){}
})();
