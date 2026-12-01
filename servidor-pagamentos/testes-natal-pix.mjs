// Presente de Natal: pagar no Pix, aviso com assinatura, nunca cobrar duas vezes, nunca liberar dois presentes.
// Tudo de mentira. Rodar: node servidor-pagamentos/testes-natal-pix.mjs
import assert from "node:assert";
import crypto from "node:crypto";
import servidor from "./worker.js";

const KV = new Map(); const TTL = new Map();
const PRESENTES = { get: async (k) => KV.get(k) ?? null, put: async (k, v, o) => { KV.set(k, v); TTL.set(k, o && o.expirationTtl); }, delete: async (k) => { KV.delete(k); TTL.delete(k); } };
const SEGREDO = "segredo-falso";
const ENV = { PRECO_PRESENTE: "35", MP_ACCESS_TOKEN: "FALSA", MP_WEBHOOK_SECRET: SEGREDO, PRESENTES };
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
const pagar = (id) => Object.assign(pedidos[id], { status: "processed", status_detail: "accredited", total_paid_amount: "35.00" });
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

// Só do nosso site, montagem conferida, número de compra obrigatório
assert.strictEqual((await criar({ compra: "a".repeat(20), montagem }, "https://exemplo.com")).s, 403);
assert.strictEqual((await criar({ compra: "a".repeat(20), montagem: { ...montagem, para_nome: "" } })).d.erro, "falta_nome_de_quem_recebe");
assert.strictEqual((await criar({ compra: "curta", montagem })).d.erro, "compra_invalida");
assert.strictEqual(criados, 0, "nada é cobrado com montagem errada");

// Cria o Pix: R$ 35, presente "aguardando", ligado ao código
const compra = crypto.randomUUID();
const c1 = (await criar({ compra, montagem })).d;
assert.ok(c1.ok && c1.pix_copia_e_cola && /^[23456789A-HJKMNP-Z]{12}$/.test(c1.token), JSON.stringify(c1));
assert.strictEqual(c1.valor, "R$ 35,00");
assert.strictEqual(natal(c1.token).situacao, "aguardando");
assert.strictEqual(natal(c1.token).codigo, c1.codigo);
assert.strictEqual(JSON.parse(KV.get("presente:" + c1.codigo)).natal, c1.token);
assert.deepStrictEqual(natal(c1.token).qualidades, ["Garra", "Bom humor"]);

// Clique duplo / página recarregada: MESMO Pix, sem cobrar de novo
const c1b = (await criar({ compra, montagem })).d;
assert.strictEqual(c1b.pix_copia_e_cola, c1.pix_copia_e_cola); assert.strictEqual(c1b.token, c1.token);
assert.strictEqual(criados, 1, "só 1 Pix criado");

// Aviso falso (assinatura errada): não marca
const o1 = JSON.parse(KV.get("presente:" + c1.codigo)).pedido; pagar(o1);
assert.strictEqual((await aviso(o1, assinar(o1, "r1", "100", "errado"))).status, 401);
await esperar(); assert.strictEqual(natal(c1.token).situacao, "aguardando");
assert.strictEqual((await ver(c1.token)).erro, "nao_disponivel");

// Aviso verdadeiro: confere no Mercado Pago e só então marca "pago"
assert.strictEqual((await aviso(o1, assinar(o1, "r2", "200"), "r2")).status, 200); await esperar();
assert.strictEqual(natal(c1.token).situacao, "pago");
assert.strictEqual(TTL.get("natal:" + c1.token), undefined, "02/12: pago fica sem prazo para ativar");
assert.strictEqual(TTL.get("natalpessoal:" + c1.token), 120 * 86400, "02/12: nomes e recado somem em 120 dias");
assert.ok(!/de_nome|para_nome|qualidades/.test(KV.get("natal:" + c1.token)), "02/12: o registro sem prazo não guarda nada pessoal");
assert.strictEqual(TTL.get("natalcodigo:" + natal(c1.token).codigo_presente), undefined, "02/12: índice sem prazo depois de pago");
assert.deepStrictEqual(await ver(c1.token), { ok: true, situacao: "fechado", de_nome: "Bia", embrulho: "aconchego", pode_abrir: true, abre_em: "" });
// Mesma compra depois de pago: não gera outro Pix
const depois = (await criar({ compra, montagem })).d;
assert.deepStrictEqual(depois, { ok: true, ja_pago: true, token: c1.token, codigo: c1.codigo }); assert.strictEqual(criados, 1);

