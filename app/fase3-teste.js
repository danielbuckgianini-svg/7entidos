/* =====================================================================
   7entidos · FASE 3 · MECÂNICA 4: O TESTE DE IMAGENS  (branch fase3-regua, só na prévia)
   Bloco 4 (27/11):
   1. "Duelo das sensações": 2 fotos lado a lado, ela toca na que tem mais a ver com ela.
      20 duplas, 5 por dia, em 4 dias. Cada dupla mede 1 dos 5 traços (4 duplas por traço).
      A 1ª foto de cada dupla conta para o traço; a 2ª, para o lado oposto. Os dois lados são bons.
   2. Variações em dias diferentes que NÃO pesam no resultado: "Desliza" (dia 2), "Galeria" (dia 3),
      "Quiz Qual sensação é você?" (dia 4, com "Trocar pergunta").
   3. Resultado: 5 tipos, só o tipo e uma frase + o aviso.
   4. "Compartilhar": cartão bonito só com o tipo, para WhatsApp e Instagram, com o link do YouTube.
   5. A pontuação dos 5 traços fica guardada SÓ no celular, como pista para a régua e as próximas fases.
      Nunca mostra números nem gráfico para ela.
   Depende de fase3-regua.js (rgTopo, rgModal, rgAviso, rgFotoHTML, RG_CANVA, RG_LIVRE).
   ===================================================================== */
