/* =====================================================================
   7entidos · A PORTA DA FASE 7 · SÓ NA PRÉVIA (12/12, Sala 33, ordem AGORA_Daniel_1651)
   Liga com window.NOVA_F6 (index.html: = PREVIA_SITE). Fora da prévia este arquivo nem é carregado: o oficial não muda.

   PARTE 1 · A CIDADE PELO GPS (cidadeGPS_1334, Daniel 13h34)
     Entre "Entrar na Fase 7" (fim da nova F6) e o baú abrindo, UMA vez só e só se ainda não houver cidade guardada:
     1) a tela do app explica antes: "Pra eu achar coisas boas perto de você, posso ver sua cidade? Só a cidade."
        com "Pode" (dourado) e "Prefiro escolher". Texto final: aprovação do Nizan.
     2) Só no "Pode" o app chama o pedido do celular (navigator.geolocation: precisão baixa, maximumAge grande, timeout 10 s).
     3) Coordenada → cidade SEM serviço de fora: a lista app/cidades-br.json (capitais e maiores municípios, IBGE) e a mais perto
        até 60 km. Nenhuma por perto: a lista com as 3 mais perto primeiro. A coordenada NUNCA é guardada (só a cidade).
     4) Recusou, demorou, deu erro ou "Prefiro escolher": a lista (um toque), com um campo para filtrar e "Outra" (texto livre).
     Guardado só no celular: "7e_cidade" = { nome, uf, fonte:"gps"|"escolha", em } e "7e_cidade_pediu" (para pedir uma vez só).

   PARTE 2 · OS 5 PORTÕES DO CORINGA REI antes de CADA sugestão da Fase 7 (coringasMecanicas_1328, AJUSTE_reiDoisMomentos_1348)
     1) pista 9/10 (só 8 se não houver 9/10): a sugestão tem de nascer de uma pista que o Rei aprovou ("7e_rei")
     2) origem: a pista tem de onde veio (fase, jogo, Coringa), só por dentro
     3) não repete: não foi mostrada antes (histórico da F7), não ecoa o fim da F6 (F7_ECO_F6 / "7e_f6_fim"), não repete outra de hoje
     4) evento ✓ em 2 canais da cidade: A BUSCA DE EVENTOS ESTÁ DESLIGADA (REI_BUSCA_EVENTOS = false, custoEventosConta_1339).
        Enquanto desligada, nenhum evento passa e o Rei completa com filme / livro / passeio da própria pista.
     5) cabe nela: nada do que ela recusou (os "nãos", "Não é meu" do baú da F6, ✕ dos Coringas, "Não quero" da F7, pistas que saíram),
        nada num momento da rotina que ela não tem, nada pesado num dia cansado.
     Falhou um, não vai. O que cada sugestão passou fica guardado na própria sugestão (g.portoes, g.rei) e em "7e_rei_portoes";
     NUNCA aparece na tela. A cidade só entra de um jeito genérico ("Em Campinas, …"), nunca lugar ou evento inventado.
   ===================================================================== */
