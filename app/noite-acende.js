/* =====================================================================
   7entidos · NOITE QUE ACENDE · ETAPA C · BLOCO 1 (11/12, Sala 33)
   Pendência ordem-sala33-mescla-azul-acolhedor-1112 · ok do Daniel 09h41 (telas e perspectiva C) e 09h42 (subir no oficial).
   Desenho do Bento: https://claude.ai/artifact/QPhpVyB1y2RpHGcMeu18NQ (telas 6, 9, 10 e 13; regras .p3).
   SÓ VISUAL. Não muda regra, ordem, texto das fases, preço nem pagamento.
   1) Fundo azul-noite no lugar da Cafuné (o luzes.js passa a abrir na luz "noite"; a Cafuné sai sozinha).
   2) Perspectiva C: luz e camadas nas fotos, botões e cartões; inclinação só no duelo (Fase 5) e no caminho.
      Texto nunca inclina.
   3) Rótulos dentro das fotos em pílula escura firme, 18 px negrito (pedido do Daniel 09h13).
   4) Baú recortado (bau/bau-N-r.webp, sem o quadrado de fundo e sem a máscara redonda).
   5) Tela do CAMINHO (tela 10): sobe da Fase 1 até o baú. Abre pelo botão "Ver o meu caminho" na volta (Início)
      e ao tocar no topo das fases. Nomes das fases e frases: só os que já existem no app e no desenho aprovado.
   Liga com NOITE_ACENDE (index.html): prévia agora; oficial quando NOITE_NO_AR = true.
   ===================================================================== */
