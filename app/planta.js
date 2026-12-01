/* =====================================================================
   7entidos · A PLANTINHA (o progresso do app inteiro) · V5 (27/11), só na prévia
   Bloco 10 · o lugar e os andares
     1. GRANDE, no topo da tela inicial (no lugar da mandala). A barra de 11 bolinhas continua dentro da Fase 3.
     2. 7 andares: Fase 1, Fase 2, Fase 3, Fase 4, Fase 5, Hall da Fama e "Onde tudo muda" (botão de flor fechado e brilhante).
     3. Já começa plantada, com um broto: na primeira vez, a Brisa planta junto com ela, com uma frase curta.
     4. Tocar na planta: a Brisa diz em que fase ela está (com "Ouvir a Brisa").
     5. Cresce para cima e NUNCA murcha nem desce (nem quando ela recomeça uma fase ou fica dias sem entrar).
   Bloco 11 · sinais, festa e fotos
     1. Folhinha nova no meio da fase (Fase 3: a cada número fechado; nas outras: na metade).
     2. Festa no fim de cada fase: sobe um andar com uma luz, som de vitória (trilha-vitoria.mp3), vibração e uma frase curta da Brisa.
        Sem pontos e sem competição.
     3. A frase: no começo o que já fez ("Você já fez 2 de 7"); perto do fim, o que falta ("Faltam só 2").
     4. Fotos do Canva (por enquanto, espaço reservado com o nome do arquivo): planta-0-broto, planta-1 a planta-7 e planta-folhinha.
   Nada é desenhado à mão: só fotos do Canva (ou o espaço reservado).
   ===================================================================== */
