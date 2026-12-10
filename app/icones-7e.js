/* 04/12 noite · Ícones de linha dourada do 7entidos (os desenhos escolhidos pelo Daniel na Sala dos Ícones).
   Uso: ICONE7("soc") devolve um <svg> pequeno, dourado, só de linha. Regra do Daniel: nada com um elemento só
   (texto + ícone, texto + foto ou texto + áudio). Quando a foto/ícone final do Canva chegar, ela pode entrar no lugar. */
(function(){
var D = {
  pessoas:'<circle cx="30" cy="26" r="9"/><circle cx="52" cy="28" r="8"/><path d="M14 66c2-14 10-20 16-20s14 6 16 20"/><path d="M40 66c2-12 7-17 12-17s11 5 13 17"/>',
  olho:'<path d="M10 40c10 10 50 10 60 0"/><path d="M18 46l-5 6M32 50l-2 7M48 50l2 7M62 46l5 6"/>',
  toque:'<path d="M30 66V30a5 5 0 0 1 10 0v18"/><path d="M40 34a5 5 0 0 1 10 0v14M50 38a5 5 0 0 1 10 0v12c0 10-6 16-16 16h-6c-8 0-12-6-16-12l-6-10a5 5 0 0 1 8-4l6 6"/><path d="M22 18l4 5M40 10v6M58 18l-4 5"/>',
  presente:'<rect x="14" y="32" width="52" height="34" rx="3"/><path d="M10 24h60v8H10zM40 24v42"/><path d="M40 24c-6-12-20-10-14 0M40 24c6-12 20-10 14 0"/>',
  montanha:'<path d="M8 66l22-36 12 18 8-12 22 30z"/><path d="M42 48V14l14 6-14 6"/>',
  ampulheta:'<path d="M22 10h36M22 70h36"/><path d="M26 10c0 18 28 20 28 30S26 52 26 70M54 10c0 18-28 20-28 30s28 12 28 30"/>',
  interroga:'<path d="M28 28a12 12 0 1 1 18 10c-4 3-6 5-6 11"/><circle cx="40" cy="62" r="2.5"/>',
  mala:'<rect x="14" y="26" width="52" height="38" rx="5"/><path d="M30 26v-8h20v8M14 42h52"/>',
  casinha:'<path d="M12 38L40 14l28 24"/><path d="M18 34v30h44V34"/><path d="M34 64V48h12v16"/>',
  coracoes:'<path d="M28 60S10 48 10 34a9 9 0 0 1 18-3 9 9 0 0 1 18 3c0 14-18 26-18 26z"/><path d="M54 44s-10-7-10-15a5.5 5.5 0 0 1 10-2 5.5 5.5 0 0 1 10 2c0 8-10 15-10 15z"/>',
  calendario:'<rect x="12" y="18" width="56" height="48" rx="5"/><path d="M12 32h56M26 12v12M54 12v12"/><path d="M28 48l8 8 16-16"/>',
  /* cata-vento, no mesmo estilo (pedido do Daniel para "Foi quando eu era criança") */
  catavento:'<path d="M40 38L40 12l14 14zM42 40h26L56 54zM40 42v26L26 56zM38 40H12l12-14z"/><circle cx="40" cy="40" r="3"/><path d="M40 44v28"/>',
  lapis:'<path d="M16 64l6-18 32-32 12 12-32 32z"/><path d="M48 20l12 12M22 46l12 12"/>',
  brilho:'<path d="M40 8c3 18 14 29 32 32-18 3-29 14-32 32-3-18-14-29-32-32 18-3 29-14 32-32z"/>',
  seta:'<path d="M66 40H16M32 22L14 40l18 18"/>',
  estrela:'<path d="M40 10l9 19 21 3-15 14 4 21-19-10-19 10 4-21-15-14 21-3z"/>',
  trofeu:'<path d="M26 14h28v16a14 14 0 0 1-28 0z"/><path d="M26 18H14c0 10 6 14 12 14M54 18h12c0 10-6 14-12 14"/><path d="M40 44v10M28 66h24l-2-12H30z"/>',
  mandala:'<circle cx="40" cy="40" r="26"/><circle cx="40" cy="40" r="8"/><path d="M40 14v18M40 48v18M14 40h18M48 40h18M22 22l12 12M46 46l12 12M58 22L46 34M34 46L22 58"/>',
  balao:'<path d="M14 18h52v34H34l-14 12V52h-6z"/><circle cx="28" cy="35" r="2.5"/><circle cx="40" cy="35" r="2.5"/><circle cx="52" cy="35" r="2.5"/>'
};
/* nomes do app → desenho */
var NOMES = { soc:"pessoas", pau:"olho", sen:"toque", con:"presente", des:"montanha", jei:"ampulheta", outra:"interroga",
  viagem:"mala", casa:"casinha", alguem:"coracoes", recente:"calendario", crianca:"catavento" };
window.ICONE7 = function(k, cls){ var d = D[NOMES[k] || k]; if(!d) return "";
  return '<svg class="ic7 ' + (cls || "") + '" viewBox="0 0 80 80" aria-hidden="true" focusable="false">' + d + '</svg>'; };
/* 10/12 · Sala 33 (só na PRÉVIA): IC7(emoji, desenho) troca o emoji pelo ícone de traço fino na cor do texto em volta.
   Fora da prévia devolve o próprio emoji (oficial sem mudança). Emoji sem desenho no conjunto fica como está. */
window.IC7 = function(em, k){ var pv = false; try{ pv = typeof PREVIA !== "undefined" && PREVIA; }catch(x){}
  return pv && D[NOMES[k] || k] ? window.ICONE7(k, "c") : em; };
var css = document.createElement("style");
css.textContent = ".ic7{width:34px;height:34px;flex:none;stroke:#f5c542;fill:none;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round;vertical-align:middle}" +
  ".ic7.g{width:64px;height:64px;stroke-width:2.2}.ic7.p{width:26px;height:26px;stroke-width:3}" +
  ".ic7.c{width:1.35em;height:1.35em;stroke:currentColor;stroke-width:4;vertical-align:-.3em}";
document.head.appendChild(css);
})();
