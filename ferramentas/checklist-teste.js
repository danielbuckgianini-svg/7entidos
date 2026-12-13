#!/usr/bin/env node
/* =====================================================================
   7entidos · CHECKLIST ANTES DE QUALQUER TESTE DO APP (Sala 33 B, 13/12, pedido do Daniel)
   Roda 5 conferências. Só diz "TESTE LIBERADO" se as 5 passarem; se uma falhar, diz qual e por quê,
   e sai com código 1 (o teste não começa).

   Uso (de dentro do repositório):
     node ferramentas/checklist-teste.js --fase=6 --central=pendencias.json [--congelado=<commit>] [--chamar-ia] [--rodadas=10]

     --fase=N        fase que vai ser testada (1 a 7) ou "todas"
     --central=ARQ   cópia das pendências da Central (um JSON por linha, como o db_get/db_list com "as_file" devolve,
                     ou uma lista JSON). Sem ela a conferência 4 FALHA (não dá para saber se há correção aberta).
     --congelado=X   commit congelado (padrão: o main do GitHub, origin/main)
     --chamar-ia     faz 1 chamada de verdade à IA da F6 e 1 à da F7 (CUSTA alguns centavos e conta 1 no limite do dia).
                     Sem esta opção, a conferência 1 FALHA como "não conferida" — gasto só com o ok do Daniel.
     --rodadas=N     quantas jogadas o teste vai fazer (para conferir a folga do limite por celular; padrão 10)
     --site=URL      padrão https://7entidos.com.br

   Não grava nada no app, não paga nada e não mexe em nenhum arquivo do app.
   ===================================================================== */
const { execSync } = require("child_process");
const fs = require("fs");

const arg = (k, d) => { const a = process.argv.find((x) => x === "--" + k || x.startsWith("--" + k + "=")); if (!a) return d; return a.includes("=") ? a.split("=").slice(1).join("=") : true; };
const SITE = String(arg("site", "https://7entidos.com.br")).replace(/\/$/, "");
const FASE = String(arg("fase", "todas"));
const CHAMAR_IA = !!arg("chamar-ia", false);
const RODADAS = Number(arg("rodadas", 10)) || 10;
const IA = "https://7entidos-ia-previa.buck-0ab.workers.dev";
const ORIGEM = "https://7entidos.com.br";

const res = [];
const ok = (n, nome, det) => res.push({ n, nome, ok: true, det });
const falha = (n, nome, det) => res.push({ n, nome, ok: false, det });
const pega = async (u) => { const r = await fetch(u + (u.includes("?") ? "&" : "?") + "x=" + Date.now(), { cache: "no-store" }); if (!r.ok) throw new Error(u + " → " + r.status); return Buffer.from(await r.arrayBuffer()); };
const git = (c) => execSync("git " + c, { encoding: "buffer", maxBuffer: 64 << 20, stdio: ["ignore", "pipe", "ignore"] });

/* ---------- 1 · a IA responde na F6 e na F7 com texto gerado ---------- */
async function c1() {
  const N = "A IA responde na Fase 6 e na Fase 7 (texto gerado, não frase pronta)";
  const prob = [];
  /* a F6 que está no ar chama a IA? (desde 12/12 21h10 a F6 é a nova: fase6-nova.js) */
  try {
    const f6 = (await pega(SITE + "/app/fase6-nova.js")).toString();
    if (!/workers\.dev\/f6|IA6_URL|pedeIA6/.test(f6)) prob.push("a Fase 6 no ar (fase6-nova.js) não chama a IA em nenhum ponto: o que aparece na F6 é sempre conteúdo pronto");
  } catch (e) { prob.push("não consegui ler a Fase 6 no ar: " + e.message); }
  if (!CHAMAR_IA) { prob.push("chamada de verdade à IA não feita (custa centavos; rode com --chamar-ia depois do ok do Daniel)"); return falha(1, N, prob.join(" · ")); }
  const post = async (rota, corpo) => { const t0 = Date.now(); const r = await fetch(IA + rota, { method: "POST", headers: { "Content-Type": "application/json", Origin: ORIGEM }, body: JSON.stringify(corpo) }); const j = await r.json().catch(() => ({})); return { j, ms: Date.now() - t0 }; };
  try {
    const { j, ms } = await post("/f7", { quantas: 1, cidade: "Santos, SP", fortes: ["mar", "silêncio"], jeito: "calma", rotina: ["café da manhã"] });
    const txt = j && j.status === "ok" && (j.surpresas || []).map((s) => s && (s.texto || s)).filter(Boolean);
    if (txt && txt.length) global.__ia7 = { ok: true, ms }; else prob.push("F7: a IA não gerou texto (" + ((j && j.motivo) || (j && j.status) || "sem resposta") + ")");
    global.__motivo7 = j && j.motivo;
  } catch (e) { prob.push("F7: " + e.message); }
  try {
    const { j } = await post("/f6", { suco: { fortes: ["mar", "silêncio"] }, candidatas: [{ pecas: ["mar", "silêncio"], ja_sabe: [] }, { pecas: ["gente querida", "música"], ja_sabe: [] }] });
    if (!(j && j.status === "ok" && (j.pontes || []).length)) prob.push("F6: o servidor não gerou texto (" + ((j && j.motivo) || (j && j.status) || "sem resposta") + ")");
    global.__motivo6 = j && j.motivo;
  } catch (e) { prob.push("F6: " + e.message); }
  return prob.length ? falha(1, N, prob.join(" · ")) : ok(1, N, "F6 e F7 com texto da IA");
}

