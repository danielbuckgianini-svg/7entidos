// Testes do "usar o código" (o que o app chama no "Resgatar código") e do código de revisão do Google Play.
// Nenhuma chave real, nenhuma chamada ao Mercado Pago. Rodar: node servidor-pagamentos/testes-resgatar.mjs
import assert from "node:assert";
import servidor, { ehCodigoRevisao } from "./worker.js";

const KV = new Map();
const PRESENTES = { get: async (k) => KV.get(k) ?? null, put: async (k, v) => { KV.set(k, v); } };
const REV = "RVWG-7K3P"; // só para o teste; o verdadeiro fica só no Cloudflare
const ENV = { PRESENTES, CODIGO_REVISAO: REV };
globalThis.fetch = async () => { throw new Error("não pode chamar a internet"); };

const usar = (codigo, env = ENV, origem = "https://7entidos.com.br") =>
  servidor.fetch(new Request("https://w/presente/usar", {
    method: "POST", headers: { Origin: origem, "Content-Type": "application/json" }, body: JSON.stringify({ codigo }),
  }), env);

// Código normal: pago -> funciona 1 vez -> depois "ja_usado"
KV.set("presente:K7HM-4QRT", JSON.stringify({ codigo: "K7HM-4QRT", status: "pago", valor: 19.9, data: "2026-12-01", pedido: "ORD1" }));
let r = await usar("k7hm-4qrt"); // minúsculas também valem
assert.strictEqual(r.status, 200); assert.deepStrictEqual(await r.json(), { ok: true, codigo: "K7HM-4QRT", meses: 1 });
assert.strictEqual(JSON.parse(KV.get("presente:K7HM-4QRT")).status, "usado");
r = await usar("K7HM-4QRT"); assert.strictEqual(r.status, 409); assert.strictEqual((await r.json()).erro, "ja_usado");

// Não pago, não existe, formato errado
KV.set("presente:AAAA-BBBB", JSON.stringify({ codigo: "AAAA-BBBB", status: "aguardando", valor: 19.9, data: "x", pedido: "ORD2" }));
assert.strictEqual((await (await usar("AAAA-BBBB")).json()).erro, "nao_pago");
assert.strictEqual((await (await usar("ZZZZ-ZZZZ")).json()).erro, "nao_encontrado");
assert.strictEqual((await (await usar("12")).json()).erro, "codigo_invalido");
assert.strictEqual((await (await usar("OOOO-1111")).json()).erro, "codigo_invalido"); // letras confusas não existem

// Código de revisão: funciona várias vezes, não grava nada, não precisa do armazenamento
const antes = new Map(KV);
for (let i = 0; i < 5; i++) {
  r = await usar(REV); assert.strictEqual(r.status, 200, "vez " + (i + 1));
  assert.deepStrictEqual(await r.json(), { ok: true, codigo: REV, meses: 1 });
}
assert.strictEqual((await (await usar(REV.toLowerCase())).json()).ok, true);
assert.deepStrictEqual(KV, antes, "o código de revisão não grava nada no armazenamento");
assert.strictEqual(KV.has("presente:" + REV), false);
assert.strictEqual((await (await usar(REV, { CODIGO_REVISAO: REV })).json()).ok, true, "funciona mesmo sem o KV");

// Sem o segredo configurado (ou configurado errado), não existe código de revisão
assert.strictEqual((await (await usar(REV, { PRESENTES })).json()).erro, "nao_encontrado");
assert.strictEqual(ehCodigoRevisao({ CODIGO_REVISAO: "" }, ""), false);
assert.strictEqual(ehCodigoRevisao({ CODIGO_REVISAO: "abc" }, "ABC"), false);
assert.strictEqual(ehCodigoRevisao({ CODIGO_REVISAO: " rvwg-7k3p " }, REV), true);

// Só aceita pedidos do nosso site (o app Android abre 7entidos.com.br, então passa)
assert.strictEqual((await usar(REV, ENV, "https://outro-site.com")).status, 403);
r = await usar(REV, ENV, "https://www.7entidos.com.br");
assert.strictEqual(r.headers.get("Access-Control-Allow-Origin"), "https://www.7entidos.com.br");

// A resposta nunca traz preço nem nada de compra
const texto = await (await usar(REV)).text();
assert.ok(!/preco|valor|pix|R\$|comprar/i.test(texto), texto);

console.log("ok: resgatar testado (uma vez só, erros, código de revisão reutilizável que não grava nada, origens).");