(function(){
if(typeof PREVIA==="undefined" || !window.FICHA) return;   /* 28/11: vale também no app oficial */
const PASTA = (NO_SITE?"/app/":"")+"fotos-canva/";
/* 01/12 · mapa de liberação: os 7 andares são as 7 fases (a 6 é a Validação e a 7, as Sensações do dia) */
const ANDARES = ["Fase 1","Fase 2","Fase 3","Fase 4","Fase 5","Fase 6","Fase 7"];
/* 28/11 · as 7 fotos da plantinha (feitas pelo Daniel no Canva): uma por andar, desde o começo da Fase 1 */
const FOTOS_PLANTA=["plantinha-1-broto.jpg","plantinha-2-muda.jpg","plantinha-3-folhas.jpg","plantinha-4-botao-fechado.jpg","plantinha-5-abrindo.jpg","plantinha-6-flor.jpg","plantinha-7-flor-cheia.jpg"];
const arqPlanta = k => FOTOS_PLANTA[Math.max(0,Math.min(6,k))];
const ARQ_FOLHA = "planta-folhinha.png";   /* 01/12: não é mais usada (a folhinha é desenhada no app: FOLHA_SVG) */
const FOLHA_SVG = (cls) => `<span class="pl-svgfolha ${cls||""}" aria-hidden="true"><svg viewBox="0 0 40 40" width="100%" height="100%"><path d="M8 33 C8 17 18 7 34 6 C34 22 24 32 8 33 Z" fill="#7fd38a"/><path d="M8 33 C15 25 22 18 30 11" stroke="#2f7a45" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M16 25 L14 18 M21 20 L20 13 M19 23 L26 22 M24 17 L30 16" stroke="#2f7a45" stroke-width="1.6" stroke-linecap="round"/></svg></span>`;
const I = FICHA._interno;
/* 28/11: ela ganha a plantinha depois da data de nascimento (ou do "Prefiro não dizer"). Quem já tinha a planta continua com ela. */
const nascOk = () => { try{ return !!localStorage.getItem("7e_nasc_ok") || !!(I.carrega().planta||{}).plantou; }catch(e){ return true; } };

/* quantos andares ela já subiu (nunca desce) */
function andares(){ const f=I.carrega(); const k=Math.max(FICHA.fasesFeitas(), f.planta.max||0);
  if(k>(f.planta.max||0)){ f.planta.max=k; I.salva(); } return k; }
/* folhinhas da fase que está em andamento */
function folhasAgora(){ const f=I.carrega(), k=andares(), fase=k+1, fl=f.planta.folhas||{};
  if(fase===1) return fl.f1?1:0;
  if(fase===2) return fl.f2?1:0;
  if(fase===3) return Object.keys(fl).filter(x=>/^f3:/.test(x)).length;
  return 0; }
function frase(k){ if(k<=0) return "Sua plantinha acabou de nascer.";
  if(k>=7) return "Você fez os 7 andares.";
  if(k>=5) return 7-k===1 ? "Falta só 1." : "Faltam só "+(7-k)+".";
  return "Você já fez "+k+" de 7."; }
function ondeEsta(k){ if(k>=7) return "Você chegou ao topo: onde tudo muda.";
  if(k===6) return "Agora falta só o último andar: onde tudo muda.";
  if(k===5) return "Agora é o Hall da Fama.";
  const fase=k+1; return "Você está na Fase "+fase+"."+(fase>=4?" Ela chega em breve.":""); }
function foto(arq,cls,alt){ return `<span class="pl-ft ${cls||""}"><img src="${PASTA+arq}" alt="${alt||""}" data-semfoto="1" onerror="plantaSemFoto(this,'${arq}')"></span>`; }
/* 01/12: nunca o quadro "foto do Canva" (também na prévia): sem a foto, o selo da folhinha some e a planta fica só com o fundo */
window.plantaSemFoto = function(img,arq){ const p=img.parentNode; const fo=img.closest(".pl-folha,.pl-folhinha,.pl-minifolha"); if(fo) fo.remove(); else if(p) p.style.visibility="hidden"; };

/* o bloco da planta (tela inicial) */
function plantaHTML(){ const f=I.carrega(), k=andares(), fo=folhasAgora(), primeira=!f.planta.plantou;
  const nFr = FICHA.frases ? FICHA.frases.lista().length : 0;
  return `<div class="pl-bloco">
    <button class="pl-planta" type="button" onclick="plantaToca()" aria-label="Sua plantinha, ${k} de 7 andares. Toque para a Brisa dizer em que fase você está.">
      ${foto(arqPlanta(k),"pl-grande","Sua plantinha")}
      ${fo?`<span class="pl-folha">${FOLHA_SVG("pl-sf")}<em>${fo===1?"1 folhinha nova":fo+" folhinhas novas"}</em></span>`:""}
    </button>
    <p class="pl-frase">${esc(frase(k))}</p>
    ${primeira?`<div class="rg-reforco pl-brisa"><img src="${BRISA}" alt="Brisa"><p><small>Brisa</small>${PREVIA?"Vamos plantar? Esta é a sua plantinha. Ela cresce a cada fase e nunca murcha.":"Vamos plantar juntas(os)? Esta é a sua plantinha. Ela cresce a cada fase e nunca murcha."}</p></div>`:""}
    ${nFr?`<button class="linkflow pl-escrevi" type="button" onclick="fichaTelaFrases()">O que eu escrevi</button>`:""}
  </div>`; }
window.plantaHTML = plantaHTML;

/* 4. tocar na planta: a Brisa diz em que fase ela está */
window.plantaToca = function(){ try{ click(); }catch(e){} try{ vibra(10); }catch(e){}
  const k=andares(), t=ondeEsta(k)+" "+frase(k);
  const nFr = FICHA.frases ? FICHA.frases.lista().length : 0;
  if(typeof rgModal!=="function") return;
  rgModal(`<div class="rg-reforco" style="margin:0 0 12px"><img src="${BRISA}" alt="Brisa"><p><small>Brisa</small>${esc(t)}</p></div>
    <p class="pl-and">${ANDARES.map((a,i)=>`<span class="${i<k?"ok":i===k?"agora":""}">${i<k?"✓ ":""}${esc(a)}</span>`).join("")}</p>
    <div class="col"><button class="btn sec" type="button" onclick="plantaFala()">🔊 Ouvir a Brisa</button>
      ${nFr?`<button class="btn sec" type="button" onclick="rgFechaModal();fichaTelaFrases()">O que eu escrevi</button>`:""}
      <button class="btn" type="button" onclick="rgFechaModal()">Ok</button></div>`);
  window._plantaTxt=t; };
window.plantaFala = function(){ try{ click(); }catch(e){} const t=window._plantaTxt||""; const f=window.speechSynthesis; if(!f||!t) return;
  try{ f.cancel(); const u=new SpeechSynthesisUtterance(t); u.lang="pt-BR"; const v=(f.getVoices()||[]).find(x=>/pt[-_]BR/i.test(x.lang)); if(v) u.voice=v; u.rate=.92; f.speak(u); }catch(e){} };

/* 01/12 · a voz da Brisa (a mesma do "Ouvir a Brisa": voz do celular em português, um pouco mais devagar).
   brisaFala(texto, botao): toca; tocar de novo no botão para. O botão mostra "■ Parar" enquanto fala. */
let plBt=null;
function plParou(){ if(plBt){ plBt.textContent=plBt.dataset.rot||"▶ Ouvir"; plBt.classList.remove("on"); plBt=null; } }
window.brisaPara = function(){ try{ speechSynthesis.cancel(); }catch(e){} plParou(); };
/* 01/12 · falas gravadas: a voz real da Brisa fica em app/brisa/brisa-NNN.mp3.
   brisaFala(texto, botao, arquivo): se o arquivo existir, toca a gravação; se não existir (ou falhar), a voz do celular lê o mesmo texto.
   Nunca silêncio, nunca erro. Enquanto fala, o <body> ganha a classe "brisa-falando" (a plantinha balança). */
const PASTA_BRISA = (NO_SITE?"/app/":"")+"brisa/";
let plAudio=null;
function plParou(){ document.body.classList.remove("brisa-falando"); if(plBt){ plBt.textContent=plBt.dataset.rot||"▶ Ouvir"; plBt.classList.remove("on"); plBt=null; } }
window.brisaPara = function(){ try{ speechSynthesis.cancel(); }catch(e){} if(plAudio){ try{ plAudio.onended=plAudio.onerror=null; plAudio.pause(); }catch(e){} plAudio=null; } plParou(); };
function plVozCelular(t){ const f=window.speechSynthesis; if(!f||!t) return plParou();
  try{ f.cancel(); const u=new SpeechSynthesisUtterance(t); u.lang="pt-BR"; const v=(f.getVoices()||[]).find(x=>/pt[-_]BR/i.test(x.lang)); if(v) u.voice=v; u.rate=.92; u.pitch=1.05;
    u.onend=plParou; u.onerror=plParou; f.speak(u); }catch(e){ plParou(); } }
window.brisaFala = function(t,bt,arq){ try{ window.click&&window.click(); }catch(e){}
  if(bt && bt===plBt){ return window.brisaPara(); }
  window.brisaPara(); if(!t && !arq) return;
  if(bt){ bt.dataset.rot=bt.dataset.rot||bt.textContent; bt.textContent="■ Parar"; bt.classList.add("on"); plBt=bt; }
  document.body.classList.add("brisa-falando");
  if(!arq) return plVozCelular(t);
  let caiu=false; const cai=()=>{ if(caiu) return; caiu=true; plAudio=null; if(plBt===bt) plVozCelular(t); };
  try{ const au=new Audio(PASTA_BRISA+arq); plAudio=au; au.onended=()=>{ plAudio=null; plParou(); }; au.onerror=cai;
    const pr=au.play(); if(pr&&pr.catch) pr.catch(cai); }catch(e){ cai(); } };
/* a gravação já chegou? (para decidir se o texto aparece aberto ou atrás do "Ler o que ela disse") */
const plTem={};
window.brisaTemAudio = function(arq){ if(plTem[arq]) return plTem[arq];
  return plTem[arq]=fetch(PASTA_BRISA+arq,{method:"HEAD",cache:"no-store"}).then(r=>r.ok&&!/text\/html/i.test(r.headers.get("content-type")||"")).catch(()=>false); };

/* a fala da tela "Esta é a sua plantinha!" (brisa-001.mp3, número 1 da lista das falas) */
const FALA_GANHOU = {arq:"brisa-001.mp3", t:"Sua plantinha acabou de nascer. Vamos plantar? Essa é a sua plantinha. Ela cresce a cada fase e nunca murcha. Ela vai te acompanhar durante toda a jornada. Se tiver alguma dúvida, é só tocar nela."};
window.plantaGanhouHTML = function(){
  return `<div class="pl-ganhou-voz"><button class="btn sec pl-ouvirbrisa" type="button" id="plganhouvoz" onclick="brisaFala(window.FALA_GANHOU.t,this,window.FALA_GANHOU.arq)">▶ Ouvir a Brisa</button>
    <button class="pl-ler" type="button" id="plganhouler" hidden onclick="plantaLer(this)">Ler o que ela disse</button>
    <p class="pl-dito" id="plganhoutxt">${esc(FALA_GANHOU.t)}</p></div>`; };
window.FALA_GANHOU = FALA_GANHOU;
window.plantaLer = function(b){ try{ window.click&&window.click(); }catch(e){} const p=document.getElementById("plganhoutxt"); if(!p) return; const abre=p.hidden; p.hidden=!abre; b.textContent=abre?"Esconder o texto":"Ler o que ela disse"; };
/* enquanto o brisa-001.mp3 não chegar, o texto fica aberto, como hoje; quando chegar, fica atrás do link */
window.plantaGanhouPronto = function(){ brisaTemAudio(FALA_GANHOU.arq).then(tem=>{ if(!tem) return; const p=document.getElementById("plganhoutxt"), l=document.getElementById("plganhouler"); if(p&&l){ p.hidden=true; l.hidden=false; } }); };

/* 11.2 a festa: a planta sobe um andar com uma luz, som de vitória, vibração e uma frase da Brisa */
function luz(){ const d=document.createElement("div"); d.className="rg-luz pl-luz"; d.style.setProperty("--k","#f5c542"); document.body.appendChild(d); setTimeout(()=>d.remove(),1400); }
const FRASE_FESTA = k => k>=7 ? "Você chegou ao topo da sua plantinha!" : "Sua plantinha subiu um andar! Agora ela tem "+k+" de 7.";
function festa(k,naTela){ const f=I.carrega(); f.planta.visto=k; f.planta.max=Math.max(f.planta.max||0,k); I.salva();
  luz(); if(!naTela){ try{ somVitoria&&somVitoria(); }catch(e){} try{ vibra([15,60,15,60,25]); }catch(e){} }   /* na tela final da Fase 3 o som e a vibração já tocam */
  if(!naTela && typeof rgModal==="function") rgModal(`<div class="pl-festa">${foto(arqPlanta(k),"pl-media","Sua plantinha")}</div>
    <div class="rg-reforco" style="margin:8px 0 12px"><img src="${BRISA}" alt="Brisa"><p><small>Brisa</small>${esc(FRASE_FESTA(k))}</p></div>
    <div class="col"><button class="btn" type="button" onclick="rgFechaModal()">Ok</button></div>`); }
/* na tela inicial: se ela terminou uma fase desde a última vez, a festa acontece aqui (assim as telas das Fases 1 e 2 não mudam) */
function confereFesta(){ const f=I.carrega(), k=andares(); if(k>(f.planta.visto||0)) setTimeout(()=>festa(k,false),700); }
/* no fim da Fase 3, a festa acontece na própria tela final */
window.plantaFestaHTML = function(fase){ const f=I.carrega(); FICHA.marcaFase(fase); const k=andares();
  if(k<=(f.planta.visto||0)) return "";
  setTimeout(()=>festa(k,true),500);
  return `<div class="pl-festa">${foto(arqPlanta(k),"pl-media","Sua plantinha")}
    <div class="rg-reforco" style="margin:8px auto 4px"><img src="${BRISA}" alt="Brisa"><p><small>Brisa</small>${esc(FRASE_FESTA(k))}</p></div></div>`; };

/* 11.1 folhinha na Fase 3: a cada número fechado */
window.plantaFolhaHTML = function(chave){ FICHA.folha(chave);
  return `<div class="pl-folhinha">${FOLHA_SVG("pl-sfg")}<span>Uma folhinha nova na sua plantinha</span></div>`; };

/* colocar a planta na tela inicial: no lugar da mandala da entrada e da mandala do "Que bom te ver" */
function poeNaTela(c){ if(!c) return; if(!nascOk()) return; let ok=false;
  const em=c.querySelector(".entramdl"); if(em && !em.querySelector(".pl-bloco")){ em.innerHTML=plantaHTML(); em.classList.add("pl-topo"); ok=true;
    if(em.classList.contains("pl-ganhou")){ const q=em.querySelector(".pl-brisa"); if(q) q.remove(); const fr=em.querySelector(".pl-frase"); if(fr) fr.remove(); } }
  const bv=c.querySelector("img.bvmand"); if(bv){ const d=document.createElement("div"); d.innerHTML=plantaHTML(); bv.replaceWith(d.firstElementChild); ok=true; }
  if(ok){ const f=I.carrega(); if(!f.planta.plantou){ f.planta.plantou=I.hoje(); I.salva(); } confereFesta(); } }
const mostra0=window.mostra;
window.mostra=function(html,depois){ return mostra0(html, c=>{ if(depois) depois(c); try{ poeNaTela(c); }catch(e){} }); };
try{ poeNaTela(document.querySelector("#palco .cena")); }catch(e){}

/* 27/11 (pedido do Daniel, depois da V5): a plantinha também entra NO TOPO das Fases 1 e 2, no lugar da mandala que se monta.
   Fica pequena ao lado do "Fase 1 · 3 de 7". Tocar nela: a Brisa diz em que fase ela está. A Fase 3 continua como está. */
function plantaMini(){ const el=document.getElementById("const"); if(!el||el.hidden||document.body.classList.contains("emf3")) return; if(!nascOk()){ const b0=document.getElementById("plmini"); if(b0) b0.remove(); return; }
  const k=andares(), fo=folhasAgora(), arq=arqPlanta(k);
  let b=document.getElementById("plmini");
  if(!b){ b=document.createElement("button"); b.id="plmini"; b.type="button"; b.className="pl-mini"; b.onclick=()=>window.plantaToca(); el.insertBefore(b,el.firstChild); }
  if(b.dataset.arq!==arq||b.dataset.fo!==String(fo)){ b.dataset.arq=arq; b.dataset.fo=String(fo);
    b.setAttribute("aria-label","Sua plantinha. Toque para a Brisa dizer em que fase você está.");
    b.innerHTML=foto(arq,"pl-pq","Sua plantinha")+(fo?`<span class="pl-minifolha" aria-hidden="true">${FOLHA_SVG("pl-mf")}</span>`:""); } }
if(typeof window.desenhaMini==="function"){ const dm0=window.desenhaMini;
  window.desenhaMini=function(){ const r=dm0.apply(this,arguments); try{ plantaMini(); }catch(e){} return r; }; }
try{ plantaMini(); }catch(e){}

/* modo teste: ver a tela inicial com a plantinha, sem sair do teste */
window.plantaTelaInicio = function(){ try{ click(); }catch(e){} if(typeof rgFechaModal==="function") rgFechaModal();
  document.body.classList.remove("emf3"); const k=document.getElementById("const"); if(k) k.hidden=true;
  mostra(`<div class="bvolta"><img class="bvmand" src="${MANDALA}" alt=""><h2>Que bom te ver.</h2>
    <p class="sub">Esta é a tela inicial, com a sua plantinha.</p>
    <button class="btn" type="button" onclick="click();f3Abre()">Continuar</button></div>`); };

const css=document.createElement("style"); css.textContent=`
.pl-apresenta{display:flex;gap:14px;align-items:center;max-width:460px;margin:4px auto 16px;padding:14px;border-radius:22px;background:rgba(127,211,138,.10);border:1.5px solid rgba(127,211,138,.45);text-align:left}
.pl-apresenta p{margin:0 0 10px;font:600 19px/1.4 Manrope,system-ui,sans-serif;color:#f4ecdc}
.pl-apft{flex:none;width:92px;height:115px;border-radius:18px;overflow:hidden;background:radial-gradient(circle at 50% 70%,rgba(127,211,138,.35),rgba(17,27,61,.6))}
.pl-apft img{width:100%;height:100%;object-fit:cover;display:block}
.pl-ouvir{min-height:56px!important;padding:0 22px!important;font-size:19px!important;width:auto!important}
/* 01/12 · folhinha desenhada no app */
.pl-svgfolha{display:inline-block;flex:none}
.pl-sf{width:34px;height:34px;padding:4px;border-radius:50%;background:rgba(127,211,138,.16)}
.pl-sfg{width:52px;height:52px}
.pl-svgfolha.pl-mf{width:30px;height:30px;padding:3px;box-sizing:border-box;border-radius:50%;background:rgba(17,27,61,.92);border:1.5px solid rgba(127,211,138,.8)}
/* 01/12 · "Esta é a sua plantinha!": Ouvir a Brisa + Ler o que ela disse */
.pl-ganhou .pl-planta{width:min(40vw,160px);min-height:0}
.pl-ganhou .pl-grande{max-height:21vh;aspect-ratio:4/5;margin:0 auto}
.pl-topo.pl-ganhou{margin:0!important}
.pl-ganhou .pl-bloco{gap:2px}
.pl-ganhou .pl-folha{right:-34px;bottom:-4px}
.pl-ganhou-voz{display:flex;flex-direction:column;align-items:center;gap:0;width:min(420px,100%);margin:10px auto 8px}
.pl-ouvirbrisa{width:100%!important;min-height:64px!important;font-size:21px!important;margin:0!important}
.pl-ler{all:unset;cursor:pointer;padding:8px 12px;min-height:44px;box-sizing:border-box;display:flex;align-items:center;font:700 17px Manrope,system-ui,sans-serif;color:#c9d0e8;text-decoration:underline;text-underline-offset:4px}
.pl-ler:focus-visible{outline:3px solid #f5c542;border-radius:8px}
.pl-dito{margin:8px 0 0;font:600 17px/1.4 Manrope,system-ui,sans-serif;color:#f4ecdc;text-align:center}
/* enquanto a Brisa fala, a plantinha balança de leve (o vento) e as folhas mexem (um leve "respirar" no alto) */
@keyframes plVento{0%,100%{transform:rotate(0deg) skewX(0deg)}25%{transform:rotate(1.6deg) skewX(-1.2deg)}75%{transform:rotate(-1.4deg) skewX(1deg)}}
@keyframes plFolhas{0%,100%{transform:scaleY(1) scaleX(1)}50%{transform:scaleY(1.025) scaleX(.985)}}
body.brisa-falando .pl-ganhou .pl-grande{animation:plFolhas 1.6s ease-in-out infinite;transform-origin:50% 100%}
body.brisa-falando .pl-ganhou .pl-grande img{animation:plVento 2.6s ease-in-out infinite;transform-origin:50% 92%}
@media (prefers-reduced-motion:reduce){ body.brisa-falando .pl-ganhou .pl-grande, body.brisa-falando .pl-ganhou .pl-grande img{animation:none} }
.pl-bloco{display:flex;flex-direction:column;align-items:center;gap:8px;width:100%}
.pl-topo{flex-direction:column;align-items:center}
.pl-planta{all:unset;box-sizing:border-box;cursor:pointer;position:relative;display:block;width:min(62vw,260px);min-height:64px;border-radius:28px}
.pl-planta:active{transform:translateY(2px)}
.pl-ft{display:block;position:relative;overflow:hidden;border-radius:24px}
.pl-ft img{display:block;width:100%;height:100%;object-fit:contain}
.pl-grande{width:100%;aspect-ratio:4/5;filter:drop-shadow(0 16px 36px rgba(245,197,66,.22))}
.pl-media{width:min(52vw,200px);aspect-ratio:4/5;margin:0 auto}
.pl-pq{width:64px;height:64px;flex:none;border-radius:14px}
.pl-ft .rg-ph{width:100%;height:100%}
.pl-pq .rg-ph{padding:3px;gap:0}.pl-pq .rg-ph b{display:none}.pl-pq .rg-ph code{font-size:11px;line-height:1.15}
.bvolta .pl-bloco{margin-bottom:10px}
.pl-folha{position:absolute;right:-6px;bottom:-6px;display:flex;align-items:center;gap:8px;padding:6px 12px 6px 6px;border-radius:999px;background:rgba(17,27,61,.92);border:1.5px solid rgba(127,211,138,.7)}
.pl-folha em{font-style:normal;font-size:16px;font-weight:800;color:#d7f5df}
.pl-frase{margin:2px 0 0;font:700 21px/1.3 Manrope,system-ui,sans-serif;color:#f4ecdc;text-align:center}
.pl-brisa{margin:6px auto 0;max-width:420px}
.pl-escrevi{min-height:64px;font-size:18px}
.pl-and{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:0 0 14px!important}
.pl-and span{font-size:16px;font-weight:700;padding:8px 12px;border-radius:999px;border:1.5px solid rgba(169,179,209,.4);color:#c9d0e8}
.pl-and span.ok{border-color:#7fd38a;color:#d7f5df}
.pl-and span.agora{border-color:#f5c542;color:#fff3c4;background:rgba(245,197,66,.12)}
.pl-festa{margin:10px auto 4px;text-align:center}
.pl-luz{z-index:80;animation-duration:1.4s}
body:not(.emf3) #const #mtopo{display:none!important}
body.emf3 #plmini{display:none}
.pl-mini{all:unset;box-sizing:border-box;cursor:pointer;position:relative;display:inline-flex;flex:none;width:72px;height:72px;min-height:64px;border-radius:16px;vertical-align:middle}
.pl-mini .pl-pq{width:72px;height:72px}
.pl-minifolha{position:absolute;right:-8px;bottom:-8px}
.pl-mf{width:30px;height:30px;border-radius:8px;border:1.5px solid rgba(127,211,138,.8)}
.pl-mf .rg-ph code,.pl-mf .rg-ph b{display:none}
.pl-folhinha{display:flex;align-items:center;gap:12px;justify-content:center;margin:10px auto 2px;max-width:440px;font-size:18px;font-weight:700;color:#d7f5df}
`; document.head.appendChild(css);
})();
