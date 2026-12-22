/* =====================================================================
   7entidos · A NOVA FASE 6 · SÓ NA PRÉVIA (12/12, Sala 33, pedido aprovado: blocos 1 a 3)
   Liga com window.NOVA_F6 (index.html: = PREVIA_SITE). Fora da prévia este arquivo nem é carregado:
   o app oficial continua com a Fase 6 de antes (fase6-akinator.js), sem mudar nada.

   BLOCO 1 · os "sucos" das Fases 1 a 5 chegam na Fase 6 como RESULTADO de cada fase (o "pacote do Coringa"):
     window.PACOTE_CORINGA(n) → "7e_pacote_f<n>" = { fase, coringa, pistas:[{ hipotese, nota 0-10, origem:{ fase, jogo, coringa } }] }
     (as respostas cruas ficam por trás, só para consulta, em "7e_pacote_f<n>_bruto"). window.SUCOS6() junta os 5 pacotes.
     Ordem: Coringas 1-5 → REI ANTES (FIRME / EM DÚVIDA, "7e_rei_antes") → Fase 6 → REI DEPOIS ("7e_rei") → Fase 7.
   BLOCO 2 · a Fase 6 nova (~8 min, só toque, uma instrução por tela, foto primeiro, dourado só no botão principal):
     a) Dois domingos (2 rodadas de 3 cenas, no máximo 6 das 8 cenas)   b) Ajuste a cena (gente, som, movimento)
     c) Encher o baú (12 objetos: Vai pro baú · Talvez · Não é meu)      d) Dois retratos (2 rodadas)
     e) Coringa Rei (invisível)                                          f) Porta da Fase 7 (sem resumo)
     Por baixo: cada jogo enche os copos (guarda-chuva, GC.aplica), guarda o tempo de resposta, e um Akinator escolhe
     a próxima jogada (a que mais separa as pistas em dúvida). Cada jogada guarda: hipóteses testadas, resultado, tempo, método.
   BLOCO 3 · Coringa Rei depois da Fase 6 (invisível, antes da Fase 7): dá a nota final a cada pista (10 / 9 / dúvida / sai).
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
  /* 12/12 · FOTOS FINAIS (app/fotos-canva/nova-f6/, 1080×1350 cenas e 1080×1080 objetos; na prévia o fotos-leves.js troca pela versão leve em nova-f6/leve/*.webp).
     As 01 a 38 (f6n-01..38-coringa-NN) ficam na pasta para os Coringas e o Rei do próximo bloco. */
  "domingo-mar": "fotos-canva/nova-f6/f6n-39-domingo-mar-sozinha.jpg",
  "domingo-almoco": "fotos-canva/nova-f6/f6n-40-domingo-almoco-familia.jpg",
  "domingo-trilha": "fotos-canva/nova-f6/f6n-41-domingo-trilha-amigas.jpg",
  "domingo-leitura": "fotos-canva/nova-f6/f6n-42-domingo-leitura-cha.jpg",
  "domingo-feira": "fotos-canva/nova-f6/f6n-43-domingo-feira-artesanato.jpg",
  "domingo-ceramica": "fotos-canva/nova-f6/f6n-44-domingo-ceramica.jpg",
  "domingo-jantar": "fotos-canva/nova-f6/f6n-45-domingo-jantar-a-dois.jpg",
  "domingo-show": "fotos-canva/nova-f6/f6n-46-domingo-show-ao-ar-livre.jpg",
  "ajuste-gente-sozinha": "fotos-canva/nova-f6/f6n-51-ajuste-gente-sozinha.jpg",
  "ajuste-gente-amiga": "fotos-canva/nova-f6/f6n-52-ajuste-gente-amiga.jpg",
  "ajuste-gente-roda": "fotos-canva/nova-f6/f6n-53-ajuste-gente-roda.jpg",
  "ajuste-som-silencio": "fotos-canva/nova-f6/f6n-54-ajuste-som-silencio.jpg",
  "ajuste-som-baixinha": "fotos-canva/nova-f6/f6n-55-ajuste-som-baixinha.jpg",
  "ajuste-som-festa": "fotos-canva/nova-f6/f6n-56-ajuste-som-festa.jpg",
  "ajuste-mov-sentada": "fotos-canva/nova-f6/f6n-57-ajuste-mov-sentada.jpg",
  "ajuste-mov-caminhando": "fotos-canva/nova-f6/f6n-58-ajuste-mov-caminhando.jpg",
  "ajuste-mov-dancando": "fotos-canva/nova-f6/f6n-59-ajuste-mov-dancando.jpg",
  "bau-concha": "fotos-canva/nova-f6/f6n-60-bau-concha.jpg",
  "bau-cafe": "fotos-canva/nova-f6/f6n-61-bau-xicara.jpg",
  "bau-fone": "fotos-canva/nova-f6/f6n-62-bau-fone.jpg",
  "bau-livro": "fotos-canva/nova-f6/f6n-63-bau-livro.jpg",
  "bau-ingresso": "fotos-canva/nova-f6/f6n-64-bau-ingresso.jpg",
  "bau-tenis": "fotos-canva/nova-f6/f6n-65-bau-tenis.jpg",
  "bau-pincel": "fotos-canva/nova-f6/f6n-66-bau-pincel.jpg",
  "bau-novelo": "fotos-canva/nova-f6/f6n-67-bau-novelo.jpg",
  "bau-planta": "fotos-canva/nova-f6/f6n-68-bau-planta.jpg",
  "bau-receita": "fotos-canva/nova-f6/f6n-69-bau-receita.jpg",
  "bau-camera": "fotos-canva/nova-f6/f6n-70-bau-camera.jpg",
  "bau-mapa": "fotos-canva/nova-f6/f6n-71-bau-mapa.jpg",
  "retrato-agua": "fotos-canva/nova-f6/f6n-47-retrato-silencio-agua.jpg",
  "retrato-roda": "fotos-canva/nova-f6/f6n-48-retrato-roda-rindo.jpg",
  "retrato-planejar": "fotos-canva/nova-f6/f6n-49-retrato-planejar.jpg",
  "retrato-deixar": "fotos-canva/nova-f6/f6n-50-retrato-deixar-acontecer.jpg",
  /* f) Porta da Fase 7 (o baú dourado do app) */
  "porta-bau-aberto":  "bau/bau-4-r.webp",
  "porta-bau-fechado": "bau/bau-3-r.webp"
};
/* ponto da foto que fica à vista quando a foto é cortada (o rosto); trocar junto com a foto, se precisar */
var FOCO_NOVA_F6 = { "domingo-mar":"50% 4%", "domingo-almoco":"50% 18%", "domingo-trilha":"50% 20%", "domingo-leitura":"50% 22%", "domingo-feira":"50% 18%",
  "domingo-ceramica":"50% 30%", "domingo-jantar":"50% 28%", "domingo-show":"50% 30%" };
