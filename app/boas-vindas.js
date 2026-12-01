/* 01/12 · Presente de Natal: boas-vindas na PRIMEIRA SEMANA para quem RECEBEU o presente.
   Quem grava: a página do presente (/p), quando a pessoa abre o presente → "7e_presente_boasvindas" = { de, desde }.
   Aqui só lê, neste celular. Some sozinha depois de 7 dias. "Fechar" esconde até o dia seguinte.
   Regras do Google Play: sem preço, sem compra, sem link de compra, sem pedir avaliação. */
(function () {
  var K = "7e_presente_boasvindas", K_FECHOU = "7e_presente_boasvindas_fechou";
  var SEMANA = 7 * 86400000;
  function ler(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }
  var info = ler(K);
  var desde = info && Date.parse(info.desde);
  if (!desde || Date.now() - desde > SEMANA || Date.now() < desde) return;
  var hoje = new Date().toDateString();
  try { if (localStorage.getItem(K_FECHOU) === hoje) return; } catch (e) {}

  var de = String(info.de || "").replace(/[<>]/g, "").slice(0, 40);
  function mostrar() {
    if (document.getElementById("bv-presente")) return;
    var css = document.createElement("style");
    css.textContent =
      "#bv-presente{position:fixed;left:12px;right:12px;bottom:14px;z-index:9999;max-width:520px;margin:0 auto;padding:16px 16px 14px;border-radius:20px;" +
      "background:linear-gradient(180deg,#FFFBF2,#EFE3CC);color:#3B2414;border:2px solid #C9962E;box-shadow:0 18px 40px -12px rgba(0,0,0,.55);" +
      "font:18px/1.4 Manrope,system-ui,sans-serif}" +
      "#bv-presente b{display:block;font:700 22px/1.2 Fraunces,Georgia,serif;color:#B3262F;margin-bottom:4px}" +
      "#bv-presente p{margin:0}" +
      "#bv-presente button{margin-top:12px;min-height:48px;padding:0 22px;border-radius:999px;border:2px solid #C9962E;background:#1E5A40;color:#FFF3D6;font:800 18px Manrope,sans-serif;cursor:pointer}";
    document.head.appendChild(css);
    var box = document.createElement("div");
    box.id = "bv-presente"; box.setAttribute("role", "status");
    var t = document.createElement("b"); t.textContent = "Boas-vindas!";
    var p = document.createElement("p");
    p.textContent = (de ? "Este mês é presente de " + de + ". " : "Este mês é um presente. ") + "Agora é a sua vez: aproveite um tempo só seu.";
    var bt = document.createElement("button"); bt.type = "button"; bt.textContent = "Fechar";
    bt.addEventListener("click", function () { try { localStorage.setItem(K_FECHOU, hoje); } catch (e) {} box.remove(); });
    box.appendChild(t); box.appendChild(p); box.appendChild(bt);
    document.body.appendChild(box);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(mostrar, 1200); });
  else setTimeout(mostrar, 1200);
})();
