// servidor-pagamentos/worker.js
var NATAL = {
  relacoes: ["filho", "mae", "conjuge", "pai", "irmao", "amigo"],
  // "amigo" = Amiga / Amigo (01/12: o comercial de Natal mostra o presente para uma amiga)
  embrulhos: ["classico", "aconchego", "brilho"],
  // Sem gênero (decisão do Daniel, 30/11): quem recebe pode ser homem ou mulher.
  qualidades: ["For\xE7a", "Generosidade", "Sabedoria", "Carinho", "Garra", "Alegria", "Coragem", "Paci\xEAncia", "Bom humor", "Inspira\xE7\xE3o"],
  maxQualidades: 3,
  recadoPadrao: "Feliz Natal! Agora \xE9 a sua vez.",
  maxNome: 40,
  maxRecado: 140,
  // cartão "Escrever do meu jeito" (decisão do Daniel, 01/12)
  dataNatal: Date.parse("2026-12-25T00:00:00-03:00"),
  // 25/12, meia-noite no horário de Brasília
  diasAguardando: 3,
  // presente não pago some sozinho depois de 3 dias
  diasDepoisDeAberto: 90,
  // depois de aberto, o registro (já sem nomes) some em 90 dias
  diasPagoSemAbrir: 120,
  // pago e nunca aberto: os NOMES, o recado e as qualidades somem em 120 dias (natalpessoal:TOKEN)
  // 02/12 (Daniel): sem prazo para ativar. O presente pago (sem os dados pessoais) fica guardado até ser aberto.
  camposPessoais: ["de_nome", "para_nome", "recado", "qualidades"]
};
var CUPONS = { VOLTEI: { valor: 14.9, escolhas: ["pro-mensal"], ate: Date.parse("2026-12-21T02:59:59Z") } };
var RECADO = {
  maxBytes: 2 * 1024 * 1024,
  // ~60 s de áudio com folga
  dias: 30,
  tipos: { "audio/webm": "webm", "audio/ogg": "ogg", "audio/mp4": "m4a", "audio/x-m4a": "m4a", "audio/aac": "aac", "audio/mpeg": "mp3" }
};
var PLAY = {
  pacote: "br.com.setentidos.app",
  // Cada identificador é UMA assinatura no Play Console, com UM plano básico (o Google, dentro deste
  // tipo de app, sempre usa o primeiro plano de cada assinatura).
  produtos: { pro_mensal: "pro", pro_anual: "pro", premium_mensal: "premium", premium_anual: "premium" },
  // 05/12 · PASSE de 30 dias: passe_pro_30 e passe_premium_30 são PRODUTOS AVULSOS (compra única, sem renovação).
  // Cada compra vale 30 dias. Comprar de novo antes de acabar = RECARREGAR: os dias somam (começa quando o anterior acaba).
  // O servidor "consome" a compra no Google (isso também confirma o pagamento) para a pessoa poder comprar de novo.
  passes: { passe_pro_30: "pro", passe_premium_30: "premium" },
  diasPasse: 30
};
var MAX_PASSES = 24;
var TOKEN_PLAY_VALIDO = /^[A-Za-z0-9._:-]{20,600}$/;
var API_PLAY = "https://androidpublisher.googleapis.com/androidpublisher/v3/applications/";
function b64url(bytes) {
  let s = "";
  const b = bytes instanceof Uint8Array ? bytes : new TextEncoder().encode(bytes);
  for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
var tokenGoogleGuardado = null;
async function tokenGoogle(env, agora = Date.now()) {
  if (tokenGoogleGuardado && tokenGoogleGuardado.vence > agora + 6e4) return tokenGoogleGuardado.valor;
  let conta;
  try {
    conta = JSON.parse(env.GOOGLE_PLAY_CONTA || "");
  } catch (e) {
    conta = null;
  }
  if (!conta || !conta.client_email || !conta.private_key) throw new Error("google_play_nao_configurado");
  const pem = conta.private_key.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const chave = await crypto.subtle.importKey("pkcs8", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const iat = Math.floor(agora / 1e3);
  const corpo = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" })) + "." + b64url(JSON.stringify({
    iss: conta.client_email,
    scope: "https://www.googleapis.com/auth/androidpublisher",
    aud: "https://oauth2.googleapis.com/token",
    iat,
    exp: iat + 3600
  }));
  const assinatura = new Uint8Array(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", chave, new TextEncoder().encode(corpo)));
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=" + encodeURIComponent("urn:ietf:params:oauth:grant-type:jwt-bearer") + "&assertion=" + corpo + "." + b64url(assinatura)
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.access_token) throw new Error("google_token_" + r.status);
  tokenGoogleGuardado = { valor: d.access_token, vence: agora + (Number(d.expires_in) || 3600) * 1e3 };
  return d.access_token;
}
function lerAssinaturaPlay(dados) {
  if (!dados || !Array.isArray(dados.lineItems)) return { ok: false, erro: "nao_encontrada" };
  if (dados.subscriptionState === "SUBSCRIPTION_STATE_PENDING") return { ok: false, erro: "pendente" };
  let melhor = null;
  for (const item of dados.lineItems) {
    const tipo = PLAY.produtos[item && item.productId];
    const ate = Date.parse(item && item.expiryTime);
    if (!tipo || isNaN(ate)) continue;
    if (!melhor || ate > melhor.ate) melhor = { tipo, ate, produto: item.productId, renova: !!(item.autoRenewingPlan && item.autoRenewingPlan.autoRenewEnabled) };
  }
  if (!melhor) return { ok: false, erro: "produto_desconhecido" };
  return {
    ok: true,
    tipo: melhor.tipo,
    ate: new Date(melhor.ate).toISOString(),
    produto: melhor.produto,
    renova: melhor.renova,
    estado: String(dados.subscriptionState || "").replace("SUBSCRIPTION_STATE_", "").toLowerCase(),
    teste: !!dados.testPurchase,
    precisaConfirmar: dados.acknowledgementState === "ACKNOWLEDGEMENT_STATE_PENDING"
  };
}
async function verificarPlay(env, token) {
  token = String(token || "").trim();
  if (!TOKEN_PLAY_VALIDO.test(token)) return { status: 400, dados: { ok: false, erro: "token_invalido" } };
  const acesso = await tokenGoogle(env);
  const base = API_PLAY + PLAY.pacote + "/purchases/";
  const r = await fetch(base + "subscriptionsv2/tokens/" + encodeURIComponent(token), { headers: { Authorization: "Bearer " + acesso } });
  if (r.status === 404 || r.status === 410 || r.status === 400) return { status: 404, dados: { ok: false, erro: "nao_encontrada" } };
  if (!r.ok) throw new Error("google_play_" + r.status);
  const a = lerAssinaturaPlay(await r.json());
  if (!a.ok) return { status: a.erro === "pendente" ? 202 : 404, dados: a };
  if (a.precisaConfirmar && Date.parse(a.ate) > Date.now()) {
    const c = await fetch(base + "subscriptions/" + encodeURIComponent(a.produto) + "/tokens/" + encodeURIComponent(token) + ":acknowledge", {
      method: "POST",
      headers: { Authorization: "Bearer " + acesso, "Content-Type": "application/json" },
      body: "{}"
    });
    if (!c.ok) console.log("play_confirmar_falhou", c.status);
    else if (env.PRESENTES) {
      try {
        const dia = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10), k = "play:dia:" + dia + ":" + a.produto + (a.teste ? ":teste" : "");
        await env.PRESENTES.put(k, String((Number(await env.PRESENTES.get(k)) || 0) + 1));
      } catch (e) {
      }
    }
  }
  const { precisaConfirmar, ...dados } = a;
  return { status: 200, dados };
}
function somarPasses(compras, agora = Date.now()) {
  const DIA = 864e5, ok = compras.filter((c) => c && c.estado === 0 && PLAY.passes[c.produto] && !isNaN(c.quando)).sort((a, b) => a.quando - b.quando);
  if (!ok.length) return null;
  const fim = { pro: 0, premium: 0 };
  for (const c of ok) {
    const t = PLAY.passes[c.produto];
    c.inicio = Math.max(fim[t], c.quando);
    fim[t] = c.inicio + PLAY.diasPasse * DIA;
    c.fim = fim[t];
  }
  const tipo = fim.premium > agora ? "premium" : fim.pro > agora ? "pro" : fim.premium >= fim.pro ? "premium" : "pro";
  const ultimo = ok.filter((c) => PLAY.passes[c.produto] === tipo).pop();
  return {
    ok: true,
    tipo,
    ate: new Date(fim[tipo]).toISOString(),
    produto: ultimo.produto,
    renova: false,
    estado: fim[tipo] > agora ? "ativa" : "vencida",
    teste: ok.some((c) => c.teste),
    passe: true
  };
}
async function chaveRecarga(token) {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(token)));
  return "recarga:" + [...new Uint8Array(h)].slice(0, 16).map((x) => x.toString(16).padStart(2, "0")).join("");
}
async function guardarRecargas(env, compras, lista) {
  try {
    for (let i = 0; i < compras.length; i++) {
      const c = compras[i];
      if (!c || c.estado !== 0 || !c.fim) continue;
      const k = await chaveRecarga(lista[i].token);
      const dados = JSON.stringify({ tipo: PLAY.passes[c.produto], inicio: new Date(c.inicio).toISOString(), fim: new Date(c.fim).toISOString() });
      if (await env.PRESENTES.get(k) === dados) continue;
      const vida = Math.max(60, Math.ceil((c.fim - Date.now()) / 1e3) + 60 * 86400);
      await env.PRESENTES.put(k, dados, { expirationTtl: vida });
    }
  } catch (e) {
    console.log("recarga_guardar_falhou");
  }
}
async function verificarPasses(env, lista) {
  lista = (Array.isArray(lista) ? lista : []).filter((x) => x && PLAY.passes[x.produto] && TOKEN_PLAY_VALIDO.test(String(x.token || "")));
  const vistos = /* @__PURE__ */ new Set();
  lista = lista.filter((x) => !vistos.has(x.token) && vistos.add(x.token)).slice(-MAX_PASSES);
  if (!lista.length) return { status: 400, dados: { ok: false, erro: "token_invalido" } };
  const acesso = await tokenGoogle(env);
  const base = API_PLAY + PLAY.pacote + "/purchases/products/";
  let pendente = false;
  const compras = await Promise.all(lista.map(async (x) => {
    const url = base + encodeURIComponent(x.produto) + "/tokens/" + encodeURIComponent(x.token);
    const r = await fetch(url, { headers: { Authorization: "Bearer " + acesso } });
    if (r.status === 404 || r.status === 410 || r.status === 400) return null;
    if (!r.ok) throw new Error("google_play_" + r.status);
    const d = await r.json();
    const estado = Number(d.purchaseState);
    if (estado === 2) pendente = true;
    const c = { produto: x.produto, estado, quando: Number(d.purchaseTimeMillis), teste: d.purchaseType === 0 };
    if (estado === 0 && Number(d.consumptionState) === 0) {
      const k = await fetch(url + ":consume", { method: "POST", headers: { Authorization: "Bearer " + acesso, "Content-Type": "application/json" }, body: "{}" });
      if (!k.ok) console.log("play_consumir_falhou", k.status);
      else if (env.PRESENTES) {
        try {
          const dia = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10), kk = "play:dia:" + dia + ":" + x.produto + (c.teste ? ":teste" : "");
          await env.PRESENTES.put(kk, String((Number(await env.PRESENTES.get(kk)) || 0) + 1));
        } catch (e) {
        }
      }
    }
    return c;
  }));
  const s = somarPasses(compras.filter(Boolean));
  if (s && env.PRESENTES) await guardarRecargas(env, compras, lista);
  if (!s) return { status: pendente ? 202 : 404, dados: { ok: false, erro: pendente ? "pendente" : "nao_encontrada" } };
  return { status: 200, dados: s };
}