function foco(k){ return FOCO_NOVA_F6[k] ? ' style="object-position:' + FOCO_NOVA_F6[k] + '"' : ""; }
function fotoOrig(k){ return PASTA + (FOTOS_NOVA_F6[k] || ""); }
/* versão leve (fotos-canva/nova-f6/leve/<nome>.webp), como o fotos-leves.js faz no resto do app na prévia (menos no ?publico).
   Aqui já sai leve no src (sem baixar a grande antes); se a leve faltar, o fotos-leves.js volta para a original (data-orig). */
var LEVE = !/[?&]publico/.test(location.search);
function foto(k){ var o = fotoOrig(k); return LEVE && /fotos-canva\/nova-f6\/[^\/]+\.jpe?g$/i.test(o) ? o.replace(/([^\/]+)\.jpe?g$/i, "leve/$1.webp") : o; }
function fsrc(k){ var a = foto(k), o = fotoOrig(k); return 'src="' + a + '"' + (a !== o ? ' data-leve="1" data-orig="' + o + '"' : ""); }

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
/* ---------- o que cada fase guardou "cru" (fica guardado por trás, só para consulta: "7e_pacote_f<n>_bruto") ---------- */
function brutoFase(n){
  var L = [], R = null, F = null;
  function poe(hs, forca, jogo){ (hs || []).forEach(function(h){ if(HIP[h] && forca) L.push({ hip:h, forca:Math.max(-1, Math.min(1, Math.round(forca * 100) / 100)), jogo:jogo }); }); }
  try{ R = window.F6_RESUMO ? F6_RESUMO() : null; }catch(x){}
  try{ F = window.FICHA ? FICHA.carrega() : null; }catch(x){}
  if(R && n === 1){   /* Fase 1: os temas (quantas fotos de cada tema), as fotos de cada sentido e o Tesouro */
    var tm = R.fase1.temas || {}; Object.keys(tm).forEach(function(t){ poe(TEMA_HIP[t], Math.min(1, tm[t] / 3), "temas"); });
    var gs = R.fase1.gostos || {}; Object.keys(gs).forEach(function(sid){ poe(tagsDe(gs[sid]), 0.35, "gostos"); poe(SENT_HIP[sid], 0.2, "gostos"); });
    var ts = js("7e_tesouro"); if(ts && ts.r1) Object.keys(ts.r1).forEach(function(slug){ var r = ts.r1[slug];
      if(r === "amo") poe(tagsDe(slug), 0.5, "tesouro"); else if(r === "nao_gosto") poe(tagsDe(slug), -0.6, "tesouro"); }); }
  if(R && n === 2){   /* Fase 2: o nível em cada jogo, o que quis jogar de novo, o sentido mais rápido e as preferências fortes */
    var nv = R.fase2.niveis || {}; Object.keys(nv).forEach(function(sid){ if(nv[sid] >= 0.5) poe(SENT_HIP[sid], 0.7 * nv[sid], "nível no jogo"); });
    (R.fase2.repetiu || []).forEach(function(sid){ poe(SENT_HIP[sid], 0.5, "jogou de novo"); });
    (R.fase2.pistasFortes || []).forEach(function(p){ poe(tagsDe(p.rotulo), 0.6, "preferência no jogo"); if(p.sentido) poe(SENT_HIP[p.sentido], 0.5, "preferência no jogo"); });
    try{ var rap = ((F && F.gavetas && F.gavetas.jogo) || []).filter(function(p){ return p && !p.recomecou && p.tipo === "jogo-da-paola" && p.extra && p.extra.fim === "terminou" && p.extra.segundos != null; })
        .sort(function(a, b){ return a.extra.segundos - b.extra.segundos; })[0];
      if(rap) poe(SENT_HIP[((rap.pecas || {}).sentidos || [])[0]], 0.4, "mais rápida"); }catch(x){} }
  if(R && n === 3){   /* Fase 3: a régua de 0 a 10 de cada item, com o motivo e a certeza (nota baixa conta contra) */
    (R.fase3.notas || []).forEach(function(q){ var hs = tagsDe(q.rotulo);
      if(q.numero >= 7){ var f = ((q.numero - 5) / 5) * (q.certeza != null ? 0.6 + 0.4 * q.certeza : 0.8);
        poe(hs, f, "régua"); if(q.sentido) poe(SENT_HIP[q.sentido], f * 0.6, "régua"); if(q.motivo) poe(MOT_HIP[q.motivo], f * 0.7, "motivo da nota"); }
      else if(q.numero <= 3) poe(hs, -(4 - q.numero) / 4, "régua (nota baixa)"); }); }
  if(R && n === 4){   /* Fase 4: o motivo principal e a mistura */
    var ms = R.fase4.motivos || [], mx = ms.length ? Math.max.apply(null, ms.map(function(m){ return m.pontos || 0; })) || 1 : 1;
    ms.forEach(function(m, i){ poe(MOT_HIP[m.id], ((m.pontos || 0) / mx) * [1, 0.6, 0.35][i], "motivo"); }); }
  if(R && n === 5){   /* Fase 5: o tipo e os pontos nos 5 traços */
    var tp = R.fase5.tipo, pts = (tp && tp.pontos) || ((js("7e_pistas_tracos") || {}).pontos) || null;
    if(pts && typeof pts === "object"){ var mp = Math.max.apply(null, Object.keys(pts).map(function(k){ return +pts[k] || 0; })) || 1;
      Object.keys(pts).forEach(function(k){ var r = (+pts[k] || 0) / mp; if(r >= 0.4) poe(TIPO_HIP[k], 0.85 * r, "traços"); }); }
    if(tp && tp.id) poe(TIPO_HIP[tp.id], 0.6, "tipo"); }
  /* os "nãos" que a fase anotou */
  try{ ((F && F.gavetas && F.gavetas.naos) || []).forEach(function(p){ if((+p.fase || 0) !== n || p.tipo === "jogo-pulado" || p.tipo === "nenhuma") return;   /* pular um jogo não diz nada sobre o conteúdo ("Dedo devagar" não é contra a calma) */ (p.rotulos || [p.rotulo]).filter(Boolean).forEach(function(r){ poe(tagsDe(r), -0.7, "os nãos"); }); }); }catch(x){}
  return L; }

