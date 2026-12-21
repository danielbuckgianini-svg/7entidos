/* =====================================================================
   7entidos · LIBERAÇÃO DAS FASES (o motor) · Bloco 1 (01/12, branch liberacao-fases)
   Segue o "Mapa de liberação" fechado em 01/12.

   1. O "dia" vira às 5h da manhã (vale para abrir fases e, depois, para zerar limites do dia).
      A "semana" recomeça toda segunda-feira, às 5h.
   2. A régua de cada plano (quantos dias depois de TERMINAR a fase anterior a próxima abre):
        Grátis : Fase 2 na hora · 3 +1 dia · 4 +2 · 5 +3 · 6 +3 · 7 +4      → dias 1,1,2,4,7,10,14
                 (teste: Fase 7 três horas depois da Fase 6                   → dia 10)
        Pro    : Fase 2 na hora · 3 +1 · 4 +1 · 5 +1 · 6 +1 · 7 +2         → dias 1,1,2,3,4,5,7
        Premium: Fase 2 na hora · 3 +1 · 4 na hora · 5 +1 · 6 na hora · 7 três horas depois da 6
                                                                            → dias 1,1,2,2,3,3,3
      Quando a espera é de dias, a fase abre às 5h daquele dia.
   3. Cada fase só abre depois que ela termina a anterior. O app guarda a hora em que ela terminou cada fase.
      Fase aberta continua aberta para sempre (mesmo se o plano acabar).
   4. Plano: Grátis, Pro ou Premium, e até quando vale. Quando o Pro/Premium acaba, as próximas fases seguem a
      régua do Grátis contada da última fase terminada; se essa data já passou, abre no dia seguinte ao fim do plano, às 5h.
   5. Só na prévia: painel para escolher o plano, avançar o relógio e terminar fases, para testar sem esperar 14 dias.

   Tudo fica só no celular da pessoa (localStorage "7e_liberacao"). Nada de preço, compra ou link de compra.
   ===================================================================== */
