// Presente de Natal: abrir, ativar 1 mês, código para passar adiante, recado para as redes.
// Tudo de mentira. Rodar: node servidor-pagamentos/testes-natal-abrir.mjs
import assert from "node:assert";
import servidor, { criarNatal, somarUmMes, abrirEAtivar } from "./worker.js";
const KV = new Map(); const ENV = { PRESENTES: { get: async (k) => KV.get(k) ?? null, put: async (k, v) => { KV.set(k, v); }, delete: async (k) => { KV.delete(k); } } };
const ctx = { waitUntil() {} };
const post = async (rota, corpo, origem = "https://7entidos.com.br") => { const r = await servidor.fetch(new Request("https://w" + rota, { method: "POST", headers: { Origin: origem, "Content-Type": "application/json" }, body: JSON.stringify(corpo) }), ENV, ctx); return { s: r.status, d: await r.json() }; };
const natal = (t) => JSON.parse(KV.get("natal:" + t));
const base = { para: "irmao", de_nome: "Rui", para_nome: "Leo", embrulho: "classico", recado: "Feliz Natal, Leo", qualidades: ["Coragem"], quando: "agora" };
async function presentePago(m = base) {
  const r = (await criarNatal(ENV, m, { codigo: "AAAA-2222" + "" })).registro;
  const codigo = "C" + Math.random().toString(36).slice(2, 5).toUpperCase().replace(/[01OIL]/g, "Z").padEnd(3, "Z") + "-2345";
  const par = "P" + codigo.slice(1);
  KV.set("presente:" + codigo, JSON.stringify({ codigo, status: "pago", valor: 35, data: "x", pedido: "ORD1", par, natal: r.token }));
  KV.set("presente:" + par, JSON.stringify({ codigo: par, status: "pago", valor: 0, data: "x", pedido: "ORD1" }));
  KV.set("natal:" + r.token, JSON.stringify({ ...r, codigo, situacao: "enviado" }));
  return { token: r.token, codigo, par };
}
// 1 mês de calendário
assert.strictEqual(new Date(somarUmMes(Date.parse("2026-12-25T10:00:00Z"))).toISOString(), "2027-01-25T10:00:00.000Z");
assert.strictEqual(new Date(somarUmMes(Date.parse("2027-01-31T10:00:00Z"))).toISOString(), "2027-02-28T10:00:00.000Z");

const g = await presentePago();
assert.strictEqual((await post("/natal/abrir", { t: g.token }, "https://exemplo.com")).s, 403); // só do nosso site
const a = (await post("/natal/abrir", { t: g.token.toLowerCase() })).d;
assert.ok(a.ok);
assert.deepStrictEqual(a.conteudo, { de_nome: "Rui", para_nome: "Leo", para: "irmao", embrulho: "classico", recado: "Feliz Natal, Leo", qualidades: ["Coragem"] });
assert.strictEqual(a.codigo_adiante, undefined, "o 2º mês é de quem comprou: não vai para quem recebe");
assert.strictEqual(Date.parse(a.fim_premium), somarUmMes(Date.parse(a.ativado_em)));
const n = natal(g.token);
assert.strictEqual(n.situacao, "ativado"); assert.strictEqual(n.ativado_em, a.ativado_em); assert.strictEqual(n.fim_premium, a.fim_premium);
assert.ok(!/Rui|Leo|Feliz Natal|Coragem/.test(KV.get("natal:" + g.token)), "nomes e recado apagados");
assert.strictEqual(JSON.parse(KV.get("presente:" + g.codigo)).status, "usado", "código principal usado (não serve para mais ninguém)");
assert.strictEqual(JSON.parse(KV.get("presente:" + g.par)).status, "pago", "o 2º mês (de quem comprou) continua livre");
// Abrir de novo: não devolve nomes nem recado, só o que não é pessoal
const b = (await post("/natal/abrir", { t: g.token })).d;
assert.deepStrictEqual(b, { ok: false, erro: "ja_aberto", fim_premium: a.fim_premium });
// Não pago / inexistente
const np = (await criarNatal(ENV, base)).registro;
assert.strictEqual((await post("/natal/abrir", { t: np.token })).d.erro, "nao_disponivel");
assert.strictEqual((await post("/natal/abrir", { t: "AAAAAAAAAAAA" })).s, 404);
// "No Natal" antes do dia 25: não abre e não ativa
const gn = await presentePago({ ...base, quando: "natal" });
const cedo = await abrirEAtivar(ENV, gn.token, Date.parse("2026-12-20T12:00:00-03:00"));
assert.strictEqual(cedo.erro, "ainda_nao"); assert.strictEqual(natal(gn.token).situacao, "enviado");
assert.strictEqual(JSON.parse(KV.get("presente:" + gn.codigo)).status, "pago");

// Recado para as redes: só depois de aberto, só se autorizado (a página só chama se a caixinha for marcada), um por presente, sem nomes
assert.strictEqual((await post("/natal/recado", { t: np.token, recado: "oi" })).d.erro, "nao_disponivel");
assert.strictEqual((await post("/natal/recado", { t: g.token, recado: "   " })).d.erro, "recado_vazio");
assert.ok((await post("/natal/recado", { t: g.token, recado: "Amei o presente!" })).d.ok);
assert.ok((await post("/natal/recado", { t: g.token, recado: "De novo" })).d.ok);
const recados = [...KV].filter(([k]) => k.startsWith("recado_redes:")).map(([, v]) => JSON.parse(v));
assert.strictEqual(recados.length, 1); assert.deepStrictEqual(Object.keys(recados[0]).sort(), ["data", "recado"]);
assert.strictEqual(recados[0].recado, "Amei o presente!");
assert.ok(!/AAAA|natal:|token/.test(JSON.stringify(recados[0])), "recado sem ligação com o presente");
assert.strictEqual((await post("/natal/recado", { t: g.token, recado: "x" }, "https://exemplo.com")).s, 403);
console.log("ok: abrir/ativar testado (só do site, abre 1 vez, apaga nomes, usa o código principal, 1 mês, código para passar adiante, 25/12, recado das redes só autorizado e sem nomes).");
