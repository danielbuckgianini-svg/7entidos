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
/* 06/12 · Paola (Bloco 2, item 2) · TESTE DA FLOR, SÓ NA PRÉVIA: ?previa&flor=a ou ?previa&flor=b (fica guardado na aba).
   A) o girassol abre mais cedo (as fotos andam um passo) e a florzinha desenhada sai de cima da foto.
   B) as fotos ficam como hoje e a florzinha ganha uma pétala por fase, cada uma da cor de um sentido (7 cores no fim).
   Na prévia, "&fase=N" (0 a 7) mostra a plantinha como fica no fim da Fase N. No app oficial nada disso muda. */
const FOTOS_A=["plantinha-1-broto.jpg","plantinha-3-folhas.jpg","plantinha-4-botao-fechado.jpg","plantinha-5-abrindo.jpg","plantinha-6-flor.jpg","plantinha-7-flor-cheia.jpg","plantinha-8-flor-cheia-b.jpg"];
const florTeste = () => { if(typeof PREVIA==="undefined"||!PREVIA) return null; try{ const q=new URLSearchParams(location.search);
  if(q.get("flor")) sessionStorage.setItem("7e_flor_teste",q.get("flor").toLowerCase()); if(q.get("fase")!=null) sessionStorage.setItem("7e_flor_fase",q.get("fase"));
  const v=sessionStorage.getItem("7e_flor_teste"); return v==="a"||v==="b" ? v : null; }catch(e){ return null; } };
const faseTeste = () => { if(!florTeste()) return null; try{ const v=sessionStorage.getItem("7e_flor_fase"); return v==null||v==="" ? null : Math.max(0,Math.min(7,+v||0)); }catch(e){ return null; } };
/* 10/12 · Identidade Bloco 5 (ordem-sala33-plantinha-bloco5-1012), SÓ NA PRÉVIA: as 7 etapas da plantinha em traço fino
   aprovadas pelo Daniel (Canva/Cora, 10/12 15h01), vaso igual e no mesmo lugar em todas. No oficial, as fotos de antes. */
const FOTOS_TRACO=["plantinha-traco-1.webp","plantinha-traco-2.webp","plantinha-traco-3.webp","plantinha-traco-4.webp","plantinha-traco-5.webp","plantinha-traco-6.webp","plantinha-traco-7.webp"];
const traco = () => typeof PREVIA!=="undefined" && PREVIA && !florTeste();
const arqPlanta = k => (traco() ? FOTOS_TRACO : florTeste()==="a" ? FOTOS_A : FOTOS_PLANTA)[Math.max(0,Math.min(6,k))];
const ARQ_FOLHA = "planta-folhinha.png";   /* 01/12: não é mais usada (a folhinha é desenhada no app: FOLHA_SVG) */
const FOLHA_SVG = (cls) => `<span class="pl-svgfolha ${cls||""}" aria-hidden="true"><svg viewBox="0 0 40 40" width="100%" height="100%"><path d="M8 33 C8 17 18 7 34 6 C34 22 24 32 8 33 Z" fill="#7fd38a"/><path d="M8 33 C15 25 22 18 30 11" stroke="#2f7a45" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M16 25 L14 18 M21 20 L20 13 M19 23 L26 22 M24 17 L30 16" stroke="#2f7a45" stroke-width="1.6" stroke-linecap="round"/></svg></span>`;
const I = FICHA._interno;
/* 28/11: ela ganha a plantinha depois da data de nascimento (ou do "Prefiro não dizer"). Quem já tinha a planta continua com ela. */
const nascOk = () => { try{ return !!localStorage.getItem("7e_nasc_ok") || !!(I.carrega().planta||{}).plantou; }catch(e){ return true; } };

