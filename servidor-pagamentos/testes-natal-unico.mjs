// Testes do presente de Natal com um link para muita gente (24/12). Sem chave e sem internet.
// Rodar: node servidor-pagamentos/testes-natal-unico.mjs
import assert from "node:assert";
const dizer = console.log; console.log = () => {}; // sem as linhas de registro do servidor
import servidor, { abrirUnico, verUnico, numerosUnico, darUnico } from "./worker.js";

const T = "ABCDEFGH2345", VER = "KKKKMMMMNNNN", ANTES = Date.parse("2026-12-24T15:00:00-03:00"), DEPOIS = Date.parse("2026-12-25T00:00:01-03:00");
const KD = "DDDDEEEEFFFF", KJ = "JJJJKKKKLLLL";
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
  const linha = (l, mais = { meses: 1, plano: "premium" }) => kv.set("natalunico:" + T, JSON.stringify({ limite: l, ate: "2026-12-24T23:59:59-03:00", ver: VER, de: { D: "do Teste", J: "da Outra" }, monta: { D: KD, J: KJ }, ...mais }));
  linha(limite);
  return { env, kv, r2, linha };
}
const ap = (n) => "aparelho000000000000" + n;
const chamar = async (env, rota, corpo, origem = "https://7entidos.com.br") => {
  const r = await servidor.fetch(new Request("https://w" + rota, { method: "POST", headers: { Origin: origem, "Content-Type": "application/json" }, body: JSON.stringify(corpo) }), env);
  return { s: r.status, d: await r.json() };
};

// 1.500 celulares ao mesmo tempo, 900 presentes: exatamente 900 ganham, cada um com um código diferente
const m = novo(900);
const abrirInsistindo = async (n) => { let r; for (let i = 0; i < 4; i++) { r = await abrirUnico(m.env, { t: T, d: "D", a: ap(n) }, ANTES); if (r.erro !== "ocupado") break; } return r; };
const rs = await Promise.all(Array.from({ length: 1500 }, (_, i) => abrirInsistindo(i)));
const ganhos = rs.filter((r) => r.ok);
assert.strictEqual(ganhos.length, 900);
assert.strictEqual(new Set(ganhos.map((r) => r.codigo)).size, 900);
assert.ok(rs.filter((r) => !r.ok).every((r) => r.erro === "esgotado"));
assert.strictEqual((await verUnico(m.env, { t: T, d: "D" }, ANTES)).situacao, "esgotado");

// O mesmo celular recebe o mesmo código, mesmo esgotado e mesmo depois do prazo, sem gastar outra vaga
const n = rs.findIndex((r) => r.ok);
assert.strictEqual((await abrirUnico(m.env, { t: T, d: "D", a: ap(n) }, DEPOIS)).codigo, rs[n].codigo);

// Aumentar o limite: só trocar o número
assert.strictEqual(m.kv.size, 1); // nada dos presentes vai para o KV
m.linha(901); assert.strictEqual((await abrirInsistindo(9000)).erro, "esgotado"); // 900 é o máximo do servidor;
const q9 = novo(2); for (const i of [1, 2]) assert.ok((await abrirUnico(q9.env, { t: T, d: "D", a: ap(i) }, ANTES)).ok);
assert.strictEqual((await abrirUnico(q9.env, { t: T, d: "D", a: ap(3) }, ANTES)).erro, "esgotado");
q9.linha(3); assert.ok((await abrirUnico(q9.env, { t: T, d: "D", a: ap(3) }, ANTES)).ok);

// O código vale 1 mês de Premium, uma vez, inclusive depois do prazo de abrir; os números contam certo
const usar = (c) => chamar(m.env, "/presente/usar", { codigo: c });
assert.deepStrictEqual((await usar(rs[n].codigo)).d, { ok: true, codigo: rs[n].codigo, meses: 1, plano: "premium" });
assert.strictEqual((await usar(rs[n].codigo)).d.erro, "ja_usado");
const num = await numerosUnico(m.env, { t: T, x: VER }, ANTES);
assert.deepStrictEqual([num.abertos, num.resgatados, num.limite], [900, 1, 900]);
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
const P = "PPPPQQQQRRRR";
assert.strictEqual((await ab({ d: "J", a: ap(4), p: P })).erro, "nao_disponivel"); // número inventado não abre
assert.ok((await darUnico(l.env, { t: T, d: "J", p: P, k: KJ }, ANTES)).ok);
const dois = await Promise.all([ab({ d: "J", a: ap(4), p: P }), ab({ d: "J", a: ap(5), p: P })]);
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
assert.ok((await darUnico(l.env, { t: T, d: "J", p: "SSSSTTTTUUUU", k: KJ }, ANTES)).ok);
assert.strictEqual((await ab({ d: "D", a: ap(8) })).ok, true);
assert.strictEqual((await ab({ d: "J", a: ap(9), p: "SSSSTTTTUUUU" })).erro, "esgotado");
assert.strictEqual([...l.r2.keys()].some((k) => k.includes("pessoal/SSSS")), false);

