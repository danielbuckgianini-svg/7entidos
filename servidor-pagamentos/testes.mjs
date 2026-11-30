// Testes locais rápidos: node servidor-pagamentos/testes.mjs
import assert from "node:assert";
import { gerarCodigo, lerPreco } from "./worker.js";

const vistos = new Set();
for (let i = 0; i < 20000; i++) {
  const c = gerarCodigo();
  assert.match(c, /^[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}$/);
  assert.ok(!/[01OIL]/.test(c));
  vistos.add(c);
}
assert.strictEqual(vistos.size, 20000, "códigos repetidos");

assert.strictEqual(lerPreco("19,90"), 19.9);
assert.strictEqual(lerPreco("19.90"), 19.9);
assert.strictEqual(lerPreco("R$ 1,00"), 1);
assert.strictEqual(lerPreco("1.234,56"), 1234.56);
assert.strictEqual(lerPreco("10"), 10);
assert.strictEqual(lerPreco("0,50"), null);
assert.strictEqual(lerPreco(""), null);
assert.strictEqual(lerPreco(undefined), null);
assert.strictEqual(lerPreco("abc"), null);
console.log("ok: todos os testes passaram. Exemplo de código:", gerarCodigo());