/* quantos andares ela já subiu (nunca desce) */
function andares(){ const ft=faseTeste(); if(ft!=null) return ft;
  const f=I.carrega(); const k=Math.max(FICHA.fasesFeitas(), f.planta.max||0);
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
/* 01/12: as frases velhas ("Hall da Fama", "Ela chega em breve") saíram: o toque na plantinha usa FALA_FASE (Bloco 2) */
/* 01/12 · Bloco 3: a plantinha viva. Nas fotos da planta, a parte de cima (folhas e flor) balança devagar, como com vento,
   e o vaso fica parado. Tudo em CSS (sem vídeo, leve para internet fraca); quem pediu menos movimento no celular vê a planta parada.
   EMENDA = altura da terra em cada foto (%): a parte de cima gira em volta desse ponto e se mistura com a de baixo. */
const EMENDA = {"plantinha-1-broto.jpg":57,"plantinha-2-muda.jpg":60};
function foto(arq,cls,alt){ const img=(c,a)=>`<img class="${c}" src="${PASTA+arq}" alt="${a}" data-semfoto="1" onerror="plantaSemFoto(this,'${arq}')">`;
  if(!/^plantinha-/.test(arq)) return `<span class="pl-ft ${cls||""}">${img("",alt||"")}</span>`;
  const e=EMENDA[arq]||66;
  return `<span class="pl-ft pl-viva ${cls||""}" style="--em:${e}%">${img("pl-base",alt||"")}${img("pl-topo","")}</span>`; }
/* a festa: a planta do andar anterior some e a nova cresce no lugar, com brilhos */
function fotoCresce(kAntes,k,cls){ const antes=arqPlanta(Math.max(0,kAntes)), brilhos=Array.from({length:8},(_,i)=>`<i style="--a:${i*45}deg;--d:${(i%3)*.12}s"></i>`).join("");
  return `<span class="pl-cresce ${cls||""}">${kAntes<k?`<span class="pl-antes">${foto(antes,cls,"")}</span>`:""}<span class="pl-nova">${foto(arqPlanta(k),cls,"Sua plantinha")}</span><span class="pl-brilhos" aria-hidden="true">${brilhos}</span></span>`; }
/* 01/12: nunca o quadro "foto do Canva" (também na prévia): sem a foto, o selo da folhinha some e a planta fica só com o fundo */
window.plantaSemFoto = function(img,arq){ const p=img.parentNode; const fo=img.closest(".pl-folha,.pl-folhinha,.pl-minifolha"); if(fo) fo.remove(); else if(p) p.style.visibility="hidden"; };

/* ===== 04/12 · Bloco 1 (pedido do Daniel) =====
   1) O nome da pessoa aparece sozinho na plantinha (uma plaquinha no vaso), sem ela precisar escolher nada.
      O nome fica só no celular dela (o mesmo "7e_nome" de sempre); não vai para a ficha nem para o servidor.
   2A) A cada folha nova, a plantinha fala num balãozinho com o nome: "Cresci mais uma folha, Ana!"
   2B) No fim da Fase 1 nasce uma florzinha da cor do sentido que mais combinou com as escolhas dela (fica para sempre).
   (A opção C, de regar, não foi escolhida.) */
const nomeP = () => { try{ return typeof NOME==="function" ? NOME() : ""; }catch(e){ return ""; } };
const plaquinha = () => { const n=nomeP(); return n ? `<span class="pl-placa" aria-hidden="true">${esc(n)}</span>` : ""; };
/* a florzinha: cores dos sentidos (as mesmas do app) */
const FLOR_INFO = {visao:{art:"da",cor:"amarela"},audicao:{art:"da",cor:"lilás"},tato:{art:"do",cor:"rosa"},paladar:{art:"do",cor:"laranja"},
  olfato:{art:"do",cor:"verde"},equilibrio:{art:"do",cor:"azul"},corpo:{art:"da",cor:"roxa"}};
const FLOR_SVG = (cor,cls) => `<span class="pl-flor ${cls||""}" aria-hidden="true"><svg viewBox="0 0 40 40" width="100%" height="100%">${[0,72,144,216,288].map(a=>`<ellipse cx="20" cy="10.5" rx="6.2" ry="9" fill="${cor}" transform="rotate(${a} 20 20)"/>`).join("")}<circle cx="20" cy="20" r="5.4" fill="#f4ecdc"/><circle cx="20" cy="20" r="3" fill="#f5c542"/></svg></span>`;
/* qual sentido: a escolha da Fase 1 de cada sentido soma os pontos dos temas dela (os mesmos temas do retrato rápido);
   empate fica com a ordem dos sentidos do app. Sem temas, vale o primeiro sentido com escolha. */
function sentidoDaFlor(){ if(typeof SENT==="undefined"||typeof resp==="undefined") return null;
  const T=window.F1_TEMAS, pts={}; const temas=n=>T&&T.temasDe?T.temasDe(n):[];
  SENT.forEach(s=>{ const o=resp["gosto_"+s.id]; if(o) temas(o).forEach(t=>{ pts[t]=(pts[t]||0)+1; }); });
  let melhor=null, nota=-1;
  SENT.forEach(s=>{ const o=resp["gosto_"+s.id]; if(!o) return; const v=temas(o).reduce((a,t)=>a+(pts[t]||0),0); if(v>nota){ nota=v; melhor=s; } });
  return melhor; }
function flor(){ let fl=null; try{ fl=I.carrega().planta.flor||null; }catch(e){}
  if(!fl && florTeste() && andares()>=1) fl={sentido:"audicao",nome:"Audição",cor:"#dcb6ff"};   /* só no teste da prévia: uma flor de exemplo (lilás) */
  return fl; }
/* opção B: 1 pétala por fase; a 1ª é da cor do sentido dela, as outras seguem a ordem dos sentidos do app */
const CORES7 = ["#f5c542","#dcb6ff","#ff86c0","#ff8a3d","#5ccf8a","#7fd3ff","#a78bfa"];
const FLOR7_SVG = (cor,n,cls) => { const L=[cor].concat(CORES7.filter(c=>c.toLowerCase()!==String(cor).toLowerCase())).slice(0,7), m=Math.max(1,Math.min(7,n));
  return `<span class="pl-flor ${cls||""}" aria-hidden="true"><svg viewBox="0 0 40 40" width="100%" height="100%">${L.slice(0,m).map((c,i)=>`<ellipse cx="20" cy="9.5" rx="5.2" ry="9" fill="${c}" transform="rotate(${i*360/7} 20 20)"/>`).join("")}<circle cx="20" cy="20" r="5.4" fill="#f4ecdc"/><circle cx="20" cy="20" r="3" fill="#f5c542"/></svg></span>`; };
window.plantaFlor = flor;
const florNaPlanta = (cls) => { const fl=flor(), t=florTeste(); if(!fl || t==="a") return "";
  return t==="b" ? FLOR7_SVG(fl.cor,andares(),cls||"pl-flor-g") : FLOR_SVG(fl.cor,cls||"pl-flor-g"); };
/* 06/12 · o controle do teste da flor (só na prévia, com ?flor=a ou ?flor=b): um quadro com a plantinha grande,
   botões A e B e a fase (‹ ›). Funciona em qualquer tela; "Fechar" esconde o quadro e deixa só a barrinha. */
if(florTeste()) addEventListener("load", () => { try{
  try{ const u=new URL(location.href); u.searchParams.delete("flor"); u.searchParams.delete("fase"); history.replaceState(null,"",u.href); }catch(e){}
  if(faseTeste()==null) sessionStorage.setItem("7e_flor_fase","1");
  const st=document.createElement("style"); st.textContent="#florteste{position:fixed;left:8px;right:8px;bottom:8px;z-index:90;padding:10px;border-radius:20px;background:rgba(5,9,26,.97);border:1.5px solid #f5c542;color:#f4ecdc;font:700 18px Manrope,system-ui,sans-serif;text-align:center}#florteste .ft-v{position:relative;width:min(240px,62vw);margin:4px auto 8px}#florteste .ft-v .pl-ft{display:block;width:100%;aspect-ratio:4/5;border-radius:16px;overflow:hidden}#florteste .ft-v img{width:100%;height:100%;object-fit:cover}#florteste .ft-v .pl-flor{position:absolute;right:6%;top:5%;width:52px;height:52px}#florteste .ft-l{display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap}#florteste b{color:#f5c542}#florteste button{all:unset;cursor:pointer;min-width:56px;min-height:56px;display:grid;place-items:center;border-radius:14px;background:#1b2a5c;font-weight:800;padding:0 8px;box-sizing:border-box}#florteste button.on{background:#f5c542;color:#15110a}#florteste .ft-f{min-width:132px}#florteste.min .ft-v,#florteste.min .ft-x{display:none}";
  document.head.appendChild(st); const d=document.createElement("div"); d.id="florteste"; document.body.appendChild(d);
  const desenha=()=>{ const t=florTeste(), k=faseTeste();
    d.innerHTML=`<div class="ft-l"><b>Teste da flor</b><button type="button" data-v="a"${t==="a"?' class="on"':""}>A</button><button type="button" data-v="b"${t==="b"?' class="on"':""}>B</button><button type="button" class="ft-x" data-x="1">Fechar</button></div>
      <div class="ft-v">${foto(arqPlanta(k),"","Sua plantinha")}${florNaPlanta("ft-flor")}</div>
      <div class="ft-l"><button type="button" data-f="-1" aria-label="Fase anterior">‹</button><span class="ft-f">${k===0?"Começo":"Fim da Fase "+k}</span><button type="button" data-f="1" aria-label="Próxima fase">›</button></div>`; };
  desenha();
  d.onclick=e=>{ const b=e.target.closest("button"); if(!b){ if(d.classList.contains("min")){ d.classList.remove("min"); } return; }
    if(b.dataset.x){ d.classList.add("min"); return; }
    if(b.dataset.v) sessionStorage.setItem("7e_flor_teste",b.dataset.v);
    if(b.dataset.f) sessionStorage.setItem("7e_flor_fase",String(Math.max(0,Math.min(7,(faseTeste()||0)+(+b.dataset.f)))));
    d.classList.remove("min"); desenha(); };
}catch(e){} });
/* chamada pela tela do fim da Fase 1 (fim1): a florzinha nasce uma vez só e nunca muda nem some */
window.plantaFlorFim1 = function(){ try{ const f=I.carrega(); let fl=f.planta.flor;
    if(!fl){ const s=sentidoDaFlor(); if(!s) return ""; fl={sentido:s.id, nome:s.s, cor:s.cor, data:I.hoje()}; f.planta.flor=fl; I.salva(); }
    const inf=FLOR_INFO[fl.sentido]||{art:"do",cor:""}, n=nomeP();
    return `<div class="pl-florfim">${FLOR_SVG(fl.cor,"pl-flor-fim")}<p><b>Nasceu uma florzinha na sua plantinha${n?", "+esc(n):""}!</b>
      </p></div>`;   /* 10/12 · Vicente 1.1: sai a frase do sentido que mais combinou (oficial, 3 oks) */
  }catch(e){ return ""; } };
/* 2A · o balãozinho da folha nova */
const FRASE_FOLHA = () => { const n=nomeP(); return n ? "Cresci mais uma folha, "+n+"!" : "Cresci mais uma folha!"; };
window.plantaBalao = function(texto){ try{ const velho=document.getElementById("plbalao"); if(velho) velho.remove();
    const b=document.createElement("div"); b.id="plbalao"; b.className="pl-balao"; b.setAttribute("role","status"); b.textContent=texto||FRASE_FOLHA();
    /* 22/12 · Vera (Yara 5.3, Luzia 3.2): o balão medía o #plmini, que fica escondido, e saía no canto em cima do "Voltar". Na Yara e na Luzia ele mede a plantinha
       que está à vista (a do topo), fica logo abaixo dela e o biquinho aponta para ela. A Duda não muda. */
    const vis=el=>{ if(!el) return false; const r=el.getBoundingClientRect(); return r.width>4&&r.height>4&&r.bottom>0&&r.top<innerHeight&&getComputedStyle(el).visibility!=="hidden"; };
    const alvo=window.AMBIENTE!=="duda" ? ([document.querySelector("#const .l2-pl"),document.getElementById("plmini"),document.querySelector(".pl-planta")].find(vis)||null) : (document.getElementById("plmini")||document.querySelector(".pl-planta"));
    document.body.appendChild(b);
    /* 23/12 · Ester, Vera e Vicente (Yara F2: cobria o título; Duda F1 e F2: cobria o "Voltar"): na Yara e na Duda o balão vira um aviso no pé da tela,
       que o dedo atravessa e some sozinho. A Luzia não muda. */
    if(window.AMBIENTE!=="luzia"){ b.style.cssText+=";top:auto;bottom:calc(14px + env(safe-area-inset-bottom,0px));left:50%;transform:translateX(-50%);pointer-events:none;box-shadow:0 6px 22px rgba(0,0,0,.35)";
      if(alvo) alvo.classList.add("pl-pula"); setTimeout(()=>{ if(alvo) alvo.classList.remove("pl-pula"); },900);
      try{ vibra([10,40,10]); }catch(e){} try{ window.SFX&&SFX("folhinha"); }catch(e){}
      setTimeout(()=>{ b.classList.add("pl-balao-sai"); setTimeout(()=>b.remove(),400); },3600); return; }
    if(alvo){ const r=alvo.getBoundingClientRect(); b.style.top=Math.max(8,r.bottom+10)+"px";
      if(window.AMBIENTE!=="duda"){ const L=Math.max(8,Math.min(innerWidth-b.offsetWidth-8,r.left+r.width/2-b.offsetWidth/2)); b.style.left=L+"px"; b.style.setProperty("--bico",Math.max(14,Math.min(b.offsetWidth-34,r.left+r.width/2-L-10))+"px"); }
      else b.style.left=Math.max(8,Math.min(innerWidth-b.offsetWidth-8,r.left))+"px";
      b.classList.add("pl-balao-cima"); }
    else b.classList.add("pl-balao-meio");
    if(alvo) alvo.classList.add("pl-pula"); setTimeout(()=>{ if(alvo) alvo.classList.remove("pl-pula"); },900);
    try{ vibra([10,40,10]); }catch(e){} try{ window.SFX&&SFX("folhinha"); }catch(e){}   /* 08/12 · som da folhinha nova (prévia): Fairy Sparkle */
    b.onclick=()=>b.remove(); setTimeout(()=>{ b.classList.add("pl-balao-sai"); setTimeout(()=>b.remove(),400); },4200);
  }catch(e){} };
/* folhas que ela ainda não viu com o balão. Quem já tinha folhas antes desta mudança não recebe balão das antigas. */
function folhasNovas(){ const f=I.carrega(), fl=f.planta.folhas||{};
  if(!f.planta.baloes){ f.planta.baloes={}; Object.keys(fl).forEach(k=>f.planta.baloes[k]=1); I.salva(); return []; }
  const novas=Object.keys(fl).filter(k=>!f.planta.baloes[k]); if(novas.length){ novas.forEach(k=>f.planta.baloes[k]=1); I.salva(); } return novas; }
function confereBalao(){ if(folhasNovas().length) setTimeout(()=>window.plantaBalao(),350); }

/* o bloco da planta (tela inicial) */
function plantaHTML(){ const f=I.carrega(), k=andares(), fo=folhasAgora(), primeira=!f.planta.plantou;
  const nFr = FICHA.frases ? FICHA.frases.lista().length : 0;
  return `<div class="pl-bloco">
    <button class="pl-planta" type="button" onclick="plantaToca()" aria-label="Sua plantinha${nomeP()?", "+esc(nomeP()):""}, ${k} de 7 andares. Toque para a Brisa dizer em que fase você está.">
      ${foto(arqPlanta(k),"pl-grande","Sua plantinha")}${plaquinha()}${florNaPlanta()}
      ${fo?`<span class="pl-folha">${FOLHA_SVG("pl-sf")}<em>${fo===1?"1 folhinha nova":fo+" folhinhas novas"}</em></span>`:""}
    </button>
    <p class="pl-frase">${esc(frase(k))}</p>
    ${primeira?`<div class="rg-reforco pl-brisa"><img src="${BRISA}" alt="Brisa"><p><small>Brisa</small>${PREVIA?"Vamos plantar? Esta é a sua plantinha. Ela cresce a cada fase e nunca murcha.":"Vamos plantar juntas(os)? Esta é a sua plantinha. Ela cresce a cada fase e nunca murcha."}</p></div>`:""}
    ${nFr?`<button class="linkflow pl-escrevi" type="button" onclick="fichaTelaFrases()">O que eu escrevi</button>`:""}
  </div>`; }
window.plantaHTML = plantaHTML;
/* 06/12 · Paola (Bloco 2, item 1): a plantinha do andar atual, pequena, para o topo do calendário dos 30 dias */
window.plantaMiniHTML = function(){ return foto(arqPlanta(andares()),"pl-cal","Sua plantinha") + florNaPlanta("pl-flor-p"); };

/* 4. tocar na planta: a Brisa diz em que fase ela está */
/* 01/12 · plantinha, Bloco 2: a plantinha É a Brisa.
   Tocar nela: ela diz em que fase a pessoa está, o que fazer agora e o que vem depois (falas aprovadas brisa-004 a brisa-010,
   com a voz gravada quando o arquivo chegar; até lá, a voz do celular).
   "Tenho uma dúvida": a pessoa escreve ou fala; a resposta vem da inteligência (servidor 7entidos-ia), curta e sem nunca falar de preço.
   Se demorar mais de 8 segundos (ou não vier), aparece uma resposta pronta de ajuda. */
const FALA_FASE = {
  1:"Você está na Fase 1. Aqui você me conta do que gosta, com fotos e escolhas. Depois vem a Fase 2, com jogos rápidos para os seus sentidos.",
  2:"Você está na Fase 2. Agora você brinca com os seus sentidos em jogos rápidos. Depois vem a Fase 3, onde você dá notas de 0 a 10.",
  3:"Você está na Fase 3. Agora você dá notas de 0 a 10 para o que sente. Depois vem a Fase 4, onde a gente descobre o que mais te move.",
  4:"Você está na Fase 4. Agora a gente descobre o que mais te move. Depois vem a Fase 5, com testes rápidos de imagens.",
  5:"Você está na Fase 5. Agora são testes rápidos com imagens, para conhecer o seu jeito. Depois vem a Fase 6, onde a gente confere tudo.",
  6:"Você está na Fase 6. Agora a gente confere se acertou sobre você. Depois vem a Fase 7, a mais gostosa.",
  7:"Você está na Fase 7. Agora, todo dia, eu te mostro sensações boas para viver. E eu continuo crescendo com você."
};
const faseAgora = () => Math.max(1, Math.min(7, andares()+1));
const arqFase = n => "brisa-"+String(3+n).padStart(3,"0")+".mp3";   /* Fase 1 → brisa-004 … Fase 7 → brisa-010 */
window.PL_FALA_FASE = FALA_FASE;
const fotoPlanta = () => `<span class="pl-falante">${foto(arqPlanta(andares()),"pl-pq","Sua plantinha")}</span>`;
function cxFala(t){ return `<div class="rg-reforco pl-fala" style="margin:0 0 12px">${fotoPlanta()}<p><small>Brisa · sua plantinha</small><span id="plfalatxt">${esc(t)}</span></p></div>`; }

window.plantaToca = function(){ try{ click(); }catch(e){} try{ vibra(10); }catch(e){}
  if(typeof rgModal!=="function") return;
  const k=andares(), n=faseAgora(), t=FALA_FASE[n];
  const nFr = FICHA.frases ? FICHA.frases.lista().length : 0;
  rgModal(`${cxFala(t)}
    <p class="pl-and">${ANDARES.map((a,i)=>`<span class="${i<k?"ok":i===k?"agora":""}">${i<k?"✓ ":""}${esc(a)}</span>`).join("")}</p>
    <div class="col"><button class="btn sec" type="button" id="plvoz" onclick="brisaFala(window.PL_FALA_FASE[${n}],this,'${arqFase(n)}')">▶ Ouvir a Brisa</button>
      <button class="btn sec" type="button" onclick="plantaDuvida()">${window.IC7?IC7("💬","balao"):"💬"} Tenho uma dúvida</button>
      ${nFr?`<button class="btn sec" type="button" onclick="brisaPara();rgFechaModal();fichaTelaFrases()">O que eu escrevi</button>`:""}
      <button class="btn" type="button" onclick="brisaPara();rgFechaModal()">Ok</button></div>`); };
window.plantaFala = function(){ const n=faseAgora(); brisaFala(FALA_FASE[n],document.getElementById("plvoz"),arqFase(n)); };

/* ----- "Tenho uma dúvida": 6 perguntas comuns, com respostas prontas na voz da Brisa (01/12) -----
   Sem preço e sem link de compra. "O que eu faço agora?" usa a fala da fase em que a pessoa está (brisa-004 a 010). */
const DUVIDAS = [
  {q:"O que eu faço agora?", fase:true},
  {q:"Quando abre a próxima fase?", arq:"brisa-017.mp3", r:"Cada fase abre às 5 da manhã, no dia certo para você. Quando ela estiver pronta, a tela inicial mostra o botão para começar."},
  {q:"Minhas respostas ficam salvas?", arq:"brisa-018.mp3", r:"Ficam, sim. Elas ficam guardadas aqui no seu celular. Se você parar no meio, continua de onde parou."},
  {q:"Posso refazer uma fase?", arq:"brisa-019.mp3", r:"Pode. Quando você chegar na Fase 7, aparece o botão Refazer uma fase. A tela mostra quantas vezes você pode refazer nesta semana."},
  {q:"O que é a plantinha?", arq:"brisa-020.mp3", r:"A plantinha sou eu, a Brisa, aqui do seu lado. Eu cresço a cada fase que você termina e nunca murcho. Sempre que tiver uma dúvida, é só tocar em mim."},
  {q:"Como ouço a Brisa?", arq:"brisa-021.mp3", r:"É só tocar em Ouvir a Brisa. Se não sair som, confira se o volume do celular está ligado e se ele não está no silencioso."}
];
window.PL_DUVIDAS = DUVIDAS;
window.plantaDuvida = function(){ try{ click(); }catch(e){} brisaPara();
  rgModal(`${cxFala("O que você quer saber? Toque na sua dúvida.")}
    <div class="col pl-duvidas">${DUVIDAS.map((d,i)=>`<button class="btn sec" type="button" onclick="plantaResponde(${i})">${esc(d.q)}</button>`).join("")}
      <button class="btn" type="button" onclick="brisaPara();rgFechaModal()">Fechar</button></div>`); };
window.plantaResponde = function(i){ try{ click(); }catch(e){} brisaPara(); const d=DUVIDAS[i]; if(!d) return;
  const n=faseAgora(), t=d.fase?FALA_FASE[n]:d.r, arq=d.fase?arqFase(n):(d.arq||"");
  rgModal(`<p class="pl-pergunta">${esc(d.q)}</p>${cxFala(t)}
    <div class="col">${arq||!window.BRISA_SEM_ROBO?`<button class="btn sec" type="button" onclick="brisaFala(document.getElementById('plfalatxt').textContent,this,'${arq}'||undefined)">▶ Ouvir a Brisa</button>`:""}
      <button class="btn sec" type="button" onclick="plantaDuvida()">Outra dúvida</button>
      <button class="btn" type="button" onclick="brisaPara();rgFechaModal()">Ok</button></div>`); };

/* ----- GUARDADO PARA O FUTURO (desligado em 01/12, pedido do Daniel): "Tenho uma dúvida" com a inteligência (servidor 7entidos-ia).
   Para ligar: IA_DUVIDA.usar=true e trocar o botão das perguntas prontas por plantaDuvidaIA(). O servidor precisa aceitar tarefa:"duvida". ----- */
const IA_DUVIDA = { usar:false, ligada:/(^|\.)7entidos\.com\.br$/i.test(location.hostname), url:"https://7entidos-ia.buck-0ab.workers.dev/pergunta", espera:8000 };
/* nunca falar de preço, compra ou pagamento (regra do Google Play): se a resposta tocar nisso, vale a resposta pronta */
const PROIBIDO = /(r\$|\bpre[cç]o|\bvalor\b|\bpag(ar|amento|ue)|\bcompr(ar|a)\b|assinat|\bplano (pago|pro|premium)|\bpix\b|cart[aã]o de cr[eé]dito|\breais\b|desconto|promo[cç])/i;
function respostaPronta(){ const n=faseAgora();
  return "Essa eu não consegui responder agora. Mas eu te ajudo assim: "+FALA_FASE[n].replace(/^Você está na /,"você está na ")+" Se a dúvida continuar, toque em mim de novo daqui a pouco."; }
function limpaTexto(t){ let v=String(t||""); const nm=(typeof NOME==="function"?NOME():"")||"";
  if(nm.length>=2) v=v.replace(new RegExp(nm.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"gi"),"[nome]");
  return v.replace(/[^\s@]+@[^\s@]+/g,"[e-mail]").replace(/\+?\d[\d\s().-]{6,}\d/g,"[número]").slice(0,300); }
function curta(t){ const f=String(t||"").replace(/\s+/g," ").trim().split(/(?<=[.!?])\s+/).slice(0,3).join(" "); return f.slice(0,320); }
window.plantaPergunta = function(pergunta){
  if(!IA_DUVIDA.usar || !IA_DUVIDA.ligada || navigator.onLine===false || !pergunta) return Promise.resolve({t:respostaPronta(),pronta:true});
  const n=faseAgora(), ac=new AbortController(); let tm;
  const espera=new Promise(r=>{ tm=setTimeout(()=>{ try{ ac.abort(); }catch(e){} r(null); },IA_DUVIDA.espera); });
  const pede=fetch(IA_DUVIDA.url,{method:"POST",headers:{"Content-Type":"application/json"},signal:ac.signal,
      body:JSON.stringify({tarefa:"duvida",texto:limpaTexto(pergunta),fase:n,contexto:FALA_FASE[n],
        regras:"Responda como a Brisa, em português simples para adultos de 45+, com carinho, em no máximo 3 frases curtas. Nunca fale de preço, pagamento, compra ou planos. Não use as palavras terapia, melhorar ou se cuidar."})})
    .then(r=>r.ok?r.json():null).catch(()=>null);
  return Promise.race([pede,espera]).then(j=>{ clearTimeout(tm); const t=j&&(j.resposta||j.texto);
    if(!t||j.status==="usar_banco"||PROIBIDO.test(t)) return {t:respostaPronta(),pronta:true};
    return {t:curta(t),pronta:false}; }); };
let plOuve=null;
window.plantaDuvidaIA = function(){ try{ click(); }catch(e){} brisaPara();
  const S=window.SpeechRecognition||window.webkitSpeechRecognition;
  rgModal(`${cxFala("Pode perguntar. Escreva ou fale, do seu jeito.")}
    <textarea id="plduv" class="pl-duv" rows="3" maxlength="300" placeholder="Escreva aqui a sua dúvida"></textarea>
    <div class="col">${S?`<button class="btn sec" type="button" id="plmic" onclick="plantaMic(this)">🎤 Falar</button>`:""}
      <button class="btn" type="button" onclick="plantaEnvia()">Perguntar</button>
      <button class="btn sec" type="button" onclick="brisaPara();rgFechaModal()">Fechar</button></div>`);
  setTimeout(()=>{ const t=document.getElementById("plduv"); if(t&&!S) t.focus(); },200); };
window.plantaMic = function(b){ const S=window.SpeechRecognition||window.webkitSpeechRecognition; if(!S) return;
  try{ click(); }catch(e){} if(plOuve){ try{ plOuve.stop(); }catch(e){} plOuve=null; b.textContent="🎤 Falar"; return; }
  try{ const r=new S(); r.lang="pt-BR"; r.interimResults=false; r.continuous=false; plOuve=r; b.textContent="■ Parar de ouvir";
    r.onresult=e=>{ const t=[...e.results].map(x=>x[0].transcript).join(" "); const ta=document.getElementById("plduv"); if(ta) ta.value=(ta.value?ta.value+" ":"")+t; };
    r.onend=r.onerror=()=>{ plOuve=null; const bb=document.getElementById("plmic"); if(bb) bb.textContent="🎤 Falar"; };
    r.start(); }catch(e){ plOuve=null; b.textContent="🎤 Falar"; } };
window.plantaEnvia = function(){ const ta=document.getElementById("plduv"), q=(ta&&ta.value||"").trim();
  if(!q){ if(ta){ ta.focus(); ta.classList.add("pl-vazio"); } return; } try{ click(); }catch(e){}
  if(plOuve){ try{ plOuve.stop(); }catch(e){} plOuve=null; }
  rgModal(`${cxFala("Deixa eu pensar…")}<div class="pl-pensa" aria-live="polite"><i></i><i></i><i></i></div>`);
  plantaPergunta(q).then(r=>{
    rgModal(`${cxFala(r.t)}
      <div class="col">${window.BRISA_SEM_ROBO?"":`<button class="btn sec" type="button" id="plvozr" onclick="brisaFala(document.getElementById('plfalatxt').textContent,this)">▶ Ouvir a Brisa</button>`}
        <button class="btn sec" type="button" onclick="plantaDuvidaIA()">Perguntar outra coisa</button>
        <button class="btn" type="button" onclick="brisaPara();rgFechaModal()">Ok</button></div>`); }); };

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
function plParou(){ document.body.classList.remove("brisa-falando"); if(plBt){ plBt.textContent=plBt.dataset.rot||"▶ Ouvir"; plBt.classList.remove("on"); if(plBt.dataset.espera) plBt.hidden=false; plBt=null; } }
/* 04/12 noite (item 35, pedido do Daniel): nenhuma fala da Brisa é cortada por outra. Se uma fala automática chega
   enquanto outra está tocando (ex.: a fala da tela e a da plantinha "subiu um andar"), ela espera na fila e começa quando a anterior termina. */
let plFila=null;
const plFalando=()=>{ try{ if(plAudio&&!plAudio.paused&&!plAudio.ended) return true; if(window.speechSynthesis&&speechSynthesis.speaking) return true; }catch(e){} return false; };
function plSegue(){ const f=plFila; plFila=null; if(f&&f.bt&&f.bt.isConnected){ f.bt.dataset.auto="1"; window.brisaFala(f.t,f.bt,f.arq); } }
window.brisaPara = function(){ plFila=null; try{ speechSynthesis.cancel(); }catch(e){} if(plAudio){ try{ plAudio.onended=plAudio.onerror=null; plAudio.pause(); }catch(e){} plAudio=null; } plParou(); };
/* 10/12 · REGRA FIXA DO DANIEL (09/12): nada de voz robótica (a voz do celular). Sem a gravação da Brisa, fica só a legenda (o texto na tela).
   O texto que ficou sem gravação vai para window.BRISA_SEM_AUDIO (lista para a Rita e o Luan gravarem). 10/12: ok escrito do Daniel, vale para todos. */
window.BRISA_SEM_ROBO = true;
window.BRISA_SEM_AUDIO = window.BRISA_SEM_AUDIO || [];
function plSemAudio(t){ t=String(t||"").trim(); if(t && window.BRISA_SEM_AUDIO.indexOf(t)<0) window.BRISA_SEM_AUDIO.push(t); }
/* 11/12 · pente fino (Daniel 10h47): a voz do celular saiu do código. Sem gravação, fica só o texto. */
function plVozCelular(t){ plSemAudio(t); plParou(); plSegue(); }
/* 11/12 · Rita (11h45): estes arquivos da Brisa são MUDOS (silêncio, ainda não gravados). Até a gravação chegar, contam como "sem áudio":
   o botão some e fica só o texto (nunca tocar silêncio). Quando a gravação chegar, é só tirar o número daqui. */
/* 11/12 tarde · Brisa versão 5 (HeyGen) chegou: 004 a 010 e 013 a 021 gravadas e cortadas; só 002 e 003 seguem mudas. */
const BRISA_MUDOS = new Set(["002","003"].map(n=>"brisa-"+n+".mp3"));
window.BRISA_MUDOS = BRISA_MUDOS;
/* 11/12 · Faixa 12 (SÓ NA PRÉVIA): 8 falas com pico alto ganharam versão com limitador (pico verdadeiro ≤ -1,5 dBTP, mesmo volume percebido).
   Os arquivos do oficial ficam intactos; na prévia toca brisa-NNN-p.mp3. */
const BRISA_PICO = {"023":1,"033":1,"035":1,"037":1,"040":1,"041":1,"044":1,"047":1};
const brisaArqPrevia = a => { try{ if(typeof NOITE_ACENDE!=="undefined" && NOITE_ACENDE){ const m=/^brisa-(\d{3})\.mp3$/.exec(a); if(m && BRISA_PICO[m[1]]) return "brisa-"+m[1]+"-p.mp3"; } }catch(e){} return a; };
window.brisaFala = function(t,bt,arq){ if(arq && BRISA_MUDOS.has(String(arq).split("/").pop())) arq = null; if(arq) arq = brisaArqPrevia(String(arq)); const auto=!!(bt&&bt.dataset.auto==="1"); if(bt) delete bt.dataset.auto; if(!auto){ try{ window.click&&window.click(); }catch(e){} }
  if(bt && bt===plBt){ return window.brisaPara(); }
  if(auto && plFalando()){ plFila={t,bt,arq}; if(bt&&bt.dataset.espera) bt.hidden=true; return; }
  window.brisaPara(); if(!t && !arq) return;
  if(!arq && window.BRISA_SEM_ROBO){ plSemAudio(t); if(bt){ bt.dataset.sem="1"; bt.hidden=true; } return; }   /* sem gravação: o botão some e fica só o texto */
  if(bt){ bt.dataset.rot=bt.dataset.rot||bt.textContent; if(bt.dataset.espera) bt.hidden=true; else bt.textContent="■ Parar"; bt.classList.add("on"); plBt=bt; }
  document.body.classList.add("brisa-falando");
  if(!arq) return plVozCelular(t);
  let caiu=false; const cai=()=>{ if(caiu) return; caiu=true; plAudio=null; if(plBt===bt) plVozCelular(t); };
  try{ const au=plVozEl||new Audio(); plAudio=au; au.onended=()=>{ plAudio=null; plParou(); plSegue(); }; au.onerror=cai; au.src=PASTA_BRISA+arq+"?v=5"; /* v=5: Brisa versão 5 (11/12), o celular baixa de novo e não toca o silêncio antigo */
    const pr=au.play(); if(pr&&pr.catch) pr.catch(cai); }catch(e){ cai(); } };
/* 04/12 noite · Bloco 1, item 1 (pedido do Daniel: na tela "Agora você vai ganhar a sua plantinha" a Brisa já entra falando).
   No iPhone (e em alguns Android), o som que começa sozinho, um pouco depois do toque, é bloqueado.
   Por isso a voz da Brisa usa sempre O MESMO tocador, "destravado" no primeiro toque da pessoa no app (com um som mudo de 0,05 s).
   Depois disso o celular deixa a Brisa falar sozinha quando a tela abre. */
let plVozEl=null;
{ const mudo="data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQIAAACAgA==";
  const destrava=()=>{ if(plVozEl) return; try{ const au=new Audio(); au.src=mudo; const pr=au.play(); plVozEl=au;
      if(pr&&pr.then) pr.then(()=>{ try{ if(plAudio!==au) au.pause(); }catch(e){} }).catch(()=>{ plVozEl=null; }); }catch(e){ plVozEl=null; }
    if(plVozEl){ removeEventListener("pointerdown",destrava,true); removeEventListener("touchend",destrava,true); removeEventListener("keydown",destrava,true); } };
  addEventListener("pointerdown",destrava,true); addEventListener("touchend",destrava,true); addEventListener("keydown",destrava,true); }
/* 01/12 · botão "▶ Ouvir a Brisa" (mesmo visual do "Ouvir" da tela da data de nascimento) para as telas com fala gravada */
/* 04/12 noite · regra do Daniel (item 31): a Brisa entra falando SOZINHA, sem botão para começar.
   O botão fica escondido enquanto ela fala e só aparece no fim, pequeno: "Ouvir a Brisa de novo".
   (Se o celular não deixar o som tocar sozinho, o botão aparece na hora, para ela tocar.) */
window.botaoBrisa = function(arq,texto){ return `<div class="pl-ouvir-lin"><span class="sr-brisa">${esc(texto)}</span><button class="btn sec pl-ouvir pl-denovo" type="button" hidden data-espera="1" data-rot="↻ Ouvir a Brisa de novo" data-t="${esc(texto)}" onclick="brisaFala(this.dataset.t,this,'${arq}')">↻ Ouvir a Brisa de novo</button></div>`; };
{ const fm0=window.rgFechaModal; if(typeof fm0==="function"){ window.rgFechaModal=function(){ try{ window.brisaPara(); }catch(e){} return fm0.apply(this,arguments); }; } }
/* a gravação já chegou? (para decidir se o texto aparece aberto ou atrás do "Ler o que ela disse") */
const plTem={};
window.brisaTemAudio = function(arq){ if(BRISA_MUDOS.has(arq)) return Promise.resolve(false); if(plTem[arq]) return plTem[arq];
  return plTem[arq]=fetch(PASTA_BRISA+arq,{method:"HEAD",cache:"no-store"}).then(r=>r.ok&&!/text\/html/i.test(r.headers.get("content-type")||"")).catch(()=>false); };

/* a fala da tela "Esta é a sua plantinha!" (brisa-001.mp3, número 1 da lista das falas) */
const FALA_GANHOU = {arq:"brisa-001.mp3", t:"Sua plantinha acabou de nascer. Vamos plantar? Essa é a sua plantinha. Ela cresce a cada fase e nunca murcha. Ela vai te acompanhar durante toda a jornada. Se tiver alguma dúvida, é só tocar nela."};
window.plantaGanhouHTML = function(){
  /* 22/12 · Vera (Luzia 3.1): na Luzia, uma frase curta, escrita, sem pressa */
  if(window.AMBIENTE==="luzia") return `<div class="pl-ganhou-voz"><p class="pl-dito" id="plganhoutxt">Ela cresce junto com você. Vamos começar?</p></div>`;
  return `<div class="pl-ganhou-voz"><button class="btn sec pl-ouvirbrisa" type="button" id="plganhouvoz" onclick="brisaFala(window.FALA_GANHOU.t,this,window.FALA_GANHOU.arq)">▶ Ouvir a Brisa</button>
    <button class="pl-ler" type="button" id="plganhouler" hidden onclick="plantaLer(this)">Ler o que ela disse</button>
    <p class="pl-dito" id="plganhoutxt">${esc(FALA_GANHOU.t)}</p></div>`; };
window.FALA_GANHOU = FALA_GANHOU;
window.plantaLer = function(b){ try{ window.click&&window.click(); }catch(e){} const p=document.getElementById("plganhoutxt"); if(!p) return; const abre=p.hidden; p.hidden=!abre; b.textContent=abre?"Esconder o texto":"Ler o que ela disse"; };
/* enquanto o brisa-001.mp3 não chegar, o texto fica aberto, como hoje; quando chegar, fica atrás do link */
window.plantaGanhouPronto = function(){ brisaTemAudio(FALA_GANHOU.arq).then(tem=>{ if(!tem) return; const p=document.getElementById("plganhoutxt"), l=document.getElementById("plganhouler"); if(p&&l){ p.hidden=true; l.hidden=false; } }); };

/* 11.2 a festa: a planta sobe um andar com uma luz, som de vitória, vibração e uma frase da Brisa */
function luz(){ const d=document.createElement("div"); d.className="rg-luz pl-luz"; d.style.setProperty("--k","#f5c542"); document.body.appendChild(d); setTimeout(()=>d.remove(),1400); }
const FALA_016 = "Sua plantinha subiu um andar! Ela cresce a cada fase, junto com você.";   /* brisa-016 (o número "N de 7" fica só escrito) */
/* 02/12: no topo (7 de 7) toca a fala gravada brisa-052; nos outros andares, a brisa-016 */
const vozFesta = k => k>=7 ? botaoBrisa("brisa-052.mp3","Você chegou ao topo da sua plantinha!") : botaoBrisa("brisa-016.mp3",FALA_016);
const FRASE_FESTA = k => k>=7 ? "Você chegou ao topo da sua plantinha!" : "Sua plantinha subiu um andar! Agora ela tem "+k+" de 7.";
function festa(k,naTela){ const f=I.carrega(), kAntes=Math.min(k-1,f.planta.visto||0); f.planta.visto=k; f.planta.max=Math.max(f.planta.max||0,k); I.salva();
  luz(); if(!naTela){ try{ if(window.SFX) SFX("planta-sobe"); else somVitoria&&somVitoria(); }catch(e){}   /* 08/12 · prévia: Fantasy Healing Chime */ try{ vibra([15,60,15,60,25]); }catch(e){} }   /* na tela final da Fase 3 o som e a vibração já tocam */
  if(!naTela && typeof rgModal==="function") rgModal(`<div class="pl-festa">${fotoCresce(kAntes,k,"pl-media")}</div>
    <p class="pl-andar">${k>=7?"7 de 7":k+" de 7"}</p>${vozFesta(k)}
    <div class="col"><button class="btn" type="button" onclick="rgFechaModal()">Ok</button></div>`); }
/* na tela inicial: se ela terminou uma fase desde a última vez, a festa acontece aqui (assim as telas das Fases 1 e 2 não mudam) */
/* 13/12 · Sala 33 (Bento): a festa espera 0,7 s; se nesse meio tempo ela já foi para outra tela (ex.: a porta da F6/F7), não abre por cima:
   fica guardada e acontece na próxima vez que a tela inicial aparecer */
let plTela=0;
function confereFesta(){ const f=I.carrega(), k=andares(); if(k>(f.planta.visto||0)){ const t0=plTela; setTimeout(()=>{ if(plTela!==t0) return; festa(k,false); },700); } }
/* no fim da Fase 3, a festa acontece na própria tela final */
window.plantaFestaHTML = function(fase){ const f=I.carrega(); FICHA.marcaFase(fase); const k=andares();
  if(k<=(f.planta.visto||0)) return "";
  const kAntes=Math.min(k-1,f.planta.visto||0);
  setTimeout(()=>festa(k,true),500);
  return `<div class="pl-festa">${fotoCresce(kAntes,k,"pl-media")}
    <p class="pl-andar">${k>=7?"7 de 7":k+" de 7"}</p>${vozFesta(k)}</div>`; };   /* 04/12 noite (item 36): a Brisa só em áudio, sem caixa de texto e sem a foto dela */

/* 11.1 folhinha na Fase 3: a cada número fechado */
window.plantaFolhaHTML = function(chave){ FICHA.folha(chave); try{ folhasNovas(); }catch(e){} try{ window.SFX&&SFX.depois("folhinha",400); }catch(e){}   /* 08/12 · Fairy Sparkle depois do som de fechar o número */   /* 04/12: a frase vira a fala da plantinha, com o nome */
  return `<div class="pl-folhinha">${FOLHA_SVG("pl-sfg")}<span>${esc(FRASE_FOLHA())}</span></div>`; };

/* colocar a planta na tela inicial: no lugar da mandala da entrada e da mandala do "Que bom te ver" */
function poeNaTela(c){ if(!c) return; if(!nascOk()) return; let ok=false;
  const em=c.querySelector(".entramdl"); if(em && !em.querySelector(".pl-bloco")){ em.innerHTML=plantaHTML(); em.classList.add("pl-topo"); ok=true;
    if(em.classList.contains("pl-ganhou")){ const q=em.querySelector(".pl-brisa"); if(q) q.remove(); const fr=em.querySelector(".pl-frase"); if(fr) fr.remove(); } }
  const bv=c.querySelector("img.bvmand"); if(bv){ const d=document.createElement("div"); d.innerHTML=plantaHTML(); bv.replaceWith(d.firstElementChild); ok=true; }
  if(ok){ const f=I.carrega(); if(!f.planta.plantou){ f.planta.plantou=I.hoje(); I.salva(); } confereFesta(); confereBalao(); } }
const mostra0=window.mostra;
/* 02/12 · a fala da Brisa toca SOZINHA quando a tela ou o aviso abre (pedido do Daniel: "não precisar apertar o play").
   O botão continua (vira "■ Parar" e depois "Ouvir de novo"), menos no aviso "subiu um andar", que fica sem botão.
   Se o celular bloquear o som automático, nada quebra: o botão continua lá para ela tocar. */
const BRISA_AUTO = "#plganhouvoz, #plouvir, #plvoz, #novouvir, .pl-ouvir-lin .pl-ouvir";
window.brisaAuto = function(raiz){ if(!raiz) return; const b=raiz.querySelector(BRISA_AUTO); if(!b) return;
  setTimeout(()=>{ if(!b.isConnected||b.classList.contains("on")) return; if(document.hidden){ b.hidden=false; return; } b.dataset.auto="1"; b.click(); }, 500); };
window.mostra=function(html,depois){ plTela++; try{ window.brisaPara&&window.brisaPara(); }catch(e){} return mostra0(html, c=>{ if(depois) depois(c); try{ poeNaTela(c); }catch(e){} try{ brisaAuto(c); }catch(e){} }); };
{ const md0=window.rgModal; if(typeof md0==="function"){ window.rgModal=function(){ const r=md0.apply(this,arguments); try{ brisaAuto(document.getElementById("rgmodal")); }catch(e){} return r; }; } }
try{ poeNaTela(document.querySelector("#palco .cena")); }catch(e){}

/* 27/11 (pedido do Daniel, depois da V5): a plantinha também entra NO TOPO das Fases 1 e 2, no lugar da mandala que se monta.
   Fica pequena ao lado do "Fase 1 · 3 de 7". Tocar nela: a Brisa diz em que fase ela está. A Fase 3 continua como está. */
function plantaMini(){ const el=document.getElementById("const"); if(!el||el.hidden||document.body.classList.contains("emf3")) return; if(!nascOk()){ const b0=document.getElementById("plmini"); if(b0) b0.remove(); return; }
  const k=andares(), fo=folhasAgora(), arq=arqPlanta(k);
  let b=document.getElementById("plmini");
  if(!b){ b=document.createElement("button"); b.id="plmini"; b.type="button"; b.className="pl-mini"; b.onclick=()=>window.plantaToca(); el.insertBefore(b,el.firstChild); }
  const fl=flor(), flk=fl?fl.cor:"";
  if(b.dataset.arq!==arq||b.dataset.fo!==String(fo)||b.dataset.flor!==flk){ b.dataset.arq=arq; b.dataset.fo=String(fo); b.dataset.flor=flk;
    b.setAttribute("aria-label","Sua plantinha"+(nomeP()?", "+nomeP():"")+". Toque para a Brisa dizer em que fase você está.");
    b.innerHTML=foto(arq,"pl-pq","Sua plantinha")+(fo?`<span class="pl-minifolha" aria-hidden="true">${FOLHA_SVG("pl-mf")}</span>`:"")+(fl?FLOR_SVG(fl.cor,"pl-flor-p"):""); }
  confereBalao(); }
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
.pl-ouvir[hidden],.pl-denovo[hidden]{display:none!important}
/* 11/12 · Sala 33 (erro 2 dos blocos 2 a 5): enquanto a Brisa fala, o "Ouvir a Brisa de novo" fica invisível mas guarda o lugar dele, para o botão de baixo não fugir do dedo */
.pl-denovo[data-espera][hidden]:not([data-sem]){display:inline-flex!important;visibility:hidden}
.pl-andar{margin:6px 0 4px;text-align:center;font:800 22px/1.2 Manrope,system-ui,sans-serif;color:#f5c542}
.pl-ouvir-lin{display:flex;justify-content:center;margin:2px auto 12px}
.pl-denovo{font-size:18px!important;background:transparent!important;border:0!important;box-shadow:none!important;text-decoration:underline;text-underline-offset:4px;color:#f5e6b8!important}
.sr-brisa{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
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
/* 01/12 · Bloco 3: planta viva. Base parada (o vaso); por cima, a mesma foto só da terra para cima, balançando em volta da terra */
.pl-viva{position:relative;isolation:isolate}
.pl-viva img{display:block;width:100%;height:100%;object-fit:contain}
.pl-viva .pl-topo{position:absolute;inset:0;transform-origin:50% var(--em);will-change:transform;
  -webkit-mask-image:linear-gradient(to bottom,#000 calc(var(--em) - 8%),transparent calc(var(--em) + 1%));mask-image:linear-gradient(to bottom,#000 calc(var(--em) - 8%),transparent calc(var(--em) + 1%));
  animation:plVento 5.2s ease-in-out infinite}
.pl-pq.pl-viva .pl-topo{animation-duration:6s}
@keyframes plVento{0%,100%{transform:rotate(0deg) skewX(0deg)}20%{transform:rotate(1.1deg) skewX(-.8deg)}45%{transform:rotate(-.5deg) skewX(.5deg) scaleY(1.008)}70%{transform:rotate(.8deg) skewX(-.4deg)}85%{transform:rotate(-.9deg) skewX(.7deg)}}
/* enquanto a Brisa fala, o vento fica um pouco mais forte */
body.brisa-falando .pl-viva .pl-topo{animation-duration:2.6s}
/* festa: cresce com brilhos */
.pl-cresce{position:relative;display:block;width:min(52vw,200px);margin:0 auto}
.pl-cresce .pl-media{margin:0 auto}
.pl-cresce .pl-antes{position:absolute;inset:0;animation:plSome .9s ease-in .2s both}
.pl-cresce .pl-nova{display:block;transform-origin:50% 95%;animation:plCresce 1.1s cubic-bezier(.2,1.5,.4,1) .35s both}
@keyframes plSome{to{opacity:0;transform:scale(.92)}}
@keyframes plCresce{0%{opacity:0;transform:scale(.6)}60%{opacity:1}100%{opacity:1;transform:scale(1)}}
.pl-brilhos{position:absolute;left:50%;top:40%;width:0;height:0;pointer-events:none}
.pl-brilhos i{position:absolute;width:10px;height:10px;margin:-5px;border-radius:50%;background:#f5c542;box-shadow:0 0 10px #f5c542;opacity:0;animation:plBrilho 1.3s ease-out calc(.8s + var(--d)) both}
.pl-brilhos i:nth-child(even){background:#7fd38a;box-shadow:0 0 10px #7fd38a}
@keyframes plBrilho{0%{opacity:0;transform:rotate(var(--a)) translateY(0) scale(.4)}25%{opacity:1}100%{opacity:0;transform:rotate(var(--a)) translateY(-110px) scale(1)}}
@media (prefers-reduced-motion:reduce){ .pl-viva .pl-topo,.pl-cresce .pl-nova,.pl-cresce .pl-antes,.pl-brilhos i{animation:none!important} .pl-cresce .pl-antes,.pl-brilhos{display:none} }
/* 01/12 · Bloco 2: a plantinha fala pela Brisa */
.pl-fala{align-items:center}
.pl-falante{flex:none}.pl-falante .pl-pq{width:58px;height:58px;border-radius:14px}
.pl-duv{display:block;width:100%;box-sizing:border-box;min-height:96px;margin:0 0 12px;padding:12px 14px;border-radius:16px;border:1.5px solid rgba(169,179,209,.5);background:rgba(5,9,26,.6);color:#f4ecdc;font:600 18px/1.4 Manrope,system-ui,sans-serif;resize:vertical}
.pl-duv.pl-vazio{border-color:#f5c542}
.pl-duvidas .btn{text-align:left;justify-content:flex-start;font-size:18px!important}
.pl-pergunta{margin:0 0 10px;font:800 19px/1.3 Manrope,system-ui,sans-serif;color:#f5c542}
.pl-pensa{display:block;width:84px;height:84px;margin:8px auto 10px;background:url('${MANDALA}') center/contain no-repeat;animation:plGira 6s linear infinite}
.pl-pensa i{display:none}
@keyframes plGira{to{transform:rotate(360deg)}}@keyframes plPulsa{0%,100%{transform:scale(.94);opacity:.8}50%{transform:scale(1.04);opacity:1}}
@media (prefers-reduced-motion:reduce){ .pl-pensa{animation:plPulsa 2.6s ease-in-out infinite} }
/* 13/12 · Sala 33 (Bento): a espera da plantinha era 3 pontinhos; agora a mandala girando, igual às esperas da F6 e da F7 */
.pl-bloco{display:flex;flex-direction:column;align-items:center;gap:8px;width:100%}
.pl-topo{flex-direction:column;align-items:center}
.pl-planta{all:unset;box-sizing:border-box;cursor:pointer;position:relative;display:block;width:min(62vw,260px);min-height:64px;border-radius:28px}
.pl-planta:active{transform:translateY(2px)}
.pl-ft{display:block;position:relative;overflow:hidden;border-radius:24px}
.pl-ft img{display:block;width:100%;height:100%;object-fit:contain}
.pl-grande{width:100%;aspect-ratio:4/5;filter:drop-shadow(0 16px 36px rgba(245,197,66,.22))}
.pl-media{width:min(52vw,200px);aspect-ratio:4/5;margin:0 auto}
.pl-pq{width:64px;height:64px;flex:none;border-radius:14px}
img[src*="plantinha-traco"]{object-fit:contain!important;object-position:center bottom!important;border-radius:0!important;background:none!important;box-shadow:none!important}   /* 10/12 · Bloco 5: traço fino, fundo transparente, nada cortado */
html.letra2 #const .l2-pl:has(img[src*="plantinha-traco"]){width:44px;height:64px;border-radius:0}html.letra2 #const .l2-pl img[src*="plantinha-traco"]{width:100%;height:100%}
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
/* 04/12 · Bloco 1: plaquinha com o nome, florzinha e balãozinho */
.pl-planta{position:relative}
.pl-placa{position:absolute;left:50%;bottom:6%;transform:translateX(-50%);max-width:86%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
  padding:4px 14px;border-radius:10px;background:#f4ecdc;color:#0a1128;font:800 18px/1.25 Manrope,system-ui,sans-serif;box-shadow:0 3px 10px rgba(0,0,0,.35);pointer-events:none}
.pl-flor{display:inline-block;flex:none;filter:drop-shadow(0 2px 6px rgba(0,0,0,.4))}
.pl-flor-g{position:absolute;right:4%;top:6%;width:44px;height:44px;animation:plFlor 4s ease-in-out infinite}
.pl-flor-p{position:absolute;left:-8px;top:-8px;width:26px;height:26px}
.pl-flor-fim{width:64px;height:64px;animation:plNasce 1.2s cubic-bezier(.2,1.5,.4,1) both}
@keyframes plFlor{0%,100%{transform:rotate(0)}50%{transform:rotate(8deg)}}
@keyframes plNasce{0%{transform:scale(0) rotate(-40deg);opacity:0}100%{transform:scale(1) rotate(0);opacity:1}}
.pl-florfim{display:flex;gap:14px;align-items:center;max-width:460px;margin:6px auto 16px;padding:14px 16px;border-radius:20px;background:rgba(92,207,138,.10);border:1.5px solid rgba(92,207,138,.45);text-align:left}
.pl-florfim p{margin:0;font:600 18px/1.4 Manrope,system-ui,sans-serif;color:#f4ecdc}.pl-florfim b{display:block;color:#f5c542;font-size:19px;margin-bottom:2px}
.pl-balao{position:fixed;z-index:9500;max-width:min(320px,calc(100vw - 16px));padding:12px 16px;border-radius:18px;background:#f4ecdc;color:#0a1128;
  font:800 19px/1.3 Manrope,system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.45);cursor:pointer;animation:plBalao .45s cubic-bezier(.2,1.4,.4,1) both}
.pl-balao-cima::before{content:"";position:absolute;left:var(--bico,24px);top:-9px;border:10px solid transparent;border-top:0;border-bottom-color:#f4ecdc}
.pl-balao-meio{left:50%;top:18px;transform:translateX(-50%)}
.pl-balao-sai{opacity:0;transition:opacity .4s}
@keyframes plBalao{0%{opacity:0;scale:.6}100%{opacity:1;scale:1}}
.pl-pula{animation:plPula .8s ease-out}
@keyframes plPula{0%,100%{transform:translateY(0)}30%{transform:translateY(-8px) scale(1.06)}60%{transform:translateY(0)}}
@media (prefers-reduced-motion:reduce){.pl-flor-g,.pl-flor-fim,.pl-balao,.pl-pula{animation:none!important}}
.pl-folhinha{display:flex;align-items:center;gap:12px;justify-content:center;margin:10px auto 2px;max-width:440px;font-size:18px;font-weight:700;color:#d7f5df}
`; document.head.appendChild(css);
})();
