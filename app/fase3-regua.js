/* =====================================================================
   7entidos · FASE 3 · A RÉGUA PESSOAL  (branch fase3-regua, só na prévia)
   Bloco 1 · Base da régua (abertura, 11 etapas, liberação em blocos, Coloque na régua,
             limite de 5 por dia, mandala e estrelinha)
   Bloco A · Modo teste (link direto, tudo liberado, "Avançar um dia", "Recomeçar")
   Bloco B · As rodadas de cada número (o "Akinator que desce")
   Bloco C · O conteúdo (situações, nomes, palavras do sentimento, 30 novidades, momento real, coerência)
   Bloco D · Recompensas e ritmo (estrelinha, mandala, barra, baú, foguinho, fim do dia, tela final)
   Bloco E · Abertura e conferência
   Este arquivo NÃO mexe nas Fases 1 e 2: ele só troca o que acontece depois do fim da Fase 2,
   e só quando a Fase 3 está aberta (hoje: só na prévia, F3_ABERTA = PREVIA).
   Tudo fica guardado só no celular da pessoa (localStorage "7e_regua"; no modo teste, "7e_regua_teste").
   ===================================================================== */
(function(){
if(typeof F3_ABERTA==="undefined") return;

/* =================== BLOCO A · MODO TESTE =================== */
/* Liga com o link da prévia terminado em ?teste (ou #teste), ou com window.F3_TESTE = 1 antes do app.
   Nunca liga no app de verdade (precisa estar na prévia). */
const TESTE = !!((typeof TESTE_PREVIA!=="undefined"&&TESTE_PREVIA) && (/[?&#]teste/i.test(location.search+location.hash) || window.F3_TESTE));
const CHAVE = TESTE ? "7e_regua_teste" : "7e_regua";
/* 27/11 · CHAVE ÚNICA DAS TRAVAS POR DIA. Enquanto construímos fica false (tudo liberado, para testar seguido).
   No lançamento, mude para true: liga de uma vez o limite de 5 rodadas por dia, a régua em blocos (um dia de cada vez)
   e uma mecânica por dia (régua e teste de imagens em dias alternados). */
const TRAVAS_LIGADAS = false;
window.TRAVAS_LIGADAS = TRAVAS_LIGADAS; window.RG_TESTE = TESTE;
const LIVRE = TESTE || !TRAVAS_LIGADAS; window.RG_LIVRE = LIVRE;
/* do 4 ao 0: trancados ("em construção") até chegar o banco de situações ruins da Sala do Péssimo */
/* 27/11 · do 4 ao 0 liberados: o banco de situações ruins chegou (Sala do Péssimo, fechada com a Marina).
   Cada número tem as SUAS situações, do nível dele (nunca as coisas boas das Fases 1 e 2).
   Fora da tela, sempre: perda de alguém, separação/divórcio, doença/internação (só se a própria pessoa escrever).
   O banco é o ponto de partida e se ajusta depois com o que as pessoas escolherem e escreverem. */
const EM_CONSTRUCAO = [];
const BANCO_RUIM = {
 4:[["um dia cinza","visao"],["música de elevador","audicao"],["casa com cheiro de fechado","olfato"],["ar-condicionado gelado sem casaco","tato"],["sentir-se sozinha num domingo à noite","corpo"]],
 3:[["alguém mastigando de boca aberta","audicao"],["calçada esburacada","equilibrio"],["fruta azeda","paladar"],["banco de trás em estrada de curvas","equilibrio"],["gosto amargo que não sai da boca","paladar"]],
 2:[["roupa que pinica","tato"],["muito tempo sentada na mesma posição","corpo"],["meia molhada","tato"],["cheiro de cigarro na roupa","olfato"],["café amargo e frio","paladar"],
    ["pia cheia de louça suja","visao"],["furadeira do vizinho às 7h","audicao"],["mão melada","tato"],["barco balançando","equilibrio"],["banco apertado de avião","corpo"]],
 1:[["lixo no calor","olfato"],["bichinhos na comida","paladar"],["faca raspando na garrafa","audicao"],["pisar em algo gosmento","tato"],["chulé","olfato"],["enjoo no ônibus de serra","equilibrio"]],
 0:[["sapato apertado o dia inteiro","corpo"],["casa bagunçada","visao"],["alarme tocando a noite toda","audicao"],["ônibus lotado e abafado","equilibrio"],["esgoto entrando em casa","olfato"],
    ["comer algo que dá nojo","paladar"],["barco em mar agitado","equilibrio"],["ficar presa no elevador","corpo"],["briga feia com a família","audicao"],["contas atrasadas","visao"]]
};
/* com as travas desligadas, as perguntas dos motivos (Mecânica 2) também ficam sem o limite de 5 por dia */
if(!TRAVAS_LIGADAS && typeof f3Liberado==="function") window.f3Liberado = function(){ return true; };
/* respostas de exemplo das Fases 1 e 2 (só no modo teste, só se a pessoa não tiver as suas) */
const EXEMPLO_F1 = {visao:"Pôr do sol na praia", audicao:"Som do mar", tato:"Abraço apertado", paladar:"Café passado na hora", olfato:"Cheiro de café", equilibrio:"Balançar numa rede", corpo:"Alongar"};
const EXEMPLO_F2 = {visao:3, olfato:3, tato:3, audicao:2, paladar:2, equilibrio:2, corpo:1};

/* =================== TEXTOS (Bloco C e E) =================== */
/* Quando o vídeo novo da Brisa chegar: troque o arquivo brisa-fase3.mp4, mude VIDEO3_NOVO para true
   e ajuste os segundos da legenda (LEG3_NOVA) pela fala exata. */
const VIDEO3_NOVO = true;
const FALA3 = "Agora começa uma fase muito importante: é aqui que eu começo a ligar tudo o que você me mostrou. Vamos montar a sua régua, do 10 até o 0. O que é um 10 pra você? E um 5? Ninguém sente igual, por isso a régua é só sua. São dez etapas, uma para cada número, e você escolhe o número do dia, sem pressa. A cada resposta, o app fica mais inteligente para você! Vamos começar pelo seu 10?";
const LEG3_NOVA = [[1.0,6.7,"Agora começa uma fase muito importante: é aqui que eu começo a ligar tudo o que você me mostrou."],[6.7,10.4,"Vamos montar a sua régua, do 10 até o 0."],[10.4,12.9,"O que é um 10 pra você? E um 5?"],[12.9,16.8,"Ninguém sente igual, por isso a régua é só sua."],[16.8,22.3,"São dez etapas, uma para cada número, e você escolhe o número do dia, sem pressa."],[22.3,26.3,"A cada resposta, o app fica mais inteligente para você!"],[26.3,29,"Vamos começar pelo seu 10?"]];
/* vídeo novo (27/11): arquivo separado, para não mudar o fim da Fase 2 que está no ar */
const VID3_REGUA = (NO_SITE?"/app/":"")+"brisa-fase3-regua.mp4?v=2";   /* 27/11: versão mais leve */
const FIM_DIA = "Por hoje é isso. Amanhã tem mais um pedacinho da sua régua.";
const FOLGA_TXT = "Hoje é seu dia de folga. Seu foguinho fica guardado.";
const BAU_VAZIO = "Desta vez veio vazio. Quem sabe no próximo!";
const CURIOSIDADES = [
 "Você sabia que nós temos 7 sentidos, e não 5? Os cientistas consideram o equilíbrio e a noção do corpo como sentidos.",
 "O cheiro tem um caminho curto até a parte do cérebro ligada às emoções e às lembranças: por isso um perfume te leva de volta no tempo.",
 "Não existe \"mapa da língua\": doce, salgado, azedo e amargo são sentidos na língua toda.",
 "O equilíbrio mora dentro do ouvido, em canais cheios de líquido.",
 "A pele é o maior órgão do corpo, e é por ela que o carinho chega."
];

/* 04/12 noite (Daniel, item 9): cada curiosidade ganha uma foto real que já existe no app e um cartão mais bonito */
const CURIO_FOTO = [()=>window.fotoF1&&fotoF1("equilibrio","Dançar"), ()=>window.fotoF1&&fotoF1("olfato","Perfume de quem você ama"),
  ()=>null /* 12/12 13h58 · limão escondido (Daniel) */, ()=>window.fotoF1&&fotoF1("equilibrio","Andar de bicicleta"), ()=>window.fotoF1&&fotoF1("tato","Abraço apertado")];
function rgCurio(i,titulo){ const k=i%CURIOSIDADES.length, t=CURIOSIDADES[k]; let f=null; try{ f=CURIO_FOTO[k]&&CURIO_FOTO[k](); }catch(e){}
  return `<div class="rg-curio2">${f?`<span class="rg-cft"><img src="${f}" alt="" onerror="this.parentNode.remove()"></span>`:""}<div class="rg-ctx"><b>${window.ICONE7?ICONE7("brilho","p"):""}${esc(titulo||"Você sabia?")}</b><p>${esc(t)}</p></div></div>`; }

/* ---------- as etapas ---------- */
const NOMES = {10:"Êxtase",9:"Excelente",8:"Muito bom",7:"Bom",6:"Legal",5:"Tanto faz",4:"Sem graça",3:"Chato",2:"Ruim",1:"Péssimo",0:"Insuportável"};
/* V5 · Bloco 3 (27/11): o 1 abre JUNTO com o 10 (antes o 10 abria sozinho e o 1 ficava para o fim).
   Grupos: 1º grupo 10 e 1 → 2º grupo 9, 8, 7 → 3º grupo 6, 5, 4 → 4º grupo 3, 2, 0.
   Com as travas ligadas, um grupo só abre quando o anterior termina. A ordem sugerida é a ORDEM abaixo (o 10 primeiro, depois o 1).
   O 1 usa as situações ruins do banco do Péssimo (BANCO_RUIM), nunca coisas boas. */
/* 08/12 · Nova inteligência, Bloco 1 (só na prévia): a régua vira 6 blocos grandes e coloridos: 0-1, 2-3, 4-5, 6-7, 8-9 e o 10 sozinho
   (aprovado pela Paola). Por dentro, cada bloco usa o número de cima do par (1, 3, 5, 7, 9) e o 10; é esse número que vai para a ficha. */
const REGUA6 = !!PREVIA;
/* 11/12 · encurtar F3 (análise do Vicente aprovada pelo Daniel; ok Vicente+Nizan 12h10; só na prévia/Noite): ~25 toques.
   As 7 cenas ficam; sai a 2ª explicação da régua, "não chega a N" e "É N mesmo?"; o 10 e o 0-1 ficam com fotos + porquê + sentimento
   (momento real só no 10); os números do meio ficam só com a tela de fotos; "Cresceu mais uma folha" aparece 3 vezes (10, 4-5, 0-1). */
const NA3 = typeof NOITE_ACENDE!=="undefined" && !!NOITE_ACENDE;
const NA3_PONTA = n => n===10 || n===1;
const PAR6 = {10:null, 9:8, 7:6, 5:4, 3:2, 1:0};
const SEIS = [1,3,5,7,9,10];
const LAB = n => REGUA6 && PAR6[n]!=null ? PAR6[n]+" e "+n : String(n);
/* 13/12 · Sala 33 B (Teste dos oito, Nizan): na frase, o bloco se lê "0 ou 1" (antes "o seu 0 e 1", estranho) */
const LABT = n => LAB(n).replace(" e ","-");   /* título grande e topo: "0-1", como nos botões da régua */
const LABP = n => REGUA6 && PAR6[n]!=null ? PAR6[n]+" ou "+n : String(n);
const NOM = n => REGUA6 && PAR6[n]!=null ? NOMES[n]+" ou "+NOMES[PAR6[n]].toLowerCase() : NOMES[n];
const BLOCOS = REGUA6 ? [[10,1],[9,7],[5,3]] : [[10,1],[9,8,7],[6,5,4],[3,2,0]];
const ORDEM = BLOCOS.flat();   /* 10, 1, 9, 8, 7, 6, 5, 4, 3, 2, 0 */
const LIMITE_DIA = 5;
/* os números que já dá para fazer: todos (desde 27/11 o 4 ao 0 também, com o banco do Péssimo) */
const JOGAVEIS = ORDEM.filter(n=>!EM_CONSTRUCAO.includes(n));
/* REGRA DO NÍVEL: do 10 ao 6 só coisas boas (Fases 1 e 2 + novidades boas); o 5 é neutro (este banco);
   do 4 ao 0 só o banco de situações ruins (BANCO_RUIM), da Sala do Péssimo.
   BANCO DO 5 · PROVISÓRIO, para o Daniel validar: coisas do dia a dia que não são boas nem ruins. */
const NEUTROS = [
 ["esperar o elevador chegar","visao"],["lavar a louça do almoço","tato"],["ouvir o barulho da geladeira","audicao"],
 ["pegar o ônibus de sempre","equilibrio"],["arrumar a cama de manhã","corpo"],["um dia nublado, sem chuva","visao"],
 ["tomar um copo d'água","paladar"],["cheiro de sabão em pó","olfato"],["esperar na fila do mercado","corpo"],
 ["dobrar as roupas do varal","tato"]
];

/* "Coloque na régua": 7 situações iguais para todo mundo, uma por sentido (dia 1, antes do 10). */
const COLOQUE = [
 {sid:"visao",      txt:"Ver um céu cor-de-rosa no fim da tarde"},
 {sid:"audicao",    txt:"Ouvir a música alta do vizinho tarde da noite"},
 {sid:"tato",       txt:"Um abraço apertado de quem você ama"},
 {sid:"olfato",     txt:"Cheiro de café passando de manhã"},
 {sid:"paladar",    txt:"Uma comida morna e sem sal"},
 {sid:"equilibrio", txt:"Ficar em pé num ônibus cheio que freia toda hora"},
 {sid:"corpo",      txt:"Esticar o corpo logo depois de acordar"}
];

/* palavra do sentimento: 5 por faixa de cor */
const PALAVRAS = [
 {de:9,ate:10,p:["radiante","em paz","grata","livre","encantada"]},
 {de:7,ate:8, p:["bem","satisfeita","sorridente","confortável","disposta"]},
 {de:5,ate:6, p:["de boa","calma","normal","distraída","pensativa"]},
 {de:3,ate:4, p:["cansada","sem graça","impaciente","chateada","desanimada"]},
 {de:0,ate:2, p:["chateada demais","sem energia","nervosa","abatida","incomodada"]}
];
const palavrasDe = n => PALAVRAS.find(f=>n>=f.de&&n<=f.ate).p;
/* 05/12 · fotos aprovadas das palavras (fotos-canva/sentir-<palavra>.png). A faixa só mostra fotos quando TODAS as 5 palavras dela têm foto. */
const PALAVRA_FOTO = new Set(["cansada","sem-graca","impaciente","chateada","desanimada","chateada-demais","sem-energia","nervosa","abatida","incomodada","pensativa",
  /* 07/12 · faixas 5-6, 7-8 e 9-10 completas */ "de-boa","calma","normal","distraida","bem","satisfeita","sorridente","confortavel","disposta","radiante","em-paz","grata","livre","encantada"]);
/* "grata" da Fase 3 usa foto própria, para não trocar a foto de "Grata(o)" das Fases 1 e 2 */
const PALAVRA_ARQ = {grata:"grata-f3"};
const slugP = t => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const fotoPalavra = w => (NO_SITE?"/app/":"")+"fotos-canva/sentir-"+(PALAVRA_ARQ[slugP(w)]||slugP(w))+".png";

/* =================== BLOCO 2 (V4) · O MOTOR, JEITO AKINATOR =================== */
/* Os dados (degraus 1 e 2, último degrau, "O que faltou", 30 novidades) ficam em fase3-banco.js.
   Cada número tem uma "escada do porquê": a próxima pergunta depende da anterior.
   1) degrau 1 · "o mais e o menos": o que é o número dela (no 10: 4 escolhas das Fases 1 e 2 + 1 novidade)
   2) degrau 2 · o porquê: 5 opções, uma por motivo, sobre o que ela escolheu
   3) desempate · "isto ou aquilo" entre os 2 motivos da frente, só quando ainda há dúvida
   4) último degrau · dentro do motivo da frente (lista aprovada; a inteligência do app só escolhe dentro dela)
   O app para quando tem certeza: 2 a 4 rodadas por número, até 6 no 10. */
const B = window.RG_BANCO || {degrau1:{},degrau2:{},ultimo:{},faltou:[],novidades:[]};
const MOTS = ["soc","pau","sen","con","jei","des"];   /* 01/12: 6º motivo "des" = Desafio */
const DES_GERAL = "Me desafiar e ver que eu consigo";   /* frase do Desafio enquanto a situação não tem a sua própria */
const NOVIDADES = B.novidades;
const FALTOU = B.faltou;
const MAX_RODADAS = n => n===10?6 : n===0?1 : 4;
const CERTEZA = n => n===10?.7 : .6;
const P0 = () => Object.fromEntries(MOTS.map(m=>[m,1/MOTS.length]));   /* a certeza começa dividida igual entre os 6 */
const normP = P => { const t=MOTS.reduce((a,m)=>a+P[m],0)||1; MOTS.forEach(m=>P[m]/=t); return P; };
const ordemP = P => MOTS.slice().sort((a,b)=>P[b]-P[a]);
const puxa = (P,m,f) => { if(m&&P[m]!=null){ P[m]*=f; normP(P); } };
/* resposta escolhida no degrau 2: força igual à do "cérebro" da Fase 3 (45 de 100 para o motivo escolhido, ~14 para cada um dos outros) */
const escolheMot = (P,m,peso) => { MOTS.forEach(k=>{ P[k]*=Math.pow(k===m?.45:.1375, peso||1); }); normP(P); };
function novoA(n){ return {num:n,rodadas:0,P:P0(),hist:[],shown:[],pistas:[],set:0,pulos:0,duelos:0}; }

/* ---------- o que fica guardado (só no celular) ---------- */
let RG=null;
function rgNovo(){ return {v:1,col:{},feitos:{},atual:null,hoje:null,reg:{},dias:{},folgas:{},pistasFracas:[],coer:{},novIdx:0,curIdx:0,bau:0,desloc:0,ultFmt:null,iaLog:[]}; }
function rgCarrega(){ if(RG) return RG; try{ RG=JSON.parse(localStorage.getItem(CHAVE)||"null"); }catch(e){} if(!RG||RG.v!==1) RG=rgNovo();
  const n=rgNovo(); for(const k in n) if(RG[k]==null) RG[k]=n[k];
  if(RG.atual && !RG.atual.P) RG.atual=novoA(RG.atual.num); /* veio de uma versão antiga: recomeça só aquele número */
  /* V5 · Bloco 8: se ficou alguma frase antiga dentro da régua (pergunta curinga), ela vai para o lugar separado das frases */
  try{ Object.values(RG.curinga||{}).forEach(c=>{ if(c&&c.texto&&window.FICHA){ c.frase=FICHA.frases.guarda(c.texto,{onde:"curinga",fase:3}); c.pecas=FICHA.pecasDe(c.texto); delete c.texto; } });
    (RG.pistas||[]).forEach(p=>{ if(p&&p.texto){ if(window.FICHA) p.pecas=FICHA.pecasDe(p.texto); delete p.texto; } }); }catch(e){}
  rgFichaLogo();   /* V5 · Bloco 7: quem já tinha respostas da Fase 3 também ganha a ficha */
  return RG; }
function rgSalva(){ try{ localStorage.setItem(CHAVE,JSON.stringify(RG)); }catch(e){} rgFichaLogo(); }
/* V5 · Bloco 7: a Fase 3 ESCREVE na sua gaveta da ficha (Régua e motivos). Nunca nas gavetas das Fases 1 e 2.
   Vai só o resumo em peças e os rótulos do app; nunca o nome e nunca a frase dela. */
let rgFichaTm=null;
function rgFichaLogo(){ if(!window.FICHA) return; clearTimeout(rgFichaTm); rgFichaTm=setTimeout(rgParaFicha,60); }
function rgParaFicha(){ if(!window.FICHA||!RG) return; const W=o=>FICHA.escreve(3,o);
  try{
    const fracos=new Set((RG.pistasFracas||[]).map(x=>+x.num));
    /* a régua: o que ela escolheu em cada número, os motivos e o momento real (em peças) */
    Object.keys(RG.reg).forEach(k=>{ const n=+k, r=RG.reg[k]; if(!r||r.pulou) return;
      const contou = !r.base || r.base==="o que você contou";
      const mom = r.momento||{};
      const pc = Object.assign({}, mom.pecas||{}, {sentidos:[r.sentido].concat((mom.pecas&&mom.pecas.sentidos)||[]).filter(Boolean), motivo:r.certeza>=.5?r.motivo:null});
      W({id:"f3:regua:"+n, tipo:"regua", item:contou?null:r.base, rotulo:contou?null:cap(r.base), pecas:pc, forca:fracos.has(n)?"fraca":undefined,
         extra:{numero:n, nome_do_numero:NOMES[n], porque:r.porque&&r.porque!=="o que você contou"?cap(r.porque):null, motivo_porque:r.motivo||null, certeza:r.certeza, palavra:r.palavra||null,
                menos:r.menos?cap(r.menos):null, contou_do_jeito_dela:contou, quando_e:PREVIA&&r.final&&r.final.indexOf(" · ")>0?r.final.split(" · ").slice(1).join(" · "):null}});
      if(mom.pecas||mom.sugestao) W({id:"f3:momento:"+n, tipo:"momento", pecas:mom.pecas||(window.FICHA.pecasDe?FICHA.pecasDe(mom.sugestao):{}), extra:{numero:n, de:mom.sugestao?"sugestao":"contou", sugestao:mom.sugestao||null}});
    });
    /* "Coloque na régua" */
    COLOQUE.forEach(c=>{ const v=RG.col[c.sid]; if(v==null) return;
      W({id:"f3:coloque:"+c.sid, tipo:"coloque", item:c.txt, rotulo:c.txt, pecas:FICHA.pecasDe?FICHA.pecasDe(c.txt,{sentido:c.sid}):{sentidos:[c.sid]}, extra:{numero:v}}); });
    /* mudanças no teste de coerência (e na confirmação "deslizar"): pista fraca */
    (RG.pistasFracas||[]).forEach(x=>{ const r=RG.reg[x.num]||{};
      FICHA.mudou(3,{id:"f3:mudanca:"+x.num+":"+x.dia+":"+(x.de||"coerencia"), item:r.base&&r.base!=="o que você contou"?r.base:null, rotulo:r.base?cap(r.base):null, extra:{numero:x.num, antes:x.antes, agora:x.agora, de:x.de||"coerencia"}}); });
    /* as situações dos motivos */
    if(typeof F3!=="undefined" && F3 && F3.r){ Object.keys(F3.r).forEach(id=>{ const v=F3.r[id], st=(typeof SIT!=="undefined"&&SIT[id])||null; if(!v||!st) return;
      if(v.n){ FICHA.nao(3,{id:"f3:nao:motivo:"+id, tipo:"nenhuma", itens:["situacao "+id], rotulos:["quando você "+(VOCE[id]||st.txt)], extra:{onde:"motivos"}}); return; }
      W({id:"f3:motivo:"+id, tipo:"motivo", item:"situacao "+id, rotulo:"quando você "+(VOCE[id]||st.txt), pecas:{sentidos:st.sent||[], motivo:v.a}, extra:{segundo:v.b||null}}); }); }
    /* o teste de imagens (o tipo divertido) */
    try{ const t=JSON.parse(localStorage.getItem("7e_pistas_tracos")||"null"); if(t&&t.tipo) W({id:"f3:teste-imagens", tipo:"teste-imagens", item:"tipo "+t.tipo, rotulo:t.tipo, extra:{pontos:t.pontos, respondidas:t.respondidas}}); }catch(e){}
    /* a pergunta curinga (desligada por enquanto): só as peças */
    Object.keys(RG.curinga||{}).forEach(d=>{ const c=RG.curinga[d]; if(c&&c.pecas) W({id:"f3:curinga:"+d, tipo:"curinga", pecas:c.pecas, extra:{pergunta:c.q}}); });
    if(RG.fase3Fim) FICHA.marcaFase(3);
  }catch(e){ console.warn("ficha (Fase 3)",e); } }
window.rgParaFicha = rgParaFicha;
/* o "hoje" do app: no modo teste, anda com o botão "Avançar um dia" */
function rgHoje(){ const d=new Date(); d.setDate(d.getDate()+((RG&&RG.desloc)||0)); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }
window.rgHojeStr = () => rgHoje(); window.rgDiaFase3 = () => { rgCarrega(); return rgDia(); };
const diaNum = s => { const [a,m,d]=s.split("-").map(Number); return Date.UTC(a,m-1,d)/864e5; };
const diaStr = k => { const d=new Date(k*864e5); return d.getUTCFullYear()+"-"+String(d.getUTCMonth()+1).padStart(2,"0")+"-"+String(d.getUTCDate()).padStart(2,"0"); };
function rgDia(){ return RG.primeiroDia ? diaNum(rgHoje())-diaNum(RG.primeiroDia)+1 : 1; }
function rgHojeN(){ const h=rgHoje(); return RG.hoje&&RG.hoje.d===h ? RG.hoje.n : 0; }
function rgContaRodada(){ window.SALVO=true; const h=rgHoje(); if(!RG.hoje||RG.hoje.d!==h) RG.hoje={d:h,n:0}; RG.hoje.n++; RG.dias[h]=true; delete RG.folgas[h]; }
const rgFeitos = () => ORDEM.filter(n=>RG.feitos[n]!=null);
const rgColFeito = () => COLOQUE.every(c=>RG.col[c.sid]!=null);
/* V4 (Bloco 11): para não cansar, o "Coloque na régua" vem em 2 dias: 4 situações no 1º dia (antes do 10) e 3 no 2º dia */
const COL_DIA1 = 4;
/* 01/12: cada fase é feita de uma vez → com as travas desligadas, as 7 situações vêm juntas */
const rgColHoje = () => COLOQUE.slice(0, (!LIVRE && rgDia()<=1) ? COL_DIA1 : COLOQUE.length).filter(c=>RG.col[c.sid]==null);
/* um bloco abre quando todos os números dos blocos anteriores estão fechados (no modo teste, tudo aberto) */
/* (os números "em construção" não contam para abrir o bloco seguinte) */
function rgBlocoAberto(){ for(let b=0;b<BLOCOS.length;b++){ if(BLOCOS[b].some(n=>JOGAVEIS.includes(n)&&RG.feitos[n]==null)) return b; } return BLOCOS.length; }
function rgAbertos(){ return LIVRE ? JOGAVEIS.slice() : (BLOCOS[rgBlocoAberto()]||[]).filter(n=>JOGAVEIS.includes(n)); }
const rgReguaPronta = () => JOGAVEIS.every(n=>RG.feitos[n]!=null);
const corSent = sid => (SENT.find(s=>s.id===sid)||{}).cor || "#f5c542";
const cap = t => t ? t.charAt(0).toUpperCase()+t.slice(1) : t;
const minus = t => t ? t.charAt(0).toLowerCase()+t.slice(1) : t;

/* =================== ESTILOS =================== */
const css=document.createElement("style"); css.textContent=`
.rg-brisa{display:flex;gap:14px;align-items:flex-start;text-align:left;background:rgba(17,27,61,.78);border:1px solid rgba(245,197,66,.35);border-radius:22px;padding:16px;margin:4px 0 18px}
.rg-brisa img{width:84px;height:84px;border-radius:50%;object-fit:cover;flex:none;border:2px solid var(--ouro)}
.rg-brisa p{margin:0;font-size:19px;line-height:1.5}
.rg-brisa b{display:block;color:var(--ouro);font:400 14px "Space Mono",monospace;letter-spacing:.08em;text-transform:uppercase;margin-bottom:4px}
.rg-vslot{display:none}
.rg-tag{display:inline-block;font:700 13px "Space Mono",monospace;color:#0a1128;background:#7fd3ff;border-radius:8px;padding:3px 8px;margin:0 0 10px}
.rg-mand{position:relative;width:min(230px,58vw);aspect-ratio:1;margin:6px auto 4px}
.rg-mand>img{position:absolute;inset:16%;width:68%;height:68%;object-fit:contain;filter:drop-shadow(0 10px 30px rgba(245,197,66,.25))}
.rg-mand i{position:absolute;width:16px;height:16px;margin:-8px 0 0 -8px;border-radius:50%;background:rgba(169,179,209,.18);border:1.5px solid rgba(169,179,209,.35);transition:background .6s,box-shadow .6s,transform .6s}
.rg-mand i.on{background:var(--ouro);border-color:var(--ouro);box-shadow:0 0 14px var(--ouro)}
.rg-mand i.fase{background:#fff3c4;border-color:#fff3c4;box-shadow:0 0 12px #fff3c4}
.rg-mand i.nova{animation:rgAcende 1.2s ease-out}
@keyframes rgAcende{0%{transform:scale(.4)}60%{transform:scale(1.9)}100%{transform:scale(1)}}
.rg-estrela{display:block;margin:2px auto 6px;filter:drop-shadow(0 0 12px rgba(245,197,66,.7));transition:width .8s,height .8s}
.rg-estrela.cresce{animation:rgCresce 1.1s ease-out}
@keyframes rgCresce{0%{transform:scale(.7) rotate(-20deg)}55%{transform:scale(1.35) rotate(8deg)}100%{transform:none}}
.rg-barra{max-width:320px;margin:4px auto 4px;height:12px;border-radius:99px;background:rgba(169,179,209,.18);overflow:hidden}
.rg-barra i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#fff3c4,var(--ouro));transition:width 1s}
.rg-legmand{font-size:16px;color:var(--azul);margin:4px 0 16px}
.rg-nums{display:grid;grid-template-columns:repeat(auto-fit,minmax(104px,1fr));gap:12px;margin:12px 0 6px}
.rg-num{all:unset;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px;padding:14px 8px;border-radius:20px;background:rgba(32,48,100,.55);border:1.5px solid rgba(245,197,66,.55);box-shadow:0 6px 0 rgba(0,0,0,.35)}
.rg-num b{font:800 36px/1 Fraunces,Georgia,serif;color:var(--ouro)}
.rg-num span{font-size:16px;font-weight:700;text-align:center}
.rg-num.ok{border-color:rgba(127,211,255,.5);opacity:.75;cursor:default;box-shadow:none}
.rg-num.ok b{color:#7fd3ff}
.rg-num.anda{border-color:#fff3c4;box-shadow:0 0 0 2px rgba(255,243,196,.35),0 6px 0 rgba(0,0,0,.35)}
.rg-num.tranca{opacity:.35;cursor:default;border-style:dashed;box-shadow:none}
.rg-num:active:not(.ok):not(.tranca){transform:translateY(3px)}
.rg-bloco{font:400 16px "Space Mono",monospace;color:var(--azul);letter-spacing:.06em;text-transform:uppercase;margin:18px 0 0}
.rg-tit{font:800 clamp(44px,13vw,64px)/1 Fraunces,Georgia,serif;color:var(--ouro);margin:6px 0 2px}
.rg-tit small{display:block;font:700 22px Inter,system-ui,sans-serif;color:var(--creme);margin-top:8px}
.rg-tit.pq{font-size:40px}.rg-tit.pq small{font-size:18px;margin-top:4px}
.rg-sit{font-size:clamp(24px,6.4vw,30px);font-weight:800;line-height:1.25;margin:10px 0 18px}
.rg-q{font-size:clamp(22px,5.6vw,27px);font-weight:800;line-height:1.3;margin:12px 0 14px}
.rg-q b{color:var(--ouro)}.rg-q b.menos{color:#7fd3ff}
html.luz-manha .rg-q b.menos,html.luz-tarde .rg-q b.menos{color:#1d5f8a}html.luz-manha .rg-criterio b,html.luz-tarde .rg-criterio b{color:#8a4a0f}html.luz-manha .rg-dica,html.luz-tarde .rg-dica{color:#4a3a2c!important;opacity:1}
.rg-esc{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin:8px 0 14px}
.rg-esc button{all:unset;cursor:pointer;display:grid;place-items:center;width:calc((100% - 52px)/6);aspect-ratio:1;border-radius:16px;font:800 22px Inter,system-ui,sans-serif;background:rgba(32,48,100,.55);border:1.5px solid color-mix(in srgb,var(--k) 55%,transparent);box-shadow:0 5px 0 rgba(0,0,0,.35)}
.rg-esc button.seis{width:calc((100% - 16px)/3);aspect-ratio:auto;min-height:64px;background:color-mix(in srgb,var(--k) 30%,rgba(32,48,100,.55))}
.rg-esc button.sel{background:var(--k);color:#0b1020;box-shadow:0 0 22px var(--k)}
.rg-pontos{display:flex;gap:6px;justify-content:center;margin:0 0 14px}
.rg-pontos i{width:10px;height:10px;border-radius:50%;background:rgba(169,179,209,.25)}
.rg-pontos i.on{background:var(--k,#f5c542)}
.rg-ops{display:grid;gap:10px;margin:6px 0 16px;text-align:left}
@media(min-width:720px){.rg-ops{grid-template-columns:1fr 1fr}.rg-ops.duelo{grid-template-columns:1fr 1fr}}
.rg-ops.duelo{grid-template-columns:1fr 1fr}
.rg-op{all:unset;box-sizing:border-box;cursor:pointer;position:relative;display:flex;align-items:center;gap:12px;min-height:64px;padding:14px 16px 14px 20px;border-radius:18px;background:rgba(32,48,100,.6);border:1.5px solid rgba(169,179,209,.3);font-size:19px;font-weight:700;line-height:1.3;box-shadow:0 5px 0 rgba(0,0,0,.35)}
.rg-ops.duelo .rg-op{min-height:150px;justify-content:center;text-align:center;font-size:21px;padding:18px}
.rg-op em{font-style:normal;font:700 11px "Space Mono",monospace;color:#0a1128;background:#fff3c4;border-radius:6px;padding:2px 6px;margin-left:auto;flex:none}
.rg-op.mais{border-color:var(--ouro);background:rgba(245,197,66,.2);box-shadow:0 0 18px rgba(245,197,66,.35)}
.rg-op.menos{border-color:#7fd3ff;background:rgba(127,211,255,.14)}
.rg-op.sel{border-color:var(--ouro);background:rgba(245,197,66,.2)}
.rg-op .selo{position:absolute;top:-10px;right:12px;font:800 12px "Space Mono",monospace;padding:2px 8px;border-radius:8px;background:var(--ouro);color:#15110a}
.rg-op.menos .selo{background:#7fd3ff}
.rg-op:active{transform:translateY(3px)}
.rg-tres{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:4px 0 8px}
.rg-tres button{all:unset;cursor:pointer;padding:11px 16px;border-radius:999px;border:1.5px solid rgba(169,179,209,.45);font-size:16px;font-weight:700;color:var(--creme);background:rgba(255,255,255,.04)}
.rg-tres button:active{transform:translateY(2px)}
.rg-deg{display:inline-block;font:700 12px "Space Mono",monospace;color:var(--azul);border:1px dashed rgba(169,179,209,.5);border-radius:8px;padding:3px 8px;margin:4px 0 0}
.rg-volta{all:unset;cursor:pointer;color:var(--azul);font-size:16px;text-decoration:underline;text-underline-offset:3px;margin-top:10px;display:inline-block}
.rg-palavras{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin:12px 0 16px}
.rg-palavras button{all:unset;cursor:pointer;padding:12px 18px;border-radius:999px;font-size:19px;font-weight:700;background:rgba(32,48,100,.6);border:1.5px solid var(--k)}
.rg-palavras button.sel{background:var(--k);color:#0b1020}
.rg-palavras.comfoto{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px}
.rg-palavras.comfoto button{display:flex;flex-direction:column;align-items:center;gap:8px;padding:8px 8px 12px;border-radius:18px;text-align:center}
.rg-palavras.comfoto img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:12px;display:block}
.rg-palavras:not(.comfoto) img{display:none}
#rgmodal{position:fixed;inset:0;z-index:60;display:grid;place-items:center;padding:18px;background:rgba(3,6,18,.72);backdrop-filter:blur(4px)}
#rgmodal .cx{width:min(460px,100%);max-height:90vh;overflow:auto;background:#111b3d;border:1px solid rgba(245,197,66,.45);border-radius:24px;padding:22px 20px;text-align:center;box-shadow:0 30px 70px rgba(0,0,0,.6)}
#rgmodal h3{font-size:22px;margin:0 0 10px;line-height:1.3}
#rgmodal p{font-size:17px;line-height:1.5;margin:0 0 14px;color:var(--creme)}
#rgmodal .col{display:flex;flex-direction:column;gap:10px}
#rgmodal textarea{box-sizing:border-box;width:100%;min-height:110px;padding:14px;border-radius:16px;border:1.5px solid rgba(169,179,209,.35);background:rgba(5,9,26,.6);color:var(--creme);font:400 18px Inter,system-ui,sans-serif;resize:vertical}
#rgmodal .mic{all:unset;cursor:pointer;padding:10px 16px;border-radius:999px;border:1.5px solid rgba(245,197,66,.6);color:var(--ouro);font-weight:800;margin:8px 0 12px;display:inline-block}
#rgmodal .mic.on{background:var(--ouro);color:#15110a}
.rg-fogo{all:unset;box-sizing:border-box;cursor:pointer;margin:0 auto 8px;min-height:64px;display:flex;width:fit-content;align-items:center;gap:6px;padding:6px 18px;border-radius:999px;background:rgba(17,27,61,.8);border:1px solid rgba(255,138,61,.5);font:800 18px Inter,system-ui,sans-serif;color:#ffb27a;cursor:pointer}
.rg-fogo.pq{opacity:.85}
.rg-entrada{position:relative;padding-top:4px}
.rg-nota{font-size:15px;color:var(--azul);margin:-4px 0 12px}
.rg-folga{all:unset;cursor:pointer;font-size:14px;color:#ffb27a;text-decoration:underline;text-underline-offset:3px}
.rg-bau{all:unset;cursor:pointer;display:inline-flex;flex-direction:column;align-items:center;gap:6px;margin:14px auto 6px;padding:14px 22px;border-radius:22px;border:1.5px dashed rgba(245,197,66,.7);background:rgba(245,197,66,.08);font-weight:800;font-size:18px;color:var(--ouro)}
.rg-bau span{font-size:26px;line-height:1}
.rg-desc{display:flex;gap:14px;align-items:center;padding:16px}.rg-desc .rg-dic{flex:none;display:flex;align-items:center;justify-content:center;width:72px;height:72px;border-radius:50%;background:rgba(245,197,66,.16)}.rg-desc .rg-ctx p{font-size:22px;font-weight:700;line-height:1.3}
.rg-bau.abre span{animation:rgBau .8s ease-out}
@keyframes rgBau{0%{transform:scale(1)}40%{transform:scale(1.3) rotate(-8deg)}70%{transform:scale(.95) rotate(5deg)}100%{transform:none}}
.rg-curio{max-width:440px;margin:10px auto 6px;padding:16px 18px;border-radius:20px;background:rgba(17,27,61,.85);border:1px solid rgba(245,197,66,.5);font-size:18px;line-height:1.5}
.rg-curio2{max-width:440px;margin:10px auto 6px;border-radius:24px;overflow:hidden;background:rgba(17,27,61,.9);border:1.5px solid rgba(245,197,66,.55);text-align:left;box-shadow:0 18px 40px -22px #000}
.rg-cft{display:block;aspect-ratio:4/3;overflow:hidden}.rg-cft img{width:100%;height:100%;object-fit:cover;display:block}
.rg-ctx{padding:16px 20px 18px}.rg-ctx b{display:flex;gap:8px;align-items:center;color:var(--ouro);font:600 24px Fraunces,Georgia,serif;margin-bottom:6px}.rg-ctx p{margin:0;font-size:20px;line-height:1.45}
.rg-curio b{display:block;color:var(--ouro);font:700 13px "Space Mono",monospace;text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px}
.rg-aviso{position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:70;width:min(420px,92vw);padding:16px 18px;border-radius:20px;background:#111b3d;border:1.5px solid rgba(245,197,66,.7);font-size:19px;text-align:center;box-shadow:0 14px 40px rgba(0,0,0,.6);animation:guiaSobe .4s ease-out}
.rg-aviso p{margin:0 0 12px}.rg-aviso .btn{min-width:140px}
.rg-aviso.rg-aviso-in{position:static;transform:none;left:auto;bottom:auto;width:auto;margin:4px 0 10px;box-shadow:none;animation:none;padding:8px 10px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;text-align:left}.rg-aviso-in p{margin:0;flex:1 1 100%;font-size:18px;text-align:center}.rg-aviso-in .rg-conta{display:flex!important;flex-direction:row!important;flex-wrap:nowrap!important;width:100%;gap:8px;margin:0}.rg-aviso-in .btn{min-height:56px;min-width:0!important;padding:0 12px;font-size:18px;flex:1 1 0;width:auto!important}
.rg-previa{margin-top:22px;padding-top:14px;border-top:1px dashed rgba(169,179,209,.35);display:flex;flex-direction:column;gap:6px;align-items:center}
.rg-previa .linkflow::before{content:"⚙";margin-right:2px}
/* 27/11 · Bloco 5: o mapa da Fase 3 */
.f3m{display:flex;flex-direction:column;gap:10px;max-width:440px;margin:14px auto 0;text-align:left}
.f3m-it{all:unset;box-sizing:border-box;cursor:pointer;position:relative;display:flex;align-items:center;gap:14px;min-height:72px;padding:12px 16px;border-radius:20px;background:rgba(32,48,100,.6);border:1.5px solid rgba(245,197,66,.5);box-shadow:0 5px 0 rgba(0,0,0,.35)}
.f3m-it.hoje{border-color:var(--ouro);box-shadow:0 0 0 2px rgba(245,197,66,.35),0 5px 0 rgba(0,0,0,.35)}
.f3m-it.ok{border-color:rgba(127,211,255,.55)}
.f3m-it.fecha{opacity:.5;cursor:default;border-style:dashed;box-shadow:none}
.f3m-n{flex:none;display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:rgba(245,197,66,.15);border:1.5px solid var(--ouro);font:800 20px Inter,system-ui,sans-serif;color:var(--ouro)}
.f3m-it.ok .f3m-n{background:#7fd3ff;border-color:#7fd3ff;color:#0a1128}
.f3m-t{flex:1}.f3m-t b{display:block;font-size:20px}.f3m-t small{display:block;font-size:16px;color:var(--azul);margin-top:2px}
.f3m-it em{font-style:normal;font:700 12px "Space Mono",monospace;color:#0a1128;background:var(--ouro);border-radius:8px;padding:3px 8px}
.f3m-it.fecha em{background:none;color:var(--azul);font-size:16px}
.f3m-cur{max-width:440px;margin:12px auto 0;padding:14px 16px;border-radius:20px;background:rgba(17,27,61,.85);border:1.5px dashed rgba(245,197,66,.55);text-align:left}
.f3m-cur small{display:block;font:700 12px "Space Mono",monospace;color:var(--ouro);text-transform:uppercase;letter-spacing:.06em}
.f3m-cur b{display:block;font-size:20px;line-height:1.35;margin:4px 0 8px}
.f3m-cur p{margin:0;font-size:17px;color:#fff3c4}
.f3m-cur .rg-tres{justify-content:flex-start;margin:0}
/* 27/11 · Bloco 2: a escada da régua (0 embaixo, 10 em cima) */
.rg-escada{max-width:440px;margin:8px auto 6px;display:flex;flex-direction:column;gap:6px;text-align:left}
.rg-dir{font:700 15px "Space Mono",monospace;color:var(--azul);letter-spacing:.04em;text-align:center;margin:2px 0}
.rg-deg2{margin-left:calc(var(--d) * 1.8%);margin-right:calc((10 - var(--d)) * .6%);border-radius:18px;background:rgba(17,27,61,.72);border:1.5px solid rgba(169,179,209,.22);border-bottom:4px solid rgba(0,0,0,.35);transition:background .3s,border-color .3s}
.rg-linha{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:12px;width:100%;min-height:58px;padding:8px 14px}
.rg-bol{flex:none;width:30px;height:30px;border-radius:50%;background:rgba(169,179,209,.14);border:2.5px solid color-mix(in srgb,var(--k) 55%,transparent);transition:background .6s,box-shadow .6s,transform .6s}
.rg-deg2.ok .rg-bol{background:var(--k);border-color:var(--k);box-shadow:0 0 16px var(--k)}
.rg-deg2.nova .rg-bol{animation:rgAcende 1.3s ease-out}
.rg-linha b{font:800 28px/1 Fraunces,Georgia,serif;color:var(--creme);min-width:36px}
.rg-deg2.ok .rg-linha b{color:var(--k)}
.rg-linha span{font-size:19px;font-weight:700;flex:1}
.rg-linha em{font-style:normal;font:700 13px "Space Mono",monospace;color:var(--azul);text-align:right;white-space:nowrap}
.rg-deg2.ok .rg-linha em{color:var(--k);font-size:18px}
.rg-deg2.anda{border-color:#fff3c4}
.rg-deg2.anda .rg-linha em{color:#fff3c4}
.rg-deg2.obra{opacity:.55;border-style:dashed}
.rg-deg2.ab{background:rgba(32,48,100,.9);border-color:var(--k)}
.rg-info{padding:0 14px 14px 14px}
.rg-info p{margin:0 0 8px;font-size:18px;line-height:1.45}
.rg-info .rg-sua{font-size:17px;color:#fff3c4}
.rg-info .rg-sua b{color:var(--k)}
.rg-info .rg-obra{font-size:16px;color:var(--azul)}
.rg-fazer{margin-top:4px;min-height:52px;width:100%;white-space:nowrap}
.rg-corval{font-size:13px;color:var(--azul);margin:6px 0 0;text-align:center}
@media(max-width:360px){.rg-deg2{margin-left:calc(var(--d) * 1.2%);margin-right:0}}
/* 27/11 · Bloco 3: opções em FOTO grande com legenda curta (estilo Stories, duas lado a lado) */
.rg-ops.fotos{grid-template-columns:1fr 1fr;gap:12px}
.rg-ops.fotos.impar .rg-opf:last-child{grid-column:1 / -1;width:calc(50% - 6px);justify-self:center}
.rg-opf{flex-direction:column;align-items:stretch;gap:0;padding:0!important;min-height:0!important;overflow:hidden;border-radius:20px;border-width:2px;text-align:left}
.rg-opf .rg-ft{aspect-ratio:4/5;width:100%}
.rg-opf .rg-cap{position:absolute;left:0;right:0;bottom:0;padding:34px 12px 12px;font-size:18px;font-weight:800;line-height:1.2;color:#fff;background:linear-gradient(180deg,transparent,rgba(5,9,26,.92) 55%);text-shadow:0 1px 6px rgba(0,0,0,.6)}
.rg-opf em{position:absolute;top:8px;left:8px;margin:0}
.rg-opf .selo{top:8px;right:8px;font-size:14px;padding:4px 10px;z-index:2}
.rg-opf.mais{box-shadow:0 0 0 3px var(--ouro),0 0 22px rgba(245,197,66,.45)}
.rg-opf.menos{box-shadow:0 0 0 3px #7fd3ff;opacity:.85}
.rg-opf.sel{box-shadow:0 0 0 3px var(--ouro),0 0 22px rgba(245,197,66,.45)}
.rg-eu{display:grid;place-items:center;font-size:16px;font-weight:800;color:var(--ouro);text-align:center;padding:6px}
/* V4 · Bloco 11: a barra de 11 bolinhas e o balão */
.rg-b11{display:flex;justify-content:center;gap:0;max-width:440px;margin:10px auto 6px}
.rg-b{all:unset;cursor:pointer;flex:1 1 0;min-width:0;max-width:40px;min-height:64px;display:flex;align-items:center;justify-content:center;box-sizing:border-box}
.rg-b i{display:grid;place-items:center;width:30px;height:30px;border-radius:50%;font:800 16px Manrope,system-ui,sans-serif;font-style:normal;color:#e4e8f6;background:rgba(228,232,246,.10);border:2.5px solid color-mix(in srgb,var(--k) 70%,transparent);transition:background .5s,box-shadow .5s,transform .3s}
.rg-b.ok i{background:var(--k);border-color:var(--k);color:var(--t);box-shadow:0 0 14px var(--k)}
.rg-b.ab i{transform:scale(1.22);outline:3px solid #fff3c4;outline-offset:2px}
.rg-b.nova i{animation:rgAcende 1.3s ease-out}
.rg-balao{max-width:440px;margin:4px auto 0}
.rg-b11.seis{gap:6px;padding:0 6px}
.rg-b11.seis .rg-b{max-width:none;min-height:64px}
.rg-b11.seis .rg-b i{width:100%;height:58px;border-radius:16px;font-size:18px;background:linear-gradient(90deg,color-mix(in srgb,var(--k2,var(--k)) 28%,transparent),color-mix(in srgb,var(--k) 28%,transparent))}
.rg-b11.seis .rg-b.ok i{background:linear-gradient(90deg,var(--k2,var(--k)),var(--k))}
.rg-b11.seis .rg-b.ab i{transform:scale(1.08)}
.rg-bal>b span{min-width:40px;width:auto!important;padding:0 8px;border-radius:20px!important}
.rg-bal>b span{flex:none;white-space:nowrap}   /* 22/12 · 6 testadores (N): com título longo ("Péssimo ou insuportável") o "0-1" quebrava em duas linhas */
.rg-bal{text-align:left;padding:14px 16px;border-radius:20px;background:rgba(17,27,61,.9);border:2px solid var(--k);position:relative}
.rg-bal>b{display:flex;align-items:center;gap:10px;font-size:22px}
.rg-bal>b span{display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:var(--k);color:#0a1128;font-size:20px}
.rg-bal p{margin:8px 0 0;font-size:19px;line-height:1.45}
.rg-bal .rg-sua{color:#fff3c4}.rg-bal .rg-obra{color:var(--azul);font-weight:700}
.rg-bal .rg-fazer{width:100%;margin-top:12px}
/* V4 · Bloco 6: situações dos motivos (1ª e 2ª escolha) */
.rg-mot{justify-content:space-between}
.rg-mot.rg-motic{display:grid;grid-template-columns:56px 1fr auto;grid-template-areas:"ic pal tag" "ic lt tag";align-items:center;column-gap:14px;row-gap:2px;text-align:left;min-height:76px}
.rg-motic .rg-mic{grid-area:ic;width:56px;height:56px;border-radius:16px;display:grid;place-items:center;background:rgba(5,14,45,.65);color:#E8C478}
.rg-motic .rg-mic svg{width:38px;height:38px}
.rg-motic .rg-mpal{grid-area:pal;font:800 21px/1.2 Manrope,system-ui,sans-serif;color:#E8C478}
.rg-motic .rg-lt{grid-area:lt;font-size:18px;line-height:1.35}
.rg-motic .rg-mtag{grid-area:tag}
.rg-mot.rg-motic .rg-mtag{min-width:1.8em}   /* 13/12 · Sala 33 B (Teste dos oito, Vera): o "1ª/2ª" ocupava 5 letras de largura e o texto quebrava em 3 linhas a 390 px */
.rg-mot.sel{border-color:var(--ouro);background:rgba(245,197,66,.2)}
.rg-mot.sel2{border-color:rgba(245,197,66,.75);border-style:dashed;background:rgba(245,197,66,.07)}
.rg-mtag{flex:none;min-width:44px;font:800 18px "Space Mono",monospace;color:var(--ouro);text-align:right}
/* V4 · Bloco 4: momento real */
.rg-h3{font-size:clamp(24px,6vw,30px);margin-top:18px}
.rg-luz{position:fixed;inset:0;z-index:58;pointer-events:none;background:radial-gradient(circle at 50% 45%,color-mix(in srgb,var(--k) 55%,transparent),transparent 65%);animation:rgLuz .9s ease-out forwards}
@keyframes rgLuz{0%{opacity:0}25%{opacity:1}100%{opacity:0}}
.rg-dots{display:flex;gap:6px;margin-top:4px}.rg-dots i{width:14px;height:14px;border-radius:50%;background:rgba(220,226,245,.22);border:1.5px solid rgba(220,226,245,.5)}.rg-dots i.on{background:var(--ouro);border-color:var(--ouro);box-shadow:0 0 10px var(--ouro)}
.rg-confcard{font-size:21px;font-weight:800;line-height:1.35;margin:6px auto 14px;max-width:440px;padding:14px 16px;border-radius:18px;background:rgba(17,27,61,.85);border:1.5px solid rgba(245,197,66,.5)}
.rg-dez{display:grid;grid-template-columns:1fr 1fr;gap:12px;max-width:440px;margin:0 auto}.rg-dez .btn{min-height:64px;font-size:22px;width:100%}
.rg-desl{max-width:460px;margin:0 auto}
.rg-desl input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:60px;background:transparent;margin:0 0 10px}
.rg-desl input[type=range]::-webkit-slider-runnable-track{height:14px;border-radius:99px;background:linear-gradient(90deg,#5b6aa8,var(--k))}
.rg-desl input[type=range]::-moz-range-track{height:14px;border-radius:99px;background:linear-gradient(90deg,#5b6aa8,var(--k))}
.rg-desl input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:52px;height:52px;margin-top:-19px;border-radius:50%;background:#fff3c4;border:4px solid var(--k);box-shadow:0 4px 14px rgba(0,0,0,.5)}
.rg-desl input[type=range]::-moz-range-thumb{width:46px;height:46px;border-radius:50%;background:#fff3c4;border:4px solid var(--k)}
.rg-desl input.vazio::-webkit-slider-thumb{opacity:.45}
.rg-desl-n{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}
.rg-desl-n button{all:unset;cursor:pointer;display:grid;place-items:center;width:60px;height:60px;border-radius:50%;font:800 22px Manrope,system-ui,sans-serif;background:rgba(32,48,100,.6);border:1.5px solid rgba(220,226,245,.4)}
.rg-desl-n button.sel{background:var(--k);color:#0b1020;box-shadow:0 0 18px var(--k)}
.rg-seu{font-size:19px;color:#fff3c4;margin:12px 0 4px}
.rg-conta{display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin:6px 0 4px}
.rg-conta .btn{flex:1 1 140px;max-width:220px}
.rg-ajuda{font-size:18px;color:var(--creme);margin:16px 0 8px}
.rg-sugs{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
.rg-sugs button{all:unset;cursor:pointer;min-height:56px;box-sizing:border-box;padding:10px 16px;border-radius:999px;border:1.5px solid rgba(220,226,245,.45);font-size:18px;font-weight:700;color:var(--creme);display:inline-flex;align-items:center}
.rg-agoranao{min-width:220px}
/* V4 · formato "escolher 1 de 5" em lista (com foto pequena) */
.rg-ops.lista{grid-template-columns:1fr!important;gap:10px}
.rg-opl{padding:8px 14px 8px 8px!important;gap:14px;min-height:76px}
.rg-opl .rg-ft{width:64px;height:64px;flex:none;border-radius:12px}
.rg-opl .rg-ph b{font-size:0}.rg-opl .rg-ph b::after{content:"foto";font-size:16px}.rg-opl .rg-ph code{display:none}
.rg-lt{flex:1;font-size:20px;line-height:1.3}
.rg-ops.duelo .rg-opf .rg-ft{aspect-ratio:3/4}
.rg-seguro{font-size:18px!important;font-weight:700;color:#d7f5df!important;background:rgba(92,207,138,.12);border:1px solid rgba(92,207,138,.45);border-radius:14px;padding:10px 12px;margin:8px 0 6px!important}
.rg-planta{display:flex;flex-direction:column;align-items:center;gap:6px;margin:0 auto 14px;background:none;border:0;padding:0;cursor:pointer;color:#fff3c4;font:inherit;font-size:18px}
.rg-planta img{width:190px;height:190px;object-fit:cover;border-radius:50%;border:3px solid rgba(255,225,77,.55);box-shadow:0 6px 24px rgba(0,0,0,.4)}
.rg-planta.f4 img{border-color:#ffe14d;animation:rgPlBrilho 2.4s ease-in-out infinite}
@keyframes rgPlBrilho{0%,100%{box-shadow:0 0 18px 4px rgba(255,225,77,.45)}50%{box-shadow:0 0 38px 12px rgba(255,225,77,.85)}}
.rg-plmod{text-align:center}.rg-plmod img{width:160px;height:160px;object-fit:cover;border-radius:50%;margin:0 auto 8px;display:block}.rg-plmod p{font-size:19px;line-height:1.4;margin:8px 0}
.rg-criterio{font-size:18px;opacity:.9;margin:4px auto 6px;max-width:30em;line-height:1.35}.rg-criterio b{color:#ffe14d}
.rg-dica{font-size:17px;color:#fff3c4;margin:-6px 0 12px}
.rg-colfoto.rg-f4curta{width:min(240px,64%);aspect-ratio:16/9;margin:2px auto 2px;border-radius:16px}.rg-q.rg-f4q{font-size:22px;margin:4px 0 6px}
.rg-faltam{font:700 18px/1.3 Manrope,system-ui,sans-serif;color:#5CCF8A;margin:0 0 6px;text-align:center}html.luz-manha .rg-faltam,html.luz-tarde .rg-faltam{color:#1f6b40}
.rg-colfoto{width:min(320px,86%);aspect-ratio:16/10;margin:6px auto 2px;border-radius:20px;overflow:hidden}
.rg-palp{max-width:440px;margin:14px auto 6px;padding:20px;border-radius:24px;background:rgba(17,27,61,.9);border:1.5px solid rgba(245,197,66,.55);display:grid;justify-items:center;gap:8px}
.rg-palp p{margin:0;font-size:20px;line-height:1.4}.rg-palpf{font:600 26px/1.25 Fraunces,Georgia,serif;color:#f4ecdc}
.rg-palpbt{display:grid;gap:12px;max-width:440px;margin:14px auto 0}
.rg-reforco{display:flex;gap:14px;align-items:center;text-align:left;max-width:440px;margin:12px auto 4px;padding:12px 16px;border-radius:22px;background:rgba(17,27,61,.85);border:1.5px solid rgba(245,197,66,.5)}
.rg-reforco img{width:64px;height:64px;border-radius:50%;object-fit:cover;flex:none;border:2px solid var(--ouro)}
.rg-reforco p{margin:0;font-size:19px;line-height:1.4;font-weight:700}
.rg-reforco small{display:block;font:700 12px "Space Mono",monospace;color:var(--ouro);text-transform:uppercase;letter-spacing:.06em;margin-bottom:2px}
/* 27/11 · cartão de cima (a escolha dela) e fotos */
.rg-foco{display:flex;gap:14px;align-items:center;text-align:left;margin:10px 0 4px;padding:10px;border-radius:20px;background:rgba(17,27,61,.8);border:1.5px solid color-mix(in srgb,var(--c,#f5c542) 60%,transparent)}
.rg-foco .rg-ft{width:96px;height:96px;flex:none;border-radius:14px}
.rg-foco small{display:block;font:700 12px "Space Mono",monospace;letter-spacing:.06em;text-transform:uppercase;color:var(--azul)}
.rg-foco b{display:block;font-size:21px;line-height:1.25;margin:2px 0}
.rg-foco span{display:block;font-size:16px;color:#fff3c4}
.rg-ft{display:block;position:relative;overflow:hidden;background:rgba(5,9,26,.6)}
.rg-ft img{display:block;width:100%;height:100%;object-fit:cover}
.rg-ph{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;width:100%;height:100%;padding:8px;box-sizing:border-box;position:relative;background:radial-gradient(circle at 30% 25%,rgba(245,197,66,.40),transparent 60%),radial-gradient(circle at 75% 80%,rgba(232,140,170,.32),transparent 60%),linear-gradient(135deg,#2b3a6b,#4a3570);border:0;border-radius:inherit}
.rg-ph::after{content:"✦";font-size:22px;color:rgba(255,236,190,.8)}   /* 01/12: foto que ainda não chegou = um fundo bonito, sem cara de erro */
.rg-ph b{font:700 13px "Space Mono",monospace;color:var(--azul);text-transform:uppercase;letter-spacing:.05em}
.rg-ph code{font:400 11px "Space Mono",monospace;color:#cdd5f0;word-break:break-all;line-height:1.3}
/* modo teste */
#rgteste{position:fixed;right:10px;top:calc(8px + env(safe-area-inset-top));z-index:55;font:700 12px "Space Mono",monospace;color:#0a1128;background:#7fd3ff;border-radius:8px;padding:3px 8px;pointer-events:none;opacity:.92}
#rgbarra{position:fixed;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));z-index:55;display:flex}
#rgbarra button{all:unset;cursor:pointer;white-space:nowrap;padding:9px 14px;border-radius:999px;background:#0b2a3d;border:1.5px solid #7fd3ff;color:#7fd3ff;font:700 14px Inter,system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.5)}
body.rgteste main#palco{padding-bottom:110px}
`; document.head.appendChild(css);

/* V5 · Bloco 2: enquanto a tela troca (meio segundo), a tela velha não aceita toque.
   Sem isso, um toque duplo rápido respondia a pergunta nova com o botão da pergunta velha. Só vale na Fase 3. */
(function(){ const pc=document.getElementById("palco"); if(!pc) return;
  pc.addEventListener("click",e=>{ if(document.body.classList.contains("emf3") && e.target.closest && e.target.closest(".cena.sai")){ e.stopPropagation(); e.preventDefault(); } },true); })();
/* ---------- peças pequenas ---------- */
/* V4 (Bloco 9): a mensagem não some sozinha; fica até a pessoa tocar em "Ok" */
function rgAviso(t){ window.__roAviso=(window.__roAviso||0)+1; document.querySelectorAll(".rg-aviso").forEach(x=>x.remove()); const d=document.createElement("div"); d.className="rg-aviso"; d.setAttribute("role","status");
  d.innerHTML=`<p>${esc(t)}</p><button class="btn" type="button">Ok</button>`; d.querySelector("button").onclick=()=>{ click(); d.remove(); }; document.body.appendChild(d); }
function rgModal(html){ rgFechaModal(); const d=document.createElement("div"); d.id="rgmodal"; d.innerHTML=`<div class="cx">${html}</div>`; d.onclick=e=>{ if(e.target===d) rgFechaModal(); }; document.body.appendChild(d); return d; }
function rgFechaModal(){ const d=document.getElementById("rgmodal"); if(d) d.remove(); if(window._rgRec){ try{ window._rgRec.stop(); }catch(e){} window._rgRec=null; } }
window.rgFechaModal = rgFechaModal; window.rgAviso = rgAviso; window.rgModal = rgModal;

/* ---------- topo e mandala ---------- */
window.rgTopo = function(t){ return rgTopo(t); };
function rgTopo(txt){
  /* 01/12 · liberação: o topo diz a fase certa (antes dizia "Fase 3 · hoje" também nas Fases 5, 6 e 7) */
  const t=String(txt||""), rotTopo = RG&&RG.modo==="f4" ? "Fase 4 · motivos" : /^fase \d/i.test(t) ? t.charAt(0).toUpperCase()+t.slice(1) : /^(teste de imagens|seu tipo)/.test(t) ? "Fase 5 · testes" : "Fase 3 · hoje", so3 = rotTopo==="Fase 3 · hoje";
  { const m=/Fase (\d)/.exec(rotTopo); window.RG_TOPO_FASE=m?+m[1]:0; }   /* 12/12 · o Voltar e o #faseN sabem a fase da tela (o topo visível pode demorar a trocar) */
  const el=document.getElementById("const"); el.hidden=false;
  if(!document.getElementById("mtopo")) el.innerHTML=mandala(72,"mtopo")+`<span class="xde7" id="xde7"></span>`;
  const m=document.getElementById("mtopo"); requestAnimationFrame(()=>poeMandala(m,{pos:TODOS,luz:TODOS,miolo:true}));
  document.getElementById("xde7").innerHTML=`<b class="pal"><em>7</em>entidos</b><small>${rotTopo}</small>${so3?rgDots():""}`;
  ["pularbtn","fundobtn"].forEach(id=>{ const b=document.getElementById(id); if(b) b.hidden=true; }); document.body.classList.add("emf3");
  const vb=document.getElementById("voltar"); if(vb) vb.hidden=false;
  foco(null); brilho(null); fundoCor(null); pararSom(); rgTesteBarra();
}
/* =================== BLOCO 2 (27/11) · A ESCADA DA RÉGUA =================== */
/* No lugar da mandala com luzinhas: uma escada que sobe, com o 0 embaixo e o 10 em cima, e uma bolinha colorida por degrau.
   A bolinha começa apagada e acende quando o número fica pronto. Tocar (ou passar o mouse) mostra o nome, a frase e, se já
   estiver pronto, a escolha dela. CORES SUGERIDAS (para o Daniel validar antes de fixar): */
/* V4 (Bloco 11): uma cor por número — 10 dourado, 9 amarelo, 8 laranja claro, 7 verde, 6 verde-água, 5 cinza, 4 azul acinzentado, 3 lilás, 2 roxo, 1 vermelho, 0 vinho */
const COR_NUM = {10:"#d9a521",9:"#ffe14d",8:"#ffb36b",7:"#4cc76a",6:"#45cfc0",5:"#a3abbd",4:"#7f95b2",3:"#c4a7ff",2:"#9563e0",1:"#e5484d",0:"#9b2348"};
const TXT_NUM = n => [0,1,2].includes(n) ? "#fff" : "#0a1128";
const FRASE_NUM = {
 10:"Um momento raro em que você esquece de tudo em volta. O tempo parece parar.",
 9:"Uma alegria forte, daquelas que você conta para alguém e lembra por muito tempo.",
 8:"O dia ganha cor. Você sorri sem perceber.",
 7:"Agradável de verdade. Você repetiria com vontade.",
 6:"Leve, um pouquinho melhor que o normal.",
 5:"Nem bom nem ruim. Passa sem deixar marca.",
 4:"Não dói, mas também não tem cor nenhuma.",
 3:"Uma irritação pequena, que passa logo.",
 2:"Um incômodo forte, que pega no corpo ou no humor.",
 1:"Estraga o dia inteiro. Você só quer que acabe.",
 0:"Você faria qualquer coisa para sair dali."
};
let rgAberto = null;   /* degrau aberto (mostrando a frase) */
function rgEscolhaDe(n){ const r=RG.reg[n]; if(!r) return ""; if(r.pulou) return "pulou (opcional)"; return r.final||r.base||""; }
/* V4 (Bloco 11): UMA barra de 11 bolinhas (0 a 10), uma cor por número, apagadas até o número ser feito.
   Tocar numa bolinha abre um balão com o nome e a explicação (e, se der, o botão para fazer aquele número). */
function rgBarra11(o){ o=o||{}; const abertos=rgAbertos();
  if(rgAberto==null) rgAberto = o.nova!=null ? o.nova : ((RG.atual&&RG.atual.num!=null)?RG.atual.num:(ORDEM.find(n=>abertos.includes(n)&&RG.feitos[n]==null) ?? 10));
  let h=`<div class="rg-b11${REGUA6?" seis":""}" role="group" aria-label="Sua régua, do 0 ao 10">`;
  for(const n of (REGUA6?SEIS:[0,1,2,3,4,5,6,7,8,9,10])){ const ok=RG.feitos[n]!=null;
    h+=`<button type="button" class="rg-b${ok?" ok":""}${rgAberto===n?" ab":""}${o.nova===n?" nova":""}" style="--k:${COR_NUM[n]};--t:${TXT_NUM(n)}" data-n="${n}" onclick="rgInfo(${n})" aria-label="${LAB(n)}, ${NOM(n)}${ok?", pronto":""}"${REGUA6&&PAR6[n]!=null?` data-de="${COR_NUM[PAR6[n]]}"`:""}><i${REGUA6&&PAR6[n]!=null?` style="--k2:${COR_NUM[PAR6[n]]}"`:""}>${LAB(n).replace(" e ","-")}</i></button>`; }
  h+=`</div><div class="rg-balao" id="rgbalao">${rgBalao(rgAberto,o)}</div>`;
  return h; }
function rgBalao(n,o){ o=o||{}; const ok=RG.feitos[n]!=null, obra=EM_CONSTRUCAO.includes(n), pode=rgAbertos().includes(n)&&!ok, anda=RG.atual&&RG.atual.num===n, sua=ok?rgEscolhaDe(n):"";
  return `<div class="rg-bal" style="--k:${COR_NUM[n]}"><b><span>${LAB(n).replace(" e ","-")}</span> ${NOM(n)}</b><p>${FRASE_NUM[n]}</p>
    ${sua&&!REGUA6?`<p class="rg-sua">Sua escolha: <b>${esc(cap(sua))}</b></p>`:""}
    ${obra?`<p class="rg-obra">🔒 Em construção</p>`:""}
    ${o.acao&&pode?`<button class="btn rg-fazer" type="button" onclick="rgVai(${n})">${REGUA6&&PAR6[n]!=null?"Ir para o "+LABP(n):"Fazer o meu "+LAB(n)}</button>`:""}
    ${o.acao&&!pode&&!ok&&!obra?`<p class="rg-obra">🔒 Abre depois dos números de cima.</p>`:""}</div>`; }
window.rgInfo = function(n){ click&&click(); rgAberto=n; const acao=window.RG_TELA==="escolhe";
  document.querySelectorAll(".rg-b11 .rg-b").forEach(b=>b.classList.toggle("ab",+b.dataset.n===n));
  const bl=document.getElementById("rgbalao"); if(bl) bl.innerHTML=rgBalao(n,{acao}); };
/* compatibilidade: quem chamava a escada recebe a barra */
function rgEscada(o){ return rgBarra11(o); }
function rgMandala(nova){ rgAberto=null; return rgBarra11({nova: nova&&RG&&RG.ultimo!=null?RG.ultimo:null}); }
/* barra: já começa andando (2 de 13), anda 1 por número fechado (não conta perguntas) */
/* 18/12 · Sala 33 (Daniel, voz: "Pede para corrigir, então"): a barra contava sempre de 13 (11 números + 2). Na régua da prévia são 6 números,
   então ela parava em 61% no fim. Agora conta só os números da régua de verdade (JOGAVEIS) e enche até 100% quando todos estão prontos,
   a mesma regra já no ar na Luzia desde 17/12.
   19/12 · Daniel por voz ("corrige tudo antes de eu jogar"): a Duda também passa a usar esta regra (antes contava de 13 e parava antes de 100%). */
function rgBarraPct(){
  const f=JOGAVEIS.filter(n=>RG.feitos[n]!=null).length; return f>=JOGAVEIS.length ? 100 : (2+f)/(2+JOGAVEIS.length)*100; }
function rgBarra(){ const p=rgBarraPct(); return `<div class="rg-barra" aria-label="Progresso da Fase 3"><i style="width:${p.toFixed(1)}%"></i></div>`; }
/* estrelinha: 11 tamanhos, um a cada número fechado */
function rgEstrela(cresce){ const t=34+rgFeitos().length*7;
  return `<svg class="rg-estrela${cresce?" cresce":""}" width="${t}" height="${t}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.6l2.9 6.6 7.1.6-5.4 4.7 1.7 7-6.3-3.8-6.3 3.8 1.7-7L2 8.8l7.1-.6z" fill="#f5c542"/></svg>`; }
/* na prévia sem modo teste continuam os atalhos do Bloco 1; no modo teste, a barra de baixo substitui */
function rgPreviaBotoes(){ if(!(typeof TESTE_PREVIA!=="undefined"&&TESTE_PREVIA)||TESTE) return "";
  return `<div class="rg-previa"><small class="sub" style="margin:0;font-size:18px">Só na prévia</small>
    <button class="linkflow" type="button" onclick="rgPulaEspera()">Pular a espera (novo dia)</button>
    <button class="linkflow" type="button" onclick="rgRefazColoque()">Ver o "Coloque na régua" de novo</button>
    <button class="linkflow" type="button" onclick="rgZera()">Recomeçar a Fase 3 do zero</button></div>`; }

/* =================== BLOCO 9 (V4) · TODA ESCOLHA PODE SER DESFEITA =================== */
/* antes de cada resposta, o app guarda uma foto do estado (régua + motivos); o "← Voltar" volta para ela */
let PILHA=[];
/* 12/12 · Paola E: o Voltar desfazia até uma resposta de OUTRA fase (ela estava na F5, tocou Voltar e caiu na Fase 4, tendo que refazer tudo).
   Agora cada passo guardado sabe de que fase ele é, e o Voltar só desfaz passos da fase em que ela está. */
function rgFaseAgora(){ try{ const m=/Fase\s*(\d)/.exec((document.getElementById("xde7")||{}).textContent||""); return m?+m[1]:(RG&&RG.modo==="f4"?4:3); }catch(e){ return 0; } }
window.rgAntes = function(){ try{ PILHA.push({rg:JSON.stringify(RG), f3:(typeof F3!=="undefined"&&F3)?JSON.stringify(F3):null, fase:rgFaseAgora(), modo:(RG&&RG.modo)||""}); if(PILHA.length>40) PILHA.shift(); }catch(e){} };
/* 12/12 · Voltar uma tela (index.html, telaVolta): depois de pôr de volta as respostas da tela anterior, o app relê tudo do celular
   e esquece as marcações a meio caminho; o modo da Fase 4 segue a fase da tela que volta a aparecer. */
window.rgReinicia = function(f){ RG=null; rgMSel={a:null,b:null}; window.rgMotQuase=null; rgAberto=null; rgCarrega();
  const m=f===4?"f4":null; if((RG.modo||null)!==m){ RG.modo=m; rgSalva(); } };
window.rgDesfaz = function(){ rgFechaModal(); document.querySelectorAll(".rg-aviso").forEach(x=>x.remove());
  const fa=rgFaseAgora(), mo=(RG&&RG.modo)||""; while(PILHA.length && (PILHA[PILHA.length-1].fase!==fa || PILHA[PILHA.length-1].modo!==mo)) PILHA.pop();
  if(PILHA.length){ const p=PILHA.pop(); RG=JSON.parse(p.rg); if(p.f3!=null){ try{ F3=JSON.parse(p.f3); f3Salva(); }catch(e){} } rgSalva(); return rgTela(); }
  /* nada para desfazer: volta uma tela (número em andamento → escolher o número → mapa) */
  if(window.RG_TELA==="rodada"||window.RG_TELA==="motivo"||window.RG_TELA==="surpresa") return rgEscolhe();
  if(window.RG_TELA==="mapa") return;
  if(rgFaseAgora()>3) return rgTela();   /* 12/12 · Paola E: na F4/F5 o Voltar não leva mais para o mapa da Fase 3 */
  return f3Mapa3(); };

/* =================== BLOCO A · peças do modo teste =================== */
function rgExemploF1(){ if(!TESTE) return; if(SENT.some(s=>resp["gosto_"+s.id])) return;
  SENT.forEach(s=>{ resp["gosto_"+s.id]=EXEMPLO_F1[s.id]; resp["curtiu_"+s.id]=EXEMPLO_F2[s.id]; }); resp.local_luz0=true; }
function rgTesteBarra(){ if(!TESTE) return; document.body.classList.add("rgteste");
  let t=document.getElementById("rgteste"); if(!t){ t=document.createElement("div"); t.id="rgteste"; document.body.appendChild(t); }
  t.textContent="Modo teste · dia "+rgDia();
  /* V4 (Bloco 11): a barra de teste vira UM botão no canto de baixo, que abre as opções — assim ela nunca cobre os botões da tela */
  if(!document.getElementById("rgbarra")){ const b=document.createElement("div"); b.id="rgbarra";
    b.innerHTML=`<button type="button" onclick="rgTesteMenu()">Modo teste · opções</button>`; document.body.appendChild(b); }
  const vb=document.querySelector(".vbtn"); if(vb) vb.style.display="none"; }
window.rgTesteMenu = function(){ click(); rgModal(`<h3>Modo teste (só na prévia)</h3><div class="col">
    <button class="btn" type="button" onclick="rgAvancaDia()">☀ Avançar um dia</button>
    <button class="btn sec" type="button" onclick="rgCompletaTeste()">✓ Ver a régua completa</button>
    ${window.plantaTelaInicio?`<button class="btn sec" type="button" onclick="plantaTelaInicio()">Ver a tela inicial (a plantinha)</button>`:""}
    <button class="btn sec" type="button" onclick="rgRecomecaTeste()">↺ Recomeçar a Fase 3</button>
    <button class="btn sec" type="button" onclick="rgRecomecaF4()">↺ Recomeçar a Fase 4</button>
    <button class="btn sec" type="button" onclick="rgVerFase1()">Ver a Fase 1 (com as correções)</button>
    <button class="btn sec" type="button" onclick="rgFechaModal()">← Voltar</button></div>`); };
/* prévia: sai do modo teste NESTA aba para ver a Fase 1 do começo */
window.rgVerFase1 = function(){ try{ sessionStorage.setItem("7e_previa_fase1","1"); sessionStorage.removeItem("7e_previa_teste"); localStorage.removeItem("7e_app_novo"); localStorage.removeItem("7e_fase3_ativa"); }catch(e){} location.reload(); };
window.rgAvancaDia = function(){ click(); rgCarrega(); rgFechaModal(); if(!RG.primeiroDia) RG.primeiroDia=rgHoje(); RG.desloc=(RG.desloc||0)+1; rgSalva(); rgAviso("Passou um dia. Agora é o dia "+rgDia()+" da Fase 3."); rgTela(); };
/* 27/11: pula direto para o fim (régua inteira preenchida), para ver o que vem depois */
window.rgCompletaTeste = function(){ click&&click(); rgFechaModal(); rgCarrega(); RG.intro=true; if(!RG.primeiroDia) RG.primeiroDia=rgHoje();
  COLOQUE.forEach((c,i)=>{ if(RG.col[c.sid]==null) RG.col[c.sid]=[9,2,10,8,4,1,7][i%7]; }); RG.colFeito=RG.colFeito||rgHoje();
  JOGAVEIS.forEach(n=>{ if(RG.feitos[n]==null) RG.feitos[n]=rgHoje(); }); RG.atual=null; rgSalva(); entrou=true; pos=R.length-1; rgTela(); };
window.rgRecomecaTeste = function(){ click(); rgFechaModal(); if(window.FICHA) FICHA.recomeca(3); /* V5 · Bloco 9: na tela fica zerada; na ficha, o antigo vira pista fraca */ try{ localStorage.removeItem(CHAVE); localStorage.removeItem("7e_fase3"); }catch(e){} RG=null;
  try{ F3=null; }catch(e){} if(typeof tiZera==="function") tiZera(); rgCarrega(); rgSalva(); rgExemploF1(); entrou=true; pos=R.length-1; window.trava3(); };

/* =================== BLOCO E · ABERTURA (fim da Fase 2) =================== */
const trava3Antiga = trava3;
window.trava3 = function(p){
  if(!F3_ABERTA) return trava3Antiga(p);   /* público: continua a porta trancada */
  rgCarrega(); rgExemploF1(); if(TESTE) rgTesteBarra();
  const msab=montaSabor()||saborExemplo();
  /* LUGAR DO VÍDEO 3: quando o vídeo novo chegar, VIDEO3_NOVO = true troca o texto pelo vídeo com legenda */
  const brisaTopo = VIDEO3_NOVO ? videoBrisa(VID3_REGUA,LEG3_NOVA)
    : `<div class="rg-brisa"><img src="${NO_SITE?"/app/":""}brisa-fase3.jpg" alt="Brisa"><p><b>Brisa</b>${esc(FALA3)}</p></div>`;
  mostra(`<div class="rot">Fase 3 · A sua régua</div>${brisaTopo}
    ${(typeof TESTE_PREVIA!=="undefined"&&TESTE_PREVIA)&&!VIDEO3_NOVO?`<span class="rg-tag">vídeo novo da Brisa em gravação · por enquanto, o texto</span>`:""}
    <div><button class="btn" type="button" onclick="click();rgComeca()">Vamos começar</button></div>
    <!-- 04/12 noite (Daniel, item 8): a imagem do "Meu momento" (feita com as escolhas da Fase 1) saiu daqui -->
    ${TESTE?"":`<button class="btn sec" style="margin-top:14px" onclick="recomecar()">Fazer de novo</button>`}`,
    c=>{ if(VIDEO3_NOVO){ ligaVideo(c,LEG3_NOVA,()=>{},VID3_REGUA);
      /* 11/12 · Ester bug 6: no fim do vídeo, "Vamos começar" sobe para dentro da tela */
      const v=c.querySelector("video"); if(v) v.addEventListener("ended",()=>{ if(!c.isConnected) return; const b=[...c.querySelectorAll(".btn")].find(x=>/Vamos começar/.test(x.textContent)); if(b) try{ b.scrollIntoView({behavior:"smooth",block:"center"}); }catch(e){} },{once:true}); } });
};
window.rgComeca = function(){ rgCarrega(); RG.intro=true; if(!RG.primeiroDia) RG.primeiroDia=rgHoje(); rgSalva(); f3Abre(); };

/* a entrada da Fase 3 (também usada pelo "Continuar" de quem volta) */
window.f3Abre = function(){
  if(!F3_ABERTA){ try{ localStorage.removeItem("7e_fase3_ativa"); }catch(e){} entrou=true; pos=R.length-1; desenha(); return; }
  rgCarrega(); rgExemploF1(); entrou=true; pos=R.length-1; try{ localStorage.setItem("7e_fase3_ativa","1"); }catch(e){}
  if(!RG.intro){ desenha(); return; }      /* ainda não viu a abertura: mostra a abertura */
  if(rgColHoje().length) return rgTela();  /* dia 1: abertura → "Coloque na régua" (4) → régua; dia 2: as outras 3 */
  f3Mapa3();                               /* quem volta: o mapa da Fase 3 */
};
window.f3DaBrisa = window.rgComeca;

/* ---------- o "cérebro" das telas ---------- */
window.rgTela = rgTela;
function rgTela(nova){
  rgCarrega(); rgFechaModal();
  if(RG.modo==="f4") return rgF4Tela();                       /* 28/11: a Fase 4 (Motivos) agora é separada */
  if(MOTIVOS_SEPARADOS) RG.motFila=[];
  if(rgPrecisaSurpresa()) return rgSurpresa();             /* Bloco 7: ao abrir o dia seguinte, antes das perguntas, uma surpresa */
  if(rgColHoje().length) return rgColoque();                   /* antes do 10 (4 no 1º dia, 3 no 2º dia) */
  const limite = !LIVRE && rgHojeN()>=LIMITE_DIA;
  /* Bloco 6: as situações dos motivos entram logo depois de cada número (régua + motivos = no máximo 5 por dia) */
  if(RG.motFila&&RG.motFila.length&&rgMotivosOk()) RG.motFila=[];
  const noMeio = RG.atual && RG.atual.rodadas>0;
  if(!noMeio && RG.motFila && RG.motFila.length){ if(limite) return rgFimDia(nova); return rgMotivo(); }
  if(rgReguaPronta() && !RG.atual){ if(!MOTIVOS_SEPARADOS && !rgMotivosOk()){ if(limite) return rgFimDia(nova); if(rgMotProxima()) return rgMotivo(); } return rgFimFase(); }
  if(!limite && rgPrecisaCoerencia() && !(RG.atual&&RG.atual.fim)) return rgCoerencia();
  /* no começo de cada dia, a pessoa passa pela entrada (foguinho, número do dia); o número em andamento fica marcado */
  const novoDia = RG.entrada!==rgHoje();
  if(RG.atual){ if(RG.atual.fim) return rgFimEtapa(); if(limite) return rgFimDia(nova); if(novoDia) return rgEscolhe(nova); return rgRodada(); }
  if(limite) return rgFimDia(nova);
  /* 13/12 · Sala 33 · Teste dos oito (4): "Qual número você quer fazer hoje?" voltava depois de cada número (5 vezes no dia) e parecia
     que era um por dia. Ela escolhe uma vez por dia; depois de terminar um número, segue direto para o próximo que falta. */
  if(!novoDia && !rgColHoje().length){ const prox=rgAbertos().filter(n=>RG.feitos[n]==null&&!EM_CONSTRUCAO.includes(n));
    if(prox.length){ RG.atual=novoA(prox[0]); rgSalva(); if(nova) try{ rgAviso("Pronto! Agora o "+(prox[0]<=1?"0-1":prox[0])+".",2200); }catch(e){} return rgRodada(); } }
  return rgEscolhe(nova);
}

/* =================== BLOCO C · COLOQUE NA RÉGUA =================== */
function rgColoque(){
  if(rgIntro("col",rgColoque)) return;
  const lista=rgColHoje(), c=lista[0], i=COLOQUE.indexOf(c), k=corSent(c.sid), s=SENT.find(x=>x.id===c.sid), de=COLOQUE.slice(0,(!LIVRE&&rgDia()<=1)?COL_DIA1:COLOQUE.length);   /* 11/12 · Sala 33: as bolinhas contam as mesmas cenas que aparecem (antes, 4 bolinhas para 7 cenas na prévia) */
  rgTopo("coloque na régua"); window.RG_TELA="coloque"; fundoCor(k); brilho(k);
  mostra(`<div class="rot">Coloque na régua · ${esc(s.s)}</div>
    <div class="rg-pontos" style="--k:${k}">${de.map(x=>`<i class="${RG.col[x.sid]!=null||x===c?"on":""}"></i>`).join("")}</div>
    <div class="rg-colfoto">${rgFotoHTML(CANVA+"regua-coloque-"+c.sid+".png","regua-coloque-"+c.sid+".png")}</div>
    <h2 class="rg-sit">${esc(c.txt)}</h2>
    <p class="rg-dica">${REGUA6?"Toque na faixa que combina com você.":"Onde isso fica na sua régua, de 0 a 10?"}</p>
    <div class="rg-esc${REGUA6?" rg-esc-nome":""}" style="--k:${k}">${(REGUA6?SEIS:[0,1,2,3,4,5,6,7,8,9,10]).map(n=>`<button type="button" class="${REGUA6?"seis":""}" style="${REGUA6?`--k:${COR_NUM[n]};`:""}" onclick="rgColNota(this,'${c.sid}',${n})" aria-label="${LAB(n)}, ${esc(NOM(n))}">${LAB(n).replace(" e ","-")}${REGUA6?`<small>${esc(NOMES[n])}</small>`:""}</button>`).join("")}</div>
    ${rgPreviaBotoes()}`);
}
/* 13/12 · Sala 33 B (Teste dos oito, Rita): a régua ganha som próprio. Cada número tem a sua nota musical, do grave (0) ao agudo (10);
   o 10 toca o som de "nota 10" que o app já tem. Sem arquivo novo e sem gasto: o tom é feito no próprio celular. Respeita o botão Som. */
const RG_ESCALA=[196,220,247,262,294,330,349,392,440,494,523];
/* 13/12 · Sala 33 B (ideia da Rita na sala de teste, aprovada pelo Daniel): som de FAIXA CONCLUÍDA a cada número que ela termina.
   O "fim-curto" de antes ficava escondido atrás da voz da Brisa; agora vem uma subidinha de 3 notas que termina na nota daquele número
   (a mesma da régua) e, logo depois, o som de vitória curto. Sem arquivo novo e sem gasto. */
window.rgSomFaixa = function(n){ try{ const k=Math.max(2,Math.min(10,n|0)), L=[RG_ESCALA[k-2],RG_ESCALA[k-1],RG_ESCALA[k]];
    if(typeof tom==="function") L.forEach((f,i)=>setTimeout(()=>tom(f,i===2?.6:.25),i*130));
    setTimeout(()=>{ try{ if(window.SFX) SFX("fim-curto"); else if(window.somVitoria) somVitoria(); }catch(e){} },450); }catch(e){} };
window.rgSomNota = function(n){ try{ if(window.SOM_DESLIGADO||window.somDesligado) return; if(n===10&&window.SFX){ SFX("nota10"); return; } if(typeof tom==="function"&&RG_ESCALA[n]) tom(RG_ESCALA[n],.45); }catch(e){} };
window.rgColNota = function(b,sid,n){ if(ocupado) return; ocupado=true; if(window.rgAntes) rgAntes(); window.SALVO=true; click(); vibra(8+n); rgSomNota(n);
  rgFalaFaixa(n);
  b.parentNode.querySelectorAll("button").forEach(x=>x.classList.remove("sel")); b.classList.add("sel");
  RG.col[sid]=n; if(rgColFeito()) RG.colFeito=rgHoje(); rgSalva();
  setTimeout(()=>{ ocupado=false; if(!rgColHoje().length){ fundoCor(null); brilho(null); if(RG.atual&&RG.atual.rodadas) return rgTela(); rgEscolhe(false,!RG.feitos[10]); } else rgColoque(); },420); };
/* 10/12 · hackathon F3: o nome da faixa em voz alta no toque (voz do celular, só com o som ligado) */
/* 11/12 · Daniel: sem voz de robô no app. A faixa não é mais lida pela voz do celular (só a Brisa gravada fala). */
/* 11/12 tarde · a Brisa gravou as 6 faixas (versão 5): o toque na nota toca a voz dela, nunca a voz do celular */
const RG_FAIXA_FALA=["Zero e um: péssimo ou insuportável.","Dois e três: chato ou ruim.","Quatro e cinco: tanto faz ou sem graça.","Seis e sete: bom ou legal.","Oito e nove: excelente ou muito bom.","Dez: êxtase!"];
function rgFalaFaixa(n){ const k=n>=10?6:Math.floor(n/2)+1; if(!window.brisaFala) return;
  const ck=window.click; try{ window.click=function(){}; window.brisaFala(RG_FAIXA_FALA[k-1],null,"brisa-regua-"+k+".mp3"); }catch(e){} finally{ window.click=ck; } }
window.rgColVolta = function(){ click(); const i=COLOQUE.findIndex(c=>RG.col[c.sid]==null); if(i>0){ delete RG.col[COLOQUE[i-1].sid]; rgSalva(); } rgColoque(); };

/* =================== BLOCO D · FOGUINHO =================== */
/* Nunca zera: cada dia sem responder volta 1 (no mínimo fica 1). 1 dia de folga por semana:
   a pessoa pode tirar a folga no dia, ou a folga cobre sozinha o primeiro dia sem resposta da semana. */
function rgFogo(){
  const r={fogo:0,livre:false,hojeFolga:false,ontemFolga:false}; if(!RG.primeiroDia) return r;
  const ini=diaNum(RG.primeiroDia), hoje=diaNum(rgHoje()), usou={};
  Object.keys(RG.folgas).forEach(d=>{ usou[Math.floor((diaNum(d)-ini)/7)]=true; });
  let f=0; const auto={};
  for(let k=ini;k<=hoje;k++){ const d=diaStr(k), w=Math.floor((k-ini)/7);
    if(RG.dias[d]) f++;
    else if(RG.folgas[d]) {}
    else if(k<hoje){ if(!usou[w]){ usou[w]=true; auto[d]=true; } else if(f>1) f--; } }
  r.fogo=f; r.livre=!usou[Math.floor((hoje-ini)/7)]; r.hojeFolga=!!RG.folgas[diaStr(hoje)];
  const ontem=diaStr(hoje-1); r.ontemFolga=!!(auto[ontem]||RG.folgas[ontem]); return r; }
function rgFogoHTML(){ const g=rgFogo(); if(!g.fogo&&!g.hojeFolga) return "";
  return `<button type="button" class="rg-fogo" onclick="rgFogoInfo()" aria-label="Foguinho: ${g.fogo}">🔥 Foguinho ${g.fogo}</button>`; }
window.rgFogoInfo = function(){ click(); const g=rgFogo();
  rgModal(`<h3>🔥 Seu foguinho: ${g.fogo}</h3><p>Ele cresce a cada dia em que você responde. Se você pular um dia, ele volta só 1, e nunca apaga. Toda semana você tem 1 dia de folga.</p>
    ${g.hojeFolga?`<p><b>${FOLGA_TXT}</b></p>`:g.livre&&!RG.dias[rgHoje()]?`<div class="col"><button class="btn sec" type="button" onclick="rgTiraFolga()">Tirar folga hoje</button></div>`:""}
    <div class="col" style="margin-top:10px"><button class="btn" type="button" onclick="rgFechaModal()">Fechar</button></div>`); };
window.rgTiraFolga = function(){ click(); RG.folgas[rgHoje()]=true; rgSalva(); rgFechaModal(); rgAviso(FOLGA_TXT,3600); rgEscolhe(); };

/* =================== BLOCO E · ESCOLHER O NÚMERO DO DIA =================== */
function rgEscolhe(nova,depoisColoque){
  rgTopo(); window.RG_TELA="escolhe"; RG.entrada=rgHoje(); rgSalva(); const abertos=rgAbertos(), b=rgBlocoAberto(), g=rgFogo();
  const pendentes=abertos.filter(n=>RG.feitos[n]==null);
  let nota="";
  if(g.hojeFolga) nota=FOLGA_TXT; else if(g.ontemFolga&&!RG.dias[rgHoje()]) nota="Ontem foi seu dia de folga. Seu foguinho ficou guardado.";
  rgAberto=null; window.RG_TELA="escolhe";
  mostra(`<div class="rg-entrada">${rgFogoHTML()}<div class="rot">Fase 3 · A sua régua</div>
    ${rgEstrela(nova)}${rgBarra()}
    ${nota?`<p class="rg-nota">${esc(nota)}</p>`:""}
    <h2>${depoisColoque?"Pronto! Agora, o seu 10.":pendentes.length>1?"Qual número você quer fazer hoje?":"O número de hoje"}</h2>
    <p class="rg-legmand">${window.AMBIENTE!=="duda"?"Toque num número para ver o que ele quer dizer.":"Toque numa bolinha para ver o que ela quer dizer."}</p>
    ${rgBarra11({acao:true,nova:nova?RG.ultimo:null})}
    <div style="margin-top:14px"><button class="btn sec" type="button" onclick="click();f3Mapa3()">Ver o mapa da Fase 3</button></div>
    ${!LIVRE&&b<BLOCOS.length-1?`<p class="rg-bloco">Depois: ${BLOCOS.slice(b+1).map(x=>x.join(", ")).join("  →  ")}</p>`:""}
    ${rgPreviaBotoes()}</div>`);
}
window.rgVai = function(n){ if(ocupado) return; if(EM_CONSTRUCAO.includes(n)) return rgAviso("Do 4 ao 0 ainda está em construção."); click(); vibra(12);
  if(!RG.atual||RG.atual.num!==n) RG.atual=novoA(n);
  rgSalva(); rgTela(); };
window.rgVoltaRegua = function(){ click(); rgEscolhe(); };

/* =================== BLOCO 3 (V4) · A INTELIGÊNCIA DO APP, COM CUIDADO E PRIVACIDADE =================== */
/* Claude Haiku, para todos, SÓ em dois lugares: o último degrau e o "Escrever o meu". Nunca nas etapas 0, 1 e 2.
   V5 · Bloco 8 (27/11): no "Escrever o meu", a inteligência recebe só o resumo em peças, nunca a frase.
   Ela nunca escreve frases novas na tela: só ESCOLHE dentro das listas aprovadas (fase3-banco.js) ou devolve uma pista (motivo e sentido).
   A chave NUNCA fica no app: a chamada passa pelo servidor intermediário (Cloudflare, montado com o Gemini).
   Enquanto o servidor não estiver confirmado, fica DESLIGADA e o app usa o banco (o resultado é o mesmo jeito de perguntar).
   Privacidade: nunca manda o nome (nem e-mail ou telefone escritos no texto); o texto da pessoa não fica guardado (só a pista);
   cada chamada registra o custo (fica em RG.iaLog, só no celular). */
const IA_CFG = {
  /* 27/11: servidor confirmado (manual do Gemini). Liga sozinha só quando o app está aberto em 7entidos.com.br,
     porque o servidor só aceita esse endereço (na prévia do Claude o navegador bloqueia a chamada; lá fica o banco). */
  ligada: /(^|\.)7entidos\.com\.br$/i.test(location.hostname),
  url: "https://7entidos-ia.buck-0ab.workers.dev/pergunta",
  modelo: "claude-haiku-5-5",
  espera: 8000     /* mais que isso, segue com o banco */
};
const rgIA = {
  pode(A){ return !!(IA_CFG.ligada && A && A.num>2 && navigator.onLine!==false); },
  limpa(t){ let v=String(t||""); const nm=(typeof NOME==="function"?NOME():"")||"";
    if(nm.length>=2) v=v.replace(new RegExp(nm.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"gi"),"[nome]");
    return v.replace(/[^\s@]+@[^\s@]+/g,"[e-mail]").replace(/\+?\d[\d\s().-]{6,}\d/g,"[número]").slice(0,280); },
  chama(corpo){ if(!IA_CFG.ligada) return Promise.resolve(null);
    const ac=new AbortController(), tm=setTimeout(()=>ac.abort(),IA_CFG.espera), t0=Date.now();
    return fetch(IA_CFG.url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(Object.assign({modelo:IA_CFG.modelo},corpo)),signal:ac.signal})
      .then(r=>r.ok?r.json():null).catch(()=>null).then(j=>{ clearTimeout(tm); if(j&&j.status==="usar_banco") j.usar_banco=true;
        (RG.iaLog=RG.iaLog||[]).push({quando:new Date().toISOString(),tarefa:corpo.tarefa,numero:corpo.etapa,ms:Date.now()-t0,ok:!!(j&&!j.usar_banco),
          tokens_entrada:j&&j.uso&&j.uso.entrada||null,tokens_saida:j&&j.uso&&j.uso.saida||null,custo_usd:j&&j.custo_usd!=null?j.custo_usd:null});
        RG.iaLog=RG.iaLog.slice(-300); rgSalva(); return j&&!j.usar_banco?j:null; }); },
  /* último degrau: escolhe as 4 que mais combinam, DENTRO da lista aprovada do motivo */
  ultimo(A){ const op=A.op, lista=B.ultimo[op.m]||[];
    rgPensando();
    return this.chama({tarefa:"escolher",etapa:A.num,motivo:op.m,lista,
        contexto:{escolha:A.foco&&A.foco.o==="eu"?"(ela contou do jeito dela)":A.foco&&A.foco.t,porque:A.porque&&A.porque.t,pistas:(A.pistas||[]).map(p=>({m:p.m,s:p.s}))}})
      .then(j=>{ const idx=j&&Array.isArray(j.escolhas)?[...new Set(j.escolhas.map(Number))].filter(i=>i>=0&&i<lista.length).slice(0,4):[];
        if(idx.length===4){ A.op.itens=idx.map(i=>({t:cap(lista[i]),m:op.m,o:"ultimo"})); A.op.ia=true; }
        A.op.iaFeita=true; rgSalva(); }); },
  /* "Escrever o meu": devolve só a pista (um dos 5 motivos e um dos 7 sentidos); o texto não volta e não fica guardado */
  /* V5 · Bloco 8: para a inteligência vai SÓ o resumo em peças (quem, onde, quando, sentidos, motivo). A frase dela não sai do celular.
     (O resumo vai no mesmo campo "texto" de antes, para o servidor continuar entendendo.) */
  pista(texto,A){ rgPensando(); const pc=window.FICHA&&FICHA.pecasDe?FICHA.pecasDe(texto):{};
    const resumo=window.FICHA&&FICHA.resumoEmPecas?FICHA.resumoEmPecas(pc):"";
    return this.chama({tarefa:"pista",etapa:A?A.num:null,texto:resumo,pecas:pc,motivos:MOTS,sentidos:SENT.map(s=>s.id)})
      .then(j=>{ if(!j) return null; const m=MOTS.includes(j.motivo)?j.motivo:null, s=SENT.some(x=>x.id===j.sentido)?j.sentido:null;
        return (m||s)?{m,s,de:"escrito"}:null; }); }
};
window.rgIA = rgIA; window.RG_IA_CFG = IA_CFG;   /* exposto só para testar na prévia */
window.RG_DBG = () => { const A=RG&&RG.atual; return A?{P:A.P,op:A.op&&{tipo:A.op.tipo,m:A.op.m,itens:A.op.itens.map(x=>x.t)}}:null; };
/* enquanto espera: "A Brisa está pensando…" */
function rgPensando(){ mostra(`<div class="f3pensa">${mandala(110,"mpensa")}<h2>A Brisa está pensando…</h2></div>`, c=>{ try{ poeMandala(c.querySelector("#mpensa"),{pos:TODOS,luz:TODOS,miolo:true}); }catch(e){} }); }

/* =================== BLOCO 2 (V4) · MONTAR CADA RODADA =================== */
/* as escolhas das Fases 1 e 2 (só entram do 6 ao 10): primeiro as que ela escolheu (do jogo que mais curtiu para o que menos curtiu),
   depois as fotos que ela viu e não escolheu. O que já virou o centro de outro número vai para o fim (a régua não repete). */
/* V5 · Bloco 7: a Fase 3 LÊ as gavetas Gostos (Fase 1) e Jeito de jogar (Fase 2) da ficha.
   Se a ficha ainda estiver vazia (ex.: modo teste com respostas de exemplo), usa o que está guardado no celular, como antes. */
function rgGostos(){ if(window.FICHA){ try{ const L=FICHA.le(3).gostos||[];
    const g=SENT.map(s=>{ const p=L.find(x=>x.id==="f1:gosto:"+s.id); return p&&p.rotulo||null; }); if(g.some(Boolean)) return g; }catch(e){} }
  return (typeof f3Gostos==="function"?f3Gostos():SENT.map(s=>resp["gosto_"+s.id]||null)); }
function rgCurtiu(sid){ if(window.FICHA){ try{ const p=(FICHA.le(3).jogo||[]).find(x=>x.id==="f2:jogo:"+sid); if(p&&p.extra&&p.extra.curtiu!=null) return +p.extra.curtiu; }catch(e){} }
  return +(resp["curtiu_"+sid]||0); }
function rgDasFases(A){
  const g=rgGostos();
  const esc1=SENT.map((s,i)=>({t:g[i],s:s.id,o:"f1",p:rgCurtiu(s.id)})).filter(x=>x.t).sort((a,b)=>b.p-a.p);
  const nao=SENT.flatMap((s,i)=>(window.f1Vis?f1Vis(s.id).map(j=>s.o[j]):s.o).filter(o=>o!==g[i]).map(o=>({t:o,s:s.id,o:"nao",p:0})));   /* 01/12: só as opções que ela viu */
  const usados=Object.values(RG.reg).map(r=>r&&r.base).filter(Boolean);
  return esc1.concat(nao).filter(x=>!A.shown.includes(x.t)).sort((a,b)=>(usados.includes(a.t)?1:0)-(usados.includes(b.t)?1:0)); }
function rgNovidade(A){ const usadas=(A&&A.shown)||[];
  /* V5 · Bloco 5: um "não" nunca vira sugestão: novidade que ela já recusou não volta */
  const recusou = t => !!(window.FICHA && FICHA.podeSugerir && !FICHA.podeSugerir(t));
  for(let k=0;k<NOVIDADES.length;k++){ const [t,s]=NOVIDADES[(RG.novIdx+k)%NOVIDADES.length]; if(!usadas.includes(t)&&!usadas.includes(cap(t))&&!recusou(t)){ RG.novIdx=(RG.novIdx+k+1)%NOVIDADES.length; return {t:cap(t),s,o:"nov"}; } }
  const [t,s]=NOVIDADES[RG.novIdx]; RG.novIdx=(RG.novIdx+1)%NOVIDADES.length; return {t:cap(t),s,o:"nov"}; }
/* REGRA E: do 5 para baixo, nunca oferecer algo que ela escolheu como bom nas Fases 1 e 2 (nem o que ela pôs do 6 ao 10) */
function rgBoasDela(){ const g=rgGostos().filter(Boolean)
    .concat(window.FICHA?(()=>{ try{ return (FICHA.le(3).jogo||[]).filter(x=>x.tipo==="preferencia-no-jogo"&&x.forca!=="fraca").map(x=>x.rotulo).filter(Boolean); }catch(e){ return []; } })():[]);
  const r=[6,7,8,9,10].map(n=>RG.reg[n]&&RG.reg[n].base).filter(Boolean); return new Set(g.concat(r).map(slug)); }
/* ordem fixa por pessoa (a mesma pessoa vê sempre a mesma ordem naquele número; cada pessoa vê uma ordem) */
function rgEmbaralha(lista,sal){ let h=2166136261; for(const ch of ((typeof PID!=="undefined"?PID:"x")+"|"+sal)){ h^=ch.charCodeAt(0); h=Math.imul(h,16777619); }
  const rnd=()=>{ h+=0x6D2B79F5; let t=h; t=Math.imul(t^t>>>15,t|1); t^=t+Math.imul(t^t>>>7,t|61); return ((t^t>>>14)>>>0)/4294967296; };
  const a=lista.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(rnd()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
/* degrau 1 */
function rgOpcoesD1(A){ const n=A.num;
  /* 27/11 · do 4 ao 0: o banco do Péssimo (BANCO_RUIM), em grupos de 5 */
  if(n<=4 && BANCO_RUIM[n]&&BANCO_RUIM[n].length){ let l=BANCO_RUIM[n]; const grupos=[];
    /* 22/12 · Vera (Yara 2.1): na tela que junta dois números ("2 ou 3", "0 ou 1") entram os dois bancos; o 2º grupo não repete o 1º. A Duda não muda. */
    const junta=window.AMBIENTE!=="duda" && REGUA6 && PAR6[n]!=null && BANCO_RUIM[PAR6[n]];
    if(junta){ const vistos=new Set(); l=l.concat(BANCO_RUIM[PAR6[n]]).filter(([t])=>{ const k=slug(t); if(vistos.has(k)) return false; vistos.add(k); return true; }); }
    for(let i=0;i<l.length;i+=5) grupos.push(l.slice(i,i+5));
    if(grupos.length>1 && grupos[grupos.length-1].length<5) grupos[grupos.length-1]=grupos[grupos.length-1].concat(junta&&grupos.length>2?l.slice(5,5+5-grupos[grupos.length-1].length):l.slice(0,5-grupos[grupos.length-1].length));
    /* V5 · Bloco 3: nada que ela escolheu como bom (Fases 1 e 2, e do 6 ao 10) aparece do 4 ao 0 */
    const boas=rgBoasDela(); let it=grupos[A.set%grupos.length].filter(([t])=>!boas.has(slug(t))).map(([t,s])=>({t:cap(t),s,o:"ruim",m:null}));
    /* V5 · Bloco 5: os "nãos" alimentam as opções de baixo. No 4 (Sem graça), 1 das 5 pode ser uma novidade que ela recusou
       (é um teste: as Fases 1 a 3 podem testar coisas novas). Nunca no 3, 2, 1 e 0, que são só situações ruins. */
    if(n===4 && window.FICHA && FICHA.naosParaBaixo){ const nn=FICHA.naosParaBaixo().filter(x=>x.rotulo&&!boas.has(slug(x.rotulo))&&!A.shown.includes(cap(x.rotulo)))[A.set||0];
      if(nn && it.length){ it[it.length-1]={t:cap(nn.rotulo),s:nn.sentido,o:"nao"}; } }
    return rgEmbaralha(it,"d1|"+n+"|"+A.set); }
  if(n===10){ const f=rgDasFases(A); if(f.length>=4) return f.slice(0,4).concat(rgNovidade(A)); }
  const sets=B.degrau1[n]||[]; if(!sets.length) return [];
  let it=sets[A.set%sets.length].map(x=>Object.assign({o:"banco"},x));
  /* 01/12 · rede de segurança (app do ar): situação sem foto não aparece. O lugar dela fica com uma situação do outro grupo
     do MESMO número e do MESMO motivo, que tenha foto. Quando a foto chega, a situação volta sozinha. */
  if(RG_SEM_FOTO.size){ const comFoto=sets.flat().map(x=>Object.assign({o:"banco"},x)).filter(rgTemFoto);
    it=it.filter(rgTemFoto);
    MOTS.forEach(m=>{ if(!it.some(x=>x.m===m)){ const y=comFoto.find(x=>x.m===m&&!it.some(z=>z.t===x.t)); if(y) it.push(y); } }); }
  if(n<=5){ const boas=rgBoasDela(); it=it.filter(x=>!boas.has(slug(x.t))); }
  /* 12/12 · erro 10.3 (Ester): "Ouvir a chuva no telhado" voltava como opção do 6-7 depois de ser o 10 dela. O que já está em outro número não volta */
  if(n>=6&&n<=9){ const ja=[6,7,8,9,10].filter(k=>k!==n).map(k=>RG.reg[k]&&RG.reg[k].base).filter(Boolean).map(slug).filter(b=>b&&b.length>=5);
    const sem=it.filter(x=>{ const sx=slug(x.t); return !ja.some(b=>sx===b||sx.includes(b)||b.includes(sx)); }); if(sem.length>=3) it=sem; }
  return rgEmbaralha(it,"d1|"+n+"|"+A.set); }
/* degrau 2: o porquê. "Nenhuma dessas" troca pelas frases do último degrau (outro jeito de dizer o mesmo motivo) */
function rgTemPorque(A){ const f=A&&A.foco; return !!(f && f.o==="banco" && f.sit && typeof OPCOES_MOT!=="undefined" && OPCOES_MOT[f.sit]); }
function rgOpcoesPorque(A){ const n=A.num, d2=B.degrau2[n]||{}, alt=A.porqueAlt||0;
  /* 01/12: a lista própria da situação (OPCOES_MOT), na ordem dos motivos; "Nenhuma dessas" troca pelas frases do último degrau, como antes */
  const L=rgTemPorque(A)&&n!==6?OPCOES_MOT[A.foco.sit]:null;   /* 04/12 noite (item 17): no 6, os motivos mornos do banco */
  if(L && !alt) return rgEmbaralha(MOTS.map((m,k)=>({t:cap(L[k]||(m==="des"?(d2.des||DES_GERAL):"")),m,o:"porque"})).filter(x=>x.t),"pq|"+n+"|"+A.foco.sit);
  const it=MOTS.map(m=>({t:alt?cap((B.ultimo[m]||[])[(alt-1)%((B.ultimo[m]||[]).length||1)]||""):d2[m],m,o:"porque"})).filter(x=>x.t);
  return rgEmbaralha(it,"pq|"+n+"|"+alt); }
/* desempate: os 2 motivos da frente */
function rgOpcoesDuelo(A){ const n=A.num, [a,b]=ordemP(A.P), d2=B.degrau2[n]||{};
  const fr=m=> A.duelos ? cap((B.ultimo[m]||[])[A.duelos%6]||d2[m]) : d2[m];
  return rgEmbaralha([{t:fr(a),m:a,o:"duelo"},{t:fr(b),m:b,o:"duelo"}],"du|"+n+"|"+A.duelos); }
/* último degrau: 4 da lista aprovada do motivo da frente (a inteligência do app, quando ligada, reordena esta lista) */
/* 11/12 · Daniel ("aqui não tem conexão"): "O que deixa rir muito com as amigas…" oferecia "Com as amigas" e "Com a família reunida".
   Se a coisa que ela escolheu já diz a resposta (a companhia, o sentido, a hora…), essa pergunta não aparece. */
const UC_RAIZ = w => w.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().slice(0,5);
const UC_PALAVRAS = t => String(t||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().split(/[^a-z]+/).filter(w=>w.length>=4 && !/^(quem|para|algo|algum|alguem|depois|sem|meu|minha|tudo|pouco|além|alem|vendo|fazendo|levando|ganhando|decidindo|indo)$/.test(w)).map(UC_RAIZ);
const UC_COMPANHIA = /amig|famil|turma|neto|filh|marid|espos|vizinh|moca|gente|alguem|junto|pessoal|irma|namor|casal|parceir|crianc|bichinh|cachorr|gato/;
function rgUltimoSemConexao(A,m){ const t=String(A&&A.foco&&A.foco.t||""), tn=t.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
  if(!t) return false;
  if(m==="soc" && UC_COMPANHIA.test(tn)) return true;   /* a companhia já está na frase dela */
  const pi=new Set(UC_PALAVRAS(t)); return (B.ultimo[m]||[]).some(o=>UC_PALAVRAS(o).some(w=>pi.has(w))); }
function rgOpcoesUltimo(A,m){ const l=(B.ultimo[m]||[]).filter(t=>!A.shown.includes(cap(t)));
  return (l.length>=4?l:(B.ultimo[m]||[])).slice(0,4).map(t=>({t:cap(t),m,o:"ultimo"})); }

function rgMontaRodada(A){ const n=A.num;
  if(A.rodadas>=MAX_RODADAS(n)) return null;
  if(n===0) return {tipo:"leve", itens:rgOpcoesD1(A)};
  if(!A.foco){ const it=rgOpcoesD1(A); return it.length?{tipo:"mm",itens:it}:null; }
  if(NA3 && !NA3_PONTA(n)) return null;   /* encurtar F3: números do meio só com a tela de fotos */
  /* 27/11 · do 4 ao 1: uma rodada só ("o mais e o menos"); as outras perguntas foram feitas para coisas boas */
  if(n<=4) return null;
  /* 01/12: "O que mais pesa para isso ser nota N?" só aparece para situações com lista própria em OPCOES_MOT.
     Escolha que veio da Fase 1 (uma sensação, ex.: "Som do mar"), novidade ou situação sem lista: essa pergunta é pulada
     e o número segue como antes (as outras perguntas continuam). */
  if(!A.porqueFeito && !rgTemPorque(A)) A.porqueFeito=true;
  if(!A.porqueFeito) return {tipo:"porque",itens:rgOpcoesPorque(A)};
  const [a]=ordemP(A.P), resta=MAX_RODADAS(n)-A.rodadas;
  if(!A.ultimoFeito){
    if(!CORR && A.P[a]<CERTEZA(n) && resta>=(n<=5?1:2) && A.duelos<(n===10?2:1)) return {tipo:"duelo",itens:rgOpcoesDuelo(A)};   /* 10/12 · item 9 da avaliação (prévia): sem o duelo, menos telas por número */
    /* o último degrau só existe do 6 ao 10 (as listas aprovadas são de coisas boas); o 5 termina no porquê */
    if(n>=6 && (B.ultimo[a]||[]).length && !rgUltimoSemConexao(A,a)) return {tipo:"ultimo",m:a,itens:rgOpcoesUltimo(A,a)};
    A.ultimoFeito=true; }   /* 01/12: motivo sem lista de último degrau (o Desafio, até as frases chegarem): pula essa pergunta */
  return (window.rgRodadaExtra && window.rgRodadaExtra(A)) || null; }   /* Bloco 7: confirmação "deslizar" */
/* perguntas claras (V4): nunca mostrar textos de construção */
/* 04/12 noite (Daniel, itens 14 a 16): a segunda parte é sempre o OPOSTO; o duelo pergunta o que pesa mais;
   o último degrau completa a escolha dela ("Um banho demorado depois do trabalho é um 8 para você quando é…") */
const OPOSTO = n => n>=6 ? "nota mais baixa" : n<=4 ? "nota mais alta" : "mais longe do 5";
/* 10/12 · Vicente 3.3 + trava 7 dos testadores (só na prévia): "nota mais baixa" dentro da tela do 10 confundia → "não chega a 10" */
const NAO_CHEGA = n => (typeof PREVIA!=="undefined" && PREVIA && n>=6);
const PERGUNTA = (A,op,parte) => { const n=A.num;
  if(op.tipo==="mm" && parte==="menos" && NAO_CHEGA(n)) return `E qual destas <b class="menos">não chega a ${LABP(n)}</b>?`;
  if(op.tipo==="mm") return parte==="menos" ? (n===5 ? `E qual destas <b class="menos">não é tanto faz</b> para você?` : `E qual destas é a que você daria a <b class="menos">${OPOSTO(n)}</b>?`) : `Qual destas você <b>daria nota ${window.AMBIENTE==="duda"?LAB(n):LABP(n)}</b>?`;   /* 22/12 · Vera (Luzia 5.1): "nota 6 ou 7" (antes "6 e 7"); a Duda não muda */
  if(op.tipo==="ultimo" && A.foco) return `O que deixa <b>${esc(rgDela(A,minus1(A.foco.t)))}</b> com nota ${LABP(n)} para você?`;   /* 10/12 · hackathon, trava 11: frase inteira (antes "… é um 10 para você quando é…", cortada) */
  if(op.tipo==="leve") return `Sem pressa: qual destas é o seu 0?`;
  if(op.tipo==="duelo") return `Entre essas duas, qual <b>pesa mais</b>?`;
  if(op.tipo==="deslizar") return n===10 ? `É 10 mesmo?` : `Onde isso fica na sua régua?`;   /* 10/12 · Vicente 3.1 */
  if(op.tipo==="porque") return `O que mais pesa para isso ser <b>nota ${LABP(n)}</b>?`;
  return `Qual destas você <b>daria nota ${LABP(n)}</b>?`; };
const minus1 = t => { t=String(t||""); return /^[A-ZÁÉÍÓÚÂÊÔÃÕÇ][a-záéíóúâêôãõç]/.test(t) ? t.charAt(0).toLowerCase()+t.slice(1) : t; };
/* uma frase curta (até 12 palavras) dizendo o que fazer agora */
const DICA = (A,op,parte) => op.tipo==="mm" && parte==="menos" && NAO_CHEGA(A.num) ? "Toque só em uma." : op.tipo==="leve" ? "Toque na que é o seu 0." : op.tipo==="mm" ? (parte==="menos" ? (A.num===5?"Toque na que mexe mais com você.":"Agora toque na que teria a "+OPOSTO(A.num)+".") : "Toque na que você daria nota "+LABP(A.num)+".")
  : op.tipo==="porque" ? "Toque no que mais pesa."
  : op.tipo==="duelo" ? "Só uma: a que pesa mais."
  : op.tipo==="deslizar" ? (A.num===10 ? "" : "Toque no número (ou arraste a bolinha).")
  : "Toque no que mais combina.";   /* 11/12 · Sala 33: sem "É a última deste número" (às vezes não era; quem conta é o "Faltam N perguntas") */

/* ---------- fotos: foto real das Fases 1 e 2, ou foto do Canva (com espaço reservado enquanto não chega) ---------- */
const CANVA = (NO_SITE?"/app/":"")+"fotos-canva/";
const slug = t => String(t).normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
function rgArqFoto(x){ if(!x) return null;
  if((x.o==="f1"||x.o==="nao") && x.s){ const f=window.fotoF1&&fotoF1(x.s,x.t); if(f) return {src:f}; }   /* 01/12: a mesma foto da Fase 1 (também nomes antigos) */
  if(x.o==="eu") return null;
  /* 30/11 · as fotos do Canva chegam no app como .png (800x800). Algumas do "último degrau" usam a foto já feita com outro nome. */
  const ULT_FOTO = {"com-quem-eu-amo-do-lado":"regua-companhia-com-alguem-que-voce-ama","com-a-familia-reunida":"regua-companhia-em-familia","com-as-amigas":"regua-companhia-com-amigos","sem-hora-para-acabar":"regua-hora-sem-hora-para-acabar","depois-de-um-dia-cheio":"regua-estado-depois-de-um-dia-cheio"};
  const base = (x.o==="porque"||x.o==="duelo") ? "regua-motivo-"+x.m : x.o==="ultimo" ? (ULT_FOTO[slug(x.t)]||"regua-ultimo-"+slug(x.t)) : x.o==="ruim" ? "regua-ruim-"+slug(x.t) : "regua-"+slug(x.t);
  /* 13/12 · Sala 33 B (Teste dos oito: Bento e Vicente): o card do 9 "Terminar algo que eu fiz com as minhas mãos" mostrava um homem; troca por uma foto real que já existe, de mulher pintando */
  const TROCA_FOTO = {"regua-terminar-algo-que-eu-fiz-com-as-minhas-maos":"teste-aprender-a-pintar-com-tinta.jpg"};
  const arq = TROCA_FOTO[base] || base+".png";
  return {src:CANVA+arq,arq}; }
function rgFotoHTML(src,arq,cls){ if(window.DUDA_FOTO) try{ src=window.DUDA_FOTO(src); }catch(e){}   /* 23/12 · Vicente (Duda F5 dupla 1): a foto da Yara piscava antes da troca; no app da Duda a foto já nasce trocada (só existe DUDA_FOTO na Duda) */
  return `<span class="rg-ft ${cls||""}"><img src="${src}" alt="" data-semfoto="1" onerror="rgSemFoto(this,'${esc(arq||"")}')"></span>`; }   /* 01/12: nunca o quadro "foto do Canva" na Fase 3 */
/* 01/12: no app do ar, a foto que ainda não chegou fica só como um espaço vazio (sem "foto a fazer no Canva" nem nome de arquivo) */
/* 01/12 · rede de segurança: fotos da régua que ainda não chegaram. No app do ar, a situação delas fica escondida.
   Ao abrir, o app confere se a foto já chegou (um pedido pequeno por foto); se chegou, a situação volta sozinha.
   Quando todas chegarem, esta lista pode ficar vazia. Na prévia (sem ?publico) nada se esconde, para ver o que falta. */
const RG_SEM_FOTO = new Set(PREVIA ? [] : []);   /* 01/12 · Lote D: as 167 fotos da régua chegaram. Se faltar alguma no futuro, ponha o nome do arquivo aqui. */
RG_SEM_FOTO.forEach(a=>{ try{ const im=new Image(); im.onload=()=>RG_SEM_FOTO.delete(a); im.src=CANVA+a; }catch(e){} });
function rgTemFoto(x){ const f=rgArqFoto(x); return !(f&&f.arq&&RG_SEM_FOTO.has(f.arq)); }
window.rgArqFoto = rgArqFoto; window.RG_RUIM = BANCO_RUIM; window.rgOpcoesD1 = rgOpcoesD1;   /* exposto para conferir as opções de cada número */
window.rgSemFoto = function(img,arq){ const p=img.parentNode; if(p) p.innerHTML = `<span class="rg-ph" aria-hidden="true"></span>`; if(PREVIA&&arq) console.warn("Fase 3 · foto que não chegou:",arq); };   /* 01/12: só um fundo, também na prévia */
window.rgFotoHTML = rgFotoHTML; window.rgSlug = slug; window.RG_CANVA = CANVA;
/* o cartão de cima: a escolha dela (com foto) e o porquê, quando já tem */
/* 10/12 · S6 · trava 1 dos testadores (Vera: "o texto não volta"), SÓ NA PRÉVIA: onde a tela dizia "o que você contou", mostra as palavras dela.
   A frase NÃO entra na régua: fica só em FICHA.frases (no celular); aqui só se busca pelo número dela, na hora de desenhar a tela. Se ela apagou, volta o texto de antes. */
function rgFraseDela(o){ if(!PREVIA||!o||!o.fr||!window.FICHA||!FICHA.frases) return null; const x=FICHA.frases.lista().find(f=>f.id===o.fr); return x?x.texto:null; }
function rgDela(A,t){ if(!t||!A) return t; let r=String(t); const f=rgFraseDela(A.foco), q=rgFraseDela(A.porque);
  if(f) r=r.replace(/o que você contou/i,"“"+f+"”"); if(q) r=r.replace(/o que você contou/i,"“"+q+"”");
  if(f||q) r=r.replace(/ · do jeito que você contou$/i,""); return r; }
window.rgDela = rgDela;
function rgCartaoFoco(A){ const f=rgArqFoto(A.foco);
  return `<div class="rg-foco">${f?rgFotoHTML(f.src,f.arq):`<span class="rg-ft rg-eu"><span>Você contou</span></span>`}<div><small>${rgFraseDela(A.foco)?"Nas suas palavras":"Você escolheu"}</small><b>${esc(rgDela(A,cap(A.foco.t)))}</b>${A.porque?`<span>${esc(rgDela(A,cap(A.porque.t)))}</span>`:""}</div></div>`; }

/* formato de cada rodada (Bloco 7): nunca dois iguais seguidos */
const FORMATOS = {mm:["fotos","lista"], porque:["lista","fotos"], duelo:["duelo"], ultimo:["fotos","lista"], leve:["lista","fotos"], deslizar:["deslizar"]};
function rgFormato(tipo){ const c=FORMATOS[tipo]||["lista"]; return c.find(f=>f!==RG.ultFmt) || c[0]; }

/* ---------- a tela da rodada ---------- */
/* 27/11 (pedido do Daniel): antes de cada parte, uma tela curta explicando o que o app quer entender. Aparece uma vez só. */
const INTRO = {
 col:{t:"Antes de começar", p:["Agora vou te mostrar algumas cenas.","Para cada uma, toque no número que ela vale para você, de 0 a 10.","Não tem resposta certa nem errada."]},
 regua:{t:"A sua régua", p:["Agora eu quero entender o que cada nota, do 10 ao 0, significa para você.","Vou te mostrar algumas situações. Você me diz quais são aquele número para você.","Não tem resposta certa nem errada."]},
 mot:{t:"Por que te faz bem", p:["Agora eu quero entender por que as coisas te fazem bem.","Para cada coisa que você escolheu, me conte o que mais te agrada nela.","Você escolhe duas: a 1ª e a 2ª."]}
};
function rgIntro(k,depois){ RG.explica=RG.explica||{}; if(RG.explica[k]) return false;
  /* 12/12 · erro 18 (Daniel 14h06): na Fase 4 sem página de abertura com "Entendi, vamos lá". A fala da Brisa vai no topo
     da 1ª tela do jogo e o 1º toque já é jogada. (Só no oficial; o link da prévia de teste continua com a tela, para comparar.) */
  const FALA18={mot:"Agora eu quero entender por que as coisas te fazem bem. Escolha duas: a 1ª e a 2ª.", col:"Agora vou te mostrar algumas cenas. Toque no número que cada uma vale para você, de 0 a 10.", regua:"Agora eu quero entender o que cada nota, do 10 ao 0, significa para você."};   /* erro 18 vale para todas as aberturas */
  if(FALA18[k] && !(typeof TESTE_PREVIA!=="undefined"&&TESTE_PREVIA)){ RG.explica[k]=1; rgSalva();
    const fala=`<div class="rg-reforco"><img src="${BRISA}" alt="Brisa"><p><small>Brisa</small>${FALA18[k]}</p></div>`;
    const m0=window.mostra; window.mostra=function(html,dep){ window.mostra=m0; if(typeof html==="string"){ const i=html.indexOf("</div>"); html=i>=0&&html.slice(0,i).indexOf('class="rot')>=0?html.slice(0,i+6)+fala+html.slice(i+6):fala+html; } return m0.call(this,html,dep); };
    return false; }
  window.RG_TELA="intro";
  /* 05/12 · Bloco 2, item 5: o topo já diz a fase certa na tela de explicação (antes ficava "Fase 2" e a música da Fase 2 continuava) */
  try{ rgTopo(); }catch(e){}
  const I=INTRO[k], P=REGUA6?I.p.map(x=>x.replace("toque no número que ela vale para você, de 0 a 10","toque na faixa que ela vale para você, de 0 a 10")):I.p; mostra(`<div class="rot">${esc(I.t)}</div>${P.map((x,i)=>i?`<p class="rg-dica" style="font-size:20px">${esc(x)}</p>`:`<h2 class="rg-q">${esc(x)}</h2>`).join("")}
    ${k!=="mot"?rgLegenda():""}${k==="col"||k==="regua"?rgQuantosDias():""}
    ${k!=="mot"&&window.botaoBrisa?botaoBrisa(k==="col"?"brisa-023.mp3":"brisa-024.mp3",I.p.join(" ")):""}   <!-- 02/12: falas gravadas 023 e 024 -->
    ${k==="mot"&&window.botaoBrisa?botaoBrisa("brisa-011.mp3","Agora eu quero entender por que as coisas te fazem bem. Para cada coisa que você escolheu, me conte o que mais te agrada nela. Você escolhe duas: a primeira e a segunda."):""}   <!-- 01/12: abertura da Fase 4 -->
    <div style="margin-top:22px"><button class="btn" type="button" onclick="rgIntroOk('${k}')">Entendi, vamos lá</button></div>`);
  rgIntroDepois=depois; return true; }
let rgIntroDepois=null;
/* 10/12 · hackathon F3: o que cada número quer dizer, ANTES das cenas (antes ela pontuava sem a legenda) */
function rgLegenda(){ const L=(REGUA6?SEIS.slice().reverse():[10,8,5,2,0]);
  return `<div class="rg-legenda" aria-label="O que cada número quer dizer">${L.map(n=>`<div style="--k:${COR_NUM[n]}"><b>${LAB(n).replace(" e ","-")}</b><span>${esc(NOM(n))}</span></div>`).join("")}</div>`; }
/* 10/12 · hackathon F3: um número por dia, com calma, e quantos dias a régua leva */
function rgQuantosDias(){ const dias=REGUA6?SEIS.length:BLOCOS.length;
  return LIVRE ? `<p class="rg-dica" style="font-size:19px">São ${JOGAVEIS.length} números ao todo. Faça no seu ritmo: dá para parar e continuar depois.</p>`
               : `<p class="rg-dica" style="font-size:19px">Um número por dia, para você sentir com calma. A régua toda leva uns ${dias} dias.</p>`; }
window.rgIntroOk = function(k){ click(); RG.explica=RG.explica||{}; RG.explica[k]=1; rgSalva(); const f=rgIntroDepois; rgIntroDepois=null; if(f) f(); else rgTela(); };
/* 10/12 · item 9 da avaliação do time (só na prévia): em toda tela de um número, quantas perguntas faltam nele (contando a atual) */
function rgFaltamNum(A){ if(!A) return 0; const n=A.num, op=A.op, cur=op&&op.tipo; let k=0;
  if(n===0){ if(!A.fim) k++; }
  else {
    const semFoco=!A.foco;
    if(semFoco || cur==="mm") k++;
    if(NA3 && !NA3_PONTA(n)) return k;   /* encurtar F3: o número do meio é só a tela de fotos */
    if(cur==="mm" && !(A.sel&&A.sel.mais!=null) && !NA3) k++;   /* 11/12 · Sala 33: "o mais" e "o menos" são 2 respostas, então o contador desce já no 1º toque */
    if(n>4){
      if(!A.porqueFeito && cur!=="porque"){ let tem;
        if(!semFoco) tem=rgTemPorque(A);
        else { const it=(op&&op.itens)||[], x=op&&A.sel&&A.sel.mais!=null?it[A.sel.mais]:null;
          tem = x ? rgTemPorque({foco:x}) : it.filter(y=>rgTemPorque({foco:y})).length*2>=it.length; }
        if(tem) k++; }
      if(cur==="porque") k++;
      if(n>=6 && !A.ultimoFeito) k++;
      if(n===10 && !A.confirmou && !NA3) k++;
    }
  }
  if(n===10 && !A.momentoFeito) k++;
  if(!A.palavraFeita && !(NA3 && !NA3_PONTA(n))) k++;
  return k; }
function rgFaltamHTML(A,ultima){ if(!CORR) return "";
  /* 22/12 · Vera (Yara 2.2): a conta errava (contava perguntas que depois eram puladas). Na Yara e na Luzia só aparece "Última pergunta deste número", e só na última (a da palavra). */
  if(window.AMBIENTE!=="duda") return ultima?`<p class="rg-faltam">Última pergunta deste número</p>`:"";
  const k=rgFaltamNum(A); if(!k) return "";
  /* 13/12 · teste Ester/Daniel: no 0-1 dizia "Faltam 2 perguntas" quando, depois da tela atual, só faltava 1 (o k conta a atual).
     Agora o número diz o que falta DEPOIS desta tela; na última continua "Última pergunta deste número". */
  return `<p class="rg-faltam">${k===1?"Última pergunta deste número":k===2?"Depois desta, falta 1 pergunta neste número":"Depois desta, faltam "+(k-1)+" perguntas neste número"}</p>`; }
window.rgFaltamNum = rgFaltamNum; window.rgNumAtual = function(){ try{ rgCarrega(); return RG.atual ? RG.atual.num : null; }catch(e){ return null; } };
function rgRodada(){
  const A=RG.atual, n=A.num;
  if(!A.rodadas && !NA3 && rgIntro("regua",rgRodada)) return;
  if(!A.op){ A.op=rgMontaRodada(A); if(!A.op){ rgEncerra(A); rgSalva(); return rgTela(); }
    A.op.fmt=rgFormato(A.op.tipo); A.op.itens.forEach(x=>{ if(!A.shown.includes(x.t)) A.shown.push(x.t); }); A.sel={}; rgSalva();
    /* último degrau: a inteligência do app (se ligada) escolhe as 4 melhores dentro da lista aprovada */
    /* 04/12 noite (Daniel, item 11): antes do último degrau, a mandala gira ("A Brisa está pensando…") e a Brisa volta
       com o que aprendeu sobre o número e pede para a pessoa confirmar (sim/não). Uma vez por número. */
    if(A.op.tipo==="ultimo" && !A.palpiteFeito && !PREVIA){   /* 08/12 · Bloco 1: sem o "Isso combina com você?" (eco) */ A.palpiteFeito=true; rgSalva(); const t0=Date.now(), ia=!A.op.iaFeita && window.rgIA && rgIA.pode(A);
      if(!ia) rgPensando();
      return (ia?rgIA.ultimo(A):Promise.resolve()).then(()=>setTimeout(()=>rgPalpite(A),Math.max(300,2200-(Date.now()-t0)))); }
    if(A.op.tipo==="ultimo" && !A.op.iaFeita && window.rgIA && rgIA.pode(A)){ return rgIA.ultimo(A).then(()=>rgRodada()); } }
  const op=A.op, sel=A.sel||{}; RG.ultFmt=op.fmt; window.RG_TELA="rodada";
  rgTopo(LABT(n)+" · "+NOM(n));
  const parte = op.tipo==="mm"&&sel.mais!=null ? "menos" : "mais";
  const cima = op.tipo!=="mm" && op.tipo!=="leve" && op.tipo!=="deslizar" && A.foco;
  const card=(x,i)=>{ const c=sel.mais===i?" mais":sel.menos===i?" menos":sel.um===i?" sel":"";
    const selo=sel.mais===i?`<span class="selo">Nota ${LABP(n)}</span>`:sel.menos===i?`<span class="selo">${NAO_CHEGA(A.num)?"Não chega a "+LABP(n):A.num===5?"Mais longe":A.num>=6?"Mais baixa":"Mais alta"}</span>`:"";
    const f=rgArqFoto(x), ft=f?rgFotoHTML(f.src,f.arq):`<span class="rg-ft rg-eu"><span>Você contou</span></span>`;
    if(op.fmt==="lista") return `<button class="rg-op rg-opl${c}" type="button" onclick="rgToca(${i})">${selo}${ft}<span class="rg-lt">${esc(cap(x.t))}</span></button>`;
    return `<button class="rg-op rg-opf${c}" type="button" onclick="rgToca(${i})">${selo}${ft}<span class="rg-cap">${esc(cap(x.t))}</span></button>`; };
  const corpo = op.fmt==="deslizar" && window.rgDeslizarHTML ? rgDeslizarHTML(A,op)
    : `<div class="rg-ops ${op.fmt==="lista"?"lista":op.fmt==="duelo"?"fotos duelo":"fotos"}${op.fmt==="fotos"&&op.itens.length%2?" impar":""}">${op.itens.map(card).join("")}</div>`;
  mostra(`<div class="rg-tit pq">${LABT(n)}<small>${NOM(n)}</small></div>
    ${cima?rgCartaoFoco(A):""}
    ${FRASE_NUM[n]?`<p class="rg-criterio"><b>${LABP(n)} é:</b> ${esc(FRASE_NUM[n].charAt(0).toLowerCase()+FRASE_NUM[n].slice(1))}</p>`:""}
    ${rgFaltamHTML(A)}
    <h2 class="rg-q">${PERGUNTA(A,op,parte)}</h2>
    <p class="rg-dica">${CORR&&DICA(A,op,parte)==="Última pergunta deste número."?"Toque em uma.":DICA(A,op,parte)}</p>
    ${corpo}
    ${op.fmt==="deslizar"?"":`<div class="rg-tres">
      <button type="button" onclick="rgNenhuma()">Nenhuma dessas</button>
      ${op.tipo==="mm"||op.tipo==="leve"?`<button type="button" onclick="rgMaisOuMenos()">Chegou perto</button>`:""}
      ${RG.texto===false?"":`<button type="button" onclick="rgEscrever('rodada')">✎ Escrever o meu</button>`}
    </div>`}
    ${n===0?`<button class="rg-volta" type="button" onclick="rgPula0()">Pular o 0 (é opcional)</button>`:""}`, c=>{ if(window.rgDepoisRodada) rgDepoisRodada(c,A,op); });
}
/* a Brisa conta o que aprendeu e pede validação */
function rgPalpite(A){ if(RG.atual!==A||!A.op) return rgRodada(); const n=A.num, m=A.op.m, fr=(B.degrau2[n]||{})[m]||(m==="des"?DES_GERAL:"");
  if(!fr) return rgRodada();
  rgTopo(LABT(n)+" · "+NOM(n)); window.RG_TELA="palpite";
  mostra(`<div class="rot">A Brisa aprendeu uma coisa</div>
    <div class="rg-palp">${window.ICONE7?ICONE7(m,"g"):""}<p>Pelo que você me mostrou, no seu <b style="color:${COR_NUM[n]}">${n}</b> o que mais pesa é:</p><b class="rg-palpf">“${esc(cap(fr))}”</b></div>
    <h2 class="rg-q">Isso combina com você?</h2>
    <div class="rg-palpbt"><button class="btn" type="button" onclick="rgPalpiteResp(true)">Sim, sou eu</button><button class="btn sec" type="button" onclick="rgPalpiteResp(false)">Não muito</button></div>`); }
window.rgPalpiteResp = function(sim){ if(ocupado) return; click(); vibra(10); if(window.rgAntes) rgAntes(); const A=RG.atual; if(!A||!A.op) return rgTela(); const m=A.op.m;
  A.hist.push({tipo:"palpite",m,resp:sim?"sim":"nao"}); (RG.palpites=RG.palpites||[]).push({num:A.num,m,resp:sim?"sim":"nao",quando:rgHoje()});
  if(sim){ puxa(A.P,m,1.5); rgSalva(); return rgRodada(); }
  puxa(A.P,m,.4); A.op=null; rgSalva(); rgRodada(); };

/* tocar numa opção */
window.rgToca = function(i){ if(ocupado) return; const A=RG.atual, op=A&&A.op; if(!op||!op.itens||!op.itens[i]) return; const sel=A.sel||(A.sel={}); click(); vibra(10);
  if(op.tipo==="mm"){
    if(sel.mais===i){ delete sel.mais; delete sel.menos; rgSalva(); return rgRodada(); }
    if(sel.menos===i){ delete sel.menos; rgSalva(); return rgRodada(); }
    if(sel.mais==null && NA3){ sel.mais=i; rgSalva(); palco.querySelectorAll(".rg-op").forEach((b,k)=>b.classList.toggle("mais",k===i)); ocupado=true; if(window.rgReage) rgReage(op.itens[i]); return setTimeout(()=>{ ocupado=false; rgResponde(); },450); }   /* NA3: sem "não chega a N" */
    if(sel.mais==null){ sel.mais=i; rgSalva(); return rgRodada(); }
    sel.menos=i; rgSalva(); ocupado=true; if(window.rgReage) rgReage(op.itens[sel.mais]); return setTimeout(()=>{ ocupado=false; rgResponde(); },450);
  }
  sel.um=i; rgSalva(); const bt=palco.querySelectorAll(".rg-op"); bt.forEach((b,k)=>b.classList.toggle("sel",k===i)); ocupado=true; if(window.rgReage) rgReage(op.itens[i]);
  setTimeout(()=>{ ocupado=false; rgResponde(); },450);
};
/* a resposta muda o caminho */
function rgResponde(){
  if(window.rgAntes) rgAntes();
  const A=RG.atual, op=A&&A.op, sel=A&&A.sel, n=A&&A.num; if(!op) return rgTela();   /* V5 · Bloco 2: toque perdido, não quebra */
  rgContaRodada(); A.rodadas++;
  if(op.tipo==="mm"){ const m=op.itens[sel.mais], me=op.itens[sel.menos];
    A.hist.push({tipo:"mm",mais:m.t,menos:me?me.t:null}); A.menos=me?me.t:null; A.foco={t:m.t,s:m.s,o:m.o,m:m.m||null,sit:m.sit||null};
    /* V5 · Bloco 7: a novidade que ela marcou como "NÃO é" vai para Os "nãos" (e nunca volta como sugestão) */
    if(me && me.o==="nov" && window.FICHA) FICHA.nao(3,{tipo:"novidade-recusada", itens:[me.t], rotulos:[cap(me.t)], pecas:{sentidos:[me.s]}, extra:{numero:n}});
    puxa(A.P,m.m,1.6); if(me) puxa(A.P,me.m,.6);
  } else { const x=op.itens[sel.um]; A.hist.push({tipo:op.tipo,escolha:x.t,m:x.m||null});
    if(op.tipo==="leve"){ A.foco={t:x.t,s:x.s,o:x.o,m:x.m||null}; A.final=x.t; A.fim=true; }
    else if(op.tipo==="porque"){ escolheMot(A.P,x.m); A.porque={t:x.t,m:x.m}; A.porqueFeito=true; }
    else if(op.tipo==="duelo"){ const ot=op.itens.find(y=>y!==x); puxa(A.P,x.m,.7/.3); A.duelos++; if(ot) A.hist[A.hist.length-1].contra=ot.m; }
    else if(op.tipo==="ultimo"){ puxa(A.P,x.m,1.3); A.ultimo=x.t; A.ultimoFeito=true; A.final=cap(A.foco.t)+" · "+minus(x.t); }
    else if(op.tipo==="deslizar" && window.rgRespDeslizar) rgRespDeslizar(A,op);
  }
  A.op=null; A.sel={};
  if(!A.fim && !rgMontaRodada(A)) rgEncerra(A);
  rgSalva(); rgTela();
}
function rgEncerra(A){ const [m]=ordemP(A.P); A.motivo=m; A.cert=+A.P[m].toFixed(2);
  if(!A.final) A.final = A.foco ? cap(A.foco.t)+(A.porque?" · "+minus(A.porque.t):"") : "";
  A.fim=true; }

/* "Nenhuma dessas": 5 opções novas ou escrever a própria resposta */
window.rgNenhuma = function(){ click();
  rgModal(`<h3>Nenhuma combina?</h3><p>Sem problema. O que você prefere?</p><div class="col">
    <button class="btn" type="button" onclick="rgNovas()">Mostrar outras opções</button>
    ${RG.texto===false?"":`<button class="btn sec" type="button" onclick="rgFechaModal();rgEscrever('rodada')">✎ Escrever a minha</button>`}
    <button class="btn sec" type="button" onclick="rgFechaModal()">← Voltar</button></div>`); };
window.rgNovas = function(){ click(); rgFechaModal(); if(window.rgAntes) rgAntes(); const A=RG.atual, op=A.op; A.pulos=(A.pulos||0)+1;
  A.hist.push({tipo:"nenhuma",em:op.tipo,viu:op.itens.map(x=>x.t)});
  /* V5 · Bloco 7: "Nenhuma dessas" vai para a gaveta Os "nãos" */
  if(window.FICHA) FICHA.nao(3,{tipo:"nenhuma", itens:op.itens.map(x=>x.t), rotulos:op.itens.map(x=>cap(x.t)), extra:{numero:A.num, etapa:op.tipo}});
  if(op.tipo==="mm"||op.tipo==="leve") A.set=(A.set||0)+1;
  else if(op.tipo==="porque") A.porqueAlt=(A.porqueAlt||0)+1;
  else if(op.tipo==="duelo"){ op.itens.forEach(x=>puxa(A.P,x.m,.8)); A.duelos++; }
  A.op=null; rgSalva(); rgRodada(); };

/* "Chegou perto" (06/12, Paola; era "Mais ou menos"): qual chegou perto? → "O que faltou para ser um N?" */
window.rgMaisOuMenos = function(){ const A=RG.atual, op=A.op, sel=A.sel||{}; click();
  const i = op.tipo==="mm" ? sel.mais : sel.um;
  if(i==null) return rgModal(`<h3>Qual delas chegou mais perto?</h3><div class="col">${op.itens.map((x,k)=>`<button class="btn sec" type="button" onclick="rgMMquase(${k})">${esc(cap(x.t))}</button>`).join("")}
    <button class="btn sec" type="button" onclick="rgFechaModal()">← Voltar</button></div>`);
  rgMMquase(i); };
/* 04/12 noite (Daniel, item 18): a ligação fica clara. Do 5 ao 10: "Você disse que X chegou perto. O que faria isso virar um N?".
   Do 0 ao 4: "O que faria isso incomodar menos?". A opção do mesmo motivo da frase escolhida sai (não repete). */
window.rgMMquase = function(i){ click(); const A=RG.atual, x=A.op.itens[i], n=A.num, baixo=n<=4;
  const ops=FALTOU.map((f,k)=>[f,k]).filter(([f])=>!(x.m&&f[1]===x.m));
  rgModal(`${REGUA6?"":`<p class="rg-perto">Você disse que <b>“${esc(cap(x.t))}”</b> chegou perto${baixo?" do seu "+n:""}.</p>`}<h3>${baixo?"O que faria isso incomodar menos?":(REGUA6&&PAR6[n]!=null?"O que faria isso virar nota "+LABP(n)+"?":"O que faria isso virar um "+LAB(n)+"?")}</h3><div class="col">
    ${ops.map(([[t],k])=>`<button class="btn sec" type="button" onclick="rgFaltou(${i},${k})">${t.charAt(0).toUpperCase()+t.slice(1)}</button>`).join("")}
    <button class="btn sec" type="button" onclick="rgFechaModal()">← Voltar</button></div>`); };
window.rgFaltou = function(i,k){ click(); rgFechaModal(); if(window.rgAntes) rgAntes(); const A=RG.atual, op=A.op, x=op.itens[i], [txt,dim]=FALTOU[k];
  rgContaRodada(); A.rodadas++; A.hist.push({tipo:"maisoumenos",em:op.tipo,item:x.t,faltou:txt});
  if(op.tipo==="mm"||op.tipo==="leve"){ A.foco={t:x.t,s:x.s,o:x.o,m:x.m||null,sit:x.sit||null}; puxa(A.P,x.m,1.25); }   /* conta pela metade */
  else if(op.tipo==="porque"){ escolheMot(A.P,x.m,.5); A.porque={t:x.t,m:x.m}; A.porqueFeito=true; }
  else if(op.tipo==="duelo"){ puxa(A.P,x.m,1.4); A.duelos++; }
  else if(op.tipo==="ultimo"){ A.ultimo=x.t; A.ultimoFeito=true; A.final=cap(A.foco.t)+" · "+minus(x.t); }
  puxa(A.P,dim,1.4); A.faltou=dim||"outra";
  if(A.num===0){ A.final=x.t; A.fim=true; }
  A.op=null; A.sel={};
  if(!A.fim && !rgMontaRodada(A)) rgEncerra(A);
  rgSalva();
  if(dim===null && RG.texto!==false && !A.fim) return rgEscrever("faltou");
  rgTela(); };

/* "Escrever o meu": escrever ou falar. O texto NUNCA fica guardado: o app tira dele só uma pista (motivo e sentido). */
const PISTA_MOT = {soc:/amig|famil|filh|net[oa]|marido|espos|namor|m[ãa]e\b|pai\b|irm[ãa]|gente|junt|convers|abra[çc]|vizinh|turma|pessoa/i,
  pau:/descans|paz|sossego|sil[êe]ncio|folga|relax|calm|sem pressa|dormir|cochil|ningu[ée]m|longe|respir/i,
  sen:/cheir|sabor|gost(o|inho)|som\b|m[úu]sica|cor(es)?\b|vento|mar\b|sol\b|pele|toque|[áa]gua|vista|luz|perfume/i,
  con:/comid|comer|presente|ganh|compr|dinheir|lanche|bolo|doce|roupa|pr[êe]mio/i,
  jei:/escolh|meu jeito|minha hora|quando eu quero|livre|liberdade|decid|do meu modo|eu mesma/i,
  des:/desafi|consegui|conseguir|superar|supera[çc]|vencer|venci|aprend|meta\b|dif[íi]cil|treinar|treino|competi|recorde/i};
const PISTA_SENT = {visao:/\bver\b|olhar|cor|paisagem|vista|p[ôo]r do sol|c[ée]u/i,audicao:/ouvir|som|m[úu]sica|barulho|cant/i,tato:/toque|pele|abra[çc]|[áa]gua|carinho|areia/i,
  olfato:/cheir|perfume|aroma/i,paladar:/comer|sabor|gost|comida|bolo|caf[ée]|doce/i,equilibrio:/dan[çc]|balan[çc]|bicicleta|rede|surf/i,corpo:/alongar|respir|corpo|caminh|correr|nadar/i};
function rgPistaLocal(v){ const m=MOTS.filter(k=>PISTA_MOT[k].test(v)), s=Object.keys(PISTA_SENT).filter(k=>PISTA_SENT[k].test(v));
  return {m:m.length===1?m[0]:m[0]||null, s:s[0]||null, de:"escrito", local:true}; }
window.rgEscrever = function(onde){ click(); if(RG.texto===true) return rgCaixaTexto(onde);
  rgModal(`<h3>Antes de escrever</h3><p>O que você escrever ou falar fica guardado só no seu celular. Para o app, vai só um resumo, sem o seu nome. Você pode apagar quando quiser.</p>
    <p class="rg-seguro">O 7entidos nunca pede senha, dinheiro nem dados do banco.</p>
    <div class="col"><button class="btn" type="button" onclick="rgTextoSim('${onde}')">Aceito</button><button class="btn sec" type="button" onclick="rgTextoNao()">Prefiro só escolher</button></div>`); };
window.rgTextoSim = function(onde){ click(); RG.texto=true; rgSalva(); rgCaixaTexto(onde); if(RG._falar){ RG._falar=false; setTimeout(()=>window.rgFala&&rgFala(),120); } };
window.rgTextoNao = function(){ click(); RG.texto=false; rgSalva(); rgFechaModal(); if(RG.atual&&!RG.atual.fim) rgRodada(); else rgTela(); };
function rgCaixaTexto(onde){
  const A=RG.atual, n=A?A.num:10, pode=!!(window.SpeechRecognition||window.webkitSpeechRecognition);
  const tit = onde==="momento" ? `Conte o seu momento` : onde==="faltou" ? `O que faltou? Conte do seu jeito` : (REGUA6&&PAR6[n]!=null?`O que é nota ${LABP(n)} para você? Conte do seu jeito`:`Qual é o seu ${LAB(n)}? Conte do seu jeito`);
  rgModal(`<h3>${tit}</h3>${pode?`<button class="mic" id="rgmic" type="button" onclick="rgFala()">🎤 Falar</button>`:`<p class="rg-nota">Para falar, toque no microfone do teclado.</p>`}
    <textarea id="rgtxt" maxlength="280" placeholder="Escreva aqui…" aria-label="Escreva aqui"></textarea>
    <p class="rg-seguro">O 7entidos nunca pede senha, dinheiro nem dados do banco.</p>
    <div class="col" style="margin-top:12px"><button class="btn" type="button" onclick="rgSalvaTexto('${onde}')">Pronto</button><button class="btn sec" type="button" onclick="rgFechaModal()">← Voltar</button></div>`);
  setTimeout(()=>{ const t=document.getElementById("rgtxt"); if(t&&!pode) t.focus(); },60);
}
window.rgFala = function(){ const b=document.getElementById("rgmic"), t=document.getElementById("rgtxt"); if(!b||!t) return; click();
  if(window._rgRec){ try{ window._rgRec.stop(); }catch(e){} window._rgRec=null; b.classList.remove("on"); b.textContent="🎤 Falar"; return; }
  try{ const S=window.SpeechRecognition||window.webkitSpeechRecognition, r=new S(); r.lang="pt-BR"; r.interimResults=false; r.continuous=false;
    const antes=t.value; r.onresult=e=>{ const fala=Array.from(e.results).map(x=>x[0].transcript).join(" "); t.value=(antes?antes+" ":"")+fala; };
    r.onend=()=>{ window._rgRec=null; b.classList.remove("on"); b.textContent="🎤 Falar"; };
    r.onerror=()=>{ rgAviso("Não deu para ouvir. Pode escrever?"); };
    window._rgRec=r; r.start(); b.classList.add("on"); b.textContent="● Ouvindo… toque para parar"; }catch(e){ rgAviso("Não deu para ouvir. Pode escrever?"); } };
window.rgSalvaTexto = function(onde){ const t=document.getElementById("rgtxt"); const v=String(t&&t.value||"").replace(/\s+/g," ").trim().slice(0,280);
  if(!v){ rgAviso("Escreva ou fale alguma coisa, ou toque em Voltar."); return; } click(); rgFechaModal(); if(window.rgAntes) rgAntes(); const A=RG.atual;
  /* V5 · Bloco 8: a frase inteira fica SÓ no celular, num lugar separado (FICHA.frases). Na régua e na ficha fica só o resumo em peças. */
  const frId = window.FICHA&&FICHA.frases ? FICHA.frases.guarda(v,{onde:onde==="momento"?"momento":"regua",fase:3,numero:A?A.num:null}) : null;
  const pecas = window.FICHA&&FICHA.pecasDe ? FICHA.pecasDe(v) : null;
  const usa = p => {
    if(p&&pecas){ if(!p.s&&pecas.sentidos[0]) p.s=pecas.sentidos[0]; if(!p.m&&pecas.motivo) p.m=pecas.motivo; }
    setTimeout(()=>rgAvisoFrase(frId),500);
    if(onde==="momento"){ A.momento={pista:p,pecas,frase:frId}; A.momentoFeito=true; rgSalva(); return rgTela(); }
    rgContaRodada(); A.rodadas++; A.pistas.push(Object.assign({onde,rodada:A.op?A.op.tipo:null},p)); A.hist.push({tipo:"escrito",onde,m:p.m,s:p.s});
    const op=A.op;
    if(onde==="faltou"){ puxa(A.P,p.m,1.4); }
    else if(!A.foco || (op&&op.tipo==="mm") || (op&&op.tipo==="leve")){ A.foco={t:"o que você contou",s:p.s,o:"eu",m:p.m}; if(PREVIA&&frId) A.foco.fr=frId; puxa(A.P,p.m,1.6); }
    else if(op&&op.tipo==="porque"){ if(p.m) escolheMot(A.P,p.m); A.porque={t:"o que você contou",m:p.m}; if(PREVIA&&frId) A.porque.fr=frId; A.porqueFeito=true; }
    else { puxa(A.P,p.m,1.8); if(op&&op.tipo==="ultimo"){ A.ultimoFeito=true; A.final=cap(A.foco.t)+" · do jeito que você contou"; } else A.duelos = PREVIA ? 9 : A.duelos+1; }   /* 10/12 · S6 (Vera: "a pergunta se repete"), só na prévia: se ela respondeu o duelo com as palavras dela, não vem outro duelo */
    A.op=null; A.sel={};
    if(A.num===0){ A.final="o que você contou"; A.fim=true; }
    else if(!A.fim && !rgMontaRodada(A)) rgEncerra(A);
    rgSalva(); rgTela(); };
  if(window.rgIA && rgIA.pode(A)) return rgIA.pista(v,A).then(p=>usa(p||rgPistaLocal(v)));
  usa(rgPistaLocal(v)); };
/* V5 · Bloco 8: logo depois que ela escreve ou fala, o botão "Apagar" (a mensagem fica até ela tocar) */
function rgAvisoFrase(id){ if(!id) return; document.querySelectorAll(".rg-aviso").forEach(x=>x.remove()); const d=document.createElement("div"); d.className="rg-aviso"; d.setAttribute("role","status");
  d.innerHTML=`<p>Guardei só no seu celular.</p><div class="rg-conta"><button class="btn" type="button">Ok</button><button class="btn sec" type="button">${PREVIA?"Apagar":"Apagar o que escrevi"}</button></div>`;
  const [ok,ap]=d.querySelectorAll("button"); ok.onclick=()=>{ click(); d.remove(); };
  ap.onclick=()=>{ click(); if(window.FICHA) FICHA.frases.apaga(id); d.remove(); if(PREVIA&&RG.atual&&!RG.atual.fim){ try{ rgTela(); }catch(e){} } rgAviso("Pronto, apaguei."); };
  /* 10/12 · S6 (Vera: "o aviso cobre os botões"), só na prévia: o aviso entra no alto da tela, logo abaixo do número, em vez de flutuar por cima das opções */
  const pal=PREVIA&&document.getElementById("palco"), tit=pal&&pal.querySelector(".rg-tit");
  if(tit){ d.classList.add("rg-aviso-in"); tit.after(d); } else document.body.appendChild(d); }
window.rgAvisoFrase = rgAvisoFrase;
window.rgPula0 = function(){ click(); const A=RG.atual; A.pulou=true; A.final=null; A.fim=true; A.palavraFeita=true; rgSalva(); rgFechaNumero(); };

/* =================== BLOCO C · FIM DE CADA NÚMERO =================== */
/* 6 a 10: "Um momento real" (opcional) → palavra do sentimento → fecha o número (estrelinha, mandala, baú) */
const MOMENTO_SUG = ["Foi numa viagem","Foi em casa, num dia comum","Foi com alguém especial","Foi faz pouco tempo","Foi quando eu era criança"];
function rgFimEtapa(){ const A=RG.atual, n=A.num;
  if(n>=6 && !A.momentoFeito && (!CORR || n===10)) return rgMomento();   /* 10/12 · item 9 (prévia): o "momento real" só no 10 */
  if(!A.palavraFeita && NA3 && !NA3_PONTA(n)) A.palavraFeita=true;   /* encurtar F3: o sentimento só no 10 e no 0-1 */
  if(!A.palavraFeita) return rgPalavra();
  rgFechaNumero(); }
/* Bloco 4 (V4): o principal é CONTAR (escrever ou falar); as sugestões são só uma ajuda. "Agora não" grande e visível. */
function rgMomento(){ const A=RG.atual, n=A.num; rgTopo(LABT(n)+" · "+NOM(n));
  const pode = RG.texto!==false;
  mostra(`<div class="rg-tit pq">${LABT(n)}<small>${NOM(n)}</small></div>
    ${REGUA6?"":`<p class="rg-seu">Seu ${n}: “${esc(A.final||"")}”</p>`}
    ${rgFaltamHTML(A)}
    <h2 class="rg-q">Você lembra de um momento real assim?</h2>
    <p class="rg-dica">Conte para a gente do seu jeito.</p>
    <div class="rg-conta">${pode?`<button class="btn" type="button" onclick="rgMomentoConta(false)">✎ Escrever</button><button class="btn" type="button" onclick="rgMomentoConta(true)">🎤 Falar</button>`
      :`<button class="btn" type="button" onclick="rgMomentoConta(false)">Quero contar</button>`}</div>
    <p class="rg-ajuda">Se quiser uma ajuda, toque numa ideia:</p>
    <div class="rg-sugs">${MOMENTO_SUG.map((t,i)=>`<button type="button" onclick="rgMomentoSug(${i})">${t}</button>`).join("")}</div>
    <div style="margin-top:16px"><button class="btn sec rg-agoranao" type="button" onclick="rgMomentoPula()">Agora não</button></div>`); }
window.rgMomentoConta = function(falar){ click(); if(RG.texto!==true){ RG._falar=falar; return rgEscrever("momento"); }
  rgCaixaTexto("momento"); if(falar) setTimeout(()=>window.rgFala&&rgFala(),120); };
window.rgMomentoSug = function(i){ click(); vibra(10); if(window.rgAntes) rgAntes(); const A=RG.atual; A.momento={sugestao:MOMENTO_SUG[i]}; A.momentoFeito=true; rgSalva(); rgTela(); };
window.rgMomentoPula = function(){ click(); if(window.rgAntes) rgAntes(); const A=RG.atual; A.momentoFeito=true; rgSalva(); rgTela(); };
function rgPalavra(){ const A=RG.atual, n=A.num, k=corNum(n); rgTopo(LABT(n)+" · "+NOM(n));
  mostra(`<div class="rg-tit pq">${LABT(n)}<small>${NOM(n)}</small></div>
    ${rgFaltamHTML(A,true)}
    <h2 class="rg-q">Quando algo é ${REGUA6&&PAR6[n]!=null?"nota "+LABP(n):"o seu "+LAB(n)}, você fica…</h2>
    <div class="rg-palavras${palavrasDe(n).every(w=>PALAVRA_FOTO.has(slugP(w)))?" comfoto":""}" style="--k:${k}">${palavrasDe(n).map((w,i)=>`<button type="button" onclick="rgPalavraEsc(this,${i})">${PALAVRA_FOTO.has(slugP(w))?`<img src="${fotoPalavra(w)}" alt="" onerror="this.remove()">`:""}<span>${w}</span></button>`).join("")}</div>
    <button class="rg-volta" type="button" onclick="rgPalavraEsc(null,-1)">Seguir sem escolher</button>`); }
window.rgPalavraEsc = function(b,i){ if(ocupado) return; if(window.rgAntes) rgAntes(); window.SALVO=!!b; click(); vibra(10); const A=RG.atual;
  if(b){ b.classList.add("sel"); A.palavra=palavrasDe(A.num)[i]; } A.palavraFeita=true; rgSalva(); ocupado=true; setTimeout(()=>{ ocupado=false; rgFechaNumero(); },b?420:0); };

function rgFechaNumero(){ const A=RG.atual, n=A.num;
  RG.feitos[n]=rgHoje();
  const om=ordemP(A.P||P0());
  RG.reg[n]={base:A.foco?A.foco.t:null, sit:A.foco&&A.foco.sit||null, sentido:A.foco&&A.foco.s||null, porque:A.porque?A.porque.t:null, motivo:A.motivo||om[0], certeza:+((A.P||P0())[A.motivo||om[0]]).toFixed(2), P:Object.fromEntries(MOTS.map(m=>[m,+((A.P||P0())[m]).toFixed(3)])), final:A.final||null, menos:A.menos||null, palavra:A.palavra||null, momento:A.momento||null, pistas:A.pistas||[], hist:A.hist, rodadas:A.rodadas, pulou:!!A.pulou, quando:rgHoje()};
  RG.atual=null; RG.ultimo=n; if(!A.pulou) rgMotDepoisDe(n); rgSalva(); vibra([12,40,20]); rgSomFaixa(n); rgAberto=n;   /* 08/12 · prévia: Level win curto ao fechar um número */
  /* 22/12 · Vera (Luzia 5.3): na Luzia, a tela "Mais um número" só aparece no 1º e no último número; nos outros, a barra da régua acende e segue sozinha */
  if(window.AMBIENTE==="luzia" && !A.pulou && !rgReguaPronta() && Object.keys(RG.feitos).length>1){ rgTopo();
    try{ if(window.plantaFolhaHTML){ if(NA3&&![10,5,1].includes(n)) FICHA.folha("f3:"+n); else plantaFolhaHTML("f3:"+n); } }catch(e){}
    mostra(`<div class="rot" id="lzacende">Mais um número na sua régua</div>${rgBarra()}${(rgAberto=null,rgBarra11({nova:n}))}<h2 style="margin-top:10px">${REGUA6&&PAR6[n]!=null?"A nota "+LABP(n)+" está na sua régua.":"Seu "+LAB(n)+" está na régua."}</h2>`);
    setTimeout(()=>{ if(document.getElementById("lzacende")) rgTela(); },1800); return; }
  rgTopo();
  mostra(`<div class="rot">Mais um número na sua régua</div>
    <div class="rg-tit" style="font-size:44px;margin-top:8px;color:${COR_NUM[n]}">${LABT(n)}<small>${NOM(n)}</small></div>
    ${rgReforco(n,A)}
    ${rgEstrela(true)}${rgBarra()}
    <h2 style="margin-top:10px">${rgReguaPronta()?"Você completou a sua régua, do 10 ao 0.":A.pulou?"Tudo bem pular o 0.":(REGUA6&&PAR6[n]!=null?"A nota "+LABP(n)+" está na sua régua.":"Seu "+LAB(n)+" está na régua.")}</h2>
    ${(rgAberto=null,rgBarra11({nova:n}))}
    ${window.plantaFolhaHTML&&!A.pulou?(NA3&&![10,5,1].includes(n)?(()=>{ try{ FICHA.folha("f3:"+n); }catch(e){} return ""; })():plantaFolhaHTML("f3:"+n)):""}
    ${rgFaltamNums()}
    <div style="margin-top:12px"><button class="btn" type="button" onclick="click();rgTela()">Seguir</button></div>`); }   /* 10/12 · hackathon (regra do app): sai o "Abrir o baú surpresa" (abria a cobrança no meio da régua) e o compartilhar do meio da fase; entra "faltam N números" */
function rgFaltamNums(){ try{ const f=typeof window.rgFaltaRegua==="function"?window.rgFaltaRegua():0; if(!f) return ""; const prox=JOGAVEIS.find(n=>RG.feitos[n]==null);
  return `<p class="rg-faltam">${f===1?"Falta 1 número":"Faltam "+f+" números"} na sua régua.${prox!=null?(LIVRE?` Próximo: ${REGUA6&&PAR6[prox]!=null?"a nota "+LABP(prox):"o seu "+LAB(prox)}.`:` Amanhã tem ${REGUA6&&PAR6[prox]!=null?"a nota "+LABP(prox):"o seu "+LAB(prox)}.`):""}</p>`; }catch(e){ return ""; } }

/* Bloco 3: a Brisa dá uma frase curta de reforço sobre o que ela fez, ao fechar cada número */
const REFORCO = {
 10:"Você escolheu com calma. Seu 10 está guardado!",
 9:"Muito bem! Agora eu sei o que é quase perfeito para você.",
 8:"Mais um degrau! Seu 8 já tem nome.",
 7:"Isso! Você está montando a régua do seu jeito.",
 6:"Ótimo. Até as coisas leves contam, e você percebeu.",
 5:"Perfeito. Saber o que é \"tanto faz\" também me ajuda muito.",
 4:"Pronto. Conhecer o que é sem graça também é se conhecer.",
 3:"Feito! O que te chateia também tem lugar na régua.",
 2:"Obrigada por olhar para isso com coragem.",
 1:"Você foi até o fim. Isso ajuda muito.",
 0:"Pronto. O mais difícil ficou para trás."
};
/* 02/12: falas gravadas. 10 → brisa-025 … 0 → brisa-035; pulou → 036; contou do seu jeito → 037 */
function rgReforco(n,A){ const pulou=A&&A.pulou, conta=!pulou&&A&&A.pistas&&A.pistas.length;
  const t = pulou ? "Tudo bem pular. A régua continua sua." : (conta ? "Você contou do seu jeito, e isso vale muito. Está guardado!" : REFORCO[n]);
  const arq = pulou ? "brisa-036.mp3" : conta ? "brisa-037.mp3" : (REFORCO[n]!=null ? "brisa-0"+(35-n)+".mp3" : "");
  /* 04/12 noite (Daniel, itens 10 e 24): só a voz da Brisa, que entra sozinha. Sem a foto dela e sem a frase escrita.
     No fim da fala aparece o "Ouvir a Brisa de novo". A frase fica escondida só para leitores de tela. */
  /* 22/12 · Vera (Yara 2.2, Luzia 5.3): só a voz deixava um buraco na tela. Na Yara e na Luzia a frase da Brisa aparece escrita, com som ou sem som,
     e o "Ouvir a Brisa de novo" fica dentro do mesmo cartão, sem empurrar a tela. A Duda não muda. */
  if(window.AMBIENTE!=="duda" && t) return `<div class="rg-reforco f9-brisa"><img src="${BRISA}" alt="Brisa"><div><p><small>Brisa</small>${esc(t)}</p>${arq&&window.botaoBrisa?botaoBrisa(arq,t):""}</div></div>`;
  return arq&&window.botaoBrisa ? botaoBrisa(arq,t) : `<p class="rg-dica">${esc(t)}</p>`; }

/* =================== BLOCO 10 (V4) · RECOMPENSA SEM COMPETIÇÃO: IMAGEM PARA MANDAR NO WHATSAPP ===================
   Só o progresso (bolinhas acesas e a estrelinha), sem as respostas dela, sem pontos e sem ranking. Com o canal do YouTube. */
const YT_LINK = "https://www.youtube.com/@7Entidos";
function rgImagemRegua(){ const W=1080,H=1350, cv=document.createElement("canvas"); cv.width=W; cv.height=H; const g=cv.getContext("2d");
  const fundo=g.createLinearGradient(0,0,0,H); fundo.addColorStop(0,"#1d2b6b"); fundo.addColorStop(.5,"#111b3d"); fundo.addColorStop(1,"#0a1128"); g.fillStyle=fundo; g.fillRect(0,0,W,H);
  g.textAlign="center"; g.fillStyle="#f5c542"; g.font="600 64px Fraunces, Georgia, serif"; g.fillText("7entidos",W/2,150);
  g.fillStyle="#f4ecdc"; g.font="800 64px Manrope, system-ui, sans-serif"; g.fillText("Minha régua está crescendo",W/2,330);
  const feitos=rgFeitos().length; g.font="600 40px Manrope, system-ui, sans-serif"; g.fillStyle="#e4e8f6"; g.fillText("Mais um pedacinho de mim, no meu ritmo.",W/2,400);
  /* estrelinha */
  const t=180+feitos*22, cx=W/2, cy=650; g.save(); g.translate(cx-t/2,cy-t/2); g.scale(t/24,t/24); g.fillStyle="#f5c542"; g.shadowColor="#f5c542"; g.shadowBlur=2;
  g.fill(new Path2D("M12 1.6l2.9 6.6 7.1.6-5.4 4.7 1.7 7-6.3-3.8-6.3 3.8 1.7-7L2 8.8l7.1-.6z")); g.restore();
  /* as 11 bolinhas, do 0 ao 10 */
  const r=34, gap=88, x0=W/2-gap*5; for(let n=0;n<=10;n++){ const x=x0+n*gap, y=960, ok=RG.feitos[n]!=null;
    g.beginPath(); g.arc(x,y,r,0,Math.PI*2); g.fillStyle=ok?COR_NUM[n]:"rgba(228,232,246,.14)"; g.fill(); g.lineWidth=4; g.strokeStyle=ok?COR_NUM[n]:"rgba(228,232,246,.45)"; g.stroke();
    g.fillStyle=ok?"#0a1128":"#e4e8f6"; g.font="800 30px Manrope, system-ui, sans-serif"; g.fillText(String(n),x,y+11); }
  g.fillStyle="#f4ecdc"; g.font="600 40px Manrope, system-ui, sans-serif"; g.fillText("A vida é feita de boas sensações.",W/2,1150);
  g.fillStyle="#f5c542"; g.font="700 36px Manrope, system-ui, sans-serif"; g.fillText("Assista no YouTube: youtube.com/@7Entidos",W/2,1240);
  return new Promise(ok=>cv.toBlob(b=>ok(b),"image/png")); }
window.rgImagemRegua = rgImagemRegua;
window.rgCompartilhaRegua = function(){ click&&click(); const txt="Estou montando a minha régua das boas sensações no 7entidos. Assista no YouTube: "+YT_LINK;
  rgImagemRegua().then(blob=>{ const f=blob&&new File([blob],"minha-regua-7entidos.png",{type:"image/png"});
    if(f&&navigator.canShare&&navigator.canShare({files:[f]})) return navigator.share({files:[f],text:txt}).catch(()=>{});
    /* sem o "compartilhar" do celular: baixa a imagem e abre o WhatsApp com o texto */
    if(blob){ const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download="minha-regua-7entidos.png"; document.body.appendChild(a); a.click(); a.remove(); }
    window.open("https://wa.me/?text="+encodeURIComponent(txt),"_blank","noopener"); rgAviso("A imagem foi baixada. É só anexar no WhatsApp."); }); };

/* =================== BLOCO D · BAÚ SURPRESA =================== */
/* sorteio de verdade: 1 em cada 5 vem vazio */
function rgSorteio(){ try{ const a=new Uint32Array(1); crypto.getRandomValues(a); return a[0]/4294967296; }catch(e){ return Math.random(); } }
/* 10/12 · Vicente 3.4 (só na prévia): o baú traz uma DESCOBERTA DELA, feita com as respostas dos números já fechados
   (o motivo que mais pesou no 6 a 10). Ex.: "O seu 10 e o seu 8 sempre têm gente junto." Cada descoberta aparece uma vez;
   sem descoberta nova, volta a curiosidade de antes. Nunca vem vazio quando há uma descoberta. */
const DESC_COISA = {soc:["tem gente junto","têm gente junto"], pau:["tem uma pausa pra você","têm uma pausa pra você"], sen:["começa por uma sensação","começam por uma sensação"],
  con:["tem um agrado no fim","têm um agrado no fim"], jei:["é do seu jeito","são do seu jeito"], des:["tem um desafio que você vence","têm um desafio que você vence"]};
function rgDescoberta(){ if(typeof PREVIA==="undefined"||!PREVIA) return null;
  const por={}; [10,9,8,7,6].forEach(n=>{ const r=RG.reg[n]; if(r&&!r.pulou&&r.motivo&&DESC_COISA[r.motivo]) (por[r.motivo]=por[r.motivo]||[]).push(n); });
  const m=Object.keys(por).sort((x,y)=>por[y].length-por[x].length||Math.max(...por[y])-Math.max(...por[x]))[0]; if(!m) return null;
  const ns=por[m].slice(0,3), chave=m+":"+ns.join(","); if((RG.bauDesc||[]).includes(chave)) return null;
  const quem=ns.length===1?"O seu "+ns[0]:ns.slice(0,-1).map(n=>"o seu "+n).join(", ").replace(/^o/,"O")+" e o seu "+ns[ns.length-1];
  return {chave,m,txt:quem+(ns.length>1?" sempre ":" ")+DESC_COISA[m][ns.length>1?1:0]+"."}; }
function rgDescHTML(d){ return `<div class="rg-curio2 rg-desc"><span class="rg-dic">${window.ICONE7?ICONE7(d.m,"g"):""}</span><div class="rg-ctx"><b>Uma descoberta sua</b><p>${esc(d.txt)}</p></div></div>`; }
window.rgAbreBau = function(b){ if(b.dataset.aberto) return; b.dataset.aberto="1"; click(); vibra([10,30,10]); b.classList.add("abre");
  const desc=rgDescoberta(); const vazio = !desc && rgSorteio() < 0.2; RG.bau=(RG.bau||0)+1;
  let html; if(desc){ html=rgDescHTML(desc); (RG.bauDesc=RG.bauDesc||[]).push(desc.chave); }
  else if(vazio){ html=`<div class="rg-curio">${BAU_VAZIO}</div>`; }
  else { html=rgCurio(RG.curIdx,"Curiosidade"); RG.curIdx++; }
  (RG.bauHist=RG.bauHist||[]).push(vazio?"vazio":"cheio"); rgSalva();
  setTimeout(()=>{ const ar=document.getElementById("rgbauarea"); if(ar) ar.innerHTML=html; },650); };

/* =================== BLOCO C · TESTE DE COERÊNCIA (escondido) =================== */
/* no máximo 1 por dia, a partir do dia 3. Pergunta de novo um número já feito, como se fosse uma pergunta comum.
   Se a resposta mudar, vira uma "pista fraca", guardada para a Fase 4 (não aparece para a pessoa). */
function rgPrecisaCoerencia(){ if(rgDia()<3) return false; const h=rgHoje(); if(RG.coer[h]) return false;
  return Object.keys(RG.reg).some(n=>RG.reg[n]&&RG.reg[n].final&&!RG.reg[n].pulou&&!(RG.reg[n].reteste)); }
function rgCoerencia(){
  const cands=Object.keys(RG.reg).filter(n=>RG.reg[n]&&RG.reg[n].final&&!RG.reg[n].pulou&&!RG.reg[n].reteste);
  const n=+cands[Math.floor(rgSorteio()*cands.length)], r=RG.reg[n]; RG.coerAtual=n; rgSalva();
  rgTopo("sua régua");
  mostra(`<div class="rot">Fase 3 · A sua régua</div>
    <h2 class="rg-q">Rapidinho: onde fica isso na sua régua?</h2>
    <h2 class="rg-sit">“${esc(r.final)}”</h2>
    <div class="rg-esc" style="--k:#f5c542">${[0,1,2,3,4,5,6,7,8,9,10].map(v=>`<button type="button" onclick="rgCoerResp(this,${v})" aria-label="${v}">${v}</button>`).join("")}</div>`); }
window.rgCoerResp = function(b,v){ if(ocupado) return; ocupado=true; click(); vibra(8+v); b.classList.add("sel"); if(window.rgAntes) rgAntes(); rgContaRodada();
  const n=RG.coerAtual, r=RG.reg[n], h=rgHoje(); RG.coer[h]={num:n,resposta:v}; r.reteste={dia:h,resposta:v};
  /* "muda muito" = 2 números ou mais de diferença: vira pista FRACA para a Fase 4 (nunca aparece para ela) */
  if(Math.abs(v-n)>=2) RG.pistasFracas.push({num:n,item:r.final,motivo:r.motivo||null,antes:n,agora:v,dia:h,forca:"fraca"});
  delete RG.coerAtual; rgSalva(); setTimeout(()=>{ ocupado=false; rgTela(); },420); };

/* =================== BLOCO D · FIM DO DIA =================== */
function rgFimDia(nova){ rgTopo("até amanhã");
  mostra(`<div class="rg-entrada">${rgFogoHTML()}<div class="rot">Fase 3 · A sua régua</div>${rgMandala(nova)}${rgEstrela(nova)}${rgBarra()}
    <h2 style="margin-top:12px">${FIM_DIA}</h2>
    ${RG.lembrete?`<p class="sub">Combinado. Quando o app estiver na loja, eu te lembro.</p>`:`<button class="rg-volta" type="button" onclick="rgLembrete()">🔔 Quero um lembrete amanhã</button>`}
    <div><button class="btn sec" style="margin-top:14px" type="button" onclick="click();f3Mapa3()">Voltar ao mapa da Fase 3</button></div>
    ${rgPreviaBotoes()}</div>`); }
/* lembrete só se a pessoa pedir. As notificações só são enviadas quando o app estiver na loja; até lá, só guarda o pedido. */
window.rgLembrete = function(){ click(); RG.lembrete=true; rgSalva();
  /* não pede permissão de notificação agora: as notificações só ligam quando o app estiver na loja (o pedido fica guardado) */
  rgFimDia(); };

/* =================== BLOCO D · TELA FINAL DA FASE 3 (neutra) =================== */
/* Não revela o que a Brisa descobriu. O palpite da Brisa e "Suas pistas" ficam para a Fase 4. */
function rgFimFase(){ rgTopo("régua montada");
  mostra(`<div class="rot">Fase 3 · A sua régua</div>${rgEstrela()}${rgBarra()}
    <h2>Sua régua está montada.</h2>${FASES_SEPARADAS?"":`<p class="sub">Na próxima fase, você confere o que eu percebi.</p>`}
    <div style="margin-top:14px"><button class="btn" type="button" onclick="click();${FASES_SEPARADAS?"rgFimFase3()":"f3Mapa3()"}">Seguir</button></div>
    ${rgPreviaBotoes()}`); }

/* =================== BLOCO 7 (V4) · FASE 3 MAIS VIVA =================== */
/* 1. Formatos que mudam a cada rodada (nunca dois iguais seguidos): escolher 1 de 5 (lista), "isto ou aquilo" (duas cartas),
      deslizar de 0 a 10 e responder por foto. O "deslizar" é a rodada de confirmação: onde fica, na régua, o que ela montou. */
window.rgRodadaExtra = function(A){ const n=A.num;
  if(A.confirmou || n<5 || !A.foco || A.rodadas>=MAX_RODADAS(n)) return null;
  if(n>=6 && !A.ultimoFeito) return null;
  if(RG.ultFmt==="deslizar") return null;
  if(n!==10 || NA3) return null;   /* encurtar F3: sai "É 10 mesmo?" · 10/12 · Vicente 3.1: não pergunta de novo onde fica o que ela acabou de dizer; só o 10 confere: "É 10 mesmo?" */
  return {tipo:"deslizar", itens:[{t:A.final||cap(A.foco.t)+(A.porque?" · "+minus(A.porque.t):""),s:A.foco.s,o:"conf"}]}; };
window.rgDeslizarHTML = function(A,op){ const v=A.sel&&A.sel.v!=null?A.sel.v:null, k=COR_NUM[A.num];
  if(A.num===10) return `<div class="rg-confcard">“${esc(rgDela(A,op.itens[0].t)).replace(/^“|”$/g,"")}”</div>
  <div class="rg-dez"><button type="button" class="btn" onclick="rgDesliza(10)">Sim</button><button type="button" class="btn sec" onclick="rgDesliza(9)">Quase</button></div>`;
  return `<div class="rg-confcard">“${esc(rgDela(A,op.itens[0].t)).replace(/^“|”$/g,"")}”</div>
  <div class="rg-desl" style="--k:${k}">
    <input type="range" min="0" max="10" step="1" value="${v==null?5:v}" class="${v==null?"vazio":""}" id="rgrange" aria-label="Arraste de 0 a 10" oninput="rgDesliza(+this.value,1)" onchange="rgDeslPronto()">
    <div class="rg-desl-n">${[0,1,2,3,4,5,6,7,8,9,10].map(x=>`<button type="button" class="${v===x?"sel":""}" onclick="rgDesliza(${x})" aria-label="${x}">${x}</button>`).join("")}</div>
  </div>
  `; };   /* 04/12 noite (Daniel, item 13): sem o "Pronto": tocou no número (ou soltou a bolinha), já passa */
window.rgDesliza = function(x,doRange){ const A=RG.atual; A.sel=A.sel||{}; A.sel.v=x; A.sel.um=0; if(!doRange) click(); vibra(6+x); if(!doRange) rgSomNota(x);
  const r=document.getElementById("rgrange"); if(r){ r.value=x; r.classList.remove("vazio"); }
  document.querySelectorAll(".rg-desl-n button").forEach((b,i)=>b.classList.toggle("sel",i===x));
  rgSalva(); if(!doRange) setTimeout(()=>window.rgDeslPronto(),450); };
window.rgDeslPronto = function(){ const A=RG.atual; if(!A||!A.op||A.op.tipo!=="deslizar"||!A.sel||A.sel.v==null||ocupado) return; ocupado=true; click(); rgReage(A.foco);
  setTimeout(()=>{ ocupado=false; rgResponde(); },350); };
window.rgRespDeslizar = function(A){ const v=A.sel.v, n=A.num; A.confirmou=true; A.confirma=v; A.hist.push({tipo:"deslizar",valor:v});
  if(Math.abs(v-n)<=1){ const [m]=ordemP(A.P); puxa(A.P,m,1.2); }
  else (RG.pistasFracas=RG.pistasFracas||[]).push({num:n,item:A.final||null,antes:n,agora:v,dia:rgHoje(),forca:"fraca",de:"confirmação"}); };

/* 3. Reação da tela a cada resposta, sem revelar nada: luz da cor do sentido + som curto + vibração */
window.rgReage = function(x){ let cor=null;
  if(x&&x.s) cor=corSent(x.s);
  else if(x&&x.m&&RG.motFila&&RG.motFila[0]&&typeof SIT!=="undefined"&&SIT[RG.motFila[0]]) cor=corSent(SIT[RG.motFila[0]].sent[0]);
  else if(RG.atual&&RG.atual.foco&&RG.atual.foco.s) cor=corSent(RG.atual.foco.s);
  cor=cor||"#f5c542";
  const d=document.createElement("div"); d.className="rg-luz"; d.style.setProperty("--k",cor); document.body.appendChild(d); setTimeout(()=>d.remove(),900);
  try{ if(window.SFX) SFX("plim"); else { tom(784,.22); setTimeout(()=>tom(1046,.28),90); } }catch(e){} vibra([12,30,12]); };   /* 08/12 · prévia: Gentle Reminder Chime */

/* 4. Algo diferente entre um dia e outro: ao abrir o dia seguinte, antes das perguntas, uma surpresa curta
      (curiosidade da ciência dos sentidos, 30 segundos de Momento de sentir ou o baú). Vale também para quem paga e avança dias. */
const VIAGEM30 = ["Feche os olhos por um instante.","Puxe o ar devagar pelo nariz.","Lembre de um lugar onde você se sente bem.","Repare numa cor, num som e num cheiro desse lugar.","Abra os olhos devagar. Vamos?"];
function rgPrecisaSurpresa(){ return !!(RG.primeiroDia && rgDia()>1 && RG.surpresa!==rgHoje() && RG.entrada!==rgHoje()); }
function rgSurpresa(){ window.RG_TELA="surpresa"; const tipo=["curiosidade","viagem","bau"][(rgDia()-2)%3]; RG.surpresaTipo=tipo; rgSalva(); rgTopo("surpresa");
  if(tipo==="viagem") return rgViagem30(0);
  if(tipo==="bau") return mostra(`<div class="rot">Surpresa do dia</div><h2>Tem um baú esperando você.</h2>
      <div id="rgbauarea"><button class="rg-bau" type="button" onclick="rgAbreBau(this)"><span>${window.IC7?IC7("🎁","presente"):"🎁"}</span>Abrir o baú</button></div>
      <div style="margin-top:14px"><button class="btn" type="button" onclick="rgFimSurpresa()">Seguir</button></div>`);
  const cu=rgCurio(RG.curIdx,"Você sabia?"); RG.curIdx++; rgSalva();
  mostra(`<div class="rot">Surpresa do dia</div>${cu}
    <div style="margin-top:14px"><button class="btn" type="button" onclick="rgFimSurpresa()">Seguir</button></div>`); }
function rgViagem30(i){ mostra(`<div class="rot">Momento de sentir</div><div class="viagem" style="--c:#f5c542;min-height:auto"><div class="vlua"></div>
    <p class="vleg on">${esc(VIAGEM30[i])}</p></div>
    <div style="margin-top:14px"><button class="btn" type="button" onclick="${i<VIAGEM30.length-1?`click();rgViagemPasso(${i+1})`:"rgFimSurpresa()"}">${i<VIAGEM30.length-1?"Próximo":"Seguir"}</button></div>`); }
window.rgViagemPasso = rgViagem30;
window.rgFimSurpresa = function(){ click(); RG.surpresa=rgHoje(); rgSalva(); rgTela(); };

/* 5. Barra do dia SEM número: "Fase 3 · hoje" com 5 pontinhos que acendem. Nunca mostra contagem de perguntas. */
function rgDots(){ const k=Math.min(5,rgHojeN()); return `<span class="rg-dots" aria-label="Respostas de hoje">${[0,1,2,3,4].map(i=>`<i class="${i<k?"on":""}"></i>`).join("")}</span>`; }

/* =================== BLOCO 6 (V4) · LIGAR A RÉGUA AOS MOTIVOS (análise da função) =================== */
/* Logo depois de cada número fechado: 1 ou 2 situações dos motivos ligadas ao que ela escolheu naquele número.
   Primeiro as situações das fotos que ela escolheu na Fase 1, depois as gerais. Pergunta: "O que mais te faz bem quando você [situação]?"
   A 2ª escolha é opcional e vale meio ponto. O app para quando tem certeza (mínimo 6, máximo 15 situações na fase toda).
   Régua + motivos somam no máximo 5 respostas por dia. Se a régua já mostrou o motivo com certeza naquele assunto, a situação é pulada.
   As 32 situações são as que já existem no app (aprovadas, não mudam). Aqui só entra o jeito de dizer "quando você ...". */
const VOCE = {praia:"vai à praia",cafe:"toma um café da tarde",samba:"vai a uma roda de samba ou a um show",plantas:"cuida das plantas",bike:"anda de bicicleta",
 feira:"vai à feira",salao:"vai ao salão de beleza",novela:"vê novela ou série",hidro:"faz hidroginástica",cozinhar:"cozinha uma receita especial",
 orla:"caminha na orla",padaria:"vai à padaria de manhã",decorar:"arruma um cantinho da casa",viagem:"faz uma viagem curta",compras:"passeia numa loja ou no shopping",
 ceu:"olha o céu estrelado",arte:"vê arte colorida pela rua",fotos:"vê fotos antigas de família",mar:"ouve o som do mar",chuva:"ouve a chuva no telhado",
 silencio:"fica em silêncio",cobertor:"se enrola num cobertor macio",agua:"entra numa água bem fresquinha",abraco:"ganha um abraço apertado",comidavo:"come comida de vó",
 perfume:"sente o perfume de alguém querido",danca:"dança",rede:"balança numa rede",prancha:"rema em pé numa prancha",alongar:"alonga o corpo",
 correr:"corre ou caminha rápido",respirar:"deita e respira fundo"};
const MOT_MIN=6, MOT_MAX=15, MOT_CERTEZA=.75;
const temF3 = () => typeof f3Carrega==="function" && typeof SIT!=="undefined";
function rgF3(){ f3Carrega(); F3.seq=F3.seq||[]; F3.r=F3.r||{}; F3.cob=F3.cob||{}; return F3; }
const motFeitas = () => temF3() ? rgF3().seq.length : 0;
/* as chances dos 5 motivos: as situações respondidas (força do "cérebro") + o porquê dos números bons da régua (meia força) */
function rgMotChances(){ const F=rgF3(), P=P0();
  F.seq.forEach(id=>{ const v=F.r[id]; if(!v||v.n) return; escolheMot(P,v.a,1); if(v.b) escolheMot(P,v.b,.5); });
  Object.values(F.cob).forEach(v=>{ if(v&&v.a) escolheMot(P,v.a,.5); });
  [6,7,8,9,10].forEach(n=>{ const r=RG.reg[n]; if(r&&r.motivo&&!r.pulou&&r.certeza>=.5) escolheMot(P,r.motivo,.5); });
  return P; }
function rgMotivosOk(){ if(!temF3()) return true; const P=rgMotChances(), [a]=ordemP(P), k=motFeitas();
  return k>=MOT_MAX || (k>=MOT_MIN && P[a]>=MOT_CERTEZA); }
/* a situação ligada à escolha daquele número */
function rgSitDe(n){ const r=RG.reg[n]; if(!r) return null; if(r.sit&&SIT[r.sit]) return r.sit;
  const f1=typeof SIT_FASE1!=="undefined"&&r.base?SIT_FASE1[r.base]:null; return f1&&SIT[f1]?f1:null; }
/* 01/12 · Fase 4 no ar · rede de segurança das fotos (igual à da régua):
   1. a foto da Fase 1 que ELA escolheu e leva a esta situação (como antes);
   2. a foto da situação (fotos-canva/sit-<id>.jpg), se já existe;
   3. senão, a foto da Fase 1 com o mesmo assunto (céu, mar, chuva, abraço...);
   4. sem nenhuma foto, a situação não aparece no app do ar (volta sozinha quando a foto sit-<id>.jpg chegar).
   Na prévia (sem ?publico) nada se esconde. */
const SIT_SEM_FOTO = new Set(PREVIA ? [] : []);   /* 02/12: as 12 fotos (sit-mar … sit-respirar) chegaram. Se faltar alguma no futuro, ponha o id aqui. */
SIT_SEM_FOTO.forEach(id=>{ try{ const im=new Image(); im.onload=()=>SIT_SEM_FOTO.delete(id); im.src=CANVA+"sit-"+id+".jpg"; }catch(e){} });
const SIT_FOTO_F1 = { ceu:"Céu estrelado", fotos:"Foto antiga da família", mar:"Barulho do mar", chuva:"Chuva no telhado", silencio:"Silêncio da madrugada",
  cobertor:"Cobertor no frio", abraco:"Abraço apertado",   /* 01/12: "água bem fresquinha" fica escondida até a foto própria (Banho morno é o oposto) */ comidavo:"Arroz com feijão", perfume:"Perfume de quem você ama",
  danca:"Dançar", rede:"Balançar na rede", alongar:"Alongar", correr:"Correr", respirar:"Respirar fundo" };
function rgFotoF1Sit(id){ const nome=SIT_FOTO_F1[id]; if(!nome) return null; for(const s of SENT){ const j=s.o.indexOf(nome); if(j>=0) return foto(s.id,j); } return null; }
function rgTemFotoSit(id){ return !SIT_SEM_FOTO.has(id) || !!rgFotoF1Sit(id); }
function rgFotoSitHTML(id){ if(!SIT_SEM_FOTO.has(id)) return rgFotoHTML(CANVA+"sit-"+id+".jpg","sit-"+id+".jpg"); const f=rgFotoF1Sit(id); return f ? rgFotoHTML(f) : rgFotoHTML(CANVA+"sit-"+id+".jpg","sit-"+id+".jpg"); }
/* candidatas, em ordem: a do número → as das fotos que ela escolheu na Fase 1 → as gerais (começando pelo sentido daquele número) */
/* 10/12 · Vicente 4.3 (Bloco E, SÓ NA PRÉVIA): uma cena por tema. Praia, som do mar e orla eram a mesma cena 3 vezes */
const SIT_TEMA = {praia:"mar", orla:"mar", mar:"mar", prancha:"mar", cafe:"cafe", padaria:"cafe", cozinhar:"comida", comidavo:"comida"};
function rgMotCandidatas(n){ const F=rgF3(), ja=new Set(F.seq.concat(Object.keys(F.cob),RG.motFila||[])), lista=[];
  const temas=new Set(PREVIA?[...ja].map(id=>SIT_TEMA[id]).filter(Boolean):[]);
  const poe=id=>{ if(id&&SIT[id]&&!ja.has(id)&&!lista.includes(id)&&rgTemFotoSit(id)){ const t=PREVIA&&SIT_TEMA[id]; if(t&&temas.has(t)) return; if(t) temas.add(t); lista.push(id); } };   /* 01/12: sem foto, não entra */
  if(n!=null) poe(rgSitDe(n));
  rgGostos().forEach(g=>poe(g&&SIT_FASE1[g]));
  const sent=n!=null&&RG.reg[n]?RG.reg[n].sentido:null;
  SITUACOES.filter(s=>s.dia>0).sort((a,b)=>(b.sent.includes(sent)?1:0)-(a.sent.includes(sent)?1:0)).forEach(s=>poe(s.id));
  return lista; }
/* ao fechar o número n: escolhe 1 ou 2 situações (pulando o assunto que a régua já mostrou com certeza) */
function rgMotDepoisDe(n){ if(!temF3()||rgMotivosOk()) return; const F=rgF3(), r=RG.reg[n];
  const ligada=rgSitDe(n);
  if(ligada && r && !r.pulou && r.motivo && r.certeza>=CERTEZA(n) && !F.r[ligada]){ F.cob[ligada]={a:r.motivo,de:"regua",num:n}; f3Salva(); }
  if(MOTIVOS_SEPARADOS) return;
  const c=rgMotCandidatas(n); if(!c.length) return;
  const [a]=ordemP(rgMotChances()), qtd = rgMotChances()[a]<.6 && motFeitas()<MOT_MAX-1 ? 2 : 1;
  RG.motFila=(RG.motFila||[]).concat(c.slice(0,qtd)); rgSalva(); }
/* depois da régua pronta, se ainda falta certeza: uma situação de cada vez */
function rgMotProxima(){ const c=rgMotCandidatas(null); if(c.length){ RG.motFila=(RG.motFila||[]).concat(c[0]); rgSalva(); return true; } return false; }

/* 27/11 (pedido do Daniel): as opções dos motivos respondem direto à pergunta "O que mais te faz bem quando você...?". Mesma ordem dos motivos (soc, pau, sen, con, jei). PROVISÓRIO: vai para a lista de aprovação. */
const OPCOES_MOT = {   /* 01/12: 6ª frase de cada situação = Desafio (aprovadas pelo Daniel) */
 praia:["Encontrar os amigos na areia", "Ninguém me pedir nada por umas horas", "Sentir a brisa e o pé na areia", "Comer pastel e tomar água de coco", "Escolher a hora de chegar e de ir embora", "Entrar no mar e furar as ondas"],
 cafe:["Reunir a família ou alguém querido", "Parar tudo por meia hora, sem pressa", "Sentir o cheiro do café passando", "Ter um bolo gostoso me esperando", "Fazer do meu jeito, na hora que eu quero", "Acertar uma receita nova de bolo"],
 samba:["Ir com a turma e cantar junto", "Esquecer as obrigações da semana", "Sentir o som vibrando no peito", "Ter um petisco gostoso na mesa", "Escolher onde ficar e quanto tempo", "Aprender a letra e cantar junto até o fim"],
 plantas:["Trocar mudas e conversar com as vizinhas", "Ser a hora em que ninguém me chama", "Sentir a terra e o cheiro do verde", "Colher tempero e flor para usar em casa", "Cada vaso ficar no lugar que eu decidi", "Fazer uma muda difícil pegar"],
 bike:["Pedalar junto com a turma", "Ficar longe das tarefas por um tempo", "Sentir o vento no rosto nas curvas", "Parar no caminho para tomar um sorvete", "Escolher o caminho e a velocidade", "Subir a ladeira sem descer da bicicleta"],
 feira:["Conversar com os conhecidos e o feirante", "Sair de casa e respirar um pouco", "Ver as cores e sentir o cheiro das frutas", "Voltar com fruta boa e barata", "Escolher cada coisa com calma", "Conseguir um desconto na conversa"],
 salao:["Conversar e dar risada com as moças", "Ninguém me pedir nada por uma hora", "Sentir a massagem gostosa no cabelo", "Sair com a unha feita e o cabelo bonito", "Escolher a cor e o estilo que eu quero", "Experimentar um visual diferente e gostar"],
 novela:["Comentar os capítulos com alguém", "Desligar um pouco dos problemas", "A música e as imagens me envolverem", "Preparar um lanche gostoso para assistir", "Eu decidir o que e quando assistir", "Adivinhar o final antes de todo mundo"],
 hidro:["Encontrar a turma e dar risada", "Ninguém me encontrar por uma hora", "Sentir a água segurar e soltar o corpo", "Sair de lá com o banho tomado", "Escolher o dia e o ritmo dos exercícios", "Fazer o exercício mais puxado até o fim"],
 cozinhar:["Cozinhar para receber quem eu gosto", "Esquecer o resto enquanto mexo a panela", "Sentir o cheiro subindo da panela", "Sobrar comida gostosa para amanhã", "Inventar e mudar a receita como eu quiser", "Acertar uma receita difícil de primeira"],
 orla:["Caminhar conversando com alguém querido", "Ter um tempo longe das tarefas", "Sentir o vento e ouvir o mar", "Tomar uma água de coco no quiosque", "Fazer o meu percurso no meu ritmo", "Ir um pouco mais longe a cada dia"],
 padaria:["Encontrar o pessoal do bairro", "Dar uma escapada da rotina da casa", "Sentir o cheiro do pão saindo do forno", "Levar pão quentinho e um doce", "Escolher o que vou comer, sem pressa", "Ir a pé, mesmo sendo um pouco longe"],
 decorar:["Mostrar o cantinho novo para as visitas", "Esquecer os problemas enquanto arrumo", "Ver as cores e a luz do jeito novo", "Comprar uma peça nova para enfeitar", "Tudo ficar do jeito que eu imaginei", "Montar ou consertar algo com as minhas mãos"],
 viagem:["Viajar junto com a família ou os amigos", "Ficar longe da rotina e das tarefas", "Ver paisagens que eu nunca vi", "Trazer lembrancinhas e comidas da região", "Montar o roteiro do meu jeito", "Me virar bem num lugar que eu não conheço"],
 compras:["Ir com alguém querido ou com a família", "Sair da rotina por umas horas", "Tocar os tecidos e olhar as vitrines", "Voltar para casa com uma peça nova", "Escolher sem ninguém dar palpite", "Achar exatamente o que eu procurava"],
 ceu:["Olhar junto com alguém e conversar", "A noite calma, sem ninguém me chamar", "Ver as estrelas brilhando no escuro", "Ter uma manta e um chocolate quente", "Escolher o cantinho e ficar quanto quiser", "Achar no céu as estrelas que eu aprendi a reconhecer"],
 arte:["Passear com amigos e comentar cada desenho", "Sair da rotina e espairecer", "Ver as cores fortes nas paredes", "Tirar fotos bonitas para guardar", "Fazer o meu caminho, sem pressa", "Descobrir o que cada desenho quer dizer"],
 fotos:["Relembrar histórias junto com a família", "Esquecer as preocupações do dia", "Ver os rostos e as cores de outra época", "Separar uma foto para um porta-retrato", "Escolher quais fotos ver e quando", "Lembrar o nome de todo mundo nas fotos"],
 mar:["Conversar com alguém olhando o mar", "Ficar longe dos barulhos de casa", "Ouvir as ondas indo e voltando", "Levar um lanche e ficar por ali", "Ficar ali o tempo que eu quiser", "Contar as ondas de olhos fechados, só pelo som"],
 chuva:["A família ficar reunida em casa", "Ter uma desculpa para não sair", "Ouvir o barulhinho da chuva caindo", "Fazer um bolinho de chuva quentinho", "Ficar quietinha no meu canto", "Terminar aquele tricô ou crochê ouvindo a chuva"],
 silencio:["Ficar em silêncio ao lado de alguém querido", "Ninguém me pedir nada por um tempo", "Escutar só a minha respiração", "Terminar aquele livro ou bordado", "Eu decidir quando o silêncio acaba", "Ficar em silêncio mais tempo do que eu achava que conseguia"],
 cobertor:["Ficar abraçadinha com alguém no sofá", "Parar tudo e descansar", "Sentir o macio e o quentinho no corpo", "Ter um chocolate quente nas mãos", "Escolher o filme e a hora de dormir", "Terminar o capítulo que eu comecei"],
 agua:["Brincar na água com a família", "Esquecer o calor e as tarefas", "Sentir a água fresca na pele", "Tomar um sorvete gostoso depois", "Entrar e sair quando eu quiser", "Entrar de uma vez, mesmo com a água gelada"],
 abraco:["Sentir que alguém se importa comigo", "Esquecer os problemas por um instante", "Sentir o calor e o aperto do abraço", "Às vezes vir junto um docinho ou presente", "Abraçar quem eu quero, na hora que eu quero", "Dar o primeiro passo e abraçar primeiro"],
 comidavo:["Juntar a família em volta da mesa", "Me sentir em casa e descansar", "Sentir o tempero de antigamente", "Ainda levar marmita para o outro dia", "Pedir o prato de que eu mais gosto", "Aprender a fazer a receita igual à da vó"],
 perfume:["Lembrar de alguém que eu amo", "Esquecer o resto por um momento", "Sentir o cheiro bom no ar", "Ganhar um vidrinho igual de presente", "Usar o perfume quando eu quero lembrar", "Adivinhar de quem é o cheiro, de olhos fechados"],
 danca:["Dançar com o par ou com a turma", "Esquecer tudo enquanto a música toca", "Sentir o corpo girar e balançar", "Ter petisco gostoso no baile", "Dançar do meu jeito, sem regra", "Aprender um passo novo e acertar"],
 rede:["Conversar com alguém na rede ao lado", "Ser a minha hora de não fazer nada", "Sentir o balanço devagarinho", "Ter um suco gelado do lado", "Ficar ali o tempo que eu quiser", "Armar a rede do jeito certo, sem ajuda"],
 prancha:["Ir com amigos e dar risada", "Ficar longe de tudo, no meio da água", "Sentir a água balançar debaixo dos pés", "Ter um lanche na areia depois", "Escolher para onde remar", "Ficar em pé na prancha sem cair"],
 alongar:["Estar junto com a turma", "Ter um momento meu, sem telefone", "Sentir cada músculo soltar", "Sair com uma série para fazer em casa", "Fazer no meu ritmo e na minha hora", "Alcançar um pouco mais longe a cada dia"],
 correr:["Correr com um grupo ou com alguém querido", "Deixar as preocupações para trás", "Sentir o coração bater e o vento", "Ganhar medalha em corrida de rua", "Escolher o percurso e o ritmo", "Bater o meu tempo da última vez"],
 respirar:["Ficar deitada perto de alguém querido", "Parar tudo por alguns minutos", "Sentir o ar entrar e sair devagar", "Tomar um chá quentinho depois", "Escolher a hora e o lugar", "Respirar mais devagar a cada vez, contando"]
};
/* 08/12 · pendência icones-fluent-fase4-0712 (SÓ NA PRÉVIA): cada opção ganha um ícone Microsoft Fluent grande à esquerda
   e a palavra com artigo em cima da frase (ex.: "A pausa" / "Ninguém me pedir nada por umas horas"). */
const F4_PAL = {soc:["people","Gente querida"], pau:["pause_circle","Um respiro"], sen:["sparkle","O gostinho"], con:["gift","Um agrado"], jei:["compass_northwest","Do meu jeito"], des:["trophy","Superar um pouco"]};   /* 10/12 · hackathon F4: rótulos calorosos (antes "A recompensa", "O desafio") */
const F4_IC = PREVIA && window.FLUENT ? (m => { const x=F4_PAL[m]; if(m==="des"&&x&&window.AMBIENTE!=="duda") x[1]="Um desafio gostoso"; return x ? `<span class="rg-mic">${FLUENT(x[0])}</span><b class="rg-mpal">${x[1]}</b>` : ""; }) : null;
/* 11/12 · Sala 33, faixa 9 (SÓ NA PRÉVIA, PREVIA_SITE): cada foto da Fase 4 mostra o que a pergunta e a pílula dizem.
   1) A foto de cima só repete a foto da Fase 1 quando ela mostra a própria situação da pergunta
      (ex.: "Cidade iluminada à noite" levava a "passeia numa loja ou no shopping"; "Banho morno" a "água bem fresquinha").
      Senão, vai a foto da situação (fotos-canva/sit-<id>), feita para a pergunta.
   2) Pílula "O gostinho": sai a mulher de olhos fechados com manta (parecia "Um respiro"), entra o chocolate derretendo na boca.
      Pílula "Do meu jeito": sai a mão escolhendo manga na feira, entra ela arrumando a casa do jeito dela. */
const F4_PREV = typeof NOITE_ACENDE!=="undefined" && NOITE_ACENDE;   /* 11/12 · vai junto com a Noite */
const F4_F1_CASA = {praia:["Pôr do sol na praia","Areia nos pés","Nadar no mar","Pular ondas"], ceu:["Céu estrelado"], arte:["Um mural colorido de grafite"],
  fotos:["Fotos antigas de família","Foto antiga da família"], mar:["Som do mar","Barulho do mar"], samba:["Música ao vivo","Roda de samba","Violão"],
  chuva:["Chuva no telhado"], silencio:["Silêncio total","Silêncio da madrugada"], cobertor:["Cobertor macio","Cobertor no frio"], agua:["Água gelada"],
  abraco:["Abraço apertado"], comidavo:["Comida de vó","Arroz com feijão","Feijoada"], padaria:["Doce de padaria","Pão saindo do forno","Pão de queijo","Sonho de padaria","Pão quentinho"],
  feira:["Fruta fresca","Feira de frutas colorida"], cafe:["Café passado na hora","Cheiro de café","Café passando"], plantas:["Terra molhada","Flores coloridas"],
  perfume:["Perfume de alguém querido","Perfume de quem você ama"], danca:["Dançar","Dançar forró"], rede:["Balançar numa rede","Balançar na rede","Deitar na rede"],
  bike:["Andar de bicicleta"], prancha:["Ficar de pé numa prancha"], alongar:["Alongar","Alongamento"], correr:["Correr"], hidro:["Nadar","Hidroginástica"],
  respirar:["Deitar e respirar fundo","Respirar fundo","Deitar na grama"], orla:["Caminhar na praia"], cozinhar:["Bolo no forno"]};
window.F4_SEM_FOTO_MOT = true;   /* 12/12 · Sala 33 B, erro 13 (Daniel 14h01-14h03): as fotos dos cartões da F4 não combinavam com a cena */
/* 22/12 · Vera (Yara 3.1): "Vai à padaria de manhã" vinha com o prato de pão de queijo da Fase 1. Na Yara e na Luzia entra sempre a foto da padaria (sit-padaria). A Duda não muda. */
const f4F1Casa = (id,nome) => { if(id==="padaria" && window.AMBIENTE!=="duda") return false; return !F4_PREV || (F4_F1_CASA[id]||[]).includes(nome); };
if(F4_PREV){ const F4_FOTO_MOT = {sen:["regua-chocolate-derretendo-devagar-na-boca.png","50% 45%"], jei:["regua-arrumar-a-casa-do-meu-jeito.png","50% 12%"]};   /* [foto, ponto do recorte: o rosto e as mãos à vista] */
  const trocaMot = () => document.querySelectorAll("#palco .na-motfotos .rg-mot[data-m] .na-mft img:not([data-f4])").forEach(im=>{
    const f=F4_FOTO_MOT[im.closest(".rg-mot").dataset.m]; im.dataset.f4="1"; if(f){ im.style.objectPosition=f[1]; im.setAttribute("src",CANVA+f[0]); } });
  new MutationObserver(trocaMot).observe(document.documentElement,{childList:true,subtree:true}); }
let rgMSel={a:null,b:null};
function rgMotivo(){ const F=rgF3(), id=RG.motFila[0], s=SIT[id]; if(!s||!rgTemFotoSit(id)){ RG.motFila.shift(); rgSalva(); return rgTela(); }
  if(rgIntro("mot",rgMotivo)) return;
  rgMSel={a:null,b:null}; window.rgMotQuase=null; RG.ultFmt="lista"; rgTopo("motivos"); window.RG_TELA="motivo";
  const g=rgGostos(), j=SENT.findIndex((x,i)=>g[i]&&SIT_FASE1[g[i]]===id);
  const ft = j>=0 && f4F1Casa(id,g[j]) ? rgFotoHTML(foto(SENT[j].id,SENT[j].o.indexOf(g[j]))) : rgFotoSitHTML(id);
  const pl4 = CORR && RG.modo==="f4" && RG.f4Plano && RG.f4Plano.includes(id) ? RG.f4Plano : null;
  const cont4 = pl4 ? `<p class="rg-faltam">Situação ${pl4.filter(x=>(RG.f4Rodada||[]).includes(x)).length+1} de ${pl4.length}</p>` : "";
  mostra(`<div class="rg-colfoto${pl4?" rg-f4curta":""}">${ft}</div>${cont4}
    <h2 class="rg-q${pl4?" rg-f4q":""}">O que mais te faz bem quando você ${esc(VOCE[id]||s.txt)}?</h2>
    <p class="rg-dica" id="rgmdica">Escolha duas: a 1ª e a 2ª.</p>
    <div class="rg-ops lista">${f3Ordem(s).map(k=>`<button class="rg-op rg-opl rg-mot${F4_IC?" rg-motic":""}" type="button" data-m="${MOTIVOS[k].id}" onclick="rgMotToca(this)">${F4_IC?F4_IC(MOTIVOS[k].id):""}<span class="rg-lt">${esc((OPCOES_MOT[id]||s.o)[k]||(MOTIVOS[k].id==="des"?DES_GERAL:""))}</span><span class="rg-mtag"></span></button>`).join("")}</div>
    <div class="rg-tres"><button type="button" onclick="rgMotNenhuma()">Nenhuma dessas</button></div>
    <div style="margin-top:10px" hidden><button class="btn" id="rgmseguir" type="button" onclick="rgMotSeguir()" disabled>Seguir</button></div>`); }   /* 10/12 · Vicente 4.2 (oficial): o "Seguir" some, passa sozinho */
function rgMotPinta(){ document.querySelectorAll(".rg-mot").forEach(b=>{ const m=b.dataset.m; b.classList.toggle("sel",m===rgMSel.a); b.classList.toggle("sel2",m===rgMSel.b);
    b.querySelector(".rg-mtag").textContent=m===rgMSel.a?"1ª":m===rgMSel.b?"2ª":""; });
  const d=document.getElementById("rgmdica"), sg=document.getElementById("rgmseguir");
  if(d) d.textContent=!rgMSel.a?"Escolha duas: a 1ª e a 2ª.":!rgMSel.b?"Agora toque na 2ª.":"Pronto. Para trocar, toque de novo na marcada.";
  if(sg) sg.disabled=!(rgMSel.a&&rgMSel.b); }
window.rgMotToca = function(b){ click(); vibra(10); const m=b.dataset.m;
  /* 10/12 · hackathon, trava 9: tocar numa opção já marcada não tira a marca de surpresa: 1º toque avisa "toque de novo para desmarcar", 2º toque tira */
  if((rgMSel.a===m||rgMSel.b===m) && window.rgMotQuase!==m){ window.rgMotQuase=m; clearTimeout(window.rgMotAuto); clearTimeout(window.rgMotQuaseTm); window.rgMotQuaseTm=setTimeout(()=>{ window.rgMotQuase=null; rgMotPinta(); },3500);
    rgMotPinta(); const d=document.getElementById("rgmdica"); if(d) d.textContent="Toque de novo para desmarcar."; return; }   /* 13/12 · Sala 33 B: sem "desmarcar?" no cartão (a dica de cima já diz); o texto da opção ganha a largura */
  window.rgMotQuase=null; clearTimeout(window.rgMotQuaseTm);
  if(rgMSel.a===m){ rgMSel.a=rgMSel.b; rgMSel.b=null; } else if(rgMSel.b===m){ rgMSel.b=null; } else if(!rgMSel.a){ rgMSel.a=m; } else if(!rgMSel.b){ rgMSel.b=m; } else return;   /* com as 2 marcadas, um 3º toque não troca nada sozinho */
  rgMotPinta();
  /* 10/12 · Vicente 4.2 (só na prévia): na 2ª escolha, passa sozinho (sem "Seguir"); se ela tocar de novo antes, cancela */
  { clearTimeout(window.rgMotAuto); if(rgMSel.a&&rgMSel.b){ const d=document.getElementById("rgmdica"); if(d) d.textContent="Pronto.";
    window.rgMotAuto=setTimeout(()=>{ if(rgMSel.a&&rgMSel.b&&document.getElementById("rgmseguir")) rgMotSeguir(); },window.AMBIENTE==="luzia"?2000:1500); }   /* 22/12 · Vera (Luzia 5.5): 2 s para dar tempo de corrigir */ } };   /* 10/12 · oficial (3 oks); Samuel: 'Pronto.' fica 1,5 s na tela */
function rgMotGuarda(v){ if(window.rgAntes) rgAntes(); const F=rgF3(), id=RG.motFila.shift();
  if(RG.modo==="f4") RG.f4Rodada=(RG.f4Rodada||[]).filter(x=>x!==id).concat(id);   /* 04/12: situações respondidas nesta rodada da Fase 4 */
  F.r[id]=v; F.seq=F.seq.filter(x=>x!==id).concat(id); F.atual=null; f3Salva(); rgContaRodada();
  if(rgMotivosOk() && !F.descoberta){ const P=rgMotChances(), [a,b]=ordemP(P);
    F.descoberta={tipo:P[a]>=MOT_CERTEZA?"principal":"mistura",a,b:P[a]>=MOT_CERTEZA?null:b,quando:rgHoje(),pistas:[]}; f3Salva(); try{ f3GuardaDescoberta(); }catch(e){}
    RG.motFila=[]; }
  rgSalva(); }
window.rgMotSeguir = function(){ if(!rgMSel.a||!rgMSel.b||ocupado) return; ocupado=true; click(); if(window.rgReage) rgReage({m:rgMSel.a});
  rgMotGuarda({a:rgMSel.a,b:rgMSel.b||null}); setTimeout(()=>{ ocupado=false; rgTela(); },350); };
/* 22/12 · Vera (Yara 3.3): "Nenhuma dessas" pulava sem dizer nada. Na Yara e na Luzia aparece "Tudo bem, essa não conta." por 1 s. A Duda não muda. */
window.rgMotNenhuma = function(){ if(ocupado) return; click();
  if(window.AMBIENTE!=="duda"){ ocupado=true; const d=document.getElementById("rgmdica"); if(d){ d.textContent="Tudo bem, essa não conta."; d.classList.add("f9-aviso"); }
    palco.querySelectorAll(".rg-tres button, .rg-mot button, button[onclick^='rgMotToca']").forEach(b=>b.disabled=true);
    return setTimeout(()=>{ ocupado=false; rgMotGuarda({n:true}); rgTela(); },1000); }
  rgMotGuarda({n:true}); rgTela(); };

/* =================== BLOCO 5 (27/11) · O MAPA DA FASE 3: RITMO E ORDEM =================== */
/* Ordem: abertura (vídeo 3 da Brisa) → dia 1 "Coloque na régua" (e a régua) → régua e teste de imagens em DIAS ALTERNADOS,
   uma mecânica por dia → depois Mecânica 2 (Motivos) e Mecânica 3 (Validação, ainda a decidir).
   Com TRAVAS_LIGADAS = false, tudo fica liberado para teste. */
/* V4 (27/11): a pergunta curinga fica DESLIGADA (somava respostas além das 5 do dia e dividia a tela em duas tarefas). Guardada para depois. */
const CURINGA_LIGADA = false;
const CURINGAS = ["Qual cheiro te leva para a infância?","Que música te faz dançar sozinha?","Qual comida tem gosto de casa de vó?","Que paisagem você queria ver da janela hoje?","Que som te acalma na hora de dormir?","Qual sobremesa você nunca recusa?","Onde você tiraria um cochilo agora?","Qual cor te deixa de bom humor?","Qual foi o último pôr do sol que você parou para ver?","Qual toque te acalma num dia difícil?"];
const tiOk = () => typeof tiEstado==="function" ? tiEstado() : {diasFeitos:0,pronto:false,hojeFeito:false,tipo:null};
/* qual mecânica é a de hoje (só vale com as travas ligadas) */
function rgMecDoDia(){ const d=rgDia(), rOk=rgReguaPronta(), tOk=tiOk().pronto;
  if(d===1 && !rOk) return "regua";
  if(rOk && tOk) return "motivos";
  if(rOk) return "teste"; if(tOk) return "regua";
  return d%2===0 ? "teste" : "regua"; }
function rgCuringa(){ const d=rgDia(), q=CURINGAS[(d-1)%CURINGAS.length]; RG.curinga=RG.curinga||{}; return {d,q,r:RG.curinga[d]}; }
/* =================== PLANTINHA (27/11, respostas do Daniel) =================== */
/* Uma plantinha que cresce com o que ela faz. Começa já plantada, com broto. No fim da Fase 3 vira um botão de flor
   fechado e brilhante (a flor abre nas fases seguintes). Grande no topo, de tocar: ao tocar, mostra primeiro o que
   ela já fez e, no fim, o que falta. Fotos: fotos-canva/plantinha-1..7 (a 7, flor cheia, fica para o fim do app). */
const PLANTA_TXT = ["Um broto","Uma mudinha","Folhas novas","Um botão de flor"];
function rgPlantaConta(){ const t=tiOk(), r=JOGAVEIS.filter(n=>RG.feitos[n]!=null).length, mOk=rgMotivosOk(), m=motFeitas();
  const p = .6*r/JOGAVEIS.length + .2*Math.min(1,(t.pronto?4:t.diasFeitos)/4) + .2*(mOk?1:Math.min(1,m/MOT_MIN));
  const fim = rgReguaPronta() && t.pronto && mOk;
  return {r, t, m, mOk, fim, p, fase: fim?4 : p>=.6?3 : p>=.3?2 : 1}; }
function rgPlantaHTML(){ const c=rgPlantaConta();
  return `<button class="rg-planta f${c.fase}" type="button" onclick="rgPlantaInfo()" aria-label="A sua plantinha. Toque para ver o que já fez e o que falta.">
    <img src="${CANVA}plantinha-${c.fase}-${["broto","muda","folhas","botao-fechado"][c.fase-1]}.jpg" alt="">
    <span>${PLANTA_TXT[c.fase-1]} · toque para ver</span></button>`; }
/* 10/12 · correções do time, item 2: quantos números da régua ainda faltam (0 = régua pronta) */
window.rgFaltaRegua = function(){ try{ rgCarrega(); if(RG.fase3Fim) return 0; return Math.max(0, JOGAVEIS.length - rgPlantaConta().r); }catch(e){ return 0; } };
window.rgPlantaInfo = function(){ click(); const c=rgPlantaConta(), J=JOGAVEIS.length;
  const feito=[], falta=[];
  /* 08/12 · bug da Paola: a plantinha contava as Fases 3, 4 e 5 como se fossem todas a "Fase 3". Na prévia, cada item diz a sua fase. */
  const F3=PREVIA?"Fase 3: ":"", F4=PREVIA?"Fase 4: ":"", F5=PREVIA?"Fase 5: ":"";
  feito.push(c.r ? `${F3}${c.r} de ${J} números da régua` : (PREVIA?"Você começou a régua (Fase 3)":"Você começou a Fase 3"));
  if(c.m) feito.push(F4+(c.m===1 ? "1 pergunta dos motivos" : `${c.m} perguntas dos motivos`));
  if(c.t.diasFeitos||c.t.pronto) feito.push(F5+(c.t.pronto ? "o teste de imagens inteiro" : `${c.t.diasFeitos} de 4 dias do teste de imagens`));
  if(c.r<J) falta.push(F3+(J-c.r===1 ? "1 número da régua" : `${J-c.r} números da régua`));
  if(!c.mOk) falta.push(F4+"algumas perguntas dos motivos");
  if(!c.t.pronto) falta.push(`${F5}${4-c.t.diasFeitos} ${4-c.t.diasFeitos===1?"dia":"dias"} do teste de imagens`);
  rgModal(`<div class="rg-plmod"><img src="${CANVA}plantinha-${c.fase}-${["broto","muda","folhas","botao-fechado"][c.fase-1]}.jpg" alt="">
    <h2>A sua plantinha</h2>
    <p><b>O que você já fez:</b> ${esc(feito.join(", "))}.</p>
    <p>${c.fim ? (PREVIA?"<b>Fases 3, 4 e 5 completas.</b>":"<b>Fase 3 completa.</b>")+" A sua plantinha virou um botão de flor. Nas próximas fases, ela abre." : `<b>O que falta:</b> ${esc(falta.join(PREVIA?"; ":", "))}.`}</p>
    <button class="btn" type="button" onclick="rgFechaModal()">Ok</button></div>`); };
window.f3Mapa3 = function(){ { const vb=document.getElementById("rgvoltaf3"); if(vb) vb.remove(); } rgCarrega(); rgFechaModal(); entrou=true; pos=R.length-1; try{ localStorage.setItem("7e_fase3_ativa","1"); }catch(e){}
  if(!RG.intro) return desenha();
  rgTopo("mapa da fase 3"); window.RG_TELA="mapa";
  const t=tiOk(), rOk=rgReguaPronta(), mOk=rgMotivosOk(), hojeMec=rgMecDoDia(), feitosR=JOGAVEIS.filter(n=>RG.feitos[n]!=null).length;
  const aberta = k => LIVRE || k===hojeMec || (k==="motivos" && rOk && t.pronto);
  const cur=rgCuringa();
  const item=(k,num,tit,sub,acao,ok,extra)=>{ const ab=aberta(k)&&!ok; const hoje=!LIVRE&&k===hojeMec&&!ok;
    return `<button class="f3m-it${ok?" ok":""}${ab?"":" fecha"}${hoje?" hoje":""}" type="button" ${ab||ok?`onclick="${acao}"`:"disabled"}>
      <span class="f3m-n">${ok?"✓":num}</span><span class="f3m-t"><b>${tit}</b><small>${sub}</small></span>${hoje?`<em>hoje</em>`:!ab&&!ok?`<em>🔒 Trancado</em>`:""}${extra||""}</button>`; };
  const fimOk = FASES_SEPARADAS ? rOk : rOk && t.pronto && (mOk||MOTIVOS_SEPARADOS);
  mostra(`${rgPlantaHTML()}<div class="rot">Fase 3 · hoje</div>
    <h2>O mapa da Fase 3</h2>
    <p class="sub">${FASES_SEPARADAS&&window.AMBIENTE!=="duda"?"Continue de onde você parou.":LIVRE?"Escolha por onde seguir.":"Uma atividade por dia. A de hoje está marcada."}</p>
    ${LIVRE&&(typeof TESTE_PREVIA!=="undefined"&&TESTE_PREVIA)?`<p class="rg-nota">Só na prévia: travas desligadas, tudo liberado para teste.</p>`:""}
    ${CURINGA_LIGADA?`<div class="f3m-cur"><small>Pergunta curinga do dia</small><b>${esc(cur.q)}</b></div>`:""}
    <div class="f3m">
      ${item("regua","1","A sua régua", rOk&&(mOk||MOTIVOS_SEPARADOS)?"Pronta, do 10 ao 0":rOk?"Falta pouco":(Object.keys(RG.col).length?"Em andamento":"Começa pelo “Coloque na régua”"),"click();rgTela()",rOk&&(mOk||MOTIVOS_SEPARADOS))}
      ${FASES_SEPARADAS?"":item("teste","2","Teste de imagens", t.pronto?"Pronto · seu tipo saiu":"Dia "+Math.min(4,t.diasFeitos+1)+" de 4 · 5 duplas","click();tiAbre()",t.pronto)}
      ${FASES_SEPARADAS?"":`<div class="f3m-it fecha"><span class="f3m-n">3</span><span class="f3m-t"><b>Validação</b><small>Em breve</small></span><em>🔒 Em breve</em></div>`}
    </div>
    ${fimOk||LIVRE&&(typeof TESTE_PREVIA!=="undefined"&&TESTE_PREVIA)?`<div style="margin-top:16px"><button class="btn${fimOk?"":" sec"}" type="button" onclick="click();rgFimFase3()">${fimOk?"Ver o fim da Fase 3":"Ver o fim da Fase 3 (só na prévia)"}</button></div>`:""}
    ${(typeof TESTE_PREVIA!=="undefined"&&TESTE_PREVIA)||rgPremium()?`<div class="rg-previa">${(typeof TESTE_PREVIA!=="undefined"&&TESTE_PREVIA)?`<small class="sub" style="margin:0;font-size:18px">Só na prévia: resumos das fases anteriores</small>`:""}
      <button class="linkflow" type="button" onclick="rgVerResumo(1)">Ver o resumo da Fase 1</button>
      <button class="linkflow" type="button" onclick="rgVerResumo(2)">Ver o resumo da Fase 2</button>
      ${TESTE?`<button class="linkflow" type="button" onclick="tiCompletaTeste();f3Mapa3()">Preencher o teste de imagens inteiro</button>`:""}</div>`:""}
    ${rgPreviaBotoes()}`); };
window.rgCuringaResp = function(){ click(); if(RG.texto===true) return rgCaixaCuringa();
  rgModal(`<h3>Antes de responder</h3><p>O que você escrever ou falar fica guardado só no seu celular. Para o app, vai só um resumo, sem o seu nome.</p>
    <div class="col"><button class="btn" type="button" onclick="rgCuringaTexto(true)">Aceito</button><button class="btn sec" type="button" onclick="rgCuringaTexto(false)">Prefiro só escolher</button></div>`); };
window.rgCuringaTexto = function(sim){ click(); RG.texto=!!sim; rgSalva(); if(sim) return rgCaixaCuringa(); rgFechaModal(); f3Mapa3(); };
window.rgCaixaCuringa = function(){ const cur=rgCuringa(), pode=!!(window.SpeechRecognition||window.webkitSpeechRecognition);
  rgModal(`<h3>${esc(cur.q)}</h3>${pode?`<button class="mic" id="rgmic" type="button" onclick="rgFala()">🎤 Falar</button>`:`<p style="font-size:18px;color:var(--azul)">Para falar, use o microfone do teclado do celular.</p>`}
    <textarea id="rgtxt" maxlength="280" placeholder="Escreva aqui…"></textarea>
    <div class="col" style="margin-top:12px"><button class="btn" type="button" onclick="rgCuringaSalva()">Pronto</button><button class="rg-volta" type="button" onclick="rgFechaModal()">voltar</button></div>`); };
window.rgCuringaSalva = function(){ const t=document.getElementById("rgtxt"), v=String(t&&t.value||"").replace(/\s+/g," ").trim().slice(0,280);
  if(!v) return rgAviso("Escreva ou fale alguma coisa, ou toque em voltar."); click(); const cur=rgCuringa();
  /* V5 · Bloco 8: a frase fica só no celular (FICHA.frases); aqui fica só o resumo em peças */
  const frId=window.FICHA?FICHA.frases.guarda(v,{onde:"curinga",fase:3}):null, pc=window.FICHA?FICHA.pecasDe(v):null;
  RG.curinga[cur.d]={q:cur.q,frase:frId,pecas:pc,quando:rgHoje()}; (RG.pistas=RG.pistas||[]).push({tipo:"curinga",q:cur.q,pecas:pc,dia:rgHoje()}); rgSalva();
  rgFechaModal(); f3Mapa3(); rgAvisoFrase(frId); };
window.rgCuringaPula = function(){ click(); const cur=rgCuringa(); RG.curinga[cur.d]={q:cur.q,pulou:true}; rgSalva(); f3Mapa3(); };
/* prévia: abrir o resumo do fim da Fase 1 ou da Fase 2 (com as respostas de exemplo, se não houver as dela) */
/* 02/12 (pedido do Daniel): os resumos da Fase 1 e da Fase 2 aparecem também para quem é Premium. Sem preço e sem compra para quem não é. */
function rgPremium(){ try{ return !!(window.LIB&&LIB.plano().tipo==="premium"); }catch(e){ return false; } }
window.rgVerResumo = function(f){ click(); rgExemploF1(); try{ localStorage.removeItem("7e_fase3_ativa"); }catch(e){}
  const i=R.findIndex(p=>p.t===(f===1?"fim1":"grafico")); if(i<0) return; pos=i; entrou=true; desenha(); rgBotaoVoltaF3(); };
/* quem veio ver o resumo tem um botão fixo para voltar à Fase 3 (assim não cai de novo na Fase 1 ou 2) */
function rgBotaoVoltaF3(){ let b=document.getElementById("rgvoltaf3"); if(!b){ b=document.createElement("button"); b.id="rgvoltaf3"; b.type="button";
    b.textContent="← Voltar para a Fase 3"; b.style.cssText="position:fixed;left:50%;transform:translateX(-50%);bottom:16px;z-index:9990;min-height:52px;padding:12px 22px;border-radius:999px;border:0;background:#f5c542;color:#0b1430;font:800 18px Nunito,Manrope,system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.35)";
    b.onclick=function(){ b.remove(); f3Mapa3(); }; document.body.appendChild(b); } }

/* ---------- FIM DA FASE 3: vídeo-resumo da Brisa + o tipo divertido com o cartão + a porta da Fase 4 "em breve" ---------- */
/* ---------- FIM DA FASE 3 (V4): tela NEUTRA. Nada de palpites, "Suas pistas" ou "Cérebro da Brisa". ----------
   O tipo do teste de imagens continua aqui (decisão do Daniel em 27/11: manter o teste junto com a régua). */
window.rgFimFase3 = function(){ rgTopo("régua montada"); const temTipo=!FASES_SEPARADAS && typeof tiResultadoHTML==="function" && tiResultadoHTML();
  RG.fase3Fim=RG.fase3Fim||rgHoje(); rgSalva(); rgParaFicha();
  /* V5 · Bloco 9: o resumo do fim da fase (Brisa + 3 destaques) mostra SÓ o que ela escolheu, tirado da ficha, sem interpretar,
     com a frase da "primeira visão". Nada de força das pistas ou gavetas. */
  const dest = window.FICHA&&FICHA.destaques ? FICHA.destaques(3) : [];
  const resumo = typeof resumoBrisa==="function" ? resumoBrisa(3,PREVIA?[]:dest,"Você escolheu")+(window.FICHA?FICHA.htmlPrimeiraVisao():"") : "";
  mostra(`${rgPlantaHTML()}<div class="rot">Fase 3 · A sua régua</div>${resumo}${rgEstrela(true)}
    <h2>Sua régua está montada.</h2>${resumo||FASES_SEPARADAS?"":`<p class="sub">Na próxima fase, você confere o que eu percebi.</p>`}
    ${window.plantaFestaHTML?plantaFestaHTML(3):""}
    ${temTipo?`<h2 class="rg-h3">O seu tipo no teste de imagens</h2>${temTipo}<div class="ti-com"><button class="btn" type="button" onclick="tiCompartilha()">Compartilhar o meu tipo</button></div>`:""}
    ${FASES_SEPARADAS?`<div style="margin-top:18px"><button class="btn" type="button" onclick="click();f4Motivos()">Seguir para a Fase 4</button></div>`:`<div class="porta3" style="margin-top:22px"><div class="pt-cena"><div class="pt-luz" aria-hidden="true"></div><img class="pt-img" src="${NO_SITE?"/app/":""}porta-fase3.webp" alt="Uma porta mágica trancada, com luz dourada escapando pela fresta" width="720" height="892"></div>
      <div class="pt-rot">Fase 4 · em breve</div></div>
    <div style="margin-top:14px"><button class="btn sec" type="button" onclick="click();f3Mapa3()">Voltar ao mapa da Fase 3</button></div>`}`, c=>{ vibra([10,40,10]); somVitoria&&somVitoria(); }); };
/* depois dos Motivos, o "Seguir para a Fase 4" leva de volta ao mapa (a Fase 4 nova ainda não começou) */
if(F3_ABERTA && typeof f4Abre==="function"){ const f4Antigo=f4Abre; window.f4Abre = function(){ if(RG&&RG.intro) return f3Mapa3(); return f4Antigo(); }; }


/* =================== 28/11 · FASE 4 · MOTIVOS (separada da régua, pedido do Daniel) ===================
   O que já estava decidido para os motivos, agora numa fase só deles: abre explicando "por que te faz bem";
   primeiro as situações das fotos que ela escolheu na Fase 1, depois as gerais; para quando tem certeza (mín. 6, máx. 15);
   1ª escolha obrigatória e 2ª opcional; "Nenhuma dessas". No fim, a festa da plantinha e o caminho para a Fase 5. */
const MOTIVOS_SEPARADOS = true;
/* 01/12 · mapa de liberação: a Fase 3 é SÓ a régua. O teste de imagens virou a Fase 5 (Testes) e a Validação, a Fase 6. */
const FASES_SEPARADAS = true;
window.f4Motivos = function(){ rgCarrega(); RG.modo="f4"; RG.intro=true; rgSalva(); entrou=true; pos=R.length-1; try{ localStorage.setItem("7e_fase3_ativa","1"); }catch(e){} rgF4Tela(); };
/* 06/12 (fase5Erro1452) · SÓ NA PRÉVIA: quem já terminou a Fase 4 não cai direto na tela "Fase 4 completa".
   Vê a abertura da fase, com "Começar de novo" (do início) e o fim só por um botão separado. */
if(PREVIA){ const f4Orig=window.f4Motivos, SO_TESTE=typeof TESTE_PREVIA!=="undefined"&&TESTE_PREVIA;
  window.f4VerFim = function(){ rgCarrega(); RG.modo="f4"; rgSalva(); entrou=true; pos=R.length-1; rgF4Fim(); };
  /* 12/12 · bug do link VIP: no app oficial esta tela só tinha "Começar de novo", que APAGAVA a Fase 4. Fora do link da prévia, quem já terminou vê o fim da Fase 4 (nada se perde). */
  window.f4Motivos = function(){ rgCarrega(); if(!RG.fase4Fim) return f4Orig.apply(this,arguments); if(!SO_TESTE) return window.f4VerFim();
    RG.modo="f4"; rgSalva(); entrou=true; pos=R.length-1; rgTopo("motivos"); const E=INTRO.mot;
    mostra(`<div class="rot">Fase 4 · Motivos</div>
      <div class="rg-reforco"><img src="${BRISA}" alt="Brisa"><p><small>Brisa</small>${E.p.join(" ")}</p></div>
      <h2>${E.t}</h2>
      <div class="ti-com" style="display:flex;flex-direction:column;gap:10px;max-width:380px;margin:16px auto 0">
      <button class="btn" type="button" onclick="click();rgRecomecaF4()">Começar de novo</button>
      <button class="btn sec" type="button" onclick="click();f4VerFim()">Ver o fim da Fase 4 (só na prévia)</button></div>`); }; }
/* 04/12 · regra nova (aprovada pelo Daniel): a Fase 4 SEMPRE pergunta ("O que mais te faz bem quando você…?"),
   pelo menos F4_MIN situações nesta rodada, mesmo quando o app já desconfia dos motivos. Nunca pula direto para "completa". */
const F4_MIN = 5;
const rgF4Feitas = () => (RG.f4Rodada||[]).length;
/* sem situação nova, repete uma já respondida em outra vez (nunca uma desta rodada) */
function rgF4Repete(){ const ja=new Set((RG.f4Rodada||[]).concat(RG.motFila||[])), temas=new Set(PREVIA?[...ja].map(id=>SIT_TEMA[id]).filter(Boolean):[]);
  const s=SITUACOES.find(x=>x.dia>0&&SIT[x.id]&&!ja.has(x.id)&&rgTemFotoSit(x.id)&&!(PREVIA&&SIT_TEMA[x.id]&&temas.has(SIT_TEMA[x.id]))); if(!s) return false;
  RG.motFila=(RG.motFila||[]).concat(s.id); rgSalva(); return true; }
/* 10/12 · avaliação do time, itens 12 e 13 (só na prévia): a Fase 4 pergunta SÓ das situações que ela marcou
   (as fotos da Fase 1 e as escolhas da régua), no máximo 8, numa lista fixa feita no começo da rodada.
   Assim o contador "Situação X de N" e a conta do fim batem com as telas que ela viu. */
const F4_MAX_PREVIA = 8;
function rgF4Dela(){ const L=[], temas=new Set();
  const poe=id=>{ if(!id||!SIT[id]||L.includes(id)||!rgTemFotoSit(id)) return; const t=SIT_TEMA[id]; if(t&&temas.has(t)) return; if(t) temas.add(t); L.push(id); };
  rgGostos().forEach(g=>poe(g&&SIT_FASE1[g])); [10,9,8,7,6].forEach(n=>poe(rgSitDe(n))); return L.filter(id=>!f4Recusou(id)); }   /* 13/12 · teste Ester/Daniel: só os números bons (6 a 10) da régua; o 0-1/2-3/4-5 dela ("Roda de samba" no 0-1) não volta como "o que te faz bem" */
/* 13/12 · teste Ester/Daniel: o que ela recusou (gaveta dos "nãos" ou régua de 0 a 3) não entra na Fase 4, igual ao teste da F5 (tiRecusou) */
/* 22/12 · Vera (Yara 3.2): também não volta o que ela marcou como o que MENOS quer nos Coringas 1 a 3 (roda de samba). A Duda não muda. */
const f4MenosCoringa = () => { if(window.AMBIENTE==="duda") return []; const L=[], FT=(window.CORINGAS&&CORINGAS.fotos)||{}, leg=id=>FT[id]&&FT[id].t;
  [1,2,3].forEach(n=>{ let c=null; try{ c=JSON.parse(localStorage.getItem("7e_coringa_c"+n)||"null"); }catch(e){} (c&&c.jogadas||[]).forEach(j=>{ const e=j&&j.escolha||{};
    if(e.menos!=null && leg(e.menos)) L.push(leg(e.menos));   /* C1: ✕ na que menos quer */
    if(n===3 && e.venceu && Array.isArray(j.opcoes)) j.opcoes.forEach(o=>{ const id=String(o).split(":")[1]; if(id && id!==e.foto && leg(id)) L.push(leg(id)); });   /* C3: a que perdeu o duelo */ }); });
  return L; };
const f4Sl = t => String(t||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();
const f4NoMenos = id => { const L=f4MenosCoringa(); if(!L.length) return false; const t=f4Sl(VOCE[id]||(SIT[id]&&SIT[id].txt)||""); if(!t) return false;
  return L.some(m=>{ const x=f4Sl(m.t||m.texto||m.leg||m); return x && (x===t || (x.length>6 && (t.indexOf(x)>=0 || x.indexOf(t)>=0))); }); };
const f4Recusou = id => { try{ if(f4NoMenos(id)) return true; return !!(PREVIA && window.FICHA && FICHA.recusouTexto && FICHA.recusouTexto(VOCE[id]||(SIT[id]&&SIT[id].txt)||"")); }catch(e){ return false; } };
/* 13/12 · Central qtdF4 (Elias viu 5, Augusto 6, Vicente 7): a Fase 4 tem SEMPRE o mesmo número de situações para todas (F4_QTD).
   Primeiro as dela (fotos da F1 e régua); se faltar, completa com outras situações com foto (tema novo primeiro); se sobrar, corta. */
const F4_QTD = 6;
function rgF4Completa(L){ const temas=new Set(L.map(id=>SIT_TEMA[id]).filter(Boolean)), ok0=id=>id&&SIT[id]&&!L.includes(id)&&rgTemFotoSit(id), ok=id=>ok0(id)&&!f4Recusou(id);   /* 13/12 · teste Ester/Daniel: sem o que ela recusou */
  try{ rgMotCandidatas(null).forEach(id=>{ if(L.length<F4_QTD&&ok(id)&&!(SIT_TEMA[id]&&temas.has(SIT_TEMA[id]))){ L.push(id); if(SIT_TEMA[id]) temas.add(SIT_TEMA[id]); } }); }catch(e){}
  SITUACOES.filter(x=>x.dia>0).forEach(x=>{ if(L.length<F4_QTD&&ok(x.id)&&!(SIT_TEMA[x.id]&&temas.has(SIT_TEMA[x.id]))){ L.push(x.id); if(SIT_TEMA[x.id]) temas.add(SIT_TEMA[x.id]); } });
  SITUACOES.filter(x=>x.dia>0).forEach(x=>{ if(L.length<F4_QTD&&ok(x.id)) L.push(x.id); });
  SITUACOES.filter(x=>x.dia>0).forEach(x=>{ if(L.length<F4_QTD&&ok0(x.id)) L.push(x.id); });   /* 13/12 · rede de segurança: se faltar, completa mesmo assim (a F4 tem sempre F4_QTD) */
  return L.slice(0,F4_QTD); }
function rgF4Plano(){ if(!RG.f4Plano||!RG.f4Plano.length){ RG.f4Plano=rgF4Completa(rgF4Dela().slice(0,F4_QTD)); rgSalva(); } return RG.f4Plano; }
function rgF4Tela(){ rgTopo("motivos"); if(TESTE) rgTesteBarra();   /* 04/12: o "Modo teste · opções" aparece também na Fase 4 */
  if(!temF3()) return rgF4Fim();
  if(CORR){ const pl=rgF4Plano(), feitas=RG.f4Rodada||[], falta=pl.filter(id=>!feitas.includes(id));
    if(!falta.length) return rgF4Fim();
    RG.motFila=[falta[0]]; rgSalva(); return rgMotivo(); }
  const fila = () => !!(RG.motFila&&RG.motFila.length);
  if(RG.fase4Fim && !fila()) return rgF4Fim();                       /* já terminou antes: mostra a festa */
  if(rgF4Feitas()>=F4_MIN && rgMotivosOk()) return rgF4Fim();
  if(!fila() && !rgMotProxima() && !(rgF4Feitas()<F4_MIN && rgF4Repete())) return rgF4Fim();
  return rgMotivo(); }
/* 10/12 · Vicente 4.1 (oficial desde 10/12, com os 3 oks): o fim da Fase 4 diz o motivo nº 1 ("Em 6 de 6, você escolheu a pausa.") */
const MOT_CURTO = {soc:"quem você ama", pau:"a pausa", sen:"a sensação", con:"o agrado no fim", jei:"o seu jeito", des:"o desafio"};
function rgF4Top(){ try{ if(!temF3()) return ""; const F=rgF3(), c={}; let tot=0;
  const rod = CORR && RG.f4Plano ? (RG.f4Rodada||[]).filter(id=>RG.f4Plano.includes(id)) : null;
  if(rod) tot=rod.length;   /* prévia: o total é o número de situações que ela viu nesta rodada (o "Nenhuma dessas" também conta) */
  (rod || F.seq).forEach(id=>{ const v=F.r[id]; if(!v||v.n||!v.a) return; if(!rod) tot++; c[v.a]=(c[v.a]||0)+1; });
  const ks=Object.keys(c).sort((a,b)=>c[b]-c[a]); if(!tot||!ks.length||!MOT_CURTO[ks[0]]) return "";
  if(ks.length>1 && c[ks[1]]===c[ks[0]]) return "";   /* empate: não inventa um nº 1 */
  return "Em "+c[ks[0]]+" de "+tot+", você escolheu "+MOT_CURTO[ks[0]]+"."; }catch(e){ return ""; } }
/* 10/12 · Vicente 5.2 (Bloco C): a Fase 5 lê o motivo nº 1 da Fase 4 para cruzar com o resultado do teste (só leitura) */
window.rgF4Contagem = function(){ try{ if(!temF3()) return null; const F=rgF3(), c={}; let tot=0;
  F.seq.forEach(id=>{ const v=F.r[id]; if(!v||v.n||!v.a) return; tot++; c[v.a]=(c[v.a]||0)+1; }); return tot?{c,tot}:null; }catch(e){ return null; } };
/* 10/12 · hackathon F4, conflito 1 (prévia): o fecho junta o motivo 1 e o 2; primeiro "hoje você escolheu…" e "Isso é você?";
   o rótulo ("Você busca a pausa e quem você ama") só DEPOIS que ela confirmar, com o que muda nas surpresas da Fase 7. */
const MOT_BUSCA = {soc:"pessoas",pau:"pausa",sen:"sensações gostosas",con:"um agrado no fim",jei:"fazer do seu jeito",des:"um desafio"};
const MOT_F7 = {soc:"mais momentos com gente querida",pau:"mais momentos de pausa",sen:"mais cheiros, sabores e toques",con:"mais agrados pequenos",jei:"mais coisas no seu ritmo",des:"mais desafios gostosos"};
function rgF4Dois(){ try{ if(!temF3()) return []; const F=rgF3(), c={}; const rod=RG.f4Plano?(RG.f4Rodada||[]).filter(id=>RG.f4Plano.includes(id)):F.seq;
  rod.forEach(id=>{ const v=F.r[id]; if(!v||v.n) return; if(v.a) c[v.a]=(c[v.a]||0)+2; if(v.b) c[v.b]=(c[v.b]||0)+1; });
  return Object.keys(c).filter(k=>MOT_CURTO[k]).sort((a,b)=>c[b]-c[a]).slice(0,2); }catch(e){ return []; } }
window.rgF4Isso = function(sim){ click(); RG.f4Confirmou=sim?"sim":"nao"; rgSalva();
  try{ if(window.FICHA) FICHA.escreve(4,{id:"f4:confirma",tipo:"prova",item:rgF4Dois().join("+"),rotulo:sim?"confirmou os motivos":"disse que não são os motivos",forca:sim?"forte":"fraca"}); }catch(e){}
  rgF4Fim(); };
/* 11/12 · Sala 33, faixa 10 (SÓ NA PRÉVIA, PREVIA_SITE): a frase do fim fica inteira e com as MESMAS palavras das pílulas
   (antes: "Você busca pausa e pessoas.", parecia cortada, e "pausa"/"pessoas"/"desafio" não eram as pílulas "Um respiro"/"Gente querida"/"Superar um pouco"). */
const MOT_BUSCA_P = {soc:"estar com gente querida",pau:"ter um respiro",sen:"sentir o gostinho das coisas",con:"ganhar um agrado",jei:"fazer do seu jeito",des:"superar um pouco"};
const MOT_F7_P = {soc:"mais momentos com gente querida",pau:"mais respiros no seu dia",sen:"mais cheiros, sabores e toques",con:"mais agrados pequenos",jei:"mais coisas do seu jeito",des:"mais desafios gostosos"};
/* 12/12 · erro 14: a carta do fim da F4 (carta-fase.js) mostra os motivos que ELA escolheu na F4, com a foto de cada um (não "O seu 10") */
/* 22/12 · Vera (Yara 3.4): "Superar um pouco" vira "Um desafio gostoso"; no fim da fase e na carta, a foto é a mesma das opções e o recorte mostra o rosto. A Duda não muda. */
const F4_FOTO9 = {sen:["regua-chocolate-derretendo-devagar-na-boca","50% 45%"], jei:["regua-arrumar-a-casa-do-meu-jeito","50% 12%"], soc:[null,"50% 35%"], pau:[null,"50% 5%"], con:[null,"50% 10%"], des:[null,"50% 25%"]};
function f4Nove(){ if(window.AMBIENTE==="duda") return false; MOT_BUSCA_P.des="um desafio gostoso"; if(F4_PAL.des) F4_PAL.des[1]="Um desafio gostoso"; return true; }
function f4FotoMot(k){ const pasta=(typeof NO_SITE!=="undefined"&&NO_SITE)?"/app/":"", x=f4Nove()&&F4_FOTO9[k]; return { src:pasta+"fotos-canva/"+(x&&x[0]||"regua-motivo-"+k)+".png", pos:x?x[1]:"50% 50%" }; }
window.F4_CARTA = function(){ try{ f4Nove(); return rgF4Dois().map(k=>{ const f=f4FotoMot(k); return { t:"Você busca "+MOT_BUSCA_P[k], img:f.src, pos:f.pos }; }); }catch(e){ return []; } };
function rgF4FimHK(n){ f4Nove(); const D=rgF4Dois(), ok=RG.f4Confirmou; const BUSCA=F4_PREV?MOT_BUSCA_P:MOT_BUSCA, F7=F4_PREV?MOT_F7_P:MOT_F7;
  const nomes=D.map(k=>MOT_CURTO[k]), junta=a=>a.length>1?a[0]+" e "+a[1]:a[0]||"";
  let meio="";
  /* 12/12 · erro 14 (Daniel 14h03/14h07): o fim da F4 mostra o que ELA contou NA F4 (o motivo que mais pesou, ou a mistura dos 2),
     com a FOTO do motivo em cima e 1 linha. Sai o "Isso é você? / Sim, sou eu" (não devolve a escolha para ela confirmar).
     O link da prévia de teste continua com o formato antigo, para comparar. */
  const F4_NOVO = !(typeof TESTE_PREVIA!=="undefined"&&TESTE_PREVIA);
  if(F4_NOVO && D.length){ const f0=f4FotoMot(D[0]);
    meio=`<div class="f4-fimfoto"><img src="${f0.src}" alt="" style="width:100%;aspect-ratio:4/3;object-fit:cover;object-position:${f0.pos};border-radius:20px;display:block;box-shadow:0 14px 34px rgba(0,0,0,.45)"></div>
      <h2 style="margin-top:16px">O que mais te move: ${esc(junta(D.map(k=>MOT_BUSCA_P[k])))}.</h2>
      <p class="sub" style="font-size:20px">Nas suas surpresas da Fase 7, vou trazer ${esc(junta(D.map(k=>MOT_F7_P[k])))}.</p>`; }
  else if(!D.length) meio=`<h2>${n?"Você respondeu "+n+(n===1?" situação":" situações")+".":"Pronto por aqui."}</h2>`;
  else if(!ok) meio=`<p class="sub" style="font-size:20px">${typeof NOITE_ACENDE!=="undefined"&&NOITE_ACENDE?`Pelo que você escolheu, você busca ${esc(junta(D.map(k=>BUSCA[k])))}.`:`Hoje você escolheu mais ${esc(junta(nomes))}.`}</p><h2>Isso é você?</h2>
    <div class="ti-com"><button class="btn" type="button" onclick="rgF4Isso(true)">Sim, sou eu</button><button class="btn sec" type="button" onclick="rgF4Isso(false)">Não muito</button></div>`;
  else if(ok==="sim") meio=`<h2>Você busca ${esc(junta(D.map(k=>BUSCA[k])))}.</h2><p class="sub" style="font-size:20px">Nas suas surpresas da Fase 7, vou trazer ${esc(junta(D.map(k=>F7[k])))}.</p>`;
  else meio=`<h2>Tudo bem. O que vale é o que você sente.</h2><p class="sub" style="font-size:20px">Eu continuo prestando atenção nas próximas fases.</p>`;
  const segue = !D.length || ok || F4_NOVO ? `<div style="margin-top:14px"><button class="btn" type="button" onclick="click();rgSaiF4();if(typeof tiAbre==='function')tiAbre()">Seguir para a Fase 5 →</button></div>` : "";
  const festa=ok||!D.length||F4_NOVO?(window.plantaFestaHTML?plantaFestaHTML(4):""):"";   /* 11/12 · correção (Noite): uma planta só na tela (sem a do topo quando a da festa aparece) */
  mostra(`${festa&&typeof NOITE_ACENDE!=="undefined"&&NOITE_ACENDE?"":rgPlantaHTML()}<div class="rot">Fase 4 completa</div>${meio}${festa}${segue}
    ${(typeof TESTE_PREVIA!=="undefined"&&TESTE_PREVIA)?`<div style="margin-top:12px"><button class="btn sec" type="button" onclick="click();rgRecomecaF4()">Fazer a Fase 4 de novo (só na prévia)</button></div>`:""}`, c=>{ vibra([10,40,10]); }); }   /* 12/12: apagava a Fase 4 de quem tocava; só no link da prévia */
function rgF4Fim(){ RG.modo="f4"; rgTopo("motivos");   /* 08/12: o topo diz "Fase 4" mesmo quando ela abre o app direto nesta tela */ RG.fase4Fim=RG.fase4Fim||rgHoje(); rgSalva(); try{ window.FICHA&&FICHA.marcaFase&&FICHA.marcaFase(4); }catch(e){}
  const n = PREVIA && RG.f4Plano ? (RG.f4Rodada||[]).filter(id=>RG.f4Plano.includes(id)).length : motFeitas();
  if(PREVIA) return rgF4FimHK(n);
  mostra(`${rgPlantaHTML()}<div class="rot">Fase 4 completa</div>
    <div class="rg-reforco"><img src="${BRISA}" alt="Brisa"><p><small>Brisa</small>${PREVIA?(n?"Agora eu sei por que as coisas te fazem bem.":"Tudo bem pular. As situações ficam guardadas para outro dia.")+" A seguir, a Fase 5: testes rápidos com fotos.":"Parabéns! Agora eu entendo melhor por que as coisas te fazem bem. Na Fase 5, uns testes rápidos para eu te conhecer ainda mais."}</p></div>${/* 10/12 · Vicente (Bloco E, SÓ NA PRÉVIA): a fala de 27 palavras vira 9; a gravação inteira continua no botão */""}${window.botaoBrisa?botaoBrisa("brisa-041.mp3","Parabéns! Agora eu entendo melhor por que as coisas te fazem bem. Na Fase 5, uns testes rápidos para eu te conhecer ainda mais."):""}
    <h2>${rgF4Top()||(n?"Você respondeu "+n+(n===1?" situação":" situações")+".":"Pronto por aqui.")}</h2>
    ${window.plantaFestaHTML?plantaFestaHTML(4):""}
    <div style="margin-top:14px"><button class="btn" type="button" onclick="click();rgSaiF4();if(typeof tiAbre==='function')tiAbre()">Seguir para a Fase 5</button></div>
    ${(typeof TESTE_PREVIA!=="undefined"&&TESTE_PREVIA)?`<div style="margin-top:12px"><button class="btn sec" type="button" onclick="click();rgRecomecaF4()">Fazer a Fase 4 de novo (só na prévia)</button></div>`:""}`, c=>{ vibra([10,40,10]); }); }
window.rgSaiF4 = function(){ rgCarrega(); RG.modo=null; rgSalva(); };
/* 04/12: apaga SÓ as respostas da Fase 4 (Fases 1, 2 e 3 ficam como estão) e abre a Fase 4 do começo, com a Brisa explicando de novo */
window.rgRecomecaF4 = function(){ try{ click(); }catch(e){} if(typeof rgFechaModal==="function") rgFechaModal();
  try{ document.querySelectorAll("#libpainel").forEach(e=>e.remove()); }catch(e){}
  rgCarrega(); try{ if(window.FICHA&&FICHA.recomeca) FICHA.recomeca(4); }catch(e){}
  const F=rgF3(); F.seq=[]; F.r={}; F.descoberta=null; F.atual=null; f3Salva();
  RG.motFila=[]; RG.f4Rodada=[]; RG.f4Plano=null; RG.fase4Fim=null; RG.f4Confirmou=null; RG.explica=RG.explica||{}; delete RG.explica.mot;
  RG.modo="f4"; RG.intro=true; rgSalva(); entrou=true; pos=R.length-1; try{ localStorage.setItem("7e_fase3_ativa","1"); }catch(e){}
  try{ history.replaceState(null,"",location.pathname+location.search+"#fase4"); }catch(e){} window.scrollTo(0,0); rgF4Tela(); };
/* voltar para a Fase 3 tira o modo da Fase 4 */
{ const c0=window.rgComeca; window.rgComeca=function(){ rgCarrega(); RG.modo=null; rgSalva(); return c0.apply(this,arguments); }; window.f3DaBrisa=window.rgComeca; }

/* =================== BLOCO 5 (V4) · PLANO PAGO (só preparado, DESLIGADO) ===================
   Pago: "avançar um dia" na hora; grátis espera o dia seguinte.
   Recomeçar uma fase: grátis 1 vez por semana; pago até 5 vezes por semana. Recomeçar apaga as respostas daquela fase.
   Para ligar: PLANO.ligado = true e PLANO.tipo vem da compra ("gratis" ou "pago"). Nada disso aparece na tela por enquanto. */
const PLANO = { ligado:false, tipo:"gratis" };
const rgPago = () => PLANO.ligado && PLANO.tipo==="pago";
const semanaDe = d => Math.floor(diaNum(d)/7);
function rgRecomecosNaSemana(){ const w=semanaDe(rgHoje()); return (RG.recomecos||[]).filter(d=>semanaDe(d)===w).length; }
window.rgPodeAvancarDia = () => rgPago();
window.rgPodeRecomecar = () => PLANO.ligado && rgRecomecosNaSemana() < (rgPago()?5:1);
window.rgAvancaDiaPago = function(){ if(!rgPodeAvancarDia()) return; click(); rgCarrega(); RG.desloc=(RG.desloc||0)+1; RG.hoje=null; rgSalva(); rgTela(); };
window.rgRecomecaFase = function(){ if(!window.rgPodeRecomecar()) return; click(); if(window.FICHA) FICHA.recomeca(3); /* V5 · Bloco 9: na tela fica zerada; na ficha, o antigo vira pista fraca */ const rec=(RG.recomecos||[]).concat(rgHoje()), d=RG.desloc||0;
  RG=rgNovo(); RG.recomecos=rec; RG.desloc=d; RG.intro=true; RG.primeiroDia=rgHoje(); rgSalva(); try{ F3=null; localStorage.removeItem("7e_fase3"); }catch(e){} rgTela(); };

/* ---------- botões só da prévia (sem modo teste) ---------- */
window.rgPulaEspera = function(){ click(); RG.hoje=null; rgSalva(); rgTela(); };
window.rgRefazColoque = function(){ click(); RG.col={}; delete RG.colFeito; rgSalva(); rgTela(); };
window.rgZera = function(){ click(); if(window.FICHA) FICHA.recomeca(3); /* V5 · Bloco 9: na tela fica zerada; na ficha, o antigo vira pista fraca */ RG=rgNovo(); rgSalva(); entrou=true; pos=R.length-1; desenha(); };

/* =================== BLOCO A · LINK DIRETO =================== */
/* No modo teste, o app abre direto na Fase 3 (sem passar pelas Fases 1 e 2), com as respostas de exemplo. */
if(TESTE){ rgCarrega(); rgExemploF1(); fechaPainel&&fechaPainel(); entrou=true; pos=R.length-1;
  try{ localStorage.setItem("7e_fase3_ativa","1"); }catch(e){}
  const g=document.getElementById("guia-ios"); if(g) g.remove();
  if(window.F3_COMPLETA || /[?&#]completa/i.test(location.search+location.hash)) window.rgCompletaTeste();
  else if(RG.intro) window.f3Abre(); else window.trava3(); }
})();
