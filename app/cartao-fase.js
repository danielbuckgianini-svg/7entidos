/* =====================================================================
   7entidos · CARTÃO DOURADO DO FIM DE CADA FASE (10/12, ajuste do Nizan ao visual do Bento)
   SÓ NA PRÉVIA, até o ok do Daniel e do Vicente.
   Quando ela termina uma fase, aparece um cartão dourado com o nome da fase, pronto para mandar no WhatsApp.
   A imagem é montada no próprio celular (nada vai para o servidor). Sem números inventados: só o nome dela,
   a fase e a frase-mãe.
   ===================================================================== */
(function(){
if(!window.BENTO) return;
var NOME = ["", "Escolhas", "Desafios dos sentidos", "A sua régua", "Motivos", "Testes", "Validação", "Sensações do dia"];
var MANDALA = /7entidos\.com\.br$/i.test(location.hostname) ? "/app/mandala-7.webp" : "mandala-7.webp";

function nomeDela(){ try{ return (localStorage.getItem("7e_nome") || "").trim().slice(0, 24); }catch(e){ return ""; } }
function carrega(src){ return new Promise(function(ok){ var im = new Image(); im.onload = function(){ ok(im); }; im.onerror = function(){ ok(null); }; im.src = src; }); }

window.imagemCartaoFase = function(n){
  var W = 1080, H = 1350, cv = document.createElement("canvas"); cv.width = W; cv.height = H; var g = cv.getContext("2d");
  var fontes = document.fonts && document.fonts.load ? Promise.all([document.fonts.load("600 80px Fraunces"), document.fonts.load("700 44px 'Atkinson Hyperlegible'")]).catch(function(){}) : Promise.resolve();
  return fontes.then(function(){ return carrega(MANDALA); }).then(function(im){
    var fu = g.createLinearGradient(0, 0, W, H); fu.addColorStop(0, "#ffe08a"); fu.addColorStop(.5, "#f5c542"); fu.addColorStop(1, "#d99a1e");
    g.fillStyle = fu; g.fillRect(0, 0, W, H);
    g.strokeStyle = "rgba(10,17,40,.55)"; g.lineWidth = 6; g.strokeRect(34, 34, W - 68, H - 68);
    g.textAlign = "center"; g.fillStyle = "#0a1128";
    if(im){ var s = 360; g.save(); g.beginPath(); g.arc(W / 2, 330, s / 2 + 14, 0, Math.PI * 2); g.fillStyle = "#0a1128"; g.fill(); g.restore(); g.drawImage(im, W / 2 - s / 2, 330 - s / 2, s, s); }
    g.fillStyle = "#0a1128";
    var quem = nomeDela();
    g.font = "700 48px 'Atkinson Hyperlegible', Manrope, sans-serif"; g.fillText((quem ? quem + " terminou" : "Terminei") + " a Fase " + n, W / 2, 640);
    g.font = "600 92px Fraunces, Georgia, serif"; quebra(g, NOME[n] || "", W / 2, 770, W - 160, 100);
    g.font = "700 52px 'Atkinson Hyperlegible', Manrope, sans-serif"; g.fillText("Um tempo seu, todo dia.", W / 2, 1060);
    g.font = "700 40px 'Atkinson Hyperlegible', Manrope, sans-serif"; g.fillText("7entidos.com.br", W / 2, 1220);
    return new Promise(function(ok){ cv.toBlob(ok, "image/png"); });
  });
};
function quebra(g, t, x, y, max, alt){ var p = t.split(" "), l = "", ls = []; p.forEach(function(w){ var tt = l ? l + " " + w : w; if(g.measureText(tt).width > max && l){ ls.push(l); l = w; } else l = tt; }); if(l) ls.push(l); ls.forEach(function(s, i){ g.fillText(s, x, y + i * alt); }); }

window.mostraCartaoFase = function(n){
  if(!window.cartaoMostra) return;
  window.cartaoMostra({ titulo: "Seu cartão da Fase " + n, nome: "7entidos-fase-" + n + ".png",
    texto: "Terminei a Fase " + n + " do 7entidos: " + (NOME[n] || "") + ". Um tempo seu, todo dia.",
    gerar: function(){ return window.imagemCartaoFase(n); } });
};

/* ao terminar uma fase: espera a tela ficar calma (sem escolha aberta) e mostra o cartão */
document.addEventListener("7e-fase-terminou", function(ev){
  var n = ev && ev.detail && ev.detail.fase; if(!(n >= 1 && n <= 7)) return;
  var vezes = 0;
  var tenta = function(){ vezes++;
    var ocupada = !!document.querySelector(".ct-ver") || ["gccor","pl-tela","rgmodal","f7cov"].some(function(id){ var m = document.getElementById(id); return m && m.getClientRects().length > 0 && getComputedStyle(m).display !== "none"; });
    if(ocupada && vezes < 40) return setTimeout(tenta, 1500);
    window.mostraCartaoFase(n); };
  setTimeout(tenta, 1500);
});
})();
