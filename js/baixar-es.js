/* 7entidos · /baixar em espanhol (Daniel 21/12 18h10: "pode trocar").
   Quem vem do site em espanhol (utm_source=site_es ou qualquer etiqueta terminada em _es),
   quem escolheu México na trava (7e_pais=mx) ou quem abre /baixar?lang=es vê esta página em espanhol.
   Sem preço em peso: o preço do México ainda não foi decidido. Sem link da Recarga em reais (Pix)
   nem da comunidade do WhatsApp (que é em português). */
(function () {
  var q = location.search.toLowerCase(), pais = "";
  try { pais = localStorage.getItem("7e_pais") || ""; } catch (e) {}
  var es = /[?&]lang=es\b/.test(q) || /[?&]utm_source=[^&]*_es\b/.test(q) || pais === "mx";
  if (!es) return;

  var T = {
    "Um tempo seu, todo dia": "Un momento para ti, cada día",
    "Um tempo seu, todo dia.": "Un momento para ti, cada día.",
    "O que ainda te faz bem?": "¿Qué te sigue haciendo bien?",
    "Leva uns 7 minutos. Dá pra fazer no ônibus.": "Toma unos 7 minutos. Lo puedes hacer en el camión.",
    "Baixar grátis no Google Play": "Descargar gratis en Google Play",
    "No iPhone, abra pelo navegador": "En iPhone, ábrelo desde el navegador",
    "O 7entidos não é terapia nem tratamento.": "7entidos no es terapia ni tratamiento.",
    "Baixe grátis e comece agora.": "Descárgala gratis y empieza ahora.",
    "Disponível no Google Play": "Disponible en Google Play",
    "Tem mais lá no nosso canal:": "Hay más en nuestro canal:",
    "Quer ajudar a criar o app?": "¿Quieres ayudar a crear la app?",   /* 23/12 · Daniel: a frase sobrava em português */
    /* aviso de estatísticas e rodapé, que outros scripts desenham em português */
    "Podemos contar as visitas?": "¿Podemos contar las visitas?",
    "Só números, sem saber quem você é.": "Solo números, sin saber quién eres.",
    "Saiba mais": "Más información",
    "Não": "No",
    "Dúvidas? Fale com a gente": "¿Dudas? Escríbenos",
    "Instagram do app:": "Instagram de la app:",
    "Quem somos": "Quiénes somos",
    "A ciência": "La ciencia",
    "Política de Privacidade": "Política de privacidad",
    "Termos de Uso": "Términos de uso",
    "Preferências de estatísticas": "Preferencias de estadísticas",
    "Estamos no": "Estamos en"
  };

  function troca() {
    document.documentElement.lang = "es-419";
    document.title = "Descarga la app 7entidos";
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute("content", "Descarga la app 7entidos: la app completa gratis hasta la 1.ª sorpresa. Un momento para ti, cada día.");

    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), n, L = [];
    while ((n = w.nextNode())) L.push(n);
    L.forEach(function (n) {
      var t = n.nodeValue.trim();
      if (T[t]) n.nodeValue = n.nodeValue.replace(t, T[t]);
      else if (/é um projeto da|Desenvolvido por/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace("é um projeto da", "es un proyecto de").replace("Desenvolvido por", "Desarrollado por");
    });

    var g = document.getElementById("lzGratis");
    if (g) g.innerHTML = "La app completa es <b>gratis</b> hasta la 1.ª sorpresa.";
    var p = document.querySelector("p.preco");
    if (p) p.textContent = "La app completa gratis hasta la 1.ª sorpresa. Para recibir las siguientes: Recarga por 30 días.";

    ["embaixadores", "linkplanos"].forEach(function (id) { var e = document.getElementById(id); if (e) e.style.display = "none"; });

    var img = document.querySelectorAll("img[alt]");
    for (var i = 0; i < img.length; i++) {
      var a = img[i].getAttribute("alt");
      if (a === "Mandala do 7entidos") img[i].setAttribute("alt", "Mandala de 7entidos");
      else if (/praia/.test(a)) img[i].setAttribute("alt", "Joven con sombrero de paja y mochila, sonriendo en la playa");
      else if (/varanda/.test(a)) img[i].setAttribute("alt", "Mujer tomando café en el balcón, con luz de atardecer");
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", troca); else troca();
  /* Os outros scripts da página podem trocar textos depois (ex.: o botão do WhatsApp); passa de novo no fim */
  window.addEventListener("load", troca);
  try { var ob = new MutationObserver(function () { ob.disconnect(); troca(); ob.observe(document.body, { childList: true, subtree: true }); });
        ob.observe(document.body, { childList: true, subtree: true }); setTimeout(function () { ob.disconnect(); }, 8000); } catch (e) {}
})();
