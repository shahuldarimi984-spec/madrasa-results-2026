const CACHE_NAME = "asasul-portal-v3";

const APP_SHELL = [
  "/madrasa-results-2026/",
  "/madrasa-results-2026/manifest.webmanifest",
  "/madrasa-results-2026/app-icon-192.png",
  "/madrasa-results-2026/app-icon-512.png"
];

const APP_URL = "/madrasa-results-2026/";

// Install and cache app shell
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
  );
});

// Allow app to activate after user chooses update
self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") {
    self.skipWaiting();
  }

  if (event.data?.type === "SET_BADGE") {
    const count = Number(event.data.count) || 0;

    if (count > 0 && self.registration.setAppBadge) {
      self.registration.setAppBadge(count).catch(() => {});
    } else if (self.registration.clearAppBadge) {
      self.registration.clearAppBadge().catch(() => {});
    }
  }
});

// Activate new worker
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

// Receive Web Push notifications
self.addEventListener("push", (event) => {
  let data = {};

  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = {
      title: "AUM EDUHUB",
      body: event.data ? event.data.text() : "പുതിയ അറിയിപ്പുണ്ട്"
    };
  }

  const title = data.title || "AUM EDUHUB";

  const options = {
    body: data.body || "പുതിയ അറിയിപ്പുണ്ട്",
    icon: APP_URL + "app-icon-192.png",
    badge: APP_URL + "app-icon-192.png",
    tag: data.tag || "aum-eduhub-notification",
    renotify: true,
    data: {
      url: data.url || APP_URL
    }
  };

  event.waitUntil(
    self.registration.showNotification(title, options)
      .then(() => {
        if (self.registration.setAppBadge) {
          return self.registration.setAppBadge(
            Number(data.badgeCount) || 1
          ).catch(() => {});
        }
      })
  );
});

// Open the app when notification is clicked
self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const targetUrl = new URL(
    event.notification.data?.url || APP_URL,
    self.location.origin
  );

  // Do not allow notification payloads to open external websites
  if (targetUrl.origin !== self.location.origin) {
    return;
  }

  event.waitUntil(
    self.clients.matchAll({
      type: "window",
      includeUncontrolled: true
    }).then((clients) => {
      for (const client of clients) {
        if ("focus" in client) {
          client.navigate(targetUrl.href);
          return client.focus();
        }
      }

      return self.clients.openWindow(targetUrl.href);
    })
  );
});

// Network first, cached fallback
self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);

  if (
    url.origin !== self.location.origin ||
    request.method !== "GET"
  ) {
    return;
  }

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok && APP_SHELL.includes(url.pathname)) {
          const copy = response.clone();

          caches.open(CACHE_NAME).then((cache) =>
            cache.put(request, copy)
          );
        }

        return response;
      })
      .catch(async () => {
        const cached = await caches.match(request);
        if (cached) return cached;

        if (request.mode === "navigate") {
          return caches.match(APP_URL);
        }

        return new Response("", { status: 503 });
      })
  );
});
