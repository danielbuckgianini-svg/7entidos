const INSTRUCAO_ESCOLHER = `Você recebe uma lista de frases aprovadas e o contexto de uma pessoa. Escolha as 4 posições da lista que mais combinam com o contexto, em ordem. As posições começam em 0. Nunca escreva frases. Responda apenas com o JSON, numa linha só, assim: {"escolhas":[2,0,5,1]}. Sem explicação, sem markdown, sem texto antes ou depois.`;
const INSTRUCAO_PISTA = `Leia o texto e diga qual dos 6 motivos aparece mais (soc = estar com pessoas, pau = pausa e alívio, sen = prazer dos sentidos, con = ganhar algo concreto, jei = fazer do meu jeito, des = encarar um desafio e ver que consegue) e qual sentido aparece (visao, audicao, tato, paladar, olfato, equilibrio, corpo ou null). Responda apenas com o JSON, numa linha só, assim: {"motivo":"pau","sentido":"audicao"}. Sem explicação, sem markdown, sem texto antes ou depois.`;
/* 05/12 · o modelo principal vem da variável MODELO_PRINCIPAL (sem ela, Haiku). A chave nova (créditos do plano) fica no segredo
   ANTHROPIC_API_KEY_ULTRA. Se o principal falhar (sem crédito, recusa, erro), a resposta sai do Haiku, sem a pessoa ver erro.
   Sem crédito: o principal fica pausado por 1 hora (memória "pausa_principal") e tudo vai direto para o Haiku. */
const MODELO_RESERVA = "claude-haiku-5-5";
const PRECOS = { "claude-fable-5-2": [8, 40], "claude-opus-5-5": [4, 20], "claude-sonnet-5-5": [2, 10], "claude-haiku-5-5": [0.10, 0.50] };
const RESERVA_MS = 2500;   /* tempo guardado para o Haiku, se o principal falhar */
const ORIGENS_PERMITIDAS = ["https://7entidos.com.br", "https://www.7entidos.com.br"];
const LIMITE_PEDIDOS_POR_DIA_PADRAO = 60;   /* prévia: 60 por dia por internet (o limite de gasto do mês continua) */
/* 13/12 · Sala 33 B (pedido do Daniel): o limite do dia passa a vir da variável LIMITE_DIA do painel da Cloudflare, sem mexer no código.
   Sem a variável, continua 60. O teto de gasto do mês (LIMITE_MENSAL_USD, padrão 15 dólares) continua valendo e é o que segura o custo. */
const limiteDia = (env) => { const n = Number(env && env.LIMITE_DIA); return Number.isFinite(n) && n > 0 ? Math.floor(n) : LIMITE_PEDIDOS_POR_DIA_PADRAO; };
const TEMPO_MAXIMO_MS = 9500;   /* o app espera 10 s */
const MOTIVOS_VALIDOS = ["soc", "pau", "sen", "con", "jei", "des"];
const SENTIDOS_VALIDOS = ["visao", "audicao", "tato", "paladar", "olfato", "equilibrio", "corpo"];
// TEMPORÁRIO: quando o "escolher" falhar, devolve o motivo na própria resposta (o "escolher" não tem texto da pessoa). Depois do teste, mude para false.
const MOSTRAR_MOTIVO_DA_FALHA_ESCOLHER = false;

/* 13/12 · Sala 33 B (pedido do Daniel): a IA não pode parar sem avisar o Daniel antes.
   Dois avisos, gravados na memória (KV MEMORIA, chave "avisos"): "perto" quando o limite do dia de uma internet ou o teto do mês
   chega a 80% (AVISO_PCT no painel muda), e "travou" na hora em que a IA passaria a usar as frases prontas.
   Cada aviso diz qual limite, quanto já foi usado e o que o Daniel precisa decidir. Sai 1 vez por limite e nível no dia (ou no mês).
   Quem lê: GET /avisos (só números, sem dado de pessoa nem de internet). O checklist antes do teste e a tarefa que grava na Central leem dali. */
const avisoPct = (env) => { const n = Number(env && env.AVISO_PCT); return Number.isFinite(n) && n > 0 && n < 100 ? n : 80; };
const horaBrasilia = (d) => d.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
async function avisar(env, agora, tipo, nivel, usado, limite) {
  try {
    const periodo = tipo === "mes" ? agora.toISOString().slice(0, 7) : tipo === "saldo" ? "saldo-" + Number(limite) : agora.toISOString().slice(0, 10);
    const chave = `aviso:${periodo}:${tipo}:${nivel}`;
    if (await env.MEMORIA.get(chave)) return;
    await env.MEMORIA.put(chave, "1", { expirationTtl: tipo === "mes" ? 40 * 86400 : 2 * 86400 });
    const qual = tipo === "credito" ? "crédito da Anthropic" : tipo === "saldo" ? "crédito da IA (saldo que você informou)" : tipo === "mes" ? "teto de gasto do mês" : "limite do dia de uma internet (vale até 21h de Brasília)";
    const uso = tipo === "credito" ? "a Anthropic recusou por falta de crédito" : tipo === "saldo" ? `sobram uns US$ ${Number(usado).toFixed(2)} de US$ ${Number(limite).toFixed(2)} informados` : tipo === "mes" ? `US$ ${Number(usado).toFixed(2)} de US$ ${Number(limite).toFixed(2)}` : `${usado} de ${limite} pedidos`;
    const decidir = tipo === "credito" ? "A IA parou e o app segue sem ela. Decida: pôr crédito no Console da Anthropic (Faturamento) e depois atualizar SALDO_USD e SALDO_EM no painel da Cloudflare."
      : tipo === "saldo" ? (nivel === "travou" ? "A IA parou e o app segue sem ela. Decida: pôr crédito no Console da Anthropic e atualizar SALDO_USD e SALDO_EM no painel da Cloudflare." : "Decida antes de acabar: pôr crédito no Console da Anthropic (é gasto) e atualizar SALDO_USD e SALDO_EM, ou deixar acabar.")
      : tipo === "mes"
      ? (nivel === "travou" ? "A IA parou para todo mundo até o mês virar e o app usa as frases prontas. Decida: subir o LIMITE_MENSAL_USD no painel da Cloudflare (é gasto) ou deixar parado." : "Decida antes de travar: subir o LIMITE_MENSAL_USD no painel da Cloudflare (é gasto) ou deixar travar quando chegar.")
      : (nivel === "travou" ? "A IA parou para essa internet até 21h e ela recebe as frases prontas. Decida: subir o LIMITE_DIA no painel da Cloudflare ou esperar 21h." : "Decida antes de travar: subir o LIMITE_DIA no painel da Cloudflare (se for teste) ou deixar travar quando chegar.");
    const aviso = { quando: horaBrasilia(agora) + " (Brasília)", iso: agora.toISOString(), nivel, limite: qual, usado: uso,
      titulo: (nivel === "travou" ? "TRAVOU: " : "PERTO DE TRAVAR: ") + qual, decidir };
    const lista = JSON.parse((await env.MEMORIA.get("avisos")) || "[]"); lista.unshift(aviso);
    await env.MEMORIA.put("avisos", JSON.stringify(lista.slice(0, 30)));
  } catch {}
}
async function avisosPerto(env, agora, pedidos, registroMes) {
  const pct = avisoPct(env) / 100, ld = limiteDia(env), lm = Number(env.LIMITE_MENSAL_USD || "15");
  if (pedidos >= Math.ceil(ld * pct) && pedidos < ld) await avisar(env, agora, "dia", "perto", pedidos, ld);
  const sd = await saldoAgora(env);
  if (sd) { if (sd.restante <= sd.aviso && sd.restante > sd.reserva) await avisar(env, agora, "saldo", "perto", sd.restante, sd.valor); return; }   /* com saldo informado, o teto do mês não avisa nem trava */
  if (registroMes.custo_usd >= lm * pct && registroMes.custo_usd < lm) await avisar(env, agora, "mes", "perto", registroMes.custo_usd, lm);
}

/* ===== 22/12 · Sala 33 (Daniel, voz 19h41): "tinha que abrir até acabar o crédito" e "antes de acabar o crédito, devia avisar" =====
   O servidor não vê o saldo da Anthropic: o Daniel informa no painel da Cloudflare (variáveis SALDO_USD e SALDO_EM).
   Com SALDO_USD preenchido: o teto do mês (LIMITE_MENSAL_USD) deixa de travar; a IA só para quando o crédito informado acaba
   (sobra SALDO_RESERVA_USD, padrão 0,30) e avisa antes, quando sobra AVISO_SALDO_USD (padrão 3) ou menos.
   O gasto conta a partir da hora em que o servidor vê o saldo novo pela primeira vez (o que gastou entre ler o saldo e colar fica de fora: é pouco).
   Sem SALDO_USD: tudo como antes (teto do mês). E se a Anthropic recusar por falta de crédito, sai o aviso "TRAVOU: crédito acabou". */
