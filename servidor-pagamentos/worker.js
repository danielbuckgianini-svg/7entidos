// 7entidos-pagamentos: servidor de pagamento do Presente 7entidos.
// Pagamento único, SÓ Pix, mostrado direto na nossa página (QR Code + "Pix copia e cola").
// "Um presente para duas": cada compra paga gera 2 códigos de 1 mês de Premium cada
// (o principal e o "para passar adiante"). Cada código só pode ser usado uma vez.
// Usa o Checkout Transparente do Mercado Pago (Orders API). Sem login e sem conta no Mercado Pago.
//
// Configurações no painel do Cloudflare (Configurações > Variáveis e segredos):
//   PRECO_PRESENTE    (texto)       preço em reais, ex.: "19,90"
//   MP_ACCESS_TOKEN   (segredo)     Access Token do Mercado Pago
//   MP_WEBHOOK_SECRET (segredo)     "Assinatura secreta" dos Webhooks do Mercado Pago
//   PRESENTES         (ligação KV)  onde ficam só: código, status, valor, data, número do pedido no Mercado Pago
//                                   e, no código principal, qual é o código "para passar adiante" (par)
//   MP_MODO_TESTE     (texto, só no teste) "sim" = o Mercado Pago aprova o Pix de teste sozinho. APAGAR na produção.
//   CODIGO_REVISAO    (segredo)     código XXXX-XXXX só para a revisão do Google Play; funciona várias vezes
// Nenhuma chave fica escrita neste arquivo.

const ORIGENS_PERMITIDAS = ["https://7entidos.com.br", "https://www.7entidos.com.br"];

const PRODUTO = {
  titulo: "Presente 7entidos: 1 mês de Premium para duas",
  codigoInterno: "presente-premium-1-mes",
};

// O Mercado Pago exige um e-mail de comprador. Para não pedir dado pessoal, usamos o e-mail da empresa
// (decisão do Daniel, 30/11: opção A). Ele é diferente do e-mail da conta do Mercado Pago da DBGIANINI.
const EMAIL_COMPRADOR = "contato@bsgianini.com";

// Validade do Pix: 30 minutos (o Mercado Pago aceita de 30 minutos a 30 dias).
const VALIDADE_MINUTOS = 30;

// Código do presente: 8 letras/números, sem os confusos 0, O, 1, I, L. Ex.: K7HM-4QRT
const ALFABETO = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
const CODIGO_VALIDO = /^[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}$/;

export function gerarCodigo() {
  const letras = [];
  const sorteio = new Uint8Array(1);
  while (letras.length < 8) {
    crypto.getRandomValues(sorteio);
    // Descarta valores que deixariam o sorteio desigual (248 = 31 * 8).
    if (sorteio[0] < 248) letras.push(ALFABETO[sorteio[0] % ALFABETO.length]);
  }
  return letras.slice(0, 4).join("") + "-" + letras.slice(4).join("");
}

// Aceita "19,90", "19.90", "R$ 19,90" ou "1.234,56". Devolve número ou null.
export function lerPreco(texto) {
  if (texto == null) return null;
  let t = String(texto).replace(/R\$|\s/gi, "");
  if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return null;
  const valor = Math.round(Number(t) * 100) / 100;
  return valor >= 1 ? valor : null; // nunca menos de R$ 1,00
}

// 1234.5 -> "R$ 1.234,50"
export function precoEmTexto(valor) {
  const [inteiro, centavos] = valor.toFixed(2).split(".");
  return "R$ " + inteiro.replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "," + centavos;
}

function cabecalhosCors(origem) {
  const h = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", Vary: "Origin" };
  if (ORIGENS_PERMITIDAS.includes(origem)) {
    h["Access-Control-Allow-Origin"] = origem;
    h["Access-Control-Allow-Methods"] = "POST, GET, OPTIONS";
    h["Access-Control-Allow-Headers"] = "Content-Type";
    h["Access-Control-Max-Age"] = "86400";
  }
  return h;
}

function resposta(dados, status, origem) {
  return new Response(JSON.stringify(dados), { status, headers: cabecalhosCors(origem) });
}

// ---------- Armazenamento ----------
// No KV fica SÓ: código, status ("aguardando", "pago" ou "usado"), valor, data, "pedido" (o número do pedido no
// Mercado Pago, ex.: ORD01..., que não é dado pessoal e serve para conferir o pagamento) e, só no código
// principal, "par" (o código para passar adiante). Nada da pessoa.
// O código "para passar adiante" só é gravado quando o pagamento é aprovado. Ele fica com valor 0
// (o valor da venda fica só no principal, para a soma das vendas não contar em dobro).
const chaveKV = (codigo) => "presente:" + codigo;