/* ---------- O PACOTE DO CORINGA: o RESULTADO de cada fase, no formato único
   { v, fase, em, coringa, pistas:[ { hipotese, nota (0 a 10), origem:{ fase, jogo, coringa } } ] }
   Hoje os Coringas 1 a 5 ainda não existem: cada fase já entrega o pacote com coringa null ("7e_pacote_f<n>").
   Quando o Coringa de verdade existir, ele grava o pacote dele (coringa "C1".."C5") e este arquivo só lê, sem refazer. ---------- */
function notaDaForca(f){ return Math.max(0, Math.min(10, Math.round(5 + 5 * f))); }
window.PACOTE_CORINGA = function(n){ n = +n; if(!(n >= 1 && n <= 5)) return null;
  var guardado = js("7e_pacote_f" + n); if(guardado && guardado.coringa) return guardado;   /* o Coringa de verdade já preencheu: vale o dele */
  var bruto = brutoFase(n), por = {};
  bruto.forEach(function(b){ var a = por[b.hip] = por[b.hip] || { pos:null, neg:null };
    if(b.forca > 0 && (!a.pos || b.forca > a.pos.forca)) a.pos = b; if(b.forca < 0 && (!a.neg || b.forca < a.neg.forca)) a.neg = b; });
  var pistas = Object.keys(por).map(function(h){ var a = por[h], x = a.pos && (!a.neg || a.pos.forca >= -a.neg.forca) ? a.pos : a.neg;
    return { hipotese:h, nota:notaDaForca(x.forca), origem:{ fase:n, jogo:x.jogo, coringa:null } }; }).filter(function(p){ return p.nota !== 5; })
    .sort(function(a, b){ return Math.abs(b.nota - 5) - Math.abs(a.nota - 5); });
  var pac = { v:1, fase:n, em:Date.now(), coringa:null, pistas:pistas };
  try{ localStorage.setItem("7e_pacote_f" + n, JSON.stringify(pac)); localStorage.setItem("7e_pacote_f" + n + "_bruto", JSON.stringify({ v:1, fase:n, em:pac.em, respostas:bruto })); }catch(x){}
  return pac; };
/* cada fase entrega o pacote quando termina (e a Fase 6 confere todos ao abrir) */
document.addEventListener("7e-fase-terminou", function(ev){ var n = ev && ev.detail && ev.detail.fase; if(n >= 1 && n <= 5) try{ window.PACOTE_CORINGA(n); }catch(x){} });
/* BLOCO 1 · SUCOS6: a Fase 6 consome os pacotes das Fases 1 a 5 (não as respostas cruas) */
window.SUCOS6 = function(){ var L = []; for(var n = 1; n <= 5; n++){ var p = null; try{ p = window.PACOTE_CORINGA(n); }catch(x){} ((p && p.pistas) || []).forEach(function(x){ L.push(x); }); } return L; };
function nivelPacote(nota){ return nota >= 8 ? "forte" : nota >= 6 ? "fraca" : nota <= 3 ? "contra" : null; }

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

/* as fontes de cada pista: cada Fase 1 a 5 (o pacote dela, uma fonte por fase) + cada jogo da Fase 6 (só se s vier) */
var JOGO_NOME = { domingos:"Dois domingos", ajuste:"Ajuste a cena", bau:"Encher o baú", retratos:"Dois retratos" };
/* 22/12 · Vera (Yara 6.1 a 6.4): "Dois domingos" mostrava três domingos; perguntas que explicam o jogo; o baú mostra o que ela guardou; o fim diz o que vem.
   Yara e Luzia; a Duda não muda (o ambiente só é conhecido depois que este arquivo carrega, por isso a troca é feita na hora). */
function nove(){ if(window.AMBIENTE === "duda") return false;
  if(!nove.ok){ nove.ok = 1; NOME_JOGO.domingos = "Fase 6 · Os seus domingos"; JOGO_NOME.domingos = "Os seus domingos";
    AJUSTE.forEach(function(c){ if(c.id === "som") c.q = "Qual som combina com esse momento?"; if(c.id === "mov") c.q = "E você, como está nessa cena?"; });
    BAU_OPS.forEach(function(b){ if(b[0] === "vai") b[1] = "Guardar no baú"; }); }
  return true; }
function fontes(s, soFases){ var M = {}, ordem = { contra:3, forte:2, fraca:1 };
  function poe(h, fonte, nivel, org){ var m = M[h] = M[h] || {}; var x = m[fonte] = m[fonte] || { nivel:null, origem:[] };
    if(!x.nivel || ordem[nivel] > ordem[x.nivel]) x.nivel = nivel; if(org) x.origem.push(org); }
  var suc = []; try{ suc = window.SUCOS6(); }catch(x){}
  suc.forEach(function(p){ var nv = nivelPacote(p.nota); if(nv) poe(p.hipotese, "Fase " + p.origem.fase + (p.origem.coringa ? " · " + p.origem.coringa : ""), nv, { fase:p.origem.fase, jogo:p.origem.jogo, coringa:p.origem.coringa, nota:p.nota }); });
  if(!soFases) Object.keys((s && s.prova) || {}).forEach(function(jogo){ var P = s.prova[jogo]; Object.keys(P).forEach(function(h){ var r = resultadoJogo(P[h]); if(r) poe(h, "Fase 6 · " + (JOGO_NOME[jogo] || jogo), r, { fase:6, jogo:JOGO_NOME[jogo] || jogo, coringa:null }); }); });
  return M; }

/* =====================================================================
   REI ANTES DA FASE 6: confere os pacotes (a hipótese se sustenta? uma fase contradiz outra?) e entrega
   à Fase 6 a lista em FIRME e EM DÚVIDA, cada uma com nota e origem. Guardado em "7e_rei_antes".
   FIRME = 2 fases ou mais a favor (forte), nenhuma contra, e a hipótese oposta não aparece firme também.
   EM DÚVIDA = todo o resto que apareceu (1 fase só, sinal fraco, uma fase contra outra, ou oposta também forte).
   ===================================================================== */
