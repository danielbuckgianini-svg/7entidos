// Testes de 04/12: o e-mail de quem paga vai para o pedido do Mercado Pago (aviso do Pix e comprovante para a pessoa)
// e NÃO fica guardado no servidor. Sem e-mail (página antiga no cache), continua o e-mail da empresa.
// Nenhuma chave real e nenhuma chamada de verdade ao Mercado Pago.
// Rodar: node servidor-pagamentos/testes-email.mjs
import assert from "node:assert";
import servidor, { emailValido, montarPedido } from "./worker.js";

const KV = new Map();
const PRESENTES = { get: async (k) => KV.get(k) ?? null, put: async (k, v) => { KV.set(k, v); }, list: async () => ({ keys: [...KV.keys()].map((name) => ({ name })), list_complete: true }) };
const ENV = { PRESENTES, MP_ACCESS_TOKEN: "teste", PRECO_PRESENTE: "34.90", CODIGO_REVISAO: "RVWG-7K3P" };
const enviados = []; let n = 0;
globalThis.fetch = async (url, op = {}) => {
  if (String(url).endsWith("/v1/orders") && op.method === "POST") {
    enviados.push(JSON.parse(op.body)); const id = "ORD" + (++n);
    return new Response(JSON.stringify({ id, transactions: { payments: [{ payment_method: { qr_code: "PIX" + id, qr_code_base64: "QR" } }] } }), { status: 201 });
  }
  throw new Error("chamada inesperada " + url);
};
const req = (caminho, corpo) => servidor.fetch(new Request("https://w" + caminho, { method: "POST", headers: { Origin: "https://7entidos.com.br", "Content-Type": "application/json" }, body: JSON.stringify(corpo) }), ENV, { waitUntil() {} });

// 1. Validação do e-mail
assert.strictEqual(emailValido(" Maria.Silva@Gmail.com "), "maria.silva@gmail.com");
for (const ruim of ["", "maria", "maria@", "maria@gmail", "ma ria@gmail.com", "<x>@a.com", "a@b.c", "x".repeat(115) + "@a.com"]) assert.strictEqual(emailValido(ruim), null, ruim);
assert.strictEqual(montarPedido("ABCD-EFGH", 19.9, false).payer.email, "contato@bsgianini.com");
assert.strictEqual(montarPedido("ABCD-EFGH", 19.9, false, undefined, "a@b.com.br").payer.email, "a@b.com.br");

// 2. Plano com e-mail: vai para o Mercado Pago e não fica guardado
let r = await req("/planos/criar", { escolha: "pro-mensal", compra: "compra-email-0000001", email: "Pessoa@Exemplo.com.br" });
let d = await r.json(); assert.strictEqual(r.status, 200, JSON.stringify(d));
assert.strictEqual(enviados.at(-1).payer.email, "pessoa@exemplo.com.br");
for (const [k, v] of KV) assert.ok(!/exemplo\.com/i.test(v), "e-mail guardado em " + k);
assert.ok(!/exemplo\.com/i.test(JSON.stringify(d)), "e-mail devolvido para a página");

// 3. Plano com e-mail errado: recusa, sem criar Pix
const antes = enviados.length;
r = await req("/planos/criar", { escolha: "pro-mensal", compra: "compra-email-0000002", email: "pessoa@" });
d = await r.json(); assert.strictEqual(r.status, 400); assert.strictEqual(d.erro, "email_invalido"); assert.strictEqual(enviados.length, antes);

// 4. Plano sem e-mail (página antiga): continua o e-mail da empresa
r = await req("/planos/criar", { escolha: "premium-mensal", compra: "compra-email-0000003" });
assert.strictEqual(r.status, 200); assert.strictEqual(enviados.at(-1).payer.email, "contato@bsgianini.com");

// 5. Presente de Natal: o e-mail é de quem PAGA, vai para o Mercado Pago e não fica guardado
const montagem = { para: "pai", de_nome: "Bia", para_nome: "Carlos", embrulho: "aconchego", recado: "Feliz Natal, pai!", qualidades: ["Garra", "Bom humor"], quando: "agora" };
r = await req("/natal/criar", { compra: "n".repeat(20), montagem, email: "quem.paga@exemplo.com" });
d = await r.json(); assert.strictEqual(r.status, 200, JSON.stringify(d));
assert.strictEqual(enviados.at(-1).payer.email, "quem.paga@exemplo.com");
for (const [k, v] of KV) assert.ok(!/exemplo\.com/i.test(v), "e-mail guardado em " + k);
r = await req("/natal/criar", { compra: "m".repeat(20), montagem, email: "errado" });
assert.strictEqual(r.status, 400); assert.strictEqual((await r.json()).erro, "email_invalido");

console.log("ok: e-mail de quem paga testado (validação, vai para o Mercado Pago, não é guardado nem devolvido, e-mail errado recusado sem Pix, sem e-mail continua o da empresa, Presente de Natal).");
