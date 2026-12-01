// Presente de Natal: registro, validação, regras de segurança e dados mínimos.
// Tudo de mentira. Rodar: node servidor-pagamentos/testes-natal.mjs
import assert from "node:assert";
import servidor, { NATAL, gerarToken, validarMontagem, criarNatal, lerNatal, visaoPublica, abrirNatal, limparTexto } from "./worker.js";

const KV = new Map(); const TTL = new Map();
const PRESENTES = { get: async (k) => KV.get(k) ?? null, put: async (k, v, o) => { KV.set(k, v); TTL.set(k, o && o.expirationTtl); }, delete: async (k) => { KV.delete(k); TTL.delete(k); } };
const ENV = { PRESENTES };
const ctx = { waitUntil() {} };
const ver = async (t) => { const r = await servidor.fetch(new Request("https://w/natal/ver?t=" + t), ENV, ctx); return { s: r.status, d: await r.json() }; };
const base = { para: "mae", de_nome: "Ana", para_nome: "Lúcia", embrulho: "brilho", recado: "Te amo, mãe", qualidades: ["Força", "Sabedoria"], quando: "agora" };

// Token difícil de adivinhar: 12 letras, sem 0/O/1/I/L, todos diferentes
const ts = new Set(); for (let i = 0; i < 5000; i++) { const t = gerarToken(); assert.match(t, /^[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{12}$/); ts.add(t); }
assert.strictEqual(ts.size, 5000);

// Validação da montagem
assert.strictEqual(validarMontagem({ ...base, para: "tio" }).erro, "para_invalido");
assert.strictEqual(validarMontagem({ ...base, de_nome: "  " }).erro, "falta_seu_nome");
assert.strictEqual(validarMontagem({ ...base, para_nome: "" }).erro, "falta_nome_de_quem_recebe");
assert.strictEqual(validarMontagem({ ...base, qualidades: ["Força", "Sabedoria", "Alegria", "Paciência"] }).erro, "qualidades_demais");
const v = validarMontagem({ ...base, embrulho: "outro", recado: "", qualidades: ["Força", "Inventada", "Força"], quando: "qualquer" }).dados;
assert.strictEqual(v.embrulho, "classico");           // pular = clássico
assert.strictEqual(v.recado, NATAL.recadoPadrao);      // recado já escrito
assert.deepStrictEqual(v.qualidades, ["Força"]);       // só da lista, sem repetir
assert.strictEqual(v.quando, "agora");
assert.strictEqual(limparTexto("<b>Ana</b>\n  Maria", 40), "b Ana /b Maria"); // sem código escondido
assert.strictEqual(limparTexto("x".repeat(90), 40).length, 40);

// Registro criado: todos os campos pedidos, nada de telefone/e-mail/CPF, some em 3 dias se não pagar
const c = await criarNatal(ENV, base, { codigo: "K7HM-4QRT" }); assert.ok(c.ok);
const r = c.registro;
assert.deepStrictEqual(Object.keys(r).sort(), ["abre_em", "ativado_em", "codigo", "codigo_presente", "criado", "de_nome", "embrulho", "fim_premium", "para", "para_nome", "qualidades", "quando", "recado", "situacao", "token", "token_meu_mes"].sort());
assert.match(r.codigo_presente, /^7S-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}$/);
assert.notStrictEqual(r.token_meu_mes, r.token);
assert.strictEqual(c.links.quem_recebe, "https://7entidos.com.br/p/#" + r.token);
assert.strictEqual(c.links.meu_mes, "https://7entidos.com.br/presente/meu-mes/#" + r.token_meu_mes);
assert.strictEqual(KV.get("natalcodigo:" + r.codigo_presente), r.token);
assert.strictEqual(KV.get("natalmeumes:" + r.token_meu_mes), r.token);
assert.strictEqual(r.situacao, "aguardando");
assert.strictEqual(TTL.get("natal:" + r.token), 3 * 86400);
assert.ok(!/@|telefone|whats|cpf/i.test(KV.get("natal:" + r.token)));

// Segurança: não pago = não aparece; código errado = nada; não existe "listar"
assert.deepStrictEqual((await ver(r.token)).d, { ok: false, erro: "nao_disponivel" });
assert.strictEqual((await ver("AAAAAAAAAAAA")).s, 404);
assert.strictEqual((await ver("<script>")).s, 404);
assert.strictEqual((await servidor.fetch(new Request("https://w/natal/lista"), ENV, ctx)).status, 404);
assert.strictEqual((await servidor.fetch(new Request("https://w/natal/ver"), ENV, ctx)).status, 404);

// Pago, "agora": o link mostra só o nome de quem deu e o embrulho (o recado só ao abrir)
const pago = { ...r, situacao: "pago" }; KV.set("natal:" + r.token, JSON.stringify(pago));
const vis = (await ver(r.token.toLowerCase())).d;
assert.deepStrictEqual(vis, { ok: true, situacao: "fechado", de_nome: "Ana", embrulho: "brilho", pode_abrir: true, abre_em: "" });
assert.ok(!JSON.stringify(vis).includes("Te amo"));

// Abrir: devolve tudo UMA vez e apaga nomes, recado e qualidades; depois some em 90 dias
const a = await abrirNatal(ENV, r.token);
assert.deepStrictEqual(a.conteudo, { de_nome: "Ana", para_nome: "Lúcia", para: "mae", embrulho: "brilho", recado: "Te amo, mãe", qualidades: ["Força", "Sabedoria"] });
const depois = KV.get("natal:" + r.token);
assert.ok(!/Ana|Lúcia|Te amo|Força/.test(depois), "nomes e recado apagados");
assert.strictEqual(JSON.parse(depois).situacao, "aberto");
assert.strictEqual(TTL.get("natal:" + r.token), 90 * 86400);
assert.strictEqual((await abrirNatal(ENV, r.token)).erro, "ja_aberto");
assert.deepStrictEqual((await ver(r.token)).d, { ok: true, situacao: "aberto" });

// "No Natal": antes de 25/12 mostra contagem e não abre; no dia 25 abre
const n = (await criarNatal(ENV, { ...base, quando: "natal" }, { agora: Date.parse("2026-12-01T12:00:00-03:00") })).registro;
assert.strictEqual(n.abre_em, "2026-12-25T03:00:00.000Z");
assert.strictEqual((await criarNatal(ENV, { ...base, quando: "natal" }, { agora: Date.parse("2026-12-26T10:00:00Z") })).registro.abre_em, "2026-12-26T10:00:00.000Z");
KV.set("natal:" + n.token, JSON.stringify({ ...n, situacao: "enviado" }));
const antes = Date.parse("2026-12-24T23:59:00-03:00"), dia25 = Date.parse("2026-12-25T00:00:00-03:00");
assert.deepStrictEqual(visaoPublica(await lerNatal(ENV, n.token), antes), { ok: true, situacao: "fechado", de_nome: "Ana", embrulho: "brilho", pode_abrir: false, abre_em: "2026-12-25T03:00:00.000Z" });
assert.strictEqual((await abrirNatal(ENV, n.token, antes)).erro, "ainda_nao");
assert.ok(KV.get("natal:" + n.token).includes("Te amo"), "não apagou antes da hora");
assert.ok((await abrirNatal(ENV, n.token, dia25)).ok);

console.log("ok: Natal testado (registro, validação, link só com o código, nada antes de pagar, recado só ao abrir, apagar ao abrir, 25/12).");
