// App do painel: recebe o aviso de pedido com o app fechado e faz o app abrir mesmo com internet ruim. Com internet, a versão do servidor sempre vem primeiro: nunca fica preso numa antiga.
// Pedidos e login não passam por aqui.
const CACHE = 'painel-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => { for (const k of await caches.keys()) if (/^(cardapio|painel)-/.test(k) && k !== CACHE) await caches.delete(k); await self.clients.claim(); })()));
const chave = (req) => req.url.split('#')[0].split('?')[0];
const guardar = async (req, r) => { if (r.ok && r.type === 'basic') await (await caches.open(CACHE)).put(chave(req), r.clone()).catch(() => {}); return r; };
const serve = (url) => { const u = new URL(url); return u.origin === self.location.origin && (!u.pathname.includes('/api/') || u.pathname === '/api/cardapio'); };
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || !serve(req.url)) return;
  const rede = fetch(req).then((r) => { const c = r.clone(); e.waitUntil(guardar(req, c)); return r; });
  rede.catch(() => {});
  e.respondWith((async () => {
    const salvo = await (await caches.open(CACHE)).match(chave(req));
    if (!salvo) return rede;
    if (req.url.includes('/fotos/')) return salvo; // a foto nova chega para a próxima vez
    return Promise.race([rede, new Promise((ok) => setTimeout(() => ok(salvo), 4000))]).catch(() => salvo);
  })());
});
// A primeira visita carrega antes de este arquivo existir: a página manda a lista do que já usou
self.addEventListener('message', (e) => {
  if (!Array.isArray(e.data?.guardar)) return;
  e.waitUntil(Promise.all(e.data.guardar.filter(serve).slice(0, 60).map((u) => fetch(u).then((r) => guardar({ url: u }, r)).catch(() => {}))));
});
self.addEventListener('push', (e) => {
  let d = {}; try { d = e.data.json(); } catch { /* mostra o aviso padrão */ }
  e.waitUntil(self.registration.showNotification(d.titulo || 'Pedido novo', { body: d.corpo || 'Abra o painel para ver.', tag: `pedido-${d.n || 0}`, renotify: true, requireInteraction: true, icon: './painel-192.png', vibrate: [300, 120, 300], data: d.n }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil((async () => {
    const abertas = await self.clients.matchAll({ type: 'window' }), j = abertas.find((c) => c.url.startsWith(self.registration.scope));
    if (!j) return self.clients.openWindow(`${self.registration.scope}#${e.notification.data || ''}`);
    await j.focus(); j.postMessage({ abrir: e.notification.data });
  })());
});