async function lerPresente(env, codigo) {
  const t = await env.PRESENTES.get(chaveKV(codigo));
  return t ? JSON.parse(t) : null;
}
async function guardar(env, p) {
  const limpo = { codigo: p.codigo, status: p.status, valor: p.valor, data: p.data, pedido: p.pedido };
  if (p.par) limpo.par = p.par;
  await env.PRESENTES.put(chaveKV(p.codigo), JSON.stringify(limpo));
}

// ---------- 1. Criar o Pix ----------
export function montarPedido(codigo, preco, modoTeste) {
  const valor = preco.toFixed(2); // o Mercado Pago quer texto, ex.: "1.00"
  const payer = { email: EMAIL_COMPRADOR };
  // Só no teste: com o nome "APRO" o Mercado Pago aprova o Pix de teste sozinho (documentação oficial).
  if (modoTeste) payer.first_name = "APRO";
  return {
    type: "online",
    processing_mode: "automatic",
    external_reference: codigo,
    total_amount: valor,
    description: PRODUTO.titulo,
    items: [{ title: PRODUTO.titulo, unit_price: valor, quantity: 1, external_code: PRODUTO.codigoInterno }],
    payer,
    transactions: {
      payments: [{
        amount: valor,
        payment_method: { id: "pix", type: "bank_transfer" },
        expiration_time: `PT${VALIDADE_MINUTOS}M`,
      }],
    },
  };
}

async function criarPix(env, origem) {
  const preco = lerPreco(env.PRECO_PRESENTE);
  if (preco === null) return resposta({ ok: false, erro: "preco_nao_configurado" }, 503, origem);
  if (!env.MP_ACCESS_TOKEN) return resposta({ ok: false, erro: "chave_nao_configurada" }, 503, origem);
  if (!env.PRESENTES) return resposta({ ok: false, erro: "armazenamento_nao_configurado" }, 503, origem);

  // Dois códigos únicos: sorteia de novo se, por acaso, já existir ou se os dois saírem iguais.
  const sortear = async (evitar) => {
    let c = gerarCodigo();
    for (let i = 0; i < 5 && (c === evitar || ehCodigoRevisao(env, c) || (await env.PRESENTES.get(chaveKV(c)))); i++) c = gerarCodigo();
    return c;
  };
  const codigo = await sortear("");
  const par = await sortear(codigo);

  const criadoEm = Date.now();
  const r = await fetch("https://api.mercadopago.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.MP_ACCESS_TOKEN}`,
      "Content-Type": "application/json",
      "X-Idempotency-Key": crypto.randomUUID(),
    },
    body: JSON.stringify(montarPedido(codigo, preco, env.MP_MODO_TESTE === "sim")),
  });

  if (!r.ok) {
    // Registra só o erro do Mercado Pago (nunca a chave). Se ele recusar o e-mail, aparece aqui.
    const detalhe = await r.text().catch(() => "");
    console.log("mercadopago_erro", r.status, detalhe.slice(0, 800));
    return resposta({ ok: false, erro: "mercadopago_recusou" }, 502, origem);
  }

  const pedido = await r.json();
  const pag = (pedido.transactions && pedido.transactions.payments && pedido.transactions.payments[0]) || {};
  const pm = pag.payment_method || {};
  if (!pm.qr_code) {
    console.log("mercadopago_sem_qr", pedido.id, pedido.status, pedido.status_detail);
    return resposta({ ok: false, erro: "mercadopago_sem_qr" }, 502, origem);
  }

  await guardar(env, { codigo, status: "aguardando", valor: preco, data: new Date(criadoEm).toISOString(), pedido: pedido.id, par });
  return resposta({
    ok: true,
    codigo,
    valor: precoEmTexto(preco),
    pix_copia_e_cola: pm.qr_code,
    qr_code_imagem: pm.qr_code_base64 || "",
    expira_em: new Date(criadoEm + VALIDADE_MINUTOS * 60 * 1000).toISOString(),
    validade_minutos: VALIDADE_MINUTOS,
  }, 200, origem);
}

