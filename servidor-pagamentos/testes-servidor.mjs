// Testes do "criar o Pix", com um Mercado Pago de mentira (nenhuma chave real, nenhuma chamada real).
// Rodar: node servidor-pagamentos/testes-servidor.mjs
import assert from "node:assert";
import servidor from "./worker.js";

const KV = new Map();
const PRESENTES = { get: async (k) => KV.get(k) ?? null, put: async (k, v) => { KV.set(k, v); } };
const ENV = { PRECO_PRESENTE: "1,00", MP_ACCESS_TOKEN: "CHAVE-FALSA-SO-PARA-TESTE", PRESENTES };

let enviado = null;
const respostaMP = (corpo) => ({
  id: "ORD01TESTE", status: "action_required", status_detail: "waiting_transfer", external_reference: corpo.external_reference,
  transactions: { payments: [{ id: "PAY01", status: "action_required", payment_method: {
    id: "pix", type: "bank_transfer", qr_code: "00020126580014br.gov.bcb.pix0136teste", qr_code_base64: "iVBORw0KGgo=",
    ticket_url: "https://www.mercadopago.com.br/payments/1/ticket" } }] },
});
globalThis.fetch = async (url, op) => {
  enviado = { url, op, corpo: JSON.parse(op.body) };
  return new Response(JSON.stringify(respostaMP(enviado.corpo)), { status: 201 });
};
const pedir = (origem, metodo = "POST", env = ENV) =>
  servidor.fetch(new Request("https://w/presente/criar", { method: metodo, headers: origem ? { Origin: origem } : {} }), env);

// Só aceita 7entidos.com.br, com e sem www
for (const o of ["https://7entidos.com.br", "https://www.7entidos.com.br"]) {
  const r = await pedir(o); assert.strictEqual(r.status, 200, o);
  assert.strictEqual(r.headers.get("Access-Control-Allow-Origin"), o);
}
for (const o of [null, "https://outro-site.com", "http://7entidos.com.br", "https://7entidos.com.br.golpe.com"]) {
  enviado = null; const r = await pedir(o);
  assert.strictEqual(r.status, 403, String(o)); assert.strictEqual(enviado, null, "não pode chamar o Mercado Pago");
}
assert.strictEqual((await pedir("https://7entidos.com.br", "GET")).status, 405);

// O Pix pedido ao Mercado Pago
const antes = Date.now();
const d = await (await pedir("https://7entidos.com.br")).json();
const c = enviado.corpo;
assert.strictEqual(enviado.url, "https://api.mercadopago.com/v1/orders");
assert.strictEqual(enviado.op.headers.Authorization, "Bearer CHAVE-FALSA-SO-PARA-TESTE");
assert.ok(enviado.op.headers["X-Idempotency-Key"]);
assert.strictEqual(c.type, "online");
assert.strictEqual(c.processing_mode, "automatic");
assert.strictEqual(c.total_amount, "1.00");
assert.strictEqual(c.description, "Presente 7entidos: 1 mês de Recarga para duas");
assert.strictEqual(c.items[0].title, "Presente 7entidos: 1 mês de Recarga para duas");
assert.strictEqual(c.items[0].unit_price, "1.00");
const pg = c.transactions.payments;
assert.strictEqual(pg.length, 1);
assert.deepStrictEqual(pg[0].payment_method, { id: "pix", type: "bank_transfer" }); // só Pix
assert.strictEqual(pg[0].amount, "1.00");
assert.strictEqual(pg[0].expiration_time, "PT30M"); // 30 minutos
assert.deepStrictEqual(c.payer, { email: "contato@bsgianini.com" }); // e-mail da empresa, nenhum dado da pessoa
assert.strictEqual(c.external_reference, d.codigo);