function reiAntes(){ var M = fontes(null, true), L = [];
  Object.keys(M).forEach(function(h){ var fs = M[h], nv = Object.keys(fs).map(function(k){ return fs[k].nivel; });
    var fortes = nv.filter(function(x){ return x === "forte"; }).length, contra = nv.indexOf("contra") >= 0, fav = nv.some(function(x){ return x !== "contra"; });
    var origem = []; Object.keys(fs).forEach(function(k){ fs[k].origem.forEach(function(o){ origem.push(o); }); });
    var motivo = contra && fav ? "uma fase contradiz outra" : contra ? "só sinal contra" : fortes >= 2 ? null : fortes === 1 ? "só uma fase a favor" : "só sinal fraco";
    L.push({ hipotese:h, nota:notaDe(fs), firme:!motivo, motivo:motivo, origem:origem }); });
  /* opostas firmes ao mesmo tempo (ex.: silêncio e agito): as duas ficam em dúvida */
  L.forEach(function(p){ if(!p.firme) return; (OPOSTO[p.hipotese] || []).forEach(function(o){ var q = L.filter(function(x){ return x.hipotese === o && x.firme; })[0];
    if(q){ p.oposta = q.hipotese; } }); });
  L.forEach(function(p){ if(p.oposta){ p.firme = false; p.motivo = "a oposta (" + p.oposta + ") também aparece firme"; } delete p.oposta; });
  var ord = function(a, b){ return b.nota - a.nota || b.origem.length - a.origem.length; };
  var r = { v:1, em:Date.now(), firme:L.filter(function(p){ return p.firme; }).sort(ord).map(limpa), duvida:L.filter(function(p){ return !p.firme; }).sort(ord).map(limpa) };
  function limpa(p){ var o = { hipotese:p.hipotese, nota:p.nota, origem:p.origem }; if(p.motivo) o.motivo = p.motivo; return o; }
  try{ localStorage.setItem("7e_rei_antes", JSON.stringify(r)); }catch(x){}
  return r; }
window.REI_ANTES = reiAntes;

/* =====================================================================
   BLOCO 3 · CORINGA REI (invisível): a nota de cada pista e o que segue para a Fase 7
   ===================================================================== */
function notaDe(fs){ var L = Object.keys(fs || {}).map(function(k){ return fs[k].nivel; });
  if(L.indexOf("contra") >= 0) return 0;
  var fortes = L.filter(function(n){ return n === "forte"; }).length, fracas = L.filter(function(n){ return n === "fraca"; }).length;
  return fortes >= 2 ? 10 : fortes === 1 ? 9 : fracas >= 1 ? 8 : 0; }
var REI_MAX = 6;
function coringaRei(s){ var M = fontes(s), antes = (s && s.reiAntes) || js("7e_rei_antes") || { firme:[], duvida:[] }, est = {};
  (antes.firme || []).forEach(function(p){ est[p.hipotese] = "firme"; }); (antes.duvida || []).forEach(function(p){ est[p.hipotese] = "em dúvida"; });
  var todas = Object.keys(HIP).map(function(h){ var fs = M[h] || {}, nota = notaDe(fs), origem = [];
    Object.keys(fs).forEach(function(k){ if(fs[k].nivel === "forte" || fs[k].nivel === "fraca") fs[k].origem.forEach(function(o){ origem.push(o); }); });
    var temContra = Object.keys(fs).some(function(k){ return fs[k].nivel === "contra"; });
    var temFav = Object.keys(fs).some(function(k){ return fs[k].nivel === "forte" || fs[k].nivel === "fraca"; });   /* 12/12 · placar dos Coringas: ✓ e ✗ = surpresa (o Rei oferece 1 vez na F7); ✗ e ✗ = sai */
    return { hip:h, nota:nota, status:nota >= 9 ? String(nota) : temContra ? (temFav ? "surpresa" : "sai") : "dúvida", antes:est[h] || null, origem:origem,
      fontes:Object.keys(fs).map(function(k){ return { fonte:k, nivel:fs[k].nivel }; }),
      daF6:Object.keys(fs).filter(function(k){ return k.indexOf("Fase 6") === 0 && fs[k].nivel === "forte"; }).length }; }).filter(function(p){ return p.fontes.length; });
  var boas = todas.filter(function(p){ return p.nota >= 9; }), regra = "9 e 10";
  if(!boas.length){ boas = todas.filter(function(p){ return p.nota === 8; }); regra = "só 8 (nenhuma 9 ou 10)"; }
  boas.sort(function(a, b){ return b.nota - a.nota || b.daF6 - a.daF6 || b.origem.length - a.origem.length; });
  var r = { v:1, em:Date.now(), regra:regra, pistas:boas.slice(0, REI_MAX).map(function(p){ return { hip:p.hip, hipotese:p.hip, nota:p.nota, antes:p.antes, gc:HIP[p.hip].gc, leitura:HIP[p.hip].leit, origem:p.origem, fontes:p.fontes }; }),
    fora:todas.filter(function(p){ return p.status === "sai"; }).map(function(p){ return p.hip; }),
    surpresa:todas.filter(function(p){ return p.status === "surpresa"; }).map(function(p){ return { hip:p.hip, hipotese:p.hip, gc:HIP[p.hip].gc, leitura:HIP[p.hip].leit, origem:p.origem, fontes:p.fontes }; }),
    final:todas.map(function(p){ return { hipotese:p.hip, nota:p.nota, status:p.status, antes:p.antes }; }) };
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
  /* o Rei de antes manda: as jogadas vão PRIMEIRO para o que está EM DÚVIDA (peso 3); o FIRME ainda é conferido, com peso pequeno */
  var ra = (s && s.reiAntes) || js("7e_rei_antes") || {}, W = {};
  (ra.duvida || []).forEach(function(p){ W[p.hipotese] = 3; }); (ra.firme || []).forEach(function(p){ W[p.hipotese] = 0.4; });
  Object.defineProperty(C, "_w", { value:W, enumerable:false });
  return C; }
function duvida(p){ return 1 - Math.abs(2 * p - 1); }
function dz(h, C){ return duvida(C[h] == null ? 0.5 : C[h]) * ((C._w || {})[h] || 1); }
/* quanto um grupo de opções separa: cada pista em dúvida que está em parte das opções (não em todas) */
function separa(ops, C){ var n = ops.length, conta = {}; ops.forEach(function(o){ o.h.forEach(function(h){ conta[h] = (conta[h] || 0) + 1; }); });
  return Object.keys(conta).reduce(function(a, h){ var k = conta[h]; return a + dz(h, C) * (k * (n - k)) / (n * n / 4); }, 0); }
function embaralhaF6(L){ L = L.slice(); for(var i = L.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = L[i]; L[i] = L[j]; L[j] = t; } return L; }
function melhorTrio(lista, C){ var best = null, bv = -1;
  for(var i = 0; i < lista.length; i++) for(var j = i + 1; j < lista.length; j++) for(var k = j + 1; k < lista.length; k++){ var o = [lista[i], lista[j], lista[k]], v = separa(o, C); if(v > bv + 1e-9){ bv = v; best = o; } }
  return best || lista.slice(0, 3); }
