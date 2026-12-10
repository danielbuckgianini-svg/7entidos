/* =====================================================================
   7entidos · O QUE A FASE 6 JÁ SABE  (08/12, pendência fases67-teste-0812, Bloco 1)
   Junta num pacote só tudo o que as Fases 1 a 5 aprenderam, lido da ficha (7e_ficha).
   Regra do guarda-chuva: só LÊ. Não escreve em gaveta nenhuma e não muda nenhuma fase.
   Cada item traz de onde veio (fase) e o dia (data da pista), para a Fase 6 poder dizer
   "pelo que você mostrou na Fase X…". Nunca o nome da pessoa nem texto escrito por ela.

   window.F6_RESUMO() devolve:
     fase1: temas {natureza:2,…}, temaForte, gostos {sentido: rótulo}
     fase2: niveis {sentido: 0 a 1}, sentidoForte, repetiu [sentidos], pistasFortes [{rotulo, sentido, mostrou}]
     fase3: dez {rotulo, motivo}, notas [{numero, rotulo, motivo, certeza, palavra, sentido}], baixas [rótulos de 0 a 3]
     fase4: motivos [{id, nome, pontos}] (1º, 2º e 3º), situacoes (quantas respondeu)
     fase5: tipo {id, nome, pontos}
     naos: [rótulos recusados]
   O painel "O que a Fase 6 sabe" (botão na barra da prévia) aparece SÓ na prévia.
   ===================================================================== */
