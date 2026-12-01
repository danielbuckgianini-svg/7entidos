// Testes do jeito de guardar o presente (sem internet e sem chave de verdade).
// Rodar: node servidor-pagamentos/testes-firebase.mjs
import assert from "node:assert/strict";
import { montarPresente, gerarCodigoPresente, gerarChaveLink, CODIGO_PRESENTE, paraFirestore, deFirestore,
  montarBilhete, natalDe, QUALIDADES } from "./firebase.js";

let n = 0; const t = async (nome, f) => { await f(); n++; console.log("ok ·", nome); };

await t("código no formato 7S-XXXX", () => {
  for (let i = 0; i < 2000; i++) assert.match(gerarCodigoPresente(), CODIGO_PRESENTE);
});
await t("chave do link tem 32 sinais e não repete", () => {
  const s = new Set(); for (let i = 0; i < 2000; i++) { const c = gerarChaveLink(); assert.match(c, /^[A-Za-z0-9_-]{32}$/); s.add(c); }
  assert.equal(s.size, 2000);
});
const base = { nomeQuemDa: "Daniel", nomeQuemRecebe: "Ana", paraQuem: "mae", embrulho: "brilho", qualidades: ["Força", "Carinho"], quando: "agora" };
await t("presente completo", () => {
  const r = montarPresente(base, { agora: new Date("2026-12-01T12:00:00Z") });
  assert.equal(r.ok, true);
  const p = r.presente;
  assert.match(p.codigo, CODIGO_PRESENTE);
  assert.equal(p.statusPagamento, "aguardando");
  assert.equal(p.valorCentavos, 3500);
  assert.ok(p.links.quemRecebe.startsWith("https://7entidos.com.br/presente/abrir/#"));
  assert.ok(p.links.quemComprou.startsWith("https://7entidos.com.br/presente/meu-mes/#"));
  assert.ok(p.links.quemRecebe.endsWith(p.chaveRecebe));
  assert.notEqual(p.chaveRecebe, p.chaveComprou);
});
await t("pular embrulho e qualidades", () => {
  const r = montarPresente({ ...base, embrulho: "", qualidades: undefined, quando: "" });
  assert.equal(r.presente.embrulho, "classico"); assert.deepEqual(r.presente.qualidades, []); assert.equal(r.presente.quando, "agora");
});
await t("recusa: sem nome, mais de 3 qualidades, qualidade inventada, para quem inválido", () => {
  assert.equal(montarPresente({ ...base, nomeQuemDa: "  " }).erro, "nome_quem_da");
  assert.equal(montarPresente({ ...base, nomeQuemRecebe: "x".repeat(41) }).erro, "nome_quem_recebe");
  assert.equal(montarPresente({ ...base, qualidades: QUALIDADES.slice(0, 4) }).erro, "qualidades");
  assert.equal(montarPresente({ ...base, qualidades: ["Beleza"] }).erro, "qualidades");
  assert.equal(montarPresente({ ...base, paraQuem: "tio" }).erro, "para_quem");
  assert.equal(montarPresente({ ...base, paraQuem: "__proto__" }).erro, "para_quem");
});
await t("nome sem < > e sem espaços sobrando", () => {
  assert.equal(montarPresente({ ...base, nomeQuemRecebe: "  <b>Ana</b>  Maria " }).presente.nomeQuemRecebe, "bAna/b Maria");
});
await t("No Natal = 25/12 00:00 de Brasília", () => {
  assert.equal(natalDe(2026).toISOString(), "2026-12-25T03:00:00.000Z");
  const r = montarPresente({ ...base, quando: "natal" }, { agora: new Date("2026-12-01T12:00:00Z") });
  assert.equal(r.presente.abreEm, "2026-12-25T03:00:00.000Z");
  const depois = montarPresente({ ...base, quando: "natal" }, { agora: new Date("2026-12-26T12:00:00Z") });
  assert.equal(depois.presente.abreEm, "2026-12-26T12:00:00.000Z");
});
await t("tradução de/para Firestore ida e volta", () => {
  const p = montarPresente(base).presente;
  assert.deepEqual(deFirestore(paraFirestore(p)), p);
});
await t("bilhete (JWT) assinado e conferível com a chave pública", async () => {
  const par = await crypto.subtle.generateKey({ name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["sign", "verify"]);
  const pkcs8 = Buffer.from(await crypto.subtle.exportKey("pkcs8", par.privateKey)).toString("base64");
  const pem = "-----BEGIN PRIVATE KEY-----\\n" + pkcs8.match(/.{1,64}/g).join("\\n") + "\\n-----END PRIVATE KEY-----\\n";
  const jwt = await montarBilhete({ FIREBASE_CLIENT_EMAIL: "teste@exemplo.iam.gserviceaccount.com", FIREBASE_PRIVATE_KEY: pem }, 1000);
  const [c, b, s] = jwt.split(".");
  const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", par.publicKey, Buffer.from(s, "base64url"), new TextEncoder().encode(c + "." + b));
  assert.equal(ok, true);
  const corpo = JSON.parse(Buffer.from(b, "base64url").toString());
  assert.equal(corpo.exp - corpo.iat, 3600); assert.equal(corpo.aud, "https://oauth2.googleapis.com/token");
});
console.log(`\n${n} testes passaram.`);