function somaDuvida(hs, C){ return hs.reduce(function(a, h){ return a + dz(h, C); }, 0); }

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
".n6-cena{position:relative}.n6-cena img{display:block;width:100%;aspect-ratio:2/1;object-fit:cover;object-position:50% 30%;background:#0A1128}.n6-ret img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;object-position:50% 25%;background:#0A1128}" +
".n6-cena span{position:absolute;left:10px;right:10px;bottom:10px;display:flex;align-items:center;justify-content:flex-start;pointer-events:none}.n6-cena span b{display:inline-block;background:rgba(5,8,26,.88);color:#fff;font:800 19px/1.25 'Nunito Sans',system-ui,sans-serif;padding:8px 12px;border-radius:14px;border:1px solid rgba(255,255,255,.14);box-shadow:0 6px 14px -4px rgba(0,0,0,.8)}" +
".n6-ret span{display:flex;align-items:center;min-height:64px;padding:12px 16px;background:#F4ECDC;color:#1b1630;font:600 21px/1.3 Fraunces,Georgia,serif}" +
".n6-cena:active,.n6-ret:active{transform:scale(.985)}" +
".n6-cena.on,.n6-ret.on,.n6-op.on{box-shadow:0 0 0 4px #F4ECDC,0 22px 34px -12px rgba(0,0,0,.85)}" +
".n6-foto{position:relative;max-width:460px;margin:0 auto 14px;border-radius:22px;overflow:hidden;border-top:1px solid rgba(255,255,255,.4);box-shadow:0 2px 3px rgba(0,0,0,.45),0 22px 34px -12px rgba(0,0,0,.85);background:#0A1128}" +
".n6-foto img{display:block;width:100%;aspect-ratio:3/2;object-fit:cover;object-position:50% 35%;transition:opacity .25s}" +
/* objetos do baú: foto quadrada inteira (sem corte), num quadro do mesmo azul do fundo da foto */
".n6-foto.obj{max-width:290px;background:#0d1530}.n6-foto.obj img{aspect-ratio:1/1;object-fit:contain}" +
".n6-foto .pil{position:absolute;left:12px;bottom:12px;background:rgba(5,8,26,.88);color:#fff;font:800 19px/1.2 'Nunito Sans',system-ui,sans-serif;padding:8px 14px;border-radius:14px;border:1px solid rgba(255,255,255,.14)}" +
".n6-ops{display:flex;flex-direction:column;gap:10px;max-width:460px;margin:0 auto}" +
".n6-op{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;justify-content:center;text-align:center;min-height:60px;padding:10px 16px;border-radius:16px;background:#111B3D;color:#F4ECDC;border:1.5px solid rgba(244,236,220,.32);font:700 20px/1.25 'Nunito Sans',system-ui,sans-serif;transition:transform .12s}" +
".n6-op:active{transform:scale(.98)}" +
".n6-seg{margin-top:16px}.n6-seg[hidden]{display:none!important}" +
".n6-bauc{display:flex;align-items:center;justify-content:center;gap:10px;margin:0 0 10px;font:700 18px 'Nunito Sans',system-ui,sans-serif;color:#c9d1ea}.n6-bauc img{width:58px;height:auto}" +
".n6-porta{position:relative;max-width:420px;margin:6px auto 14px;height:clamp(200px,30vh,330px);border-radius:26px;overflow:hidden;background:radial-gradient(circle at 50% 55%,#ffe9a8 0,#f5c542 26%,#7a5a12 52%,#0A1128 78%)}" +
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
/* 13/12 · teste Ester/Daniel: o texto diz 4 jogos e apareciam 5 bolinhas (a porta da F7 contava como jogo). Uma bolinha por jogo. */
function bolinhas(i){ var h = ""; for(var k = 0; k < PASSOS.length - 1; k++) h += "<i" + (k < i ? ' class="on"' : "") + "></i>"; return '<div class="n6-bol" aria-hidden="true">' + h + "</div>"; }
function cab(s, rot){ return '<div class="rot">Fase 6' + (rot ? " · " + e(rot) : "") + "</div>" + bolinhas(s ? s.passo : 0); }
var t0 = 0, ocupado = false;
function tela(html, depois){ ocupado = true; mostra('<div class="n6">' + html + "</div>", function(c){ t0 = Date.now(); ocupado = false; if(depois) depois(c); }); }
function segue(s, espera){ s.passo++; grava(s); ocupado = true; setTimeout(function(){ ocupado = false; passo(); }, espera || 0); }

function passo(){ var s = ler(); if(!s) return window.f6Validacao(); topo();
  if(!s.reiAntes){ try{ s.reiAntes = js("7e_rei_antes") || reiAntes(); grava(s); }catch(x){} }
  if(!s.ia || !s.ia.r || s.ia.r.status !== "ok"){ try{ pedeIA6n(s); }catch(x){} }   /* 13/12 · voltou no meio ou a IA não veio: pede de novo */
  var p = PASSOS[s.passo];
  if(p === "domingos") return domingos(s);
  if(p === "ajuste") return ajuste(s);
  if(p === "bau") return bau(s);
  if(p === "retratos") return retratos(s);
  return porta(s); }
window.f6nPasso = passo;
/* 19/12 · rejogo da Yara (Daniel): o topo dizia "uns 3 min" o tempo todo e a fase demora mais. No app da Yara o topo conta os jogos ("2 de 4 jogos"), como na Fase 2. */
window.f6nConta = function(){ try{ var s = ler(); if(!s) return ""; var tot = PASSOS.length - 1, k = Math.min(tot, (s.passo || 0) + 1); return k + " de " + tot + " jogos"; }catch(x){ return ""; } };

