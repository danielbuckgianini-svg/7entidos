/* =====================================================================
   7entidos · FASE 1 · A SUA ROTINA (08/12) · SÓ NA PRÉVIA
   Nova inteligência, Bloco 1, item 5: guardar os momentos que ela já vive no dia a dia
   (ônibus, cachorro, café, louça...) para o Coringa Rei pendurar as sugestões neles depois.
   Duas telas curtas, depois do Tesouro escondido. Nada aparece de volta para ela.
   TEXTOS APROVADOS pelo Daniel em 08/12 12h46 (voz: "ficam assim"; pendência rotina-textos-0812).
   Guardado em: resp.rotina, localStorage "7e_rotina" e na ficha (gaveta Gostos, id "f1:rotina", sem peças:
   não mexe nas chances do guarda-chuva; é só para o Rei).
   ===================================================================== */
(function(){
if(typeof PREVIA==="undefined" || !PREVIA) return;
const MOMENTOS = [["cafe","Tomo café"],["onibus","Pego ônibus ou condução"],["cachorro","Passeio com o cachorro"],["louca","Lavo a louça"],
  ["cozinho","Cozinho"],["caminho","Vou a pé a algum lugar"],["cuido","Cuido de alguém"],["novela","Vejo novela ou série"],
  ["plantas","Rego as plantas"],["mercado","Vou ao mercado ou à feira"],["igreja","Vou à igreja"],["trabalho","Trabalho fora de casa"]];
const HORAS = [["manha","De manhã cedo, antes da casa acordar"],["almoco","Na hora do almoço"],["tarde","À tarde"],["noite","À noite"],["varia","Cada dia é diferente"]];
/* 14/12 · app da Luzia (ambiente 2): momentos e horas a mais só dela (app/luzia/luzia.js). No app da Yara, LUZIA_ROTINA não existe e nada muda. */
const MOM = () => (window.LUZIA_ROTINA && LUZIA_ROTINA.momentos) ? MOMENTOS.concat(LUZIA_ROTINA.momentos) : MOMENTOS;
const HRS = () => (window.LUZIA_ROTINA && LUZIA_ROTINA.horas) ? LUZIA_ROTINA.horas.concat(HORAS) : HORAS;
const css = document.createElement("style"); css.textContent = `
.rt-chips{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin:16px 0 18px}
.rt-chips button{all:unset;cursor:pointer;box-sizing:border-box;min-height:56px;padding:12px 16px;border-radius:16px;font:600 18px Manrope,system-ui,sans-serif;
  background:rgba(32,48,100,.55);border:2px solid rgba(228,232,246,.25);color:#f4ecdc;display:flex;align-items:center}
.rt-chips button.sel{background:#f5c542;border-color:#f5c542;color:#0a1128}
.rt-chips.col{flex-direction:column}
.rt-chips.col button{width:100%;justify-content:center}`;
document.head.appendChild(css);
const guarda = () => {
  const r = resp.rotina || {};
  try{ localStorage.setItem("7e_rotina", JSON.stringify(Object.assign({quando:new Date().toISOString()}, r))); }catch(e){}
  try{ if(window.FICHA) FICHA.escreve(1,{id:"f1:rotina", tipo:"rotina", item:"rotina", rotulo:null, pecas:{}, forca:"forte",
    extra:{momentos:r.momentos||[], hora:r.hora||null, para:"coringa-rei"}}); }catch(e){}
  try{ salvaLocal(); }catch(e){} };
function tela1(){
  const r = resp.rotina = resp.rotina || {momentos:[]};
  mostra(`<div class="rot">Fase 1 · O seu dia a dia</div><h2>O que já faz parte do seu dia?</h2>
    <p class="sub">Toque em quantas quiser.</p>
    <div class="rt-chips" id="rtc">${MOM().map(([k,t])=>`<button type="button" data-k="${k}" class="${r.momentos.includes(k)?"sel":""}">${t}</button>`).join("")}</div>
    <button class="btn" type="button" id="rtok">Seguir</button>`, c=>{
    c.querySelectorAll("#rtc button").forEach(b=>b.onclick=()=>{ try{ click(); vibra(8); }catch(e){}
      const k=b.dataset.k, i=r.momentos.indexOf(k); if(i>=0) r.momentos.splice(i,1); else r.momentos.push(k); b.classList.toggle("sel",i<0); });
    c.querySelector("#rtok").onclick=()=>{ try{ click(); }catch(e){} guarda(); tela2(); }; });
  window.VOLTA_SUB = null; }
function tela2(){
  const r = resp.rotina;
  mostra(`<div class="rot">Fase 1 · O seu dia a dia</div><h2>Quando você tem um tempinho só seu?</h2>
    <div class="rt-chips col" id="rth">${HRS().map(([k,t])=>`<button type="button" data-k="${k}" class="${r.hora===k?"sel":""}">${t}</button>`).join("")}</div>`, c=>{
    c.querySelectorAll("#rth button").forEach(b=>b.onclick=()=>{ if(ocupado) return; try{ click(); vibra(10); }catch(e){}
      r.hora=b.dataset.k; b.classList.add("sel"); guarda(); ocupado=true; setTimeout(()=>{ ocupado=false; resp.rotina_completa=true; avanca(); },380); }); });
  window.VOLTA_SUB = tela1; }
/* 11/12 · encurtar F1 (ok Vicente+Nizan 12h10, só na prévia/Noite): as duas telas viram UMA, com foto em cima.
   Primeiro os momentos (quantos quiser), depois a hora (uma); "Seguir" acende quando ela escolhe a hora. */
function telaUnica(){
  const r = resp.rotina = resp.rotina || {momentos:[]};
  mostra(`<div class="rot">Fase 1 · O seu dia a dia</div>
    <div class="rt-foto"><img src="${CANVA_F}regua-hora-de-manha-cedo.png" alt=""><span>O seu dia a dia</span></div>
    <h2>O que já faz parte do seu dia?</h2><p class="sub">Toque em quantas quiser.</p>
    <div class="rt-chips rt-2" id="rtc">${MOM().map(([k,t])=>`<button type="button" data-k="${k}" class="${r.momentos.includes(k)?"sel":""}">${t}</button>`).join("")}</div>
    <h2 class="rt-h2">E quando você tem um tempinho só seu?</h2>
    <div class="rt-chips rt-2" id="rth">${HRS().map(([k,t])=>`<button type="button" data-k="${k}" class="${r.hora===k?"sel":""}">${t}</button>`).join("")}</div>
    <button class="btn" type="button" id="rtok">Seguir</button>`, c=>{
    c.querySelectorAll("#rtc button").forEach(b=>b.onclick=()=>{ try{ click(); vibra(8); }catch(e){}
      const k=b.dataset.k, i=r.momentos.indexOf(k); if(i>=0) r.momentos.splice(i,1); else r.momentos.push(k); b.classList.toggle("sel",i<0); });
    c.querySelectorAll("#rth button").forEach(b=>b.onclick=()=>{ try{ click(); vibra(10); }catch(e){}
      r.hora=b.dataset.k; c.querySelectorAll("#rth button").forEach(x=>x.classList.toggle("sel",x===b)); const av=c.querySelector("#rtfalta"); if(av) av.remove(); });
    c.querySelector("#rtok").onclick=()=>{ if(ocupado) return; if(!r.hora){ const h=c.querySelector("#rth"); const ok=c.querySelector("#rtok"); if(ok) ok.dataset.roRespondeu="1";   /* 22/12 · 6 testadores (B): não fica em "Preparando…"; diz o que falta */
      let av=c.querySelector("#rtfalta"); if(!av){ av=document.createElement("p"); av.id="rtfalta"; av.className="rt-falta"; av.setAttribute("role","alert"); av.textContent="Falta escolher quando você tem um tempinho só seu."; h.parentNode.insertBefore(av,h); } try{ h.scrollIntoView({behavior:"smooth",block:"center"}); }catch(e){} h.classList.remove("rt-pisca"); void h.offsetWidth; h.classList.add("rt-pisca"); return; } try{ click(); }catch(e){} guarda(); resp.rotina_completa=true; avanca(); }; });
  window.VOLTA_SUB = null; }
const css2 = document.createElement("style"); css2.textContent = `
.rt-falta{margin:4px 0 10px;color:#ffd38a;font-size:19px;font-weight:700}
.rt-foto{position:relative;margin:6px auto 14px;max-width:460px;aspect-ratio:5/2;border-radius:20px;overflow:hidden;box-shadow:0 18px 40px rgba(0,0,0,.45)}
.rt-foto img{width:100%;height:100%;object-fit:cover;object-position:50% 35%;display:block}
.rt-foto span{position:absolute;left:12px;bottom:12px;background:rgba(10,17,40,.78);color:#f4ecdc;font:600 18px "Nunito Sans",system-ui,sans-serif;padding:6px 14px;border-radius:999px}
.rt-h2{margin-top:6px}
.rt-chips.rt-2{display:grid;grid-template-columns:1fr 1fr;gap:8px;max-width:460px;margin-left:auto;margin-right:auto}
@keyframes rtpisca{30%{transform:scale(1.03);filter:brightness(1.35)}}
.rt-pisca button{animation:rtpisca .9s ease 2}
.rt-chips.rt-2 button{justify-content:center;text-align:center;padding:10px 10px;line-height:1.2}`;
document.head.appendChild(css2);
const NA_RT = typeof NOITE_ACENDE !== "undefined" && !!NOITE_ACENDE;
/* 19/12 · rejogo da Yara (Daniel): o "Pular" fixo cobria "Vou à igreja". Só no app da Yara, nesta tela ele desce para depois do "Seguir", fora de cima das opções. */
const css3 = document.createElement("style"); css3.textContent = `
html body.rt-yara:has(#rtc) #pularbtn:not(#x0):not(#x1):not(#x2):not([hidden]){position:static!important;transform:none!important;left:auto!important;right:auto!important;bottom:auto!important;top:auto!important;display:flex!important;width:fit-content!important;margin:8px auto calc(28px + env(safe-area-inset-bottom))!important}`;
document.head.appendChild(css3);
/* 22/12 · Vera (Luzia 3.5): na Luzia o "Pular" também desce para o fim da página (a classe continua com o nome "rt-yara") */
window.tela_rotina = function(){ try{ document.body.classList.toggle("rt-yara", !window.AMBIENTE || window.AMBIENTE === "luzia"); }catch(e){} NA_RT ? telaUnica() : tela1(); };
if(typeof PULAVEIS!=="undefined" && !PULAVEIS.includes("rotina")) PULAVEIS.push("rotina");
})();
