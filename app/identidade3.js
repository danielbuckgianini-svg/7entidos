/* =====================================================================
   7entidos · IDENTIDADE NOVA · BLOCO 3 · TELAS DE ESCOLHA E FOTOS (10/12, Sala 33) · SÓ NA PRÉVIA
   Pedido do Daniel: "muito espaço vazio, aumenta a foto". Regras do Bloco 3:
   1) Nome da foto EMBAIXO da foto, nunca por cima (Fase 1, jogos da Fase 2, Fases 3 a 5).
   2) Foto escolhida: borda na cor de ação do horário + brilho suave; nada pisca, nada voa.
   3) Pergunta com o nome dela ("O que te faz bem de olhar, Yara?").
   4) Os 7 quadradinhos viram a linha dos 7 sentidos com o nome do sentido atual ("Visão · 1 de 7 sentidos").
   5) Medalhão fora das telas de escolha (fica na abertura, no ícone e na carta de fim de fase).
   As cores vêm das três luzes (luzes.js: --luz-cartao, --luz-borda, --luz-texto, --luz-acao).
   ===================================================================== */
(function(){
if(typeof PREVIA === "undefined" || !PREVIA) return;

function esc3(t){ return String(t == null ? "" : t).replace(/[&<>"']/g, function(c){ return { "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]; }); }
function nome3(){ try{ return typeof NOME === "function" ? NOME() : ""; }catch(e){ return ""; } }

/* o topo da tela de escolha: a linha dos 7 sentidos + a pergunta com o nome dela */
function topoEscolha(s, i){
  const feitos = SENT.map(x => x.o.indexOf(resp["gosto_" + x.id]) >= 0);   /* igual ao mosaico antigo: só conta uma opção que existe */
  const linha = SENT.map((x, k) => `<i class="${k === i ? "agora" : feitos[k] ? "feito" : ""}"></i>`).join("");
  const n = nome3(), q = n ? String(s.q).replace(/\?\s*$/, "") + ", " + esc3(n) + "?" : esc3(s.q);
  return `<div class="id3-topo"><div class="id3-linha" role="img" aria-label="${esc3(s.s)}, ${i + 1} de 7 sentidos">${linha}</div>
    <p class="id3-onde"><b>${esc3(s.s)}</b> · ${i + 1} de 7 sentidos</p></div><h2 class="id3-q">${q}</h2>`;
}
window.ID3 = { topoEscolha:topoEscolha };

const css = document.createElement("style");
css.textContent = `
/* topo: linha fina dos 7 sentidos, sem quadradinhos vazios */
.id3-topo{max-width:520px;margin:0 auto 6px}
.id3-linha{display:flex;gap:6px;margin:0 2px 8px}
.id3-linha i{flex:1;height:6px;border-radius:6px;background:var(--luz-borda,#2e3a78)}
.id3-linha i.feito{background:var(--luz-acao,#f2b84b);opacity:.55}
.id3-linha i.agora{background:var(--luz-acao,#f2b84b)}
.id3-onde{margin:0;font-size:18px;line-height:1.4;text-align:left;color:var(--luz-texto,#f4ead8)}
.id3-onde b{font-weight:800}
.id3-q{font-size:clamp(26px,7.4vw,32px)!important;line-height:1.2;text-align:left;margin:6px auto 14px!important;max-width:520px}

/* fotos grandes, nome embaixo, sem faixa escura por cima */
.id3g{gap:12px!important;max-width:520px}
.id3g .fcard{gap:0}
.id3g .foto{aspect-ratio:auto!important;display:flex!important;flex-direction:column;border-radius:20px;background:var(--luz-cartao,#1b2457)!important;border:2px solid var(--luz-borda,#2e3a78)!important;box-shadow:none!important;transition:none!important}
.id3g .foto img{aspect-ratio:4/5!important;width:100%;height:auto!important;transition:none!important}
.id3g .foto:hover img{transform:none}
.id3g .foto .nm{position:static!important;background:none!important;text-shadow:none!important;color:var(--luz-texto,#f4ead8)!important;padding:10px 12px 12px!important;font-size:19px!important;font-weight:700;line-height:1.25}
.id3g .foto.sel{border-color:var(--luz-acao,#f2b84b)!important;box-shadow:0 0 0 2px var(--luz-acao,#f2b84b),0 0 24px -6px var(--luz-acao,#f2b84b)!important}

/* a mesma regra nas outras telas de escolha com foto (Fase 2 · texturas, Fases 3 a 5) */
.f2j-tex button{aspect-ratio:auto!important;display:flex!important;flex-direction:column;background:var(--luz-cartao,#1b2457)!important;border:2px solid var(--luz-borda,#2e3a78)!important;box-shadow:none!important}
.f2j-tex img{aspect-ratio:4/5;height:auto!important}
.f2j-tex span{position:static!important;background:none!important;color:var(--luz-texto,#f4ead8)!important;text-shadow:none!important;padding:10px 12px 12px!important;font-weight:700!important}
.f2j-tex button.sel{border-color:var(--luz-acao,#f2b84b)!important;box-shadow:0 0 0 2px var(--luz-acao,#f2b84b),0 0 24px -6px var(--luz-acao,#f2b84b)!important}
.rg-opf{position:relative;background:var(--luz-cartao,#1b2457)!important}
.rg-opf .rg-cap{position:static!important;padding:10px 12px 12px!important;background:none!important;color:var(--luz-texto,#f4ead8)!important;text-shadow:none!important;font-weight:700!important}
.rg-opf.sel,.rg-opf.mais{box-shadow:0 0 0 3px var(--luz-acao,#f2b84b),0 0 24px -6px var(--luz-acao,#f2b84b)!important}
.ti-gal small{position:static!important;background:none!important;color:var(--luz-texto,#f4ead8)!important;font-size:18px!important;line-height:1.2;padding:6px 4px!important}
.ti-gal button{display:flex!important;flex-direction:column;background:var(--luz-cartao,#1b2457)}

/* nada pisca nas telas de escolha */
.id3g *, .f2j-tex *, .rg-opf *{animation:none!important}
`;
document.head.appendChild(css);
})();
