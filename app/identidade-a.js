/* =====================================================================
   7entidos · IDENTIDADE A "CAFUNÉ" (quente e afetiva) + 4 itens da B · 10/12 noite, Sala 33 · SÓ NA PRÉVIA
   Pendência sala33-hackathon-1012, campo specIdentidade (aprovada). Branch identidade-a-1012.
   SÓ VISUAL: cores, letras, botões, ícones e desenhos. Não muda nenhuma regra, conta, ordem ou texto das fases
   (a única troca de texto é o rótulo dos botões "▶ Ouvir", que vira "Ouvir em voz alta", com o mesmo áudio gravado).
   · Paleta (as cores vêm do luzes.js, luz "cafune"): creme #FBF4EA fundo · café #2B1D16 texto · terracota #B4532A botão
     · folha #4E6B3A plantinha · mel #E8A33D brilho (nunca texto) · argila #F1D9C9 cartões.
   · Letras: títulos Fraunces 700 (28 a 34 px, nunca abaixo de 26); texto Nunito Sans 20 px; botão 21 px; nada abaixo de 16 px.
     As duas letras ficam guardadas no próprio app (app/fontes), não dependem do Google.
   · Botões: principal cheio em terracota, bem redondo, largura toda, com "→"; secundário com contorno terracota.
   · Da B: texto 20 px; barra fina de andamento no topo da fase; seta no botão principal; botão de ouvir com alto-falante.
   · Desenhos: plantinha em vaso de barro (folhas verde-folha, flor mel), baú marrom com fecho mel, selo do 7,
     carta da Fase 7 em creme sobre fundo café-escuro.
   Para comparar com as luzes antigas: ?previa&luz=manha | tarde | noite (aí esta identidade sai). ?luz=auto volta à Cafuné.
   ===================================================================== */
