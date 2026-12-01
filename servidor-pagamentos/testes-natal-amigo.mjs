// Presente de Natal: "Amiga / Amigo" é aceito como "para quem é" (01/12). Rodar: node servidor-pagamentos/testes-natal-amigo.mjs
import assert from "node:assert";
import servidor, { criarNatal, NATAL } from "./worker.js";
const KV = new Map(); const ENV = { PRESENTES: { get: async (k) => KV.get(k) ?? null, put: async (k, v) => { KV.set(k, v); }, delete: async (k) => { KV.delete(k); } } };
const base = { para: "amigo", de_nome: "Bia", para_nome: "Rosa", embrulho: "aconchego", recado: "Feliz Natal, amiga!", qualidades: ["Alegria"], quando: "agora" };
assert.ok(NATAL.relacoes.includes("amigo"));
const r = await criarNatal(ENV, base, { codigo: "AAAA-2222" });
assert.ok(r && r.registro && r.registro.para === "amigo", "presente para amiga/amigo é criado");
const ruim = await criarNatal(ENV, { ...base, para: "vizinho" }, { codigo: "AAAA-3333" });
assert.ok(!ruim.registro, "relação que não existe continua recusada");
for (const p of ["filho", "mae", "conjuge", "pai", "irmao"]) assert.ok(NATAL.relacoes.includes(p), "as 5 de antes continuam: " + p);
console.log("ok · Amiga / Amigo aceito; relação inventada recusada; as 5 de antes continuam");