const num = (x, d) => { if (x == null || String(x).trim() === "") return d; const n = Number(String(x).replace(",", ".")); return Number.isFinite(n) ? n : d; };
function saldoConfig(env) { const v = num(env && env.SALDO_USD, NaN); if (!Number.isFinite(v) || v <= 0) return null;
  return { valor: v, em: String((env && env.SALDO_EM) || "").slice(0, 10) || "sem data", reserva: num(env && env.SALDO_RESERVA_USD, 0.3), aviso: num(env && env.AVISO_SALDO_USD, 3) }; }
async function saldoAgora(env) { const c = saldoConfig(env); if (!c) return null;
  const total = num(await env.MEMORIA.get("gasto:total"), 0), chave = "saldo:base:" + c.em + ":" + c.valor;
  let base = num(await env.MEMORIA.get(chave), NaN); if (!Number.isFinite(base)) { base = total; await env.MEMORIA.put(chave, String(total)); }
  const gasto = Math.max(0, total - base); return Object.assign({}, c, { gasto_desde: Number(gasto.toFixed(4)), restante: Number((c.valor - gasto).toFixed(4)) }); }
/* devolve o motivo de travar (ou null): crédito informado acabando; sem saldo informado, o teto do mês como antes */
async function travaGasto(env, agora, registroMes) { const sd = await saldoAgora(env);
  if (sd) { if (sd.restante <= sd.reserva) { await avisar(env, agora, "saldo", "travou", sd.restante, sd.valor); return "crédito informado acabou"; } return null; }
  const lm = Number(env.LIMITE_MENSAL_USD || "15"); if (registroMes.custo_usd >= lm) { await avisar(env, agora, "mes", "travou", registroMes.custo_usd, lm); return "limite do mês"; } return null; }
async function avisaSemCredito(env, texto) { try { if (/credit|saldo|billing|balance/i.test(texto || "")) await avisar(env, new Date(), "credito", "travou", 0, 0); } catch {} }
function montarCorsHeaders(origin) {
  const h = { "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Content-Type": "application/json; charset=utf-8" };
  if (origin && ORIGENS_PERMITIDAS.includes(origin)) h["Access-Control-Allow-Origin"] = origin;
  return h;
}
function responderUsarBanco(cors, extra) {
  return new Response(JSON.stringify(Object.assign({ status: "usar_banco", usar_banco: true }, extra || {})), { status: 200, headers: cors });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin");
    const cors = montarCorsHeaders(origin);
    if (request.method === "OPTIONS") {
      if (!origin || !ORIGENS_PERMITIDAS.includes(origin)) return new Response("Origem não autorizada", { status: 403 });
      return new Response(null, { status: 204, headers: cors });
    }
    if (url.pathname === "/avisos" && request.method === "GET") {
      const lista = JSON.parse((await env.MEMORIA.get("avisos")) || "[]");
      const mes = JSON.parse((await env.MEMORIA.get(`gasto:${new Date().toISOString().slice(0, 7)}`)) || '{"custo_usd":0}');
      return new Response(JSON.stringify({ avisos: lista, mes: { gasto_usd: mes.custo_usd, teto_usd: Number(env.LIMITE_MENSAL_USD || "15"), teto_vale: !saldoConfig(env) }, saldo: await saldoAgora(env), limite_dia: limiteDia(env), aviso_pct: avisoPct(env), versao: "pista-cidade-credito-2212" }),
        { status: 200, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "Access-Control-Allow-Origin": "*" } });
    }
    if (url.pathname === "/vaga" && request.method === "POST") return vaga(request, env, cors, origin);
    if (url.pathname === "/teste-modelos" && request.method === "POST") return testeModelos(request, env);
    if (url.pathname === "/f7" && request.method === "POST") return f7(request, env, cors, origin);
    if (url.pathname === "/f6" && request.method === "POST") return f6(request, env, cors, origin);
    if (url.pathname !== "/pergunta" || request.method !== "POST") {
      return new Response(JSON.stringify({ erro: "Endereço não encontrado" }), { status: 404, headers: { "Content-Type": "application/json; charset=utf-8" } });
    }
    if (!origin || !ORIGENS_PERMITIDAS.includes(origin)) {
      return new Response(JSON.stringify({ erro: "Origem não autorizada" }), { status: 403, headers: { "Content-Type": "application/json; charset=utf-8" } });
    }
    let dados;
    try { dados = await request.json(); } catch { return responderUsarBanco(cors); }
    if (!dados || typeof dados !== "object") return responderUsarBanco(cors);
    const tarefa = dados.tarefa, etapa = Number(dados.etapa);
    if (tarefa !== "escolher" && tarefa !== "pista") return responderUsarBanco(cors);
    if (Number.isNaN(etapa) || etapa <= 2 || etapa > 10) return responderUsarBanco(cors);

    let instrucao = "", mensagem = "", tamanhoLista = 0;
    if (tarefa === "escolher") {
      const motivo = typeof dados.motivo === "string" ? dados.motivo.trim() : "";
      const lista = Array.isArray(dados.lista) ? dados.lista : [];
      const contexto = dados.contexto && typeof dados.contexto === "object" ? dados.contexto : {};
      if (!motivo || lista.length < 4) return responderUsarBanco(cors, MOSTRAR_MOTIVO_DA_FALHA_ESCOLHER ? { motivo_falha: "lista curta ou sem motivo" } : {});
      tamanhoLista = lista.length; instrucao = INSTRUCAO_ESCOLHER;
      mensagem = JSON.stringify({ motivo, lista: lista.map((f, i) => `${i}: ${f}`), contexto });
    } else {
      const texto = typeof dados.texto === "string" ? dados.texto.trim() : "";
      if (!texto || texto.length > 280) return responderUsarBanco(cors);
      instrucao = INSTRUCAO_PISTA; mensagem = JSON.stringify({ texto });
    }

    const agora = new Date(), dataHoje = agora.toISOString().slice(0, 10), mesAtual = agora.toISOString().slice(0, 7);
    const ip = request.headers.get("CF-Connecting-IP") || "desconhecido";
    const chaveDiaria = `diario:${dataHoje}:${await gerarHashAnonimo(ip + ":" + dataHoje)}`;
    const pedidosHoje = Number((await env.MEMORIA.get(chaveDiaria)) || "0");
    if (pedidosHoje >= limiteDia(env)) { await avisar(env, agora, "dia", "travou", pedidosHoje, limiteDia(env)); return responderUsarBanco(cors, tarefa === "escolher" && MOSTRAR_MOTIVO_DA_FALHA_ESCOLHER ? { motivo_falha: "limite do dia" } : {}); }
    const limiteMensal = Number(env.LIMITE_MENSAL_USD || "15"), chaveMes = `gasto:${mesAtual}`;
    const registroMes = JSON.parse((await env.MEMORIA.get(chaveMes)) || '{"pedidos":0,"tokens_entrada":0,"tokens_saida":0,"custo_usd":0}');
    { const trava = await travaGasto(env, agora, registroMes); if (trava) return responderUsarBanco(cors, { motivo: trava }); }

    const principal = PRECOS[env.MODELO_PRINCIPAL] ? env.MODELO_PRINCIPAL : MODELO_RESERVA;
    const r = await perguntaComReserva(env, principal, instrucao, mensagem, null);
    if (!r.ok) return responderUsarBanco(cors, tarefa === "escolher" && MOSTRAR_MOTIVO_DA_FALHA_ESCOLHER ? { motivo_falha: r.erro } : {});
    await registrarUso(env, agora, chaveDiaria, chaveMes, pedidosHoje, registroMes, etapa, r.tIn, r.tOut, r.custo);
    const saida = validar(tarefa, r.txt, tamanhoLista);
    if (!saida) return responderUsarBanco(cors, MOSTRAR_MOTIVO_DA_FALHA_ESCOLHER && tarefa === "escolher" ? { motivo_falha: "resposta fora do formato", resposta_crua: r.txt.slice(0, 400) } : {});
    return new Response(JSON.stringify(Object.assign(saida, { uso: { entrada: r.tIn, saida: r.tOut }, custo_usd: Number(r.custo.toFixed(6)), modelo: r.modelo })), { status: 200, headers: cors });
  },
};

