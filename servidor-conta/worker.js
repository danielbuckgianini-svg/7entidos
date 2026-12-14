// =====================================================================
// 7entidos · CONTA ÚNICA (14/12, decisão do Daniel 20h28)
// Uma conta só (e-mail + senha) para o 7entidos e para o 7entidos Kids, com o mesmo plano pago.
//
// Como funciona:
// - A pessoa ADULTA cria a conta com e-mail + senha. A senha nunca fica guardada: guardamos só um
//   "embaralhado" dela (PBKDF2-SHA256, 100 mil voltas, com sal próprio de cada conta).
// - Quando uma compra da Google Play é conferida, o app manda o recibo para cá (/conta/vincular).
//   Este servidor pergunta ao próprio Google (mesmo código do 7entidos-pagamentos) e prende o plano à conta.
// - Qualquer app que entrar com a mesma conta lê o plano em /conta/direito. Assim o Kids usa o plano
//   comprado no 7entidos sem vender nada fora da loja.
// - Nada de Pix, nada de link para site: isto é só conta e direito de uso.
//
// Configuração no Cloudflare (Worker novo "7entidos-conta"):
//   CONTAS (KV)                 armazenamento das contas (criar em Workers KV e ligar com o nome CONTAS)
//   GOOGLE_PLAY_CONTA (segredo) o mesmo .json de conta de serviço do 7entidos-pagamentos
//                               (quem cola é o Daniel, no painel; ninguém digita no chat)
// Para colar no painel, use o arquivo montado: servidor-conta/para-colar.js (bash servidor-conta/montar.sh).
// =====================================================================
import { verificarPlay, verificarPasses, PLAY } from "../servidor-pagamentos/worker.js";

export const ORIGENS = ["https://7entidos.com.br", "https://www.7entidos.com.br"];
const ITER = 100000;                      // o limite do Cloudflare para PBKDF2
const SESSAO_DIAS = 90;
const MAX_TENTATIVAS = 8, JANELA_TENTATIVAS = 15 * 60;   // 8 senhas erradas em 15 min: espera
const REVER_HORAS = 6;                    // de quanto em quanto tempo o plano é conferido de novo no Google
const MAX_COMPRAS = 30;
const EMAIL_OK = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/;
export const VERSAO_TERMO = "conta-1412";

const enc = new TextEncoder();
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
async function sha(s) { return hex(await crypto.subtle.digest("SHA-256", enc.encode(String(s)))); }
function aleatorio(n = 32) { const b = new Uint8Array(n); crypto.getRandomValues(b); return hex(b); }
function igual(a, b) { a = String(a); b = String(b); if (a.length !== b.length) return false; let x = 0; for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i); return x === 0; }

export async function embaralhar(senha, sal, iter = ITER) {
  const chave = await crypto.subtle.importKey("raw", enc.encode(senha), "PBKDF2", false, ["deriveBits"]);
  return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: enc.encode(sal), iterations: iter }, chave, 256));
}

export function limparEmail(e) { e = String(e || "").trim().toLowerCase(); return EMAIL_OK.test(e) ? e : null; }
const chaveConta = async (email) => "u:" + (await sha("conta:" + email));
const chaveSessao = async (t) => "s:" + (await sha("sessao:" + t));
const chaveTent = async (email) => "t:" + (await sha("tent:" + email));

async function lerJSON(kv, k) { const v = await kv.get(k); if (!v) return null; try { return JSON.parse(v); } catch (e) { return null; } }

// ---------- direito (plano) ----------
// Junta o que o Google respondeu: Premium vale mais enquanto vale; senão, o que acabar mais tarde.
export function juntarDireito(itens, agora = Date.now()) {
  const fim = { pro: 0, premium: 0 };
  for (const i of itens) if (i && i.ok && fim[i.tipo] !== undefined) fim[i.tipo] = Math.max(fim[i.tipo], Date.parse(i.ate) || 0);
  if (!fim.pro && !fim.premium) return null;
  const tipo = fim.premium > agora ? "premium" : fim.pro > agora ? "pro" : (fim.premium >= fim.pro ? "premium" : "pro");
  return { tipo, ate: new Date(fim[tipo]).toISOString(), ativo: fim[tipo] > agora };
}

