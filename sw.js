// Service worker: shows the daily push notification and opens the page when it's tapped.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));

self.addEventListener("push", event => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch { data = { body: event.data?.text() }; }
  event.waitUntil(self.registration.showNotification(data.title || "Snoopy the Author", {
    body: data.body || "Today's line is ready.",
    icon: "icon-192.png",
    tag: "daily-line",
    data: { url: data.url || self.registration.scope },
  }));
});

self.addEventListener("notificationclick", event => {
  event.notification.close();
  const url = new URL(event.notification.data?.url || "./", self.registration.scope).href;
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const open = windows.find(w => w.url === url);
    return open ? open.focus() : self.clients.openWindow(url);
  })());
});
