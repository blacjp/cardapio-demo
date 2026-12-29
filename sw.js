// O cardápio não é mais instalável: este arquivo só desfaz a versão anterior nos aparelhos que já a abriram.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => { await caches.delete('cardapio-1'); await self.registration.unregister(); })()));
