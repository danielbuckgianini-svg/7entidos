// Testes do código VOLTEI (10/12): comprar o Pro ou o Premium pelo Pix e usar o código no "Resgatar código".
// Nenhuma chave real e nenhuma chamada de verdade ao Mercado Pago (o Mercado Pago é simulado aqui).
// Rodar: node servidor-pagamentos/testes-planos.mjs
import assert from "node:assert";
import servidor, { lerCupom } from "./worker.js";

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


const EM = "ana@exemplo.com";
// 1. Sem código: R$ 19,90
let d = await (await req("/planos/criar", { escolha: "pro-mensal", compra: "compra-voltei-00001", email: EM })).json();
assert.strictEqual(d.valor, "R$ 19,90");
// 2. A página pergunta o preço com o código
let c = await (await req("/planos/cupom?c=voltei", null, "GET")).json();
assert.deepStrictEqual(c, { ok: true, cupom: "VOLTEI", valor: "R$ 14,90", ate: "20/12 às 23h59" });
assert.strictEqual((await (await req("/planos/cupom?c=ERRADO", null, "GET")).json()).erro, "cupom_invalido");
// 3. Com VOLTEI: R$ 14,90 (o mesmo "compra" sem código não reaproveita o Pix de R$ 19,90)
d = await (await req("/planos/criar", { escolha: "pro-mensal", compra: "compra-voltei-00001", email: EM, cupom: "voltei" })).json();
assert.strictEqual(d.valor, "R$ 14,90"); assert.strictEqual(d.cupom, "VOLTEI");
// 4. Precisa do e-mail; só vale para a Recarga
assert.strictEqual((await (await req("/planos/criar", { escolha: "pro-mensal", compra: "compra-voltei-00002", cupom: "VOLTEI" })).json()).erro, "cupom_precisa_email");
assert.strictEqual((await (await req("/planos/criar", { escolha: "premium-mensal", compra: "compra-voltei-00003", email: EM, cupom: "VOLTEI" })).json()).erro, "cupom_so_recarga");
// 5. Nada do e-mail fica guardado (só a impressão)
assert.ok(![...KV.values()].some((v) => String(v).includes(EM)));
// 6. Pagou os R$ 14,90: o código abre o Pro por 1 mês, igual ao de R$ 19,90
const ord = "ORD" + n; pagar(ord);
const st = await (await req("/presente/status?codigo=" + d.codigo, null, "GET")).json();
assert.strictEqual(st.pago, true); assert.strictEqual(st.plano, "pro"); assert.strictEqual(st.meses, 1);
assert.deepStrictEqual(await (await req("/presente/usar", { codigo: d.codigo })).json(), { ok: true, codigo: d.codigo, meses: 1, plano: "pro" });
// 7. Uma vez por pessoa: o mesmo e-mail (com outra grafia) não usa de novo; outro e-mail usa
assert.strictEqual((await (await req("/planos/criar", { escolha: "pro-mensal", compra: "compra-voltei-00004", email: " ANA@exemplo.com ", cupom: "VOLTEI" })).json()).erro, "cupom_ja_usado");
assert.strictEqual((await (await req("/planos/criar", { escolha: "pro-mensal", compra: "compra-voltei-00005", email: "bia@exemplo.com", cupom: "VOLTEI" })).json()).valor, "R$ 14,90");
// 8. Data simulada: até 20/12 23h59 vale; 21/12 00h00 volta a R$ 19,90 (código vencido)
assert.strictEqual(lerCupom("VOLTEI", "pro-mensal", Date.parse("2026-12-20T23:59:00-03:00")).valor, 14.9);
assert.strictEqual(lerCupom("VOLTEI", "pro-mensal", Date.parse("2026-12-21T00:00:30-03:00")).erro, "cupom_vencido");
console.log("testes do VOLTEI: tudo certo");
