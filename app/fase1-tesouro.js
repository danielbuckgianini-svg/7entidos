/* =====================================================================
   7entidos · FASE 1 · TESOURO ESCONDIDO (30/11) · SÓ NA PRÉVIA
   Depois das 7 perguntas de gosto e antes da nota de saída e do resumo da Fase 1.
   1. 10 cartões de coisas do dia a dia, um por tela (lista fechada em 01/12).
   2. Rodada 1: "Amo · Gosto · Tanto faz · Não gosto" (06/12, Paola).
   3. Rodada 2, só nos cartões em que ela tocou "Amo": "Quanto você faz isso?" → Sempre · Às vezes · Quase nunca.
   4. Fim: as (até) 3 coisas que ela ama e quase nunca faz + "O que atrapalha?" com botões (opções PROVISÓRIAS).
      Se não houver nenhuma, o fim é pulado sem erro.
   Fotos: fotos-canva/tesouro-<nome>.png. Enquanto a foto não existir, fica um fundo bonito (nunca imagem quebrada).
   Respostas (só no celular, por enquanto): resp.tesouro_r1, resp.tesouro_r2, resp.tesouro_atrapalha.
   A ficha (gaveta "Gostos") entra no Bloco 4.
   ===================================================================== */
(function(){
if(typeof PREVIA==="undefined" || !PREVIA) return;

/* 11/12 · encurtar F1 (ok Vicente+Nizan 12h10, só na prévia/Noite): o Tesouro encolhe para 6 cartões e 1 pergunta por cartão
   (sai "E quanto você faz isso?"). De 20 toques para 6. Continua dizendo "o que ela mais ama" (1ª carta da Fase 7 e ficha). */
const NA_TS = typeof NOITE_ACENDE !== "undefined" && !!NOITE_ACENDE;
const CARTOES = NA_TS ? [
  "Bater papo com alguém querido", "Um momento de silêncio só meu", "Cozinhar para quem eu gosto",
  "Caminhar ao ar livre", "Música tocando enquanto faço as coisas", "Abraço apertado"
] : [   /* 01/12: só estes 10, nesta ordem (os outros 10 saíram do jogo) */
  "Bater papo com alguém querido", "Dançar em casa, do meu jeito", "Um momento de silêncio só meu", "Cozinhar para quem eu gosto",
  "Caminhar ao ar livre", "Música tocando enquanto faço as coisas", "Cuidar de plantas", "Passear na feira",
  "Ver fotos antigas", "Abraço apertado"
];
const R1 = [["amo","Amo"],["gosto","Gosto"],["tanto_faz","Tanto faz"],["nao_gosto","Não gosto"]];   /* 06/12 · Paola: + "Não gosto" */
const R2 = [["sempre","Sempre"],["as_vezes","Às vezes"],["quase_nunca","Quase nunca"]];
/* PROVISÓRIO: o Daniel aprova */
const ATRAPALHA = ["Falta de tempo","Cansaço","Falta de dinheiro","Não tenho companhia","Esqueço de fazer","Outra coisa"];

const slug = t => String(t).normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const IDS = CARTOES.map(slug);
const arqFoto = k => "tesouro-"+IDS[k]+".png";
window.TESOURO_FOTOS = IDS.map((_,k)=>arqFoto(k));
window.TESOURO_NOMES = Object.fromEntries(IDS.map((id,k)=>[id,CARTOES[k]]));   /* lista das 10 fotos a fazer no Canva */

/* 01/12: 2 cartões mudaram de nome; quem já respondeu continua com a resposta, no nome novo */
const NOMES_ANTIGOS = {"bater-papo-com-uma-amiga":"bater-papo-com-alguem-querido","dancar-sozinha-em-casa":"dancar-em-casa-do-meu-jeito"};
function migra(o){ if(!o) return o; Object.keys(NOMES_ANTIGOS).forEach(a=>{ if(o[a]!=null){ if(o[NOMES_ANTIGOS[a]]==null) o[NOMES_ANTIGOS[a]]=o[a]; delete o[a]; } }); return o; }
const r1 = () => migra(resp.tesouro_r1 || (resp.tesouro_r1 = {}));
const r2 = () => migra(resp.tesouro_r2 || (resp.tesouro_r2 = {}));
const amados = () => IDS.map((id,k)=>k).filter(k=>r1()[IDS[k]]==="amo");
const amaQuaseNunca = () => amados().filter(k=>r2()[IDS[k]]==="quase_nunca").slice(0,3);

const css = document.createElement("style");
css.textContent = `
#palco .rot.ts-rot{display:block;text-align:center;font-size:18px!important;text-transform:none!important;letter-spacing:normal!important}
.ts-presente{font-size:24px!important;line-height:1.4;font-weight:600}
.ts-foto{display:block;width:min(300px,100%);aspect-ratio:3/2;max-height:22vh;margin:2px auto 10px;border-radius:22px;overflow:hidden;background:rgba(255,255,255,.07);border:1.5px solid rgba(245,197,66,.35)}
.ts-foto{position:relative;background:radial-gradient(circle at 30% 25%,rgba(245,197,66,.45),transparent 55%),radial-gradient(circle at 75% 80%,rgba(232,140,170,.40),transparent 60%),linear-gradient(135deg,#2b3a6b,#4a3570)}
.ts-foto::after{content:"✦";position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:44px;color:rgba(255,236,190,.75)}
.ts-foto img{position:relative;z-index:1;width:100%;height:100%;object-fit:cover;display:block;opacity:0;transition:opacity .3s}
.ts-foto img.ok{opacity:1}
.ts-trio .ts-foto::after{font-size:28px}
.ts-foto .ph-canva{width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px}
.ts-nome{font-size:clamp(26px,7vw,34px)!important;line-height:1.2;text-align:center;margin:0 0 8px}
.ts-q{text-align:center;font-size:21px;margin:0 0 14px;color:var(--creme,#f4ecdc)}
.ts-ops{display:grid;gap:10px;width:min(420px,100%);margin:0 auto}
.ts-ops .btn{width:100%;box-sizing:border-box;min-height:60px;font-size:22px}   /* 06/12: 4 respostas (com "Não gosto") cabem na tela */
.ts-ops .btn.sel{outline:4px solid #fff;outline-offset:2px}
.ts-iguais .btn,.ts-iguais .btn.sec{background:rgba(255,255,255,.06)!important;color:#f4ecdc!important;border:2px solid rgba(245,197,66,.6)!important}   /* 10/12 · hackathon F1: as 4 respostas iguais (nenhuma em destaque) */
.ts-iguais .btn.sel{background:rgba(245,197,66,.22)!important}
.ts-acolhe{font:600 21px/1.4 Fraunces,Georgia,serif;color:#f5e6b8;text-align:center;margin:14px auto 0;max-width:420px}
.ts-ops.atr .btn{min-height:64px;font-size:20px}
.ts-trio{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:4px 0 16px}
.ts-trio span{display:flex;flex-direction:column;gap:6px;align-items:center;text-align:center;font-size:18px;font-weight:700;line-height:1.25}
.ts-trio .ts-foto{aspect-ratio:1;margin:0;border-radius:16px}
.ts-trio .ts-foto .ph-canva b{font-size:12px}.ts-trio .ts-foto .ph-canva code{font-size:10px;word-break:break-all}
/* a barra "Modo teste" da régua (só na prévia) cobria o "Pular": some nas telas do tesouro */
body.ts-on #rgbarra,body.ts-on #rgteste{display:none!important}
/* 30/11 · Bloco A: a barra "Modo teste" é da Fase 3; nas telas das Fases 1 e 2 ela cobria botões e falas */
body.f12:not(.emf3) #rgbarra,body.f12:not(.emf3) #rgteste{display:none!important}
/* o "Pular" de canto cobria o último botão: no tesouro ele fica dentro da tela, logo abaixo das respostas */
body.ts-on #pularbtn{display:none!important}
.ts-pula{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;justify-content:center;width:min(420px,100%);min-height:64px;margin:18px auto 0;border-radius:999px;border:1.5px solid rgba(228,232,246,.55);color:#f4ecdc;font:800 19px Manrope,system-ui,sans-serif}
.ts-pula:focus-visible{outline:3px solid #f5c542;outline-offset:3px}
.ts-conta{display:block;text-align:center;font-size:18px;color:#a9b3d1;margin-top:14px}
`;
document.head.appendChild(css);

const foto = (k,alt) => `<span class="ts-foto"><img src="${CANVA_F+arqFoto(k)}" alt="${alt?esc(CARTOES[k]):""}" draggable="false" data-semfoto="1" onload="this.classList.add('ok')" onerror="this.remove()"></span>`;
/* 10/12 · Vicente 1.1 (só na prévia): o retrato do fim da Fase 1 abre com o Tesouro (ama e quase nunca faz; senão, o que ela ama) */
/* 10/12 · Bloco F 2: a carta de amostra antes da porta usa o que ela disse com todas as letras (ama e quase nunca faz). */
window.tesouroQuaseNunca = function(){ try{ return amaQuaseNunca().map(k=>CARTOES[k]); }catch(e){ return []; } };
window.tesouroRetrato = function(){ try{ let T=amaQuaseNunca(), quase=true; if(!T.length){ T=amados(); quase=false; } if(!T.length) return "";
  /* 21/12 · Vera (Sala 33, item 3): mostrava só 3 do que ela ama (cortava o 4º). Agora mostra tudo o que ela marcou como "Amo"; com 4, em 2 colunas. */
  const col = T.length===4 ? 2 : Math.min(T.length,3);
  return `<div class="rt-tesouro"><p class="rt-ts-tit">${quase?"Você ama e quase nunca faz:":"Você ama:"}</p>
    <div class="ts-trio" style="grid-template-columns:repeat(${col},1fr)">${T.map(k=>`<span>${foto(k,false)}${esc(CARTOES[k])}</span>`).join("")}</div></div>`; }catch(e){ return ""; } };

/* ---------- 10/12 · Bloco F 3 do Vicente: presentinho no fim da 1ª parte (as 7 perguntas de gosto, uns 5 min) ----------
   Um retrato curto feito SÓ com o que ela escolheu (até 3 coisas). Texto provisório até o Elias revisar. */
function minus(t){ t=String(t||""); return t.charAt(0).toLowerCase()+t.slice(1); }
function presentinho(){
  let G = [];
  try{ G = SENT.map(x=>resp["gosto_"+x.id]).filter(Boolean).slice(0,3).map(minus); }catch(e){}
  if(G.length < 2) return false;
  const lista = G.length===2 ? `de ${esc(G[0])} e de ${esc(G[1])}` : `de ${esc(G[0])}, de ${esc(G[1])} e de ${esc(G[2])}`;
  window.VOLTA_SUB = null;
  /* 13/12 · Sala 33 B (Teste dos oito: Nizan, Bento, Vera): a foto do retrato era a mesma para todas (álbum de família).
     Agora é a foto da 1ª coisa que ELA escolheu (a mesma foto da Fase 1). Sem foto dela, a tela segue com a foto geral de antes. */
  let fr = "";
  try{ for(const x of SENT){ const v=resp["gosto_"+x.id]; const f=v&&window.fotoF1&&fotoF1(x.id,v); if(f){ fr=`<figure class="f12-foto"><img src="${f}" alt="${esc(v)}" draggable="false" decoding="async" onerror="this.parentNode.remove()"></figure>`; break; } } }catch(e){}
  mostra(`${fr}<div class="rot ts-rot">Um presentinho</div>
    <h2>Seu retrato até aqui</h2>
    <p class="sub ts-presente">Então você é ${lista}.</p>
    <p class="sub">Isso fica guardado com você. Agora, mais uns 5 minutos.</p>
    <div class="ts-ops"><button class="btn" type="button" onclick="tsPresenteOk()">Seguir</button></div>`);
  return true;
}
window.tsPresenteOk = function(){ try{ click(); }catch(e){} resp.f1_presente = 1; try{ salvaLocal(); }catch(e){} abertura(); };

/* ---------- telas ---------- */
/* abertura: uma frase só */
function abertura(){
  window.VOLTA_SUB = null;
  /* 14/12 · pente fino item 6 (regra de 12/12: sem página de abertura): o Tesouro escondido já abre no 1º cartão */
  if(typeof CORR !== "undefined" && CORR) return tsVai('r1', 0);
  mostra(`<div class="rot ts-rot">Tesouro escondido</div>
    <h2>Agora, ${CARTOES.length} coisas do dia a dia.</h2>
    <p class="sub">Diga o quanto você gosta de cada uma.</p>
    <div class="ts-ops"><button class="btn" type="button" onclick="tsVai('r1',0)">Começar</button></div>
    <button class="ts-pula" type="button" onclick="pular()">Pular o tesouro →</button>`);
}
/* rodada 1: um cartão por tela */
function rodada1(k){
  window.VOLTA_SUB = () => k>0 ? rodada1(k-1) : abertura();
  const atual = r1()[IDS[k]];
  mostra(`<div class="rot ts-rot">Tesouro escondido · ${k+1} de ${CARTOES.length}</div>
    ${foto(k,true)}<h2 class="ts-nome">${esc(CARTOES[k])}</h2>
    <div class="ts-ops ts-iguais" id="tsops">${R1.map(([v,t])=>`<button class="btn sec ${atual===v?"sel":""}" type="button" onclick="tsR1(${k},'${v}')">${t}</button>`).join("")}</div>
    <button class="ts-pula" type="button" onclick="pular()">Pular →</button>`);
}
/* rodada 2: só os que ela ama (10/12 · regra de ouro 3: o 1º cartão também mostra "1 de N") */
function rodada2(n){
  const L = amados(), k = L[n];
  window.VOLTA_SUB = () => n>0 ? rodada2(n-1) : rodada1(CARTOES.length-1);
  const atual = r2()[IDS[k]];
  mostra(`<div class="rot ts-rot">${n===0?"Agora, só o que você ama · 1 de "+L.length:"O que você ama · "+(n+1)+" de "+L.length}</div>
    ${foto(k,true)}<h2 class="ts-nome">${esc(CARTOES[k])}</h2>
    <p class="ts-q">Quanto você faz isso?</p>
    <div class="ts-ops ts-iguais">${R2.map(([v,t])=>`<button class="btn sec ${atual===v?"sel":""}" type="button" onclick="tsR2(${n},'${v}')">${t}</button>`).join("")}</div>
    <button class="ts-pula" type="button" onclick="pular()">Pular →</button>`);
}
/* fim: ama e quase nunca faz → "O que atrapalha?" */
function fimTesouro(){
  const T = amaQuaseNunca();
  if(!T.length){ return sair(); }
  const L = amados();
  window.VOLTA_SUB = () => L.length ? rodada2(L.length-1) : rodada1(CARTOES.length-1);
  const atual = resp.tesouro_atrapalha;
  mostra(`<div class="rot ts-rot">Seu tesouro escondido</div>
    <h2>${T.length===1?"Você ama isto e quase nunca faz.":"Você ama estas coisas e quase nunca faz."}</h2>
    <div class="ts-trio" style="grid-template-columns:repeat(${T.length},1fr)">${T.map(k=>`<span>${foto(k,false)}${esc(CARTOES[k])}</span>`).join("")}</div>
    <p class="ts-q"><b>O que atrapalha?</b></p>
    <div class="ts-ops atr">${ATRAPALHA.map(t=>`<button class="btn sec ${atual===t?"sel":""}" type="button" onclick="tsAtrapalha(this)">${esc(t)}</button>`).join("")}</div>
    <button class="ts-pula" type="button" onclick="pular()">Pular →</button>`);
}
function guardaTesouro(){ if(typeof PREVIA==="undefined"||!PREVIA) return; try{ localStorage.setItem("7e_tesouro", JSON.stringify({ r1:r1(), r2:r2(), atrapalha:resp.tesouro_atrapalha || null, em:Date.now() })); }catch(e){} }   /* 08/12 · a Fase 7 usa (não some quando a Fase 1 recomeça a tela) */
function sair(){ resp.tesouro_completo = true; window.VOLTA_SUB = null; salvaLocal(); guardaTesouro(); avanca(); }

/* ---------- respostas ---------- */
window.tsVai = (f,n) => { click(); f==="r1" ? rodada1(n) : rodada2(n); };
window.tsR1 = (k,v) => { if(ocupado) return; click(); vibra(8);
  r1()[IDS[k]] = v; if(v!=="amo") delete r2()[IDS[k]];
  salvaLocal();
  /* 10/12 · hackathon F1: no máximo 10 perguntas no Tesouro (antes, até 20: a 2ª rodada repetia os cartões do "Amo").
     Quando ela toca "Amo", a pergunta "Quanto você faz isso?" aparece na mesma tela, no lugar das 4 respostas. */
  if(v==="amo" && !NA_TS){ const ops=document.getElementById("tsops"); if(ops){ const q=document.createElement("p"); q.className="ts-q"; q.textContent="E quanto você faz isso?";
      ops.before(q); ops.innerHTML=R2.map(([v2,t])=>`<button class="btn sec" type="button" onclick="tsR1b(${k},'${v2}')">${t}</button>`).join(""); return; } }
  if(k < CARTOES.length-1) return rodada1(k+1);
  { const L = amados(), n = L.findIndex(j=>!r2()[IDS[j]]); n>=0 ? rodada2(n) : fimTesouro(); } };
window.tsR1b = (k,v) => { if(ocupado) return; click(); vibra(8); r2()[IDS[k]] = v; salvaLocal();
  if(k < CARTOES.length-1) return rodada1(k+1);
  const L = amados(), n = L.findIndex(j=>!r2()[IDS[j]]); n>=0 ? rodada2(n) : fimTesouro(); };
window.tsR2 = (n,v) => { if(ocupado) return; click(); vibra(8);
  const L = amados(); r2()[IDS[L[n]]] = v; salvaLocal();
  if(n < L.length-1) return rodada2(n+1);
  fimTesouro(); };
window.tsAtrapalha = b => { if(ocupado) return; click(); vibra(8);
  resp.tesouro_atrapalha = b.textContent; resp.tesouro_atrapalha_de = amaQuaseNunca().map(k=>IDS[k]);
  /* 10/12 · hackathon F1: uma frase de acolhida quando ela conta o que atrapalha (antes, a tela só passava) */
  const t = b.textContent.trim(), ops = b.closest(".ts-ops"); b.classList.add("sel");
  const ACOLHE = {"Falta de tempo":"A falta de tempo pesa","Cansaço":"O cansaço pesa","Falta de dinheiro":"A falta de dinheiro pesa","Não tenho companhia":"Fazer sem companhia pesa","Esqueço de fazer":"Na correria, a gente esquece"};
  if(ops && ACOLHE[t]){ ops.insertAdjacentHTML("afterend", `<p class="ts-acolhe" role="status">Obrigada por me contar. ${ACOLHE[t]}, e tudo bem. Eu guardo isso com carinho.</p>`); ops.querySelectorAll("button").forEach(x=>x.disabled=true); return setTimeout(sair, 2200); }
  sair(); };

/* "Pular" no Tesouro pula só o cartão da tela (sem a pergunta "por quê?") */
const pularOriginal = window.pular;
window.pular = function(){
  const p = R[pos]; if(!p || p.t!=="tesouro") return pularOriginal();
  click();
  const em = window.TS_TELA || {};
  if(em.f==="r1"){ r1()[IDS[em.k]] = "pulou"; delete r2()[IDS[em.k]]; salvaLocal(); return em.k<CARTOES.length-1 ? rodada1(em.k+1) : (amados().length ? rodada2(0) : fimTesouro()); }
  if(em.f==="r2"){ const L=amados(); r2()[IDS[L[em.n]]] = "pulou"; salvaLocal(); return em.n<L.length-1 ? rodada2(em.n+1) : fimTesouro(); }
  if(em.f==="fim"){ resp.tesouro_atrapalha = "pulou"; return sair(); }
  resp.pulou_tesouro = true; sair();   /* na abertura: pula o tesouro inteiro */
};
/* guarda em que tela do tesouro ela está (para o "Pular") */
const marca = (f,o) => { window.TS_TELA = Object.assign({f},o); };
const _ab=abertura, _r1=rodada1, _r2=rodada2, _fim=fimTesouro;
abertura = () => { marca("abertura"); _ab(); };
rodada1 = k => { marca("r1",{k}); _r1(k); };
rodada2 = n => { marca("r2",{n}); _r2(n); };
fimTesouro = () => { marca("fim"); _fim(); };
if(NA_TS){ rodada2 = () => sair(); fimTesouro = () => sair(); }   /* 11/12 · encurtar F1: sem a 2ª pergunta e sem "O que atrapalha?" */

/* a tela do roteiro: continua de onde parou */
if(!PULAVEIS.includes("tesouro")) PULAVEIS.push("tesouro");   /* o botão "Pular" aparece em todas as telas do tesouro */
/* marca o corpo da página enquanto a tela do roteiro for o tesouro (some com a barra "Modo teste") */
const desenhaOriginal = window.desenha;
window.desenha = function(){ document.body.classList.toggle("ts-on", !!(R[pos] && R[pos].t==="tesouro")); document.body.classList.toggle("f12", !!(R[pos] && R[pos].f<=2 && R[pos].t!=="trava3")); return desenhaOriginal.apply(this, arguments); };
window.tela_tesouro = function(){
  const a = r1(), feitos = IDS.filter(id=>a[id]).length;
  /* 13/12 · Sala 33 · resumo único da F1 (Daniel 12h56): o "Seu retrato até aqui" do meio sai; a foto dela vai para o retrato do fim (fim1).
     O link da prévia de teste continua com o presentinho, para comparar. */
  const F1_UM = typeof CORR!=="undefined" && !!CORR && !(typeof TESTE_PREVIA!=="undefined" && TESTE_PREVIA);
  if(!feitos && !resp.f1_presente && !F1_UM){ const pr = presentinho(); if(pr) return pr; }
  if(!feitos) return abertura();
  if(feitos < IDS.length) return rodada1(IDS.findIndex(id=>!a[id]));
  const L = amados(), b = r2(), n = L.findIndex(k=>!b[IDS[k]]);
  if(n >= 0) return rodada2(n);
  return fimTesouro();
};

/* ---------- prévia: atalho direto para o Tesouro (#tesouro) ---------- */
function irTesouro(){ try{ document.querySelectorAll("#rgmodal,.cresceov,#flowov").forEach(e=>e.remove()); }catch(e){}
  entrou = true; ir(R.findIndex(x=>x.t==="tesouro")); window.scrollTo(0,0); }
window.irTesouro = irTesouro;
const poeBotao = () => { const bar=document.getElementById("prevnav"); if(!bar||bar.querySelector(".ts-atalho")) return;
  const b=document.createElement("button"); b.type="button"; b.className="ts-atalho"; b.textContent="Fase 1 · Tesouro escondido";
  b.onclick=()=>{ try{ click(); }catch(e){} bar.querySelectorAll("button").forEach(x=>x.classList.remove("on")); b.classList.add("on"); irTesouro(); try{ history.replaceState(null,"","#tesouro"); }catch(e){} };
  const f1=bar.querySelector('button[data-i="1"]'); f1 ? f1.after(b) : bar.appendChild(b); };
poeBotao(); setTimeout(poeBotao,500);
if(location.hash==="#tesouro") setTimeout(irTesouro,450);
})();
