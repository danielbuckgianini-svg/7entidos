// Testes do Bloco 4 (02/12): comprar o Pro ou o Premium pelo Pix e usar o código no "Resgatar código".
// Nenhuma chave real e nenhuma chamada de verdade ao Mercado Pago (o Mercado Pago é simulado aqui).
// Rodar: node servidor-pagamentos/testes-planos.mjs
import assert from "node:assert";
import servidor, { PLANOS, criarPlanoPix } from "./worker.js";

const KV = new Map();
const PRESENTES = { get: async (k) => KV.get(k) ?? null, put: async (k, v) => { KV.set(k, v); }, list: async () => ({ keys: [...KV.keys()].map((name) => ({ name })), list_complete: true }) };
const REV = "RVWG-7K3P";
const ENV = { PRESENTES, MP_ACCESS_TOKEN: "teste", CODIGO_REVISAO: REV };

// Mercado Pago simulado: guarda os pedidos criados e responde a consulta
const pedidos = new Map(); let n = 0;
globalThis.fetch = async (url, op = {}) => {
  if (String(url).endsWith("/v1/orders") && op.method === "POST") {
    const corpo = JSON.parse(op.body); const id = "ORD" + (++n);
    pedidos.set(id, { id, external_reference: corpo.external_reference, total_amount: corpo.total_amount, status: "action_required", items: corpo.items });
    return new Response(JSON.stringify({ id, transactions: { payments: [{ payment_method: { qr_code: "PIXCOPIA" + id, qr_code_base64: "QR" } }] } }), { status: 201 });
  }
  const m = String(url).match(/\/v1\/orders\/(ORD\d+)/);
  if (m) return new Response(JSON.stringify(pedidos.get(m[1])), { status: 200 });
  throw new Error("chamada inesperada " + url);
};
const pagar = (id) => { const p = pedidos.get(id); p.status = "processed"; p.status_detail = "accredited"; p.total_paid_amount = p.total_amount; };

const req = (caminho, corpo, metodo = "POST", origem = "https://7entidos.com.br") =>
  servidor.fetch(new Request("https://w" + caminho, { method: metodo, headers: { Origin: origem, "Content-Type": "application/json" }, body: corpo ? JSON.stringify(corpo) : undefined }), ENV, { waitUntil() {} });

// 1. Os 4 preços estão certos
assert.deepStrictEqual(Object.fromEntries(Object.entries(PLANOS).map(([k, v]) => [k, [v.plano, v.meses, v.valor]])), {
  "pro-mensal": ["pro", 1, 19.9], "pro-anual": ["pro", 12, 199], "premium-mensal": ["premium", 1, 29.9], "premium-anual": ["premium", 12, 299] });

// 2. Criar o Pix do Pro anual: R$ 199,00, um código só, título certo
let r = await req("/planos/criar", { escolha: "pro-anual", compra: "compra-teste-0000001" });
let d = await r.json();
assert.strictEqual(r.status, 200); assert.strictEqual(d.ok, true);
assert.strictEqual(d.valor, "R$ 199,00"); assert.strictEqual(d.plano, "pro"); assert.strictEqual(d.meses, 12);
assert.strictEqual(pedidos.get("ORD1").items[0].title, "Recarga 7entidos: 1 ano");
const reg = JSON.parse(KV.get("presente:" + d.codigo));
assert.strictEqual(reg.status, "aguardando"); assert.strictEqual(reg.plano, "pro"); assert.strictEqual(reg.meses, 12); assert.strictEqual(reg.par, undefined, "plano não tem código para passar adiante");

// 3. Mesmo clique de novo: o MESMO Pix (não cobra duas vezes)
const d2 = await (await req("/planos/criar", { escolha: "pro-anual", compra: "compra-teste-0000001" })).json();
assert.strictEqual(d2.codigo, d.codigo); assert.strictEqual(pedidos.size, 1);

// 4. Antes de pagar: o código não funciona no app
assert.strictEqual((await (await req("/presente/usar", { codigo: d.codigo })).json()).erro, "nao_pago");

// 5. Pagou: o status diz "pago" com o plano; o app recebe Pro por 12 meses, uma vez só
pagar("ORD1");
const st = await (await req("/presente/status?codigo=" + d.codigo, null, "GET")).json();
assert.strictEqual(st.pago, true); assert.strictEqual(st.plano, "pro"); assert.strictEqual(st.meses, 12); assert.strictEqual(st.codigo_adiante, undefined);
assert.deepStrictEqual(await (await req("/presente/usar", { codigo: d.codigo })).json(), { ok: true, codigo: d.codigo, meses: 12, plano: "pro" });
assert.strictEqual((await (await req("/presente/usar", { codigo: d.codigo })).json()).erro, "ja_usado");

// 6. Premium mensal: R$ 29,90 e 1 mês de Premium
d = await (await req("/planos/criar", { escolha: "premium-mensal", compra: "compra-teste-0000002" })).json();
assert.strictEqual(d.valor, "R$ 29,90"); pagar("ORD2");
await req("/presente/status?codigo=" + d.codigo, null, "GET");
assert.deepStrictEqual(await (await req("/presente/usar", { codigo: d.codigo })).json(), { ok: true, codigo: d.codigo, meses: 1, plano: "premium" });

// 7. Escolha inválida, compra inválida, site de fora
assert.strictEqual((await (await req("/planos/criar", { escolha: "ouro", compra: "compra-teste-0000003" })).json()).erro, "plano_invalido");
assert.strictEqual((await (await req("/planos/criar", { escolha: "pro-mensal", compra: "x" })).json()).erro, "compra_invalida");
assert.strictEqual((await req("/planos/criar", { escolha: "pro-mensal", compra: "compra-teste-0000004" }, "POST", "https://outro.site")).status, 403);

// 8. Teste de ponta a ponta com o código de revisão: Pix de R$ 1,00 marcado "teste" (não conta como venda)
d = await (await req("/planos/criar", { escolha: "premium-anual", compra: "compra-teste-0000005", teste: REV.toLowerCase() })).json();
assert.strictEqual(d.valor, "R$ 1,00"); assert.strictEqual(JSON.parse(KV.get("presente:" + d.codigo)).teste, true);
d = await (await req("/planos/criar", { escolha: "premium-anual", compra: "compra-teste-0000006", teste: "ERRA-DO00" })).json();
assert.strictEqual(d.valor, "R$ 299,00", "código de teste errado = preço normal");

// 9. O presente de Natal continua igual (1 mês de Premium, sem "plano" na resposta)
KV.set("presente:K7HM-4QRT", JSON.stringify({ codigo: "K7HM-4QRT", status: "pago", valor: 34.9, data: "2026-12-01", pedido: "ORDX" }));
assert.deepStrictEqual(await (await req("/presente/usar", { codigo: "K7HM-4QRT" })).json(), { ok: true, codigo: "K7HM-4QRT", meses: 1 });

console.log("testes-planos: tudo certo ✔");
