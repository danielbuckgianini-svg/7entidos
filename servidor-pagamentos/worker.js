// 7entidos-pagamentos: servidor de pagamento do Presente 7entidos.
// Cobrança única, só Pix, pelo Checkout Pro do Mercado Pago.
//
// Configurações no painel do Cloudflare (Settings > Variables and Secrets):
//   PRECO_PRESENTE   (texto)   preço em reais, ex.: "19,90"
//   MP_ACCESS_TOKEN  (segredo) Access Token do Mercado Pago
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

  const codigo = gerarCodigo();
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
  return resposta({ ok: true, codigo, link: pref.init_point }, 200, origem);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origem = request.headers.get("Origin") || "";

    if (request.method === "OPTIONS") {
      const ok = ORIGENS_PERMITIDAS.includes(origem);
      return new Response(null, { status: ok ? 204 : 403, headers: cabecalhosCors(origem) });
    }

    if (url.pathname === "/" && request.method === "GET") {
      return resposta({ ok: true, servico: "7entidos-pagamentos" }, 200, origem);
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

    return resposta({ ok: false, erro: "nao_encontrado" }, 404, origem);
  },
};