async function conferirCompras(env, compras) {
  const subs = compras.filter((c) => c.tipo === "sub"), passes = compras.filter((c) => c.tipo === "passe");
  const res = [];
  for (const c of subs) { const r = await verificarPlay(env, c.token); if (r.status === 200) res.push(r.dados); }
  if (passes.length) { const r = await verificarPasses(env, passes.map((c) => ({ token: c.token, produto: c.produto }))); if (r.status === 200) res.push(r.dados); }
  return juntarDireito(res);
}

async function direitoAtual(env, conta, forcar = false) {
  const visto = conta.direito && Date.parse(conta.direito.conferido || 0);
  const venceu = conta.direito && Date.parse(conta.direito.ate) < Date.now();
  if (!forcar && conta.direito && !venceu && Date.now() - visto < REVER_HORAS * 3600e3) return conta.direito;
  if (!conta.compras || !conta.compras.length) return conta.direito || null;
  try {
    const d = await conferirCompras(env, conta.compras);
    conta.direito = d ? { ...d, conferido: new Date().toISOString() } : null;
    return conta.direito;
  } catch (e) { console.log("conta_conferir_falhou"); return conta.direito || null; } // o Google fora do ar não tira o plano
}

// ---------- resposta ----------
function resposta(dados, status, origem) {
  const h = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
  if (ORIGENS.includes(origem)) { h["Access-Control-Allow-Origin"] = origem; h["Vary"] = "Origin"; }
  return new Response(JSON.stringify(dados), { status, headers: h });
}
const publico = (d) => d ? { tipo: d.tipo, ate: d.ate, ativo: Date.parse(d.ate) > Date.now() } : null;

