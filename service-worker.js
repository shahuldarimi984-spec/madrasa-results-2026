const CACHE_NAME = "asasul-portal-password-v77-auto-update";

const APP_SHELL = [
  "/madrasa-results-2026/",
  "/madrasa-results-2026/manifest.webmanifest",
  "/madrasa-results-2026/app-icon-192.png",
  "/madrasa-results-2026/app-icon-512.png"
];

const APP_URL = "/madrasa-results-2026/";

// Install and cache app shell
self.addEventListener("install", (event) => {
  self.skipWaiting();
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
          const gate = "<script>\n(function(){\n'use strict';\nconst API='https://nryrifmwzzdxwlxwencv.supabase.co/functions/v1/aum-maintenance';\nconst KEY='aum_eduhub_access_version';\nconst SB='sb_publishable_3yBW4LtifO9DmRN14rm85A_yqV8vm2c';\nlet overlay=null,adminToken=null,adminBox=null,checking=false;\nconst isHome=location.pathname==='/madrasa-results-2026/'||location.pathname.endsWith('/madrasa-results-2026/index.html');\nfunction call(action,extra,token){\n return fetch(API,{method:'POST',headers:{'Content-Type':'application/json','apikey':SB,...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify({action,...(extra||{})})}).then(async r=>{const j=await r.json().catch(()=>({}));if(!r.ok)throw Error(j.error||'സേവനം ലഭ്യമല്ല');return j});\n}\nfunction reveal(){document.documentElement.style.visibility='visible';}\nfunction removeOverlay(){if(overlay){overlay.remove();overlay=null;}reveal();}\nfunction showGate(version){\n if(Number(localStorage.getItem(KEY)||0)===Number(version)){removeOverlay();return;}\n document.documentElement.style.visibility='hidden';\n if(overlay)return;\n overlay=document.createElement('div');\n overlay.id='aum-global-maintenance';\n overlay.style.cssText='position:fixed;inset:0;z-index:2147483647;background:linear-gradient(145deg,#092b25,#071a25);display:flex;align-items:center;justify-content:center;padding:20px;font-family:system-ui,Arial,sans-serif;color:#fff;visibility:visible';\n overlay.innerHTML='<div style=\"width:min(100%,410px);text-align:center;background:#ffffff12;border:1px solid #ffffff30;border-radius:22px;padding:27px 22px;box-shadow:0 18px 60px #0005\"><div style=\"font-size:32px\">🔒</div><h2 style=\"margin:8px 0;color:#ffe7b3;font-size:25px\">AUM EduHub</h2><h3 style=\"margin:8px 0 12px;font-size:19px\">താൽക്കാലികമായി പരിപാലനത്തിലാണ്</h3><p style=\"line-height:1.7;margin:0 0 10px\">പ്രിയപ്പെട്ടവരേ, AUM EduHub-ൽ ആവശ്യമായ പരിപാലന പ്രവർത്തനങ്ങൾ നടന്നുകൊണ്ടിരിക്കുകയാണ്. അസൗകര്യത്തിൽ ക്ഷമിക്കണം.</p><p style=\"margin:8px 0 12px\">തുടർന്ന് പ്രവേശിക്കാൻ പാസ്‌വേഡ് നൽകുക.</p><form id=\"aum-gate-form\"><input id=\"aum-gate-pass\" type=\"password\" placeholder=\"പാസ്‌വേഡ്\" required autocomplete=\"current-password\" style=\"box-sizing:border-box;width:100%;padding:14px;border-radius:10px;border:1px solid #ffffff66;font-size:17px;margin:8px 0;background:#fff;color:#172b4d\"><button style=\"width:100%;padding:13px;border:0;border-radius:10px;background:#d7b65c;color:#172b4d;font-size:16px;font-weight:800\">പ്രവേശിക്കുക</button></form><p id=\"aum-gate-error\" style=\"color:#ffb7a9;min-height:22px;margin:8px 0\"></p><button id=\"aum-admin-open\" type=\"button\" style=\"background:transparent;border:1px solid #ffffff66;color:#fff;padding:9px 15px;border-radius:9px\">പ്രധാന അധ്യാപകൻ</button><small style=\"display:block;margin-top:15px;opacity:.8\">ASASUL ULOOM HIGHER SECONDARY MADRASA • PANAKKODE</small></div>';\n document.body.appendChild(overlay);\n overlay.querySelector('#aum-gate-form').addEventListener('submit',async e=>{\n  e.preventDefault();const input=overlay.querySelector('#aum-gate-pass');const err=overlay.querySelector('#aum-gate-error');\n  try{const r=await call('verify',{password:input.value});if(r.ok){localStorage.setItem(KEY,String(r.lock_version));removeOverlay();}else{err.textContent='പാസ്‌വേഡ് ശരിയല്ല. വീണ്ടും ശ്രമിക്കുക.';input.select();}}\n  catch(ex){err.textContent='ഇപ്പോൾ പരിശോധിക്കാൻ കഴിയുന്നില്ല. ഇന്റർനെറ്റ് പരിശോധിക്കുക.';}\n });\n if(localStorage.getItem('aum_admin_device')==='1'){overlay.querySelector('#aum-admin-open').style.display='inline-block';overlay.querySelector('#aum-admin-open').addEventListener('click',openAdmin);}else{overlay.querySelector('#aum-admin-open').style.display='none';}\n}\nfunction openAdmin(){\n if(adminBox){adminBox.remove();adminBox=null;return;}\n adminBox=document.createElement('div');\n adminBox.style.cssText='position:fixed;inset:0;z-index:2147483648;background:#071a25c9;display:flex;align-items:center;justify-content:center;padding:18px;font-family:system-ui,Arial,sans-serif;color:#172b4d';\n adminBox.innerHTML='<div style=\"width:min(100%,390px);background:#fff;border-radius:18px;padding:22px;box-shadow:0 15px 50px #0005\"><div style=\"display:flex;justify-content:space-between;align-items:center\"><h2 style=\"margin:0;color:#172b4d\">ADMIN CONTROL</h2><button id=\"aum-admin-close\" type=\"button\" style=\"background:#edf1f6;color:#172b4d;padding:7px 11px\">✕</button></div><p style=\"margin:7px 0 13px;color:#64748b\">പ്രധാന അധ്യാപകൻ</p><div id=\"aum-admin-login\"><label style=\"display:block;margin:9px 0 5px\">ഇമെയിൽ</label><input id=\"aum-admin-email\" type=\"email\" autocomplete=\"username\" style=\"width:100%;box-sizing:border-box;padding:12px;border:1px solid #cbd5e1;border-radius:9px\"><label style=\"display:block;margin:9px 0 5px\">പാസ്‌വേഡ്</label><input id=\"aum-admin-password\" type=\"password\" autocomplete=\"current-password\" style=\"width:100%;box-sizing:border-box;padding:12px;border:1px solid #cbd5e1;border-radius:9px\"><button id=\"aum-admin-login-btn\" type=\"button\" style=\"width:100%;margin-top:13px;padding:12px;background:#172b4d;color:white;border-radius:9px;font-weight:800\">ലോഗിൻ ചെയ്യുക</button></div><div id=\"aum-admin-actions\" style=\"display:none\"><p style=\"color:#16794b;font-weight:700\">പ്രധാന അധ്യാപക പ്രവേശനം സ്ഥിരീകരിച്ചു.</p><button id=\"aum-lock\" type=\"button\" style=\"width:100%;padding:12px;margin:5px 0;background:#a83232;color:white;border-radius:9px\">LOCK – പരിപാലനത്തിലേക്ക് മാറ്റുക</button><button id=\"aum-unlock\" type=\"button\" style=\"width:100%;padding:12px;margin:5px 0;background:#16794b;color:white;border-radius:9px\">UNLOCK – എല്ലാവർക്കും തുറക്കുക</button><label style=\"display:block;margin:12px 0 5px\">പുതിയ പാസ്‌വേഡ് (കുറഞ്ഞത് 8 അക്ഷരം)</label><input id=\"aum-new-password\" type=\"password\" autocomplete=\"new-password\" style=\"width:100%;box-sizing:border-box;padding:12px;border:1px solid #cbd5e1;border-radius:9px\"><button id=\"aum-set-password\" type=\"button\" style=\"width:100%;padding:12px;margin-top:8px;background:#c9a45c;color:#172b4d;border-radius:9px;font-weight:800\">പാസ്‌വേഡ് മാറ്റുക</button><button id=\"aum-admin-logout\" type=\"button\" style=\"width:100%;padding:9px;margin-top:8px;background:#edf1f6;color:#172b4d;border-radius:9px\">ലോഗ് ഔട്ട്</button></div><p id=\"aum-admin-msg\" style=\"min-height:22px;margin:10px 0 0;color:#a83232;font-size:14px\"></p></div>';\n document.body.appendChild(adminBox);\n const $=id=>adminBox.querySelector('#'+id),msg=t=>{$('aum-admin-msg').textContent=t;};\n $('aum-admin-close').onclick=()=>{adminBox.remove();adminBox=null;};\n $('aum-admin-login-btn').onclick=async()=>{\n  msg('അക്കൗണ്ട് പരിശോധിക്കുന്നു...');\n  try{\n   const res=await fetch('https://nryrifmwzzdxwlxwencv.supabase.co/auth/v1/token?grant_type=password',{method:'POST',headers:{'Content-Type':'application/json','apikey':SB},body:JSON.stringify({email:$('aum-admin-email').value,password:$('aum-admin-password').value})});\n   const data=await res.json();if(!res.ok||!data.access_token)throw Error(data.msg||data.message||'ലോഗിൻ വിവരങ്ങൾ ശരിയല്ല');\n   await call('admin_check',{},data.access_token);adminToken=data.access_token;\n   $('aum-admin-login').style.display='none';$('aum-admin-actions').style.display='block';msg('');\n  }catch(ex){msg(ex.message||'ലോഗിൻ പരാജയപ്പെട്ടു');}\n };\n async function adminAction(action,extra){\n  try{msg('സംരക്ഷിക്കുന്നു...');await call(action,extra||{},adminToken);msg('മാറ്റം വിജയിച്ചു.');if(action==='unlock'){localStorage.removeItem(KEY);removeOverlay();}if(action==='lock'){const s=await call('status');showGate(s.lock_version);}}\n  catch(ex){msg(ex.message||'മാറ്റം പരാജയപ്പെട്ടു');}\n }\n $('aum-lock').onclick=()=>adminAction('lock');\n $('aum-unlock').onclick=()=>adminAction('unlock');\n $('aum-set-password').onclick=()=>{const p=$('aum-new-password').value;if(p.length<8){msg('കുറഞ്ഞത് 8 അക്ഷരം നൽകുക.');return;}adminAction('set_password',{password:p});};\n $('aum-admin-logout').onclick=()=>{adminToken=null;$('aum-admin-actions').style.display='none';$('aum-admin-login').style.display='block';$('aum-admin-password').value='';msg('ലോഗ് ഔട്ട് ചെയ്തു.');};\n}\nfunction addHomeControl(){\n if(!isHome||localStorage.getItem('aum_admin_device')!=='1'||document.getElementById('aum-admin-entry'))return;\n const b=document.createElement('button');b.id='aum-admin-entry';b.type='button';b.textContent='ADMIN CONTROL';\n b.style.cssText='position:fixed;right:12px;bottom:12px;z-index:9998;padding:9px 13px;border-radius:10px;border:1px solid #c9a45c;background:#172b4d;color:#fff;font-size:12px;font-weight:800;box-shadow:0 3px 12px #0003';\n b.onclick=openAdmin;document.body.appendChild(b);\n}\nasync function check(){\n if(checking)return;checking=true;\n try{\n  const s=await call('status');\n  if(s.is_locked)showGate(s.lock_version);\n  else{localStorage.removeItem(KEY);removeOverlay();}\n }catch(e){\n  if(localStorage.getItem('aum_eduhub_access')==='1'){reveal();}\n  else legacyFallback();\n }finally{checking=false;}\n}\nfunction legacyFallback(){\n if(localStorage.getItem('aum_eduhub_access')==='1'){reveal();return;}\n document.documentElement.style.visibility='hidden';\n if(overlay)return;\n overlay=document.createElement('div');overlay.style.cssText='position:fixed;inset:0;z-index:2147483647;background:linear-gradient(145deg,#092b25,#071a25);display:flex;align-items:center;justify-content:center;padding:20px;color:white;font-family:Arial,sans-serif;visibility:visible';\n overlay.innerHTML='<div style=\"width:min(100%,390px);text-align:center;background:#ffffff12;border:1px solid #ffffff30;border-radius:20px;padding:26px 20px\"><h2>AUM EduHub</h2><h3>താൽക്കാലികമായി പരിപാലനത്തിലാണ്</h3><p>തുടർന്ന് പ്രവേശിക്കാൻ പാസ്‌വേഡ് നൽകുക.</p><form id=\"aum-old-form\"><input id=\"aum-old-pass\" type=\"password\" required placeholder=\"പാസ്‌വേഡ്\" style=\"box-sizing:border-box;width:100%;padding:13px;border-radius:9px\"><button style=\"width:100%;padding:13px;margin-top:10px;background:#d7b65c;border:0;border-radius:9px\">പ്രവേശിക്കുക</button></form><p id=\"aum-old-error\"></p><button id=\"aum-old-admin\" style=\"background:transparent;color:white;border:1px solid #ffffff66;padding:9px\">പ്രധാന അധ്യാപകൻ</button></div>';\n document.body.appendChild(overlay);\n overlay.querySelector('#aum-old-form').onsubmit=async e=>{e.preventDefault();const p=overlay.querySelector('#aum-old-pass').value;const d=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(p)))).map(x=>x.toString(16).padStart(2,'0')).join('');if(d==='b3e310f6f47aff3da1b59b3a885c19f697323c436a3cdd72d14932a33d4dc057'){localStorage.setItem('aum_eduhub_access','1');removeOverlay();}else overlay.querySelector('#aum-old-error').textContent='പാസ്‌വേഡ് ശരിയല്ല.';};\n overlay.querySelector('#aum-old-admin').onclick=openAdmin;\n}\nfunction start(){if(new URLSearchParams(location.search).get('aumadmin')==='enable'){localStorage.setItem('aum_admin_device','1');history.replaceState(null,'',location.pathname+location.hash);}check();addHomeControl();setInterval(check,7000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)check();});}\nif(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();\n})();\n</script>";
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
