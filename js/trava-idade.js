/* 7entidos · TRAVA DA IDADE (Daniel, 21/12 16h31: "coloque uma trava que peça a idade, para saber em qual
   público abrir o site e consequentemente o app").
   - Antes de ver o site, a pessoa escolhe a faixa: 18 a 29 (Luzia), 30 a 44 (Duda), 45 ou mais (Yara).
   - A escolha fica só neste aparelho, nas mesmas chaves que o app já lê (7e_publico e 7e_ambiente),
     então o app pelo site abre no público certo. Nada vai para servidor.
   - Quem já chega com o público definido (link /luzia, /duda, etiqueta de anúncio com luzia/duda/yara,
     ?publico=...) não vê a trava.
   - Os botões de baixar (/baixar) e de abrir o app (/app/) levam o público junto:
     utm_campaign "app" vira "app_<publico>" (mesmo padrão dos links /luzia e /duda) e /app/ ganha amb=<publico>.
   - Para trocar a faixa: abrir /?publico=yara, /?publico=luzia ou /?publico=duda (ou window.trocarIdade7e()). */
(function () {
  var PUBS = { luzia: "18 a 29", duda: "30 a 44", yara: "45 ou mais" };
  var K = "7e_publico", KA = "7e_ambiente";

  function ler() { try { return localStorage.getItem(K) || ""; } catch (e) { return ""; } }
  function gravar(p) { try { localStorage.setItem(K, p); localStorage.setItem(KA, p); } catch (e) {} }

  function daUrl() {
    var q = location.search.toLowerCase();
    var m = /[?&](?:publico|amb)=(luzia|duda|yara)\b/.exec(q);
    if (m) return m[1];
    m = /[?&]utm_(?:campaign|content)=[^&]*(luzia|duda|yara)/.exec(q);
    return m ? m[1] : "";
  }

  function marcaLinks(p) {
    var as = document.querySelectorAll('a[href]');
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

  function aplica(p, deOnde) {
    gravar(p);
    var d = document.documentElement;
    d.classList.remove("pub-luzia", "pub-duda", "pub-yara");
    d.classList.add("pub-" + p);
    d.setAttribute("data-publico", p);
    window.PUBLICO_7E = p;
    marcaLinks(p);
    if (deOnde && window.gtag) try { window.gtag("event", "faixa_idade", { publico: p, faixa: PUBS[p], origem: deOnde }); } catch (e) {}
  }

  var css = '' +
    '.ti-fundo{position:fixed;inset:0;z-index:100000;background:rgba(10,17,40,.97);display:flex;align-items:center;justify-content:center;padding:20px;overflow:auto}' +
    '.ti-caixa{width:100%;max-width:440px;background:#111B3D;color:#F4ECDC;border-radius:22px;padding:28px 22px;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,.45);border-top:1px solid rgba(245,197,66,.35);font:18px/1.5 "Nunito Sans",system-ui,sans-serif}' +
    '.ti-caixa img{width:64px;height:64px;display:block;margin:0 auto 10px}' +
    '.ti-caixa h2{font:600 clamp(26px,6vw,32px)/1.15 Fraunces,Georgia,serif;margin:0 0 6px;color:#F4ECDC}' +
    '.ti-caixa p{margin:0 0 18px;font-size:18px;color:#d9d2c3}' +
    '.ti-bt{display:block;width:100%;min-height:60px;margin:10px 0 0;border-radius:14px;border:2px solid #F5C542;background:transparent;color:#F4ECDC;font:700 20px "Nunito Sans",system-ui,sans-serif;cursor:pointer}' +
    '.ti-bt:hover,.ti-bt:focus-visible{background:#F5C542;color:#0A1128;outline:none}' +
    '.ti-nota{margin:16px 0 0!important;font-size:16px!important;color:#b9b2a3!important}' +
    'html.ti-aberta,html.ti-aberta body{overflow:hidden}';

  function trava() {
    if (document.getElementById("trava-idade")) return;
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    var f = document.createElement("div");
    f.className = "ti-fundo"; f.id = "trava-idade";
    f.setAttribute("role", "dialog"); f.setAttribute("aria-modal", "true"); f.setAttribute("aria-labelledby", "ti-tit");
    f.innerHTML = '<div class="ti-caixa">' +
      '<img src="/assets/home/mandala-96.webp" alt="" width="64" height="64">' +
      '<h2 id="ti-tit">Quantos anos você tem?</h2>' +
      '<p>Assim o 7entidos abre do jeito certo para você.</p>' +
      '<button class="ti-bt" type="button" data-p="luzia">18 a 29 anos</button>' +
      '<button class="ti-bt" type="button" data-p="duda">30 a 44 anos</button>' +
      '<button class="ti-bt" type="button" data-p="yara">45 anos ou mais</button>' +
      '<p class="ti-nota">O 7entidos é para maiores de 18 anos. A resposta fica só neste aparelho.</p>' +
      '</div>';
    document.body.appendChild(f);
    document.documentElement.classList.add("ti-aberta");
    f.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-p]"); if (!b) return;
      aplica(b.getAttribute("data-p"), "trava");
      document.documentElement.classList.remove("ti-aberta");
      f.remove();
    });
  }

  function inicia() {
    var u = daUrl();
    if (u) { aplica(u, "link"); return; }
    var p = ler();
    if (PUBS[p]) { aplica(p, ""); return; }
    trava();
  }

  window.trocarIdade7e = function () { try { localStorage.removeItem(K); } catch (e) {} trava(); };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", inicia); else inicia();
})();
