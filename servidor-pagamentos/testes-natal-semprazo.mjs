// 02/12 · Presente de Natal sem prazo para ativar + teste de R$ 1,00 só com o código de revisão.
// Tudo de mentira. Rodar: node servidor-pagamentos/testes-natal-semprazo.mjs
import assert from "node:assert";
import crypto from "node:crypto";
import servidor from "./worker.js";

const KV = new Map(); const TTL = new Map();
const PRESENTES = { get: async (k) => KV.get(k) ?? null, put: async (k, v, o) => { KV.set(k, v); TTL.set(k, o && o.expirationTtl); }, delete: async (k) => { KV.delete(k); TTL.delete(k); } };
const SEGREDO = "segredo-falso";
const ENV = { CODIGO_REVISAO: "RE7K-SA9X", PRECO_PRESENTE: "34,90", MP_ACCESS_TOKEN: "FALSA", MP_WEBHOOK_SECRET: SEGREDO, PRESENTES };
const tarefas = []; const ctx = { waitUntil: (p) => tarefas.push(p) }; const esperar = () => Promise.all(tarefas.splice(0));
const pedidos = {}; let criados = 0;
globalThis.fetch = async (url, op = {}) => {
  if (url.endsWith("/v1/orders") && op.method === "POST") {
    const c = JSON.parse(op.body); const id = "ORD01NAT" + (++criados);
    pedidos[id] = { id, status: "action_required", status_detail: "waiting_transfer", external_reference: c.external_reference, total_amount: c.total_amount, total_paid_amount: "0.00",
      transactions: { payments: [{ payment_method: { id: "pix", type: "bank_transfer", qr_code: "pix-" + id, qr_code_base64: "" } }] } };
    return new Response(JSON.stringify(pedidos[id]), { status: 201 });
  }
  const m = url.match(/\/v1\/orders\/([A-Za-z0-9]+)$/);
  if (m) return new Response(JSON.stringify(pedidos[m[1]] || {}), { status: pedidos[m[1]] ? 200 : 404 });
  throw new Error("inesperado " + url);
};
const pagar = (id) => Object.assign(pedidos[id], { status: "processed", status_detail: "accredited", total_paid_amount: pedidos[id].total_amount });
const montagem = { para: "pai", de_nome: "Bia", para_nome: "Carlos", embrulho: "aconchego", recado: "Feliz Natal, pai!", qualidades: ["Garra", "Bom humor"], quando: "agora" };
const criar = async (corpo, origem = "https://7entidos.com.br") => {
  const r = await servidor.fetch(new Request("https://w/natal/criar", { method: "POST", headers: { Origin: origem, "Content-Type": "application/json" }, body: JSON.stringify(corpo) }), ENV, ctx);
  return { s: r.status, d: await r.json() };
};
const assinar = (id, req, ts, seg = SEGREDO) => `ts=${ts},v1=` + crypto.createHmac("sha256", seg).update(`id:${id.toLowerCase()};request-id:${req};ts:${ts};`).digest("hex");
const aviso = (id, ass, req = "r1") => servidor.fetch(new Request(`https://w/presente/aviso?data.id=${id}&type=order`, { method: "POST",
  headers: { "x-signature": ass, "x-request-id": req, "Content-Type": "application/json" }, body: JSON.stringify({ type: "order", data: { id } }) }), ENV, ctx);
const natal = (t) => JSON.parse(KV.get("natal:" + t));
const ver = async (t) => (await (await servidor.fetch(new Request("https://w/natal/ver?t=" + t), ENV, ctx)).json());

import { abrirEAtivar, somarUmMes } from "./worker.js";
const pagarEConfirmar = async (codigo) => { const id = JSON.parse(KV.get("presente:" + codigo)).pedido; pagar(id); const ts = String(Math.floor(Date.now() / 1000));
  const r = await aviso(id, assinar(id, "r-" + id, ts), "r-" + id); assert.strictEqual(r.status, 200); await esperar(); };

// 1) Teste de R$ 1,00: só com o código de revisão certo
const t1 = (await criar({ compra: crypto.randomUUID(), montagem, teste: "RE7K-SA9X" })).d;
assert.strictEqual(t1.valor, "R$ 1,00", "com o código certo, o Pix sai de R$ 1,00");
const t1b = (await criar({ compra: crypto.randomUUID(), montagem, teste: " re7k-sa9x " })).d;
assert.strictEqual(t1b.valor, "R$ 1,00", "minúsculas e espaços também valem");
const t2 = (await criar({ compra: crypto.randomUUID(), montagem, teste: "ERRADO-00" })).d;
assert.strictEqual(t2.valor, "R$ 34,90", "código errado: preço normal");
const t3 = (await criar({ compra: crypto.randomUUID(), montagem })).d;
assert.strictEqual(t3.valor, "R$ 34,90", "sem código: preço normal");

// 2) Pago: o registro fica sem prazo e sem nada pessoal; nomes e recado à parte, com 120 dias
await pagarEConfirmar(t1.codigo);
assert.strictEqual(natal(t1.token).situacao, "pago");
assert.strictEqual(TTL.get("natal:" + t1.token), undefined);
assert.ok(!/Bia|Carlos|Feliz Natal, pai|Garra/.test(KV.get("natal:" + t1.token)));
assert.strictEqual(TTL.get("natalpessoal:" + t1.token), 120 * 86400);
const v1 = await ver(t1.token); assert.strictEqual(v1.de_nome, "Bia", "antes dos 120 dias, o link ainda mostra quem deu");

// 3) Passaram os 120 dias (a parte pessoal sumiu sozinha): o presente ainda abre e ativa, com o recado padrão
KV.delete("natalpessoal:" + t1.token);
const v2 = await ver(t1.token); assert.ok(v2.ok && v2.situacao === "fechado" && v2.de_nome === "", JSON.stringify(v2));
const agora = Date.parse("2027-05-10T15:00:00-03:00");
const a = await abrirEAtivar(ENV, t1.token, agora);
assert.ok(a.ok, JSON.stringify(a));
assert.strictEqual(a.conteudo.recado, "Feliz Natal! Agora é a sua vez.");
assert.deepStrictEqual(a.conteudo.qualidades, []);
assert.strictEqual(a.fim_premium, new Date(somarUmMes(agora)).toISOString(), "1 mês do calendário a partir do Ativar");
assert.strictEqual(a.fim_premium.slice(0, 10), "2027-06-10");
assert.strictEqual(TTL.get("natal:" + t1.token), 90 * 86400, "depois de aberto, some em 90 dias");

// 4) Aberto antes dos 120 dias: a parte pessoal é apagada na hora
const t4 = (await criar({ compra: crypto.randomUUID(), montagem, teste: "RE7K-SA9X" })).d; await pagarEConfirmar(t4.codigo);
const a4 = await abrirEAtivar(ENV, t4.token, Date.parse("2026-12-10T10:00:00-03:00"));
assert.strictEqual(a4.conteudo.de_nome, "Bia"); assert.strictEqual(a4.fim_premium.slice(0, 10), "2027-01-10", "10/12 -> 10/01");
assert.strictEqual(KV.get("natalpessoal:" + t4.token), undefined, "nomes apagados ao abrir");
assert.strictEqual(somarUmMes(Date.parse("2027-01-31T12:00:00Z")) , Date.parse("2027-02-28T12:00:00Z"), "31/01 -> 28/02");

console.log("ok: sem prazo para ativar (registro sem prazo e sem nada pessoal; nomes somem em 120 dias e o presente ainda abre), 1 mês do calendário a partir do Ativar, Pix de R$ 1,00 só com o código de revisão.");