// ---------- 2. Confirmar o pagamento ----------
// Assinatura do aviso (x-signature = "ts=...,v1=..."), conforme a documentação oficial:
// texto = "id:{data.id};request-id:{x-request-id};ts:{ts};" e v1 = HMAC-SHA256(texto, assinatura secreta).
// Quando o data.id tem letras e números (ex.: ORD01...), ele entra em letras minúsculas.
export async function assinaturaValida(segredo, cabecalhoAssinatura, idPedido, dataId) {
  if (!segredo || !cabecalhoAssinatura || !idPedido || !dataId) return false;
  const partes = {};
  for (const p of String(cabecalhoAssinatura).split(",")) {
    const [k, ...v] = p.split("=");
    if (k && v.length) partes[k.trim()] = v.join("=").trim();
  }
  if (!partes.ts || !partes.v1) return false;
  const id = /^[a-z0-9]+$/i.test(dataId) ? String(dataId).toLowerCase() : String(dataId);
  const texto = `id:${id};request-id:${idPedido};ts:${partes.ts};`;
  const enc = new TextEncoder();
  const chave = await crypto.subtle.importKey("raw", enc.encode(segredo), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const bytes = new Uint8Array(await crypto.subtle.sign("HMAC", chave, enc.encode(texto)));
  const esperado = [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
  const recebido = partes.v1.toLowerCase();
  if (esperado.length !== recebido.length) return false;
  let dif = 0;
  for (let i = 0; i < esperado.length; i++) dif |= esperado.charCodeAt(i) ^ recebido.charCodeAt(i);
  return dif === 0;
}

// Nunca confia só no aviso: pergunta ao Mercado Pago e só marca "pago" se o pedido estiver
// "processed / accredited" (pago e creditado), com o nosso código, o mesmo pedido e o valor completo.
export async function confirmarPedido(env, pedido) {
  if (!pedido || pedido.status !== "processed" || pedido.status_detail !== "accredited") return false;
  const codigo = String(pedido.external_reference || "");
  if (!CODIGO_VALIDO.test(codigo)) return false;
  const p = await lerPresente(env, codigo);
  if (!p) return false;
  if (p.pedido && pedido.id !== p.pedido) { console.log("pedido_diferente", codigo); return false; }
  if (p.status === "pago" || p.status === "usado") { await garantirPar(env, p); return true; }
  const pago = Number(pedido.total_paid_amount != null ? pedido.total_paid_amount : pedido.total_amount);
  if (!(pago + 0.001 >= Number(p.valor))) { console.log("pagamento_valor_diferente", codigo); return false; }
  const agora = new Date().toISOString();
  await garantirPar(env, { ...p, data: agora }); // primeiro o "para passar adiante", depois o principal
  await guardar(env, { ...p, status: "pago", data: agora });
  console.log("presente_pago", codigo);
  return true;
}

// Grava o código "para passar adiante" como pago (só se ainda não existir; nunca desfaz um "usado").
async function garantirPar(env, p) {
  if (!p.par || !CODIGO_VALIDO.test(p.par)) return;
  if (await lerPresente(env, p.par)) return;
  await guardar(env, { codigo: p.par, status: "pago", valor: 0, data: p.data, pedido: p.pedido });
}

async function consultarPedido(env, id) {
  const r = await fetch(`https://api.mercadopago.com/v1/orders/${encodeURIComponent(id)}`, {
    headers: { Authorization: `Bearer ${env.MP_ACCESS_TOKEN}` },
  });
  if (!r.ok) { console.log("consulta_pedido_erro", r.status); return null; }
  return r.json();
}

// Aviso do Mercado Pago (Webhook, evento "Order (Mercado Pago)").
async function receberAviso(request, env, ctx) {
  const url = new URL(request.url);
  let corpo = {};
  try { corpo = await request.json(); } catch (e) { /* aviso sem corpo */ }
  const dataId = url.searchParams.get("data.id") || (corpo && corpo.data && corpo.data.id);
  const tipo = url.searchParams.get("type") || (corpo && corpo.type);
  const ok = await assinaturaValida(env.MP_WEBHOOK_SECRET, request.headers.get("x-signature"),
    request.headers.get("x-request-id"), dataId && String(dataId));
  if (!ok) return new Response("assinatura invalida", { status: 401 });
  // Responde 200 na hora e confere o pedido logo depois (o Mercado Pago repete o aviso se demorar).
  if (tipo === "order" && dataId && /^[A-Za-z0-9]+$/.test(String(dataId))) {
    ctx.waitUntil((async () => {
      try { await confirmarPedido(env, await consultarPedido(env, dataId)); }
      catch (e) { console.log("aviso_erro", String(e && e.message)); }
    })());
  }
  return new Response("ok", { status: 200 });
}

// ---------- 3. "Esse presente já foi pago?" ----------
// Se o aviso ainda não chegou, pergunta direto ao Mercado Pago.
async function statusPresente(env, codigo, origem) {
  if (!CODIGO_VALIDO.test(codigo)) return resposta({ ok: false, erro: "codigo_invalido" }, 400, origem);
  if (!env.PRESENTES) return resposta({ ok: false, erro: "armazenamento_nao_configurado" }, 503, origem);
  let p = await lerPresente(env, codigo);
  if (!p) return resposta({ ok: false, erro: "nao_encontrado" }, 404, origem);
  if (p.status === "aguardando" && p.pedido && env.MP_ACCESS_TOKEN) {
    try {
      if (await confirmarPedido(env, await consultarPedido(env, p.pedido))) p = (await lerPresente(env, codigo)) || p;
    } catch (e) { console.log("busca_erro", String(e && e.message)); }
  }
  const pago = p.status === "pago" || p.status === "usado";
  const dados = { ok: true, codigo, pago, usado: p.status === "usado" };
  if (pago && p.par) dados.codigo_adiante = p.par; // só o principal tem par, e só aparece depois de pago
  return resposta(dados, 200, origem);
}

// ---------- Código de revisão do Google Play ----------
// Um código só para a equipe do Google revisar o app (Play Console > Acesso ao app).
// Fica SÓ como segredo no Cloudflare (CODIGO_REVISAO), nunca aqui, porque este repositório é público.
// Funciona quantas vezes for usado: não é gravado no armazenamento, não vira "usado" e não guarda nada de quem usou.
export function ehCodigoRevisao(env, codigo) {
  const rev = String((env && env.CODIGO_REVISAO) || "").trim().toUpperCase();
  return CODIGO_VALIDO.test(rev) && codigo === rev;
}

// ---------- 4. Usar o código (uma vez só) ----------
// Para o app chamar quando a pessoa digitar o código. Pago -> vira "usado". Usado -> recusa.
async function usarPresente(env, codigo, origem) {
  if (!CODIGO_VALIDO.test(codigo)) return resposta({ ok: false, erro: "codigo_invalido" }, 400, origem);
  if (ehCodigoRevisao(env, codigo)) {
    console.log("codigo_revisao_usado"); // sem o código e sem nada de quem usou
    return resposta({ ok: true, codigo, meses: 1 }, 200, origem);
  }
  if (!env.PRESENTES) return resposta({ ok: false, erro: "armazenamento_nao_configurado" }, 503, origem);
  const p = await lerPresente(env, codigo);
  if (!p) return resposta({ ok: false, erro: "nao_encontrado" }, 404, origem);
  if (p.status === "usado") return resposta({ ok: false, erro: "ja_usado" }, 409, origem);
  if (p.status !== "pago") return resposta({ ok: false, erro: "nao_pago" }, 402, origem);
  await guardar(env, { ...p, status: "usado" });
  console.log("presente_usado", codigo);
  return resposta({ ok: true, codigo, meses: 1 }, 200, origem);
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const origem = request.headers.get("Origin") || "";

    if (request.method === "OPTIONS") {
      const ok = ORIGENS_PERMITIDAS.includes(origem);
      return new Response(null, { status: ok ? 204 : 403, headers: cabecalhosCors(origem) });
    }

    if (url.pathname === "/" && request.method === "GET") {
      return resposta({ ok: true, servico: "7entidos-pagamentos" }, 200, origem);
    }

    // Preço atual (vem do PRECO_PRESENTE), para a página mostrar antes do botão.
    if (url.pathname === "/presente/preco" && request.method === "GET") {
      const valor = lerPreco(env.PRECO_PRESENTE);
      if (valor === null) return resposta({ ok: false, erro: "preco_nao_configurado" }, 503, origem);
      return resposta({ ok: true, valor, texto: precoEmTexto(valor) }, 200, origem);
    }

    // Criar o Pix (só pedidos vindos do nosso site).
    if (url.pathname === "/presente/criar") {
      if (request.method !== "POST") return resposta({ ok: false, erro: "metodo" }, 405, origem);
      if (!ORIGENS_PERMITIDAS.includes(origem)) {
        return resposta({ ok: false, erro: "origem_nao_permitida" }, 403, origem);
      }
      try {
        return await criarPix(env, origem);
      } catch (e) {
        console.log("erro_interno", String(e && e.message));
        return resposta({ ok: false, erro: "erro_interno" }, 500, origem);
      }
    }

    if (url.pathname === "/presente/aviso" && request.method === "POST") {
      return receberAviso(request, env, ctx);
    }

    if (url.pathname === "/presente/status" && request.method === "GET") {
      try {
        return await statusPresente(env, (url.searchParams.get("codigo") || "").toUpperCase(), origem);
      } catch (e) {
        console.log("erro_interno", String(e && e.message));
        return resposta({ ok: false, erro: "erro_interno" }, 500, origem);
      }
    }

    // Usar um código (só pedidos vindos do nosso site).
    if (url.pathname === "/presente/usar") {
      if (request.method !== "POST") return resposta({ ok: false, erro: "metodo" }, 405, origem);
      if (!ORIGENS_PERMITIDAS.includes(origem)) {
        return resposta({ ok: false, erro: "origem_nao_permitida" }, 403, origem);
      }
      let corpo = {};
      try { corpo = await request.json(); } catch (e) { /* sem corpo */ }
      try {
        return await usarPresente(env, String((corpo && corpo.codigo) || "").toUpperCase(), origem);
      } catch (e) {
        console.log("erro_interno", String(e && e.message));
        return resposta({ ok: false, erro: "erro_interno" }, 500, origem);
      }
    }

    return resposta({ ok: false, erro: "nao_encontrado" }, 404, origem);
  },
};
