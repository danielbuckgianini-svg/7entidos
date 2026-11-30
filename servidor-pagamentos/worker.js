// 7entidos-pagamentos: servidor de pagamento do Presente 7entidos.
// Cobrança única, só Pix, pelo Checkout Pro do Mercado Pago.
//
// Configurações no painel do Cloudflare (Settings > Variables and Secrets):
//   PRECO_PRESENTE   (texto)   preço em reais, ex.: "19,90"
//   MP_ACCESS_TOKEN  (segredo) Access Token do Mercado Pago
//   MP_WEBHOOK_SECRET (segredo) "Assinatura secreta" dos Webhooks do Mercado Pago
//   PRESENTES        (ligação KV) onde ficam só: código, status, valor e data
// Nenhuma chave fica escrita neste arquivo.

const SITE = "https://7entidos.com.br";
const ORIGENS_PERMITIDAS = ["https://7entidos.com.br", "https://www.7entidos.com.br"];

const PRODUTO = {
  id: "presente-premium-1-mes",
  titulo: "Presente 7entidos: 1 mês de Premium",
  descricao: "Presente digital. Pagamento único. Não renova sozinho.",
};

// Páginas de volta (criadas no Bloco 4).
const VOLTA = {
  success: `${SITE}/previa-presente/volta/?resultado=aprovado`,
  pending: `${SITE}/previa-presente/volta/?resultado=pendente`,
  failure: `${SITE}/previa-presente/volta/?resultado=recusado`,
};

// Tudo que não é Pix fica de fora (cartões, boleto, lotérica, crédito do MP).
// ATENÇÃO (documentação oficial, "Excluir meios de pagamento"): "O meio de pagamento Dinheiro em conta
// não pode ser excluído." Por isso o saldo do Mercado Pago pode aparecer para quem entra com conta.
// Para diminuir isso, o Pix vem marcado como a opção sugerida (default_payment_method_id).
const TIPOS_EXCLUIDOS = ["credit_card", "debit_card", "prepaid_card", "ticket", "atm", "digital_currency"];

// Código do presente: 8 letras/números, sem os confusos 0, O, 1, I, L. Ex.: K7HM-4QRT
const ALFABETO = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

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

async function criarPagamento(env, origem) {
  const preco = lerPreco(env.PRECO_PRESENTE);
  if (preco === null) {
    return resposta({ ok: false, erro: "preco_nao_configurado" }, 503, origem);
  }
  if (!env.MP_ACCESS_TOKEN) {
    return resposta({ ok: false, erro: "chave_nao_configurada" }, 503, origem);
  }
  if (!env.PRESENTES) {
    return resposta({ ok: false, erro: "armazenamento_nao_configurado" }, 503, origem);
  }

  // Código único: sorteia de novo se, por acaso, já existir.
  let codigo = gerarCodigo();
  for (let i = 0; i < 5 && (await env.PRESENTES.get(chaveKV(codigo))); i++) codigo = gerarCodigo();
  const pedido = {
    items: [{
      id: PRODUTO.id,
      title: PRODUTO.titulo,
      description: PRODUTO.descricao,
      category_id: "services",
      quantity: 1,
      currency_id: "BRL",
      unit_price: preco,
    }],
    payment_methods: {
      excluded_payment_types: TIPOS_EXCLUIDOS.map((id) => ({ id })),
      default_payment_method_id: "pix",
      installments: 1,
    },
    back_urls: VOLTA,
    auto_return: "approved",
    external_reference: codigo,
    statement_descriptor: "7ENTIDOS",
  };

  const r = await fetch("https://api.mercadopago.com/checkout/preferences", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.MP_ACCESS_TOKEN}`,
      "Content-Type": "application/json",
      "X-Idempotency-Key": crypto.randomUUID(),
    },
    body: JSON.stringify(pedido),
  });

  if (!r.ok) {
    // Registra só o código de erro do Mercado Pago (nunca a chave).
    const detalhe = await r.text().catch(() => "");
    console.log("mercadopago_erro", r.status, detalhe.slice(0, 500));
    return resposta({ ok: false, erro: "mercadopago_recusou" }, 502, origem);
  }

  const pref = await r.json();
  await guardar(env, { codigo, status: "aguardando", valor: preco, data: new Date().toISOString() });
  return resposta({ ok: true, codigo, link: pref.init_point }, 200, origem);
}

// ---------- Bloco 3: guardar e confirmar ----------
// No armazenamento (KV) fica SÓ: código, status ("aguardando" ou "pago"), valor e data. Nenhum dado pessoal.
const CODIGO_VALIDO = /^[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}$/;
const chaveKV = (codigo) => "presente:" + codigo;

async function lerPresente(env, codigo) {
  const t = await env.PRESENTES.get(chaveKV(codigo));
  return t ? JSON.parse(t) : null;
}
async function guardar(env, p) {
  const limpo = { codigo: p.codigo, status: p.status, valor: p.valor, data: p.data };
  await env.PRESENTES.put(chaveKV(p.codigo), JSON.stringify(limpo));
}

// Assinatura do aviso (x-signature = "ts=...,v1=..."), conforme a documentação oficial:
// texto = "id:{data.id};request-id:{x-request-id};ts:{ts};" e v1 = HMAC-SHA256(texto, assinatura secreta).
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

// Nunca confia só no aviso: pergunta ao Mercado Pago e só marca "pago" se estiver aprovado,
// com o código certo, em reais e com o valor completo.
async function confirmarPagamento(env, pagamento) {
  if (!pagamento || pagamento.status !== "approved") return false;
  const codigo = String(pagamento.external_reference || "");
  if (!CODIGO_VALIDO.test(codigo)) return false;
  const p = await lerPresente(env, codigo);
  if (!p) return false;
  if (p.status === "pago") return true;
  if (pagamento.currency_id !== "BRL" || Number(pagamento.transaction_amount) + 0.001 < Number(p.valor)) {
    console.log("pagamento_valor_diferente", codigo);
    return false;
  }
  await guardar(env, { ...p, status: "pago", data: pagamento.date_approved || new Date().toISOString() });
  console.log("presente_pago", codigo);
  return true;
}

async function consultarPagamento(env, id) {
  const r = await fetch(`https://api.mercadopago.com/v1/payments/${encodeURIComponent(id)}`, {
    headers: { Authorization: `Bearer ${env.MP_ACCESS_TOKEN}` },
  });
  if (!r.ok) { console.log("consulta_pagamento_erro", r.status); return null; }
  return r.json();
}

