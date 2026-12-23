/* 14/12 · APP DA LUZIA (ambiente 2, mulheres de 18 a 29) · Sala 33.
   Só carrega para quem entrou pelo link 7entidos.com.br/luzia (ou /app/?amb=luzia). O app da Yara não lê este arquivo.
   Tudo o que é só da Luzia mora aqui (textos, ajustes de tela) e em luzia.css.

   O QUE DEPENDE DO ESCOPO FINAL (conversa Henrique + Bento + Nizan) está nas TABELAS logo abaixo: é só trocar o texto
   da direita (ou apagar a linha) e subir. Fonte dos textos: Nizan, pendencias/nizan-olhar-luzia-1412 (14/12 12h43-13h13).
   Como funciona: o app desenha a tela igual ao da Yara e, só aqui, as frases da esquerda viram as da direita
   na tela (o que fica guardado nas respostas continua com o código de sempre, para a análise e a IA não mudarem). */
(function(){
  if(window.AMBIENTE !== "luzia") return;
  var raiz = document.documentElement;
  raiz.classList.add("amb-luzia");
  try{ document.title = "7entidos · app da Luzia"; }catch(e){}
  try{ if(localStorage.getItem("7e_publico") !== "luzia") localStorage.setItem("7e_publico", "luzia"); }catch(e){}

  /* ---------- TABELA 1 · frases trocadas na tela (hoje → app da Luzia) ---------- */
  var TROCAS = [
    /* 15/12 13h (Vera) · F7 à noite: "Obrigada por me contar do seu dia" aparecia sem ela ter contado nada */
    ["Obrigada por me contar do seu dia.", "Chegou a noite. Que bom te ver aqui."],
    /* 16/12 20h30 (Daniel, escolha f) · F1, tela da plantinha: "Esta é a sua plantinha!" (título) e "Essa é a sua plantinha." (Brisa) juntas. Fica só o título */
    ["Vamos plantar? Esta é a sua plantinha.", "Vamos plantar?"],
    ["Vamos plantar? Essa é a sua plantinha.", "Vamos plantar?"],
    ["Vamos plantar juntas(os)? Esta é a sua plantinha.", "Vamos plantar juntas?"],
    /* Entrada e F0 */
    ["Comece agora: são só poucos minutos.", "Leva uns 7 minutos. Dá pra fazer no ônibus."],
    ["Seus 7 sentidos estão esperando por você.", "Descubra o que te faz bem e ganhe um retrato seu."],
    ["Agora você vai ganhar a sua plantinha do crescimento.", "Aqui você ganha uma plantinha que cresce com você."],
    ["O 7entidos nunca pede senha, dinheiro nem dados do banco.", "O 7entidos nunca pede senha nem dados do banco."],
    /* F1 */
    ["Fotos antigas de família", "Fotos de um dia bom no celular"],
    ["Vejo novela ou série", "Vejo série ou vídeo no celular"],
    ["Vou à igreja", "Vou à igreja ou a um grupo"],
    ["De manhã cedo, antes da casa acordar", "De manhã cedo"],
    ["O que tem gosto de lembrança mexe com você.", "O que traz memória boa mexe com você."],
    /* F2 */
    ["Uma estante de livros antigos", "Uma livraria ou um sebo"],
    /* 17/12 · Sala da Luzia, item 4 (Vicente): o fim do "Qual som é mais fino" dizia "Chegou até o último." junto com "Nível 2" */
    ["Chegou até o último.", "Você chegou ao fim do jogo."],
    /* 17/12 · Sala da Luzia, item 8: a Fase 4 se chama "Motivos" no topo e aparecia "Seus porquês" na tela */
    ["Seus porquês", "Seus motivos"],
    /* F3 · a régua */
    ["Tomar um café com a vizinha", "Tomar um café com uma amiga"],
    ["Sentar na praça e olhar o movimento", "Sentar num café e ver o movimento"],
    ["Escolher a roupa do dia com calma", "Montar um look que eu curti"],
    ["Ver novela comentando com alguém", "Ver série comentando no grupo"],
    ["Ver a casa limpinha no fim do dia", "Ver o quarto arrumado no fim do dia"],
    ["Dar bom-dia para o pessoal do bairro", "Mandar bom-dia no grupo"],
    ["Mudar um móvel de lugar", "Mudar o quarto de lugar"],
    ["Ouvir o rádio na estação que eu gosto", "Ouvir a minha playlist"],
    ["Pegar a correspondência", "Buscar uma encomenda"],
    ["Escolher entre dois pacotes de arroz iguais", "Escolher entre dois xampus iguais"],   /* 22/12 · Luzia 1.4: a foto é de uma moça no corredor do mercado */
    ["ouvir uma música antiga que marcou", "ouvir a música que marcou o meu ano"],
    ["flor de laranjeira", "perfume novo"],
    ["chá de canela", "açaí bem gelado"],
    /* F4 · motivos */
    ["Trocar mudas e conversar com as vizinhas", "Trocar mudas e dicas com as amigas"],
    ["Troco mudas e conversa com as vizinhas", "Troco mudas e dicas com as amigas"],
    ["Terminar aquele tricô ou crochê ouvindo a chuva", "Terminar aquela série ouvindo a chuva"],
    ["Terminar aquele livro ou bordado", "Terminar aquele livro"],
    ["Termino aquele livro ou bordado", "Termino aquele livro"],
    ["Sentir o tempero de antigamente", "Sentir o tempero da casa da vó"],
    ["Sinto o tempero de antigamente", "Sinto o tempero da casa da vó"],
    ["Decido ficar quietinha no meu canto", "Decido ficar no meu canto"],
    ["Ficar quietinha no meu canto", "Ficar no meu canto"],
    ["Ficar abraçadinha com alguém no sofá", "Ficar abraçada com alguém no sofá"],
    ["Fico abraçadinha com alguém no sofá", "Fico abraçada com alguém no sofá"],
    ["Às vezes vir junto um docinho ou presente", "Às vezes vir junto um presente"],
    ["Às vezes vem junto um docinho ou presente", "Às vezes vem junto um presente"],
    ["Dançar com o par ou com a turma", "Dançar com as amigas"],
    ["Danço com o par ou com a turma", "Danço com as amigas"],
    ["Ter petisco gostoso no baile", "Ter um drink gostoso na festa"],
    ["No baile tem petisco gostoso", "Na festa tem um drink gostoso"],
    /* F5 · testes */
    ["ver a novela preferida", "ver a série preferida"],
    ["ajudar a vizinha com as sacolas", "ajudar uma amiga numa mudança"],
    /* 16/12 (Vera) · na F5 a legenda vem com a 1ª letra maiúscula e a troca acima não pegava: "Ajudar a vizinha com as sacolas" aparecia na Luzia */
    ["Ajudar a vizinha com as sacolas", "Ajudar uma amiga numa mudança"],   /* 22/12 · Luzia 1.4: a foto é de uma moça com caixas */
    ["Ver a novela preferida", "Ver a série preferida"],
    /* F6 e Coringas */
    ["E se uma vizinha pedisse ajuda no jardim?", "E se uma amiga pedisse ajuda numa mudança?"],
    ["Ouvir a música de quando era jovem", "Ouvir a música que marcou o meu ano"],
    ["Dançar música antiga na sala", "Dançar sozinha no quarto"],
    ["Rever fotos antigas com alguém da família", "Rever a galeria do celular com alguém da família"],
    ["Rever fotos antigas sozinha", "Rever a galeria do celular sozinha"],
    ["Rever fotos antigas", "Rever a galeria do celular"],
    ["Aprenda um ponto novo de tricô ou crochê.", "Aprenda um traço novo de desenho."],
    /* 15/12 · Coringa 5 ("E se…"): saídas da Yara viram do dia a dia dela (a pista de cada saída continua a mesma) */
    /* 15/12 · parte 4: deslizes de texto (fichas de 14/12) */
    ["Pronto por agora. À noite eu te pergunto como foi.", "Pronto por agora. Depois eu te pergunto como foi."],
    ["Começar o meu dia", "Seguir para o meu dia"],
    ["vê novela ou série", "vê uma série"],
    ["Metade feita! Mais 1 e pronto.", "Já passou da metade!"], ["Metade feita! Mais 2 e pronto.", "Já passou da metade!"],
    ["Metade feita! Mais 3 e pronto.", "Já passou da metade!"], ["Metade feita! Mais 4 e pronto.", "Já passou da metade!"],
    ["Fico em casa, quietinha", "Fico em casa vendo série"],
    ["Crochê ou cerâmica", "Cerâmica ou desenho"],
    ["Faço um bolo para a casa", "Testo uma receita nova"],
    ["Livro e chá, em silêncio", "Um livro, em silêncio"],
    ["Faço almoço para todo mundo", "Faço um almoço com a galera"],
    ["Fico na rede, sem hora", "Fico de boa, sem hora"],
    ["Faço um canteiro do meu jeito", "Arrumo as caixas do meu jeito"],
    ["Ajudo e levo um café", "Ajudo e levo um lanche"],

    /* 14/12 16h20 · o que faltava do Nizan (Daniel, voz 16h16) */
    ["Ela cresce a cada fase e nunca murcha. Ela vai te acompanhar durante toda a jornada. Se tiver alguma dúvida, é só tocar nela.", "Ela cresce junto com você. Bateu uma dúvida? É só tocar nela."],
    ["Tranquila(o)", "Tranquila"], ["Animada(o)", "Animada"], ["Grata(o)", "Grata"], ["Esperançosa(o)", "Esperançosa"],
    ["Cansada(o)", "Cansada"], ["Preocupada(o)", "Preocupada"], ["Sobrecarregada(o)", "Sobrecarregada"], ["Entediada(o)", "Entediada"],
    ["Almoço barulhento com a família", "Almoço com a família ou brunch com as amigas"],
    ["escute uma música da sua juventude", "escute a música que mais tocou no seu ano"],
    ["ligue o rádio numa estação que você não costuma ouvir", "ponha uma playlist nova, de um estilo que você não costuma ouvir"],
    ["coloque para tocar um disco inteiro enquanto arruma a casa", "ponha um álbum inteiro, sem pular, enquanto arruma o quarto"],
    ["olhe 3 fotos antigas antes de dormir", "olhe 3 fotos da sua galeria antes de dormir"],
    ["puxe conversa com um vizinho ou com alguém da igreja ou do grupo", "puxe conversa com alguém do grupo"],
    ["ensine a alguém um passo de dança antigo", "ensine uma dancinha para alguém"],
    ["dance numa festa ou num baile do bairro", "dance numa festa com as amigas"],
    ["marque o dia da feira do bairro na folhinha", "marque no celular o dia da feira"],
    /* Etapa 3 · Bento: o "Meu momento" vira coisa de postar */
    ["⬇ Baixar minha imagem", "Postar nos stories"],
    /* F7 · ganchos e surpresas prontas */
    ["Antes da novela", "Antes de abrir as redes"],
    ["Na volta da igreja", "Na volta pra casa"],
    ["Quando estiver cuidando de alguém", "No caminho pra aula ou pro trabalho"],
    ["Pega uma foto antiga e conta a história dela para alguém.", "Manda uma foto de um dia bom pra quem estava nele."],
    ["música da sua juventude", "música que mais tocou no seu ano"],
    ["filme que marcou a sua juventude", "filme que você mais indicou pros amigos"]
  ];
  /* ---------- TABELA 2 · rotina da F1: momentos que entram só no app da Luzia (Nizan F1, item 3 e 4) ---------- */
  window.LUZIA_ROTINA = {
    momentos: [["estudo","Estudo ou faço faculdade"], ["treino","Vou à academia ou treino"], ["redes","Mexo nas redes sociais"]],
    horas: [["madrugada","De madrugada"]]
  };

  /* ---------- TABELA 3 · fotos jovens (Etapa 4, planilha 'Fotos Luzia L3-L7 · índice por vaga'). ----------
     Cada nome aqui tem uma foto em app/luzia/fotos/<nome>.jpg, com o MESMO nome da foto do app (fotos-canva/).
     Trocar a foto de uma vaga = trocar o arquivo; tirar a troca = apagar o nome desta lista. */
  /* 21/12 (Daniel 14h45, pendencias/subir-fotos-luzia-drive-2112) · Sala Fotos Luzia · L3 a L7: +13 fotos jovens do Drive no fim da lista; lote 2: +58 */
  var FOTOS_LUZIA = ["tesouro-bater-papo-com-alguem-querido","tesouro-abraco-apertado","tesouro-cozinhar-para-quem-eu-gosto","tesouro-um-momento-de-silencio-so-meu","tesouro-caminhar-ao-ar-livre","tesouro-musica-tocando-enquanto-faco-as-coisas","cheiro-roupa-limpa","pele-lencol-limpo","corpo-cansaco-bom-depois-de-exercicio","corpo-pes-para-cima-no-fim-do-dia","regua-hora-de-manha-cedo","pele-brisa-no-rosto","regua-coloque-audicao","regua-coloque-paladar","regua-ultimo-aprendendo-algo-novo","regua-ultimo-batendo-uma-meta-minha","regua-ultimo-decidindo-tudo-sozinha","regua-ultimo-pelo-que-eu-vejo","regua-ultimo-vendo-que-eu-dou-conta","sentir-livre","regua-5-arrumar-a-cama-de-manha","regua-5-dobrar-as-roupas-do-varal","regua-5-esperar-na-fila-do-mercado","regua-5-esperar-o-elevador-chegar","regua-alongar-o-corpo-devagar","regua-cheiro-de-livro-novo","regua-companhia-com-amigos","regua-conhecer-um-lugar-novo-do-meu-jeito","regua-deitar-na-grama-e-olhar-o-ceu","regua-esperar-na-fila-do-mercado","regua-lugar-num-lugar-conhecido","regua-lugar-viajando","regua-ruim-alarme-tocando-a-noite-toda","regua-ruim-banco-de-tras-em-estrada-de-curvas","regua-ruim-barco-balancando","regua-ruim-bichinhos-na-comida","regua-ruim-comer-algo-que-da-nojo","sit-alongar","sit-cafe","sit-compras","f6n-43-domingo-feira-artesanato","f6n-46-domingo-show-ao-ar-livre","f6n-47-retrato-silencio-agua","teste-mochila-pronta-sem-destino","regua-coloque-corpo","regua-coloque-equilibrio","regua-coloque-tato","regua-ultimo-com-algo-pronto-no-fim","regua-ultimo-com-meu-bichinho-por-perto","regua-ultimo-com-uma-comida-gostosa","regua-ultimo-com-uma-foto-para-guardar","regua-ultimo-do-jeito-que-eu-inventei","regua-ultimo-num-dia-de-folga","regua-ultimo-pelo-cheiro","regua-ultimo-pelo-som","regua-ultimo-sem-ninguem-me-chamar","sentir-calma","sentir-de-boa","sentir-pensativa","sentir-radiante","sentir-sorridente","regua-5-cheiro-de-sabao-em-po","regua-cheiro-de-roupa-limpa","regua-conversar-com-uma-amiga-no-portao","regua-fechar-os-olhos-uns-minutinhos","regua-responder-uma-mensagem-do-grupo","regua-rir-muito-com-as-amigas","regua-motivo-con","regua-ruim-ar-condicionado-gelado-sem-casaco","regua-ruim-banco-apertado-de-aviao","regua-ruim-faca-raspando-na-garrafa","sit-arte","f6n-44-domingo-ceramica","f6n-49-retrato-planejar","f6n-52-ajuste-gente-amiga","f6n-53-ajuste-gente-roda","f6n-55-ajuste-som-baixinha","f6n-56-ajuste-som-festa","teste-festa-com-amigos-dancando","teste-musica-baixinha-no-fone-em-casa","teste-tipo-sol-de-verao","regua-ouvir-a-minha-musica-preferida-ao-vivo","regua-ruim-musica-de-elevador","regua-ruim-sentir-se-sozinha-num-domingo-a-noite","regua-ultimo-com-gente-nova-para-conhecer","sentir-chateada","sentir-satisfeita","regua-escolher-entre-dois-pacotes-de-arroz-iguais","regua-estado-de-surpresa","regua-flor-de-laranjeira","regua-hora-no-fim-da-tarde","regua-manga-bem-madura","regua-minha-comida-preferida-feita-com-carinho","regua-pao-quentinho-no-cafe-da-manha","regua-sentar-um-pouco-depois-de-andar","regua-ver-o-nascer-do-sol","regua-motivo-pau","regua-motivo-sen","regua-motivo-soc","regua-ruim-mao-melada","regua-ruim-onibus-lotado-e-abafado","regua-ruim-pia-cheia-de-louca-suja","regua-ruim-roupa-que-pinica","regua-ruim-um-dia-cinza","sit-abraco","sit-ceu","sit-chuva","sit-cobertor","sit-correr","sit-cozinhar","sit-danca","sit-decorar","sit-hidro","sit-mar","sit-novela","sit-orla","sit-perfume","sit-plantas","sit-praia","sit-prancha","sit-rede","sit-respirar","sit-salao","sit-samba","sit-silencio","sit-viagem","f6n-39-domingo-mar-sozinha","f6n-41-domingo-trilha-amigas","f6n-42-domingo-leitura-cha","f6n-50-retrato-deixar-acontecer","f6n-51-ajuste-gente-sozinha","f6n-57-ajuste-mov-sentada","sentir-animada","sentir-tranquila","sentir-bem","sentir-cansada","sentir-preocupada","sentir-triste","f6n-48-retrato-roda-rindo","ouvir-fogos-de-ano-novo","ouvir-torcida-no-gol","ouvir-vento-nas-folhas","ouvir-silencio-da-madrugada","cheiro-bolo-no-forno","cheiro-grama-cortada","cheiro-maresia","cheiro-rosas","cheiro-pipoca","pele-banho-morno","pele-massagem-nos-ombros","movimento-caminhar-na-praia","movimento-nadar-no-mar","movimento-subir-uma-trilha","movimento-parque-de-diversoes","corpo-espreguicar-ao-acordar","corpo-respirar-fundo","corpo-ombros-soltando","corpo-cochilo-da-tarde","corpo-coracao-acelerado-de-alegria","ouvir-roda-de-samba","pele-cafune","regua-5-lavar-a-louca-do-almoco","regua-5-tomar-um-copo-d-agua","regua-abracar-alguem-que-eu-amo-depois-de-muito-tempo","regua-achar-uma-promocao-boa-na-feira","regua-balancar-na-rede","regua-banho-morno-demorado","regua-cafe-coado-na-hora","regua-caminhar-descalca-na-areia","regua-cha-de-canela","regua-cheiro-de-bolo-saindo-do-forno","regua-cheiro-de-terra-molhada","regua-chocolate-derretendo-devagar-na-boca","regua-cochilar-a-tarde","regua-achar-uma-coisa-que-eu-tinha-perdido","regua-dancar-uma-musica-que-eu-gosto","regua-estado-depois-de-um-dia-cheio","regua-lavar-a-louca-do-almoco","regua-lugar-num-lugar-novo","regua-ouvir-o-mar-de-olhos-fechados","regua-ultimo-em-silencio","regua-ultimo-indo-um-pouco-alem-do-meu-limite","regua-ultimo-levando-algo-para-casa","regua-ultimo-pelo-sabor","regua-ultimo-pelo-toque-na-pele","sentir-impaciente","sentir-nervosa","f6n-58-ajuste-mov-caminhando","f6n-59-ajuste-mov-dancando","regua-arrumar-a-casa-do-meu-jeito","regua-caminhar-no-meu-ritmo","regua-companhia-com-alguem-que-voce-ama","regua-hora-sem-hora-para-acabar","regua-ouvir-uma-musica-antiga-que-marcou","regua-realizar-um-sonho-antigo","regua-receber-uma-mensagem-carinhosa","regua-respirar-fundo-na-janela","regua-rir-ate-a-barriga-doer","regua-ruim-contas-atrasadas","regua-ruim-muito-tempo-sentada-na-mesma-posicao","regua-sentar-na-praca-e-olhar-o-movimento","regua-sentir-o-sol-da-manha-na-pele","regua-sorvete-num-dia-de-calor","regua-ultimo-com-alguem-para-conversar","regua-ultimo-fazendo-algo-que-eu-nunca-tinha-feito","regua-ultimo-longe-do-celular","regua-ultimo-na-hora-que-eu-escolho","regua-ultimo-no-lugar-que-eu-escolhi","regua-ultimo-no-meu-ritmo","regua-ultimo-sem-desistir-quando-fica-dificil","regua-ultimo-sem-ninguem-dar-palpite","regua-um-dia-inteiro-sem-compromisso-nenhum","regua-um-dia-nublado-sem-chuva","regua-um-fim-de-semana-sem-pressa","regua-uma-festa-com-as-pessoas-que-eu-mais-amo","regua-uma-viagem-planejada-do-meu-jeito","regua-ver-a-casa-limpinha-no-fim-do-dia","sentir-abatida","sentir-chateada-demais","sentir-confortavel","sentir-desanimada","sentir-disposta","sentir-distraida","sentir-em-paz","sentir-encantada","sentir-incomodada","sit-bike","teste-agenda-colorida-e-organizada","teste-aprender-a-pintar-com-tinta","teste-cafe-sozinha-na-varanda","teste-caminhada-no-caminho-de-sempre","teste-chorando-de-emocao-num-filme","teste-cozinhar-para-os-outros","teste-cuidar-das-plantas","teste-defender-sua-opiniao-numa-reuniao","teste-dia-livre-sem-planos","teste-escolher-no-mercado-na-hora","teste-lista-de-compras-pronta","teste-museu-de-arte-moderna","teste-passeio-na-praca-do-bairro","teste-praia-vazia-de-manha-cedo","teste-roupas-para-dobrar-depois","teste-tranquila-olhando-a-chuva-forte","teste-trilha-num-lugar-desconhecido","teste-viagem-com-roteiro","regua-5-ouvir-o-barulho-da-geladeira","regua-5-pegar-o-onibus-de-sempre","regua-5-um-dia-nublado-sem-chuva","regua-arrumar-a-cama-de-manha","regua-dar-bom-dia-para-o-pessoal-do-bairro","regua-escolher-a-roupa-do-dia-com-calma","regua-esperar-o-onibus-chegar","regua-estado-com-uma-lembranca-boa-junto","regua-estado-ja-tranquila","regua-fazer-um-lanche-gostoso","regua-ferias-longe-de-tudo","regua-ganhar-um-presente-bonito","regua-hora-a-noite","regua-mudar-um-movel-de-lugar","regua-ouvir-o-barulho-da-geladeira","sentir-normal","sentir-sem-energia","sentir-sem-graca","f6n-45-domingo-jantar-a-dois","regua-dancar-sozinha-na-sala","regua-olhar-as-estrelas-deitada","regua-ouvir-o-radio-na-estacao-que-eu-gosto","regua-pegar-a-correspondencia","regua-ruim-cafe-amargo-e-frio","regua-ruim-calcada-esburacada","regua-ruim-casa-baguncada","regua-ruim-casa-com-cheiro-de-fechado","regua-ruim-cheiro-de-cigarro-na-roupa","regua-ruim-chule","regua-ruim-ficar-presa-no-elevador","regua-ruim-fruta-azeda","regua-ruim-furadeira-do-vizinho-as-7h","regua-ruim-pisar-em-algo-gosmento","regua-ruim-sapato-apertado-o-dia-inteiro","regua-tomar-um-cafe-com-a-vizinha","regua-ultimo-ganhando-um-presentinho","regua-ultimo-pelo-movimento-do-corpo","regua-um-banho-de-mar-num-dia-quente","regua-um-banho-demorado-depois-do-trabalho","regua-um-vento-fresquinho-na-janela","teste-abraco-de-reconciliacao","teste-de-olhos-fechados-ouvindo-o-mar","teste-fila-longa-sem-pressa","teste-gritando-no-gol-do-time","teste-jantar-a-dois-a-luz-de-velas","teste-lendo-calma-no-aviao","teste-meditando-numa-pedra-a-beira-mar","teste-praia-cheia-num-domingo-de-sol","teste-prato-que-nunca-provou","regua-comer-uma-fruta-docinha","f6n-40-domingo-almoco-familia","regua-almoco-de-domingo-com-a-familia-toda","regua-boiar-no-mar","regua-carinho-no-cabelo","regua-companhia-em-familia","regua-cuidar-das-plantas-sem-pressa","regua-cumprimentar-alguem-no-elevador","regua-lencol-que-secou-no-sol","regua-ouvir-a-chuva-no-telhado","regua-ouvir-passarinhos-de-manha","regua-ruim-enjoo-no-onibus-de-serra","regua-ruim-esgoto-entrando-em-casa","regua-ruim-lixo-no-calor","regua-um-copo-d-agua-gelada-no-calor","teste-almoco-de-familia-com-mesa-grande","teste-armario-arrumado-por-cores","teste-ganhar-um-jogo-de-tabuleiro","teste-gritando-na-montanha-russa","teste-prato-favorito-de-sempre","regua-motivo-des",
    /* 22/12 · Vera (Luzia 1.1 e 1.2): 10 fotos novas do Drive e 4 que já estavam na Duda */
    "regua-comer-num-restaurante-especial","regua-ruim-alguem-mastigando-de-boca-aberta","regua-ruim-barco-em-mar-agitado","regua-ruim-briga-feia-com-a-familia","regua-ruim-gosto-amargo-que-nao-sai-da-boca","regua-ruim-meia-molhada","regua-uma-tarde-inteira-na-rede","teste-roda-de-samba-ao-vivo","teste-ser-servida-num-restaurante","teste-ver-a-novela-preferida","movimento-dancar-forro","regua-massagem-nos-pes","regua-ruim-bichinhos-na-comida","regua-uma-conversa-rapida-na-fila"];
  var TEM = {}; FOTOS_LUZIA.forEach(function(n){ TEM[n] = 1; });
  var BASE = ((document.currentScript && document.currentScript.src) || "").replace(/luzia\.js.*$/, "") + "fotos/";
  var RE_F = /[^"'()\s]*fotos-canva\/(?:[^\/"'()\s]+\/)*?([^\/"'()\s?]+)\.(?:png|jpe?g|webp)(?:\?[^"'()\s]*)?/g;
  /* 21/12 (Ester, erro 2; Daniel 14h05) · F3: a 1ª cena ("céu cor-de-rosa no fim da tarde") mostrava um casal de cabelo branco
     e o resumo "Tomar um café com uma amiga" mostrava duas senhoras. Na Luzia vão para fotos jovens que já estão na pasta dela */
  var LZ_IGUAL = { "regua-coloque-visao":"regua-hora-no-fim-da-tarde" };
  /* 22/12 · 6 testadores (G): os Coringas da F1 a F4 mostravam mulheres de 45 anos ou mais. Na Luzia, cada cena vai para uma foto jovem da pasta dela,
     com o mesmo assunto. Sem foto jovem da cena no banco: fica a de antes ("Brincar com uma criança querida", 10). */
  var LZ_CORINGA = { "f6n-03-coringa-03":"sit-plantas", "f6n-04-coringa-04":"regua-companhia-com-amigos", "f6n-05-coringa-05":"sit-samba", "f6n-06-coringa-06":"regua-balancar-na-rede", "f6n-07-coringa-07":"teste-festa-com-amigos-dancando", "f6n-08-coringa-08":"regua-cheiro-de-bolo-saindo-do-forno", "f6n-09-coringa-09":"teste-trilha-num-lugar-desconhecido", "f6n-11-coringa-11":"regua-achar-uma-promocao-boa-na-feira", "f6n-12-coringa-12":"teste-museu-de-arte-moderna", "f6n-13-coringa-13":"movimento-nadar-no-mar", "f6n-14-coringa-14":"teste-aprender-a-pintar-com-tinta", "f6n-15-coringa-15":"regua-companhia-com-alguem-que-voce-ama", "f6n-17-coringa-17":"movimento-subir-uma-trilha", "f6n-18-coringa-18":"regua-rir-muito-com-as-amigas", "f6n-19-coringa-19":"movimento-caminhar-na-praia", "f6n-20-coringa-20":"teste-passeio-na-praca-do-bairro", "f6n-21-coringa-21":"cheiro-pipoca", "f6n-22-coringa-22":"regua-ouvir-a-minha-musica-preferida-ao-vivo", "f6n-23-coringa-23":"teste-cozinhar-para-os-outros", "f6n-24-coringa-24":"pele-massagem-nos-ombros", "f6n-25-coringa-25":"teste-cuidar-das-plantas", "f6n-26-coringa-26":"teste-praia-cheia-num-domingo-de-sol", "f6n-27-coringa-27":"pele-brisa-no-rosto", "f6n-28-coringa-28":"sit-cafe", "f6n-29-coringa-29":"regua-caminhar-no-meu-ritmo", "f6n-30-coringa-30":"regua-minha-comida-preferida-feita-com-carinho", "f6n-33-coringa-33":"teste-mochila-pronta-sem-destino", "f6n-35-coringa-35":"ouvir-roda-de-samba", "f6n-38-coringa-38":"cheiro-rosas" };
  Object.keys(LZ_CORINGA).forEach(function(k){ LZ_IGUAL[k] = LZ_CORINGA[k]; });
  /* 22/12 · 6 testadores (H, I, J): F5 "Ajudar uma amiga (mudança)" mostrava um casal mais velho; F2 "Aperta e solta" as mãos de uma senhora (sai);
     F2 "Quanto tempo passou" uma mulher de 45+ de costas. Vão para fotos jovens da pasta da Luzia */
  LZ_IGUAL["teste-ajudar-a-vizinha-com-as-sacolas"] = "regua-mudar-um-movel-de-lugar";
  /* 22/12 · Daniel ("pode buscar a foto"): "Aperta e solta" com mãos jovens, fotos grátis do Pexels (9017005 mãos fechadas, 20805380 mãos soltas) */
  LZ_IGUAL["corpo-jogo-maos-aperta"] = "corpo-jogo-maos-aperta-jovem"; LZ_IGUAL["corpo-jogo-maos-solta"] = "corpo-jogo-maos-solta-jovem"; LZ_IGUAL["tesouro-ver-o-por-do-sol"] = "regua-hora-no-fim-da-tarde";
  /* 22/12 · Vera (Luzia) + 16 vagas sem foto: fotos jovens que já estão na pasta da Luzia */
  var LZ_2212 = {
    /* provisórias: trocar quando a foto própria chegar */
    "sit-agua":"regua-um-banho-de-mar-num-dia-quente", "teste-pulando-ondas-no-mar":"sit-praia",
    "teste-dizer-nao-com-firmeza":"sentir-incomodada", "teste-olhando-o-relogio-na-fila":"regua-5-esperar-na-fila-do-mercado",
    "regua-ver-novela-comentando-com-alguem":"regua-responder-uma-mensagem-do-grupo",
    /* saem as fotos de mulher de 45 anos ou mais */
    "corpo-banho-quente-relaxando":"regua-banho-morno-demorado", "corpo-deitar-na-rede":"regua-balancar-na-rede",
    "corpo-massagem":"pele-massagem-nos-ombros", "movimento-hidroginastica":"sit-hidro",
    "movimento-pular-ondas":"sit-praia", "ouvir-voz-de-quem-voce-ama":"regua-companhia-com-alguem-que-voce-ama",
    "pele-toalha-quentinha":"regua-cheiro-de-roupa-limpa", "pele-pelo-do-cachorro-ou-gato":"regua-ultimo-com-meu-bichinho-por-perto",
    "regua-pes-na-grama":"regua-deitar-na-grama-e-olhar-o-ceu", "regua-andar-de-bicicleta":"sit-bike",
    "regua-coloque-tato":"sit-abraco", "regua-coloque-equilibrio":"regua-ruim-onibus-lotado-e-abafado",
    "regua-coloque-olfato":"regua-cafe-coado-na-hora", "regua-companhia-sozinha":"teste-cafe-sozinha-na-varanda",
    "regua-ganhar-uma-surpresa-que-eu-queria-muito":"regua-estado-de-surpresa", "regua-ultimo-com-uma-lembranca-para-mostrar":"regua-ultimo-com-uma-foto-para-guardar",
    "regua-ver-o-por-do-sol-de-frente-para-o-mar":"regua-ver-o-nascer-do-sol", "sentir-ansiosa":"sentir-nervosa",
    "sentir-com-raiva":"sentir-chateada-demais", "sentir-com-saudade":"sentir-pensativa",
    "sentir-entediada":"sentir-sem-graca", "sentir-esperancosa":"sentir-encantada",
    "sentir-feliz":"sentir-sorridente", "sentir-grata":"sentir-satisfeita",
    "sentir-grata-f3":"sentir-satisfeita", "sentir-medo":"sentir-preocupada",
    "sentir-sobrecarregada":"sentir-cansada", "tesouro-banho-quente-e-demorado":"regua-um-banho-demorado-depois-do-trabalho",
    "tesouro-barulho-de-chuva-no-telhado":"regua-ouvir-a-chuva-no-telhado", "tesouro-cafe-passado-na-hora":"regua-cafe-coado-na-hora",
    "tesouro-casa-arrumada-e-cheirosa":"regua-ver-a-casa-limpinha-no-fim-do-dia", "tesouro-cheiro-de-roupa-limpa":"cheiro-roupa-limpa",
    "tesouro-cochilo-depois-do-almoco":"regua-cochilar-a-tarde", "tesouro-cuidar-de-plantas":"regua-cuidar-das-plantas-sem-pressa",
    "tesouro-dancar-em-casa-do-meu-jeito":"regua-dancar-sozinha-na-sala", "tesouro-lencol-limpinho-na-cama":"pele-lencol-limpo",
    "tesouro-novela-ou-serie-no-sofa":"sit-novela", "tesouro-pao-quentinho-da-padaria":"regua-pao-quentinho-no-cafe-da-manha",
    "tesouro-passear-na-feira":"regua-achar-uma-promocao-boa-na-feira",
    /* a foto passa a mostrar o que o texto diz */
    "sentir-radiante":"regua-estado-de-surpresa", "regua-coloque-visao":"regua-ver-o-nascer-do-sol",
    "regua-coloque-corpo":"corpo-espreguicar-ao-acordar", "regua-cumprimentar-alguem-no-elevador":"regua-5-esperar-o-elevador-chegar",
    "f6n-53-ajuste-gente-roda":"f6n-48-retrato-roda-rindo",   /* 22/12 · Luzia 2.4: "Uma roda grande" só mostrava pernas */
    "regua-escolher-a-roupa-do-dia-com-calma":"sit-compras", "regua-ultimo-com-gente-nova-para-conhecer":"f6n-48-retrato-roda-rindo",
    "teste-prato-favorito-de-sempre":"regua-minha-comida-preferida-feita-com-carinho", "teste-tipo-sol-de-verao":"regua-ver-o-nascer-do-sol",
    "ouvir-roda-de-samba":"teste-roda-de-samba-ao-vivo", "regua-motivo-sen":"regua-chocolate-derretendo-devagar-na-boca",
    /* Coringas */
    "f6n-01-coringa-01":"regua-ver-o-nascer-do-sol", "f6n-16-coringa-16":"regua-olhar-as-estrelas-deitada",
    "f6n-22-coringa-22":"f6n-46-domingo-show-ao-ar-livre", "f6n-35-coringa-35":"regua-ouvir-a-minha-musica-preferida-ao-vivo",
    "f6n-33-coringa-33":"regua-lugar-viajando", "f6n-09-coringa-09":"olhar-cachoeira"
  };
  Object.keys(LZ_2212).forEach(function(k){ LZ_IGUAL[k] = LZ_2212[k]; });
  /* 23/12 · Daniel ("já atualiza as fotos delas também"): 6 fotos próprias da Luzia (Depositphotos, já pagas) no lugar das emprestadas */
  var LZ_NOVAS_2312 = ["teste-dizer-nao-com-firmeza","teste-pulando-ondas-no-mar","teste-olhando-o-relogio-na-fila","tesouro-novela-ou-serie-no-sofa","sit-agua","regua-ruim-meia-molhada"];
  LZ_NOVAS_2312.forEach(function(n){ delete LZ_IGUAL[n]; TEM[n] = 1; });
  /* 22/12 · Vera (Luzia 1.5): "Areia nos pés" e "Áspero · areia" mostravam pés mais velhos (pesquisa/opcoes/tato-1.jpg, fora de fotos-canva/): entram os pés jovens na areia */
  function fotoTroca(u){ if(u && /opcoes\/tato-1\.jpg/.test(u)) return u.replace(/[^"'()\s]*opcoes\/tato-1\.jpg(\?[^"'()\s]*)?/g, BASE + "sit-mar.jpg?v=4");
    if(!u || u.indexOf("fotos-canva/") < 0) return u;
    return u.replace(RE_F, function(tudo, nome){ if(LZ_IGUAL[nome]) return BASE + LZ_IGUAL[nome] + ".jpg?v=4"; return TEM[nome] ? BASE + nome + (LZ_NOVAS_2312.indexOf(nome) >= 0 ? ".jpg?v=5" : ".jpg?v=4") : tudo; }); }
  window.LUZIA_FOTO = fotoTroca;
  /* ---------- 15/12 · CORREÇÃO DA LUZIA, parte 3: fotos que contradiziam o texto ----------
     F3 "Coloque na régua": o vizinho barulhento, o abraço e o ônibus cheio estavam com fotos que dizem o contrário
     (moça curtindo fone, moça com roupa no varal, ioga em casa); e "bichinhos na comida" com moça comendo.
     Essas 4 voltam para a foto do app, que mostra a cena certa (a troca por foto jovem fica para quando houver uma foto da cena). */
  ["regua-coloque-audicao","regua-coloque-tato","regua-coloque-equilibrio"].forEach(function(n){ delete TEM[n]; });   /* 22/12 · Luzia 1.2: "bichinhos na comida" saiu daqui (agora tem foto da cena) */
  /* F7 · as fotos das surpresas: só fotos com moça jovem (as da pasta da Luzia) ou paisagem sem gente.
     Antes a foto vinha do banco inteiro e caía em mulher de 50 a 60+ ("no caminho da faculdade" com avó e criança). */
  var F7_LIVRES = ["olhar-arco-iris.png","olhar-cachoeira.png","olhar-cidade-iluminada-a-noite.png","olhar-flores-coloridas.png","olhar-mar-azul.png"];
  function f7Pode(f){ f = String(f || "").replace(/^.*\//, ""); return F7_LIVRES.indexOf(f) >= 0 || !!TEM[f.replace(/\.(png|jpe?g|webp)(\?.*)?$/i, "")]; }
  function f7Luzia(){ try{
      var L = window.F7_FOTOS; if(L && !L._lz){ for(var i = L.length - 1; i >= 0; i--) if(!f7Pode(L[i])) L.splice(i, 1); L._lz = 1;
        ["teste-aprender-a-pintar-com-tinta.jpg"].forEach(function(f){ if(L.indexOf(f) < 0) L.push(f); }); }   /* 22/12 17h: fotos jovens de artesanato para as surpresas da Luzia */
      var NT = window.NOITE_FOTO_TEMA; if(NT && !NT._lz){ window.NOITE_FOTO_TEMA = function(){ var f = NT.apply(this, arguments); return f && f7Pode(f) ? f : null; }; window.NOITE_FOTO_TEMA._lz = 1; }
      var NF = window.NOITE_FOTOS_NOITE; if(NF && NF.filter && !NF._lz){ var k = NF.filter(f7Pode); k._lz = 1; window.NOITE_FOTOS_NOITE = k; }
    }catch(e){} }
  f7Luzia();
  document.addEventListener("DOMContentLoaded", f7Luzia);
  addEventListener("load", f7Luzia);
  /* fotos criadas pelo código (new Image, canvas do "Meu momento") */
  try { var dS = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src");
    Object.defineProperty(HTMLImageElement.prototype, "src", { configurable:true, enumerable:dS.enumerable, get:dS.get,
      set:function(v){ dS.set.call(this, fotoTroca(String(v))); } }); } catch(e){}
  function fotoEl(el){
    if(el.nodeType !== 1) return;
    var a = el.getAttribute("src"); if(a && (a.indexOf("fotos-canva/") >= 0 || a.indexOf("opcoes/tato-1.jpg") >= 0)){ var b = fotoTroca(a); if(b !== a){ if(el.tagName === "IMG"){ var vv = function(){ el.style.removeProperty("visibility"); el.removeEventListener("load", vv); el.removeEventListener("error", vv); };   /* 23/12 noite · Ester (Luzia F1, Coringa rodada 4): a foto da Yara, já carregada fora da tela, aparecia um instante antes da jovem. Agora a foto fica escondida até a jovem carregar */
        el.style.setProperty("visibility", "hidden"); el.addEventListener("load", vv); el.addEventListener("error", vv); setTimeout(vv, 4000); } el.setAttribute("src", b); } }
    var st = el.getAttribute("style"); if(st && (st.indexOf("fotos-canva/") >= 0 || st.indexOf("opcoes/tato-1.jpg") >= 0)){ var t = fotoTroca(st); if(t !== st) el.setAttribute("style", t); } }
  /* F2 · "Seus 7 sentidos hoje": 1 linha que puxa o compartilhar (Nizan F2, item 3) */
  /* IA das Fases 6 e 7 (Nizan, F7): o app da Luzia diz à IA a faixa dela ("18 a 29"). Só acrescenta esse campo no pedido;
     a IA continua ligada e o pedido é o mesmo. O servidor só usa a faixa a partir da versão "faixa-luzia-1412". */
  try{ var fetch0 = window.fetch; if(fetch0 && !fetch0._lz){ window.fetch = function(u, o){ try{
        var url = typeof u === "string" ? u : (u && u.url) || "";
        if(o && typeof o.body === "string" && /\/f[67](\?|$)/.test(url)){ var b = JSON.parse(o.body); if(b && typeof b === "object" && !b.faixa){ b.faixa = "18 a 29"; o = Object.assign({}, o, { body: JSON.stringify(b) }); } }
      }catch(e){} return fetch0.call(window, u, o); }; window.fetch._lz = 1; } }catch(e){}

  /* ---------- 15/12 · CORREÇÃO DA LUZIA, parte 2 (North + Daniel 06h, fichas de Vera, Ester, Samuel e Vicente):
     tirar da Luzia o que ainda era da Yara. Só muda o que APARECE para ela; as respostas guardadas e a análise continuam iguais. ---------- */
  /* F1 · opções dos sentidos: saem as da Yara (foto antiga da família, feira de frutas, risada de criança, passarinhos de manhã, cheirinho de bebê);
     entram opções do próprio app que já têm foto (cidade iluminada à noite, mar azul, fogos de Ano Novo, torcida no gol) */
  var F1_LUZIA = {
    visao: ["Pôr do sol na praia","Céu estrelado","Cidade iluminada à noite","Mar azul","Cachoeira","Arco-íris","Montanha com neblina","Flores coloridas"],
    audicao: ["Barulho do mar","Roda de samba","Violão","Fogos de Ano Novo","Torcida no gol","Chuva no telhado","Vento nas folhas","Silêncio da madrugada"],
    olfato: ["Café passando","Bolo no forno","Roupa limpa","Terra molhada","Grama cortada","Maresia","Perfume de quem você ama","Rosas","Pão quentinho","Pipoca"],
    /* 22/12 · Vera (Luzia 3.4): saem "Grama nos pés" (pés mais velhos), "Mãos dadas" e "Pés para cima no fim do dia" (sem pés) */
    tato: ["Cafuné","Lençol limpo","Areia nos pés","Banho morno","Massagem nos ombros","Brisa no rosto"],
    corpo: ["Espreguiçar ao acordar","Respirar fundo","Ombros soltando","Cansaço bom depois de exercício","Cochilo da tarde","Coração acelerado de alegria"] };
  try{ if(typeof F1_VISIVEIS === "object") Object.keys(F1_LUZIA).forEach(function(k){
    var s = (typeof SENT !== "undefined") && SENT.find(function(x){ return x.id === k; }), ok = F1_LUZIA[k].filter(function(n){ return s && s.o && s.o.indexOf(n) >= 0; });
    if(ok.length >= 6) F1_VISIVEIS[k] = ok; }); }catch(e){}
  /* F4 · as situações da Yara (feira, café da tarde, plantas, loja, cantinho da casa, hidroginástica, fotos antigas, comida de vó)
     não entram na lista da Luzia: a F4 já pula o que a pessoa "recusou"; aqui essas frases contam como recusadas, só no app dela */
  var F4_FORA = ["vai à feira","ir à feira","toma um café da tarde","tomar um café da tarde","cuida das plantas","cuidar das plantas",
    "passeia numa loja ou no shopping","passear numa loja ou no shopping","arruma um cantinho da casa","arrumar um cantinho da casa",
    "faz hidroginástica","fazer hidroginástica","vê fotos antigas de família","come comida de vó"];
  function f4Fora(){ try{ var F = window.FICHA; if(!F || !F.recusouTexto || F.recusouTexto._lz) return; var r0 = F.recusouTexto;
      F.recusouTexto = function(t){ return F4_FORA.indexOf(String(t || "").trim()) >= 0 || r0.apply(this, arguments); }; F.recusouTexto._lz = 1; }catch(e){} }
  f4Fora();
  /* Coringas · as fotos da Yara (neta, crochê, livro e chá, rede, bolo, receita de família, horta, feira, cozinhar para a casa,
     regar as flores, café na varanda, jardim) ficam por último: o Coringa só usa se não houver outra. A 27 (brisa do mar) também,
     porque aparecia duas vezes no mesmo jogo, uma delas como "Ouvir" (Ester). No "E se…", situação com essas fotos vem sem foto. */
  /* 15/12 10h (Vera) · Coringa 1: "Céu de estrelas" voltava nas 4 rodadas. Para quem disse não ao silêncio, era a única foto
     de "silêncio" livre e entrava toda vez como a foto do contra. Na Luzia ela fica só como céu e natureza */
  function crgLuzia(){ try{ var F = window.CORINGAS && window.CORINGAS.fotos; if(!F || !F["16"]) return;   /* sem marca no objeto: o Coringa lê todas as chaves dele */
      F["16"].h = F["16"].h.filter(function(h){ return h !== "silencio"; });
      /* 22/12 · Vera (Luzia 1.4): as legendas dos Coringas combinam com a foto jovem que entrou no lugar */
      var LEG = { "04":"Passeio com a amiga", "06":"Balançar na rede", "18":"Rir com as amigas", "29":"Caminhar no meu ritmo", "33":"Viajar de trem" };
      Object.keys(LEG).forEach(function(id){ if(F[id]) F[id].t = LEG[id]; }); }catch(e){} }
  crgLuzia(); document.addEventListener("DOMContentLoaded", crgLuzia);
  /* 15/12 10h (Rita) · o vento estava 8 dB abaixo dos outros sons: na Luzia toca vento-18.mp3 (-18 LUFS). A Yara continua com vento.mp3 */
  try{ if(typeof SONS_ARQ !== "undefined" && SONS_ARQ.vento === "vento.mp3") SONS_ARQ.vento = "vento-18.mp3"; }catch(e){}
  /* 16/12 20h30 (Daniel, escolha j; Rita) · os fogos começavam com um estouro alto: na Luzia toca fogos-luzia.mp3 (entrada suave de 0,5 s) */
  try{ if(typeof SONS_ARQ !== "undefined" && SONS_ARQ.fogos === "fogos.mp3") SONS_ARQ.fogos = "fogos-luzia.mp3"; }catch(e){}
  /* 16/12 20h30 (Daniel, escolha e) · Coringa 3: "Feira na rua" (foto da Yara) sai. O Coringa põe no lugar outra cena da mesma pista que já existe no app */
  /* 21/12 (Ester, erro 1; Daniel 14h05) · o Coringa entre a F3 e a F4 ainda trazia "Brincar com a neta" e "Bolo saindo do forno".
     Na Luzia essas cenas da Yara (neta, bolo, crochê, receita de família) saem de vez: o Coringa usa outra cena da mesma pista */
  var CRG_YARA = ["20","10","08","14","30","26"];   /* 22/12 · Luzia 1.4: "26" (barco com as amigas, sem barco na foto) sai */
  function crgFeira(){ try{ var F = window.CORINGAS && window.CORINGAS.fotos, C = window.CORINGAS && window.CORINGAS.cenaC4;
      CRG_YARA.forEach(function(id){ if(F && F[id]) F[id].h = []; if(C && C[id]) delete C[id]; }); }catch(e){} }
  crgFeira(); document.addEventListener("DOMContentLoaded", crgFeira);
  /* 16/12 20h30 (Daniel, escolha k) · Recarga: na Luzia, igual à Yara, tudo grátis até domingo 20/12. Quem chegou depois da 100ª vaga
     ficava com a trava "As Fases 3 a 7 abrem com a Recarga" no fim da F2. Na Luzia a vaga "cheia" não trava até 20/12 (sem preço novo, sem gasto) */
  var LZ_GRATIS_ATE = Date.UTC(2026, 11, 21, 3, 0, 0);
  function lzVagaOk(v){ try{ var o = typeof v === "string" ? JSON.parse(v) : v; if(o && o.status === "cheio"){ o.status = "ok"; o.luzia = 1; return JSON.stringify(o); } }catch(e){} return v; }
  try{ if(Date.now() < LZ_GRATIS_ATE){
    var vg = localStorage.getItem("7e_vaga"); if(vg){ var vg2 = lzVagaOk(vg); if(vg2 !== vg) localStorage.setItem("7e_vaga", vg2); }
    var lzSet = Storage.prototype.setItem;
    Storage.prototype.setItem = function(k, v){ if(this === window.localStorage && k === "7e_vaga" && Date.now() < LZ_GRATIS_ATE) v = lzVagaOk(v); return lzSet.call(this, k, v); };
  } }catch(e){}
  var CRG_FORA = ["10","14","37","06","32","08","30","03","11","23","25","02","38","27","20"];
  try{ var kf = "7e_coringa_fotos_usadas", mf = JSON.parse(localStorage.getItem(kf) || "{}") || {}, mudou = false;
    CRG_FORA.forEach(function(id){ if(mf[id] == null){ mf[id] = 0; mudou = true; } }); if(mudou) localStorage.setItem(kf, JSON.stringify(mf)); }catch(e){}
  /* F6 · o baú sem os objetos da Yara (novelo de lã, receita escrita à mão, vaso com planta) */
  function bauLuzia(){ try{ var B = window.F6_NOVA && window.F6_NOVA.bau; if(!B || B._lz) return;
      for(var i = B.length - 1; i >= 0; i--) if(["novelo","receita","planta"].indexOf(B[i].id) >= 0) B.splice(i, 1); B._lz = 1; }catch(e){} }
  bauLuzia();
  document.addEventListener("DOMContentLoaded", function(){ f4Fora(); bauLuzia(); });
  addEventListener("load", function(){ f4Fora(); bauLuzia(); });
  /* 15/12 · F4 travava em "Preparando…" (Samuel e Vicente, situação da praia): a opção "Entrar no mar e furar as ondas" começa
     com "Entrar", e a regra do "todo toque responde" achava que era um botão de seguir; depois de 0,7 s trocava o texto do
     cartão por "Preparando…" e a marca de 1ª/2ª se perdia. Aqui: tocar numa OPÇÃO (de qualquer fase ou Coringa) já é a resposta. */
  document.addEventListener("click", function(ev){ var b = ev.target && ev.target.closest && ev.target.closest(".rg-op, .rg-mot, .crg-ft, .crg-op, .rg-ops button, [data-m], [data-k]");
    if(b && b.dataset && !/^(seguir|continuar|começar|comecar|vamos|pronto|próxim|proxim)\b/i.test((b.innerText || "").trim())) b.dataset.roRespondeu = "1"; }, true);

  /* Linha 3 Stories: barrinhas no topo, uma por fase (0 a 7); só mostram onde ela está, sem tempo correndo */
  function barras(){ var f = document.querySelector(".l2-fase"), m = f && /Fase\s*(\d)/.exec(f.textContent), n = m ? +m[1] : 0;
    var b = document.querySelector(".lz-barras"); if(!b){ b = document.createElement("div"); b.className = "lz-barras"; b.setAttribute("aria-hidden", "true"); b.innerHTML = "<i></i><i></i><i></i><i></i><i></i><i></i><i></i>"; document.body.appendChild(b); }
    if(b.dataset.n === String(n)) return; b.dataset.n = n; b.style.display = n ? "" : "none";
    var l = b.children; for(var i = 0; i < 7; i++) l[i].className = i + 1 < n ? "on" : (i + 1 === n ? "agora" : ""); }
  /* as letras da linha Stories valem por cima das letras que outros arquivos do app põem depois: a folha da Luzia vai para o fim */
  function letrasPorUltimo(){ try{ var k = document.querySelector('link[href*="luzia/luzia.css"]'); if(k) document.head.appendChild(k); }catch(e){} }
  /* Linha 3 Stories · CORES: o app tem dourado e azul-noite espalhados em muitas regras (algumas criadas depois de abrir).
     Aqui cada regra que usa essas cores ganha uma cópia só para a Luzia: dourado de fundo vira lima, dourado de letra,
     borda ou brilho vira lilás, azul-noite vira tinta. O app da Yara não carrega este arquivo. */
  var LZ_PRE = "html.amb-luzia:not(#lz0):not(#lz1)";
  function lzCor(v, prop){
    var letra = prop === "color" || /border|outline|shadow|fill|stroke|caret|decoration/.test(prop);
    return v.replace(/rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\s*\)/g, function(m, r, g, b, a){
      r = +r; g = +g; b = +b; var al = a == null ? 1 : +a, out = null;
      var ouro = r >= 200 && g >= 150 && g <= 230 && b <= 140 && r - b > 110;           /* famílias do dourado (#f5c542, #ffe082, #dca52a...) */
      var noite = r <= 40 && g <= 55 && b >= 35 && b <= 110 && b - r >= 25;             /* azul-noite (#0a1128, #111b3d, #203064...) */
      if(ouro) out = (letra || al < .6) ? [183,156,255] : (r > 250 && g > 215 ? [228,248,140] : (g < 175 ? [196,222,69] : [217,244,91]));
      else if(noite) out = b > 80 ? [40,40,40] : (b > 50 ? [31,31,31] : [18,18,18]);
      if(!out) return m;
      return al >= 1 ? "rgb(" + out.join(", ") + ")" : "rgba(" + out.join(", ") + ", " + al + ")"; });
  }
  function lzSel(sel){ return sel.split(/,(?![^(]*\))/).map(function(x){ x = x.trim(); if(!x) return x;
      if(/^html(?=[.:#\[\s]|$)/.test(x)) return x.replace(/^html/, LZ_PRE);
      if(/^:root/.test(x)) return x.replace(/^:root/, LZ_PRE);
      return LZ_PRE + " " + x; }).join(","); }
  var lzVistas = typeof WeakSet === "function" ? new WeakSet() : null;
  function lzRegras(lista, out){
    for(var i = 0; i < lista.length; i++){ var r = lista[i];
      if(r.cssRules && !r.selectorText){ if(r.media){ var dentro = []; lzRegras(r.cssRules, dentro); if(dentro.length) out.push("@media " + r.media.mediaText + "{" + dentro.join("") + "}"); } continue; }
      if(!r.style || !r.selectorText) continue; var d = [];
      for(var k = 0; k < r.style.length; k++){ var pr = r.style[k]; if(pr.indexOf("--") === 0) continue; var v = r.style.getPropertyValue(pr), imp = r.style.getPropertyPriority(pr) ? "!important" : "";
        if(pr === "font-family" && v){ var f = /fraunces|georgia|serif$/i.test(v.split(",")[0]) && !/sans/i.test(v.split(",")[0]) ? '"Space Grotesk",Inter,system-ui,sans-serif' : (/mono/i.test(v) ? null : 'Inter,system-ui,sans-serif'); if(f) d.push("font-family:" + f + imp); continue; }
        /* as cores entram todas (as que mudam e as que não mudam), com a mesma força da regra original: assim a ordem entre as regras fica igual à da Yara */
        if(!v || !/^(color|background-color|background-image|border-(top|right|bottom|left)-color|box-shadow|text-shadow|outline-color|fill|stroke)$/.test(pr)) continue;
        d.push(pr + ":" + lzCor(v, pr) + imp); }
      /* 17/12 · v14: regra com cor por variável num atalho ("background:var(--k)") volta vazia nas partes, e a cópia sumia.
         Aí a cópia da regra cinza ganhava e as bolinhas "acesas" (audição, Coloque na régua) ficavam apagadas. Agora a cor por variável entra como está */
      ["background","border","border-top","border-right","border-bottom","border-left","border-color","outline"].forEach(function(sh){ var v = r.style.getPropertyValue(sh); if(v && v.indexOf("var(") >= 0) d.push(sh + ":" + v + (r.style.getPropertyPriority(sh) ? "!important" : "")); });
      if(d.length) out.push(lzSel(r.selectorText) + "{" + d.join(";") + "}"); } }
  function lzCores(){ try{
      var el = document.getElementById("lzcores"), novas = [];
      for(var i = 0; i < document.styleSheets.length; i++){ var sh = document.styleSheets[i], no = sh.ownerNode;
        if(no && (no.id === "lzcores" || /luzia\/luzia\.css/.test(no.href || ""))) continue;
        if(lzVistas && lzVistas.has(sh)) continue; var rs; try{ rs = sh.cssRules; }catch(e){ continue; }
        if(lzVistas) lzVistas.add(sh); lzRegras(rs, novas); }
      if(!novas.length) return;
      if(!el){ el = document.createElement("style"); el.id = "lzcores"; }
      el.textContent += novas.join("\n"); document.head.appendChild(el);
    }catch(e){} }
  var lzT = 0; function lzDepois(){ clearTimeout(lzT); lzT = setTimeout(function(){ lzCores(); letrasPorUltimo(); }, 60); }
  try{ new MutationObserver(function(ms){ for(var i = 0; i < ms.length; i++) for(var j = 0; j < ms[i].addedNodes.length; j++){ var nd = ms[i].addedNodes[j]; if(nd.id !== "lzcores" && (nd.nodeName === "STYLE" || (nd.nodeName === "LINK" && !/luzia\/luzia\.css/.test(nd.href || "")))){ lzDepois(); return; } } }).observe(document.documentElement, { childList:true, subtree:true }); }catch(e){}
  if(document.readyState !== "loading") lzDepois(); else document.addEventListener("DOMContentLoaded", lzDepois);
  addEventListener("load", function(){ lzDepois(); setTimeout(lzDepois, 2500); });
  /* ---------- 15/12 · CORREÇÃO DA LUZIA, parte 4: deslizes de tela e de texto (fichas de 14/12) ---------- */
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
     Na Luzia o botão "Ouvir" sai (antes de tocar sozinho) e o texto novo fica aberto, até haver gravação com ele */
  function lzPlanta(){ var v = document.getElementById("plganhouvoz"); if(!v) return; v.remove();
    var l = document.getElementById("plganhouler"); if(l) l.remove(); var p = document.getElementById("plganhoutxt"); if(p) p.hidden = false; }
  /* 15/12 10h (Vera) · F2: "Pareceu mais?" seguido de "Você acertou em cheio": quando ela acertou, a pergunta sai */
  function lzAcertou(){ var rv = document.querySelectorAll("#palco p.revela2"); for(var j = 0; j < rv.length; j++){ var ps = rv[j].nextElementSibling;
      if(!ps || !/acertou em cheio/i.test(ps.textContent || "")) continue; var w = document.createTreeWalker(rv[j], NodeFilter.SHOW_TEXT), n;
      while((n = w.nextNode())) if(n.nodeValue.indexOf("Pareceu mais?") >= 0) n.nodeValue = n.nodeValue.replace(/\s*Pareceu mais\? É que você estava inteira aqui\./, ""); } }
  /* 15/12 13h (Vera) · fim da F3: "Sua régua está montada." vinha em duas telas seguidas. Na tela do resumo da Brisa ela sai */
  function lzRegua3(){ if(!document.querySelector('#palco .rsm[data-fase="3"]')) return;
    [].forEach.call(document.querySelectorAll("#palco h2"), function(h){ if(/^Sua régua está montada\.?$/.test((h.textContent || "").trim())) h.style.display = "none"; }); }
  /* 16/12 20h30 (Daniel, escolha c) · F2 "Você reconhece esse bicho?": sai "Flor" (não é bicho). Entra outro bicho que voa
     (a lista fica dentro do jogo; a troca é no botão, antes de ela ver a pergunta. A resposta certa continua "Borboleta") */
  function lzBicho(){ var bs = document.querySelectorAll("#palco .f2j-escop"); for(var k = 0; k < bs.length; k++) if((bs[k].textContent || "").trim() === "Flor") bs[k].textContent = "Libélula"; }
  /* 16/12 20h30 (Daniel, escolha a) · Entrada: a lista de anos (1997 a 2008) abre rolada em 2002, sem marcar o ano por ela */
  function lzAnos(){ var box = document.getElementById("nanos"); if(!box || box.dataset.lz || box.querySelector(".on")) return;
    var alvo = box.querySelector('[data-a="2002"]'); if(!alvo) return; box.dataset.lz = "1";
    requestAnimationFrame(function(){ box.scrollTop = alvo.offsetTop - box.offsetTop - box.clientHeight / 2 + alvo.offsetHeight / 2; }); }
  /* 16/12 20h30 (Daniel, escolha b) · F2 "Bolinha no ritmo": na Luzia começa no "segurar a bolinha" (o botão passa a oferecer "só tocar"),
     e um toque fora da bolinha não acaba mais o jogo: as 2 primeiras escapadas viram "Quase! Tente de novo." */
  var lzErros = 0;
  function lzBolinha(){ var st = document.getElementById("sotoque"), tr = document.getElementById("tr"); if(!st || !tr || tr.dataset.lz) return;
    tr.dataset.lz = "1"; lzErros = 0; if(/segurar/i.test(st.textContent || "")) st.click();
    tr.addEventListener("pointerdown", function(e){ var b = document.getElementById("b2"); if(!b) return; var r = tr.getBoundingClientRect(), rb = b.getBoundingClientRect();
      var bx = rb.left + rb.width / 2, so = /segurar/i.test((document.getElementById("sotoque") || {}).textContent || "");
      if(Math.abs(e.clientX - bx) <= Math.max(so ? 44 : 30, r.width * (so ? .1 : .07))) return;
      if(lzErros >= 2) return; lzErros++; e.stopImmediatePropagation(); e.preventDefault();
      var res = document.getElementById("res"); if(res) res.innerHTML = '<span class="bom">Quase! Tente de novo.</span>'; }, true); }
  /* 16/12 20h30 (Daniel, escolha d) · F3 "Você lembra de um momento real assim?": a ideia ("Foi numa viagem"…) não avança mais sozinha.
     Ela abre o campo de escrever já com o começo da frase, para ela completar */
  var lzSug = null;
  var lzSugOrig = window.rgMomentoSug;
  /* 21/12 (Ester, erro 3; Daniel 14h05) · a ideia não abre mais o aviso "Antes de escrever".
     Se ela já aceitou escrever antes, a ideia abre o campo com o começo da frase. Se ainda não aceitou, a ideia fica guardada
     como resposta dela e o jogo segue (como era antes): nada se perde */
  function lzPodeEscrever(){ try{ var k = ["7e_regua_teste", "7e_regua"]; for(var x = 0; x < k.length; x++){ var r = JSON.parse(localStorage.getItem(k[x]) || "null"); if(r && r.texto === true && r.atual) return true; } }catch(e){} return false; }
  try{ if(typeof window.rgMomentoConta === "function" && typeof lzSugOrig === "function") window.rgMomentoSug = function(i){
      if(!lzPodeEscrever()) return lzSugOrig(i);
      var bs = document.querySelectorAll("#palco .rg-sugs button"), b = bs[i];
      lzSug = { i:i, t:(b ? (b.innerText || b.textContent || "") : "").replace(/\s+/g, " ").trim(), em:Date.now() }; window.rgMomentoConta(false); lzMomento(); }; }catch(e){}
  function lzMomento(){ if(!lzSug) return; if(Date.now() - lzSug.em > 120000){ lzSug = null; return; }
    var t = document.getElementById("rgtxt"); if(!t || t.value) return; t.value = lzSug.t + " "; lzSug = null;
    try{ t.focus(); t.setSelectionRange(t.value.length, t.value.length); }catch(e){} try{ t.dispatchEvent(new Event("input", { bubbles:true })); }catch(e){} }
  /* 16/12 20h30 (Daniel, escolha h) · F7: a IA escreve as surpresas de manhã e à noite a carta dizia "antes de seguir o dia".
     Na Luzia o texto acompanha a hora do celular */
  var LZ_HORA = [[/antes de (seguir|começar|encarar) o dia/gi, "antes de encerrar o dia"], [/para (seguir|começar) o dia/gi, "para encerrar o dia"], [/(começar|seguir) o dia/gi, "fechar o dia"]];
  function lzF7Hora(){ var h = new Date().getHours(); if(h >= 5 && h < 17) return;
    var cs = document.querySelectorAll("#palco .f7e-carta b, #palco .f7c-palco, #palco .f7e-carta p"); for(var k = 0; k < cs.length; k++){
      var w = document.createTreeWalker(cs[k], NodeFilter.SHOW_TEXT), n; while((n = w.nextNode())){ var v = n.nodeValue, v2 = v;
        LZ_HORA.forEach(function(x){ v2 = v2.replace(x[0], function(m){ return m.charAt(0) !== m.charAt(0).toLowerCase() ? x[1].charAt(0).toUpperCase() + x[1].slice(1) : x[1]; }); }); if(v2 !== v) n.nodeValue = v2; } } }
  /* 16/12 20h30 (Daniel, escolha i; Rita) · vídeo de abertura da Luzia com o som em -16 LUFS (mesma imagem) */
  function lzVideo(){ var v = document.querySelector('video[src*="video-abertura-luzia-v1.mp4"]'); if(!v) return;
    v.setAttribute("src", v.getAttribute("src").replace("video-abertura-luzia-v1.mp4", "video-abertura-luzia-v1-16.mp4")); try{ v.load(); }catch(e){} }
  /* 16/12 20h30 (Daniel, escolha g) · F7: com a surpresa aberta (tela do baú), a tela de baixo aparecia junto ao rolar:
     "Ouvir/Continuar", "Acertei?" e "Quero viver hoje" ao mesmo tempo, e o "Tem mais uma esperando" ficava coberto.
     Na Luzia, enquanto o baú está aberto, só ele aparece (um caminho só: Continuar). Depois vêm a carta, o "Tem mais uma" e as escolhas */
  (function(){ try{ var st = document.createElement("style"); st.id = "lzf7cov";
    st.textContent = "body:has(#f7cov) #palco,body:has(#f7cov) .lz-barras{visibility:hidden!important}body:has(#f7cov){overflow:hidden!important}" +
      "#f7cov{position:fixed!important;inset:0!important;min-height:100vh;min-height:100dvh}" +
      "#palco .f7e-mais{position:relative;z-index:3;margin:14px auto 18px!important}";
    (document.head || document.documentElement).appendChild(st); }catch(e){} })();
  /* ===== 17/12 · SALA DA LUZIA (Daniel, voz: "Pode corrigir aqui nessa conta da Luzia para a gente deixar tudo redondo") =====
     Os 10 erros das testadoras (Vicente, Samuel, Ester, Vera). Tudo só na Luzia; o app da Yara não lê este arquivo.
     A mecânica comum (semana grátis, Recarga, espera da F4) não muda. */
  /* item 2 · fim da F2, "Seus 7 sentidos": o ✓ aparece só em jogo feito de verdade; a bolinha que escapou (nível 0) vira "tentou" */
  function lzFimF2(){ if(typeof SENT === "undefined" || typeof resp === "undefined") return; var rs = document.querySelectorAll("#palco .infog .rotulo");
    for(var k = 0; k < rs.length && k < SENT.length; k++){ var s = SENT[k], em = rs[k].querySelector("em"); if(!em || em.dataset.lz) continue; em.dataset.lz = "1";
      var j = resp["jogo_" + s.id];
      if(j === "completou" && resp[s.id + "_nivel"] === 0) em.textContent = "tentou";
      else if(j !== "completou" && j !== "pulado" && em.textContent === "✓") em.textContent = "—"; } }
  /* item 3 · F2 "Momento do cheiro": um toque logo no começo encerrava o momento ("o tempo acabou na hora").
     Na Luzia, nos primeiros 15 segundos o toque só marca "Sentiu ✓" e o momento continua; depois disso, o toque encerra como antes */
  var LZ_CHEIRO_MIN = 15000;
  function lzCheiro(){ var m = document.getElementById("momento"), h = document.querySelector("#palco h2.jtit");
    if(!m || m.dataset.lzt || !h || !/cheiro/i.test(h.textContent || "")) return; m.dataset.lzt = String(Date.now()); }
  document.addEventListener("pointerdown", function(e){ var m = document.getElementById("momento"); if(!m || !m.dataset.lzt || !m.parentNode) return;
    var t = e.target; if(!t || !m.parentNode.contains(t) || (t.closest && t.closest("button"))) return;
    if(Date.now() - (+m.dataset.lzt) >= LZ_CHEIRO_MIN) return;
    e.stopImmediatePropagation();
    var tq = document.getElementById("tqs"); if(tq){ tq.textContent = "Sentiu ✓ Fique mais um pouquinho."; tq.classList.add("ok"); clearTimeout(tq._lz);
      tq._lz = setTimeout(function(){ if(tq.isConnected){ tq.textContent = "Toque na tela quando sentir."; tq.classList.remove("ok"); } }, 1600); } }, true);
  /* item 4 · F2 "Qual som é mais fino": a tela do nível 2 parecia igual à do 1. Uma linha fixa diz o que mudou */
  function lzAudicao(){ var nb = document.querySelector("#palco .aud-nv"); if(!nb) return; var m = /Nível\s*(\d)/.exec(nb.textContent || ""); if(!m || +m[1] < 2) return;
    var nx = nb.nextElementSibling; if(nx && nx.classList.contains("lz-audica")) return;
    var p = document.createElement("p"); p.className = "lz-audica"; p.textContent = +m[1] === 2 ? "Nível 2: agora os dois sons estão mais perto um do outro." : "Último nível: os dois sons estão quase iguais.";
    nb.parentNode.insertBefore(p, nb.nextSibling); }
  /* item 6 · F3, a tela "Vamos começar" depois do vídeo da Brisa: quando o vídeo acaba, a régua abre sozinha (o botão continua para quem não quer esperar) */
  function lzF3Abre(){ var rot = document.querySelector("#palco .rot"); if(!rot || !/Fase 3/.test(rot.textContent || "")) return;
    var v = document.querySelector("#palco video"); if(!v || v.dataset.lzf3) return;
    var b = [].filter.call(document.querySelectorAll("#palco .btn"), function(x){ return /Vamos começar/.test(x.textContent || ""); })[0]; if(!b) return; v.dataset.lzf3 = "1";
    v.addEventListener("ended", function(){ setTimeout(function(){ if(b.isConnected && v.isConnected) b.click(); }, 1200); }, { once:true }); }
  /* item 7 · F3: "Você completou a sua régua" com a barra em 60%. A barra contava 11 números; a régua da prévia tem 6. Agora ela enche até o fim */
  function lzBarraF3(){ var is = document.querySelectorAll("#palco .rg-barra i"); if(!is.length) return;
    /* 17/12: o RG da Fase 3 fica fechado dentro do fase3-regua.js; aqui a gente lê o que ele guarda no celular (mesma chave) */
    try{ var R = JSON.parse(localStorage.getItem(window.RG_TESTE ? "7e_regua_teste" : "7e_regua") || "null"); if(!R || !R.feitos) return;
      var J = (typeof PREVIA !== "undefined" && PREVIA) ? [10,1,9,7,5,3] : [10,1,9,8,7,6,5,4,3,2,0];   /* = JOGAVEIS (REGUA6 = PREVIA) */
      var f = J.filter(function(n){ return R.feitos[n] != null; }).length, p = f >= J.length ? 100 : (2 + f) / (2 + J.length) * 100, w = p.toFixed(1) + "%";
      for(var k = 0; k < is.length; k++) if(is[k].style.width !== w) is[k].style.width = w; }catch(e){} }
  /* item 9 · F6: as bolinhas do topo não andavam dentro de um jogo ("Rodada 1 de 2", "1 de 3"). A bolinha do jogo de agora enche aos poucos */
  function lzF6Bol(){ var b = document.querySelector("#palco .n6-bol"); if(!b || b.dataset.lz) return; b.dataset.lz = "1";
    var i = b.querySelector("i:not(.on)"); if(!i) return; var mi = document.querySelector("#palco .n6-mini"), m = mi && /(\d+)\s*de\s*(\d+)/.exec(mi.textContent || "");
    var p = m ? Math.round(+m[1] / (+m[2] + 1) * 100) : 50;
    i.classList.add("lz-agora"); i.style.background = "linear-gradient(90deg,#F4ECDC " + p + "%,rgba(244,236,220,.22) " + p + "%)"; }
  /* item 10 · Entrada: "Ao seguir, você concorda" ficava lá embaixo, longe do botão. Agora fica logo acima do "Seguir" */
  function lzPriv(){ var t = document.querySelector("#palco .nasc-tela"); if(!t) return; var p = t.querySelector(".priv");
    var b = [].filter.call(t.querySelectorAll("button.btn"), function(x){ return /seguirNomeAno/.test(x.getAttribute("onclick") || ""); })[0];
    if(!p || !b || p.dataset.lz) return; p.dataset.lz = "1"; p.classList.add("lz-priv"); b.parentNode.insertBefore(p, b); }
  /* 17/12 · Daniel, pergunta 6 da sala ("O do açaí, a comida nova"): F2 "Monte o seu prato" com cardápio jovem.
     Só fotos que já estão no app (nenhuma foto nova). Mesmo jogo: 21 comidas em 3 grupos de 7, escolhe 4, e segue. */
  (function(){ try{ if(typeof JOGOS === "undefined" || !JOGOS.paladar) return; var orig = JOGOS.paladar;
    var G = [["Base", [["arroz","Arroz","prato-arroz.png",1],["feijao","Feijão","prato-feijao.png",1],["macarrao","Macarrão","comida-massa.webp",0],["salada","Salada","comida-salada.webp",0],["mandioca","Mandioca","prato-mandioca.png",1],["ovo-frito","Ovo frito","prato-ovo-frito.png",1],["frutas","Frutas","comida-frutas.webp",0]]],
      ["Principal", [["frango","Frango","comida-frango.webp",0],["bife","Bife","prato-bife.png",1],["peixe","Peixe","comida-peixe.webp",0],["strogonoff","Strogonoff","prato-strogonoff.png",1],["pizza","Pizza","comida-pizza.webp",0],["sushi","Sushi","comida-japonesa.webp",0],["lasanha","Lasanha","prato-lasanha.png",1]]],
      ["Especial", [["acai","Açaí","sabor-acai.png",1],["pastel","Pastel","prato-pastel.png",1],["pao-de-queijo","Pão de queijo","comida-pao-queijo.webp",0],["sorvete","Sorvete","comida-sorvete.webp",0],["chocolate","Chocolate","comida-chocolate.webp",0],["churrasco","Churrasco","comida-carne.webp",0]]]];
    var I = []; G.forEach(function(g){ g[1].forEach(function(x){ I.push(x); }); });
    var achar = function(k){ for(var n = 0; n < I.length; n++) if(I[n][0] === k) return I[n]; return null; };
    var vis = function(x){ return '<img src="' + (x[3] ? CANVA_F : IMG) + x[2] + '" alt=""' + (x[0] === "acai" || x[0] === "fruta-gelada" ? ' class="lz-redonda"' : "") + ">"; };
    function pratoLuzia(s, fim){ var sel = [], NPR = 4, LUG = [["12%","12%"],["54%","10%"],["14%","50%"],["54%","48%"]];
      mostra(cab(s, "Monte um prato com 4 comidas.") + '<div class="mesa" id="mesa"></div><div class="pratonome" id="pn">0 de 4</div>' +
        G.map(function(g){ return '<div class="grupoc">' + g[0] + '</div><div class="ingr">' + g[1].map(function(x){ return '<button data-k="' + x[0] + '">' + vis(x) + x[1] + "</button>"; }).join("") + "</div>"; }).join(""), function(c){
        var mesa = c.querySelector("#mesa"), pn = c.querySelector("#pn");
        var pinta = function(){ mesa.innerHTML = sel.map(function(k, j){ return '<span class="ing" style="left:' + LUG[j][0] + ";top:" + LUG[j][1] + '">' + vis(achar(k)) + "</span>"; }).join("");
          pn.textContent = sel.length === NPR ? "Seu prato: " + sel.map(function(k){ return achar(k)[1].toLowerCase(); }).join(", ").replace(/, ([^,]*)$/, " e $1") + "." : sel.length + " de " + NPR; };
        c.querySelectorAll(".ingr button").forEach(function(b){ b.onclick = function(){ if(sel.length === NPR) return; var k = b.dataset.k, p = sel.indexOf(k); somJogo();
          if(p >= 0){ sel.splice(p, 1); b.classList.remove("sel"); } else { sel.push(k); b.classList.add("sel"); }
          pinta(); if(sel.length === NPR){ resp.paladar_prato = sel.map(function(k){ return achar(k)[1]; }); resp.paladar_cardapio = "luzia";
            mesa.classList.add("pronto"); c.querySelectorAll(".ingr button").forEach(function(x){ if(!x.classList.contains("sel")) x.disabled = true; });
            try{ window.scrollTo({ top: Math.max(0, mesa.getBoundingClientRect().top + window.scrollY - 96), behavior: "smooth" }); }catch(_){}   /* 22/12 · Vera (Luzia 4.1): o prato pronto à vista por 3 s */
            setTimeout(function(){ if(aindaNoJogo(s)){ resp.paladar_viagem = "curta"; fim(true); } }, 3000); } }; }); }); }
    JOGOS.paladar = pratoLuzia;
    if(window.F2J && window.F2J.paladar === orig) window.F2J.paladar = pratoLuzia; }catch(e){ try{ console.warn("prato da Luzia", e); }catch(x){} } })();
  function extras(){ try{ lzVideo(); }catch(e){} try{ lzAnos(); }catch(e){} try{ lzBolinha(); }catch(e){} try{ lzBicho(); }catch(e){} try{ lzMomento(); }catch(e){} try{ lzF7Hora(); }catch(e){} try{ lzPlanta(); }catch(e){} try{ lzAcertou(); }catch(e){} try{ lzRegua3(); }catch(e){} try{ if(document.body) barras(); }catch(e){} try{ lzRepetidos(); }catch(e){} try{ lzFimF2(); }catch(e){} try{ lzCheiro(); }catch(e){} try{ lzAudicao(); }catch(e){} try{ lzF3Abre(); }catch(e){} try{ lzBarraF3(); }catch(e){} try{ lzF6Bol(); }catch(e){} try{ lzPriv(); }catch(e){} var t = document.querySelector("#palco .infotit"); if(t && !t.nextElementSibling.classList.contains("lz-manda")){
    var p = document.createElement("p"); p.className = "lz-manda"; p.textContent = "Salva e manda pra quem te conhece."; t.parentNode.insertBefore(p, t.nextSibling); }
    /* Bento parte B (14/12): na F3 "coloque na régua", a pergunta vem em cima e a foto grande logo abaixo */
    var f = document.querySelector("#palco .rg-colfoto:not(.rg-f4curta)");
    if(f && f.nextElementSibling && f.nextElementSibling.classList.contains("rg-sit")){ f.parentNode.insertBefore(f.nextElementSibling, f); f.classList.add("lz-grande"); } }
  function fotos(no){ if(no.nodeType !== 1) return; fotoEl(no);
    var l = no.querySelectorAll("img[src*='fotos-canva/'],[style*='fotos-canva/'],img[src*='opcoes/tato-1.jpg'],[style*='opcoes/tato-1.jpg']"); for(var i = 0; i < l.length; i++) fotoEl(l[i]); }

  TROCAS.sort(function(a, b){ return b[0].length - a[0].length; });   /* a frase mais longa primeiro */
  function troca(t){ if(!t || t.length < 4) return t; var s = t;
    for(var i = 0; i < TROCAS.length; i++){ if(s.indexOf(TROCAS[i][0]) >= 0) s = s.split(TROCAS[i][0]).join(TROCAS[i][1]); }
    return s; }
  var PULA = { SCRIPT:1, STYLE:1, TEXTAREA:1, INPUT:1, NOSCRIPT:1 };
  function passa(no){
    if(no.nodeType === 3){ var v = no.nodeValue; if(v === no._lz) return; var n = troca(v); no._lz = n; if(n !== v) no.nodeValue = n; return; }   /* _lz: já trocado (não troca duas vezes) */
    if(no.nodeType !== 1 || PULA[no.nodeName]) return;
    for(var f = no.firstChild; f; f = f.nextSibling) passa(f); }
  window.LUZIA_TROCA = troca;
  function liga(){
    passa(document.body); fotos(document.body);
    new MutationObserver(function(ms){ ms.forEach(function(m){
      if(m.type === "characterData") passa(m.target);
      else if(m.type === "attributes") fotoEl(m.target);
      else for(var i = 0; i < m.addedNodes.length; i++){ passa(m.addedNodes[i]); fotos(m.addedNodes[i]); } }); try{ extras(); }catch(e){} })
      .observe(document.body, { childList:true, subtree:true, characterData:true, attributes:true, attributeFilter:["src","style"] }); }
  if(document.body) liga(); else document.addEventListener("DOMContentLoaded", liga);
})();

/* 22/12 · Sala 33 · 6 testadores (K, só no app da Luzia): o azul da Yara aparecia no preto da Luzia
   (botões dos minutos, "Pular" da F2, base das fotos do Duelo). O app olha a cor de fundo de cada coisa da tela:
   fundo azul-noite vira o cinza-escuro da Luzia, com a borda lilás fina. Não mexe em foto, texto nem lugar. */
(function(){
  if(window.AMBIENTE !== "luzia" || window.LZ_SEM_AZUL) return; window.LZ_SEM_AZUL = 1;
  var tm = null;
  function cor(s){ var m = /rgba?\(([^)]+)\)/.exec(s || ""); if(!m) return null; var p = m[1].split(/[\s,\/]+/).filter(Boolean).map(parseFloat); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; }
  function azul(c){ return c && c[3] > 0.15 && c[2] - c[0] >= 22 && c[2] >= c[1] + 8 && c[2] < 175; }
  /* 22/12 · Vera (Luzia 2.1): o azul ainda sobrava nas janelas (por que o tempo voa, Tira-Teima, carta), no baú, nas Texturas e na bolinha do ritmo.
     Agora a varredura olha a tela inteira (não só o #palco), o cinza é o #1F1F1F do cartão da Luzia, e letra azul em fundo claro vira #121212. */
  function claro(c){ return c && c[3] > 0.5 && (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) > 170; }
  function troca(){ tm = null; var L = document.querySelectorAll("body *:not(img):not(svg):not(path):not(video):not(source):not(script):not(style)");
    for(var i = 0; i < L.length; i++){ var e = L[i]; if(e.dataset.lzAzul || !e.getClientRects().length) continue; var cs = getComputedStyle(e);
      if(!e.dataset.lzLetra && azul(cor(cs.color)) && claro(cor(cs.backgroundColor))){ e.style.setProperty("color", "#121212", "important"); e.dataset.lzLetra = "1"; }
      if(azul(cor(cs.backgroundColor))){ e.style.setProperty("background-color", "#1F1F1F", "important"); if(parseFloat(cs.borderTopWidth) > 0) e.style.setProperty("border-color", "rgba(183,156,255,.6)", "important"); e.dataset.lzAzul = "1"; }
      else if(/gradient/.test(cs.backgroundImage) && (cs.backgroundImage.match(/rgba?\([^)]+\)/g) || []).map(cor).some(azul)){
        e.style.setProperty("background-image", cs.backgroundImage.replace(/rgba?\([^)]+\)/g, function(x){ var c = cor(x); return azul(c) ? "rgba(31,31,31," + c[3] + ")" : x; }), "important"); e.dataset.lzAzul = "1"; } } }
  function agenda(){ if(!tm) tm = setTimeout(troca, 160); }
  function liga(){ new MutationObserver(agenda).observe(document.body, { childList:true, subtree:true }); agenda(); }
  if(document.body) liga(); else document.addEventListener("DOMContentLoaded", liga);
})();

/* 22/12 · Vera (Luzia 3.5): a capa abria rolada, com a mandala cortada. Ao abrir, a tela vai para o topo. */
(function(){
  if(window.AMBIENTE !== "luzia" || window.LZ_TOPO) return; window.LZ_TOPO = 1;
  try{ if("scrollRestoration" in history) history.scrollRestoration = "manual"; }catch(e){}
  function topo(){ try{ window.scrollTo(0, 0); }catch(e){} }
  topo(); document.addEventListener("DOMContentLoaded", topo); window.addEventListener("load", function(){ topo(); setTimeout(topo, 300); });
})();

/* 22/12 · Vera (Luzia 4.5): com o som do app desligado, o jogo dos sons e o momento de olhos fechados mandavam ouvir sem avisar.
   Agora aparece "Ligue o som para este jogo", com o botão que liga (o mesmo "Som" do topo). */
(function(){
  if(window.AMBIENTE !== "luzia" || window.LZ_SOM) return; window.LZ_SOM = 1;
  var tm = null;
  function desligado(){ try{ return localStorage.getItem("7e_musica") === "0"; }catch(e){ return false; } }
  function confere(){ tm = null; var p = document.getElementById("palco"); if(!p) return;
    var jogo = p.querySelector(".aud-nv, #momento"), av = p.querySelector(".lz-ligasom");
    if(!jogo || !desligado()){ if(av) av.remove(); return; }
    if(av) return;
    var d = document.createElement("div"); d.className = "lz-ligasom"; d.setAttribute("role", "status");
    d.innerHTML = '<p>Ligue o som para este jogo.</p><button type="button" class="btn">Ligar o som</button>';
    d.querySelector("button").onclick = function(){ var b = document.getElementById("musicabtn"); if(b && desligado()) b.click(); d.remove(); };
    p.insertBefore(d, p.firstChild); }
  function agenda(){ if(!tm) tm = setTimeout(confere, 150); }
  function liga(){ var p = document.getElementById("palco"); new MutationObserver(agenda).observe(p || document.body, { childList:true, subtree:!p }); document.addEventListener("click", agenda, true); agenda(); }
  var css = document.createElement("style");
  css.textContent = ".lz-ligasom{background:#1F1F1F;border:1px solid rgba(183,156,255,.6);border-radius:16px;padding:12px 14px;margin:6px 0 12px;text-align:center}.lz-ligasom p{margin:0 0 8px;font-size:19px;color:#fff}.lz-ligasom .btn{min-height:56px}";
  document.head.appendChild(css);
  if(document.readyState !== "loading") liga(); else document.addEventListener("DOMContentLoaded", liga);
})();
