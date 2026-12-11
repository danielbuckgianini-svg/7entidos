/* =====================================================================
   7entidos · FOTOS NAS TELAS SÓ DE TEXTO DAS FASES 1 E 2 (11/12, Sala 33, Faixa 6) · SÓ NA PRÉVIA
   Linha "Noite que acende": foto real grande em primeiro lugar; cartão creme só onde ela lê.
   Não muda texto, ordem nem regra das telas: quando uma destas telas aparece no palco, a foto entra em cima.
   Telas que já têm foto ficam como estão (a regra só age se a tela não tiver nenhuma imagem).
   Fotos que já existem em fotos-canva/ (a versão leve entra sozinha pelo fotos-leves.js).
   ===================================================================== */
(function(){
if(typeof NOITE_ACENDE==="undefined" || !NOITE_ACENDE) return;
if(typeof NOITE_ACENDE==="undefined" || !NOITE_ACENDE) return;
var palco = document.getElementById("palco"); if(!palco) return;
var PASTA = ((typeof NO_SITE!=="undefined" && NO_SITE) ? "/app/" : "") + "fotos-canva/";
var txt = function(c,s){ var e=c.querySelector(s); return e ? e.textContent.trim() : ""; };

/* [nome, como reconhecer a tela, foto, texto alternativo, classe extra] */
var REGRAS = [
  ["tesouro", function(c){ return txt(c,".ts-rot")==="Tesouro escondido" && /^Agora,/.test(txt(c,"h2")); },
    "tesouro-cafe-passado-na-hora.png", "Mulher passando um café na cozinha de casa", ""],
  ["presentinho", function(c){ return txt(c,".ts-rot")==="Um presentinho"; },
    "tesouro-ver-fotos-antigas.png", "Mulher sorrindo ao folhear um álbum de fotos antigas", ""],
  ["aperta", function(c){ return !!c.querySelector(".na-nz") && txt(c,"h2")==="Aperta e solta"; },
    "corpo-jogo-maos-aperta.png", "Mãos fechadas com força sobre a mesa", "baixa"],
  ["chute", function(c){ return /^Quanto tempo passou desde/.test(txt(c,"h2")); },
    "tesouro-ver-o-por-do-sol.png", "Mulher sentada olhando o pôr do sol na praia", "baixa"],
  ["revela", function(c){ return !!c.querySelector("#num.grande") && /^Na verdade/.test(txt(c,".rot")); },
    "regua-estado-ja-tranquila.png", "Mulher tranquila sorrindo, com um café na mesa", "baixa"],
  ["pronto-tato", function(c){ return !!c.querySelector(".f2j-tag") && /^Pronto: os jogos do tato/.test(txt(c,"h2")); },
    "pele-maos-dadas.png", "Duas mãos dadas", ""],
  ["pronto-olhar", function(c){ return !!c.querySelector(".f2j-tag") && /^Pronto: o jogo do olhar/.test(txt(c,"h2")); },
    "olhar-mar-azul.png", "Mar azul e calmo", ""]
];

var css = document.createElement("style"); css.id = "fotos-f12-css";
css.textContent =
  "html.noiteA .f12-foto{display:block;width:min(360px,100%);aspect-ratio:4/3;max-height:30vh;margin:0 auto 14px;border-radius:22px;overflow:hidden;background:#111b3d;" +
    "box-shadow:0 2px 3px rgba(0,0,0,.45),0 22px 34px -12px rgba(0,0,0,.85);outline:1px solid rgba(255,255,255,.16);outline-offset:-1px}" +
  "html.noiteA .f12-foto.baixa{aspect-ratio:16/9;max-height:22vh;margin-bottom:10px}" +
  "html.noiteA .f12-foto img{width:100%;height:100%;object-fit:cover;display:block}" +
  /* cartão creme só onde ela lê (a frase de apoio da tela) */
  "html.noiteA #palco .f12-on p.sub:first-of-type,html.noiteA #palco .f12-on .na-nz{display:table;margin:10px auto 14px;background:#f4ecdc!important;color:#1d1b19!important;border:0!important;border-radius:16px;padding:10px 16px;font-size:20px!important;line-height:1.35;opacity:1!important;" +
    "box-shadow:inset 0 1.5px 0 #fff,0 12px 22px -12px rgba(0,0,0,.8)!important}" +
  "html.noiteA #palco .f12-on p.sub.ts-presente{font-size:23px!important}" +
  "html.noiteA .f12-on .na-nz::before{display:none}";
document.head.appendChild(css);

function aplica(){
  var c = palco.querySelector(".cena"); if(!c || c.dataset.f12) return;
  c.dataset.f12 = "-";
  if(c.querySelector("img,video")) return;   /* tela que já tem foto: não mexe */
  for(var i=0;i<REGRAS.length;i++){ var r=REGRAS[i]; var ok=false; try{ ok=r[1](c); }catch(e){}
    if(!ok) continue;
    c.dataset.f12 = r[0]; c.classList.add("f12-on");
    var f = document.createElement("figure"); f.className = "f12-foto" + (r[4] ? " " + r[4] : "");
    var im = document.createElement("img"); im.src = PASTA + r[2]; im.alt = r[3]; im.draggable = false; im.decoding = "async";
    im.onerror = function(){ if(!this.dataset.leve || this.dataset.leve==="volta") f.remove(); };   /* sem foto, sem quadro vazio */
    f.appendChild(im); c.insertBefore(f, c.firstChild);
    return; }
}
new MutationObserver(aplica).observe(palco, { childList:true });
aplica();
window.F12_FOTOS = REGRAS.map(function(r){ return r[0]+": "+r[2]; });   /* para conferir na prévia */
})();
