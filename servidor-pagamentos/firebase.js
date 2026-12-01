// 7entidos · Presente de Natal · como cada presente é guardado no Firebase (Firestore).
//
// Quem lê e escreve no Firebase é SÓ o servidor (Cloudflare Worker), com uma "conta de serviço".
// O navegador nunca fala direto com o Firebase: as regras (firebase/firestore.rules) bloqueiam tudo
// que vem de fora. Assim ninguém consegue ler o presente de outra pessoa, nem marcar um presente como
// pago sem passar pelo servidor (que confere a assinatura do Mercado Pago).
//
// Nenhuma chave fica escrita aqui. Elas ficam como segredo no Cloudflare:
//   FIREBASE_PROJECT_ID    (texto)    o "ID do projeto" do Firebase
//   FIREBASE_CLIENT_EMAIL  (segredo)  o e-mail da conta de serviço
//   FIREBASE_PRIVATE_KEY   (segredo)  a chave privada da conta de serviço (o texto "-----BEGIN PRIVATE KEY-----...")

// ---------- Listas fixas (o que pode ser escolhido nas telas) ----------
export const PARA_QUEM = { filho: "Filho", mae: "Mãe", conjuge: "Cônjuge", pai: "Pai", irmao: "Irmão" };
export const EMBRULHOS = { classico: "Clássico", aconchego: "Aconchego", brilho: "Brilho" };
export const QUALIDADES = ["Força", "Generosidade", "Sabedoria", "Carinho", "Garra",
  "Alegria", "Coragem", "Paciência", "Bom humor", "Inspiração"];
export const QUANDO_ABRE = ["agora", "natal"];
export const STATUS_PAGAMENTO = ["aguardando", "pago", "expirado", "cancelado"];
export const PRECO_CENTAVOS = 3500; // R$ 35,00, pagamento único. Não renova.

// Abre no Natal: 25/12 à meia-noite, horário de Brasília (UTC-3, sem horário de verão).
export function natalDe(ano) { return new Date(Date.UTC(ano, 11, 25, 3, 0, 0)); }

// ---------- Código do presente: 7S-XXXX ----------
// 4 letras/números sem os confusos 0, O, 1, I, L. Ex.: 7S-K7HM.
// O código serve para conversar com o suporte e aparecer no comprovante. Ele NÃO abre o presente:
// quem abre são os links, que têm uma chave longa e impossível de adivinhar (ver gerarChaveLink).
const ALFABETO = "23456789ABCDEFGHJKMNPQRSTUVWXYZ"; // 31 sinais
export const CODIGO_PRESENTE = /^7S-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}$/;

function sortearDoAlfabeto(qtd) {
  const saida = [];
  const um = new Uint8Array(1);
  while (saida.length < qtd) {
    crypto.getRandomValues(um);
    if (um[0] < 248) saida.push(ALFABETO[um[0] % 31]); // 248 = 31 * 8: sorteio sem viés
  }
  return saida.join("");
}
export function gerarCodigoPresente() { return "7S-" + sortearDoAlfabeto(4); }

