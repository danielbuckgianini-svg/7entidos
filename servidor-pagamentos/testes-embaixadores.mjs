// Embaixadores Fundadores: vagas, inscrição, lotação, prazo e a lista do Daniel.
// Tudo de mentira: nenhum dado real. Rodar: node servidor-pagamentos/testes-embaixadores.mjs
import assert from "node:assert";
import servidor, { whatsValido, inscreverEmbaixador, vagasEmbaixadores, EMBAIXADORES } from "./worker.js";

const KV = new Map();
const PRESENTES = {
  get: async (k) => KV.get(k) ?? null, put: async (k, v) => { KV.set(k, v); },
  list: async ({ prefix }) => ({ keys: [...KV.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })), list_complete: true }),
};
const ENV = { PRESENTES, CODIGO_REVISAO: "ABCD-EFGH" };
const ctx = { waitUntil() {} };
const SITE = { Origin: "https://7entidos.com.br", "Content-Type": "application/json" };
const pede = (caminho, op = {}) => servidor.fetch(new Request("https://w" + caminho, op), ENV, ctx);
const inscreve = (corpo, h = SITE) => pede("/embaixadores/inscrever", { method: "POST", headers: h, body: JSON.stringify(corpo) });
const ok = { nome: "Ana", whatsapp: "(13) 99999-0001", fase2: "sim", aceite: true };
const ANTES = Date.parse("2026-12-08T12:00:00Z");

// WhatsApp
assert.equal(whatsValido("(13) 99999-8888"), "5513999998888");
assert.equal(whatsValido("+55 13 99999 8888"), "5513999998888");
assert.equal(whatsValido("13 3222-1111"), "551332221111");
assert.equal(whatsValido("99999-8888"), null);
assert.equal(whatsValido("(01) 99999-8888"), null);

// Vagas no começo: 30
let v = await (await pede("/embaixadores/vagas")).json();
assert.equal(v.ok, true); assert.equal(v.vagas, 30); assert.equal(v.restam, 30);

// Recusas: Fase 2, aceite, nome, WhatsApp, robô, outro site
assert.equal((await inscreverEmbaixador(ENV, { ...ok, fase2: "nao" }, ANTES)).erro, "fase2");
assert.equal((await inscreverEmbaixador(ENV, { ...ok, aceite: false }, ANTES)).erro, "aceite");
assert.equal((await inscreverEmbaixador(ENV, { ...ok, nome: " " }, ANTES)).erro, "nome");
assert.equal((await inscreverEmbaixador(ENV, { ...ok, whatsapp: "123" }, ANTES)).erro, "whatsapp");
assert.equal((await inscreverEmbaixador(ENV, { ...ok, site: "x" }, ANTES)).erro, "invalido");
assert.equal((await inscreve(ok, { Origin: "https://outro.com", "Content-Type": "application/json" })).status, 403);
assert.equal(KV.size, 0, "nada guardado nas recusas");

// Inscrição certa: vaga 1; o mesmo WhatsApp de novo não ocupa outra vaga
let r = await inscreverEmbaixador(ENV, { ...ok, nome: "<b>Ana</b>" }, ANTES);
assert.deepEqual([r.ok, r.vaga, r.restam], [true, 1, 29]);
const g = JSON.parse(KV.get("embaixador:5513999990001"));
assert.deepEqual(Object.keys(g).sort(), ["aceite_em", "fase2", "inscrito_em", "nome", "turma", "vaga", "whatsapp"]);
assert.ok(!/[<>]/.test(g.nome), "nome sem < >");
r = await inscreverEmbaixador(ENV, { ...ok, whatsapp: "+55 13 99999-0001" }, ANTES);
assert.deepEqual([r.ok, r.ja_inscrito, r.vaga], [true, true, 1]);

// Enche até 30 e lota
for (let i = 2; i <= 30; i++) {
  r = await inscreverEmbaixador(ENV, { ...ok, whatsapp: "13 99999-" + String(i).padStart(4, "0") }, ANTES + i);
  assert.equal(r.vaga, i);
}
assert.equal((await vagasEmbaixadores(ENV, ANTES)).restam, 0);
r = await inscreverEmbaixador(ENV, { ...ok, whatsapp: "13 98888-0000" }, ANTES);
assert.equal(r.erro, "lotado");
assert.equal((await inscreve({ ...ok, whatsapp: "13 98888-0000" })).status, 409);

// Prazo: depois de domingo 13/12 fecha
KV.clear();
assert.equal((await inscreverEmbaixador(ENV, ok, Date.parse(EMBAIXADORES.fimInscricao))).erro, "encerrado");

// Lista do Daniel: só com o código certo
await inscreverEmbaixador(ENV, ok, ANTES);
assert.equal((await pede("/embaixadores/lista?codigo=ERRADO")).status, 403);
const lista = await pede("/embaixadores/lista?codigo=abcd-efgh");
assert.equal(lista.status, 200);
const csv = await lista.text();
assert.ok(csv.includes('1;"Ana";"5513999990001";"sim"'), csv);

console.log("testes-embaixadores: tudo certo");
