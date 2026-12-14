// Testes da conta única (7entidos + Kids). Nenhuma chave real e nenhuma chamada de verdade ao Google:
// a "internet" e o armazenamento aqui são falsos. Rodar: node servidor-conta/testes.mjs
import assert from "node:assert";
import { generateKeyPairSync } from "node:crypto";
import conta, { juntarDireito, limparEmail } from "./worker.js";
import { esquecerTokenGoogle } from "../servidor-pagamentos/worker.js";

const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const KV = new Map();
const CONTAS = { get: async (k) => KV.get(k) ?? null, put: async (k, v) => { KV.set(k, v); }, delete: async (k) => { KV.delete(k); } };
const ENV = { CONTAS, GOOGLE_PLAY_CONTA: JSON.stringify({ client_email: "t@p.iam.gserviceaccount.com", private_key: privateKey.export({ type: "pkcs8", format: "pem" }) }) };
const FUTURO = new Date(Date.now() + 30 * 864e5).toISOString(), PASSADO = new Date(Date.now() - 864e5).toISOString();
const TOKEN = "abcdefghijklmnop.AO-J1Oz_conta_123";

let assinatura = null, chamadasGoogle = 0;
globalThis.fetch = async (url) => {
  url = String(url); chamadasGoogle++;
  if (url === "https://oauth2.googleapis.com/token") return new Response(JSON.stringify({ access_token: "ACESSO", expires_in: 3600 }));
  if (url.includes("/subscriptionsv2/tokens/")) return assinatura ? new Response(JSON.stringify(assinatura)) : new Response("{}", { status: 404 });
  if (url.endsWith(":acknowledge")) return new Response("{}");
  throw new Error("chamada inesperada: " + url);
};
const O = "https://7entidos.com.br";
async function pede(caminho, corpo, { sessao, origem = O, metodo } = {}) {
  const h = { Origin: origem, "Content-Type": "application/json" }; if (sessao) h.Authorization = "Bearer " + sessao;
  const r = await conta.fetch(new Request("https://w" + caminho, { method: metodo || (corpo ? "POST" : "GET"), headers: h, body: corpo ? JSON.stringify(corpo) : undefined }), ENV);
  return { status: r.status, d: await r.json(), h: r.headers };
}

// 1. Criar conta: sem consentimento não cria; e-mail ruim e senha curta não passam
assert.strictEqual((await pede("/conta/criar", { email: "Ana@Exemplo.com", senha: "12345678" })).d.erro, "falta_consentimento");
assert.strictEqual((await pede("/conta/criar", { email: "ana", senha: "12345678", aceito: true, adulto: true })).d.erro, "email_invalido");
assert.strictEqual((await pede("/conta/criar", { email: "ana@exemplo.com", senha: "123", aceito: true, adulto: true })).d.erro, "senha_curta");
let r = await pede("/conta/criar", { email: " Ana@Exemplo.com ", senha: "segredo-bom", aceito: true, adulto: true });
assert.strictEqual(r.status, 201); assert.strictEqual(r.d.email, "ana@exemplo.com"); assert.match(r.d.sessao, /^[0-9a-f]{64}$/);
assert.strictEqual(r.h.get("Access-Control-Allow-Origin"), O);
const guardado = [...KV.values()].join("\n");
assert.ok(!guardado.includes("segredo-bom"), "a senha não fica guardada");
assert.ok(!guardado.includes(r.d.sessao), "a sessão também só fica embaralhada");
assert.ok(![...KV.keys()].some((k) => k.includes("ana@")), "o e-mail não vira nome de chave");
assert.strictEqual((await pede("/conta/criar", { email: "ana@exemplo.com", senha: "outra-senha", aceito: true, adulto: true })).status, 409);

// 2. Outro site não entra
assert.strictEqual((await pede("/conta/entrar", { email: "ana@exemplo.com", senha: "segredo-bom" }, { origem: "https://golpe.com" })).status, 403);

