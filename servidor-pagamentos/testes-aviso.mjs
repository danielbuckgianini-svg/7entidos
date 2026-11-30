// Aviso do Mercado Pago (assinatura, evento "order"), confirmação direta e "já foi pago?".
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

// Mercado Pago de mentira: pedidos (orders)
const pedidos = {}; let consultas = 0; let n = 0;
globalThis.fetch = async (url, op) => {
  if (url.endsWith("/v1/orders") && op.method === "POST") {
    const corpo = JSON.parse(op.body); const id = "ORD01ABC" + (++n);
    pedidos[id] = { id, status: "action_required", status_detail: "waiting_transfer", external_reference: corpo.external_reference,
      total_amount: corpo.total_amount, total_paid_amount: "0.00", payer: { email: corpo.payer.email },
      transactions: { payments: [{ payment_method: { id: "pix", type: "bank_transfer", qr_code: "pix-" + id, qr_code_base64: "" } }] } };
    return new Response(JSON.stringify(pedidos[id]), { status: 201 });
  }
  const m = url.match(/\/v1\/orders\/([A-Za-z0-9]+)$/);
  if (m) { consultas++; return pedidos[m[1]] ? new Response(JSON.stringify(pedidos[m[1]])) : new Response("{}", { status: 404 }); }
  throw new Error("chamada inesperada " + url);
};
const pagar = (id, valor = "1.00") => Object.assign(pedidos[id], { status: "processed", status_detail: "accredited", total_paid_amount: valor });

const criar = async () => (await (await servidor.fetch(new Request("https://w/presente/criar", { method: "POST", headers: { Origin: "https://7entidos.com.br" } }), ENV, ctx)).json()).codigo;
// A assinatura usa o id em minúsculas quando ele tem letras e números (documentação oficial)
const assinar = (dataId, reqId, ts, seg = SEGREDO) =>
  `ts=${ts},v1=` + crypto.createHmac("sha256", seg).update(`id:${dataId.toLowerCase()};request-id:${reqId};ts:${ts};`).digest("hex");
const aviso = (dataId, assinatura, reqId = "req-1", tipo = "order") =>
  servidor.fetch(new Request(`https://w/presente/aviso?data.id=${dataId}&type=${tipo}`, {
    method: "POST", headers: { "x-signature": assinatura, "x-request-id": reqId, "Content-Type": "application/json" },
    body: JSON.stringify({ type: tipo, action: "order.processed", data: { id: dataId } }) }), ENV, ctx);
const status = async (c) => (await (await servidor.fetch(new Request("https://w/presente/status?codigo=" + c, { headers: { Origin: "https://www.7entidos.com.br" } }), ENV, ctx)).json());
const guardado = (c) => JSON.parse(KV.get("presente:" + c));

// Assinatura
assert.ok(await assinaturaValida(SEGREDO, assinar("ORD01X", "r", "1700"), "r", "ORD01X"));
assert.ok(!(await assinaturaValida(SEGREDO, assinar("ORD01X", "r", "1700", "outro"), "r", "ORD01X")));
assert.ok(!(await assinaturaValida(SEGREDO, assinar("ORD01X", "r", "1700"), "r", "ORD01Y")));
assert.ok(!(await assinaturaValida(undefined, assinar("ORD01X", "r", "1700"), "r", "ORD01X")));
assert.ok(!(await assinaturaValida(SEGREDO, "lixo", "r", "ORD01X")));

// Pix criado, ainda não pago
const c1 = await criar(); const o1 = guardado(c1).pedido;
assert.strictEqual(guardado(c1).status, "aguardando");
assert.deepStrictEqual(await status(c1), { ok: true, codigo: c1, pago: false, usado: false });
const p1 = guardado(c1).par;
assert.ok(!KV.has("presente:" + p1), "o código para passar adiante só nasce depois do pagamento");
assert.strictEqual((await status(p1)).erro, "nao_encontrado");

// Aviso falso: recusado, e o Mercado Pago nem é consultado
pagar(o1); consultas = 0;
assert.strictEqual((await aviso(o1, assinar(o1, "req-1", "1700", "segredo-errado"))).status, 401);
assert.strictEqual((await aviso(o1, "")).status, 401);
await esperar(); assert.strictEqual(consultas, 0); assert.strictEqual(guardado(c1).status, "aguardando");

// Aviso verdadeiro: responde 200 e confirma perguntando ao Mercado Pago
assert.strictEqual((await aviso(o1, assinar(o1, "req-1", "1700"))).status, 200);
await esperar(); assert.strictEqual(consultas, 1);
const g1 = guardado(c1);
assert.strictEqual(g1.status, "pago");
assert.deepStrictEqual(Object.keys(g1).sort(), ["codigo", "data", "par", "pedido", "status", "valor"]);
const gp = guardado(p1);
assert.deepStrictEqual(Object.keys(gp).sort(), ["codigo", "data", "pedido", "status", "valor"]);
assert.strictEqual(gp.status, "pago"); assert.strictEqual(gp.valor, 0); assert.strictEqual(gp.pedido, o1);
assert.ok(!KV.get("presente:" + p1).includes("@"), "nenhum e-mail guardado no segundo código");
assert.ok(!KV.get("presente:" + c1).includes("@"), "nenhum e-mail guardado");
assert.deepStrictEqual(await status(c1), { ok: true, codigo: c1, pago: true, usado: false, codigo_adiante: p1 });
assert.deepStrictEqual(await status(p1), { ok: true, codigo: p1, pago: true, usado: false }); // o segundo não revela outro código
// Aviso repetido não estraga nada
await aviso(o1, assinar(o1, "req-2", "1800"), "req-2"); await esperar();
assert.strictEqual(guardado(c1).status, "pago");

