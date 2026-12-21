/* 7entidos · TRAVA DE PAÍS E IDADE
   21/12 16h31 (Daniel): "coloque uma trava que peça a idade, para saber em qual público abrir o site e o app".
   21/12 16h37-16h38 (Daniel): "colocar em português e espanhol" + "adicione a bandeira do Brasil ou do México,
   junto com a idade, para saber qual abrir".
   - Na primeira visita, antes de ver o site: 1) bandeira (Brasil ou México); 2) faixa de idade:
     18 a 29 (Luzia), 30 a 44 (Duda), 45 ou mais (Yara). Brasil abre o site em português (/), México em espanhol (/es/).
   - Tudo fica só neste aparelho: 7e_pais (br|mx), 7e_publico e 7e_ambiente (as chaves que o app já lê).
   - Quem já chega com o público no link (/luzia, /duda, etiqueta com luzia/duda/yara, ?publico=) não vê a parte da idade.
   - Botões de baixar (/baixar): utm_campaign "app" vira "app_<publico>"; /app/ ganha amb=<publico> (Luzia e Duda).
   - Para trocar: /?publico=yara|luzia|duda, /?pais=br|mx, ou window.trocarIdade7e(). */
(function () {
  var PUBS = ["luzia", "duda", "yara"];
  var K = "7e_publico", KA = "7e_ambiente", KP = "7e_pais";
  var naEs = /^\/es(\/|$)/.test(location.pathname);
  var T = {
    br: { idade: "Quantos anos você tem?", sub: "Assim o 7entidos abre do jeito certo para você.",
          f: ["18 a 29 anos", "30 a 44 anos", "45 anos ou mais"], nota: "O 7entidos é para maiores de 18 anos. A resposta fica só neste aparelho." },
    mx: { idade: "¿Cuántos años tienes?", sub: "Así 7entidos se abre de la forma correcta para ti.",
          f: ["18 a 29 años", "30 a 44 años", "45 años o más"], nota: "7entidos es para mayores de 18 años. La respuesta se queda solo en este dispositivo." }
  };
  var BAND = {
    br: '<svg viewBox="0 0 28 20" width="42" height="30" aria-hidden="true"><rect width="28" height="20" rx="2" fill="#009C3B"/><path d="M14 2.5 25.5 10 14 17.5 2.5 10z" fill="#FFDF00"/><circle cx="14" cy="10" r="4.6" fill="#002776"/><path d="M9.6 9.2c3-.9 6-.4 8.7 1.3" stroke="#fff" stroke-width=".9" fill="none"/></svg>',
    mx: '<svg viewBox="0 0 28 20" width="42" height="30" aria-hidden="true"><rect width="28" height="20" rx="2" fill="#fff"/><path d="M2 0h7.33v20H2a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2z" fill="#006847"/><path d="M18.67 0H26a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2h-7.33z" fill="#CE1126"/><circle cx="14" cy="10" r="2.3" fill="#8C5A2B"/></svg>'
  };

  function ler(k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } }
  function gravar(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function ev(n, p) { if (window.gtag) try { window.gtag("event", n, p); } catch (e) {} }
  function daUrl(re) { var m = re.exec(location.search.toLowerCase()); return m ? m[1] : ""; }
  function pubUrl() {
    return daUrl(/[?&](?:publico|amb)=(luzia|duda|yara)\b/) || daUrl(/[?&]utm_(?:campaign|content)=[^&]*(luzia|duda|yara)/);
  }

  function marcaLinks(p) {
    if (PUBS.indexOf(p) < 0) return;
    var as = document.querySelectorAll("a[href]");
    for (var i = 0; i < as.length; i++) {
      var a = as[i], h = a.getAttribute("href");
      if (!h || h.charAt(0) === "#") continue;
      var u; try { u = new URL(h, location.href); } catch (e) { continue; }
      if (u.hostname !== location.hostname && u.hostname !== "7entidos.com.br") continue;
      if (/^\/baixar\/?$/.test(u.pathname)) {
        var c = u.searchParams.get("utm_campaign");
        if (!c || c === "app") u.searchParams.set("utm_campaign", "app_" + p);
        a.setAttribute("href", u.toString());
      } else if (/^\/app\/?$/.test(u.pathname) && p !== "yara") {
        u.searchParams.set("amb", p);
        a.setAttribute("href", u.toString());
      }
    }
  }

  function aplica(p) {
    gravar(K, p); gravar(KA, p);
    var d = document.documentElement;
    d.classList.remove("pub-luzia", "pub-duda", "pub-yara");
    d.classList.add("pub-" + p);
    d.setAttribute("data-publico", p);
    window.PUBLICO_7E = p;
    marcaLinks(p);
  }

  /* Leva para a língua do país escolhido, mantendo a etiqueta do endereço */
  function vaiPara(pais) {
    if (pais === "mx" && !naEs) { location.replace("/es/" + location.search); return true; }
    if (pais === "br" && naEs) { location.replace("/" + location.search); return true; }
    return false;
  }

  var css = '' +
    '.ti-fundo{position:fixed;inset:0;z-index:100000;background:rgba(10,17,40,.97);display:flex;align-items:center;justify-content:center;padding:20px;overflow:auto}' +
    '.ti-caixa{width:100%;max-width:440px;margin:auto;background:#111B3D;color:#F4ECDC;border-radius:22px;padding:26px 22px;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,.45);border-top:1px solid rgba(245,197,66,.35);font:18px/1.5 "Nunito Sans",system-ui,sans-serif}' +
    '.ti-caixa>img{width:56px;height:56px;display:block;margin:0 auto 8px}' +
    '.ti-caixa h2{font:600 clamp(24px,6vw,30px)/1.15 Fraunces,Georgia,serif;margin:0 0 6px;color:#F4ECDC}' +
    '.ti-caixa p{margin:0 0 14px;font-size:18px;color:#d9d2c3}' +
    '.ti-paises{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:8px 0 0}' +
    '.ti-bt{display:flex;align-items:center;justify-content:center;gap:12px;width:100%;min-height:58px;margin:10px 0 0;border-radius:14px;border:2px solid #F5C542;background:transparent;color:#F4ECDC;font:700 20px "Nunito Sans",system-ui,sans-serif;cursor:pointer}' +
    '.ti-paises .ti-bt{flex-direction:column;gap:6px;min-height:92px;margin:0}' +
    '.ti-paises .ti-bt svg{border-radius:3px;box-shadow:0 0 0 1px rgba(244,236,220,.25)}' +
    '.ti-bt[aria-pressed=true]{background:#F5C542;color:#0A1128}' +
    '.ti-bt:hover,.ti-bt:focus-visible{background:#F5C542;color:#0A1128;outline:none}' +
    '.ti-sep{height:1px;background:#2B3557;margin:20px 0 16px}' +
    '.ti-nota{margin:16px 0 0!important;font-size:16px!important;color:#b9b2a3!important}' +
    'html.ti-aberta,html.ti-aberta body{overflow:hidden}';

  function trava(precisaPais, precisaIdade) {
    if (document.getElementById("trava-idade")) return;
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    var f = document.createElement("div");
    f.className = "ti-fundo"; f.id = "trava-idade";
    f.setAttribute("role", "dialog"); f.setAttribute("aria-modal", "true"); f.setAttribute("aria-labelledby", "ti-tit");
    var pais = ler(KP) || (naEs ? "mx" : "br");

    function desenha() {
      var esc = ler(KP), t = T[esc || pais], h = '<div class="ti-caixa"><img src="/assets/home/mandala-96.webp" alt="" width="56" height="56">';
      if (precisaPais) {
        h += '<h2 id="ti-tit">' + (naEs ? "¿De dónde eres?" : "De onde você é?") + '</h2>' +
             '<p>' + (naEs ? "De onde você é?" : "¿De dónde eres?") + '</p>' +
             '<div class="ti-paises">' +
             '<button class="ti-bt" type="button" data-pais="br" aria-pressed="' + (esc === "br") + '">' + BAND.br + 'Brasil</button>' +
             '<button class="ti-bt" type="button" data-pais="mx" aria-pressed="' + (esc === "mx") + '">' + BAND.mx + 'México</button>' +
             '</div>';
      }
      if (precisaIdade && (!precisaPais || esc)) {
        h += (precisaPais ? '<div class="ti-sep"></div>' : '') +
             '<h2' + (precisaPais ? '' : ' id="ti-tit"') + '>' + t.idade + '</h2><p>' + t.sub + '</p>' +
             '<button class="ti-bt" type="button" data-p="luzia">' + t.f[0] + '</button>' +
             '<button class="ti-bt" type="button" data-p="duda">' + t.f[1] + '</button>' +
             '<button class="ti-bt" type="button" data-p="yara">' + t.f[2] + '</button>';
      }
      h += '<p class="ti-nota">' + t.nota + '</p></div>';
      f.innerHTML = h;
    }
    function fecha() {
      document.documentElement.classList.remove("ti-aberta");
      f.remove();
      vaiPara(ler(KP));
    }
    desenha();
    document.body.appendChild(f);
    document.documentElement.classList.add("ti-aberta");
    f.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("button"); if (!b) return;
      if (b.hasAttribute("data-pais")) {
        pais = b.getAttribute("data-pais"); gravar(KP, pais);
        ev("pais_escolhido", { pais: pais });
        if (!precisaIdade) { fecha(); return; }
        desenha();
        var a1 = f.querySelector("[data-p]"); if (a1) try { a1.scrollIntoView({ block: "nearest", behavior: "smooth" }); } catch (x) {}
        return;
      }
      if (b.hasAttribute("data-p")) {
        var p = b.getAttribute("data-p");
        aplica(p);
        ev("faixa_idade", { publico: p, faixa: T[ler(KP) || pais].f[PUBS.indexOf(p)], pais: ler(KP) || pais, origem: "trava" });
        fecha();
      }
    });
  }

  function inicia() {
    var pu = daUrl(/[?&]pais=(br|mx)\b/);
    if (pu) gravar(KP, pu);
    var p = pubUrl();
    if (p) aplica(p); else if (PUBS.indexOf(ler(K)) >= 0) aplica(ler(K));
    var temPais = !!ler(KP), temPub = PUBS.indexOf(ler(K)) >= 0;
    if (temPais && vaiPara(ler(KP))) return;
    if (!temPais || !temPub) trava(!temPais, !temPub);
  }

  window.trocarIdade7e = function () { try { localStorage.removeItem(K); localStorage.removeItem(KP); } catch (e) {} trava(true, true); };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", inicia); else inicia();
})();
