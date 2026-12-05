// Testes do PASSE de 30 dias como PRODUTO AVULSO (purchases.products). Nada de chave real nem de Google de verdade:
// a "internet" aqui é falsa. Rodar: node servidor-pagamentos/testes-passe.mjs
import assert from "node:assert";
import { generateKeyPairSync } from "node:crypto";
import servidor, { somarPasses, esquecerTokenGoogle } from "./worker.js";

const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const CONTA = JSON.stringify({ client_email: "teste@projeto.iam.gserviceaccount.com", private_key: privateKey.export({ type: "pkcs8", format: "pem" }) });
const KV = new Map();
const ENV = { GOOGLE_PLAY_CONTA: CONTA, PRESENTES: { get: async (k) => KV.get(k) ?? null, put: async (k, v) => { KV.set(k, v); } } };
const DIA = 864e5, AGORA = Date.now();
const GOOGLE = new Map();     // token -> resposta do Google
const consumidos = [];
globalThis.fetch = async (url, op = {}) => {
  url = String(url);
  if (url === "https://oauth2.googleapis.com/token") return new Response(JSON.stringify({ access_token: "ACESSO", expires_in: 3600 }));
  assert.strictEqual(op.headers.Authorization, "Bearer ACESSO");
  const m = url.match(/\/applications\/br\.com\.setentidos\.app\/purchases\/products\/([^/]+)\/tokens\/([^/:]+)(:consume)?$/);
  assert.ok(m, "endereço do Google certo: " + url);
  const tok = decodeURIComponent(m[2]), g = GOOGLE.get(tok);
  if (!g || g.produto !== decodeURIComponent(m[1])) return new Response("{}", { status: 404 });
  if (m[3]) { assert.strictEqual(op.method, "POST"); consumidos.push(tok); g.consumptionState = 1; return new Response(""); }
  return new Response(JSON.stringify(g));
};
const compra = (tok, produto, diasAtras, extra = {}) => GOOGLE.set(tok, Object.assign({ produto, purchaseState: 0, consumptionState: 0,
  purchaseTimeMillis: String(AGORA - diasAtras * DIA), purchaseType: 0, kind: "androidpublisher#productPurchase" }, extra));
const pede = async (corpo) => {
  const r = await servidor.fetch(new Request("https://x/play/verificar", { method: "POST", headers: { Origin: "https://7entidos.com.br", "Content-Type": "application/json" }, body: JSON.stringify(corpo) }), ENV, {});
  return { status: r.status, d: await r.json() };
};
const dias = (iso) => Math.round((Date.parse(iso) - AGORA) / DIA);
esquecerTokenGoogle();

// 1) compra nova do Passe Pro: liga o Pro por 30 dias e o servidor consome a compra (confirma e deixa comprar de novo)
compra("tokenPassePro_000000001", "passe_pro_30", 0);
let r = await pede({ token: "tokenPassePro_000000001", produto: "passe_pro_30" });
assert.strictEqual(r.status, 200); assert.strictEqual(r.d.ok, true); assert.strictEqual(r.d.tipo, "pro");
assert.strictEqual(dias(r.d.ate), 30); assert.strictEqual(r.d.renova, false); assert.strictEqual(r.d.passe, true);
assert.deepStrictEqual(consumidos, ["tokenPassePro_000000001"]);
console.log("ok 1 · compra do Passe Pro liga o Pro por 30 dias e a compra é consumida");

// 2) conferir de novo não consome outra vez e não muda a data
r = await pede({ passes: [{ token: "tokenPassePro_000000001", produto: "passe_pro_30" }] });
assert.strictEqual(dias(r.d.ate), 30); assert.strictEqual(consumidos.length, 1);
console.log("ok 2 · conferir de novo não consome nem muda a data");

// 3) RECARREGAR faltando 2 dias: a compra antiga foi há 28 dias; a nova soma 30 depois do fim (2 + 30 = 32)
GOOGLE.clear(); consumidos.length = 0;
compra("tokenPassePro_antigo_0001", "passe_pro_30", 28, { consumptionState: 1 });
compra("tokenPassePro_recarga_001", "passe_pro_30", 0);
r = await pede({ passes: [{ token: "tokenPassePro_antigo_0001", produto: "passe_pro_30" }, { token: "tokenPassePro_recarga_001", produto: "passe_pro_30" }] });
assert.strictEqual(r.d.tipo, "pro"); assert.strictEqual(dias(r.d.ate), 32); assert.deepStrictEqual(consumidos, ["tokenPassePro_recarga_001"]);
console.log("ok 3 · recarregar 2 dias antes soma: vale mais 32 dias");

// 4) compra reembolsada/cancelada não vale
GOOGLE.clear();
compra("tokenPassePremium_reemb01", "passe_premium_30", 1, { purchaseState: 1 });
r = await pede({ token: "tokenPassePremium_reemb01", produto: "passe_premium_30" });
assert.strictEqual(r.status, 404); assert.strictEqual(r.d.ok, false);
console.log("ok 4 · compra reembolsada não liga o plano");

// 5) pagamento pendente (boleto, por exemplo): responde "pendente", sem ligar
GOOGLE.clear();
compra("tokenPassePremium_pend001", "passe_premium_30", 0, { purchaseState: 2 });
r = await pede({ token: "tokenPassePremium_pend001", produto: "passe_premium_30" });
assert.strictEqual(r.status, 202); assert.strictEqual(r.d.erro, "pendente");
console.log("ok 5 · pagamento pendente espera, sem ligar");

// 6) Passe Premium ativo vale mais que Pro ativo; Passe vencido aparece como vencido
GOOGLE.clear();
compra("tokenPassePro_000000006", "passe_pro_30", 5, { consumptionState: 1 });
compra("tokenPassePremium_00006b", "passe_premium_30", 10, { consumptionState: 1 });
r = await pede({ passes: [{ token: "tokenPassePro_000000006", produto: "passe_pro_30" }, { token: "tokenPassePremium_00006b", produto: "passe_premium_30" }] });
assert.strictEqual(r.d.tipo, "premium"); assert.strictEqual(dias(r.d.ate), 20);
assert.strictEqual(somarPasses([{ produto: "passe_pro_30", estado: 0, quando: AGORA - 40 * DIA }]).estado, "vencida");
console.log("ok 6 · Premium ativo vale mais que Pro; Passe de 40 dias atrás está vencido");

// 7) token de outro produto ou lixo: recusado sem chamar o Google
r = await pede({ passes: [{ token: "x", produto: "passe_pro_30" }, { token: "tokenQualquer_000000007", produto: "premium_mensal" }] });
assert.strictEqual(r.status, 400);
console.log("ok 7 · lista sem Passe válido é recusada");

// 8) as vendas entram no resumo (só números), uma vez por compra
assert.ok([...KV.keys()].some((k) => k.includes(":passe_pro_30:teste")));
console.log("ok 8 · venda contada no resumo (só números)");
console.log("\nTodos os testes do Passe avulso passaram.");
