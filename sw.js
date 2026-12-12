// Receives messages and pictures shared to Money Toolkit
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'POST' || !u.pathname.endsWith('/share')) return;
  e.respondWith((async () => {
    try {
      const f = await e.request.formData();
      const c = await caches.open('mt-share');
      const id = Date.now();
      const imgs = f.getAll('img').filter(x => x && x.size);
      for (let i = 0; i < imgs.length; i++)
        await c.put('share-img-' + id + '-' + i, new Response(imgs[i]));
      const t = String(f.get('text') || f.get('title') || '').trim();
      // a picture's title is only its file name, so keep text only when there is no picture
      if (t && !imgs.length) await c.put('share-text-' + id, new Response(t));
    } catch (err) {}
    return Response.redirect('./', 303);
  })());
});
