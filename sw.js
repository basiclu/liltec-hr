// LIL-TEC 通知：接收推播、點擊後開啟對應頁面
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data.json(); } catch (err) {}
  e.waitUntil(self.registration.showNotification(d.title || 'LIL-TEC', {
    body: d.body || '您有新的通知', tag: d.tag, icon: 'icon-192.png', badge: 'badge.png',
    data: { tab: d.cat === '簽核' ? 'pending' : 'notify' },
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const tab = (e.notification.data || {}).tab || 'notify';
  e.waitUntil((async () => {
    const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const w = list.find(c => c.url.startsWith(self.registration.scope));
    if (w) { w.postMessage({ tab }); return w.focus(); }
    return self.clients.openWindow('./?tab=' + tab);
  })());
});