// O que volta para a página
assert.ok(d.ok && /^[2-9A-HJKMNP-Z]{4}-[2-9A-HJKMNP-Z]{4}$/.test(d.codigo));
assert.strictEqual(d.pix_copia_e_cola, "00020126580014br.gov.bcb.pix0136teste");
assert.strictEqual(d.qr_code_imagem, "iVBORw0KGgo=");
assert.strictEqual(d.valor, "R$ 1,00");
assert.strictEqual(d.validade_minutos, 30);
const exp = Date.parse(d.expira_em) - antes;
assert.ok(exp > 29.9 * 60000 && exp < 30.1 * 60000, "vence em 30 minutos");

// Guardado só código, status, valor, data e número do pedido
const g = JSON.parse(KV.get("presente:" + d.codigo));
assert.deepStrictEqual(Object.keys(g).sort(), ["codigo", "data", "par", "pedido", "status", "valor"]);
assert.ok(/^[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}$/.test(g.par) && g.par !== g.codigo, "par válido e diferente");
assert.strictEqual(g.status, "aguardando"); assert.strictEqual(g.valor, 1); assert.strictEqual(g.pedido, "ORD01TESTE");

// Modo de teste: nome "APRO" para o Mercado Pago aprovar sozinho; fora dele, nenhum nome
await pedir("https://7entidos.com.br", "POST", { ...ENV, MP_MODO_TESTE: "sim" });
assert.deepStrictEqual(enviado.corpo.payer, { email: "contato@bsgianini.com", first_name: "APRO" });
await pedir("https://7entidos.com.br", "POST", { ...ENV, MP_MODO_TESTE: "nao" });
assert.deepStrictEqual(enviado.corpo.payer, { email: "contato@bsgianini.com" });

// Preço trocado sem mexer no código
await pedir("https://7entidos.com.br", "POST", { ...ENV, PRECO_PRESENTE: "19,90" });
assert.strictEqual(enviado.corpo.total_amount, "19.90");
assert.strictEqual(enviado.corpo.transactions.payments[0].amount, "19.90");

// Sem preço, sem chave ou sem armazenamento: não cobra
assert.strictEqual((await pedir("https://7entidos.com.br", "POST", { MP_ACCESS_TOKEN: "x", PRESENTES })).status, 503);
assert.strictEqual((await pedir("https://7entidos.com.br", "POST", { PRECO_PRESENTE: "1,00", PRESENTES })).status, 503);
assert.strictEqual((await pedir("https://7entidos.com.br", "POST", { PRECO_PRESENTE: "1,00", MP_ACCESS_TOKEN: "x" })).status, 503);

// Mercado Pago recusou (ex.: e-mail): a pessoa recebe erro, a chave não aparece, nada é guardado
const antesKV = KV.size;
globalThis.fetch = async () => new Response('{"errors":[{"code":"invalid_email"}]}', { status: 400 });
const ruim = await (await pedir("https://7entidos.com.br")).text();
assert.ok(ruim.includes("mercadopago_recusou") && !ruim.includes("CHAVE"));
assert.strictEqual(KV.size, antesKV);
// Mercado Pago respondeu sem o código Pix: não segue
globalThis.fetch = async () => new Response('{"id":"ORD2","transactions":{"payments":[{"payment_method":{}}]}}', { status: 201 });
assert.strictEqual((await (await pedir("https://7entidos.com.br")).json()).erro, "mercadopago_sem_qr");

// Preço para a página
const preco = async (env) => (await servidor.fetch(new Request("https://w/presente/preco", { headers: { Origin: "https://7entidos.com.br" } }), env)).json();
assert.deepStrictEqual(await preco(ENV), { ok: true, valor: 1, texto: "R$ 1,00" });
assert.deepStrictEqual(await preco({ PRECO_PRESENTE: "1.234,56" }), { ok: true, valor: 1234.56, texto: "R$ 1.234,56" });
assert.strictEqual((await preco({})).erro, "preco_nao_configurado");

console.log("ok: criar o Pix testado (origens, só Pix, 30 min, e-mail da empresa, modo teste, valor, QR, guardado, erros).");