(function(){
if(typeof F3_ABERTA==="undefined" || typeof window.rgTopo!=="function") return;

const CHAVE_TI = window.RG_TESTE ? "7e_teste_img_teste" : "7e_teste_img";
/* (tiZera também é chamado pelo "Recomeçar a Fase 3" do modo teste) */
const YT = "https://www.youtube.com/@7Entidos";
const TRACOS = ["ext","abe","gen","org","cal"];   /* ordem dos tipos (também usada para desempatar) */
const DUPLAS = {
 ext:[["festa com amigos dançando","jantar a dois à luz de velas"],["praia cheia num domingo de sol","praia vazia de manhã cedo"],["roda de samba ao vivo","música baixinha no fone, em casa"],["almoço de família com mesa grande","café sozinha na varanda"]],
 abe:[["prato que nunca provou","prato favorito de sempre"],["trilha num lugar desconhecido","caminhada no caminho de sempre"],["museu de arte moderna","passeio na praça do bairro"],["aprender a pintar com tinta","ver a novela preferida"]],
 org:[["agenda colorida e organizada","dia livre, sem planos"],["armário arrumado por cores","roupas para dobrar depois"],["lista de compras pronta","escolher no mercado na hora"],["viagem com roteiro","mochila pronta, sem destino"]],
 gen:[["ajudar a vizinha com as sacolas","defender sua opinião numa reunião"],["cuidar das plantas","ganhar um jogo de tabuleiro"],["cozinhar para os outros","ser servida num restaurante"],["abraço de reconciliação","dizer \"não\" com firmeza"]],
 cal:[["tranquila olhando a chuva forte","chorando de emoção num filme"],["lendo calma no avião","segurando a mão de alguém no avião"],["fila longa, sem pressa","olhando o relógio na fila"],["de olhos fechados, ouvindo o mar","gritando na montanha-russa"]]
};
/* 10/12 · avaliação do time, item 19 (só na prévia): fotos do dia a dia de gente 45+. Sai a montanha-russa,
   entra a torcida gritando no gol, no bar (foto real que já está no app). A resposta guardada é por posição: nada muda nela. */
if(typeof CORR!=="undefined" && CORR) DUPLAS.cal[3][1]="pulando ondas no mar";   /* 12/12 · Bento: no lugar do gol (não há foto só de mulheres); o mesmo mar, calma x agito */
const TIPOS = {
 ext:{e:"☀️",n:"Sol de verão",f:"Você ilumina qualquer lugar e se enche de energia com gente por perto.",cor:"#ffcf3f"},
 abe:{e:"🌊",n:"Mar aberto",f:"Curiosa, você adora provar, ver e sentir o que ainda não conhece.",cor:"#5ec8ff"},
 gen:{e:"🌸",n:"Jardim",f:"Você cuida de quem está em volta, e o carinho é o seu jeito de sentir.",cor:"#ff86c0"},
 org:{e:"🌳",n:"Raiz",f:"Organizada e firme, você gosta de saber onde está pisando.",cor:"#6fe0a0"},
 cal:{e:"🏞️",n:"Lago calmo",f:"Você tem uma calma rara: sente tudo, mas sem perder a paz.",cor:"#a6c8ff"}
};
const tiEm = T => (typeof NA_NOITE!=="undefined"&&NA_NOITE) ? "" : T.e;   /* 11/12 · correção: na Noite, sem o emoji (a foto do resultado já está logo abaixo) */
const tiEmT = T => (typeof NA_NOITE!=="undefined"&&NA_NOITE) ? "" : T.e+" ";
const AVISO = "";   /* 10/12 · hackathon, conflito 1: sai "inspirado em estudos de personalidade" */
/* QUIZ (variação do dia 4, não pesa) · PROVISÓRIO, para o Daniel validar: perguntas usando as fotos das duplas */
const QUIZ = [
 {q:"Qual cena tem mais a cara do seu domingo?", o:["praia cheia num domingo de sol","café sozinha na varanda","almoço de família com mesa grande"]},
 {q:"Onde você queria estar agora?", o:["trilha num lugar desconhecido","de olhos fechados, ouvindo o mar","roda de samba ao vivo"]},
 {q:"Qual dessas te deixa mais leve?", o:["cuidar das plantas","armário arrumado por cores","dia livre, sem planos"]},
 {q:"Qual programa você escolheria hoje?", o:["museu de arte moderna","ver a novela preferida","jantar a dois à luz de velas"]},
 {q:"Qual tem mais o seu jeito de viajar?", o:["viagem com roteiro","mochila pronta, sem destino","lendo calma no avião"]}
];
const VARIACAO = {2:"desliza",3:"galeria",4:"quiz"};   /* dia do teste → variação (dia 1 não tem) */

const slug = window.rgSlug, CANVA = window.RG_CANVA;
const arqDe = t => "teste-"+slug(t)+".jpg";
const NA_NOITE = typeof NOITE_ACENDE !== "undefined" && !!NOITE_ACENDE;   /* 11/12 · Noite que acende (tela 6 do Bento, frases do Nizan aprovadas 09h14) */
/* 11/12 · Sala 33 (faixas 2 a 4): ajustes da Fase 5 SÓ NA PRÉVIA (?previa ou fora do 7entidos.com.br). No oficial nada muda. */
const SO_PREVIA = typeof NOITE_ACENDE !== "undefined" && !!NOITE_ACENDE;   /* 11/12 · vai junto com a Noite */
const TI_TOPO = SO_PREVIA ? " ti-topo" : "";   /* faixa 4: marca as telas de pergunta da F5 (o palco as prende no alto, ver o CSS) */
const fotoDe = (t,cls) => window.rgFotoHTML(CANVA+arqDe(t), arqDe(t), cls);
const TODAS = TRACOS.flatMap(k=>DUPLAS[k].flat());
/* lista para o relatório de fotos (Bloco 3): arquivo e onde aparece */
window.tiListaFotos = () => TRACOS.flatMap(k=>DUPLAS[k].flatMap(([a,b])=>[[arqDe(a),"Teste de imagens · "+k],[arqDe(b),"Teste de imagens · "+k]]))
  .concat(TRACOS.map(k=>["teste-tipo-"+slug(TIPOS[k].n)+".jpg","Resultado do teste · "+TIPOS[k].n]));

/* ---------- o que fica guardado (só no celular) ---------- */
let TI=null;
function tiNovo(){ return {v:1,dia:0,resp:{},pontos:{ext:0,abe:0,gen:0,org:0,cal:0},var:{},datas:[],tipo:null,intro:false,passo:0}; }
window.tiRecarrega = function(){ TI=null; tiCarrega(); };   /* 12/12 · Voltar uma tela: relê do celular as respostas que voltaram */
function tiCarrega(){ if(TI) return TI; try{ TI=JSON.parse(localStorage.getItem(CHAVE_TI)||"null"); }catch(e){} if(!TI||TI.v!==1) TI=tiNovo(); return TI; }
function tiSalva(){ try{ localStorage.setItem(CHAVE_TI,JSON.stringify(TI));
  /* pista para a régua e as próximas fases (nunca aparece para ela) */
  localStorage.setItem("7e_pistas_tracos",JSON.stringify({pontos:TI.pontos,respondidas:Object.keys(TI.resp).length,tipo:TI.negou?null:TI.tipo})); }catch(e){} }   /* o "não" dela manda: sem tipo para as outras fases */
function hoje(){ if(typeof window.rgHojeStr==="function") return window.rgHojeStr(); const d=new Date(); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }
window.tiEstado = () => { tiCarrega(); return {diasFeitos:TI.dia, pronto:TI.dia>=4, hojeFeito:TI.datas.includes(hoje()), tipo:TI.tipo}; };
window.tiPontos = () => { tiCarrega(); return Object.assign({},TI.pontos); };
window.tiZera = () => { TI=tiNovo(); tiSalva(); };
/* as 5 duplas de um dia (dia 1 a 4): uma de cada traço, em ordem que muda a cada dia */
/* 10/12 · Vicente 5.3 (Bloco E, SÓ NA PRÉVIA): o que ela recusou desde a Fase 3 (gaveta dos "nãos") não volta no teste */
const tiRecusou = t => { try{ return !!(PREVIA && window.FICHA && FICHA.recusouTexto && FICHA.recusouTexto(t)); }catch(e){ return false; } };
function duplasDoDia(d){ const k=d-1; const ord=TRACOS.slice(k%5).concat(TRACOS.slice(0,k%5)); return ord.map(t=>({t,i:k,a:DUPLAS[t][k][0],b:DUPLAS[t][k][1]})).filter(x=>!tiRecusou(x.a)&&!tiRecusou(x.b)); }
function tiTipo(){ let best=TRACOS[0]; TRACOS.forEach(t=>{ if(TI.pontos[t]>TI.pontos[best]) best=t; }); return best; }

/* ---------- estilos ---------- */
const css=document.createElement("style"); css.textContent=`
.ti-par{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:12px 0 10px}
.ti-par .rg-opf .rg-ft{aspect-ratio:3/4}
/* 22/12 · 6 testadores (E): com a fala da Brisa em cima, as duas fotos (1/2, bem altas) empurravam os nomes para fora da tela. Com a fala, ficam mais baixas */
html #palco .rg-reforco ~ .ti-par .rg-opf .rg-ft{aspect-ratio:auto!important;height:clamp(170px,calc(100svh - 500px),340px)!important}
.ti-vs{font:800 16px "Space Mono",monospace;color:var(--azul);margin:-2px 0 6px}
.ti-pontos{display:flex;gap:8px;justify-content:center;margin:4px 0 6px}
.ti-pontos i{width:12px;height:12px;border-radius:50%;background:rgba(169,179,209,.25)}
.ti-pontos i.on{background:var(--ouro)}
.ti-uma{width:min(330px,86%);margin:10px auto 14px;border-radius:24px;overflow:hidden;position:relative;border:2px solid rgba(245,197,66,.5);touch-action:pan-y;transition:transform .25s}
.ti-uma .rg-ft{aspect-ratio:4/5}
.ti-uma .rg-cap{position:absolute;left:0;right:0;bottom:0;padding:34px 14px 14px;font-size:20px;font-weight:800;color:#fff;background:linear-gradient(180deg,transparent,rgba(5,9,26,.92) 55%)}
.ti-sn{display:grid;grid-template-columns:1fr 1fr;gap:12px;max-width:380px;margin:0 auto}
.ti-sn .btn{min-height:56px;font-size:18px}
.ti-deonde{font-size:18px;line-height:1.4;margin:10px 0 0;opacity:.95}.ti-conf{margin:14px 0 6px}.ti-conf h3{font:600 22px Fraunces,Georgia,serif;margin:0 0 8px}.ti-confbt{display:flex;flex-direction:column;gap:10px;max-width:380px;margin:0 auto}
.ti-gal{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0 14px}
.ti-gal button{all:unset;cursor:pointer;position:relative;border-radius:14px;overflow:hidden;border:2px solid transparent}
.ti-gal .rg-ft{aspect-ratio:1}
.ti-gal button.sel{border-color:var(--ouro);box-shadow:0 0 16px rgba(245,197,66,.5)}
.ti-gal button.sel::after{content:"✓";position:absolute;top:50%;left:50%;transform:translate(-50%,-62%);width:54px;height:54px;border-radius:50%;background:var(--ouro);color:#15110a;font-size:32px;font-weight:900;display:grid;place-items:center;box-shadow:0 4px 14px rgba(0,0,0,.45)}   /* 10/12 · hackathon F5: ✓ grande no meio da foto */
.ti-gal button.quase::after{content:"?";background:#fff}
.ti-gal small{position:absolute;left:0;right:0;bottom:0;padding:14px 6px 6px;font-size:12px;font-weight:700;line-height:1.2;color:#fff;background:linear-gradient(180deg,transparent,rgba(5,9,26,.9) 50%)}
.ti-quiz{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0 12px}
.ti-quiz .rg-opf .rg-ft{aspect-ratio:3/5}
.ti-quiz .rg-opf .rg-cap{font-size:14px;padding:24px 8px 8px}
.ti-res{max-width:440px;margin:6px auto;padding:22px 18px;border-radius:26px;background:rgba(17,27,61,.85);border:2px solid var(--k);box-shadow:0 0 40px color-mix(in srgb,var(--k) 30%,transparent)}
.ti-res .ti-em{font-size:64px;line-height:1}
.ti-res h2{font:800 clamp(34px,10vw,46px)/1.1 Fraunces,Georgia,serif;color:var(--k);margin:8px 0 10px}
.ti-res p{font-size:20px;line-height:1.5;margin:0}
.ti-res .ti-ft{width:100%;aspect-ratio:16/10;border-radius:18px;margin:14px 0 0}
.ti-revela{max-width:440px;margin:6px auto;padding:20px 16px 22px;border-radius:26px;text-align:center;background:radial-gradient(circle at 50% 0,rgba(245,197,66,.22),rgba(17,27,61,.92) 60%);border:2px solid #f5c542;box-shadow:0 0 48px rgba(245,197,66,.35);animation:tiRevela 1.1s ease-out both}
.ti-revela .ti-rv-top{font:700 18px/1.3 'Space Mono',monospace;color:#f5c542;letter-spacing:.04em;text-transform:uppercase;margin:0 0 12px}
.ti-revela .ti-ft{width:100%;aspect-ratio:4/3;border-radius:18px;margin:0 0 12px}
.ti-revela .ti-em{font-size:56px;line-height:1}
.ti-revela h2{font:800 clamp(34px,10vw,46px)/1.1 Fraunces,Georgia,serif;color:#f5c542;margin:6px 0 10px}
.ti-revela .ti-rv-f{font-size:21px;line-height:1.45;margin:0}
.ti-revela .ti-rv-f2{font-size:19px;line-height:1.45;margin:10px 0 0;opacity:.9}
@keyframes tiRevela{0%{opacity:0;transform:scale(.92);filter:brightness(1.8)}100%{opacity:1;transform:none;filter:none}}
@media (prefers-reduced-motion:reduce){.ti-revela{animation:none}}
.ti-aviso{font-size:15px;color:var(--azul);margin:12px auto 0;max-width:420px}
.ti-faltam{text-align:center;font-size:20px;font-weight:700;color:var(--luz-acao,#f5c542);margin:2px 0 10px}
.ti-com{display:flex;flex-direction:column;gap:10px;max-width:380px;margin:16px auto 0}
/* 14/12 · Vera: "Mandar para uma amiga" colado no "Seguir para a Fase 6" abria o compartilhar sem querer: agora fica bem separado, embaixo */
.ti-com .ti-manda{margin-top:44px;align-self:center}
/* 11/12 · Sala 33, faixa 2 (só na prévia, html.noiteA): no Quiz o nome da foto aparecia 2 vezes (a pílula da Noite + o texto,
   que o acessivel.css forçava a 18 px). Fica só a pílula. */
html.noiteA .ti-quiz .rg-opf .rg-cap{font-size:0!important}
html.noiteA .ti-quiz .rg-opf .rg-cap{padding:40px 4px 6px!important}
html.noiteA .ti-quiz .rg-opf .rg-cap::before{width:100%;box-sizing:border-box;padding:6px 6px!important;hyphens:none}
/* 11/12 · Sala 33, faixa 4 (só na prévia): o palco centralizava na altura, então a pergunta subia ou descia conforme o tamanho da tela.
   Nas telas de pergunta da F5 (rótulo com .ti-topo, que só existe na prévia) o conteúdo fica preso no alto: a pergunta fica sempre no mesmo lugar. */
#palco:has(.ti-topo){align-items:start}
`; document.head.appendChild(css);

/* ---------- a entrada do teste (chamada pelo mapa da Fase 3) ---------- */
const TP5 = () => typeof TESTE_PREVIA!=="undefined" && !!TESTE_PREVIA;
/* 13/12 · Sala 33 · F5 curta (Daniel 12h41): 10 duplas (2 por traço) em 2 partes, sem Galeria nem Quiz (não pesavam no resultado),
   sem pausa entre as partes. O tipo dela sai das mesmas duplas de antes (as 2 primeiras de cada traço). O link da prévia de teste continua com 20. */
const F5C = () => typeof CORR!=="undefined" && !!CORR && !TP5();
const F5_DUPLAS = () => F5C() ? 10 : 20;
/* 13/12 · teste Ester/Daniel: "dupla 3 de 10" mas a fase acabava na 9ª. A dupla com algo que ela recusou sai da fila (duplasDoDia),
   então o número e o total contam as duplas que ela vê de verdade (partes 1 e 2 na F5 curta; 1 a 4 no link da prévia de teste). */
const tiDiasTot = () => F5C() ? 2 : 4;
function tiTotDuplas(){ let n=0; for(let d=1; d<=tiDiasTot(); d++) n+=duplasDoDia(d).length; return n||F5_DUPLAS(); }
function tiNumDupla(c){ let n=0; for(let d=1; d<(c.dia||1); d++) n+=duplasDoDia(d).length; return n+(c.i||0)+1; }
/* quem já estava no meio da F5 antiga: o que passou da parte 2 conta como fim */
function tiCorta(){ if(!F5C() || (TI.dia>=4 && !TI.emCurso)) return false; const c=TI.emCurso;
  if(TI.dia>=2 || (c && c.dia>2)){ if(c) delete TI.emCurso; TI.dia=4; TI.tipo=tiTipo(); tiSalva(); try{ window.FICHA&&FICHA.marcaFase&&FICHA.marcaFase(5); }catch(e){} return true; } return false; }   /* 12/12 · Sala 33 B: o link da prévia de teste (não o oficial) */
window.tiAbre = function(){ tiCarrega(); entrou=true; pos=R.length-1; if(tiCorta()) return tiResultado(true);
  if(TI.dia>=4 && !TI.emCurso) return TP5() ? tiIntro() : tiResultado();   /* 12/12 · Sala 33 B: no oficial (PREVIA = NOVO_NO_AR) a abertura com "Começar de novo" APAGAVA a F5 já feita; agora quem terminou vê o resultado */   /* 06/12 (fase5Erro1452): na prévia, a Fase 5 nunca abre direto no resultado */
  if(!TI.emCurso){ /* começa um novo dia do teste */
    if(!window.RG_LIVRE && TI.datas.includes(hoje())) return tiVolteAmanha();
    TI.emCurso={dia:TI.dia+1, i:0, fase:"duelo"}; tiSalva(); }
  /* 12/12 · erro 15 (Daniel 14h04): sem tela de abertura com "Começar". O jogo começa direto no 1º duelo de verdade,
     com a fala da Brisa em cima; o 1º toque já é a 1ª escolha (e o par da abertura não existe mais, então não volta na fila). */
  if(!TI.intro){ if(TP5()) return tiIntro(); TI.intro=true; tiSalva(); }
  tiPasso(); };
const tiAbre0 = window.tiAbre;   /* a mesma, sem o gancho do Coringa (para passar de uma parte à outra sem abrir Coringa) */
/* 06/12 · o mapa da Fase 5 (só na prévia): é a abertura, com "Começar"/"Continuar" e o fim só por um botão separado */
window.tiMapa5 = function(){ tiCarrega(); entrou=true; pos=R.length-1; tiIntro(); };
const tiFeito = () => TI.dia>=4 && !TI.emCurso;
const voltaMapa = () => PREVIA ? `<button class="btn sec" type="button" onclick="click();tiMapa5()">Voltar ao mapa da Fase 5</button>` : `<button class="btn sec" type="button" onclick="click();f3Mapa3()">Voltar ao mapa da Fase 3</button>`;
function tiIntro(){ window.rgTopo("teste de imagens");
  mostra(`<div class="rot">Fase 5 · Testes</div>
    <div class="rg-reforco"><img src="${BRISA}" alt="Brisa"><p><small>Brisa</small>Vou te mostrar duas fotos de cada vez. Toque na que tem mais a ver com você.</p></div>
    ${window.RG_LIVRE&&window.botaoBrisa?botaoBrisa("brisa-012.mp3","Vou te mostrar duas fotos de cada vez. Toque na que tem mais a ver com você. Não tem certo nem errado: os dois lados são bons. São quatro partes curtas. Se precisar parar, você continua de onde parou."):""}
    <h2 class="rg-q">Duelo das sensações</h2>
    <p class="sub">Não tem certo nem errado: os dois lados são bons. ${window.RG_LIVRE?"São "+tiTotDuplas()+" duplas rápidas, uma tela cada. Se precisar parar, você continua de onde parou.":"São 5 duplas por dia, em 4 dias."}</p>
    <div class="ti-par" aria-hidden="true">${fotoDe("praia cheia num domingo de sol","")}${fotoDe("praia vazia de manhã cedo","")}</div>
    ${PREVIA&&(TI.dia>0||TI.emCurso)?`<div class="ti-pontos" aria-label="${TI.dia} de 4 partes feitas">${[1,2,3,4].map(k=>`<i class="${k<=TI.dia?"on":""}"></i>`).join("")}</div>`:""}
    <div class="ti-com"><button class="btn" type="button" onclick="click();tiComeca()">${TP5()&&tiFeito()?"Começar de novo":PREVIA&&(TI.dia>0||(TI.emCurso&&TI.emCurso.i>0))?"Continuar":"Começar"}</button>
    ${(typeof TESTE_PREVIA!=="undefined"&&TESTE_PREVIA)?`<button class="btn sec" type="button" onclick="click();tiVerFim()">Ver o fim da Fase 5 (só na prévia)</button>`:""}</div>`); }
window.tiComeca = function(){ if(TP5()&&tiFeito()){ TI=tiNovo(); }   /* 12/12 · Sala 33 B: só no link da prévia de teste (antes PREVIA, que vale no oficial) */   /* prévia: já tinha terminado → recomeça do início */
  TI.intro=true; tiSalva(); tiPasso(); };
/* só na prévia: ver o resultado sem fazer o teste (se ainda não fez, mostra o tipo que sairia com as respostas até agora) */
window.tiVerFim = function(){ tiCarrega(); entrou=true; pos=R.length-1;
  try{ window.FICHA&&FICHA.marcaFase&&FICHA.marcaFase(5); }catch(e){}   /* 11/12 · Sala 33 (erro 4 dos blocos 2 a 5): o atalho da prévia conta como fim da Fase 5, senão "Seguir para a Fase 6" dizia "Antes, termine a Fase 5" */
  tiResultado(); };
function tiPasso(){ const c=TI.emCurso; if(!c) return tiAbre();
  if(c.fase==="duelo") return tiDuelo();
  if(c.fase==="variacao") return tiVariacao();
  return tiFimDia(); }

/* ---------- 1 · o duelo ---------- */
/* 23/12 · Ester e Vera (Yara F5, dupla 1): com a fala da Brisa em cima, os nomes das fotos saíam cortados no pé da tela. Na Yara e na Duda, a dupla 1 fica sem as 2 linhas repetidas (a Brisa já diz "Toque na que tem mais a ver com você"); a Luzia não muda. */
const DUPLA1_CURTA = c => window.AMBIENTE!=="luzia" && c.dia===1 && c.i===0;
function tiDuelo(){ const c=TI.emCurso, L=duplasDoDia(c.dia), d=L[c.i];
  if(!d){ c.fase = VARIACAO[c.dia]&&!F5C() ? "variacao" : "fim"; c.vi=0; tiSalva(); return tiPasso(); }
  window.rgTopo("teste de imagens · "+PARTE+" "+c.dia);
  const card=(t,lado)=>`<button class="rg-op rg-opf" type="button" style="--c:${TIPOS[d.t].cor}" onclick="tiEscolhe(this,'${lado}')">${fotoDe(t)}<span class="rg-cap">${esc(t.charAt(0).toUpperCase()+t.slice(1))}</span></button>`;
  const pontos=window.RG_LIVRE?"":`<div class="ti-pontos">${L.map((_,k)=>`<i class="${k<c.i?"on":""}"></i>`).join("")}</div>`;   /* 13/12: tudo de uma vez, sem bolinhas que zeram a cada 5 */
  const brisa1 = c.dia===1&&c.i===0 ? `<div class="rg-reforco"><img src="${BRISA}" alt="Brisa"><p><small>Brisa</small>Vou te mostrar duas fotos de cada vez. Toque na que tem mais a ver com você.</p></div>${window.AMBIENTE==="luzia"?'<p class="sub" style="font-size:18px;margin:4px 0 0">Não tem certo nem errado.</p>':""}`
    : (!TP5() && c.i===0 && c.dia>1 && FRASE_DIA[c.dia-1]) ? `<div class="rg-reforco"><img src="${BRISA}" alt="Brisa"><p><small>Brisa</small>${F5C()&&c.dia===2?"Metade feita! Mais "+L.length+" e pronto.":FRASE_DIA[c.dia-1]}</p></div>` : "";   /* erro 18 (Daniel 14h13): sem tela de pausa entre as partes; a fala da Brisa vem em cima do 1º duelo da parte seguinte */   /* erro 15: a fala da abertura vem junto com o 1º duelo */
  /* 11/12 · Sala 33, faixa 4 (só na prévia): a pergunta fica sempre no mesmo lugar, em cima (logo abaixo do rótulo), em todas as telas da F5 */
  if(SO_PREVIA) return mostra(`<div class="rot${TI_TOPO}">Duelo das sensações · ${window.RG_LIVRE?"dupla "+tiNumDupla(c)+" de "+tiTotDuplas():PARTE+" "+c.dia+" de 4"}</div>
    ${brisa1}
    <h2 class="rg-q${NA_NOITE?" na-pg":""}" style="margin-top:12px">${NA_NOITE?"Qual tem mais <em>a sua cara?</em>":"Qual tem mais a ver com você?"}</h2>
    ${NA_NOITE?(DUPLA1_CURTA(c)?"":`<div class="na-cr"><b>Toque numa. Vale a primeira impressão.</b></div>`):`<p class="rg-dica">Toque em uma das duas fotos.</p>`}
    ${pontos}<div class="ti-par">${card(d.a,"a")}${card(d.b,"b")}</div>`);
  mostra(`<div class="rot">Duelo das sensações · ${window.RG_LIVRE?"dupla "+tiNumDupla(c)+" de "+tiTotDuplas():PARTE+" "+c.dia+" de 4"}</div>${brisa1}
    ${pontos}
    ${NA_NOITE?`<div class="ti-par">${card(d.a,"a")}${card(d.b,"b")}</div>
    <h2 class="rg-q na-pg">Qual tem mais <em>a sua cara?</em></h2>
    <div class="na-cr"><b>Toque numa. Vale a primeira impressão.</b></div>`:`<h2 class="rg-q">Qual tem mais a ver com você?</h2>
    <p class="rg-dica">Toque em uma das duas fotos.</p>
    <div class="ti-par">${card(d.a,"a")}${card(d.b,"b")}</div>`}`); }
window.tiEscolhe = function(btn,lado){ if(ocupado) return; ocupado=true; click(); vibra(10);
  btn.classList.add("sel"); const c=TI.emCurso, d=duplasDoDia(c.dia)[c.i], id=d.t+"-"+d.i;
  TI.resp[id]=lado;
  TRACOS.forEach(t=>{ TI.pontos[t]=Object.entries(TI.resp).filter(([k,v])=>k.startsWith(t+"-")&&v==="a").length; });
  c.i++; if(c.i>=duplasDoDia(c.dia).length){ c.fase = VARIACAO[c.dia]&&!F5C() ? "variacao" : "fim"; c.vi=0; }
  tiSalva(); setTimeout(()=>{ ocupado=false; tiPasso(); },450); };

/* ---------- 2 · as variações (não pesam no resultado) ---------- */
function tiVariacao(){ const c=TI.emCurso, v=VARIACAO[c.dia];
  /* 12/12 · erro 16 (decisão do Vicente 14h09): o bônus "Essa é você?" (Sou eu / Não sou eu) SAI: repetia escolhas que ela já fez.
     O lugar dele é do Coringa 5 ("E se…"). O dia 2 da F5 termina sem bônus. (O link da prévia de teste ainda mostra, para comparar.) */
  if(v==="desliza"){ if(TP5()) return tiDesliza(); c.fase="fim"; tiSalva(); return tiPasso(); }
  if(v==="galeria") return tiGaleria(); return tiQuiz(); }
/* fotos da variação: as do dia anterior (ela já conhece) misturadas com outras */
function tiFotosVar(qtd,semente){ const P=TODAS.filter(t=>!tiRecusou(t)), out=[]; let k=semente*7, n=0; while(out.length<qtd&&n++<500){ const t=P[k%P.length]; if(!out.includes(t)) out.push(t); k+=11; } return out; }
/* 11/12 · Sala 33, faixa 3 (só na prévia): em "Essa é você?" aparecia foto com HOMEM em destaque ("fila longa, sem pressa";
   com outras recusas podia vir "meditando numa pedra", que é um homem). Na prévia, o Desliza só usa fotos que já estão no app
   em que aparece só ela, mulher 45+ (conferidas uma a uma). O oficial continua igual. */
const SO_ELA = new Set(["praia cheia num domingo de sol","praia vazia de manhã cedo","roda de samba ao vivo","música baixinha no fone, em casa","almoço de família com mesa grande","café sozinha na varanda",
 "prato que nunca provou","prato favorito de sempre","trilha num lugar desconhecido","caminhada no caminho de sempre","museu de arte moderna","passeio na praça do bairro","aprender a pintar com tinta","ver a novela preferida",
 "cuidar das plantas","dizer \"não\" com firmeza","agenda colorida e organizada","dia livre, sem planos","armário arrumado por cores","roupas para dobrar depois","tranquila olhando a chuva forte","lendo calma no avião"]);
function tiFotosDesliza(qtd,semente){ if(!SO_PREVIA) return tiFotosVar(qtd,semente);
  const P=TODAS.filter(t=>SO_ELA.has(t)&&!tiRecusou(t)), out=[]; if(!P.length) return tiFotosVar(qtd,semente);
  const mdc=(a,b)=>b?mdc(b,a%b):a; let passo=11; while(mdc(passo,P.length)>1) passo++;
  let k=semente*7, n=0; while(out.length<qtd&&n++<500){ const t=P[k%P.length]; if(!out.includes(t)) out.push(t); k+=passo; } return out; }
function tiDesliza(){ const c=TI.emCurso, L=tiFotosDesliza(5,c.dia), t=L[c.vi||0];
  window.rgTopo("teste de imagens · "+PARTE+" "+c.dia);
  const pontos=`<div class="ti-pontos">${L.map((_,k)=>`<i class="${k<(c.vi||0)?"on":""}"></i>`).join("")}</div>`;
  mostra(`<div class="rot${TI_TOPO}">Desliza · bônus do dia</div>
    ${SO_PREVIA?"":pontos}
    <h2 class="rg-q">Essa é você?</h2><p class="rg-dica">Deslize para o lado ou toque num botão.</p>${SO_PREVIA?pontos:""}
    <div class="ti-uma" id="tiuma">${fotoDe(t)}<span class="rg-cap">${esc(t.charAt(0).toUpperCase()+t.slice(1))}</span></div>
    <div class="ti-sn"><button class="btn sec" type="button" onclick="tiSouEu(0)">✕ Não sou eu</button><button class="btn" type="button" onclick="tiSouEu(1)">✓ Sou eu</button></div>`,
    cena=>{ const el=cena.querySelector("#tiuma"); if(!el) return; let x0=null;
      el.addEventListener("pointerdown",e=>{ x0=e.clientX; });
      el.addEventListener("pointermove",e=>{ if(x0==null) return; el.style.transform=`translateX(${e.clientX-x0}px) rotate(${(e.clientX-x0)/20}deg)`; });
      const solta=e=>{ if(x0==null) return; const dx=e.clientX-x0; x0=null; el.style.transform=""; if(Math.abs(dx)>80) tiSouEu(dx>0?1:0); };
      el.addEventListener("pointerup",solta); el.addEventListener("pointercancel",()=>{ x0=null; el.style.transform=""; }); }); }
window.tiSouEu = function(sim){ if(ocupado) return; click(); vibra(10); const c=TI.emCurso, L=tiFotosDesliza(5,c.dia);
  (TI.var.desliza=TI.var.desliza||[]).push({foto:L[c.vi||0],souEu:!!sim}); c.vi=(c.vi||0)+1;
  if(c.vi>=L.length) c.fase="fim"; tiSalva(); tiPasso(); };
function tiGaleria(){ const c=TI.emCurso, L=tiFotosVar(9,c.dia+3); c.gsel=c.gsel||[];
  window.rgTopo("teste de imagens · "+PARTE+" "+c.dia);
  mostra(`<div class="rot${TI_TOPO}">Galeria · bônus do dia</div>
    <h2 class="rg-q">Escolha as 3 situações de que você mais gosta</h2>
    <p class="rg-dica" id="tigdica" style="min-height:2.6em">${tiGalDica(c.gsel.length)}</p>
    <div class="ti-gal">${L.map((t,k)=>`<button type="button" class="${c.gsel.includes(t)?"sel":""}" onclick="tiGal(this,${k})">${fotoDe(t)}<small>${esc(t.charAt(0).toUpperCase()+t.slice(1))}</small></button>`).join("")}</div>
    ${TP5()?`<button class="btn" id="tigok" type="button" onclick="tiGalOk()">Pronto</button>`:""}`); }   /* erro 16 (Daniel 14h10): sem "Pronto"; no 3º toque a Galeria segue sozinha */
/* 10/12 · hackathon F5: a dica diz quanto falta; o Pronto sempre responde ("escolha mais 2" em vez de ficar apagado sem dizer nada) */
function tiGalDica(n){ return n>=3?"Pronto! Para trocar, toque de novo numa escolhida.":n===2?"Escolha mais 1.":"Escolha mais "+(3-n)+"."; }
window.tiGal = function(b,k){ click(); vibra(8); const c=TI.emCurso, t=tiFotosVar(9,c.dia+3)[k], i=c.gsel.indexOf(t);
  const d=document.getElementById("tigdica");
  /* 10/12 · hackathon (trava 9): tocar numa escolhida avisa antes ("toque de novo para desmarcar"); o 2º toque tira */
  if(i>=0 && !b.classList.contains("quase")){ document.querySelectorAll(".ti-gal .quase").forEach(x=>x.classList.remove("quase")); b.classList.add("quase"); if(d) d.textContent="Toque de novo para desmarcar."; return; }
  b.classList.remove("quase");
  if(i>=0) c.gsel.splice(i,1); else { if(c.gsel.length>=3){ if(d) d.textContent="Já são 3. Toque numa escolhida para trocar."; return; } c.gsel.push(t); }
  b.classList.toggle("sel",c.gsel.includes(t)); if(d) d.textContent=tiGalDica(c.gsel.length); tiSalva();
  if(!TP5() && c.gsel.length===3 && i<0){ if(d) d.textContent="Pronto!"; clearTimeout(window._tiGalT); window._tiGalT=setTimeout(()=>{ if(TI.emCurso===c && c.gsel.length===3) tiGalOk(); },700); } };
window.tiGalOk = function(){ const c=TI.emCurso; if(c.gsel.length!==3){ click(); const ok=document.getElementById("tigok"); if(ok) ok.dataset.roRespondeu="1";   /* 11/12 · item 22: a dica já respondeu; o botão não vira "Preparando…" */ const d=document.getElementById("tigdica"); if(d){ d.textContent=tiGalDica(c.gsel.length); d.classList.remove("hk-pisca"); void d.offsetWidth; d.classList.add("hk-pisca"); } return; } click(); TI.var.galeria=c.gsel.slice(); c.fase="fim"; tiSalva(); tiPasso(); };
const qOps = Q => Q.o.filter(t=>!tiRecusou(t));
/* 11/12 · Sala 33, faixa 2 (só na prévia): "domingo" aparecia 2 vezes (na pergunta "…a cara do seu domingo?" e na foto
   "Praia cheia num domingo de sol"). Se a pergunta já fala do domingo, a legenda da foto diz só "num dia de sol".
   Só muda o que aparece; a resposta guardada continua com o texto original. */
const tiCapQ = (t,q) => { let x=String(t); if(SO_PREVIA && /domingo/i.test(q)) x=x.replace(/\s*num domingo\b/i," num dia"); return x.charAt(0).toUpperCase()+x.slice(1); };
function tiQuiz(){ const c=TI.emCurso; c.qi=c.qi||0; c.qn=c.qn||0; let Q=QUIZ[c.qi%QUIZ.length], volta=0;
  while(qOps(Q).length<2 && volta++<QUIZ.length){ c.qi++; Q=QUIZ[c.qi%QUIZ.length]; }
  window.rgTopo("teste de imagens · "+PARTE+" "+c.dia);
  const pontos=`<div class="ti-pontos">${[0,1,2].map(k=>`<i class="${k<c.qn?"on":""}"></i>`).join("")}</div>`;
  mostra(`<div class="rot${TI_TOPO}">Adivinha · Qual sensação é você?</div>
    ${SO_PREVIA?"":pontos}
    <h2 class="rg-q">${esc(Q.q)}</h2>${SO_PREVIA?pontos:""}
    <div class="ti-quiz">${qOps(Q).map((t,k)=>`<button class="rg-op rg-opf" type="button" onclick="tiQuizResp(this,${k})">${fotoDe(t)}<span class="rg-cap">${esc(tiCapQ(t,Q.q))}</span></button>`).join("")}</div>
    <button class="rg-volta" type="button" onclick="tiTroca()">↻ Trocar pergunta</button>`); }
window.tiTroca = function(){ click(); TI.emCurso.qi=(TI.emCurso.qi||0)+1; tiSalva(); tiQuiz(); };
window.tiQuizResp = function(b,k){ if(ocupado) return; ocupado=true; click(); vibra(10); b.classList.add("sel"); const c=TI.emCurso, Q=QUIZ[c.qi%QUIZ.length];
  (TI.var.quiz=TI.var.quiz||[]).push({q:Q.q,r:qOps(Q)[k]}); c.qn++; c.qi++; if(c.qn>=3) c.fase="fim";
  tiSalva(); setTimeout(()=>{ ocupado=false; tiPasso(); },420); };

/* ---------- fim de cada dia do teste ---------- */
/* 01/12 · mapa de liberação: o teste é a Fase 5 e é feito de uma vez, em 4 partes curtas (pode pausar e continuar de onde parou) */
/* 02/12: falas gravadas (parte 1 → brisa-042 … fim → brisa-045) */
/* 10/12 · prévia: a frase 1 ficou "Primeiras 5 duplas feitas." e toca a gravação verdadeira da Brisa cortada nesse ponto (brisa-042b.mp3,
   recortada da brisa-042.mp3 logo antes de "Você escolheu…"); o quanto falta vai no contador da tela (tiFaltam) */
const tiVoz = d => window.botaoBrisa&&FRASE_DIA[d] ? botaoBrisa(PREVIA&&d===1?"brisa-042c.mp3":"brisa-0"+(41+d)+".mp3",FRASE_DIA[d]) : "";
const tiFaltam = d => PREVIA&&d>=1&&d<=2 ? `<p class="ti-faltam">Faltam ${4-d} partes.</p>` : "";
/* 11/12 · ok do Daniel 05h59: a Brisa agora FALA o que falta (HeyGen, projeto "Vamos juntas?" v4). brisa-042c.mp3 = 042b + "Faltam três partes." */
const FRASE_DIA = {1:PREVIA?"Primeiras 5 duplas feitas. Faltam três partes.":"Primeiras 5 duplas feitas. Você escolheu rápido e com sinceridade!",   /* 10/12 · regra de ouro 2 (prévia): sem afirmar o que não mediu; o "Faltam 3 partes" (regra 3) fica no contador da tela */2:"Mais 5! Estou começando a ver o seu jeito.",3:"Falta só uma parte. Você está indo muito bem.",4:"Pronto! Você terminou os testes."};
const PARTE = window.RG_LIVRE ? "parte" : "dia";   /* 13/12 · Sala 33 · Teste dos oito (4): com tudo de uma vez, o topo conta "dupla N de 20" (antes "parte N de 4" parecia 4 fases) */
function tiFimDia(){ const c=TI.emCurso; TI.dia=c.dia; if(F5C() && TI.dia>=2) TI.dia=4; TI.datas.push(hoje()); delete TI.emCurso; if(TI.dia>=4) TI.tipo=tiTipo(); tiSalva();
  if(TI.dia>=4){ try{ window.FICHA&&FICHA.marcaFase&&FICHA.marcaFase(5); }catch(e){} }   /* 01/12 · liberação: fim da Fase 5 */
  vibra([12,40,20]); if(window.SFX) SFX("fim-curto"); else somVitoria&&somVitoria();   /* 08/12 · prévia: Level win curto no fim de cada parte da Fase 5 */
  if(TI.dia>=4) return tiResultado(true);
  window.rgTopo("teste de imagens");
  if(window.RG_LIVRE && !TP5()) return tiAbre0();   /* 12/12 · Sala 33 B, erro 18: sem "parte N de 4 · Continuar"; passa direto para a próxima parte */
  if(window.RG_LIVRE) return mostra(`<div class="rot">Fase 5 · Testes · parte ${TI.dia} de 4</div>
    <div class="ti-pontos">${[1,2,3,4].map(k=>`<i class="${k<=TI.dia?"on":""}"></i>`).join("")}</div>${tiFaltam(TI.dia)}
    <div class="rg-reforco"><img src="${BRISA}" alt="Brisa"><p><small>Brisa</small>${FRASE_DIA[TI.dia]}</p></div>${tiVoz(TI.dia)}
    <div class="ti-com"><button class="btn" type="button" onclick="click();tiAbre()">Continuar</button></div>`);
  mostra(`<div class="rot">Teste de imagens · dia ${TI.dia} de 4</div>
    <div class="ti-pontos">${[1,2,3,4].map(k=>`<i class="${k<=TI.dia?"on":""}"></i>`).join("")}</div>${tiFaltam(TI.dia)}
    <div class="rg-reforco"><img src="${BRISA}" alt="Brisa"><p><small>Brisa</small>${FRASE_DIA[TI.dia]}</p></div>${tiVoz(TI.dia)}
    <h2>Por hoje é isso. Amanhã tem mais.</h2>${window.RG_LIVRE?`<p class="sub" style="font-size:18px">Só enquanto as travas estão desligadas: dá para seguir agora.</p>`:""}
    <div class="ti-com">${window.RG_LIVRE?`<button class="btn" type="button" onclick="click();tiAbre()">Fazer o dia ${TI.dia+1} agora</button>`:""}
    ${PREVIA?voltaMapa():`<button class="btn ${window.RG_LIVRE?"sec":""}" type="button" onclick="click();f3Mapa3()">Voltar ao mapa da Fase 3</button>`}</div>`); }
function tiVolteAmanha(){ window.rgTopo("teste de imagens");
  mostra(`<div class="rot">Teste de imagens</div><h2>Você já fez o teste hoje.</h2><p class="sub">Amanhã tem mais 5 duplas.</p>
    ${voltaMapa()}`); }

/* ---------- 3 · o resultado (só o tipo e uma frase) ---------- */
/* 08/12 · Daniel: o nome do tipo ("Lago calmo" etc.) nunca aparece para a pessoa; só a frase. Só na prévia por enquanto. */
const SEM_NOME = typeof PREVIA!=="undefined" && PREVIA;
/* 10/12 · item 19 (só na prévia): o tipo diz de onde veio (até 2 escolhas dela no teste que levaram a ele) e pergunta "Isso é você?".
   "Não muito" mostra os 2 outros jeitos mais perto das respostas dela e "Nenhuma dessas" (aí o app não fica com tipo nenhum). */
function tiDeOnde(t){ const L=[]; for(let d=1; d<=4 && L.length<2; d++) duplasDoDia(d).forEach(x=>{ if(L.length<2 && x.t===t && TI.resp[x.t+"-"+x.i]==="a") L.push(x.a); }); return L; }
function tiDeOndeHTML(t){ if(!CORR) return ""; const L=tiDeOnde(t);
  if(TI.cruzou && TI.cruzou.escolheu===t && TI.cruzou.teste!==t) return `<p class="ti-deonde">Você escolheu esta frase quando eu perguntei.</p>`;
  if(!L.length) return "";
  return `<p class="ti-deonde">Porque no teste você escolheu ${L.map(x=>"“"+esc(x)+"”").join(" e ")}.</p>`; }
function tiConfirmaHTML(){ if(!CORR || TI.confirmou) return "";
  return `<div class="ti-conf" id="ticonf"><h3>Isso é você?</h3><div class="ti-confbt"><button class="btn" type="button" onclick="tiConfirma(1)">Sim, sou eu</button><button class="btn sec" type="button" onclick="tiConfirma(0)">Não muito</button></div></div>`; }
window.tiConfirma = function(sim){ try{ click(); }catch(e){} tiCarrega();
  if(sim){ TI.confirmou="sim"; TI.negou=false; tiSalva(); const c=document.getElementById("ticonf"); if(c) c.outerHTML=`<p class="ti-deonde">Anotado.</p>`; return; }
  const t=TI.tipo||tiTipo(), outros=TRACOS.filter(k=>k!==t).sort((a,b)=>(TI.pontos[b]||0)-(TI.pontos[a]||0)).slice(0,2);
  const c=document.getElementById("ticonf"); if(!c) return;
  c.innerHTML=`<h3>Qual tem mais a ver com você?</h3><div class="rg-ops lista ti-cruza">${outros.map(k=>`<button class="rg-op rg-opl" type="button" onclick="tiTroca2('${k}')"><span class="rg-lt">${tiEmT(TIPOS[k])}${esc(TIPOS[k].f)}</span></button>`).join("")}
    <button class="rg-op rg-opl" type="button" onclick="tiTroca2('')"><span class="rg-lt">Nenhuma dessas</span></button></div>`; };
window.tiTroca2 = function(k){ try{ click(); }catch(e){} tiCarrega(); const t=TI.tipo||tiTipo();
  if(k){ TI.cruzou={teste:t, fases:tiDasFases(), escolheu:k}; TI.tipo=k; TI.confirmou="trocou"; TI.negou=false; }
  else { TI.confirmou="nenhuma"; TI.negou=true; }
  tiSalva(); tiResultado(false, true); };
function tiResultadoHTML(){ if(CORR && TI.negou) return `<div class="ti-res"><p>Tudo bem. Então eu não te dou um tipo: o que vale é o que você sente. O teste fica só como uma pista.</p></div>`;
  const T=TIPOS[TI.tipo||tiTipo()];
  return `<div class="ti-res" style="--k:${T.cor}"><div class="ti-em">${tiEm(T)}</div>${SEM_NOME?"":`<h2>${T.n}</h2>`}<p>${esc(T.f)}</p>
    ${window.rgFotoHTML(CANVA+"teste-tipo-"+slug(T.n)+".jpg","teste-tipo-"+slug(T.n)+".jpg","ti-ft")}</div>
    ${AVISO?`<p class="ti-aviso">${AVISO}</p>`:""}`; }
window.tiResultadoHTML = () => { tiCarrega(); return TI.tipo ? tiResultadoHTML() : ""; };
/* 10/12 · Vicente 5.2 (Bloco C, só na prévia): o resultado cruza com as Fases 1 a 4.
   O que ela mostrou antes (motivo nº 1 da Fase 4 e as escolhas da Fase 1) aponta um jeito; se o teste disser outro,
   bem diferente, a Brisa pergunta "Isso é você?" e ela escolhe entre as duas frases. Nunca impõe o resultado do teste. */
const MOT_TRACO = {pau:"cal", soc:"gen", des:"abe", jei:"org", sen:"abe", con:"gen"};
const F1_CALMA = ["Balançar na rede","Silêncio da madrugada","Chuva no telhado","Banho morno","Lençol limpo","Céu estrelado","Montanha com neblina","Vento nas folhas","Alongar","Café passando","Pôr do sol na praia","Mar azul","Cachoeira","Barulho do mar","Passarinhos de manhã","Gato ronronando","Violão","Areia nos pés","Massagem nos ombros","Brisa no rosto","Grama nos pés","Terra molhada","Roupa limpa","Maresia","Bolo no forno","Caminhar na praia","Nadar no mar"];   /* 10/12 · trava 4 dos novos: lista maior, quem escolhe só coisas calmas chega à pergunta */
const F1_GENTE = ["Roda de samba","Risada de criança","Torcida no gol","Dançar","Abraço apertado","Mãos dadas","Mão dada","Fogos de Ano Novo","Parque de diversões"];
function tiDasFases(){ const pts={}; TRACOS.forEach(t=>pts[t]=0);
  try{ const m=window.rgF4Contagem&&window.rgF4Contagem(); if(m) Object.keys(m.c).forEach(k=>{ if(MOT_TRACO[k]) pts[MOT_TRACO[k]]+=m.c[k]*2; }); }catch(e){}
  try{ (typeof SENT!=="undefined"?SENT:[]).forEach(x=>{ const g=resp["gosto_"+x.id]; if(F1_CALMA.includes(g)) pts.cal+=1; if(F1_GENTE.includes(g)) pts.ext+=1; }); }catch(e){}
  let best=null; TRACOS.forEach(t=>{ if(pts[t]>0 && (!best || pts[t]>pts[best])) best=t; }); return best && pts[best]>=3 ? best : null; }
const OPOSTOS = {ext:["cal","org"], cal:["ext","abe"], abe:["org","cal"], org:["abe","ext"], gen:[]};
function tiDiscorda(){ const t=TI.tipo||tiTipo(), f=tiDasFases(); return f && f!==t && (OPOSTOS[t]||[]).includes(f) ? f : null; }
window.tiEsseSou = function(k){ try{ click(); }catch(e){} const t=TI.tipo||tiTipo(); TI.cruzou={teste:t, fases:tiDasFases(), escolheu:k}; TI.tipo=k; TI.confirmou="cruzou"; tiSalva(); tiResultado(true, true); };   /* já respondeu "Isso é você?" */
function tiResultado(novo, jaCruzou){ window.rgTopo("seu tipo");
  /* 12/12 · Sala 33 B, erro 19 (Daniel 14h11): no oficial o fim da F5 é COMEMORAÇÃO, não pergunta.
     Sai o "Isso é você?" com a lista "Na Fase X você escolheu…", o "Sim, sou eu / Não muito" e a escolha entre 2 frases. */
  if(!TP5() && TI.confirmou==null){ TI.confirmou="fim"; TI.negou=false; tiSalva(); }
  if(PREVIA && TP5() && novo && !jaCruzou && !TI.cruzou){ const alt=tiDiscorda();
    if(alt){ const t=TI.tipo||tiTipo(), A=TIPOS[t], B=TIPOS[alt];
      return mostra(`<div class="rot${TI_TOPO}">Fase 5 · Testes · seu tipo</div><h2${SO_PREVIA?' class="rg-q"':""}>Isso é você?</h2>
        <p class="sub">O teste disse uma coisa; as outras fases, outra.</p>
        <div class="rg-ops lista ti-cruza"><button class="rg-op rg-opl" type="button" onclick="tiEsseSou('${t}')"><span class="rg-lt">${tiEmT(A)}${esc(A.f)}</span></button>
        <button class="rg-op rg-opl" type="button" onclick="tiEsseSou('${alt}')"><span class="rg-lt">${tiEmT(B)}${esc(B.f)}</span></button></div>`); } }
  /* 10/12 · hackathon, conflito 1 (prévia): primeiro "Isso é você?", com "hoje você escolheu…" e 2 escolhas dela;
     o nome do tipo e o compartilhar só DEPOIS que ela confirmar. Se ela disser que não, o "não" dela vence. */
  if(PREVIA && TI.confirmou==null) return tiPergunta(novo);
  mostra(`<div class="rot">Fase 5 · Testes · seu tipo</div>
    ${novo?`<div class="rg-reforco"><img src="${BRISA}" alt="Brisa"><p><small>Brisa</small>${FRASE_DIA[4]}</p></div>${tiVoz(4)}`:""}
    ${PREVIA?tiFechoHTML():tiResultadoHTML()}
    ${novo&&window.plantaFestaHTML?plantaFestaHTML(5):""}
    ${PREVIA?`<div class="ti-com">${typeof window.f6Abre==="function"?`<button class="btn" type="button" onclick="click();f6Abre()">Seguir para a Fase 6 →</button>`:voltaMapa()}
      ${TI.confirmou&&!TI.negou?`<button class="slink ti-manda" type="button" onclick="tiCompartilha()">Mandar para uma amiga</button>`:""}</div>`
    :`<div class="ti-com"><button class="btn" type="button" onclick="tiCompartilha()">Compartilhar</button>
    ${typeof window.f6Abre==="function"?`<button class="btn" type="button" onclick="click();f6Abre()">Seguir para a Fase 6</button>`:voltaMapa()}</div>`}`); }
/* duas escolhas dela, das Fases 1 e 4, que ligam ao tipo (só o que ela escolheu) */
function tiDuasDela(){ const L=[];
  try{ (typeof SENT!=="undefined"?SENT:[]).forEach(x=>{ const g=resp["gosto_"+x.id]; if(g && L.length<2 && (F1_CALMA.includes(g)||F1_GENTE.includes(g)||L.length<1)) L.push("Na Fase 1, você escolheu “"+g.toLowerCase()+"”."); }); }catch(e){}
  try{ const m=window.rgF4Contagem&&window.rgF4Contagem(); if(m){ const k=Object.keys(m.c).sort((a,b)=>m.c[b]-m.c[a])[0], NM={soc:"quem você ama",pau:"a pausa",sen:"a sensação",con:"o agrado no fim",jei:"o seu jeito",des:"o desafio"};
      if(k&&NM[k]) L.splice(1,1,"Na Fase 4, o que mais pesou foi "+NM[k]+"."); } }catch(e){}
  return L.slice(0,2); }
function tiPergunta(novo){ const T=TIPOS[TI.tipo||tiTipo()], D=tiDuasDela(), DT=tiDeOnde(TI.tipo||tiTipo());
  /* 11/12 · item 19 (Sala 33): além das Fases 1 e 4, diz de onde no TESTE veio o tipo (2 escolhas dela nas duplas) */
  if(DT.length) D.unshift("No teste, você escolheu "+DT.map(x=>"“"+x+"”").join(" e ")+".");
  const brisaFim = novo?`<div class="rg-reforco"><img src="${BRISA}" alt="Brisa"><p><small>Brisa</small>${FRASE_DIA[4]}</p></div>`:"";
  /* 11/12 · Sala 33, faixa 4 (só na prévia): "Isso é você?" sobe para o alto, como a pergunta das outras telas; a Brisa vai para baixo dos botões */
  if(SO_PREVIA) return mostra(`<div class="rot${TI_TOPO}">Fase 5 · Testes</div>
    <h2 class="rg-q">Isso é você?</h2>
    <p class="sub" style="font-size:20px">Hoje você escolheu fotos e cenas que dizem assim:</p>
    <div class="ti-res" style="--k:${T.cor}"><div class="ti-em">${tiEm(T)}</div><p>${esc(T.f)}</p></div>
    ${D.length?`<ul class="ti-liga">${D.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:""}
    <div class="ti-com" id="ticonf"><button class="btn" type="button" onclick="tiConfirma(true)">Sim, sou eu</button><button class="btn sec" type="button" onclick="tiConfirma(false)">Não muito</button></div>
    ${brisaFim?`<div style="margin-top:16px">${brisaFim}</div>`:""}`);
  mostra(`<div class="rot">Fase 5 · Testes</div>
    ${brisaFim}
    <p class="sub" style="font-size:20px">Hoje você escolheu fotos e cenas que dizem assim:</p>
    <div class="ti-res" style="--k:${T.cor}"><div class="ti-em">${tiEm(T)}</div><p>${esc(T.f)}</p></div>
    ${D.length?`<ul class="ti-liga">${D.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:""}
    <h2>Isso é você?</h2>
    <div class="ti-com" id="ticonf"><button class="btn" type="button" onclick="tiConfirma(true)">Sim, sou eu</button><button class="btn sec" type="button" onclick="tiConfirma(false)">Não muito</button></div>`); }
/* "Sim" → o nome e o compartilhar; "Não muito" → os 2 outros jeitos mais perto das respostas dela e "Nenhuma dessas" (tiTroca2) */
window.tiConfirma = function(sim){ try{ click(); }catch(e){} tiCarrega();
  try{ if(window.FICHA) FICHA.escreve(5,{id:"f5:confirma",tipo:"prova",item:TI.tipo,rotulo:sim?"confirmou o tipo":"disse que não é o tipo",forca:sim?"forte":"fraca"}); }catch(e){}
  if(sim){ TI.confirmou="sim"; TI.negou=false; tiSalva(); return tiResultado(false, true); }
  const t=TI.tipo||tiTipo(), outros=TRACOS.filter(k=>k!==t).sort((a,b)=>(TI.pontos[b]||0)-(TI.pontos[a]||0)).slice(0,2), c=document.getElementById("ticonf"); if(!c) return;
  c.outerHTML=`<h3>Qual tem mais a ver com você?</h3><div class="rg-ops lista ti-cruza">${outros.map(k=>`<button class="rg-op rg-opl" type="button" onclick="tiTroca2('${k}')"><span class="rg-lt">${tiEmT(TIPOS[k])}${esc(TIPOS[k].f)}</span></button>`).join("")}
    <button class="rg-op rg-opl" type="button" onclick="tiTroca2('')"><span class="rg-lt">Nenhuma dessas</span></button></div>`; };
function tiFechoHTML(){ const T=TIPOS[TI.tipo||tiTipo()];
  if(!TP5() && !TI.negou){ let mv=""; try{ const M=window.F4_CARTA?F4_CARTA():[]; if(M[0]) mv=M[0].t; }catch(e){}
    return `<div class="ti-revela" style="--k:${T.cor}"><p class="ti-rv-top">Olha o que eu descobri sobre você</p>
      ${window.rgFotoHTML(CANVA+"teste-tipo-"+slug(T.n)+".jpg","teste-tipo-"+slug(T.n)+".jpg","ti-ft")}
      <div class="ti-em">${tiEm(T)}</div><h2>${esc(T.n)}</h2><p class="ti-rv-f">${esc(T.f)}</p>
      ${mv?`<p class="ti-rv-f2">${esc(mv)}.</p>`:""}</div><p class="sub">Faltam 2 fases: a 6 e a 7.</p>`; }
  if(TI.negou || !TI.confirmou) return `<div class="ti-res"><p>Tudo bem. Então eu não te dou um tipo: o que vale é o que você sente. Eu continuo prestando atenção.</p></div><p class="sub">Faltam 2 fases: a 6 e a 7.</p>`;
  return `<div class="ti-res" style="--k:${T.cor}"><div class="ti-em">${tiEm(T)}</div><h2>${esc(T.n)}</h2><p>${esc(T.f)}</p>
    ${window.rgFotoHTML(CANVA+"teste-tipo-"+slug(T.n)+".jpg","teste-tipo-"+slug(T.n)+".jpg","ti-ft")}</div><p class="sub">Faltam 2 fases: a 6 e a 7.</p>`; }

/* ---------- 4 · compartilhar: cartão bonito só com o tipo + link do YouTube ---------- */
function tiCartao(){ const T=TIPOS[TI.tipo||tiTipo()], W=1080, H=1350; let cv, g;
  const fontes=(document.fonts&&document.fonts.ready)?document.fonts.ready.catch(()=>{}):Promise.resolve();
  const carrega=src=>new Promise(ok=>{ const im=new Image(); im.onload=()=>ok(im); im.onerror=()=>ok(null); im.src=src; });
  return Promise.all([fontes,carrega(CANVA+"teste-tipo-"+slug(T.n)+".jpg"),carrega(MANDALA)]).then(([_,foto0,mand0])=>{
   /* se alguma imagem não puder ir para o cartão (segurança do navegador), refaz o cartão sem ela */
   const desenha=(foto,mand)=>{ cv=document.createElement("canvas"); cv.width=W; cv.height=H; g=cv.getContext("2d");
    const f=g.createLinearGradient(0,0,0,H); const LZc=window.AMBIENTE==="luzia";   /* 22/12 · Luzia 2.1: o cartão "Meu tipo" da Luzia no preto dela, sem o azul-marinho e o dourado da Yara */
    f.addColorStop(0,LZc?"#121212":"#0a1128"); f.addColorStop(1,LZc?"#1F1F1F":"#141a45"); g.fillStyle=f; g.fillRect(0,0,W,H);
    const rg=g.createRadialGradient(W/2,420,40,W/2,420,620); rg.addColorStop(0,T.cor+"55"); rg.addColorStop(1,"transparent"); g.fillStyle=rg; g.fillRect(0,0,W,H);
    if(foto){ const fw=840, fh=470, x=(W-fw)/2, y=170; g.save(); g.beginPath(); g.roundRect?g.roundRect(x,y,fw,fh,40):g.rect(x,y,fw,fh); g.clip();
      const r=Math.max(fw/foto.width,fh/foto.height); g.drawImage(foto,x+(fw-foto.width*r)/2,y+(fh-foto.height*r)/2,foto.width*r,foto.height*r); g.restore(); }
    g.textAlign="center"; g.fillStyle=LZc?"#D9F45B":"#f5c542"; g.font="700 34px 'Space Mono', monospace"; g.fillText("Meu tipo no 7entidos",W/2,120);
    const y0=foto?720:430; g.font="150px serif"; g.fillText(T.e,W/2,y0+40);
    g.fillStyle=T.cor; g.font="800 108px Fraunces, Georgia, serif"; if(!SEM_NOME) g.fillText(T.n,W/2,y0+190);
    g.fillStyle="#f3ecd8"; g.font="500 46px Inter, system-ui, sans-serif";
    const linhas=[]; let l=""; T.f.split(" ").forEach(w=>{ const t=l?l+" "+w:w; if(g.measureText(t).width>880){ linhas.push(l); l=w; } else l=t; }); if(l) linhas.push(l);
    linhas.forEach((t,k)=>g.fillText(t,W/2,y0+280+k*62));
    if(mand) g.drawImage(mand,W/2-210,H-170,72,72);
    const xt=mand?W/2-120:W/2; g.textAlign=mand?"left":"center"; g.fillStyle="#f3ecd8"; g.font="700 40px Inter, system-ui, sans-serif"; g.fillText("7entidos",xt,H-118);
    g.fillStyle="#a9b3d1"; g.font="400 30px Inter, system-ui, sans-serif"; g.fillText("youtube.com/@7Entidos",xt,H-76);
   };
    const gera=()=>new Promise((ok,er)=>{ try{ cv.toBlob(b=>b?ok(b):er(),"image/png"); }catch(e){ er(e); } });
    desenha(foto0,mand0); return gera().catch(()=>{ desenha(null,null); return gera(); }); }); }
const textoShare = () => { const T=TIPOS[TI.tipo||tiTipo()]; return SEM_NOME ? `Fiz o teste de imagens do 7entidos. ${T.f} Descubra o seu. Tem mais no canal do 7entidos no YouTube: ${YT}` : `Fiz o teste de imagens do 7entidos e deu: ${T.e} ${T.n}! ${T.f} Descubra o seu. Tem mais no canal do 7entidos no YouTube: ${YT}`; };
/* 01/12 (Paola): abre o cartão na tela primeiro e manda a imagem certa com o link do 7entidos (compartilhar.js) */
window.tiCompartilha = function(){ click(); tiCarrega(); if(window.cartaoMostra) return cartaoMostra({ titulo:"Meu tipo", gerar:tiCartao, nome:"Meu-tipo-7entidos.png", texto:textoShare() }); };

if(typeof window.f3Mapa3!=="function") window.f3Mapa3 = () => window.rgTela();

/* ---------- atalho só do modo teste: preencher o teste inteiro ---------- */
window.tiCompletaTeste = function(){ tiCarrega(); for(let d=1; d<=4; d++) duplasDoDia(d).forEach((x,k)=>{ TI.resp[x.t+"-"+x.i]=(k+d)%3?"a":"b"; });
  TRACOS.forEach(t=>{ TI.pontos[t]=Object.entries(TI.resp).filter(([k,v])=>k.startsWith(t+"-")&&v==="a").length; });
  TI.dia=4; TI.intro=true; delete TI.emCurso; TI.tipo=tiTipo(); tiSalva(); };
})();
