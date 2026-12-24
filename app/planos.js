/* =====================================================================
   7entidos · A TELA DA TRAVA (os planos) · Bloco C (02/12)
   Base: rascunho da branch planos-venda (Bloco 3), refeito com as decisões de 02/12 à tarde:
   1. Premium em destaque, com o MENSAL já marcado (R$ 29,90/mês) e a troca para o anual
      (R$ 299/ano = R$ 24,92 por mês). Logo abaixo, "Ver outros planos" mostra o Pro (mensal e anual).
      Frase de confiança: "A gente te avisa 2 dias antes de renovar." Sempre com "Agora não", sem culpa e sem insistir.
      Visual da Sala da Fase 7: fundo noite azul, cartão com volume, bolinhas que brilham, 6 itens. Letra de 18 px ou mais.
   2. Onde aparece: fim da Fase 2 (logo depois da amostra da Fase 7), porta de cada fase trancada e Hall com cadeado.
      Quem já tem plano vê só "Seu plano: Pro/Premium até DD/MM".
   3. O canal (para onde vai a compra):
      · "play"   : app Android NOVO (com a cobrança do Google): só Google Play, preço que vem do Google.
      · "procura": app Android SEM a compra do Google funcionando: teste de procura na porta da Fase 3
                   (sem preço, sem link: "Quero o Pro/Premium" + contato). Decisão de 02/12.
      · "web"    : navegador (fora do app Android): leva para o Pix do site (/planos).
      O canal só é decidido DEPOIS que a cobrança do Google termina de responder (PLANOS_PLAY.pronto)
      e só é "play" quando PLANOS_PLAY.disponivel === true.
   ===================================================================== */