(function(){
if(typeof PREVIA === "undefined" || !PREVIA) return;
var luz = document.documentElement.dataset.luz;
if(luz && luz !== "cafune") return;
var H = document.documentElement; H.classList.add("idA");
var PASTA = (typeof NO_SITE !== "undefined" && NO_SITE) ? "/app/" : "";

var C = { creme:"#FBF4EA", cafe:"#2B1D16", terra:"#B4532A", terraEsc:"#9a4522", folha:"#4E6B3A", folha2:"#6E8F52", mel:"#E8A33D", argila:"#F1D9C9", suave:"#5a463a" };

/* ---------- desenhos (SVG) ---------- */
function svgUrl(s){ return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s); }
/* plantinha em 7 etapas: 1 broto · 2 muda · 3 folhas · 4 botão · 5 abrindo · 6 flor · 7 flor cheia */
function planta(n, fundo){
  n = Math.max(1, Math.min(7, n || 1));
  var topo = [0, 96, 82, 64, 52, 44, 40, 36][n];
  var p = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -10 150 250">' + (fundo ? '<rect y="-10" width="150" height="250" rx="22" fill="' + fundo + '"/>' : "") +
    '<path d="M75 128 C74 ' + (topo + 30) + ' 76 ' + (topo + 14) + ' 75 ' + topo + '" stroke="' + C.folha + '" stroke-width="5" fill="none" stroke-linecap="round"/>';
  if(n === 1) p += '<path d="M75 104 C64 102 58 94 58 86 C68 86 74 94 75 104 Z" fill="' + C.folha + '"/><path d="M75 100 C86 98 92 90 92 82 C82 82 76 90 75 100 Z" fill="' + C.folha2 + '"/>';
  if(n >= 2) p += '<path d="M75 112 C58 110 46 100 44 86 C60 86 72 96 75 112 Z" fill="' + C.folha + '"/><path d="M75 104 C92 102 104 92 106 78 C90 78 78 88 75 104 Z" fill="' + C.folha2 + '"/>';
  if(n >= 3) p += '<path d="M75 88 C52 86 36 70 34 50 C56 50 72 66 75 88 Z" fill="' + C.folha + '"/><path d="M75 76 C96 74 112 58 114 38 C92 38 78 54 75 76 Z" fill="' + C.folha2 + '"/>';
  if(n >= 5) p += '<path d="M75 66 C60 64 50 54 48 42 C62 42 72 52 75 66 Z" fill="' + C.folha2 + '"/>';
  if(n === 4) p += '<ellipse cx="75" cy="' + (topo - 2) + '" rx="6" ry="9" fill="' + C.folha2 + '"/><ellipse cx="75" cy="' + (topo - 6) + '" rx="4" ry="5" fill="' + C.mel + '"/>';
  if(n === 5) p += '<circle cx="75" cy="' + (topo - 4) + '" r="9" fill="' + C.mel + '"/><path d="M68 ' + topo + ' Q75 ' + (topo + 8) + ' 82 ' + topo + '" fill="' + C.folha2 + '"/>';
  if(n >= 6){ var r = n === 7 ? 15 : 12, cy = topo - 6, pet = "";
    for(var i = 0; i < 6; i++){ var a = i * Math.PI / 3; pet += '<circle cx="' + (75 + Math.cos(a) * r * .8).toFixed(1) + '" cy="' + (cy + Math.sin(a) * r * .8).toFixed(1) + '" r="' + (r * .62).toFixed(1) + '" fill="' + C.mel + '"/>'; }
    p += pet + '<circle cx="75" cy="' + cy + '" r="' + (r * .5).toFixed(1) + '" fill="' + C.terra + '"/>'; }
  if(n === 7) p += '<circle cx="42" cy="40" r="3" fill="' + C.mel + '" opacity=".8"/><circle cx="112" cy="58" r="2.5" fill="' + C.mel + '" opacity=".8"/>';
  p += '<path d="M38 128 H112 L104 178 H46 Z" fill="' + C.terra + '"/><rect x="32" y="122" width="86" height="14" rx="7" fill="' + C.terraEsc + '"/></svg>';
  return p;
}
function bau(aberto){
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 130">' +
    (aberto ? '<path d="M24 52 C26 22 50 6 80 6 C110 6 134 22 136 52 Z" fill="#8a4b2a" transform="translate(0 -16) rotate(-10 20 58)"/><ellipse cx="80" cy="60" rx="54" ry="10" fill="' + C.mel + '" opacity=".75"/>'
            : '<path d="M20 58 C20 30 46 14 80 14 C114 14 140 30 140 58 Z" fill="#8a4b2a"/>') +
    '<rect x="18" y="56" width="124" height="62" rx="14" fill="#a65a33"/><rect x="18" y="56" width="124" height="12" fill="#7a3f22"/>' +
    '<rect x="66" y="50" width="28" height="34" rx="8" fill="' + C.mel + '"/><circle cx="80" cy="66" r="5" fill="' + C.cafe + '"/>' +
    (aberto ? "" : '<path d="M34 34 C44 26 60 21 74 20" stroke="' + C.mel + '" stroke-width="4" stroke-linecap="round" fill="none" opacity=".7"/>') + '</svg>';
}
function selo(tam){
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 56" width="' + (tam || 56) + '" height="' + (tam || 56) + '"><circle cx="28" cy="28" r="26" fill="' + C.terra + '"/>' +
    '<circle cx="28" cy="28" r="19" fill="none" stroke="' + C.mel + '" stroke-width="2"/><text x="28" y="37" font-family="Fraunces,Georgia,serif" font-size="26" font-weight="700" fill="' + C.creme + '" text-anchor="middle">7</text></svg>';
}
function icone(tam){
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 54 54" width="' + tam + '" height="' + tam + '" role="img" aria-label="7entidos"><rect width="54" height="54" rx="14" fill="' + C.terra + '"/>' +
    '<text x="22" y="41" font-family="Fraunces,Georgia,serif" font-size="34" font-weight="700" fill="' + C.creme + '" text-anchor="middle">7</text>' +
    '<path d="M34 38 C34 26 42 20 47 19 C47 30 42 36 34 38 Z" fill="' + C.mel + '"/></svg>';
}
window.IDA = { planta:planta, bau:bau, selo:selo, icone:icone };

/* ---------- letras guardadas no app ---------- */
var css = document.createElement("style"); css.id = "idA-css";
var fl = function(f){ return "url(" + PASTA + "fontes/" + f + ") format('woff2')"; };
var FR = "Fraunces,Georgia,serif", NU = "'Nunito Sans',system-ui,sans-serif";
var ALTO = "url(\"" + svgUrl('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="#000"/><path d="M16 8.5c1.3 1 2 2.2 2 3.5s-.7 2.5-2 3.5M18.5 6c2 1.6 3 3.6 3 6s-1 4.4-3 6" stroke="#000" stroke-width="2" fill="none" stroke-linecap="round"/></svg>') + "\")";
css.textContent = [
"@font-face{font-family:Fraunces;font-weight:100 900;font-style:normal;font-display:swap;src:" + fl("fraunces-wght.woff2") + "}",
"@font-face{font-family:'Nunito Sans';font-weight:200 1000;font-style:normal;font-display:swap;src:" + fl("nunito-sans-wght.woff2") + "}",

/* fundo creme liso, sem grade nem brilho azul */
"html.idA body::before{display:none!important}",
"html.idA body::after{background:radial-gradient(circle,rgba(232,163,61,.10),transparent 65%)!important}",
"html.idA,html.idA body{background:" + C.creme + "!important;color:" + C.cafe + "!important}",

/* texto: Nunito Sans 20 px, nada abaixo de 16 px */
"html.idA body,html.idA #palco,html.idA #palco p,html.idA #palco li,html.idA #palco label,html.idA #palco span,html.idA #palco small,html.idA #palco input,html.idA #palco select,html.idA #palco textarea,html.idA .btn,html.idA button,html.idA #cfx,html.idA #cfx *:not(h2):not(svg):not(text){font-family:" + NU + "!important}",
"html.idA #palco{font-size:20px;line-height:1.45}",
"html.idA #palco p,html.idA #palco li{font-size:max(20px,1em)}",
"html.idA #palco small,html.idA #palco .seguro,html.idA #palco .legenda{font-size:max(16px,.8em)!important}",

/* títulos: Fraunces 700, 28 a 34 px */
"html.idA #palco h1,html.idA #palco h2,html.idA #palco h3,html.idA .retratotit,html.idA #rgmodal h2,html.idA .rgmodal h2,html.idA #cfx h2,html.idA .id3-q{font-family:" + FR + "!important;font-weight:700!important;letter-spacing:-.005em!important;line-height:1.15!important;color:" + C.cafe + "}",
"html.idA #palco h1,html.idA #palco h2,html.idA .id3-q,html.idA #cfx h2{font-size:clamp(28px,7.6vw,34px)!important}",
"html.idA #palco h3{font-size:max(26px,1em)!important}",
"html.idA .marcatxt b{font-family:" + FR + "!important;font-weight:700!important;color:" + C.cafe + "!important}",
"html.idA .marcatxt b em{color:" + C.terra + "!important}",
"html.idA .marcatxt span{font-family:" + FR + "!important;font-weight:600!important;font-size:28px!important;color:" + C.cafe + "!important;animation:none!important}",
"html.idA .duracao{font:700 18px/1.3 " + NU + "!important;letter-spacing:0!important;color:" + C.suave + "!important;margin:4px 0 6px!important}",

/* botão principal: terracota cheio, bem redondo, largura toda, com seta */
"html.idA #palco .btn:not(.sec):not(.pl-ouvir):not(.idA-ouvir),html.idA #f7cov .btn:not(.sec):not(.idA-ouvir),html.idA .btn.cta,html.idA #rsg-cf .btn:not(.sec){display:flex!important;align-items:center;justify-content:center;gap:10px;box-sizing:border-box;width:100%;max-width:520px;margin-left:auto;margin-right:auto;min-height:60px!important;padding:12px 26px!important;border-radius:999px!important;" +
  "background:" + C.terra + "!important;color:#fff!important;border:0!important;font:800 21px/1.2 " + NU + "!important;letter-spacing:0!important;text-transform:none!important;box-shadow:0 6px 16px rgba(180,83,42,.28)!important;text-shadow:none!important}",
"html.idA #palco .btn:not(.sec):not(.pl-ouvir):not(.idA-ouvir):not(.idA-seta):not([disabled])::after,html.idA #f7cov .btn:not(.sec):not(.idA-ouvir):not(.idA-seta)::after,html.idA .btn.cta:not(.idA-seta)::after{content:'→';font-weight:800;font-size:1.05em;line-height:1}",
"html.idA #palco .btn:not(.sec):active{transform:translateY(1px);box-shadow:0 3px 8px rgba(180,83,42,.3)!important}",
"html.idA #palco .btn[disabled]{opacity:.55!important}",
/* secundário: contorno terracota */
"html.idA #palco .btn.sec,html.idA #palco button.sec{min-height:54px!important;border-radius:999px!important;background:transparent!important;color:" + C.terra + "!important;border:2px solid " + C.terra + "!important;font:800 19px/1.2 " + NU + "!important;box-shadow:none!important;padding:10px 20px!important}",
/* foco visível */
"html.idA #palco button:focus-visible,html.idA #palco .btn:focus-visible,html.idA #cfx button:focus-visible{outline:3px solid " + C.mel + "!important;outline-offset:3px}",

/* botão de ouvir: alto-falante */
"html.idA .idA-ouvir{display:inline-flex!important;align-items:center;justify-content:center;gap:8px;width:auto!important;min-height:48px!important;padding:8px 18px!important;border-radius:999px!important;background:#fff!important;color:" + C.cafe + "!important;border:2px solid " + C.argila + "!important;font:800 18px/1.2 " + NU + "!important;box-shadow:0 2px 8px rgba(43,29,22,.08)!important}",
"html.idA .idA-ouvir::before{content:'';width:22px;height:22px;flex:none;background:" + C.terra + ";-webkit-mask:" + ALTO + " center/contain no-repeat;mask:" + ALTO + " center/contain no-repeat}",
"html.idA .idA-ouvir.on::before{background:" + C.cafe + "}",
"html.idA .idA-ouvir::after{content:none!important}",
/* cartão de apresentação da plantinha (Fase 1): texto 18 px para caber ao lado do desenho */
"html.idA .pl-apresenta{background:" + C.argila + "!important;border:0!important;box-shadow:0 8px 22px -14px rgba(43,29,22,.35)}",
"html.idA #palco .pl-apresenta p{font-size:18px!important;line-height:1.4!important;color:" + C.cafe + "!important}",
"html.idA .pl-apresenta .pl-apft{width:84px!important;height:110px!important;background:transparent!important;border-radius:0!important}",
"html.idA .pl-apresenta .pl-apft img{width:100%!important;height:100%!important;object-fit:contain!important;object-position:50% 50%!important;background:transparent!important}",
"html.idA .pl-apresenta .idA-ouvir{font-size:17px!important;padding:6px 14px!important}",

/* cartões em argila com sombra macia */
"html.idA #palco [data-luz-ok][style*='background']{box-shadow:0 8px 22px -14px rgba(43,29,22,.35)}",
"html.idA #palco .id3g button,html.idA #palco .g22 > *{border-radius:20px!important}",
"html.idA #palco select,html.idA #palco input[type=text],html.idA #palco input:not([type]),html.idA #palco textarea{background:#fff!important;border:2px solid " + C.argila + "!important;border-radius:16px!important;color:" + C.cafe + "!important;font-size:20px!important;min-height:56px}",

/* foto escolhida: contorno terracota + ✓ */
"html.idA #palco .on > img,html.idA #palco .sel > img{outline:none}",
"html.idA #palco .id3g .on,html.idA #palco .id3g .sel,html.idA #palco .g22 .on,html.idA #palco .g22 .sel{outline:4px solid " + C.terra + "!important;outline-offset:0;box-shadow:0 8px 20px -10px rgba(180,83,42,.6)!important}",

/* topo da fase: faixa creme, linha fina embaixo, letra café */
"html.idA .topo{background:" + C.creme + "!important;border-bottom:1px solid " + C.argila + ";box-shadow:none!important}",
"html.idA #const .l2-fase,html.idA #const .xde7,html.idA #const small{font-family:" + FR + "!important;font-weight:700!important;color:" + C.cafe + "!important}",
"html.idA #const .l2-fase{font-size:17px!important;line-height:1.12!important;letter-spacing:-.01em}",
"html.idA #const .l2-conta{font:800 16px/1.1 " + NU + "!important;color:" + C.terra + "!important}",
"html.idA .musicabtn,html.idA #prembtn,html.idA #voltar{font-family:" + NU + "!important;color:" + C.cafe + "!important}",
"html.idA .musicabtn,html.idA #prembtn{background:#fff!important;border:2px solid " + C.argila + "!important;box-shadow:none!important}",
/* B · barra fina de andamento logo abaixo do topo */
"#idA-barra{position:fixed;left:0;right:0;z-index:6;height:5px;background:" + C.argila + ";pointer-events:none}",
"#idA-barra i{display:block;height:100%;width:0;background:" + C.folha + ";border-radius:0 5px 5px 0;transition:width .5s ease}",
"#idA-barra[hidden]{display:none}",
/* linha dos 7 sentidos (identidade3) nas cores novas */
"html.idA .id3-linha i{background:" + C.argila + "!important}",
"html.idA .id3-linha i.feito{background:" + C.folha + "!important}",
"html.idA .id3-linha i.agora{background:" + C.mel + "!important}",
"html.idA .id3-onde,html.idA .id3-onde b{color:" + C.terra + "!important;font-size:17px!important}",

/* entrada: o ícone novo no lugar da mandala grande */
"html.idA .entramdl .mdl{display:none!important}",
"html.idA .entramdl .idA-marca{display:block;width:min(46vw,190px);height:auto;filter:drop-shadow(0 14px 22px rgba(180,83,42,.25))}",
"html.idA .entrar{gap:14px}",
"html.idA .entrar .btn{margin-top:10px}",

/* fim de fase (#cfx): fundo argila, carta creme, plantinha desenhada; Seguir é o botão cheio, Mandar fica com contorno */
"html.idA #cfx{background:" + C.argila + "!important}",
"html.idA #cfx .cf-carta{background:" + C.creme + "!important;color:" + C.cafe + "!important;border:0!important;border-radius:24px!important;box-shadow:0 14px 30px -18px rgba(43,29,22,.45)!important}",
"html.idA #cfx .cf-med{display:none!important}",
"html.idA #cfx .idA-selo{display:block;margin:0 auto 6px}",
"html.idA #cfx .cf-fase{color:" + C.folha + "!important;font:800 18px " + NU + "!important}",
"html.idA #cfx h2{color:" + C.cafe + "!important}",
"html.idA #cfx .cf-esc div{background:#fff!important;border:0!important;border-radius:16px!important;box-shadow:0 6px 14px -10px rgba(43,29,22,.4)}",
"html.idA #cfx .cf-esc span{color:" + C.cafe + "!important}",
"html.idA #cfx .cf-carta{display:flex;flex-direction:column;align-items:stretch}",
"html.idA #cfx .idA-selo{order:0}html.idA #cfx .cf-fase{order:1}html.idA #cfx .cf-planta{order:2}html.idA #cfx .cf-cresce{order:3}html.idA #cfx h2{order:4}html.idA #cfx .cf-esc{order:5}",
"html.idA #cfx .cf-esc img{aspect-ratio:4/3!important}",
"html.idA #cfx .cf-planta{width:130px!important;height:150px!important;margin:0 auto!important}",
"html.idA #cfx .cf-planta img{object-fit:contain!important}",
"html.idA #cfx .cf-cresce{font:800 20px " + NU + "!important;color:" + C.folha + "!important;margin:4px 0 6px!important}",
"html.idA #cfx .cf-bts{display:flex;flex-direction:column}",
"html.idA #cfx .cf-bts[style*=sticky],html.idA #cfx .cf-bts{background:linear-gradient(rgba(241,217,201,0)," + C.argila + " 22px)!important;padding:22px 0 10px!important;margin-top:8px!important}",
"html.idA #cfx .cf-segue{order:-1;box-sizing:border-box;width:100%;justify-content:center;min-height:60px!important;border-radius:999px;background:" + C.terra + "!important;color:#fff!important;text-decoration:none!important;font:800 21px " + NU + "!important;box-shadow:0 6px 16px rgba(180,83,42,.28)}",
"html.idA #cfx .cf-segue:not(.idA-seta)::after{content:'→';margin-left:10px}",
"html.idA #cfx .cf-manda{background:transparent!important;color:" + C.terra + "!important;border:2px solid " + C.terra + "!important;min-height:54px!important;font:800 19px " + NU + "!important}",
"html.idA #cfx .cf-msg{color:" + C.cafe + "!important}",

/* Fase 7: carta creme em Fraunces, com selo do 7, sobre fundo café-escuro */
"html.idA body.idA-f7carta,html.idA:has(body.idA-f7carta),html.idA body.idA-f7carta #palco{background:" + C.cafe + "!important}",
"html.idA body.idA-f7carta #palco,html.idA body.idA-f7carta #palco .cena > :not(.f7e-carta){color:" + C.creme + "!important}",
"html.idA body.idA-f7carta #palco .rot{color:" + C.mel + "!important;font:800 17px " + NU + "!important;text-align:center}",
"html.idA body.idA-f7carta .topo{background:" + C.cafe + "!important;border-color:#4a3428}",
"html.idA body.idA-f7carta #const .l2-fase,html.idA body.idA-f7carta #const .xde7,html.idA body.idA-f7carta #voltar{color:" + C.creme + "!important}",
"html.idA body.idA-f7carta #palco h2,html.idA body.idA-f7carta #palco h3{color:" + C.creme + "!important}",
"html.idA .f7e-carta{position:relative;background:" + C.creme + "!important;color:" + C.cafe + "!important;border-radius:10px 10px 24px 24px!important;padding:26px 22px 22px!important;box-shadow:0 10px 30px rgba(0,0,0,.35)!important;border:0!important}",
"html.idA .f7e-carta small{display:block;font:800 16px " + NU + "!important;color:" + C.terra + "!important;letter-spacing:0;text-transform:none;margin-bottom:6px}",
"html.idA .f7e-carta b{display:block;font:600 21px/1.5 " + FR + "!important;color:" + C.cafe + "!important}",
"html.idA .f7e-carta::after{content:'';position:absolute;top:-14px;right:18px;width:52px;height:52px;background:url(\"" + svgUrl(selo(56)) + "\") center/contain no-repeat}",
"html.idA .f7e-carta.feita{opacity:.75}",
"html.idA .f7e-carta.dourada{background:" + C.creme + "!important;box-shadow:0 0 0 3px " + C.mel + ",0 10px 30px rgba(0,0,0,.35)!important}",
"html.idA .f7e-carta *{text-shadow:none!important}",
"html.idA #f7cov{background:" + C.cafe + "!important;border:0!important}",
"html.idA #f7cov .f7c-bts .btn{width:auto;flex:1}",
"html.idA .f7c{background:" + C.creme + "!important;border:0!important;border-radius:10px 10px 24px 24px!important;box-shadow:0 10px 30px rgba(0,0,0,.35)!important;padding:12px 12px 22px!important;position:relative}",
"html.idA .f7c-foto{border-radius:12px!important}",
"html.idA #palco .f7c-frase,html.idA .f7c-frase{font-family:" + FR + "!important;font-weight:600!important;color:" + C.cafe + "!important}",
"html.idA .f7c-linha{background:linear-gradient(90deg,transparent," + C.mel + ",transparent)!important}",
"html.idA .f7c-mandala{box-shadow:none!important;border-radius:0!important;width:52px!important;height:52px!important}",
"html.idA .f7c-fita{background:" + C.cafe + "!important;color:" + C.creme + "!important}",
"html.idA .f7c-bau{-webkit-mask-image:none!important;mask-image:none!important;margin-top:-30px!important}",
"html.idA .f7c-luz{background:radial-gradient(circle,rgba(232,163,61,.45),transparent 65%)!important}",
"html.idA .f7c-ouvir{border-color:" + C.mel + "!important;color:" + C.creme + "!important}",
"html.idA .f7c-ouvir.idA-ouvir{background:transparent!important;border:2px solid " + C.mel + "!important;color:" + C.creme + "!important}",
"html.idA .f7c-ouvir.idA-ouvir::before{background:" + C.mel + "}",


"@media (prefers-reduced-motion:reduce){#idA-barra i{transition:none}}"
].join("\n");
document.head.appendChild(css);

/* ---------- trocas visuais em cada tela nova ---------- */
var FOTO_PLANTA = /plantinha-(?:traco-)?(\d)/i, FOTO_BAU = /\/?bau\/bau-(\d)/i;
function trocaImagens(raiz){
  (raiz.querySelectorAll ? raiz.querySelectorAll("img") : []).forEach(function(im){
    if(im.dataset.idA) return; var src = im.getAttribute("src") || "", m;
    if((m = FOTO_PLANTA.exec(src))){ var n = Math.min(7, +m[1]); im.dataset.idA = "planta"; im.src = svgUrl(planta(n)); im.style.objectFit = "contain"; im.style.background = "transparent"; if(!im.alt) im.alt = "Sua plantinha"; var pv = im.closest(".pl-viva"); if(pv) pv.style.setProperty("--em", "55%"); }
    else if(/mandala-7\.webp/.test(src) && im.closest(".f7c,.f7e-carta,#cfx,.f7c-cena,#f7cov")){ im.dataset.idA = "selo"; im.src = svgUrl(selo(56)); im.style.objectFit = "contain"; }
    else if((m = FOTO_BAU.exec(src))){ im.dataset.idA = "bau"; im.src = svgUrl(bau(+m[1] >= 3)); im.style.objectFit = "contain"; im.style.borderRadius = "0"; im.style.background = "transparent"; im.style.boxShadow = "none"; if(!im.alt) im.alt = "Seu baú"; }
  });
}
var RE_OUVIR = /^\s*[▶↻]\s*Ouvir(\s+a\s+Brisa|\s+de\s+novo)?\s*$/;
function trocaOuvir(raiz){
  (raiz.querySelectorAll ? raiz.querySelectorAll("button") : []).forEach(function(b){
    var t = b.textContent;
    if(RE_OUVIR.test(t)){ b.classList.add("idA-ouvir");
      /* dentro de uma opção (som para escolher) é só "Ouvir"; nas telas de leitura, "Ouvir em voz alta"; na carta da Fase 7, "Ouvir a carta" */
      var opcao = b.closest(".id3g,.g22,.g6,.ts-foto,.sabcol,.pl-apresenta") || (b.parentElement && b.parentElement.closest("button"));
      var novo = /de novo/.test(t) ? "Ouvir de novo" : opcao ? "Ouvir" : (b.closest(".f7e-carta,.f7c-palco") || document.body.classList.contains("idA-f7carta") ? "Ouvir a carta" : "Ouvir em voz alta");
      if(t !== novo) b.textContent = novo; b.setAttribute("aria-label", novo); }
    else if(/^\s*■\s*Parar/.test(t)) b.classList.add("idA-ouvir");
    b.classList.toggle("idA-seta", /[→➜›]\s*$/.test(t));   /* o botão já traz a seta no texto: não põe outra */
  });
}
function entrada(){
  var e = document.querySelector("#palco .entrar .entramdl"); if(!e || e.querySelector(".idA-marca")) return;
  var d = document.createElement("div"); d.innerHTML = icone(190); var s = d.firstChild; s.setAttribute("class", "idA-marca"); e.appendChild(s);
}
function fimDeFase(){
  var sg = document.querySelector("#cfx .cf-segue"), md = document.querySelector("#cfx .cf-manda");   /* o acerto de cor do luzes.js escreve por cima; aqui volta a cor certa */
  if(sg && sg.style.getPropertyValue("background") !== C.terra){ sg.style.setProperty("background", C.terra, "important"); sg.style.setProperty("color", "#fff", "important"); sg.style.setProperty("border", "0", "important"); }
  if(md && md.style.getPropertyValue("background") !== "transparent"){ md.style.setProperty("background", "transparent", "important"); md.style.setProperty("color", C.terra, "important"); md.style.setProperty("border", "2px solid " + C.terra, "important"); }
  var c = document.querySelector("#cfx .cf-carta"); if(!c || c.querySelector(".idA-selo")) return;
  var d = document.createElement("div"); d.innerHTML = selo(64); var s = d.firstChild; s.setAttribute("class", "idA-selo"); s.setAttribute("aria-hidden", "true"); c.insertBefore(s, c.firstChild);
}
function f7(){ document.body.classList.toggle("idA-f7carta", !!document.querySelector("#palco .f7e-carta, #palco .f7c, #f7cov"));
  var ov = document.getElementById("f7cov"); if(ov && ov.style.getPropertyValue("background").indexOf("43, 29, 22") < 0 && ov.style.getPropertyValue("background") !== C.cafe){ ov.style.setProperty("background", C.cafe, "important"); ov.style.setProperty("border", "0", "important"); } }

/* B · barra fina: lê o "N de M" que a fase já mostra (contador da fase ou linha dos sentidos) */
var barra = document.createElement("div"); barra.id = "idA-barra"; barra.hidden = true; barra.setAttribute("aria-hidden", "true"); barra.innerHTML = "<i></i>";
function poeBarra(){
  if(!barra.isConnected) document.body.appendChild(barra);
  var topo = document.querySelector(".topo"), noApp = topo && getComputedStyle(topo).display !== "none" && document.querySelector("#const");
  var fonte = document.querySelector("#palco .id3-onde, #const .l2-conta, #palco .contador, #palco .conta, #palco [class*=conta]");
  var m = fonte && /(\d+)\s*de\s*(\d+)/.exec(fonte.textContent || "");
  if(!noApp || !m || +m[2] < 2 || document.querySelector("#palco .id3-linha")){ barra.hidden = true; return; }   /* a linha dos 7 sentidos já faz esse papel */
  barra.hidden = false; barra.style.top = Math.round(topo.getBoundingClientRect().bottom) + "px";
  barra.firstChild.style.width = Math.max(4, Math.min(100, Math.round(100 * (+m[1]) / (+m[2])))) + "%";
}

function tudo(raiz){ try{ trocaImagens(raiz || document.body); trocaOuvir(raiz || document.body); entrada(); fimDeFase(); f7(); poeBarra(); }catch(e){} }
var fila = null;
new MutationObserver(function(ms){
  if(fila) return; fila = requestAnimationFrame(function(){ fila = null; tudo(document.body); });
}).observe(document.documentElement, { childList:true, subtree:true, characterData:true, attributes:true, attributeFilter:["src","hidden"] });
document.addEventListener("DOMContentLoaded", function(){ tudo(document.body); });
addEventListener("resize", poeBarra);
tudo(document.body);

/* ícone do 7entidos na aba e na tela inicial do celular (só na prévia) */
try{
  var ic = PASTA + "icones/icone-cafune.svg";
  document.querySelectorAll('link[rel="icon"]').forEach(function(l){ l.href = ic; l.type = "image/svg+xml"; l.removeAttribute("sizes"); });
  var at = document.querySelector('link[rel="apple-touch-icon"]'); if(at) at.href = PASTA + "icones/icone-cafune-180.png";
  var tc = document.querySelector('meta[name="theme-color"]'); if(tc) tc.content = C.creme;
}catch(e){}
})();