// Só do nosso site; link errado, chave errada e linha ausente não mostram nada
assert.strictEqual((await chamar(p.env, "/natal/unico", { t: T }, "https://outro.com")).s, 403);
assert.strictEqual((await chamar(p.env, "/natal/unico", { t: "ZZZZZZZZZZZZ", d: "D" })).s, 404);
assert.strictEqual((await chamar(p.env, "/natal/unico/numeros", { t: T, x: "ERRADA" })).s, 404);
assert.strictEqual((await chamar(p.env, "/natal/unico/abrir", { t: T, a: "x" })).d.ok, false);

// Se o código não puder ser guardado, a vaga volta e ninguém recebe um código que não funciona
const f = novo(3); const pr = f.env.RECADOS.put; f.env.RECADOS.put = async (k, ...r) => { if (k.startsWith("natalunico-codigo/")) throw new Error("fora do ar"); return pr(k, ...r); };
assert.strictEqual((await abrirUnico(f.env, { t: T, d: "D", a: ap(1) }, ANTES)).erro, "ocupado");
assert.strictEqual(f.r2.size, 0);

// Quem recebeu pode dar 2, nunca 3, mesmo tocando várias vezes juntas; repetir o mesmo presente não gasta outro
const g = novo(50), dar = (o) => darUnico(g.env, { t: T, d: "D", ...o }, ANTES), num12 = (i) => "PPPPQQQQRR" + "ABCDEFGHJK"[Math.floor(i / 10)] + "ABCDEFGHJK"[i % 10];
assert.strictEqual((await dar({ a: ap(1), p: num12(0) })).erro, "nao_disponivel"); // ainda não abriu nenhum
await abrirUnico(g.env, { t: T, d: "D", a: ap(1) }, ANTES);
assert.strictEqual((await verUnico(g.env, { t: T, d: "D", a: ap(1) }, ANTES)).dar, 2);
assert.strictEqual((await dar({ a: ap(1), p: num12(0) })).dar, 1);
assert.strictEqual((await dar({ a: ap(1), p: num12(0) })).dar, 1);
const muitos = await Promise.all([1, 2, 3, 4, 5].map((i) => dar({ a: ap(1), p: num12(i) })));
assert.strictEqual(muitos.filter((r) => r.ok).length, 1); assert.ok(muitos.filter((r) => !r.ok).every((r) => r.erro === "ja_deu"));
assert.strictEqual((await verUnico(g.env, { t: T, d: "D", a: ap(1) }, ANTES)).dar, 0);
// A corrente continua: quem abre o presente dado também pode dar 2
assert.ok((await abrirUnico(g.env, { t: T, d: "D", a: ap(2), p: num12(0) }, ANTES)).ok);
assert.strictEqual((await dar({ a: ap(2), p: num12(20) })).dar, 1);
// Os três montam sem limite, só com a chave certa da letra certa
for (let i = 30; i < 60; i++) assert.deepStrictEqual(await dar({ k: KD, p: num12(i) }), { ok: true });
for (const k of [KJ, "", undefined, "ERRADA"]) assert.strictEqual((await dar({ k, p: num12(61) })).erro, "nao_disponivel");
assert.strictEqual((await verUnico(g.env, { t: T, d: "D", k: KD }, ANTES)).monta, true);
assert.strictEqual((await verUnico(g.env, { t: T, d: "D", k: KJ }, ANTES)).monta, undefined);
assert.strictEqual((await darUnico(g.env, { t: T, d: "D", k: KD, p: num12(62) }, DEPOIS)).erro, "prazo");
// Código usado duas vezes no mesmo segundo: vale uma só
const cg = (await abrirUnico(g.env, { t: T, d: "D", a: ap(3) }, ANTES)).codigo, ug = await Promise.all([1, 2, 3].map(() => chamar(g.env, "/presente/usar", { codigo: cg })));
assert.strictEqual(ug.filter((r) => r.d.ok).length, 1);

// Quem abriu com 3 meses, antes da mudança, continua com os 3 (código no KV, como era)
const v = novo(5), CV = "ABCD-EFGH";
v.kv.set("presente:" + CV, JSON.stringify({ codigo: CV, status: "pago", valor: 0, data: "x", pedido: "natal-unico", plano: "pro", meses: 3 }));
v.r2.set("natalunico/" + T + "/aparelho/" + ap(1), { key: "natalunico/" + T + "/aparelho/" + ap(1), customMetadata: { codigo: CV, data: "x" } });
v.r2.set("natalunico/" + T + "/vaga/0001", { key: "natalunico/" + T + "/vaga/0001", customMetadata: { codigo: CV, data: "x", de: "D", tipo: "pronto" } });
assert.deepStrictEqual(await abrirUnico(v.env, { t: T, d: "D", a: ap(1) }, ANTES), { ok: true, codigo: CV, meses: 3, plano: "pro" });
assert.strictEqual((await chamar(v.env, "/presente/usar", { codigo: CV })).d.meses, 3);
assert.strictEqual((await numerosUnico(v.env, { t: T, x: VER }, ANTES)).resgatados, 1);

dizer("ok: presente de Natal testado (1.500 ao mesmo tempo = exatamente 900, 1 mês, quem tem 3 fica com 3, dar no máximo 2, os três sem limite, prazo, números, teste fora da conta).");
