/* =====================================================================
   7entidos · SÓ NA PRÉVIA · PERFIS DE TESTE (Bloco 6, pedido do Daniel 08/12 12h34)
   Atalho escondido: /app/?previa&perfis  (não aparece em nenhuma tela; fora da prévia este arquivo não faz nada,
   e a versão das lojas não abre a prévia).
   - "Guardar este celular como perfil": guarda as respostas das Fases 1 a 5 que estão neste celular (todas as chaves "7e_").
   - Cada perfil: "Ir para a Fase 6" (carrega o perfil, apaga só a Fase 6 e a Fase 7 e abre a Fase 6) e "Apagar".
   - Perfis prontos: as 5 personas inventadas do teste (arquivo perfis-personas.json). Ninguém real.
   Os perfis ficam em "sete_perfis_teste" (sem o "7e_" no começo, para o "zero" da jornada não apagar).
   ===================================================================== */
(function(){
if(typeof PREVIA === "undefined" || !PREVIA) return;
var K = "sete_perfis_teste", IR = "sete_perfil_ir_f6";
var DA_FASE6_EM_DIANTE = ["7e_fase6", "7e_fase6_ak", "7e_pontes", "7e_f7e"];
function ler(){ try{ return JSON.parse(localStorage.getItem(K) || "[]") || []; }catch(x){ return []; } }
function grava(L){ try{ localStorage.setItem(K, JSON.stringify(L)); return true; }catch(x){ alert("Não coube no celular. Apague um perfil e tente de novo."); return false; } }
function e(t){ return String(t == null ? "" : t).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
function fotografa(){ var o = {}; for(var i = 0; i < localStorage.length; i++){ var k = localStorage.key(i); if(k && k.indexOf("7e_") === 0 && DA_FASE6_EM_DIANTE.indexOf(k) < 0) o[k] = localStorage.getItem(k); } return o; }
function aplica(dados){
  var tira = []; for(var i = 0; i < localStorage.length; i++){ var k = localStorage.key(i); if(k && k.indexOf("7e_") === 0) tira.push(k); }
  tira.forEach(function(k){ localStorage.removeItem(k); });
  Object.keys(dados || {}).forEach(function(k){ if(k.indexOf("7e_") === 0 && DA_FASE6_EM_DIANTE.indexOf(k) < 0) localStorage.setItem(k, dados[k]); });
  localStorage.setItem("7e_jornada_teste", "1");
  sessionStorage.setItem(IR, "1");
  location.replace(location.pathname + "?previa&jornada");
}
var personas = null;
function carregaPersonas(){ if(personas) return Promise.resolve(personas);
  var src = ((typeof NO_SITE !== "undefined" && NO_SITE) ? "/app/" : "") + "perfis-personas.json?v=1";
  return fetch(src).then(function(r){ return r.ok ? r.json() : []; }).catch(function(){ return []; }).then(function(L){ personas = L || []; return personas; }); }

var css = document.createElement("style");
css.textContent = "#perfisT{position:fixed;inset:0;z-index:99999;background:#0b1430;color:#f4ecdc;overflow:auto;padding:20px 16px 40px;font:400 18px/1.4 Manrope,system-ui,sans-serif}" +
 "#perfisT h2{font:600 26px/1.2 Fraunces,Georgia,serif;margin:0 0 6px}#perfisT p{margin:6px 0 12px}" +
 "#perfisT .pf{border:1.5px solid rgba(169,179,209,.4);border-radius:16px;padding:12px;margin:10px 0}#perfisT .pf b{display:block;font-size:20px}" +
 "#perfisT .pf small{display:block;font-size:18px;color:#c9d1ea}" +
 "#perfisT button{all:unset;cursor:pointer;box-sizing:border-box;min-height:56px;padding:0 14px;border-radius:14px;display:inline-flex;align-items:center;justify-content:center;font-weight:800;font-size:18px;background:#203064;border:1.5px solid rgba(169,179,209,.4);margin:8px 8px 0 0}" +
 "#perfisT button.s{background:#f5c542;color:#15110a;border-color:#f5c542}" +
 "#perfisT input{width:100%;box-sizing:border-box;min-height:56px;border-radius:14px;border:1.5px solid rgba(169,179,209,.5);background:#101a3a;color:#f4ecdc;font:400 18px Manrope,system-ui,sans-serif;padding:12px}";
document.head.appendChild(css);

function painel(){
  var d = document.getElementById("perfisT"); if(!d){ d = document.createElement("div"); d.id = "perfisT"; document.body.appendChild(d); }
  var L = ler();
  carregaPersonas().then(function(P){
    d.innerHTML = '<h2>Perfis de teste</h2><p>Só na prévia. Ninguém vê isto no app das lojas.</p>' +
      '<div class="pf"><b>Guardar este celular como perfil</b><small>Guarda as respostas das Fases 1 a 5 que estão aqui agora.</small>' +
      '<input id="pfNome" maxlength="40" placeholder="Nome do perfil" aria-label="Nome do perfil"><button class="s" type="button" data-a="salva">Guardar</button></div>' +
      '<p><b>Os seus perfis</b></p>' + (L.length ? L.map(function(p, i){ return '<div class="pf"><b>' + e(p.nome) + '</b><small>Guardado em ' + e(new Date(p.em).toLocaleString("pt-BR")) + '</small>' +
        '<button class="s" type="button" data-a="ir" data-i="' + i + '">Ir para a Fase 6</button><button type="button" data-a="apaga" data-i="' + i + '">Apagar</button></div>'; }).join("") : '<p>Nenhum perfil guardado ainda.</p>') +
      (P.length ? '<p><b>Perfis prontos (personas inventadas)</b></p>' + P.map(function(p, i){ return '<div class="pf"><b>' + e(p.nome) + '</b><small>' + e(p.quem || "") + '</small>' +
        '<button class="s" type="button" data-a="persona" data-i="' + i + '">Ir para a Fase 6</button></div>'; }).join("") : '') +
      '<button type="button" data-a="fecha">Fechar</button>';
    d.querySelectorAll("button").forEach(function(b){ b.onclick = function(){ var a = b.dataset.a, i = +b.dataset.i, L2 = ler();
      if(a === "salva"){ var nome = (document.getElementById("pfNome").value || "").trim() || ("Perfil " + (L2.length + 1));
        L2.push({ nome:nome, em:Date.now(), dados:fotografa() }); if(grava(L2)) painel(); }
      else if(a === "apaga"){ if(confirm("Apagar o perfil " + L2[i].nome + "?")){ L2.splice(i, 1); grava(L2); painel(); } }
      else if(a === "ir") aplica(L2[i].dados);
      else if(a === "persona") aplica(personas[i].dados);
      else if(a === "fecha"){ d.remove(); history.replaceState && history.replaceState(null, "", location.pathname + location.search.replace(/[?&]perfis\b/, "").replace(/^&/, "?")); }
    }; });
  });
}
window.perfisTeste = painel;
/* selo da versão da prévia (pedido do Daniel: saber que a prévia foi mesmo atualizada). Fica no topo e não bloqueia toques. */
var SELO = "Atualizado 08/12 · Blocos 1 a 6";
function selo(){ if(document.getElementById("seloPrev")) return; var d = document.createElement("div"); d.id = "seloPrev"; d.textContent = SELO;
  d.style.cssText = "position:fixed;right:8px;top:6px;z-index:9990;pointer-events:none;opacity:.9;background:rgba(11,20,48,.85);color:#f5c542;font:700 18px Manrope,system-ui,sans-serif;padding:6px 12px;border-radius:999px;border:1px solid #f5c542;cursor:pointer";
  d.onclick = function(){ d.remove(); }; document.body.appendChild(d); }
function inicio(){
  selo();
  if(/[?&]perfis\b/.test(location.search)) return painel();
  if(sessionStorage.getItem(IR) === "1"){ sessionStorage.removeItem(IR);
    setTimeout(function(){ try{ if(typeof window.f6Validacao === "function") window.f6Validacao(); }catch(x){} }, 1500); }
}
if(document.readyState === "complete") inicio(); else window.addEventListener("load", inicio);
})();
