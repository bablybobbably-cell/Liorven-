self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("push", (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = { body: event.data?.text() || "" };
  }

  const data = payload.notification || payload;
  const title = data.title || "LIORVEN";
  const body = data.body || data.message || "لديك إشعار جديد.";
  const requestedUrl = data.url || data.data?.url || "/";
  const safeUrl = (() => {
    try {
      const url = new URL(requestedUrl, self.location.origin);
      return url.origin === self.location.origin ? url.href : self.location.origin + "/";
    } catch {
      return self.location.origin + "/";
    }
  })();

  event.waitUntil(self.registration.showNotification(title, {
    body,
    icon: "/icons/liorven.svg",
    badge: "/icons/liorven.svg",
    dir: "rtl",
    lang: "ar",
    data: { url: safeUrl },
    tag: data.tag || "liorven-notification"
  }));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = event.notification.data?.url || self.location.origin + "/";
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of windows) {
      if (new URL(client.url).origin === self.location.origin) {
        await client.focus();
        if ("navigate" in client) await client.navigate(target);
        return;
      }
    }
    await self.clients.openWindow(target);
  })());
});
