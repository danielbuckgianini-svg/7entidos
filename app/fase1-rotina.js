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
const ICONE = {cafe:"☕",onibus:"🚌",cachorro:"🐕",louca:"🍽️",cozinho:"🍳",caminho:"🚶",cuido:"🤲",novela:"📺",plantas:"🪴",mercado:"🛒",igreja:"⛪",trabalho:"💼",
  manha:"🌅",almoco:"🍲",tarde:"☀️",noite:"🌙",varia:"🔀"};
const COM_IC = typeof TESTE_PREVIA!=="undefined" && TESTE_PREVIA;
const ic = k => COM_IC && ICONE[k] ? `<span class="rt-ic" aria-hidden="true">${ICONE[k]}</span>` : "";
const HORAS = [["manha","De manhã cedo, antes da casa acordar"],["almoco","Na hora do almoço"],["tarde","À tarde"],["noite","À noite"],["varia","Cada dia é diferente"]];
const css = document.createElement("style"); css.textContent = `
.rt-chips{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin:16px 0 18px}
.rt-chips button{all:unset;cursor:pointer;box-sizing:border-box;min-height:56px;padding:12px 16px;border-radius:16px;font:600 18px Manrope,system-ui,sans-serif;
  background:rgba(32,48,100,.55);border:2px solid rgba(228,232,246,.25);color:#f4ecdc;display:flex;align-items:center}
.rt-chips button.sel{background:#f5c542;border-color:#f5c542;color:#0a1128}
.rt-chips.col{flex-direction:column}
.rt-chips.col button{width:100%;justify-content:center}
/* 11/12 · conserto (no ar): no fundo claro, a opção escolhida não mudava de cor (o acerto de cor pintava por cima).
   Agora: opção clara com borda; escolhida em terracota, letra branca e ✓. */
html.idA .rt-chips button{background:#fff;border:2px solid #e6cdb9;color:#2B1D16;box-shadow:0 4px 14px -10px rgba(60,40,20,.45)}
html.idA .rt-chips button.sel{background:#B4532A;border-color:#B4532A;color:#fff}
.rt-chips button.sel::before{content:"✓";font-weight:900;margin-right:8px}
/* 11/12 · mais visual (só no link da prévia): um desenho em cada opção */
.rt-chips .rt-ic{font-size:26px;line-height:1;margin-right:10px}
.rt-chips button.sel .rt-ic{display:none}
.rt-chips.col button.tem-ic{justify-content:flex-start;padding-left:20px}`;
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
    <div class="rt-chips" id="rtc">${MOMENTOS.map(([k,t])=>`<button type="button" data-k="${k}" class="${r.momentos.includes(k)?"sel":""}${COM_IC?" tem-ic":""}">${ic(k)}${t}</button>`).join("")}</div>
    <button class="btn" type="button" id="rtok">Seguir</button>`, c=>{
    c.querySelectorAll("#rtc button").forEach(b=>b.onclick=()=>{ try{ click(); vibra(8); }catch(e){}
      const k=b.dataset.k, i=r.momentos.indexOf(k); if(i>=0) r.momentos.splice(i,1); else r.momentos.push(k); b.classList.toggle("sel",i<0); });
    c.querySelector("#rtok").onclick=()=>{ try{ click(); }catch(e){} guarda(); tela2(); }; });
  window.VOLTA_SUB = null; }
function tela2(){
  const r = resp.rotina;
  mostra(`<div class="rot">Fase 1 · O seu dia a dia</div><h2>Quando você tem um tempinho só seu?</h2>
    <div class="rt-chips col" id="rth">${HORAS.map(([k,t])=>`<button type="button" data-k="${k}" class="${r.hora===k?"sel":""}${COM_IC?" tem-ic":""}">${ic(k)}${t}</button>`).join("")}</div>`, c=>{
    c.querySelectorAll("#rth button").forEach(b=>b.onclick=()=>{ if(ocupado) return; try{ click(); vibra(10); }catch(e){}
      r.hora=b.dataset.k; b.classList.add("sel"); guarda(); ocupado=true; setTimeout(()=>{ ocupado=false; resp.rotina_completa=true; avanca(); },380); }); });
  window.VOLTA_SUB = tela1; }
window.tela_rotina = function(){ tela1(); };
if(typeof PULAVEIS!=="undefined" && !PULAVEIS.includes("rotina")) PULAVEIS.push("rotina");
})();
