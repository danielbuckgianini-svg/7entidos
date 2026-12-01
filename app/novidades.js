/* =====================================================================
   7entidos · AVISO DE NOVIDADES (02/12)
   Quem JÁ usava o app vê UMA vez, ao abrir, uma tela da Brisa com as novidades. Quem nunca usou não vê.
   Este arquivo é carregado ANTES de todo o resto, para olhar o celular antes de o app gravar qualquer coisa:
   - sem nenhum dado do app guardado → é uma pessoa nova: anota "novo" e nunca mostra;
   - com dados guardados → mostra uma vez e anota "visto". Tudo fica só no celular.
   Voz: brisa-022.mp3 (quando a gravação chegar); até lá, a voz do celular lê o mesmo texto.
   ===================================================================== */
(function () {
  var CHAVE = "7e_novidades_v1";
  var USOU = ["7e_app_novo", "7e_app_novo_fase1", "7e_ficha", "7e_nasc_ok", "7e_liberacao", "7e_fase3", "7e_teste_imagens", "7e_fase6", "7e_fase7"];
  var ler = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var gravar = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  if (ler(CHAVE)) return;
  var jaUsou = USOU.some(function (k) { return ler(k) != null; });
  if (!jaUsou) { gravar(CHAVE, "novo"); return; }

  var FALA = "Tem novidade no 7entidos! A plantinha agora fala com você: é só tocar nela. A Brisa ganhou voz de verdade. E a Fase 3 abriu: monte a sua régua, do 10 ao 0.";
  var tentativas = 0;
  function mostra() {
    if (typeof window.rgModal !== "function" || typeof window.BRISA === "undefined" && typeof BRISA === "undefined") { if (++tentativas < 20) setTimeout(mostra, 500); return; }
    gravar(CHAVE, "visto");   /* abriu uma vez: não aparece de novo, mesmo se a pessoa sair do app sem tocar em nada */
    var foto = (typeof BRISA !== "undefined" ? BRISA : window.BRISA);
    window.rgModal(
      '<div class="nov">' +
        '<div class="nov-topo"><img src="' + foto + '" alt="Brisa"><h2>Tem novidade no 7entidos!</h2></div>' +
        '<ul class="nov-lista">' +
          '<li><span class="nov-ic" aria-hidden="true">🌱</span><span><b>A plantinha agora fala com você.</b> Toque nela.</span></li>' +
          '<li><span class="nov-ic" aria-hidden="true">🔊</span><span><b>A Brisa ganhou voz de verdade.</b></span></li>' +
          '<li><span class="nov-ic" aria-hidden="true">📏</span><span><b>A Fase 3 abriu:</b> monte a sua régua do 10 ao 0.</span></li>' +
        '</ul>' +
        '<div class="col">' +
          '<button class="btn sec nov-ouvir" type="button" id="novouvir">▶ Ouvir a Brisa</button>' +
          '<button class="btn nov-ok" type="button" id="novok">Vamos lá</button>' +
        '</div>' +
      '</div>');
    var o = document.getElementById("novouvir"), k = document.getElementById("novok");
    if (o) o.onclick = function () { if (window.brisaFala) window.brisaFala(FALA, o, "brisa-022.mp3"); };
    if (k) k.onclick = function () { try { window.click && window.click(); } catch (e) {} try { window.brisaPara && window.brisaPara(); } catch (e) {} window.rgFechaModal && window.rgFechaModal(); };
  }
  var css = document.createElement("style");
  css.textContent =
    ".nov{text-align:left}" +
    ".nov-topo{display:flex;align-items:center;gap:14px;margin:0 0 14px}" +
    ".nov-topo img{width:72px;height:72px;border-radius:50%;object-fit:cover;border:3px solid #f5c542;flex:none}" +
    ".nov-topo h2{margin:0;font-size:clamp(24px,6.6vw,30px)!important;line-height:1.2}" +
    ".nov-lista{list-style:none;margin:0 0 18px;padding:0;display:grid;gap:12px}" +
    ".nov-lista li{display:flex;gap:12px;align-items:flex-start;font:600 19px/1.4 Manrope,system-ui,sans-serif;color:#f4ecdc}" +
    ".nov-lista li .nov-ic{font-size:26px;line-height:1.1;flex:none}" +
    "body:has(#aviso-estatisticas) #rgmodal .cx{margin-bottom:150px}" +
    ".nov-lista li b{color:#fff}" +
    ".nov .btn{min-height:64px;font-size:21px}";
  (document.head || document.documentElement).appendChild(css);
  window.addEventListener("load", function () { setTimeout(mostra, 1500); });
})();