async function registrarUso(env, agora, chaveDiaria, chaveMes, pedidosHoje, registroMes, etapa, tIn, tOut, custo) {
  await env.MEMORIA.put(chaveDiaria, String(pedidosHoje + 1), { expirationTtl: 86400 });
  registroMes.pedidos += 1; registroMes.tokens_entrada += tIn; registroMes.tokens_saida += tOut;
  registroMes.custo_usd = Number((registroMes.custo_usd + custo).toFixed(6));
  await env.MEMORIA.put(chaveMes, JSON.stringify(registroMes));
  try { const tot = num(await env.MEMORIA.get("gasto:total"), 0); await env.MEMORIA.put("gasto:total", String(Number((tot + custo).toFixed(6)))); } catch {}   /* 22/12: para contar o crédito */
  await avisosPerto(env, agora, pedidosHoje + 1, registroMes);
  console.log(JSON.stringify({ data: agora.toISOString(), etapa, tokens_entrada: tIn, tokens_saida: tOut, custo_usd: Number(custo.toFixed(6)) }));
}
function extrairJsonObjeto(t) {
  try { const s = String(t || "").replace(/```json|```/gi, "").trim(), a = s.indexOf("{"), b = s.lastIndexOf("}"); if (a < 0 || b <= a) return null; return JSON.parse(s.slice(a, b + 1)); } catch { return null; }
}
async function gerarHashAnonimo(t) {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return Array.from(new Uint8Array(h)).map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 16);
}
/* ---------- 05/12 · chamada à Anthropic, com o Haiku de reserva ---------- */
function corpoPara(modelo, instrucao, mensagem) {
  const base = { model: modelo, system: instrucao, messages: [{ role: "user", content: mensagem }] };
  if (modelo === "claude-haiku-5-5") return Object.assign(base, { max_tokens: 200, thinking: { type: "disabled" } });
  if (modelo === "claude-sonnet-5-5") return Object.assign(base, { max_tokens: 1024, thinking: { type: "between_tools" }, output_config: { effort: "low" } });
  return Object.assign(base, { max_tokens: 4000, output_config: { effort: "low" } });   /* Opus 5.5 e Fable 5.2: o pensamento não desliga */
}
async function chamaClaude(modelo, chave, instrucao, mensagem, ms) {
  const t0 = Date.now(), ctrl = new AbortController(), tm = setTimeout(() => ctrl.abort(), Math.max(500, ms));
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", signal: ctrl.signal,
      headers: { "x-api-key": chave || "", "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify(corpoPara(modelo, instrucao, mensagem)) });
    clearTimeout(tm);
    if (!r.ok) { const t = (await r.text()).slice(0, 300); return { ok: false, modelo, ms: Date.now() - t0, status: r.status, semCredito: /credit balance|billing|insufficient/i.test(t), erro: "status " + r.status + ": " + t }; }
    const res = await r.json();
    if (res?.stop_reason === "refusal") return { ok: false, modelo, ms: Date.now() - t0, erro: "recusa" };
    const txt = Array.isArray(res?.content) ? res.content.filter((b) => b?.type === "text").map((b) => b.text).join("\n").trim() : "";
    const tIn = Number(res?.usage?.input_tokens || 0), tOut = Number(res?.usage?.output_tokens || 0), p = PRECOS[modelo] || PRECOS[MODELO_RESERVA];
    return { ok: true, modelo, ms: Date.now() - t0, txt, tIn, tOut, custo: (tIn / 1e6) * p[0] + (tOut / 1e6) * p[1] };
  } catch (e) { clearTimeout(tm); return { ok: false, modelo, ms: Date.now() - t0, erro: "demora ou rede" }; }
}
async function perguntaComReserva(env, principal, instrucao, mensagem, chaveForcada) {
  const t0 = Date.now(), chaveUltra = chaveForcada || env.ANTHROPIC_API_KEY_ULTRA || env.ANTHROPIC_API_KEY;
  let pausado = false; try { pausado = principal !== MODELO_RESERVA && !chaveForcada && !!(await env.MEMORIA.get("pausa_principal")); } catch {}
  if (principal !== MODELO_RESERVA && !pausado) {
    const r = await chamaClaude(principal, chaveUltra, instrucao, mensagem, TEMPO_MAXIMO_MS - RESERVA_MS);
    if (r.ok) return r;
    if (r.semCredito && !chaveForcada) { try { await env.MEMORIA.put("pausa_principal", "1", { expirationTtl: 3600 }); } catch {} }
    const resta = TEMPO_MAXIMO_MS - (Date.now() - t0);
    if (resta < 1500) return r;
    const h = await chamaClaude(MODELO_RESERVA, env.ANTHROPIC_API_KEY || chaveUltra, instrucao, mensagem, resta);
    h.reserva = true; h.falhaPrincipal = r.erro; return h;
  }
  const h = await chamaClaude(MODELO_RESERVA, env.ANTHROPIC_API_KEY || chaveUltra, instrucao, mensagem, TEMPO_MAXIMO_MS);
  if (!h.ok && env.ANTHROPIC_API_KEY_ULTRA && env.ANTHROPIC_API_KEY) return chamaClaude(MODELO_RESERVA, env.ANTHROPIC_API_KEY_ULTRA, instrucao, mensagem, TEMPO_MAXIMO_MS - (Date.now() - t0));
  return h;
}
function validar(tarefa, txt, tamanhoLista) {
  const j = extrairJsonObjeto(txt);
  if (tarefa === "escolher") {
    const esc = (Array.isArray(j?.escolhas) ? j.escolhas : []).map((n) => Number(n));
    const ok = esc.length === 4 && esc.every((n) => Number.isInteger(n) && n >= 0 && n < tamanhoLista) && new Set(esc).size === 4;
    return ok ? { escolhas: esc } : null;
  }
  const mot = j?.motivo, sen = j?.sentido === undefined || j?.sentido === "null" ? null : j?.sentido;
  if (!(typeof mot === "string" && MOTIVOS_VALIDOS.includes(mot)) || !(sen === null || SENTIDOS_VALIDOS.includes(sen))) return null;
  return { motivo: mot, sentido: sen };
}
/* ---------- teste dos modelos (só com a senha de teste; não conta no limite do dia nem do mês) ---------- */
async function testeModelos(request, env) {
  const h = { "Content-Type": "application/json; charset=utf-8" };
  if (!env.TESTE_SENHA || request.headers.get("x-teste") !== env.TESTE_SENHA) return new Response('{"erro":"sem permissão"}', { status: 403, headers: h });
  const d = await request.json().catch(() => ({}));
  const out = [];
  for (const p of d.perguntas || []) {
    const instrucao = p.tarefa === "escolher" ? INSTRUCAO_ESCOLHER : INSTRUCAO_PISTA;
    const mensagem = p.tarefa === "escolher" ? JSON.stringify({ motivo: p.motivo, lista: p.lista.map((f, i) => `${i}: ${f}`), contexto: p.contexto || {} }) : JSON.stringify({ texto: p.texto });
    for (const m of d.modelos || []) {
      const r = d.simular_sem_credito ? await perguntaComReserva(env, m, instrucao, mensagem, "chave-invalida-de-teste")
                                      : await chamaClaude(m, env.ANTHROPIC_API_KEY_ULTRA, instrucao, mensagem, d.espera_ms || 30000);
      out.push({ pergunta: p.id, pedido: m, usado: r.modelo, reserva: !!r.reserva, ok: r.ok, valido: r.ok ? !!validar(p.tarefa, r.txt, (p.lista || []).length) : false,
        ms: r.ms, entrada: r.tIn, saida: r.tOut, custo_usd: r.custo, resposta: r.ok ? r.txt.slice(0, 120) : r.erro });
    }
  }
  return new Response(JSON.stringify({ tem_chave_nova: !!env.ANTHROPIC_API_KEY_ULTRA, resultados: out }), { status: 200, headers: h });
}
/* =====================================================================
   08/12 · ORDEM "IA DE VERDADE" (Sala 33) · Fase 7 escrita pela IA · SÓ A PRÉVIA USA
   O app manda o "suco": só respostas de listas fechadas (nunca o que a pessoa escreveu com as próprias palavras).
   A IA escreve a cartinha (cruzando fases) e as surpresas do dia (1 Grátis · 3 Pro · 6 Premium).
   O servidor confere tudo; o que não passa é jogado fora, e o app completa com o banco do Rei.
   ===================================================================== */