/* ---------- 2 · limites com folga ---------- */
async function c2() {
  const N = "Os limites de uso têm folga para o teste";
  const prob = [];
  try {
    const ia = JSON.parse((await pega(SITE + "/app/ia.json")).toString());
    if (ia.ligada !== true) prob.push("a IA está DESLIGADA no app (ia.json: ligada = " + ia.ligada + ")");
    if (!(Number(ia.maxPorPessoaDia) >= RODADAS)) prob.push("limite por celular " + ia.maxPorPessoaDia + " por dia, menor que as " + RODADAS + " jogadas do teste");
  } catch (e) { prob.push("não consegui ler o ia.json no ar: " + e.message); }
  const m = [global.__motivo6, global.__motivo7].filter((x) => x && /limite/.test(x));
  if (m.length) prob.push("o servidor da IA respondeu '" + m[0] + "' (sem folga hoje)");
  else if (!CHAMAR_IA) prob.push("limite do servidor (60 por dia por internet + teto do mês) não conferido: só dá para ver chamando a IA (--chamar-ia) ou no painel da Cloudflare");
  return prob.length ? falha(2, N, prob.join(" · ")) : ok(2, N, "ia.json ligada, folga por celular; servidor respondeu sem limite");
}

/* ---------- 3 · a versão no ar é a congelada ---------- */
async function c3() {
  const N = "A versão no ar é a versão congelada";
  let alvo = arg("congelado", null);
  try { if (!alvo) { try { git("fetch -q origin main"); } catch (e) {} alvo = "origin/main"; } git("rev-parse --verify " + alvo + "^{commit}"); }
  catch (e) { return falha(3, N, "commit congelado '" + alvo + "' não existe no repositório"); }
  const sha = git("rev-parse --short " + alvo).toString().trim();
  let html; try { html = (await pega(SITE + "/app/index.html")).toString(); } catch (e) { return falha(3, N, e.message); }
  const arqs = new Set(["index.html", "ia.json"]);
  for (const m of html.matchAll(/["'(]([a-z0-9\-]+\.(?:js|css))\?v=\d+/gi)) arqs.add(m[1]);
  for (const m of html.matchAll(/src="([a-z0-9\-]+\.js)"/gi)) arqs.add(m[1]);
  const dif = [];
  for (const f of arqs) {
    let local; try { local = git("show " + alvo + ":app/" + f); } catch (e) { continue; }   /* arquivo de fora do app/ (ex.: /js/...) */
    try { const noAr = await pega(SITE + "/app/" + f); if (Buffer.compare(local, noAr) !== 0) dif.push(f); } catch (e) { dif.push(f + " (não abriu)"); }
  }
  return dif.length ? falha(3, N, "diferente do congelado " + sha + ": " + dif.join(", ")) : ok(3, N, arqs.size + " arquivos iguais ao congelado " + sha);
}

/* ---------- 4 · nenhuma correção aberta na Central para a fase ---------- */
function c4() {
  const N = "Nenhuma correção aberta na Central para a fase " + FASE;
  const arq = arg("central", null);
  if (!arq || arq === true || !fs.existsSync(arq)) return falha(4, N, "sem a cópia da Central (--central=arquivo): não dá para saber se há correção aberta");
  const txt = fs.readFileSync(arq, "utf8"); let docs = [];
  try { const j = JSON.parse(txt); docs = Array.isArray(j) ? j : [j]; }
  catch (e) { txt.split("\n").forEach((l) => { const i = l.indexOf("{"); if (i < 0) return; try { docs.push(JSON.parse(l.slice(i))); } catch (x) {} }); }
  const fases = FASE === "todas" ? [1, 2, 3, 4, 5, 6, 7] : [Number(FASE)];
  const reF = new RegExp("\\b(?:F|Fase\\s*)(" + fases.join("|") + ")\\b", "i");
  const abertas = [];
  docs.forEach((d) => {
    const id = d.id || d.path || "?", data = d.data || d;
    if (data.feito === true) return;
    const chaves = Object.keys(data);
    /* números de erro que já têm registro de pronto/no ar/corrigido */
    const fechados = new Set(); chaves.forEach((k) => { if (/(corrigido|pronto|noAr|_ok\b|ok$|resolvido|subiu|fechado)/i.test(k)) { const m = k.match(/erro(\d+)/i); if (m) fechados.add(m[1]); String(data[k]).replace(/ERRO\s*(\d+)/gi, (_, n) => fechados.add(n)); } });
    chaves.forEach((k) => {
      if (!/^(erro\d+|ERRO|CORRIGIR|URGENTE|corrigir)/.test(k)) return;
      const m = k.match(/erro(\d+)/i); if (m && fechados.has(m[1])) return;
      const v = typeof data[k] === "string" ? data[k] : JSON.stringify(data[k]);
      if (reF.test(v) || reF.test(k)) abertas.push(id + " › " + k);
    });
  });
  return abertas.length ? falha(4, N, abertas.length + " em aberto: " + abertas.slice(0, 8).join(" · ") + (abertas.length > 8 ? " …" : "")) : ok(4, N, docs.length + " pendências lidas, nada aberto");
}

/* ---------- 5 · o código de teste passa a Recarga sem pagar ---------- */
async function c5() {
  const N = "O código de teste (?previa&recarga-teste) passa a Recarga sem pagar";
  let chromium; try { ({ chromium } = require("playwright")); } catch (e) { return falha(5, N, "sem o Playwright neste computador"); }
  const b = await chromium.launch(); const prob = [];
  try {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage();
    const pagou = []; p.on("request", (r) => { if (/pagamentos|pix|mercadopago|checkout|billing/i.test(r.url())) pagou.push(r.url()); });
    const erros = []; p.on("pageerror", (e) => erros.push(e.message));
    await p.addInitScript(() => { if (!sessionStorage.getItem("ck")) { sessionStorage.setItem("ck", "1"); const t = Date.now(); localStorage.setItem("7e_liberacao", JSON.stringify({ v: 1, fim: { 1: t, 2: t } })); } });
    await p.goto(SITE + "/app/?previa&recarga-teste", { waitUntil: "load" }); await p.waitForTimeout(4000);
    const r = await p.evaluate(() => { const L = window.LIB; if (!L) return { erro: "LIB não carregou" };
      return { jornada: !!(L.jornada && L.jornada()), f3: L.info(3).aberta, plano3: L.precisaPlano(3), f7: L.info(7).aberta, plano7: L.precisaPlano(7) }; });
    if (r.erro) prob.push(r.erro);
    else { if (!r.jornada) prob.push("o código de teste não ligou (jornada desligada)"); if (!r.f3 || r.plano3) prob.push("a Fase 3 ainda pede a Recarga"); if (r.plano7) prob.push("a Fase 7 ainda pede a Recarga"); }
    if (pagou.length) prob.push("o app chamou o servidor de pagamento: " + pagou[0]);
    if (erros.length) prob.push("erro na página: " + erros[0]);
  } catch (e) { prob.push(e.message); } finally { await b.close(); }
  return prob.length ? falha(5, N, prob.join(" · ")) : ok(5, N, "F3 a F7 abertas sem Recarga, nenhuma chamada de pagamento");
}

(async () => {
  console.log("7entidos · checklist antes do teste · fase " + FASE + " · " + new Date().toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" }) + " (Brasília)\n");
  await c1(); await c2(); await c3(); c4(); await c5();
  res.sort((a, b) => a.n - b.n).forEach((r) => console.log((r.ok ? "✅" : "❌") + " " + r.n + ") " + r.nome + "\n     " + r.det));
  const f = res.filter((r) => !r.ok);
  console.log("\n" + (f.length ? "❌ TESTE NÃO COMEÇA: falhou " + f.map((r) => r.n).join(", ") + "." : "✅ TESTE LIBERADO: as 5 conferências passaram."));
  process.exit(f.length ? 1 : 0);
})();