(function(){
var HORA = 3600e3, DIA = 864e5, VIRADA = 5;                 /* o dia vira às 5h */
/* Bloco 2: este arquivo carrega no começo da página, antes de PREVIA existir; por isso a prévia é conferida na hora de usar */
function ehPrevia(){ return (typeof PREVIA_SITE !== "undefined" && PREVIA_SITE); }   /* 10/12 noite: relógio e painel de teste só no link da prévia */
var K = "7e_liberacao", K_PREVIA = "7e_liberacao_previa", K_GRUPO = "7e_liberacao_grupo_f7";

function ler(k){ try{ return JSON.parse(localStorage.getItem(k) || "null"); }catch(e){ return null; } }
function grava(k,v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }

/* ---------- relógio (na prévia dá para adiantar) ---------- */
/* 08/12 · teste da jornada inteira (jornada-teste.js): só na prévia, tudo liberado */
function jornada(){ return (ehPrevia() || !!window.VIP) && !!window.JORNADA_TESTE; }   /* 11/12 · link VIP da pesquisa: app inteiro liberado (vip.js) */
function previa(){ return ehPrevia() ? (ler(K_PREVIA) || {}) : {}; }
function agora(){ return Date.now() + (previa().desloc || 0); }

/* número do "dia" (o dia começa às 5h): dias contados no calendário local */
function diaDe(ts){ var d = new Date(ts - VIRADA*HORA); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DIA); }
/* hora em que o dia "dn" começa (5h) */
function inicioDia(dn){ var u = new Date(dn*DIA); return new Date(u.getUTCFullYear(), u.getUTCMonth(), u.getUTCDate(), VIRADA).getTime(); }
/* a semana começa na segunda-feira, às 5h: devolve o número do dia dessa segunda */
function semanaDe(ts){ var dn = diaDe(ts), dow = new Date(dn*DIA).getUTCDay(); return dn - ((dow + 6) % 7); }

/* ---------- o que fica guardado ---------- */
var migrado = false;
function estado(){ var s = ler(K); if(!s || s.v !== 1) s = { v:1, fim:{}, abriu:{} }; s.fim = s.fim || {}; s.abriu = s.abriu || {};
  if(!migrado){ migrado = !!window.FICHA; migra(s); } return s; }
function salva(s){ grava(K, s); }

/* quem já tinha terminado fases antes deste motor: usa a data guardada na ficha (meio-dia daquele dia) */
function migra(s){
  try{
    var m = window.FICHA && FICHA.carrega && FICHA.carrega().marcos;
    if(!m){ var fi = ler("7e_ficha"); m = fi && fi.marcos; }      /* 01/12: a ficha ainda não carregou (tela "Que bom te ver"): lê direto do celular */
    if(!m) return;
    var mudou = false;
    for(var n=1; n<=7; n++){ var d = m["f"+n]; if(d && s.fim[n] == null){ var p = String(d).split("-"); s.fim[n] = new Date(+p[0], +p[1]-1, +p[2], 12).getTime(); mudou = true; } }
    if(mudou) salva(s);
  }catch(e){}
}

/* ---------- plano ---------- */
var ORDEM_PLANO = { gratis:0, pro:1, premium:2 };
function data(v){ var d = v ? new Date(v) : null; return d && !isNaN(d) ? d.getTime() : null; }
/* todos os planos que ela já teve neste celular: {tipo, ate} */
function planosGuardados(){
  var L = [];
  var pa = null; try{ pa = data(localStorage.getItem("7e_premium_ate")); }catch(e){}       /* "Resgatar código" (presente ou compra no site) */
  if(pa) L.push({ tipo:"premium", ate:pa });
  var p = ler("7e_plano");                                      /* futuro: Pro ou Premium vindo do servidor */
  if(p && ORDEM_PLANO[p.tipo] && data(p.ate)) L.push({ tipo:p.tipo, ate:data(p.ate) });
  return L;
}
/* 12/12 17h · TESTE A x B da Recarga (teste-recarga-duda-1212, Daniel 14h56 e 17h04): LINK B = /app/?oferta=depois.
   Quem entra pelo link B usa o app como quem tem a Recarga (mesma régua do Pro, sem cobrança na Fase 2), sem pagar.
   A oferta da Recarga só aparece depois do valor: quando a Fase 7 já está aberta há OFERTA_DIAS dias (as surpresas chegam
   todo dia). Aí o plano volta a ser o Grátis: as fases já abertas continuam abertas, e a Recarga aparece no Hall da Fase 7.
   OFERTA_DIAS = 3 é PROVISÓRIO (sem estudo; o Sérgio mede no teste). Quem não usa o link B não muda nada. */
var K_OFERTA = "7e_oferta_depois", OFERTA_DIAS = 3;
(function(){ try{ if(new URLSearchParams(location.search).get("oferta") === "depois" && !localStorage.getItem(K_OFERTA)) localStorage.setItem(K_OFERTA, String(Date.now())); }catch(e){} })();
function ofertaDepois(){ try{ return !!localStorage.getItem(K_OFERTA); }catch(e){ return false; } }
function presenteB(){
  if(!ofertaDepois()) return false;
  var s = estado(), a7 = s.abriu[7] != null ? s.abriu[7] : (s.abriuPlano && s.abriuPlano[7]);
  return a7 == null || diaDe(agora()) - diaDe(a7) < OFERTA_DIAS;
}
/* 13/12 21h08 e 21h20 · Daniel: a trava de cobrança da Fase 2 sai para TODO MUNDO (antes só no link B): o app fica grátis e inteiro
   ATÉ O PRÓXIMO DOMINGO (20/12, 23h59 de Brasília), para as 100 primeiras convidadas. Nesses dias ela usa o app como quem tem a Recarga,
   sem pagar. Onde aparece a Recarga, um aviso com contagem regressiva (GRATIS_AVISO). Depois do domingo, o plano volta a ser o Grátis
   (as fases já abertas continuam abertas) e a Recarga volta, do mesmo jeito do link B. Preço e pagamento não mudam. */
var GRATIS_ATE = Date.UTC(2026, 11, 21, 3, 0, 0);   /* 21/12 00h00 em Brasília = fim do domingo 20/12 */
/* 13/12 21h25 · Daniel: "da 101ª em diante, trava; depois de domingo, acaba a campanha". As vagas são contadas no servidor (/vaga):
   o celular manda só um número aleatório dele. Sem resposta do servidor (sem internet, ou servidor antigo), ela segue grátis e o app pergunta de novo na próxima vez. */
var K_VAGA = "7e_vaga", K_VAGA_ID = "7e_vaga_id", VAGA_URL = "https://7entidos-ia-previa.buck-0ab.workers.dev/vaga";
function vagaGuardada(){ return ler(K_VAGA); }
function semVaga(){ var v = vagaGuardada(); return !!(v && v.status === "cheio"); }
/* 14/12 13h44 · Daniel: "carta branca para todo o time, quantas vezes precisarem; separar o time de quem quer entrar; um não pode
   queimar vaga do outro". Celular do TIME = abriu alguma vez um link de teste (?time, ?previa, ?recarga-teste, ?jornada, ?zero, ?teste).
   Fica marcado no celular (7e_time). O time NUNCA pede vaga ao servidor e usa o app sempre grátis e inteiro.
   Para conferir o app oficial do jeito que a cliente vê, sem gastar vaga: /app/?time . Quem está no link VIP da pesquisa
   (já tem o app inteiro liberado) também não pede vaga enquanto o VIP valer. Gente de fora: nada muda. */
var K_TIME = "7e_time";
var TIME = (function(){ try{
  if(/[?&](time|previa|recarga-teste|jornada|zero|teste)\b/.test(location.search)) localStorage.setItem(K_TIME, "1");
  return localStorage.getItem(K_TIME) === "1"; }catch(e){ return false; } })();
function vipAtivo(){ try{ return /[?&]vip\b/.test(location.search) || (localStorage.getItem("7e_vip") === "1" && !localStorage.getItem("7e_vip_fim")); }catch(e){ return false; } }
function presente7(){ return TIME || (agora() < GRATIS_ATE && !semVaga()); }
(function pedeVaga(){ try{
  if(TIME || vipAtivo()) return;
  if(Date.now() >= GRATIS_ATE) return; var v = vagaGuardada(); if(v && (v.status === "ok" || (v.status === "cheio" && Date.now() - (v.em || 0) < HORA))) return;   /* 14/12: "cheio" é perguntado de novo depois de 1 hora (se o Daniel zerar ou aumentar as vagas, ela entra) */
  var id = localStorage.getItem(K_VAGA_ID); if(!id){ id = ""; while(id.length < 24) id += Math.random().toString(36).slice(2); id = id.slice(0, 24); localStorage.setItem(K_VAGA_ID, id); }
  fetch(VAGA_URL, { method:"POST", headers:{ "Content-Type":"application/json" }, body:JSON.stringify({ id:id }) })
    .then(function(r){ return r.ok ? r.json() : null; })
    .then(function(j){ if(j && (j.status === "ok" || j.status === "cheio")) grava(K_VAGA, { status:j.status, n:j.n || null, em:Date.now() }); })
    .catch(function(){});
}catch(e){} })();
function faltaTxt(ms){ var m = Math.max(0, Math.floor(ms / 60000)), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mi = m % 60;
  return d > 0 ? d + (d === 1 ? " dia, " : " dias, ") + h + " h e " + mi + " min" : h > 0 ? h + " h e " + mi + " min" : mi + " min"; }
window.GRATIS_AVISO = function(){ if(!presente7() || agora() >= GRATIS_ATE) return "";
  if(!document.getElementById("gd-css")){ var st = document.createElement("style"); st.id = "gd-css";
    st.textContent = ".gd-aviso{margin:12px auto;max-width:440px;padding:14px 16px;border-radius:18px;border:1.5px solid #F5C542;background:rgba(245,197,66,.12);color:#F4ECDC;text-align:center;font:700 18px/1.4 'Nunito Sans',Manrope,system-ui,sans-serif}" +
      ".gd-aviso b{color:#F5C542}.gd-aviso .gd-conta{display:block;margin-top:6px;font-size:22px;font-weight:800;color:#F5C542}";
    (document.head || document.documentElement).appendChild(st); }
  if(!window._gdTick){ window._gdTick = setInterval(function(){ var f = GRATIS_ATE - agora();
    document.querySelectorAll(".gd-conta").forEach(function(el){ el.textContent = f > 0 ? "Faltam " + faltaTxt(f) : "Terminou"; }); }, 30000); }
  var v = vagaGuardada(), sua = v && v.status === "ok" ? " A sua vaga está garantida." : "";
  return '<div class="gd-aviso" role="note">Tudo grátis até domingo, 20/12, para as <b>100 primeiras convidadas</b>.' + sua + '<span class="gd-conta">Faltam ' + faltaTxt(GRATIS_ATE - agora()) + '</span></div>'; };
function plano(){
  var t = agora(), pv = previa();
  if(jornada() && !pv.plano) return { tipo:"premium", ate:t + (window.VIP ? 30 : 3650)*DIA, anterior:null };   /* 08/12 · teste da jornada (só na prévia): sem trava */
  var L = pv.plano ? [ { tipo:pv.plano, ate: pv.planoAte || (t + 3650*DIA) } ].filter(function(x){ return x.tipo !== "gratis"; }) : planosGuardados();
  var ativo = null, anterior = null;
  L.forEach(function(x){
    if(x.ate > t){ if(!ativo || ORDEM_PLANO[x.tipo] > ORDEM_PLANO[ativo.tipo]) ativo = x; }
    else if(!anterior || x.ate > anterior.ate) anterior = x;
  });
  if(ativo) return { tipo:ativo.tipo, ate:ativo.ate, anterior:null };
  if(!pv.plano && presenteB()) return { tipo:"pro", ate:null, anterior:null, oferta:"depois" };   /* link B: Recarga de presente até a oferta */
  if(!pv.plano && presente7()) return { tipo:"pro", ate:null, anterior:anterior, oferta:"depois", gratis7:true };   /* 13/12 21h20: grátis e inteiro para todo mundo até o domingo 20/12 */
  return { tipo:"gratis", ate:null, anterior:anterior };
}

/* teste do Grátis: Fase 7 no dia 14 (normal) ou no dia 10, 3 horas depois da Fase 6 */
function grupoF7(){
  var pv = previa(); if(pv.grupoF7) return pv.grupoF7;
  var g = ler(K_GRUPO); if(g === "d10" || g === "d14") return g;
  g = Math.random() < 0.5 ? "d10" : "d14"; grava(K_GRUPO, g); return g;
}

/* ---------- a régua ---------- */
var TRES_HORAS = "3h";
function regua(tipo){
  /* 02/12 · régua "opção B" (Daniel): com plano, a Fase 3 abre NA HORA, e a Fase 7 continua no dia 3 (Premium) e no dia 7 (Pro).
     Dia a dia (fazendo cada fase no dia em que abre): Premium 1,1,1,2,3,3,3(+3h) · Pro 1,1,1,3,4,5,7 */
  if(tipo === "premium") return { 2:0, 3:0, 4:1, 5:1, 6:0, 7:TRES_HORAS };
  if(tipo === "pro")     return { 2:0, 3:0, 4:2, 5:1, 6:1, 7:2 };
  return { 2:0, 3:1, 4:2, 5:3, 6:3, 7: grupoF7() === "d10" ? TRES_HORAS : 4 };
}
function abreNaRegua(n, tipo, fimAnterior){
  if(fimAnterior == null) return null;
  var g = regua(tipo)[n];
  if(g === TRES_HORAS) return fimAnterior + 3*HORA;
  if(!g) return fimAnterior;                                    /* 0 = logo que ela termina a anterior */
  return inicioDia(diaDe(fimAnterior) + g);                     /* dias depois, às 5h */
}
/* 01/12 · data de estreia de cada fase no app do ar: nenhuma régua abre a fase antes disso.
   A Fase 3 estreou para todos em 02/12 às 5h (quem terminou a Fase 2 antes encontra a Fase 3 aberta nessa hora). */
var ESTREIA = { 3: new Date(2026, 11, 2, VIRADA).getTime() };
/* quando a fase n abre (timestamp), ou null se a anterior ainda não terminou */
/* =====================================================================
   02/12 · Bloco C · NOVA REGRA DO GRÁTIS (decisão do Daniel)
   O Grátis faz a Fase 1, a Fase 2 e a amostra da Fase 7. As Fases 3 a 7 só abrem com plano
   (Pro, Premium ou presente). Fase aberta continua aberta para sempre, e "aberta" quer dizer:
     · ela já começou a fase de verdade (7e_liberacao_comecou) ou já terminou; ou
     · a fase abriu enquanto ela tinha plano (s.abriuPlano).
   As anotações antigas de "aberta" (s.abriu) feitas no Grátis antes de 02/12 NÃO contam
   (a Fase 3 estava "em preparação": ninguém do Grátis ganha a Fase 3 por causa delas).
   ===================================================================== */
/* ONDE a regra nova vale (decisão de 02/12):
   · site e app aberto pelo navegador: a partir de 03/12, às 5h;
   · app Android: só quando a compra pelo Google estiver funcionando (PLANOS_PLAY.vende: os 4 preços vieram do Google). Até lá, a régua do Grátis de 01/12, sem trava. */
var INICIO_TRAVA = new Date(2026, 11, 3, VIRADA).getTime();
function androidApp(){
  try{
    if(/^android-app:\/\//.test(document.referrer)) sessionStorage.setItem("7e_twa", "1");
    if(sessionStorage.getItem("7e_twa") === "1") return true;
    return /Android/i.test(navigator.userAgent) && (matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: fullscreen)").matches);
  }catch(e){ return false; }
}
function regraNova(){
  var pv = previa(); if(pv.regra === "nova") return true; if(pv.regra === "antiga") return false;   /* só na prévia */
  /* 21/12 16h04 · Daniel ("vamos manter a trava depois da primeira surpresa"): a trava do fim da Fase 2 SAI para todo mundo
     (também para quem já tinha ficado travada na F2). As Fases 1 a 7 são grátis, na régua do Grátis, e a 1ª surpresa do baú também.
     A Recarga aparece logo DEPOIS da 1ª surpresa da Fase 7 (trava-surpresa.js). Sem Recarga: 1 surpresa por dia (fase7-entrega.js). */
  return false;
}
function comecouFase(n){ var c = ler("7e_liberacao_comecou") || {}; return c[n] != null; }
/* 02/12 (Daniel): "quem já fez a Fase 3 fica de graça": conta também quem já tem respostas da régua ou dos motivos guardadas no celular */
function jaFezF3(){
  var rg = ler("7e_regua"), f3 = ler("7e_fase3");
  return !!((rg && (rg.intro || (rg.feitos && Object.keys(rg.feitos).length))) || (f3 && f3.r && Object.keys(f3.r).length));
}
function jaTem(n, s){ return s.fim[n] != null || comecouFase(n) || (n === 3 && jaFezF3()) || !!(s.abriuPlano && s.abriuPlano[n] != null); }
function precisaPlano(n, s){ return n >= 3 && regraNova() && plano().tipo === "gratis" && !jaTem(n, s); }
function abreEm(n, s){
  s = s || estado(); if(n <= 1) return 0;
  if(jornada()) return s.fim[n-1] != null ? s.fim[n-1] : null;   /* 08/12 · teste da jornada (só na prévia): sem esperas */
  if(n >= 3 && regraNova() && plano().tipo === "gratis"){       /* Grátis (regra nova): só o que ela já tem */
    if(!jaTem(n, s)) return null;
    return (s.abriuPlano && s.abriuPlano[n]) || s.abriu[n] || s.fim[n-1] || 0;
  }
  if(s.abriu[n] != null) return s.abriu[n];
  /* 13/12 · Daniel (voz, 17h02): "Quem já pagou, libera geral. Só não libera quem não pagou."
     Com a Recarga (ou outro plano pago) valendo, a próxima fase abre logo que ela termina a anterior, sem esperar o dia.
     O link B (?oferta=depois, Recarga de presente sem pagar) e o Grátis continuam com a régua de antes. */
  var pp = plano(); if(pp.tipo !== "gratis" && !pp.oferta) return s.fim[n-1] != null ? s.fim[n-1] : null;
  var t = abreEmRegua(n, s); return t == null ? null : Math.max(t, ESTREIA[n] || 0);
}
function abreEmRegua(n, s){
  var f = s.fim[n-1]; if(f == null) return null;
  var p = plano();
  if(p.tipo !== "gratis") return abreNaRegua(n, p.tipo, f);
  var t = abreNaRegua(n, "gratis", f), a = p.anterior;
  if(a && f < a.ate){                                           /* a espera começou durante o Pro/Premium */
    var tp = abreNaRegua(n, a.tipo, f);
    if(tp <= a.ate) return tp;                                  /* já estava aberta antes do plano acabar: continua aberta */
    t = Math.max(t, inicioDia(diaDe(a.ate) + 1));               /* sem castigo: no máximo, no dia seguinte ao fim do plano, às 5h */
  }
  return t;
}
function info(n){
  var s = estado(), t = agora(), em = abreEm(n, s), aberta = em != null && t >= em;
  if(aberta && n > 1 && s.abriu[n] == null){ s.abriu[n] = em; salva(s); }  /* aberta uma vez, aberta para sempre */
  if(aberta && n >= 3 && plano().tipo !== "gratis" && !(s.abriuPlano && s.abriuPlano[n] != null)){ s.abriuPlano = s.abriuPlano || {}; s.abriuPlano[n] = em; salva(s); }
  /* trancada = a anterior terminou, mas esta só abre com plano (o app mostra a tela da trava) */
  var trancada = !aberta && s.fim[n-1] != null && precisaPlano(n, s);
  return { fase:n, aberta:aberta, abreEm:em, trancada:trancada, terminou:s.fim[n] != null, fimEm:s.fim[n] == null ? null : s.fim[n] };
}
/* a fase que ela deve fazer agora (a primeira não terminada) */
function atual(){ var s = estado(); for(var n=1; n<=7; n++){ if(s.fim[n] == null) return n; } return 7; }

/* ela terminou a fase n (só a primeira vez conta) */
function terminou(n){
  var s = estado(); if(s.fim[n] != null) return false;
  s.fim[n] = agora(); salva(s);
  /* 11/12 · Sala 33 (erro 1 dos blocos 2 a 5): se ela já terminou uma fase MAIS ADIANTE, esta só fica anotada, sem carta e sem Tira-Teima
     (antes, a carta da Fase 2 aparecia atrasada em cima do baú da Fase 7) */
  for(var m = n + 1; m <= 7; m++){ if(s.fim[m] != null) return true; }
  /* 11/12 18h · Sala 33 (rejogo, item 1): a carta da Fase 3 ("Seguir para a Fase 4") abria no MEIO da Fase 6, porque a F6 relê a régua
     e isso anotava o fim da F3 atrasado. Se ela já começou uma fase 2 ou mais adiante, a fase antiga só fica anotada, sem carta. */
  for(var k = n + 2; k <= 7; k++){ if(comecouFase(k)) return true; }
  try{ document.dispatchEvent(new CustomEvent("7e-fase-terminou", { detail:{ fase:n } })); }catch(e){}
  return true;
}

/* ---------- texto do "quando" (para a Brisa e a tela de espera) ---------- */
var SEMANA = ["no domingo","na segunda-feira","na terça-feira","na quarta-feira","na quinta-feira","na sexta-feira","no sábado"];
function hora(ts){ var d = new Date(ts), m = d.getMinutes(); return d.getHours() + "h" + (m ? String(m).padStart(2,"0") : ""); }
function quando(ts){
  var t = agora(), a = new Date(t), d = new Date(ts);
  var dc = Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()) - Date.UTC(a.getFullYear(),a.getMonth(),a.getDate())) / DIA);
  if(dc <= 0) return "hoje às " + hora(ts);
  if(dc === 1) return "amanhã às " + hora(ts);
  return SEMANA[d.getDay()];
}

