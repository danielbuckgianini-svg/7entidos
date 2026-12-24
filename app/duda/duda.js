/* 16/12 · APP DA DUDA (ambiente 3, mulheres de 30 a 44) · Sala Duda (Claude Code).
   Só carrega para quem entrou pelo link 7entidos.com.br/duda (ou /app/?amb=duda). O app da Yara e o da Luzia não leem este arquivo.
   Base: plano-duda-1512 e sala-duda-1612 na Central. Feito no modelo do app da Luzia (app/luzia/luzia.js), já com as correções
   que os testes da Luzia acharam. Quem é ela: Maria Eduarda (Duda), 37 anos, mãe da Alice (6), assistente administrativa,
   São Paulo. A dor: a carga mental, "pensar em tudo sozinha". A virada: tempo só dela, sem culpa. Tom de amiga da mesma idade.
   Os textos novos abaixo são provisórios até o Nizan revisar (pendência nizan-textos-ia-duda-1512): é só trocar o da direita. */
(function(){
  if(window.AMBIENTE !== "duda") return;
  var raiz = document.documentElement;
  raiz.classList.add("amb-duda");
  try{ document.title = "7entidos · app da Duda"; }catch(e){}
  try{ if(localStorage.getItem("7e_publico") !== "duda") localStorage.setItem("7e_publico", "duda"); }catch(e){}

  /* 22/12 · Daniel 13h39 (Duda 1.2): o vídeo da Duda volta (refeito com "Duda?" e som em -16 LUFS). O link "▶ Ver o vídeo de apresentação" volta na tela do nome; o vídeo não abre sozinho. */

  /* ---------- TABELA 1 · frases trocadas na tela (hoje → app da Duda) ----------
     Do lado esquerdo, a frase do app da Yara; do direito, a da Duda. O que fica guardado nas respostas não muda. */
  /* 22/12 · Sala 33 (Duda 2.2): em "Como você está?" entram as duas palavras que ela mais usa (continuam 8 cartões) */
  try{ var iE = SENTIR_VIS.indexOf("entediada"), iS = SENTIR_VIS.indexOf("com-saudade"); if(iE >= 0) SENTIR_VIS[iE] = "cansada"; if(iS >= 0) SENTIR_VIS[iS] = "sobrecarregada"; }catch(e){}
  var TROCAS = [
    /* correções que valem para a Duda como valeram para a Luzia (testes de 14 e 15/12) */
    ["Obrigada por me contar do seu dia.", "Chegou a noite. Que bom te ver aqui."],
    ["O 7entidos nunca pede senha, dinheiro nem dados do banco.", "O 7entidos nunca pede senha nem dados do banco."],
    ["Pronto por agora. À noite eu te pergunto como foi.", "Pronto por agora. Depois eu te pergunto como foi."],
    ["Metade feita! Mais 1 e pronto.", "Já passou da metade!"], ["Metade feita! Mais 2 e pronto.", "Já passou da metade!"],
    ["Metade feita! Mais 3 e pronto.", "Já passou da metade!"], ["Metade feita! Mais 4 e pronto.", "Já passou da metade!"],
    ["Tranquila(o)", "Tranquila"], ["Animada(o)", "Animada"], ["Grata(o)", "Grata"], ["Esperançosa(o)", "Esperançosa"],
    ["Cansada(o)", "Cansada"], ["Preocupada(o)", "Preocupada"], ["Sobrecarregada(o)", "Sobrecarregada"], ["Entediada(o)", "Entediada"],
    /* Entrada e F0 · ela tem pouco tempo: dizer quanto leva e que dá para fazer num intervalo */
    ["Comece agora: são só poucos minutos.", "Leva uns 7 minutos. Cabe num intervalo do seu dia."],
    ["Seus 7 sentidos estão esperando por você.", "Um tempinho só seu, sem culpa. E no fim, um retrato seu."],
    ["Agora você vai ganhar a sua plantinha do crescimento.", "Aqui você ganha uma plantinha que cresce com você."],
    ["Ela cresce a cada fase e nunca murcha. Ela vai te acompanhar durante toda a jornada. Se tiver alguma dúvida, é só tocar nela.", "Ela cresce junto com você e nunca murcha. Bateu uma dúvida? É só tocar nela."],
    /* F1 · rotina e sentidos: sem novela, igreja e foto antiga fixas */
    ["Fotos antigas de família", "Fotos de família no celular"],
    ["Vejo novela ou série", "Vejo uma série"],
    ["Vou à igreja", "Vou à igreja ou a um grupo"],
    ["O que tem gosto de lembrança mexe com você.", "O que traz memória boa mexe com você."],
    /* F3 · a régua */
    ["Tomar um café com a vizinha", "Tomar um café com uma amiga"],
    ["Ver novela comentando com alguém", "Ver uma série comentando com alguém"],
    ["Dar bom-dia para o pessoal do bairro", "Mandar bom-dia no grupo da família"],
    ["Ouvir o rádio na estação que eu gosto", "Ouvir a minha playlist"],
    ["ouvir uma música antiga que marcou", "ouvir uma música dos anos 2000 que marcou"],
    /* F4 · motivos */
    ["Terminar aquele livro ou bordado", "Terminar aquele livro"],
    ["Termino aquele livro ou bordado", "Termino aquele livro"],
    ["Sentir o tempero de antigamente", "Sentir o tempero da casa da minha mãe"],
    ["Sinto o tempero de antigamente", "Sinto o tempero da casa da minha mãe"],
    ["Dançar com o par ou com a turma", "Dançar com as amigas"],
    ["Danço com o par ou com a turma", "Danço com as amigas"],
    ["Ter petisco gostoso no baile", "Ter um petisco gostoso na festa"],
    ["No baile tem petisco gostoso", "Na festa tem um petisco gostoso"],
    /* F5 · testes */
    ["ver a novela preferida", "ver a série preferida"],
    ["Ver a novela preferida", "Ver a série preferida"],
    ["ajudar a vizinha com as sacolas", "ajudar uma amiga com as sacolas"],
    ["Ajudar a vizinha com as sacolas", "Ajudar uma amiga com as sacolas"],
    ["vê novela ou série", "vê uma série"],
    /* F6, F7 e Coringas · a Duda é mãe, não avó; sem novela, igreja e almoço fixos */
    ["Ouvir a música de quando era jovem", "Ouvir as músicas dos anos 2000"],
    ["Dançar música antiga na sala", "Dançar sozinha na sala"],
    ["Aprenda um ponto novo de tricô ou crochê.", "Aprenda uma receita nova, só pra você."],
    ["Reveja hoje um filme que marcou a sua juventude.", "Reveja hoje um filme que marcou os seus 20 anos."],
    ["escute uma música da sua juventude", "escute uma música que tocava quando você tinha 20 anos"],
    ["ligue o rádio numa estação que você não costuma ouvir", "ponha uma playlist de um estilo que você não costuma ouvir"],
    ["puxe conversa com um vizinho ou com alguém da igreja ou do grupo", "puxe conversa com alguém do seu grupo"],
    ["marque o dia da feira do bairro na folhinha", "marque no celular o dia da feira"],
    /* 22/12 · Duda 3.5: quem marcou "Vou à igreja ou a um grupo" recebia "Na volta do trabalho" */
    ["Antes da novela", "Na hora da série"],
    ["Na volta da igreja", "Na volta da igreja ou do grupo"],
    ["Depois da igreja,", "Depois da igreja ou do grupo,"],
    ["música da sua juventude", "música dos seus 20 anos"],
    ["filme que marcou a sua juventude", "filme que marcou os seus 20 anos"],
    /* NIZAN · 21/12 · textos finais da Duda (30 a 44). Acrescentar no fim da TABELA 1 (TROCAS) de app/duda/duda.js; as 6 primeiras SUBSTITUEM as provisórias de mesmo lado esquerdo */
    ["Terminar aquele tricô ou crochê ouvindo a chuva", "Ver um filme debaixo da coberta ouvindo a chuva"],
    ["dance numa festa ou num baile do bairro", "dance numa festa com as amigas"],
    ["ensine a alguém um passo de dança antigo", "dance uma música com quem estiver em casa"],
    ["Fico na rede, sem hora", "Fico à toa, sem hora"],
    ["Brincar com a neta", "Brincar com uma criança querida"],   /* 21/12 · Vera (Sala 33, item 1): não supor que ela tem filho */
    ["Almoço barulhento com a família", "Almoço com a família ou com as amigas"],
    /* novas (no app da Luzia já estavam trocadas; na Duda ainda saía o texto da Yara) */
    ["Vamos plantar? Esta é a sua plantinha.", "Vamos plantar?"],
    ["Vamos plantar? Essa é a sua plantinha.", "Vamos plantar?"],
    ["Vamos plantar juntas(os)? Esta é a sua plantinha.", "Vamos plantar juntas?"],
    ["Chegou até o último.", "Você chegou ao fim do jogo."],
    ["Seus porquês", "Seus motivos"],
    ["Uma estante de livros antigos", "Uma livraria, sem pressa"],
    ["Sentar na praça e olhar o movimento", "Sentar num café e ver o movimento"],
    ["Pegar a correspondência", "Receber uma encomenda"],
    ["flor de laranjeira", "perfume novo"],
    ["chá de canela", "café com canela"],
    ["Trocar mudas e conversar com as vizinhas", "Trocar mudas e dicas com as amigas"],
    ["Troco mudas e conversa com as vizinhas", "Troco mudas e dicas com as amigas"],
    ["Decido ficar quietinha no meu canto", "Decido ficar no meu canto"],
    ["Ficar quietinha no meu canto", "Ficar no meu canto"],
    ["Ficar abraçadinha com alguém no sofá", "Ficar abraçada com alguém no sofá"],
    ["Fico abraçadinha com alguém no sofá", "Fico abraçada com alguém no sofá"],
    ["Às vezes vir junto um docinho ou presente", "Às vezes vir junto um mimo"],
    ["Às vezes vem junto um docinho ou presente", "Às vezes vem junto um mimo"],
    ["E se uma vizinha pedisse ajuda no jardim?", "E se uma amiga pedisse ajuda numa mudança?"],
    ["Rever fotos antigas com alguém da família", "Rever as fotos de anos atrás com alguém da família"],
    ["Rever fotos antigas sozinha", "Rever as fotos de anos atrás, sozinha"],
    ["Rever fotos antigas", "Rever as fotos de anos atrás"],
    ["Fico em casa, quietinha", "Fico em casa, no sofá"],
    ["Crochê ou cerâmica", "Cerâmica ou desenho"],
    ["Livro e chá, em silêncio", "Um livro, em silêncio"],
    ["Faço um canteiro do meu jeito", "Arrumo a casa do meu jeito"],
    ["coloque para tocar um disco inteiro enquanto arruma a casa", "ponha um álbum inteiro, sem pular, enquanto arruma a casa"],
    ["olhe 3 fotos antigas antes de dormir", "olhe 3 fotos antigas no celular antes de dormir"],
    ["Pega uma foto antiga e conta a história dela para alguém.", "Manda uma foto de um dia bom pra quem estava nele."],
    /* 22/12 · Sala 33 (Duda, blocos 2 a 4) */
    ["Cada dia é diferente", "Quase nunca, é quando dá"],
    ["Conversar com uma amiga no portão", "Conversar com uma amiga sem pressa"],
    ["Ver a casa limpinha no fim do dia", "Ver a casa arrumada no fim do dia"],
    ["Conversar e dar risada com as moças", "Bater papo e dar risada no salão"],
    ["Comentar os capítulos com alguém", "Comentar os episódios com alguém"],
    ["Você cuida de quem está em volta, e o carinho é o seu jeito de sentir.", "O carinho é o seu jeito de sentir, e ele também pode voltar pra você."],
    ["cuidar é o seu jeito de estar bem", "cuidar te faz bem, e ser cuidada também"],
    ["Cuidar é o seu jeito de estar bem", "Cuidar te faz bem, e ser cuidada também"],
    ["Pra ficar quietinha um pouco", "Pra ficar no meu canto um pouco"],
    ["deixe um rádio tocando baixinho num canto da casa", "deixe uma playlist tocando baixinho num canto da casa"],
    ["Deixe um rádio tocando baixinho num canto da casa", "Deixe uma playlist tocando baixinho num canto da casa"],
    ["coloque a rádio e dance uma música na cozinha", "ponha uma música e dance na cozinha"],
    ["Coloque a rádio e dance uma música na cozinha", "Ponha uma música e dance na cozinha"],
    ["deixe o rádio perto da pia para lembrar", "deixe o celular perto da pia para lembrar"],
    ["Deixe o rádio perto da pia para lembrar", "Deixe o celular perto da pia para lembrar"],
    ["deite 10 minutos sem televisão e sem rádio, só descansando a cabeça", "deite 10 minutos sem nenhuma tela, só descansando a cabeça"],
    ["Deite 10 minutos sem televisão e sem rádio, só descansando a cabeça", "Deite 10 minutos sem nenhuma tela, só descansando a cabeça"]
  ];
  /* ---------- TABELA 2 · rotina da F1: momentos e horas a mais, só no app da Duda (plano, ajuste 4: trabalho, escola, mercado) ----------
     O app já lê esta tabela pelo nome LUZIA_ROTINA (gancho comum de fase1-rotina.js e fase7-entrega.js). */
  window.LUZIA_ROTINA = {
    momentos: [["escola","Levo meu filho ou filha à escola"], ["lancheira","Arrumo lanche e mochila"], ["celular","Mexo no celular depois que a casa dorme"], ["treino","Caminho ou faço academia"]],
    horas: [["casadorme","Depois que a casa dorme"]]
  };

  /* ---------- TABELA 3 · fotos (pergunta 4 da sala-duda-1612, resposta A) ----------
     As fotos do app foram feitas para mulheres de 45 anos ou mais. Na Duda, toda foto COM PESSOA vira um espaço reservado
     (quadro creme, sem imagem nova) até chegar a foto dela do Depositphotos. Ficam as fotos sem pessoa (paisagem, prato, objeto,
     a plantinha), conferidas uma a uma em 16/12 (lista FOTOS_SEM_PESSOA).
     Quando chegar uma foto nova: salvar em app/duda/fotos/<mesmo nome da foto do app>.jpg e pôr o nome em FOTOS_DUDA. */
  var FOTOS_DUDA = [];
  /* 18/12 · TESTE (Daniel, voz: "pode completar o app da Duda"): 54 das 54 fotos fracas já trocadas (9 a mais às 12h30, 3 às 13h, 9 às 13h15, 5 às 13h30) pelas do Depositphotos (plano do Daniel, nada pago a mais),
     reduzidas para 900 px. As 4 que faltavam (passeio na praça, mão no avião, servida no restaurante, dar bom dia) foram baixadas de novo em L às 13h30, e o coringa 20 (feira na rua) ganhou outra foto, de uma mulher de uns 35 anos numa feira (887692046), no lugar da senhora grisalha. A tarja "Fotos trocar" continua, porque o resto do app ainda usa fotos grátis. */
  FOTOS_DUDA = ["corpo-banho-quente-relaxando","corpo-jogo-ombros-aperta","corpo-jogo-ombros-solta","movimento-dancar-forro","movimento-hidroginastica","ouvir-roda-de-samba","sentir-encantada","tesouro-novela-ou-serie-no-sofa","tesouro-pao-quentinho-da-padaria","tesouro-passear-na-feira","f6n-05-coringa-05","f6n-08-coringa-08","f6n-40-domingo-almoco-familia","f6n-43-domingo-feira-artesanato","regua-almoco-de-domingo-com-a-familia-toda","regua-coloque-equilibrio","regua-esperar-na-fila-do-mercado","regua-massagem-nos-pes","regua-ouvir-o-mar-de-olhos-fechados","regua-pegar-a-correspondencia","regua-ruim-alguem-mastigando-de-boca-aberta","regua-ruim-barco-balancando","regua-ruim-barco-em-mar-agitado","regua-ruim-bichinhos-na-comida","regua-ruim-calcada-esburacada","regua-ruim-casa-com-cheiro-de-fechado","regua-ruim-cheiro-de-cigarro-na-roupa","regua-ruim-comer-algo-que-da-nojo","regua-ruim-enjoo-no-onibus-de-serra","regua-ruim-faca-raspando-na-garrafa","regua-ruim-ficar-presa-no-elevador","regua-ruim-mao-melada","regua-ruim-meia-molhada","regua-ruim-musica-de-elevador","regua-ruim-pisar-em-algo-gosmento","regua-ultimo-com-algo-pronto-no-fim","sit-perfume","sit-fotos","sit-hidro","sit-samba","ouvir-torcida-no-gol","teste-roda-de-samba-ao-vivo","teste-praia-vazia-de-manha-cedo","teste-gritando-no-gol-do-time","teste-almoco-de-familia-com-mesa-grande","regua-uma-conversa-rapida-na-fila","regua-ultimo-aprendendo-algo-novo","regua-ruim-gosto-amargo-que-nao-sai-da-boca","regua-ruim-esgoto-entrando-em-casa","teste-passeio-na-praca-do-bairro","teste-segurando-a-mao-de-alguem-no-aviao","teste-ser-servida-num-restaurante","regua-dar-bom-dia-para-o-pessoal-do-bairro","f6n-20-coringa-20"];
  /* 17/12 · TESTE (Daniel, voz 01h00): fotos grátis do Pexels direto no app da Duda, lote por lote; o Nizan joga, valida e trocamos.
     Só neste ramo de teste, nada no ar. Cada nome do app aponta para a foto escolhida no Pexels (licença grátis para uso comercial).
     A lista vem de fotos/pexels-lote1.js (window.DUDA_PEXELS = { nome: id }). */
  var PEXELS = window.DUDA_PEXELS || {};
  function urlPexels(id){ return "https://images.pexels.com/photos/" + id + "/pexels-photo-" + id + ".jpeg?auto=compress&cs=tinysrgb&w=900"; }
  var FOTOS_SEM_PESSOA = ["f6n-02-coringa-02","f6n-16-coringa-16","f6n-31-coringa-31","f6n-32-coringa-32","f6n-36-coringa-36","f6n-37-coringa-37","f6n-54-ajuste-som-silencio","f6n-60-bau-concha","f6n-61-bau-xicara","f6n-62-bau-fone","f6n-63-bau-livro","f6n-64-bau-ingresso","f6n-65-bau-tenis","f6n-66-bau-pincel","f6n-67-bau-novelo","f6n-68-bau-planta","f6n-69-bau-receita","f6n-70-bau-camera","f6n-71-bau-mapa","olhar-arco-iris","olhar-arvore-de-natal-acesa","olhar-bebe-sorrindo","olhar-cachoeira","olhar-cidade-iluminada-a-noite","olhar-feira-de-frutas-colorida","olhar-flores-coloridas","olhar-mar-azul","pele-grama-nos-pes","pele-mao-dada","pele-maos-dadas","plantinha-1-broto","plantinha-2-muda","plantinha-3-folhas","plantinha-4-botao-fechado","plantinha-5-abrindo","plantinha-6-flor","plantinha-7-flor-cheia","plantinha-8-flor-cheia-b","plantinha-traco-1","plantinha-traco-2","plantinha-traco-3","plantinha-traco-4","plantinha-traco-5","plantinha-traco-6","plantinha-traco-7","prato-arroz","prato-bife","prato-farofa","prato-feijao","prato-feijoada","prato-lasanha","prato-linguica","prato-mandioca","prato-ovo-frito","prato-pastel","prato-pure","prato-strogonoff","regua-coloque-olfato","regua-coloque-visao","regua-lugar-pertinho-de-casa","regua-mergulhar-no-mar","regua-motivo-jei","regua-olhar-as-estrelas-deitada","regua-pao-quentinho-com-manteiga","regua-pes-na-grama","regua-sentar-na-praca-e-olhar-o-movimento","regua-um-dia-nublado-sem-chuva","regua-ver-o-por-do-sol-de-frente-para-o-mar","sabor-acai","sabor-feijoada","sabor-fruta-gelada","sabor-lasanha","sabor-sonho-de-padaria","sit-feira","tesouro-ver-o-por-do-sol","teste-tipo-jardim","teste-tipo-lago-calmo","teste-tipo-mar-aberto","teste-tipo-raiz"];
  /* 22/12 · 6 testadores (Q, R): o Coringa "Olhe o céu cheio de estrelas" (16) mostrava a foto da Yara (mulher 45+): ganha a foto do céu
     com estrelas que já estava no banco (pasta da Luzia, gente de longe). "Bolo no forno" (F1, Olfato) mostrava uma mulher diante de uma máquina
     preta: vai para a foto do Pexels que já estava na lista da Duda, do bolo saindo do forno (6957766). */
  /* 23/12 · Vera 21/12 (Duda F3 'chulé' = pés com BYE/HI; F5 'jogo de tabuleiro' = pôquer e uísque): as duas fotos da Luzia que já estavam no banco */
  FOTOS_DUDA.push("regua-ruim-chule", "teste-ganhar-um-jogo-de-tabuleiro");
  FOTOS_DUDA.push("f6n-16-coringa-16"); if(window.DUDA_PEXELS) window.DUDA_PEXELS["cheiro-bolo-no-forno"] = 6957766;
  var TEM = {}, LIVRE = {};
  FOTOS_DUDA.forEach(function(n){ TEM[n] = 1; });
  FOTOS_SEM_PESSOA.forEach(function(n){ LIVRE[n] = 1; });
  var BASE = ((document.currentScript && document.currentScript.src) || "").replace(/duda\.js.*$/, "") + "fotos/";
  /* o espaço reservado: um quadro creme com uma folhinha sálvia no meio (desenho em código, não é foto) */
  var RESERVA = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice"><rect width="400" height="300" fill="#F1E6D6"/><path d="M200 112c-26 0-44 22-44 46 26 0 44-20 44-46zm0 0c26 0 44 22 44 46-26 0-44-20-44-46zm0 0v84" fill="none" stroke="#8FA98B" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>');
  var RE_F = /[^"'()\s]*fotos-canva\/(?:[^\/"'()\s]+\/)*?([^\/"'()\s?]+)\.(?:png|jpe?g|webp)(?:\?[^"'()\s]*)?/g;
  /* 21/12 (Ester, erro 2 da Duda; Daniel 14h05) · F3: a 1ª cena ("céu cor-de-rosa no fim da tarde") mostrava o casal de cabelo branco.
     Na Duda ela usa a foto do fim da tarde que o app da Duda já tem */
  /* 23/12 · Vicente e Vera (Duda F3): ônibus cheio mostrava ioga na montanha, comida morna mostrava só uma camisa roxa, céu cor-de-rosa mostrava um retrato escuro.
     Agora: gente em pé no ônibus, uma moça provando a comida, um casal de costas no pôr do sol da praia (fotos que o app já tinha). */
  var DD_IGUAL = { "regua-coloque-visao":"regua-ceu-rosa-fim-da-tarde", "f6n-47-retrato-silencio-agua":"teste-praia-vazia-de-manha-cedo" };   /* 23/12 tarde · Vera: "perto da água" sem água; agora moça sozinha com café na praia, mar ao fundo */
  FOTOS_DUDA.push("regua-coloque-paladar", "regua-ceu-rosa-fim-da-tarde", "f6n-22-coringa-22", "regua-olhar-as-estrelas-deitada");   /* 23/12 tarde · Vera (F7 estrelas): céu estrelado, foto da Luzia */   /* + Coringa "Show ao ar livre" (Vera: era moça de fone de ouvido) */ FOTOS_DUDA.forEach(function(n){ TEM[n] = 1; });
  function fotoTroca(u){ if(!u || u.indexOf("fotos-canva/") < 0) return u;
    return u.replace(RE_F, function(tudo, nome){ if(DD_IGUAL[nome]){ var q = DD_IGUAL[nome]; if(TEM[q]) return BASE + q + ".jpg?v=2"; if(PEXELS[q]) return urlPexels(PEXELS[q]); } return TEM[nome] ? BASE + nome + ".jpg?v=2" : (PEXELS[nome] ? urlPexels(PEXELS[nome]) : (LIVRE[nome] ? tudo : RESERVA)); }); }
  window.DUDA_FOTO = fotoTroca;
  /* F7 · as fotos das surpresas: só as que não têm pessoa (ou as fotos novas da Duda); nada de espaço reservado como surpresa */
  function f7Pode(f){ f = String(f || "").replace(/^.*\//, "").replace(/\.(png|jpe?g|webp)(\?.*)?$/i, ""); return !!LIVRE[f] || !!TEM[f] || !!PEXELS[f]; }
  function f7Duda(){ try{
      var L = window.F7_FOTOS; if(L && !L._dd){ for(var i = L.length - 1; i >= 0; i--) if(!f7Pode(L[i])) L.splice(i, 1); L._dd = 1; }
      var NT = window.NOITE_FOTO_TEMA; if(NT && !NT._dd){ window.NOITE_FOTO_TEMA = function(){ var f = NT.apply(this, arguments); return f && f7Pode(f) ? f : null; }; window.NOITE_FOTO_TEMA._dd = 1; }
      var NF = window.NOITE_FOTOS_NOITE; if(NF && NF.filter && !NF._dd){ var k = NF.filter(f7Pode); k._dd = 1; window.NOITE_FOTOS_NOITE = k; }
    }catch(e){} }
  f7Duda();
  document.addEventListener("DOMContentLoaded", f7Duda);
  addEventListener("load", f7Duda);
  /* fotos criadas pelo código (new Image, canvas do "Meu momento") */
  try { var dS = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src");
    Object.defineProperty(HTMLImageElement.prototype, "src", { configurable:true, enumerable:dS.enumerable, get:dS.get,
      set:function(v){ dS.set.call(this, fotoTroca(String(v))); } }); } catch(e){}
  function fotoEl(el){
    if(el.nodeType !== 1) return;
    var a = el.getAttribute("src"); if(a && a.indexOf("fotos-canva/") >= 0){ var b = fotoTroca(a); if(b !== a){ if(el.tagName === "IMG"){ var vv = function(){ el.style.removeProperty("visibility"); el.removeEventListener("load", vv); el.removeEventListener("error", vv); };   /* 24/12 · Ester (Duda F1, Coringa rodadas 2 e 3): a foto da Yara, já carregada fora da tela, aparecia um instante antes da certa. Fica escondida até a certa carregar (igual à Luzia, 23/12) */
        el.style.setProperty("visibility", "hidden"); el.addEventListener("load", vv); el.addEventListener("error", vv); setTimeout(vv, 4000); } el.setAttribute("src", b); } }
    var sr = el.getAttribute("srcset"); if(sr && sr.indexOf("fotos-canva/") >= 0){ var c = fotoTroca(sr); if(c !== sr) el.setAttribute("srcset", c); }
    var st = el.getAttribute("style"); if(st && st.indexOf("fotos-canva/") >= 0){ var t = fotoTroca(st); if(t !== st) el.setAttribute("style", t); } }

  /* IA das Fases 6 e 7 (plano, ajuste 3): o app da Duda diz à IA a faixa dela ("30 a 44"). Só acrescenta esse campo no pedido;
     a IA continua ligada e o pedido é o mesmo. Enquanto o servidor não tiver a versão que entende "30 a 44" (pergunta 8: o Daniel
     troca uma vez, com passo a passo), o servidor ignora o campo e responde como sempre. */
  try{ var fetch0 = window.fetch; if(fetch0 && !fetch0._dd){ window.fetch = function(u, o){ try{
        var url = typeof u === "string" ? u : (u && u.url) || "";
        if(o && typeof o.body === "string" && /\/f[67](\?|$)/.test(url)){ var b = JSON.parse(o.body); if(b && typeof b === "object" && !b.faixa){ b.faixa = "30 a 44"; if(/\/f7(\?|$)/.test(url)) ddHumorNoPedido(b); o = Object.assign({}, o, { body: JSON.stringify(b) }); } }
        /* 21/12 · plano-duda-1512 (etapa1_textos_ia): a dúvida da Brisa (planta.js) pede "adultos de 45+"; no app da Duda vira 30 a 44.
           Hoje essa IA da dúvida está desligada no app (IA_DUVIDA.usar = false); isto só vale se um dia for ligada. */
        if(o && typeof o.body === "string" && /\/pergunta(\?|$)/.test(url) && /45\+/.test(o.body)) o = Object.assign({}, o, { body: o.body.replace(/adultos de 45\+/g, "mulheres de 30 a 44 anos") });
      }catch(e){} return fetch0.call(window, u, o); }; window.fetch._dd = 1; } }catch(e){}

  /* F1 · opções dos sentidos: saem as que eram só da Yara (foto antiga da família, passarinhos de manhã); a risada de criança fica,
     porque a Duda é mãe. Só entram opções que o app já tem. */
  var F1_DUDA = {
    visao: ["Pôr do sol na praia","Céu estrelado","Cidade iluminada à noite","Mar azul","Cachoeira","Arco-íris","Montanha com neblina","Flores coloridas"],
    audicao: ["Barulho do mar","Risada de criança","Roda de samba","Violão","Fogos de Ano Novo","Chuva no telhado","Vento nas folhas","Silêncio da madrugada"],
    olfato: ["Café passando","Bolo no forno","Roupa limpa","Terra molhada","Grama cortada","Maresia","Perfume de quem você ama","Rosas","Pão quentinho","Pipoca"] };
  try{ if(typeof F1_VISIVEIS === "object") Object.keys(F1_DUDA).forEach(function(k){
    var s = (typeof SENT !== "undefined") && SENT.find(function(x){ return x.id === k; }), ok = F1_DUDA[k].filter(function(n){ return s && s.o && s.o.indexOf(n) >= 0; });
    if(ok.length >= 6) F1_VISIVEIS[k] = ok; }); }catch(e){}
  /* F4 · situações que são só da Yara (hidroginástica, fotos antigas de família, comida de vó) contam como recusadas, só no app dela.
     Feira, café da tarde, plantas, loja e cantinho da casa ficam: fazem parte da vida de quem tem 30 a 44. */
  var F4_FORA = ["faz hidroginástica","fazer hidroginástica","vê fotos antigas de família","come comida de vó"];
  function f4Fora(){ try{ var F = window.FICHA; if(!F || !F.recusouTexto || F.recusouTexto._dd) return; var r0 = F.recusouTexto;
      F.recusouTexto = function(t){ return F4_FORA.indexOf(String(t || "").trim()) >= 0 || r0.apply(this, arguments); }; F.recusouTexto._dd = 1; }catch(e){} }
  f4Fora();
  /* Coringas · igual à Luzia: "Céu de estrelas" não entra como foto do silêncio (voltava nas 4 rodadas) */
  function crgDuda(){ try{ var F = window.CORINGAS && window.CORINGAS.fotos; if(!F || !F["16"]) return;
      F["16"].h = F["16"].h.filter(function(h){ return h !== "silencio"; }); }catch(e){} }
  crgDuda(); document.addEventListener("DOMContentLoaded", crgDuda);
  /* Rita (16/12 12h12) · o vento da Luzia no volume certo (-18 LUFS) vale para a Duda também */
  try{ if(typeof SONS_ARQ !== "undefined" && SONS_ARQ.vento === "vento.mp3") SONS_ARQ.vento = "vento-18.mp3"; }catch(e){}
  /* Coringas · as fotos com tema só da Yara (neta, crochê, livro e chá, rede, horta...) ficam por último, como na Luzia */
  var CRG_FORA = ["10","14","37","06","32","08","30","03","11","23","25","02","38","27"];
  try{ var kf = "7e_coringa_fotos_usadas", mf = JSON.parse(localStorage.getItem(kf) || "{}") || {}, mudou = false;
    CRG_FORA.forEach(function(id){ if(mf[id] == null){ mf[id] = 0; mudou = true; } }); if(mudou) localStorage.setItem(kf, JSON.stringify(mf)); }catch(e){}
  /* F6 · o baú sem o novelo de lã (coisa da Yara). A receita e a planta ficam: cabem na vida dela. */
  function bauDuda(){ try{ var B = window.F6_NOVA && window.F6_NOVA.bau; if(!B || B._dd) return;
      for(var i = B.length - 1; i >= 0; i--) if(B[i].id === "novelo") B.splice(i, 1); B._dd = 1; }catch(e){} }
  bauDuda();
  document.addEventListener("DOMContentLoaded", function(){ f4Fora(); bauDuda(); });
  addEventListener("load", function(){ f4Fora(); bauDuda(); });

  /* ---------- VISUAL · linha "Cafuné de dia" (decisão do Daniel, 14/12 16h43; plano, etapa2_identidade) ----------
     Creme #FBF4EA no fundo, café #2B1D16 na letra, terracota #B8512A só no botão, sálvia #8FA98B nos detalhes,
     letras Fraunces (títulos) e DM Sans (texto). O app desenha tudo em azul-noite e dourado; aqui cada regra de cor ganha
     uma cópia só para a Duda: azul-noite de fundo vira creme, letra clara vira café, dourado de fundo vira terracota (com letra
     branca), dourado de letra ou borda vira terracota. O app da Yara e o da Luzia não carregam este arquivo. */
  var DD_PRE = "html.amb-duda:not(#dd0):not(#dd1)";
  var CREME = [251,244,234], CARTAO = [255,252,247], CARTAO2 = [243,231,214], CAFE = [43,29,22], CAFE2 = [107,90,78], TERRA = [184,81,42], SALVIA = [143,169,139];
  function ehFundo(prop){ return /^background/.test(prop); }
  function ddCor(v, prop){
    var letra = prop === "color" || prop === "fill" || prop === "caret-color" || /decoration/.test(prop);
    var fundo = ehFundo(prop);
    return v.replace(/rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\s*\)/g, function(m, r, g, b, a){
      r = +r; g = +g; b = +b; var al = a == null ? 1 : +a, out = null;
      var ouro = r >= 200 && g >= 150 && g <= 230 && b <= 140 && r - b > 110;           /* dourado (#f5c542, #ffe082, #dca52a...) */
      var noite = r <= 60 && g <= 75 && b >= 35 && b <= 130 && b - r >= 20;             /* azul-noite (#0a1128, #111b3d, #203064, #1b2457...) */
      var claro = r >= 200 && g >= 200 && b >= 180 && !ouro;                              /* creme e branco (#f4ecdc, #fff...) */
      var azulado = r >= 120 && r < 200 && g >= 130 && b >= 170 && b - r >= 25;          /* azul suave das letras de apoio (#a9b3d1) */
      var verde = r >= 60 && r <= 130 && g >= 180 && b >= 100 && b <= 170;                /* verde claro de destaque (#5ccf8a): no creme vira verde escuro (17/12) */
      if(ouro) out = TERRA;
      else if(verde && letra) out = [62, 122, 82];
      else if(noite) out = letra ? CAFE : (fundo ? (b > 55 ? CARTAO2 : CREME) : CAFE);
      else if(claro) out = fundo ? CARTAO : (letra ? CAFE : CAFE2);
      else if(azulado) out = letra ? CAFE2 : (fundo ? CARTAO2 : SALVIA);
      if(!out) return m;
      return al >= 1 ? "rgb(" + out.join(", ") + ")" : "rgba(" + out.join(", ") + ", " + al + ")"; });
  }
  function ddOuroFundo(st){ var v = st.getPropertyValue("background-color") + " " + st.getPropertyValue("background-image") + " " + st.getPropertyValue("background");
    var m, re = /rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\s*\)/g; while((m = re.exec(v))){ var r = +m[1], g = +m[2], b = +m[3], al = m[4] == null ? 1 : +m[4];
      if(al >= .6 && r >= 200 && g >= 150 && g <= 230 && b <= 140 && r - b > 110) return true; } return false; }
  /* fundo escuro que NÃO é azul-noite (preto do selo da Google Play, vídeo, foto escurecida): a letra clara em cima dele fica como está */
  function ddFundoEscuro(st){ var v = st.getPropertyValue("background-color") + " " + st.getPropertyValue("background-image") + " " + st.getPropertyValue("background");
    var m, re = /rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\s*\)/g; while((m = re.exec(hexRgb(v)))){ var r = +m[1], g = +m[2], b = +m[3], al = m[4] == null ? 1 : +m[4];
      var noite = r <= 60 && g <= 75 && b >= 35 && b <= 130 && b - r >= 20; if(al >= .5 && !noite && r + g + b < 120) return true; } return false; }
  function ddSel(sel){ return sel.split(/,(?![^(]*\))/).map(function(x){ x = x.trim(); if(!x) return x;
      if(/^html(?=[.:#\[\s]|$)/.test(x)) return x.replace(/^html/, DD_PRE);
      if(/^:root/.test(x)) return x.replace(/^:root/, DD_PRE);
      return DD_PRE + " " + x; }).join(","); }
  var PROPS = /^(color|background-color|background-image|border-(top|right|bottom|left)-color|box-shadow|text-shadow|outline-color|fill|stroke|caret-color|text-decoration-color)$/;
  function ddDecl(st, d){ var escuro = ddFundoEscuro(st);
    for(var k = 0; k < st.length; k++){ var pr = st[k]; var v = st.getPropertyValue(pr), imp = st.getPropertyPriority(pr) ? "!important" : "";
      if(pr.indexOf("--") === 0) continue;
      if(v && v.indexOf("var(") >= 0 && PROPS.test(pr)) v = semVar(v);
      if(pr === "font-family" && v){ var f0 = v.split(",")[0], f = /fraunces|georgia|serif$/i.test(f0) && !/sans/i.test(f0) ? 'Fraunces,Georgia,serif' : (/mono/i.test(v) ? null : '"DM Sans",system-ui,sans-serif'); if(f) d.push("font-family:" + f + imp); continue; }
      if(!v || !PROPS.test(pr)) continue;
      if(escuro && !/^background/.test(pr)) continue;
      d.push(pr + ":" + ddCor(v, pr) + imp); }
    if(escuro && !st.getPropertyValue("color")) d.push("color:#FFF8EE" + (st.getPropertyPriority("background") || st.getPropertyPriority("background-color") ? "!important" : ""));   /* legenda escura em cima da foto: letra clara */
    if(ddOuroFundo(st)) d.push("color:#fff" + (st.getPropertyPriority("background") || st.getPropertyPriority("background-color") ? "!important" : "")); }
  /* cor que vem de variável (var(--creme)): pega o valor de :root para saber se é letra clara, fundo escuro etc. */
  function semVar(v){ var cs = null; try{ cs = getComputedStyle(document.documentElement); }catch(e){}
    return hexRgb(String(v).replace(/var\(\s*(--[\w-]+)\s*(?:,\s*([^()]*(?:\([^()]*\))?[^()]*))?\)/g, function(m, n, alt){ var x = cs && cs.getPropertyValue(n).trim(); return x || (alt || "").trim() || m; })); }
  function hexRgb(v){ return String(v).replace(/#([0-9a-f]{3}|[0-9a-f]{6})\b/gi, function(m, h){ if(h.length === 3) h = h.replace(/./g, "$&$&");
      return "rgb(" + parseInt(h.slice(0,2),16) + ", " + parseInt(h.slice(2,4),16) + ", " + parseInt(h.slice(4,6),16) + ")"; }); }
  var ddVistas = typeof WeakSet === "function" ? new WeakSet() : null;
  function ddRegras(lista, out){
    for(var i = 0; i < lista.length; i++){ var r = lista[i];
      if(r.cssRules && !r.selectorText){ if(r.media){ var dentro = []; ddRegras(r.cssRules, dentro); if(dentro.length) out.push("@media " + r.media.mediaText + "{" + dentro.join("") + "}"); } continue; }
      if(!r.style || !r.selectorText) continue; var d = []; ddDecl(r.style, d);
      if(d.length) out.push(ddSel(r.selectorText) + "{" + d.join(";") + "}"); } }
  function ddCores(){ try{
      var el = document.getElementById("ddcores"), novas = [];
      for(var i = 0; i < document.styleSheets.length; i++){ var sh = document.styleSheets[i], no = sh.ownerNode;
        if(no && (no.id === "ddcores" || /duda\/duda\.css/.test(no.href || ""))) continue;
        if(ddVistas && ddVistas.has(sh)) continue; var rs; try{ rs = sh.cssRules; }catch(e){ continue; }
        if(ddVistas) ddVistas.add(sh); ddRegras(rs, novas); }
      if(!novas.length) return;
      if(!el){ el = document.createElement("style"); el.id = "ddcores"; }
      el.textContent += novas.join("\n"); document.head.appendChild(el);
    }catch(e){} }
  /* as cores escritas direto no elemento (style="color:#f4ecdc"), que as folhas de estilo não alcançam */
  function ddInline(el){ if(!el || el.nodeType !== 1 || el.hasAttribute("data-dd-contraste")) return; var s = el.getAttribute("style");   /* 22/12 (N): o texto que o contraste já acertou não é trocado de novo */
    if(!s || s === el._ddst) return;
    if(!/rgba?\(|#[0-9a-f]{3}/i.test(s)){ el._ddst = s; return; }
    var st = el.style, mud = false, d = [];
    var escuro = ddFundoEscuro(st); for(var k = 0; k < st.length; k++){ var pr = st[k]; if(!PROPS.test(pr)) continue; if(escuro && !/^background/.test(pr)) continue; if(pr.indexOf("--") === 0) continue; var v = st.getPropertyValue(pr), n = ddCor(semVar(v), pr);
      if(n !== v) d.push([pr, n, st.getPropertyPriority(pr)]); }
    var ouro = ddOuroFundo(st); if(escuro && !st.getPropertyValue("color")){ st.setProperty("color", "#FFF8EE"); }
    d.forEach(function(x){ st.setProperty(x[0], x[1], x[2]); mud = true; });
    if(ouro && !/color\s*:\s*(#fff|rgb\(255, 255, 255\)|white)/i.test(el.getAttribute("style"))){ st.setProperty("color", "#fff"); mud = true; }
    el._ddst = el.getAttribute("style"); }
  function ddInlineTudo(no){ if(!no || no.nodeType !== 1) return; ddInline(no); var l = no.querySelectorAll("[style]"); for(var i = 0; i < l.length; i++) ddInline(l[i]); }
  function letrasPorUltimo(){ try{ var k = document.querySelector('link[href*="duda/duda.css"]'); if(k) document.head.appendChild(k); }catch(e){} }
  var ddT = 0; function ddDepois(){ clearTimeout(ddT); ddT = setTimeout(function(){ ddCores(); letrasPorUltimo(); }, 60); }
  try{ new MutationObserver(function(ms){ for(var i = 0; i < ms.length; i++) for(var j = 0; j < ms[i].addedNodes.length; j++){ var nd = ms[i].addedNodes[j]; if(nd.id !== "ddcores" && (nd.nodeName === "STYLE" || (nd.nodeName === "LINK" && !/duda\/duda\.css/.test(nd.href || "")))){ ddDepois(); return; } } }).observe(document.head, { childList:true }); }catch(e){}
  if(document.readyState !== "loading") ddDepois(); else document.addEventListener("DOMContentLoaded", ddDepois);
  addEventListener("load", function(){ ddDepois(); setTimeout(ddDepois, 2500); });

  /* 15/12 · F4 travava em "Preparando…" (Samuel e Vicente, situação da praia): a opção "Entrar no mar e furar as ondas" começa
     com "Entrar", e a regra do "todo toque responde" achava que era um botão de seguir; depois de 0,7 s trocava o texto do
     cartão por "Preparando…" e a marca de 1ª/2ª se perdia. Aqui: tocar numa OPÇÃO (de qualquer fase ou Coringa) já é a resposta. */
  document.addEventListener("click", function(ev){ var b = ev.target && ev.target.closest && ev.target.closest(".rg-op, .rg-mot, .crg-ft, .crg-op, .rg-ops button, [data-m], [data-k]");
    if(b && b.dataset && !/^(seguir|continuar|começar|comecar|vamos|pronto|próxim|proxim)\b/i.test((b.innerText || "").trim())) b.dataset.roRespondeu = "1"; }, true);

  /* ---------- 15/12 · CORREÇÕES QUE VIERAM DA LUZIA (parte 4): deslizes de tela e de texto (fichas de 14/12) ---------- */
  /* frase igual repetida na mesma tela ("Sua régua está montada", "Pronto! Você terminou os testes", o texto do fim da F3):
     fica só a primeira. E botão de passar de fase repetido ("Começar a Fase 2", "Seguir para a Fase 5"): fica só um.
     A tela que está saindo (.cena.sai) não conta; se a primeira sumir, a escondida volta. */
  function lzVisivel(e){ if(!e || e.hidden) return false; var r = e.getBoundingClientRect(); if(!r.width || !r.height) return false; var c = getComputedStyle(e); return c.display !== "none" && c.visibility !== "hidden"; }
  function lzTxt(e){ return (e.innerText || e.textContent || "").replace(/\s+/g, " ").trim(); }
  function lzRepetidos(){
    var l = [].filter.call(document.querySelectorAll("#palco h2, #palco h3, #palco p"), function(el){ return !el.closest(".sai, button") && lzTxt(el).length >= 15; }), vistos = {};
    l.forEach(function(el){ var t = lzTxt(el);
      if(el.dataset.lzRep){ var outro = l.some(function(x){ return x !== el && !x.dataset.lzRep && lzTxt(x) === t && lzVisivel(x); }); if(!outro){ el.hidden = false; delete el.dataset.lzRep; } return; }
      if(!lzVisivel(el)) return;
      if(vistos[t]){ el.hidden = true; el.dataset.lzRep = "1"; } else vistos[t] = el; });
    var bs = [].filter.call(document.querySelectorAll("button, .btn"), function(b){ return /^(Começar a Fase \d|Seguir para a Fase \d)/.test(lzTxt(b)) && !b.closest(".sai") && (lzVisivel(b) || b.dataset.lzRep); }), por = {};
    bs.forEach(function(b){ var t = lzTxt(b); (por[t] = por[t] || []).push(b); });
    Object.keys(por).forEach(function(t){ var g = por[t];
      if(g.length < 2){ g.forEach(function(b){ if(b.dataset.lzRep){ b.style.removeProperty("display"); delete b.dataset.lzRep; } }); return; }
      for(var k = 0; k < g.length - 1; k++) if(!g[k].dataset.lzRep){ g[k].style.setProperty("display", "none"); g[k].dataset.lzRep = "1"; } });
    /* 15/12 · F1: no fim da fase, "Começar a Fase 2" aparecia duas vezes seguidas (no resumo e depois do aviso). No resumo o botão vira "Seguir"; o "Começar a Fase 2" fica só no último passo */
    if(/você concluiu a Fase 1\b/i.test(lzTxt(document.getElementById("palco") || document.body))){ [].forEach.call(document.querySelectorAll("#palco button, #palco .btn"), function(b){ if(/^Começar a Fase \d$/.test(lzTxt(b)) && !b.dataset.lzSeg){ b.dataset.lzSeg = "1"; b.textContent = "Seguir"; } }); }
    /* F2 · tempo: "Você achou 5. Foram 5. Pareceu mais?" quando ela acertou: a pergunta só fica se os números forem diferentes */
    var rv = document.querySelectorAll("#palco p.revela2"); for(var j = 0; j < rv.length; j++){ var b2 = rv[j].querySelectorAll("b");
      if(b2.length >= 2 && parseInt(b2[0].textContent, 10) === parseInt(b2[1].textContent, 10)){ var w = document.createTreeWalker(rv[j], NodeFilter.SHOW_TEXT), n;
        while((n = w.nextNode())) if(n.nodeValue.indexOf("Pareceu mais?") >= 0) n.nodeValue = n.nodeValue.replace(/\s*Pareceu mais\? É que você estava inteira aqui\./, ""); } }
  }
  /* 15/12 10h (Daniel, Vera e Rita) · tela "Esta é a sua plantinha": a voz da Brisa (brisa-001.mp3) fala o texto da Yara.
     Na Duda (como na Luzia) o botão "Ouvir" sai (antes de tocar sozinho) e o texto novo fica aberto, até haver gravação com ele */
  function lzPlanta(){ var v = document.getElementById("plganhouvoz"); if(!v) return; v.remove();
    var l = document.getElementById("plganhouler"); if(l) l.remove(); var p = document.getElementById("plganhoutxt"); if(p) p.hidden = false; }
  /* 15/12 10h (Vera) · F2: "Pareceu mais?" seguido de "Você acertou em cheio": quando ela acertou, a pergunta sai */
  function lzAcertou(){ var rv = document.querySelectorAll("#palco p.revela2"); for(var j = 0; j < rv.length; j++){ var ps = rv[j].nextElementSibling;
      if(!ps || !/acertou em cheio/i.test(ps.textContent || "")) continue; var w = document.createTreeWalker(rv[j], NodeFilter.SHOW_TEXT), n;
      while((n = w.nextNode())) if(n.nodeValue.indexOf("Pareceu mais?") >= 0) n.nodeValue = n.nodeValue.replace(/\s*Pareceu mais\? É que você estava inteira aqui\./, ""); } }
  /* 15/12 13h (Vera) · fim da F3: "Sua régua está montada." vinha em duas telas seguidas. Na tela do resumo da Brisa ela sai */
  function lzRegua3(){ if(!document.querySelector('#palco .rsm[data-fase="3"]')) return;
    [].forEach.call(document.querySelectorAll("#palco h2"), function(h){ if(/^Sua régua está montada\.?$/.test((h.textContent || "").trim())) h.style.display = "none"; }); }
  /* ===== 17/12 · Sala Duda (teste de Ester, Vera e Rita, BLOCO 3), puxada para esta conta ===== */
  /* (1) F7: a resposta do "Como você está?" muda a carta. Cansada, Preocupada ou Triste = surpresas leves e curtas
     (no teste, "Cansada" trouxe cantar e mandar áudio). Duas travas, as duas só no app da Duda:
     a) o pedido à IA leva o humor com o aviso "hoje só coisas leves, curtas e paradas" (no campo que a IA já lê, "como acordou hoje");
     b) antes de guardar o dia, sai o que pede esforço ou exposição (cantar, dançar, gravar, mandar áudio, ligar, sair, arrumar)
        e cada surpresa fica com no máximo 2 frases. A certeza (a nº 1) fica sempre. */
  var DD_PESADO = /^(Cansada|Preocupada|Triste)/;
  var DD_ESFORCO = /(cant[ae]|cantar|cantando|dan[cç][ae]|dan[cç]ar|grav[ae]|gravar|[áa]udio|lig(ue|ar) para|v[íi]deo-?chamada|sai[ar]? de casa|caminh(e|ar|ada)|corr(a|er|ida)|arrum(e|ar)|faxina|cozinh(e|ar)|convid(e|ar)|visit(e|ar)|festa|academia|exerc[íi]cio)/i;
  function ddHumorHoje(){ try{ var h = JSON.parse(localStorage.getItem("dd_humor") || "null"); return h && h.dia === new Date().toDateString() ? h.p : ""; }catch(e){ return ""; } }
  document.addEventListener("click", function(e){ var b = e.target && e.target.closest && e.target.closest("#f7epal button"); if(!b) return;
    try{ localStorage.setItem("dd_humor", JSON.stringify({ p:b.getAttribute("data-p") || "", dia:new Date().toDateString() })); }catch(x){} }, true);
  function ddHumorNoPedido(b){ var p = String(b.como_acordou || "") || ddHumorHoje(); if(!DD_PESADO.test(p)) return;
    b.como_acordou = (p.split(",")[0] + " · hoje só surpresas leves, curtas e paradas").slice(0, 80); }
  function ddDuasFrases(t){ var m = String(t || "").match(/[^.!?…]+[.!?…]+/g); return m && m.length > 2 ? m.slice(0, 2).join("").trim() : t; }
  window.F7_ANTES_DE_GUARDAR = function(rei){ if(!DD_PESADO.test(ddHumorHoje())) return; var L = (rei && rei.sugestoes) || []; if(!L.length) return;
    var fica = L.filter(function(g, i){ return i === 0 || g.certeza || g.tipo === "certeza" || !DD_ESFORCO.test(g.texto || ""); });
    if(fica.length) rei.sugestoes = fica;
    rei.sugestoes.forEach(function(g){ if(g.texto) g.texto = ddDuasFrases(g.texto); }); rei.ddLeve = true; };
  /* (3) mapa da Fase 3: o círculo da plantinha ("Folhas novas · toque para ver") aparecia vazio. No app da Duda ele mostra
     sempre a foto da plantinha da etapa (a mesma foto, sem pessoa), em fundo azul-noite, mesmo se a foto falhar ou virar desenho em traço */
  var DD_PLANTA = ["plantinha-1-broto","plantinha-2-muda","plantinha-3-folhas","plantinha-4-botao-fechado"];
  function ddPlanta(){ var bs = document.querySelectorAll("#palco .rg-planta"); for(var i = 0; i < bs.length; i++){ var b = bs[i];
      var f = +((/(?:^|\s)f([1-4])(?:\s|$)/.exec(b.className) || [])[1] || 1), certo = (window.RG_CANVA || "") + DD_PLANTA[f - 1] + ".jpg";
      var im = b.querySelector("img"); if(!im){ im = document.createElement("img"); im.alt = ""; b.insertBefore(im, b.firstChild); var ph = b.querySelector(".ph-canva"); if(ph) ph.remove(); }
      var src = im.getAttribute("src") || ""; if(src.indexOf(DD_PLANTA[f - 1]) < 0){ im.setAttribute("src", certo); im.removeAttribute("data-semfoto"); } } }
  /* (4) barra da prévia: "Atualizado 11/12 · Noite que acende" estava velha. No app da Duda ela mostra a data do último envio do app */
  function ddSelo(){ var el = document.getElementById("seloPrev"); if(!el) return;
    var d = new Date(document.lastModified), ok = !isNaN(d) && d.getFullYear() >= 2026, z = function(v){ return (v < 10 ? "0" : "") + v; };
    var t = "Atualizado " + (ok ? z(d.getDate()) + "/" + z(d.getMonth() + 1) : "17/12") + " · app da Duda"; if(el.textContent !== t) el.textContent = t; }
  /* 18/12 · tarjinha do Daniel ("deixa sempre uma tarjinha para a gente saber o que é provisório"): enquanto houver foto grátis do Pexels no app da Duda,
     aparece no canto de cima "Fotos trocar". Não pega toque (o dedo passa por ela). Some sozinha quando a lista DUDA_PEXELS ficar vazia. */
  /* 21/12 (Ester, erro 1 da Duda; pedido do Daniel em 19/12): a tarja não aparece mais no app no ar, só no link da prévia */
  function ddTarja(){ if(!(typeof PREVIA_SITE !== "undefined" && PREVIA_SITE)){ var v = document.getElementById("ddTarja"); if(v) v.remove(); return; }
    if(!Object.keys(PEXELS).length || document.getElementById("ddTarja") || !document.body) return;
    var t = document.createElement("div"); t.id = "ddTarja"; t.setAttribute("aria-hidden", "true"); t.textContent = "\uD83C\uDFF7\uFE0F Fotos trocar";
    t.style.cssText = "position:fixed;top:8px;right:8px;z-index:2147483000;pointer-events:none;background:#F5C542;color:#0A1128;font:700 18px/1.2 'Nunito Sans',sans-serif;padding:6px 12px;border-radius:999px;box-shadow:0 2px 8px rgba(0,0,0,.35);opacity:.92";
    document.body.appendChild(t); }
  /* 21/12 (Ester, erro 4 da Duda; Daniel 14h05) · o caminho antigo ("Fase 3 · Me conta mais?", "Por trás das perguntas", "Fase 4 · Pense no seu 10",
     "Fase 5 · Para agora", "Fase 6 · Hall da Fama") apareceu depois do atalho de teste. Só o desenho antigo chama essas telas; a jornada nova não usa nenhuma.
     Na Duda elas ficam fechadas: se algo tentar abrir uma delas, ela volta para a fase de agora da jornada nova */
  (function(){ var VELHAS = ["f3Tela","f3Intro","f3PorTras","f4Pense","f5Q1","f6Hall"], indo = 0;
    function volta(){ var t = Date.now(); if(t - indo < 1500) return; indo = t; try{ localStorage.setItem("7e_fase3_ativa", "1"); }catch(e){}
      if(typeof window.jfSegue === "function") return window.jfSegue(); }
    VELHAS.forEach(function(nm){ try{ if(typeof window[nm] === "function") window[nm] = volta; }catch(e){} }); })();
  /* 21/12 (Ester, erro 3 da Duda; Daniel 14h05) · F7: o cartão dizia "Campinas não tem mar" com uma foto de mar
     (a foto é escolhida pelas palavras da frase, e "mar" estava nela). Quando a frase diz que NÃO tem mar, a foto de mar sai */
  var DD_SEM_MAR = /n[ãa]o\s+(tem|h[áa])\s+(mar|praia)|longe\s+d[oa]\s+(mar|praia)|sem\s+(mar|praia)/i;
  function ddF7Mar(){ var cs = document.querySelectorAll(".f7c"); for(var k = 0; k < cs.length; k++){ var fr = cs[k].querySelector(".f7c-frase"), im = cs[k].querySelector(".f7c-foto img");
      if(!fr || !im || !DD_SEM_MAR.test(fr.textContent || "")) continue; var src = im.getAttribute("src") || "";
      if(/olhar-flores-coloridas/.test(src)) continue;
      if(/estrela|\bnoite|\blua\b|luar|escuro|apag(a|ar|ue)\s+as\s+luzes|luzes\s+apagadas/i.test(fr.textContent || "") || /estrela|noite/.test(src)) continue;   /* 24/12 · Ester (Duda F7, 1ª surpresa): estrelas no céu de Fortaleza viravam flores de dia. Frase de noite fica com a foto de noite */   /* a foto pode já ter virado foto do Pexels (sem nome): quando a frase diz "não tem mar", troca sempre */
      im.setAttribute("src", (typeof NO_SITE !== "undefined" && NO_SITE ? "/app/" : "") + "fotos-canva/olhar-flores-coloridas.png"); im.setAttribute("data-como", "sem mar (Duda)"); } }
  /* 22/12 · Sala 33 (Duda 2.1): a lista de anos abria em 1975, fora da faixa dela (1982 a 1996). Ela abre rolada até 1989; nenhum ano fica marcado */
  function ddAnos(){ var box = document.getElementById("nanos"); if(!box || box.dataset.dd || box.querySelector(".on")) return;
    var alvo = box.querySelector('[data-a="1989"]'); if(!alvo) return; box.dataset.dd = "1";
    requestAnimationFrame(function(){ box.scrollTop = alvo.offsetTop - box.offsetTop - box.clientHeight / 2 + alvo.offsetHeight / 2; }); }
  /* 22/12 · Sala 33 (Duda 4.4): "Crochê sem pressa" (foto 14) sai do Coringa da Duda, como a Luzia fez com as cenas da Yara */
  function ddCrg(){ try{ var F = window.CORINGAS && window.CORINGAS.fotos, C = window.CORINGAS && window.CORINGAS.cenaC4;
      ["14"].forEach(function(id){ if(F && F[id]) F[id].h = []; if(C && C[id]) delete C[id]; }); }catch(e){} }
  ddCrg(); document.addEventListener("DOMContentLoaded", ddCrg);
  function extras(){ try{ ddAnos(); }catch(e){} try{ ddTarja(); }catch(e){} try{ ddF7Mar(); }catch(e){} try{ ddPlanta(); }catch(e){} try{ ddSelo(); }catch(e){} try{ lzPlanta(); }catch(e){} try{ lzAcertou(); }catch(e){} try{ lzRegua3(); }catch(e){} try{ lzRepetidos(); }catch(e){} try{ if(document.body) ddInlineTudo(document.getElementById("palco") || document.body); }catch(e){}
    var t = document.querySelector("#palco .infotit"); if(t && t.nextElementSibling && !t.nextElementSibling.classList.contains("dd-manda")){
    var p = document.createElement("p"); p.className = "dd-manda"; p.textContent = "Salva e manda pra quem te conhece."; t.parentNode.insertBefore(p, t.nextSibling); }
    /* Bento parte B (14/12, Luzia): na F3 "coloque na régua", a pergunta vem em cima e a foto grande logo abaixo */
    var f = document.querySelector("#palco .rg-colfoto:not(.rg-f4curta)");
    if(f && f.nextElementSibling && f.nextElementSibling.classList.contains("rg-sit")){ f.parentNode.insertBefore(f.nextElementSibling, f); f.classList.add("dd-grande"); } }
  function fotos(no){ if(no.nodeType !== 1) return; fotoEl(no);
    var l = no.querySelectorAll("img[src*='fotos-canva/'],img[srcset*='fotos-canva/'],source[srcset*='fotos-canva/'],[style*='fotos-canva/']"); for(var i = 0; i < l.length; i++) fotoEl(l[i]); }

  TROCAS.sort(function(a, b){ return b[0].length - a[0].length; });   /* a frase mais longa primeiro */
  function troca(t){ if(!t || t.length < 4) return t; var s = t;
    for(var i = 0; i < TROCAS.length; i++){ if(s.indexOf(TROCAS[i][0]) >= 0) s = s.split(TROCAS[i][0]).join(TROCAS[i][1]); }
    return s; }
  var PULA = { SCRIPT:1, STYLE:1, TEXTAREA:1, INPUT:1, NOSCRIPT:1 };
  function passa(no){
    if(no.nodeType === 3){ var v = no.nodeValue; if(v === no._dd) return; var n = troca(v); no._dd = n; if(n !== v) no.nodeValue = n; return; }   /* _dd: já trocado (não troca duas vezes) */
    if(no.nodeType !== 1 || PULA[no.nodeName]) return;
    for(var f = no.firstChild; f; f = f.nextSibling) passa(f); }
  window.DUDA_TROCA = troca;
  function liga(){
    passa(document.body); fotos(document.body); ddInlineTudo(document.body);
    new MutationObserver(function(ms){ ms.forEach(function(m){
      if(m.type === "characterData") passa(m.target);
      else if(m.type === "attributes"){ fotoEl(m.target); ddInline(m.target); }
      else for(var i = 0; i < m.addedNodes.length; i++){ passa(m.addedNodes[i]); fotos(m.addedNodes[i]); ddInlineTudo(m.addedNodes[i]); } }); try{ extras(); }catch(e){} })
      .observe(document.body, { childList:true, subtree:true, characterData:true, attributes:true, attributeFilter:["src","srcset","style"] }); }
  if(document.body) liga(); else document.addEventListener("DOMContentLoaded", liga);
})();


/* 22/12 · Sala 33 · 6 testadores (item N, só no app da Duda): textos quase invisíveis (contraste 1,1 a 1,3; meta 4,5).
   F2 "Texturas", "Nível 1", "Quase! Vamos ouvir de novo", "Você jogou do seu jeito", "Acertou até o último!", "Meu momento"; F3 "Nenhuma combina?" e "0-1";
   F7 "Ouvir de novo", "Tem mais uma esperando", "Surpresa dourada", "Ver de novo a carta de hoje", "Olha o que eu já sei de você".
   Em vez de caçar tela por tela, o app mede: todo texto da tela com contraste abaixo de 4,5 contra o fundo de verdade dele
   ganha a cor escura da Duda (fundo claro) ou o creme (fundo escuro). Não muda texto, tamanho nem lugar. */
(function(){
  if(window.AMBIENTE !== "duda" || window.DD_CONTRASTE) return; window.DD_CONTRASTE = 1;
  var ESCURO = "#2B1D16", CLARO = "#F4ECDC", tm = null;
  function cor(s){ var m = /rgba?\(([^)]+)\)/.exec(s || ""); if(!m) return null; var p = m[1].split(/[\s,\/]+/).filter(Boolean).map(parseFloat); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; }
  function lum(c){ var a = [c[0], c[1], c[2]].map(function(v){ v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]; }
  function contraste(a, b){ var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function mistura(cima, baixo){ var a = cima[3]; return [cima[0] * a + baixo[0] * (1 - a), cima[1] * a + baixo[1] * (1 - a), cima[2] * a + baixo[2] * (1 - a), 1]; }
  function fundo(el){ var pilha = [], x = el;
    while(x && x.nodeType === 1){ var cs = getComputedStyle(x);
      if(cs.backgroundImage && /gradient/.test(cs.backgroundImage)){ var L = (cs.backgroundImage.match(/rgba?\([^)]+\)/g) || []).map(cor).filter(Boolean);
        if(L.length){ var m = [0, 0, 0, 0]; L.forEach(function(c){ var al = c[3] == null ? 1 : c[3]; m[0] += c[0] * al; m[1] += c[1] * al; m[2] += c[2] * al; m[3] += al; });
          /* 22/12 17h · Ester (Duda F7): os pontinhos quase transparentes do cartão contavam como fundo escuro e a letra virava creme no branco. Agora a transparência entra na conta */
          var aM = m[3] / L.length; if(m[3] > 0){ var g = [m[0] / m[3], m[1] / m[3], m[2] / m[3], aM]; if(aM > 0.02) pilha.push(g); if(aM >= 0.98) break; } } }
      else if(cs.backgroundImage && /url\(/.test(cs.backgroundImage)) return null;   /* texto em cima de foto: não mexe */
      var b = cor(cs.backgroundColor); if(b && b[3] > 0.02){ pilha.push(b); if(b[3] >= 0.98) break; }
      x = x.parentElement; }
    var base = [255, 255, 255, 1]; for(var i = pilha.length - 1; i >= 0; i--) base = mistura(pilha[i], base); return base; }
  function confere(){ tm = null;
    var raiz = document.querySelectorAll("#palco, #crg, #rgmodal, #vipx, .rg-aviso"); 
    for(var r = 0; r < raiz.length; r++){ var L = raiz[r].querySelectorAll("*");
      for(var i = 0; i < L.length; i++){ var e = L[i];
        if(/^(IMG|SVG|PATH|VIDEO|INPUT|SELECT|TEXTAREA|BR|I)$/i.test(e.tagName)) continue;
        if(e.closest(".rg-b11, .f7c-ouvir")) continue;
        /* 23/12 · Vicente e Vera (Duda F1 retrato rápido, F2 "Meu momento"): letra em cima de foto media o fundo creme da página e ficava escura na faixa escura.
           Texto solto (absoluto) por cima de uma foto não é mexido: fica a cor clara do estilo */
        if(e.closest(".mosaico, .retrato")) continue;
        var pai = e.parentElement, cs9 = getComputedStyle(e); if(pai && cs9.position === "absolute" && /rgba\(0, 0, 0, 0\)|transparent/.test(cs9.backgroundColor) && pai.querySelector(":scope > img, :scope > picture")) continue;   /* 23/12 tarde · Vera (F2 Texturas): só texto SEM fundo próprio; nome em faixa escura volta a ser medido e fica claro */   /* 22/12 17h · Ester: a régua e o "Ouvir de novo" têm cor fixa no duda.css (medidos no meio da animação, ficavam creme no creme) */
        var temTexto = false; for(var k = 0; k < e.childNodes.length; k++){ var n = e.childNodes[k]; if(n.nodeType === 3 && n.nodeValue.trim().length > 0){ temTexto = true; break; } }
        if(!temTexto || !e.getClientRects().length) continue;
        var cs = getComputedStyle(e); if(cs.visibility === "hidden" || +cs.opacity < 0.2) continue;
        var c = cor(cs.color); if(!c) continue; var bg = fundo(e); if(!bg) continue;
        var txt = mistura(c, bg);
        if(contraste(txt, bg) >= 4.5) continue;
        var kE = contraste([43, 29, 22, 1], bg), kC = contraste([244, 236, 220, 1], bg), novo = kE >= kC ? ESCURO : CLARO;   /* a que mais aparece neste fundo (e confere de novo a cada mudança) */
        e.style.setProperty("color", novo, "important"); e.setAttribute("data-dd-contraste", "1"); } } }
  function agenda(){ if(!tm) tm = setTimeout(confere, 180); }
  function liga(){ new MutationObserver(agenda).observe(document.body, { childList:true, subtree:true, characterData:true, attributes:true, attributeFilter:["class"] }); agenda();
    document.addEventListener("transitionend", agenda, true); document.addEventListener("animationend", agenda, true); }   /* fundos que mudam devagar (transição) são conferidos de novo no fim */
  if(document.body) liga(); else document.addEventListener("DOMContentLoaded", liga);
})();
