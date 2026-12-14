/* =====================================================================
   7entidos · CONTA ÚNICA no app (14/12, decisão do Daniel 20h28) · DESLIGADA até o ok do Daniel
   A mesma conta (e-mail + senha) no 7entidos e no 7entidos Kids, com o mesmo plano.
   - Este arquivo NÃO está ligado no app (o app da Yara está congelado). Para testar num celular:
     abrir com ?conta=1 (fica ligado só nesse aparelho) ou window.CONTA_LIGADA = true antes de carregar.
   - Entrar: fala com o servidor 7entidos-conta. A senha só viaja para o servidor (https) e não fica no celular;
     no celular fica só a "sessão" (um número aleatório) em "7e_conta".
   - Plano: o que a conta tiver vira mais um caminho do plano ("conta") no plano-origens.js;
     o app continua lendo "7e_plano" como sempre.
   - Compra feita neste celular pela Play: se a pessoa entrou na conta, o recibo é preso à conta
     (o servidor confere no Google). Assim o Kids vê o mesmo plano.
   - Regras: caixas de consentimento desmarcadas; letra de 18 px; botões de 56 px; nada de link para site ou preço.
   ===================================================================== */
(function(){
var SERVIDOR = "https://7entidos-conta.buck-0ab.workers.dev";
var K = "7e_conta", K_LIGA = "7e_conta_ligada", K_PLAY = "7e_play", K_PASSES = "7e_play_passes", K_VINC = "7e_conta_vinculos";
function ler(k){ try{ return JSON.parse(localStorage.getItem(k) || "null"); }catch(e){ return null; } }
function grava(k,v){ try{ if(v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
try{ if(/[?&]conta=1\b/.test(location.search)) localStorage.setItem(K_LIGA, "1"); }catch(e){}
function ligada(){ try{ return window.CONTA_LIGADA === true || localStorage.getItem(K_LIGA) === "1"; }catch(e){ return false; } }

function pede(caminho, corpo, sessao){
  var h = { "Content-Type": "application/json" }; if(sessao) h.Authorization = "Bearer " + sessao;
  return fetch(SERVIDOR + caminho, { method: corpo ? "POST" : "GET", headers: h, body: corpo ? JSON.stringify(corpo) : undefined })
    .then(function(r){ return r.json().catch(function(){ return { ok:false, erro:"sem_resposta" }; }).then(function(d){ d.status = r.status; return d; }); })
    .catch(function(){ return { ok:false, erro:"sem_internet" }; });
}
function aplica(d){
  if(!d || !d.tipo || !d.ate) return;
  if(window.PLANO7E && PLANO7E.grava) PLANO7E.grava("conta", { tipo: d.tipo, ate: d.ate });
  else { var p = ler("7e_plano"); if(!p || Date.parse(p.ate||0) < Date.parse(d.ate)) grava("7e_plano", { tipo: d.tipo, ate: d.ate, origem: "conta" }); }
}
function guardaSessao(d){ if(d && d.ok && d.sessao){ grava(K, { sessao: d.sessao, email: d.email }); aplica(d.direito); vincularDaqui(); } return d; }

/* Prende à conta as compras da Play feitas NESTE celular (uma vez por recibo) */
function vincularDaqui(){
  var s = ler(K); if(!s) return Promise.resolve(null);
  var feitos = ler(K_VINC) || {}, pedidos = [];
  var play = ler(K_PLAY); if(play && play.token && !feitos[play.token]) pedidos.push({ token: play.token, produto: play.produto });
  var passes = (ler(K_PASSES) || []).filter(function(p){ return p && p.token && !feitos[p.token]; });
  if(passes.length) pedidos.push({ passes: passes.map(function(p){ return { token: p.token, produto: p.produto }; }) });
  return pedidos.reduce(function(cad, corpo){
    return cad.then(function(){ return pede("/conta/vincular", corpo, s.sessao).then(function(d){
      if(d.ok){ aplica(d.direito); (corpo.passes || [corpo]).forEach(function(x){ feitos[x.token] = 1; }); grava(K_VINC, feitos); }
    }); });
  }, Promise.resolve());
}

var API = window.CONTA = {
  ligada: ligada,
  email: function(){ var s = ler(K); return s ? s.email : null; },
  criar: function(email, senha, aceito, adulto){ return pede("/conta/criar", { email: email, senha: senha, aceito: aceito === true, adulto: adulto === true }).then(guardaSessao); },
  entrar: function(email, senha){ return pede("/conta/entrar", { email: email, senha: senha }).then(guardaSessao); },
  sair: function(){ var s = ler(K); grava(K, null); grava(K_VINC, null); return s ? pede("/conta/sair", {}, s.sessao) : Promise.resolve({ ok:true }); },
  direito: function(){ var s = ler(K); if(!s) return Promise.resolve(null);
    return pede("/conta/direito", null, s.sessao).then(function(d){ if(d.status === 401) grava(K, null); if(d.ok) aplica(d.direito); return d.ok ? d.direito : null; }); },
  vincular: vincularDaqui,
  abrir: abrirTela
};

var MSG = { email_invalido:"Confira o e-mail.", senha_curta:"A senha precisa ter pelo menos 8 letras ou números.", falta_consentimento:"Para criar a conta, marque as duas caixas.",
  ja_existe:"Este e-mail já tem conta. Toque em Entrar.", email_ou_senha:"E-mail ou senha não conferem.", muitas_tentativas:"Muitas tentativas. Espere 15 minutos.",
  sem_internet:"Sem internet agora. Tente de novo daqui a pouco." };

/* Tela simples de entrar / criar conta (letra 18 px, botões 56 px, caixas desmarcadas) */
function abrirTela(){
  if(document.getElementById("conta7e")) return;
  var el = document.createElement("div"); el.id = "conta7e";
  el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "Sua conta");
  el.innerHTML = '<style>#conta7e{position:fixed;inset:0;z-index:9999;background:rgba(10,17,40,.92);display:flex;align-items:center;justify-content:center;padding:16px;font-size:18px}'
   + '#conta7e .cx{background:#F4ECDC;color:#0A1128;border-radius:18px;padding:22px;max-width:420px;width:100%}'
   + '#conta7e h2{margin:0 0 6px;font-size:24px}#conta7e p{margin:6px 0 12px;line-height:1.4}'
   + '#conta7e label{display:block;margin:10px 0 4px}#conta7e input[type=email],#conta7e input[type=password]{width:100%;box-sizing:border-box;min-height:56px;font-size:18px;border-radius:12px;border:2px solid #0A1128;padding:0 14px}'
   + '#conta7e .ck{display:flex;gap:10px;align-items:flex-start;margin:12px 0}#conta7e .ck input{width:28px;height:28px;flex:none;margin-top:2px}'
   + '#conta7e button{display:block;width:100%;min-height:56px;font-size:18px;border-radius:14px;margin-top:10px;border:0;cursor:pointer}'
   + '#conta7e .pri{background:#F5C542;color:#0A1128;font-weight:700}#conta7e .sec{background:transparent;color:#0A1128;border:2px solid #0A1128}'
   + '#conta7e .msg{min-height:26px;color:#8a1c1c;margin-top:8px}</style>'
   + '<div class="cx"><h2>Sua conta</h2><p>A mesma conta vale no 7entidos e no 7entidos Kids, com o mesmo plano.</p>'
   + '<label for="c7e-email">E-mail</label><input id="c7e-email" type="email" autocomplete="email" inputmode="email">'
   + '<label for="c7e-senha">Senha</label><input id="c7e-senha" type="password" autocomplete="current-password">'
   + '<div class="ck"><input id="c7e-adulto" type="checkbox"><label for="c7e-adulto" style="margin:0">Tenho 18 anos ou mais.</label></div>'
   + '<div class="ck"><input id="c7e-aceito" type="checkbox"><label for="c7e-aceito" style="margin:0">Aceito que o 7entidos guarde meu e-mail para a conta e o plano funcionarem.</label></div>'
   + '<div class="msg" aria-live="polite"></div>'
   + '<button class="pri" data-a="entrar">Entrar</button><button class="sec" data-a="criar">Criar conta</button><button class="sec" data-a="fechar">Agora não</button></div>';
  document.body.appendChild(el);
  var msg = el.querySelector(".msg");
  function v(id){ return el.querySelector("#" + id); }
  el.addEventListener("click", function(e){
    var a = e.target && e.target.getAttribute("data-a"); if(!a) return;
    if(a === "fechar") return el.remove();
    var email = v("c7e-email").value, senha = v("c7e-senha").value;
    msg.textContent = "Um momento…";
    var p = a === "entrar" ? API.entrar(email, senha) : API.criar(email, senha, v("c7e-aceito").checked, v("c7e-adulto").checked);
    p.then(function(d){ if(d && d.ok){ msg.textContent = ""; el.remove(); } else msg.textContent = MSG[d && d.erro] || "Não deu certo agora. Tente de novo."; });
  });
}

/* Ao abrir: se ligada e com conta, confere o plano (no máximo a cada 6 horas) e prende compras novas */
if(ligada()){
  var ult = 0; try{ ult = Number(localStorage.getItem("7e_conta_visto")) || 0; }catch(e){}
  if(ler(K) && Date.now() - ult > 6 * 3600e3){ try{ localStorage.setItem("7e_conta_visto", String(Date.now())); }catch(e){} API.direito().then(vincularDaqui); }
}
})();
