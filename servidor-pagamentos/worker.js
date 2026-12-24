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
//   RECADOS           (ligação R2)  recados em áudio do Presente de Natal (bucket "7entidos-recados"; regra: apagar em 30 dias)
//   CODIGO_REVISAO    (segredo)     código XXXX-XXXX só para a revisão do Google Play; funciona várias vezes
//   GOOGLE_PLAY_CONTA (segredo)     o .json da conta de serviço do Google (conferir e confirmar assinaturas do app)
// Nenhuma chave fica escrita neste arquivo.

const ORIGENS_PERMITIDAS = ["https://7entidos.com.br", "https://www.7entidos.com.br"];

const PRODUTO = {
  titulo: "Presente 7entidos: 1 mês de Recarga para duas",
  codigoInterno: "presente-premium-1-mes",
};

// 02/12 · Bloco 4: venda do Pro e do Premium pelo Pix (pagamento único, NÃO renova sozinho).
// A pessoa paga e recebe UM código. No app, em "Resgatar código", o código liga o plano pelo tempo comprado.
// Preços iguais aos do app (decisão do Daniel): Pro R$ 19,90/mês ou R$ 199/ano; Premium R$ 29,90/mês ou R$ 299/ano.
// 10/12 · não existe mais Pro nem Premium: o título do Pix (o que a pessoa vê no banco) fala só em Recarga.
// Os nomes internos ("pro", "premium") continuam iguais, para os códigos já vendidos seguirem valendo.
export const PLANOS = {
  "pro-mensal":     { plano: "pro",     meses: 1,  valor: 19.90, titulo: "Recarga 7entidos: 1 mês" },
  "pro-anual":      { plano: "pro",     meses: 12, valor: 199,   titulo: "Recarga 7entidos: 1 ano" },
  "premium-mensal": { plano: "premium", meses: 1,  valor: 29.90, titulo: "Recarga 7entidos: 1 mês" },
  "premium-anual":  { plano: "premium", meses: 12, valor: 299,   titulo: "Recarga 7entidos: 1 ano" },
};

// O Mercado Pago exige um e-mail de comprador. Para não pedir dado pessoal, usamos o e-mail da empresa
// (decisão do Daniel, 30/11: opção A). Ele é diferente do e-mail da conta do Mercado Pago da DBGIANINI.
const EMAIL_COMPRADOR = "contato@bsgianini.com";
// 04/12 (Daniel): a página pede o e-mail de quem paga (digitado 2 vezes) para o Mercado Pago mandar o aviso do Pix
// e o comprovante para a própria pessoa. O e-mail vai SÓ para o pedido do Mercado Pago: não é guardado aqui.
// Sem e-mail (página antiga ainda no cache), continua o e-mail da empresa.
export function emailValido(v) {
  const e = String(v == null ? "" : v).trim().toLowerCase();
  if (!e || e.length > 120) return null;
  return /^[^\s@<>(),;:"]+@[^\s@<>(),;:"]+\.[a-z]{2,}$/.test(e) ? e : null;
}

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
  if (p.natal) limpo.natal = p.natal; // token do presente de Natal (não é dado pessoal)
  if (p.plano) limpo.plano = p.plano; // 02/12 · Bloco 4: "pro" ou "premium" (compra de plano no site)
  if (p.meses) limpo.meses = p.meses; // 1 (mensal) ou 12 (anual)
  if (p.cupom) limpo.cupom = p.cupom;  // 10/12: impressão (hash) do e-mail do VOLTEI, para valer 1 vez por pessoa
  if (p.teste) limpo.teste = true;    // 02/12: Pix de teste (R$ 1,00 com o código de revisão): não entra na conta das vendas
  await env.PRESENTES.put(chaveKV(p.codigo), JSON.stringify(limpo));
}

// ---------- 1. Criar o Pix ----------
export function montarPedido(codigo, preco, modoTeste, produto = PRODUTO, email = null) {
  const valor = preco.toFixed(2); // o Mercado Pago quer texto, ex.: "1.00"
  const payer = { email: emailValido(email) || EMAIL_COMPRADOR };
  // Só no teste: com o nome "APRO" o Mercado Pago aprova o Pix de teste sozinho (documentação oficial).
  if (modoTeste) payer.first_name = "APRO";
  return {
    type: "online",
    processing_mode: "automatic",
    external_reference: codigo,
    total_amount: valor,
    description: produto.titulo,
    items: [{ title: produto.titulo, unit_price: valor, quantity: 1, external_code: produto.codigoInterno }],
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

// Cria o Pix no Mercado Pago e guarda o código (e o "par"). Devolve { ok, ... } ou { ok:false, status, erro }.
// "extra.natal": o token do presente de Natal ligado a esta compra (só o token, nenhum dado pessoal).
async function gerarPix(env, extra = {}) {
  const preco = extra.preco || lerPreco(env.PRECO_PRESENTE);   // extra.preco: só o teste de R$ 1,00 (ver criarNatalPix)
  if (preco === null) return { ok: false, status: 503, erro: "preco_nao_configurado" };
  if (!env.MP_ACCESS_TOKEN) return { ok: false, status: 503, erro: "chave_nao_configurada" };
  if (!env.PRESENTES) return { ok: false, status: 503, erro: "armazenamento_nao_configurado" };

  // Dois códigos únicos: sorteia de novo se, por acaso, já existir ou se os dois saírem iguais.
  const sortear = async (evitar) => {
    let c = gerarCodigo();
    for (let i = 0; i < 5 && (c === evitar || ehCodigoRevisao(env, c) || (await env.PRESENTES.get(chaveKV(c)))); i++) c = gerarCodigo();
    return c;
  };
  const codigo = await sortear("");
  const par = extra.plano ? null : await sortear(codigo);   // compra de plano: um código só (sem "para passar adiante")

  const criadoEm = Date.now();
  const r = await fetch("https://api.mercadopago.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.MP_ACCESS_TOKEN}`,
      "Content-Type": "application/json",
      "X-Idempotency-Key": crypto.randomUUID(),
    },
    body: JSON.stringify(montarPedido(codigo, preco, env.MP_MODO_TESTE === "sim", extra.produto || PRODUTO, extra.email)),
  });

  if (!r.ok) {
    // Registra só o erro do Mercado Pago (nunca a chave). Se ele recusar o e-mail, aparece aqui.
    const detalhe = await r.text().catch(() => "");
    console.log("mercadopago_erro", r.status, detalhe.slice(0, 800));
    return { ok: false, status: 502, erro: "mercadopago_recusou" };
  }

  const pedido = await r.json();
  const pag = (pedido.transactions && pedido.transactions.payments && pedido.transactions.payments[0]) || {};
  const pm = pag.payment_method || {};
  if (!pm.qr_code) {
    console.log("mercadopago_sem_qr", pedido.id, pedido.status, pedido.status_detail);
    return { ok: false, status: 502, erro: "mercadopago_sem_qr" };
  }

  const registro = { codigo, status: "aguardando", valor: preco, data: new Date(criadoEm).toISOString(), pedido: pedido.id };
  if (par) registro.par = par;
  if (extra.natal) registro.natal = extra.natal;
  if (extra.plano) { registro.plano = extra.plano; registro.meses = extra.meses; }
  if (extra.teste) registro.teste = true;
  if (extra.cupom) registro.cupom = extra.cupom;   // 10/12: só a impressão (hash) do e-mail de quem usou o VOLTEI
  await guardar(env, registro);
  return {
    ok: true,
    codigo,
    valor: precoEmTexto(preco),
    pix_copia_e_cola: pm.qr_code,
    qr_code_imagem: pm.qr_code_base64 || "",
    expira_em: new Date(criadoEm + VALIDADE_MINUTOS * 60 * 1000).toISOString(),
    validade_minutos: VALIDADE_MINUTOS,
  };
}

async function criarPix(env, origem) {
  const g = await gerarPix(env);
  if (!g.ok) return resposta({ ok: false, erro: g.erro }, g.status, origem);
  return resposta(g, 200, origem);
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
  if (p.status === "pago" || p.status === "usado") { await garantirPar(env, p); await marcarNatalPago(env, p); return true; }
  const pago = Number(pedido.total_paid_amount != null ? pedido.total_paid_amount : pedido.total_amount);
  if (!(pago + 0.001 >= Number(p.valor))) { console.log("pagamento_valor_diferente", codigo); return false; }
  const agora = new Date().toISOString();
  await garantirPar(env, { ...p, data: agora }); // primeiro o "para passar adiante", depois o principal
  await guardar(env, { ...p, status: "pago", data: agora });
  if (p.cupom) await env.PRESENTES.put("cupom:" + p.cupom, "1", { expirationTtl: 90 * 86400 });   // 10/12: VOLTEI já usado por esta pessoa
  await marcarNatalPago(env, p);
  console.log(p.teste ? "presente_pago_teste" : "presente_pago", codigo);
  return true;
}

