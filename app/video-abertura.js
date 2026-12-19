/* =====================================================================
   7entidos · VÍDEO DE ABERTURA + ECO NA PORTA DA FASE 3 (10/12, Sala 33) · SÓ NA PRÉVIA
   Pendência video-app-v2-encanto-1012 (ordemSala33Video1012_1426):
   1) O vídeo aprovado (v10, aprovada pelo Daniel às 14h51) toca quando ela
      abre o app pela 1ª vez, antes da Fase 1. Na prévia, ?previa&video mostra de novo.
   2) Botão "Pular": antes de pular, um recado carinhoso (linha do Daniel), com o nome dela se o app já souber.
      Botões "Ver o vídeo" (destaque) e "Pular mesmo assim".
   3) Eco na porta da Fase 3: a carta da Fase 7 do vídeo volta por 3 s com "Lembra da surpresa que te mostrei?
      Ela começa a ser preparada aqui." O preço continua claro (R$ 19,90), menos no app Android (regra da loja).
   ===================================================================== */
(function(){
if((typeof PREVIA !== "undefined" && PREVIA) || (typeof CORR !== "undefined" && CORR)){
/* ---------- 10/12 · avaliação do time, itens 5 e 8 (prévia e oficial desde 10/12 19h36) ----------
   Item 8: a faixa "Podemos contar as visitas?" só aparece DEPOIS do vídeo de abertura, menor,
   e no app ela fica no fim da página (fora de cima de qualquer botão ou da frase "nunca pede senha").
   Item 5: quando o vídeo da Brisa termina, a tela não fica parada: o "Começar" se enche em 5 s e segue sozinho
   (ela pode tocar antes; "Ver de novo" cancela). */
var css2 = document.createElement("style");
css2.textContent =
 "body.vx-tocando #aviso-estatisticas{display:none!important}" +
 "#aviso-estatisticas.ae-app{position:static!important;margin:18px auto calc(170px + env(safe-area-inset-bottom))!important;max-width:440px!important;width:calc(100% - 24px)!important;border:1px solid rgba(244,236,220,.25)!important;border-radius:16px!important;padding:8px 12px!important;box-shadow:none!important;background:rgba(17,27,61,.9)!important}" +
 "#aviso-estatisticas.ae-app p,#aviso-estatisticas.ae-app a{font-size:18px!important}" +
 "#aviso-estatisticas.ae-app button{min-height:56px!important;font-size:18px!important}" +
 "#palco .btn.vx-segue{position:relative;overflow:hidden}" +
 "#palco .btn.vx-segue::after{content:'';position:absolute;left:0;bottom:0;height:6px;width:100%;background:rgba(10,17,40,.55);transform-origin:left;animation:vxenche 5s linear forwards}" +
 "@keyframes vxenche{from{transform:scaleX(0)}to{transform:scaleX(1)}}" +
 "@media (prefers-reduced-motion:reduce){#palco .btn.vx-segue::after{animation-duration:.01s}}";
document.head.appendChild(css2);
function arrumaAviso(){
  document.body.classList.toggle("vx-tocando", !!document.getElementById("vx"));
  var a = document.getElementById("aviso-estatisticas"), palco = document.getElementById("palco");
  if(a && palco && !a.classList.contains("ae-app")){ a.classList.add("ae-app"); palco.insertAdjacentElement("afterend", a); }
  /* 10/12 19h50 · no oficial a tela de início é mais curta e a faixa ficava embaixo do "Pular": ela fica uma tela abaixo do conteúdo; no fim da página, sobra o espaço do "Pular" embaixo dela */
  if(a && palco && a.classList.contains("ae-app")){ var mt = Math.round(innerHeight);   /* uma tela inteira abaixo do fim da página: nunca divide a tela com o "Começar" nem fica embaixo do "Pular" */
    if(a.style.getPropertyValue("margin-top") !== mt + "px") a.style.setProperty("margin-top", mt + "px", "important"); }
}
new MutationObserver(arrumaAviso).observe(document.documentElement, { childList:true, subtree:true });
arrumaAviso(); addEventListener("resize", arrumaAviso);
window.vxSegueSozinho = function(c, btn, fn){
  if(!btn || !btn.isConnected || btn.classList.contains("vx-segue")) return;
  btn.classList.add("vx-segue");
  try{ var r = btn.getBoundingClientRect(); if(r.bottom > innerHeight) btn.scrollIntoView({ block:"center", behavior:"smooth" }); }catch(x){}
  var t = setTimeout(function(){ if(btn.isConnected && btn.classList.contains("vx-segue")) fn(); }, 5000);
  var dn = c.querySelector("#denovo");
  if(dn) dn.addEventListener("click", function(){ clearTimeout(t); btn.classList.remove("vx-segue"); }, { once:true });
};
}
if(typeof PREVIA === "undefined" || !PREVIA) return;
var PASTA = (typeof NO_SITE !== "undefined" && NO_SITE) ? "/app/" : "";
/* 11/12 05h30 · Daniel (voz): "pode subir agora" o vídeo da Luzia (18 a 29). Quem chega pelo anúncio da Luzia
   (etiqueta com "luzia" em utm_campaign ou campanha) vê o vídeo da Luzia e a carta dela no eco da Fase 3; todo o resto segue com a Yara (v10).
   Para ver: /app/?video=luzia . A escolha fica guardada no aparelho (7e_publico). */
var PUB = (function(){ var q = location.search, k = "7e_publico", v = "";
  try{ v = localStorage.getItem(k) || ""; }catch(x){}
  var m = /[?&](?:utm_campaign|campanha)=([^&]*)/i.exec(q), c = m ? decodeURIComponent(m[1]).toLowerCase() : "";
  if(/[?&]video=luzia\b/i.test(q) || c.indexOf("luzia") >= 0) v = "luzia";
  else if(/[?&]video=duda\b/i.test(q) || c.indexOf("duda") >= 0) v = "duda";   /* 12/12 17h00 · ok do Daniel: anúncio da Duda (mulheres 30-45) */
  else if(/[?&]video=yara\b/i.test(q)) v = "";
  try{ if(v) localStorage.setItem(k, v); else if(/[?&]video=yara\b/i.test(q)) localStorage.removeItem(k); }catch(x){}
  return v; })();
var LUZ = PUB === "luzia";
var VID, CAPA, CARTA;
function usaPub(p){ LUZ = p === "luzia"; var DUDA = p === "duda";
  VID = PASTA + (LUZ ? "video-abertura-luzia-v1.mp4" : DUDA ? "video-abertura-duda-v2.mp4" : "video-abertura-v11-caminho-16.mp4");   /* 19/12 · Daniel por voz 14h10 ("ok, liberado"): a Yara usa o vídeo com o caminho novo das 7 fases (imagens aprovadas 19/12 10h02), -16 LUFS */   /* 17/12 · Sala da Yara (escolha 5): a Yara usa a cópia com o som em -16 LUFS (a v10 estava em -13,9; imagem igual) */ CAPA = PASTA + (LUZ ? "video-abertura-capa-luzia.jpg" : DUDA ? "video-abertura-capa-duda.jpg" : "video-abertura-capa.jpg"); CARTA = PASTA + (LUZ ? "eco-fase7-carta-luzia.jpg" : "eco-fase7-carta.jpg"); }
usaPub(PUB);
/* 11/12 14h30 · Daniel (URGENTE_1423): o vídeo vem PELA IDADE. Ela toca no ano em que nasceu e logo depois vê o vídeo do grupo dela.
   Tabela fácil de trocar: cada faixa de idade → vídeo. Fora da tabela (ou "Prefiro não dizer"): Yara.
   A etiqueta "luzia" no link continua valendo como atalho (ganha da idade).
   Por enquanto só no link da prévia. Para ligar no app oficial (só com o ok do Daniel): VIDEO_IDADE_NO_AR = true. */
var VIDEO_IDADE_NO_AR = true;   /* 11/12 14h41 · ok do Daniel (okOficial_1441): só o vídeo pela idade vai ao oficial */
var VIDEO_IDADE = VIDEO_IDADE_NO_AR || (typeof TESTE_PREVIA !== "undefined" && TESTE_PREVIA);
var FAIXAS_VIDEO = [ { de:18, ate:29, video:"luzia" } ];
var ETIQUETA = PUB;   /* "luzia" ou "duda" se veio pela etiqueta (ou já guardado no aparelho) */
function videoDaIdade(ano){ if(ETIQUETA) return ETIQUETA; if(!ano) return "";
  var id = new Date().getFullYear() - ano;
  for(var i = 0; i < FAIXAS_VIDEO.length; i++){ var f = FAIXAS_VIDEO[i]; if(id >= f.de && id <= f.ate) return f.video; }
  return ""; }
function anoGuardado(){ try{ return +(JSON.parse(localStorage.getItem("7e_nasc") || "{}").a || 0); }catch(x){ return 0; } }
function escolheVideo(ano){ var p = videoDaIdade(ano); usaPub(p); try{ if(p) localStorage.setItem("7e_publico", p); }catch(x){} }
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
function abreVideo(depois, livre){
  if(document.getElementById("vx")) return;
  var d = document.createElement("div"); d.id = "vx"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Vídeo de boas-vindas");
  d.innerHTML = '<video src="' + VID + '" poster="' + CAPA + '" playsinline preload="auto"></video><button type="button" class="vx-pula">Pular</button>';
  document.body.appendChild(d);
  var v = d.querySelector("video");
  function fecha(como){ marca(como); conta(livre, como === "viu" ? "viu_ate_o_fim" : "fechou", v); try{ v.pause(); }catch(x){} d.remove(); if(typeof depois === "function") depois(); }
  v.addEventListener("ended", function(){ fecha("viu"); });
  if(livre){ d.querySelector(".vx-pula").textContent = "Fechar"; }
  v.play().catch(function(){   /* o celular não deixou tocar com som sozinho: toca sem som e oferece o som */
    v.muted = true; v.play().catch(function(){});
    var b = document.createElement("button"); b.type = "button"; b.className = "vx-som"; b.textContent = "🔊 Ligar o som";
    b.onclick = function(){ v.muted = false; v.currentTime = 0; v.play().catch(function(){}); b.remove(); }; d.appendChild(b); });
  d.querySelector(".vx-pula").onclick = function(){ if(livre) return fecha("fechou"); try{ v.pause(); }catch(x){}
    var n = nome(), r = document.createElement("div"); r.className = "vx-recado";
    r.innerHTML = '<img src="' + PASTA + 'brisa-nova.jpg" alt="">' +
      '<p>' + (n ? "Olha, " + e(n) + ", não" : "Olha, não") + ' pula: se você pular o vídeo, não vai entender nada. Mas, se quiser pular, pode seguir.</p>' +
      '<button type="button" class="vx-ver">Ver o vídeo</button><button type="button" class="vx-mesmo">Pular mesmo assim</button>';
    d.appendChild(r);
    r.querySelector(".vx-ver").onclick = function(){ r.remove(); v.play().catch(function(){}); };
    r.querySelector(".vx-mesmo").onclick = function(){ fecha("pulou"); }; };
}
function comeco(){ try{ return !resp.fase1_completa; }catch(x){ return false; } }   /* 1ª vez que abre o app, antes de terminar a Fase 1 */
function nascOk(){ try{ return !!localStorage.getItem("7e_nasc_ok"); }catch(x){ return true; } }
function talvezVideo(){
  var forca = /[?&]video\b/.test(location.search);
  if(!forca && viu()) return;
  if(VIDEO_IDADE && !forca && !nascOk()) return;   /* espera o ano de nascimento (ver abaixo) */
  if(VIDEO_IDADE) escolheVideo(anoGuardado());
  if(forca || comeco()) abreVideo();
}
/* 14/12 · Daniel (SALA33_COMANDO_UNICO_1412_0900, item 1): com o app grátis até 20/12, o vídeo de 49 s fica ESCONDIDO
   em todas as versões (Yara, Luzia, Duda): nome + ano → 1ª jogada direto. Os arquivos continuam no site.
   Junto sai o eco da Fase 3 ("Lembra da surpresa que te mostrei?"), que só faz sentido com o vídeo.
   Para voltar: VIDEO_ESCONDIDO = false. Para ver só no teste: ?video no endereço. */
var VIDEO_ESCONDIDO = true;
/* 14/12 · Daniel 11h58 (OK_BOTAO_VIDEO_1412_1158): o vídeo de apresentação volta como LINK discreto na 1ª tela (nome + ano),
   embaixo do botão principal. Sem tela nova, sem pausa: "Fechar" ou o fim do vídeo voltam à mesma tela.
   Contagem anônima (GA + App·Passos): quem toca no link, quem vê até o fim e quem fecha antes (com os segundos vistos). */
function conta(livre, acao, v){ if(!livre) return; var seg = 0; try{ seg = Math.round(v.currentTime || 0); }catch(x){}
  var dados = { acao:acao, segundos:seg, publico:(function(){ try{ return localStorage.getItem("7e_publico") || ""; }catch(x){ return ""; } })() };
  try{ if(window.MED_EV) window.MED_EV("video_apresentacao", dados); }catch(x){}
  try{ if(typeof registraPassoApp === "function") registraPassoApp("video_apresentacao_" + acao, dados); }catch(x){} }
window.VX_APRESENTA = function(){ if(document.getElementById("vx")) return; var box = document.getElementById("nanos"), a = +(box && box.dataset.a || 0) || anoGuardado();
  if(VIDEO_IDADE) escolheVideo(a); abreVideo(null, true);
  var d = document.getElementById("vx"); conta(true, "tocou", (d && d.querySelector("video")) || {}); };
if(VIDEO_ESCONDIDO && !/[?&]video\b/.test(location.search)){ window.VX = { abre:abreVideo }; window.VX_PENDENTE = function(){ return false; }; return; }
/* o vídeo entra logo depois do ano de nascimento (ou do "Prefiro não dizer") e, quando acaba, o app segue para a plantinha */
if(VIDEO_IDADE){
  var antesAno = window.seguirNasc, antesPula = window.pularNasc;
  var precisa = function(){ return !viu() && comeco() && !document.getElementById("vx"); };
  if(typeof antesAno === "function") window.seguirNasc = function(){ var box = document.getElementById("nanos"), a = +(box && box.dataset.a || 0);
    if(!a || !precisa()) return antesAno.apply(this, arguments);
    escolheVideo(a); abreVideo(function(){ antesAno(); }); };
  if(typeof antesPula === "function") window.pularNasc = function(){ if(!precisa()) return antesPula.apply(this, arguments);
    escolheVideo(0); abreVideo(function(){ antesPula(); }); };
}
if(document.readyState === "complete") setTimeout(talvezVideo, 300); else addEventListener("load", function(){ setTimeout(talvezVideo, 300); });
window.VX = { abre:abreVideo };
/* 13/12 · Teste dos oito (3): a tela de entrada pergunta se o vídeo da idade ainda vai tocar (para não ter 2 vídeos antes da 1ª jogada) */
window.VX_PENDENTE = function(){ return !!VIDEO_IDADE && !viu() && comeco() && !/[?&]video\b/.test(location.search); };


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
