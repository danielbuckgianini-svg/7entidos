/* =====================================================================
   7entidos · WORKER "7entidos-rei" (Cloudflare) · o Coringa Rei no servidor
   Este é o roteador. Para publicar colando no painel do Cloudflare, rode:  bash servidor-rei/montar.sh
   (ele junta rei-logica.js + eventos.js + este arquivo em servidor-rei/worker.js).
   NENHUMA chave aqui. Precisa só de:
     - um armazenamento KV chamado REI (Workers KV), ligado ao Worker com o nome "REI";
     - um gatilho semanal (Cron Trigger), por exemplo "0 9 * * 1" (toda segunda, 6h da manhã em Brasília), para os eventos.
   Rotas:
     POST /rei/sugestoes   corpo: { pontes, rotina, historico, sensacoes, manha, nasc:{d,m,a}, hoje:{data,diaSemana}, escolhidos, cidade, fios }
                           responde: { sugestoes:[5], termometro, memoria, extras, serie, cartinha }   (o degrau nunca volta para o app)
     GET  /rei/eventos?cidade=santos   a lista conferida (só para conferência)
   Só aceita chamadas do site 7entidos (e da prévia).
   ===================================================================== */
var ORIGENS = /^https:\/\/(www\.)?7entidos\.com\.br$/;
function cors(origem){ return { "Access-Control-Allow-Origin":ORIGENS.test(origem || "") ? origem : "https://7entidos.com.br", "Access-Control-Allow-Methods":"GET, POST, OPTIONS",
  "Access-Control-Allow-Headers":"Content-Type", "Content-Type":"application/json; charset=utf-8" }; }
function hojeBR(){ return new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10); }
async function climaSantos(){ try{ var r = await fetch("https://api.open-meteo.com/v1/forecast?latitude=-23.96&longitude=-46.33&current=precipitation,weather_code&timezone=America%2FSao_Paulo");
  var j = await r.json(); var c = j.current || {}; return { chuva:(c.precipitation || 0) > 0.2 || (c.weather_code >= 51 && c.weather_code <= 99) }; }catch(e){ return null; } }
export default {
  async fetch(request, env){
    var url = new URL(request.url), h = cors(request.headers.get("Origin"));
    if(request.method === "OPTIONS") return new Response(null, { headers:h });
    if(url.pathname === "/rei/sugestoes" && request.method === "POST"){
      var ctx = {}; try{ ctx = await request.json(); }catch(e){}
      var hoje = (ctx.hoje && ctx.hoje.data) || hojeBR();
      ctx.hoje = Object.assign({ data:hoje, diaSemana:new Date(hoje + "T12:00:00").getDay() }, ctx.hoje || {});
      ctx.eventos = await REI_EVENTOS.le(env, ctx.cidade || "santos", hoje);
      ctx.clima = await climaSantos();
      var r = REI.sugere(ctx); delete r.degrau;
      return new Response(JSON.stringify(r), { headers:h }); }
    if(url.pathname === "/rei/eventos" && request.method === "GET"){
      return new Response(JSON.stringify(await REI_EVENTOS.le(env, url.searchParams.get("cidade") || "santos", hojeBR())), { headers:h }); }
    return new Response(JSON.stringify({ ok:true, servico:"7entidos-rei", versao:REI.versao }), { headers:h });
  },
  async scheduled(evento, env, ctx){ ctx.waitUntil(REI_EVENTOS.atualiza(env, "santos", hojeBR())); }
};
