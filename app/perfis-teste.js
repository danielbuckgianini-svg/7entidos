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
if(!(typeof TESTE_PREVIA!=="undefined"&&TESTE_PREVIA)) return;   /* 10/12 noite: ferramenta de teste, só no link da prévia (a versão nova está no ar para todas) */
var K = "sete_perfis_teste", IR = "sete_perfil_ir_f6";
var DA_FASE6_EM_DIANTE = ["7e_fase6", "7e_fase6_ak", "7e_pontes", "7e_f7e", "7e_f6nova", "7e_rei", "7e_rei_antes"];   /* 12/12: + a nova Fase 6 (prévia) */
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
/* 08/12 · pedido do Daniel (14:39): trabalhar só nas Fases 6 e 7 sem refazer as Fases 1 a 5 */
function tudo(){ var o = {}; for(var i = 0; i < localStorage.length; i++){ var k = localStorage.key(i); if(k && k.indexOf("7e_") === 0) o[k] = localStorage.getItem(k); } return o; }
function copiaFicha(){ var txt = JSON.stringify({ sete_ficha:1, em:new Date().toISOString(), dados:tudo() });
  var ok = function(){ alert("Ficha copiada (" + Object.keys(tudo()).length + " partes). Também baixei um arquivo com ela."); };
  try{ var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([txt], { type:"application/json" })); a.download = "minha-ficha-7entidos.json"; document.body.appendChild(a); a.click(); a.remove(); }catch(x){}
  if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, ok); else ok(); }
function colaFicha(txt){ var j = null; try{ j = JSON.parse(txt); }catch(x){}
  if(!j || !j.sete_ficha || !j.dados){ alert("Isso não parece uma ficha do 7entidos. Confira se colou o texto inteiro."); return; }
  if(!confirm("Trocar as respostas deste celular pelas da ficha colada?")) return;
  var tira = []; for(var i = 0; i < localStorage.length; i++){ var k = localStorage.key(i); if(k && k.indexOf("7e_") === 0) tira.push(k); }
  tira.forEach(function(k){ localStorage.removeItem(k); });
  Object.keys(j.dados).forEach(function(k){ if(k.indexOf("7e_") === 0) localStorage.setItem(k, j.dados[k]); });
  localStorage.setItem("7e_jornada_teste", "1"); location.replace(location.pathname + "?previa&perfis"); }
function refaz(fase){ var L = fase === 6 ? DA_FASE6_EM_DIANTE : ["7e_f7e"];
  if(!confirm(fase === 6 ? "Apagar só a Fase 6 (e a 7) e começar a Fase 6 de novo? As Fases 1 a 5 ficam." : "Apagar só a Fase 7 e começar de novo pela Chave? As Fases 1 a 6 ficam.")) return;
  L.forEach(function(k){ localStorage.removeItem(k); }); localStorage.setItem("7e_jornada_teste", "1");
  sessionStorage.setItem(IR, fase === 6 ? "1" : "7"); location.replace(location.pathname + "?previa&jornada"); }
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
      '<div class="pf"><b>Trabalhar só nas Fases 6 e 7</b><small>Com as respostas que já estão neste celular.</small>' +
      '<button class="s" type="button" data-a="refaz6">Refazer só a Fase 6</button><button class="s" type="button" data-a="refaz7">Refazer só a Fase 7</button>' +
      '<button class="s" type="button" data-a="tt">Ver o Tira-Teima agora</button>' +
      '<button class="s" type="button" data-a="bau">Ver o baú abrindo e os presentes</button></div>' +
      '<div class="pf"><b>A minha ficha</b><small>Leva as suas respostas para outro navegador ou para a equipe testar. Tem tudo o que você respondeu: não mande para quem não é da equipe.</small>' +
      '<button class="s" type="button" data-a="copia">Copiar minha ficha</button>' +
      '<textarea id="pfCola" rows="3" aria-label="Cole aqui a ficha" placeholder="Cole aqui a ficha copiada" style="width:100%;box-sizing:border-box;min-height:56px;margin-top:10px;border-radius:14px;border:1.5px solid rgba(169,179,209,.5);background:#101a3a;color:#f4ecdc;font:400 18px Manrope,system-ui,sans-serif;padding:12px"></textarea>' +
      '<button type="button" data-a="cola">Colar ficha</button></div>' +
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
      else if(a === "refaz6") refaz(6);
      else if(a === "refaz7") refaz(7);
      else if(a === "tt"){ d.remove(); if(!window.GC || !GC.coringa){ alert("O Tira-Teima ainda não carregou. Recarregue a página."); return; }
        GC.atualiza(); if(!GC.duvidas(GC.FASE_DIMS[5]).length){ GC.coringa(5, GC.FASE_DIMS[5], { demo:true, titulo:"Tira-Teima" }); return; }   /* já tem certeza: modo demonstração, sem gravar nada */
        var fT = "tira-teima-previa-" + Date.now(); GC.coringa(5, GC.FASE_DIMS[5], { fonte:fT }).then(function(n){ var rg = (GC.estado().coringas || {})[fT] || {}; if(n === 0 && !rg.pulou && !document.getElementById("gccor")) GC.coringa(5, GC.FASE_DIMS[5], { demo:true, titulo:"Tira-Teima" }); }); }
      else if(a === "bau"){ d.remove(); if(typeof window.f7eDemoRitual !== "function"){ alert("A Fase 7 ainda não carregou. Recarregue a página."); return; } window.f7eDemoRitual(); }
      else if(a === "copia") copiaFicha();
      else if(a === "cola") colaFicha(document.getElementById("pfCola").value);
      else if(a === "persona") aplica(personas[i].dados);
      else if(a === "fecha"){ d.remove(); history.replaceState && history.replaceState(null, "", location.pathname + location.search.replace(/[?&]perfis\b/, "").replace(/^&/, "?")); }
    }; });
  });
}
window.perfisTeste = painel;
/* selo da versão da prévia (pedido do Daniel: saber que a prévia foi mesmo atualizada): vai dentro da barra da prévia, ao lado de "PRÉVIA". */
var SELO = "Atualizado 11/12 · Noite que acende";
function selo(){ var bar = document.getElementById("prevnav"); if(!bar){ if((selo.n = (selo.n || 0) + 1) < 20) setTimeout(selo, 500); return; }
  if(document.getElementById("seloPrev")) return; var d = document.createElement("b"); d.id = "seloPrev"; d.textContent = SELO;
  var b0 = bar.querySelector("b"); if(b0) b0.after(d); else bar.prepend(d); }
function inicio(){
  selo();
  if(/[?&]perfis\b/.test(location.search)) return painel();
  var ir = sessionStorage.getItem(IR);
  if(ir === "1"){ sessionStorage.removeItem(IR);
    setTimeout(function(){ try{ if(typeof window.f6Validacao === "function") window.f6Validacao(); }catch(x){} }, 1500); }
  if(ir === "7"){ sessionStorage.removeItem(IR);
    setTimeout(function(){ try{ if(typeof window.f7Chave === "function") window.f7Chave(); }catch(x){} }, 1500); }
}
if(document.readyState === "complete") inicio(); else window.addEventListener("load", inicio);
})();
