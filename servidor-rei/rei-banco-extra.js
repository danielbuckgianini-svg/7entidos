/* =====================================================================
   7entidos · O CORINGA REI · BANCO EXTRA (08/12)
   Mais ideias por sentido e por tema, nos mesmos 4 degraus (1 ela consigo · 2 a casa · 3 alguém · 4 bairro/cidade),
   para dar 5 surpresas novas por dia sem repetir em 14 dias. TEXTOS PROVISÓRIOS (pendência "decidir" na Central).
   Carregar DEPOIS de rei-logica.js: junta as ideias nos bancos dele.
   ===================================================================== */
(function(raiz){
var MAIS_B = {
  visao:[ ["olhe pela janela e procure a coisa mais bonita que dá para ver dali","repare na luz do sol batendo em alguma coisa da casa"],
          ["coloque uma flor ou uma folha num copo com água à vista","arrume a mesa com uma toalha ou um pano bonito"],
          ["mostre a alguém uma foto antiga de que você gosta","chame alguém para olhar o céu do fim da tarde com você"],
          [{t:"passe por uma rua com casas antigas e repare nas janelas",fora:true},{t:"visite uma praça e procure a árvore mais bonita",fora:true}] ],
  audicao:[ ["escute uma música inteira de olhos fechados","preste atenção no som da água enquanto ela cai"],
          ["deixe um rádio tocando baixinho num canto da casa","coloque para tocar uma música que você não ouve faz tempo"],
          ["cante uma música junto com alguém","ligue para alguém só para ouvir a voz dele"],
          [{t:"escute o barulho do mar ou do vento por uns minutos",fora:true},{t:"entre numa igreja ou num lugar quieto e escute o silêncio",fora:true}] ],
  tato:[ ["passe um creme nas mãos devagar, sentindo cada dedo","segure uma xícara quente com as duas mãos"],
          ["vista hoje a roupa mais macia que você tem","deixe uma almofada gostosa no lugar onde você senta"],
          ["faça um carinho demorado num bicho ou numa pessoa querida","penteie o cabelo de alguém com calma"],
          [{t:"coloque os pés na água do mar ou de uma fonte",fora:true},{t:"sinta a areia ou a grama com as mãos",fora:true}] ],
  olfato:[ ["cheire uma fruta antes de comer","sinta o cheiro da roupa limpa ao dobrar"],
          ["acenda uma vela ou um incenso de cheiro suave","coloque umas gotas de perfume no travesseiro"],
          ["dê para alguém um cheiro bom para guardar na gaveta","cozinhe algo cheiroso e chame alguém para sentir"],
          [{t:"passe perto de uma floricultura e sinta o cheiro",fora:true},{t:"sinta o cheiro da chuva ou da terra molhada lá fora",fora:true}] ],
  paladar:[ ["tome o café de hoje em silêncio, sentindo o gosto","coma um pedaço de chocolate bem devagar"],
          ["faça hoje uma receita simples que você ama","arrume o prato bonito, mesmo comendo sozinha"],
          ["convide alguém para um café da tarde","faça um bolo e leve um pedaço para alguém"],
          [{t:"tome um caldo de cana ou um suco num lugar novo",fora:true},{t:"prove um doce de uma confeitaria que você não conhece",fora:true}] ],
  equilibrio:[ ["fique na ponta dos pés por alguns segundos, devagar","balance o corpo de um lado para o outro com uma música calma"],
          ["mude um móvel de lugar e veja o espaço novo","ande descalça pela casa um pouco"],
          ["chame alguém para uma volta no quarteirão","ensine a alguém um passo de dança antigo"],
          [{t:"ande de bicicleta ou de balanço numa praça",fora:true},{t:"caminhe sem pressa num lugar aberto perto de você",fora:true}] ],
  corpo:[ ["alongue os braços para cima como quem acorda","massageie as mãos devagar por um minuto"],
          ["deite no chão da sala e sinta as costas apoiadas","prepare um escalda-pés com água morna"],
          ["caminhe um pouco ao lado de alguém querido","proponha a alguém um alongamento de 3 minutos"],
          [{t:"faça uma caminhada curta à sombra das árvores",fora:true},{t:"sente num banco ao sol da manhã por uns minutos",fora:true}] ]
};
var MAIS_BT = {
  natureza:[ ["procure um passarinho da janela","toque a terra de um vaso com os dedos"],["regue as plantas com calma, uma por uma","plante uma semente num copinho"],["dê uma mudinha de planta para alguém","mostre a alguém uma flor bonita que você viu"],[{t:"vá até um lugar com verde perto de você, só para olhar",fora:true},{t:"procure uma árvore florida no bairro",fora:true}] ],
  pessoas:[ ["escreva o nome de 3 pessoas que te fazem bem","olhe uma foto de alguém querido"],["prepare algo gostoso pensando em alguém da casa","deixe um bilhete carinhoso para alguém de casa"],["mande uma mensagem de bom dia para alguém","convide alguém para um café"],[{t:"cumprimente pelo nome alguém do seu caminho",fora:true},{t:"visite alguém que mora perto",fora:true}] ],
  aconchego:[ ["enrole-se numa manta por uns minutos","tome algo quente devagar, olhando pela janela"],["arrume a cama com capricho","acenda uma luz amarela e baixa à noite"],["chame alguém para ver um filme juntinho","prepare um lanche quentinho para dividir"],[{t:"sente num lugar tranquilo do bairro com uma bebida quente",fora:true},{t:"passe numa livraria ou num lugar calmo sem pressa",fora:true}] ],
  calma:[ ["respire devagar contando até 4 na entrada e na saída","olhe para o céu por um minuto sem pensar em nada"],["arrume uma gaveta com calma, sem pressa","deixe o celular em outro cômodo por meia hora"],["sente com alguém em silêncio por uns minutos","faça uma tarefa devagar junto com alguém"],[{t:"sente num banco de praça e só olhe em volta",fora:true},{t:"vá até um lugar com água e fique quieta um pouco",fora:true}] ],
  alegria:[ ["lembre de uma coisa engraçada e ria sozinha","cante alto uma música de que você gosta"],["coloque uma roupa colorida hoje","enfeite um cantinho da casa com algo alegre"],["conte uma história engraçada para alguém","faça uma brincadeira com alguém de casa"],[{t:"vá a uma feira ou a um lugar movimentado do bairro",fora:true},{t:"dance numa festa ou num baile do bairro",fora:true}] ],
  memoria:[ ["lembre de um cheiro da sua infância","escute uma música da sua juventude"],["faça uma receita da sua mãe ou da sua avó","arrume uma caixinha com lembranças boas"],["mostre a alguém uma foto e conte a história dela","pergunte a alguém mais velho uma lembrança boa"],[{t:"passe pela rua onde você morou ou estudou",fora:true},{t:"visite um lugar antigo da cidade",fora:true}] ]
};
function junta(banco, mais){ Object.keys(mais).forEach(function(k){ banco[k] = banco[k] || [[],[],[],[]];
  mais[k].forEach(function(nivel, i){ banco[k][i] = banco[k][i] || []; nivel.forEach(function(x){ banco[k][i].push(typeof x === "string" ? { t:x } : x); }); }); }); }
if(raiz.REI && raiz.REI._bancos){ junta(raiz.REI._bancos.B, MAIS_B); junta(raiz.REI._bancos.BT, MAIS_BT); raiz.REI.versao += "+extra"; }
})(typeof self !== "undefined" ? self : globalThis);