async function sessaoDe(env, request) {
  const a = request.headers.get("Authorization") || "", t = a.startsWith("Bearer ") ? a.slice(7).trim() : "";
  if (!/^[0-9a-f]{64}$/.test(t)) return null;
  const s = await lerJSON(env.CONTAS, await chaveSessao(t)); if (!s) return null;
  const conta = await lerJSON(env.CONTAS, s.u); if (!conta) return null;
  return { t, k: s.u, conta };
}
async function novaSessao(env, k) {
  const t = aleatorio(32);
  await env.CONTAS.put(await chaveSessao(t), JSON.stringify({ u: k, criada: new Date().toISOString() }), { expirationTtl: SESSAO_DIAS * 86400 });
  return t;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url), origem = request.headers.get("Origin") || "";
    if (request.method === "OPTIONS") {
      if (!ORIGENS.includes(origem)) return new Response(null, { status: 403 });
      return new Response(null, { status: 204, headers: { "Access-Control-Allow-Origin": origem, "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization", "Access-Control-Max-Age": "86400", Vary: "Origin" } });
    }
    if (url.pathname === "/" && request.method === "GET") return resposta({ ok: true, servico: "7entidos-conta", versao: VERSAO_TERMO }, 200, origem);
    if (!url.pathname.startsWith("/conta/")) return resposta({ ok: false, erro: "nao_encontrado" }, 404, origem);
    if (!ORIGENS.includes(origem)) return resposta({ ok: false, erro: "origem_nao_permitida" }, 403, origem);
    if (!env.CONTAS) return resposta({ ok: false, erro: "sem_armazenamento" }, 503, origem);
    let corpo = {};
    if (request.method === "POST") { try { corpo = await request.json(); } catch (e) { corpo = {}; } }
    corpo = corpo && typeof corpo === "object" ? corpo : {};

    try {
      // Criar conta (sempre de adulto; a caixa de consentimento vem desmarcada no app e precisa ser marcada)
      if (url.pathname === "/conta/criar" && request.method === "POST") {
        const email = limparEmail(corpo.email), senha = String(corpo.senha || "");
        if (!email) return resposta({ ok: false, erro: "email_invalido" }, 400, origem);
        if (senha.length < 8 || senha.length > 200) return resposta({ ok: false, erro: "senha_curta" }, 400, origem);
        if (corpo.aceito !== true || corpo.adulto !== true) return resposta({ ok: false, erro: "falta_consentimento" }, 400, origem);
        const k = await chaveConta(email);
        if (await env.CONTAS.get(k)) return resposta({ ok: false, erro: "ja_existe" }, 409, origem);
        const sal = aleatorio(16);
        const conta = { email, sal, iter: ITER, hash: await embaralhar(senha, sal), criada: new Date().toISOString(),
                        termo: { versao: VERSAO_TERMO, quando: new Date().toISOString() }, compras: [], direito: null };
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
        if (!ok) { await env.CONTAS.put(kt, String(tent + 1), { expirationTtl: JANELA_TENTATIVAS }); return resposta({ ok: false, erro: "email_ou_senha" }, 401, origem); }
        if (tent) await env.CONTAS.delete(kt);
        const d = await direitoAtual(env, conta); await env.CONTAS.put(k, JSON.stringify(conta));
        return resposta({ ok: true, sessao: await novaSessao(env, k), email, direito: publico(d) }, 200, origem);
      }

      const s = await sessaoDe(env, request);
      if (!s) return resposta({ ok: false, erro: "sem_sessao" }, 401, origem);

      if (url.pathname === "/conta/direito" && request.method === "GET") {
        const d = await direitoAtual(env, s.conta); await env.CONTAS.put(s.k, JSON.stringify(s.conta));
        return resposta({ ok: true, email: s.conta.email, direito: publico(d) }, 200, origem);
      }

      // Prende uma compra da Play à conta (só depois de o próprio Google confirmar)
      if (url.pathname === "/conta/vincular" && request.method === "POST") {
        const novas = Array.isArray(corpo.passes) ? corpo.passes.map((p) => ({ tipo: "passe", produto: p && p.produto, token: p && p.token }))
                    : corpo.produto && PLAY.passes[corpo.produto] ? [{ tipo: "passe", produto: corpo.produto, token: corpo.token }]
                    : [{ tipo: "sub", produto: corpo.produto || "", token: corpo.token }];
        const validas = novas.filter((c) => typeof c.token === "string" && c.token.length >= 20 && c.token.length <= 600 && (c.tipo === "sub" || PLAY.passes[c.produto]));
        if (!validas.length) return resposta({ ok: false, erro: "token_invalido" }, 400, origem);
        const d = await conferirCompras(env, validas);
        if (!d) return resposta({ ok: false, erro: "nao_encontrada" }, 404, origem);
        const ja = new Set((s.conta.compras || []).map((c) => c.token));
        s.conta.compras = (s.conta.compras || []).concat(validas.filter((c) => !ja.has(c.token)).map((c) => ({ ...c, quando: new Date().toISOString() }))).slice(-MAX_COMPRAS);
        const tudo = await direitoAtual(env, s.conta, true);
        await env.CONTAS.put(s.k, JSON.stringify(s.conta));
        return resposta({ ok: true, direito: publico(tudo) }, 200, origem);
      }

      if (url.pathname === "/conta/sair" && request.method === "POST") {
        await env.CONTAS.delete(await chaveSessao(s.t));
        return resposta({ ok: true }, 200, origem);
      }

      // LGPD: a pessoa apaga a própria conta (pede a senha de novo)
      if (url.pathname === "/conta/apagar" && request.method === "POST") {
        if (!igual(await embaralhar(String(corpo.senha || ""), s.conta.sal, s.conta.iter || ITER), s.conta.hash)) return resposta({ ok: false, erro: "email_ou_senha" }, 401, origem);
        await env.CONTAS.delete(s.k); await env.CONTAS.delete(await chaveSessao(s.t));
        return resposta({ ok: true, apagada: true }, 200, origem);
      }
      return resposta({ ok: false, erro: "nao_encontrado" }, 404, origem);
    } catch (e) {
      console.log("conta_erro", String(e && e.message));
      return resposta({ ok: false, erro: "erro_interno" }, 500, origem);
    }
  },
};