const F7_MODELO = "claude-opus-5-5";
const F7_TEMPO_MS = 40000;
/* palavras proibidas: palavra inteira (ou começo de palavra), para "procurar" não cair em "cura" */
const PROIBIDAS = ["terapia", "terapeutic", "tratamento", "cura", "curar", "ansiedade", "ansios", "depressao", "depressiv", "melhorar", "melhore", "se cuidar", "se cuide", "autocuidado"];
function temProibida(t) { const n = " " + norm(t) + " "; return PROIBIDAS.some((p) => n.includes(" " + p + " ") || (p.length >= 6 && n.includes(" " + p))); }
const F7_INSTRUCAO = `Você é a companhia de uma mulher brasileira no app 7entidos. O app é sobre pequenos momentos que fazem bem, ligados aos 7 sentidos.
Você recebe o "suco": o que o app já confirmou sobre ela nas Fases 1 a 6 (só respostas de listas, nunca textos dela).

Sua tarefa: escrever, em português do Brasil,
1) UMA cartinha "Olha o que eu já sei de você": 1 ou 2 frases que JUNTAM pelo menos duas coisas de fases diferentes e revelam algo que ela não tinha percebido. Depois, uma ideia concreta ("que_tal") que nasce desse cruzamento.
2) Exatamente N surpresas para hoje (N vem no suco, campo "quantas").

A ORDEM DAS SURPRESAS (regra do Daniel, 09/12: "surpresa de saber que você me conhece, não surpresa do fundo da caixa")
- A Nº 1 é sempre a CERTEZA e usa o "seu 10" dela (Fase 3: o que ela deu nota 10, o "o_que", com o "quando" e o "por_que" se vierem). Leve ela direto para ESSA coisa, hoje, num momento concreto da rotina dela, do jeito possível hoje (se o 10 é cachoeira com as amigas, a nº 1 fala de água corrente e das amigas; se é roda de samba, de samba e das amigas; se é praia, de mar). Não troque a coisa por outra parecida nem "melhore" a ideia. Escreva com as suas palavras (sem copiar o rótulo da lista). Marque tipo "certeza". Só UMA surpresa é "certeza". (13/12, Teste dos oito: as cartas acertavam o tema mas esqueciam o 10 dela.)
- Se o "seu 10" vier vazio, a nº 1 vem do 1º item de "mais_ama" (o que ela mais ama e mais REPETE); se também vier vazio, do que ela "ama e já faz".
- A cartinha "Olha o que eu já sei de você" cruza o 10 dela com o que a Fase 6 descobriu ("Fase 6 · o que o app descobriu" e "leituras das pontes"), quando vierem; sem a Fase 6, com outra coisa de outra fase. Pelo menos uma das novidades também nasce de uma leitura da Fase 6, quando vier.
- Ter aparecido uma vez não é amar: não trate como forte o que aparece uma vez só.
- Só DEPOIS da nº 1 vêm as novidades (nº 2 em diante).
- AS PISTAS DO CORINGA REI (13/12, Daniel): quando vier "Coringa Rei · pistas mais fortes", cada novidade (nº 2 em diante) nasce de UMA dessas pistas, uma pista diferente para cada novidade, na ordem em que vierem (as de nota maior primeiro). Use o tema e a leitura da pista para criar algo NOVO e concreto para hoje; não copie a leitura. Em "de", cite "Coringa Rei · " + o tema. Se houver mais novidades do que pistas, as que sobrarem seguem as regras abaixo.

O QUE FAZ UMA BOA NOVIDADE (da nº 2 em diante)
- É NOVA. Nunca devolva o que ela já respondeu com outras palavras ("ver fotos antigas" para quem disse que ama ver fotos antigas é proibido). Pegue o que ela ama e leve para um lugar, um jeito, uma pessoa ou um momento do dia que ela ainda não tentou.
- Cada novidade é uma APOSTA (cruza duas ou mais coisas confirmadas, ex.: o que ela ama e quase nunca faz + o que atrapalha + o jeito do 10 dela) ou uma SURPRESA (algo fora do óbvio, mas que combina com o que ela é). Marque qual é em "tipo".
- Quando o suco diz o que atrapalha (ex.: falta companhia, falta tempo, cansaço), a aposta ajuda a contornar isso de um jeito simples.
- Concreta e pequena: cabe em 5 a 20 minutos, custa pouco ou nada, dá para fazer hoje, em casa ou perto. Use os momentos da rotina dela para dizer QUANDO ("na hora do café", "antes da novela").
- Frase curta, uma ou duas linhas, no tom de uma amiga próxima. Sem explicar o porquê, sem "acertei", sem "eu sei que você".
- As N surpresas são diferentes entre si: atividades diferentes, nada de duas com cozinha ou duas com foto.
- (14/12, Daniel) Cada surpresa começa de um jeito diferente: nunca duas com o mesmo começo (ex.: duas "Antes da novela, …"). Use um momento da rotina diferente em cada uma, ou comece pela ação.
- (14/12, Daniel) Toda surpresa nasce de algo que ELA escolheu ou deu nota alta (o 10, "mais_ama", tesouro "ama", pistas do Rei, leituras da F6). Não traga tema que ela não escolheu (ex.: plantas para quem nunca escolheu plantas, natureza ou jardim). Em "de", cite a coisa dela que gerou a surpresa.
- (14/12, Daniel) A nº 2 e a nº 3 têm o mesmo cuidado da nº 1: um lugar, um jeito e, se couber, uma pessoa (ex.: "desvia pela orla e caminha uns dez minutos no ritmo das ondas"), nunca uma ordem seca de uma linha.

NUNCA
- Nas novidades (nº 2 em diante), repetir ou parafrasear nada da lista "ja_sugerido" (últimos 14 dias). Trocar só um detalhe (outra fruta, outro horário, outra pessoa) continua sendo repetir: a IDEIA tem que ser outra.
- Variar a forma: não usar o mesmo começo nem o mesmo final de frase que já aparece em "ja_sugerido" (ex.: se já houve "com o celular guardado em outro cômodo", lidar com o que atrapalha de outro jeito, ou nem citar). Se cozinhar/comer já apareceu nos últimos dias, escolher outro tipo de coisa.
- Sugerir algo da lista "naos" (o que ela recusou), nem parecido.
- Usar as palavras: terapia, tratamento, cura, ansiedade, depressão, melhorar, se cuidar, autocuidado.
- Falar de doença, dieta, peso, dinheiro grande, bebida alcoólica, religião específica.
- Usar letras maiúsculas para gritar.

Em "de", diga de onde veio cada coisa, com as fases do suco (ex.: "Fase 1 · tesouro: Cozinhar para quem eu gosto", "Fase 3 · o seu 10: Céu estrelado").

(22/12, Daniel) PISTA OBRIGATÓRIA
- Toda surpresa nasce de UMA pista forte dela (nota 8, 9 ou 10): "o seu 10", uma das "pistas mais fortes" do Coringa Rei, um item de "mais_ama", "ama e já faz", "ama e quase nunca faz" ou "o que ela fez e deu nota alta".
- Em "pista", escreva só o nome dessa pista, como veio no suco (ex.: "Pôr do sol na praia", "silencio", "Cozinhar para quem eu gosto").
- O TEXTO da surpresa fala dessa coisa com palavras que mostram a ligação (o mar, o sabor, o silêncio, as amigas): quem lê sabe de onde veio.
- Frase que serviria para qualquer pessoa é proibida (ex.: "Um som bom muda o seu dia", "mande uma foto de algo bonito", "tome um café com calma"). Se não houver pista para uma surpresa, devolva MENOS surpresas: nunca complete com frase genérica.

(22/12, Daniel) A CIDADE
- Só cite lugar ou coisa que EXISTE na cidade dela ("cidade" no suco). Ex.: praia, mar e orla só em cidade com mar (Santos, Rio, Salvador, Recife, Fortaleza, Florianópolis, Aracaju...); São Paulo, Belo Horizonte, Brasília, Goiânia, Curitiba e outras sem mar NÃO têm praia.
- Se a pista é algo que a cidade não tem, leve a SENSAÇÃO e não o lugar (ama praia e mora em São Paulo: o som do mar no fone, a água no pé numa bacia, o céu do fim da tarde de uma janela), sem fingir que existe ali.
- Na dúvida sobre o que existe na cidade, escreva a surpresa sem lugar da cidade.
Responda só com o JSON pedido.`;
const F7_SCHEMA = { type: "object", additionalProperties: false, required: ["cartinha", "surpresas"], properties: {
  cartinha: { type: "object", additionalProperties: false, required: ["texto", "que_tal", "de"], properties: {
    texto: { type: "string" }, que_tal: { type: "string" }, de: { type: "array", items: { type: "string" } } } },
  surpresas: { type: "array", items: { type: "object", additionalProperties: false, required: ["texto", "tipo", "de", "pista"], properties: {
    texto: { type: "string" }, tipo: { type: "string", enum: ["certeza", "aposta", "surpresa"] }, de: { type: "array", items: { type: "string" } }, pista: { type: "string" } } } } } };
/* 22/12 · Sala 33 (Daniel 19h19, f7-surpresa-e-cidade-tres-apps-2212): a surpresa só sai se nasce de uma pista 8, 9 ou 10 dela
   e o texto mostra essa ligação; a cidade só entra se aquilo existe lá. */
