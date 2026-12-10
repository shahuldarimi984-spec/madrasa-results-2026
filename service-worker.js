const CACHE_NAME = "asasul-portal-password-v74-user-update";

const APP_SHELL = [
  "/madrasa-results-2026/",
  "/madrasa-results-2026/manifest.webmanifest",
  "/madrasa-results-2026/app-icon-192.png",
  "/madrasa-results-2026/app-icon-512.png"
];

const APP_URL = "/madrasa-results-2026/";

// Install and cache app shell
self.addEventListener("install", (event) => {
  // Keep the new worker waiting until the user taps UPDATE.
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
      .then(async (response) => {
        if (response.ok && APP_SHELL.includes(url.pathname)) {
          const copy = response.clone();

          caches.open(CACHE_NAME).then((cache) =>
            cache.put(request, copy)
          );
        }

        if (request.mode === "navigate" && response.ok && (response.headers.get("content-type") || "").includes("text/html")) {
          const html = await response.text();
          const gate = "<script>\n(function(){\nconst KEY=\"aum_eduhub_access\";\nif(localStorage.getItem(KEY)===\"1\") return;\ndocument.documentElement.style.visibility=\"hidden\";\ndocument.addEventListener(\"DOMContentLoaded\",function(){\nconst overlay=document.createElement(\"div\");\noverlay.style.cssText=\"position:fixed;inset:0;z-index:2147483647;background:linear-gradient(145deg,#092b25,#071a25);display:flex;align-items:center;justify-content:center;padding:22px;font-family:Arial,sans-serif;color:#fff\";\noverlay.innerHTML='<div style=\"width:min(100%,390px);text-align:center;background:#ffffff12;border:1px solid #ffffff30;border-radius:20px;padding:28px 22px\"><div style=\"font-size:34px\">🔒</div><h2>AUM EDUHUB</h2><h3>അറ്റകുറ്റപ്പണികൾ നടന്നുകൊണ്ടിരിക്കുന്നു</h3><p>സൈറ്റ് തുറക്കാൻ പ്രവേശന പാസ്‌വേഡ് നൽകുക</p><form id=\"aum-gate-form\"><input id=\"aum-gate-pass\" type=\"password\" placeholder=\"പാസ്‌വേഡ്\" required style=\"box-sizing:border-box;width:100%;padding:14px;border-radius:10px;font-size:17px;margin:10px 0\"><button style=\"width:100%;padding:14px;border:0;border-radius:10px;background:#d7b65c;font-size:17px;font-weight:bold\">പ്രവേശിക്കുക</button></form><p id=\"aum-gate-error\" style=\"color:#ffb7a9;min-height:22px\"></p><small>ASASUL ULOOM HIGHER SECONDARY MADRASA – PANAKKODE</small></div>';\ndocument.body.appendChild(overlay);\ndocument.getElementById(\"aum-gate-form\").addEventListener(\"submit\",async function(e){\ne.preventDefault();\nconst val=document.getElementById(\"aum-gate-pass\").value;\nconst digest=Array.from(new Uint8Array(await crypto.subtle.digest(\"SHA-256\",new TextEncoder().encode(val)))).map(x=>x.toString(16).padStart(2,\"0\")).join(\"\");\nif(digest===\"b3e310f6f47aff3da1b59b3a885c19f697323c436a3cdd72d14932a33d4dc057\"){localStorage.setItem(KEY,\"1\");overlay.remove();document.documentElement.style.visibility=\"visible\";}\nelse document.getElementById(\"aum-gate-error\").textContent=\"പാസ്‌വേഡ് ശരിയല്ല. വീണ്ടും ശ്രമിക്കുക.\";\n});\ndocument.documentElement.style.visibility=\"visible\";\n});\n})();\n</script>";
          const injected = html.includes("</head>") ? html.replace("</head>", gate + "</head>") : gate + html;
          const headers = new Headers(response.headers);
          headers.delete("content-length");
          headers.delete("content-encoding");
          headers.delete("etag");
          return new Response(injected, { status: response.status, statusText: response.statusText, headers });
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
