/* =====================================================================
   7entidos · CORINGA REI · EVENTOS DA CIDADE (rotina automática no servidor, toda semana)
   Nova inteligência, Bloco 5, item 1 (decisão do Daniel, 08/12 11h50).
   - Começa por Santos. Fonte principal: o maior jornal da cidade (em Santos, A Tribuna). Reforço: agenda da prefeitura, Sesc e Sympla.
   - Do jornal guardamos SÓ nome, data, local e link (sem copiar texto).
   - Só aceita evento com data futura, endereço e preço (ou "grátis"), e que esteja em fonte oficial OU em 2 fontes.
   - Apaga sozinho o que já passou.
   Como lê as páginas: procura os eventos que as próprias páginas publicam no formato padrão da internet
   (schema.org "Event", dentro de <script type="application/ld+json">). Página que não tiver isso fica de fora (nada de adivinhar).
   AS PÁGINAS DE CADA FONTE (FONTES abaixo) PRECISAM SER CONFERIDAS quando o Worker for publicado: o endereço exato da agenda
   de cada site muda com o tempo. Enquanto não forem conferidas, a lista pode vir vazia, e o Rei simplesmente não sugere eventos.
   ===================================================================== */
(function(raiz){
"use strict";
var CIDADES = { santos:{ nome:"Santos", fontes:[
  { id:"atribuna", nome:"A Tribuna", oficial:false, principal:true, url:"https://www.atribuna.com.br/" },
  { id:"prefeitura", nome:"Prefeitura de Santos", oficial:true, url:"https://www.santos.sp.gov.br/" },
  { id:"sesc", nome:"Sesc Santos", oficial:true, url:"https://www.sescsp.org.br/unidades/santos/" },
  { id:"sympla", nome:"Sympla", oficial:false, url:"https://www.sympla.com.br/eventos/santos-sp" } ] } };
/* palavras → temas do 7entidos (para o Rei saber com qual ponte o evento combina) */
var TEMA_PALAVRAS = { natureza:/parque|trilha|praia|jardim|orquid|aquário|aquario|ecol|natureza|mar\b/i, pessoas:/encontro|roda|baile|comunidade|famíl|famil/i,
  aconchego:/café|cafe|chá|cha\b|culinár|culinar|gastr|receita/i, calma:/medita|yoga|ioga|leitura|exposi|museu|bibliot/i,
  alegria:/show|samba|dança|danca|forró|forro|festa|música|musica|carnaval/i, memoria:/histór|histor|antig|memória|memoria|nostalg|seresta/i };

function jsonLd(html){ var L = [], re = /<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi, m;
  while((m = re.exec(html))){ try{ var j = JSON.parse(m[1].trim()); (Array.isArray(j) ? j : j["@graph"] || [j]).forEach(function(x){ L.push(x); }); }catch(e){} }
  return L; }
function ehEvento(x){ var t = x && x["@type"]; return t && (t === "Event" || /Event$/.test(String(t)) || (Array.isArray(t) && t.some(function(y){ return /Event$/.test(y); }))); }
function texto(v){ return typeof v === "string" ? v : v && (v.name || v["@value"]) || ""; }
function endereco(loc){ if(!loc) return null; var a = loc.address; if(typeof a === "string") return a;
  if(a && (a.streetAddress || a.addressLocality)) return [a.streetAddress, a.addressLocality].filter(Boolean).join(", "); return null; }
function preco(x){ if(x.isAccessibleForFree === true || x.isAccessibleForFree === "true") return "grátis";
  var o = Array.isArray(x.offers) ? x.offers[0] : x.offers; if(!o) return null; var p = o.price != null ? o.price : o.lowPrice;
  if(p === 0 || p === "0" || p === "0.00") return "grátis"; return p != null ? "R$ " + String(p).replace(".", ",") : null; }
function normaliza(x, fonte, hojeISO){
  var nome = texto(x.name).trim(), data = String(x.startDate || "").slice(0, 10), loc = x.location || {}, local = texto(loc.name).trim(), end = endereco(loc), pr = preco(x), link = x.url || null;
  if(!nome || !data || data < hojeISO || !end || !pr) return null;          /* data futura, endereço e preço: obrigatórios */
  var tudo = nome + " " + local; var temas = Object.keys(TEMA_PALAVRAS).filter(function(t){ return TEMA_PALAVRAS[t].test(tudo); });
  return { id:(nome + "|" + data).toLowerCase().replace(/[^a-z0-9|]+/g, "-").slice(0, 90), nome:nome.slice(0, 120), data:data, local:(local || end).slice(0, 120),
    endereco:end.slice(0, 160), preco:pr, link:link, fontes:[fonte.id], oficial:!!fonte.oficial, temas:temas }; }
/* junta tudo, confere e limpa */
function junta(listas, hojeISO){ var por = {};
  listas.forEach(function(L){ L.forEach(function(ev){ var k = ev.id; if(!por[k]) por[k] = ev; else { por[k].fontes = por[k].fontes.concat(ev.fontes.filter(function(f){ return por[k].fontes.indexOf(f) < 0; })); por[k].oficial = por[k].oficial || ev.oficial; } }); });
  return Object.keys(por).map(function(k){ return por[k]; }).filter(function(ev){ return ev.data >= hojeISO && (ev.oficial || ev.fontes.length >= 2); })
    .sort(function(a, b){ return a.data < b.data ? -1 : 1; }); }
/* a rotina semanal: busca, confere e guarda (KV "REI", chave "eventos:<cidade>") */
async function atualiza(env, cidade, hojeISO){
  var C = CIDADES[cidade || "santos"]; if(!C) return [];
  var listas = await Promise.all(C.fontes.map(async function(f){ try{
    var r = await fetch(f.url, { headers:{ "User-Agent":"7entidos-agenda/1.0" }, cf:{ cacheTtl:3600 } }); if(!r.ok) return [];
    var html = await r.text(); return jsonLd(html).filter(ehEvento).map(function(x){ return normaliza(x, f, hojeISO); }).filter(Boolean);
  }catch(e){ return []; } }));
  var L = junta(listas, hojeISO);
  if(env && env.REI) await env.REI.put("eventos:" + (cidade || "santos"), JSON.stringify({ em:new Date().toISOString(), eventos:L }));
  return L; }
async function le(env, cidade, hojeISO){ if(!env || !env.REI) return []; try{ var j = JSON.parse(await env.REI.get("eventos:" + (cidade || "santos")) || "null");
  return ((j && j.eventos) || []).filter(function(ev){ return ev.data >= hojeISO; }); }catch(e){ return []; } }   /* o que já passou some sozinho */
raiz.REI_EVENTOS = { CIDADES:CIDADES, atualiza:atualiza, le:le, _teste:{ jsonLd:jsonLd, normaliza:normaliza, junta:junta } };
})(typeof self !== "undefined" ? self : globalThis);
