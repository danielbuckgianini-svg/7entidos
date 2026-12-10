/* =====================================================================
   7entidos · VÍDEO DE ABERTURA + ECO NA PORTA DA FASE 3 (10/12, Sala 33) · SÓ NA PRÉVIA
   Pendência video-app-v2-encanto-1012 (ordemSala33Video1012_1426):
   1) O vídeo aprovado (v8 = a v7 aprovada pelo Daniel às 14h25 + 3 correções do pente fino) toca quando ela
      abre o app pela 1ª vez, antes da Fase 1. Na prévia, ?previa&video mostra de novo.
   2) Botão "Pular": antes de pular, um recado carinhoso (linha do Daniel), com o nome dela se o app já souber.
      Botões "Ver o vídeo" (destaque) e "Pular mesmo assim".
   3) Eco na porta da Fase 3: a carta da Fase 7 do vídeo volta por 3 s com "Lembra da surpresa que te mostrei?
      Ela começa a ser preparada aqui." O preço continua claro (R$ 19,90), menos no app Android (regra da loja).
   ===================================================================== */
(function(){
if(typeof PREVIA === "undefined" || !PREVIA) return;
var PASTA = (typeof NO_SITE !== "undefined" && NO_SITE) ? "/app/" : "";
var VID = PASTA + "video-abertura-v8.mp4", CAPA = PASTA + "video-abertura-capa.jpg", CARTA = PASTA + "eco-fase7-carta.jpg";
var K = "7e_video_abertura";
function e(t){ return String(t == null ? "" : t).replace(/[&<>"']/g, function(c){ return { "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]; }); }
function nome(){ try{ return typeof NOME === "function" ? NOME() : ""; }catch(x){ return ""; } }
function viu(){ try{ return !!localStorage.getItem(K); }catch(x){ return false; } }
function marca(como){ try{ localStorage.setItem(K, JSON.stringify({ como:como, em:Date.now() })); }catch(x){} }

var css = document.createElement("style");
css.textContent =
 "#vx{position:fixed;inset:0;z-index:99990;background:#0a1128;display:flex;align-items:center;justify-content:center}" +
 "#vx video{width:100%;height:100%;object-fit:contain;background:#0a1128}" +
 "#vx .vx-pula{all:unset;cursor:pointer;position:absolute;top:max(14px,env(safe-area-inset-top));right:14px;min-height:56px;padding:0 20px;border-radius:999px;background:rgba(10,17,40,.7);color:#f4ecdc;font:700 18px Manrope,system-ui,sans-serif;border:1.5px solid rgba(244,236,220,.5)}" +
 "#vx .vx-som{all:unset;cursor:pointer;position:absolute;left:50%;bottom:max(28px,env(safe-area-inset-bottom));transform:translateX(-50%);min-height:56px;padding:0 24px;border-radius:999px;background:#f5c542;color:#15110a;font:800 18px Manrope,system-ui,sans-serif}" +
 "#vx .vx-recado{position:absolute;inset:0;background:rgba(10,17,40,.94);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;color:#f4ecdc}" +
 "#vx .vx-recado img{width:96px;height:96px;border-radius:50%;object-fit:cover;border:3px solid #f5c542;margin-bottom:14px}" +
 "#vx .vx-recado p{font:600 22px/1.4 Fraunces,Georgia,serif;max-width:22em;margin:0 0 22px}" +
 "#vx .vx-recado button{all:unset;cursor:pointer;box-sizing:border-box;width:min(340px,90%);min-height:56px;margin:6px 0;border-radius:999px;font:800 19px Manrope,system-ui,sans-serif;display:flex;align-items:center;justify-content:center}" +
 "#vx .vx-recado .vx-ver{background:#f5c542;color:#15110a}#vx .vx-recado .vx-mesmo{border:1.5px solid rgba(244,236,220,.5);color:#f4ecdc}" +
 ".vx-eco{max-width:440px;margin:6px auto 12px;border-radius:22px;overflow:hidden;position:relative;transition:max-height .8s ease,opacity .6s ease;max-height:640px}" +
 ".vx-eco img{display:block;width:100%;height:auto}" +
 ".vx-eco p{margin:0;padding:12px 14px 14px;font:600 20px/1.35 Fraunces,Georgia,serif;background:var(--luz-cartao,#1b2457);color:var(--luz-texto,#f4ead8)}" +
 ".vx-eco.pequeno{max-height:0;opacity:0;margin:0 auto}" +
 ".vx-preco{font-size:20px;font-weight:800;margin:8px 0 4px}" +
 "@media (prefers-reduced-motion:reduce){.vx-eco{transition:none}}";
document.head.appendChild(css);

/* ---------- 1 e 2 · o vídeo ao abrir ---------- */
function abreVideo(){
  if(document.getElementById("vx")) return;
  var d = document.createElement("div"); d.id = "vx"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Vídeo de boas-vindas");
  d.innerHTML = '<video src="' + VID + '" poster="' + CAPA + '" playsinline preload="auto"></video><button type="button" class="vx-pula">Pular</button>';
  document.body.appendChild(d);
  var v = d.querySelector("video");
  function fecha(como){ marca(como); try{ v.pause(); }catch(x){} d.remove(); }
  v.addEventListener("ended", function(){ fecha("viu"); });
  v.play().catch(function(){   /* o celular não deixou tocar com som sozinho: toca sem som e oferece o som */
    v.muted = true; v.play().catch(function(){});
    var b = document.createElement("button"); b.type = "button"; b.className = "vx-som"; b.textContent = "🔊 Ligar o som";
    b.onclick = function(){ v.muted = false; v.currentTime = 0; v.play().catch(function(){}); b.remove(); }; d.appendChild(b); });
  d.querySelector(".vx-pula").onclick = function(){ try{ v.pause(); }catch(x){}
    var n = nome(), r = document.createElement("div"); r.className = "vx-recado";
    r.innerHTML = '<img src="' + PASTA + 'brisa-nova.jpg" alt="">' +
      '<p>' + (n ? "Olha, " + e(n) + ", não" : "Olha, não") + ' pula: se você pular o vídeo, não vai entender nada. Mas, se quiser pular, pode seguir.</p>' +
      '<button type="button" class="vx-ver">Ver o vídeo</button><button type="button" class="vx-mesmo">Pular mesmo assim</button>';
    d.appendChild(r);
    r.querySelector(".vx-ver").onclick = function(){ r.remove(); v.play().catch(function(){}); };
    r.querySelector(".vx-mesmo").onclick = function(){ fecha("pulou"); }; };
}
function talvezVideo(){
  var forca = /[?&]video\b/.test(location.search);
  if(!forca && viu()) return;
  var comeco = false; try{ comeco = !resp.fase1_completa; }catch(x){}   /* 1ª vez que abre o app, antes de terminar a Fase 1 */
  if(forca || comeco) abreVideo();
}
if(document.readyState === "complete") setTimeout(talvezVideo, 300); else addEventListener("load", function(){ setTimeout(talvezVideo, 300); });
window.VX = { abre:abreVideo };

/* ---------- 3 · o eco na porta da Fase 3 ---------- */
function android(){ try{ return !!(window.LIB && LIB.androidApp && LIB.androidApp()); }catch(x){ return false; } }
function poeEco(alvo){
  var c = alvo.closest(".cena") || alvo.parentNode; if(!c || c.querySelector(".vx-eco")) return;
  var h2 = c.querySelector("h2"); if(!h2) return;
  var eco = document.createElement("div"); eco.className = "vx-eco";
  eco.innerHTML = '<img src="' + CARTA + '" alt="A surpresa da Fase 7"><p>Lembra da surpresa que te mostrei? Ela começa a ser preparada aqui.</p>';
  h2.insertAdjacentElement("afterend", eco);
  if(!android() && c.textContent.indexOf("19,90") < 0){   /* o preço continua claro na tela (fora do app Android) */
    var q = c.querySelector(".jf-quando"), pr = document.createElement("p"); pr.className = "vx-preco"; pr.textContent = "Recarga de 30 dias: R$ 19,90";
    (q || eco).insertAdjacentElement("afterend", pr); }
  setTimeout(function(){ if(document.body.contains(eco)) eco.classList.add("pequeno"); }, 3000);
}
new MutationObserver(function(){ var t = document.querySelector('#palco [data-jf-trava="3"]'); if(t) poeEco(t); })
  .observe(document.documentElement, { childList:true, subtree:true });
})();
