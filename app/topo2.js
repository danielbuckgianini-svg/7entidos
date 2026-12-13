/* 10/12 · Sala 33 · Bloco 2 do Daniel: TOPO MAIS ENXUTO, SÓ NA PRÉVIA.
   Antes a faixa de cima (Voltar, Som, Fase, Recarga) ocupava ~160 px. Agora é uma linha só, de no máximo ~80 px:
   à esquerda "Voltar" pequeno; no meio "Fase N · nome" com a plantinha; à direita "Som" e "Recarga" só com a palavra
   (Daniel 15h15: sem desenhar ícone novo). O espaço que sobra sobe o conteúdo (as fotos aparecem mais e maiores).
   Letra mínima 18 px, toque mínimo 48 px. Vale em todas as fases e nas 3 luzes. Fora da prévia, nada muda. */
(function(){
if(typeof PREVIA === "undefined" || !PREVIA) return;
document.documentElement.classList.add("topo2");
var H = 72;   /* altura da linha */
var css = [
/* a faixa */
"html.topo2 .topo{height:" + H + "px!important;min-height:0!important;box-sizing:border-box;flex-direction:row!important;align-items:center!important;padding:0 12px 0 92px!important;gap:0!important}",
/* Voltar pequeno, à esquerda, na mesma linha */
"html.topo2 #voltar{top:calc(12px + env(safe-area-inset-top))!important;bottom:auto!important;left:4px!important;min-height:48px!important;padding:0 6px!important;font-size:18px!important;z-index:26}",
/* no meio: Fase N · nome + plantinha */
"html.topo2 #const{width:calc(100vw - 92px - 175px)!important;max-width:none!important;display:flex!important;align-items:center;justify-content:space-between;gap:4px;margin:0!important;min-height:0!important}",
"html.topo2:has(#prembtn[hidden]) #const,html.topo2:not(:has(#prembtn)) #const{width:calc(100vw - 92px - 87px)!important}",
"html.topo2 #const .xde7{flex:1 1 auto;min-width:0}",
"html.topo2 #const .xde7{gap:6px!important}",
"html.topo2 #const .xde7 .selo{display:none!important}",
"html.topo2 #const .l2-fase{font:600 18px/1.1 Fraunces,Georgia,serif!important;overflow-wrap:anywhere}",
"html.topo2 #const .l2-pl,html.topo2 #const .l2-pl:has(img[src]){width:38px!important;height:58px!important;flex:none}",
/* à direita: Som e Recarga, só a palavra */
"html.topo2 body .musicabtn{top:calc(12px + env(safe-area-inset-top))!important;right:12px!important;min-height:48px!important;padding:0 12px!important;font-size:0!important;gap:0!important}",
"html.topo2 body.prevnav .musicabtn{top:calc(var(--navh,54px) + 12px + env(safe-area-inset-top))!important}",
"html.topo2:has(#prembtn:not([hidden])) body .musicabtn{right:106px!important}",
"html.topo2 .musicabtn > *{display:none!important}",
"html.topo2 .musicabtn::after{content:'Som';font:800 18px/1 Manrope,system-ui,sans-serif;color:var(--luz-texto,#f4ecdc)}",
"html.topo2 .musicabtn[aria-pressed=false]::after{text-decoration:line-through;text-decoration-thickness:2px}",   /* desligado: a mesma palavra, riscada (cabe no mesmo lugar) */
"html.topo2 .musicabtn[aria-pressed=false]{opacity:.75}",
"html.topo2 .topo #prembtn{position:fixed!important;top:calc(12px + env(safe-area-inset-top))!important;bottom:auto!important;right:12px!important;width:88px;min-height:48px!important;height:48px;padding:0 8px!important;justify-content:center;font-size:0!important;gap:0!important}",
"html.topo2 body.prevnav .topo #prembtn{top:calc(var(--navh,54px) + 12px + env(safe-area-inset-top))!important}",
"html.topo2 #prembtn > *{display:none!important}",
"html.topo2 #prembtn::after{content:'Recarga';font:800 18px/1 Manrope,system-ui,sans-serif;color:var(--luz-texto,#f4ecdc)}",
/* 13/12 · teste Daniel (item 13): num celular de 360 a 390 px o "Fase N de 7" quebrava em 2 ou 3 linhas (o meio tinha só ~80 px).
   Agora o nome da fase fica numa linha só: sem "Voltar" na tela, o meio usa o espaço dele; em tela estreita sai o " de 7"
   (fica "Fase N"; o leitor de tela continua lendo "Fase N de 7"); se ainda faltar espaço, a letra (18 px) é cortada com "…", nunca quebra. */
"html.topo2 #const .xde7{overflow:hidden}",
"html.topo2 #const .l2-fase{min-width:0;overflow:hidden;white-space:nowrap!important;overflow-wrap:normal!important;text-overflow:ellipsis}",
"html.topo2 #const .l2-conta{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}",
"html.topo2:has(#voltar[hidden]) .topo{padding-left:12px!important}",
"html.topo2:has(#voltar[hidden]) #const{width:calc(100vw - 12px - 175px)!important}",
"html.topo2:has(#voltar[hidden]):has(#prembtn[hidden]) #const,html.topo2:has(#voltar[hidden]):not(:has(#prembtn)) #const{width:calc(100vw - 12px - 87px)!important}",
"@media (max-width:420px){html.topo2 #const .l2-de7{display:none}html.topo2 #const{gap:2px!important}}",
/* o conteúdo sobe: o palco começa logo abaixo da linha */
"html.topo2 #palco{padding-top:" + (H + 16) + "px!important}"
].join("\n");
var st = document.createElement("style"); st.id = "topo2css"; st.textContent = css; document.head.appendChild(st);
/* o rótulo para quem usa leitor de tela acompanha a palavra que aparece */
function rotulos(){ var r = document.getElementById("prembtn"); if(r && r.getAttribute("aria-label") !== "Recarga") r.setAttribute("aria-label", "Recarga"); }
setInterval(rotulos, 1000); rotulos();
})();