const PISTA_PALAVRAS = { silencio: "silencio quieto quietinho calma pausa sossego", calma: "calma devagar pressa pausa sossego respira", mar: "praia onda ondas agua maresia areia",
  agua: "agua banho chuva mar rio cachoeira", paladar: "sabor gosto comida prato receita fruta tempero doce", tato: "toque maos pele macio abraco textura coberta",
  audicao: "som musica ouvir playlist cancao canta", musica: "musica som playlist cancao samba danca", visao: "olhar cores luz ceu foto paisagem", olfato: "cheiro perfume aroma cheirinho",
  companhia: "amiga amigas familia irma mae mensagem ligar junto", familia: "familia mae irma prima mesa almoco", amigas: "amiga amigas junto mensagem", gente: "amiga amigas familia junto roda",
  aprender: "aprender curso novo livro aula descobrir", natureza: "planta jardim arvore parque verde flores", corpo: "corpo caminhada alongar danca movimento", equilibrio: "equilibrio corpo alongar respira",
  danca: "danca dancar musica", cozinhar: "cozinhar receita panela comida", leitura: "livro ler leitura cronica", fe: "oracao silencio", arte: "pintar desenho arte cores" };
const SEM_MAR = /\b(sao paulo|belo horizonte|brasilia|goiania|curitiba|campo grande|cuiaba|porto velho|rio branco|manaus|boa vista|palmas|teresina|porto alegre|campinas|ribeirao preto|sorocaba|uberlandia|londrina|juiz de fora|anapolis|aparecida de goiania)\b/;
const LUGAR_MAR = /\b(praia|praias|orla|beira mar|calcadao|quiosque|mergulh\w*|na areia|pe na areia|entr\w* no mar|ir ao mar|banho de mar)\b/;   /* o LUGAR; o som do mar no fone e a maresia de lembrança podem */
/* o que a pista quer dizer, em outras palavras (para a ligação aparecer mesmo quando a surpresa leva a sensação e não o lugar) */
const EXPANDE = [[/praia|mar\b|onda|litoral/, "praia ondas agua maresia areia"], [/por do sol|entardecer|ceu/, "entardecer tarde janela laranja horizonte"],
  [/cafe/, "xicara coado cheiro"], [/musica|samba|show|cantar/, "musica playlist cancao danca"], [/danc/, "danca dancar musica"], [/comida|cozinh|receita|prato|bolo/, "sabor receita panela tempero"],
  [/amig/, "amiga amigas"], [/famil|mae|filh/, "familia mesa"], [/plant|jardim|flor/, "planta flores verde jardim"], [/livro|ler|leitura/, "livro pagina leitura"],
  [/cachoeira|rio\b|agua/, "agua correnteza banho"], [/chuva/, "chuva janela gotas"], [/abraco|toque|macio|textura/, "abraco toque maos macio"]];
function expande(nome) { const n = norm(nome); return EXPANDE.filter((x) => x[0].test(n)).map((x) => x[1]).join(" "); }
function cidadeSemMar(c) { return !!c && SEM_MAR.test(norm(c)); }
function pistasDe(suco) { const P = [];
  const add = (nome, extra) => { if (nome) P.push({ nome: String(nome), raiz: palavrasF7(String(nome) + " " + (extra || "") + " " + expande(nome)) }); };
  if (suco.seu_10) add(suco.seu_10.o_que, suco.seu_10.quando || "");
  (suco.rei_pistas || []).forEach((p) => add(p.tema, (PISTA_PALAVRAS[norm(p.tema)] || "") + " " + p.leitura));
  (suco.mais_ama || []).forEach((m) => add(m.o_que));
  (suco.ama_e_faz || []).forEach((x) => add(x)); (suco.ama_e_quase_nunca_faz || []).forEach((x) => add(x)); (suco.gostou_de_fazer || []).forEach((x) => add(x));
  return P; }
/* devolve o nome da pista que o TEXTO mostra (pelo menos uma palavra em comum), ou null: frase que serve para qualquer uma */
function pistaDoTexto(t, P) { const A = palavrasF7(t); let melhor = null, n = 0;
  P.forEach((p) => { let c = 0; p.raiz.forEach((w) => { if (A.has(w)) c++; }); if (c > n) { n = c; melhor = p.nome; } }); return n ? melhor : null; }

function norm(t) { return String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim(); }
function palavrasF7(t) { const PARE = { para: 1, com: 1, voce: 1, uma: 1, que: 1, seu: 1, sua: 1, dos: 1, das: 1, por: 1, mais: 1, hoje: 1, hora: 1, antes: 1, depois: 1, minutos: 1, alguns: 1,
    minuto: 1, minutinho: 1, minutinhos: 1, cinco: 1, dois: 1, tres: 1, quem: 1, alguem: 1, querido: 1, querida: 1 };
  return new Set(norm(t).split(" ").filter((w) => w.length >= 4 && !PARE[w]).map((w) => w.slice(0, 5))); }   /* raiz de 5 letras: bolinho = bolinhos */
function parecido(a, b) { const A = palavrasF7(a), B = palavrasF7(b); if (!A.size || !B.size) return false; let c = 0; A.forEach((w) => { if (B.has(w)) c++; });
  return c / Math.min(A.size, B.size) >= 0.5; }
function textoOk(t, suco, certeza) { const n = norm(t);
  if (t.length < 20 || t.length > 240) return "tamanho";
  if (temProibida(t)) return "palavra proibida";
  if (!certeza && (suco.ja_sugerido || []).some((v) => parecido(t, v))) return "parecida com uma dos últimos 14 dias";   /* a certeza (o que ela mais ama) pode voltar */
  if ((suco.naos || []).some((x) => { const w = [...palavrasF7(x)].filter((p) => p.length >= 5); return w.length && w.every((p) => n.includes(p)); })) return "parece um 'não' dela";
  return null; }
/* o suco só pode ter textos curtos de listas: corta o que parecer texto livre */
function limpaSuco(d) { const L = (a, n) => (Array.isArray(a) ? a : []).filter((x) => typeof x === "string" && x.length <= 80).slice(0, n || 20);
  const T = (x) => (typeof x === "string" && x.length <= 80 ? x : null);
  const q = Math.max(1, Math.min(6, Number(d.quantas) || 1));
  return { quantas: q, dia_semana: T(d.dia_semana), como_acordou: T(d.como_acordou), cidade: T(d.cidade),
    fortes: L(d.fortes, 6), jeito: T(d.jeito), seu_10: d.seu_10 && typeof d.seu_10 === "object" ? { o_que: T(d.seu_10.o_que), quando: T(d.seu_10.quando), por_que: T(d.seu_10.por_que) } : null,
    ama_e_quase_nunca_faz: L(d.ama_e_quase_nunca_faz, 5), o_que_atrapalha: T(d.o_que_atrapalha), ama_e_faz: L(d.ama_e_faz, 8),
    rotina: L(d.rotina, 12), gostou_de_fazer: L(d.gostou_de_fazer, 10),
    mais_ama: (Array.isArray(d.mais_ama) ? d.mais_ama : []).slice(0, 3).filter((m) => m && T(m.o_que)).map((m) => ({ o_que: T(m.o_que), vezes: Math.max(1, Math.min(20, Number(m.vezes) || 1)), provas: L(m.provas, 4) })),
    /* 13/12 · Sala 33 B (Daniel 11h53, "vamos conectar"): o que a Fase 6 descobriu entra na carta. Textos do APP (retrato/leituras da F6), nunca texto livre dela.
       Campos combinados com a Sala 33 (fase7-entrega.js preenche): f6_frase = a frase-retrato da F6; f6_leituras = até 4 leituras curtas das pontes. */
    f6_frase: typeof d.f6_frase === "string" && d.f6_frase.length <= 200 ? d.f6_frase : null,
    f6_leituras: (Array.isArray(d.f6_leituras) ? d.f6_leituras : []).filter((x) => typeof x === "string" && x.length <= 160).slice(0, 4),
    /* 13/12 · Sala 33 (Daniel 17h39 e 17h55): as pistas mais fortes do Coringa Rei. Só tema + nota + frase do APP, nunca resposta dela.
       Regra: só notas 9 e 10; se não houver nenhuma, as de nota 8. Até 6. */
    rei_pistas: reiPistas(d.rei_pistas),
    naos: L(d.naos, 30), ja_sugerido: (Array.isArray(d.ja_sugerido) ? d.ja_sugerido : []).filter((x) => typeof x === "string" && x.length <= 300).slice(-120) }; }
function reiPistas(a) {
  const ok = (Array.isArray(a) ? a : []).filter((p) => p && typeof p === "object" && typeof p.tema === "string" && p.tema.trim() && p.tema.length <= 30
      && typeof p.leitura === "string" && p.leitura.trim() && p.leitura.length <= 160 && [8, 9, 10].includes(Number(p.nota)))
    .map((p) => ({ tema: p.tema.trim(), nota: Number(p.nota), leitura: p.leitura.trim() }));
  const altas = ok.filter((p) => p.nota >= 9);
  return (altas.length ? altas : ok).sort((x, y) => y.nota - x.nota).slice(0, 6); }
