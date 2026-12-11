/* 7entidos · service worker simples (escopo /app/)
   - Páginas: vêm sempre da internet (o app fica sempre atualizado);
     sem internet, mostra a página "Sem internet" (o app usa arquivos de fora,
     como o React, que não funcionam sem conexão).
   - Ícones e a página "Sem internet": ficam guardados no aparelho. */
const VERSAO = '7entidos-app-v9';   /* 11/12: tela 19 na Noite que acende (mandala colorida e letras guardadas) */   /* 11/12: offline.html com o texto do Nizan (tela 19) */   /* 09/12: ícone novo (o 7 de ouro) */
const GUARDAR = [
  '/app/offline.html',
  '/app/manifest.webmanifest',
  '/app/icones/icone-192.png',
  '/app/icones/icone-512.png',
  '/app/icones/icone-maskable-192.png',
  '/app/icones/icone-maskable-512.png',
  '/app/mandala-7.webp',
  '/app/fontes/fraunces-wght.woff2',
  '/app/fontes/nunito-sans-wght.woff2'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSAO).then((c) => c.addAll(GUARDAR)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((nomes) => Promise.all(nomes.filter((n) => n.startsWith('7entidos-app-') && n !== VERSAO).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // não mexe em nada de fora (vídeos, planilha, fontes)

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).catch(() => caches.match('/app/offline.html'))
    );
    return;
  }

  if (GUARDAR.includes(url.pathname)) {
    e.respondWith(caches.match(req).then((r) => r || fetch(req)));
  }
});

/* 05/12 · lembrete da carta do dia (pedido do Daniel; ligado para todos na versão 1.4.0).
   - O app manda o horário escolhido (ex.: "20:00"); fica guardado aqui no celular (cache "7e-lembrete"), nada vai para servidor.
   - Logo depois do "sim", o celular mostra um aviso de confirmação (para a pessoa ver como ele chega).
   - "periodicsync": quando o celular deixar (Chrome, app instalado), confere se já passou do horário e se o aviso de hoje
     ainda não saiu. O celular decide quando acorda o app: sem um servidor de avisos, o horário não é exato.
   - Textos curtos e variados; nada de dado da pessoa. */
const LEMB = '7e-lembrete';
const TEXTOS = [
  'Sua carta do dia chegou. Vem ver?',
  'A Brisa separou uma carta para você hoje.',
  'Sua plantinha ganhou uma folha nova.',
  'Um minutinho para a sua carta de hoje?',
  'Tem uma sensação esperando por você hoje.'
];
function lerLemb() { return caches.open(LEMB).then((c) => c.match('/7e-lembrete.json')).then((r) => (r ? r.json() : {})).catch(() => ({})); }
function gravaLemb(v) { return caches.open(LEMB).then((c) => c.put('/7e-lembrete.json', new Response(JSON.stringify(v), { headers: { 'content-type': 'application/json' } }))); }
function diaHoje() { const d = new Date(Date.now() - 5 * 3600e3); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
function avisa(texto) {
  return self.registration.showNotification('7entidos', { body: texto, icon: '/app/icones/icone-192.png', badge: '/app/icones/icone-192.png', tag: '7e-lembrete', data: { url: '/app/' } });
}
self.addEventListener('message', (e) => {
  const d = e.data || {};
  if (d.tipo !== '7e-lembrete' || !/^\d{2}:\d{2}$/.test(d.hora || '')) return;
  e.waitUntil(gravaLemb({ hora: d.hora, ultimo: '' }).then(() => avisa('Combinado! Todo dia, às ' + d.hora.replace(':00', 'h') + ', eu te aviso da sua carta.')));
});
/* 10/12 · Fase 7 (Íris 2, só a prévia manda): a pista de amanhã para o aviso único, no horário que ela escolheu. Nunca mais de 1 por dia (v.ultimo). */
self.addEventListener('message', (e) => {
  const d = e.data || {};
  if (d.tipo !== '7e-pista' || typeof d.texto !== 'string' || !/^\d{4}-\d{1,2}-\d{1,2}$/.test(d.dia || '')) return;
  e.waitUntil(lerLemb().then((v) => { if (!v.hora) return; v.pista = { dia: d.dia, texto: d.texto.slice(0, 80) }; return gravaLemb(v); }));
});
self.addEventListener('periodicsync', (e) => {
  if (e.tag !== LEMB) return;
  e.waitUntil(lerLemb().then((v) => {
    if (!v.hora) return;
    const [h, m] = v.hora.split(':').map(Number), agora = new Date(), hoje = diaHoje();
    if (v.ultimo === hoje || agora.getHours() * 60 + agora.getMinutes() < h * 60 + m) return;
    v.ultimo = hoje; const n = (v.n || 0) + 1; v.n = n;
    const txt = v.pista && v.pista.dia === hoje ? v.pista.texto : TEXTOS[n % TEXTOS.length];   /* 10/12 · Fase 7 (Íris 2): a pista da noite anterior, se houver */
    return gravaLemb(v).then(() => avisa(txt));
  }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((ls) => {
    const c = ls.find((x) => x.url.indexOf('/app/') >= 0); if (c) return c.focus();
    return self.clients.openWindow((e.notification.data && e.notification.data.url) || '/app/');
  }));
});