// O aviso chega, mas o Mercado Pago diz "aguardando": não marca
const c2 = await criar(); const o2 = guardado(c2).pedido;
await aviso(o2, assinar(o2, "req-3", "1900"), "req-3"); await esperar();
assert.strictEqual((await status(c2)).pago, false);
// Valor pago menor que o cobrado: não marca
const c3 = await criar(); const o3 = guardado(c3).pedido; pagar(o3, "0.50");
await aviso(o3, assinar(o3, "req-4", "2000"), "req-4"); await esperar();
assert.strictEqual(guardado(c3).status, "aguardando");
// Pedido que não é nosso: ignora
pedidos["ORD01ZZZ"] = { id: "ORD01ZZZ", status: "processed", status_detail: "accredited", external_reference: "ZZZZ-ZZZZ", total_paid_amount: "1.00" };
await aviso("ORD01ZZZ", assinar("ORD01ZZZ", "req-5", "2100"), "req-5"); await esperar();
assert.ok(!KV.has("presente:ZZZZ-ZZZZ"));
// Pedido de outro código apontando para o nosso código: não marca
const c4 = await criar();
pedidos["ORD01OUTRO"] = { id: "ORD01OUTRO", status: "processed", status_detail: "accredited", external_reference: c4, total_paid_amount: "1.00" };
await aviso("ORD01OUTRO", assinar("ORD01OUTRO", "req-6", "2200"), "req-6"); await esperar();
assert.strictEqual(guardado(c4).status, "aguardando");
// Pix vencido: não marca
const c5 = await criar(); const o5 = guardado(c5).pedido;
Object.assign(pedidos[o5], { status: "canceled", status_detail: "expired" });
assert.strictEqual((await status(c5)).pago, false);

// Pix pago, mas o aviso atrasou: "já foi pago?" pergunta ao Mercado Pago e confirma
pagar(o2);
assert.strictEqual((await status(c2)).pago, true);
assert.strictEqual(guardado(c2).status, "pago");

// Atraso do aviso: o segundo código também nasce pelo "já foi pago?"
assert.ok(KV.has("presente:" + guardado(c2).par));
assert.strictEqual((await status(c2)).codigo_adiante, guardado(c2).par);
// Pagamento recusado ou vencido não cria o segundo código
assert.ok(!KV.has("presente:" + guardado(c3).par)); assert.ok(!KV.has("presente:" + guardado(c5).par));

// Usar o código: uma vez só, cada um dos dois
const usar = async (c, origem = "https://7entidos.com.br") => {
  const r = await servidor.fetch(new Request("https://w/presente/usar", { method: "POST",
    headers: { Origin: origem, "Content-Type": "application/json" }, body: JSON.stringify({ codigo: c }) }), ENV, ctx);
  return { s: r.status, d: await r.json() };
};
assert.strictEqual((await usar(c1, "https://exemplo.com")).s, 403);          // só do nosso site
assert.deepStrictEqual((await usar(c1)).d, { ok: true, codigo: c1, meses: 1 }); // principal: 1ª vez ok
assert.strictEqual((await usar(c1)).d.erro, "ja_usado");                       // 2ª vez: recusado
assert.deepStrictEqual((await usar(p1.toLowerCase())).d, { ok: true, codigo: p1, meses: 1 }); // adiante: ok
assert.strictEqual((await usar(p1)).d.erro, "ja_usado");
assert.strictEqual((await usar(c5)).d.erro, "nao_pago");                       // não pago: recusado
assert.strictEqual((await usar("2222-2222")).d.erro, "nao_encontrado");
assert.strictEqual((await usar("lixo")).d.erro, "codigo_invalido");
// Depois de usado: continua aparecendo como pago (para a tela), e um aviso repetido não "desusa"
assert.deepStrictEqual(await status(c1), { ok: true, codigo: c1, pago: true, usado: true, codigo_adiante: p1 });
consultas = 0;
await aviso(o1, assinar(o1, "req-9", "2900"), "req-9"); await esperar();
assert.strictEqual(guardado(c1).status, "usado"); assert.strictEqual(guardado(p1).status, "usado");
await status(c1); assert.strictEqual(consultas, 1, "status de código usado não consulta o Mercado Pago de novo");

// Códigos antigos (de antes dos 2 códigos, sem par) continuam funcionando
KV.set("presente:DVK7-2JXU", JSON.stringify({ codigo: "DVK7-2JXU", status: "pago", valor: 1, data: "2026-11-30T19:43:50Z", pedido: "ORD01ANTIGO" }));
assert.deepStrictEqual(await status("DVK7-2JXU"), { ok: true, codigo: "DVK7-2JXU", pago: true, usado: false });

// Códigos inválidos ou desconhecidos
assert.strictEqual((await status("abc")).erro, "codigo_invalido");
assert.strictEqual((await status("2222-2222")).erro, "nao_encontrado");
console.log("ok: confirmação testada (assinatura, evento order, conferência no Mercado Pago, vencido, valor, nada pessoal guardado, 'já foi pago?', 2 códigos por compra, usar uma vez só).");
