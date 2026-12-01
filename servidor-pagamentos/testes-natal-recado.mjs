// Presente de Natal: recado em áudio (R2), 30 dias, só depois de aberto, um por presente, autorização desmarcada.
// Tudo de mentira. Rodar: node servidor-pagamentos/testes-natal-recado.mjs
import assert from "node:assert";
import servidor, { criarNatal, guardarRecadoAudio, lerRecadoAudio, RECADO } from "./worker.js";

const KV = new Map();
const PRESENTES = { get: async (k) => KV.get(k) ?? null, put: async (k, v) => { KV.set(k, v); }, delete: async (k) => { KV.delete(k); } };
const R2 = new Map();
const RECADOS = {
  put: async (k, v, o) => { R2.set(k, { corpo: new Uint8Array(v), o }); },
  get: async (k) => (R2.has(k) ? { body: R2.get(k).corpo } : null),
};
const ENV = { PRESENTES, RECADOS };
const ctx = { waitUntil() {} };
const natal = (t) => JSON.parse(KV.get("natal:" + t));
const base = { para: "mae", de_nome: "Ana", para_nome: "Lúcia", embrulho: "brilho", recado: "", qualidades: ["Força"], quando: "agora" };
const audio = (n = 4000) => new Uint8Array(n).fill(7).buffer;

const r = (await criarNatal(ENV, base, { codigo: "K7HM-4QRT" })).registro;

// Antes de abrir: não aceita recado
assert.strictEqual((await guardarRecadoAudio(ENV, r.token, audio(), "audio/webm", false)).dados.erro, "nao_disponivel");

// Aberto: aceita; tipo e tamanho conferidos
KV.set("natal:" + r.token, JSON.stringify({ ...natal(r.token), situacao: "ativado", de_nome: undefined, para_nome: undefined }));
assert.strictEqual((await guardarRecadoAudio(ENV, r.token, audio(), "text/html", false)).dados.erro, "tipo_invalido");
assert.strictEqual((await guardarRecadoAudio(ENV, r.token, audio(100), "audio/webm", false)).dados.erro, "audio_vazio");
assert.strictEqual((await guardarRecadoAudio(ENV, r.token, audio(RECADO.maxBytes + 1), "audio/webm", false)).dados.erro, "audio_grande");

const agora = Date.parse("2026-12-25T10:00:00Z");
const g = await guardarRecadoAudio(ENV, r.token, audio(), "audio/webm;codecs=opus", false, agora);
assert.strictEqual(g.status, 200);
assert.match(g.dados.token_recado, /^[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{12}$/);
assert.strictEqual(g.dados.apaga_em, "2027-01-24T10:00:00.000Z", "apaga 30 dias depois de gravado");
const chave = natal(r.token).recado_audio.chave;
assert.ok(chave.startsWith("recado/privado/"), "sem autorização: pasta privado");
assert.strictEqual(R2.get(chave).o.customMetadata.autorizo, "nao");
assert.strictEqual(R2.get(chave).o.httpMetadata.contentType, "audio/webm");

// Um recado por presente
assert.strictEqual((await guardarRecadoAudio(ENV, r.token, audio(), "audio/webm", false)).dados.erro, "ja_enviado");

// Quem deu ouve pelo link do recado; código errado não acha nada
assert.ok((await lerRecadoAudio(ENV, g.dados.token_recado, agora + 86400000)).ok);
assert.strictEqual((await lerRecadoAudio(ENV, "AAAAAAAAAAAA", agora)).erro, "nao_encontrado");
assert.strictEqual((await lerRecadoAudio(ENV, "<script>", agora)).erro, "nao_encontrado");
// Depois de 30 dias: apagado (mesmo que o arquivo ainda exista)
assert.strictEqual((await lerRecadoAudio(ENV, g.dados.token_recado, agora + 30 * 86400000)).erro, "apagado");

// Pela internet: info, ouvir, baixar
const pedir = (q) => servidor.fetch(new Request("https://w/natal/recado-audio?" + q), { ...ENV }, ctx);
const info = await (await pedir("r=" + g.dados.token_recado.toLowerCase())).json();
assert.ok(info.ok && info.apaga_em && !("chave" in info), "a página não vê onde o arquivo fica");
const ouvir = await pedir("r=" + g.dados.token_recado + "&ouvir=1");
assert.strictEqual(ouvir.headers.get("Content-Type"), "audio/webm");
assert.strictEqual(ouvir.headers.get("Content-Disposition"), null);
const baixar = await pedir("r=" + g.dados.token_recado + "&baixar=1");
assert.match(baixar.headers.get("Content-Disposition"), /attachment; filename="recado-7entidos\.webm"/);
assert.strictEqual((await baixar.arrayBuffer()).byteLength, 4000);
assert.strictEqual((await pedir("r=AAAAAAAAAAAA")).status, 404);

// Envio pela internet: só do nosso site; autorizado vai para a pasta "redes"
const r2 = (await criarNatal(ENV, base, { codigo: "AAAA-2222" })).registro;
KV.set("natal:" + r2.token, JSON.stringify({ ...natal(r2.token), situacao: "aberto" }));
const enviar = (origem, q) => servidor.fetch(new Request("https://w/natal/recado-audio?" + q, { method: "POST", headers: { Origin: origem, "Content-Type": "audio/mp4" }, body: audio(5000) }), ENV, ctx);
assert.strictEqual((await enviar("https://exemplo.com", "t=" + r2.token + "&autorizo=1")).status, 403);
const e2 = await enviar("https://7entidos.com.br", "t=" + r2.token + "&autorizo=1");
assert.strictEqual(e2.status, 200);
assert.ok(natal(r2.token).recado_audio.chave.startsWith("recado/redes/") && natal(r2.token).recado_audio.chave.endsWith(".m4a"));
// Caixinha desmarcada (sem autorizo=1) = privado
const r3 = (await criarNatal(ENV, base, { codigo: "BBBB-3333" })).registro;
KV.set("natal:" + r3.token, JSON.stringify({ ...natal(r3.token), situacao: "aberto" }));
await enviar("https://7entidos.com.br", "t=" + r3.token);
assert.ok(natal(r3.token).recado_audio.chave.startsWith("recado/privado/"));

// Sem nomes, telefone ou e-mail no que fica guardado sobre o recado
for (const [, v] of R2) assert.ok(!/Ana|Lúcia|@/.test(JSON.stringify(v.o)));

console.log("ok: recado em áudio testado (só depois de aberto, só do site, tipo e tamanho, 1 por presente, 30 dias, ouvir e baixar, autorização separada).");
