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