// Um pagamento NÃO libera dois presentes: outro presente apontando para o mesmo código não vira "pago"
const c2 = (await criar({ compra: crypto.randomUUID(), montagem })).d; assert.strictEqual(criados, 2);
KV.set("natal:" + c2.token, JSON.stringify({ ...natal(c2.token), codigo: c1.codigo })); // tentativa de fraude
await aviso(o1, assinar(o1, "r3", "300"), "r3"); await esperar();
assert.strictEqual(natal(c2.token).situacao, "aguardando");
// E o segundo presente só vira pago com o pagamento DELE
const o2 = JSON.parse(KV.get("presente:" + c2.codigo)).pedido; pagar(o2);
KV.set("natal:" + c2.token, JSON.stringify({ ...natal(c2.token), codigo: c2.codigo }));
await aviso(o2, assinar(o2, "r4", "400"), "r4"); await esperar();
assert.strictEqual(natal(c2.token).situacao, "pago");

// Pix venceu: a mesma compra gera um Pix NOVO (o vencido não pode mais ser pago)
const c3c = crypto.randomUUID(); const c3 = (await criar({ compra: c3c, montagem })).d; assert.strictEqual(criados, 3);
const a = JSON.parse(KV.get("natalcompra:" + c3c)); a.expira_em = new Date(Date.now() - 1000).toISOString(); KV.set("natalcompra:" + c3c, JSON.stringify(a));
const c3novo = (await criar({ compra: c3c, montagem })).d;
assert.ok(c3novo.ok && c3novo.token !== c3.token && c3novo.pix_copia_e_cola !== c3.pix_copia_e_cola); assert.strictEqual(criados, 4);

// "Já foi pago?" da página de quem dá também marca o presente (se o aviso atrasar)
const o4 = JSON.parse(KV.get("presente:" + c3novo.codigo)).pedido; pagar(o4);
const st = await (await servidor.fetch(new Request("https://w/presente/status?codigo=" + c3novo.codigo), ENV, ctx)).json();
assert.strictEqual(st.pago, true); assert.strictEqual(natal(c3novo.token).situacao, "pago");

// Enviar pelo WhatsApp: pago -> enviado; só do nosso site; não pago continua aguardando
const enviar = async (t, origem = "https://7entidos.com.br") => { const r = await servidor.fetch(new Request("https://w/natal/enviado", { method: "POST", headers: { Origin: origem, "Content-Type": "application/json" }, body: JSON.stringify({ t }) }), ENV, ctx); return { s: r.status, d: await r.json() }; };
assert.strictEqual((await enviar(c1.token, "https://exemplo.com")).s, 403);
assert.strictEqual(natal(c1.token).situacao, "pago");
assert.ok((await enviar(c1.token.toLowerCase())).d.ok); assert.strictEqual(natal(c1.token).situacao, "enviado");
assert.ok((await enviar(c1.token)).d.ok); assert.strictEqual(natal(c1.token).situacao, "enviado"); // repetir não estraga
assert.strictEqual((await enviar("AAAAAAAAAAAA")).s, 404);
const c5 = (await criar({ compra: crypto.randomUUID(), montagem })).d; await enviar(c5.token);
assert.strictEqual(natal(c5.token).situacao, "aguardando", "não pago não vira enviado");
assert.deepStrictEqual(await ver(c1.token), { ok: true, situacao: "fechado", de_nome: "Bia", embrulho: "aconchego", pode_abrir: true, abre_em: "" });

// Bloco 3 (01/12): o Pix já devolve o código 7S-XXXX; depois de pago, o "já foi pago?" devolve o link "Ativar o meu mês"
assert.match(c1.codigo_presente, /^7S-[23456789A-HJKMNP-Z]{4}$/);
assert.strictEqual(natal(c1.token).codigo_presente, c1.codigo_presente);
assert.deepStrictEqual(st.natal, { codigo_presente: natal(c3novo.token).codigo_presente,
  meu_mes: "https://7entidos.com.br/presente/meu-mes/#" + natal(c3novo.token).token_meu_mes, pago_em: JSON.parse(KV.get("presente:" + c3novo.codigo)).data });
const naoPago = await (await servidor.fetch(new Request("https://w/presente/status?codigo=" + c5.codigo), ENV, ctx)).json();
assert.strictEqual(naoPago.pago, false); assert.strictEqual(naoPago.natal, undefined, "link do mês só depois de pago");
// Preço de teste (R$ 1,00): o Pix sai com o valor do PRECO_PRESENTE
ENV.PRECO_PRESENTE = "1,00";
const barato = (await criar({ compra: crypto.randomUUID(), montagem })).d;
assert.strictEqual(barato.valor, "R$ 1,00");
ENV.PRECO_PRESENTE = "35";

// Nada de telefone, e-mail ou CPF em nenhum registro do Natal
for (const [k, val] of KV) if (k.startsWith("natal:")) assert.ok(!/@|telefone|whats|cpf/i.test(val), k);
console.log("ok: pagamento do Natal testado (só do site, R$ 35, mesmo Pix no clique duplo, aviso falso recusado, pago só depois de conferir, 1 pagamento = 1 presente, Pix vencido gera outro, enviado).");
