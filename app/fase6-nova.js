/* =====================================================================
   7entidos · A NOVA FASE 6 · SÓ NA PRÉVIA (12/12, Sala 33, pedido aprovado: blocos 1 a 3)
   Liga com window.NOVA_F6 (index.html: = PREVIA_SITE). Fora da prévia este arquivo nem é carregado:
   o app oficial continua com a Fase 6 de antes (fase6-akinator.js), sem mudar nada.

   BLOCO 1 · os "sucos" das Fases 1 a 5 chegam na Fase 6: window.SUCOS6() devolve a lista de pistas
     { hip (hipótese), forca (-1 a 1; negativa = contra), origem ("Fase N · jogo") }.
   BLOCO 2 · a Fase 6 nova (~8 min, só toque, uma instrução por tela, foto primeiro, dourado só no botão principal):
     a) Dois domingos (2 rodadas de 3 cenas, no máximo 6 das 8 cenas)   b) Ajuste a cena (gente, som, movimento)
     c) Encher o baú (12 objetos: Vai pro baú · Talvez · Não é meu)      d) Dois retratos (2 rodadas)
     e) Coringa Rei (invisível)                                          f) Porta da Fase 7 (sem resumo)
     Por baixo: cada jogo enche os copos (guarda-chuva, GC.aplica), guarda o tempo de resposta, e um Akinator escolhe
     a próxima jogada (a que mais separa as pistas em dúvida). Cada jogada guarda: hipóteses testadas, resultado, tempo, método.
   BLOCO 3 · Coringa Rei (invisível, entre a Fase 6 e a Fase 7): dá nota a cada pista.
     10 = confirmada por 2 jogos/fases diferentes · 9 = 1 a favor e nenhum contra · 8 = só sinal fraco a favor
     · um "contra" = fora. Para a Fase 7 vão só as notas 9 e 10; só se não houver nenhuma, vão as 8.
     Cada pista leva a origem (que jogos/fases confirmaram), só por dentro, nunca aparece na tela.
     A Fase 7 lê por window.F6_PONTES() (o mesmo caminho de antes). Sem os dados novos, volta para o de antes.
   Fotos: PROVISÓRIAS (as finais estão sendo feitas). Trocar só a tabela FOTOS_NOVA_F6, pelo nome.
   Guardado só no celular: "7e_f6nova" (andamento e jogadas), "7e_rei" (as pistas do Coringa Rei), "7e_fase6" (fim).
   ===================================================================== */