(function(){
if(!window.NOVA_F6 || typeof mostra !== "function") return;
var PASTA = (typeof NO_SITE !== "undefined" && NO_SITE) ? "/app/" : "";
var KC = "7e_cidade", KP = "7e_cidade_pediu", KG = "7e_rei_portoes";
var RAIO_KM = 60;
function js(k){ try{ return JSON.parse(localStorage.getItem(k) || "null"); }catch(x){ return null; } }
function poe(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(x){} }
function e(t){ return typeof esc === "function" ? esc(t) : String(t == null ? "" : t).replace(/[&<>"]/g, function(c){ return { "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[c]; }); }
function tq(){ try{ click(); }catch(x){} }
function sem(t){ return String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim(); }
function brisa(t){ return '<div class="rg-reforco"><img src="' + PASTA + 'brisa-nova.jpg" alt="Brisa"><p><small>Brisa</small>' + t + '</p></div>'; }
function topo(){ try{ if(typeof window.rgSaiF4 === "function") window.rgSaiF4(); if(typeof window.rgTopo === "function") window.rgTopo("fase 7 · a sua cidade"); }catch(x){} }

/* =====================================================================
   PARTE 1 · A CIDADE
   ===================================================================== */
var css = document.createElement("style"); css.id = "porta-f7-css";
css.textContent =
".pf7 h2{font:600 26px/1.25 Fraunces,Georgia,serif;color:#F4ECDC;text-align:center;margin:6px 0 16px;text-wrap:balance}" +
".pf7-bts{display:flex;flex-direction:column;gap:12px;max-width:420px;margin:16px auto 0}.pf7-bts .btn{width:100%;box-sizing:border-box}" +
".pf7-mini{font:600 18px/1.35 'Nunito Sans',system-ui,sans-serif;color:#c9d1ea;text-align:center;margin:4px 0 12px}" +
".pf7-in{display:block;width:100%;max-width:420px;box-sizing:border-box;min-height:56px;margin:0 auto 12px;border-radius:14px;border:1.5px solid rgba(244,236,220,.45);background:#111B3D;color:#F4ECDC;font:600 19px 'Nunito Sans',system-ui,sans-serif;padding:12px 14px}" +
".pf7-in::placeholder{color:#a9b3d1}" +
".pf7-gr{font:800 18px 'Nunito Sans',system-ui,sans-serif;color:#F5C542;margin:14px auto 8px;max-width:420px}" +
".pf7-lista{display:flex;flex-direction:column;gap:8px;max-width:420px;margin:0 auto}" +
".pf7-c{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:56px;padding:8px 16px;border-radius:14px;background:#111B3D;color:#F4ECDC;border:1.5px solid rgba(244,236,220,.28);font:700 19px/1.25 'Nunito Sans',system-ui,sans-serif}" +
".pf7-c small{font:600 18px 'Nunito Sans',system-ui,sans-serif;color:#a9b3d1}.pf7-c.on{box-shadow:0 0 0 3px #F5C542;border-color:#F5C542}.pf7-c:active{transform:scale(.985)}" +
".pf7-c[hidden]{display:none}" +
".pf7-vazio{font:600 18px 'Nunito Sans',system-ui,sans-serif;color:#c9d1ea;text-align:center;margin:10px 0}" +
".pf7-outra{max-width:420px;margin:12px auto 0}.pf7-outra[hidden]{display:none}" +
".pf7-cedo{margin:0 auto 6px}.pf7-gr[hidden]{display:none}" +
".pf7-link{all:unset;cursor:pointer;display:block;text-align:center;min-height:56px;line-height:56px;margin:10px auto 0;color:#a9b3d1;font-size:18px;text-decoration:underline}" +
".pf7-ok{font:600 30px/1.2 Fraunces,Georgia,serif;color:#F5C542;text-align:center;margin:8px 0 4px}" +
".pf7-pin{display:block;width:84px;height:84px;margin:8px auto 6px;filter:drop-shadow(0 0 18px rgba(245,197,66,.45))}.pf7-pin svg{display:block;width:100%;height:100%}";   /* 12/12 · Bento: o círculo vazio parecia erro; agora um alfinete de mapa dourado */
document.head.appendChild(css);

var CID = null, carregando = null;
function cidades(){ if(CID) return Promise.resolve(CID);
  if(!carregando) carregando = fetch(PASTA + "cidades-br.json?v=1").then(function(r){ return r.json(); }).then(function(j){
      CID = ((j && j.cidades) || []).slice().sort(function(a, b){ return (b.cap ? 1 : 0) - (a.cap ? 1 : 0) || a.n.localeCompare(b.n, "pt-BR") || a.uf.localeCompare(b.uf); }); return CID; })   /* 13/12 · Bento: as 27 capitais primeiro (antes começava em Abaetetuba), depois as outras em ordem alfabética */
    .catch(function(){ carregando = null; return []; });
  return carregando; }
function km(a, b, c, d){ var R = 6371, r = Math.PI / 180, x = Math.sin((c - a) * r / 2), y = Math.sin((d - b) * r / 2);
  return 2 * R * Math.asin(Math.sqrt(x * x + Math.cos(a * r) * Math.cos(c * r) * y * y)); }
/* as mais perto de uma coordenada (a coordenada só passa por aqui, em memória; nunca é guardada) */
function maisPerto(L, lat, lon, n){ return L.map(function(c){ return { c:c, km:km(lat, lon, c.lat, c.lon) }; }).sort(function(a, b){ return a.km - b.km; }).slice(0, n || 3); }
window.F7_CIDADE_PERTO = function(lat, lon){ return cidades().then(function(L){ var p = maisPerto(L, lat, lon, 3); return { achou:p[0] && p[0].km <= RAIO_KM ? p[0].c.n : null, perto:p.map(function(x){ return x.c.n + " (" + Math.round(x.km) + " km)"; }) }; }); };

function cidade(){ var c = js(KC); return c && c.nome ? c : null; }
window.F7_CIDADE = cidade;
function guardaCidade(nome, uf, fonte){ var c = { nome:String(nome).slice(0, 60), uf:uf || "", fonte:fonte, em:Date.now() }; poe(KC, c); return c; }
function pediu(resposta){ var p = js(KP) || {}; if(!p.em) p.em = Date.now(); p.resposta = resposta; poe(KP, p); }

/* a porta: chamada pelo "Entrar na Fase 7" da nova F6 (fase6-nova.js). Devolve true quando mostrou a tela da cidade
   (aí ela mesma chama segue() no fim); false = já tem cidade ou já foi perguntado: segue direto. */
var seguir = null;
window.F7_PORTA_CIDADE = function(segue){
  if(cidade() || js(KP)) return false;
  seguir = segue; cidades(); telaPergunta(); return true; };
function vai(){ var f = seguir; seguir = null; tq(); if(typeof f === "function") f(); }

function telaPergunta(){ topo();
  mostra('<div class="pf7"><div class="rot">Fase 7</div>' + brisa("Antes de abrir o seu baú, uma coisa só.") +
    '<h2>Pra eu achar coisas boas perto de você, posso ver sua cidade? Só a cidade.</h2>' +
    '<div class="pf7-bts"><button type="button" class="btn" id="pf7pode">Pode</button><button type="button" class="btn sec" id="pf7esc">Prefiro escolher</button></div></div>',
    function(c){ c.querySelector("#pf7pode").onclick = function(){ tq(); pediu("pode"); pedeGPS(); };
      c.querySelector("#pf7esc").onclick = function(){ tq(); pediu("escolher"); telaLista(null); }; }); }

function pedeGPS(){
  var feito = false; function fim(f){ if(feito) return; feito = true; f(); }
  if(!navigator.geolocation){ pediu("pode:sem-gps"); return telaLista(null); }
  mostra('<div class="pf7"><div class="rot">Fase 7</div><div class="f6k-esp" aria-hidden="true"><i></i><i></i><i></i></div><h2>Procurando a sua cidade…</h2></div>');
  /* se o aviso do celular ficar parado (ela não responde), depois de 25 s vai para a lista: nunca insiste */
  var seguranca = setTimeout(function(){ fim(function(){ pediu("pode:sem-resposta"); telaLista(null); }); }, 25000);
  try{
    navigator.geolocation.getCurrentPosition(function(pos){ clearTimeout(seguranca);
      var lat = pos.coords.latitude, lon = pos.coords.longitude;   /* só em memória: nunca guardado */
      cidades().then(function(L){ fim(function(){ var p = maisPerto(L, lat, lon, 3); lat = lon = null;
        if(p[0] && p[0].km <= RAIO_KM){ pediu("pode:ok"); var c = guardaCidade(p[0].c.n, p[0].c.uf, "gps"); return telaAchou(c); }
        pediu("pode:longe"); telaLista(p.map(function(x){ return x.c; })); }); }); },
      function(err){ clearTimeout(seguranca); fim(function(){ pediu("pode:" + (err && err.code === 1 ? "recusou" : err && err.code === 3 ? "demorou" : "erro")); telaLista(null); }); },
      { enableHighAccuracy:false, maximumAge:6 * 3600 * 1000, timeout:10000 });
  }catch(x){ clearTimeout(seguranca); fim(function(){ pediu("pode:erro"); telaLista(null); }); } }

function telaAchou(c){ topo();
  mostra('<div class="pf7"><div class="rot">Fase 7</div><span class="pf7-pin" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M12 2.2c-4.1 0-7.4 3.2-7.4 7.3 0 5.3 6.2 11.6 6.9 12.3.3.3.7.3 1 0 .7-.7 6.9-7 6.9-12.3 0-4.1-3.3-7.3-7.4-7.3z" fill="#F5C542"/><circle cx="12" cy="9.5" r="2.9" fill="#0A1128"/></svg></span>' +
    '<p class="pf7-ok">' + e(c.nome) + (c.uf ? ", " + e(c.uf) : "") + '</p><p class="pf7-mini">Achei a sua cidade. Só a cidade, nada mais.</p>' +
    '<div class="pf7-bts"><button type="button" class="btn" id="pf7seg">Seguir</button><button type="button" class="pf7-link" id="pf7nao">Não é essa</button></div></div>',
    function(k){ k.querySelector("#pf7seg").onclick = vai; k.querySelector("#pf7nao").onclick = function(){ tq(); telaLista(null); }; }); }

function botao(c, i){ return '<button type="button" class="pf7-c" data-i="' + i + '" data-k="' + e(sem(c.n + " " + c.uf)) + '">' + e(c.n) + ' <small>' + e(c.uf) + '</small></button>'; }
function telaLista(perto){ topo();
  cidades().then(function(L){
    var perto3 = (perto || []).slice(0, 3), todas = perto3.concat(L);
    mostra('<div class="pf7"><div class="rot">Fase 7</div><h2>Qual é a sua cidade?</h2>' +
      '<input class="pf7-in" id="pf7f" type="search" inputmode="search" autocomplete="off" placeholder="Digite para achar" aria-label="Procurar a cidade">' +
      '<button type="button" class="pf7-link pf7-cedo" id="pf7depois">Agora não</button>' +   /* 13/12 · Bento: o "Agora não" ficava lá embaixo, depois das 354 cidades; agora fica à vista, logo abaixo da busca */
      (perto3.length ? '<div class="pf7-gr" id="pf7gp">Mais perto de você</div><div class="pf7-lista">' + perto3.map(botao).join("") + '</div><div class="pf7-gr">Todas</div>' : '') +
      '<div class="pf7-lista" id="pf7l">' + L.map(function(c, i){ var g = i === 0 && c.cap ? '<div class="pf7-gr pf7-grl">Capitais</div>' : (!c.cap && i > 0 && L[i - 1].cap ? '<div class="pf7-gr pf7-grl">Outras cidades</div>' : "");
        return g + botao(c, i + perto3.length); }).join("") + '</div>' +
      '<p class="pf7-vazio" id="pf7v" hidden>Não achei na lista. Toque em "Outra" e escreva.</p>' +
      '<div class="pf7-bts"><button type="button" class="btn sec" id="pf7o">Outra</button></div>' +
      '<div class="pf7-outra" id="pf7ob" hidden><input class="pf7-in" id="pf7ot" type="text" autocomplete="off" maxlength="60" placeholder="O nome da sua cidade" aria-label="O nome da sua cidade">' +
      '<button type="button" class="btn" id="pf7op" style="width:100%">Pronto</button></div>' +
      '</div>',
      function(k){ var f = k.querySelector("#pf7f"), v = k.querySelector("#pf7v"), gp = k.querySelector("#pf7gp");
        f.oninput = function(){ var q = sem(f.value), n = 0; k.querySelectorAll("#pf7l .pf7-c").forEach(function(b){ var ok = !q || b.dataset.k.indexOf(q) >= 0; b.hidden = !ok; if(ok) n++; });
          v.hidden = n > 0; if(gp){ gp.hidden = !!q; gp.nextElementSibling.hidden = !!q; } k.querySelectorAll(".pf7-grl").forEach(function(h){ h.hidden = !!q; }); };
        k.querySelectorAll(".pf7-c").forEach(function(b){ b.onclick = function(){ if(b.dataset.feito) return; tq(); var c = todas[+b.dataset.i];
          k.querySelectorAll(".pf7-c").forEach(function(x){ x.dataset.feito = "1"; x.classList.toggle("on", x === b); });
          pediu("escolheu"); guardaCidade(c.n, c.uf, "escolha");
          setTimeout(vai, 650); }; });
        k.querySelector("#pf7o").onclick = function(){ tq(); var ob = k.querySelector("#pf7ob"); ob.hidden = false; var t = k.querySelector("#pf7ot"); if(!t.value && f.value) t.value = f.value; t.focus(); };
        k.querySelector("#pf7op").onclick = function(){ var t = String(k.querySelector("#pf7ot").value || "").replace(/\s+/g, " ").trim(); if(t.length < 2) return k.querySelector("#pf7ot").focus();
          pediu("outra"); guardaCidade(t, "", "escolha"); vai(); };
        k.querySelector("#pf7depois").onclick = function(){ pediu("agora-nao"); vai(); }; }); }); }

/* =====================================================================
   PARTE 2 · OS 5 PORTÕES DO CORINGA REI
   ===================================================================== */
window.REI_BUSCA_EVENTOS = false;   /* DESLIGADA até o Daniel ver as contas (custoEventosConta_1339). Não ligar sem o ok dele. */
/* a busca de eventos da cidade: DESLIGADA. Quando ligar, deve devolver só eventos com data, hora e local batendo em 2 canais da cidade
   ({ id, nome, data, local, canais:[...] }). Hoje não chama nada de fora: devolve lista vazia. */
window.REI_EVENTOS_CIDADE = function(cidade){ if(!window.REI_BUSCA_EVENTOS) return Promise.resolve([]); return Promise.resolve([]); };

var N6 = function(){ return window.F6_NOVA || {}; };
function tags(t){ try{ return N6().tags ? N6().tags(t) : []; }catch(x){ return []; } }
var PARA = { para:1, com:1, uma:1, que:1, seu:1, sua:1, voce:1, hoje:1, mais:1, quando:1, minutos:1, pouco:1, coisa:1, momento:1, fazer:1, isso:1, esse:1, essa:1, cada:1, casa:1, dia:1, vez:1, sem:1, bem:1, tem:1,
  gosto:1, gosta:1, gostar:1, quero:1, quer:1, nunca:1, muito:1, muita:1, nada:1, algo:1, alguem:1, pode:1, seja:1, depois:1, antes:1, hora:1, tempo:1, lugar:1, coisas:1, sempre:1, tudo:1, gente:1 };
function raizes(t){ return sem(t).split(" ").filter(function(w){ return w.length >= 4 && !PARA[w]; }).map(function(w){ if(w.length > 4) w = w.replace(/(oes|aes|es|s)$/, ""); return w.slice(0, 5); }); }
function hojeF7(s){ var d = new Date(); try{ d = new Date(LIB.agora()); }catch(x){} d.setDate(d.getDate() + ((s && s.pulo) || 0));
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }

/* o que ela recusou, de todos os lugares (portão 5) */
var MOMENTO_RE = { onibus:/(\b[oô]nibus|condu[cç][aã]o)/i, cachorro:/cachorro/i, igreja:/(igreja|missa|culto)/i, trabalho:/(no trabalho|no servi[cç]o)/i,
  plantas:/(regando|regar as plantas)/i, novela:/(novela|s[eé]rie)/i, cuido:/(cuidando de|enquanto cuida)/i };
var PESADA = /(viagem|viajar|festa|show|dia (todo|inteiro)|tarde (toda|inteira)|churrasco)/i;
function recusas(s){ var R = { raizes:{}, hips:{}, de:[] };
  function poeT(t, de){ raizes(t).forEach(function(x){ R.raizes[x] = de; }); }
  try{ ((window.F7_FIOS ? F7_FIOS() : {}).naos || []).forEach(function(t){ poeT(t, "os nãos"); }); }catch(x){}
  try{ var f6 = N6().ler ? N6().ler() : null, B = N6().bau || [];   /* "Não é meu" no baú da nova F6 */
    Object.keys((f6 && f6.bau && f6.bau.feitos) || {}).forEach(function(id){ if(f6.bau.feitos[id] !== "nao") return; var o = B.filter(function(b){ return b.id === id; })[0]; if(o) poeT(o.t, "Não é meu (F6)"); }); }catch(x){}
  for(var n = 1; n <= 5; n++){ var p = js("7e_pacote_f" + n);   /* ✕ dos Coringas e notas baixas: a hipótese contra */
    ((p && p.pistas) || []).forEach(function(q){ if(q && q.nota != null && q.nota <= 3 && q.hipotese) R.hips[q.hipotese] = "contra na Fase " + n + (p.coringa ? " · " + p.coringa : ""); });
    ((p && (p.nao || p.naos || p.x)) || []).forEach(function(t){ if(typeof t === "string") poeT(t, "✕ do Coringa " + n); else if(t && (t.rotulo || t.texto)) poeT(t.rotulo || t.texto, "✕ do Coringa " + n); }); }
  ((js("7e_rei") || {}).fora || []).forEach(function(h){ R.hips[h] = "saiu no Rei"; });
  /* "Não quero" da F7: a mesma sugestão nunca volta (portão 3, pelo histórico); aqui entra a pista dela, se o Rei anotou */
  /* (regra do Vicente: um "Não" só vira pista negativa depois de 2 sobre o mesmo tema) */
  var nq = {}; ((s && s.historico) || []).forEach(function(h){ var m = h.naoQuero && /^rei:([a-z]+)/.exec(String(h.ponte || "")); if(m){ nq[m[1]] = (nq[m[1]] || 0) + 1; if(nq[m[1]] >= 2) R.hips[m[1]] = "2 vezes Não quero (F7)"; } });
  /* o que é positivo dela não pode virar recusa por acaso: as palavras das pistas aprovadas saem da lista */
  ((js("7e_rei") || {}).pistas || []).forEach(function(p){ delete R.hips[p.hip]; });
  return R; }

function contextoPortoes(s){ var rei = js("7e_rei"), d = (s && s.dias && s.dias[hojeF7(s)]) || {};
  var vistos = {}; ((s && s.historico) || []).forEach(function(h){ if(h.id) vistos["id:" + h.id] = 1; if(h.texto) vistos["t:" + sem(h.texto)] = 1; });
  return { rei:rei, pistas:(rei && rei.pistas) || [], so8:!!(rei && /só 8/.test(rei.regra || "")), cidade:cidade(), vistos:vistos, recusa:recusas(s),
    rotina:((js("7e_rotina") || {}).momentos) || null, cansada:/^(Cansada|Preocupada|Triste)$/.test((d.manha || {}).palavra || "") || ((d.manha || {}).nota != null && d.manha.nota <= 4),
    hoje:[], eco:typeof window.F7_ECO_F6 === "function" ? window.F7_ECO_F6 : function(){ return false; } }; }

/* de qual pista do Rei a sugestão nasce */
function pistaDe(g, ctx){ var P = ctx.pistas; if(!P.length) return null;
  if(g.rei && g.rei.hip){ var a = P.filter(function(p){ return p.hip === g.rei.hip; })[0]; if(a) return a; }
  /* 14/12 · pente fino item 2: a IA diz de qual pista nasceu ("Coringa Rei · calma") */
  var oi = null; (g.origem || []).some(function(o){ var mo = /Coringa Rei\s*·\s*([a-zà-ú]+)/i.exec(String((o && o.texto) || "")); if(mo){ var h = sem(mo[1]); oi = P.filter(function(p){ return sem(p.hip) === h; })[0] || null; } return !!oi; });
  if(oi) return oi;
  var pm = /^rei:([a-z]+)/.exec(String(g.ponte || "")); if(pm){ var b = P.filter(function(p){ return p.hip === pm[1]; })[0]; if(b) return b; }
  /* o tema, o sentido ou o motivo de onde a sugestão saiu (servidor-rei) viram as hipóteses da F6 (as mesmas tabelas da fase6-nova.js) */
  var H = [], mm = /^(motivo|dez):([a-z]+)/.exec(String(g.id || ""));
  if(g.tema) H = H.concat(TEMA_HIP[g.tema] || [g.tema]); if(g.sentido) H = H.concat(SENT_HIP[g.sentido] || [g.sentido]); if(mm) H = H.concat(MOT_HIP[mm[2]] || []);
  var c = P.filter(function(p){ return H.indexOf(p.hip) >= 0; })[0]; if(c) return c;
  var T = tags(g.texto).concat(tags(g.sinal || "")); return P.filter(function(p){ return T.indexOf(p.hip) >= 0; })[0] || null; }
var TEMA_HIP = { natureza:["natureza","mar"], pessoas:["gente","companhia","familia"], aconchego:["calma"], calma:["calma","silencio"], alegria:["agito","musica"], memoria:["lembranca"] };
var SENT_HIP = { visao:["visao"], audicao:["audicao","musica"], tato:["tato"], olfato:["olfato"], paladar:["paladar"], equilibrio:["movimento"], corpo:["movimento"] };
var MOT_HIP = { soc:["companhia","gente"], pau:["silencio","calma","sozinha"], sen:["tato"], con:["paladar"], jei:["criar"], des:["aprender","novidade"] };

window.REI_PORTOES_F7 = function(g, ctx){ ctx = ctx || contextoPortoes(js("7e_f7e"));
  /* 14/12 · pente fino item 1 (Ester, Bento): a 1ª surpresa nasce do 10 dela (a pista mais quente). O 10 é dela: nenhum portão derruba */
  if(g.certeza) return { passa:true, pista:null, portoes:[{ portao:1, nome:"o 10 dela", ok:true, nota:"certeza: o que ela mais ama (passa direto)" }] };
  var P = [], pista = pistaDe(g, ctx), t = String(g.texto || "");
  /* 1 · pista 9/10 (ou 8 só se não houver 9/10) */
  var ok1 = !!pista && (pista.nota >= 9 || (ctx.so8 && pista.nota === 8));
  P.push({ portao:1, nome:"pista 9/10", ok:ok1, nota:pista ? "pista " + pista.hip + " · nota " + pista.nota + (ctx.so8 ? " (regra: só 8)" : "") : "não nasce de nenhuma pista aprovada pelo Rei" });
  /* 2 · origem conhecida (a pista leva de onde veio) */
  var org = pista && pista.origem && pista.origem.length ? pista.origem : null;
  P.push({ portao:2, nome:"origem", ok:!!org, nota:org ? org.map(function(o){ return "Fase " + o.fase + " · " + o.jogo + (o.coringa ? " · " + o.coringa : ""); }).filter(function(x, i, L){ return L.indexOf(x) === i; }).slice(0, 4).join(" + ") : "sem origem" });
  /* 3 · não repete (nada já mostrado, nada que ecoa o fim da F6, nada igual a outra de hoje) */
  var visto = ctx.vistos["id:" + g.id] || ctx.vistos["t:" + sem(t)], eco = false; try{ eco = !!ctx.eco(t); }catch(x){}
  var rt = raizes(t), igual = ctx.hoje.some(function(h){ return h.id === g.id || sem(h.texto) === sem(t) || (pista && h.hip === pista.hip && h.forma && h.forma === g.forma); });
  P.push({ portao:3, nome:"não repete", ok:!visto && !eco && !igual, nota:visto ? "já mostrada antes" : eco ? "repete o fim da F6" : igual ? "igual a outra de hoje" : "nova" });
  /* 4 · evento confirmado em 2 canais da cidade (busca DESLIGADA: evento nenhum passa) */
  var evento = g.fonte === "evento" || /^evento:/.test(String(g.id || ""));
  var ok4 = !evento || (window.REI_BUSCA_EVENTOS && (g.canais || []).length >= 2 && !!ctx.cidade);
  P.push({ portao:4, nome:"evento ✓ em 2 canais", ok:ok4, nota:!evento ? "não é evento (busca de eventos desligada)" : ok4 ? "evento confirmado" : "evento sem confirmação (busca desligada)" });
  /* 5 · cabe nela */
  var R = ctx.recusa, por = null;
  rt.some(function(x){ if(R.raizes[x]){ por = "ela recusou (" + R.raizes[x] + ")"; return true; } return false; });
  if(!por && pista && R.hips[pista.hip]) por = "pista contra: " + R.hips[pista.hip];
  if(!por) tags(t).some(function(h){ if(R.hips[h]){ por = "fala de " + h + ": " + R.hips[h]; return true; } return false; });
  if(!por && ctx.rotina && ctx.rotina.length) Object.keys(MOMENTO_RE).some(function(m){ if(MOMENTO_RE[m].test(t) && ctx.rotina.indexOf(m) < 0){ por = "momento que não é da rotina dela (" + m + ")"; return true; } return false; });
  if(!por && ctx.cansada && !g.certeza && PESADA.test(t)) por = "pesado para um dia cansado";
  P.push({ portao:5, nome:"cabe nela", ok:!por, nota:por || ("cabe" + (ctx.cidade ? " · cidade " + ctx.cidade.nome : "")) });
  return { passa:P.every(function(p){ return p.ok; }), pista:pista ? { hip:pista.hip, nota:pista.nota, origem:pista.origem || [] } : null, portoes:P }; };

/* enquanto a busca de eventos está desligada: o Rei sugere filme / livro / passeio da própria pista.
   Tudo genérico: nunca um título, um lugar ou um evento inventado. A cidade entra só no passeio, do jeito mais simples. */
var PISTA_SUG = {
  mar:       ["Hoje à noite, escolha um filme que se passa perto do mar e assista sem pressa.", "Procure um livro de histórias à beira-mar e leia as primeiras páginas hoje.", "Se der, vá a um lugar com água por perto%C e fique ali uns minutos só olhando."],
  natureza:  ["Escolha um filme com muito verde e paisagem aberta para ver hoje.", "Pegue um livro sobre plantas ou bichos e leia um capítulo com calma.", "Se der, passe por uma praça arborizada%C e sente uns minutos debaixo de uma árvore."],
  silencio:  ["Hoje, um filme calmo, daqueles de pouca fala, com a luz baixinha.", "Separe um livro curto e leia em silêncio, com o celular longe.", "Se der, procure um canto tranquilo%C, como uma biblioteca, e fique ali um pouco."],
  calma:     ["Escolha um filme leve, sem pressa nenhuma, para ver hoje.", "Separe uma revista ou um livro que você já tem em casa e leia um pedacinho, devagar.", "Se der, faça uma volta curta e lenta pelo seu bairro, no seu ritmo."],
  sozinha:   ["Hoje o filme é escolha só sua: aquele que você quer ver sem dar satisfação.", "Separe um livro só para você e leia um capítulo no seu canto.", "Se der, tire uma hora só sua%C, num lugar que você gosta."],
  gente:     ["Chame alguém para ver um filme com você hoje, nem que seja cada uma na sua casa.", "Escolha um livro para ler junto com uma amiga e combinem de conversar sobre ele.", "Se der, procure%C uma roda de conversa ou um encontro aberto e vá com alguém."],
  companhia: ["Escolha um filme para ver com alguém querido hoje.", "Leia um trecho de um livro em voz alta para alguém que você ama.", "Se der, convide alguém querido para uma volta curta%C."],
  familia:   ["Escolha um filme para ver com a família, todo mundo junto.", "Pegue um livro de histórias de família e leia um pedaço com alguém de casa.", "Se der, marque um passeio simples com a família%C."],
  musica:    ["Hoje, um filme com muita música, daqueles de cantar junto.", "Ouça com calma um disco inteiro de um cantor ou cantora de que você gosta.", "Se der, procure%C um lugar com música ao vivo e escute um pouco."],
  agito:     ["Escolha um filme alegre e animado para hoje à noite.", "Pegue um livro divertido, daqueles que fazem rir alto.", "Se der, vá a um lugar com movimento e gente animada%C."],
  movimento: ["Hoje, um filme sobre dança ou esporte, para dar vontade de mexer.", "Procure um livro sobre caminhadas ou viagens a pé.", "Se der, faça uma caminhada curta%C, num caminho que você gosta."],
  lembranca: ["Reveja hoje um filme que marcou a sua juventude.", "Leia de novo um livro que você leu há muito tempo.", "Se der, passe por um lugar%C que guarda uma lembrança boa."],
  criar:     ["Escolha um filme sobre alguém que faz coisas com as mãos.", "Procure um livro de artesanato e escolha uma ideia para fazer.", "Se der, visite%C uma feira de artesanato ou uma loja de materiais e escolha uma coisa."],
  aprender:  ["Hoje, um programa de TV sobre um assunto que você sempre quis entender.", "Comece um livro sobre um assunto novo para você.", "Se der, procure%C uma oficina gratuita perto de você."],
  cuidar:    ["Escolha um filme cheio de carinho entre as pessoas.", "Pegue um livro de receitas e escolha uma para fazer para alguém.", "Se der, leve uma muda de planta para alguém querido%C."],
  novidade:  ["Hoje, um filme de um país que você nunca viu na tela.", "Comece um livro de um tipo que você nunca leu.", "Se der, conheça uma rua%C por onde você nunca passou."],
  viagem:    ["Escolha um filme de viagem, com estrada e paisagem.", "Pegue um livro de viagens e escolha um lugar para sonhar.", "Se der, faça um passeio curto%C, como quem viaja perto de casa."],
  planejar:  ["Escolha um filme para o fim de semana e deixe tudo pronto: hora, lugar, pipoca.", "Escolha o próximo livro e marque na agenda um horário para ele.", "Monte um passeio pequeno%C para esta semana, com dia e hora."],
  deixar:    ["Hoje, deixe o filme te escolher: o primeiro que aparecer e parecer bom.", "Abra um livro numa página qualquer e leia dali.", "Se der, saia sem destino certo%C e veja onde dá."],
  paladar:   ["Escolha um filme sobre comida e cozinha para ver hoje.", "Pegue um livro de receitas e escolha uma para provar.", "Se der, prove%C uma comida que você nunca experimentou."],
  visao:     ["Escolha um filme bonito de ver, cheio de cor e paisagem.", "Folheie um livro de fotos e pare na que mais chamar você.", "Se der, procure%C um lugar com vista bonita e fique olhando um pouco."],
  audicao:   ["Hoje, um filme em que a música conta a história.", "Escute um audiolivro curto, de olhos fechados.", "Se der, vá a um lugar%C onde dá para ouvir os passarinhos."],
  tato:      ["Escolha um filme aconchegante para ver debaixo de uma coberta.", "Leia um livro de papel, devagar, sentindo cada página virar.", "Se der, procure%C uma feira com tecidos e coisas feitas à mão e repare no toque."],
  olfato:    ["Escolha um filme que se passa numa cozinha ou num jardim.", "Leia um livro com um chá ou um café cheiroso do lado.", "Se der, passe por uma feira ou uma padaria%C e repare nos cheiros."] };
var FORMAS = ["filme", "livro", "passeio"];
function emCidade(ctx){ var c = ctx.cidade; return c && c.nome ? " em " + c.nome : ""; }
function sugDaPista(p, forma, ctx){ var L = PISTA_SUG[p.hip]; if(!L) return null; var k = FORMAS.indexOf(forma), t = L[k].replace("%C", k === 2 ? emCidade(ctx) : "");
  /* 14/12 · pente fino item 2: a frase pronta nasce da pista dela (a leitura do Rei vem na frente); a cidade só diz onde */
  var lt = typeof p.leitura === "string" ? p.leitura.trim().replace(/[.!…\s]+$/, "") : "";
  if(lt && lt.length <= 120) t = lt.charAt(0).toUpperCase() + lt.slice(1) + ". " + t;
  return { id:"rei:" + p.hip + ":" + forma, texto:t, tipo:forma === "passeio" ? "longe" : "perto", fora:forma === "passeio", fonte:"rei-pista", forma:forma, ponte:"rei:" + p.hip,
    sentido:p.gc && p.gc[0] === "sentido" ? p.gc[1] : null, tema:p.gc && p.gc[0] === "tema" ? p.gc[1] : null, dourada:false,
    rei:{ hip:p.hip, nota:p.nota, origem:p.origem || [] },
    origem:[{ texto:"Rei · pista " + p.hip + " (nota " + p.nota + ") · " + forma + " da pista (busca de eventos desligada)" }] }; }

/* aplica os portões na lista da F7 (só na prévia; o oficial nem carrega este arquivo) */
window.F7_PORTOES = function(r, s, N){ r = r || { sugestoes:[] }; var ctx = contextoPortoes(s), L = r.sugestoes || [], ok = [], fora = [];
  N = N || L.length || 1;
  if(!ctx.rei || !ctx.pistas.length){   /* sem o Rei (F6 antiga): deixa como antes, mas anota */
    r.reiPortoes = { em:Date.now(), semRei:true }; poe(KG, r.reiPortoes); return r; }
  var iaOk = !!(r.ia && r.ia.usou);
  function testa(g){ var x = window.REI_PORTOES_F7(g, ctx);
    /* 13/12 21h40 · Daniel (Elias): a IA respondeu → as surpresas da IA ficam (o Rei só completa o que faltar). Só não volta o que ela já viu. */
    if(iaOk && g.fonte === "ia" && !x.passa){ var p3 = x.portoes.filter(function(q){ return q.portao === 3; })[0];
      if(!p3 || p3.ok || /igual a outra de hoje/.test(p3.nota)) x = { passa:!(p3 && !p3.ok), pista:x.pista, portoes:x.portoes.map(function(q){ return q.portao === 3 ? q : Object.assign({}, q, { ok:true, nota:q.nota + " (IA respondeu: vale a da IA)" }); }) }; } var g2 = Object.assign({}, g, { portoes:x.portoes });
    if(x.pista) g2.rei = x.pista; if(x.passa){ ok.push(g2); ctx.hoje.push({ id:g2.id, texto:g2.texto, hip:x.pista && x.pista.hip, forma:g2.forma }); }
    else fora.push({ id:g.id, texto:g.texto, falhou:x.portoes.filter(function(p){ return !p.ok; }).map(function(p){ return p.portao + " (" + p.nota + ")"; }) });
    return x.passa; }
  L.forEach(function(g){ if(g && g.texto && ok.length < N) testa(g); });
  /* faltou: filme / livro / passeio da pista (pistas pela nota; a forma gira pelo dia) */
  var dia = hojeF7(s), gira = 0; for(var k = 0; k < dia.length; k++) gira += dia.charCodeAt(k);
  /* 14/12 · pente fino item 2: primeiro as pistas que ainda não deram surpresa hoje (cada surpresa de uma pista diferente) */
  function usada(p){ return ctx.hoje.some(function(h){ return h.hip === p.hip; }) ? 1 : 0; }
  ctx.pistas.slice().sort(function(a, b){ return (usada(a) - usada(b)) || (b.nota - a.nota); }).forEach(function(p, i){ if(ok.length >= N) return;
    for(var f = 0; f < FORMAS.length && ok.length < N; f++){ var fm = FORMAS[(gira + i + f) % FORMAS.length];
      if(ok.some(function(h){ return h.forma === fm; })) continue;   /* 13/12 21h40 · Elias: as 3 do dia viravam "livro". No máximo 1 livro (1 filme, 1 passeio) por dia */
      var g = sugDaPista(p, fm, ctx); if(g && testa(g)) break; } });
  var dourada = L.some(function(g){ return g && g.dourada; });
  r.sugestoes = ok.slice(0, N).map(function(g){ return Object.assign({}, g, { dourada:false }); });
  if(dourada && r.sugestoes.length > 1) r.sugestoes[r.sugestoes.length - 1].dourada = true;
  if(r.certeza && !r.sugestoes.some(function(g){ return g.certeza; })) r.certezaFora = r.certeza, r.certeza = null;
  r.reiPortoes = { em:Date.now(), dia:dia, regra:ctx.rei.regra, cidade:ctx.cidade ? ctx.cidade.nome : null, buscaEventos:!!window.REI_BUSCA_EVENTOS,
    passaram:r.sugestoes.map(function(g){ return { id:g.id, hip:g.rei && g.rei.hip, portoes:g.portoes.map(function(p){ return p.portao + ":" + (p.ok ? "ok" : "x"); }).join(" ") }; }), fora:fora };
  poe(KG, r.reiPortoes);
  return r; };
})();
