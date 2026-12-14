/* =====================================================================
   7entidos · CARTÃO "Para os seus filhos" (14/12, decisão do Daniel 20h28) · DESLIGADO até o ok do Daniel
   Leva à página do 7entidos Kids na loja. O Kids é um app separado que entra com a mesma conta e o mesmo plano.
   - Escondido enquanto o Kids não tiver página na Play (KIDS_PACOTE vazio).
   - No app Android: abre direto a página do Kids na Google Play (o app Android nunca aponta para o site).
   - No navegador: só aparece quando existir a página de baixar do Kids com etiqueta (KIDS_SITE).
   - Sem preço, sem botão de compra, sem link de planos.
   - Uso: CARTAO_KIDS.montar(elementoOndeEntra). Nada é colocado sozinho na tela.
   ===================================================================== */
(function(){
var KIDS_PACOTE = "";   /* nome do pacote do Kids na Play, quando existir (ex.: "br.com.setentidos.kids") */
var KIDS_SITE = "";     /* ex.: "https://7entidos.com.br/baixar-kids?utm_source=app&utm_medium=cartao&utm_campaign=kids" */
function noAndroid(){ return (document.referrer || "").indexOf("android-app://") === 0 || !!(window.PLANOS_PLAY && PLANOS_PLAY.disponivel); }
function link(){
  if(noAndroid()) return KIDS_PACOTE ? "https://play.google.com/store/apps/details?id=" + encodeURIComponent(KIDS_PACOTE) + "&referrer=" + encodeURIComponent("utm_source=app7entidos&utm_medium=cartao&utm_campaign=kids") : "";
  return KIDS_SITE;
}
window.CARTAO_KIDS = {
  link: link,
  montar: function(onde){
    var u = link(); if(!u || !onde || document.getElementById("cartao-kids")) return null;
    var c = document.createElement("div"); c.id = "cartao-kids";
    c.innerHTML = '<style>#cartao-kids{background:#F4ECDC;color:#0A1128;border-radius:18px;padding:18px;margin:14px 0;font-size:18px;line-height:1.4}'
      + '#cartao-kids h3{margin:0 0 6px;font-size:22px}#cartao-kids p{margin:0 0 12px}'
      + '#cartao-kids a{display:flex;align-items:center;justify-content:center;min-height:56px;border-radius:14px;background:#0A1128;color:#F4ECDC;text-decoration:none;font-weight:700}</style>'
      + '<h3>Para os seus filhos</h3><p>O 7entidos Kids é um app à parte, feito para crianças. Entra com a mesma conta e o mesmo plano.</p>'
      + '<a target="_blank" rel="noopener">Ver o 7entidos Kids na loja</a>';
    c.querySelector("a").href = u;
    onde.appendChild(c); return c;
  }
};
})();
