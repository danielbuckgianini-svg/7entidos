// 24/12 · Quantos abriram e quantos resgataram (/natal/numeros/#TOKEN.CHAVE). Só quantidade; atualiza sozinho a cada minuto.
(function () {
  var URL_N = "https://7entidos-pagamentos.buck-0ab.workers.dev/natal/unico/numeros";
  var $ = function (id) { return document.getElementById(id); };
  var bruto = (location.hash || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  function barra(id, parte, todo) { $(id).style.width = (todo ? Math.min(100, Math.round(100 * parte / todo)) : 0) + "%"; }
  function el(tag, classe, texto) { var e = document.createElement(tag); if (classe) e.className = classe; if (texto != null) e.textContent = texto; return e; }
  function cartao(k, total) {
    var c = el("div", "cartao placar"), ab = k.pronto.abertos + k.pessoal.abertos, re = k.pronto.resgatados + k.pessoal.resgatados;
    c.appendChild(el("h2", "", "Link " + k.de));
    var dupla = el("div", "dupla");
    [[ab, "abriram"], [re, "resgataram"]].forEach(function (x) { var q = el("div"); q.appendChild(el("b", "", x[0])); q.appendChild(el("span", "", x[1])); dupla.appendChild(q); });
    c.appendChild(dupla);
    var b = el("div", "barra"), i = el("i"); i.style.width = (ab ? Math.round(100 * re / ab) : 0) + "%"; b.appendChild(i); c.appendChild(b);
    if (k.pessoal.abertos) c.appendChild(el("span", "conta", "Prontos: " + k.pronto.abertos + " · Personalizados: " + k.pessoal.abertos));
    return c;
  }
  function buscar() {
    fetch(URL_N, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ t: bruto.slice(0, 12), x: bruto.slice(12) }) })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d || !d.ok) { $("recado-numeros").textContent = d && d.erro === "nao_disponivel" ? "Endereço incompleto, ou a linha do Cloudflare ainda não foi colada." : "Não deu certo agora. Tente de novo em 1 minuto."; return; }
        $("n-abertos").textContent = d.abertos; barra("b-abertos", d.abertos, d.limite);
        $("c-abertos").textContent = "de " + d.limite + " no total, somando todos os links";
        $("por-link").innerHTML = "";
        Object.keys(d.links).forEach(function (l) { $("por-link").appendChild(cartao(d.links[l], d.abertos)); });
        $("situacao").textContent = d.encerrado ? "O prazo terminou." : d.abertos >= d.limite ? "Os presentes acabaram." : "Restam " + (d.limite - d.abertos) + " presentes até 23h59.";
        $("numeros").hidden = false;
        $("recado-numeros").textContent = "Atualizado às " + new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
      })
      .catch(function () { $("recado-numeros").textContent = "Sem internet agora."; });
  }
  $("atualizar").addEventListener("click", buscar);
  buscar(); setInterval(function () { if (!document.hidden) buscar(); }, 60000);
})();