/* o suco com o nome da fase de cada resposta (para a IA citar a fase certa em "de") */
function rotulado(s) { return { quantas: s.quantas, "dia da semana": s.dia_semana, "como acordou hoje": s.como_acordou, cidade: s.cidade,
  "confirmado nas Fases 1 a 6 (guarda-chuva)": s.fortes, "Fase 5 · o jeito dela": s.jeito,
  "Fase 3 · o seu 10": s.seu_10, "Coringa Rei · pistas mais fortes (tema, nota, leitura do app)": s.rei_pistas, "Fase 6 · o que o app descobriu (retrato)": s.f6_frase, "Fase 6 · leituras das pontes": s.f6_leituras, "Fase 1 · tesouro · ama e quase nunca faz": s.ama_e_quase_nunca_faz, "Fase 1 · tesouro · o que atrapalha": s.o_que_atrapalha,
  "mais_ama (o que ela mais ama e mais repete, em ordem; o 1º é o de hoje)": s.mais_ama,
  "Fase 1 · tesouro · ama e já faz": s.ama_e_faz, "Fase 1 · rotina (momentos do dia)": s.rotina, "Fase 7 · o que ela fez e deu nota alta": s.gostou_de_fazer,
  naos: s.naos, ja_sugerido: s.ja_sugerido }; }
/* 14/12 · Sala 33 (ACELERAR_LUZIA, Nizan F7 item IA): o app da Luzia manda "faixa":"18 a 29". Só esse valor é aceito;
   sem ele (app da Yara), a instrução fica exatamente como antes. */
/* 16/12 · Sala da Duda (pendencias/sala-duda-1612, P8): o app da Duda (/duda) manda "faixa":"30 a 44". Sem faixa (Yara), nada muda. */
function faixaDe(d) { const f = d && (d.faixa || (d.suco && d.suco.faixa)); return (f === "18 a 29" || f === "30 a 44") ? f : null; }
const JOVEM_18_29 = `

(14/12) ESTA PESSOA TEM DE 18 A 29 ANOS. Escreva para uma mulher de 18 a 29 anos, como uma amiga da mesma idade (sem gíria forçada, sem diminutivo). Os momentos do dia dela são outros: "no caminho da faculdade", "na volta do trabalho", "antes de abrir as redes", "antes de dormir, com o celular". Nada de novela, igreja, rádio, netos, baile, folhinha nem "música da sua juventude". Palavras dela: série, playlist, amiga, galeria, festa, treino, faculdade.`;
const DUDA_30_44 = `

(16/12) ESTA PESSOA TEM DE 30 A 44 ANOS. Escreva para uma mulher de 30 a 44 anos, como uma amiga da mesma idade: muitas vezes é mãe de criança pequena, trabalha e carrega a casa na cabeça. Fale de um tempinho só dela, sem culpa, que cabe no dia de verdade. Os momentos do dia dela: "depois que a casa dorme", "na volta do trabalho", "depois de levar o filho à escola", "no intervalo do trabalho". Pode lembrar dos anos 2000 e dos seus 20 anos. Nada de novela, igreja, rádio, netos, baile, bordado, tricô, folhinha nem "música da sua juventude". Nunca diga que ela precisa se cuidar. Palavras dela: série, playlist, amiga, filho, filha, academia, caminhada, receita nova, café.`;
function instrucaoPara(base, d) { const f = faixaDe(d); if (!f) return base;
  if (f === "30 a 44") return base.replace("(45 anos ou mais)", "(de 30 a 44 anos)") + DUDA_30_44;
  return base.replace("(45 anos ou mais)", "(de 18 a 29 anos)") + JOVEM_18_29; }
async function f7(request, env, cors, origin) {
  if (!origin || !ORIGENS_PERMITIDAS.includes(origin)) return new Response('{"erro":"Origem não autorizada"}', { status: 403, headers: { "Content-Type": "application/json; charset=utf-8" } });
  let d; try { d = await request.json(); } catch { return responderUsarBanco(cors); }
  const suco = limpaSuco(d || {});
  const agora = new Date(), dataHoje = agora.toISOString().slice(0, 10), mesAtual = agora.toISOString().slice(0, 7);
  const ip = request.headers.get("CF-Connecting-IP") || "desconhecido";
  const chaveDiaria = `diario:${dataHoje}:${await gerarHashAnonimo(ip + ":" + dataHoje)}`;
  const pedidosHoje = Number((await env.MEMORIA.get(chaveDiaria)) || "0");
  if (pedidosHoje >= limiteDia(env)) { await avisar(env, agora, "dia", "travou", pedidosHoje, limiteDia(env)); return responderUsarBanco(cors, { motivo: "limite do dia" }); }
  const limiteMensal = Number(env.LIMITE_MENSAL_USD || "15"), chaveMes = `gasto:${mesAtual}`;
  const registroMes = JSON.parse((await env.MEMORIA.get(chaveMes)) || '{"pedidos":0,"tokens_entrada":0,"tokens_saida":0,"custo_usd":0}');
  { const trava = await travaGasto(env, agora, registroMes); if (trava) return responderUsarBanco(cors, { motivo: trava }); }
  const t0 = Date.now(), ctrl = new AbortController(), tm = setTimeout(() => ctrl.abort(), F7_TEMPO_MS);
  let res, modelo = F7_MODELO;
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", signal: ctrl.signal,
      headers: { "x-api-key": env.ANTHROPIC_API_KEY || "", "anthropic-version": "2023-06-01", "anthropic-beta": "server-side-fallback-2026-07-01", "content-type": "application/json" },
      body: JSON.stringify({ model: F7_MODELO, max_tokens: 8000, fallbacks: "default", system: instrucaoPara(F7_INSTRUCAO, d),
        output_config: { effort: "low", format: { type: "json_schema", schema: F7_SCHEMA } },
        messages: [{ role: "user", content: "Suco de hoje:\n" + JSON.stringify(rotulado(suco)) }] }) });
    clearTimeout(tm);
    if (!r.ok) { const tx = (await r.text()).slice(0, 200); await avisaSemCredito(env, tx); return responderUsarBanco(cors, { motivo: "ia status " + r.status, detalhe: tx }); }
    res = await r.json(); modelo = res.model || modelo;
  } catch (e) { clearTimeout(tm); return responderUsarBanco(cors, { motivo: "ia demorou ou caiu" }); }
  if (res.stop_reason === "refusal") return responderUsarBanco(cors, { motivo: "ia recusou" });
  const txt = (res.content || []).filter((b) => b.type === "text").map((b) => b.text).join("");
  const j = extrairJsonObjeto(txt); if (!j) return responderUsarBanco(cors, { motivo: "resposta fora do formato" });
  const tIn = Number(res.usage?.input_tokens || 0), tOut = Number(res.usage?.output_tokens || 0), p = PRECOS[modelo] || PRECOS[F7_MODELO];
  const custo = (tIn / 1e6) * p[0] + (tOut / 1e6) * p[1];
  await registrarUso(env, agora, chaveDiaria, chaveMes, pedidosHoje, registroMes, 7, tIn, tOut, custo);
  /* confere cada surpresa: fora o que repete, o que é "não" dela, as palavras proibidas,
     (22/12) a que não mostra de qual pista 8 a 10 veio (genérica) e a que fala de mar numa cidade sem mar */
  const jogadas = [], boas = [], P = pistasDe(suco), semMar = cidadeSemMar(suco.cidade), distintas = new Set(P.map((x) => x.nome)).size;
  let jaTemCerteza = false;
  function confere(lista) { (lista || []).forEach((g) => { const t = String(g.texto || "").trim(), cert = g.tipo === "certeza" && !jaTemCerteza;
    const pista = pistaDoTexto(t, P);
    const ruim = textoOk(t, suco, cert) || (boas.some((b) => parecido(b.texto, t)) ? "parecida com outra de hoje" : null)
      || (!pista ? "genérica: não mostra de qual pista dela veio" : null) || (semMar && LUGAR_MAR.test(norm(t)) ? "lugar que a cidade dela não tem" : null)
      || (pista && distintas >= suco.quantas && boas.some((b) => b.pista === pista) ? "mesma pista de outra de hoje" : null);
    if (ruim) jogadas.push({ texto: t, motivo: ruim });
    else { if (cert) jaTemCerteza = true; boas.push({ texto: t, tipo: cert ? "certeza" : g.tipo === "surpresa" ? "surpresa" : "aposta", pista, de: (g.de || []).filter((x) => typeof x === "string").slice(0, 4) }); } }); }
  confere(j.surpresas);
  /* (22/12) faltou surpresa: a IA tenta de novo UMA vez, escondido, sabendo o que foi recusado e por quê (só se ainda há tempo) */
  let tentativas = 1;
  if (boas.length < suco.quantas && jogadas.length && Date.now() - t0 < F7_TEMPO_MS / 2) {
    try { const ctrl2 = new AbortController(), tm2 = setTimeout(() => ctrl2.abort(), F7_TEMPO_MS - (Date.now() - t0));
      const pede = "Suco de hoje:\n" + JSON.stringify(rotulado(suco)) + "\n\nEstas surpresas foram RECUSADAS (não repita nem parecido): " + JSON.stringify(jogadas.map((x) => x.texto + " (" + x.motivo + ")"))
        + "\nJá aceitas (não repita): " + JSON.stringify(boas.map((b) => b.texto)) + "\nEscreva só as " + (suco.quantas - boas.length) + " que faltam, cada uma presa a uma pista forte dela.";
      const r2 = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", signal: ctrl2.signal,
        headers: { "x-api-key": env.ANTHROPIC_API_KEY || "", "anthropic-version": "2023-06-01", "anthropic-beta": "server-side-fallback-2026-07-01", "content-type": "application/json" },
        body: JSON.stringify({ model: F7_MODELO, max_tokens: 4000, fallbacks: "default", system: instrucaoPara(F7_INSTRUCAO, d),
          output_config: { effort: "low", format: { type: "json_schema", schema: F7_SCHEMA } }, messages: [{ role: "user", content: pede }] }) });
      clearTimeout(tm2);
      if (r2.ok) { const res2 = await r2.json(); const j2 = extrairJsonObjeto((res2.content || []).filter((b) => b.type === "text").map((b) => b.text).join(""));
        const i2 = Number(res2.usage?.input_tokens || 0), o2 = Number(res2.usage?.output_tokens || 0), c2 = (i2 / 1e6) * p[0] + (o2 / 1e6) * p[1];
        const reg2 = JSON.parse((await env.MEMORIA.get(chaveMes)) || '{"pedidos":0,"tokens_entrada":0,"tokens_saida":0,"custo_usd":0}');
        await registrarUso(env, agora, chaveDiaria, chaveMes, pedidosHoje + 1, reg2, 7, i2, o2, c2); tentativas = 2;
        if (j2) confere(j2.surpresas); }
    } catch (e) { /* sem segunda tentativa: segue com as que passaram (o app completa com a pergunta da Brisa) */ } }
  boas.sort((a, b) => (b.tipo === "certeza") - (a.tipo === "certeza"));   /* a certeza sempre na frente */
  let cartinha = null; const c = j.cartinha || {};
  if (c.texto && c.que_tal && !textoOk(c.que_tal, suco) && !temProibida(c.texto))
    cartinha = { texto: String(c.texto).slice(0, 400), que_tal: String(c.que_tal).slice(0, 240), de: (c.de || []).filter((x) => typeof x === "string").slice(0, 4) };
  return new Response(JSON.stringify({ status: "ok", cartinha, surpresas: boas.slice(0, suco.quantas), jogadas, tentativas, modelo, ms: Date.now() - t0,
    uso: { entrada: tIn, saida: tOut }, custo_usd: Number(custo.toFixed(5)) }), { status: 200, headers: cors });
}

