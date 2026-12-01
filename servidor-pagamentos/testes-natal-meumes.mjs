// Presente de Natal: "Ativar o meu mês" (quem comprou). Tudo de mentira.
// Rodar: node servidor-pagamentos/testes-natal-meumes.mjs
import assert from "node:assert";
import servidor, { criarNatal, meuMes, abrirEAtivar, guardarRecadoAudio } from "./worker.js";

const KV = new Map();
const PRESENTES = { get: async (k) => KV.get(k) ?? null, put: async (k, v) => { KV.set(k, v); }, delete: async (k) => { KV.delete(k); } };
const R2 = new Map(); const RECADOS = { put: async (k, v) => { R2.set(k, v); }, get: async (k) => null };
const ENV = { PRESENTES, RECADOS }; const ctx = { waitUntil() {} };
const natal = (t) => JSON.parse(KV.get("natal:" + t));
const base = { para: "pai", de_nome: "Bia", para_nome: "Carlos", embrulho: "classico", recado: "", qualidades: [], quando: "agora" };

const r = (await criarNatal(ENV, base, { codigo: "K7HM-4QRT" })).registro;
KV.set("presente:K7HM-4QRT", JSON.stringify({ codigo: "K7HM-4QRT", status: "aguardando", valor: 35, data: "x", pedido: "ORD1", par: "P7HM-4QRT", natal: r.token }));

// Antes de pagar: nada
assert.strictEqual((await meuMes(ENV, r.token_meu_mes)).erro, "nao_pago");
// Link errado / link de quem recebe no lugar do de quem comprou: nada
assert.strictEqual((await meuMes(ENV, "AAAAAAAAAAAA")).erro, "nao_encontrado");
assert.strictEqual((await meuMes(ENV, r.token)).erro, "nao_encontrado");

// Pago: devolve o código do 2º mês, livre
KV.set("natal:" + r.token, JSON.stringify({ ...natal(r.token), situacao: "pago" }));
KV.set("presente:K7HM-4QRT", JSON.stringify({ ...JSON.parse(KV.get("presente:K7HM-4QRT")), status: "pago" }));
KV.set("presente:P7HM-4QRT", JSON.stringify({ codigo: "P7HM-4QRT", status: "pago", valor: 0, data: "x", pedido: "ORD1" }));
const m = await meuMes(ENV, r.token_meu_mes);
assert.deepStrictEqual(m, { ok: true, codigo: "P7HM-4QRT", usado: false, codigo_presente: r.codigo_presente });

// Quem recebe abre: usa o código PRINCIPAL; o de quem comprou continua livre
await abrirEAtivar(ENV, r.token);
assert.strictEqual(JSON.parse(KV.get("presente:K7HM-4QRT")).status, "usado");
assert.strictEqual((await meuMes(ENV, r.token_meu_mes)).usado, false);

// "Ativar neste celular" usa o código pelo /presente/usar (uma vez só)
const usar = async (codigo) => (await servidor.fetch(new Request("https://w/presente/usar", { method: "POST", headers: { Origin: "https://7entidos.com.br", "Content-Type": "application/json" }, body: JSON.stringify({ codigo }) }), ENV, ctx));
assert.strictEqual((await usar("P7HM-4QRT")).status, 200);
assert.strictEqual((await usar("P7HM-4QRT")).status, 409, "não vale duas vezes");
assert.strictEqual((await meuMes(ENV, r.token_meu_mes)).usado, true);

// Recado em áudio aparece para quem comprou
await guardarRecadoAudio(ENV, r.token, new Uint8Array(3000).buffer, "audio/webm", false);
const comRecado = await meuMes(ENV, r.token_meu_mes);
assert.match(comRecado.recado.token_recado, /^[23456789A-HJKMNP-Z]{12}$/);

// Pela internet: só do nosso site
const pedir = async (origem, m) => (await servidor.fetch(new Request("https://w/natal/meu-mes", { method: "POST", headers: { Origin: origem, "Content-Type": "application/json" }, body: JSON.stringify({ m }) }), ENV, ctx));
assert.strictEqual((await pedir("https://exemplo.com", r.token_meu_mes)).status, 403);
assert.strictEqual((await pedir("https://7entidos.com.br", r.token_meu_mes.toLowerCase())).status, 200);
assert.strictEqual((await pedir("https://7entidos.com.br", "AAAAAAAAAAAA")).status, 404);

console.log("ok: Ativar o meu mês testado (só depois de pago, só com o link de quem comprou, código do 2º mês vale uma vez, recado aparece).");
