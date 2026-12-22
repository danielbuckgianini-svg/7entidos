/* =====================================================================
   7entidos · IDENTIDADE NOVA · BLOCO 4 · CARTA DE FIM DE FASE (10/12, Sala 33) · SÓ NA PRÉVIA
   No lugar do cartão dourado (cartao-fase.js), ao terminar cada fase:
   1) carta creme com moldura dourada fina, medalhão no topo, "Yara, olha o que você me contou" e as 3 escolhas dela
      (fotos grandes, nome embaixo);
   2) "Mandar para uma amiga": compartilhar do celular com a imagem da carta + o link
      https://7entidos.com.br/baixar?utm_source=whatsapp&utm_medium=mensagem&utm_campaign=carta-fase;
   3) link "Seguir para a Fase N";
   4) a plantinha cresce uma etapa na frente dela (troca suave, sem piscar);
   5) o fundo segue a luz do horário (manhã, tarde, noite); a carta é sempre creme.
   Sem números inventados: só o que ela escolheu.
   ===================================================================== */
(function(){
if(typeof PREVIA === "undefined" || !PREVIA) return;
var PASTA = (typeof NO_SITE !== "undefined" && NO_SITE) ? "/app/" : "";
var MEDALHAO = PASTA + "mandala-7.webp";
var LINK = "https://7entidos.com.br/baixar?utm_source=whatsapp&utm_medium=mensagem&utm_campaign=carta-fase";
var PLANTA = ["plantinha-traco-1.webp","plantinha-traco-2.webp","plantinha-traco-3.webp","plantinha-traco-4.webp","plantinha-traco-5.webp","plantinha-traco-6.webp","plantinha-traco-7.webp"];   /* 10/12 · Bloco 5: as 7 etapas em traço fino */
var NOME_FASE = ["", "Escolhas", "Jogos", "A sua régua", "Motivos", "Testes", "Validação", "Sensações do dia"];
function e(t){ return String(t == null ? "" : t).replace(/[&<>"']/g, function(c){ return { "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]; }); }
function nomeDela(){ try{ if(typeof NOME === "function" && NOME()) return NOME(); return (localStorage.getItem("7e_nome") || "").trim().split(" ")[0].slice(0, 20); }catch(x){ return ""; } }
function titulo(){ var n = nomeDela(); return n ? n + ", olha o que você me contou" : "Olha o que você me contou"; }

/* as 3 escolhas da fase (só o que ela escolheu) */
function semAcento(t){ return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
function fotoDoItem(t){ var s = semAcento(String(t).replace(/^(o seu 10|na pele|no corpo|o tempo|o olhar ve primeiro)\s*:\s*/i, "").replace(/^\d+\s*[·:-]\s*/, "")).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  var nome = String(t).replace(/^[^:]*:\s*/, "").replace(/^\d+\s*[·:-]\s*/, "").trim();
  try{ for(var i = 0; i < SENT.length; i++){ var j = SENT[i].o.indexOf(nome); if(j >= 0) return foto(SENT[i].id, j); } }catch(x){}   /* item que também é escolha da Fase 1: a foto dele mesmo */
  var A = window.FOTOS_ACERVO || [], f = null;
  if(s.length >= 5){ f = A.filter(function(a){ return a.replace(/^[a-z]+-/, "").replace(/\.\w+$/, "") === s; })[0] || (s.length >= 10 ? A.filter(function(a){ return a.indexOf(s) >= 0; })[0] : null); }
  if(!f) try{ f = (window.NOITE_FOTO_TEMA && NOITE_FOTO_TEMA(t)) || (window.NOITE_FOTO && NOITE_FOTO(t)); }catch(x){}
  return f ? PASTA + "fotos-canva/" + f : ""; }
window.FOTO_DO_ITEM = fotoDoItem;
function escolhas(n){ var L = [];
  try{ if(window.FICHA && FICHA.daFases12) FICHA.daFases12(resp, pos); }catch(x){}
  /* 12/12 · erro 5: no fecho da F2, "O tempo" mostra o que ela achou e quanto foi (não a frase de acerto do jogo) */
  try{ if(n === 2 && window.F2J_DESC) L = F2J_DESC().map(function(x){ var v = x.v;
    if(/tempo/i.test(x.rot) && x.num){ var m = String(x.num).split("→"); v = "você achou " + m[0].trim() + " min, foram " + (m[1] || "").replace(/min/, "").trim() + " min"; }
    return { t:x.rot + ": " + v, img:x.img || "", svg:x.svg || "" }; }); }catch(x){}
  if(!L.length) try{ L = (FICHA.destaques(n) || []).map(function(x){ return { t:x.t, img:x.img || "" }; }); }catch(x){}
  /* 10/12 · correções do time, item 1: a carta nunca sai vazia. Fase 6: o que ela confirmou; senão, o 10 dela e as escolhas da Fase 1 */
  if(n === 6) try{ var P = window.F6_PONTES ? F6_PONTES() : null, C = P && P.pontes ? P.pontes.filter(function(p){ return p.passou && p.leitura; }).map(function(p){ return { t:p.leitura, img:"" }; }) : [];
    if(C.length) L = C; }catch(x){}
  if(n === 4) try{ var M4 = window.F4_CARTA ? F4_CARTA() : []; if(M4.length) L = M4; }catch(x){}   /* 12/12 · erro 14 (Sala 33 B): o fim da F4 mostra o que ela contou NA F4 */
  if(!L.length) try{ var dz = window.F7_SUCO ? F7_SUCO().seu_10 : null; if(dz && dz.o_que) L.push({ t:"O seu 10: " + dz.o_que, img:"" }); }catch(x){}
  /* 10/12 · hackathon F3: a carta do fim da Fase 3 abre com o 10 dela, nas palavras dela (antes mostrava 9, 7 e 5 e esquecia o 10) */
  if(n === 3) try{ var d10 = window.F7_SUCO ? F7_SUCO().seu_10 : null;
    if(d10 && d10.o_que && !L.some(function(y){ return y.t.indexOf(d10.o_que) >= 0; })){ L.unshift({ t:"O seu 10: " + d10.o_que, img:"" }); } }catch(x){}
  /* 12/12 · Sala 33 (erros 5 e 7 do Daniel): as cartas das Fases 2 a 7 NÃO completam mais com as escolhas e as fotos da Fase 1
     (o fecho da F3 mostrava "9 · Um fim de semana sem pressa" com a foto da mesa da F1). Cada cartão usa a foto DO PRÓPRIO item:
     pelo nome no acervo (fotos-indice.js) ou pelo assunto da frase; sem foto certa, o cartão fica só com o texto. */
  if(L.length < 3 && (n === 1 || !L.length)) try{ (FICHA.destaques(1) || []).forEach(function(x){ if(L.length < 3 && x && x.t && !L.some(function(y){ return y.t === x.t; })) L.push({ t:x.t, img:x.img || "" }); }); }catch(x){}
  L = L.filter(function(x){ return x && x.t; }).slice(0, 3);
  L.forEach(function(x){ if(!x.img && !x.svg){ var f = fotoDoItem(x.t); if(f && !L.some(function(y){ return y.img === f; })) x.img = f; } });
  /* 10/12 · hackathon: a carta nunca sai vazia */
  if(!L.length) L = [{ t:"Você chegou até aqui, no seu ritmo.", img:"" }];
  return L; }

var css = document.createElement("style");
css.textContent =
 "#cfx{position:fixed;inset:0;z-index:9995;overflow:auto;background:radial-gradient(120% 70% at 88% 0%,var(--luz-destaque,#f2b84b) 0,transparent 55%),linear-gradient(180deg,var(--luz-fundo1,#141c48),var(--luz-fundo2,#0b1131));padding:18px 14px 28px;box-sizing:border-box}" +
 "#cfx .cf-carta{max-width:440px;margin:0 auto;background:#fffaf0;color:#2a2440;border-radius:22px;padding:18px 16px 20px;border:1.5px solid #c9a23a;box-shadow:inset 0 0 0 6px #fffaf0,inset 0 0 0 7px rgba(201,162,58,.55),0 20px 40px -20px rgba(0,0,0,.55);text-align:center}" +
 "#cfx .cf-med{width:88px;height:88px;display:block;margin:0 auto 8px;border-radius:50%}" +
 "#cfx .cf-fase{font:700 18px 'Atkinson Hyperlegible',Manrope,sans-serif;color:#8a6a1c;margin:0}" +
 "#cfx h2{font:600 28px/1.2 Fraunces,Georgia,serif;color:#2a2440;margin:6px 0 14px}" +
 "#cfx .cf-esc{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}" +
 "#cfx .cf-esc.um{grid-template-columns:1fr}#cfx .cf-esc.dois{grid-template-columns:1fr 1fr}" +
 "#cfx .cf-esc div{background:#fff;border:1px solid #ead9ad;border-radius:14px;overflow:hidden;display:flex;flex-direction:column}" +
 "#cfx .cf-esc img{width:100%;aspect-ratio:3/4;object-fit:cover;display:block}" +
 "#cfx .cf-esc span{font:700 18px/1.2 'Atkinson Hyperlegible',Manrope,sans-serif;padding:8px 6px 10px;color:#2a2440}" +
 "#cfx .cf-esc .semfoto span{padding:16px 8px}" +
 "#cfx .cf-planta{position:relative;width:128px;height:192px;margin:12px auto 0}" +
 "#cfx .cf-planta img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:opacity 1.4s ease}" +
 "#cfx .cf-planta .nova{opacity:0}#cfx .cf-planta.cresceu .nova{opacity:1}" +
 "#cfx .cf-cresce{font:600 18px 'Atkinson Hyperlegible',Manrope,sans-serif;color:#5a4a20;margin:8px 0 0}" +
 "#cfx .cf-bts{max-width:440px;margin:16px auto 0;display:flex;flex-direction:column;gap:6px;align-items:center;position:sticky;bottom:0;padding:12px 0 calc(6px + env(safe-area-inset-bottom));background:linear-gradient(transparent,var(--luz-fundo2,#0b1131) 30%)}" +
 "#cfx .cf-segue{all:unset;cursor:pointer;box-sizing:border-box;width:100%;min-height:58px;border-radius:999px;background:var(--luz-acao,#f2b84b);color:var(--luz-acao-texto,#15110a);font:800 20px 'Atkinson Hyperlegible',Manrope,sans-serif;display:flex;align-items:center;justify-content:center}" +
 "#cfx .cf-manda{all:unset;cursor:pointer;min-height:48px;padding:0 16px;font:700 18px 'Atkinson Hyperlegible',Manrope,sans-serif;color:var(--luz-texto,#f4ead8);text-decoration:underline;text-underline-offset:4px;display:flex;align-items:center}" +
 "#cfx .cf-msg{font-size:18px;color:var(--luz-texto,#f4ead8);margin:0;min-height:1em}" +
 "@media (prefers-reduced-motion:reduce){#cfx .cf-planta img{transition:none}}" +
 /* 12/12 · erro 1 do Daniel ("tá branco isso aí"): na linha Noite que acende a carta é azul-noite, fotos grandes como cartões que flutuam
    (sombra longa + fio de luz em cima), letra creme; o dourado só no título da fase e no botão */
 "#cfx.noite{background:linear-gradient(180deg,#111B3D,#0A1128)}" +
 "#cfx.noite .cf-carta{background:transparent;color:#F4ECDC;border:0;box-shadow:none;padding:6px 2px 10px}" +
 "#cfx.noite .cf-med{width:72px;height:72px}" +
 "#cfx.noite .cf-fase{color:#F5C542;font-family:'Nunito Sans',sans-serif}" +
 "#cfx.noite h2{color:#F4ECDC;font-family:Fraunces,Georgia,serif}" +
 "#cfx.noite .cf-esc{gap:12px;border:0!important;box-shadow:none!important;outline:0!important;background:none!important;transform:none!important}#cfx.noite .cf-esc:not(.um):not(.dois){grid-template-columns:1fr 1fr}#cfx.noite .cf-esc:not(.um):not(.dois) div:first-child{grid-column:1/-1}" +
 "#cfx.noite .cf-esc div{background:#111B3D;border:0;border-top:2px solid rgba(245,197,66,.75);border-radius:18px;box-shadow:0 22px 40px -14px rgba(0,0,0,.7)}" +
 "#cfx.noite .cf-esc img{aspect-ratio:4/3}#cfx.noite .cf-esc div:first-child img{aspect-ratio:16/10}" +
 "#cfx.noite .cf-esc span{color:#F4ECDC;font-family:'Nunito Sans',sans-serif;font-size:18px;text-align:left;padding:10px 12px 12px}" +
 "#cfx.noite .cf-esc .semfoto{justify-content:center;min-height:96px}" +
 "#cfx.noite .cf-cresce{color:#F4ECDC}" +
 "#cfx .cf-svg{background:#F4ECDC;aspect-ratio:4/3;display:flex;align-items:center;justify-content:center;padding:8px}#cfx .cf-svg svg{width:auto;height:100%;max-width:100%}" +
 "#cfx.noite .cf-segue{background:linear-gradient(180deg,#FFD866,#F5C542);color:#0A1128;box-shadow:0 5px 0 #b8891a}";
document.head.appendChild(css);

/* a imagem da carta (para mandar): montada no celular, nada vai para o servidor */
function carrega(src){ return new Promise(function(ok){ if(!src) return ok(null); var im = new Image(); im.onload = function(){ ok(im); }; im.onerror = function(){ ok(null); }; im.src = src; }); }
function imagemCarta(n, L){
  var W = 1080, H = 1350, cv = document.createElement("canvas"); cv.width = W; cv.height = H; var g = cv.getContext("2d");
  var fontes = document.fonts && document.fonts.load ? Promise.all([document.fonts.load("600 70px Fraunces"), document.fonts.load("700 40px 'Atkinson Hyperlegible'")]).catch(function(){}) : Promise.resolve();
  return fontes.then(function(){ return Promise.all([carrega(MEDALHAO)].concat(L.map(function(x){ return carrega(x.img); }))); }).then(function(ims){
    g.fillStyle = "#fffaf0"; g.fillRect(0, 0, W, H);
    g.strokeStyle = "#c9a23a"; g.lineWidth = 4; g.strokeRect(40, 40, W - 80, H - 80); g.lineWidth = 1.5; g.strokeRect(58, 58, W - 116, H - 116);
    if(ims[0]) g.drawImage(ims[0], W / 2 - 90, 100, 180, 180);
    g.textAlign = "center"; g.fillStyle = "#8a6a1c"; g.font = "700 40px 'Atkinson Hyperlegible', Manrope, sans-serif"; g.fillText("Fase " + n + " · " + NOME_FASE[n], W / 2, 340);
    g.fillStyle = "#2a2440"; g.font = "600 64px Fraunces, Georgia, serif"; quebra(g, titulo(), W / 2, 430, W - 200, 74);
    var k = L.length || 1, larg = Math.min(300, (W - 200 - (k - 1) * 30) / k), x0 = W / 2 - (k * larg + (k - 1) * 30) / 2;
    L.forEach(function(x, i){ var px = x0 + i * (larg + 30), py = 600, im = ims[i + 1], alt = larg * 4 / 3;
      if(im){ var r = Math.max(larg / im.width, alt / im.height), sw = larg / r, sh = alt / r; g.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, px, py, larg, alt); }
      else { g.fillStyle = "#f3e6c4"; g.fillRect(px, py, larg, alt); }
      g.fillStyle = "#2a2440"; g.font = "700 34px 'Atkinson Hyperlegible', Manrope, sans-serif"; quebra(g, x.t, px + larg / 2, py + alt + 46, larg, 40); });
    g.fillStyle = "#5a4a20"; g.font = "700 40px 'Atkinson Hyperlegible', Manrope, sans-serif"; g.fillText("Um tempo seu, todo dia.", W / 2, 1220);
    g.fillStyle = "#8a6a1c"; g.font = "700 34px 'Atkinson Hyperlegible', Manrope, sans-serif"; g.fillText("7entidos.com.br", W / 2, 1275);
    return new Promise(function(ok){ cv.toBlob(ok, "image/png"); }); }); }
function quebra(g, t, x, y, max, alt){ var p = String(t).split(" "), l = "", ls = []; p.forEach(function(w){ var tt = l ? l + " " + w : w; if(g.measureText(tt).width > max && l){ ls.push(l); l = w; } else l = tt; }); if(l) ls.push(l); ls.forEach(function(s, i){ g.fillText(s, x, y + i * alt); }); }

var CF_VISTA = {};   /* 11/12 · Ester bug 4: a mesma carta não abre 2 vezes na mesma visita */
window.mostraCartaoFase = function(n){
  if(!(n >= 1 && n <= 7) || document.getElementById("cfx") || cartaRepete(n) || CF_VISTA[n]) return; CF_VISTA[n] = 1;
  var L = escolhas(n), antes = PLANTA[Math.max(0, Math.min(6, n - 1))], depois = PLANTA[Math.max(0, Math.min(6, n))];
  var d = document.createElement("div"); d.id = "cfx"; if(typeof NOITE_ACENDE !== "undefined" && NOITE_ACENDE) d.className = "noite"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-label", "Carta do fim da Fase " + n);
  d.innerHTML = '<div class="cf-carta"><img class="cf-med" src="' + MEDALHAO + '" alt="7entidos">' +
    '<p class="cf-fase">Fase ' + n + ' · ' + e(NOME_FASE[n]) + '</p><h2>' + e(titulo()) + '</h2>' +
    (L.length ? '<div class="cf-esc' + (L.length === 1 ? " um" : L.length === 2 ? " dois" : "") + '">' + L.map(function(x){ return '<div class="' + (x.img || x.svg ? "" : "semfoto") + '">' + (x.img ? '<img src="' + x.img + '" alt=""' + (x.pos ? ' style="object-position:' + x.pos + '"' : "") + '>' : x.svg ? '<div class="cf-svg">' + x.svg + '</div>' : "") + '<span>' + e(x.t) + '</span></div>'; }).join("") + '</div>' : "") +
    '<div class="cf-planta"><img src="' + PASTA + "fotos-canva/" + antes + '" alt=""><img class="nova" src="' + PASTA + "fotos-canva/" + depois + '" alt="Sua plantinha"></div>' +
    '<p class="cf-cresce">' + (antes === depois && window.AMBIENTE !== "duda" ? "Sua plantinha está com você." : "Sua plantinha cresceu.") + '</p></div>' +   /* 22/12 · Luzia 5.4 e Yara: o desenho não mudou, a frase não diz que cresceu */
    /* 10/12 · hackathon (trava 2 e conflito 2): "Seguir" é SEMPRE o botão principal, preso no pé e visível sem rolar;
       "Mandar para uma amiga" fica como texto, embaixo, e só nos fechos da Fase 5 e da Fase 7 */
    '<div class="cf-bts"><button type="button" class="cf-segue">' + (n < 7 ? "Seguir para a Fase " + (n + 1) + " →" : "Continuar →") + '</button>' +
    (n === 5 || n === 7 ? '<button type="button" class="cf-manda">Mandar para uma amiga</button>' : '') + '<p class="cf-msg" role="status" aria-live="polite"></p></div>';
  document.body.appendChild(d);
  setTimeout(function(){ var p = d.querySelector(".cf-planta"); if(p) p.classList.add("cresceu"); }, 900);
  var arquivo = null;
  imagemCarta(n, L).then(function(b){ if(b) arquivo = new File([b], "7entidos-carta-fase-" + n + ".png", { type:"image/png" }); }).catch(function(){});
  if(d.querySelector(".cf-manda")) d.querySelector(".cf-manda").onclick = function(){ try{ click(); }catch(x){}
    var txt = "Olha o que eu descobri no 7entidos. Baixe também: " + LINK;
    /* 10/12 · item 14: antes de mandar, ela vê a imagem e o texto (uma janela só), e escolhe WhatsApp, outros ou Facebook */
    if(window.cartaoMostra) return window.cartaoMostra({ titulo:"Mandar para uma amiga", nome:"7entidos-carta-fase-" + n + ".png", texto:txt,
      gerar:function(){ return arquivo ? Promise.resolve(arquivo) : imagemCarta(n, L); } });
    if(arquivo && navigator.canShare && navigator.canShare({ files:[arquivo] })) return navigator.share({ files:[arquivo], text:txt }).catch(function(){});
    if(navigator.share) return navigator.share({ text:txt, url:LINK }).catch(function(){});
    window.open("https://wa.me/?text=" + encodeURIComponent(txt), "_blank", "noopener"); };
  /* 10/12 · correções do time, item 2: 1 toque fecha a carta E abre a próxima fase (antes só fechava, e precisava de um 2º toque) */
  d.querySelector(".cf-segue").onclick = function(){ try{ click(); }catch(x){} d.remove();
    var segue = function(){ if(n < 7 && typeof window.jfSegueDaCarta === "function"){ try{ window.jfSegueDaCarta(n); }catch(x){ console.warn(x); } } };
    /* 10/12 · hackathon F1: o Tira-Teima (se houver um esperando) vem depois do Parabéns da carta, antes da fase seguinte */
    if(window.GC && typeof GC.ttPendente === "function") return GC.ttPendente().then(segue, segue);
    segue(); };
};
window.CARTA_FASE = { imagem:imagemCarta, escolhas:escolhas, LINK:LINK };
/* sem o cartão do Bento (cartao-fase.js), a carta abre sozinha quando a fase termina */
/* 11/12 15h · Sala 33, faixa 1 (erro dos testadores): no fim da F5 e da F6 a carta "Olha o que você me contou" abria POR CIMA da tela de fim
   da própria fase e repetia o que já tinha aparecido (o 10 da F3 e as fotos da F1; na F6, as mesmas frases da tela de baixo).
   Na Noite que acende, a F5 (seu tipo + compartilhar + Seguir para a Fase 6) e a F6 (Confirmei N coisas + leque + Seguir para a Fase 7)
   já fecham sozinhas: a carta não abre nessas duas. */
/* 13/12 · Teste dos oito (4): o fim da F1 tinha 3 resumos seguidos ("Seu retrato até aqui", o "retrato rápido" e esta carta).
   Na F1 o "retrato rápido" já mostra o que ela escolheu e já tem o "Começar a Fase 2": a carta não abre na F1. */
function faseAgora(){ var m = /^#fase(\d)$/.exec(location.hash || ""); var h = m ? +m[1] : 0;
  var x = document.querySelector("[data-l2]"), k = x && /^f(\d)/.exec(x.dataset.l2 || "");
  var t = document.getElementById("xde7"), tm = t && /Fase\s*(\d)/i.exec(t.textContent || "");
  var cs = document.querySelectorAll("#palco .cena:not(.sai) .rot"), r = cs.length && /^\s*Fase\s*(\d)\b/i.exec(cs[cs.length - 1].textContent || "");
  return Math.max(h, k ? +k[1] : 0, tm ? +tm[1] : 0, r ? +r[1] : 0, document.body.classList.contains("emf3") ? 3 : 0); }
/* 22/12 · Vera (Yara 1.3, Luzia 4.2): a carta abria sozinha por cima do resumo da Fase 2 e repetia o que já estava na tela.
   Na Yara e na Luzia ela fica guardada também na Fase 2 (e na Luzia nas Fases 3 e 4); o "Continuar" do resumo leva ao Coringa e à fase seguinte. A Duda não muda. */
function cartaRepete(n){ if(!(typeof NOITE_ACENDE !== "undefined" && NOITE_ACENDE)) return false; if(n === 1 || n === 5 || n === 6) return true;
  var a = window.AMBIENTE || ""; if(n === 2 && a !== "duda") return true; if((n === 3 || n === 4) && a === "luzia") return true; return false; }
if(!window.BENTO) document.addEventListener("7e-fase-terminou", function(ev){ var n = ev && ev.detail && ev.detail.fase; if(!(n >= 1 && n <= 7)) return; if(cartaRepete(n)) return;
  var vezes = 0, tenta = function(){ vezes++; var ocupada = !!document.querySelector(".ct-ver") || ["gccor","pl-tela","rgmodal","f7cov","vx"].some(function(id){ var m = document.getElementById(id); return m && m.getClientRects().length > 0; });
    /* 11/12 19h15 · Ester bug 4: a carta da F1 cobria a pergunta "Qual dessas tem mais a ver com você?". Enquanto a pergunta não for respondida, a carta espera. */
    var pergunta = (function(){ var h = document.querySelector(".cena:not(.sai) .hip"), s = document.querySelector(".cena:not(.sai) #hipsegue"); return !!(h && !h.hidden && s && s.hidden && h.getClientRects().length); })();
    if(pergunta && vezes < 2000){ esperouPerg = vezes; return setTimeout(tenta, 300); }   /* responde → a carta abre logo, antes do "Começar a Fase 2" */
    if(ocupada && vezes - esperouPerg < 40) return setTimeout(tenta, 1500);
    /* 13/12 · Sala 33 · Teste dos oito (4): quem já tocou em seguir e entrou na fase seguinte não recebe a carta da fase anterior por cima
       (ela abria por cima da F3 com "Seguir para a Fase 3" e fazia a pessoa repetir o começo) */
    if(n < 7 && faseAgora() > n) return;
    window.mostraCartaoFase(n); }; var esperouPerg = 0; setTimeout(tenta, 1500); });
})();