/* ===================== 08/12 · FASE 6 com hipóteses criadas pela IA (Bloco 2) =====================
   O app manda o suco (só listas) + as pontes candidatas (pares de peças do guarda-chuva, com o nome de cada peça
   e se o app já tem certeza). A IA escolhe as 3 pontes que mais valem testar, escreve para cada uma uma LEITURA NOVA
   (uma hipótese que liga fases diferentes e que ela nunca disse com essas palavras), cenas de sábado à tarde que
   só quem tem essa ponte escolheria, cenas rivais e uma frase de fecho. */
const F6_INSTRUCAO = `Você é a inteligência do app 7entidos, que descobre o que faz bem a uma mulher brasileira (45 anos ou mais), pelos 7 sentidos.
Ela já passou pelas Fases 1 a 5. A Fase 6 confere, no jeito do jogo Akinator, as HIPÓTESES que cruzam as fases.
Você recebe o "suco" (só respostas de listas, nunca textos dela) e as "pontes candidatas": cada uma junta duas peças do perfil dela (ex.: tema Calma × sentido Audição), com o que o app já tem certeza ("ja_sabe").

Sua tarefa:
1) Escolher as 3 pontes que mais valem testar agora (as que, se confirmadas, mais dizem sobre ela e que o app ainda não sabe). Devolva o número "ref" de cada uma em ponte_1 (a mais forte), ponte_2 e ponte_3. As três têm refs diferentes. Se houver menos de 3 candidatas, repita a mais forte com cenas novas.
2) Para cada ponte escolhida, escrever:
 - "leitura": UMA frase curta (até 120 letras) com uma hipótese NOVA sobre ela, que liga as duas peças e cruza fases diferentes. Ela nunca disse isso com essas palavras: é uma descoberta, não um eco. Se uma das peças já está certa ("ja_sabe"), a leitura fala sobretudo da parte em dúvida. Tom de amiga próxima, na segunda pessoa ("você"). Ex.: "Quando o mundo fica barulhento, é um som baixinho que te traz de volta."
 - "de": de quais fases vem a ponte (ex.: "Fase 1 · tesouro + Fase 3 · o seu 10").
 - "cenas": 4 cenas de sábado à tarde (até 70 letras cada), concretas e diferentes entre si, que só quem tem ESSA ponte escolheria. Sem citar o que está sendo testado. Nada de devolver a resposta dela (se ela disse que ama ver fotos antigas, "ver fotos antigas" é proibido).
 - "rivais": 4 cenas de sábado à tarde (até 70 letras), igualmente gostosas e plausíveis, mas que puxam para o OUTRO lado (outra peça). Mesmo tamanho e tom das cenas, para a escolha ser justa.
 - "fecho": uma frase de fecho (até 120 letras), calorosa, para o fim da Fase 6 se a ponte for confirmada. Diferente da leitura.
3) "retrato": UMA frase (até 140 letras) que junta as duas primeiras pontes numa leitura só.

NUNCA
- Repetir a mesma atividade em duas cenas (nada de bolo no forno duas vezes). Todas as 24 cenas são diferentes entre si.
- Usar as palavras: terapia, tratamento, cura, ansiedade, depressão, melhorar, se cuidar, autocuidado.
- Explicar o porquê, dizer "acertei" ou "eu sei que você".
- Falar de doença, dieta, peso, dinheiro grande, bebida alcoólica, religião específica.
- Falar de sofrimento, aperto no peito, tristeza, problema ou "quando o dia pesar": fale só do que faz bem.
- Sugerir algo da lista "naos".
Responda só com o JSON pedido.`;
const F6_PONTE = { type: "object", additionalProperties: false, required: ["ref", "leitura", "de", "cenas", "rivais", "fecho"], properties: {
    ref: { type: "integer" }, leitura: { type: "string" }, de: { type: "string" },
    cenas: { type: "array", items: { type: "string" } }, rivais: { type: "array", items: { type: "string" } }, fecho: { type: "string" } } };
const F6_SCHEMA = { type: "object", additionalProperties: false, required: ["ponte_1", "ponte_2", "ponte_3", "retrato"], properties: {
  ponte_1: F6_PONTE, ponte_2: F6_PONTE, ponte_3: F6_PONTE, retrato: { type: "string" } } };
function limpaCandidatas(L) { return (Array.isArray(L) ? L : []).slice(0, 8).map((c, i) => ({ ref: i,
  pecas: (Array.isArray(c.pecas) ? c.pecas : []).filter((x) => typeof x === "string" && x.length <= 60).slice(0, 2),
  ja_sabe: (Array.isArray(c.ja_sabe) ? c.ja_sabe : []).filter((x) => typeof x === "string" && x.length <= 60).slice(0, 2) })).filter((c) => c.pecas.length === 2); }
function sucoRespostas(s) { const L = [];
  if (s.seu_10) ["o_que", "quando"].forEach((k) => { if (s.seu_10[k]) L.push(s.seu_10[k]); });
  return L.concat(s.ama_e_faz || [], s.ama_e_quase_nunca_faz || []); }