// Grava o código "para passar adiante" como pago (só se ainda não existir; nunca desfaz um "usado").
async function garantirPar(env, p) {
  if (!p.par || !CODIGO_VALIDO.test(p.par)) return;
  if (await lerPresente(env, p.par)) return;
  await guardar(env, { codigo: p.par, status: "pago", valor: 0, data: p.data, pedido: p.pedido, teste: p.teste });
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
  if (pago && p.plano) { dados.plano = p.plano; dados.meses = p.meses || 1; }   // Bloco 4: compra de plano
  if (pago && p.par) dados.codigo_adiante = p.par; // só o principal tem par, e só aparece depois de pago
  // Presente de Natal: depois de pago, devolve o código 7S-XXXX e o link "Ativar o meu mês" de quem comprou.
  if (pago && p.natal) {
    const r = await lerNatal(env, p.natal);
    if (r && r.codigo === p.codigo) {
      dados.natal = { codigo_presente: r.codigo_presente || "", meu_mes: linksDoPresente(r).meu_mes, pago_em: p.data || "" };
    }
  }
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

// 02/12 · Conta as vendas a partir de uma data. Venda real = código principal pago (ou já usado), não marcado como teste
// e com valor maior que R$ 1,00 (os Pix de R$ 1,00 de antes da marca "teste" também ficam de fora).
export async function resumoVendas(env, desde) {
  const inicio = Date.parse(desde + "T00:00:00-03:00") || Date.parse("2026-12-01T00:00:00-03:00");
  const r = { ok: true, desde: new Date(inicio).toISOString().slice(0, 10), pagos_reais: 0, soma_reais: 0, por_valor: {}, testes_pagos: 0, aguardando: 0 };
  let cursor;
  do {
    const l = await env.PRESENTES.list({ prefix: "presente:", cursor });
    for (const k of l.keys) {
      const t = await env.PRESENTES.get(k.name); if (!t) continue;
      let p; try { p = JSON.parse(t); } catch (e) { continue; }
      if (!p.valor || Number(p.valor) <= 0) continue;            // o "para passar adiante" tem valor 0: não é outra venda
      if ((Date.parse(p.data) || 0) < inicio) continue;
      if (p.status === "aguardando") { r.aguardando++; continue; }
      if (p.status !== "pago" && p.status !== "usado") continue;
      if (p.teste || Number(p.valor) <= 1.01) { r.testes_pagos++; continue; }
      r.pagos_reais++; r.soma_reais = Math.round((r.soma_reais + Number(p.valor)) * 100) / 100;
      const v = Number(p.valor).toFixed(2); r.por_valor[v] = (r.por_valor[v] || 0) + 1;
    }
    cursor = l.list_complete ? null : l.cursor;
  } while (cursor);
  return r;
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
  if (!p) { const u = await usarUnico(env, codigo); return resposta(u.dados, u.status, origem); } // 24/12: presente grátis de Natal (seção 8)
  if (p.status === "usado") return resposta({ ok: false, erro: "ja_usado" }, 409, origem);
  if (p.status !== "pago") return resposta({ ok: false, erro: "nao_pago" }, 402, origem);
  await guardar(env, { ...p, status: "usado" });
  console.log("presente_usado", codigo);
  // Bloco 4: código de plano comprado no site liga o plano e o tempo comprados; os outros (presente) = 1 mês de Premium.
  if (p.plano) return resposta({ ok: true, codigo, meses: p.meses || 1, plano: p.plano }, 200, origem);
  return resposta({ ok: true, codigo, meses: 1 }, 200, origem);
}

// ---------- 5. Presente de Natal (montagem, link e abertura) ----------
// Cada presente de Natal tem um registro "natal:TOKEN" no mesmo armazenamento (KV).
// TOKEN = 12 letras/números (difícil de adivinhar). O link fica 7entidos.com.br/p/#TOKEN
// (o "#" faz o código não ir para nenhum servidor nem aparecer em relatórios de visita).
// Regra de dados mínimos (decisão do Daniel, 30/11): nome de quem dá, nome de quem recebe, recado e
// qualidades ficam guardados SÓ até o presente ser aberto. Na abertura eles são apagados.
// Nunca guardamos telefone, e-mail ou CPF.
export const NATAL = {
  relacoes: ["filho", "mae", "conjuge", "pai", "irmao", "amigo"], // "amigo" = Amiga / Amigo (01/12: o comercial de Natal mostra o presente para uma amiga)
  embrulhos: ["classico", "aconchego", "brilho"],
  // Sem gênero (decisão do Daniel, 30/11): quem recebe pode ser homem ou mulher.
  qualidades: ["Força", "Generosidade", "Sabedoria", "Carinho", "Garra", "Alegria", "Coragem", "Paciência", "Bom humor", "Inspiração"],
  maxQualidades: 3,
  recadoPadrao: "Feliz Natal! Agora é a sua vez.",
  maxNome: 40,
  maxRecado: 140, // cartão "Escrever do meu jeito" (decisão do Daniel, 01/12)
  dataNatal: Date.parse("2026-12-25T00:00:00-03:00"), // 25/12, meia-noite no horário de Brasília
  diasAguardando: 3,   // presente não pago some sozinho depois de 3 dias
  diasDepoisDeAberto: 90, // depois de aberto, o registro (já sem nomes) some em 90 dias
  diasPagoSemAbrir: 120,  // pago e nunca aberto: os NOMES, o recado e as qualidades somem em 120 dias (natalpessoal:TOKEN)
  // 02/12 (Daniel): sem prazo para ativar. O presente pago (sem os dados pessoais) fica guardado até ser aberto.
  camposPessoais: ["de_nome", "para_nome", "recado", "qualidades"],
};
const chavePessoal = (token) => "natalpessoal:" + token;
const TOKEN_VALIDO = /^[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{12}$/;
const chaveNatal = (t) => "natal:" + t;

export function gerarToken() {
  const letras = [];
  const sorteio = new Uint8Array(1);
  while (letras.length < 12) {
    crypto.getRandomValues(sorteio);
    if (sorteio[0] < 248) letras.push(ALFABETO[sorteio[0] % ALFABETO.length]);
  }
  return letras.join("");
}

// Tira símbolos de controle e espaços repetidos, e corta no tamanho máximo.
export function limparTexto(t, max) {
  return String(t == null ? "" : t).replace(/[\u0000-\u001F\u007F<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
}

// Confere o que a pessoa montou. Devolve { ok, erro } ou { ok, dados }.
export function validarMontagem(m) {
  m = m || {};
  const para = String(m.para || "");
  if (!NATAL.relacoes.includes(para)) return { ok: false, erro: "para_invalido" };
  const de_nome = limparTexto(m.de_nome, NATAL.maxNome);
  const para_nome = limparTexto(m.para_nome, NATAL.maxNome);
  if (!de_nome) return { ok: false, erro: "falta_seu_nome" };
  if (!para_nome) return { ok: false, erro: "falta_nome_de_quem_recebe" };
  const embrulho = NATAL.embrulhos.includes(m.embrulho) ? m.embrulho : "classico"; // "Pular este passo" = clássico
  const recado = limparTexto(m.recado, NATAL.maxRecado) || NATAL.recadoPadrao;
  const qualidades = [...new Set(Array.isArray(m.qualidades) ? m.qualidades : [])].filter((q) => NATAL.qualidades.includes(q));
  if (qualidades.length > NATAL.maxQualidades) return { ok: false, erro: "qualidades_demais" };
  const quando = m.quando === "natal" ? "natal" : "agora";
  return { ok: true, dados: { para, de_nome, para_nome, embrulho, recado, qualidades, quando } };
}

// 02/12 · Sem prazo para ativar (decisão do Daniel), mantendo a regra de dados mínimos:
//   aguardando pagamento: tudo junto, some em 3 dias;
//   pago / enviado: o registro do presente fica SEM prazo, mas sem os dados pessoais; nomes, recado e qualidades
//     ficam à parte (natalpessoal:TOKEN) e somem sozinhos 120 dias depois do pagamento. Se sumirem, o presente
//     ainda abre e ativa, com o recado padrão;
//   aberto / ativado: o registro (já sem nomes) some em 90 dias e a parte pessoal é apagada na hora.
async function guardarNatal(env, r) {
  const k = chaveNatal(r.token);
  if (r.situacao === "aguardando") return env.PRESENTES.put(k, JSON.stringify(r), { expirationTtl: NATAL.diasAguardando * 86400 });
  const limpo = { ...r }, pessoal = {};
  NATAL.camposPessoais.forEach((c) => { if (limpo[c] !== undefined) { pessoal[c] = limpo[c]; delete limpo[c]; } });
  if (r.situacao === "aberto" || r.situacao === "ativado") {
    await env.PRESENTES.delete(chavePessoal(r.token));
    return env.PRESENTES.put(k, JSON.stringify(limpo), { expirationTtl: NATAL.diasDepoisDeAberto * 86400 });
  }
  // pago / enviado: a parte pessoal só é gravada na primeira vez (o prazo de 120 dias conta do pagamento)
  if (Object.keys(pessoal).length && !(await env.PRESENTES.get(chavePessoal(r.token))))
    await env.PRESENTES.put(chavePessoal(r.token), JSON.stringify(pessoal), { expirationTtl: NATAL.diasPagoSemAbrir * 86400 });
  return env.PRESENTES.put(k, JSON.stringify(limpo));
}
export async function lerNatal(env, token) {
  if (!TOKEN_VALIDO.test(String(token || ""))) return null;
  const t = await env.PRESENTES.get(chaveNatal(token));
  if (!t) return null;
  const r = JSON.parse(t);
  if (r.situacao === "pago" || r.situacao === "enviado") {
    const pp = await env.PRESENTES.get(chavePessoal(r.token));
    if (pp) Object.assign(r, JSON.parse(pp));
  }
  return r;
}

async function tokenNovo(env) {
  let token = gerarToken();
  for (let i = 0; i < 5 && (await env.PRESENTES.get(chaveNatal(token))); i++) token = gerarToken();
  return token;
}

// Código do presente que a pessoa vê no comprovante e usa para falar com a gente: 7S-XXXX.
// Ele NÃO abre o presente (é curto, daria para adivinhar). Quem abre são os links, com token de 12 letras.
export const CODIGO_PRESENTE = /^7S-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}$/;
export function gerarCodigoPresente() { return "7S-" + gerarToken().slice(0, 4); }

// Os 2 links de cada compra: o de quem recebe e o "Ativar o meu mês" de quem comprou.
export function linksDoPresente(r) {
  return {
    quem_recebe: "https://7entidos.com.br/p/#" + r.token,
    meu_mes: r.token_meu_mes ? "https://7entidos.com.br/presente/meu-mes/#" + r.token_meu_mes : "",
  };
}

// Quando abre: "agora" = já; "natal" = 25/12 meia-noite de Brasília (ou já, se o Natal passou).
export function abreEmDe(quando, agora) {
  return new Date(quando === "natal" && agora < NATAL.dataNatal ? NATAL.dataNatal : agora).toISOString();
}

// Cria o registro (situação "aguardando pagamento"). "codigo" e "pedido" vêm do Pix (Bloco 3).
export async function criarNatal(env, montagem, extras) {
  const v = validarMontagem(montagem);
  if (!v.ok) return v;
  const agora = (extras && extras.agora) || Date.now();
  const token = (extras && extras.token) || (await tokenNovo(env));
  let token_meu_mes = await tokenNovo(env);
  if (token_meu_mes === token) token_meu_mes = await tokenNovo(env);
  let codigo_presente = gerarCodigoPresente();
  for (let i = 0; i < 5 && (await env.PRESENTES.get("natalcodigo:" + codigo_presente)); i++) codigo_presente = gerarCodigoPresente();
  const r = {
    token, ...v.dados,
    abre_em: abreEmDe(v.dados.quando, agora),
    situacao: "aguardando",         // aguardando -> pago -> enviado -> aberto -> ativado (status do pagamento + do presente)
    codigo: (extras && extras.codigo) || "", // código principal do "presente para duas" (ligação com o Pix e o app)
    codigo_presente,                // 7S-XXXX (comprovante e atendimento)
    token_meu_mes,                  // chave do link "Ativar o meu mês" de quem comprou
    criado: new Date(agora).toISOString(),
    ...((extras && extras.teste) ? { teste: true } : {}),   // 02/12: presente de teste (R$ 1,00)
    ativado_em: "", fim_premium: "",
  };
  await guardarNatal(env, r);
  // Índices para achar o presente pelo código do comprovante e pelo link de quem comprou (só o token, nada pessoal).
  // antes de pagar: os índices somem em 3 dias, como o registro; depois de pago, ficam sem prazo (marcarNatalPago)
  await env.PRESENTES.put("natalcodigo:" + codigo_presente, token, { expirationTtl: NATAL.diasAguardando * 86400 });
  await env.PRESENTES.put("natalmeumes:" + token_meu_mes, token, { expirationTtl: NATAL.diasAguardando * 86400 });
  return { ok: true, registro: r, links: linksDoPresente(r) };
}

// Quando o Pix é confirmado: o presente de Natal ligado a ele passa de "aguardando" para "pago".
async function marcarNatalPago(env, p) {
  if (!p.natal) return;
  const r = await lerNatal(env, p.natal);
  if (!r || r.codigo !== p.codigo || r.situacao !== "aguardando") return; // um pagamento só libera o SEU presente
  await guardarNatal(env, { ...r, situacao: "pago" });
  // sem prazo para ativar: os índices (só o token, nada pessoal) passam a ficar sem prazo
  if (r.codigo_presente) await env.PRESENTES.put("natalcodigo:" + r.codigo_presente, r.token);
  if (r.token_meu_mes) await env.PRESENTES.put("natalmeumes:" + r.token_meu_mes, r.token);
  console.log("natal_pago", p.natal);
}

// Pagar o presente de Natal: confere a montagem, cria o Pix e o registro.
// "compra" = número que a página sorteia uma vez por montagem. Com o mesmo número, enquanto o Pix vale,
// devolve o MESMO Pix (clique duplo, página recarregada): o presente nunca é cobrado duas vezes.
const COMPRA_VALIDA = /^[A-Za-z0-9-]{16,64}$/;
async function criarNatalPix(env, corpo, agora = Date.now()) {
  const v = validarMontagem(corpo && corpo.montagem);
  if (!v.ok) return { status: 400, dados: { ok: false, erro: v.erro } };
  const compra = String((corpo && corpo.compra) || "");
  if (!COMPRA_VALIDA.test(compra)) return { status: 400, dados: { ok: false, erro: "compra_invalida" } };
  const chaveCompra = "natalcompra:" + compra;
  const antes = await env.PRESENTES.get(chaveCompra);
  if (antes) {
    const a = JSON.parse(antes);
    const pago = await lerPresente(env, a.codigo);
    if (pago && (pago.status === "pago" || pago.status === "usado")) return { status: 200, dados: { ok: true, ja_pago: true, token: a.token, codigo: a.codigo } };
    if (agora < Date.parse(a.expira_em)) return { status: 200, dados: a };
  }
  const email = corpo && corpo.email != null && String(corpo.email).trim() !== "" ? emailValido(corpo.email) : null;
  if (corpo && corpo.email != null && String(corpo.email).trim() !== "" && !email) return { status: 400, dados: { ok: false, erro: "email_invalido" } };
  const token = await tokenNovo(env);
  // Teste de ponta a ponta (02/12): com o código de revisão (segredo CODIGO_REVISAO), o Pix sai de R$ 1,00.
  // Sem o código certo, nada muda: vale o preço do painel (PRECO_PRESENTE).
  const teste = !!(corpo && corpo.teste && ehCodigoRevisao(env, String(corpo.teste).trim().toUpperCase()));   // aceita minúsculas e espaços
  if (teste) console.log("natal_teste_1_real");
  const g = await gerarPix(env, teste ? { natal: token, preco: 1, teste: true, email } : { natal: token, email });
  if (!g.ok) return { status: g.status, dados: { ok: false, erro: g.erro } };
  const criado = await criarNatal(env, v.dados, { token, codigo: g.codigo, agora, teste });
  const dados = { ok: true, token, codigo: g.codigo, codigo_presente: criado.registro.codigo_presente, valor: g.valor, pix_copia_e_cola: g.pix_copia_e_cola,
    qr_code_imagem: g.qr_code_imagem, expira_em: g.expira_em, validade_minutos: g.validade_minutos };
  await env.PRESENTES.put(chaveCompra, JSON.stringify(dados), { expirationTtl: 2 * 86400 });
  return { status: 200, dados };
}

// ---------- Bloco 4 · Comprar o Pro ou o Premium pelo Pix (página 7entidos.com.br/planos/) ----------
// corpo: { escolha: "pro-anual" | "pro-mensal" | "premium-anual" | "premium-mensal", compra: "id-da-tentativa", teste?: código de revisão }
// O mesmo "compra" devolve o MESMO Pix (clique duplo, página recarregada): nunca cobra duas vezes.
// Nada da pessoa é guardado (só o código, o plano, o tempo, o valor e o número do pedido no Mercado Pago).
// O e-mail de quem paga (04/12) vai só para o pedido do Mercado Pago.
// 10/12 · Código VOLTEI (decisão do Daniel, voz 06h35): a Recarga pelo Pix sai por R$ 14,90 em vez de R$ 19,90,
// só para quem já tinha o app, até 20/12 às 23h59 (horário de Brasília). Depois disso volta sozinho a R$ 19,90.
// Uma vez por pessoa: precisa do e-mail; guardamos só uma "impressão" do e-mail (hash), nunca o e-mail,
// e só depois que o Pix é pago. O Google Play não muda (continua R$ 19,90).
export const CUPONS = { VOLTEI: { valor: 14.90, escolhas: ["pro-mensal"], ate: Date.parse("2026-12-21T02:59:59Z") } };
export function lerCupom(texto, escolha, agora = Date.now()) {
  const c = String(texto || "").trim().toUpperCase();
  if (!c) return { ok: true, cupom: null };
  const k = CUPONS[c];
  if (!k) return { ok: false, erro: "cupom_invalido" };
  if (agora > k.ate) return { ok: false, erro: "cupom_vencido" };
  if (escolha && !k.escolhas.includes(escolha)) return { ok: false, erro: "cupom_so_recarga" };
  return { ok: true, cupom: c, valor: k.valor };
}
async function impressaoEmail(cupom, email) {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(cupom + ":" + String(email).trim().toLowerCase()));
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function criarPlanoPix(env, corpo, agora = Date.now()) {
  const escolha = String((corpo && corpo.escolha) || "");
  const prod = PLANOS[escolha];
  if (!prod) return { status: 400, dados: { ok: false, erro: "plano_invalido" } };
  const compra = String((corpo && corpo.compra) || "");
  if (!COMPRA_VALIDA.test(compra)) return { status: 400, dados: { ok: false, erro: "compra_invalida" } };
  const chaveCompra = "planocompra:" + compra;
  const antes = await env.PRESENTES.get(chaveCompra);
  if (antes) {
    const a = JSON.parse(antes);
    if (a.escolha === escolha && (a.cupom || "") === (lerCupom(corpo && corpo.cupom, escolha, agora).cupom || "")) {
      const pago = await lerPresente(env, a.codigo);
      if (pago && (pago.status === "pago" || pago.status === "usado")) return { status: 200, dados: { ok: true, ja_pago: true, codigo: a.codigo, plano: prod.plano, meses: prod.meses } };
      if (agora < Date.parse(a.expira_em)) return { status: 200, dados: a };
    }
  }
  const email = corpo && corpo.email != null && String(corpo.email).trim() !== "" ? emailValido(corpo.email) : null;
  if (corpo && corpo.email != null && String(corpo.email).trim() !== "" && !email) return { status: 400, dados: { ok: false, erro: "email_invalido" } };
  // Teste de ponta a ponta: com o código de revisão (segredo CODIGO_REVISAO) o Pix sai de R$ 1,00 e fica marcado "teste".
  const teste = !!(corpo && corpo.teste && ehCodigoRevisao(env, String(corpo.teste).trim().toUpperCase()));
  if (teste) console.log("plano_teste_1_real");
  const cup = lerCupom(corpo && corpo.cupom, escolha, agora);
  if (!cup.ok) return { status: 400, dados: { ok: false, erro: cup.erro } };
  let impressao = null;
  if (cup.cupom) {
    if (!email) return { status: 400, dados: { ok: false, erro: "cupom_precisa_email" } };
    impressao = await impressaoEmail(cup.cupom, email);
    if (await env.PRESENTES.get("cupom:" + impressao)) return { status: 409, dados: { ok: false, erro: "cupom_ja_usado" } };
  }
  const produto = { titulo: prod.titulo + (cup.cupom ? " (código " + cup.cupom + ")" : ""), codigoInterno: escolha };
  const g = await gerarPix(env, { plano: prod.plano, meses: prod.meses, produto, preco: teste ? 1 : (cup.cupom ? cup.valor : prod.valor), teste, email, cupom: impressao });
  if (!g.ok) return { status: g.status, dados: { ok: false, erro: g.erro } };
  const dados = { ok: true, escolha, cupom: cup.cupom || undefined, plano: prod.plano, meses: prod.meses, codigo: g.codigo, valor: g.valor, pix_copia_e_cola: g.pix_copia_e_cola,
    qr_code_imagem: g.qr_code_imagem, expira_em: g.expira_em, validade_minutos: g.validade_minutos };
  await env.PRESENTES.put(chaveCompra, JSON.stringify(dados), { expirationTtl: 2 * 86400 });
  return { status: 200, dados };
}

// Abrir + ativar (o que a página de quem recebe chama quando a caixa abre):
// 1) abre UMA vez (devolve nomes/recado/qualidades e apaga do servidor);
// 2) usa o código principal (vira "usado": não serve para mais ninguém);
// 3) anota ativado_em e fim_premium (1 mês a partir de hoje). O 2º mês fica com quem comprou.
export function somarUmMes(ms) {
  const d = new Date(ms); const dia = d.getUTCDate();
  d.setUTCMonth(d.getUTCMonth() + 1);
  if (d.getUTCDate() < dia) d.setUTCDate(0); // 31/01 -> 28/02 (último dia do mês)
  return d.getTime();
}
export async function abrirEAtivar(env, token, agora = Date.now()) {
  const a = await abrirNatal(env, token, agora);
  if (!a.ok) {
    if (a.erro === "ja_aberto") { // já foi aberto: devolve só o que não é pessoal (para quem perdeu a tela no meio)
      const r = await lerNatal(env, token);
      return { ok: false, erro: "ja_aberto", fim_premium: (r && r.fim_premium) || "" };
    }
    return a;
  }
  const r = await lerNatal(env, token);
  const p = r.codigo ? await lerPresente(env, r.codigo) : null;
  if (p && p.status === "pago") await guardar(env, { ...p, status: "usado" });
  const ativado = new Date(agora).toISOString(), fim = new Date(somarUmMes(agora)).toISOString();
  await guardarNatal(env, { ...r, situacao: "ativado", ativado_em: ativado, fim_premium: fim });
  console.log("natal_ativado", token);
  // O 2º mês (par) é de quem COMPROU (link "Ativar o meu mês"): nunca vai para quem recebe.
  return { ok: true, conteudo: a.conteudo, ativado_em: ativado, fim_premium: fim };
}

// Recado de volta: vai pelo WhatsApp de quem recebe (o servidor não vê). SÓ se a pessoa marcar
// "Autorizo usar nas redes", o texto é guardado, sem nomes e sem ligação com o presente.
export async function guardarRecadoRedes(env, token, texto, agora = Date.now()) {
  const r = await lerNatal(env, token);
  if (!r || (r.situacao !== "aberto" && r.situacao !== "ativado")) return { ok: false, erro: "nao_disponivel" };
  if (r.recado_redes) return { ok: true }; // um por presente
  const recado = limparTexto(texto, 300);
  if (!recado) return { ok: false, erro: "recado_vazio" };
  await env.PRESENTES.put("recado_redes:" + gerarToken(), JSON.stringify({ recado, data: new Date(agora).toISOString().slice(0, 10) }), { expirationTtl: RECADO.dias * 86400 }); // 30 dias, como o áudio
  await guardarNatal(env, { ...r, recado_redes: true });
  return { ok: true };
}

// Quem deu tocou em "Enviar pelo WhatsApp": pago -> enviado (só anota; não muda nada para quem recebe).
export async function marcarNatalEnviado(env, token) {
  const r = await lerNatal(env, token);
  if (!r) return { ok: false, erro: "nao_encontrado" };
  if (r.situacao === "pago") await guardarNatal(env, { ...r, situacao: "enviado" });
  return { ok: true };
}

// O que o link mostra, conforme a situação. Nunca mostra recado/qualidades antes de abrir.
export function visaoPublica(r, agora = Date.now()) {
  if (!r || r.situacao === "aguardando") return { ok: false, erro: "nao_disponivel" };
  if (r.situacao === "aberto" || r.situacao === "ativado") return { ok: true, situacao: "aberto" };
  const fechadoAteNatal = r.quando === "natal" && agora < NATAL.dataNatal;
  return {
    ok: true, situacao: "fechado", de_nome: r.de_nome || "", embrulho: r.embrulho,
    pode_abrir: !fechadoAteNatal,
    abre_em: fechadoAteNatal ? new Date(NATAL.dataNatal).toISOString() : "",
  };
}

// Abre o presente UMA vez: devolve o conteúdo e apaga nomes, recado e qualidades do servidor.
export async function abrirNatal(env, token, agora = Date.now()) {
  const r = await lerNatal(env, token);
  const v = visaoPublica(r, agora);
  if (!v.ok) return v;
  if (v.situacao === "aberto") return { ok: false, erro: "ja_aberto" };
  if (!v.pode_abrir) return { ok: false, erro: "ainda_nao", abre_em: v.abre_em };
  // se a parte pessoal já sumiu (120 dias sem abrir), o presente abre igual, com o recado padrão
  const conteudo = { de_nome: r.de_nome || "", para_nome: r.para_nome || "", para: r.para, embrulho: r.embrulho, recado: r.recado || NATAL.recadoPadrao, qualidades: r.qualidades || [] };
  const limpo = { token: r.token, para: r.para, embrulho: r.embrulho, quando: r.quando, situacao: "aberto",
    codigo: r.codigo, codigo_presente: r.codigo_presente, token_meu_mes: r.token_meu_mes, abre_em: r.abre_em, criado: r.criado, aberto_em: new Date(agora).toISOString(), ativado_em: "", fim_premium: "" };
  await guardarNatal(env, limpo);
  return { ok: true, conteudo };
}

// ---------- 6. Recado em áudio (Bloco 5) ----------
// Quem recebeu grava um áudio curto (até 60 s) para quem deu. Ele fica no R2 (ligação RECADOS) e se apaga
// sozinho 30 dias depois de gravado (regra de ciclo de vida do R2 + o servidor nunca entrega depois disso).
// Quem deu ouve e pode baixar pelo link /presente/recado/#TOKEN_RECADO. Sem nomes, sem telefone.
export const RECADO = {
  maxBytes: 2 * 1024 * 1024, // ~60 s de áudio com folga
  dias: 30,
  tipos: { "audio/webm": "webm", "audio/ogg": "ogg", "audio/mp4": "m4a", "audio/x-m4a": "m4a", "audio/aac": "aac", "audio/mpeg": "mp3" },
};
const apagaEm = (gravado) => Date.parse(gravado) + RECADO.dias * 86400000;

export async function guardarRecadoAudio(env, token, corpo, tipo, autorizo, agora = Date.now()) {
  if (!env.RECADOS) return { status: 503, dados: { ok: false, erro: "armazenamento_nao_configurado" } };
  const r = await lerNatal(env, token);
  if (!r || (r.situacao !== "aberto" && r.situacao !== "ativado")) return { status: 404, dados: { ok: false, erro: "nao_disponivel" } };
  if (r.recado_audio) return { status: 409, dados: { ok: false, erro: "ja_enviado" } }; // um recado por presente
  const t = String(tipo || "").split(";")[0].trim().toLowerCase();
  const ext = RECADO.tipos[t];
  if (!ext) return { status: 415, dados: { ok: false, erro: "tipo_invalido" } };
  const n = corpo ? corpo.byteLength : 0;
  if (n < 500) return { status: 400, dados: { ok: false, erro: "audio_vazio" } };
  if (n > RECADO.maxBytes) return { status: 413, dados: { ok: false, erro: "audio_grande" } };
  let token_recado = gerarToken();
  for (let i = 0; i < 5 && (await env.PRESENTES.get("natalrecado:" + token_recado)); i++) token_recado = gerarToken();
  const gravado_em = new Date(agora).toISOString();
  // Autorizou as redes? fica numa "pasta" separada, para a equipe achar. As duas se apagam em 30 dias.
  const chave = "recado/" + (autorizo ? "redes/" : "privado/") + token_recado + "." + ext;
  await env.RECADOS.put(chave, corpo, { httpMetadata: { contentType: t }, customMetadata: { gravado_em, autorizo: autorizo ? "sim" : "nao" } });
  await env.PRESENTES.put("natalrecado:" + token_recado, token, { expirationTtl: RECADO.dias * 86400 });
  await guardarNatal(env, { ...r, recado_audio: { chave, tipo: t, gravado_em, token_recado, autorizo: !!autorizo } });
  console.log("recado_audio", autorizo ? "redes" : "privado", n);
  return { status: 200, dados: { ok: true, token_recado, apaga_em: new Date(apagaEm(gravado_em)).toISOString() } };
}

// Acha o recado pelo link de quem deu. Depois de 30 dias: "apagado".
export async function lerRecadoAudio(env, token_recado, agora = Date.now()) {
  if (!TOKEN_VALIDO.test(String(token_recado || ""))) return { ok: false, erro: "nao_encontrado" };
  const token = await env.PRESENTES.get("natalrecado:" + token_recado);
  const r = token ? await lerNatal(env, token) : null;
  const a = r && r.recado_audio;
  if (!a || a.token_recado !== token_recado) return { ok: false, erro: "nao_encontrado" };
  if (agora >= apagaEm(a.gravado_em)) return { ok: false, erro: "apagado" };
  return { ok: true, chave: a.chave, tipo: a.tipo, gravado_em: a.gravado_em, apaga_em: new Date(apagaEm(a.gravado_em)).toISOString() };
}

// ---------- 7. "Ativar o meu mês" (quem comprou) ----------
// O link /presente/meu-mes/#TOKEN_MEU_MES mostra o código do 2º mês (o "par") SÓ para quem tem esse link,
// e só depois de pago. O código vale 1 mês, uma vez só: ou "Ativar neste celular" (a página chama /presente/usar)
// ou "Resgatar código" dentro do app. Também mostra o recado em áudio, se quem recebeu mandou um.
export async function meuMes(env, tokenMeuMes, agora = Date.now()) {
  if (!TOKEN_VALIDO.test(String(tokenMeuMes || ""))) return { ok: false, erro: "nao_encontrado" };
  const token = await env.PRESENTES.get("natalmeumes:" + tokenMeuMes);
  const r = token ? await lerNatal(env, token) : null;
  if (!r || r.token_meu_mes !== tokenMeuMes) return { ok: false, erro: "nao_encontrado" };
  if (r.situacao === "aguardando") return { ok: false, erro: "nao_pago" };
  const p = r.codigo ? await lerPresente(env, r.codigo) : null;
  const par = p && p.par ? await lerPresente(env, p.par) : null;
  if (!par) return { ok: false, erro: "nao_pago" };
  const dados = { ok: true, codigo: par.codigo, usado: par.status === "usado", codigo_presente: r.codigo_presente || "" };
  const a = r.recado_audio;
  if (a && agora < apagaEm(a.gravado_em)) dados.recado = { token_recado: a.token_recado, apaga_em: new Date(apagaEm(a.gravado_em)).toISOString() };
  return dados;
}

// ======================================================================
// 02/12 · ASSINATURAS DO GOOGLE PLAY (só para o app Android)
// O app compra pela cobrança do Google e manda aqui o "recibo" (purchaseToken). Este servidor pergunta
// ao próprio Google se a assinatura existe e até quando vale, CONFIRMA a compra (se não confirmar em
// 3 dias, o Google devolve o dinheiro) e responde {tipo, ate}. Nada da pessoa fica guardado aqui.
// Configuração no Cloudflare:
//   GOOGLE_PLAY_CONTA (segredo)  o arquivo .json inteiro da "conta de serviço" do Google Cloud,
//                                ligada ao Play Console com a permissão de ver dados financeiros e gerenciar pedidos.
// ======================================================================
export const PLAY = {
  pacote: "br.com.setentidos.app",
  // Cada identificador é UMA assinatura no Play Console, com UM plano básico (o Google, dentro deste
  // tipo de app, sempre usa o primeiro plano de cada assinatura).
  produtos: { pro_mensal: "pro", pro_anual: "pro", premium_mensal: "premium", premium_anual: "premium" },
  // 05/12 · PASSE de 30 dias: passe_pro_30 e passe_premium_30 são PRODUTOS AVULSOS (compra única, sem renovação).
  // Cada compra vale 30 dias. Comprar de novo antes de acabar = RECARREGAR: os dias somam (começa quando o anterior acaba).
  // O servidor "consome" a compra no Google (isso também confirma o pagamento) para a pessoa poder comprar de novo.
  passes: { passe_pro_30: "pro", passe_premium_30: "premium" },
  diasPasse: 30,
};
const MAX_PASSES = 24;
const TOKEN_PLAY_VALIDO = /^[A-Za-z0-9._:-]{20,600}$/;
const API_PLAY = "https://androidpublisher.googleapis.com/androidpublisher/v3/applications/";

function b64url(bytes) {
  let s = "";
  const b = bytes instanceof Uint8Array ? bytes : new TextEncoder().encode(bytes);
  for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

let tokenGoogleGuardado = null; // { valor, vence } (fica só na memória do servidor, por até 1 hora)
export function esquecerTokenGoogle() { tokenGoogleGuardado = null; }

export async function tokenGoogle(env, agora = Date.now()) {
  if (tokenGoogleGuardado && tokenGoogleGuardado.vence > agora + 60e3) return tokenGoogleGuardado.valor;
  let conta;
  try { conta = JSON.parse(env.GOOGLE_PLAY_CONTA || ""); } catch (e) { conta = null; }
  if (!conta || !conta.client_email || !conta.private_key) throw new Error("google_play_nao_configurado");
  const pem = conta.private_key.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const chave = await crypto.subtle.importKey("pkcs8", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const iat = Math.floor(agora / 1000);
  const corpo = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" })) + "." + b64url(JSON.stringify({
    iss: conta.client_email, scope: "https://www.googleapis.com/auth/androidpublisher",
    aud: "https://oauth2.googleapis.com/token", iat, exp: iat + 3600,
  }));
  const assinatura = new Uint8Array(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", chave, new TextEncoder().encode(corpo)));
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=" + encodeURIComponent("urn:ietf:params:oauth:grant-type:jwt-bearer") + "&assertion=" + corpo + "." + b64url(assinatura),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.access_token) throw new Error("google_token_" + r.status);
  tokenGoogleGuardado = { valor: d.access_token, vence: agora + (Number(d.expires_in) || 3600) * 1000 };
  return d.access_token;
}

// Lê a resposta do Google (purchases.subscriptionsv2) e devolve o que o app precisa.
// Vale até "expiryTime". Cancelada continua valendo até essa data; reembolsada/vencida já vem com a data passada.
export function lerAssinaturaPlay(dados) {
  if (!dados || !Array.isArray(dados.lineItems)) return { ok: false, erro: "nao_encontrada" };
  if (dados.subscriptionState === "SUBSCRIPTION_STATE_PENDING") return { ok: false, erro: "pendente" };
  let melhor = null;
  for (const item of dados.lineItems) {
    const tipo = PLAY.produtos[item && item.productId];
    const ate = Date.parse(item && item.expiryTime);
    if (!tipo || isNaN(ate)) continue;
    if (!melhor || ate > melhor.ate) melhor = { tipo, ate, produto: item.productId, renova: !!(item.autoRenewingPlan && item.autoRenewingPlan.autoRenewEnabled) };
  }
  if (!melhor) return { ok: false, erro: "produto_desconhecido" };
  return {
    ok: true, tipo: melhor.tipo, ate: new Date(melhor.ate).toISOString(), produto: melhor.produto, renova: melhor.renova,
    estado: String(dados.subscriptionState || "").replace("SUBSCRIPTION_STATE_", "").toLowerCase(),
    teste: !!dados.testPurchase,
    precisaConfirmar: dados.acknowledgementState === "ACKNOWLEDGEMENT_STATE_PENDING",
  };
}

export async function verificarPlay(env, token) {
  token = String(token || "").trim();
  if (!TOKEN_PLAY_VALIDO.test(token)) return { status: 400, dados: { ok: false, erro: "token_invalido" } };
  const acesso = await tokenGoogle(env);
  const base = API_PLAY + PLAY.pacote + "/purchases/";
  const r = await fetch(base + "subscriptionsv2/tokens/" + encodeURIComponent(token), { headers: { Authorization: "Bearer " + acesso } });
  if (r.status === 404 || r.status === 410 || r.status === 400) return { status: 404, dados: { ok: false, erro: "nao_encontrada" } };
  if (!r.ok) throw new Error("google_play_" + r.status);
  const a = lerAssinaturaPlay(await r.json());
  if (!a.ok) return { status: a.erro === "pendente" ? 202 : 404, dados: a };
  if (a.precisaConfirmar && Date.parse(a.ate) > Date.now()) {
    const c = await fetch(base + "subscriptions/" + encodeURIComponent(a.produto) + "/tokens/" + encodeURIComponent(token) + ":acknowledge", {
      method: "POST", headers: { Authorization: "Bearer " + acesso, "Content-Type": "application/json" }, body: "{}",
    });
    if (!c.ok) console.log("play_confirmar_falhou", c.status);
    else if (env.PRESENTES) { // só números, para o resumo de vendas: nenhum dado da pessoa
      try {
        const dia = new Date().toISOString().slice(0, 10), k = "play:dia:" + dia + ":" + a.produto + (a.teste ? ":teste" : "");
        await env.PRESENTES.put(k, String((Number(await env.PRESENTES.get(k)) || 0) + 1));
      } catch (e) { /* o resumo não pode atrapalhar a compra */ }
    }
  }
  const { precisaConfirmar, ...dados } = a;
  return { status: 200, dados };
}

// ---------- 05/12 · PASSE avulso (purchases.products) ----------
// Recebe a lista de compras de Passe guardada no celular ([{token, produto}]) e devolve {tipo, ate} já somando as recargas.
// Nada é guardado aqui: a soma é refeita a cada conferência, sempre com o que o próprio Google responde.
export function somarPasses(compras, agora = Date.now()) {
  const DIA = 86400e3, ok = compras.filter((c) => c && c.estado === 0 && PLAY.passes[c.produto] && !isNaN(c.quando))
    .sort((a, b) => a.quando - b.quando);
  if (!ok.length) return null;
  const fim = { pro: 0, premium: 0 };
  for (const c of ok) { const t = PLAY.passes[c.produto]; c.inicio = Math.max(fim[t], c.quando); fim[t] = c.inicio + PLAY.diasPasse * DIA; c.fim = fim[t]; }
  /* Premium vale mais: se o Premium ainda vale, é ele; senão, o que acabar mais tarde */
  const tipo = fim.premium > agora ? "premium" : fim.pro > agora ? "pro" : (fim.premium >= fim.pro ? "premium" : "pro");
  const ultimo = ok.filter((c) => PLAY.passes[c.produto] === tipo).pop();
  return { ok: true, tipo, ate: new Date(fim[tipo]).toISOString(), produto: ultimo.produto, renova: false,
           estado: fim[tipo] > agora ? "ativa" : "vencida", teste: ok.some((c) => c.teste), passe: true };
}
// 06/12 · Guarda SÓ o necessário de cada Recarga paga: tipo, início e fim (nada da pessoa; a chave é um resumo do recibo).
// Apaga sozinho 60 dias depois do fim. Grava uma vez por recarga (não regrava a cada vez que o app abre).
async function chaveRecarga(token) {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(token)));
  return "recarga:" + [...new Uint8Array(h)].slice(0, 16).map((x) => x.toString(16).padStart(2, "0")).join("");
}
export async function guardarRecargas(env, compras, lista) {
  try {
    for (let i = 0; i < compras.length; i++) { const c = compras[i];
      if (!c || c.estado !== 0 || !c.fim) continue;
      const k = await chaveRecarga(lista[i].token);
      const dados = JSON.stringify({ tipo: PLAY.passes[c.produto], inicio: new Date(c.inicio).toISOString(), fim: new Date(c.fim).toISOString() });
      if ((await env.PRESENTES.get(k)) === dados) continue;
      const vida = Math.max(60, Math.ceil((c.fim - Date.now()) / 1000) + 60 * 86400);
      await env.PRESENTES.put(k, dados, { expirationTtl: vida });
    }
  } catch (e) { console.log("recarga_guardar_falhou"); /* guardar não pode atrapalhar a compra */ }
}
export async function verificarPasses(env, lista) {
  lista = (Array.isArray(lista) ? lista : []).filter((x) => x && PLAY.passes[x.produto] && TOKEN_PLAY_VALIDO.test(String(x.token || "")));
  const vistos = new Set(); lista = lista.filter((x) => !vistos.has(x.token) && vistos.add(x.token)).slice(-MAX_PASSES);
  if (!lista.length) return { status: 400, dados: { ok: false, erro: "token_invalido" } };
  const acesso = await tokenGoogle(env);
  const base = API_PLAY + PLAY.pacote + "/purchases/products/";
  let pendente = false;
  const compras = await Promise.all(lista.map(async (x) => {
    const url = base + encodeURIComponent(x.produto) + "/tokens/" + encodeURIComponent(x.token);
    const r = await fetch(url, { headers: { Authorization: "Bearer " + acesso } });
    if (r.status === 404 || r.status === 410 || r.status === 400) return null;
    if (!r.ok) throw new Error("google_play_" + r.status);
    const d = await r.json();
    const estado = Number(d.purchaseState);          /* 0 = paga, 1 = cancelada/reembolsada, 2 = pendente */
    if (estado === 2) pendente = true;
    const c = { produto: x.produto, estado, quando: Number(d.purchaseTimeMillis), teste: d.purchaseType === 0 };
    if (estado === 0 && Number(d.consumptionState) === 0) {   /* consumir = confirmar + liberar para comprar de novo */
      const k = await fetch(url + ":consume", { method: "POST", headers: { Authorization: "Bearer " + acesso, "Content-Type": "application/json" }, body: "{}" });
      if (!k.ok) console.log("play_consumir_falhou", k.status);
      else if (env.PRESENTES) {
        try { const dia = new Date().toISOString().slice(0, 10), kk = "play:dia:" + dia + ":" + x.produto + (c.teste ? ":teste" : "");
              await env.PRESENTES.put(kk, String((Number(await env.PRESENTES.get(kk)) || 0) + 1)); } catch (e) { /* não atrapalha a compra */ }
      }
    }
    return c;
  }));
  const s = somarPasses(compras.filter(Boolean));
  if (s && env.PRESENTES) await guardarRecargas(env, compras, lista);
  if (!s) return { status: pendente ? 202 : 404, dados: { ok: false, erro: pendente ? "pendente" : "nao_encontrada" } };
  return { status: 200, dados: s };
}

// ---------- 8. Presente de Natal com um link para muita gente (24/12, pedido do Daniel) ----------
// O mesmo link serve para várias pessoas. Cada celular que abre ganha um código SÓ dele (meses e plano: na linha do KV),
// que é resgatado pelo caminho de sempre (/presente/usar). Nada muda nos presentes e códigos que já existem.
// Liga e desliga por UMA linha no KV (o TOKEN não fica aqui, porque este repositório é público):
//   natalunico:TOKEN = {"limite":900,"ate":"2026-12-24T23:59:59-03:00","meses":1,"plano":"premium","ver":"CHAVE","de":{"X":"da Fulana"},"monta":{"X":"CHAVE DE MONTAR"}}
// "de" = quem manda: uma letra para cada link (/natal/#TOKENX). O limite é um só, somando todos.
// Para aumentar o limite: trocar o número "limite" nessa linha (vale em cerca de 1 minuto, sem publicar nada).
// O limite não estoura: cada presente é uma vaga numerada no R2 (ligação RECADOS, pasta natalunico/), gravada
// com "só se ainda não existir". Duas pessoas nunca ficam com a mesma vaga, e não existe vaga acima do limite.
// Os códigos também ficam no R2, e não no KV: o plano grátis do KV só grava 1.000 vezes por dia (daria uns 500 presentes
// e ainda travaria as vendas do dia). Quem já abriu continua com os meses que ganhou, mesmo se a linha mudar.
// Fica guardado só: vaga, código, hora, a letra do link, "pronto" ou "pessoal" e um número sorteado pelo celular.
// "monta" = a chave de quem monta presentes sem limite (/natal/montar/#TOKENXCHAVE). Quem recebeu pode dar 2 (UNICO.dar).
// Presente personalizado: o link leva um número só dele (p), registrado aqui quando fica pronto, e abre uma vez. O nome de quem recebe NUNCA chega aqui.
// Testes: com a CHAVE junto (x), tudo vai para uma pasta à parte e não entra no limite nem nos números.
export const UNICO = { maxLimite: 900, limiteTeste: 50, tentativas: 12, dar: 2 };
const APARELHO_VALIDO = /^[a-z0-9]{20,40}$/;

export async function lerUnico(env, token, chave = "") {
  if (!TOKEN_VALIDO.test(String(token || ""))) return null;
  const t = await env.PRESENTES.get("natalunico:" + token);
  if (!t) return null;
  let c; try { c = JSON.parse(t); } catch (e) { console.log("natal_unico_linha_errada"); return null; }
  const limite = Math.min(UNICO.maxLimite, Math.floor(Number(c.limite))), ate = Date.parse(c.ate), meses = Math.floor(Number(c.meses));
  if (!(limite > 0) || !ate || !(meses >= 1 && meses <= 12) || !c.de) { console.log("natal_unico_linha_errada"); return null; }
  const ver = String(c.ver || ""), dono = ver.length >= 12 && String(chave) === ver;
  return { limite, ate, meses, plano: c.plano === "premium" ? "premium" : "pro", dono, de: c.de, monta: c.monta || {}, pasta: "natalunico/" + token + "/" };
}
// A mesma campanha, na pasta de teste (só com a CHAVE).
const comTeste = (c) => (c && c.dono ? { ...c, teste: true, limite: UNICO.limiteTeste, pasta: c.pasta + "teste/" } : c);
const quemManda = (c, letra) => (Object.prototype.hasOwnProperty.call(c.de, String(letra)) ? limparTexto(c.de[letra], 43) : "");

// As vagas já ocupadas: [{ n, codigo, de, tipo }]. A lista do R2 é sempre a mais nova (não tem atraso como o KV).
async function vagasOcupadas(env, c) {
  const pasta = c.pasta + "vaga/", vagas = [];
  let cursor;
  do {
    const l = await env.RECADOS.list({ prefix: pasta, cursor, include: ["customMetadata"] });
    for (const o of l.objects) { const m = o.customMetadata || {}; vagas.push({ n: Number(o.key.slice(pasta.length)), codigo: m.codigo || "", de: m.de || "", tipo: m.tipo || "", onde: m.onde || "" }); }
    cursor = l.truncated ? l.cursor : null;
  } while (cursor);
  return vagas;
}
// Grava só se ainda não existir. Devolve true se foi este pedido que gravou.
const gravarSeNovo = async (env, chave, dados) => !!(await env.RECADOS.put(chave, "1", { onlyIf: new Headers({ "If-None-Match": "*" }), customMetadata: dados }));

const chaveCodigoUnico = (codigo) => "natalunico-codigo/" + codigo;
// Usar o código de um presente grátis (uma vez só). O "usado" é gravado com "só se ainda não existir".
async function usarUnico(env, codigo) {
  const o = env.RECADOS ? await env.RECADOS.head(chaveCodigoUnico(codigo)) : null, m = o && o.customMetadata;
  if (!m || !m.pasta) return { status: 404, dados: { ok: false, erro: "nao_encontrado" } };
  const usado = m.pasta + "usado/" + codigo;
  let meu = false;
  try { meu = await gravarSeNovo(env, usado, { data: new Date().toISOString() }); }
  catch (e) { if (!(await env.RECADOS.head(usado))) throw e; }
  if (!meu) return { status: 409, dados: { ok: false, erro: "ja_usado" } };
  return { status: 200, dados: { ok: true, codigo, meses: Number(m.meses) || 1, plano: m.plano || "pro" } };
}

const foiMontado = async (env, c, p) => TOKEN_VALIDO.test(p) && !!(await env.RECADOS.head(c.pasta + "montado/" + p));
// Pode montar sem limite? Só com a chave da letra.
const montaLivre = (c, q) => Object.prototype.hasOwnProperty.call(c.monta, String(q.d)) && String(c.monta[q.d]).length >= 12 && String(c.monta[q.d]) === String(q.k || "");
// Quantos presentes este celular ainda pode dar (só quem abriu um presente).
async function podeDar(env, c, a) {
  if (!APARELHO_VALIDO.test(String(a || "")) || !(await env.RECADOS.head(c.pasta + "aparelho/" + a))) return 0;
  let n = 0;
  for (let i = 1; i <= UNICO.dar; i++) if (!(await env.RECADOS.head(c.pasta + "deu/" + a + "/" + i))) n++;
  return n;
}
// Registra um presente montado, para o link dele poder ser aberto. q = { t, d, p, x, k: chave de montar ou a: celular de quem recebeu }
export async function darUnico(env, q, agora = Date.now()) {
  if (!env.RECADOS) return { ok: false, erro: "armazenamento_nao_configurado" };
  const c = comTeste(await lerUnico(env, q.t, q.x)), p = String(q.p || "");
  if (!c || !quemManda(c, q.d) || !TOKEN_VALIDO.test(p)) return { ok: false, erro: "nao_disponivel" };
  if (agora > c.ate) return { ok: false, erro: "prazo" };
  if ((await vagasOcupadas(env, c)).length >= c.limite) return { ok: false, erro: "esgotado" };
  const livre = montaLivre(c, q), a = String(q.a || "");
  if (!livre) {
    if (!APARELHO_VALIDO.test(a) || !(await env.RECADOS.head(c.pasta + "aparelho/" + a))) return { ok: false, erro: "nao_disponivel" };
    let minha = false;
    for (let i = 1; i <= UNICO.dar && !minha; i++) {
      const chave = c.pasta + "deu/" + a + "/" + i;
      try { minha = await gravarSeNovo(env, chave, { p }); } catch (e) { /* dois toques no mesmo segundo: confere abaixo */ }
      if (!minha) { const x = await env.RECADOS.head(chave); minha = !!x && (x.customMetadata || {}).p === p; } // o mesmo presente, pedido de novo
    }
    if (!minha) return { ok: false, erro: "ja_deu" };
  }
  await env.RECADOS.put(c.pasta + "montado/" + p, "1", { customMetadata: { de: String(q.d), data: new Date(agora).toISOString() } });
  return livre ? { ok: true } : { ok: true, dar: await podeDar(env, c, a) };
}

// O que o link mostra antes de abrir. q = { t: token, d: letra de quem manda, p: número do personalizado, x: chave de teste }
export async function verUnico(env, q, agora = Date.now()) {
  if (!env.RECADOS) return { ok: false, erro: "armazenamento_nao_configurado" };
  const c = comTeste(await lerUnico(env, q.t, q.x)), de = c && quemManda(c, q.d);
  if (!de) return { ok: false, erro: "nao_disponivel" };
  if (agora > c.ate) return { ok: true, situacao: "prazo", de };
  if (q.p && !(await foiMontado(env, c, q.p))) return { ok: false, erro: "nao_disponivel" };
  if (q.p && TOKEN_VALIDO.test(q.p) && (await env.RECADOS.head(c.pasta + "pessoal/" + q.p))) return { ok: true, situacao: "ja_aberto", de };
  if ((await vagasOcupadas(env, c)).length >= c.limite) return { ok: true, situacao: "esgotado", de };
  const r = { ok: true, situacao: "aberto", de, meses: c.meses, ate: new Date(c.ate).toISOString() };
  if (montaLivre(c, q)) r.monta = true;
  else if (q.a) r.dar = await podeDar(env, c, q.a);
  return r;
}

// Abre a caixa neste celular: ocupa uma vaga e cria o código. O mesmo celular recebe sempre o mesmo código,
// mesmo que abra os links de pessoas diferentes. q.a = número sorteado pelo celular.
export async function abrirUnico(env, q, agora = Date.now()) {
  if (!env.RECADOS) return { ok: false, erro: "armazenamento_nao_configurado" };
  const c = comTeste(await lerUnico(env, q.t, q.x)), de = c && quemManda(c, q.d);
  if (!de) return { ok: false, erro: "nao_disponivel" };
  const a = String(q.a || ""), p = String(q.p || "");
  if (!APARELHO_VALIDO.test(a)) return { ok: false, erro: "aparelho_invalido" };
  if (p && !TOKEN_VALIDO.test(p)) return { ok: false, erro: "nao_disponivel" };
  // Já abriu neste celular (ex.: a internet caiu no meio): devolve o mesmo código, mesmo depois do prazo.
  const antes = await env.RECADOS.head(c.pasta + "aparelho/" + a);
  const ja = antes && antes.customMetadata;
  if (ja && ja.codigo) { // com os meses que ganhou na hora (os primeiros abertos, de 3 meses, estão no KV)
    const v = ja.meses ? ja : (await lerPresente(env, ja.codigo)) || {};
    return { ok: true, codigo: ja.codigo, meses: Number(v.meses) || 3, plano: v.plano || "pro" };
  }
  if (agora > c.ate) return { ok: false, erro: "prazo" };
  if (p && !(await foiMontado(env, c, p))) return { ok: false, erro: "nao_disponivel" };

  // Personalizado: só o primeiro celular abre.
  const chavePessoalUnico = p ? c.pasta + "pessoal/" + p : "";
  if (p) {
    let meu = false;
    try { meu = await gravarSeNovo(env, chavePessoalUnico, { a }); } catch (e) { /* dois celulares no mesmo segundo */ }
    if (!meu) {
      const x = await env.RECADOS.head(chavePessoalUnico);
      if (!x) return { ok: false, erro: "ocupado" };
      if ((x.customMetadata || {}).a !== a) return { ok: false, erro: "ja_aberto" }; // se for este mesmo celular, segue
    }
  }
  const devolver = async (erro) => { if (p) await env.RECADOS.delete(chavePessoalUnico); return { ok: false, erro }; };

  let codigo = gerarCodigo();
  for (let i = 0; i < 5 && (ehCodigoRevisao(env, codigo) || (await lerPresente(env, codigo)) || (await env.RECADOS.head(chaveCodigoUnico(codigo)))); i++) codigo = gerarCodigo();
  const data = new Date(agora).toISOString();
  let livres = [], vaga = 0;
  for (let i = 0; i < UNICO.tentativas && !vaga; i++) {
    if (!livres.length || i === UNICO.tentativas / 2) { // olha de novo quais estão livres
      const ocupadas = new Set((await vagasOcupadas(env, c)).map((v) => v.n));
      if (ocupadas.size >= c.limite) return devolver("esgotado");
      livres = [];
      for (let n = 1; n <= c.limite; n++) if (!ocupadas.has(n)) livres.push(n);
    }
    // Sorteia uma vaga livre, para quem abre ao mesmo tempo não disputar a mesma.
    const n = livres.splice(Math.floor(Math.random() * livres.length), 1)[0];
    try {
      if (await gravarSeNovo(env, c.pasta + "vaga/" + String(n).padStart(4, "0"), { codigo, data, de: String(q.d), tipo: p ? "pessoal" : "pronto", onde: "r2" })) vaga = n;
    } catch (e) { /* duas pessoas na mesma vaga no mesmo segundo: tenta outra */ }
  }
  if (!vaga) return devolver("ocupado"); // muita gente agora: a página tenta de novo sozinha

  // O código, com os meses e o plano de agora (não entra na soma das vendas).
  const ganho = { meses: String(c.meses), plano: c.plano };
  let guardado = false;
  for (let i = 0; i < 3 && !guardado; i++) {
    try { await env.RECADOS.put(chaveCodigoUnico(codigo), "1", { customMetadata: { ...ganho, pasta: c.pasta, data } }); guardado = true; }
    catch (e) { console.log("natal_unico_codigo", String(e && e.message)); }
  }
  if (!guardado) { await env.RECADOS.delete(c.pasta + "vaga/" + String(vaga).padStart(4, "0")); return devolver("ocupado"); }
  try { await env.RECADOS.put(c.pasta + "aparelho/" + a, "1", { customMetadata: { codigo, data, ...ganho } }); }
  catch (e) { console.log("natal_unico_aparelho", String(e && e.message)); }
  console.log("natal_unico_aberto", c.teste ? "teste" : "", vaga);
  return { ok: true, codigo, meses: c.meses, plano: c.plano };
}

// Os números, só em quantidade e por link: quantos abriram a caixa e quantos resgataram.
export async function numerosUnico(env, q, agora = Date.now()) {
  if (!env.RECADOS) return { ok: false, erro: "armazenamento_nao_configurado" };
  const c = await lerUnico(env, q.t, q.x);
  if (!c || !c.dono) return { ok: false, erro: "nao_disponivel" };
  const vagas = await vagasOcupadas(env, c), zero = () => ({ abertos: 0, resgatados: 0 }), links = {};
  Object.keys(c.de).forEach((l) => { links[l] = { de: quemManda(c, l), pronto: zero(), pessoal: zero() }; });
  let resgatados = 0, cursor;
  const usados = new Set();
  do {
    const l = await env.RECADOS.list({ prefix: c.pasta + "usado/", cursor });
    for (const o of l.objects) usados.add(o.key.slice((c.pasta + "usado/").length));
    cursor = l.truncated ? l.cursor : null;
  } while (cursor);
  for (let i = 0; i < vagas.length; i += 50) {
    await Promise.all(vagas.slice(i, i + 50).map(async (v) => {
      const p = v.codigo && !v.onde ? await lerPresente(env, v.codigo) : null, usado = usados.has(v.codigo) || (!!p && p.status === "usado");
      if (usado) resgatados++;
      const l = links[v.de] && links[v.de][v.tipo === "pessoal" ? "pessoal" : "pronto"];
      if (l) { l.abertos++; if (usado) l.resgatados++; }
    }));
  }
  return { ok: true, abertos: vagas.length, resgatados, links, limite: c.limite, ate: new Date(c.ate).toISOString(), encerrado: agora > c.ate };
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

    // 02/12 · Resumo das vendas, só números (nenhum dado pessoal). Protegido pelo código de revisão (segredo CODIGO_REVISAO).
    // Ex.: /presente/resumo?codigo=SEU-CODIGO&desde=2026-12-01
    if (url.pathname === "/presente/resumo" && request.method === "GET") {
      const cod = String(url.searchParams.get("codigo") || "").trim().toUpperCase();
      if (!ehCodigoRevisao(env, cod)) return resposta({ ok: false, erro: "nao_autorizado" }, 403, origem);
      return resposta(await resumoVendas(env, url.searchParams.get("desde") || "2026-12-01"), 200, origem);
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

    // 10/12 · Código VOLTEI: a página pergunta se o código vale (antes de gerar o Pix). Não guarda nada.
    if (url.pathname === "/planos/cupom" && request.method === "GET") {
      const c = lerCupom(url.searchParams.get("c"), url.searchParams.get("escolha") || "pro-mensal");
      if (!c.ok) return resposta({ ok: false, erro: c.erro }, 200, origem);
      if (!c.cupom) return resposta({ ok: false, erro: "cupom_invalido" }, 200, origem);
      return resposta({ ok: true, cupom: c.cupom, valor: precoEmTexto(c.valor), ate: "20/12 às 23h59" }, 200, origem);
    }

    // Bloco 4 · Comprar o Pro ou o Premium pelo Pix (só pedidos vindos do nosso site).
    if (url.pathname === "/planos/criar") {
      if (request.method !== "POST") return resposta({ ok: false, erro: "metodo" }, 405, origem);
      if (!ORIGENS_PERMITIDAS.includes(origem)) return resposta({ ok: false, erro: "origem_nao_permitida" }, 403, origem);
      if (!env.PRESENTES) return resposta({ ok: false, erro: "armazenamento_nao_configurado" }, 503, origem);
      let corpo = {};
      try { corpo = await request.json(); } catch (e) { /* sem corpo */ }
      try {
        const r = await criarPlanoPix(env, corpo);
        return resposta(r.dados, r.status, origem);
      } catch (e) {
        console.log("erro_interno", String(e && e.message));
        return resposta({ ok: false, erro: "erro_interno" }, 500, origem);
      }
    }

    // Presente de Natal: pagar (só pedidos vindos do nosso site).
    if (url.pathname === "/natal/criar") {
      if (request.method !== "POST") return resposta({ ok: false, erro: "metodo" }, 405, origem);
      if (!ORIGENS_PERMITIDAS.includes(origem)) return resposta({ ok: false, erro: "origem_nao_permitida" }, 403, origem);
      let corpo = {};
      try { corpo = await request.json(); } catch (e) { /* sem corpo */ }
      try {
        const r = await criarNatalPix(env, corpo);
        return resposta(r.dados, r.status, origem);
      } catch (e) {
        console.log("erro_interno", String(e && e.message));
        return resposta({ ok: false, erro: "erro_interno" }, 500, origem);
      }
    }

    // 24/12 · Presente de Natal com um link só para muita gente (só do nosso site)
    if (url.pathname === "/natal/unico" || url.pathname === "/natal/unico/abrir" || url.pathname === "/natal/unico/dar" || url.pathname === "/natal/unico/numeros") {
      if (request.method !== "POST") return resposta({ ok: false, erro: "metodo" }, 405, origem);
      if (!ORIGENS_PERMITIDAS.includes(origem)) return resposta({ ok: false, erro: "origem_nao_permitida" }, 403, origem);
      let corpo = {};
      try { corpo = (await request.json()) || {}; } catch (e) { /* sem corpo */ }
      const maiusculo = (v) => String(v || "").toUpperCase().slice(0, 40);
      const q = { t: maiusculo(corpo.t), d: maiusculo(corpo.d), p: maiusculo(corpo.p), x: maiusculo(corpo.x), k: maiusculo(corpo.k), a: String(corpo.a || "") };
      try {
        const r = url.pathname === "/natal/unico" ? await verUnico(env, q)
                : url.pathname === "/natal/unico/abrir" ? await abrirUnico(env, q)
                : url.pathname === "/natal/unico/dar" ? await darUnico(env, q)
                : await numerosUnico(env, q);
        return resposta(r, r.erro === "nao_disponivel" ? 404 : 200, origem);
      } catch (e) {
        console.log("erro_interno", String(e && e.message));
        return resposta({ ok: false, erro: "erro_interno" }, 500, origem);
      }
    }

    // Presente de Natal: abrir e ativar / recado para as redes (só do nosso site)
    if (url.pathname === "/natal/abrir" || url.pathname === "/natal/recado") {
      if (request.method !== "POST") return resposta({ ok: false, erro: "metodo" }, 405, origem);
      if (!ORIGENS_PERMITIDAS.includes(origem)) return resposta({ ok: false, erro: "origem_nao_permitida" }, 403, origem);
      let corpo = {};
      try { corpo = await request.json(); } catch (e) { /* sem corpo */ }
      const t = String((corpo && corpo.t) || "").toUpperCase();
      try {
        const r = url.pathname === "/natal/abrir" ? await abrirEAtivar(env, t) : await guardarRecadoRedes(env, t, corpo && corpo.recado);
        return resposta(r, r.ok || r.erro === "ja_aberto" || r.erro === "ainda_nao" ? 200 : 404, origem);
      } catch (e) {
        console.log("erro_interno", String(e && e.message));
        return resposta({ ok: false, erro: "erro_interno" }, 500, origem);
      }
    }

    // Presente de Natal: quem deu enviou o link
    if (url.pathname === "/natal/enviado") {
      if (request.method !== "POST") return resposta({ ok: false, erro: "metodo" }, 405, origem);
      if (!ORIGENS_PERMITIDAS.includes(origem)) return resposta({ ok: false, erro: "origem_nao_permitida" }, 403, origem);
      let corpo = {};
      try { corpo = await request.json(); } catch (e) { /* sem corpo */ }
      try {
        const r = await marcarNatalEnviado(env, String((corpo && corpo.t) || "").toUpperCase());
        return resposta(r, r.ok ? 200 : 404, origem);
      } catch (e) {
        console.log("erro_interno", String(e && e.message));
        return resposta({ ok: false, erro: "erro_interno" }, 500, origem);
      }
    }

    // Presente de Natal: o que o link mostra (nunca lista presentes; só abre com o código certo).
    if (url.pathname === "/natal/ver" && request.method === "GET") {
      try {
        const r = await lerNatal(env, (url.searchParams.get("t") || "").toUpperCase());
        const v = visaoPublica(r);
        return resposta(v, v.ok ? 200 : 404, origem);
      } catch (e) {
        console.log("erro_interno", String(e && e.message));
        return resposta({ ok: false, erro: "erro_interno" }, 500, origem);
      }
    }

    // "Ativar o meu mês": quem comprou (só do nosso site)
    if (url.pathname === "/natal/meu-mes") {
      if (request.method !== "POST") return resposta({ ok: false, erro: "metodo" }, 405, origem);
      if (!ORIGENS_PERMITIDAS.includes(origem)) return resposta({ ok: false, erro: "origem_nao_permitida" }, 403, origem);
      let corpo = {};
      try { corpo = await request.json(); } catch (e) { /* sem corpo */ }
      try {
        const r = await meuMes(env, String((corpo && corpo.m) || "").toUpperCase());
        return resposta(r, r.ok ? 200 : (r.erro === "nao_pago" ? 402 : 404), origem);
      } catch (e) {
        console.log("erro_interno", String(e && e.message));
        return resposta({ ok: false, erro: "erro_interno" }, 500, origem);
      }
    }

    // Recado em áudio: quem recebeu envia (só do nosso site). Corpo = o áudio; ?t=TOKEN&autorizo=1
    if (url.pathname === "/natal/recado-audio" && request.method === "POST") {
      if (!ORIGENS_PERMITIDAS.includes(origem)) return resposta({ ok: false, erro: "origem_nao_permitida" }, 403, origem);
      try {
        const tam = Number(request.headers.get("Content-Length") || 0);
        if (tam > RECADO.maxBytes) return resposta({ ok: false, erro: "audio_grande" }, 413, origem);
        const corpo = await request.arrayBuffer();
        const r = await guardarRecadoAudio(env, (url.searchParams.get("t") || "").toUpperCase(), corpo,
          request.headers.get("Content-Type"), url.searchParams.get("autorizo") === "1");
        return resposta(r.dados, r.status, origem);
      } catch (e) {
        console.log("erro_interno", String(e && e.message));
        return resposta({ ok: false, erro: "erro_interno" }, 500, origem);
      }
    }
    // Recado em áudio: quem deu ouve (info, ou o próprio áudio com ?ouvir=1, ou baixar com ?baixar=1)
    if (url.pathname === "/natal/recado-audio" && request.method === "GET") {
      try {
        const info = await lerRecadoAudio(env, (url.searchParams.get("r") || "").toUpperCase());
        if (!info.ok) return resposta(info, info.erro === "apagado" ? 410 : 404, origem);
        if (url.searchParams.get("ouvir") !== "1" && url.searchParams.get("baixar") !== "1") {
          return resposta({ ok: true, gravado_em: info.gravado_em, apaga_em: info.apaga_em }, 200, origem);
        }
        const obj = env.RECADOS ? await env.RECADOS.get(info.chave) : null;
        if (!obj) return resposta({ ok: false, erro: "apagado" }, 410, origem);
        const h = { "Content-Type": info.tipo, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
        if (url.searchParams.get("baixar") === "1") h["Content-Disposition"] = 'attachment; filename="recado-7entidos.' + info.chave.split(".").pop() + '"';
        return new Response(obj.body, { status: 200, headers: h });
      } catch (e) {
        console.log("erro_interno", String(e && e.message));
        return resposta({ ok: false, erro: "erro_interno" }, 500, origem);
      }
    }

    // 02/12 · Assinatura do Google Play: o app manda o recibo; o servidor confere com o Google e confirma a compra.
    if (url.pathname === "/play/verificar") {
      if (request.method !== "POST") return resposta({ ok: false, erro: "metodo" }, 405, origem);
      if (!ORIGENS_PERMITIDAS.includes(origem)) return resposta({ ok: false, erro: "origem_nao_permitida" }, 403, origem);
      let corpo = {};
      try { corpo = await request.json(); } catch (e) { /* sem corpo */ }
      try {
        /* 05/12 · Passe avulso: o app manda "passes" (a lista das compras de Passe guardadas no celular) */
        const r = corpo && Array.isArray(corpo.passes) ? await verificarPasses(env, corpo.passes)
                : corpo && corpo.produto && PLAY.passes[corpo.produto] ? await verificarPasses(env, [{ token: corpo.token, produto: corpo.produto }])
                : await verificarPlay(env, corpo && corpo.token);
        return resposta(r.dados, r.status, origem);
      } catch (e) {
        console.log("erro_play", String(e && e.message));
        return resposta({ ok: false, erro: "erro_interno" }, 500, origem);
      }
    }

    return resposta({ ok: false, erro: "nao_encontrado" }, 404, origem);
  },
};
