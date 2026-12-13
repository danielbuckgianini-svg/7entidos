#!/usr/bin/env node
/* 13/12 · TRAVA DA IA (pedido do Daniel): a IA só pode ser desligada com o consentimento do Daniel,
   e nenhuma versão nova da Fase 6 (nem outra mudança) vai ao ar sem a IA funcionando.
   Rode ANTES de toda subida ao main:   node ferramentas/checa-ia.js
   Com --no-ar ela também pergunta ao servidor da IA se ele responde (precisa de internet).
   Se falhar: NÃO SOBE. Desligar a IA de propósito só com o ok do Daniel gravado na Central;
   aí rode com  IA_DESLIGADA_COM_OK_DO_DANIEL="<link ou campo da Central>"  e cite isso no commit. */
const fs = require("fs"), path = require("path");
const raiz = path.join(__dirname, ".."), app = (f) => fs.readFileSync(path.join(raiz, "app", f), "utf8");
const erros = [], ok = (cond, msg) => { if (!cond) erros.push(msg); };
let ia = {}; try { ia = JSON.parse(app("ia.json")); } catch (e) { erros.push("app/ia.json não abre: " + e.message); }
const okDaniel = process.env.IA_DESLIGADA_COM_OK_DO_DANIEL || "";
ok(ia.ligada === true || okDaniel, 'app/ia.json: "ligada" não é true (a IA está desligada). Só o Daniel pode desligar.');
ok(Number(ia.maxPorPessoaDia) >= 1 || okDaniel, "app/ia.json: maxPorPessoaDia menor que 1 (na prática desliga a IA).");
const idx = app("index.html");
ok(/fase6-nova\.js/.test(idx), "index.html não carrega a Fase 6 nova (fase6-nova.js).");
ok(/fase7-entrega\.js/.test(idx), "index.html não carrega a Fase 7 (fase7-entrega.js).");
const f6 = app("fase6-nova.js");
ok(/workers\.dev\/f6"/.test(f6) && /fetch\(IA6N_URL/.test(f6), "fase6-nova.js não chama a IA (/f6).");
ok(/s\.reiAntes = reiAntes\(\); \}catch\(x\)\{\}\s*\n\s*grava\(s\);\s*\n\s*try\{ pedeIA6n\(s\);/.test(f6), "fase6-nova.js: o começo da Fase 6 não pede a IA (pedeIA6n).");
ok(/fraseIA\(/.test(f6) && /id="n6ia"/.test(f6), "fase6-nova.js: a porta da Fase 7 não mostra a frase da IA.");
const f7 = app("fase7-entrega.js");
ok(/workers\.dev\/f7"/.test(f7) && /fetch\(IA_URL/.test(f7), "fase7-entrega.js não chama a IA (/f7).");
async function noAr() {
  const r = await fetch("https://7entidos-ia-previa.buck-0ab.workers.dev/f6", { method: "POST", headers: { "Content-Type": "application/json", Origin: "https://7entidos.com.br" }, body: "{}" });
  const j = await r.json().catch(() => null);
  ok(r.status === 200 && j && j.status, "servidor da IA não respondeu (status " + r.status + ").");
}
(async () => {
  if (process.argv.includes("--no-ar")) { try { await noAr(); } catch (e) { erros.push("servidor da IA fora do ar: " + e.message); } }
  if (erros.length) { console.log("✗ TRAVA DA IA: NÃO SUBA.\n- " + erros.join("\n- ")); process.exit(1); }
  console.log("✓ IA ligada na Fase 6 e na Fase 7" + (okDaniel ? " (desligada com ok do Daniel: " + okDaniel + ")" : "") + ". Pode seguir para o teste do caminho inteiro.");
})();
