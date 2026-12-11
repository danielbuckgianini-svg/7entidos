/* =====================================================================
   7entidos · FASE 1 · "SEU RETRATO RÁPIDO" (30/11) · SÓ NA PRÉVIA
   Bloco B, pedido do Daniel:
   6. A Brisa continua falando, mas a foto dela sai: na tela ficam só as imagens das escolhas.
   7. Três hipóteses do que o app aprendeu na Fase 1, ligadas ao guarda-chuva (peças: quem, onde, motivo, sentidos).
      Ela escolhe UMA, a que tem mais a ver com ela, ou "Nenhuma tem a ver comigo".
      A escolha vira pista na ficha (gaveta "Gostos", força média, fase 1, data). "Nenhuma" vai para a gaveta "Os nãos".
      Nada pessoal: só rótulos do app, guardados no celular (como o resto do app).
   Como as hipóteses nascem: cada opção da Fase 1 (as 7 escolhas) e cada cartão "Amo" do Tesouro escondido
   tem 1 ou 2 temas. Os 3 temas mais fortes viram as 3 frases (em ordem embaralhada, para não puxar a primeira).
   As frases são PROVISÓRIAS (o Daniel aprova).
   ===================================================================== */
(function(){
if(typeof PREVIA==="undefined") return;

/* os 6 temas, cada um com a frase e as peças do guarda-chuva */
const TEMAS = {
  /* PENDÊNCIA (01/12, pedido do Daniel): ainda não existe tema ligado ao motivo "des" (Desafio). Não criar por enquanto. */
  natureza:  {frase:"Você se sente bem ao ar livre, perto da natureza.",        pecas:{onde:"ao ar livre", motivo:"sen"}},
  pessoas:   {frase:"O que mais te faz bem é estar perto de quem você gosta.", pecas:{quem:"pessoas queridas", motivo:"soc"}},
  aconchego: {frase:"Você se sente bem no aconchego de casa.",                 pecas:{onde:"em casa", motivo:"con"}},
  calma:     {frase:"Você recarrega as energias com calma, desacelerando.",     pecas:{motivo:"pau"}},
  alegria:   {frase:"Você se sente bem com alegria, música e movimento.",       pecas:{motivo:"sen"}},
  memoria:   {frase:"Coisas com gosto de lembrança te fazem muito bem.",        pecas:{quando:"lembranças", motivo:"con"}}
};
const ORDEM = ["natureza","pessoas","aconchego","calma","alegria","memoria"];

/* temas de cada opção da Fase 1 e de cada cartão do Tesouro (pelo nome) */
const TAG = {
  /* visão */ "Pôr do sol na praia":"natureza calma","Céu estrelado":"natureza calma","Mar azul":"natureza","Flores coloridas":"natureza","Árvore de Natal acesa":"memoria aconchego","Foto antiga da família":"memoria pessoas","Cachoeira":"natureza","Montanha com neblina":"natureza calma","Arco-íris":"natureza alegria","Bebê sorrindo":"pessoas alegria","Cidade iluminada à noite":"alegria","Feira de frutas colorida":"alegria",
  /* audição */ "Barulho do mar":"natureza calma","Chuva no telhado":"aconchego calma","Passarinhos de manhã":"natureza","Risada de criança":"pessoas alegria","Roda de samba":"alegria pessoas","Violão":"calma","Fogos de Ano Novo":"alegria memoria","Gato ronronando":"aconchego calma","Vento nas folhas":"natureza calma","Torcida no gol":"alegria pessoas","Silêncio da madrugada":"calma",
  /* tato */ "Abraço apertado":"pessoas","Lençol limpo":"aconchego","Areia nos pés":"natureza","Banho morno":"aconchego calma","Pelo do cachorro ou gato":"aconchego","Mão dada":"pessoas","Mãos dadas":"pessoas","Parque de diversões":"alegria","Massagem nos ombros":"calma","Cobertor no frio":"aconchego","Toalha quentinha":"aconchego","Brisa no rosto":"natureza","Grama nos pés":"natureza","Cafuné":"pessoas calma",
  /* olfato */ "Café passando":"aconchego memoria","Bolo no forno":"aconchego memoria","Roupa limpa":"aconchego","Terra molhada":"natureza","Grama cortada":"natureza","Maresia":"natureza","Perfume de quem você ama":"pessoas","Rosas":"natureza","Pão quentinho":"aconchego","Pipoca":"aconchego alegria","Cheirinho de bebê":"pessoas","Churrasco":"pessoas alegria",
  /* equilíbrio */ "Dançar":"alegria","Caminhar na praia":"natureza calma","Andar de bicicleta":"natureza alegria","Nadar no mar":"natureza","Balançar na rede":"calma aconchego","Pular ondas":"natureza alegria","Hidroginástica":"pessoas","Alongar":"calma","Correr":"alegria","Subir uma trilha":"natureza","Dançar forró":"alegria pessoas","Brincar com criança":"pessoas alegria",
  /* corpo */ "Espreguiçar ao acordar":"calma","Respirar fundo":"calma","Banho quente relaxando":"aconchego calma","Pés para cima no fim do dia":"aconchego calma","Cansaço bom depois de exercício":"alegria","Ombros soltando":"calma","Cochilo da tarde":"calma aconchego","Deitar na grama":"natureza calma","Coração acelerado de alegria":"alegria","Alongamento":"calma","Massagem":"calma","Deitar na rede":"calma aconchego",
  /* paladar */ "Arroz com feijão":"memoria aconchego","Feijoada":"pessoas memoria","Pizza":"pessoas alegria","Lasanha":"aconchego memoria","Sushi":"alegria","Pão de queijo":"aconchego","Chocolate":"aconchego","Sorvete":"alegria","Açaí":"alegria","Fruta gelada":"natureza","Sonho de padaria":"memoria",
  /* tesouro escondido */ "Café passado na hora":"aconchego memoria","Banho quente e demorado":"aconchego calma","Cheiro de roupa limpa":"aconchego","Música tocando enquanto faço as coisas":"alegria","Novela ou série no sofá":"aconchego calma","Bater papo com alguém querido":"pessoas","Bater papo com uma amiga":"pessoas","Cozinhar para quem eu gosto":"pessoas aconchego","Cochilo depois do almoço":"calma","Caminhar ao ar livre":"natureza","Cuidar de plantas":"natureza calma","Barulho de chuva no telhado":"aconchego calma","Lençol limpinho na cama":"aconchego","Dançar em casa, do meu jeito":"alegria","Dançar sozinha em casa":"alegria","Um momento de silêncio só meu":"calma","Ver fotos antigas":"memoria","Pão quentinho da padaria":"aconchego memoria","Passear na feira":"alegria","Casa arrumada e cheirosa":"aconchego","Ver o pôr do sol":"natureza calma"
};
const temasDe = nome => (TAG[nome]||"").split(" ").filter(Boolean);
/* 01/12 · Bloco B: os temas e as frases também servem para a Fase 6 (Validação), no app do ar. A tela do retrato continua só na prévia. */
window.F1_TEMAS = { TEMAS, TAG, ORDEM, temasDe };
if(!PREVIA) return;
const slugT = t => String(t).normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");

/* os 3 temas mais fortes: escolha da Fase 1 vale 1, cartão "Amo" do Tesouro vale 0,5 */
function hipoteses(){
  const pts = {}, sent = {}; ORDEM.forEach(t=>{ pts[t]=0; sent[t]=new Set(); });
  SENT.forEach(s=>{ const o=resp["gosto_"+s.id]; if(!o) return; temasDe(o).forEach(t=>{ pts[t]+=1; sent[t].add(s.id); }); });
  const amo = resp.tesouro_r1 || {};
  Object.keys(TAG).forEach(nome=>{ if(amo[slugT(nome)]==="amo") temasDe(nome).forEach(t=>{ pts[t]+=.5; }); });
  const top = ORDEM.slice().sort((a,b)=>pts[b]-pts[a] || ORDEM.indexOf(a)-ORDEM.indexOf(b)).slice(0,3);
  return top.map(t=>({tema:t, pontos:pts[t], sentidos:[...sent[t]]}));
}
const embaralha = a => { a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };

/* grava a escolha (ficha: gaveta "Gostos"; "nenhuma" vai para "Os nãos") */
function grava(escolha, mostradas){
  const H = mostradas.map(h=>h.tema);
  resp.retrato_hipotese = {escolha, mostradas:H};
  try{ if(window.FICHA){
    if(escolha==="nenhuma"){
      FICHA.nao(1,{id:"f1:retrato-hipotese-nenhuma", tipo:"hipotese", item:"nenhuma", rotulo:"Nenhuma das 3 hipóteses do retrato", forca:"media",
        itens:H, rotulos:H.map(t=>TEMAS[t].frase), extra:{mostradas:H}});
    } else {
      const h = mostradas.find(x=>x.tema===escolha), pc = Object.assign({}, TEMAS[escolha].pecas, {sentidos:h?h.sentidos:[]});
      FICHA.escreve(1,{id:"f1:retrato-hipotese", tipo:"hipotese", item:escolha, rotulo:TEMAS[escolha].frase, pecas:pc, forca:"media",
        extra:{mostradas:H, pontos:h?h.pontos:0, origem:"retrato rapido"}});
    } } }catch(e){ console.warn(e); }
  try{ salvaLocal(); }catch(e){}
}

/* ---------- 6. sem a foto da Brisa; 7. as 3 hipóteses ---------- */
const css = document.createElement("style");
css.textContent = `
.rt-brisa img{display:none!important}
.rt-brisa{justify-content:center;text-align:center}
.rt-brisa .rt-leg{margin:0 auto}
.hip{margin:6px 0 4px;text-align:center}
.hip h3{font:600 clamp(22px,6vw,26px)/1.25 var(--display,Georgia),serif;margin:0 0 6px;color:var(--creme,#f4ecdc)}
.hip .sub{font-size:19px;margin:0 0 14px}
.hip-ops{display:grid;gap:12px;width:min(440px,100%);margin:0 auto}
.hip-ops .btn{width:100%;box-sizing:border-box;min-height:72px;height:auto;padding:12px 18px;font-size:20px;line-height:1.3;white-space:normal;text-align:center}
.hip-ops .btn.sel{outline:4px solid #fff;outline-offset:2px}
.hip-ok{font-size:20px;font-weight:800;color:#7ee0a1;margin:16px 0 4px;text-align:center}
.hip-segue[hidden]{display:none!important}
.hip[hidden],.cena>[hidden]{display:none!important}.rt-segue1{display:flex;justify-content:center;margin:18px 0 8px}.rt-segue1 .btn{min-width:220px;min-height:56px}
.rt-tesouro{margin:4px 0 10px}.rt-ts-tit{text-align:center;font-size:22px;font-weight:700;margin:0 0 10px;color:var(--ouro,#f5c542)}
`;
document.head.appendChild(css);

/* 10/12 · regra de ouro 2 (Sala 33): cada frase mostra de onde veio ("Você escolheu: barulho do mar e dançar") */
/* 11/12 · Noite (Nizan, Bloco 1): frases curtas, de amiga; e a mesma escolha não aparece em dois cartões */
const FRASE_NA = { natureza:"O ar livre te faz bem. A natureza é sua.", pessoas:"Gente querida por perto: é isso que mais te faz bem.",
  aconchego:"Casa, cheirinho e conforto. Esse é o seu lugar.", calma:"Devagar é o seu ritmo.", alegria:"Música e movimento te põem para cima.",
  memoria:"O que tem gosto de lembrança mexe com você." };
const NA_RT = typeof NOITE_ACENDE!=="undefined" && NOITE_ACENDE;
const fraseTema = t => NA_RT && FRASE_NA[t] ? FRASE_NA[t] : TEMAS[t].frase;
let provaUsou = null;
function prova(tema){ const L=[];
  SENT.forEach(s=>{ const o=resp["gosto_"+s.id]; if(o && temasDe(o).includes(tema)) L.push(o); });
  const amo = resp.tesouro_r1 || {};
  Object.keys(TAG).forEach(nome=>{ if(amo[slugT(nome)]==="amo" && temasDe(nome).includes(tema) && !L.includes(nome)) L.push(nome); });
  /* 11/12 18h55 · Sala 33 (rejogo2, item 15): "Música e movimento" mostrava "Você escolheu: açaí e dançar". Na frase de música e movimento
     só entra o que é música ou movimento. */
  if(NA_RT && tema==="alegria"){ const M=/m[uú]sic|dan[cç]|samba|forr[oó]|cant|bicicleta|pular|onda|trilha|caminh|corr|festa|risada/i; const L3=L.filter(x=>M.test(x)); L.length=0; L.push(...L3); }
  if(provaUsou){ const L2=L.filter(x=>!provaUsou.has(x)); if(L2.length){ L.length=0; L.push(...L2); } else return ""; }
  if(!L.length) return "";
  const n = L.slice(0,2).map(x=>x.toLowerCase()); if(provaUsou) L.slice(0,2).forEach(x=>provaUsou.add(x));
  return `<small class="hip-prova">Você escolheu: ${esc(n.join(" e "))}</small>`; }
const cssProva = document.createElement("style");
cssProva.textContent = ".hip-ops .btn:has(.hip-prova){flex-direction:column}.hip-prova{display:block;margin-top:6px;font-size:18px;font-weight:600;opacity:.85}";
document.head.appendChild(cssProva);
function montaHipoteses(c){
  const fim = c && c.querySelector("#rtfim"); if(!fim || fim.dataset.hip) return; fim.dataset.hip="1";
  const ja = resp.retrato_hipotese;
  let H = hipoteses();
  if(ja && ja.mostradas && ja.mostradas.length===3) H = ja.mostradas.map(t=>H.find(x=>x.tema===t) || {tema:t,pontos:0,sentidos:[]});
  else H = embaralha(H.filter(h=>h.pontos>0));   /* 10/12 · regra de ouro 2: só o que tem prova nas escolhas dela (antes entrava tema com 0 ponto) */
  const segue = fim.innerHTML;   /* "mapa exclusivo" + "Começar a Fase 2" (aparecem depois da escolha) */
  fim.innerHTML = `<div class="hip">
      <h3>O que eu aprendi sobre você</h3>
      <p class="sub">Qual dessas tem mais a ver com você?</p>
      <div class="hip-ops">${(provaUsou=NA_RT?new Set():null, "")}${H.map(h=>`<button class="btn sec ${ja&&ja.escolha===h.tema?"sel":""}" type="button" data-t="${h.tema}">${esc(fraseTema(h.tema))}${prova(h.tema)}</button>`).join("")}${(provaUsou=null, "")}
        <button class="btn sec ${ja&&ja.escolha==="nenhuma"?"sel":""}" type="button" data-t="nenhuma">Nenhuma tem a ver comigo</button></div>
      <p class="hip-ok" id="hipok" ${ja?"":"hidden"}>${PREVIA?"":"Anotado! Gostei de saber."}</p>
    </div>
    <div class="hip-segue" id="hipsegue" ${ja?"":"hidden"}>${segue}</div>`;
  /* 10/12 · Vicente 1.2: a tela final vira DUAS. 1ª: o retrato (Tesouro + fotos) e "Seguir". 2ª: só a pergunta e, depois dela, "Começar a Fase 2". */
  const hip = fim.querySelector(".hip"); hip.hidden = !NA_RT;
  if(!H.length){ hip.remove(); fim.querySelector("#hipsegue").hidden = false; return; }   /* regra de ouro 2: sem prova, não pergunta */
  /* 11/12 · encurtar F1 (ok Vicente+Nizan 12h10, só na prévia/Noite): retrato e "O que aprendi sobre você" voltam a ser UMA tela (sem o "Seguir" do meio) */
  if(!NA_RT) fim.insertAdjacentHTML("afterbegin", `<div class="rt-segue1"><button class="btn" type="button" id="rtseg1">Seguir</button></div>`);
  if(!NA_RT) fim.querySelector("#rtseg1").onclick = () => { try{ click(); }catch(e){}
    [...c.children].forEach(x=>{ if(x!==fim) x.hidden = true; }); fim.querySelector(".rt-segue1").remove(); hip.hidden = false;
    try{ (document.scrollingElement||document.documentElement).scrollTo({top:0}); c.scrollTop = 0; }catch(e){} };
  fim.querySelectorAll(".hip-ops button").forEach(b=>b.onclick=()=>{ try{ click(); vibra(10); }catch(e){}
    fim.querySelectorAll(".hip-ops button").forEach(x=>x.classList.toggle("sel",x===b));
    grava(b.dataset.t, H);
    fim.querySelector("#hipok").hidden=false; const sg=fim.querySelector("#hipsegue");
    /* 11/12 19h30 · Ester bug 4: a carta do fim da Fase 1 abre logo depois da resposta (antes vinha atrasada, por cima da pergunta ou já dentro da Fase 2).
       O "Seguir para a Fase 2" da carta é o caminho; o "Começar a Fase 2" daqui só aparece se a carta não abrir. */
    if(NA_RT && window.mostraCartaoFase && !document.getElementById("cfx")){
      setTimeout(()=>{ try{ window.FICHA && FICHA.marcaFase(1); }catch(e){} try{ if(!document.getElementById("cfx")) mostraCartaoFase(1); }catch(e){} }, 300);
      setTimeout(()=>{ if(!document.getElementById("cfx")) sg.hidden=false; }, 2500);
    } else sg.hidden=false;
    setTimeout(()=>{ try{ sg.scrollIntoView({behavior:"smooth",block:"center"}); }catch(e){} },120); });
}

/* 10/12 · Vicente 1.1: o Tesouro vem logo abaixo do título do retrato */
function poeTesouro(c){ if(c.querySelector(".rt-tesouro")||!window.tesouroRetrato) return; const h=tesouroRetrato(); if(!h) return; const t=c.querySelector(".retratotit"); if(t) t.insertAdjacentHTML("afterend",h); }
/* liga no fim da Fase 1 (fim1): depois que a tela aparece, troca o fim pelo bloco das hipóteses */
const fim1Original = window.fim1;
window.fim1 = function(){
  const r = fim1Original.apply(this, arguments);
  let n = 0; const espera = () => { const c = palco.querySelector(".cena:not(.sai)"); if(c && c.querySelector("#rtfim")){ poeTesouro(c); return montaHipoteses(c); } if(++n < 40) setTimeout(espera, 80); };
  espera(); return r;
};
window.F1_HIPOTESES = hipoteses;   /* para conferência na prévia */
})();
