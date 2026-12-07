/* AUM EDUHUB web-push client */
(function () {
  "use strict";
  const VAPID_PUBLIC_KEY = "BAJiW09ArfoUfBZZ1JR_jig8hwjBNiD0l-7lsSeBoX6SmdohDSZ5FKznrNAeYNnwf6RAavzvkSzLZt6Ynkh4qcs";
  const BASE = "/madrasa-results-2026/";
  function urlBase64ToUint8Array(value) {
    const padding = "=".repeat((4 - value.length % 4) % 4);
    const raw = atob((value + padding).replace(/-/g, "+").replace(/_/g, "/"));
    return Uint8Array.from(raw, c => c.charCodeAt(0));
  }
  async function enable(options) {
    if (!options.db || !("serviceWorker" in navigator) || !("PushManager" in window)) {
      throw new Error("ഈ ഉപകരണത്തിൽ push notification പിന്തുണ ലഭ്യമല്ല.");
    }
    const permission = await Notification.requestPermission();
    if (permission !== "granted") throw new Error("Notification അനുമതി അനുവദിച്ചിട്ടില്ല.");
    const registration = await navigator.serviceWorker.register(BASE + "service-worker.js", {scope: BASE});
    await navigator.serviceWorker.ready;
    let subscription = await registration.pushManager.getSubscription();
    if (!subscription) subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
    });
    const keys = subscription.toJSON().keys || {};
    const {error} = await options.db.rpc("register_aum_push_subscription", {
      p_endpoint: subscription.endpoint,
      p_p256dh: keys.p256dh,
      p_auth: keys.auth,
      p_actor_type: options.actorType,
      p_parent_session_token: options.actorType === "parent" && options.getParentToken ? options.getParentToken() : null
    });
    if (error) throw error;
    return subscription;
  }
  function addButton(options) {
    const host = options.container;
    if (!host || host.querySelector("[data-aum-push-button]")) return;
    const wrap = document.createElement("div");
    wrap.style.cssText = "margin:14px 0;padding:12px;border:1px solid #d7e3f4;border-radius:12px;background:#f5f9ff";
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.aumPushButton = "1";
    button.textContent = "🔔 അറിയിപ്പുകൾ ലഭിക്കാൻ ഇവിടെ അമർത്തുക";
    button.style.cssText = "padding:11px 16px;border:0;border-radius:9px;background:#1769aa;color:white;font-weight:600;cursor:pointer";
    const status = document.createElement("div");
    status.style.cssText = "margin-top:8px;font-size:13px";
    button.addEventListener("click", async () => {
      button.disabled = true;
      status.textContent = "അറിയിപ്പുകൾ പ്രവർത്തനക്ഷമമാക്കുന്നു…";
      try {
        await enable(options);
        button.textContent = "🔔 അറിയിപ്പുകൾ പ്രവർത്തനക്ഷമമാണ്";
        status.textContent = "ഈ ഉപകരണത്തിൽ അറിയിപ്പുകൾ ലഭിക്കും.";
      } catch (e) {
        status.textContent = e && e.message ? e.message : "അറിയിപ്പുകൾ സജ്ജമാക്കാൻ കഴിഞ്ഞില്ല.";
        button.disabled = false;
      }
    });
    wrap.append(button, status);
    host.prepend(wrap);
  }
  window.AUMPush = {addButton, enable};
})();