/* ---------- a) Dois domingos ---------- */
function domingos(s){ var C = chances(s), resto = DOMINGOS.filter(function(d){ return s.dom.vistas.indexOf(d.id) < 0; });
  /* 14/12 · Daniel (COMANDO_UNICO item 5, Vicente): a 1ª rodada sempre traz o domingo com a família (o melhor trio que tenha o "almoço com a família") */
  var comFam = function(L){ var fam = L.filter(function(d){ return d.id === "almoco"; })[0]; if(!fam) return melhorTrio(L, C);
    var outros = L.filter(function(d){ return d !== fam; }), best = null, bv = -1;
    for(var i = 0; i < outros.length; i++) for(var j = i + 1; j < outros.length; j++){ var o = [fam, outros[i], outros[j]], v = separa(o, C); if(v > bv + 1e-9){ bv = v; best = o; } }
    return best ? embaralhaF6(best) : melhorTrio(L, C); };
  var ops = s.dom.atual ? s.dom.atual.map(function(id){ return DOMINGOS.filter(function(d){ return d.id === id; })[0]; }) : (s.dom.r === 0 ? comFam(resto) : melhorTrio(resto, C));
  if(!s.dom.atual){ s.dom.atual = ops.map(function(o){ return o.id; }); grava(s); }
  tela(cab(s, nove() ? "Os seus domingos" : "Dois domingos") + '<p class="n6-mini">Rodada ' + (s.dom.r + 1) + " de 2</p>" + '<h2 class="n6-q">Qual domingo é o seu?</h2>' +
    '<div class="n6-cenas">' + ops.map(function(o, i){ return '<button type="button" class="n6-cena" data-i="' + i + '"><img ' + fsrc("domingo-" + o.id) + foco("domingo-" + o.id) + ' alt=""><span><b>' + e(o.t) + "</b></span></button>"; }).join("") + "</div>",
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
function ajuste(s){ nove(); var C = chances(s);
  if(!s.ajuste.ordem){ s.ajuste.ordem = AJUSTE.slice().sort(function(a, b){ return somaDuvida(b.ops.reduce(function(x, o){ return x.concat(o.h); }, []), C) - somaDuvida(a.ops.reduce(function(x, o){ return x.concat(o.h); }, []), C); }).map(function(c){ return c.id; }); grava(s); }
  var ctl = AJUSTE.filter(function(c){ return c.id === s.ajuste.ordem[s.ajuste.i]; })[0], esc = null, trocas = 0, tPrimeiro = 0;
  tela(cab(s, "Ajuste a cena") + '<p class="n6-mini">' + e(ctl.rot) + " · " + (s.ajuste.i + 1) + " de 3</p>" + '<h2 class="n6-q">' + e(ctl.q) + "</h2>" +
    '<div class="n6-foto"><img id="n6aj" ' + fsrc("ajuste-" + ctl.id + "-" + ctl.ops[1].id) + ' alt=""></div>' +
    '<div class="n6-ops">' + ctl.ops.map(function(o, i){ return '<button type="button" class="n6-op" data-i="' + i + '">' + e(o.t) + "</button>"; }).join("") + "</div>" +
    '<button type="button" class="btn n6-seg" hidden>Seguir</button>',
    function(c){ var im = c.querySelector("#n6aj"), sg = c.querySelector(".n6-seg");
      c.querySelectorAll(".n6-op").forEach(function(b){ b.onclick = function(){ tq(); var i = +b.dataset.i; if(esc != null && esc !== i) trocas++; if(!tPrimeiro) tPrimeiro = Date.now() - t0; esc = i;
        c.querySelectorAll(".n6-op").forEach(function(x){ x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        im.style.opacity = ".2"; setTimeout(function(){ var kk = "ajuste-" + ctl.id + "-" + ctl.ops[i].id; im.dataset.orig = fotoOrig(kk); im.src = foto(kk); im.style.opacity = "1"; }, 140);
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
    '<h2 class="n6-q">' + (nove() ? "Isso vai para o seu baú?" : "Para onde vai?") + '</h2>' +
    '<div class="n6-foto obj"><img ' + fsrc("bau-" + o.id) + ' alt=""><span class="pil">' + e(o.t) + "</span></div>" +
    '<div class="n6-ops">' + BAU_OPS.map(function(b){ return '<button type="button" class="n6-op" data-r="' + b[0] + '">' + e(b[1]) + "</button>"; }).join("") + "</div>",
    function(c){ c.querySelectorAll(".n6-op").forEach(function(b){ b.onclick = function(){ if(ocupado) return; ocupado = true; tq(); b.classList.add("on");
      var s2 = ler(), r = b.dataset.r, ms = Date.now() - t0; s2.bau.feitos[o.id] = r;
      marca(s2, "bau", o.h, r === "vai" ? "f" : r === "nao" ? "c" : "m"); if(r !== "talvez") copos("bau", r === "vai" ? o.h : [], r === "nao" ? o.h : []);
      anota(s2, { jogo:"bau", objeto:o.id, metodo:"Q-sort por toque (Vai pro baú · Talvez · Não é meu)", hip:o.h, resultado:{ grupo:r }, ms:ms });
      if(r === "vai") try{ vibra(12); }catch(x){}
      if(!proximoObjeto(s2)){ if(nove()){ grava(s2); return setTimeout(function(){ ocupado = false; noBauTem(s2); }, 260); } return segue(s2, 260); }
      grava(s2); setTimeout(function(){ ocupado = false; passo(); }, 260); }; }); }); }

/* 22/12 · Vera (Yara 6.3): depois de guardar, ela vê o que guardou (até 6 fotos) e segue; se não guardou nada, pula */
function noBauTem(s){ var L = BAU.filter(function(o){ return s.bau.feitos[o.id] === "vai"; }).slice(0, 6); if(!L.length) return segue(s);
  tela(cab(s, "Encher o baú") + '<h2 class="n6-q">No seu baú tem:</h2>' +
    '<div class="f9-bau">' + L.map(function(o){ return '<figure><img ' + fsrc("bau-" + o.id) + ' alt=""><figcaption>' + e(o.t) + '</figcaption></figure>'; }).join("") + '</div>' +
    '<button type="button" class="btn" id="f9bauseg">Seguir</button>',
    function(c){ c.querySelector("#f9bauseg").onclick = function(){ if(ocupado) return; tq(); segue(ler() || s, 120); }; }); }

/* ---------- d) Dois retratos ---------- */
function retratos(s){ var C = chances(s);
  if(!s.ret.ordem){ s.ret.ordem = RETRATOS.slice().sort(function(a, b){ return somaDuvida(b.a.h.concat(b.b.h), C) - somaDuvida(a.a.h.concat(a.b.h), C); }).map(function(r){ return r.id; }); grava(s); }
  var R0 = RETRATOS.filter(function(r){ return r.id === s.ret.ordem[s.ret.i]; })[0], dois = [R0.a, R0.b];
  tela(cab(s, "Dois retratos") + '<p class="n6-mini">Rodada ' + (s.ret.i + 1) + " de 2</p>" + '<h2 class="n6-q">Qual é mais você?</h2>' +
    '<div class="n6-cenas">' + dois.map(function(x, i){ return '<button type="button" class="n6-ret" data-i="' + i + '"><img ' + fsrc("retrato-" + x.id) + ' alt=""><span>' + e(x.t) + "</span></button>"; }).join("") + "</div>",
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
    '<div class="n6-fim"><div id="n6ia">' + (fraseIA(s.ia || js("7e_f6_ia")) ? brisa(e(fraseIA(s.ia || js("7e_f6_ia")))) : "") + '</div><h2 class="n6-q">' + (nove() ? "O seu baú está pronto. Vamos abrir?" : "A porta da Fase 7 se abriu.") + '</h2><button type="button" class="btn" id="n6entra">Entrar na Fase 7</button>' + (window.AMBIENTE === "luzia" ? '<p class="sub" style="text-align:center;margin-top:10px">Lá dentro, uma surpresa feita com o que você me contou.</p>' : '') + '</div>',   /* 22/12 · Luzia 6.5 */
    function(c){ var bx = c.querySelector("#n6ia");   /* 13/12 · a frase da IA: se ainda não chegou, entra quando chegar */
      /* 13/12 · Teste dos oito (7): enquanto a IA pensa, a mandala gira no lugar da frase (sem tela parada sem aviso) */
      if(bx && !bx.innerHTML) try{ bx.innerHTML = '<div class="f6k-esp" aria-hidden="true"><i></i><i></i><i></i></div><p class="sub" aria-live="polite" style="text-align:center">Estou escrevendo uma coisa pra você…</p>'; bx.dataset.esp = "1";
        pedeIA6n(ler()).then(function(ia){ var t = fraseIA(ia); if(!bx.isConnected || bx.dataset.esp !== "1") return; bx.dataset.esp = ""; bx.innerHTML = t ? brisa(e(t)) : ""; }, function(){ if(bx.isConnected && bx.dataset.esp === "1"){ bx.dataset.esp = ""; bx.innerHTML = ""; } }); }catch(x){}
      var p = c.querySelector(".n6-porta"), f = c.querySelector(".n6-fim"), calmo = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
      c.querySelector("#n6entra").onclick = function(){ if(ocupado) return; ocupado = true;
        /* 12/12 · porta da F7 (porta-f7.js): uma vez só, sem cidade guardada, a tela da cidade vem antes do baú; depois segue igual */
        try{ if(typeof window.F7_PORTA_CIDADE === "function" && window.F7_PORTA_CIDADE(function(){ if(typeof window.f6kChave === "function") return window.f6kChave(); try{ window.f7Chave && window.f7Chave(); }catch(x){} })) return; }catch(x){}
        if(typeof window.f6kChave === "function") return window.f6kChave(); tq();
        try{ if(typeof window.f7Chave === "function") return window.f7Chave(); }catch(x){} };
      if(calmo){ p.classList.add("fecha", "abre"); f.classList.add("ve"); return; }
      setTimeout(function(){ p.classList.add("fecha"); }, 700);          /* o baú fecha */
      setTimeout(function(){ p.classList.add("porta"); }, 1500);         /* a porta aparece */
      setTimeout(function(){ p.classList.remove("porta"); p.classList.add("abre"); try{ vibra([10,40,10]); if(typeof somVitoria === "function") somVitoria(); }catch(x){} }, 2700);   /* e abre */
      setTimeout(function(){ f.classList.add("ve"); }, 3300); }); }

/* ---------- a entrada da Fase 6 (só na prévia) ---------- */
/* =====================================================================
   13/12 · IA NA FASE 6 NOVA (pedido do Daniel). Diagnóstico da Sala 33 B: desde 12/12 21h10 a F6 nova não chamava a IA.
   No começo da F6 o app pede à IA (o mesmo servidor /f6 da F6 antiga, mesmo limite do ia.json) as leituras dela,
   a partir do que as Fases 1 a 5 e os Coringas mostraram (o "suco" e as pontes do Rei antes). A IA responde enquanto
   ela joga; na porta da Fase 7 a Brisa diz a frase que a IA escreveu sobre ela. Tudo fica guardado em s.ia e em 7e_f6_ia.
   TRAVA (Daniel): a IA só é desligada com o ok do Daniel. Não tire este pedido: ferramentas/checa-ia.js falha sem ele.
   ===================================================================== */
var IA6N_URL = "https://7entidos-ia-previa.buck-0ab.workers.dev/f6", IA6N_LIMITE = 45000, pedidoIA6n = null;
var NOME_H = { mar:"Mar e água", natureza:"Natureza e ar livre", silencio:"Silêncio", calma:"Calma, sem pressa", sozinha:"Um tempo só seu", gente:"Gente reunida",
  companhia:"Companhia de alguém querido", familia:"Família", musica:"Música", agito:"Festa e animação", movimento:"Corpo em movimento", lembranca:"Lembranças",
  criar:"Criar com as mãos", aprender:"Aprender algo novo", cuidar:"Cuidar de alguém", novidade:"Coisa nova", viagem:"Conhecer lugares", planejar:"Tudo no lugar",
  deixar:"Deixar o dia acontecer", paladar:"Paladar", visao:"Visão", audicao:"Audição", tato:"Tato", olfato:"Olfato" };
function rotH(h){ var g = (HIP[h] || {}).gc || ["tema"]; return g[0] + ": " + (NOME_H[h] || h); }
function candidatasIA(antes){ antes = antes || {}; var F = (antes.firme || []).map(function(x){ return x.hipotese; }), D = (antes.duvida || []).map(function(x){ return x.hipotese; }), L = [], vistos = {};
  function poe(a, b){ if(!a || !b || a === b || !HIP[a] || !HIP[b]) return; var k = [a, b].sort().join("|"); if(vistos[k]) return; vistos[k] = 1;
    L.push({ pecas:[rotH(a), rotH(b)], ja_sabe:[a, b].filter(function(h){ return F.indexOf(h) >= 0; }).map(rotH) }); }
  D.slice(0, 4).forEach(function(d, i){ poe(F.length ? F[i % F.length] : D[i + 1], d); });   /* uma certeza × uma dúvida: o que mais vale testar */
  D.slice(0, 4).forEach(function(a, i){ D.slice(i + 1, 4).forEach(function(b){ poe(a, b); }); });
  F.slice(0, 3).forEach(function(a, i){ F.slice(i + 1, 3).forEach(function(b){ poe(a, b); }); });
  if(!L.length){ var H = Object.keys(HIP); poe(H[0], H[2]); }
  return L.slice(0, 8); }
function pedeIA6n(s){ if(pedidoIA6n) return pedidoIA6n;
  if(s && s.ia && s.ia.r && s.ia.r.status === "ok") return (pedidoIA6n = Promise.resolve(s.ia));
  var sc = {}; try{ sc = window.F7_SUCO ? window.F7_SUCO() : {}; }catch(x){}
  sc = { fortes:sc.fortes, jeito:sc.jeito, seu_10:sc.seu_10, ama_e_quase_nunca_faz:sc.ama_e_quase_nunca_faz, o_que_atrapalha:sc.o_que_atrapalha, ama_e_faz:sc.ama_e_faz, rotina:sc.rotina, naos:sc.naos };
  var C = candidatasIA((s && s.reiAntes) || js("7e_rei_antes")), t0 = Date.now();
  function guarda(r){ if(typeof window.F7_LIMPA_IA6 === "function"){ try{ r = window.F7_LIMPA_IA6(r); }catch(x){} } var ia = { em:Date.now(), ms:Date.now() - t0, cands:C, r:r }; var s2 = ler(); if(s2){ s2.ia = ia; grava(s2); }
    try{ localStorage.setItem("7e_f6_ia", JSON.stringify(ia)); }catch(x){} return ia; }
  if(typeof window.iaPode === "function" && !window.iaPode()) return (pedidoIA6n = Promise.resolve(guarda({ status:"usar_banco", motivo:"ia desligada ou limite do dia" })));
  var ctrl = window.AbortController ? new AbortController() : null, tm = setTimeout(function(){ try{ ctrl && ctrl.abort(); }catch(x){} }, IA6N_LIMITE);
  pedidoIA6n = fetch(IA6N_URL, { method:"POST", headers:{ "Content-Type":"application/json" }, body:JSON.stringify({ suco:sc, candidatas:C }), signal:ctrl ? ctrl.signal : undefined })
    .then(function(r){ return r.json(); }).catch(function(){ return { status:"usar_banco", motivo:"sem internet ou demorou" }; })
    .then(function(j){ clearTimeout(tm); if(!j || j.status !== "ok") pedidoIA6n = null; return guarda(j); });   /* não veio: na próxima tela tenta de novo */
  return pedidoIA6n; }
window.F6_IA = function(){ var s = ler(); return (s && s.ia) || js("7e_f6_ia"); };
/* a frase da IA para a porta: o retrato (junta as 2 leituras mais fortes); sem retrato, o fecho ou a leitura da 1ª ponte */
function fraseIA(ia){ var r = ia && ia.r; if(!r || r.status !== "ok") return ""; if(typeof window.F7_LIMPA_IA6 === "function"){ try{ r = window.F7_LIMPA_IA6(JSON.parse(JSON.stringify(r))); }catch(x){} }   /* 21/12 · sem gente inventada */
  var p = (r.pontes || [])[0] || {};
  return String(r.retrato || p.fecho || p.leitura || "").trim(); }

window.f6Validacao = function(){
  noFim(); try{ localStorage.setItem("7e_fase3_ativa", "1"); }catch(x){}
  var s = ler(), fim6 = js("7e_fase6");
  if(s && s.fim && !fim6){ s = null; try{ localStorage.removeItem(KR); }catch(x){} }   /* "Começar de novo" apagou o fim: recomeça do zero */
  if(s) return passo();
  s = novo(); s.intro = true; try{ localStorage.removeItem(KR); }catch(x){}
  /* Coringas 1 a 5 → REI ANTES (aqui) → Fase 6 → REI DEPOIS (na porta) → Fase 7 */
  for(var n = 1; n <= 5; n++) try{ window.PACOTE_CORINGA(n); }catch(x){}
  try{ s.reiAntes = reiAntes(); }catch(x){}
  grava(s);
  try{ pedeIA6n(s); }catch(x){}   /* 13/12 · IA da F6 nova: pede já; responde enquanto ela joga */
  topo();
  /* 14/12 · pente fino item 6 (só a tela de "Começar" da F6; o resto da F6 fica travado): sem página de abertura, já abre no 1º jogo */
  if(CORR6()) return passo();
  tela('<div class="rot">Fase 6</div>' + bolinhas(0) + brisa("Agora são 4 jogos rápidos, só de tocar. Uns 3 minutos.") +
    '<h2 class="n6-q">Vamos jogar?</h2><button type="button" class="btn" id="n6comeca">Começar</button>',   /* 13/12 · teste Ester/Daniel: eram "Uns 8 minutos"; os 4 jogos (2 domingos + 3 ajustes + 12 objetos + 2 retratos = 19 toques) levam ~2,5 min */
    function(c){ c.querySelector("#n6comeca").onclick = function(){ if(ocupado) return; tq(); passo(); }; }); };
function CORR6(){ try{ return typeof CORR !== "undefined" && !!CORR; }catch(x){ return false; } }
/* =====================================================================
   12/12 · FEITO em porta-f7.js (carregado depois deste, só na prévia): a cidade na porta da F7 e os 5 portões (REI_PORTOES_F7 de verdade,
   aplicado por F7_PORTOES na lista da Fase 7). A busca de eventos (REI_EVENTOS_CIDADE) continua DESLIGADA (REI_BUSCA_EVENTOS = false).
   Os ganchos abaixo ficam só de reserva, caso porta-f7.js não carregue.
   (texto de antes) PRÓXIMO BLOCO: os 5 portões antes de cada sugestão da Fase 7 e a busca de eventos da cidade.
   Ganchos prontos, sem efeito hoje (a Fase 7 ainda não chama): quando existirem, a Fase 7 chama REI_PORTOES_F7(sugestao, contexto)
   antes de mostrar cada sugestão (só mostra se "passa") e REI_EVENTOS_CIDADE(cidade) para buscar eventos.
   ===================================================================== */
window.REI_PORTOES_F7 = window.REI_PORTOES_F7 || function(sugestao, contexto){
  return { passa:true, pendente:true, portoes:[1, 2, 3, 4, 5].map(function(i){ return { portao:i, ok:null, nota:"a definir no próximo bloco" }; }) }; };
window.REI_EVENTOS_CIDADE = window.REI_EVENTOS_CIDADE || function(cidade){ return Promise.resolve([]); };
window.F6_NOVA = { tags:tagsDe, hip:HIP, oposto:OPOSTO, bau:BAU, ler:ler, rei:function(){ return js(KR); }, reiAntes:function(){ return js("7e_rei_antes"); }, nota:notaDe, sucos:window.SUCOS6, fotos:FOTOS_NOVA_F6, chances:function(){ return chances(ler()); } };
})();
