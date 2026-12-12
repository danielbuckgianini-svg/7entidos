/* 28/11 · Barra de navegação SÓ DA PRÉVIA (pedido do Daniel): fica no topo e deixa pular direto para qualquer fase.
   No app oficial (7entidos.com.br sem ?previa) ela não aparece.
   Link direto para uma fase: termine o endereço com #fase1 … #fase7 (ex.: #fase5). */
(function(){
if(!(typeof TESTE_PREVIA!=="undefined"&&TESTE_PREVIA)) return;   /* 10/12 noite: ferramenta de teste, só no link da prévia (a versão nova está no ar para todas) */
const ok = f => typeof f==="function";
const vai = fn => { try{ document.querySelectorAll("#rgmodal,.cresceov,#flowov").forEach(e=>e.remove()); }catch(e){} try{ sessionStorage.setItem("7e_previa_fase1","1"); }catch(e){} window.F3_TESTE=0; window.LIB_PULA=1; /* 01/12: a barra da prévia pula a espera da liberação */ try{ fn(); }catch(e){ console.error(e); } window.LIB_PULA=0; };
const idx = (t,id) => R.findIndex(x=>x.t===t&&(id==null||x.id===id));
const FASES = [
 {n:"Início", f:()=>{ entrou=false; ir(-1); }},
 {n:"Fase 1 · Escolhas", f:()=>{ entrou=true; const k=idx("escala","chegada"); ir(k>=0?k:R.findIndex(x=>x.f===1&&x.t!=="brisa")); }},   /* 10/12: a tela "chegada" saiu da Fase 1; sem ela, ia para o Início (sem topo) */
 {n:"Fase 2 · Jogos", f:()=>{ entrou=true; ir(idx("abre2")); }},
 {n:"Fase 3 · Régua", f:()=>{ if(ok(window.rgSaiF4)) window.rgSaiF4(); if(ok(window.f3DaBrisa)) window.f3DaBrisa(); }},
 {n:"Fase 4 · Motivos", f:()=>{ if(ok(window.f4Motivos)) window.f4Motivos(); }},
 {n:"Fase 5 · Testes", f:()=>{ if(ok(window.rgSaiF4)) window.rgSaiF4(); if(ok(window.tiAbre)) window.tiAbre(); }},
 {n:"Fase 6 · Validação", f:()=>{ if(ok(window.rgSaiF4)) window.rgSaiF4(); if(ok(window.f6Abre)) window.f6Abre(); }},
 {n:"Fase 7 · Sensações (rascunho)", f:()=>{ if(ok(window.f7Abre)) window.f7Abre(); else ir("f5"); }}
];
/* 08/12 noite · pendência topo-cobre-texto-celular-0712 (só na prévia primeiro): 1) o topo (logo e nome da fase) fica com fundo
   azul-noite firme, para o texto que rola nunca aparecer por trás; 2) os botões de teste da prévia saem de cima do "Música" e não ficam
   um em cima do outro: "Liberação" e "Planos" viram botões redondos pequenos (só o desenho) no canto de baixo à direita, "Validar a prévia" fica ao lado do "Esconder teste";
   3) espaço embaixo da tela para o último botão da fase poder subir acima deles. */
const cssTopo=document.createElement("style");
cssTopo.textContent="html body .topo{background:linear-gradient(#0a1128 0,#0a1128 84%,rgba(10,17,40,0) 100%)!important}"+
  "html body .musicabtn{top:calc(104px + env(safe-area-inset-top))!important}"+   /* 08/12 · o Música fica dentro da faixa do topo (antes passava 21 px para baixo dela) */
 "html body #libbtn,html body #pl-prev{top:auto!important;right:8px!important;width:56px!important;height:56px!important;box-sizing:border-box!important;overflow:hidden!important;white-space:nowrap!important;padding:0 0 0 17px!important;display:flex!important;align-items:center!important;font-size:18px!important;word-spacing:80px!important}"+
 "html body #libbtn{bottom:calc(80px + env(safe-area-inset-bottom))!important}html body #pl-prev{bottom:calc(144px + env(safe-area-inset-bottom))!important}"+
 "html body .vbtn{top:auto!important;right:auto!important;left:178px!important;bottom:calc(8px + env(safe-area-inset-bottom))!important}"+
 "html body #palco{padding-bottom:150px!important}";
document.head.appendChild(cssTopo);
const css=document.createElement("style");
css.textContent=`#prevnav{position:fixed;left:0;right:0;top:0;z-index:60;display:flex;gap:6px;overflow-x:auto;padding:6px 8px;background:rgba(5,9,26,.96);border-bottom:1px solid rgba(245,197,66,.45);scrollbar-width:none}
#prevnav::-webkit-scrollbar{display:none}
#prevnav b{flex:none;align-self:center;font:700 12px "Space Mono",monospace;color:#f5c542;padding:0 4px}
#prevnav button{all:unset;flex:none;cursor:pointer;min-height:40px;padding:0 14px;border-radius:999px;font:800 15px Manrope,system-ui,sans-serif;color:#f4ecdc;background:rgba(32,48,100,.8);border:1.5px solid rgba(169,179,209,.35);display:inline-flex;align-items:center}
#prevnav button.on{background:#f5c542;color:#15110a;border-color:#f5c542}
#prevnav button[disabled]{opacity:.45;cursor:default}
body.prevnav{padding-top:var(--navh,54px)}
body.prevnav .voltar,body.prevnav .ouvirbrisa,body.prevnav .topo{margin-top:var(--navh,54px)!important}`;
document.head.appendChild(css);
const bar=document.createElement("nav"); bar.id="prevnav"; bar.setAttribute("aria-label","Navegação da prévia");
bar.innerHTML=`<b>PRÉVIA</b>`+FASES.map((x,i)=>`<button type="button" data-i="${i}" ${x.f?"":"disabled title=\"Ainda não construída\""}>${x.n}${x.f?"":" ("+(x.obs||"em breve")+")"}</button>`).join("");
document.body.appendChild(bar); document.body.classList.add("prevnav");
const altura=()=>document.body.style.setProperty("--navh",bar.offsetHeight+"px"); altura(); addEventListener("resize",altura);
const marca=i=>bar.querySelectorAll("button").forEach(b=>b.classList.toggle("on",+b.dataset.i===i));
bar.querySelectorAll("button").forEach(b=>b.onclick=()=>{ const i=+b.dataset.i, x=FASES[i]; if(!x.f) return; try{ click(); }catch(e){} marca(i); vai(x.f); try{ history.replaceState(null,"",i?"#fase"+i:location.pathname+location.search); }catch(e){} window.scrollTo(0,0); });
/* abrir direto por #faseN */
const m=/^#fase([1-7])$/.exec(location.hash);
if(m && sessionStorage.getItem("7e_hash_app")!=="1"){ const i=+m[1];   /* 12/12: o #faseN que o próprio app escreve (acompanha a fase) não faz a prévia pular para o começo da fase ao recarregar */ if(FASES[i]&&FASES[i].f){ marca(i); setTimeout(()=>vai(FASES[i].f),400); } }
})();
