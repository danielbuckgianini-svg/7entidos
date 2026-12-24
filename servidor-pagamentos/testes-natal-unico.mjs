// Testes do presente de Natal com um link para muita gente (24/12). Sem chave e sem internet.
// Rodar: node servidor-pagamentos/testes-natal-unico.mjs
import assert from "node:assert";
const dizer = console.log; console.log = () => {}; // sem as linhas de registro do servidor
import servidor, { abrirUnico, verUnico, numerosUnico } from "./worker.js";

const T = "ABCDEFGH2345", VER = "KKKKMMMMNNNN", ANTES = Date.parse("2026-12-24T15:00:00-03:00"), DEPOIS = Date.parse("2026-12-25T00:00:01-03:00");
const espera = () => new Promise((r) => setTimeout(r, Math.random() * 4));
function novo(limite) {
  const kv = new Map(), r2 = new Map();
  const env = {
    PRESENTES: { get: async (k) => { await espera(); return kv.get(k) ?? null; }, put: async (k, v) => { await espera(); kv.set(k, v); } },
    RECADOS: {
      head: async (k) => { await espera(); return r2.get(k) ?? null; },
      delete: async (k) => { r2.delete(k); },
      put: async (k, v, o = {}) => { await espera(); if (o.onlyIf && r2.has(k)) { if (Math.random() < 0.5) throw new Error("429"); return null; } const x = { key: k, customMetadata: o.customMetadata }; r2.set(k, x); return x; },
      list: async ({ prefix, cursor }) => { // páginas pequenas, como o R2 pode fazer
        await espera(); const t = [...r2.values()].filter((o) => o.key.startsWith(prefix)).sort((a, b) => (a.key < b.key ? -1 : 1)), i = Number(cursor || 0);
        return { objects: t.slice(i, i + 70), truncated: i + 70 < t.length, cursor: String(i + 70) };
      },
    },
  };
  const linha = (l) => kv.set("natalunico:" + T, JSON.stringify({ limite: l, ate: "2026-12-24T23:59:59-03:00", meses: 3, ver: VER, de: { D: "do Teste", J: "da Outra" } }));
  linha(limite);
  return { env, kv, r2, linha };
}
const ap = (n) => "aparelho000000000000" + n;
const chamar = async (env, rota, corpo, origem = "https://7entidos.com.br") => {
  const r = await servidor.fetch(new Request("https://w" + rota, { method: "POST", headers: { Origin: origem, "Content-Type": "application/json" }, body: JSON.stringify(corpo) }), env);
  return { s: r.status, d: await r.json() };
};

// 500 celulares ao mesmo tempo, 200 presentes: exatamente 200 ganham, cada um com um código diferente
const m = novo(200);
const abrirInsistindo = async (n) => { let r; for (let i = 0; i < 4; i++) { r = await abrirUnico(m.env, { t: T, d: "D", a: ap(n) }, ANTES); if (r.erro !== "ocupado") break; } return r; };
const rs = await Promise.all(Array.from({ length: 500 }, (_, i) => abrirInsistindo(i)));
const ganhos = rs.filter((r) => r.ok);
assert.strictEqual(ganhos.length, 200);
assert.strictEqual(new Set(ganhos.map((r) => r.codigo)).size, 200);
assert.ok(rs.filter((r) => !r.ok).every((r) => r.erro === "esgotado"));
assert.strictEqual((await verUnico(m.env, { t: T, d: "D" }, ANTES)).situacao, "esgotado");

// O mesmo celular recebe o mesmo código, mesmo esgotado e mesmo depois do prazo, sem gastar outra vaga
const n = rs.findIndex((r) => r.ok);
assert.strictEqual((await abrirUnico(m.env, { t: T, d: "D", a: ap(n) }, DEPOIS)).codigo, rs[n].codigo);

// Aumentar o limite: só trocar o número
m.linha(201);
assert.strictEqual((await abrirInsistindo(9001)).ok, true);
assert.strictEqual((await abrirInsistindo(9002)).erro, "esgotado");

// O código vale 3 meses, uma vez, inclusive depois do prazo de abrir; os números contam certo
const usar = (c) => chamar(m.env, "/presente/usar", { codigo: c });
assert.deepStrictEqual((await usar(rs[n].codigo)).d, { ok: true, codigo: rs[n].codigo, meses: 3, plano: "pro" });
assert.strictEqual((await usar(rs[n].codigo)).d.erro, "ja_usado");
const num = await numerosUnico(m.env, { t: T, x: VER }, ANTES);
assert.deepStrictEqual([num.abertos, num.resgatados, num.limite], [201, 1, 201]);
assert.ok(!JSON.stringify(num).includes(rs[n].codigo));

