// Bloco 3: aviso do Mercado Pago (assinatura), confirmação direta e "já foi pago?".
// Tudo de mentira: nenhuma chave real, nenhuma chamada real. Rodar: node servidor-pagamentos/testes-aviso.mjs
import assert from "node:assert";
import crypto from "node:crypto";
import servidor, { assinaturaValida } from "./worker.js";

const KV = new Map();
const PRESENTES = { get: async (k) => KV.get(k) ?? null, put: async (k, v) => { KV.set(k, v); } };
const SEGREDO = "segredo-falso-de-teste";
const ENV = { PRECO_PRESENTE: "1,00", MP_ACCESS_TOKEN: "CHAVE-FALSA", MP_WEBHOOK_SECRET: SEGREDO, PRESENTES };
const tarefas = []; const ctx = { waitUntil: (p) => tarefas.push(p) };
const esperar = async () => { await Promise.all(tarefas.splice(0)); };

// Mercado Pago de mentira
let pagamentos = {}; let consultas = 0;
globalThis.fetch = async (url, op) => {
  if (url.endsWith("/checkout/preferences")) return new Response(JSON.stringify({ init_point: "https://mp/x" }), { status: 201 });
  const m = url.match(/\/v1\/payments\/(\d+)$/);
  if (m) { consultas++; return pagamentos[m[1]] ? new Response(JSON.stringify(pagamentos[m[1]])) : new Response("{}", { status: 404 }); }
  if (url.includes("/v1/payments/search")) {
    const ref = new URL(url).searchParams.get("external_reference");
    return new Response(JSON.stringify({ results: Object.values(pagamentos).filter((p) => p.external_reference === ref) }));
  }
  throw new Error("chamada inesperada " + url);
};

const criar = async () => (await (await servidor.fetch(new Request("https://w/presente/criar", { method: "POST", headers: { Origin: "https://7entidos.com.br" } }), ENV, ctx)).json()).codigo;
const assinar = (dataId, reqId, ts, seg = SEGREDO) =>
  `ts=${ts},v1=` + crypto.createHmac("sha256", seg).update(`id:${dataId};request-id:${reqId};ts:${ts};`).digest("hex");
const aviso = (dataId, assinatura, reqId = "req-1") =>
  servidor.fetch(new Request(`https://w/presente/aviso?data.id=${dataId}&type=payment`, {
    method: "POST", headers: { "x-signature": assinatura, "x-request-id": reqId, "Content-Type": "application/json" },
    body: JSON.stringify({ type: "payment", data: { id: dataId } }) }), ENV, ctx);
const status = async (c) => (await (await servidor.fetch(new Request("https://w/presente/status?codigo=" + c, { headers: { Origin: "https://www.7entidos.com.br" } }), ENV, ctx)).json());
const guardado = (c) => JSON.parse(KV.get("presente:" + c));

// 2. assinatura
assert.ok(await assinaturaValida(SEGREDO, assinar("123", "r", "1700"), "r", "123"));
assert.ok(!(await assinaturaValida(SEGREDO, assinar("123", "r", "1700", "outro"), "r", "123")));
assert.ok(!(await assinaturaValida(SEGREDO, assinar("123", "r", "1700"), "r", "124")));
assert.ok(!(await assinaturaValida(undefined, assinar("123", "r", "1700"), "r", "123")));
assert.ok(!(await assinaturaValida(SEGREDO, "lixo", "r", "123")));

// pagamento aprovado
const c1 = await criar();
assert.strictEqual(guardado(c1).status, "aguardando");
assert.deepStrictEqual(await status(c1), { ok: true, codigo: c1, pago: false });
pagamentos["1001"] = { id: 1001, status: "approved", external_reference: c1, transaction_amount: 1, currency_id: "BRL", date_approved: "2026-11-30T20:00:00.000-03:00", payer: { email: "nao@guardar.com" } };

// aviso com assinatura falsa: recusado e o Mercado Pago nem é consultado
consultas = 0;
assert.strictEqual((await aviso("1001", assinar("1001", "req-1", "1700", "segredo-errado"))).status, 401);
assert.strictEqual((await aviso("1001", "")).status, 401);
await esperar(); assert.strictEqual(consultas, 0); assert.strictEqual(guardado(c1).status, "aguardando");

// 1+3. aviso verdadeiro: responde 200 e confirma consultando o Mercado Pago
assert.strictEqual((await aviso("1001", assinar("1001", "req-1", "1700"))).status, 200);
await esperar(); assert.strictEqual(consultas, 1);
// 4. guardado só código, status, valor e data (nada do comprador)
assert.deepStrictEqual(guardado(c1), { codigo: c1, status: "pago", valor: 1, data: "2026-11-30T20:00:00.000-03:00" });
assert.ok(!KV.get("presente:" + c1).includes("@"));
// 5. "já foi pago?"
assert.deepStrictEqual(await status(c1), { ok: true, codigo: c1, pago: true });
// aviso repetido não estraga nada
await aviso("1001", assinar("1001", "req-2", "1800"), "req-2"); await esperar();
assert.strictEqual(guardado(c1).status, "pago");

// 3. o aviso diz "pago", mas o Mercado Pago diz "pendente": não marca
const c2 = await criar();
pagamentos["1002"] = { id: 1002, status: "pending", external_reference: c2, transaction_amount: 1, currency_id: "BRL" };
await aviso("1002", assinar("1002", "req-3", "1900"), "req-3"); await esperar();
assert.strictEqual((await status(c2)).pago, false);
// valor menor que o cobrado: não marca
const c3 = await criar();
pagamentos["1003"] = { id: 1003, status: "approved", external_reference: c3, transaction_amount: 0.5, currency_id: "BRL" };
await aviso("1003", assinar("1003", "req-4", "2000"), "req-4"); await esperar();
assert.strictEqual(guardado(c3).status, "aguardando");
// código que não foi criado por nós: ignora
pagamentos["1004"] = { id: 1004, status: "approved", external_reference: "ZZZZ-ZZZZ", transaction_amount: 1, currency_id: "BRL" };
await aviso("1004", assinar("1004", "req-5", "2100"), "req-5"); await esperar();
assert.ok(!KV.has("presente:ZZZZ-ZZZZ"));

// Pix aprovado mas o aviso atrasou: "já foi pago?" pergunta ao Mercado Pago e confirma
pagamentos["1002"].status = "approved"; pagamentos["1002"].date_approved = "2026-11-30T21:00:00.000-03:00";
assert.strictEqual((await status(c2)).pago, true);
assert.strictEqual(guardado(c2).status, "pago");

// códigos inválidos ou desconhecidos
assert.strictEqual((await status("abc")).erro, "codigo_invalido");
assert.strictEqual((await status("2222-2222")).erro, "nao_encontrado");
console.log("ok: Bloco 3 testado (assinatura, confirmação no Mercado Pago, só 4 dados guardados, 'já foi pago?').");