// Chave do link: 24 bytes aleatórios em base64url (32 sinais). Ex.: /presente/abrir/#Xy3...
export function gerarChaveLink() {
  const b = new Uint8Array(24);
  crypto.getRandomValues(b);
  return btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

// ---------- Conferir o que a página mandou ----------
function limparNome(t) {
  const s = String(t == null ? "" : t).normalize("NFC").replace(/[\u0000-\u001F\u007F<>]/g, "").replace(/\s+/g, " ").trim();
  return s.length >= 1 && s.length <= 40 ? s : null;
}

// Devolve { ok:true, presente } ou { ok:false, erro }. "agora" é a data de hoje (para testes).
export function montarPresente(dados, { origem = "https://7entidos.com.br", agora = new Date() } = {}) {
  const d = dados || {};
  const nomeQuemDa = limparNome(d.nomeQuemDa);
  const nomeQuemRecebe = limparNome(d.nomeQuemRecebe);
  if (!nomeQuemDa) return { ok: false, erro: "nome_quem_da" };
  if (!nomeQuemRecebe) return { ok: false, erro: "nome_quem_recebe" };
  if (!Object.hasOwn(PARA_QUEM, d.paraQuem)) return { ok: false, erro: "para_quem" };

  // "Pular este passo": embrulho e qualidades podem ficar vazios.
  const embrulho = d.embrulho == null || d.embrulho === "" ? "classico" : d.embrulho;
  if (!Object.hasOwn(EMBRULHOS, embrulho)) return { ok: false, erro: "embrulho" };
  const qualidades = Array.isArray(d.qualidades) ? [...new Set(d.qualidades)] : [];
  if (qualidades.length > 3 || !qualidades.every((q) => QUALIDADES.includes(q))) return { ok: false, erro: "qualidades" };

  const quando = d.quando == null || d.quando === "" ? "agora" : d.quando;
  if (!QUANDO_ABRE.includes(quando)) return { ok: false, erro: "quando" };
  let abreEm = agora;
  if (quando === "natal") {
    abreEm = natalDe(agora.getUTCFullYear());
    if (abreEm <= agora) abreEm = agora; // já é Natal (ou passou): abre na hora
  }

  const chaveRecebe = gerarChaveLink();
  const chaveComprou = gerarChaveLink();
  return {
    ok: true,
    presente: {
      codigo: gerarCodigoPresente(),
      nomeQuemDa,
      nomeQuemRecebe,
      paraQuem: d.paraQuem,
      embrulho,
      qualidades,
      quando,
      abreEm: abreEm.toISOString(),
      statusPagamento: "aguardando",
      valorCentavos: PRECO_CENTAVOS,
      pedidoMercadoPago: null,
      pagoEm: null,
      links: {
        quemRecebe: `${origem}/presente/abrir/#${chaveRecebe}`,
        quemComprou: `${origem}/presente/meu-mes/#${chaveComprou}`,
      },
      // As chaves dos links, para o servidor achar o presente quando o link for aberto.
      chaveRecebe,
      chaveComprou,
      criadoEm: agora.toISOString(),
    },
  };
}

// ---------- Falar com o Firestore (pela internet, sem biblioteca) ----------
// 1) O servidor assina um "bilhete" (JWT) com a chave privada da conta de serviço.
// 2) Troca o bilhete por um acesso de 1 hora no Google.
// 3) Usa esse acesso para ler e gravar no Firestore.

const b64url = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes)))
  .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const b64urlTexto = (t) => b64url(new TextEncoder().encode(t));

async function importarChavePrivada(pem) {
  const limpo = String(pem).replace(/\\n/g, "\n")
    .replace(/-----BEGIN PRIVATE KEY-----|-----END PRIVATE KEY-----|\s/g, "");
  const der = Uint8Array.from(atob(limpo), (c) => c.charCodeAt(0));
  return crypto.subtle.importKey("pkcs8", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
}

export async function montarBilhete(env, agoraSeg = Math.floor(Date.now() / 1000)) {
  const cab = b64urlTexto(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const corpo = b64urlTexto(JSON.stringify({
    iss: env.FIREBASE_CLIENT_EMAIL,
    scope: "https://www.googleapis.com/auth/datastore https://www.googleapis.com/auth/devstorage.read_write",
    aud: "https://oauth2.googleapis.com/token",
    iat: agoraSeg,
    exp: agoraSeg + 3600,
  }));
  const chave = await importarChavePrivada(env.FIREBASE_PRIVATE_KEY);
  const assinatura = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", chave, new TextEncoder().encode(`${cab}.${corpo}`));
  return `${cab}.${corpo}.${b64url(assinatura)}`;
}

let acessoGuardado = null; // { token, vence }
async function acessoGoogle(env) {
  if (acessoGuardado && acessoGuardado.vence > Date.now() + 60000) return acessoGuardado.token;
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=" + (await montarBilhete(env)),
  });
  if (!r.ok) { console.log("firebase_acesso_erro", r.status); throw new Error("firebase_acesso"); }
  const j = await r.json();
  acessoGuardado = { token: j.access_token, vence: Date.now() + (j.expires_in || 3600) * 1000 };
  return acessoGuardado.token;
}