window.LIB = {
  VIRADA:VIRADA, agora:agora, diaDe:diaDe, inicioDia:inicioDia, semanaDe:semanaDe, hoje:function(){ return diaDe(agora()); },
  plano:plano, regua:regua, grupoF7:grupoF7,
  abreEm:function(n){ return abreEm(n); }, info:info, atual:atual, aberta:function(n){ return info(n).aberta; },
  terminou:terminou, quando:quando, hora:hora,
  precisaPlano:function(n){ return precisaPlano(n, estado()); }, regraNova:regraNova, androidApp:androidApp,
  _estado:estado, _previa:previa, jornada:jornada, ofertaDepois:ofertaDepois,
  /* 10/12 · correções do time, item 2 (SÓ NA PRÉVIA): "Seguir para a Fase N" abre a fase na hora, sem esperar o dia seguinte nem a Recarga.
     Marca a anterior como terminada (sem disparar a carta de novo) e a fase como aberta para sempre. Fora da prévia não faz nada. */
  abreJa:function(n){ if(!ehPrevia() || !(n >= 2 && n <= 7)) return false; var s = estado(), t = agora();
    if(s.fim[n-1] == null) s.fim[n-1] = t; if(s.abriu[n] == null) s.abriu[n] = t; s.abriuPlano = s.abriuPlano || {}; if(s.abriuPlano[n] == null) s.abriuPlano[n] = t;
    salva(s); return true; }
};

