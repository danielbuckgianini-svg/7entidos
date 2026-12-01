// Presente de Natal: o Pix de teste (R$ 1,00 com o código de revisão) fica marcado como "teste" e não entra na conta das vendas.
// Tudo de mentira. Rodar: node servidor-pagamentos/testes-natal-marca-teste.mjs
import assert from "node:assert";
import servidor, { resumoVendas } from "./worker.js";

const KV = new Map();
const PRESENTES = { get: async (k) => KV.get(k) ?? null, put: async (k, v) => { KV.set(k, v); }, delete: async (k) => { KV.delete(k); },
  list: async ({ prefix }) => ({ keys: [...KV.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })), list_complete: true }) };
const ENV = { PRECO_PRESENTE: "34.90", MP_ACCESS_TOKEN: "FALSA", MP_WEBHOOK_SECRET: "x", CODIGO_REVISAO: "REVA-2345", PRESENTES };
let n = 0;
globalThis.fetch = async (url, op = {}) => {
  if (String(url).endsWith("/v1/orders") && op.method === "POST") { const c = JSON.parse(op.body); const id = "ORD" + (++n);
    return new Response(JSON.stringify({ id, status: "action_required", external_reference: c.external_reference, total_amount: c.total_amount, total_paid_amount: "0.00",
      transactions: { payments: [{ payment_method: { id: "pix", type: "bank_transfer", qr_code: "pix-" + id } }] } }), { status: 201 }); }
  throw new Error("fetch inesperado " + url);
};
const ctx = { waitUntil() {} };
const req = (rota, metodo = "GET", corpo) => servidor.fetch(new Request("https://w" + rota, { method: metodo, headers: { Origin: "https://7entidos.com.br", "Content-Type": "application/json" }, body: corpo ? JSON.stringify(corpo) : undefined }), ENV, ctx).then(async (r) => ({ s: r.status, d: await r.json() }));
const montagem = { para: "amigo", de_nome: "Bia", para_nome: "Rosa", embrulho: "classico", quando: "agora" };

// 1. um Pix de verdade (R$ 34,90) e um de teste (R$ 1,00 com o código de revisão)
const real = await req("/natal/criar", "POST", { compra: "C1234567890ABCDEF", montagem });
const teste = await req("/natal/criar", "POST", { compra: "C2234567890ABCDEF", montagem, teste: "reva-2345" });
assert.ok(real.d.ok && teste.d.ok, "os dois Pix foram criados");
assert.strictEqual(real.d.valor, "R$ 34,90"); assert.strictEqual(teste.d.valor, "R$ 1,00");
const pReal = JSON.parse(KV.get("presente:" + real.d.codigo)), pTeste = JSON.parse(KV.get("presente:" + teste.d.codigo));
assert.ok(!pReal.teste, "a venda real não leva a marca"); assert.strictEqual(pTeste.teste, true, "o Pix de teste leva a marca 'teste'");
assert.ok(!JSON.parse(KV.get("natal:" + real.d.token)).teste); assert.strictEqual(JSON.parse(KV.get("natal:" + teste.d.token)).teste, true, "o presente de teste também");

// 2. os dois são pagos: só o real conta
for (const c of [real.d.codigo, teste.d.codigo]) { const p = JSON.parse(KV.get("presente:" + c)); KV.set("presente:" + c, JSON.stringify({ ...p, status: "pago", data: "2026-12-02T12:00:00.000Z" })); }
KV.set("presente:PAR9-2345", JSON.stringify({ codigo: "PAR9-2345", status: "pago", valor: 0, data: "2026-12-02T12:00:00.000Z" }));   // "para passar adiante"
KV.set("presente:VELH-2345", JSON.stringify({ codigo: "VELH-2345", status: "pago", valor: 1, data: "2026-12-01T20:00:00.000Z" }));   // teste de R$ 1,00 de antes da marca
KV.set("presente:ANTE-2345", JSON.stringify({ codigo: "ANTE-2345", status: "pago", valor: 34.9, data: "2026-11-28T12:00:00.000Z" }));   // antes de 01/12
const r = await resumoVendas(ENV, "2026-12-01");
assert.deepStrictEqual({ pagos: r.pagos_reais, soma: r.soma_reais, testes: r.testes_pagos }, { pagos: 1, soma: 34.9, testes: 2 });

// 3. o resumo só abre com o código de revisão e não mostra dado pessoal
assert.strictEqual((await req("/presente/resumo")).s, 403);
assert.strictEqual((await req("/presente/resumo?codigo=ERRA-2345")).s, 403);
const ok = await req("/presente/resumo?codigo=reva-2345&desde=2026-12-01");
assert.strictEqual(ok.s, 200); assert.strictEqual(ok.d.pagos_reais, 1);
assert.ok(!/Bia|Rosa|ORD|pix-/.test(JSON.stringify(ok.d)), "nenhum dado pessoal nem número de pedido");
console.log("ok · teste marcado, venda real contada (1 de R$ 34,90), resumo só com o código:", JSON.stringify(ok.d));