// O Firestore guarda cada valor com o tipo junto ({stringValue:"..."}). Estas duas funções traduzem.
export function paraFirestore(v) {
  if (v === null || v === undefined) return { nullValue: null };
  if (typeof v === "boolean") return { booleanValue: v };
  if (typeof v === "number") return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (v instanceof Date) return { timestampValue: v.toISOString() };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(paraFirestore) } };
  if (typeof v === "object") return { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, paraFirestore(x)])) } };
  return { stringValue: String(v) };
}
export function deFirestore(f) {
  if (!f || typeof f !== "object") return null;
  if ("nullValue" in f) return null;
  if ("booleanValue" in f) return f.booleanValue;
  if ("integerValue" in f) return Number(f.integerValue);
  if ("doubleValue" in f) return f.doubleValue;
  if ("timestampValue" in f) return f.timestampValue;
  if ("stringValue" in f) return f.stringValue;
  if ("arrayValue" in f) return (f.arrayValue.values || []).map(deFirestore);
  if ("mapValue" in f) return Object.fromEntries(Object.entries(f.mapValue.fields || {}).map(([k, x]) => [k, deFirestore(x)]));
  return null;
}

const COLECAO = "presentes";
const baseDocs = (env) => `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(env.FIREBASE_PROJECT_ID)}/databases/(default)/documents`;

// Cria o presente. Se o código sorteado já existir, sorteia outro (até 5 vezes).
export async function criarPresente(env, presente) {
  const token = await acessoGoogle(env);
  for (let i = 0; i < 5; i++) {
    const r = await fetch(`${baseDocs(env)}/${COLECAO}?documentId=${encodeURIComponent(presente.codigo)}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ fields: paraFirestore(presente).mapValue.fields }),
    });
    if (r.ok) return presente;
    if (r.status === 409) { presente = { ...presente, codigo: gerarCodigoPresente() }; continue; } // já existia
    console.log("firebase_criar_erro", r.status);
    throw new Error("firebase_criar");
  }
  throw new Error("firebase_codigo_repetido");
}

export async function lerPresente(env, codigo) {
  if (!CODIGO_PRESENTE.test(codigo)) return null;
  const token = await acessoGoogle(env);
  const r = await fetch(`${baseDocs(env)}/${COLECAO}/${encodeURIComponent(codigo)}`, { headers: { Authorization: `Bearer ${token}` } });
  if (r.status === 404) return null;
  if (!r.ok) { console.log("firebase_ler_erro", r.status); throw new Error("firebase_ler"); }
  return deFirestore({ mapValue: (await r.json()) });
}

// Muda só os campos pedidos (ex.: { statusPagamento: "pago", pagoEm: "..." }).
export async function atualizarPresente(env, codigo, campos) {
  if (!CODIGO_PRESENTE.test(codigo)) throw new Error("codigo_invalido");
  const token = await acessoGoogle(env);
  const mascara = Object.keys(campos).map((k) => "updateMask.fieldPaths=" + encodeURIComponent(k)).join("&");
  const r = await fetch(`${baseDocs(env)}/${COLECAO}/${encodeURIComponent(codigo)}?${mascara}&currentDocument.exists=true`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ fields: paraFirestore(campos).mapValue.fields }),
  });
  if (!r.ok) { console.log("firebase_atualizar_erro", r.status); throw new Error("firebase_atualizar"); }
}

// Acha o presente pela chave do link (quem recebe ou quem comprou).
export async function buscarPorChave(env, campo, chave) {
  if (!["chaveRecebe", "chaveComprou"].includes(campo) || !/^[A-Za-z0-9_-]{32}$/.test(String(chave))) return null;
  const token = await acessoGoogle(env);
  const r = await fetch(`${baseDocs(env)}:runQuery`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ structuredQuery: {
      from: [{ collectionId: COLECAO }],
      where: { fieldFilter: { field: { fieldPath: campo }, op: "EQUAL", value: { stringValue: chave } } },
      limit: 1,
    } }),
  });
  if (!r.ok) { console.log("firebase_busca_erro", r.status); throw new Error("firebase_busca"); }
  const linhas = await r.json();
  const doc = linhas.find((l) => l.document);
  return doc ? deFirestore({ mapValue: doc.document }) : null;
}