(function(){
if(typeof NOITE_ACENDE === "undefined" || !NOITE_ACENDE) return;
var H = document.documentElement; H.classList.add("noiteA");
try{ localStorage.setItem("7e_noite", "1"); }catch(x){}   /* a página sem internet (offline.html) usa o texto novo */
var PASTA = (typeof NO_SITE !== "undefined" && NO_SITE) ? "/app/" : "";
var CALMO = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- 2 e 3) perspectiva C + rótulos ---------- */
var FOTOS = ".foto,.rg-opf,.ti-uma,.ti-gal>button,.f6-op,.cf-esc,.sx-ft,.cj-foto,.f2j-tex,.f2j-seu,.f7c-foto,.viag,.rsm-v,.tex,.pc";
var css = document.createElement("style"); css.id = "noite-acende-css";
css.textContent =
/* 11/12 · a Fraunces e a Nunito Sans vêm do próprio app (não dependem do Google nem da internet) */
"@font-face{font-family:Fraunces;font-weight:300 900;font-display:swap;src:url(" + PASTA + "fontes/fraunces-wght.woff2) format('woff2')}" +
"@font-face{font-family:'Space Mono';font-weight:300 900;font-display:swap;src:url(" + PASTA + "fontes/nunito-sans-wght.woff2) format('woff2')}" +   /* 11/12 · sem letra de máquina: na Noite, a "Space Mono" do app vira a Nunito Sans */
"html.noiteA .rot,html.noiteA .nomesent,html.noiteA .pt-rot,html.noiteA .grupoc,html.noiteA .gcard .titc,html.noiteA .f3dia,html.noiteA .scol small,html.noiteA .rsm-d>b,html.noiteA .ph-canva b,html.noiteA .jeito-rot,html.noiteA .saborear .passo3,html.noiteA .rg-brisa b,html.noiteA .duracao,html.noiteA .nivel,html.noiteA .faltam,html.noiteA .rodada,html.noiteA .olhos,html.noiteA .conta{text-transform:none!important;letter-spacing:0!important}" +
"html.noiteA .olhos,html.noiteA .rodada,html.noiteA .saborear .seg,html.noiteA .grupoc,html.noiteA .scol small,html.noiteA .f3dia,html.noiteA .rot{font-size:18px!important}" +
"@font-face{font-family:'Nunito Sans';font-weight:300 900;font-display:swap;src:url(" + PASTA + "fontes/nunito-sans-wght.woff2) format('woff2')}" +
/* fotos: sombra longa (saem do azul) + fio de luz na borda de cima */
"html.noiteA " + FOTOS.split(",").join(",html.noiteA ") + "{box-shadow:0 2px 3px rgba(0,0,0,.45),0 22px 34px -12px rgba(0,0,0,.85)!important;outline:1px solid rgba(255,255,255,.16);outline-offset:-1px}" +
"html.noiteA .rg-opf{border-top-color:rgba(255,255,255,.45)!important}" +
"html.noiteA .rg-opf.sel,html.noiteA .rg-opf.mais,html.noiteA .ti-gal>button.sel{box-shadow:0 0 0 4px #f5c542,0 0 26px rgba(245,197,66,.55),0 22px 34px -12px rgba(0,0,0,.85)!important}" +
/* rótulo dentro da foto: pílula escura firme + degradê forte */
"html.noiteA .rg-opf .rg-cap{background:linear-gradient(180deg,transparent,rgba(5,8,26,.92) 70%);text-shadow:none;padding:40px 10px 10px;display:flex}" +
"html.noiteA .rg-opf .rg-cap{font-size:0}" +
"html.noiteA .rg-opf .rg-cap::before{content:attr(data-t);display:inline-block;background:rgba(5,8,26,.88);color:#fff;font-weight:900;font-size:18px;line-height:1.2;padding:6px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.14);box-shadow:0 6px 14px -4px rgba(0,0,0,.8)}" +
/* botão principal: dourado com relevo de metal */
"html.noiteA #palco .btn:not(.sec),html.noiteA .btn.cta{background:linear-gradient(180deg,#ffe082 0%,#f5c542 46%,#dca52a 100%)!important;color:#17120a!important;border-color:#dca52a!important;" +
  "box-shadow:inset 0 1.5px 0 rgba(255,255,255,.8),inset 0 -3px 0 rgba(130,84,0,.3),0 4px 0 #a9791a,0 16px 24px -8px rgba(0,0,0,.75)!important;text-shadow:none!important}" +
"html.noiteA #palco .btn:not(.sec):active{transform:translateY(3px);box-shadow:inset 0 1.5px 0 rgba(255,255,255,.8),0 1px 0 #a9791a,0 8px 14px -8px rgba(0,0,0,.75)!important}" +
"html.noiteA #palco .btn.seta:not(.sec)::after{content:\" →\"}" +
/* botão secundário: vidro com luz em cima */
"html.noiteA #palco .btn.sec,html.noiteA #palco button.sec{background:linear-gradient(180deg,rgba(255,255,255,.16),rgba(255,255,255,.04))!important;box-shadow:inset 0 1.5px 0 rgba(255,255,255,.35),0 10px 20px -8px rgba(0,0,0,.7)!important}" +
/* duelo da Fase 5: as duas fotos se abrem como um livro em volta do "ou" */
"html.noiteA .ti-par{position:relative;perspective:900px}" +
"html.noiteA .ti-par>*:first-child{transform:rotateY(9deg);transform-origin:100% 50%}" +
"html.noiteA .ti-par>*:nth-child(2){transform:rotateY(-9deg);transform-origin:0 50%}" +
"html.noiteA .ti-par>.rg-opf:active{transform:none}" +
"html.noiteA .ti-par .rg-opf .rg-ft{aspect-ratio:1/2}" +
"html.noiteA .ti-par::after{content:\"ou\";position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:3;width:56px;height:56px;border-radius:50%;background:#0a1128;border:2.5px solid #f5c542;display:grid;place-items:center;font:italic 600 22px Fraunces,Georgia,serif;color:#f5c542;pointer-events:none;" +
  "box-shadow:0 0 0 5px rgba(10,17,40,.6),0 0 22px rgba(245,197,66,.55),0 10px 16px -4px #000}" +
/* baú recortado: sem quadrado, sem máscara redonda, com luz saindo dele */
"html.noiteA .bau img{width:104px;height:auto;object-fit:contain;border-radius:0;-webkit-mask-image:none;mask-image:none;filter:drop-shadow(0 6px 6px rgba(0,0,0,.6))}" +
"html.noiteA .bau img.b1{filter:drop-shadow(0 0 10px rgba(245,197,66,.6)) drop-shadow(0 6px 6px rgba(0,0,0,.6)) brightness(1.06)}" +
"html.noiteA .bau{background:rgba(16,26,58,.75);border-color:rgba(245,197,66,.45);box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 14px 24px -12px #000}" +
"html.noiteA .bau-grande{-webkit-mask-image:none;mask-image:none;filter:drop-shadow(0 0 28px rgba(245,197,66,.45)) drop-shadow(0 18px 16px rgba(0,0,0,.65))}" +
/* ---------- bloco 2: cartão creme onde ela lê + pergunta grande (telas 6, 7 e 8) ---------- */
"html.noiteA .rg-opf.pior{opacity:.55;box-shadow:none!important}" +
"html.noiteA .f6k-fotos .rg-ft{aspect-ratio:4/5}" +
/* 11/12 · Augusto 2/4: frases longas = foto larga com pílula curta + a frase embaixo; "Nenhuma das duas" como botão de texto; fecho com 3 fotos em leque */
"html.noiteA .f6k-fotos:has(.f6k-longa){grid-template-columns:1fr!important}" +
"html.noiteA .f6k-longa .rg-ft{aspect-ratio:5/2!important}" +
"html.noiteA .f6k-longa{display:flex;flex-direction:column;height:auto!important}" +
"html.noiteA .f6k-longa .rg-cap{position:absolute;bottom:auto;top:0;background:none;padding:10px}" +
"html.noiteA .f6k-txt{display:block;padding:12px 14px 14px;font:600 19px/1.35 'Nunito Sans',system-ui,sans-serif;color:#f4ecdc;text-align:left;background:#111b3d}" +
"html.noiteA .f6k-nenhuma{grid-column:1/-1;width:100%;margin-top:4px}" +
"html.noiteA .f6k-fotoq{max-width:460px;margin:8px auto 14px;aspect-ratio:5/2;border-radius:20px;overflow:hidden;box-shadow:0 18px 40px rgba(0,0,0,.45)}" +
"html.noiteA .f6k-fotoq img{width:100%;height:100%;object-fit:cover;display:block}" +
"html.noiteA .f6k-leque{position:relative;height:230px;max-width:420px;margin:18px auto 8px}" +
"html.noiteA .f6k-leque figure{position:absolute;top:10px;left:50%;width:46%;margin:0;aspect-ratio:4/5;border-radius:16px;overflow:hidden;border:3px solid #f4ecdc;box-shadow:0 16px 34px rgba(0,0,0,.5);transform-origin:50% 120%}" +
"html.noiteA .f6k-leque figure img{width:100%;height:100%;object-fit:cover;display:block}" +
"html.noiteA .f6k-leque figure span{position:absolute;left:6px;right:6px;bottom:8px;background:rgba(10,17,40,.82);color:#f4ecdc;font:700 18px/1.15 'Nunito Sans',system-ui,sans-serif;padding:4px 6px;border-radius:14px;text-align:center;white-space:normal;overflow-wrap:anywhere}" +   /* 12/12 · erro 10.4: "Gente quer..." saía cortado */
"html.noiteA .f6k-leque:not(.n1) figure:nth-child(1) span{right:52%;left:4px;padding:4px 4px}html.noiteA .f6k-leque.n3 figure:nth-child(3) span,html.noiteA .f6k-leque.n2 figure:nth-child(2) span{left:52%;right:4px;padding:4px 4px}" +   /* 12/12 · erro 10.4: o nome das fotos dos lados ficava embaixo da foto do meio ("Gente quer...") */
"html.noiteA .f6k-leque figure:nth-child(1){transform:translateX(-50%) rotate(-12deg) translateX(-38%)}" +
"html.noiteA .f6k-leque figure:nth-child(2){transform:translateX(-50%);z-index:2}" +
"html.noiteA .f6k-leque figure:nth-child(3){transform:translateX(-50%) rotate(12deg) translateX(38%)}" +
"html.noiteA .f6k-leque.n1 figure:nth-child(1){transform:translateX(-50%)}" +
"html.noiteA .f6k-leque.n2 figure:nth-child(1){transform:translateX(-50%) rotate(-7deg) translateX(-30%)}html.noiteA .f6k-leque.n2 figure:nth-child(2){transform:translateX(-50%) rotate(7deg) translateX(30%)}" +
"html.noiteA .f6k-aspas{font:500 22px/1.35 Fraunces,Georgia,serif;color:#f4ecdc;max-width:440px;margin:10px auto 6px;text-align:center}" +
"html.noiteA .f6k-bau{color:#f5c542;font-weight:700;font-size:19px;text-align:center;margin:0 0 14px}" +
"html.noiteA .na-pg{font:600 32px/1.12 Fraunces,Georgia,serif;text-align:center;color:#fff;margin:18px 4px 0}" +
"html.noiteA .na-pg em{color:#f5c542}" +
"html.noiteA .na-cr{background:#f4ecdc;color:#1d1b19;border-radius:20px;padding:16px 18px;margin:14px 0 8px;text-align:center;box-shadow:inset 0 1.5px 0 #fff,0 14px 26px -12px rgba(0,0,0,.8)}" +
"html.noiteA .na-cr b{font:800 21px/1.3 'Nunito Sans','Manrope',system-ui,sans-serif}" +
/* ---------- bloco 3: chegada (telas 1, 11 e 12) ---------- */
/* janela "Olha, não pula": no azul-noite, com o recado num cartão creme e o "Ver o vídeo" dourado com relevo */
"html.noiteA .vx-recado{background:radial-gradient(120% 55% at 50% 0%,rgba(28,43,99,.97),rgba(10,17,40,.97) 70%)}" +
"html.noiteA .vx-recado img{box-shadow:0 0 0 6px rgba(245,197,66,.18),0 14px 24px -10px #000}" +
"html.noiteA .vx-recado p{background:#f4ecdc;color:#1d1b19;border-radius:20px;padding:16px 18px;font-size:22px;box-shadow:inset 0 1.5px 0 #fff,0 14px 26px -12px rgba(0,0,0,.8)}" +
"html.noiteA .vx-recado .vx-ver,html.noiteA .vx-som{background:linear-gradient(180deg,#ffe082 0%,#f5c542 46%,#dca52a 100%)!important;color:#17120a!important;box-shadow:inset 0 1.5px 0 rgba(255,255,255,.8),inset 0 -3px 0 rgba(130,84,0,.3),0 4px 0 #a9791a,0 16px 24px -8px rgba(0,0,0,.75)}" +
"html.noiteA .vx-recado .vx-mesmo,html.noiteA .vx-pula{background:linear-gradient(180deg,rgba(255,255,255,.16),rgba(255,255,255,.04));box-shadow:inset 0 1.5px 0 rgba(255,255,255,.35),0 10px 20px -8px rgba(0,0,0,.7)}" +
/* campo do nome: letra de 22 px e borda dourada quando ativo; o botão sobe junto com o teclado (o campo rola para o meio) */
"html.noiteA #palco input[type=text],html.noiteA #palco input:not([type]){font-size:22px!important;min-height:60px;border-radius:16px}" +
"html.noiteA #palco input[type=text]:focus,html.noiteA #palco input:not([type]):focus{border-color:#f5c542!important;box-shadow:0 0 0 3px rgba(245,197,66,.35),0 10px 20px -10px #000!important;outline:none}" +
/* ---------- bloco 4: Fases 2, 3 e 4 (telas 3, 4 e 5) ---------- */
/* instrução: nunca texto solto e pequeno sobre o azul → cartão creme curto */
"html.noiteA #palco p.dica.curta{display:table;margin:10px auto 12px;background:#f4ecdc;color:#1d1b19!important;border-radius:16px;padding:10px 16px;font-size:20px!important;font-weight:800;line-height:1.3;opacity:1!important;box-shadow:inset 0 1.5px 0 #fff,0 12px 22px -12px rgba(0,0,0,.8)}" +
"html.noiteA #palco .rg-dica{display:table;margin:10px auto 12px;background:#f4ecdc;color:#1d1b19!important;border-radius:16px;padding:10px 16px;font-size:20px;font-weight:800;line-height:1.3;box-shadow:inset 0 1.5px 0 #fff,0 12px 22px -12px rgba(0,0,0,.8)}" +
/* régua da Fase 3: faixas de 60 px com relevo; a escolhida ganha aro dourado e sobe 4 px */
"html.noiteA .rg-esc.rg-esc-nome{display:grid!important;grid-template-columns:repeat(3,1fr);gap:10px;max-width:420px;margin:6px auto 12px}" +
"html.noiteA .rg-esc.rg-esc-nome button.seis{width:auto!important;min-height:64px!important;font-size:24px!important;border-radius:16px!important;" +
  "box-shadow:inset 0 1.5px 0 rgba(255,255,255,.35),inset 0 -3px 0 rgba(0,0,0,.25),0 10px 18px -8px rgba(0,0,0,.8)!important;transition:transform .15s}" +
"html.noiteA .rg-esc.rg-esc-nome button.seis small{font-size:16px!important;font-weight:800}" +
"html.noiteA .rg-esc.rg-esc-nome button.seis.sel{transform:translateY(-4px);box-shadow:0 0 0 4px #f5c542,0 0 22px rgba(245,197,66,.5),0 14px 22px -8px rgba(0,0,0,.85)!important}" +
"html.noiteA .rg-colfoto{box-shadow:0 2px 3px rgba(0,0,0,.45),0 22px 34px -12px rgba(0,0,0,.85);outline:1px solid rgba(255,255,255,.16);outline-offset:-1px}" +
/* Fase 4: os motivos viram fotos (grade de 2 colunas), a palavra em destaque e a frase dela embaixo */
"html.noiteA .rg-ops.na-motfotos{display:grid!important;grid-template-columns:1fr 1fr!important;gap:12px}" +
"html.noiteA .na-motfotos .rg-mot{display:flex!important;flex-direction:column;align-items:stretch;padding:0!important;min-height:0!important;overflow:hidden;border-radius:20px;border-width:2px;text-align:left;" +
  "box-shadow:0 2px 3px rgba(0,0,0,.45),0 22px 34px -12px rgba(0,0,0,.85);outline:1px solid rgba(255,255,255,.16);outline-offset:-1px}" +
"html.noiteA .na-motfotos .na-mft{display:block;aspect-ratio:4/3;width:100%;position:relative}" +
"html.noiteA .na-motfotos .na-mpill{position:absolute;left:8px;bottom:8px;max-width:calc(100% - 16px);padding:6px 12px;border-radius:12px;background:rgba(5,8,26,.88);color:#fff;font-size:18px;font-weight:900;line-height:1.2;border:1px solid rgba(255,255,255,.14)}" +
"html.noiteA .na-motfotos .rg-mpal.na-esc2{display:none}html.noiteA .na-motfotos .rg-lt{padding-top:10px!important}" +
"html.noiteA .na-motfotos .na-mft img{width:100%;height:100%;object-fit:cover;display:block}" +
"html.noiteA .na-motfotos .rg-mic{display:none}" +
"html.noiteA .na-motfotos .rg-mpal{padding:10px 12px 0;font-size:20px}" +
"html.noiteA .na-motfotos .rg-lt{padding:2px 12px 12px;font-size:18px}" +
"html.noiteA .na-motfotos .rg-mtag{position:absolute;top:8px;right:8px}" +
"html.noiteA .na-motfotos .rg-mot.sel{box-shadow:0 0 0 4px #f5c542,0 0 26px rgba(245,197,66,.55),0 22px 34px -12px rgba(0,0,0,.85)}" +
"html.noiteA .na-motfotos .rg-mot.sel2{box-shadow:0 0 0 3px rgba(245,197,66,.75),0 22px 34px -12px rgba(0,0,0,.85)}" +
/* ---------- bloco 5: Fase 7 (telas 9 e 14) ---------- */
"html.noiteA .bau-grande{width:300px;max-width:84%}" +
/* "Como você está?": cada palavra com a foto do acervo (sentir-*.png), a palavra em pílula escura */
"html.noiteA #f7epal.na-sente{gap:12px}" +
"html.noiteA #f7epal.na-sente button{flex-direction:column;align-items:stretch;padding:0;overflow:hidden;border-radius:18px;position:relative;" +
  "box-shadow:0 2px 3px rgba(0,0,0,.45),0 18px 28px -12px rgba(0,0,0,.85);outline:1px solid rgba(255,255,255,.16);outline-offset:-1px}" +
"html.noiteA #f7epal.na-sente .na-mft{display:block;aspect-ratio:4/3;width:100%}" +
"html.noiteA #f7epal.na-sente .na-mft img{width:100%;height:100%;object-fit:cover;display:block}" +
"html.noiteA #f7epal.na-sente .na-pal{position:absolute;left:8px;bottom:8px;background:rgba(5,8,26,.88);color:#fff;font-weight:900;font-size:18px;padding:5px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.14);box-shadow:0 6px 14px -4px rgba(0,0,0,.8)}" +
"html.noiteA #f7epal.na-sente button.on{outline:none;box-shadow:0 0 0 4px #f5c542,0 0 26px rgba(245,197,66,.55)}" +
/* Fase 1 (tela 2): o nome da foto em pílula escura firme dentro da foto */
/* 11/12 · correção: sem letra de máquina; a marca do "Meu momento" com a mandala */
"html.noiteA .ti-res .ti-em:empty{display:none}" +
"html.noiteA,html.noiteA body{overflow-x:clip}html.noiteA #palco{max-width:100vw}html.noiteA .sabcol{max-width:100%}html.noiteA .ti-par{max-width:100%}" +   /* 11/12 · sem barra de rolagem de lado ("Meu momento" e duelo da F5) */
"html.noiteA .trilha.na-mao .bola2::after{content:'';position:absolute;left:30%;top:55%;width:46px;height:46px;background:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23fff' stroke='%230a1128' stroke-width='.8' d='M9 11.24V7.5C9 6.12 10.12 5 11.5 5S14 6.12 14 7.5v3.74c1.21-.81 2-2.18 2-3.74C16 5.01 13.99 3 11.5 3S7 5.01 7 7.5c0 1.56.79 2.93 2 3.74zm9.84 4.63l-4.54-2.26c-.17-.07-.35-.11-.54-.11H13v-6c0-.83-.67-1.5-1.5-1.5S10 6.67 10 7.5v10.74l-3.43-.72c-.08-.01-.15-.03-.24-.03-.31 0-.59.13-.79.33l-.79.8 4.94 4.94c.27.27.65.44 1.06.44h6.79c.75 0 1.33-.55 1.44-1.28l.75-5.27c.01-.07.02-.14.02-.2 0-.62-.38-1.16-.91-1.38z'/%3E%3C/svg%3E\") center/contain no-repeat;filter:drop-shadow(0 4px 6px rgba(0,0,0,.6));animation:naMao 1.3s ease-in-out infinite;pointer-events:none}" +
"@keyframes naMao{0%,100%{transform:translate(0,8px)}50%{transform:translate(0,-4px) scale(.92)}}" +   /* 11/12 · bolinha (Samuel): a mãozinha mostra o gesto até o 1º toque */
"html.noiteA .xde7 b.pal{display:inline-flex!important;align-items:center}html.noiteA .xde7 b.pal::before{content:'';width:34px;height:34px;flex:none;margin-right:8px;background:url(" + PASTA + "mandala-7.webp) center/contain no-repeat}" +   /* regra do logo: sempre a mandala colorida */
"html.noiteA .entrar .entramdl{flex:none;margin-bottom:6px}html.noiteA .entrar .marcatxt{margin-top:0!important;position:relative;z-index:1}" +   /* 13/12 · teste Daniel (item 13): na abertura a mandala encostava no "7entidos" (o título subia 10 px por cima dela); agora tem respiro fixo */
"html.noiteA #vx .vx-som{top:max(14px,env(safe-area-inset-top));left:14px;bottom:auto;transform:none}" +   /* 11/12 · abertura: o "Ligar o som" sobe para o topo e não tampa a legenda do vídeo */
"html.noiteA .sabcol .marca{display:flex;align-items:center;gap:8px;font:600 18px Fraunces,Georgia,serif!important;letter-spacing:0!important;color:#f6efe2!important;padding:10px 12px}" +
"html.noiteA .sabcol .marca .na-mm{width:30px;height:30px;flex:none}" +
/* 11/12 · correção: pílula com o nome dentro de TODA foto (Texturas da F2, Momento do cheiro) */
"html.noiteA .f2j-tex button{aspect-ratio:1/1!important;display:block!important;position:relative}html.noiteA .f2j-tex img{position:absolute;inset:0;width:100%;height:100%!important;aspect-ratio:auto!important;object-fit:cover}" +
"html.noiteA .f2j-tex span,html.noiteA .opt.viag span{position:absolute!important;left:8px!important;right:auto!important;bottom:8px!important;max-width:calc(100% - 16px);padding:6px 12px!important;border-radius:12px;background:rgba(5,8,26,.88)!important;color:#fff!important;font-size:18px!important;font-weight:900!important;line-height:1.2;text-shadow:none!important;border:1px solid rgba(255,255,255,.14);box-shadow:0 6px 14px -4px rgba(0,0,0,.8);text-align:left}" +
"html.noiteA .opt.viag span{font-size:19px!important;left:10px!important;bottom:10px!important}" +
"html.noiteA .rg-palavras.comfoto button{position:relative;display:block;padding:0;overflow:hidden;aspect-ratio:1/1;border-width:2px;box-shadow:0 2px 3px rgba(0,0,0,.45),0 18px 28px -12px rgba(0,0,0,.85)}" +
"html.noiteA .rg-palavras.comfoto img{position:absolute;inset:0;width:100%;height:100%;border-radius:0}" +
"html.noiteA .rg-palavras.comfoto span{position:absolute;left:8px;bottom:8px;max-width:calc(100% - 16px);padding:6px 12px;border-radius:12px;background:rgba(5,8,26,.88);color:#fff;font-size:18px;font-weight:900;line-height:1.2;text-align:left;border:1px solid rgba(255,255,255,.14)}" +
"html.noiteA .rg-palavras.comfoto button.sel{box-shadow:0 0 0 4px var(--k)}" +
"html.noiteA #palco .foto .nm{position:absolute!important;left:8px;right:auto;bottom:8px;top:auto;max-width:calc(100% - 16px);padding:6px 12px;border-radius:12px;background:rgba(5,8,26,.88)!important;font-size:18px;font-weight:900;line-height:1.2;text-shadow:none;border:1px solid rgba(255,255,255,.14);box-shadow:0 6px 14px -4px rgba(0,0,0,.8)}" +
"html.noiteA #palco .foto.sel{border-color:#f5c542!important;box-shadow:0 0 0 4px #f5c542,0 0 26px rgba(245,197,66,.55),0 22px 34px -12px rgba(0,0,0,.85)!important}" +
"html.noiteA #palco .foto.sel::after{content:'✓';position:absolute;top:10px;right:10px;z-index:2;width:34px;height:34px;border-radius:50%;background:#f5c542;color:#17120a;display:grid;place-items:center;font-weight:900;font-size:20px;box-shadow:0 4px 10px rgba(0,0,0,.5)}" +
/* ---------- telas 13 e 14 (textos do Nizan, 10h35) ---------- */
"html.noiteA .na-dica7{display:table;margin:4px auto 14px;background:#f4ecdc;color:#1d1b19;border-radius:999px;padding:8px 18px;font-size:20px;font-weight:800;box-shadow:inset 0 1.5px 0 #fff,0 12px 22px -12px rgba(0,0,0,.8)}" +
"html.noiteA .f7e-bau1[role=button]:focus-visible{outline:3px solid #f5c542;border-radius:24px}" +
"html.noiteA .na-volta{position:relative;display:block;width:100%;max-width:420px;aspect-ratio:5/2;margin:14px auto 14px;border-radius:20px;overflow:hidden;background:#0a1128;" +
  "box-shadow:0 2px 3px rgba(0,0,0,.45),0 22px 34px -12px rgba(0,0,0,.85);outline:1px solid rgba(255,255,255,.16);outline-offset:-1px}" +
"html.noiteA .na-volta img{width:100%;height:100%;object-fit:cover;display:block}" +
"html.noiteA .na-volta .lbp{position:absolute;left:0;right:0;bottom:0;padding:34px 10px 10px;background:linear-gradient(transparent,rgba(5,8,26,.88) 72%);display:flex;flex-direction:column;align-items:flex-start;gap:6px;text-align:left}" +
"html.noiteA .na-volta .lbp span{background:rgba(5,8,26,.9);color:#fff;font-weight:900;font-size:18px;line-height:1.2;padding:6px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.14)}" +
"html.noiteA .na-volta .lbp .tag{font-weight:800;font-size:17px;color:#f5c542}" +
"html.noiteA .bvolta .bvfalta{margin:0 0 18px}" +
"html.noiteA .bvolta:has(.na-volta) .pl-planta{zoom:.62}html.noiteA .bvolta:has(.na-volta) .pl-placa,html.noiteA .bvolta:has(.na-volta) .pl-frase{display:none}html.noiteA .bvolta:has(.na-volta){padding-top:2vh}" +
"#natrope{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:24px 16px;text-align:center;background:radial-gradient(120% 60% at 50% 0%,#1c2b63 0%,#0e1740 55%,#0a1128 100%);color:#f6efe2}" +
"#natrope .nt{max-width:420px;width:100%}#natrope img{display:block;margin:0 auto 24px;filter:drop-shadow(0 14px 30px rgba(0,0,0,.6))}" +
"#natrope h2{font:700 30px/1.15 Fraunces,Georgia,serif;margin:0 0 18px}" +
"#natrope p{background:#f4ecdc;color:#1d1b19;font:700 21px/1.4 'Nunito Sans',Manrope,system-ui,sans-serif;border-radius:20px;padding:18px 20px;margin:0 0 24px;box-shadow:inset 0 1.5px 0 #fff,0 18px 30px -14px rgba(0,0,0,.85)}" +
"html.noiteA .bvolta .bvonde.na-esc{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}" +
/* ---------- 5) caminho ---------- */
"#nacam{position:fixed;inset:0;z-index:9000;display:flex;justify-content:center;background:radial-gradient(120% 55% at 50% 0%,#1c2b63 0%,#0e1740 55%,#0a1128 100%);color:#f6efe2;overflow:auto;-webkit-overflow-scrolling:touch}" +
"#nacam .nc{position:relative;width:100%;max-width:460px;min-height:100%;display:flex;flex-direction:column;font:20px/1.3 'Nunito Sans','Manrope',system-ui,sans-serif}" +
"#nacam .ncbar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:18px 16px 6px;font-size:18px;color:#dfe4f3}" +
"#nacam .ncbar b{color:#fff;font:600 24px Fraunces,Georgia,serif}" +
"#nacam .ncx{all:unset;cursor:pointer;min-width:56px;min-height:56px;display:grid;place-items:center;border-radius:50%;font-size:26px;font-weight:900;color:#fff;background:linear-gradient(180deg,rgba(255,255,255,.16),rgba(255,255,255,.04));box-shadow:inset 0 1.5px 0 rgba(255,255,255,.35),0 10px 20px -8px rgba(0,0,0,.7)}" +
"#nacam .ncx:focus-visible{outline:3px solid #f5c542}" +
"#nacam .ncbau{position:relative;height:150px;display:grid;place-items:center}" +
"#nacam .ncbau::before{content:'';position:absolute;left:50%;top:55%;width:260px;height:150px;transform:translate(-50%,-50%);background:radial-gradient(closest-side,rgba(245,197,66,.42),transparent);filter:blur(6px)}" +
"#nacam .ncbau img{position:relative;width:170px;height:auto;filter:drop-shadow(0 18px 16px rgba(0,0,0,.65))}" +
"#nacam .nccap{align-self:center;margin-top:-2px;background:rgba(5,8,26,.85);border:1.5px solid rgba(245,197,66,.6);color:#fff;border-radius:999px;padding:6px 14px;font-size:18px;font-weight:800;text-align:center}" +
"#nacam .nctri{position:relative;flex:1;min-height:470px;margin:6px 0 0}" +
"#nacam svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}" +
"#nacam .feito-linha{filter:drop-shadow(0 0 6px rgba(245,197,66,.9))}" +
"#nacam .st{position:absolute;width:76px;height:76px;margin:-38px 0 0 -38px;border-radius:50%;padding:4px;background:radial-gradient(circle at 35% 25%,#fff8 0 8%,transparent 30%),var(--c);" +
  "box-shadow:inset 0 2px 2px rgba(255,255,255,.55),inset 0 -3px 4px rgba(0,0,0,.35),0 4px 4px rgba(0,0,0,.4),0 16px 22px -6px rgba(0,0,0,.85)}" +
"#nacam .st img{display:block;width:100%;height:100%;object-fit:cover;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(0,0,0,.4)}" +
"#nacam .st.feita::after{content:'✓';position:absolute;right:-4px;bottom:-2px;width:28px;height:28px;border-radius:50%;background:#f5c542;color:#17120a;font-weight:900;font-size:17px;display:grid;place-items:center;border:2px solid #0a1128}" +
"#nacam .st.agora{width:96px;height:96px;margin:-48px 0 0 -48px;padding:5px;background:linear-gradient(160deg,#ffe58f,#f5c542 45%,#b8861b);box-shadow:inset 0 2px 2px rgba(255,255,255,.7),0 0 0 7px rgba(245,197,66,.22),0 0 34px rgba(245,197,66,.6),0 18px 24px -6px rgba(0,0,0,.85)}" +
"#nacam .st.depois{background:rgba(255,255,255,.25);box-shadow:0 10px 16px -6px rgba(0,0,0,.8)}" +
"#nacam .st.depois img{filter:grayscale(.7) brightness(.55)}" +
"#nacam .nm{position:absolute;transform:translateY(-50%);line-height:1.15}" +
"#nacam .nm small{display:block;font-size:16px;font-weight:800;color:#cfd6ec}" +
"#nacam .nm b{font:600 21px Fraunces,Georgia,serif;color:#fff}" +
"#nacam .nm.agora{background:#f4ecdc;color:#1d1b19;border-radius:16px;padding:8px 14px;box-shadow:inset 0 1.5px 0 #fff,0 12px 22px -10px rgba(0,0,0,.85)}" +
"#nacam .nm.agora small{color:#5d5750}#nacam .nm.agora b{color:#1d1b19}" +
"#nacam .nm.depois b{color:#cfd6ec}" +
/* 11/12 · correção do caminho: respiro entre o título e o baú; o fio de luz passa POR BAIXO da pílula do 7 e dos nomes das fases */
"#nacam .ncbau{margin-top:16px;height:156px}#nacam .nccap{position:relative;z-index:3;margin-bottom:10px;background:#0b1233}" +
"#nacam svg{z-index:0}#nacam .st{z-index:2}#nacam .nm{z-index:2}#nacam .nmi{display:inline-block;background:rgba(10,17,48,.9);border-radius:14px;padding:6px 12px;box-shadow:0 8px 16px -8px rgba(0,0,0,.8)}" +
"#nacam .nm.agora .nmi{background:none;box-shadow:none;padding:0}" +
"#nacam .ncbt{all:unset;box-sizing:border-box;cursor:pointer;display:block;margin:10px 16px 22px;min-height:60px;border-radius:999px;font-weight:900;font-size:21px;text-align:center;padding:17px 12px;color:#17120a;" +
  "background:linear-gradient(180deg,#ffe082 0%,#f5c542 46%,#dca52a 100%);box-shadow:inset 0 1.5px 0 rgba(255,255,255,.8),inset 0 -3px 0 rgba(130,84,0,.3),0 4px 0 #a9791a,0 16px 24px -8px rgba(0,0,0,.75)}" +
"#nacam .ncbt:focus-visible{outline:3px solid #fff;outline-offset:3px}" +
"html.noiteA .nc-abre{display:block;width:100%;margin-top:12px}" +
"html.noiteA #xde7{cursor:pointer}" +
"@media (prefers-reduced-motion:reduce){html.noiteA .ti-par>*{transform:none!important}}";
document.head.appendChild(css);

/* rótulos: o texto vai para data-t (a pílula é desenhada pelo ::before, sem mudar a palavra) */
function rotulos(raiz){ (raiz || document).querySelectorAll(".rg-opf .rg-cap:not([data-t])").forEach(function(c){ c.setAttribute("data-t", c.textContent.trim()); }); }
/* seta no botão principal quando ele é só texto (Continuar, Começar, Seguir...) */
function setas(raiz){ (raiz || document).querySelectorAll("#palco .btn:not(.sec):not(.seta):not(.nseta)").forEach(function(b){
  var t = (b.textContent || "").trim(); if(!t || b.children.length || /[→▶✓✕←↻⟳]/.test(t) || t.length > 34 || /[\u{1F300}-\u{1FAFF}☀-➿]/u.test(t)) { b.classList.add("nseta"); return; }
  if(!/^(Continuar|Começar|Seguir|Entrar|Vamos|Abrir|Próxim|Girar|Terminar|Avançar|Ir para|Ver o meu|Fazer o meu)/i.test(t)){ b.classList.add("nseta"); return; }   /* seta só em quem leva adiante, nunca numa resposta */
  b.classList.add("seta"); }); }

/* ---------- 4) baú recortado ---------- */
function bauRecorte(raiz){ (raiz || document).querySelectorAll("img[src*='bau/bau-']:not([data-r])").forEach(function(im){
  im.setAttribute("data-r", "1"); var s = im.getAttribute("src"); if(/bau-\d\.webp/.test(s)) im.setAttribute("src", s.replace(/bau-(\d)\.webp/, "bau-$1-r.webp")); }); }

/* ---------- 5) o caminho ---------- */
var FASES = [
  { n:1, nome:"O que te faz bem", c:"#f5c542" },
  { n:2, nome:"Seus sentidos",    c:"#4aa8ff" },
  { n:3, nome:"Sua nota",         c:"#ff8a3d" },
  { n:4, nome:"Seus porquês",     c:"#ff5a6e" },
  { n:5, nome:"Sua prova",        c:"#5ccf8a" },
  { n:6, nome:"Seu retrato",      c:"#b48cff" }
];
/* posições do desenho do Bento (390 × 470): a Fase 1 embaixo, a 6 no alto, perto do baú */
var POS = { 1:[70,87.23], 2:[290,71.91], 3:[90,56.38], 4:[270,41.49], 5:[120,22.98], 6:[250,7.45] };
function feitas(){ try{ return FICHA.fasesFeitas(); }catch(x){ return 0; } }
/* 13/12 · teste Daniel (item 4): "Continuar" do caminho voltava para uma fase ANTERIOR (quem estava na Fase 7 caía numa tela de antes).
   Causa: o botão seguia o LIB.atual() (a PRIMEIRA fase sem fim anotado) e o desenho seguia a ficha. Se uma fase antiga ficou sem o fim
   anotado, o caminho dizia "Fase 7" e o botão levava à fase antiga. Agora a fase de agora é a MAIS ADIANTE que ela já tem:
   a mais alta aberta ou terminada; se essa já terminou, a seguinte (a tela dela mostra a espera). Na Fase 7, a 7. */
function alvo(){ if(!(window.LIB && LIB.info)) return 0;
  try{ for(var n = 7; n >= 1; n--){ var i = LIB.info(n); if(i.terminou || i.aberta) return (i.terminou && n < 7) ? n + 1 : n; } }catch(x){} return 0; }
function atual(){ var al = alvo(); if(al) return al;
  var k = feitas(); try{ if(window.LIB && LIB.atual) k = Math.max(k, (LIB.atual() || 1) - 1); }catch(x){} return Math.min(7, k + 1); }
function bauDe(k){ var e = k >= 7 ? 4 : [0,0,1,2,2,3,3][Math.max(0, Math.min(6, k))]; return PASTA + "bau/bau-" + e + "-r.webp"; }
function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return { "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[c]; }); }
function ponto(x, y){ return [x, y * 4.7]; }   /* % da altura do desenho → unidades do SVG (470) */
function caminhoHTML(){
  var k = feitas(), a = atual();
  var pts = [1,2,3,4,5,6].map(function(n){ return ponto(POS[n][0], POS[n][1]); });
  /* curva entre duas paradas: desce reto, cruza e sobe (como no desenho) */
  function seg(p, q){ var my = (p[1] + q[1]) / 2; return "C " + p[0] + " " + my + ", " + q[0] + " " + my + ", " + q[0] + " " + q[1]; }
  var aceso = "", apagado = "";
  for(var i = 0; i < 5; i++){ var d = "M" + pts[i][0] + " " + pts[i][1] + " " + seg(pts[i], pts[i + 1]); if(i + 2 <= a) aceso += d + " "; else apagado += d + " "; }
  var topo = "M" + pts[5][0] + " " + pts[5][1] + " C " + pts[5][0] + " -5, 195 15, 195 -10";
  var svg = '<svg viewBox="0 0 390 470" preserveAspectRatio="none" aria-hidden="true">' +
    (apagado ? '<path d="' + apagado + '" fill="none" stroke="rgba(245,197,66,.45)" stroke-width="5" stroke-dasharray="2 12" stroke-linecap="round"/>' : "") +
    '<path d="' + topo + '" fill="none" stroke="' + (a >= 7 ? "#f5c542" : "rgba(245,197,66,.45)") + '" stroke-width="' + (a >= 7 ? 6 : 5) + '"' + (a >= 7 ? "" : ' stroke-dasharray="2 12"') + ' stroke-linecap="round"/>' +
    (aceso ? '<path class="feito-linha" d="' + aceso + '" fill="none" stroke="#f5c542" stroke-width="6" stroke-linecap="round"/>' : "") + "</svg>";
  var st = FASES.map(function(f){ var p = POS[f.n], cls = f.n <= k ? "feita" : f.n === a ? "agora" : "depois";
    var esq = p[0] < 195, nmx = esq ? (p[0] + (cls === "agora" ? 62 : 52)) : 0;
    var nm = esq ? 'left:' + nmx + 'px' : 'left:16px;width:' + (p[0] - 56 - 16) + 'px;text-align:right';
    var sub = cls === "agora" ? "Fase " + f.n + " · você está aqui" : cls === "depois" ? "Fase " + f.n + " · depois" : "Fase " + f.n;
    return '<div class="st ' + cls + '" style="left:' + (p[0] / 3.9) + '%;top:' + p[1] + '%;--c:' + f.c + '"><img src="' + PASTA + 'noite/f' + f.n + '.webp" alt=""></div>' +
      '<div class="nm ' + cls + '" style="' + nm.replace(/left:(\d+)px/, function(m, v){ return "left:" + (v / 3.9) + "%"; }).replace(/width:(\d+)px/, function(m, v){ return "width:" + (v / 3.9) + "%"; }) + ';top:' + p[1] + '%"><span class="nmi"><small>' + sub + '</small><b>' + esc(f.nome) + '</b></span></div>'; }).join("");
  var feitasTxt = a >= 7 ? "Fase 7 · Sua surpresa" : "Fase " + a + " de 7";
  return '<div class="nc" role="dialog" aria-modal="true" aria-label="Seu caminho">' +
    '<div class="ncbar"><b>Seu caminho</b><span>' + feitasTxt + '</span><button class="ncx" type="button" aria-label="Fechar" onclick="NOITE_CAMINHO_FECHA()">✕</button></div>' +
    (a >= 7 ? '<button class="ncbau" type="button" style="all:unset;position:relative;display:grid;place-items:center;width:100%;height:156px;margin-top:16px;cursor:pointer;-webkit-tap-highlight-color:transparent" aria-label="Abrir o baú: ver a surpresa de hoje" onclick="NOITE_CAMINHO_BAU()"><img src="' + bauDe(k) + '" alt=""></button>'   /* 13/12 · teste Daniel (item 5): na Fase 7, tocar no baú abre a surpresa */
      : '<div class="ncbau"><img src="' + bauDe(k) + '" alt="' + (k >= 7 ? "O baú aberto" : "O baú de guardados") + '"></div>') +
    /* 22/12 · Vera (Yara 4.2): o texto olhava as fases terminadas (k) e o resto da tela a fase atual (a); na Yara e na Luzia usa a fase atual. A Duda não muda. */
    '<div class="nccap">7 · Sua surpresa · ' + (window.AMBIENTE !== "duda" ? (a >= 7 ? "o seu baú está aberto" : "ele só abre na Fase 7") : (k >= 7 ? "o baú já abriu" : "ele só abre na Fase 7")) + '</div>' +
    '<div class="nctri">' + svg + st + '</div>' +
    '<button class="ncbt" type="button" onclick="NOITE_CAMINHO_FECHA(1)">' + (a >= 7 ? "Continuar" : "Continuar a Fase " + a) + ' →</button></div>';
}
var antesFoco = null;
window.NOITE_CAMINHO = function(){ try{ window.click && click(); }catch(x){}
  var w = document.getElementById("nacam"); if(w) w.remove(); antesFoco = document.activeElement;
  w = document.createElement("div"); w.id = "nacam"; w.innerHTML = caminhoHTML(); document.body.appendChild(w);
  var x = w.querySelector(".ncx"); if(x) x.focus();
  try{ window.registraPassoApp && registraPassoApp("caminho_abriu", { fase:atual() }); }catch(e){} };
/* fechar volta para onde ela estava; "Continuar a Fase N" faz o mesmo que o Continuar da tela de trás */
window.NOITE_CAMINHO_FECHA = function(seguir){ var w = document.getElementById("nacam"); if(w) w.remove();
  /* 13/12 · teste Daniel (item 4): "Continuar a Fase N" abre a fase N (a mesma escrita no botão), nunca uma anterior.
     Se ela abriu o caminho de dentro da própria fase N (o topo diz "Fase N"), só fecha e ela fica onde estava. */
  if(seguir){ var a = atual(), naVolta = !!document.querySelector("#palco .bvolta");
    var tp = document.getElementById("xde7"), tm = !naVolta && tp && /Fase\s*(\d)/i.exec(tp.textContent || "");
    if(tm && +tm[1] === a){ try{ antesFoco && antesFoco.focus && antesFoco.focus(); }catch(x){} return; }
    if(a >= 3 && typeof window.jfAbre === "function"){ window.jfAbre(a); return; } }   /* jfAbre já toca o clique e mostra a espera se a fase ainda não abriu */
  if(seguir && document.querySelector("#palco .bvolta")){ var b = document.querySelector("#palco .cena:not(.sai) .btn:not(.sec):not(.nc-abre)") || document.querySelector("#palco .btn:not(.sec):not(.nc-abre)"); if(b){ b.click(); return; } }
  try{ antesFoco && antesFoco.focus && antesFoco.focus(); }catch(x){} };
/* 13/12 · teste Daniel (item 5): o baú do caminho, na Fase 7, leva às surpresas do dia e abre a próxima se tiver uma fechada esperando */
window.NOITE_CAMINHO_BAU = function(){ var w = document.getElementById("nacam"); if(w) w.remove();
  if(typeof window.f7Home !== "function"){ return NOITE_CAMINHO_FECHA(1); }
  try{ window.click && click(); }catch(x){} try{ window.f7Home(); }catch(x){ return; }
  setTimeout(function(){ var b = document.querySelector("#palco .cena:not(.sai) .f7e-baudia.mexe"); if(b && typeof window.f7eAbrePresente === "function") window.f7eAbrePresente(); }, 450); };
addEventListener("keydown", function(e){ if(e.key === "Escape" && document.getElementById("nacam")) NOITE_CAMINHO_FECHA(); });
/* botão "Ver o meu caminho" na volta (Início): logo abaixo do Continuar */
function botaoCaminho(raiz){ var v = (raiz || document).querySelector(".bvolta"); if(!v || v.querySelector(".nc-abre")) return;
  var cont = v.querySelector(".btn:not(.sec)"); if(!cont) return;
  var b = document.createElement("button"); b.type = "button"; b.className = "btn sec nc-abre"; b.textContent = "Ver o meu caminho"; b.onclick = window.NOITE_CAMINHO;
  cont.insertAdjacentElement("afterend", b); }
/* tocar no topo das fases (mandala e "Fase N") também abre o caminho */
document.addEventListener("click", function(e){ var t = e.target && e.target.closest && e.target.closest("#xde7"); if(t && !document.getElementById("nacam")) window.NOITE_CAMINHO(); });

/* ---------- bloco 2: Fase 6 · a pergunta vira fotos (tela 7) ----------
   Cada cena ganha uma foto do acervo do app pelo assunto (a 1ª regra que casa vale). Se alguma opção da pergunta
   não tiver foto, ou duas caírem na mesma foto, a pergunta continua em texto (nunca foto errada nem repetida). */
var FOTO_CENA = [
  [/fotos? antiga|lembran|onde você cresceu/i, "tesouro-ver-fotos-antigas.png"],
  [/sil[eê]ncio|olhos fechados/i, "tesouro-um-momento-de-silencio-so-meu.png"],
  [/\brede\b/i, "regua-balancar-na-rede.png"],
  [/novela|s[eé]rie|filme/i, "tesouro-novela-ou-serie-no-sofa.png"],
  [/manta|cobertor|pijama/i, "sit-cobertor.jpg"],
  [/sof[aá]/i, "tesouro-novela-ou-serie-no-sofa.png"],
  [/\bch[aá]\b/i, "regua-cha-de-canela.png"],
  /* 14/12 · pente fino item 3 (Bento): "olhando pela janela" vinha com a foto do café no fogão */
  [/janela|olh\w* (pra |para )?(longe|o horizonte)|ponto mais longe/i, "regua-respirar-fundo-na-janela.png"],
  [/audiolivro|podcast|r[aá]dio/i, "regua-ouvir-o-radio-na-estacao-que-eu-gosto.png"],
  [/caf[eé].*(amiga|vizinha|dois)|(amiga|vizinha).*caf[eé]/i, "regua-tomar-um-cafe-com-a-vizinha.png"],
  [/regar|planta/i, "regua-cuidar-das-plantas-sem-pressa.png"],   /* 11/12 · Augusto: "Regar as plantas da varanda" caía na foto do café na varanda */
  [/caf[eé].*varanda|varanda/i, "teste-cafe-sozinha-na-varanda.jpg"],
  [/caf[eé]/i, "tesouro-cafe-passado-na-hora.png"],
  [/dan[cç]ar.*(com|alguém|amig)/i, "movimento-dancar-forro.png"],
  [/dan[cç]/i, "regua-dancar-sozinha-na-sala.png"],
  [/festa/i, "teste-festa-com-amigos-dancando.jpg"],
  [/m[uú]sica/i, "tesouro-musica-tocando-enquanto-faco-as-coisas.png"],
  [/almo[cç]o|fam[ií]lia/i, "regua-almoco-de-domingo-com-a-familia-toda.png"],
  [/mensagem/i, "regua-receber-uma-mensagem-carinhosa.png"],
  [/liga[cç][aã]o|quem você ama|alguém querido|a dois/i, "regua-companhia-com-alguem-que-voce-ama.png"],
  [/amiga|conversar|vizinha|port[aã]o/i, "regua-conversar-com-uma-amiga-no-portao.png"],
  [/trilha/i, "teste-trilha-num-lugar-desconhecido.jpg"],
  [/banco|sentar/i, "regua-sentar-na-praca-e-olhar-o-movimento.png"],
  [/bairro|pra[cç]a/i, "teste-passeio-na-praca-do-bairro.jpg"],
  [/praia|\bmar\b|areia|\bondas?\b|\borla\b/i, "movimento-caminhar-na-praia.png"],
  [/parque|verde|caminh|ar livre/i, "tesouro-caminhar-ao-ar-livre.png"],
  [/arrumar|faxina/i, "regua-arrumar-a-casa-do-meu-jeito.png"],
  [/respir/i, "corpo-respirar-fundo.png"],
  [/chuva/i, "tesouro-barulho-de-chuva-no-telhado.png"],
  [/banho/i, "tesouro-banho-quente-e-demorado.png"],
  [/cozinhar|cozinhando|cozinhe\b|bolo|receita/i, "tesouro-cozinhar-para-quem-eu-gosto.png"],
  [/livro|\bler\b|leitura/i, "regua-cheiro-de-livro-novo.png"],
  [/p[oô]r do sol/i, "regua-ver-o-por-do-sol-de-frente-para-o-mar.png"],
  [/\bsol\b/i, "regua-sentir-o-sol-da-manha-na-pele.png"],
  [/cochil|descans|dormir/i, "corpo-cochilo-da-tarde.png"],
  [/feira/i, "tesouro-passear-na-feira.png"],
  [/padaria|p[aã]o/i, "tesouro-pao-quentinho-da-padaria.png"],
  [/bicicleta|pedalar/i, "regua-andar-de-bicicleta.png"],
  [/sem compromisso|dia inteiro|dia livre/i, "regua-um-dia-inteiro-sem-compromisso-nenhum.png"]
];
window.NOITE_FOTO = function(t){ t = String(t || ""); for(var i = 0; i < FOTO_CENA.length; i++){ if(FOTO_CENA[i][0].test(t)) return FOTO_CENA[i][1]; } return null; };
/* 11/12 · Elias 2 (F7): a foto pelo TEMA da frase = o assunto que aparece PRIMEIRO na frase ("pôr do sol na praia, com quem você ama" → pôr do sol) */
window.NOITE_FOTO_TEMA = function(t){ t = String(t || "").replace(/^Você me (disse|contou)[^:]*?(que o seu 10 é|que ama|:)\s*/i, ""); var best = null, pos = 1e9;
  /* 14/12 · pente fino item 3: "No café da manhã," / "Depois da igreja," só dizem QUANDO; a foto vem do que ela vai fazer (se o resto tiver tema) */
  var semQuando = t.replace(/^\s*(no|na|nos|nas|depois d[aoe]s?|antes d[aoe]s?|ao|à|hoje|amanhã|domingo|sábado|quando|enquanto|logo|de manhã|à tarde|à noite)\b[^,:.]{0,45},\s*/i, "");
  if(semQuando !== t && FOTO_CENA.some(function(r){ return r[0].test(semQuando); })) t = semQuando;
  FOTO_CENA.forEach(function(r){ var m = r[0].exec(t); if(m && m.index < pos){ pos = m.index; best = r[1]; } });
  /* 13/12 · Sala 33 B (Teste dos oito, Bento): carta de noite ("apagar as luzes e procurar estrelas") vinha com foto de dia.
     Frase que fala de noite ganha foto de noite em qualquer posição (sem gente: as fotos de noite com pessoas têm homem em destaque). */
  if(window.NOITE_EH_NOITE(t) && !(window.AMBIENTE === "luzia" && best)) best = NOITE_FOTOS_NOITE[0];   /* 22/12 · Luzia 7.2: na Luzia, a foto de noite só quando a frase não tem outro assunto */
  return best; };
/* 13/12 · Sala 33 C (fotos): o que conta como "frase de noite" e as fotos de noite SEM homem em destaque, na ordem de uso
   (a 2ª carta de noite do mesmo dia não cai mais numa foto de dia) */
window.NOITE_EH_NOITE = function(t){ return /estrela|\bnoite|noitinha|anoitec|madrugada|\blua\b|luar|\bescuro\b|apagar as luzes|luzes apagadas/i.test(String(t || "")); };
var NOITE_FOTOS_NOITE = window.NOITE_FOTOS_NOITE = ["olhar-cidade-iluminada-a-noite.png", "tesouro-novela-ou-serie-no-sofa.png"];
/* fotos para uma lista de opções: devolve a lista de arquivos, ou null (fica em texto) */
/* 11/12 · Augusto 2 (F6): pílula curta (até 3 palavras, Samuel) para as frases longas; o assunto que vem primeiro na frase */
var PILULA = [[/vem dividid|dividid/i,"Gente querida"],[/sabor/i,"Sabor"],[/alegria/i,"Alegria"],[/\bcuidar\b|\bcuida\b/i,"Cuidar"],[/sil[eê]ncio/i,"Silêncio"],   /* 11/12 19h · Sala 33: "vem dividido: sozinha, vale menos" virava "Só seu" */
  [/lembran|fotos? antiga/i,"Lembranças"],[/verde e (a )?[aá]gua/i,"Verde e água"],[/verde|natureza|parque|ar livre|trilha/i,"Ar livre"],[/[aá]gua|\bmar\b|praia/i,"Mar"],
  [/m[uú]sica/i,"Música"],[/dan[cç]/i,"Dança"],[/fam[ií]lia/i,"Família"],[/amiga|amigos/i,"Amigas"],[/quem voc[eê] ama|algu[eé]m querido|gente/i,"Gente querida"],
  [/caf[eé]/i,"Café"],[/cozinh|bolo|receita/i,"Cozinhar"],[/planta|regar/i,"Plantas"],[/casa|aconchego|sof[aá]|manta/i,"Casa"],[/descans|cochil|dormir/i,"Descanso"],
  [/\bsom\b|ouvir/i,"Som"],[/cheiro/i,"Cheiro"],[/novidade|desconhecid|diferente/i,"Novidade"],[/movimento|agito|festa/i,"Movimento"],[/sozinha|s[oó] seu|s[oó] meu/i,"Só seu"]];
window.NOITE_PILULA = function(t){ t = String(t || ""); var best = null, pos = 1e9; PILULA.forEach(function(r){ var m = r[0].exec(t); if(m && m.index < pos){ pos = m.index; best = r[1]; } });
  return best || t.replace(/[.!?]+$/, "").split(/\s+/).slice(0, 3).join(" "); };
/* "Lembra de ontem?": uma foto para cada parte do dia */
var FOTO_HORA = { "Quando você acordou":"regua-hora-de-manha-cedo.png", "As tarefas do dia":"regua-arrumar-a-casa-do-meu-jeito.png", "O almoço":"regua-almoco-de-domingo-com-a-familia-toda.png",
  "O fim da tarde":"regua-ver-o-por-do-sol-de-frente-para-o-mar.png", "A noite":"corpo-pes-para-cima-no-fim-do-dia.png" };
window.NOITE_FOTOS = function(L){ if(!L || L.length < 2 || L.length > 6) return null; var F = L.map(function(t){ return FOTO_HORA[t] || window.NOITE_FOTO_TEMA(t) || window.NOITE_FOTO(t); });
  if(F.some(function(f){ return !f; })) return null; if(new Set(F).size !== F.length) return null; return F; };
window.NOITE_FOTO_SRC = function(f){ return PASTA + "fotos-canva/" + f; };

/* tela do nome: com o teclado aberto, o botão "Seguir" continua à vista */
document.addEventListener("focusin", function(e){ var t = e.target; if(!t || !t.matches || !t.matches("#palco input")) return;
  setTimeout(function(){ try{ var b = t.closest(".cena, #palco").querySelector(".btn:not(.sec)"); (b || t).scrollIntoView({ block:"center", behavior:CALMO ? "auto" : "smooth" }); }catch(x){} }, 350); });
/* Fase 4: põe a foto de cada motivo (acervo: fotos-canva/regua-motivo-*.png) */
var MOT_OK = { con:1, des:1, jei:1, pau:1, sen:1, soc:1 };
function motFotos(raiz){ if(window.F4_SEM_FOTO_MOT) return;   /* 12/12 · Sala 33 B, erro 13: até a Criação fazer as 36 fotos (situação x motivo), o cartão não leva a foto do motivo (era a mesma em todas as cenas); fica a foto da situação, em cima */
  (raiz || document).querySelectorAll("#palco .rg-ops.lista:not(.na-motfotos)").forEach(function(L){
  var bs = L.querySelectorAll(".rg-mot[data-m]"); if(!bs.length || [].some.call(bs, function(b){ return !MOT_OK[b.dataset.m]; })) return;
  L.classList.add("na-motfotos");
  bs.forEach(function(b){ var f = document.createElement("span"); f.className = "na-mft"; var pal = b.querySelector(".rg-mpal");   /* 11/12 · correção: a palavra vai em pílula dentro da foto */
    f.innerHTML = '<img src="' + PASTA + 'fotos-canva/regua-motivo-' + b.dataset.m + '.png" alt="">' + (pal ? '<span class="na-mpill">' + esc(pal.textContent.trim()) + '</span>' : ""); b.insertBefore(f, b.firstChild); if(pal) pal.classList.add("na-esc2"); }); }); }
/* Fase 7: "Como você está?" em fotos */
var SENTE = { Animada:1, Tranquila:1, Bem:1, Cansada:1, Preocupada:1, Triste:1 };
function senteFotos(raiz){ var L = (raiz || document).querySelector("#f7epal:not(.na-sente)"); if(!L) return;
  var bs = L.querySelectorAll("button[data-p]"); if(!bs.length || [].some.call(bs, function(b){ return !SENTE[b.dataset.p]; })) return;
  L.classList.add("na-sente");
  bs.forEach(function(b){ var p = b.dataset.p; b.innerHTML = '<span class="na-mft"><img src="' + PASTA + 'fotos-canva/sentir-' + p.toLowerCase() + '.png" alt=""></span><span class="na-pal">' + esc(p) + '</span>'; }); }
/* tela 13 · volta: a foto da fase em que ela parou, com "Guardei o seu lugar." */
function voltaFoto(raiz){ var v = (raiz || document).querySelector(".bvolta"); if(!v || v.querySelector(".na-volta")) return;
  var onde = v.querySelector(".bvonde"), m = onde && /Fase\s*(\d)/.exec(onde.textContent || "");
  var a = m ? +m[1] : atual(); if(a < 1 || a > 6) return; var f = FASES[a - 1];   /* 11/12 · a fase da foto é a mesma do "Você parou em" e do "Termine a Fase N" */
  var d = document.createElement("div"); d.className = "na-volta";
  d.innerHTML = '<img src="' + PASTA + 'noite/v' + a + '.webp" alt=""><span class="lbp"><span class="tag">Fase ' + a + ' · ' + esc(f.nome) + '</span><span>Guardei o seu lugar.</span></span>';
  var cont = v.querySelector(".btn:not(.sec)"); if(onde){ onde.classList.add("na-esc"); onde.parentNode.insertBefore(d, onde); } else if(cont) cont.parentNode.insertBefore(d, cont); }
/* ---------- 11/12 · "Opa, essa tela tropeçou." (texto do Nizan, tela 19, variação de erro): se um erro do app deixa a tela vazia, ela vê isto, nunca uma mensagem técnica ---------- */
function tropecou(){ var pc = document.getElementById("palco"); if(!pc || document.getElementById("natrope")) return;
  if((pc.innerText || "").trim() || pc.querySelector("img,video,canvas,button")) return;   /* a tela tem conteúdo: o erro não travou nada */
  var d = document.createElement("div"); d.id = "natrope"; d.setAttribute("role", "alert");
  d.innerHTML = '<div class="nt"><img src="' + PASTA + 'mandala-7.webp" alt="" width="132" height="132"><h2>Opa, essa tela tropeçou.</h2>' +
    '<p>Fica tranquila: o que você fez está guardado aqui.</p><button type="button" class="btn">Tentar de novo</button></div>';
  d.querySelector("button").onclick = function(){ location.reload(); }; document.body.appendChild(d); }
window.addEventListener("error", function(e){ if(e && e.target && e.target !== window) return; setTimeout(tropecou, 1500); });
window.addEventListener("unhandledrejection", function(){ setTimeout(tropecou, 1500); });
window.NOITE_TROPECOU_TESTE = function(){ var pc = document.getElementById("palco"); if(pc) pc.innerHTML = ""; tropecou(); };
/* ---------- passa em cada tela nova ---------- */
function passa(raiz){ try{ voltaFoto(raiz); senteFotos(raiz); motFotos(raiz); rotulos(raiz); setas(raiz); bauRecorte(raiz); botaoCaminho(raiz); }catch(x){} }
var agendado = false;
new MutationObserver(function(){ if(agendado) return; agendado = true; requestAnimationFrame(function(){ agendado = false; passa(document); }); })
  .observe(document.documentElement, { childList:true, subtree:true });
passa(document);
})();