async function receberAviso(request, env, ctx) {
  const url = new URL(request.url);
  let corpo = {};
  try { corpo = await request.json(); } catch (e) { /* aviso sem corpo */ }
  const dataId = url.searchParams.get("data.id") || (corpo && corpo.data && corpo.data.id);
  const tipo = url.searchParams.get("type") || (corpo && (corpo.type || corpo.topic));
  const ok = await assinaturaValida(env.MP_WEBHOOK_SECRET, request.headers.get("x-signature"),
    request.headers.get("x-request-id"), dataId && String(dataId));
  if (!ok) return new Response("assinatura invalida", { status: 401 });
  // Responde 200 na hora e confere o pagamento logo depois (o Mercado Pago repete o aviso se demorar).
  if (tipo === "payment" && dataId && /^\d+$/.test(String(dataId))) {
    ctx.waitUntil((async () => {
      try { await confirmarPagamento(env, await consultarPagamento(env, dataId)); }
      catch (e) { console.log("aviso_erro", String(e && e.message)); }
    })());
  }
  return new Response("ok", { status: 200 });
}

// "Esse presente já foi pago?" Se o aviso ainda não chegou, pergunta direto ao Mercado Pago.
async function statusPresente(env, codigo, origem) {
  if (!CODIGO_VALIDO.test(codigo)) return resposta({ ok: false, erro: "codigo_invalido" }, 400, origem);
  if (!env.PRESENTES) return resposta({ ok: false, erro: "armazenamento_nao_configurado" }, 503, origem);
  const p = await lerPresente(env, codigo);
  if (!p) return resposta({ ok: false, erro: "nao_encontrado" }, 404, origem);
  if (p.status !== "pago" && env.MP_ACCESS_TOKEN) {
    try {
      const r = await fetch(`https://api.mercadopago.com/v1/payments/search?external_reference=${encodeURIComponent(codigo)}&sort=date_created&criteria=desc`, {
        headers: { Authorization: `Bearer ${env.MP_ACCESS_TOKEN}` },
      });
      if (r.ok) {
        const lista = (await r.json()).results || [];
        for (const pg of lista) if (await confirmarPagamento(env, pg)) { p.status = "pago"; break; }
      }
    } catch (e) { console.log("busca_erro", String(e && e.message)); }
  }
  return resposta({ ok: true, codigo, pago: p.status === "pago" }, 200, origem);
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

    if (url.pathname === "/presente/criar") {
      if (request.method !== "POST") return resposta({ ok: false, erro: "metodo" }, 405, origem);
      if (!ORIGENS_PERMITIDAS.includes(origem)) {
        return resposta({ ok: false, erro: "origem_nao_permitida" }, 403, origem);
      }
      try {
        return await criarPagamento(env, origem);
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

    return resposta({ ok: false, erro: "nao_encontrado" }, 404, origem);
  },
};
