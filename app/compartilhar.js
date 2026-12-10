/* =====================================================================
   7entidos · COMPARTILHAR UM CARTÃO (01/12, ajustes da Paola)
   Antes: o app montava a imagem DEPOIS do toque e só então chamava o "Compartilhar" do celular. No iPhone isso
   chega tarde demais (o toque "vence"): o WhatsApp abria vazio, só com o texto, e a imagem baixava separada.
   Agora: ao tocar, o cartão abre na tela (já como imagem pronta, no visual do app). O botão "Compartilhar" usa
   essa imagem na hora do toque, junto com o link do 7entidos. Sem o "Compartilhar" do celular: "Salvar a imagem"
   (nome claro) e "Abrir o WhatsApp" com o texto e o link. Nada baixa sozinho.
   Também: a imagem bonita do RETRATO RÁPIDO (as 7 fotos dela), para o botão "Compartilhar meu retrato".
   Nada vai para o servidor: a imagem é montada no próprio celular.
   ===================================================================== */
(function(){
var LINK = "https://7entidos.com.br";
function e(t){ return String(t == null ? "" : t).replace(/[&<>"]/g, function(c){ return { "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[c]; }); }
function tq(){ try{ click(); }catch(x){} }

var css = document.createElement("style");
css.textContent =
 ".ct-ver{position:fixed;inset:0;z-index:9600;background:rgba(5,9,26,.82);display:flex;align-items:flex-start;justify-content:center;padding:12px;overflow-y:auto}" +
 ".ct-caixa{margin:auto;width:100%;max-width:460px;background:#111b3d;border:1.5px solid rgba(245,197,66,.6);border-radius:22px;padding:16px;text-align:center;color:#f4ecdc;font-family:Manrope,system-ui,sans-serif}" +
 ".ct-tit{font:600 22px Fraunces,Georgia,serif;margin:0 0 10px;color:#f5c542}" +
 ".ct-img{display:block;width:auto;max-width:100%;max-height:58vh;margin:0 auto 12px;border-radius:14px;box-shadow:0 8px 24px rgba(0,0,0,.45);background:#0a1128;min-height:120px}" +
 ".ct-esp{padding:60px 0;font-size:18px;opacity:.8}" +
 ".ct-bt{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;justify-content:center;width:100%;min-height:54px;margin:8px 0 0;border-radius:999px;font-weight:800;font-size:19px;background:#f5c542;color:#15110a}" +
 ".ct-bt.sec{background:transparent;color:#f4ecdc;border:1.5px solid rgba(169,179,209,.5)}.ct-bt[disabled]{opacity:.5;cursor:default}" +
 ".ct-dica{font-size:15px;opacity:.85;margin:8px 0 0}" +
 ".ct-vai{font-size:18px;line-height:1.4;text-align:left;overflow-wrap:anywhere;word-break:break-word;background:rgba(244,236,220,.08);border-radius:14px;padding:10px 12px;margin:0 0 6px}.ct-vai b{color:#f5c542}" +
 ".ct-bt.face{background:#1877f2;color:#fff}";
document.head.appendChild(css);

/* abre o cartão na tela; o = { titulo, gerar: () => Promise<Blob>, nome, texto } */
var PREV = typeof CORR !== "undefined" ? !!CORR : (typeof PREVIA !== "undefined" && !!PREVIA);   /* 10/12 19h36: vale no oficial (CORR) */
/* 10/12 · avaliação do time, item 14 (só na prévia): UMA janela só (um toque a mais não empilha outra),
   ela vê a imagem E o texto que vão ser enviados, e tem também o botão do Facebook. */
var FACE_LINK = "https://7entidos.com.br/baixar?utm_source=facebook&utm_medium=compartilhar&utm_campaign=cartao";
window.cartaoMostra = function(o){
  if(PREV) document.querySelectorAll(".ct-ver").forEach(function(x){ x.remove(); });
  var v = document.createElement("div"); v.className = "ct-ver"; v.setAttribute("role","dialog"); v.setAttribute("aria-modal","true"); v.setAttribute("aria-label", o.titulo || "Compartilhar");
  v.innerHTML = '<div class="ct-caixa"><p class="ct-tit">' + e(o.titulo || "Compartilhar") + '</p><div class="ct-esp" id="ctesp">Preparando a imagem…</div>' +
    '<div id="ctbts"></div><button class="ct-bt sec" type="button" data-a="fechar">Fechar</button></div>';
  if(PREV) v.style.zIndex = "100001";   /* por cima da carta do fim da fase */
  document.body.appendChild(v);
  var url = null, arquivo = null, texto = (o.texto || "") + (o.texto && o.texto.indexOf(LINK) < 0 ? " " + LINK : "");
  function fechar(){ v.remove(); if(url) setTimeout(function(){ URL.revokeObjectURL(url); }, 1000); }
  v.addEventListener("click", function(ev){ var a = ev.target.closest("[data-a]"); if(!a){ if(ev.target === v) fechar(); return; }
    tq(); var q = a.dataset.a;
    if(q === "fechar") return fechar();
    if(q === "compartilhar" && arquivo) return navigator.share({ files:[arquivo], text:texto, title:o.titulo || "7entidos" }).catch(function(){});
    if(q === "salvar" && url){ var l = document.createElement("a"); l.href = url; l.download = o.nome || "7entidos.png"; document.body.appendChild(l); l.click(); l.remove(); return; }
    if(q === "whats") return window.open("https://wa.me/?text=" + encodeURIComponent(texto), "_blank", "noopener");
    if(q === "face") return window.open("https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(FACE_LINK), "_blank", "noopener");
  });
  Promise.resolve().then(o.gerar).then(function(blob){
    if(!blob) throw new Error("sem imagem");
    url = URL.createObjectURL(blob);
    var tipo = blob.type || o.tipo || "image/png"; o.nome = String(o.nome || "7entidos.png").replace(/\.(png|jpe?g)$/i, tipo === "image/jpeg" ? ".jpg" : ".png");   /* o nome acompanha o tipo da imagem */
    try{ arquivo = new File([blob], o.nome, { type:tipo }); }catch(x){}
    var pode = !!(arquivo && navigator.canShare && navigator.share && navigator.canShare({ files:[arquivo] }));
    var esp = v.querySelector("#ctesp"); esp.outerHTML = '<img class="ct-img" src="' + url + '" alt="' + e(o.titulo || "Cartão") + '">';
    v.querySelector("#ctbts").innerHTML = pode
      ? '<button class="ct-bt" type="button" data-a="compartilhar">Compartilhar (WhatsApp e outros)</button><p class="ct-dica">Vai a imagem e o link do 7entidos.</p>'
      : '<button class="ct-bt" type="button" data-a="salvar">Salvar a imagem</button><button class="ct-bt sec" type="button" data-a="whats">Abrir o WhatsApp</button>' +
        '<p class="ct-dica">Salve a imagem e mande junto com a mensagem no WhatsApp.</p>';
    if(PREV){ var bx = v.querySelector("#ctbts");
      bx.insertAdjacentHTML("afterbegin", '<p class="ct-vai"><b>Vai junto:</b> ' + e(texto) + '</p>');
      bx.insertAdjacentHTML("beforeend", '<button class="ct-bt face" type="button" data-a="face">Facebook</button>'); }
  }).catch(function(){ var esp = v.querySelector("#ctesp"); if(esp) esp.textContent = "Não deu para montar a imagem agora. Tente de novo."; });
};

/* ---------- a imagem do RETRATO RÁPIDO (as 7 escolhas dela, com foto) ---------- */
function carrega(src){ return new Promise(function(ok){ if(!src) return ok(null); var im = new Image(); im.onload = function(){ ok(im); }; im.onerror = function(){ ok(null); }; im.src = src; }); }
function escolhas(){
  var L = [];
  try{ SENT.forEach(function(s){ var nome = (typeof resp !== "undefined" && resp["gosto_" + s.id]) || null;
    if(!nome && window.FICHA){ var p = (FICHA.carrega().gavetas.gostos || []).find(function(x){ return x.id === "f1:gosto:" + s.id; }); nome = p && p.rotulo; }
    var j = nome ? s.o.indexOf(nome) : -1; if(j >= 0) L.push({ sid:s.id, cor:s.cor, nome:nome, rot:(typeof PALAVRA_SENT !== "undefined" && PALAVRA_SENT[s.id]) || s.s, src:foto(s.id, j) }); }); }catch(x){}
  return L;
}
window.imagemRetrato = function(){
  var W = 1080, H = 1350, cv = document.createElement("canvas"); cv.width = W; cv.height = H; var g = cv.getContext("2d"), L = escolhas();
  var fontes = document.fonts && document.fonts.load ? Promise.all([document.fonts.load("600 72px Fraunces"), document.fonts.load("800 40px Manrope")]).catch(function(){}) : Promise.resolve();
  return fontes.then(function(){ return Promise.all(L.map(function(x){ return carrega(x.src); })); }).then(function(ims){
    var fu = g.createLinearGradient(0, 0, 0, H); fu.addColorStop(0, "#1d2b6b"); fu.addColorStop(.55, "#111b3d"); fu.addColorStop(1, "#0a1128"); g.fillStyle = fu; g.fillRect(0, 0, W, H);
    g.strokeStyle = "rgba(245,197,66,.65)"; g.lineWidth = 6; g.strokeRect(30, 30, W - 60, H - 60);
    g.textAlign = "center"; g.fillStyle = "#f5c542"; g.font = "600 76px Fraunces, Georgia, serif"; g.fillText("Meu retrato rápido", W / 2, 150);
    g.fillStyle = "#e4e8f6"; g.font = "600 36px Manrope, system-ui, sans-serif"; g.fillText("As coisas que me fazem bem, sentido por sentido", W / 2, 210);
    var cw = 440, ch = 208, gx = 40, gy = 20, x0 = (W - (2 * cw + gx)) / 2, y0 = 255;
    L.forEach(function(x, k){
      var col = k % 2, lin = Math.floor(k / 2), cx = (k === L.length - 1 && L.length % 2) ? (W - cw) / 2 : x0 + col * (cw + gx), cy = y0 + lin * (ch + gy);
      g.save(); g.beginPath(); if(g.roundRect) g.roundRect(cx, cy, cw, ch, 26); else g.rect(cx, cy, cw, ch); g.clip();
      var im = ims[k]; g.fillStyle = x.cor || "#203064"; g.fillRect(cx, cy, cw, ch);
      if(im){ var r = Math.max(cw / im.naturalWidth, ch / im.naturalHeight), iw = im.naturalWidth * r, ih = im.naturalHeight * r; g.drawImage(im, cx + (cw - iw) / 2, cy + (ch - ih) / 2, iw, ih); }
      var sg = g.createLinearGradient(0, cy + ch * .45, 0, cy + ch); sg.addColorStop(0, "rgba(5,9,26,0)"); sg.addColorStop(1, "rgba(5,9,26,.88)"); g.fillStyle = sg; g.fillRect(cx, cy, cw, ch);
      g.restore();
      g.textAlign = "left"; g.fillStyle = "#f5c542"; g.font = "700 26px Manrope, system-ui, sans-serif"; g.fillText(String(x.rot).toUpperCase(), cx + 22, cy + ch - 62);
      g.fillStyle = "#ffffff"; g.font = "800 36px Manrope, system-ui, sans-serif"; var t = x.nome; while(g.measureText(t).width > cw - 44 && t.length > 4) t = t.slice(0, -2) + "…"; g.fillText(t, cx + 22, cy + ch - 22);
    });
    g.textAlign = "center"; g.fillStyle = "#f4ecdc"; g.font = "600 36px Manrope, system-ui, sans-serif"; g.fillText("A vida é feita de boas sensações.", W / 2, H - 120);
    g.fillStyle = "#f5c542"; g.font = "800 44px Manrope, system-ui, sans-serif"; g.fillText("7entidos.com.br", W / 2, H - 62);
    return new Promise(function(ok){ cv.toBlob(function(b){ ok(b); }, "image/jpeg", .9); });   /* JPG: bem mais leve para o WhatsApp */
  });
};
window.compartilhaRetrato = function(){ tq(); try{ resp.retrato_compartilhou = (resp.retrato_compartilhou || 0) + 1; }catch(x){}
  cartaoMostra({ titulo:"Meu retrato rápido", gerar:window.imagemRetrato, nome:"Meu-retrato-7entidos.jpg", tipo:"image/jpeg", texto:"Este é o meu retrato no 7entidos. Faça o seu também:" }); };
/* ---------- 04/12 · Bloco 1, item 3: CONVIDAR outra pessoa a fazer o teste (fim da Fase 1) ----------
   O link é sempre a /baixar com etiqueta (nunca o link direto da loja): quem recebe vai para a Google Play (Android)
   ou para o app no navegador (iPhone), e a origem fica "convite". A /baixar não mostra link de planos para quem vem do convite.
   Vai só o texto e o link: nada do que a pessoa escolheu. */
var CONVITE_LINK = "https://7entidos.com.br/baixar?utm_source=convite&utm_medium=mensagem&utm_campaign=fase1_retrato";
var CONVITE_TXT = "Estou te conhecendo, quero saber qual é o seu perfil. Faça o teste do 7entidos:";
window.convidaAlguem = function(){ tq(); try{ resp.convite_enviou = (resp.convite_enviou || 0) + 1; }catch(x){}
  var texto = CONVITE_TXT + " " + CONVITE_LINK;
  if(navigator.share){ navigator.share({ title:"7entidos", text:texto }).catch(function(){}); return; }
  window.open("https://wa.me/?text=" + encodeURIComponent(texto), "_blank", "noopener"); };
})();