(function(){
if(!window.NOVA_F6 || typeof mostra !== "function") return;
var K = "7e_f6nova", KR = "7e_rei", V = 1;
var PASTA = (typeof NO_SITE !== "undefined" && NO_SITE) ? "/app/" : "";

/* ---------- fotos: UMA tabela só (trocar o arquivo aqui quando as fotos finais chegarem) ---------- */
var FOTOS_NOVA_F6 = window.FOTOS_NOVA_F6 = {
  /* a) Dois domingos */
  "domingo-mar":        "fotos-canva/teste-praia-vazia-de-manha-cedo.jpg",
  "domingo-almoco":     "fotos-canva/sit-comidavo.jpg",
  "domingo-trilha":     "fotos-canva/movimento-subir-uma-trilha.png",
  "domingo-leitura":    "fotos-canva/regua-cheiro-de-livro-novo.png",
  "domingo-feira":      "fotos-canva/tesouro-passear-na-feira.png",
  "domingo-ceramica":   "fotos-canva/regua-maos-na-massa-de-pao.png",
  "domingo-jantar":     "fotos-canva/teste-jantar-a-dois-a-luz-de-velas.jpg",
  "domingo-show":       "fotos-canva/regua-ouvir-a-minha-musica-preferida-ao-vivo.png",
  /* b) Ajuste a cena */
  "ajuste-gente-sozinha":  "fotos-canva/regua-companhia-sozinha.png",
  "ajuste-gente-amiga":    "fotos-canva/tesouro-bater-papo-com-alguem-querido.png",
  "ajuste-gente-roda":     "fotos-canva/regua-companhia-com-amigos.png",
  "ajuste-som-silencio":   "fotos-canva/tesouro-um-momento-de-silencio-so-meu.png",
  "ajuste-som-baixinha":   "fotos-canva/regua-ouvir-o-radio-na-estacao-que-eu-gosto.png",
  "ajuste-som-festa":      "fotos-canva/teste-festa-com-amigos-dancando.jpg",
  "ajuste-mov-sentada":    "fotos-canva/regua-ultimo-em-silencio.png",
  "ajuste-mov-caminhando": "fotos-canva/tesouro-caminhar-ao-ar-livre.png",
  "ajuste-mov-dancando":   "fotos-canva/regua-dancar-sozinha-na-sala.png",
  /* c) Encher o baú */
  "bau-concha":   "fotos-canva/regua-caminhar-descalca-na-areia.png",
  "bau-cafe":     "fotos-canva/regua-cafe-coado-na-hora.png",
  "bau-fone":     "fotos-canva/teste-musica-baixinha-no-fone-em-casa.jpg",
  "bau-livro":    "fotos-canva/teste-lendo-calma-no-aviao.jpg",
  "bau-ingresso": "fotos-canva/teste-roda-de-samba-ao-vivo.jpg",
  "bau-tenis":    "fotos-canva/teste-caminhada-no-caminho-de-sempre.jpg",
  "bau-pincel":   "fotos-canva/teste-aprender-a-pintar-com-tinta.jpg",
  "bau-novelo":   "fotos-canva/sit-cobertor.jpg",
  "bau-planta":   "fotos-canva/tesouro-cuidar-de-plantas.png",
  "bau-receita":  "fotos-canva/tesouro-cozinhar-para-quem-eu-gosto.png",
  "bau-camera":   "fotos-canva/regua-estado-com-uma-lembranca-boa-junto.png",
  "bau-mapa":     "fotos-canva/sit-viagem.jpg",
  /* d) Dois retratos */
  "retrato-agua":     "fotos-canva/teste-de-olhos-fechados-ouvindo-o-mar.jpg",
  "retrato-roda":     "fotos-canva/regua-rir-muito-com-as-amigas.png",
  "retrato-planejar": "fotos-canva/teste-agenda-colorida-e-organizada.jpg",
  "retrato-deixar":   "fotos-canva/teste-dia-livre-sem-planos.jpg",
  /* f) Porta da Fase 7 (o baú dourado do app) */
  "porta-bau-aberto":  "bau/bau-4-r.webp",
  "porta-bau-fechado": "bau/bau-3-r.webp"
};
function foto(k){ return PASTA + (FOTOS_NOVA_F6[k] || ""); }

/* ---------- as hipóteses (pistas) que a Fase 6 testa ----------
   gc: onde a pista enche o copo do guarda-chuva (e a peça que a Fase 7 entende). leit: a leitura para a cartinha da Fase 7. */
var HIP = {
  mar:       { gc:["tema","natureza"],    leit:"perto da água, o seu dia fica mais leve" },
  natureza:  { gc:["tema","natureza"],    leit:"o verde e o ar livre são onde você descansa de verdade" },
  silencio:  { gc:["tema","calma"],       leit:"o silêncio é onde você descansa de verdade" },
  calma:     { gc:["tema","calma"],       leit:"você floresce quando ninguém te apressa" },
  sozinha:   { gc:["motivo","pau"],       leit:"um tempo só seu te devolve inteira" },
  gente:     { gc:["tema","pessoas"],     leit:"a sua energia cresce no meio da roda" },
  companhia: { gc:["motivo","soc"],       leit:"o que te faz bem vem dividido com alguém querido" },
  familia:   { gc:["tema","pessoas"],     leit:"a mesa cheia da família é o seu lugar" },
  musica:    { gc:["sentido","audicao"],  leit:"uma música muda o seu dia antes de você perceber" },
  agito:     { gc:["tema","alegria"],     leit:"o movimento e a festa te devolvem a leveza" },
  movimento: { gc:["sentido","corpo"],    leit:"o seu corpo gosta de estar em movimento" },
  lembranca: { gc:["tema","memoria"],     leit:"as lembranças são o seu lugar seguro" },
  criar:     { gc:["motivo","jei"],       leit:"criar com as mãos te deixa inteira no momento" },
  aprender:  { gc:["motivo","des"],       leit:"aprender uma coisa nova te acende" },
  cuidar:    { gc:["tipo","gen"],         leit:"cuidar é o seu jeito de estar bem" },
  novidade:  { gc:["tipo","abe"],         leit:"o novo te acende" },
  viagem:    { gc:["tipo","abe"],         leit:"conhecer lugares novos te enche de vida" },
  planejar:  { gc:["tipo","org"],         leit:"ter tudo no lugar te dá chão" },
  deixar:    { gc:["tipo","abe"],         leit:"deixar o dia acontecer te dá leveza" },
  paladar:   { gc:["sentido","paladar"],  leit:"você repara no sabor das coisas e aproveita cada pedaço" },
  visao:     { gc:["sentido","visao"],    leit:"os seus olhos chegam antes de tudo" },
  audicao:   { gc:["sentido","audicao"],  leit:"um som bom muda o seu dia" },
  tato:      { gc:["sentido","tato"],     leit:"o toque é o seu jeito de saber que está tudo bem" },
  olfato:    { gc:["sentido","olfato"],   leit:"um cheiro te leva longe em um segundo" }
};
/* opostos: escolher um lado numa escolha direta (ajuste, retrato) conta contra o outro */
var OPOSTO = { silencio:["agito"], calma:["agito"], agito:["silencio","calma"], sozinha:["gente"], gente:["sozinha"], planejar:["deixar"], deixar:["planejar"] };

/* =====================================================================
   BLOCO 1 · SUCOS6: o que as Fases 1 a 5 já mostraram, em pistas da Fase 6
   ===================================================================== */
var KW = [
  ["mar", /praia|\bmar\b|onda|maresia|areia|[áa]gua|cachoeira|boiar|nadar/i],
  ["natureza", /verde|planta|jardim|natureza|trilha|parque|grama|[áa]rvore|\bflor|terra molhada|ar livre|passarinh|c[ée]u/i],
  ["silencio", /sil[êe]ncio|sossego|s[óo] meu|quietinh/i],
  ["calma", /calma|devagar|sem pressa|tranquil|\brede\b|cochil|descans|em paz|no meu ritmo|deitar/i],
  ["sozinha", /sozinha|s[óo] meu|s[óo] seu/i],
  ["gente", /amigas?\b|amigos|turma|festa|\broda\b|pessoas|grupo|vizinh/i],
  ["companhia", /quem (eu )?amo|algu[ée]m querid|a dois|companhia|abra[çc]o|m[ãa]os? dadas?|bater papo|conversa/i],
  ["familia", /fam[íi]lia|filh|net[oa]s?\b|\bm[ãa]e\b|almo[çc]o de domingo/i],
  ["musica", /m[úu]sica|cantar|samba|\bshow\b|r[áa]dio|forr[óo]/i],
  ["agito", /festa|dan[çc]ar|samba|\bshow\b|agito|torcida|divers[õo]es/i],
  ["movimento", /caminh|dan[çc]|\bandar\b|bicicleta|trilha|nadar|hidro|alongar|exerc|pular/i],
  ["lembranca", /lembran|fotos? antiga|antig|mem[óo]ria|saudade/i],
  ["criar", /pintar|desenh|artesan|\bcriar|com as minhas m[ãa]os|m[ãa]os na massa|costur|tric[ôo]|croch|cer[âa]mica/i],
  ["aprender", /aprend|\bler\b|livro|leitura|curso|\baula/i],
  ["cuidar", /cuidar|\bplantas\b|regar|cozinhar para|ajudar/i],
  ["novidade", /lugar novo|desconhecid|diferente|nunca (tinha|provou)|novidade/i],
  ["viagem", /viag|viajar|conhecer um lugar|\bmapa\b/i],
  ["planejar", /planej|organiz|\blista\b|agenda|roteiro/i],
  ["deixar", /sem planos|sem compromisso|acontecer|dia livre/i],
  ["paladar", /sabor|comer|comida|prato|caf[ée]|bolo|ch[áa]\b|doce|fruta|arroz|feij|p[ãa]o|sorvete|chocolate|receita|almo[çc]o|jantar/i],
  ["visao", /\bver\b|olhar|p[ôo]r do sol|cores|paisagem|c[ée]u/i],
  ["audicao", /ouvir|\bsom\b|barulho/i],
  ["tato", /toque|macio|cobertor|massagem|\bpele\b|textura|carinho|len[çc]ol/i],
  ["olfato", /cheiro|perfume|aroma|caf[ée] passando/i]
];
function tagsDe(t){ t = String(t || "").replace(/-/g, " "); var L = []; KW.forEach(function(k){ if(k[1].test(t)) L.push(k[0]); }); return L; }
var TEMA_HIP = { natureza:["natureza"], pessoas:["gente","companhia"], aconchego:["calma"], calma:["calma","silencio"], alegria:["agito","musica"], memoria:["lembranca"] };
var SENT_HIP = { visao:["visao"], audicao:["audicao"], tato:["tato"], olfato:["olfato"], paladar:["paladar"], equilibrio:["movimento"], corpo:["movimento"] };
var MOT_HIP = { soc:["companhia","gente"], pau:["silencio","calma"], sen:["tato"], con:["paladar"], jei:["criar"], des:["aprender","novidade"] };
var TIPO_HIP = { ext:["gente","agito"], abe:["novidade","viagem","deixar"], gen:["cuidar","companhia"], org:["planejar"], cal:["calma","silencio"] };
function js(k){ try{ return JSON.parse(localStorage.getItem(k) || "null"); }catch(x){ return null; } }
window.SUCOS6 = function(){
  var L = [], R = null, F = null;
  function poe(hs, forca, origem){ (hs || []).forEach(function(h){ if(HIP[h] && forca) L.push({ hip:h, forca:Math.max(-1, Math.min(1, Math.round(forca * 100) / 100)), origem:origem }); }); }
  try{ R = window.F6_RESUMO ? F6_RESUMO() : null; }catch(x){}
  try{ F = window.FICHA ? FICHA.carrega() : null; }catch(x){}
  if(R){
    /* Fase 1: os temas (quantas fotos de cada tema ela escolheu) e as fotos de cada sentido */
    var tm = R.fase1.temas || {}; Object.keys(tm).forEach(function(t){ poe(TEMA_HIP[t], Math.min(1, tm[t] / 3), "Fase 1 · temas"); });
    var gs = R.fase1.gostos || {}; Object.keys(gs).forEach(function(sid){ poe(tagsDe(gs[sid]), 0.35, "Fase 1 · gostos"); poe(SENT_HIP[sid], 0.2, "Fase 1 · gostos"); });
    /* Fase 2: o nível em cada jogo, o que quis jogar de novo, o sentido mais rápido e as preferências fortes */
    var nv = R.fase2.niveis || {}; Object.keys(nv).forEach(function(sid){ if(nv[sid] >= 0.5) poe(SENT_HIP[sid], 0.7 * nv[sid], "Fase 2 · nível no jogo"); });
    (R.fase2.repetiu || []).forEach(function(sid){ poe(SENT_HIP[sid], 0.5, "Fase 2 · jogou de novo"); });
    (R.fase2.pistasFortes || []).forEach(function(p){ poe(tagsDe(p.rotulo), 0.6, "Fase 2 · preferência no jogo"); if(p.sentido) poe(SENT_HIP[p.sentido], 0.5, "Fase 2 · preferência no jogo"); });
    /* Fase 3: a régua de 0 a 10 de cada item, com o motivo e a certeza (nota baixa conta contra) */
    (R.fase3.notas || []).forEach(function(n){ var hs = tagsDe(n.rotulo);
      if(n.numero >= 7){ var f = ((n.numero - 5) / 5) * (n.certeza != null ? 0.6 + 0.4 * n.certeza : 0.8);
        poe(hs, f, "Fase 3 · régua"); if(n.sentido) poe(SENT_HIP[n.sentido], f * 0.6, "Fase 3 · régua"); if(n.motivo) poe(MOT_HIP[n.motivo], f * 0.7, "Fase 3 · motivo da nota"); }
      else if(n.numero <= 3) poe(hs, -(4 - n.numero) / 4, "Fase 3 · régua (nota baixa)"); });
    /* Fase 4: o motivo principal e a mistura */
    var ms = R.fase4.motivos || [], mx = ms.length ? Math.max.apply(null, ms.map(function(m){ return m.pontos || 0; })) || 1 : 1;
    ms.forEach(function(m, i){ poe(MOT_HIP[m.id], ((m.pontos || 0) / mx) * [1, 0.6, 0.35][i], "Fase 4 · motivo"); });
    /* Fase 5: o tipo e os pontos nos 5 traços */
    var tp = R.fase5.tipo, pts = (tp && tp.pontos) || ((js("7e_pistas_tracos") || {}).pontos) || null;
    if(pts && typeof pts === "object"){ var mp = Math.max.apply(null, Object.keys(pts).map(function(k){ return +pts[k] || 0; })) || 1;
      Object.keys(pts).forEach(function(k){ var r = (+pts[k] || 0) / mp; if(r >= 0.4) poe(TIPO_HIP[k], 0.85 * r, "Fase 5 · traços"); }); }
    if(tp && tp.id) poe(TIPO_HIP[tp.id], 0.6, "Fase 5 · tipo");
    /* os "nãos" de qualquer fase */
    (R.naos || []).forEach(function(r){ poe(tagsDe(r), -0.7, "Os nãos"); });
  }
  /* Fase 2: o sentido em que ela foi mais rápida (jogos da Paola que ela terminou) */
  try{ var rap = ((F && F.gavetas && F.gavetas.jogo) || []).filter(function(p){ return p && !p.recomecou && p.tipo === "jogo-da-paola" && p.extra && p.extra.fim === "terminou" && p.extra.segundos != null; })
      .sort(function(a, b){ return a.extra.segundos - b.extra.segundos; })[0];
    if(rap) poe(SENT_HIP[((rap.pecas || {}).sentidos || [])[0]], 0.4, "Fase 2 · mais rápida"); }catch(x){}
  /* Fase 1: o Tesouro ("Amo" conta a favor, "Não gosto" conta contra) */
  var ts = js("7e_tesouro"); if(ts && ts.r1) Object.keys(ts.r1).forEach(function(slug){ var r = ts.r1[slug];
    if(r === "amo") poe(tagsDe(slug), 0.5, "Fase 1 · tesouro"); else if(r === "nao_gosto") poe(tagsDe(slug), -0.6, "Fase 1 · tesouro"); });
  return L; };

/* =====================================================================
   o estado (só no celular) e as provas
   ===================================================================== */
function ler(){ var s = js(K); return s && s.v === V ? s : null; }
function grava(s){ try{ localStorage.setItem(K, JSON.stringify(s)); }catch(x){} }
function novo(){ return { v:V, comecou:Date.now(), passo:0, jogadas:[], prova:{}, dom:{ r:0, vistas:[] }, ajuste:{ i:0, ordem:null, esc:{} }, bau:{ feitos:{} }, ret:{ i:0, ordem:null } }; }
var NOME_JOGO = { domingos:"Fase 6 · Dois domingos", ajuste:"Fase 6 · Ajuste a cena", bau:"Fase 6 · Encher o baú", retratos:"Fase 6 · Dois retratos" };
/* prova[jogo][hip] = { f:a favor, c:contra, m:talvez } */
function marca(s, jogo, hs, tipo){ var P = s.prova[jogo] = s.prova[jogo] || {}; (hs || []).forEach(function(h){ var x = P[h] = P[h] || { f:0, c:0, m:0 }; x[tipo]++; }); }
function resultadoJogo(x){ if(!x) return null; if(x.c > 0 && x.f === 0 && x.m === 0) return "contra"; if(x.f > 0 && x.c === 0) return "forte"; if(x.f > 0 || x.m > 0) return "fraca"; return null; }
/* enche os copos do guarda-chuva (o placar de certeza) */
function copos(jogo, fav, contra){ try{ if(!window.GC || !GC.aplica) return; var L = [];
  (fav || []).forEach(function(h){ var g = HIP[h] && HIP[h].gc; if(g) L.push({ dim:g[0], h:g[1], f:2 }); });
  (contra || []).forEach(function(h){ var g = HIP[h] && HIP[h].gc; if(g) L.push({ dim:g[0], h:g[1], f:0.5 }); });
  if(L.length) GC.aplica(L, "f6nova-" + jogo); }catch(x){} }
function anota(s, j){ j.em = Date.now(); s.jogadas.push(j); }

/* as fontes de cada pista: as Fases 1 a 5 (uma fonte por fase) + cada jogo da Fase 6 */
function fontes(s){ var M = {};
  function poe(h, fonte, nivel, de){ var m = M[h] = M[h] || {}; var x = m[fonte] = m[fonte] || { nivel:null, de:[] };
    var ordem = { contra:3, forte:2, fraca:1 }; if(!x.nivel || ordem[nivel] > ordem[x.nivel]) x.nivel = nivel; if(de && x.de.indexOf(de) < 0) x.de.push(de); }
  var suc = []; try{ suc = window.SUCOS6(); }catch(x){}
  var porFase = {}; suc.forEach(function(p){ var fase = String(p.origem).split(" · ")[0]; var k = p.hip + "|" + fase, a = porFase[k] = porFase[k] || { hip:p.hip, fase:fase, max:0, min:0, de:[] };
    a.max = Math.max(a.max, p.forca); a.min = Math.min(a.min, p.forca); if(a.de.indexOf(p.origem) < 0) a.de.push(p.origem); });
  Object.keys(porFase).forEach(function(k){ var a = porFase[k];
    var nivel = a.min <= -0.6 && a.max < 0.6 ? "contra" : a.max >= 0.6 ? "forte" : a.max >= 0.3 ? "fraca" : null;
    if(nivel) a.de.forEach(function(d){ poe(a.hip, a.fase, nivel, d); }); });
  Object.keys((s && s.prova) || {}).forEach(function(jogo){ var P = s.prova[jogo]; Object.keys(P).forEach(function(h){ var r = resultadoJogo(P[h]); if(r) poe(h, NOME_JOGO[jogo] || jogo, r, NOME_JOGO[jogo] || jogo); }); });
  return M; }

/* =====================================================================
   BLOCO 3 · CORINGA REI (invisível): a nota de cada pista e o que segue para a Fase 7
   ===================================================================== */
function notaDe(fs){ var L = Object.keys(fs || {}).map(function(k){ return fs[k].nivel; });
  if(L.indexOf("contra") >= 0) return 0;
  var fortes = L.filter(function(n){ return n === "forte"; }).length, fracas = L.filter(function(n){ return n === "fraca"; }).length;
  return fortes >= 2 ? 10 : fortes === 1 ? 9 : fracas >= 1 ? 8 : 0; }
var REI_MAX = 6;
function coringaRei(s){ var M = fontes(s), todas = Object.keys(HIP).map(function(h){ var fs = M[h] || {};
    return { hip:h, nota:notaDe(fs), fontes:Object.keys(fs).map(function(k){ return { fonte:k, nivel:fs[k].nivel, de:fs[k].de }; }),
      origem:Object.keys(fs).filter(function(k){ return fs[k].nivel === "forte" || fs[k].nivel === "fraca"; }),
      daF6:Object.keys(fs).filter(function(k){ return k.indexOf("Fase 6") === 0 && fs[k].nivel === "forte"; }).length }; });
  var boas = todas.filter(function(p){ return p.nota >= 9; }), regra = "9 e 10";
  if(!boas.length){ boas = todas.filter(function(p){ return p.nota === 8; }); regra = "só 8 (nenhuma 9 ou 10)"; }
  boas.sort(function(a, b){ return b.nota - a.nota || b.daF6 - a.daF6 || b.origem.length - a.origem.length; });
  var r = { v:1, em:Date.now(), regra:regra, pistas:boas.slice(0, REI_MAX).map(function(p){ return { hip:p.hip, nota:p.nota, gc:HIP[p.hip].gc, leitura:HIP[p.hip].leit, origem:p.origem, fontes:p.fontes }; }),
    fora:todas.filter(function(p){ return p.nota === 0 && p.fontes.some(function(f){ return f.nivel === "contra"; }); }).map(function(p){ return p.hip; }),
    todas:todas.map(function(p){ return { hip:p.hip, nota:p.nota }; }) };
  try{ localStorage.setItem(KR, JSON.stringify(r)); }catch(x){}
  try{ localStorage.setItem("7e_pontes", JSON.stringify(reiParaPontes(r))); }catch(x){}
  return r; }
window.CORINGA_REI = function(){ return coringaRei(ler()); };
/* a Fase 7 lê as pontes por F6_PONTES(): com o Rei, só as pistas aprovadas (no formato de sempre); sem ele, o caminho de antes */
function reiParaPontes(r){ var visto = {}, P = [];
  (r.pistas || []).forEach(function(p){ var d = p.gc[0], id = p.gc[1], k = d + ":" + id; if(visto[k]) return; visto[k] = 1; var ids = {}; ids[d] = id;
    P.push({ id:"rei:" + p.hip, dims:[d], ids:ids, leitura:p.leitura.charAt(0).toUpperCase() + p.leitura.slice(1) + ".", placar:p.nota / 10, provas:{}, n:p.origem.length, invisiveis:0,
      contra:0, hesitou:false, passou:true, caiu:false, dela:p.nota === 10, ia:false, de:null, ja:false, jeito:null, rei:{ hip:p.hip, nota:p.nota, origem:p.origem } }); });
  return { v:1, em:r.em, nova:true, pontes:P, confTemas:P.filter(function(p){ return p.ids.tema; }).map(function(p){ return p.ids.tema; }), sinal:null, rei:{ regra:r.regra, fora:r.fora } }; }
var F6_PONTES_ANTES = window.F6_PONTES;
window.F6_PONTES = function(){ var r = js(KR), s = ler(); if(r && r.v === 1 && r.pistas && s && s.fim) return reiParaPontes(r); return F6_PONTES_ANTES ? F6_PONTES_ANTES() : null; };

/* =====================================================================
   O AKINATOR: escolhe a próxima jogada, a que mais separa as pistas em dúvida
   ===================================================================== */
function chances(s){ var M = fontes(s), C = {};
  Object.keys(HIP).forEach(function(h){ var fs = M[h] || {}, sc = 0;
    Object.keys(fs).forEach(function(k){ var n = fs[k].nivel; sc += n === "forte" ? 1 : n === "fraca" ? 0.4 : n === "contra" ? -1.5 : 0; });
    C[h] = 1 / (1 + Math.exp(-(sc - 1) * 1.6)); });
  return C; }
function duvida(p){ return 1 - Math.abs(2 * p - 1); }
/* quanto um grupo de opções separa: cada pista em dúvida que está em parte das opções (não em todas) */
function separa(ops, C){ var n = ops.length, conta = {}; ops.forEach(function(o){ o.h.forEach(function(h){ conta[h] = (conta[h] || 0) + 1; }); });
  return Object.keys(conta).reduce(function(a, h){ var k = conta[h]; return a + duvida(C[h] == null ? 0.5 : C[h]) * (k * (n - k)) / (n * n / 4); }, 0); }
function melhorTrio(lista, C){ var best = null, bv = -1;
  for(var i = 0; i < lista.length; i++) for(var j = i + 1; j < lista.length; j++) for(var k = j + 1; k < lista.length; k++){ var o = [lista[i], lista[j], lista[k]], v = separa(o, C); if(v > bv + 1e-9){ bv = v; best = o; } }
  return best || lista.slice(0, 3); }
function somaDuvida(hs, C){ return hs.reduce(function(a, h){ return a + duvida(C[h] == null ? 0.5 : C[h]); }, 0); }

/* =====================================================================
   o conteúdo dos jogos
   ===================================================================== */
var DOMINGOS = [
  { id:"mar",      t:"Manhã no mar, sozinha, devagar",        h:["mar","sozinha","calma","visao"] },
  { id:"almoco",   t:"Almoço barulhento com a família",       h:["familia","gente","paladar","agito"] },
  { id:"trilha",   t:"Trilha com amigas, rindo",              h:["natureza","gente","movimento"] },
  { id:"leitura",  t:"Tarde de leitura com chá, em silêncio", h:["silencio","sozinha","aprender","calma"] },
  { id:"feira",    t:"Feira de artesanato com música",        h:["musica","criar","gente"] },
  { id:"ceramica", t:"Aula de cerâmica, mãos no barro",       h:["tato","criar","aprender"] },
  { id:"jantar",   t:"Jantar tranquilo a dois",               h:["companhia","paladar","calma"] },
  { id:"show",     t:"Show grande ao ar livre",               h:["musica","agito","gente","audicao"] } ];
var AJUSTE = [
  { id:"gente", rot:"Gente", q:"Quem está com você?", ops:[{ id:"sozinha", t:"Sozinha", h:["sozinha"] }, { id:"amiga", t:"Com uma amiga", h:["companhia"] }, { id:"roda", t:"Uma roda grande", h:["gente"] }] },
  { id:"som", rot:"Som", q:"Qual é o som?", ops:[{ id:"silencio", t:"Silêncio", h:["silencio"] }, { id:"baixinha", t:"Música baixinha", h:["musica","calma"] }, { id:"festa", t:"Festa", h:["agito","musica"] }] },
  { id:"mov", rot:"Movimento", q:"E o seu corpo?", ops:[{ id:"sentada", t:"Sentada", h:["calma"] }, { id:"caminhando", t:"Caminhando", h:["movimento"] }, { id:"dancando", t:"Dançando", h:["movimento","agito"] }] } ];
var BAU = [
  { id:"concha",   t:"Concha",                h:["mar","calma","visao"] },
  { id:"cafe",     t:"Xícara de café",        h:["paladar","companhia"] },
  { id:"fone",     t:"Fone de ouvido",        h:["audicao","silencio"] },
  { id:"livro",    t:"Livro aberto",          h:["silencio","aprender"] },
  { id:"ingresso", t:"Ingresso de show",      h:["musica","gente"] },
  { id:"tenis",    t:"Tênis de caminhada",    h:["movimento","natureza"] },
  { id:"pincel",   t:"Pincel e tinta",        h:["visao","criar"] },
  { id:"novelo",   t:"Novelo de lã",          h:["tato","calma"] },
  { id:"planta",   t:"Vaso com planta",       h:["natureza","cuidar"] },
  { id:"receita",  t:"Receita escrita à mão", h:["paladar","familia"] },
  { id:"camera",   t:"Câmera antiga",         h:["visao","lembranca"] },
  { id:"mapa",     t:"Mapa de papel",         h:["viagem","novidade"] } ];
var BAU_OPS = [["vai","Vai pro baú"],["talvez","Talvez"],["nao","Não é meu"]];
var RETRATOS = [
  { id:"r1", a:{ id:"agua", t:"Recarrega no silêncio, perto da água", h:["silencio","mar","calma"] }, b:{ id:"roda", t:"Recarrega no meio da roda, rindo alto", h:["gente","agito"] } },
  { id:"r2", a:{ id:"planejar", t:"Gosta de planejar cada detalhe", h:["planejar"] }, b:{ id:"deixar", t:"Gosta de deixar o dia acontecer", h:["deixar"] } } ];
var PASSOS = ["domingos","ajuste","bau","retratos","porta"];

/* =====================================================================
   as telas
   ===================================================================== */
var css = document.createElement("style"); css.id = "f6nova-css";
css.textContent =
".n6 .rot{margin-bottom:6px}" +
".n6-bol{display:flex;gap:8px;justify-content:center;margin:2px 0 12px}.n6-bol i{width:12px;height:12px;border-radius:50%;background:rgba(244,236,220,.22)}.n6-bol i.on{background:#F4ECDC}" +
".n6 h2.n6-q{font:600 26px/1.2 Fraunces,Georgia,serif;color:#F4ECDC;text-align:center;margin:4px 0 14px;text-wrap:balance}" +
".n6-mini{font:600 18px/1.3 'Nunito Sans',system-ui,sans-serif;color:#c9d1ea;text-align:center;margin:0 0 8px}" +
".n6-cenas{display:flex;flex-direction:column;gap:14px;max-width:460px;margin:0 auto}" +
".n6-cena,.n6-ret{all:unset;box-sizing:border-box;cursor:pointer;display:block;width:100%;border-radius:20px;overflow:hidden;background:#111B3D;border-top:1px solid rgba(255,255,255,.4);box-shadow:0 2px 3px rgba(0,0,0,.45),0 22px 34px -12px rgba(0,0,0,.85);transition:transform .15s,box-shadow .15s}" +
".n6-cena{position:relative}.n6-cena img{display:block;width:100%;aspect-ratio:2/1;object-fit:cover;background:#0A1128}.n6-ret img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;background:#0A1128}" +
".n6-cena span{position:absolute;left:10px;right:10px;bottom:10px;display:flex;align-items:center;justify-content:flex-start;pointer-events:none}.n6-cena span b{display:inline-block;background:rgba(5,8,26,.88);color:#fff;font:800 19px/1.25 'Nunito Sans',system-ui,sans-serif;padding:8px 12px;border-radius:14px;border:1px solid rgba(255,255,255,.14);box-shadow:0 6px 14px -4px rgba(0,0,0,.8)}" +
".n6-ret span{display:flex;align-items:center;min-height:64px;padding:12px 16px;background:#F4ECDC;color:#1b1630;font:600 21px/1.3 Fraunces,Georgia,serif}" +
".n6-cena:active,.n6-ret:active{transform:scale(.985)}" +
".n6-cena.on,.n6-ret.on,.n6-op.on{box-shadow:0 0 0 4px #F4ECDC,0 22px 34px -12px rgba(0,0,0,.85)}" +
".n6-foto{position:relative;max-width:460px;margin:0 auto 14px;border-radius:22px;overflow:hidden;border-top:1px solid rgba(255,255,255,.4);box-shadow:0 2px 3px rgba(0,0,0,.45),0 22px 34px -12px rgba(0,0,0,.85);background:#0A1128}" +
".n6-foto img{display:block;width:100%;aspect-ratio:3/2;object-fit:cover;transition:opacity .25s}" +
".n6-foto .pil{position:absolute;left:12px;bottom:12px;background:rgba(5,8,26,.88);color:#fff;font:800 19px/1.2 'Nunito Sans',system-ui,sans-serif;padding:8px 14px;border-radius:14px;border:1px solid rgba(255,255,255,.14)}" +
".n6-ops{display:flex;flex-direction:column;gap:10px;max-width:460px;margin:0 auto}" +
".n6-op{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;justify-content:center;text-align:center;min-height:60px;padding:10px 16px;border-radius:16px;background:#111B3D;color:#F4ECDC;border:1.5px solid rgba(244,236,220,.32);font:700 20px/1.25 'Nunito Sans',system-ui,sans-serif;transition:transform .12s}" +
".n6-op:active{transform:scale(.98)}" +
".n6-seg{margin-top:16px}.n6-seg[hidden]{display:none!important}" +
".n6-bauc{display:flex;align-items:center;justify-content:center;gap:10px;margin:0 0 10px;font:700 18px 'Nunito Sans',system-ui,sans-serif;color:#c9d1ea}.n6-bauc img{width:58px;height:auto}" +
".n6-porta{position:relative;max-width:420px;margin:10px auto 18px;height:330px;border-radius:26px;overflow:hidden;background:radial-gradient(circle at 50% 55%,#ffe9a8 0,#f5c542 26%,#7a5a12 52%,#0A1128 78%)}" +
".n6-porta .n6-b{position:absolute;left:50%;top:50%;width:72%;transform:translate(-50%,-50%);transition:opacity .6s,transform .8s;filter:drop-shadow(0 0 26px rgba(245,197,66,.6))}" +
".n6-porta .n6-b.fechado{opacity:0}.n6-porta.fecha .n6-b.aberto{opacity:0}.n6-porta.fecha .n6-b.fechado{opacity:1}" +
".n6-porta .fl{position:absolute;top:0;bottom:0;width:50%;background:linear-gradient(180deg,#111B3D,#0A1128);transition:transform 1.3s cubic-bezier(.6,.05,.3,1);z-index:3;box-shadow:inset 0 0 0 1px rgba(245,197,66,.25)}" +
".n6-porta .fl.e{left:0;transform:translateX(-100%)}.n6-porta .fl.d{right:0;transform:translateX(100%)}" +
".n6-porta.porta .fl.e,.n6-porta.porta .fl.d{transform:translateX(0)}.n6-porta.abre .fl.e{transform:translateX(-100%)}.n6-porta.abre .fl.d{transform:translateX(100%)}" +
".n6-porta.abre .n6-b{transform:translate(-50%,-50%) scale(1.08)}" +
".n6-porta .luz{position:absolute;inset:0;z-index:2;pointer-events:none}.n6-porta .luz i{position:absolute;width:8px;height:8px;border-radius:50%;background:#fff3c4;box-shadow:0 0 12px #f5c542;opacity:0}" +
".n6-porta.abre .luz i{animation:n6brilho 1.8s ease-out forwards}" +
"@keyframes n6brilho{0%{opacity:0;transform:translateY(0) scale(.4)}30%{opacity:1}100%{opacity:0;transform:translateY(-120px) scale(1.2)}}" +
".n6-fim{opacity:0;transition:opacity .6s}.n6-fim.ve{opacity:1}" +
"@media (prefers-reduced-motion:reduce){.n6-porta .n6-b,.n6-porta .fl,.n6-fim{transition:none}.n6-porta.abre .luz i{animation:none}}";
document.head.appendChild(css);

function e(t){ return typeof esc === "function" ? esc(t) : String(t == null ? "" : t).replace(/[&<>"]/g, function(c){ return { "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[c]; }); }
function tq(){ try{ click(); }catch(x){} }
function topo(){ try{ if(typeof window.rgSaiF4 === "function") window.rgSaiF4(); if(typeof window.rgTopo === "function") window.rgTopo("fase 6"); }catch(x){} }
function noFim(){ try{ entrou = true; pos = R.length - 1; }catch(x){} }
function brisa(t){ return '<div class="rg-reforco"><img src="' + PASTA + 'brisa-nova.jpg" alt="Brisa"><p><small>Brisa</small>' + t + '</p></div>'; }
function bolinhas(i){ var h = ""; for(var k = 0; k < PASSOS.length; k++) h += "<i" + (k < i ? ' class="on"' : "") + "></i>"; return '<div class="n6-bol" aria-hidden="true">' + h + "</div>"; }
function cab(s, rot){ return '<div class="rot">Fase 6' + (rot ? " · " + e(rot) : "") + "</div>" + bolinhas(s ? s.passo : 0); }
var t0 = 0, ocupado = false;
function tela(html, depois){ ocupado = true; mostra('<div class="n6">' + html + "</div>", function(c){ t0 = Date.now(); ocupado = false; if(depois) depois(c); }); }
function segue(s, espera){ s.passo++; grava(s); ocupado = true; setTimeout(function(){ ocupado = false; passo(); }, espera || 0); }

function passo(){ var s = ler(); if(!s) return window.f6Validacao(); topo();
  var p = PASSOS[s.passo];
  if(p === "domingos") return domingos(s);
  if(p === "ajuste") return ajuste(s);
  if(p === "bau") return bau(s);
  if(p === "retratos") return retratos(s);
  return porta(s); }
window.f6nPasso = passo;

/* ---------- a) Dois domingos ---------- */
function domingos(s){ var C = chances(s), resto = DOMINGOS.filter(function(d){ return s.dom.vistas.indexOf(d.id) < 0; });
  var ops = s.dom.atual ? s.dom.atual.map(function(id){ return DOMINGOS.filter(function(d){ return d.id === id; })[0]; }) : melhorTrio(resto, C);
  if(!s.dom.atual){ s.dom.atual = ops.map(function(o){ return o.id; }); grava(s); }
  tela(cab(s, "Dois domingos") + '<p class="n6-mini">Rodada ' + (s.dom.r + 1) + " de 2</p>" + '<h2 class="n6-q">Qual domingo é o seu?</h2>' +
    '<div class="n6-cenas">' + ops.map(function(o, i){ return '<button type="button" class="n6-cena" data-i="' + i + '"><img src="' + foto("domingo-" + o.id) + '" alt=""><span><b>' + e(o.t) + "</b></span></button>"; }).join("") + "</div>",
    function(c){ c.querySelectorAll(".n6-cena").forEach(function(b){ b.onclick = function(){ if(ocupado) return; ocupado = true; tq(); b.classList.add("on");
      var s2 = ler(), o = ops[+b.dataset.i], ms = Date.now() - t0;
      marca(s2, "domingos", o.h, "f"); copos("domingos", o.h, []);
      anota(s2, { jogo:"domingos", rodada:s2.dom.r + 1, metodo:"escolha entre " + ops.length + " cenas (pacotes de sentido, tema, motivo e ritmo)",
        hip:ops.reduce(function(a, x){ return a.concat(x.h); }, []).filter(function(h, k, L){ return L.indexOf(h) === k; }),
        opcoes:ops.map(function(x){ return x.id; }), resultado:{ escolheu:o.id, a_favor:o.h }, ms:ms });
      s2.dom.vistas = s2.dom.vistas.concat(s2.dom.atual); s2.dom.atual = null; s2.dom.r++;
      if(s2.dom.r >= 2) return segue(s2, 380);
      grava(s2); setTimeout(function(){ ocupado = false; passo(); }, 380); }; }); }); }

/* ---------- b) Ajuste a cena ---------- */
function ajuste(s){ var C = chances(s);
  if(!s.ajuste.ordem){ s.ajuste.ordem = AJUSTE.slice().sort(function(a, b){ return somaDuvida(b.ops.reduce(function(x, o){ return x.concat(o.h); }, []), C) - somaDuvida(a.ops.reduce(function(x, o){ return x.concat(o.h); }, []), C); }).map(function(c){ return c.id; }); grava(s); }
  var ctl = AJUSTE.filter(function(c){ return c.id === s.ajuste.ordem[s.ajuste.i]; })[0], esc = null, trocas = 0, tPrimeiro = 0;
  tela(cab(s, "Ajuste a cena") + '<p class="n6-mini">' + e(ctl.rot) + " · " + (s.ajuste.i + 1) + " de 3</p>" + '<h2 class="n6-q">' + e(ctl.q) + "</h2>" +
    '<div class="n6-foto"><img id="n6aj" src="' + foto("ajuste-" + ctl.id + "-" + ctl.ops[1].id) + '" alt=""></div>' +
    '<div class="n6-ops">' + ctl.ops.map(function(o, i){ return '<button type="button" class="n6-op" data-i="' + i + '">' + e(o.t) + "</button>"; }).join("") + "</div>" +
    '<button type="button" class="btn n6-seg" hidden>Seguir</button>',
    function(c){ var im = c.querySelector("#n6aj"), sg = c.querySelector(".n6-seg");
      c.querySelectorAll(".n6-op").forEach(function(b){ b.onclick = function(){ tq(); var i = +b.dataset.i; if(esc != null && esc !== i) trocas++; if(!tPrimeiro) tPrimeiro = Date.now() - t0; esc = i;
        c.querySelectorAll(".n6-op").forEach(function(x){ x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        im.style.opacity = ".2"; setTimeout(function(){ im.src = foto("ajuste-" + ctl.id + "-" + ctl.ops[i].id); im.style.opacity = "1"; }, 140);
        sg.hidden = false; }; });
      sg.onclick = function(){ if(ocupado || esc == null) return; ocupado = true; tq(); var s2 = ler(), o = ctl.ops[esc], contra = [];
        o.h.forEach(function(h){ (OPOSTO[h] || []).forEach(function(x){ if(o.h.indexOf(x) < 0 && contra.indexOf(x) < 0) contra.push(x); }); });
        marca(s2, "ajuste", o.h, "f"); marca(s2, "ajuste", contra, "c"); copos("ajuste", o.h, contra); s2.ajuste.esc[ctl.id] = o.id;
        anota(s2, { jogo:"ajuste", rodada:s2.ajuste.i + 1, controle:ctl.id, metodo:"ajuste da cena (3 opções, a foto muda a cada toque)",
          hip:ctl.ops.reduce(function(a, x){ return a.concat(x.h); }, []).filter(function(h, k, L){ return L.indexOf(h) === k; }), resultado:{ escolheu:o.id, a_favor:o.h, contra:contra, trocas:trocas }, ms:tPrimeiro, ms_confirmou:Date.now() - t0 });
        s2.ajuste.i++; if(s2.ajuste.i >= 3) return segue(s2, 200); grava(s2); setTimeout(function(){ ocupado = false; passo(); }, 200); }; }); }

/* ---------- c) Encher o baú (um objeto por vez; o Akinator escolhe o próximo) ---------- */
function proximoObjeto(s){ var C = chances(s), resto = BAU.filter(function(o){ return !s.bau.feitos[o.id]; });
  resto.sort(function(a, b){ return somaDuvida(b.h, C) - somaDuvida(a.h, C) || BAU.indexOf(a) - BAU.indexOf(b); }); return resto[0] || null; }
function nivelBau(n){ return n >= 6 ? 3 : n >= 3 ? 2 : n >= 1 ? 1 : 0; }
function bau(s){ var o = proximoObjeto(s); if(!o) return segue(s);
  var feitos = Object.keys(s.bau.feitos).length, noBau = Object.keys(s.bau.feitos).filter(function(k){ return s.bau.feitos[k] === "vai"; }).length;
  tela(cab(s, "Encher o baú") + '<div class="n6-bauc"><img src="' + PASTA + "bau/bau-" + nivelBau(noBau) + '-r.webp" alt=""><span>' + (feitos + 1) + " de " + BAU.length + "</span></div>" +
    '<h2 class="n6-q">Para onde vai?</h2>' +
    '<div class="n6-foto"><img src="' + foto("bau-" + o.id) + '" alt=""><span class="pil">' + e(o.t) + "</span></div>" +
    '<div class="n6-ops">' + BAU_OPS.map(function(b){ return '<button type="button" class="n6-op" data-r="' + b[0] + '">' + e(b[1]) + "</button>"; }).join("") + "</div>",
    function(c){ c.querySelectorAll(".n6-op").forEach(function(b){ b.onclick = function(){ if(ocupado) return; ocupado = true; tq(); b.classList.add("on");
      var s2 = ler(), r = b.dataset.r, ms = Date.now() - t0; s2.bau.feitos[o.id] = r;
      marca(s2, "bau", o.h, r === "vai" ? "f" : r === "nao" ? "c" : "m"); if(r !== "talvez") copos("bau", r === "vai" ? o.h : [], r === "nao" ? o.h : []);
      anota(s2, { jogo:"bau", objeto:o.id, metodo:"Q-sort por toque (Vai pro baú · Talvez · Não é meu)", hip:o.h, resultado:{ grupo:r }, ms:ms });
      if(r === "vai") try{ vibra(12); }catch(x){}
      if(!proximoObjeto(s2)) return segue(s2, 260);
      grava(s2); setTimeout(function(){ ocupado = false; passo(); }, 260); }; }); }); }

/* ---------- d) Dois retratos ---------- */
function retratos(s){ var C = chances(s);
  if(!s.ret.ordem){ s.ret.ordem = RETRATOS.slice().sort(function(a, b){ return somaDuvida(b.a.h.concat(b.b.h), C) - somaDuvida(a.a.h.concat(a.b.h), C); }).map(function(r){ return r.id; }); grava(s); }
  var R0 = RETRATOS.filter(function(r){ return r.id === s.ret.ordem[s.ret.i]; })[0], dois = [R0.a, R0.b];
  tela(cab(s, "Dois retratos") + '<p class="n6-mini">Rodada ' + (s.ret.i + 1) + " de 2</p>" + '<h2 class="n6-q">Qual é mais você?</h2>' +
    '<div class="n6-cenas">' + dois.map(function(x, i){ return '<button type="button" class="n6-ret" data-i="' + i + '"><img src="' + foto("retrato-" + x.id) + '" alt=""><span>' + e(x.t) + "</span></button>"; }).join("") + "</div>",
    function(c){ c.querySelectorAll(".n6-ret").forEach(function(b){ b.onclick = function(){ if(ocupado) return; ocupado = true; tq(); b.classList.add("on");
      var s2 = ler(), x = dois[+b.dataset.i], y = dois[1 - +b.dataset.i], ms = Date.now() - t0;
      marca(s2, "retratos", x.h, "f"); marca(s2, "retratos", y.h, "c"); copos("retratos", x.h, y.h);
      anota(s2, { jogo:"retratos", rodada:s2.ret.i + 1, metodo:"dois retratos opostos (frase de até 8 palavras)", hip:x.h.concat(y.h), resultado:{ escolheu:x.id, a_favor:x.h, contra:y.h }, ms:ms });
      s2.ret.i++; if(s2.ret.i >= 2) return segue(s2, 380); grava(s2); setTimeout(function(){ ocupado = false; passo(); }, 380); }; }); }); }

/* ---------- e) Coringa Rei (invisível) + f) Porta da Fase 7 ---------- */
function porta(s){
  if(!s.fim){ s.fim = Date.now(); grava(s); }
  var r = coringaRei(s); s.rei = { regra:r.regra, n:r.pistas.length }; grava(s);
  try{ localStorage.setItem("7e_fase6", JSON.stringify({ v:4, fim:s.fim, nova:true, pistas:r.pistas.length })); }catch(x){}
  try{ window.FICHA && FICHA.marcaFase(6); }catch(x){} try{ LIB.terminou(6); }catch(x){}
  var luz = ""; for(var k = 0; k < 14; k++) luz += '<i style="left:' + (12 + (k * 53) % 76) + "%;top:" + (40 + (k * 29) % 45) + "%;animation-delay:" + (k * 0.09).toFixed(2) + 's"></i>';
  tela(cab(s, "") + '<div class="n6-porta" aria-hidden="true"><img class="n6-b aberto" src="' + foto("porta-bau-aberto") + '" alt=""><img class="n6-b fechado" src="' + foto("porta-bau-fechado") + '" alt="">' +
    '<div class="luz">' + luz + '</div><div class="fl e"></div><div class="fl d"></div></div>' +
    '<div class="n6-fim"><h2 class="n6-q">A porta da Fase 7 se abriu.</h2><button type="button" class="btn" id="n6entra">Entrar na Fase 7</button></div>',
    function(c){ var p = c.querySelector(".n6-porta"), f = c.querySelector(".n6-fim"), calmo = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
      c.querySelector("#n6entra").onclick = function(){ if(ocupado) return; ocupado = true; if(typeof window.f6kChave === "function") return window.f6kChave(); tq();
        try{ if(typeof window.f7Chave === "function") return window.f7Chave(); }catch(x){} };
      if(calmo){ p.classList.add("fecha", "abre"); f.classList.add("ve"); return; }
      setTimeout(function(){ p.classList.add("fecha"); }, 700);          /* o baú fecha */
      setTimeout(function(){ p.classList.add("porta"); }, 1500);         /* a porta aparece */
      setTimeout(function(){ p.classList.remove("porta"); p.classList.add("abre"); try{ vibra([10,40,10]); if(typeof somVitoria === "function") somVitoria(); }catch(x){} }, 2700);   /* e abre */
      setTimeout(function(){ f.classList.add("ve"); }, 3300); }); }

/* ---------- a entrada da Fase 6 (só na prévia) ---------- */
window.f6Validacao = function(){
  noFim(); try{ localStorage.setItem("7e_fase3_ativa", "1"); }catch(x){}
  var s = ler(), fim6 = js("7e_fase6");
  if(s && s.fim && !fim6){ s = null; try{ localStorage.removeItem(KR); }catch(x){} }   /* "Começar de novo" apagou o fim: recomeça do zero */
  if(s) return passo();
  s = novo(); s.intro = true; grava(s); try{ localStorage.removeItem(KR); }catch(x){}
  topo();
  tela('<div class="rot">Fase 6</div>' + bolinhas(0) + brisa("Agora são 4 jogos rápidos, só de tocar. Uns 8 minutos.") +
    '<h2 class="n6-q">Vamos jogar?</h2><button type="button" class="btn" id="n6comeca">Começar</button>',
    function(c){ c.querySelector("#n6comeca").onclick = function(){ if(ocupado) return; tq(); passo(); }; }); };
window.F6_NOVA = { ler:ler, rei:function(){ return js(KR); }, nota:notaDe, sucos:window.SUCOS6, fotos:FOTOS_NOVA_F6, chances:function(){ return chances(ler()); } };
})();
