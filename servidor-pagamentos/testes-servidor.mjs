// Testes do endereço "criar o pagamento do presente", com um Mercado Pago de mentira
// (nenhuma chave de verdade, nenhuma chamada de verdade). Rodar: node servidor-pagamentos/testes-servidor.mjs
import assert from "node:assert";
import servidor from "./worker.js";

// armazenamento (KV) de mentira
const KV = new Map();
const PRESENTES = { get: async (k) => KV.get(k) ?? null, put: async (k, v) => { KV.set(k, v); } };
const ENV = { PRECO_PRESENTE: "1,00", MP_ACCESS_TOKEN: "CHAVE-FALSA-SO-PARA-TESTE", PRESENTES };
let enviado = null;
globalThis.fetch = async (url, op) => {
  enviado = { url, op, corpo: JSON.parse(op.body) };
  return new Response(JSON.stringify({ id: "pref-teste", init_point: "https://www.mercadopago.com.br/checkout/v1/redirect?pref_id=pref-teste" }), { status: 201 });
};
const pedir = (origem, metodo = "POST", env = ENV) =>
  servidor.fetch(new Request("https://7entidos-pagamentos.exemplo/presente/criar", { method: metodo, headers: origem ? { Origin: origem } : {} }), env);

// 3. só aceita 7entidos.com.br, com e sem www
for (const o of ["https://7entidos.com.br", "https://www.7entidos.com.br"]) {
  const r = await pedir(o); assert.strictEqual(r.status, 200, o);
  assert.strictEqual(r.headers.get("Access-Control-Allow-Origin"), o);
}
for (const o of [null, "https://outro-site.com", "http://7entidos.com.br", "https://7entidos.com.br.golpe.com"]) {
  enviado = null; const r = await pedir(o);
  assert.strictEqual(r.status, 403, String(o)); assert.strictEqual(enviado, null, "não pode chamar o Mercado Pago");
}
assert.strictEqual((await pedir("https://7entidos.com.br", "GET")).status, 405);

// 1. a cobrança: valor do PRECO_PRESENTE, só Pix, nome certo
const r = await pedir("https://7entidos.com.br"); const d = await r.json();
assert.ok(d.ok && /^[2-9A-HJKMNP-Z]{4}-[2-9A-HJKMNP-Z]{4}$/.test(d.codigo) && d.link.startsWith("https://"));
const c = enviado.corpo;
assert.strictEqual(enviado.url, "https://api.mercadopago.com/checkout/preferences");
assert.strictEqual(enviado.op.headers.Authorization, "Bearer CHAVE-FALSA-SO-PARA-TESTE");
assert.strictEqual(c.items.length, 1);
assert.strictEqual(c.items[0].unit_price, 1);
assert.strictEqual(c.items[0].quantity, 1);
assert.strictEqual(c.items[0].currency_id, "BRL");
assert.strictEqual(c.items[0].title, "Presente 7entidos: 1 mês de Premium");
const fora = c.payment_methods.excluded_payment_types.map(x => x.id);
for (const t of ["credit_card", "debit_card", "ticket"]) assert.ok(fora.includes(t), t);
assert.ok(!fora.includes("bank_transfer"), "Pix (bank_transfer) não pode ser excluído");
assert.strictEqual(c.payment_methods.default_payment_method_id, "pix", "Pix vem sugerido");
// 5. o código vai junto como referência
assert.strictEqual(c.external_reference, d.codigo);
// 2. páginas de volta no nosso site
for (const k of ["success", "pending", "failure"]) assert.ok(c.back_urls[k].startsWith("https://7entidos.com.br/previa-presente/volta/"), k);
assert.strictEqual(c.auto_return, "approved");
// nenhum dado pessoal vai para o Mercado Pago
assert.strictEqual(c.payer, undefined);

// preço trocado sem mexer no código
await pedir("https://7entidos.com.br", "POST", { ...ENV, PRECO_PRESENTE: "19,90" });
assert.strictEqual(enviado.corpo.items[0].unit_price, 19.9);
// sem preço ou sem chave: não cobra
assert.strictEqual((await pedir("https://7entidos.com.br", "POST", { MP_ACCESS_TOKEN: "x" })).status, 503);
assert.strictEqual((await pedir("https://7entidos.com.br", "POST", { PRECO_PRESENTE: "1,00", PRESENTES })).status, 503);
assert.strictEqual((await pedir("https://7entidos.com.br", "POST", { PRECO_PRESENTE: "1,00", MP_ACCESS_TOKEN: "x" })).status, 503);
// Mercado Pago recusou: a pessoa recebe erro, a chave não aparece
globalThis.fetch = async () => new Response('{"message":"invalid"}', { status: 400 });
const ruim = await (await pedir("https://7entidos.com.br")).text();
assert.ok(ruim.includes("mercadopago_recusou") && !ruim.includes("CHAVE"));
// o presente ficou guardado como "aguardando", só com código, status, valor e data
const g = JSON.parse(KV.get("presente:" + d.codigo));
assert.deepStrictEqual(Object.keys(g).sort(), ["codigo", "data", "status", "valor"]);
assert.strictEqual(g.status, "aguardando"); assert.strictEqual(g.valor, 1);
// preço para a página
const preco = async (env) => (await servidor.fetch(new Request("https://w/presente/preco", { headers: { Origin: "https://7entidos.com.br" } }), env)).json();
assert.deepStrictEqual(await preco(ENV), { ok: true, valor: 1, texto: "R$ 1,00" });
assert.deepStrictEqual(await preco({ PRECO_PRESENTE: "19,9" }), { ok: true, valor: 19.9, texto: "R$ 19,90" });
assert.deepStrictEqual(await preco({ PRECO_PRESENTE: "1.234,56" }), { ok: true, valor: 1234.56, texto: "R$ 1.234,56" });
assert.strictEqual((await preco({})).erro, "preco_nao_configurado");
console.log("ok: Bloco 2 testado (origens, valor, só Pix, nome, páginas de volta, código, erros, guardado).");
