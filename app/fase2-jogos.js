/* =====================================================================
   7entidos · FASE 2 · OS 6 JOGOS DA PAOLA (06/12) · SÓ NA PRÉVIA
   Escolha da psicóloga Paola (Sala da Paola 2, Missão D):
     TATO  : 1) Texturas  2) Bolhinhas (tipo pop-it)  3) Dedo devagar
     VISÃO : 4) Mandala com um pedaço faltando  5) Bichos escondidos  6) O que você viu primeiro? (vaso ou rostos)
   Regras: até 1 minuto cada · tocar para responder · sem tempo na tela e sem pressão ·
           foto realista ou desenho limpo · nenhum texto promete vibração · uma tarefa por tela ·
           letra de 18 px ou mais · botões de 56 px ou mais · "Ouvir a Brisa" em cada tela.
   Cada jogo é uma tela. O "Pular" do canto pula só o jogo da tela (não os 3).
   Respostas ficam em resp.f2j[<jogo>] = { r, ms, toques, erros, fim } (fim: terminou · parou · pulou · nenhuma).
   A ficha (gaveta "Jeito de jogar" e Os "nãos") entra no Bloco 2.
   ===================================================================== */
(function(){
if(typeof PREVIA==="undefined" || !PREVIA) return;

/* 10/12 · Vicente 2.2 (Bloco C): só jogos que aprendem algo dela, 1 por sentido + 1 calmo opcional.
   Saem a mandala com pedaço faltando, os bichos escondidos e o dedo devagar (não ensinavam nada sobre ela).
   Tato: Texturas (qual dá vontade de pegar) + Bolhinhas só se ela quiser. Visão: "O que você viu primeiro?". */
const SEQ = {
  tato:  (typeof NOITE_ACENDE!=="undefined"&&NOITE_ACENDE) ? [["texturas","Texturas"]] : [["texturas","Texturas"],["bolhinhas","Bolhinhas"]],   /* 11/12 · encurtar F2: sem bolhinhas na Noite */
  visao: [["vaso","O que você viu primeiro?"],["escondido","Quem está escondido?"]]   /* 14/12 · Daniel 12h26: + 'Quem está escondido?' */
};
const NOME_SENT = {tato:"Tato", visao:"Visão"};
/* nomes que aparecem no resumo da Fase 2 */
try{ const t=SENT.find(x=>x.id==="tato"), v=SENT.find(x=>x.id==="visao");
  t.jogo="Jogos do tato"; t.missao="Texturas e, se quiser, bolhinhas.";
  v.jogo="Jogo do olhar"; v.missao="O que você viu primeiro?"; }catch(e){}

const dados = () => resp.f2j || (resp.f2j = {});
/* 21/12 · Vera (Sala 33, item 3): o mapa "Seus 7 sentidos" marcava ✓ em sentido com os jogos pulados (Visão) e "pulado" em sentido jogado (Tato).
   Agora a situação de Tato e Visão vem do que ela fez em cada jogo: algum jogo feito = "feito"; todos pulados = "pulado"; nenhum = null (vale o de antes). */
window.F2J_SIT = function(id){ try{ const L=SEQ[id]; if(!L) return null; const d=dados(); let viu=0, fez=0;
  L.forEach(x=>{ const v=d[x[0]]; if(v){ viu++; if(v.fim!=="pulou") fez++; } });
  return fez ? "feito" : viu ? "pulado" : null; }catch(e){ return null; } };
const guarda = (k,o) => { dados()[k] = Object.assign({quando:new Date().toISOString()}, o); try{ salvaLocal(); }catch(e){} };
const IMGF = (typeof NO_SITE!=="undefined"&&NO_SITE) ? "/app/fotos-canva/" : "fotos-canva/";

const css = document.createElement("style");
css.textContent = `
.f2j-tag{font-size:18px;font-weight:700;color:var(--c,#f5c542);margin:0 0 4px}
.f2j-pts{display:flex;gap:8px;justify-content:center;margin:0 0 10px}.f2j-pts i{width:12px;height:12px;border-radius:50%;background:rgba(244,236,220,.25)}.f2j-pts i.on{background:var(--c,#f5c542)}
.f2j-ouvir{margin:2px auto 14px}
.f2j-ouvir .btn{min-height:56px;font-size:19px;padding:0 22px}
.f2j-res{min-height:30px;font-size:20px;font-weight:700;margin:12px 0 6px;color:var(--creme)}
.f2j-acoes{display:grid;gap:12px;max-width:420px;margin:14px auto 0}
.f2j-esc{position:relative;width:min(100%,340px);aspect-ratio:1;margin:10px auto 0;border-radius:16px;overflow:hidden;background:#000;cursor:pointer;touch-action:manipulation;box-shadow:0 14px 32px rgba(0,0,0,.45)}
.f2j-esc canvas{display:block;width:100%;height:100%}
.f2j-esc .f2j-escvai{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);width:auto;max-width:90%;min-height:56px;padding:0 22px;white-space:nowrap}
.f2j-escbar{height:8px;max-width:340px;margin:12px auto 0;border-radius:9px;background:rgba(255,255,255,.14);overflow:hidden}.f2j-escbar i{display:block;height:100%;width:0;background:#F5C542}
.f2j-escq{max-width:420px;margin:14px auto 0;background:#F4ECDC;color:#0A1128;border-radius:18px;padding:14px}
.f2j-escq h3{margin:0 0 10px;font-size:21px;line-height:1.25;color:#0A1128!important;text-shadow:none!important}
.f2j-escops{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.f2j-escops .f2j-escop{all:unset;cursor:pointer;box-sizing:border-box;min-height:56px;width:100%;border-radius:14px;background:#fff;color:#0A1128;font:700 18px 'Nunito Sans',system-ui,sans-serif;display:flex;align-items:center;justify-content:center;text-align:center;box-shadow:inset 0 0 0 1.5px rgba(10,17,40,.3)}
.f2j-escops .f2j-escop:focus-visible{outline:3px solid #F5C542;outline-offset:2px}
.f2j-escops .f2j-escop.certo{background:#2f9e63;color:#fff}.f2j-escops .f2j-escop.errado{background:#c8452f;color:#fff}
.f2j-acoes .btn{width:100%;box-sizing:border-box;min-height:58px}
/* 14/12 · Sala 33 (Vera 16h39): no 'Quem está escondido?' o 'Pular este jogo' fixo no pé cobria Pinguim e Urso. Quando a pergunta aparece, ele sai (um toque em qualquer bicho já segue) */
html body.emjogo:has(.f2j-escq:not([style*="none"])) #pularbtn{display:none!important}
/* texturas */
.f2j-tex{display:grid;grid-template-columns:1fr 1fr;gap:12px;max-width:440px;margin:0 auto}
.f2j-tex button{all:unset;cursor:pointer;position:relative;border-radius:20px;overflow:hidden;aspect-ratio:1;border:3px solid transparent;box-shadow:0 14px 30px -14px rgba(0,0,0,.8)}
.f2j-tex img{width:100%;height:100%;object-fit:cover;display:block}
.f2j-tex span{position:absolute;left:0;right:0;bottom:0;padding:22px 10px 10px;font-weight:800;font-size:19px;text-align:left;background:linear-gradient(transparent,rgba(5,8,22,.92));color:#fff}
.f2j-tex button.sel{border-color:var(--c);box-shadow:0 0 0 4px var(--c)}
.f2j-tex button:focus-visible{outline:3px solid #fff;outline-offset:2px}
/* bolhinhas */
.f2j-pop{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;max-width:360px;margin:6px auto 0}
.f2j-pop button{all:unset;cursor:pointer;aspect-ratio:1;border-radius:50%;min-width:56px;
 background:radial-gradient(circle at 34% 30%,rgba(255,255,255,.75),rgba(255,255,255,0) 34%),radial-gradient(circle at 50% 60%,var(--c),color-mix(in srgb,var(--c) 60%,#3a0f25));
 box-shadow:inset 0 -6px 10px rgba(0,0,0,.25),0 8px 16px -8px rgba(0,0,0,.7);transition:transform .15s,filter .2s}
.f2j-pop button.p{transform:scale(.82);filter:saturate(.35) brightness(.7);box-shadow:inset 0 6px 12px rgba(0,0,0,.45)}
.f2j-conta{font-size:19px;color:var(--creme);margin:4px 0 8px}
/* dedo devagar */
.f2j-trilha{position:relative;height:92px;max-width:460px;margin:26px auto 8px;border-radius:46px;background:rgba(32,48,100,.55);border:2px solid rgba(244,236,220,.2);touch-action:none;overflow:hidden}
.f2j-trilha .luz{position:absolute;left:0;top:0;bottom:0;width:0;background:linear-gradient(90deg,color-mix(in srgb,var(--c) 25%,transparent),color-mix(in srgb,var(--c) 70%,transparent))}
.f2j-trilha .bola{position:absolute;top:10px;left:10px;width:72px;height:72px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,var(--c) 55%);box-shadow:0 0 26px var(--c);transition:opacity .3s,box-shadow .3s}
.f2j-trilha .bola.rapida{opacity:.55;box-shadow:0 0 6px var(--c)}
.f2j-trilha .chega{position:absolute;right:22px;top:50%;width:28px;height:28px;margin-top:-14px;border-radius:50%;border:3px dashed rgba(244,236,220,.6)}
/* mandala */
.f2j-mand{width:min(300px,76vw);display:block;margin:0 auto}
.f2j-pecas{display:flex;gap:14px;justify-content:center;margin:10px 0 0}
.f2j-pecas button{all:unset;cursor:pointer;width:88px;height:88px;border-radius:20px;background:rgba(32,48,100,.55);border:2px solid rgba(244,236,220,.25);display:grid;place-items:center}
.f2j-pecas button svg{width:64px;height:64px}
.f2j-pecas button.sel{border-color:#f5c542;box-shadow:0 0 0 3px #f5c542}
.f2j-pecas button.nao{opacity:.45}
/* 2.1 · o seu sabor / cheiro / som */
.f2j-seu{width:min(300px,78vw);aspect-ratio:4/3;margin:8px auto 12px;border-radius:18px;overflow:hidden;box-shadow:0 10px 30px -14px rgba(0,0,0,.6)}
.f2j-seu img{width:100%;height:100%;object-fit:cover;display:block}
/* bichos */
.f2j-cena{width:100%;max-width:440px;display:block;margin:0 auto;border-radius:20px;touch-action:manipulation}
.f2j-cena .bicho.achou .contorno{stroke:#f5c542;stroke-width:4}
.f2j-cena .bicho.achou{filter:drop-shadow(0 0 6px #f5c542)}
/* 10/12 · Vicente 2.5: o título do jogo nunca fica embaixo da faixa escura de cima (ela é fixa e alta no celular) */
#palco:has(.cena .jtit){padding-top:calc(var(--topo-h,258px) + 16px)!important;place-items:start center}
/* vaso */
.f2j-vaso{width:min(280px,70vw);display:block;margin:0 auto;border-radius:16px}
`;
document.head.appendChild(css);

/* 10/12 · Vicente 2.5: mede a altura da faixa escura de cima (muda com a letra e com a barra da prévia).
   10/12 · vão do Bento: mede a partir do começo do palco, senão a barra da prévia era contada duas vezes (sobrava um vão de ~80 px) */
function medeTopo(){ try{ const t=document.querySelector(".topo"); if(!t) return; const p=document.getElementById("palco"), base=p?p.getBoundingClientRect().top:0; const h=Math.ceil(t.getBoundingClientRect().bottom-Math.max(0,base)); if(h>60) document.documentElement.style.setProperty("--topo-h",h+"px"); }catch(e){} }
medeTopo(); addEventListener("resize",medeTopo); addEventListener("load",medeTopo);
try{ const t=document.querySelector(".topo"); if(t && window.ResizeObserver) new ResizeObserver(medeTopo).observe(t); }catch(e){}

/* ---------- moldura comum de cada tela ---------- */
/* 14/12 · Sala 33 (Vera 16h39): o topo diz '0 de 7 jogos' (a fase inteira) e aqui dizia 'jogo 1 de 2' (só o sentido): parecia erro.
   Fica só o nome do sentido; as bolinhas logo abaixo já mostram em qual jogo do sentido ela está. */
function topo(s,k,dica){ const L=SEQ[s.id], nome=L[k][1];
  return `<p class="f2j-tag" style="--c:${s.cor}">${NOME_SENT[s.id]}</p>
    <div class="f2j-pts" style="--c:${s.cor}">${L.map((_,q)=>`<i class="${q<=k?"on":""}"></i>`).join("")}</div>
    <h2 class="jtit">${esc(nome)}</h2><p class="dica curta">${esc(dica)}</p>
    ${window.BRISA_SEM_ROBO?"":`<div class="f2j-ouvir"><button class="btn sec" type="button" data-t="${esc(dica)}" onclick="brisaFala(this.dataset.t,this)">▶ Ouvir a Brisa</button></div>`}`; }

/* 10/12 · regra de ouro 3 (Sala 33): o fim de um sentido diz qual vem depois ("A seguir: Olfato."), não só "o próximo sentido" */
function proximo(s){ try{ const i=SENT.indexOf(s), o=ORDEM_JOGOS, k=o.indexOf(i);
  if(k>=0 && k<o.length-1) return "A seguir: "+SENT[o[k+1]].s+"."; if(k===o.length-1) return "Esse foi o último jogo da Fase 2."; }catch(e){}
  return "Vamos para o próximo sentido."; }
/* roda os 3 jogos de um sentido, um por tela */
function sequencia(s,fim,JS){
  let k=0;
  const vai=()=>{ if(!aindaNoJogo(s)) return;
    if(k>=JS.length) return fecha();
    const meu=k, chave=SEQ[s.id][meu][0];
    /* "Pular" do canto: pula só este jogo */
    window.PULA_SUB=()=>{ try{ window.brisaPara&&brisaPara(); }catch(e){} if(!dados()[chave]) guarda(chave,{fim:"pulou"}); k=meu+1; vai(); };
    window.VOLTA_SUB = meu>0 ? ()=>{ k=meu-1; vai(); } : null;
    JS[meu](s,meu,()=>{ if(k!==meu) return; window.PULA_SUB=null; k=meu+1; setTimeout(vai,900); }); };
  const fecha=()=>{ window.PULA_SUB=null; window.VOLTA_SUB=null;
    mostra(`<p class="f2j-tag" style="--c:${s.cor}">${NOME_SENT[s.id]}</p><h2 class="jtit">Pronto: ${s.id==="tato"?"os jogos do tato":"os jogos do olhar"}.</h2><p class="dica curta">${esc(proximo(s))}</p>`, ()=>{ try{ avisoFim(); }catch(e){} fim(1600); }); };
  vai(); }

/* ======================= TATO ======================= */
/* 1 · Texturas: 4 fotos realistas de perto; toca na que dá mais vontade de pegar */
const TEXTURAS = [
  ["aspero","Áspero","areia", (typeof IMG!=="undefined"?IMG:"")+"tato-1.jpg"],
  ["macio","Macio","cobertor", (typeof IMG!=="undefined"?IMG:"")+"tato-2.jpg"],
  ["liso","Liso","lençol", IMGF+"pele-lencol-limpo.png"],
  ["felpudo","Felpudo","pelo de bicho", IMGF+"pele-pelo-do-cachorro-ou-gato.png"]];
function jTexturas(s,k,pronto){ const t0=Date.now(); let toques=0, foi=false;
  mostra(topo(s,k,"Qual dessas dá mais vontade de tocar? Toque nela.")+
    `<div class="f2j-tex" style="--c:${s.cor}">${TEXTURAS.map(([id,nome,de,src],i)=>`<button type="button" data-i="${i}" aria-label="${nome}, ${de}"><img src="${src}" alt=""><span>${nome} · ${de}</span></button>`).join("")}</div>
    <div class="f2j-acoes"><button class="btn sec" type="button" id="nenhuma">Nenhuma dessas</button></div><div class="f2j-res" id="res" aria-live="polite"></div>`, c=>{
    c.querySelectorAll(".f2j-tex button").forEach(b=>b.onclick=()=>{ toques++; if(foi) return; foi=true; somJogo(); b.classList.add("sel");
      const x=TEXTURAS[+b.dataset.i]; guarda("texturas",{r:x[0], rotulo:x[1]+" · "+x[2], ms:Date.now()-t0, toques, fim:"terminou"});
      c.querySelector("#res").textContent=PREVIA?"":"Você escolheu: "+x[1].toLowerCase()+"."; pronto(); });
    c.querySelector("#nenhuma").onclick=()=>{ if(foi) return; foi=true; click(); guarda("texturas",{r:null, ms:Date.now()-t0, toques, fim:"nenhuma"});
      c.querySelector("#res").textContent=PREVIA?"Tudo bem.":"Tudo bem. Fica anotado."; pronto(); }; }); }

/* 2 · Bolhinhas (tipo pop-it): 16 bolhas, sem tempo; pode parar quando quiser */
function jBolhinhas(s,k,pronto){ const N=16, t0=Date.now(); let toques=0, rodadas=1, foi=false;
  mostra(topo(s,k,"Estoure as bolhinhas, no seu ritmo. Pode parar quando quiser.")+
    `<p class="f2j-conta" id="conta">${N} bolhinhas</p><div class="f2j-pop" style="--c:${s.cor}">${Array.from({length:N},(_,i)=>`<button type="button" aria-label="bolhinha ${i+1}"></button>`).join("")}</div>
    <div class="f2j-acoes"><button class="btn sec" type="button" id="ja">Já deu</button></div><div class="f2j-res" id="res" aria-live="polite"></div>`, c=>{
    const bs=[...c.querySelectorAll(".f2j-pop button")], conta=c.querySelector("#conta"), res=c.querySelector("#res");
    const acaba=(como)=>{ if(foi) return; foi=true; guarda("bolhinhas",{r:como==="terminou"?"estourou todas":"parou antes", ms:Date.now()-t0, toques, rodadas, estouradas:bs.filter(b=>b.classList.contains("p")).length+(rodadas-1)*N, fim:como}); pronto(); };
    bs.forEach(b=>b.onclick=()=>{ if(foi||b.classList.contains("p")) return; toques++; b.classList.add("p"); try{ tom(520+Math.random()*260,.12); }catch(e){}
      const falta=bs.filter(x=>!x.classList.contains("p")).length; conta.textContent=falta?falta+(falta===1?" bolhinha":" bolhinhas"):"Todas estouradas!";
      if(!falta){ res.innerHTML="";
        const a=c.querySelector(".f2j-acoes"); a.innerHTML=`<button class="btn" type="button" id="denovo">Estourar de novo</button><button class="btn sec" type="button" id="segue">Seguir</button>`;
        a.querySelector("#denovo").onclick=()=>{ click(); rodadas++; bs.forEach(x=>x.classList.remove("p")); conta.textContent=N+" bolhinhas"; a.innerHTML=`<button class="btn sec" type="button" id="ja">Já deu</button>`; a.querySelector("#ja").onclick=()=>{ click(); acaba("parou"); }; };
        a.querySelector("#segue").onclick=()=>{ click(); acaba("terminou"); }; } });
    c.querySelector("#ja").onclick=()=>{ click(); acaba("parou"); }; }); }

/* 3 · Dedo devagar: arrastar a bolinha até o fim, bem devagar; se correr, a luz fica fraca (sem bronca) */
function jDedo(s,k,pronto){ const t0=Date.now(); let foi=false, rapidos=0, toques=0;
  mostra(topo(s,k,"Encoste na bolinha e leve até o fim, bem devagar.")+
    `<div class="f2j-trilha" id="tr" style="--c:${s.cor}"><span class="luz" id="luz"></span><span class="chega"></span><span class="bola" id="bola" role="slider" aria-label="bolinha" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"></span></div>
    <div class="f2j-res" id="res" aria-live="polite"></div>`, c=>{
    const tr=c.querySelector("#tr"), bola=c.querySelector("#bola"), luz=c.querySelector("#luz"), res=c.querySelector("#res");
    let on=false, x=10, ux=0, ut=0, aviso=0;
    const max=()=>tr.clientWidth-82;
    const poe=v=>{ x=Math.max(10,Math.min(max(),v)); bola.style.left=x+"px"; luz.style.width=(x+46)+"px"; bola.setAttribute("aria-valuenow",Math.round((x-10)/(max()-10)*100)); };
    tr.addEventListener("pointerdown",e=>{ if(foi) return; on=true; toques++; ux=e.clientX; ut=performance.now(); try{ tr.setPointerCapture(e.pointerId); }catch(_){} somPronto().catch(()=>{}); });
    tr.addEventListener("pointermove",e=>{ if(!on||foi) return; const agora=performance.now(), dx=e.clientX-ux, dt=Math.max(1,agora-ut); ux=e.clientX; ut=agora;
      if(dx<=0) return; const vel=dx/dt;   /* px por ms */
      if(vel>.35){ if(!bola.classList.contains("rapida")){ rapidos++; } bola.classList.add("rapida"); if(agora-aviso>1500){ aviso=agora; res.textContent="Mais devagar…"; } }
      else { bola.classList.remove("rapida"); if(res.textContent==="Mais devagar…"&&agora-aviso>900) res.textContent=""; }
      poe(x+dx);
      if(x>=max()-2){ foi=true; on=false; const ms=Date.now()-t0; bola.classList.remove("rapida"); try{ avisoFim(); }catch(_){}
        res.textContent = rapidos ? "Chegou! Você foi do seu jeito." : "Chegou, bem devagar. Que calma!";
        guarda("dedo",{r:rapidos?"correu em algum trecho":"foi devagar o tempo todo", ms, toques, erros:rapidos, fim:"terminou"}); pronto(); } });
    const solta=()=>{ on=false; }; tr.addEventListener("pointerup",solta); tr.addEventListener("pointercancel",solta);
    poe(10); }); }

/* ======================= VISÃO ======================= */
/* 4 · Mandala com um pedaço faltando: 7 pétalas nas cores dos 7 sentidos; falta uma. 2 rodadas. */
const CORES = SENT.map(x=>x.cor);
function petala(cx,cy,ang,cor,extra){ const r=ang*Math.PI/180, d=58, px=cx+Math.cos(r)*d, py=cy+Math.sin(r)*d;
  return `<ellipse cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" rx="40" ry="24" transform="rotate(${ang} ${px.toFixed(1)} ${py.toFixed(1)})" fill="${cor}" ${extra||""}/>`; }
function jMandala(s,k,pronto){ const t0=Date.now(); let rodada=0, toques=0, erros=0; const certas=[];
  const fora=["#e8e8e8","#6b7280","#c2410c","#0e7490"];   /* cores que NÃO estão na mandala */
  const umaRodada=()=>{ const falta=Math.floor(Math.random()*7), cor=CORES[falta];
    const outras=CORES.filter((_,i)=>i!==falta).sort(()=>Math.random()-.5).slice(0,2);   /* 2 cores que já estão na mandala */
    const ops=[cor].concat(outras).sort(()=>Math.random()-.5);
    let svg=`<svg class="f2j-mand" viewBox="0 0 240 240" role="img" aria-label="mandala com um pedaço faltando">`;
    CORES.forEach((c2,i)=>{ const a=-90+i*360/7; svg+= i===falta ? petala(120,120,a,"none",`stroke="#f4ecdc" stroke-width="3" stroke-dasharray="7 6" id="buraco"`) : petala(120,120,a,c2,`opacity=".95"`); });
    svg+=`<circle cx="120" cy="120" r="30" fill="#0a1128" stroke="#f5c542" stroke-width="3"/><text x="120" y="130" text-anchor="middle" font-size="28" font-weight="800" fill="#f5c542" font-family="Fraunces,serif">7</text></svg>`;
    mostra(topo(s,k,rodada===0?"Falta um pedaço na mandala. Qual peça completa?":"Mais uma. Qual peça completa agora?")+svg+
      `<div class="f2j-pecas">${ops.map((c2,i)=>`<button type="button" data-c="${c2}" aria-label="peça ${i+1}"><svg viewBox="0 0 64 64"><ellipse cx="32" cy="32" rx="28" ry="17" fill="${c2}"/></svg></button>`).join("")}</div><div class="f2j-res" id="res" aria-live="polite"></div>`, c=>{
      const res=c.querySelector("#res"); let feito=false, tent=0;
      c.querySelectorAll(".f2j-pecas button").forEach(b=>b.onclick=()=>{ if(feito||b.classList.contains("nao")) return; toques++; tent++; somJogo();
        if(b.dataset.c===cor){ feito=true; b.classList.add("sel"); const h=c.querySelector("#buraco"); if(h){ h.setAttribute("fill",cor); h.setAttribute("stroke","none"); }
          certas.push(tent===1); res.textContent= tent===1 ? "Isso! Completou." : "Isso! Agora a mandala está inteira.";
          rodada++; setTimeout(()=>{ if(!aindaNoJogo(s)) return; if(rodada<2) umaRodada(); else { guarda("mandala",{r:certas.filter(Boolean).length+" de 2 de primeira", ms:Date.now()-t0, toques, erros, fim:"terminou"}); pronto(); } },1300); }
        else { erros++; b.classList.add("nao"); res.textContent="Essa cor já está na mandala. Olhe a que falta."; } }); }); };
  umaRodada(); }

/* 5 · Bichos escondidos: desenho limpo de folhagem com 3 bichos da mesma cor (gato, passarinho, borboleta) */
function rnd(n){ let x=n*9301+49297; return ()=>{ x=(x*9301+49297)%233280; return x/233280; }; }
function cenaBichos(){ const r=rnd(7), F=["#2f6b3f","#3f7f4d","#4f9159","#285a35","#5fa266"]; let h=`<rect width="320" height="400" fill="#1f4a2c"/>`;
  for(let i=0;i<150;i++){ const x=r()*320, y=r()*400, rx=12+r()*16; h+=`<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${rx.toFixed(0)}" ry="${(rx*.45).toFixed(0)}" transform="rotate(${(r()*180).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})" fill="${F[i%5]}"/>`; }
  const tom="#3c7a4a", olho="#e7ef8a";
  /* gato deitado */
  h+=`<g class="bicho" data-b="gato"><g class="contorno" stroke="none" fill="${tom}"><ellipse cx="226" cy="300" rx="30" ry="17"/><circle cx="198" cy="286" r="15"/><path d="M186 278 l4 -15 l9 11 Z M201 274 l6 -14 l5 15 Z"/><path d="M254 300 q22 -4 18 -26" fill="none" stroke="${tom}" stroke-width="6" stroke-linecap="round"/></g><circle cx="193" cy="285" r="2.6" fill="${olho}"/><circle cx="203" cy="285" r="2.6" fill="${olho}"/><circle cx="215" cy="296" r="46" fill="transparent"/></g>`;
  /* passarinho */
  h+=`<g class="bicho" data-b="passarinho"><g class="contorno" stroke="none" fill="#478853"><ellipse cx="82" cy="118" rx="20" ry="13"/><circle cx="100" cy="106" r="10"/><path d="M109 104 l10 3 l-10 4 Z"/><path d="M64 116 l-16 -8 l4 14 Z"/></g><circle cx="103" cy="104" r="2.2" fill="${olho}"/><circle cx="86" cy="114" r="36" fill="transparent"/></g>`;
  /* borboleta */
  h+=`<g class="bicho" data-b="borboleta"><g class="contorno" stroke="none" fill="#4f9159"><ellipse cx="236" cy="96" rx="15" ry="20" transform="rotate(-25 236 96)"/><ellipse cx="262" cy="96" rx="15" ry="20" transform="rotate(25 262 96)"/><ellipse cx="239" cy="122" rx="10" ry="13" transform="rotate(20 239 122)"/><ellipse cx="259" cy="122" rx="10" ry="13" transform="rotate(-20 259 122)"/></g><rect x="247" y="92" width="4" height="36" rx="2" fill="#2a5233"/><circle cx="249" cy="108" r="40" fill="transparent"/></g>`;
  return `<svg class="f2j-cena" id="cena" viewBox="0 0 320 400" role="img" aria-label="folhagem com 3 bichos escondidos">${h}</svg>`; }
function jBichos(s,k,pronto){ const t0=Date.now(); let toques=0, erros=0, foi=false; const achou=new Set();
  mostra(topo(s,k,"Tem 3 bichos escondidos nas folhas: um gato, um passarinho e uma borboleta. Toque neles.")+
    `<p class="f2j-conta" id="conta">Achou 0 de 3</p>${cenaBichos()}
    <div class="f2j-acoes"><button class="btn sec" type="button" id="mostra">Me mostra onde estão</button></div><div class="f2j-res" id="res" aria-live="polite"></div>`, c=>{
    const conta=c.querySelector("#conta"), res=c.querySelector("#res");
    const termina=(como)=>{ if(foi) return; foi=true; guarda("bichos",{r:achou.size+" de 3", achou:[...achou], ms:Date.now()-t0, toques, erros, fim:como}); pronto(); };
    c.querySelector("#cena").addEventListener("click",e=>{ if(foi) return; toques++; const g=e.target.closest(".bicho");
      if(!g){ erros++; res.textContent="Aí são só folhas. Continue olhando."; return; }
      const b=g.dataset.b; if(achou.has(b)) return; achou.add(b); g.classList.add("achou"); if(window.SFX) SFX("acerto"); else somJogo();   /* 08/12 · prévia: acerto = Car Chime (1 toque) */
      conta.textContent="Achou "+achou.size+" de 3"; res.textContent="Achou "+(b==="gato"?"o gato":b==="passarinho"?"o passarinho":"a borboleta")+"!";
      if(achou.size===3){ res.textContent="Achou os 3!"; termina("terminou"); } });
    c.querySelector("#mostra").onclick=()=>{ if(foi) return; click(); c.querySelectorAll(".bicho").forEach(g=>g.classList.add("achou")); res.textContent="Estavam aqui. Tudo bem!"; termina("parou"); }; }); }

/* 6 · O que você viu primeiro? (vaso ou dois rostos): desenho limpo. Depois: "consegue ver o outro?" */
function vasoSVG(){ /* perfil do rosto da esquerda (x a partir da borda), o vaso é o espaço branco entre os dois perfis */
  const P=[[0,38],[22,44],[44,56],[62,60],[74,56],[92,78],[100,66],[108,72],[114,66],[121,71],[134,63],[148,74],[166,78],[186,58],[200,50]];
  const esq=P.map(([y,x])=>[x,y]), dir=P.map(([y,x])=>[200-x,y]).reverse();
  /* curva suave (Catmull-Rom) passando pelos pontos de cada perfil */
  const suave=pts=>{ let d="M"+pts[0][0]+" "+pts[0][1]; for(let i=0;i<pts.length-1;i++){ const p0=pts[i-1]||pts[i], p1=pts[i], p2=pts[i+1], p3=pts[i+2]||p2;
      d+=` C${(p1[0]+(p2[0]-p0[0])/6).toFixed(1)} ${(p1[1]+(p2[1]-p0[1])/6).toFixed(1)} ${(p2[0]-(p3[0]-p1[0])/6).toFixed(1)} ${(p2[1]-(p3[1]-p1[1])/6).toFixed(1)} ${p2[0]} ${p2[1]}`; } return d; };
  const caminho=()=>suave(esq)+" L"+dir[0][0]+" "+dir[0][1]+suave(dir).replace(/^M[^C]*/,"");
  return `<svg class="f2j-vaso" viewBox="0 0 200 200" role="img" aria-label="figura em preto e branco"><rect width="200" height="200" fill="#0b0b0b"/><path d="${caminho()} Z" fill="#f4ecdc" stroke="#f4ecdc" stroke-width="2" stroke-linejoin="round"/></svg>`; }
/* 14/12 · Sala 33 (Vera 16h39): 'Dois rostos' vinha dourado (o último botão ganha o dourado do botão principal) e parecia já escolhido. As duas respostas ficam iguais */
function jVaso(s,k,pronto){ const t0=Date.now(); let toques=0;
  mostra(topo(s,k,"Olhe a figura. O que você viu primeiro?")+vasoSVG()+
    `<div class="f2j-acoes"><button class="btn sec" type="button" data-v="vaso">Um vaso</button><button class="btn sec" type="button" data-v="rostos">Dois rostos</button></div>`, c=>{
    let foi=false; c.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>{ toques++; if(foi) return; foi=true; somJogo(); const v=b.dataset.v, ms=Date.now()-t0;
      const outro=v==="vaso"?"os dois rostos, um de frente para o outro":"o vaso branco no meio";
      mostra(topo(s,k,"As duas respostas estão certas. Olhe de novo: consegue ver "+outro+"?")+vasoSVG()+
        `<div class="f2j-acoes"><button class="btn" type="button" data-o="sim">Consegui ver</button><button class="btn sec" type="button" data-o="nao">Ainda não</button></div><div class="f2j-res" id="res" aria-live="polite"></div>`, c2=>{
        let foi2=false; c2.querySelectorAll("[data-o]").forEach(b2=>b2.onclick=()=>{ toques++; if(foi2) return; foi2=true; somJogo();
          guarda("vaso",{r:v, viuOOutro:b2.dataset.o==="sim", ms, msTotal:Date.now()-t0, toques, fim:"terminou"});
          c2.querySelector("#res").textContent = b2.dataset.o==="sim" ? "Isso! A mesma figura, dois jeitos de ver." : "Tudo bem. Cada um vê de um jeito."; pronto(); }); }); }); }); }

/* 14/12 · Daniel 12h26 (prévia 'Quem está escondido?' aprovada): ilusão de movimento. Parada, a tela é só chuvisco de traços coloridos;
   ela toca, os traços de dentro do bicho andam para cima e os de fora para baixo, e o bicho aparece. Depois de 4 s:
   "Você reconhece esse bicho?" com 4 opções. "Parar" faz sumir de novo. Um bicho por público: borboleta (Luzia), gato (Duda), coruja (Yara). */
const ESC_BICHO={
  luzia:{bicho:"uma borboleta",certo:"Borboleta",op:["Passarinho","Borboleta","Abelha","Flor"],
    f:[["ell",0.3,0.34,0.22,0.14,40,1],["ell",0.7,0.34,0.22,0.14,-40,1],["ell",0.35,0.66,0.15,0.11,-35,1],["ell",0.65,0.66,0.15,0.11,35,1],["ell",0.5,0.52,0.05,0.27,0,1],["bar",0.49,0.28,0.38,0.1,0.035,1],["bar",0.51,0.28,0.62,0.1,0.035,1]]},
  duda:{bicho:"um gato",certo:"Gato",op:["Cachorro","Coelho","Gato","Raposa"],
    f:[["ell",0.47,0.68,0.21,0.23,0,1],["ell",0.47,0.34,0.16,0.145,0,1],["poly",[[0.32,0.29],[0.33,0.09],[0.45,0.21]],1],["poly",[[0.62,0.29],[0.61,0.09],[0.49,0.21]],1],["tube",[[0.6,0.88],[0.75,0.88],[0.85,0.8],[0.87,0.68],[0.83,0.56],[0.78,0.5]],0.075,1]]},
  yara:{bicho:"uma coruja",certo:"Coruja",op:["Gato","Coruja","Pinguim","Urso"],
    f:[["ell",0.5,0.55,0.25,0.31,0,1],["poly",[[0.27,0.38],[0.27,0.13],[0.43,0.28]],1],["poly",[[0.73,0.38],[0.73,0.13],[0.57,0.28]],1],["bar",0.14,0.91,0.86,0.91,0.05,1],["ell",0.4,0.43,0.08,0.08,0,0],["ell",0.6,0.43,0.08,0.08,0,0],["poly",[[0.47,0.53],[0.53,0.53],[0.5,0.61]],0]]} };
function escPublico(){ let p=""; try{ p=localStorage.getItem("7e_publico")||""; }catch(e){} return ESC_BICHO[p]?p:"yara"; }
function escMascara(c,F,S){ c.clearRect(0,0,S,S);
  for(const p of F){ c.globalCompositeOperation=p[p.length-1]?"source-over":"destination-out"; c.fillStyle="#fff"; c.beginPath();
    if(p[0]==="ell"){ c.ellipse(p[1]*S,p[2]*S,p[3]*S,p[4]*S,p[5]*Math.PI/180,0,Math.PI*2); c.fill(); }
    else if(p[0]==="poly"){ p[1].forEach(([x,y],i)=>i?c.lineTo(x*S,y*S):c.moveTo(x*S,y*S)); c.closePath(); c.fill(); }
    else if(p[0]==="tube"){ c.lineCap="round"; c.lineJoin="round"; c.lineWidth=p[2]*S; c.strokeStyle="#fff"; p[1].forEach(([x,y],i)=>i?c.lineTo(x*S,y*S):c.moveTo(x*S,y*S)); c.stroke(); }
    else if(p[0]==="bar"){ c.lineCap="round"; c.lineWidth=p[5]*S; c.strokeStyle="#fff"; c.moveTo(p[1]*S,p[2]*S); c.lineTo(p[3]*S,p[4]*S); c.stroke(); } }
  c.globalCompositeOperation="source-over"; }
function jEscondido(s,k,pronto){ const t0=Date.now(), pub=escPublico(), B=ESC_BICHO[pub]; let toques=0, paradas=0;
  const CORES=["#ff3b30","#2f7bff","#ffd60a","#f2f2f2"], ESPERA=4, VEL=48, TRACO=8, GROSSO=2.2, AREA=52;
  mostra(topo(s,k,"Toque no quadro e espere uns segundos: um bicho vai aparecer.")+
    `<div class="f2j-esc"><canvas aria-label="Quadro de traços coloridos com um bicho escondido"></canvas><button class="btn f2j-escvai" type="button">Toque para dar vida</button></div>
    <div class="f2j-escbar" style="display:none"><i></i></div>
    <div class="f2j-acoes"><button class="btn sec f2j-escpara" type="button" style="display:none">Parar</button></div>
    <div class="f2j-escq" style="display:none"><h3>Você reconhece esse bicho?</h3><div class="f2j-escops">${B.op.map(o=>`<button class="f2j-escop" type="button">${o}</button>`).join("")}</div></div>
    <div class="f2j-res" id="res" aria-live="polite"></div>`, c=>{
    const st=c.querySelector(".f2j-esc"), cv=st.querySelector("canvas"), vai=st.querySelector(".f2j-escvai"), para=c.querySelector(".f2j-escpara"),
      bar=c.querySelector(".f2j-escbar"), bi=bar.querySelector("i"), q=c.querySelector(".f2j-escq"), ops=[...c.querySelectorAll(".f2j-escop")];
    const ve=(el,sim)=>{ el.style.display=sim?"":"none"; };
    const ctx=cv.getContext("2d"), mc=document.createElement("canvas"), mx=mc.getContext("2d",{willReadFrequently:true});
    let S=0, M=null, A=[], Bb=[], t=0, anda=false, ult=0, viu=false, foi=false, semente=1000+Math.floor(Math.random()*999);
    const rnd=a=>()=>{ a|=0; a=a+0x6D2B79F5|0; let x=Math.imul(a^a>>>15,1|a); x=x+Math.imul(x^x>>>7,61|x)^x; return ((x^x>>>14)>>>0)/4294967296; };
    const camada=(r,n)=>{ const L=[]; for(let i=0;i<n;i++){ const a=r()*Math.PI; L.push({x:r(),y:r(),dx:Math.cos(a)*TRACO/2,dy:Math.sin(a)*TRACO/2,c:(r()*4)|0}); } return L; };
    const monta=()=>{ S=Math.round(st.clientWidth); if(!S) return; const d=Math.min(2,window.devicePixelRatio||1);
      cv.width=S*d; cv.height=S*d; ctx.setTransform(d,0,0,d,0,0); mc.width=S; mc.height=S; escMascara(mx,B.f,S);
      const px=mx.getImageData(0,0,S,S).data; M=new Uint8Array(S*S); for(let i=0;i<S*S;i++) M[i]=px[i*4+3]>127?1:0;
      const n=Math.round(S*S/AREA), r=rnd(semente); A=camada(r,n); Bb=camada(r,n); desenha(); };
    const desenha=()=>{ ctx.fillStyle="#000"; ctx.fillRect(0,0,S,S); const o=(t*VEL/S)%1, P=CORES.map(()=>new Path2D());
      const poe=(L,d,dentro)=>{ for(const p of L){ let y=p.y+d; y-=Math.floor(y); const mi=Math.min(S-1,(y*S)|0)*S+Math.min(S-1,(p.x*S)|0);
        if(M[mi]!==dentro) continue; const X=p.x*S, Y=y*S, Q=P[p.c]; Q.moveTo(X-p.dx,Y-p.dy); Q.lineTo(X+p.dx,Y+p.dy); } };
      poe(A,o,0); poe(Bb,-o,1); ctx.lineWidth=GROSSO; ctx.lineCap="butt"; P.forEach((Q,i)=>{ ctx.strokeStyle=CORES[i]; ctx.stroke(Q); }); };
    const laco=agora=>{ if(!anda) return; if(!cv.isConnected){ anda=false; return; }
      const dt=Math.min(0.05,(agora-ult)/1000||0); ult=agora; t+=dt;
      if(!viu){ const f=Math.min(1,t/ESPERA); bi.style.width=(f*100)+"%"; if(f>=1){ viu=true; ve(bar,0); ve(q,1); try{ q.scrollIntoView({block:"nearest",behavior:"smooth"}); }catch(x){} } }
      desenha(); requestAnimationFrame(laco); };
    const toca=()=>{ if(anda) return; anda=true; toques++; ve(vai,0); ve(para,1); para.textContent="Parar"; if(!viu) ve(bar,1); ult=performance.now(); requestAnimationFrame(laco); };
    const pausa=()=>{ anda=false; paradas++; para.textContent="Continuar"; };
    vai.onclick=e=>{ e.stopPropagation(); try{ click(); }catch(x){} toca(); };
    st.onclick=()=>anda?pausa():toca();
    para.onclick=()=>{ try{ click(); }catch(x){} anda?pausa():toca(); };
    ops.forEach(b=>b.onclick=()=>{ toques++; if(foi) return; foi=true; somJogo(); const ok=b.textContent===B.certo;
      ops.forEach(o=>{ o.disabled=true; if(o.textContent===B.certo) o.classList.add("certo"); }); if(!ok) b.classList.add("errado");
      guarda("escondido",{r:b.textContent, acertou:ok, bicho:B.certo, publico:pub, ms:Date.now()-t0, toques, paradas, fim:"terminou"});
      c.querySelector("#res").textContent = ok ? "Isso! Era "+B.bicho+"." : "Era "+B.bicho+". O movimento é que desenha o bicho.";
      setTimeout(()=>{ anda=false; pronto(); }, 1600); });
    if(window.ResizeObserver){ const ro=new ResizeObserver(()=>{ if(!cv.isConnected){ ro.disconnect(); return; } if(Math.round(st.clientWidth)!==S) monta(); }); ro.observe(st); }
    monta(); }); }

/* 2.2 · o calmo é opcional: ela escolhe se quer as bolhinhas */
function jCalmo(jogo){ return function(s,k,pronto){
  mostra(`<p class="f2j-tag" style="--c:${s.cor}">${NOME_SENT[s.id]}</p><h2 class="jtit">Um minuto calmo?</h2><p class="dica curta">Estourar bolhinhas, só se quiser.</p>
    <div class="col"><button class="btn" type="button" id="f2jcalmo">Quero</button><button class="btn sec" type="button" id="f2jnao">Agora não</button></div>`, c=>{
    c.querySelector("#f2jcalmo").onclick=()=>{ try{ click(); }catch(e){} jogo(s,k,pronto); };
    c.querySelector("#f2jnao").onclick=()=>{ try{ click(); }catch(e){} guarda(SEQ[s.id][k][0],{fim:"nao_quis"}); pronto(); }; }); }; }

/* ======================= 2.1 · OS JOGOS USAM A FASE 1 (10/12 · Vicente, Bloco C) =======================
   Depois do jogo do Paladar, do Olfato e da Audição, um momento curto com o que ELA escolheu na Fase 1
   (o sabor, o cheiro e o som dela), com a foto dela; na Audição, o som dela toca. Passa sozinho em 7 s. */
function escolhaF1(sid){ const S=SENT.find(x=>x.id===sid); if(!S) return null; let r=resp["gosto_"+sid];
  if(!r && window.FICHA){ try{ const g=(FICHA.le(3).gostos||[]).find(x=>x.id==="f1:gosto:"+sid); r=g&&g.rotulo; }catch(e){} }
  const j=r?S.o.indexOf(r):-1; return j>=0?{t:S.o[j],j,S}:null; }
const TIT_SEU={paladar:"O seu sabor",olfato:"O seu cheiro",audicao:"O seu som"};
function seuMomento(s,depois){ const e=escolhaF1(s.id); if(!e||!aindaNoJogo(s)) return depois();
  let foi=false, au=null; const sai=()=>{ if(foi) return; foi=true; try{ if(au) au.pause(); }catch(x){} guarda("seu_"+s.id,{r:e.t,fim:"viu"}); depois(); };
  mostra(`<p class="f2j-tag" style="--c:${s.cor}">${NOME_SENT[s.id]||s.nome||""}</p><h2 class="jtit">${TIT_SEU[s.id]}</h2>
    <div class="f2j-seu"><img src="${foto(s.id,e.j)}" alt="" onerror="this.remove()"></div>
    <p class="dica curta">Feche os olhos: ${esc(e.t.toLowerCase())}.</p><div class="auto-segue" aria-hidden="true"><i></i></div>`, c=>{
    try{ const k=sons1(s.id,e.t); if(k && typeof SONS_ARQ!=="undefined" && SONS_ARQ[k]){ au=new Audio((NO_SITE?"/app/":"")+"sons/"+SONS_ARQ[k]); au.volume=.8; au.play().catch(()=>{}); } }catch(x){}
    setTimeout(()=>{ if(document.body.contains(c)) sai(); }, 7000); }); }
/* o som de cada opção da Audição está na lista da Fase 1 (3ª posição); fica guardado aqui para achar pelo nome */
const SOM_POR_NOME={"Barulho do mar":"mar","Chuva no telhado":"chuva","Passarinhos de manhã":"passaros","Risada de criança":"risada","Roda de samba":"samba","Violão":"violao","Fogos de Ano Novo":"fogos","Gato ronronando":"gato","Vento nas folhas":"vento","Torcida no gol":"torcida"};
function sons1(sid,t){ return sid==="audicao" ? SOM_POR_NOME[t]||null : null; }
function comSeu(id){ return (s,fim)=>{ const orig=JOGOS[id]; orig(s, function(){ const args=arguments; seuMomento(s, ()=>fim.apply(null,args)); }); }; }

/* ======================= 2.4 · O FIM DA FASE 2 MOSTRA O QUE ELA DESCOBRIU (10/12 · Vicente, Bloco E) =======================
   Antes: fala da Brisa de 50 palavras, "3 momentos" com caixas vazias e a frase repetindo o título, 3 frases longas no "Seu jeito de sentir",
   e o aviso pedido de novo. Agora: 1 título + 1 frase curta da Brisa (a gravação continua no botão), e até 4 cartões grandes,
   com foto, do que os JOGOS mostraram (nada da Fase 1 repetido). Salvar/WhatsApp e a mandala continuam. */
const FIM2_FRASE = "Agora eu sei como você sente na prática.";
/* 10/12 · regra de ouro 2 (Sala 33): sem nenhum jogo feito, a Brisa não diz que "sabe"; diz o que aconteceu (e a gravação não toca;
   no lugar dela fica um marcador escondido, para o aviso "Quer que eu te avise…" continuar entrando logo abaixo da Brisa) */
const FIM2_SEM = "Você pulou os jogos desta vez. Tudo bem: eles ficam guardados para outro dia.";
function descobertas2(){ const d=dados(), L=[];
  const tx=d.texturas&&d.texturas.r&&TEXTURAS.find(x=>x[0]===d.texturas.r);
  if(tx) L.push({ic:"✋",rot:"Na pele",v:tx[1].toLowerCase(),img:tx[3]});
  const vs=d.vaso&&d.vaso.r;
  if(vs) L.push({ic:"👁",rot:"O olhar vê primeiro",v:vs==="vaso"?"o vaso":"os rostos",svg:vasoSVG()});
  if(resp.flow && resp.chute_min!=null) L.push({ic:"⏳",rot:"O tempo",v:String(resp.flow).replace(/^O tempo /,"").replace(/\.$/,""),num:(window.AMBIENTE==="luzia"?(function(c,r){ return "Você achou "+c+(c===1?" minuto":" minutos")+", "+(r===1?"foi 1":"foram "+r); })(resp.chute_min,Math.max(1,Math.round((resp.tempo_real_seg||0)/60))):resp.chute_min+" → "+Math.max(1,Math.round((resp.tempo_real_seg||0)/60))+" min")});   /* 22/12 · Vera (Luzia 4.4): frase inteira em vez de "3 → 5 min" */
  if(resp.corpo_agora) L.push({ic:window.IC7?IC7("✦","brilho"):"✦",rot:"No corpo",v:resp.corpo_agora==="Igual"?"ficou igual":String(resp.corpo_agora).toLowerCase()});
  return L.slice(0,4); }
function cartaoDesc(x){ return `<div class="f2f-c">${x.img?`<img src="${x.img}" alt="">`:x.svg?`<div class="f2f-svg">${x.svg}</div>`:`<div class="f2f-ic" aria-hidden="true">${x.num?`<b>${esc(x.num)}</b>`:x.ic}</div>`}<span><em>${esc(x.rot)}</em>${esc(x.v)}</span></div>`; }
window.F2J_DESC = descobertas2;   /* a carta do fim da Fase 2 (carta-fase.js) mostra estas descobertas */
window.F2J_FIM = function(){
  const sit=s=>window.F2J_SIT?F2J_SIT(s.id):null;
  const feito=s=>sit(s)?sit(s)==="feito":resp["jogo_"+s.id]==="completou", pul=s=>sit(s)?sit(s)==="pulado":resp["jogo_"+s.id]==="pulado";
  const v=SENT.map(s=>feito(s)||(!sit(s)&&JOGOS_FORA.includes(s.id))?2:0);
  const W=Math.min(370,window.innerWidth*.94), TM=Math.round(W*.52), RL=W*.415;
  const rot=SENT.map((s,k)=>{ const ang=MC[k][2], x=50+Math.cos(ang)*RL/W*100, y=50+Math.sin(ang)*RL/W*100;
    return `<div class="rotulo" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;--c:${claro(s.cor)}"><b>${s.s.replace("Noção do corpo","Noção<br>do corpo")}</b>${pul(s)?"<em>pulado</em>":feito(s)||(!sit(s)&&JOGOS_FORA.includes(s.id))?"<em>✓</em>":"<em>—</em>"}</div>`; }).join("");
  const D=descobertas2();
  mostra(`<div class="rot">Fase 2 completa</div>
    <div class="f2f-brisa"><img src="${BRISA}" alt="Brisa"><p>${esc(D.length?FIM2_FRASE:FIM2_SEM)}</p></div>
    ${D.length&&window.botaoBrisa&&RESUMO_ARQ[2]?botaoBrisa(RESUMO_ARQ[2],RESUMO_TXT[2]):'<span class="btn" hidden></span>'}
    <h2 class="infotit">O que os jogos mostraram</h2>
    ${D.length?`<div class="f2f-grade">${D.map(cartaoDesc).join("")}</div>`:`<p class="dica curta">Jogue para descobrir.</p>`}
    <div class="jeito-bts f2f-bts"><button type="button" class="btn sec" id="jeitosalva">⬇ Salvar</button><button type="button" class="btn sec" id="jeitozap">📲 WhatsApp</button></div>
    <h2 class="infotit">Seus 7 sentidos</h2>
    <div class="infog">${mandala(TM,"minfo")}${rot}</div>
    <button class="btn" onclick="click();destravaVideo(VID3);avanca()">Continuar</button>
    <button class="btn sec" style="margin-top:16px" onclick="recomecar()">Fazer de novo</button>`, c=>{
    try{ ligaCartaoJeito(c); }catch(e){} try{ somVitoria(); }catch(e){}
    const el=c.querySelector("#minfo"); if(!el) return; const lit=TODOS.filter(k=>v[k]>0);
    poeMandala(el,{pos:TODOS,luz:[],miolo:false});
    lit.forEach((k,j)=>setTimeout(()=>{ if(document.body.contains(el)) poeMandala(el,{pos:TODOS,luz:lit.slice(0,j+1),miolo:false}); },350+j*260));
    setTimeout(()=>{ if(!document.body.contains(el)) return; poeMandala(el,{pos:TODOS,luz:lit,miolo:true}); el.classList.add("pulsa"); },450+lit.length*260); });
};
const cssFim=document.createElement("style"); cssFim.textContent=`
.f2f-brisa{display:flex;align-items:center;gap:14px;max-width:440px;margin:6px auto 4px;text-align:left}
.f2f-brisa img{width:84px;height:84px;border-radius:50%;object-fit:cover;flex:none;border:3px solid #f5c542}
.f2f-brisa p{font-size:20px;line-height:1.35;margin:0;font-weight:600}
.f2f-grade{display:grid;grid-template-columns:1fr 1fr;gap:12px;max-width:440px;margin:10px auto 14px}
.f2f-c{border-radius:20px;overflow:hidden;background:rgba(17,27,61,.92);color:#f4ecdc;display:flex;flex-direction:column;box-shadow:0 10px 26px -14px rgba(0,0,0,.6)}
.f2f-c img,.f2f-svg,.f2f-ic{width:100%;aspect-ratio:1/1;object-fit:cover;display:grid;place-items:center}
.f2f-svg svg{width:100%;height:100%;display:block;background:#0a1128}
.f2f-ic{font-size:64px;background:linear-gradient(160deg,#1d2b6b,#0a1128);color:#f5c542}
.f2f-ic b{font-family:Fraunces,Georgia,serif;font-size:30px;font-weight:600}
.f2f-c span{padding:10px 12px 14px;font-size:20px;font-weight:700;line-height:1.25;text-align:left}
.f2f-c em{display:block;font-style:normal;font-size:18px;font-weight:600;color:#f5c542}
.f2f-bts{max-width:440px;margin:0 auto 18px}`;
document.head.appendChild(cssFim);

/* 11/12 · encurtar F2 (ok Vicente+Nizan 12h10, só na prévia/Noite): sai o "Um minuto calmo?"; Paladar e Olfato sem o "Feche os olhos" extra
   (fica 1 só momento de olhos fechados: o Momento do cheiro) */
const NA_CURTA = typeof NOITE_ACENDE !== "undefined" && !!NOITE_ACENDE;
window.F2J = {
  tato:  (s,fim)=>sequencia(s,fim,NA_CURTA?[jTexturas]:[jTexturas,jCalmo(jBolhinhas)]),
  visao: (s,fim)=>sequencia(s,fim,[jVaso,jEscondido]),
  paladar: NA_CURTA ? JOGOS.paladar : comSeu("paladar"),
  olfato:  NA_CURTA ? JOGOS.olfato : comSeu("olfato"),
  audicao: comSeu("audicao")
};
})();
