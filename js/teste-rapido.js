/* 7entidos · Sala 33, Bloco 2 · teste rápido de 30 segundos da página inicial ("Qual sentido vai te fazer bem?").
   - Abre por cima da página quando a pessoa toca em "Começar grátis em 30 s" (qualquer botão com data-abre-teste).
   - 3 perguntas, as mesmas do teste que estava na página /novo.
   - Quando termina, vai DIRETO para a Fase 1, sem tela no meio:
       Android → Google Play (com a mesma etiqueta UTM da página inicial);
       iPhone e computador → o app pelo site (/app/?inicio=site), que já abre na Fase 1.
   - As respostas ficam só neste aparelho. Nada vai para servidor. */
(function(){
  "use strict";
  var PLAY="https://7entidos.com.br/baixar?utm_source=site&utm_medium=botao&utm_campaign=app";
  /* raiz do site a partir do endereço deste arquivo (funciona no site e na prévia) */
  var me=document.currentScript&&document.currentScript.src||"";
  var RAIZ=me?me.replace(/js\/teste-rapido\.js.*$/,""):"/";
  var APP=RAIZ+"app/?inicio=site";
  var PERGUNTAS=[
    {t:"O que mais te acalma?",o:[["O mar","visao"],["Uma música","audicao"],["Um abraço","tato"],["Cheiro de café","olfato"]]},
    {t:"O que te dá mais energia?",o:[["Uma comida gostosa","paladar"],["Dançar","equilibrio"],["Alongar o corpo","corpo"],["Sol da manhã","visao"]]},
    {t:"Qual momento você queria repetir hoje?",o:[["Ouvir a chuva","audicao"],["Banho quente","tato"],["Cheiro de bolo no forno","olfato"],["Balançar na rede","equilibrio"]]}
  ];
  var S={
    visao:{cor:"#f5c542",micro:"O olhar mexe com você."},
    audicao:{cor:"#4aa8ff",micro:"O som mexe com você."},
    tato:{cor:"#ff8a3d",micro:"O toque mexe com você."},
    olfato:{cor:"#5ccf8a",micro:"Os cheiros mexem com você."},
    paladar:{cor:"#ff5a6e",micro:"Os sabores mexem com você."},
    equilibrio:{cor:"#b48cff",micro:"O movimento mexe com você."},
    corpo:{cor:"#3fd6d0",micro:"O seu corpo fala alto."}
  };
  var ua=navigator.userAgent, android=/Android/i.test(ua);
  var menos=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  function ev(n,p){try{if(window.gtag)window.gtag("event",n,p||{});}catch(e){}}
  function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
  function ic(k,cor,t){return window.ICONE7?window.ICONE7(k,cor,t):"";}

  var css=
  '.tr{position:fixed;inset:0;z-index:60;background:rgba(6,10,26,.94);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);display:flex;align-items:flex-start;justify-content:center;overflow-y:auto;padding:calc(16px + env(safe-area-inset-top)) 16px 24px}'+
  '.tr *{box-sizing:border-box}'+
  '.tr-cx{width:min(560px,100%);margin:auto 0;color:#F3EEE3;font:400 18px/1.45 Manrope,system-ui,sans-serif}'+
  '.tr-topo{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:10px}'+
  '.tr-num{font:400 18px "Space Mono",monospace;color:#F5C542}'+
  '.tr-fecha{all:unset;cursor:pointer;min-width:56px;min-height:56px;display:inline-flex;align-items:center;justify-content:center;border-radius:50%;border:1.5px solid rgba(243,238,227,.4);font-size:28px;line-height:1;color:#F3EEE3}'+
  '.tr-fecha:focus-visible,.tr-op:focus-visible,.tr-voltar:focus-visible{outline:3px solid #F5C542;outline-offset:2px}'+
  '.tr-tit{font:600 20px Fraunces,Georgia,serif;color:#F5C542;margin:0 0 4px}'+
  '.tr-perg{font:600 clamp(26px,6vw,32px)/1.15 Fraunces,Georgia,serif;margin:0 0 18px;color:#F3EEE3}'+
  '.tr-grade{display:grid;grid-template-columns:1fr 1fr;gap:12px}'+
  '.tr-op{all:unset;box-sizing:border-box;cursor:pointer;min-height:132px;padding:16px 10px;border-radius:18px;background:#111B3D;border:2px solid rgba(169,179,209,.35);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;color:#F3EEE3;font:700 18px/1.25 Manrope,system-ui,sans-serif;transition:transform .15s,border-color .15s,background .15s}'+
  '.tr-op.sel{border-color:var(--c);background:#1b2550;transform:scale(.97)}'+
  '.tr-barra{display:flex;gap:6px;margin:0 0 18px}.tr-barra i{flex:1;height:6px;border-radius:3px;background:rgba(169,179,209,.25)}.tr-barra i.on{background:#F5C542}'+
  '.tr-voltar{all:unset;cursor:pointer;min-height:56px;padding:0 6px;color:#F3EEE3;text-decoration:underline;font-size:18px;display:inline-flex;align-items:center}'+
  '.tr-priv{color:#C9D0E6;font-size:18px;margin:16px 0 0}.tr-priv a{color:#F5C542}'+
  '.tr-micro{min-height:320px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;text-align:center}'+
  '.tr-micro p{font:600 26px/1.2 Fraunces,Georgia,serif;margin:0;max-width:18ch}'+
  '@media (max-width:380px){.tr-op{min-height:118px;font-size:18px}}';

  var caixa=null, fundo=null, r=[], trava=false, ultimoFoco=null;

  function abre(origem){
    ultimoFoco=document.activeElement;
    ev("comecar_gratis_clique");
    if(!document.getElementById("tr-css")){var st=document.createElement("style");st.id="tr-css";st.textContent=css;document.head.appendChild(st);}
    fundo=document.createElement("div"); fundo.className="tr"; fundo.setAttribute("role","dialog"); fundo.setAttribute("aria-modal","true"); fundo.setAttribute("aria-labelledby","tr-tit");
    fundo.innerHTML='<div class="tr-cx"><div class="tr-topo"><p class="tr-tit" id="tr-tit">Qual sentido vai te fazer bem?</p>'+
      '<button type="button" class="tr-fecha" id="tr-fecha" aria-label="Fechar o teste">×</button></div><div id="tr-caixa" aria-live="polite"></div></div>';
    document.body.appendChild(fundo); document.documentElement.style.overflow="hidden";
    caixa=document.getElementById("tr-caixa");
    document.getElementById("tr-fecha").addEventListener("click",fecha);
    document.addEventListener("keydown",esc1);
    r=[]; trava=false; pergunta(0);
  }
  function esc1(e){if(e.key==="Escape")fecha();}
  function fecha(){
    if(fundo)fundo.remove(); fundo=null; document.documentElement.style.overflow="";
    document.removeEventListener("keydown",esc1);
    if(ultimoFoco&&ultimoFoco.focus)ultimoFoco.focus();
  }

  function pergunta(q){
    var P=PERGUNTAS[q];
    caixa.innerHTML='<div class="tr-topo"><span class="tr-num">Pergunta '+(q+1)+' de 3</span>'+
      (q>0?'<button type="button" class="tr-voltar" id="tr-volta">‹ Voltar</button>':'')+'</div>'+
      '<div class="tr-barra" aria-hidden="true">'+[0,1,2].map(function(i){return '<i class="'+(i<=q?"on":"")+'"></i>';}).join("")+'</div>'+
      '<h2 class="tr-perg" tabindex="-1" id="tr-perg">'+esc(P.t)+'</h2>'+
      '<div class="tr-grade" role="group" aria-label="'+esc(P.t)+'">'+
      P.o.map(function(o,i){return '<button type="button" class="tr-op" data-i="'+i+'" style="--c:'+S[o[1]].cor+'">'+ic(o[1],S[o[1]].cor,36)+'<span>'+esc(o[0])+'</span></button>';}).join("")+
      '</div><p class="tr-priv">Respostas anônimas. No fim, você entra direto na Fase 1 do app. Ao responder, você concorda com a nossa <a href="'+RAIZ+'privacidade.html" target="_blank" rel="noopener">Política de Privacidade</a>.</p>';
    caixa.querySelectorAll(".tr-op").forEach(function(b){b.addEventListener("click",function(){escolhe(q,+b.dataset.i,b);});});
    var v=document.getElementById("tr-volta"); if(v)v.addEventListener("click",function(){r=r.slice(0,q-1);pergunta(q-1);});
    var h=document.getElementById("tr-perg"); if(h)h.focus({preventScroll:true});
  }
  function escolhe(q,i,b){
    if(trava)return; trava=true;
    b.classList.add("sel");
    r=r.slice(0,q); r[q]=i;
    var k=PERGUNTAS[q].o[i][1];
    setTimeout(function(){
      if(q<2){
        caixa.innerHTML='<div class="tr-micro">'+ic(k,S[k].cor,52)+'<p>'+esc(S[k].micro)+'</p></div>';
        setTimeout(function(){trava=false;pergunta(q+1);},menos?400:900);
      } else termina();
    },250);
  }
  function termina(){
    /* guarda só neste aparelho (o app pode ler depois); nada vai para servidor */
    try{localStorage.setItem("7e_teste_site",JSON.stringify({r:r.map(function(i,q){return PERGUNTAS[q].o[i][1];}),quando:new Date().toISOString()}));}catch(e){}
    ev("teste_30s_terminou",{transport_type:"beacon"});
    /* 21/12 · trava da idade: leva o público escolhido (Luzia, Duda ou Yara) para a loja e para o app */
    var pub=""; try{pub=localStorage.getItem("7e_publico")||"";}catch(e){}
    var ok=/^(luzia|duda|yara)$/.test(pub);
    if(android) location.href=ok?PLAY.replace("utm_campaign=app","utm_campaign=app_"+pub):PLAY;
    else location.href=(ok&&pub!=="yara")?APP+"&amb="+pub:APP;
  }

  document.addEventListener("click",function(e){
    var a=e.target.closest&&e.target.closest("[data-abre-teste]"); if(!a)return;
    e.preventDefault(); abre(a.getAttribute("data-abre-teste"));
  });
  /* link direto: 7entidos.com.br/#teste abre o teste */
  if(location.hash==="#teste") setTimeout(function(){abre("link");},300);
})();
