// Testes da assinatura do Google Play (/play/verificar). Nenhuma chave real e nenhuma chamada de verdade ao Google:
// a "internet" aqui é falsa. Rodar: node servidor-pagamentos/testes-play.mjs
import assert from "node:assert";
import { generateKeyPairSync, createVerify } from "node:crypto";
import servidor, { lerAssinaturaPlay, esquecerTokenGoogle } from "./worker.js";

const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const CONTA = JSON.stringify({ client_email: "teste@projeto.iam.gserviceaccount.com", private_key: privateKey.export({ type: "pkcs8", format: "pem" }) });
const KV = new Map();
const ENV = { GOOGLE_PLAY_CONTA: CONTA, PRESENTES: { get: async (k) => KV.get(k) ?? null, put: async (k, v) => { KV.set(k, v); } } };
const TOKEN = "abcdefghijklmnop.AO-J1Oz_teste_123";
const FUTURO = new Date(Date.now() + 30 * 864e5).toISOString(), PASSADO = new Date(Date.now() - 864e5).toISOString();

let assinaturaGoogle, chamadas = [];
globalThis.fetch = async (url, op = {}) => {
  url = String(url); chamadas.push({ url, op });
  if (url === "https://oauth2.googleapis.com/token") {
    const jwt = new URLSearchParams(op.body).get("assertion").split(".");
    const v = createVerify("RSA-SHA256"); v.update(jwt[0] + "." + jwt[1]);
    assert.ok(v.verify(publicKey, Buffer.from(jwt[2], "base64url")), "a assinatura do pedido ao Google confere");
    const claims = JSON.parse(Buffer.from(jwt[1], "base64url"));
    assert.strictEqual(claims.scope, "https://www.googleapis.com/auth/androidpublisher");
    return new Response(JSON.stringify({ access_token: "ACESSO", expires_in: 3600 }));
  }
  assert.strictEqual(op.headers.Authorization, "Bearer ACESSO");
  if (url.includes("/subscriptionsv2/tokens/")) {
    assert.ok(url.includes("/applications/br.com.setentidos.app/purchases/subscriptionsv2/tokens/" + encodeURIComponent(TOKEN)));
    return assinaturaGoogle ? new Response(JSON.stringify(assinaturaGoogle)) : new Response("{}", { status: 404 });
  }
  if (url.endsWith(":acknowledge")) return new Response("{}");
  throw new Error("chamada inesperada: " + url);
};
const verificar = (token, origem = "https://7entidos.com.br", env = ENV) => servidor.fetch(new Request("https://w/play/verificar", {
  method: "POST", headers: { Origin: origem, "Content-Type": "application/json" }, body: JSON.stringify({ token }) }), env);
const linha = (productId, expiryTime, renova = true) => ({ productId, expiryTime, autoRenewingPlan: { autoRenewEnabled: renova } });

// 1. Compra nova do Premium mensal: confere, confirma no Google e devolve {tipo, ate}
assinaturaGoogle = { subscriptionState: "SUBSCRIPTION_STATE_ACTIVE", acknowledgementState: "ACKNOWLEDGEMENT_STATE_PENDING", testPurchase: {}, lineItems: [linha("premium_mensal", FUTURO)] };
let r = await verificar(TOKEN); let d = await r.json();
assert.strictEqual(r.status, 200);
assert.deepStrictEqual(d, { ok: true, tipo: "premium", ate: FUTURO, produto: "premium_mensal", renova: true, estado: "active", teste: true });
assert.ok(chamadas.some((c) => c.url.endsWith("/purchases/subscriptions/premium_mensal/tokens/" + encodeURIComponent(TOKEN) + ":acknowledge")), "confirmou a compra");
assert.strictEqual(KV.get("play:dia:" + new Date().toISOString().slice(0, 10) + ":premium_mensal:teste"), "1", "conta a venda (só o número)");

// 2. Já confirmada: não confirma de novo; o pedido de acesso ao Google é reaproveitado
chamadas = []; assinaturaGoogle = { ...assinaturaGoogle, acknowledgementState: "ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED", testPurchase: undefined, lineItems: [linha("pro_anual", FUTURO)] };
d = await (await verificar(TOKEN)).json();
assert.strictEqual(d.tipo, "pro"); assert.strictEqual(d.teste, false);
assert.ok(!chamadas.some((c) => c.url.endsWith(":acknowledge")));
assert.ok(!chamadas.some((c) => c.url.includes("oauth2")), "acesso reaproveitado");

// 3. Cancelada: continua valendo até a data, sem renovar
assinaturaGoogle = { subscriptionState: "SUBSCRIPTION_STATE_CANCELED", lineItems: [linha("premium_anual", FUTURO, false)] };
d = await (await verificar(TOKEN)).json();
assert.strictEqual(d.ok, true); assert.strictEqual(d.renova, false); assert.strictEqual(d.ate, FUTURO); assert.strictEqual(d.estado, "canceled");

// 4. Vencida ou reembolsada: devolve a data já passada (o app trata como plano acabado)
assinaturaGoogle = { subscriptionState: "SUBSCRIPTION_STATE_EXPIRED", acknowledgementState: "ACKNOWLEDGEMENT_STATE_PENDING", lineItems: [linha("pro_mensal", PASSADO, false)] };
chamadas = []; d = await (await verificar(TOKEN)).json();
assert.strictEqual(d.ate, PASSADO); assert.ok(!chamadas.some((c) => c.url.endsWith(":acknowledge")), "não confirma assinatura vencida");

// 5. Pagamento pendente, produto desconhecido, recibo inexistente, recibo malformado, outro site
assinaturaGoogle = { subscriptionState: "SUBSCRIPTION_STATE_PENDING", lineItems: [linha("premium_mensal", FUTURO)] };
r = await verificar(TOKEN); assert.strictEqual(r.status, 202); assert.strictEqual((await r.json()).erro, "pendente");
assinaturaGoogle = { subscriptionState: "SUBSCRIPTION_STATE_ACTIVE", lineItems: [linha("outra_coisa", FUTURO)] };
assert.strictEqual((await (await verificar(TOKEN)).json()).erro, "produto_desconhecido");
assinaturaGoogle = null; assert.strictEqual((await (await verificar(TOKEN)).json()).erro, "nao_encontrada");
r = await verificar("curto"); assert.strictEqual(r.status, 400); assert.strictEqual((await r.json()).erro, "token_invalido");
assert.strictEqual((await verificar("x/../y" + "a".repeat(30))).status, 400);
assert.strictEqual((await verificar(TOKEN, "https://outro-site.com")).status, 403);

// 6. Sem a conta do Google configurada: erro claro, sem quebrar
esquecerTokenGoogle();
r = await verificar(TOKEN, "https://7entidos.com.br", {}); assert.strictEqual(r.status, 500);

// 7. Upgrade (Pro -> Premium): duas linhas, vale a de data mais longe
assert.strictEqual(lerAssinaturaPlay({ subscriptionState: "SUBSCRIPTION_STATE_ACTIVE", lineItems: [linha("pro_mensal", PASSADO), linha("premium_mensal", FUTURO)] }).tipo, "premium");

console.log("testes-play: todos passaram");