// servidor-conta/worker.js
var ORIGENS = ["https://7entidos.com.br", "https://www.7entidos.com.br"];
var ITER = 1e5;
var SESSAO_DIAS = 90;
var MAX_TENTATIVAS = 8;
var JANELA_TENTATIVAS = 15 * 60;
var REVER_HORAS = 6;
var MAX_COMPRAS = 30;
var EMAIL_OK = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/;
var VERSAO_TERMO = "conta-1412";
var enc = new TextEncoder();
var hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
async function sha(s) {
  return hex(await crypto.subtle.digest("SHA-256", enc.encode(String(s))));
}
function aleatorio(n = 32) {
  const b = new Uint8Array(n);
  crypto.getRandomValues(b);
  return hex(b);
}
function igual(a, b) {
  a = String(a);
  b = String(b);
  if (a.length !== b.length) return false;
  let x = 0;
  for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return x === 0;
}
async function embaralhar(senha, sal, iter = ITER) {
  const chave = await crypto.subtle.importKey("raw", enc.encode(senha), "PBKDF2", false, ["deriveBits"]);
  return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: enc.encode(sal), iterations: iter }, chave, 256));
}
function limparEmail(e) {
  e = String(e || "").trim().toLowerCase();
  return EMAIL_OK.test(e) ? e : null;
}
var chaveConta = async (email) => "u:" + await sha("conta:" + email);
var chaveSessao = async (t) => "s:" + await sha("sessao:" + t);
var chaveTent = async (email) => "t:" + await sha("tent:" + email);
async function lerJSON(kv, k) {
  const v = await kv.get(k);
  if (!v) return null;
  try {
    return JSON.parse(v);
  } catch (e) {
    return null;
  }
}
function juntarDireito(itens, agora = Date.now()) {
  const fim = { pro: 0, premium: 0 };
  for (const i of itens) if (i && i.ok && fim[i.tipo] !== void 0) fim[i.tipo] = Math.max(fim[i.tipo], Date.parse(i.ate) || 0);
  if (!fim.pro && !fim.premium) return null;
  const tipo = fim.premium > agora ? "premium" : fim.pro > agora ? "pro" : fim.premium >= fim.pro ? "premium" : "pro";
  return { tipo, ate: new Date(fim[tipo]).toISOString(), ativo: fim[tipo] > agora };
}
async function conferirCompras(env, compras) {
  const subs = compras.filter((c) => c.tipo === "sub"), passes = compras.filter((c) => c.tipo === "passe");
  const res = [];
  for (const c of subs) {
    const r = await verificarPlay(env, c.token);
    if (r.status === 200) res.push(r.dados);
  }
  if (passes.length) {
    const r = await verificarPasses(env, passes.map((c) => ({ token: c.token, produto: c.produto })));
    if (r.status === 200) res.push(r.dados);
  }
  return juntarDireito(res);
}
async function direitoAtual(env, conta, forcar = false) {
  const visto = conta.direito && Date.parse(conta.direito.conferido || 0);
  const venceu = conta.direito && Date.parse(conta.direito.ate) < Date.now();
  if (!forcar && conta.direito && !venceu && Date.now() - visto < REVER_HORAS * 36e5) return conta.direito;
  if (!conta.compras || !conta.compras.length) return conta.direito || null;
  try {
    const d = await conferirCompras(env, conta.compras);
    conta.direito = d ? { ...d, conferido: (/* @__PURE__ */ new Date()).toISOString() } : null;
    return conta.direito;
  } catch (e) {
    console.log("conta_conferir_falhou");
    return conta.direito || null;
  }
}
function resposta(dados, status, origem) {
  const h = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
  if (ORIGENS.includes(origem)) {
    h["Access-Control-Allow-Origin"] = origem;
    h["Vary"] = "Origin";
  }
  return new Response(JSON.stringify(dados), { status, headers: h });
}
var publico = (d) => d ? { tipo: d.tipo, ate: d.ate, ativo: Date.parse(d.ate) > Date.now() } : null;
async function sessaoDe(env, request) {
  const a = request.headers.get("Authorization") || "", t = a.startsWith("Bearer ") ? a.slice(7).trim() : "";
  if (!/^[0-9a-f]{64}$/.test(t)) return null;
  const s = await lerJSON(env.CONTAS, await chaveSessao(t));
  if (!s) return null;
  const conta = await lerJSON(env.CONTAS, s.u);
  if (!conta) return null;
  return { t, k: s.u, conta };
}
async function novaSessao(env, k) {
  const t = aleatorio(32);
  await env.CONTAS.put(await chaveSessao(t), JSON.stringify({ u: k, criada: (/* @__PURE__ */ new Date()).toISOString() }), { expirationTtl: SESSAO_DIAS * 86400 });
  return t;
}
var worker_default = {
  async fetch(request, env) {
    const url = new URL(request.url), origem = request.headers.get("Origin") || "";
    if (request.method === "OPTIONS") {
      if (!ORIGENS.includes(origem)) return new Response(null, { status: 403 });
      return new Response(null, { status: 204, headers: {
        "Access-Control-Allow-Origin": origem,
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
        "Access-Control-Max-Age": "86400",
        Vary: "Origin"
      } });
    }
    if (url.pathname === "/" && request.method === "GET") return resposta({ ok: true, servico: "7entidos-conta", versao: VERSAO_TERMO }, 200, origem);
    if (!url.pathname.startsWith("/conta/")) return resposta({ ok: false, erro: "nao_encontrado" }, 404, origem);
    if (!ORIGENS.includes(origem)) return resposta({ ok: false, erro: "origem_nao_permitida" }, 403, origem);
    if (!env.CONTAS) return resposta({ ok: false, erro: "sem_armazenamento" }, 503, origem);
    let corpo = {};
    if (request.method === "POST") {
      try {
        corpo = await request.json();
      } catch (e) {
        corpo = {};
      }
    }
    corpo = corpo && typeof corpo === "object" ? corpo : {};
    try {
      if (url.pathname === "/conta/criar" && request.method === "POST") {
        const email = limparEmail(corpo.email), senha = String(corpo.senha || "");
        if (!email) return resposta({ ok: false, erro: "email_invalido" }, 400, origem);
        if (senha.length < 8 || senha.length > 200) return resposta({ ok: false, erro: "senha_curta" }, 400, origem);
        if (corpo.aceito !== true || corpo.adulto !== true) return resposta({ ok: false, erro: "falta_consentimento" }, 400, origem);
        const k = await chaveConta(email);
        if (await env.CONTAS.get(k)) return resposta({ ok: false, erro: "ja_existe" }, 409, origem);
        const sal = aleatorio(16);
        const conta = {
          email,
          sal,
          iter: ITER,
          hash: await embaralhar(senha, sal),
          criada: (/* @__PURE__ */ new Date()).toISOString(),
          termo: { versao: VERSAO_TERMO, quando: (/* @__PURE__ */ new Date()).toISOString() },
          compras: [],
          direito: null
        };
        await env.CONTAS.put(k, JSON.stringify(conta));
        return resposta({ ok: true, sessao: await novaSessao(env, k), email, direito: null }, 201, origem);
      }
      if (url.pathname === "/conta/entrar" && request.method === "POST") {
        const email = limparEmail(corpo.email), senha = String(corpo.senha || "");
        if (!email || !senha) return resposta({ ok: false, erro: "dados_invalidos" }, 400, origem);
        const kt = await chaveTent(email), tent = Number(await env.CONTAS.get(kt)) || 0;
        if (tent >= MAX_TENTATIVAS) return resposta({ ok: false, erro: "muitas_tentativas" }, 429, origem);
        const k = await chaveConta(email), conta = await lerJSON(env.CONTAS, k);
        const ok = conta && igual(await embaralhar(senha, conta.sal, conta.iter || ITER), conta.hash);
        if (!ok) {
          await env.CONTAS.put(kt, String(tent + 1), { expirationTtl: JANELA_TENTATIVAS });
          return resposta({ ok: false, erro: "email_ou_senha" }, 401, origem);
        }
        if (tent) await env.CONTAS.delete(kt);
        const d = await direitoAtual(env, conta);
        await env.CONTAS.put(k, JSON.stringify(conta));
        return resposta({ ok: true, sessao: await novaSessao(env, k), email, direito: publico(d) }, 200, origem);
      }
      const s = await sessaoDe(env, request);
      if (!s) return resposta({ ok: false, erro: "sem_sessao" }, 401, origem);
      if (url.pathname === "/conta/direito" && request.method === "GET") {
        const d = await direitoAtual(env, s.conta);
        await env.CONTAS.put(s.k, JSON.stringify(s.conta));
        return resposta({ ok: true, email: s.conta.email, direito: publico(d) }, 200, origem);
      }
      if (url.pathname === "/conta/vincular" && request.method === "POST") {
        const novas = Array.isArray(corpo.passes) ? corpo.passes.map((p) => ({ tipo: "passe", produto: p && p.produto, token: p && p.token })) : corpo.produto && PLAY.passes[corpo.produto] ? [{ tipo: "passe", produto: corpo.produto, token: corpo.token }] : [{ tipo: "sub", produto: corpo.produto || "", token: corpo.token }];
        const validas = novas.filter((c) => typeof c.token === "string" && c.token.length >= 20 && c.token.length <= 600 && (c.tipo === "sub" || PLAY.passes[c.produto]));
        if (!validas.length) return resposta({ ok: false, erro: "token_invalido" }, 400, origem);
        const d = await conferirCompras(env, validas);
        if (!d) return resposta({ ok: false, erro: "nao_encontrada" }, 404, origem);
        const ja = new Set((s.conta.compras || []).map((c) => c.token));
        s.conta.compras = (s.conta.compras || []).concat(validas.filter((c) => !ja.has(c.token)).map((c) => ({ ...c, quando: (/* @__PURE__ */ new Date()).toISOString() }))).slice(-MAX_COMPRAS);
        const tudo = await direitoAtual(env, s.conta, true);
        await env.CONTAS.put(s.k, JSON.stringify(s.conta));
        return resposta({ ok: true, direito: publico(tudo) }, 200, origem);
      }
      if (url.pathname === "/conta/sair" && request.method === "POST") {
        await env.CONTAS.delete(await chaveSessao(s.t));
        return resposta({ ok: true }, 200, origem);
      }
      if (url.pathname === "/conta/apagar" && request.method === "POST") {
        if (!igual(await embaralhar(String(corpo.senha || ""), s.conta.sal, s.conta.iter || ITER), s.conta.hash)) return resposta({ ok: false, erro: "email_ou_senha" }, 401, origem);
        await env.CONTAS.delete(s.k);
        await env.CONTAS.delete(await chaveSessao(s.t));
        return resposta({ ok: true, apagada: true }, 200, origem);
      }
      return resposta({ ok: false, erro: "nao_encontrado" }, 404, origem);
    } catch (e) {
      console.log("conta_erro", String(e && e.message));
      return resposta({ ok: false, erro: "erro_interno" }, 500, origem);
    }
  }
};
export {
  ORIGENS,
  VERSAO_TERMO,
  worker_default as default,
  embaralhar,
  juntarDireito,
  limparEmail
};
