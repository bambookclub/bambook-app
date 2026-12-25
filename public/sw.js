// Only shows a friendly page when there is no internet. Nothing personal is stored on the device.
const CACHE = "bb-offline-v1";
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.add("/offline.html")).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  if (e.request.mode === "navigate") e.respondWith(fetch(e.request).catch(() => caches.match("/offline.html")));
});

self.addEventListener("push", (e) => {
  const { body, url } = e.data?.json() ?? {};
  e.waitUntil(self.registration.showNotification("BamBookClub", { body, data: url, icon: "/icon-192.png", tag: url }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(self.clients.openWindow(e.notification.data || "/"));
});