/* =================== SÓ NA PRÉVIA · painel de teste da liberação =================== */
function montaPainel(){
if(!ehPrevia()) return;
function salvaPrevia(o){ grava(K_PREVIA, Object.assign(previa(), o)); desenhaPainel(); }
var NOMES = ["","Escolhas","Jogos","Régua","Motivos","Testes","Validação","Sensações do dia"];
var PLANO_NOME = { gratis:"Grátis", pro:"Recarga", premium:"Recarga (antiga)" };
function dataHora(ts){ var d = new Date(ts); return String(d.getDate()).padStart(2,"0")+"/"+String(d.getMonth()+1).padStart(2,"0")+" "+hora(ts); }
function diaDaJornada(ts){ var s = estado(); return s.fim[1] == null && ts == null ? null : (diaDe(ts) - diaDe(s.fim[1] != null ? s.fim[1] : agora()) + 1); }

var css = document.createElement("style");
css.textContent =
 "#libbtn{all:unset;position:fixed;right:10px;top:calc(var(--navh,0px) + 10px);z-index:9990;cursor:pointer;font:800 14px Manrope,system-ui,sans-serif;color:#15110a;background:#f5c542;border-radius:999px;padding:10px 14px;box-shadow:0 6px 20px rgba(0,0,0,.45)}"+
 "#libpainel{position:fixed;inset:0;z-index:9991;background:rgba(5,9,26,.72);display:flex;align-items:flex-end;justify-content:center}"+
 "#libpainel .cx{width:100%;max-width:560px;max-height:88vh;overflow-y:auto;background:#101a3a;color:#f4ecdc;border-radius:20px 20px 0 0;padding:18px 16px 26px;font:16px/1.45 Manrope,system-ui,sans-serif;border-top:2px solid #f5c542}"+
 "#libpainel h3{margin:0 0 4px;font-size:19px}#libpainel .rot{font:700 12px 'Space Mono',monospace;color:#f5c542;letter-spacing:.06em;text-transform:uppercase;margin:14px 0 6px}"+
 "#libpainel .lin{display:flex;flex-wrap:wrap;gap:6px}#libpainel button{all:unset;cursor:pointer;min-height:42px;padding:0 14px;border-radius:12px;background:#203064;border:1.5px solid rgba(169,179,209,.35);font-weight:800;font-size:15px;display:inline-flex;align-items:center}"+
 "#libpainel button.on{background:#f5c542;color:#15110a;border-color:#f5c542}#libpainel table{width:100%;border-collapse:collapse;font-size:14.5px}#libpainel td{padding:6px 4px;border-bottom:1px solid rgba(169,179,209,.18);vertical-align:top}"+
 "#libpainel .ok{color:#7ddb8b;font-weight:800}#libpainel .esp{color:#f5c542;font-weight:800}#libpainel .fe{color:#a9b3d1}#libpainel small{color:#a9b3d1}";
document.head.appendChild(css);

function linhaFase(n){
  var i = info(n), st;
  if(i.terminou) st = '<span class="ok">terminou</span> <small>' + dataHora(i.fimEm) + '</small>';
  else if(i.aberta) st = '<span class="ok">aberta</span>';
  else if(i.trancada) st = '<span class="esp">trancada: só com plano</span>';
  else if(i.abreEm != null) st = '<span class="esp">abre ' + quando(i.abreEm) + '</span> <small>(' + dataHora(i.abreEm) + ', dia ' + diaDaJornada(i.abreEm) + ')</small>';
  else st = '<span class="fe">fechada (falta terminar a Fase ' + (n-1) + ')</span>';
  return '<tr><td><b>Fase ' + n + '</b><br><small>' + NOMES[n] + '</small></td><td>' + st + '</td></tr>';
}
function desenhaPainel(){
  var el = document.getElementById("libpainel"); if(!el) return;
  var pv = previa(), p = plano(), g = grupoF7(), at = atual(), s = estado();
  var planoTxt = PLANO_NOME[p.tipo] + (p.ate ? (p.ate - agora() > 3000*DIA ? "" : " até " + dataHora(p.ate)) : "") + (p.anterior ? " · antes tinha " + PLANO_NOME[p.anterior.tipo] + " até " + dataHora(p.anterior.ate) : "");
  el.querySelector(".cx").innerHTML =
    '<h3>Liberação das fases <small>(só na prévia)</small></h3>' +
    '<small>Relógio da prévia: <b>' + dataHora(agora()) + '</b>' + (pv.desloc ? ' (adiantado)' : '') + ' · dia ' + (s.fim[1] != null ? diaDaJornada(agora()) : 1) + ' da jornada</small>' +
    '<div class="rot">Plano</div><div class="lin">' +
      ["gratis","pro","premium"].map(function(k){ return '<button type="button" data-plano="' + k + '" class="' + (pv.plano === k ? "on" : "") + '">' + PLANO_NOME[k] + '</button>'; }).join("") +
      '<button type="button" data-acao="fim2d">Plano acaba em 2 dias</button><button type="button" data-acao="fimplano">Plano acaba agora</button><button type="button" data-acao="planoreal" class="' + (pv.plano ? "" : "on") + '">Plano de verdade</button></div>' +
    '<small>Agora: ' + planoTxt + '</small>' +
    '<div class="rot">Regra do Grátis</div><div class="lin">' +
      '<button type="button" data-regra="nova" class="' + (pv.regra === "nova" ? "on" : "") + '">Nova (site a partir de 03/12)</button><button type="button" data-regra="antiga" class="' + (pv.regra === "antiga" ? "on" : "") + '">Antiga (Android sem Google)</button><button type="button" data-regra="" class="' + (!pv.regra ? "on" : "") + '">Automática</button></div>' +
      '<small>Agora: regra ' + (regraNova() ? "nova (Fases 3 a 7 só com plano)" : "antiga (régua do Grátis de 01/12)") + '</small>' +
    '<div class="rot">Teste da Fase 7 no Grátis</div><div class="lin">' +
      '<button type="button" data-grupo="d14" class="' + (g === "d14" ? "on" : "") + '">Dia 14</button><button type="button" data-grupo="d10" class="' + (g === "d10" ? "on" : "") + '">Dia 10 (3h depois da Fase 6)</button></div>' +
    '<div class="rot">Relógio</div><div class="lin">' +
      '<button type="button" data-acao="h3">+3 horas</button><button type="button" data-acao="d1">+1 dia</button><button type="button" data-acao="real">Relógio real</button></div>' +
    '<div class="rot">Fases</div><table>' + [1,2,3,4,5,6,7].map(linhaFase).join("") + '</table>' +
    '<div class="lin" style="margin-top:10px">' + (s.fim[at] == null && info(at).aberta ? '<button type="button" data-acao="termina">Terminar a Fase ' + at + ' agora (teste)</button>' : '') +
      (typeof window.rgRecomecaF4 === "function" ? '<button type="button" data-acao="recf4">↺ Recomeçar a Fase 4</button>' : '') +   /* 04/12: apaga só as respostas da Fase 4 */
      '<button type="button" data-acao="zera">Zerar a liberação</button><button type="button" data-acao="fecha">Fechar</button></div>' +
    '<p><small>Este painel só existe na prévia. "Terminar a Fase N agora" só marca a hora do fim, para testar a régua; não preenche as respostas da fase.</small></p>';
}
function abrePainel(){
  if(document.getElementById("libpainel")) return;
  var el = document.createElement("div"); el.id = "libpainel"; el.innerHTML = '<div class="cx" role="dialog" aria-label="Liberação das fases"></div>';
  el.addEventListener("click", function(e){
    if(e.target === el) return el.remove();
    var b = e.target.closest("button"); if(!b) return;
    var pv = previa(), a = b.dataset.acao;
    if(b.dataset.plano) return salvaPrevia({ plano:b.dataset.plano, planoAte:null });
    if(b.dataset.grupo) return salvaPrevia({ grupoF7:b.dataset.grupo });
    if(b.dataset.regra != null) return salvaPrevia({ regra:b.dataset.regra || null });
    if(a === "fim2d"){ var p2 = plano(); if(p2.tipo === "gratis") return; try{ localStorage.removeItem("7e_aviso_fim_plano"); }catch(x){} return salvaPrevia({ plano:p2.tipo, planoAte:agora() + 2*DIA - 60e3 }); }
    if(a === "fimplano"){ var p = plano(); if(p.tipo === "gratis") return; return salvaPrevia({ plano:p.tipo, planoAte:agora() - 1000 }); }
    if(a === "planoreal") return salvaPrevia({ plano:null, planoAte:null });
    if(a === "h3") return salvaPrevia({ desloc:(pv.desloc || 0) + 3*HORA });
    if(a === "d1") return salvaPrevia({ desloc:(pv.desloc || 0) + DIA });
    if(a === "real") return salvaPrevia({ desloc:0 });
    if(a === "termina"){ var n = atual(); try{ if(window.FICHA && FICHA.marcaFase) FICHA.marcaFase(n); }catch(x){} terminou(n); return desenhaPainel(); }
    if(a === "recf4"){ el.remove(); return window.rgRecomecaF4(); }
    if(a === "zera"){ salva({ v:1, fim:{}, abriu:{} }); return desenhaPainel(); }
    if(a === "fecha") return el.remove();
  });
  document.body.appendChild(el); desenhaPainel();
}
function poeBotao(){
  if(document.getElementById("libbtn")) return;
  var b = document.createElement("button"); b.id = "libbtn"; b.type = "button"; b.textContent = "⏱ Liberação"; b.setAttribute("aria-label","Painel de teste da liberação das fases (só na prévia)");
  b.onclick = abrePainel; document.body.appendChild(b);
}
poeBotao();
}
if(document.readyState !== "loading") montaPainel(); else addEventListener("DOMContentLoaded", montaPainel);
})();
