/* =====================================================================
   7entidos · ESCONDER OS BOTÕES DE TESTE (06/12) · SÓ NA PRÉVIA
   Na prévia, os balões "Liberação", "Planos", "Validar a prévia" e o "Modo teste" ficavam por cima da tela no celular.
   Um botão discreto no canto de baixo, à esquerda, recolhe todos eles ("Esconder teste") e mostra de novo ("Mostrar teste").
   Com o link ?previa&limpo eles já começam recolhidos. A escolha vale enquanto a aba estiver aberta.
   ===================================================================== */
(function(){
if(!(typeof TESTE_PREVIA!=="undefined"&&TESTE_PREVIA)) return;   /* 10/12 noite: ferramenta de teste, só no link da prévia (a versão nova está no ar para todas) */
var CH = "7e_teste_oculto";
var css = document.createElement("style");
css.textContent =
  "body.teste-oculto #libbtn,body.teste-oculto #pl-prev,body.teste-oculto .vbtn,body.teste-oculto #rgbarra,body.teste-oculto #rgteste,body.teste-oculto #florteste{display:none!important}" +
  "#limpabtn{all:unset;position:fixed;left:8px;bottom:calc(8px + env(safe-area-inset-bottom));z-index:9995;cursor:pointer;box-sizing:border-box;min-height:56px;padding:0 14px;" +
  "display:flex;align-items:center;gap:6px;border-radius:99px;background:rgba(10,17,40,.72);color:#f4ecdc;border:1px solid rgba(244,236,220,.3);font:700 18px Manrope,system-ui,sans-serif;opacity:.75}" +
  "#limpabtn:focus-visible{outline:3px solid #f5c542;outline-offset:2px;opacity:1}" +
  "body{padding-bottom:calc(80px + env(safe-area-inset-bottom))}";   /* 06/12: espaço no fim da página para o botão não cobrir o último botão da tela */
document.head.appendChild(css);
function oculto(){ try{ var v = sessionStorage.getItem(CH); if(v != null) return v === "1"; }catch(e){} return /[?&]limpo\b/.test(location.search); }
function aplica(){ var o = oculto(); document.body.classList.toggle("teste-oculto", o);
  var b = document.getElementById("limpabtn"); if(b){ b.textContent = o ? "🧪 Teste" : "Esconder teste"; b.setAttribute("aria-label", o ? "Mostrar os botões de teste" : "Esconder os botões de teste"); b.setAttribute("aria-pressed", String(o)); } }
function poe(){ if(!document.body || document.getElementById("limpabtn")) return;
  var b = document.createElement("button"); b.id = "limpabtn"; b.type = "button";
  b.onclick = function(){ try{ window.click && window.click(); }catch(e){} try{ sessionStorage.setItem(CH, oculto() ? "0" : "1"); }catch(e){} aplica(); };
  document.body.appendChild(b); aplica(); }
if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", poe); else poe();
})();
