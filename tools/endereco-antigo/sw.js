// O app mudou de endereço. Este arquivo só existe para desligar a cópia antiga do app nos aparelhos: sem
// ela, o endereço antigo passa a abrir a página que leva ao novo (index.html). A página do app antigo
// recarrega sozinha quando ele assume, como numa atualização comum.
// No mesmo site moram o app novo e as cópias dele ("badluck-…"): aqui só se apagam as antigas.
const PREFIX = /-teste\//i.test(self.location.pathname) ? 'dados-de-arkham-teste-v' : 'dados-de-arkham-v';

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) if (key.startsWith(PREFIX)) await caches.delete(key);
  await self.registration.unregister();
})()));