function limpaF6(t) { return String(t || "").replace(/["{}\[\]\\]+/g, "").replace(/([.!?…])\s*[0-9]+\s*$/, "$1").replace(/\s+/g, " ").trim(); }
const F6_PESADO = ["peito apert", "aperto no peito", "dia pesar", "dia pesado", "tristeza", "sofri", "chorar", "problema"];
function f6TextoOk(t, min, max, suco, ecoa) { t = String(t || "").trim();
  if (F6_PESADO.some((w) => norm(t).includes(norm(w)))) return "fala de sofrimento";
  if (t.length < min || t.length > max) return "tamanho";
  if (temProibida(t)) return "palavra proibida";
  if (ecoa && sucoRespostas(suco).some((r) => { const w = [...palavrasF7(r)]; return w.length >= 2 && w.every((p) => palavrasF7(t).has(p)); })) return "devolve a resposta dela";
  if ((suco.naos || []).some((x) => { const n = norm(t), w = [...palavrasF7(x)].filter((p) => p.length >= 5); return w.length && w.every((p) => n.includes(p)); })) return "parece um 'não' dela";
  return null; }
async function f6(request, env, cors, origin) {
  if (!origin || !ORIGENS_PERMITIDAS.includes(origin)) return new Response('{"erro":"Origem não autorizada"}', { status: 403, headers: { "Content-Type": "application/json; charset=utf-8" } });
  let d; try { d = await request.json(); } catch { return responderUsarBanco(cors); }
  const suco = limpaSuco((d && d.suco) || {}), cands = limpaCandidatas(d && d.candidatas);
  if (cands.length < 1) return responderUsarBanco(cors, { motivo: "sem pontes candidatas" });
  const agora = new Date(), dataHoje = agora.toISOString().slice(0, 10), mesAtual = agora.toISOString().slice(0, 7);
  const ip = request.headers.get("CF-Connecting-IP") || "desconhecido";
  const chaveDiaria = `diario:${dataHoje}:${await gerarHashAnonimo(ip + ":" + dataHoje)}`;
  const pedidosHoje = Number((await env.MEMORIA.get(chaveDiaria)) || "0");
  if (pedidosHoje >= limiteDia(env)) { await avisar(env, agora, "dia", "travou", pedidosHoje, limiteDia(env)); return responderUsarBanco(cors, { motivo: "limite do dia" }); }
  const limiteMensal = Number(env.LIMITE_MENSAL_USD || "15"), chaveMes = `gasto:${mesAtual}`;
  const registroMes = JSON.parse((await env.MEMORIA.get(chaveMes)) || '{"pedidos":0,"tokens_entrada":0,"tokens_saida":0,"custo_usd":0}');
  { const trava = await travaGasto(env, agora, registroMes); if (trava) return responderUsarBanco(cors, { motivo: trava }); }
  const { quantas, ja_sugerido, como_acordou, dia_semana, ...resto } = suco;
  const entrada = { "o que o app sabe dela": rotulado({ ...resto }), "pontes candidatas": cands };
  delete entrada["o que o app sabe dela"].quantas; delete entrada["o que o app sabe dela"].ja_sugerido; delete entrada["o que o app sabe dela"]["dia da semana"]; delete entrada["o que o app sabe dela"]["como acordou hoje"];
  const t0 = Date.now(), ctrl = new AbortController(), tm = setTimeout(() => ctrl.abort(), F7_TEMPO_MS);
  let res, modelo = F7_MODELO;
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", signal: ctrl.signal,
      headers: { "x-api-key": env.ANTHROPIC_API_KEY || "", "anthropic-version": "2023-06-01", "anthropic-beta": "server-side-fallback-2026-07-01", "content-type": "application/json" },
      body: JSON.stringify({ model: F7_MODELO, max_tokens: 8000, fallbacks: "default", system: instrucaoPara(F6_INSTRUCAO, d),
        output_config: { effort: "low", format: { type: "json_schema", schema: F6_SCHEMA } },
        messages: [{ role: "user", content: JSON.stringify(entrada) }] }) });
    clearTimeout(tm);
    if (!r.ok) { const tx = (await r.text()).slice(0, 200); await avisaSemCredito(env, tx); return responderUsarBanco(cors, { motivo: "ia status " + r.status, detalhe: tx }); }
    res = await r.json(); modelo = res.model || modelo;
  } catch (e) { clearTimeout(tm); return responderUsarBanco(cors, { motivo: "ia demorou ou caiu" }); }
  if (res.stop_reason === "refusal") return responderUsarBanco(cors, { motivo: "ia recusou" });
  const txt = (res.content || []).filter((b) => b.type === "text").map((b) => b.text).join("");
  const j = extrairJsonObjeto(txt); if (!j) return responderUsarBanco(cors, { motivo: "resposta fora do formato" });
  const tIn = Number(res.usage?.input_tokens || 0), tOut = Number(res.usage?.output_tokens || 0), p = PRECOS[modelo] || PRECOS[F7_MODELO];
  const custo = (tIn / 1e6) * p[0] + (tOut / 1e6) * p[1];
  await registrarUso(env, agora, chaveDiaria, chaveMes, pedidosHoje, registroMes, 6, tIn, tOut, custo);
  /* confere tudo: tamanho, palavras proibidas, "nãos", eco da resposta dela e cenas repetidas (mesma atividade) */
  const jogadas = [], todas = [], pontes = [], refs = {};
  [j.ponte_1, j.ponte_2, j.ponte_3].filter(Boolean).forEach((q) => { const ref = Number(q.ref); if (!cands.some((c) => c.ref === ref) || refs[ref]) return; refs[ref] = 1;
    const leit = limpaF6(q.leitura), rl = f6TextoOk(leit, 20, 160, suco, true);
    if (rl) { jogadas.push({ texto: leit, motivo: rl }); return; }
    const filtra = (L) => (Array.isArray(L) ? L : []).map(limpaF6).filter((t) => {
      const r = f6TextoOk(t, 8, 90, suco, true) || (todas.some((o) => parecido(o, t)) ? "cena parecida com outra" : null);
      if (r) { jogadas.push({ texto: t, motivo: r }); return false; } todas.push(t); return true; }).slice(0, 4);
    const cenas = filtra(q.cenas), rivais = filtra(q.rivais);
    const fecho = limpaF6(q.fecho), fechoOk = !f6TextoOk(fecho, 20, 160, suco, true);
    if (cenas.length < 2 || rivais.length < 2) { jogadas.push({ texto: leit, motivo: "poucas cenas boas" }); return; }
    pontes.push({ ref, leitura: leit, de: String(q.de || "").slice(0, 120), cenas, rivais, fecho: fechoOk ? fecho : null }); });
  const ret = limpaF6(j.retrato), retrato = !f6TextoOk(ret, 20, 180, suco, true) ? ret : null;
  if (!pontes.length) return responderUsarBanco(cors, { motivo: "nenhuma ponte passou na conferência", jogadas });
  return new Response(JSON.stringify({ status: "ok", pontes: pontes.slice(0, 3), retrato, jogadas, modelo, ms: Date.now() - t0,
    uso: { entrada: tIn, saida: tOut }, custo_usd: Number(custo.toFixed(5)) }), { status: 200, headers: cors });
}

/* ===================== 13/12 21h20 · Daniel: campanha "grátis até domingo para as 100 primeiras convidadas" =====================
   O app manda só um número aleatório do celular (nada da pessoa). As 100 primeiras ganham vaga; da 101ª em diante, a trava volta.
   Depois do domingo 20/12 (23h59 de Brasília) a campanha acaba para todas (isso o app confere sozinho). */
const VAGAS_MAX = 100, VAGAS_FIM = Date.UTC(2026, 11, 21, 3, 0, 0);
async function vaga(request, env, cors, origin) {
  if (!origin || !ORIGENS_PERMITIDAS.includes(origin)) return new Response('{"erro":"Origem não autorizada"}', { status: 403, headers: { "Content-Type": "application/json; charset=utf-8" } });
  let d; try { d = await request.json(); } catch { d = {}; }
  const id = typeof d.id === "string" && /^[a-z0-9]{12,40}$/.test(d.id) ? d.id : null;
  const total = Number((await env.MEMORIA.get("vagas:total")) || "0");
  if (Date.now() >= VAGAS_FIM) return new Response(JSON.stringify({ status: "acabou", total }), { status: 200, headers: cors });
  if (!id) return new Response('{"status":"erro"}', { status: 400, headers: cors });
  const ja = await env.MEMORIA.get("vagas:id:" + id);
  if (ja) return new Response(JSON.stringify({ status: "ok", n: Number(ja), total }), { status: 200, headers: cors });
  if (total >= VAGAS_MAX) return new Response(JSON.stringify({ status: "cheio", total }), { status: 200, headers: cors });
  const n = total + 1;
  await env.MEMORIA.put("vagas:total", String(n));
  await env.MEMORIA.put("vagas:id:" + id, String(n), { expirationTtl: 40 * 86400 });
  return new Response(JSON.stringify({ status: "ok", n, total: n }), { status: 200, headers: cors });
}