(function(){
if(typeof PREVIA==="undefined") return;

/* nomes do roteiro aprovado (https://claude.ai/artifact/LCdm4K35Azxwx1jVkZ7Vor) */
const MOT_NOME = {soc:"Quem eu amo", pau:"Desligar", sen:"A sensação", con:"Recompensa", jei:"Do meu jeito", des:"Desafio"};
const TIPO_NOME = {ext:"Sol de verão", abe:"Mar aberto", gen:"Jardim", org:"Raiz", cal:"Lago calmo"};
const TEMA_NOME = {natureza:"Natureza", pessoas:"Pessoas", aconchego:"Aconchego", calma:"Calma", alegria:"Alegria", memoria:"Memória"};
const SENT_NOME = {visao:"Visão", audicao:"Audição", tato:"Tato", olfato:"Olfato", paladar:"Paladar", equilibrio:"Equilíbrio", corpo:"Corpo"};
const NIVEL_MAX = {visao:8, equilibrio:8, audicao:5};   /* visão: DIF (8 níveis); equilíbrio: VEL (8); audição: PARES (usa resp.audicao_niveis quando existe) */

const vale = p => p && !p.recomecou;
const top = o => Object.keys(o).sort((a,b)=>o[b]-o[a])[0] || null;

function resumo(){
  if(!window.FICHA) return null;
  /* antes de ler, deixa a ficha em dia com o que está no celular (as mesmas funções que as fases já usam) */
  try{ if(typeof resp!=="undefined" && FICHA.daFases12) FICHA.daFases12(resp, typeof pos!=="undefined"?pos:null); }catch(e){}
  try{ if(typeof window.rgParaFicha==="function") window.rgParaFicha(); }catch(e){}
  const F = FICHA.carrega(), G = F.gavetas || {};
  const TM = window.F1_TEMAS;
  const R = {fase1:{temas:{}, temaForte:null, gostos:{}}, fase2:{niveis:{}, sentidoForte:null, repetiu:[], pistasFortes:[]},
             fase3:{dez:null, notas:[], baixas:[]}, fase4:{motivos:[], situacoes:0}, fase5:{tipo:null}, naos:[], origem:{}};

  /* ---------- Fase 1: os gostos e os 6 temas ---------- */
  (G.gostos||[]).filter(vale).forEach(p=>{ if(p.tipo!=="gosto"||!p.rotulo) return;
    const sid=(p.pecas&&p.pecas.sentidos||[])[0]; if(sid) R.fase1.gostos[sid]=p.rotulo;
    (TM?TM.temasDe(p.rotulo):[]).forEach(t=>{ R.fase1.temas[t]=(R.fase1.temas[t]||0)+1; }); });
  R.fase1.temaForte = top(R.fase1.temas);
  R.origem.fase1 = F.marcos && F.marcos.f1 || null;

  /* ---------- Fase 2: nível nos jogos, o que repetiu e as pistas fortes ---------- */
  let audMax = NIVEL_MAX.audicao; try{ if(typeof resp!=="undefined" && +resp.audicao_niveis) audMax=+resp.audicao_niveis; }catch(e){}
  (G.jogo||[]).filter(vale).forEach(p=>{ const sid=(p.pecas&&p.pecas.sentidos||[])[0], x=p.extra||{};
    if(p.tipo==="jogo" && sid){
      let max = sid==="audicao" ? audMax : NIVEL_MAX[sid];
      try{ if(sid==="equilibrio" && typeof resp!=="undefined" && +resp.equilibrio_niveis) max=+resp.equilibrio_niveis; }catch(e){}   /* 10/12: a prévia tem 3 níveis */
      if(max && x.nivel!=null && x.jogou!==false) R.fase2.niveis[sid]=Math.max(0,Math.min(1,(+x.nivel)/max));
      if(+x.repetiu>0) R.fase2.repetiu.push(sid); }
    if(p.forca==="forte" && (p.tipo==="preferencia-no-jogo" || p.tipo==="jogo-da-paola"))
      R.fase2.pistasFortes.push({rotulo:p.rotulo, sentido:sid||null, mostrou:x.mostrou||null}); });
  /* o sentido mais forte: o de maior nível; no empate, o que ela quis jogar de novo */
  const nv = Object.assign({}, R.fase2.niveis); R.fase2.repetiu.forEach(s=>{ nv[s]=(nv[s]||0)+0.01; });
  R.fase2.sentidoForte = top(nv);
  R.origem.fase2 = F.marcos && F.marcos.f2 || null;

  /* ---------- Fase 3: a régua (o seu 10 e as notas) ---------- */
  const regua=(G.regua||[]).filter(vale);
  regua.filter(p=>p.tipo==="regua" && p.extra && p.extra.numero!=null).forEach(p=>{ const x=p.extra;
    R.fase3.notas.push({numero:+x.numero, rotulo:p.rotulo||null, motivo:x.motivo_porque||null, certeza:x.certeza==null?null:+x.certeza,
      palavra:x.palavra||null, sentido:(p.pecas&&p.pecas.sentidos||[])[0]||null, forca:p.forca}); });
  regua.filter(p=>p.tipo==="coloque" && p.extra && p.extra.numero!=null).forEach(p=>{
    R.fase3.notas.push({numero:+p.extra.numero, rotulo:p.rotulo, motivo:null, certeza:null, palavra:null, sentido:(p.pecas&&p.pecas.sentidos||[])[0]||null, forca:p.forca, coloque:true}); });
  R.fase3.notas.sort((a,b)=>b.numero-a.numero);
  const dez = R.fase3.notas.find(n=>n.numero===10 && !n.coloque && n.rotulo);
  R.fase3.dez = dez ? {rotulo:dez.rotulo, motivo:dez.motivo} : null;
  R.fase3.baixas = R.fase3.notas.filter(n=>n.numero<=3 && n.rotulo).map(n=>n.rotulo);
  R.origem.fase3 = F.marcos && F.marcos.f3 || null;

  /* ---------- Fase 4: os motivos (1º vale 1, 2º vale meio; a régua com certeza ajuda com meio ponto) ---------- */
  const P={};
  regua.filter(p=>p.tipo==="motivo").forEach(p=>{ R.fase4.situacoes++;
    const a=p.pecas&&p.pecas.motivo, b=p.extra&&p.extra.segundo;
    if(a) P[a]=(P[a]||0)+1; if(b) P[b]=(P[b]||0)+0.5; });
  R.fase3.notas.forEach(n=>{ if(n.motivo && n.numero>=6 && n.certeza!=null && n.certeza>=0.5) P[n.motivo]=(P[n.motivo]||0)+0.5; });
  R.fase4.motivos = Object.keys(P).filter(k=>MOT_NOME[k]).sort((a,b)=>P[b]-P[a]).slice(0,3).map(k=>({id:k, nome:MOT_NOME[k], pontos:Math.round(P[k]*10)/10}));
  R.origem.fase4 = F.marcos && F.marcos.f4 || null;

  /* ---------- Fase 5: o tipo ---------- */
  const tp = regua.find(p=>p.tipo==="teste-imagens");
  let tid = tp && tp.rotulo, pts = tp && tp.extra && tp.extra.pontos;
  if(!tid){ try{ const t=JSON.parse(localStorage.getItem("7e_pistas_tracos")||"null"); if(t&&t.tipo){ tid=t.tipo; pts=t.pontos; } }catch(e){} }
  if(tid && TIPO_NOME[tid]) R.fase5.tipo = {id:tid, nome:TIPO_NOME[tid], pontos:pts||null};
  R.origem.fase5 = F.marcos && F.marcos.f5 || null;

  /* ---------- Os "nãos" (nunca viram pergunta nem sugestão) ---------- */
  (G.naos||[]).forEach(p=>{ (p.rotulos||[p.rotulo]).filter(Boolean).forEach(r=>R.naos.push(r)); });
  return R;
}
window.F6_RESUMO = resumo;
window.F6_NOMES = {MOT_NOME, TIPO_NOME, TEMA_NOME, SENT_NOME};

/* =================== painel só da prévia =================== */
if(!(typeof TESTE_PREVIA!=="undefined"&&TESTE_PREVIA)) return;
const esc = s => String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const css=document.createElement("style");
css.textContent=`#f6sabe{position:fixed;inset:0;z-index:9992;background:rgba(5,9,26,.97);overflow-y:auto;padding:calc(var(--navh,54px) + 16px) 16px 90px;color:#f4ecdc;font:400 18px/1.45 Manrope,system-ui,sans-serif}
#f6sabe .in{max-width:560px;margin:0 auto}
#f6sabe h2{font:700 26px/1.2 Georgia,serif;margin:0 0 6px;color:#f5c542}
#f6sabe .sub{color:#c9d1ea;margin:0 0 14px}
#f6sabe section{margin:12px 0;padding:14px 16px;border-radius:16px;background:rgba(32,48,100,.55);border:1px solid rgba(169,179,209,.3)}
#f6sabe h3{margin:0 0 6px;font:800 18px Manrope,system-ui,sans-serif;color:#f5c542}
#f6sabe ul{margin:4px 0;padding-left:20px}#f6sabe li{margin:3px 0}
#f6sabe .vazio{color:#ffb4a8}
#f6sabe button{all:unset;cursor:pointer;display:flex;align-items:center;justify-content:center;min-height:56px;width:100%;margin-top:14px;border-radius:16px;background:#f5c542;color:#15110a;font:800 18px Manrope,system-ui,sans-serif}`;
document.head.appendChild(css);
const pct = v => Math.round(v*100)+"%";
const linha = (t, v) => `<li>${esc(t)}: <b>${v==null||v===""?'<span class="vazio">ainda não tem</span>':esc(v)}</b></li>`;
const FNOME={forte:"forte",media:"média",fraca:"fraca"};
const DNOME={tema:"Fase 1 · tema",sentido:"Fase 2 · sentido",motivo:"Fases 3 e 4 · motivo",tipo:"Fase 5 · tipo"};
/* 08/12 · o guarda-chuva (guarda-chuva.js): as chances de cada hipótese, a força e as pistas de cada mecânica */
function guardaChuva(){ if(!window.GC) return "";
  GC.atualiza();
  const dims=Object.keys(GC.DIMS).map(d=>{ const L=GC.dist(d).slice(0,3);
    return `<li>${esc(DNOME[d])}: ${L.map((x,i)=>`${i?"":"<b>"}${esc(x.nome)} ${pct(x.p)}${i?"":"</b>"}`).join(" · ")} <b>(${FNOME[GC.forca(L[0].p)]})</b></li>`; }).join("");
  const z=GC.dez();
  const pf=GC.porFase(), mec=Object.keys(pf).sort().map(f=>`<li>Fase ${esc(f)}: ${Object.keys(pf[f]).map(t=>esc(t)+" "+pf[f][t]).join(" · ")}</li>`).join("");
  const ps=GC.pistas().slice(0,40).map(p=>`<li>F${esc(p.fase)} · ${esc(p.tipo)} · ${esc(p.rotulo)} <b>(${FNOME[p.forca]||esc(p.forca)})</b></li>`).join("");
  const st=GC.estado(), resp=st.ev.length, cor=(()=>{ const C=st.coringas||{}, ks=Object.keys(C); if(!ks.length) return linha("Respostas do Tira-Teima",""); const FMT={duas:"duas cenas",trio:"qual fica de fora",qmf:"quente, morno ou frio"};
    return `<li>Respostas do Tira-Teima:<ul>${ks.map(k=>{ const c=C[k]; return (c.perguntas||[]).map(q=>`<li>Fase ${esc(c.fase)} · ${esc(FMT[q.tipo]||q.tipo)}${q.pegadinha?" (pegadinha)":""}: ${esc(q.tipo==="qmf"?q.cenas[0]+" → "+q.resposta:q.resposta)}${q.acertou?" · o app apostou certo":" · o app apostou errado"}</li>`).join("")+(c.pulou?`<li>Fase ${esc(c.fase)}: ela tocou em "Agora não"</li>`:"")+(!(c.perguntas||[]).length&&!c.pulou?`<li>Fase ${esc(c.fase)}: nada em dúvida, não perguntou</li>`:""); }).join("")}</ul></li>`; })(), corr=Object.keys(st.corr).map(d=>GC.NOME[d][st.corr[d]]).join(" · ");
  /* lado a lado: o que veio de cada fase → o que a Fase 6 confirmou → o que a Fase 7 usa */
  const R=resumo()||{fase1:{},fase2:{},fase3:{},fase4:{motivos:[]},fase5:{}}, fora=st.fora||{};
  const veio={tema:R.fase1.temaForte&&TEMA_NOME[R.fase1.temaForte], sentido:R.fase2.sentidoForte&&SENT_NOME[R.fase2.sentidoForte], motivo:R.fase4.motivos[0]&&R.fase4.motivos[0].nome, tipo:R.fase5.tipo&&R.fase5.tipo.nome};
  const lado=[["Fase 1 · tema","tema"],["Fase 2 · sentido","sentido"],["Fase 3 · o seu 10","dez"],["Fases 3 e 4 · motivo","motivo"],["Fase 5 · tipo","tipo"]].map(([n,d])=>{
    if(d==="dez"){ const ok=z&&z.forca==="forte"; return `<li><b>${n}</b>: veio ${esc(z?z.rotulo:"nada")} → Fase 6: ${z?FNOME[z.forca]:"-"} → Fase 7: ${ok?"usa":"não usa"}</li>`; }
    const t=GC.topo(d), f=GC.forca(t.p), usa=f==="forte"&&!fora[d];
    return `<li><b>${n}</b>: veio ${esc(veio[d]||"nada")} → Fase 6: ${esc(t.nome)} ${pct(t.p)} (${FNOME[f]}${st.corr[d]?", confirmado por ela":""}${fora[d]?", ela tirou":""}) → Fase 7: ${usa?"usa":"não usa"}</li>`; }).join("");
  let f7=""; try{ const e7=JSON.parse(localStorage.getItem("7e_f7e")||"null"); if(e7){ const dd=e7.dias&&Object.values(e7.dias).pop()||{}; f7=`<li>Sensação do dia: ${esc(dd.sens||"-")} · Flow: ${esc(dd.flow||"-")}${dd.nota!=null?" · nota "+dd.nota:""}</li><li>Hall da Fama: ${esc((e7.hall||[]).join(" · ")||"-")}</li>`; } }catch(e){}
  return `<section><h3>Da Fase 1 à 7, lado a lado</h3><ul>${lado}${f7}</ul></section><section><h3>Guarda-chuva · o que a inteligência acha agora</h3><p class="sub">Meta para abrir a Fase 7: ${pct(GC.META)} em cada hipótese. Forte = chegou à meta · média = 50% ou mais · fraca = abaixo.</p>
    <ul>${dims}${linha("O seu 10",z?z.rotulo+" ("+FNOME[z.forca]+")":"")}${linha("Respostas do Akinator até agora",resp)}${cor}${linha("Correções dela (sempre vencem)",corr)}${linha("Falta certeza em",GC.duvidas().map(d=>DNOME[d]).join(" · "))}</ul></section>
    <section><h3>Suco de cada mecânica (quantas pistas)</h3>${mec?`<ul>${mec}</ul>`:'<p class="vazio">Ainda não tem pistas.</p>'}</section>
    <section><h3>As pistas e a força de cada uma</h3>${ps?`<ul>${ps}</ul>`:'<p class="vazio">Ainda não tem pistas.</p>'}</section>`; }
function mostra(){
  const R = resumo(); let el=document.getElementById("f6sabe"); if(el) el.remove();
  el=document.createElement("div"); el.id="f6sabe"; el.setAttribute("role","dialog"); el.setAttribute("aria-label","O que a Fase 6 já sabe");
  if(!R){ el.innerHTML=`<div class="in"><h2>A ficha ainda não abriu</h2><button type="button">Fechar</button></div>`; }
  else {
    const t1=Object.keys(R.fase1.temas).sort((a,b)=>R.fase1.temas[b]-R.fase1.temas[a]).map(k=>TEMA_NOME[k]+" "+R.fase1.temas[k]).join(" · ");
    const nv=Object.keys(R.fase2.niveis).map(k=>SENT_NOME[k]+" "+pct(R.fase2.niveis[k])).join(" · ");
    const notas=R.fase3.notas.filter(n=>n.rotulo).slice(0,11).map(n=>`<li>${n.numero} · ${esc(n.rotulo)}${n.motivo?" ("+esc(MOT_NOME[n.motivo]||n.motivo)+")":""}${n.coloque?" · cena da régua":""}</li>`).join("");
    el.innerHTML=`<div class="in">
      <h2>O que a Fase 6 já sabe</h2>
      <p class="sub">Só na prévia. É o que as Fases 1 a 5 deixaram na ficha deste celular. A pessoa nunca vê esta tela.</p>
      ${guardaChuva()}
      <section><h3>Fase 1 · Escolhas</h3><ul>${linha("Tema mais forte",R.fase1.temaForte&&TEMA_NOME[R.fase1.temaForte])}${linha("Os 6 temas",t1)}${linha("Escolhas",Object.keys(R.fase1.gostos).length?Object.keys(R.fase1.gostos).length+" de 7":"")}</ul></section>
      <section><h3>Fase 2 · Jogos</h3><ul>${linha("Sentido mais forte",R.fase2.sentidoForte&&SENT_NOME[R.fase2.sentidoForte])}${linha("Nível nos jogos",nv)}${linha("Jogou de novo",R.fase2.repetiu.map(s=>SENT_NOME[s]).join(", "))}${linha("Pistas fortes dos jogos",R.fase2.pistasFortes.map(p=>p.mostrou||p.rotulo).join(" · "))}</ul></section>
      <section><h3>Fase 3 · Régua</h3><ul>${linha("O seu 10",R.fase3.dez&&R.fase3.dez.rotulo)}</ul>${notas?`<ul>${notas}</ul>`:'<p class="vazio">Ainda não tem notas da régua.</p>'}</section>
      <section><h3>Fase 4 · Motivos</h3><ul>${linha("1º motivo",R.fase4.motivos[0]&&R.fase4.motivos[0].nome)}${linha("2º motivo",R.fase4.motivos[1]&&R.fase4.motivos[1].nome)}${linha("3º motivo",R.fase4.motivos[2]&&R.fase4.motivos[2].nome)}${linha("Situações respondidas",R.fase4.situacoes||"")}</ul></section>
      <section><h3>Fase 5 · Testes</h3><ul>${linha("Tipo",R.fase5.tipo&&R.fase5.tipo.nome)}</ul></section>
      <section><h3>Os "nãos"</h3><ul>${linha("Recusou",R.naos.slice(0,8).join(" · "))}</ul></section>
      <button type="button">Fechar</button></div>`;
  }
  el.querySelector("button:last-of-type").onclick=()=>el.remove();
  document.body.appendChild(el);
}
window.f6MostraSabe = mostra;
/* botão na barra da prévia */
function poeBotao(){ const bar=document.getElementById("prevnav"); if(!bar||bar.querySelector("[data-f6sabe]")) return;
  const b=document.createElement("button"); b.type="button"; b.dataset.f6sabe="1"; b.textContent="O que a Fase 6 sabe"; b.onclick=mostra; bar.appendChild(b); }
poeBotao(); setTimeout(poeBotao,800);
if(location.hash==="#f6sabe") setTimeout(mostra,900);
})();