// Prazo: até 23h59 abre; à meia-noite não abre mais
const p = novo(5);
assert.strictEqual((await verUnico(p.env, { t: T, d: "D" }, Date.parse("2026-12-24T23:59:00-03:00"))).situacao, "aberto");
assert.strictEqual((await verUnico(p.env, { t: T, d: "D" }, DEPOIS)).situacao, "prazo");
assert.strictEqual((await abrirUnico(p.env, { t: T, d: "D", a: ap(1) }, DEPOIS)).erro, "prazo");
assert.strictEqual(p.r2.size, 0);

// Por link: cada letra conta separado, o limite é um só, e o mesmo celular não ganha dois abrindo links de duas pessoas
const l = novo(4), ab = (o) => abrirUnico(l.env, { t: T, ...o }, ANTES);
const c1 = await ab({ d: "D", a: ap(1) });
assert.strictEqual((await ab({ d: "J", a: ap(1) })).codigo, c1.codigo);
assert.strictEqual((await ab({ d: "J", a: ap(2) })).ok, true);
assert.strictEqual((await ab({ d: "Z", a: ap(3) })).erro, "nao_disponivel");
assert.strictEqual((await ab({ d: "toString", a: ap(3) })).erro, "nao_disponivel");
// Personalizado: dois celulares ao mesmo tempo, só um abre; depois aparece "ja_aberto"
const P = "PPPPQQQQRRRR", dois = await Promise.all([ab({ d: "J", a: ap(4), p: P }), ab({ d: "J", a: ap(5), p: P })]);
assert.strictEqual(dois.filter((r) => r.ok).length, 1);
assert.strictEqual((await verUnico(l.env, { t: T, d: "J", p: P }, ANTES)).situacao, "ja_aberto");
assert.strictEqual((await ab({ d: "J", a: ap(6), p: P })).erro, "ja_aberto");
// Teste (com a chave): não gasta vaga nem entra nos números
const ct = await ab({ d: "D", a: ap(7), x: VER }); assert.strictEqual(ct.ok, true);
await chamar(l.env, "/presente/usar", { codigo: ct.codigo });
const nl = await numerosUnico(l.env, { t: T, x: VER }, ANTES);
assert.strictEqual(nl.abertos, 3); assert.strictEqual(nl.resgatados, 0);
assert.deepStrictEqual(nl.links.D, { de: "do Teste", pronto: { abertos: 1, resgatados: 0 }, pessoal: { abertos: 0, resgatados: 0 } });
assert.deepStrictEqual(nl.links.J, { de: "da Outra", pronto: { abertos: 1, resgatados: 0 }, pessoal: { abertos: 1, resgatados: 0 } });
// Personalizado com os presentes esgotados: não fica marcado como aberto
assert.strictEqual((await ab({ d: "D", a: ap(8) })).ok, true);
assert.strictEqual((await ab({ d: "J", a: ap(9), p: "SSSSTTTTUUUU" })).erro, "esgotado");
assert.strictEqual([...l.r2.keys()].some((k) => k.includes("SSSS")), false);

// Só do nosso site; link errado, chave errada e linha ausente não mostram nada
assert.strictEqual((await chamar(p.env, "/natal/unico", { t: T }, "https://outro.com")).s, 403);
assert.strictEqual((await chamar(p.env, "/natal/unico", { t: "ZZZZZZZZZZZZ", d: "D" })).s, 404);
assert.strictEqual((await chamar(p.env, "/natal/unico/numeros", { t: T, x: "ERRADA" })).s, 404);
assert.strictEqual((await chamar(p.env, "/natal/unico/abrir", { t: T, a: "x" })).d.ok, false);

// Se o código não puder ser guardado, a vaga volta e ninguém recebe um código que não funciona
const f = novo(3); f.env.PRESENTES.put = async () => { throw new Error("limite do dia"); };
assert.strictEqual((await abrirUnico(f.env, { t: T, d: "D", a: ap(1) }, ANTES)).erro, "ocupado");
assert.strictEqual(f.r2.size, 0);

dizer("ok: link único testado (500 ao mesmo tempo = exatamente 200, códigos diferentes, mesmo celular, aumentar limite, 3 meses, prazo, só números, origens, por link, personalizado uma vez, teste fora da conta).");