(function(){

function ic7(g){ var m = { "✦":"brilho", "♥":"coracoes" }; return window.IC7 && m[g] ? IC7(g, m[g]) : g; }   /* 10/12 prévia: ícone de traço fino */

/* ---------- preços do site (Pix). No app Android, os preços vêm do Google (PLANOS_PLAY.precos()). ---------- */
var PRECO_PIX = {
  pro:     { mensal:{ txt:"R$ 19,90", por:"mês" }, anual:{ txt:"R$ 199", por:"ano", mes:"R$ 16,58" } },
  premium: { mensal:{ txt:"R$ 29,90", por:"mês" }, anual:{ txt:"R$ 299", por:"ano", mes:"R$ 24,92" } }
};
var SKU = { pro:{ mensal:"pro_mensal", anual:"pro_anual", passe:"passe_pro_30" }, premium:{ mensal:"premium_mensal", anual:"premium_anual", passe:"passe_premium_30" } };
/* 05/12 · PASSE de 30 dias (produto avulso; ligado para todos): no app da Google Play, o Passe vem PRIMEIRO
   (já marcado); "Mensal" e "Anual" (que renovam sozinhos) continuam como segunda opção. */
/* 09/12 · PREÇO OPÇÃO A (decisão do Daniel, 09/12): uma oferta só, a Recarga 7entidos R$ 19,90 por 30 dias, sem renovação.
   Abre as Fases 3 a 7 (é o Pro de 30 dias: no Google, "passe_pro_30"; no Pix do site, o Pro de 1 mês, R$ 19,90).
   09/12 20h58 · ok escrito do Daniel ("Pode colocar no ar"): vale para todo mundo. */
function soRecarga(){ return true; }
var RECARGA_PIX = "R$ 19,90";
function temPasse(cn){ return cn === "play" && window.PLANOS_PLAY && PLANOS_PLAY.vendePasse && PLANOS_PLAY.vendePasse(); }
var NOME = { gratis:"Grátis", pro:"Pro", premium:"Premium" };
var FRASE = { gratis:"Para conhecer, no seu tempo.", pro:"Suas sensações começam em 7 dias.", premium:"Suas sensações começam em 3 dias." };

/* ---------- os itens (iguais aos cartões do site: js/planos-dados.js) ---------- */
function itens(){ return [
  /* 03/12 · lista conferida no código do app (fase7.js, liberacao.js, fim-do-dia.js, fase3-regua.js).
       Saíram por NÃO existirem no app hoje: Hall da Fama com foto/áudio, Versão para ouvir e Retrato do mês.
       Refazer uma fase: o Grátis não tem, porque o botão fica dentro da Fase 7. */
    { ic:"✦", t:"Quando a Fase 7 abre",        gratis:"Fases 1 e 2",                  pro:"No dia 7",           premium:"No dia 3" },
    { ic:"☀", t:"Sensações por dia",           gratis:"1 de amostra (fim da Fase 2)", pro:"2 (manhã e tarde)",  premium:"3 (manhã, tarde e noite)" },
    { ic:"✚", t:"Pedir mais",                  gratis:null,                           pro:"Mais 3 por dia",     premium:"Mais 6 por dia" },
    { ic:"🃏", t:"Rodada do Coringa",           gratis:null,                           pro:"2 por semana",       premium:"3 por semana" },
    { ic:"↺", t:"Refazer uma fase",            gratis:null,                           pro:"5 por semana",       premium:"Sem limite" },
    { ic:"◑", t:"Resumo do mês do Fim do dia", gratis:null,                           pro:null,                 premium:"Cores, nota média e coisas boas" },
    { ic:"↩", t:"Rever os resumos das Fases 1 e 2", gratis:null,                      pro:null,                 premium:"Sempre que quiser" }
]; }

/* ---------- o canal ---------- */
function ehPrevia(){ return (typeof PREVIA_SITE !== "undefined" && PREVIA_SITE); }   /* 10/12 noite: ferramentas de teste dos planos só no link da prévia */
function ehAndroidApp(){
  try{
    if(/^android-app:\/\//.test(document.referrer)) sessionStorage.setItem("7e_twa", "1");
    if(sessionStorage.getItem("7e_twa") === "1") return true;
    /* por segurança: Android com o app aberto "em tela cheia" conta como app Android (nunca mostrar Pix lá dentro) */
    var android = /Android/i.test(navigator.userAgent);
    var cheia = matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: fullscreen)").matches;
    return android && cheia;
  }catch(e){ return false; }
}
/* "play" só quando a compra funciona de verdade (os 4 preços vieram do Google) */
function playDisponivel(){ return !!(window.PLANOS_PLAY && PLANOS_PLAY.vende === true); }
/* 02/12 · "procura": app Android sem a compra do Google → teste de procura (sem preço, sem link, só "Quero o Pro/Premium" + contato) */
function canalForcado(){ if(!ehPrevia()) return null; var q = new URLSearchParams(location.search).get("canal"); if(q === "nenhum") q = "procura"; return q === "play" || q === "web" || q === "procura" ? q : null; }
/* decide o canal SÓ depois que a cobrança do Google respondeu (no máximo 4 s) */
function canal(){
  var f = canalForcado(); if(f) return Promise.resolve(f);
  var pronto = window.PLANOS_PLAY && PLANOS_PLAY.pronto && typeof PLANOS_PLAY.pronto.then === "function" ? PLANOS_PLAY.pronto : Promise.resolve(false);
  var limite = new Promise(function(r){ setTimeout(function(){ r(false); }, 4000); });
  return Promise.race([pronto, limite]).catch(function(){ return false; }).then(function(){
    if(playDisponivel()) return "play";
    return ehAndroidApp() ? "procura" : "web";
  });
}

/* ---------- o plano dela (só leitura) ---------- */
function plano(){ try{ return window.LIB ? LIB.plano() : { tipo:"gratis" }; }catch(e){ return { tipo:"gratis" }; } }
function dataCurta(ts){ var d = new Date(ts); return String(d.getDate()).padStart(2,"0") + "/" + String(d.getMonth()+1).padStart(2,"0"); }
function linhaPlano(){
  var p = plano(); if(p.tipo === "gratis" || p.oferta) return "";   /* 12/12 · link B (?oferta=depois): ela não comprou, não mostra "Sua Recarga vale" */
  var ate = p.ate && p.ate - Date.now() < 3000*864e5 ? " até " + dataCurta(p.ate) : "";
  return '<p class="pl-seu">' + (soRecarga() ? "Sua Recarga vale" : "Seu plano: ") + ' <b>' + (soRecarga() ? "" : NOME[p.tipo]) + ate + '</b></p>';
}

/* ---------- preços na tela ---------- */
var precosPlay = null;      /* {sku: {texto, porMes}} quando o Google responder */
var ciclo = { pro:"mensal", premium:"mensal" };   /* MENSAL já marcado */
function precoHTML(p, cn){
  var c = ciclo[p];
  if(c === "passe"){ var gp = precosPlay && precosPlay[SKU[p].passe];
    return '<div class="pl-preco"><b>' + (gp ? gp.texto : "…") + '</b><span>/30 dias</span></div><p class="pl-mes">Não renova sozinho</p>'; }
  var x = PRECO_PIX[p][c], grande, mes = x.mes;
  if(cn === "play"){
    var g = precosPlay && precosPlay[SKU[p][c]];
    if(!g) return '<div class="pl-preco pl-carrega"><b>' + (precosPlay ? "O preço ainda não chegou da loja" : "…") + '</b></div><p class="pl-mes">&nbsp;</p>';
    grande = g.texto; mes = g.porMes;
  } else grande = x.txt;
  return '<div class="pl-preco"><b>' + grande + '</b><span>/' + x.por + '</span></div>' +
    (c === "anual" ? '<p class="pl-mes">dá ' + mes + ' por mês</p>' : '<p class="pl-mes">cobrado todo mês</p>');
}
function confianca(cn){
  if(temPasse(cn)) return '<p class="pl-conf">Sem mensalidade. Sem cobrança escondida. Acabou? Recarrega se quiser.</p><p class="pl-regra">Prefere que renove sozinho? Escolha Mensal ou Anual.</p>';
  if(cn === "play") return '<p class="pl-conf">A gente te avisa 2 dias antes de renovar.</p><p class="pl-regra">Renova sozinho pelo Google Play. Cancele quando quiser.</p>';
  return '<p class="pl-conf">A gente te avisa 2 dias antes de acabar.</p><p class="pl-regra">Pagamento único por Pix. Não renova sozinho.</p>';
}
function bolinhas(p){
  return '<ul class="pl-itens">' + itens().map(function(it){
    var v = it[p], on = v != null;
    return '<li class="' + (on ? "on" : "off") + '"><i aria-hidden="true">' + ic7(it.ic) + '</i><span><small>' + it.t + '</small><b>' + (on ? v : "Não tem") + '</b></span></li>';
  }).join("") + '</ul>';
}
function cartao(p, cn){
  if(p === "gratis") return '<article class="pl-c pl-gratis" data-p="gratis"><h3>Grátis</h3><p class="pl-frase">' + FRASE.gratis + '</p>' +
    (cn === "procura" ? '' : '<div class="pl-preco"><b>R$ 0</b></div><p class="pl-mes">&nbsp;</p>') + bolinhas("gratis") +
    '<button type="button" class="pl-bt sec" data-acao="fecha">Seguir no Grátis</button></article>';
  if(cn === "procura") return '<article class="pl-c pl-' + p + '" data-p="' + p + '">' + (p === "premium" ? '<span class="pl-selo">Mais completo</span>' : '') +
    '<h3>' + NOME[p] + '</h3><p class="pl-frase">' + FRASE[p] + '</p>' + bolinhas(p) +
    '<button type="button" class="pl-bt" data-acao="procura">Quero o ' + NOME[p] + '</button></article>';
  return '<article class="pl-c pl-' + p + '" data-p="' + p + '">' + (p === "premium" ? '<span class="pl-selo">Mais completo</span>' : '') +
    '<h3>' + NOME[p] + '</h3><p class="pl-frase">' + FRASE[p] + '</p>' +
    '<div class="pl-ciclo' + (temPasse(cn) ? ' pl-3' : '') + '" role="group" aria-label="Recarga de 30 dias, mensal ou anual">' +
      (temPasse(cn) ? '<button type="button" data-ciclo="passe" aria-pressed="' + (ciclo[p] === "passe") + '">Recarga 30 dias</button>' : '') +
      '<button type="button" data-ciclo="mensal" aria-pressed="' + (ciclo[p] === "mensal") + '">Mensal</button>' +
      '<button type="button" data-ciclo="anual" aria-pressed="' + (ciclo[p] === "anual") + '">Anual</button></div>' +
    '<div class="pl-valor">' + precoHTML(p, cn) + '</div>' + bolinhas(p) +
    '<button type="button" class="pl-bt" data-acao="compra"' + (cn === "play" && !(precosPlay && precosPlay[SKU[p][ciclo[p]]]) ? " disabled" : "") + '>' + (ciclo[p] === "passe" ? "Comprar a Recarga " : cn === "play" ? "Assinar o " : "Quero o ") + NOME[p] + '</button>' +
    '<p class="pl-erro" role="status" aria-live="polite"></p></article>';
}

/* 10/12 · porta do Samuel (ordem-sala33-tudo-no-oficial-1012, Bloco 3): uma tela, uma decisão. Preço grande com "por 30 dias" embaixo,
   3 linhas do que ela ganha (ícone + palavra), botão ouro "Abrir as fases", pagamento em palavras simples, "Agora não" escrito. */
function cartaoRecarga(cn){
  var g = precosPlay && precosPlay[SKU.pro.passe], preco = cn === "play" ? (g ? g.texto : (precosPlay ? "O preço ainda não chegou da loja" : "…")) : RECARGA_PIX;
  var NA = typeof NOITE_ACENDE !== "undefined" && NOITE_ACENDE;
  /* 11/12 · tela 15 na Noite que acende (correção do Bloco 6): 2 linhas com um ponto dourado no lugar do emoji; o "Não renova sozinha" fica logo acima do botão, sem a frase repetida (preço e pagamento iguais) */
  var lista = '<ul class="pl-itens pl-ganha' + (NA ? ' pl-na' : '') + '">' + [
      ["✦", "3 surpresas por dia, todo dia"] ].concat(NA   /* 21/12 16h04 · Daniel: as fases são grátis; a Recarga é para as próximas surpresas */
        ? [["☀", "Tudo o que você fez fica com você"]]
        : [["☀", "A companhia do dia, na Fase 7"], ["♥", "Tudo o que você fez fica com você"]]).map(function(x){
    return '<li class="on"><i aria-hidden="true">' + (NA ? '<span class="pl-pt"></span>' : ic7(x[0])) + '</i><span><b>' + x[1] + '</b></span></li>'; }).join("") + '</ul>';
  if(cn === "procura") return '<article class="pl-c pl-recarga" data-p="pro"><h3>Recarga 7entidos</h3>' + lista +
    '<button type="button" class="pl-bt" data-acao="procura">Quero a Recarga</button></article>';
  var como = cn === "play" ? "Pagamento pelo Google Play, em 1 toque. A Recarga liga na hora." : "Pagamento por Pix. Assim que o Pix cair, a Recarga liga.";   /* 21/12 16h04: as fases já são grátis */
  return '<article class="pl-c pl-recarga" data-p="pro"><h3>Recarga 7entidos</h3>' +
    '<div class="pl-valor"><div class="pl-preco pl-preco-r' + (cn === "play" && !g ? " pl-carrega" : "") + '"><b>' + preco + '</b></div><p class="pl-por">por 30 dias</p></div>' +
    lista + (NA ? '<p class="pl-conf pl-na-conf">↺ Não renova sozinha. Sem susto.</p>' : '<p class="pl-conf">Paga uma vez, vale 30 dias. Sem renovação automática.</p>') +
    '<button type="button" class="pl-bt" data-acao="compra"' + (cn === "play" && !g ? " disabled" : "") + '>Quero a Recarga</button>' +
    '<p class="pl-como">' + como + '</p>' +
    '<p class="pl-erro" role="status" aria-live="polite"></p></article>';
}

/* ---------- títulos de cada lugar ---------- */
var NOME_FASE = ["","Escolhas","Jogos","A sua régua","Motivos","Testes","Validação","Sensações do dia"];
function titulo(origem, extra){
  if(origem === "hall"){ var n = extra || 0; return n === 1 ? "Você já tem 1 sensação esperando no seu Hall." : "Você já tem " + n + " sensações esperando no seu Hall."; }
  if(soRecarga() && (origem === "surpresa" || origem === "fimF2" || origem === "porta" || origem === "hall")) return "Para receber as próximas surpresas";   /* 21/12 16h04 · Daniel */
  if(origem === "fimF2") return "Imagine com as 7 fases.";
  if(origem === "porta") return "A Fase " + extra + " está esperando por você.";
  if(origem === "botao_premium") return extra && extra.soPremium ? "Do Pro para o Premium." : "Escolha o seu ritmo.";
  return "Escolha o seu ritmo.";
}
function subtitulo(origem, extra, cn){
  /* 21/12 16h04 · Daniel: a trava fica logo depois da 1ª surpresa. No navegador o preço e o Pix; no app da Google Play, o preço vem da loja (nada de Pix lá). */
  if(soRecarga() && !(origem === "botao_premium" && extra && extra.soPremium))
    return (cn === "web" ? "Recarga " + RECARGA_PIX + " por 30 dias, no Pix." : "Recarga de 30 dias.") + " Sem Recarga, você continua com 1 surpresa por dia, de graça.";
  if(soRecarga() && !(origem === "botao_premium" && extra && extra.soPremium)){
    if(origem === "hall") return "Com a Recarga, o Hall abre cheio, com tudo o que você guardou.";
    if(origem === "fimF2") return "Você fez as Fases 1 e 2. Com a Recarga, as Fases 3 a 7 abrem e as sensações chegam todo dia.";
    return "Tudo o que você já fez continua guardado.";
  }
  if(origem === "botao_premium" && extra && extra.soPremium) return "Tudo o que você já tem no Pro continua. A Fase 7 abre mais cedo e chegam mais sensações por dia.";
  if(origem === "hall") return "Com a Recarga, o Hall abre cheio, com tudo o que você guardou.";
  if(origem === "fimF2") return "Você fez as Fases 1 e 2. Com a Recarga, as Fases 3 a 7 abrem e as sensações chegam todo dia.";
  if(origem === "porta") return "As Fases 3 a 7 abrem com a Recarga. Tudo o que você já fez continua guardado.";
  return "As Fases 3 a 7 abrem com a Recarga.";
}

/* ---------- a tela ---------- */
function fecha(){ var o = document.getElementById("pl-tela"); if(o){ o.remove(); document.body.classList.remove("pl-aberta"); } document.removeEventListener("keydown", tecla);
  /* 04/12 noite (URGENTE): ao fechar os planos, confere se um Pix já caiu; se caiu, liga o plano e entra na fase */
  try{ if(typeof window.confereEAvisa === "function") window.confereEAvisa(); }catch(x){} }
function tecla(e){ if(e.key === "Escape") fecha(); }
function tq(){ try{ click(); }catch(e){} }

/* abre a tela. Devolve Promise<true|false> (false = nesse canal/plano a oferta não aparece) */
function abre(origem, extra){
  return canal().then(function(cn){
    var p = plano();
    var soPremium = !soRecarga() && !!(extra && extra.soPremium && p.tipo === "pro");   /* 08/12 · botão Premium: quem é Pro vê só o cartão do Premium */
    if(p.tipo !== "gratis" && !soPremium && !p.gratis7) return false;         /* quem já tem plano: nada de oferta (13/12 21h20: na campanha grátis até domingo, a página abre com a contagem regressiva) */
    if(cn === "procura" && origem === "hall") return false;   /* teste de procura: nas portas trancadas (não no Hall) */
    monta(origem, extra, cn);
    /* 04/12: pergunta os preços ao Google toda vez que a tela abre e ainda falta algum (antes perguntava uma vez só) */
    var falta = soRecarga() && !soPremium ? !precosPlay || !precosPlay[SKU.pro.passe] : !precosPlay || ["pro","premium"].some(function(q){ return !precosPlay[SKU[q].mensal] || !precosPlay[SKU[q].anual] || (temPasse(cn) && !precosPlay[SKU[q].passe]); });
    if(cn === "play" && falta) PLANOS_PLAY.precos().then(function(r){ precosPlay = r || {}; repinta(cn); }).catch(function(){ precosPlay = precosPlay || {}; repinta(cn); });
    return true;
  });
}
function repinta(cn){
  var o = document.getElementById("pl-tela"); if(!o) return;
  if(o.querySelector(".pl-recarga")){ var cr = o.querySelector(".pl-recarga"); cr.outerHTML = cartaoRecarga(cn); return; }
  o.querySelectorAll(".pl-c").forEach(function(c){ var p = c.dataset.p; if(!SKU[p] || !c.querySelector(".pl-valor")) return; c.querySelector(".pl-valor").innerHTML = precoHTML(p, cn);
    c.querySelector("[data-acao=compra]").disabled = cn === "play" && !(precosPlay && precosPlay[SKU[p][ciclo[p]]]); });
}
function monta(origem, extra, cn){
  fecha();
  ["pro","premium"].forEach(function(q){ if(temPasse(cn)){ if(!monta.ja) ciclo[q] = "passe"; } else if(ciclo[q] === "passe") ciclo[q] = "mensal"; }); if(temPasse(cn)) monta.ja = true;
  var o = document.createElement("div"); o.id = "pl-tela"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-labelledby", "pl-tit");
  o.dataset.canal = cn;
  o.innerHTML = '<div class="pl-ceu" aria-hidden="true"></div>' +
    '<button type="button" class="pl-x" data-acao="fecha" aria-label="Fechar">×</button>' +
    '<div class="pl-miolo"><header class="pl-cab"><h2 id="pl-tit">' + titulo(origem, extra) + '</h2><p class="pl-sub">' +
        (cn === "procura" ? (soRecarga() ? "A Recarga está chegando aqui no app. Deixe um contato, e a gente te avisa quando liberar." : "Os planos Pro e Premium estão chegando aqui no app. Escolha o que você quer, e a gente te avisa quando liberar.") : subtitulo(origem, extra, cn)) + '</p></header>' + (window.GRATIS_AVISO ? GRATIS_AVISO() : "") +
      (soRecarga() && !(extra && extra.soPremium) ? '<div class="pl-um">' + cartaoRecarga(cn) + '</div>' :
      '<div class="pl-um">' + cartao("premium", cn) + (cn === "procura" ? "" : confianca(cn)) + '</div>' +
      (extra && extra.soPremium ? '' : '<button type="button" class="pl-outros" data-acao="outros" aria-expanded="false">Ver outros planos</button>' +
      '<div class="pl-um pl-maisplanos" hidden>' + cartao("pro", cn) + '<div style="height:18px"></div>' + cartao("gratis", cn) + '</div>')) +
      '<button type="button" class="pl-seguir" data-acao="fecha">' + (cn === "procura" ? "Seguir no Grátis" : "Agora não") + '</button>' +
      (cn === "web" ? '<p class="pl-rodape">Já tem um código? Use "Resgatar código" na tela inicial do app.</p>' : '') +
    '</div>';
  document.body.appendChild(o); document.body.classList.add("pl-aberta");
  document.addEventListener("keydown", tecla);
  o.addEventListener("click", function(e){
    var b = e.target.closest("button"); if(!b || b.disabled) return;
    var c = b.closest(".pl-c"), qual = c && c.dataset.p;
    if(b.dataset.acao === "fecha"){ tq(); return fecha(); }
    if(b.dataset.acao === "outros"){ tq(); var m = o.querySelector(".pl-maisplanos"), abrir = m.hidden; m.hidden = !abrir;
      b.setAttribute("aria-expanded", String(abrir)); b.textContent = abrir ? "Esconder outros planos" : "Ver outros planos";
      if(abrir) m.scrollIntoView({ behavior:"smooth", block:"start" }); return; }
    if(b.dataset.ciclo && qual){ tq(); ciclo[qual] = b.dataset.ciclo;
      c.querySelectorAll("[data-ciclo]").forEach(function(x){ x.setAttribute("aria-pressed", String(x.dataset.ciclo === ciclo[qual])); });
      c.querySelector(".pl-valor").innerHTML = precoHTML(qual, cn);
      var bc = c.querySelector("[data-acao=compra]"); bc.textContent = (ciclo[qual] === "passe" ? "Comprar a Recarga " : "Assinar o ") + NOME[qual];
      bc.disabled = cn === "play" && !(precosPlay && precosPlay[SKU[qual][ciclo[qual]]]); return; }
    if(b.dataset.acao === "compra" && c && c.classList.contains("pl-recarga")){ tq(); return compra("pro", cn === "play" ? "passe" : "mensal", cn, origem, c); }
    if(b.dataset.acao === "compra" && qual){ tq(); return compra(qual, ciclo[qual], cn, origem, c); }
    if(b.dataset.acao === "procura" && qual){ tq(); return procura(qual, o); }
  });
  setTimeout(function(){ var x = o.querySelector(".pl-x"); if(x) x.focus({ preventScroll:true }); }, 50);
  try{ if(typeof gtag === "function") gtag("event", "planos_aberta", { origem:origem, canal:cn, app:appAmb() }); }catch(e){}
  mede("trava_vista", { origem:origem, canal:cn });
}

/* 21/12 16h04 · Daniel: medir por etiqueta (Yara, Luzia, Duda): viu a trava, tocou em pagar, gerou Pix, pagou.
   Aqui: trava_vista e trava_pagar (e o pagamento pelo Google). Gerou e pagou o Pix: na página /planos (plano_pix_gerado e plano_pix_pago, com o mesmo app). */
function appAmb(){ try{ return window.AMBIENTE || localStorage.getItem("7e_ambiente") || "yara"; }catch(e){ return "yara"; } }
function mede(ev, extra){ extra = extra || {}; extra.app = appAmb();
  try{ if(typeof gtag === "function") gtag("event", ev, extra); }catch(e){}
  try{ if(typeof registraPassoApp === "function") registraPassoApp(ev, extra); }catch(e){} }
var MSG = { rede:"Sem conexão agora. Confira a internet e tente de novo.", pendente:"O Google ainda está confirmando o pagamento. Assim que confirmar, a Recarga liga sozinha.",
  outro:"Não deu certo agora. Tente de novo daqui a pouco.", sem_play:"A compra não está disponível nesta versão do app." };
function compra(p, c, cn, origem, cx){
  mede("trava_pagar", { origem:origem, canal:cn });
  if(cn === "play"){
    if(!playDisponivel()) return;
    var bt = cx.querySelector("[data-acao=compra]"), er = cx.querySelector(".pl-erro"), txt = bt.textContent;
    bt.disabled = true; bt.textContent = "Abrindo o Google Play…"; er.textContent = "";
    return PLANOS_PLAY.comprar(SKU[p][c]).then(function(r){
      bt.disabled = false; bt.textContent = txt;
      if(r && r.ok){ try{ window.PREMIUM_BTN && PREMIUM_BTN.comprou(origem, r.tipo || p); }catch(x){} mede("trava_pago_play", { origem:origem }); fecha(); obrigado(r.tipo || p, r.ate); return; }
      if(r && r.erro !== "desistiu") er.textContent = MSG[r.erro] || MSG.outro;   /* desistiu: volta sem mensagem, sem insistir */
    });
  }
  /* navegador: a página de planos do site, com o Pix (Bloco D) */
  var base = /7entidos\.com\.br$/i.test(location.hostname) ? "https://" + location.hostname + "/planos/" : "../planos/index.html";
  try{ window.PREMIUM_BTN && PREMIUM_BTN.foiAoPix(origem, p); }catch(x){}
  location.href = base + "?plano=" + p + "&ciclo=" + c + "&de=app-" + origem;
}
function obrigado(p, ate){
  var d = document.createElement("div"); d.id = "pl-tela"; d.className = "pl-ok";
  d.innerHTML = '<div class="pl-ceu" aria-hidden="true"></div><div class="pl-miolo">' + (soRecarga() ? '<img class="pl-medalhao" src="' + ((typeof NO_SITE !== "undefined" && NO_SITE) ? "/" : "../") + 'assets/medalhao-96.webp" alt="" width="96" height="96"><h2>Pronto! Sua Recarga está ligada.</h2>' : '<h2>Pronto! Seu ' + NOME[p] + ' está ativo.</h2>') +
    (ate ? '<p class="pl-seu">' + (soRecarga() ? 'Sua Recarga vale até <b>' : 'Seu plano: <b>' + NOME[p] + ' até ') + dataCurta(Date.parse(ate)) + '</b></p>' : linhaPlano()) +
    '<button type="button" class="pl-bt" data-acao="fecha">Continuar</button></div>';
  d.addEventListener("click", function(e){ if(e.target.closest("[data-acao=fecha]")){ tq(); d.remove(); document.body.classList.remove("pl-aberta"); try{ if(typeof window.jfSegue === "function") jfSegue(); }catch(x){} } });
  document.body.appendChild(d); document.body.classList.add("pl-aberta");
}

/* ---------- 24/12 · tela VIP do presente grátis de Natal (ok do Daniel, 24/12 13h22) ----------
   Quem ganhou o mês pelo presente grátis vê UMA vez, no ponto em que a trava apareceria (fase7-entrega.js). Sem preço, sem compra, sem link:
   igual no navegador e no app da Google Play. "7e_presente_natal" = { ate, visto }, gravado pela página do presente (/natal) ao resgatar.
   Quem pagou (Pix, Google Play ou o presente de R$ 34,90) não vê: o plano que está valendo tem de ser exatamente o do presente grátis. */
var K_NATAL = "7e_presente_natal";
function lerNatal(){ try{ return JSON.parse(localStorage.getItem(K_NATAL) || "null"); }catch(e){ return null; } }
function vipNatalPendente(){
  try{
    var n = lerNatal(), ate = n && Date.parse(n.ate), t = Date.now(); if(!ate || n.visto || ate <= t) return false;
    var p = plano(); if(p.tipo !== "premium" || Math.abs((p.ate || 0) - ate) > 1000) return false;
    var o = window.PLANO7E ? PLANO7E.origens() : {}; for(var k in o) if(o[k] && Date.parse(o[k].ate) > t) return false;
    var pago = JSON.parse(localStorage.getItem("7e_premium") || "null");   /* o presente de R$ 34,90 (js/premium.js) */
    return !(pago && Date.parse(pago.ate) > t);
  }catch(e){ return false; }
}
function vipNatal(){
  if(!vipNatalPendente() || document.getElementById("pl-tela")) return false;
  var n = lerNatal(); n.visto = Date.now(); try{ localStorage.setItem(K_NATAL, JSON.stringify(n)); }catch(e){ return false; }
  var o = document.createElement("div"); o.id = "pl-tela"; o.className = "pl-ok pl-vip"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-labelledby", "pl-tit");
  o.innerHTML = '<div class="pl-ceu" aria-hidden="true"></div><div class="pl-miolo"><article class="pl-c pl-recarga">' +
    '<img class="pl-medalhao" src="' + ((typeof NO_SITE !== "undefined" && NO_SITE) ? "/" : "../") + 'assets/medalhao-96.webp" alt="" width="96" height="96">' +
    '<header class="pl-cab"><h2 id="pl-tit">Parabéns, você é convidado VIP!</h2><p class="pl-sub">Aqui é onde a sua jornada pararia. O seu presente liberou 1 mês premium: pode seguir.</p></header>' +
    '<button type="button" class="pl-bt" data-acao="fecha">Continuar</button></article></div>';
  function sai(){ o.remove(); document.body.classList.remove("pl-aberta"); document.removeEventListener("keydown", esc); }
  function esc(e){ if(e.key === "Escape") sai(); }
  o.querySelector(".pl-bt").onclick = function(){ tq(); sai(); };
  document.addEventListener("keydown", esc);
  document.body.appendChild(o); document.body.classList.add("pl-aberta");
  setTimeout(function(){ var b = o.querySelector(".pl-bt"); if(b) b.focus({ preventScroll:true }); }, 50);
  return true;
}

/* ---------- 02/12 · teste de procura (app Android sem a compra do Google) ----------
   "Quero o Pro/Premium" → nome + WhatsApp ou e-mail (um dos dois), com o mesmo aviso de LGPD da lista de espera.
   Vai para a MESMA planilha da lista de espera (evento "espera"), com o plano escolhido, a data e "app Android".
   Sem preço e sem link para o site (regra do Google). Quando a compra pelo Google funcionar, isto some sozinho (canal "play"). */
var K_PROC = "7e_procura_plano";
function procuraFeita(){ try{ var v = localStorage.getItem(K_PROC); return v === "pro" || v === "premium" ? v : null; }catch(e){ return null; } }
function procura(p, o){
  var m = o.querySelector(".pl-miolo");
  m.innerHTML = '<header class="pl-cab"><h2 id="pl-tit">' + (soRecarga() ? "Quero a Recarga" : "Quero o " + NOME[p]) + '</h2><p class="pl-sub">Deixe um contato. Assim que liberar aqui no app, a gente te avisa.</p></header>' +
    '<form class="pl-form" novalidate>' +
      '<label for="pl-nome">Seu nome</label><input id="pl-nome" type="text" autocomplete="given-name" maxlength="60">' +
      '<label for="pl-zap">Seu WhatsApp com DDD</label><input id="pl-zap" type="tel" inputmode="tel" autocomplete="tel" placeholder="(13) 99999-9999" maxlength="20">' +
      '<label for="pl-mail">ou o seu e-mail</label><input id="pl-mail" type="email" inputmode="email" autocomplete="email" maxlength="120">' +
      '<label class="pl-lgpd"><input id="pl-ok" type="checkbox"><span>Aceito receber o aviso. Meus dados ficam separados das respostas. <a href="/privacidade.html" target="_blank" rel="noopener">Política de Privacidade</a></span></label>' +
      '<p class="pl-erro" id="pl-err" role="alert"></p>' +
      '<button type="submit" class="pl-bt">Me avise</button>' +
      '<p class="pl-regra">Seu nome e seu contato ficam só com a equipe do 7entidos, para te avisar. Você pode pedir para apagar quando quiser.</p>' +
    '</form><button type="button" class="pl-seguir" data-acao="fecha">Seguir no Grátis</button>';
  var f = m.querySelector("form");
  f.onsubmit = function(e){
    e.preventDefault();
    var n = f.querySelector("#pl-nome").value.trim(), z = f.querySelector("#pl-zap").value.replace(/\D/g, ""), em = f.querySelector("#pl-mail").value.trim(), er = f.querySelector("#pl-err");
    var zapOk = z.length >= 10 && z.length <= 13, mailOk = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em);
    if(!zapOk && !mailOk){ er.textContent = z || em ? "Confira o WhatsApp ou o e-mail." : "Deixe o seu WhatsApp ou o seu e-mail."; return; }
    if(!f.querySelector("#pl-ok").checked){ er.textContent = "Marque a caixinha para continuar."; return; }
    tq();
    var url = typeof ENDPOINT !== "undefined" ? ENDPOINT : (window.PESQUISA_URL || "");
    try{ if(url) fetch(url, { method:"POST", mode:"no-cors", headers:{ "Content-Type":"text/plain" }, body: JSON.stringify({ evento:"contato", pesquisa:"app", origem:"app-android-planos",
      /* 02/12: a planilha não tem coluna "Plano": o plano e de onde veio vão junto do nome (mesmo jeito do formulário da página inicial) */
      nome:(n || "Sem nome") + " · " + (soRecarga() ? "Quero a Recarga" : "Quero o " + NOME[p]) + " · app Android · " + new Date().toLocaleDateString("pt-BR"),
      telefone: zapOk ? z : "", email: mailOk ? em : "", plano:NOME[p], de:"app Android", lgpd:true, quando:new Date().toISOString() }) }).catch(function(){}); }catch(x){}
    try{ localStorage.setItem(K_PROC, p); }catch(x){}
    try{ if(typeof gtag === "function") gtag("event", "procura_plano", { plano:p }); }catch(x){}
    m.innerHTML = '<header class="pl-cab"><h2 id="pl-tit">Pronto' + (n ? ", " + n.split(" ")[0].replace(/[<>&"]/g, "") : "") + '!</h2><p class="pl-sub">Assim que liberar aqui no app, a gente te avisa.</p></header>' +
      '<button type="button" class="pl-bt" data-acao="fecha">Continuar</button>';
    var bl = document.querySelectorAll(".pl-ver"); bl.forEach(function(x){ x.innerHTML = '<p class="pl-atualize">Você está na lista ' + (soRecarga() ? "da Recarga" : "do " + NOME[p]) + '. Assim que liberar aqui no app, a gente te avisa.</p>'; });
  };
}

/* ---------- o bloco que vai dentro das telas (porta, fim da Fase 2, Hall) ----------
   Quem tem plano: só "Seu plano: ... até DD/MM". Grátis: o botão "Ver planos" (no app Android antigo: "atualize o app"). */
function blocoTela(origem, extra){
  var p = plano(), id = "pl-b" + Math.random().toString(36).slice(2, 8);
  if(p.tipo !== "gratis") return '<div class="pl-ver">' + linhaPlano() + '</div>';
  /* a tela pode ainda não estar na página quando o canal responde: espera ela aparecer (até 5 s) */
  function quandoExistir(fn, t){ var el = document.getElementById(id); if(el) return fn(el); if((t || 0) < 50) setTimeout(function(){ quandoExistir(fn, (t || 0) + 1); }, 100); }
  canal().then(function(cn){ quandoExistir(function(el){
    /* app Android sem a compra do Google: teste de procura, só na porta da Fase 3 */
    if(cn === "procura"){
      if(origem !== "fimF2" && origem !== "espera3" && origem !== "porta"){ el.remove(); return; }
      var ja = procuraFeita();
      if(ja){ el.innerHTML = '<p class="pl-atualize">Você está na lista ' + (soRecarga() ? "da Recarga" : "do " + NOME[ja]) + '. Assim que liberar aqui no app, a gente te avisa.</p>'; return; }
    }
    el.innerHTML = '<button type="button" class="pl-link">' + (soRecarga() ? "Abrir as fases" : "Ver planos") + '</button>';
    el.firstChild.onclick = function(){ tq(); abre(origem, extra); }; }); });
  return '<div class="pl-ver" id="' + id + '"></div>';
}

/* ---------- Hall com cadeado (Fase 7 de quem está no Grátis) ---------- */
function noHall(){ var s = null; try{ s = JSON.parse(localStorage.getItem("7e_fase7") || "null"); }catch(e){}
  var n = 0; if(s && s.reac) for(var k in s.reac){ if(s.reac[k] === "gostei") n++; } return n; }
function naFase7(c){
  if(!c || c.querySelector(".pl-hall") || plano().tipo !== "gratis") return;
  var h2 = c.querySelector("h2"); if(!h2 || h2.textContent.indexOf("Suas sensações de hoje") < 0) return;
  var n = noHall(); if(n < 1) return;
  canal().then(function(cn){
    if(cn === "procura" || c.querySelector(".pl-hall") || !document.body.contains(c)) return;
    var d = document.createElement("button"); d.type = "button"; d.className = "pl-hall";
    d.innerHTML = '<i aria-hidden="true">🔒</i><span><b>' + titulo("hall", n) + '</b><small>Toque para ver como abrir o seu Hall da Fama.</small></span>';
    d.onclick = function(){ tq(); abre("hall", n); };
    var ext = c.querySelector(".f7-ext"); if(ext) ext.before(d); else c.appendChild(d);
  });
}
(function(){ var m0 = window.mostra; if(typeof m0 !== "function") return;
  window.mostra = function(html, depois){ return m0(html, function(c){ var r; if(depois) r = depois(c); try{ naFase7(c); }catch(e){} return r; }); };
})();

/* ---------- só na prévia: botão para testar a tela ---------- */
function botaoPrevia(){
  if(!ehPrevia() || document.getElementById("pl-prev")) return;
  var b = document.createElement("button"); b.id = "pl-prev"; b.type = "button"; b.textContent = "💳 Planos";
  b.onclick = function(){
    canal().then(function(cn){
      var m = document.createElement("div"); m.id = "pl-tela"; m.className = "pl-menu";
      m.innerHTML = '<div class="pl-miolo"><h2>Testar a tela da trava</h2><p class="pl-sub">Canal agora: <b>' + cn + '</b> · Plano: <b>' + NOME[plano().tipo] + '</b><br>(troque com ?canal=play, ?canal=web ou ?canal=nenhum no endereço; troque o plano no ⏱ Liberação)</p>' +
        '<button type="button" class="pl-bt" data-o="fimF2">Fim da Fase 2</button><button type="button" class="pl-bt" data-o="porta">Porta da Fase 4 trancada</button>' +
        '<button type="button" class="pl-bt" data-o="hall">Hall com cadeado</button><button type="button" class="pl-bt sec" data-o="sai">Fechar</button></div>';
      m.addEventListener("click", function(e){ var x = e.target.closest("[data-o]"); if(!x) return; var o = x.dataset.o; m.remove(); document.body.classList.remove("pl-aberta");
        if(o === "sai") return;
        abre(o, o === "hall" ? Math.max(1, noHall()) : o === "porta" ? 4 : 0).then(function(ok){ if(!ok) alert("Neste canal/plano a oferta não aparece (canal " + cn + ", plano " + NOME[plano().tipo] + ")."); }); });
      document.body.appendChild(m); document.body.classList.add("pl-aberta");
    });
  };
  document.body.appendChild(b);
}
if(document.readyState !== "loading") botaoPrevia(); else addEventListener("DOMContentLoaded", botaoPrevia);

/* ---------- o visual ---------- */
var css = document.createElement("style");
css.textContent =
 "body.pl-aberta{overflow:hidden}" +
 "#pl-tela{position:fixed;inset:0;z-index:10000;overflow-y:auto;-webkit-overflow-scrolling:touch;color:#f6efe2;font:18px/1.45 Manrope,system-ui,sans-serif;background:radial-gradient(120% 80% at 50% 0%,#1c2b63 0%,#0e1740 45%,#070c24 100%)}" +
 ".pl-ceu{position:fixed;inset:0;pointer-events:none;opacity:.7;background-image:radial-gradient(1.5px 1.5px at 12% 18%,#fff8,transparent),radial-gradient(1px 1px at 72% 12%,#fff9,transparent),radial-gradient(1.5px 1.5px at 40% 30%,#f5c54299,transparent),radial-gradient(1px 1px at 86% 40%,#fff7,transparent),radial-gradient(1.5px 1.5px at 22% 64%,#fff6,transparent),radial-gradient(1px 1px at 60% 80%,#f5c54288,transparent),radial-gradient(1px 1px at 94% 88%,#fff6,transparent)}" +
 ".pl-x{all:unset;cursor:pointer;position:fixed;top:max(10px,env(safe-area-inset-top));right:12px;z-index:2;width:52px;height:52px;border-radius:50%;display:grid;place-items:center;font-size:34px;line-height:1;color:#f6efe2;background:rgba(255,255,255,.12);border:1.5px solid rgba(255,255,255,.35)}" +
 ".pl-x:focus-visible,.pl-bt:focus-visible,.pl-seguir:focus-visible,.pl-outros:focus-visible,.pl-ciclo button:focus-visible{outline:3px solid #f5c542;outline-offset:3px}" +
 ".pl-miolo{position:relative;max-width:460px;margin:0 auto;padding:calc(max(10px,env(safe-area-inset-top)) + 64px) 18px 34px;text-align:center}" +
 ".pl-cab h2{margin:0 0 8px;font:600 30px/1.2 Fraunces,Georgia,serif}.pl-sub{margin:0 auto 22px;font-size:18px;color:#d6dcf2}" +
 ".pl-seu{margin:0 0 10px;font-size:18px;color:#f5c542}.pl-seu b{color:#f6efe2}" +
 ".pl-um{margin:0 0 6px}.pl-maisplanos{margin-top:18px}" +
 ".pl-c{box-sizing:border-box;position:relative;text-align:left;padding:24px 18px 18px;border-radius:24px;background:linear-gradient(170deg,#223473 0%,#152154 60%,#111a45 100%);border:1.5px solid rgba(169,179,209,.35);box-shadow:0 18px 40px -18px rgba(0,0,0,.85),inset 0 1px 0 rgba(255,255,255,.12),inset 0 -6px 18px rgba(0,0,0,.25)}" +
 ".pl-c.pl-premium{margin-top:14px;border:2px solid #f5c542;background:linear-gradient(170deg,#2b3a80 0%,#1b275e 55%,#141d4c 100%);box-shadow:0 0 0 4px rgba(245,197,66,.14),0 22px 50px -16px rgba(245,197,66,.35),inset 0 1px 0 rgba(255,255,255,.16)}" +
 ".pl-selo{position:absolute;top:-16px;left:50%;transform:translateX(-50%);white-space:nowrap;background:#f5c542;color:#15110a;font-weight:800;font-size:18px;padding:5px 16px;border-radius:999px;box-shadow:0 6px 16px rgba(245,197,66,.4)}" +
 ".pl-c p,.pl-c h3{text-align:left}.pl-c .pl-erro{text-align:center}.pl-c h3{margin:2px 0 2px;font:600 30px/1.15 Fraunces,Georgia,serif}.pl-frase{margin:0 0 12px;font-size:18px;color:#d6dcf2}" +
 ".pl-ciclo{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;border-radius:999px;background:rgba(0,0,0,.28);margin:0 0 12px}" +
 ".pl-ciclo button{all:unset;cursor:pointer;text-align:center;min-height:48px;border-radius:999px;font-weight:800;font-size:18px;color:#d6dcf2}" +
 ".pl-ciclo button[aria-pressed=true]{background:#f6efe2;color:#15110a}.pl-ciclo.pl-3{border-radius:28px}.pl-ciclo.pl-3 button{min-height:56px}.pl-ciclo.pl-3 button:first-child{grid-column:1/-1}" +
 ".pl-preco{display:flex;align-items:baseline;gap:4px;min-height:46px}.pl-preco b{font:700 38px/1.1 Manrope,system-ui,sans-serif;letter-spacing:-.5px}.pl-preco span{font-size:20px;font-weight:700;color:#d6dcf2}" +
 ".pl-carrega b{font-size:22px;color:#c3cae6}" +
 ".pl-mes{margin:2px 0 12px;font-size:18px;color:#f5c542;font-weight:700;min-height:26px}" +
 ".pl-itens{list-style:none;margin:6px 0 16px;padding:0;display:grid;gap:10px}" +
 ".pl-itens li{display:flex;gap:12px;align-items:center}" +
 ".pl-itens i{flex:none;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:18px;color:#15110a;background:radial-gradient(circle at 35% 30%,#fff3c4,#f5c542 55%,#c98d10);box-shadow:0 0 12px rgba(245,197,66,.75),0 0 26px rgba(245,197,66,.35);animation:plBrilho 3.2s ease-in-out infinite}" +
 ".pl-itens li:nth-child(2n) i{animation-delay:.8s}.pl-itens li:nth-child(3n) i{animation-delay:1.6s}" +
 ".pl-itens li.off i{background:rgba(169,179,209,.16);color:#8f98bb;box-shadow:none;animation:none}" +
 ".pl-itens small{display:block;font-size:18px;color:#c3cae6;line-height:1.25}.pl-itens b{display:block;font-size:18px;line-height:1.3}" +
 ".pl-itens li.off b{color:#8f98bb;font-weight:600}" +
 "@keyframes plBrilho{0%,100%{box-shadow:0 0 10px rgba(245,197,66,.6),0 0 22px rgba(245,197,66,.25)}50%{box-shadow:0 0 16px rgba(245,197,66,.95),0 0 34px rgba(245,197,66,.45)}}" +
 "@media (prefers-reduced-motion:reduce){.pl-itens i{animation:none}}" +
 ".pl-bt{all:unset;cursor:pointer;box-sizing:border-box;display:flex;align-items:center;justify-content:center;width:100%;min-height:58px;border-radius:999px;background:#f5c542;color:#15110a;font-weight:800;font-size:20px;text-align:center;box-shadow:0 8px 20px -8px rgba(245,197,66,.7)}" +
 ".pl-bt[disabled]{opacity:.55;cursor:default}" +
 ".pl-bt.sec{background:transparent;color:#f6efe2;border:1.5px solid rgba(246,239,226,.5);box-shadow:none}" +
 ".pl-erro{margin:10px 0 0;font-size:18px;color:#ffb4a8;text-align:center;min-height:0}.pl-erro:empty{display:none}" +
 ".pl-conf{margin:16px 0 2px;font-size:19px;font-weight:800;color:#f6efe2}" +
 ".pl-conf::before{content:'🔔 ';}" +
 ".pl-conf.pl-na-conf::before{content:none}.pl-conf.pl-na-conf{text-align:center;margin:18px 0 10px;color:#f5c542}" +
 ".pl-na .pl-pt{display:inline-block;width:14px;height:14px;border-radius:50%;background:#f5c542;box-shadow:0 0 0 4px rgba(245,197,66,.22)}" +
 ".pl-regra{margin:2px 0 0;font-size:18px;line-height:1.35;color:#c3cae6}" +
 ".pl-outros{all:unset;cursor:pointer;display:inline-flex;align-items:center;min-height:56px;margin-top:12px;padding:0 24px;border-radius:999px;border:1.5px solid rgba(245,197,66,.7);color:#f5c542;font-weight:800;font-size:18px}" +
 ".pl-preco-r b{font-size:52px!important}.pl-por{margin:0 0 10px;font-size:22px;font-weight:700;color:#f6ecd8}.pl-ganha b{font-size:21px}.pl-como{margin:10px 0 0;font-size:19px;text-align:center;color:#d6dcf2}" +
  ".pl-medalhao{display:block;margin:0 auto 12px;animation:plGira 1.2s ease-out 1}@keyframes plGira{from{transform:rotate(-360deg) scale(.6)}to{transform:none}}@media (prefers-reduced-motion:reduce){.pl-medalhao{animation:none}}" +
  ".pl-seguir{all:unset;cursor:pointer;display:flex;justify-content:center;align-items:center;min-height:56px;margin:14px auto 0;padding:0 20px;font-size:19px;font-weight:700;color:#f6efe2;text-decoration:underline;text-underline-offset:4px}" +
 ".pl-rodape{margin:6px 0 0;font-size:18px;color:#c3cae6}" +
 ".pl-atualize{margin:6px 0;font-size:19px;font-weight:700;color:#f5c542}" +
 ".pl-form{display:grid;gap:6px;text-align:left}.pl-form label{font-weight:700;margin-top:6px}" +
 ".pl-form input[type=text],.pl-form input[type=tel],.pl-form input[type=email]{font:18px Manrope,system-ui,sans-serif;padding:14px;border-radius:14px;border:1.5px solid rgba(255,255,255,.25);background:#0a1030;color:#f6efe2;width:100%;box-sizing:border-box}" +
 ".pl-lgpd{display:flex;gap:10px;align-items:flex-start;font-weight:400!important;font-size:17px}.pl-lgpd input{width:24px;height:24px;flex:none;margin-top:2px}.pl-lgpd a,.pl-form a{color:#f5c542}" +
 ".pl-form .pl-bt{margin-top:8px}" +
 ".pl-c.pl-gratis .pl-frase,.pl-c.pl-gratis h3{text-align:left}" +
 ".pl-ver{margin:14px 0 4px;text-align:center}.pl-link{all:unset;cursor:pointer;display:inline-flex;align-items:center;min-height:52px;padding:0 24px;border-radius:999px;background:#f5c542;color:#15110a;font-weight:800;font-size:19px}" +
 ".pl-hall{all:unset;cursor:pointer;box-sizing:border-box;width:100%;display:flex;gap:14px;align-items:center;margin:16px 0 4px;padding:16px;border-radius:18px;border:1.5px dashed rgba(245,197,66,.7);background:rgba(245,197,66,.08);text-align:left}" +
 ".pl-hall i{font-style:normal;font-size:28px}.pl-hall b{display:block;font:600 20px/1.3 Fraunces,Georgia,serif}.pl-hall small{display:block;font-size:18px;opacity:.85;margin-top:2px}" +
 ".pl-vip .pl-c{text-align:center}.pl-vip .pl-c .pl-sub{text-align:center;font-size:20px;line-height:1.45}" +
 ".pl-ok .pl-miolo,.pl-menu .pl-miolo{max-width:440px;padding:90px 22px;display:grid;gap:12px}" +
 "#pl-prev{all:unset;position:fixed;right:10px;top:calc(var(--navh,0px) + 84px);z-index:9990;cursor:pointer;font:800 14px Manrope,system-ui,sans-serif;color:#15110a;background:#7ddb8b;border-radius:999px;padding:10px 14px;box-shadow:0 6px 20px rgba(0,0,0,.45)}";
document.head.appendChild(css);

window.PLANOS = { abre:abre, fecha:fecha, canal:canal, linhaPlano:linhaPlano, blocoTela:blocoTela, PRECO_PIX:PRECO_PIX, SKU:SKU, itens:itens, NOME:NOME, vipNatal:vipNatal, vipNatalPendente:vipNatalPendente };
})();