// 3. Entrar: senha errada não; certa sim (é o que o app do Kids faz)
assert.strictEqual((await pede("/conta/entrar", { email: "ana@exemplo.com", senha: "errada!!" })).status, 401);
r = await pede("/conta/entrar", { email: "ANA@exemplo.com", senha: "segredo-bom" });
assert.strictEqual(r.status, 200); assert.strictEqual(r.d.direito, null);
const sessaoKids = r.d.sessao;

// 4. Sem plano ainda
r = await pede("/conta/direito", null, { sessao: sessaoKids });
assert.strictEqual(r.d.direito, null); assert.strictEqual(r.d.email, "ana@exemplo.com");
assert.strictEqual((await pede("/conta/direito", null, { sessao: "0".repeat(64) })).status, 401);

// 5. O 7entidos prende a compra da Play à conta; o Kids, com a mesma conta, vê o plano
assinatura = { subscriptionState: "SUBSCRIPTION_STATE_ACTIVE", acknowledgementState: "ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED", lineItems: [{ productId: "premium_mensal", expiryTime: FUTURO, autoRenewingPlan: { autoRenewEnabled: true } }] };
const sessao7e = (await pede("/conta/entrar", { email: "ana@exemplo.com", senha: "segredo-bom" })).d.sessao;
r = await pede("/conta/vincular", { token: TOKEN, produto: "premium_mensal" }, { sessao: sessao7e });
assert.strictEqual(r.status, 200); assert.deepStrictEqual(r.d.direito, { tipo: "premium", ate: FUTURO, ativo: true });
r = await pede("/conta/direito", null, { sessao: sessaoKids });
assert.deepStrictEqual(r.d.direito, { tipo: "premium", ate: FUTURO, ativo: true }, "o Kids vê o mesmo plano");
assert.ok(!JSON.stringify(r.d).includes(TOKEN), "o recibo nunca volta para o app");

// 6. Recibo que o Google não conhece não vira plano
assinatura = null;
assert.strictEqual((await pede("/conta/vincular", { token: "zzzzzzzzzzzzzzzzzzzzzzzz", produto: "pro_mensal" }, { sessao: sessao7e })).status, 404);

// 7. Dentro das 6 horas não pergunta de novo ao Google; Google fora do ar não tira o plano
chamadasGoogle = 0; await pede("/conta/direito", null, { sessao: sessaoKids }); assert.strictEqual(chamadasGoogle, 0);
esquecerTokenGoogle();
globalThis.fetch = async () => { throw new Error("google fora do ar"); };
const kConta = [...KV.keys()].find((k) => k.startsWith("u:")); const c = JSON.parse(KV.get(kConta));
c.direito.conferido = PASSADO; KV.set(kConta, JSON.stringify(c));
r = await pede("/conta/direito", null, { sessao: sessaoKids });
assert.strictEqual(r.d.direito.tipo, "premium", "falha do Google não tira o plano");

// 8. Muitas senhas erradas: espera
for (let i = 0; i < 8; i++) await pede("/conta/entrar", { email: "ana@exemplo.com", senha: "errada" + i });
assert.strictEqual((await pede("/conta/entrar", { email: "ana@exemplo.com", senha: "segredo-bom" })).status, 429);

// 9. Sair e apagar (LGPD)
assert.strictEqual((await pede("/conta/sair", {}, { sessao: sessaoKids })).status, 200);
assert.strictEqual((await pede("/conta/direito", null, { sessao: sessaoKids })).status, 401);
assert.strictEqual((await pede("/conta/apagar", { senha: "errada" }, { sessao: sessao7e })).status, 401);
assert.strictEqual((await pede("/conta/apagar", { senha: "segredo-bom" }, { sessao: sessao7e })).d.apagada, true);
assert.ok(![...KV.keys()].some((k) => k.startsWith("u:")), "conta apagada");

// 10. Regras do plano
assert.strictEqual(juntarDireito([{ ok: true, tipo: "pro", ate: FUTURO }, { ok: true, tipo: "premium", ate: PASSADO }]).tipo, "pro");
assert.strictEqual(juntarDireito([]), null);
assert.strictEqual(limparEmail("a b@c.com"), null);
console.log("conta única: todos os testes passaram");
