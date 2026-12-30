// LIL-TEC 通知：接收推播、點擊後開啟對應頁面
const GAS = 'https://script.google.com/macros/s/AKfycbx2kri46qIVltdSBnYxRrNfKwvwjvkyLAiuUEbSQwqhbdqDSFHjkbNIRCj3cLaE1KT7wg/exec';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data.json(); } catch (err) {}
  const show = self.registration.showNotification(d.title || 'LIL-TEC', {
    body: d.body || '您有新的通知', tag: d.tag, icon: 'icon-192.png', badge: 'badge.png',
    data: { tab: d.cat === '簽核' ? 'pending' : 'notify' },
  });
  // 先顯示通知，再回報「手機已收到」；回報失敗不影響通知
  const ack = shown => !d.a ? 0 : fetch(GAS, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action: 'pushAck', id: d.a[0], dev: d.a[1], key: d.a[2], shown }) }).catch(() => {});
  e.waitUntil(show.then(() => ack(true), () => ack(false)));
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
