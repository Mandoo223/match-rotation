var DB = "https://match-rotation-default-rtdb.firebaseio.com/m/notify.json";
var CN = "kl-v256",
  SHELL = [
    "./",
    "index.html",
    "style.min.css?v=256",
    "js/boot.js?v=256",
    "js/rotation.js?v=256",
    "js/app.js?v=256",
  "js/welcome.js?v=256",
  "js/tour.js?v=256",
  "js/qrcode.js?v=256",
    "manifest.json",
    "icon-192.png",
    "logo.jpg",
  ];
self.addEventListener("install", function (e) {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CN).then(function (c) {
      return Promise.all(
        SHELL.map(function (u) {
          return c.add(u).catch(function () {});
        }),
      );
    }),
  );
});
self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches
      .keys()
      .then(function (ks) {
        return Promise.all(
          ks
            .filter(function (k) {
              return k !== CN;
            })
            .map(function (k) {
              return caches.delete(k);
            }),
        );
      })
      .then(function () {
        return self.clients.claim();
      }),
  );
});
self.addEventListener("fetch", function (e) {
  var q = e.request;
  if (q.method !== "GET") return;
  var u = new URL(q.url);
  if (u.origin === location.origin) {
    // versioned files (app.js?v=253 …) never change: serve the saved copy instantly
    if (/[?&]v=\d/.test(u.search) && q.mode !== "navigate") {
      e.respondWith(
        caches.match(q).then(function (m) {
          return m || fetch(q).then(function (r) {
            if (r && r.ok) { var c = r.clone(); caches.open(CN).then(function (ca) { ca.put(q, c); }); }
            return r;
          });
        }),
      );
      return;
    }
    // everything else: try the network, but on a weak connection (pitch side!)
    // don't hang — after 4 s answer from the saved copy and keep updating behind
    var net = fetch(q, q.mode === "navigate" ? { cache: "no-cache" } : undefined).then(function (r) {
      if (r && r.ok) {
        var c = r.clone();
        caches.open(CN).then(function (ca) {
          ca.put(u.search ? new Request(u.origin + u.pathname) : q, c);
        });
      }
      return r;
    });
    var saved = function () {
      return caches.match(q, { ignoreSearch: true }).then(function (m) {
        return m || (q.mode === "navigate" ? caches.match("index.html") : undefined);
      });
    };
    e.respondWith(
      new Promise(function (res) {
        var done = false;
        var t = setTimeout(function () {
          saved().then(function (m) { if (m && !done) { done = true; res(m); } });
        }, 4000);
        net.then(function (r) { if (!done) { done = true; clearTimeout(t); res(r); } }, function () {
          clearTimeout(t);
          saved().then(function (m) { if (!done) { done = true; res(m || Response.error()); } });
        });
      }),
    );
    e.waitUntil(net.catch(function () {}));
    return;
  }
  if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(
      caches.match(q).then(function (m) {
        return (
          m ||
          fetch(q).then(function (r) {
            var c = r.clone();
            caches.open(CN).then(function (ca) {
              ca.put(q, c);
            });
            return r;
          })
        );
      }),
    );
  }
});
self.addEventListener("push", function (e) {
  var p = null;
  try {
    p = e.data && e.data.json();
  } catch (x) {}
  e.waitUntil(
    (p
      ? Promise.resolve(p)
      : fetch(DB, { cache: "no-store" })
          .then(function (r) {
            return r.json();
          })
          .catch(function () {
            return null;
          })
    ).then(function (n) {
      n = n || { title: "Match update", body: "Open the page for details" };
      return self.registration.showNotification(n.title || "Match update", {
        body: n.body || "",
        tag: "match-" + (n.id || Date.now()) + "-" + Date.now(),
        icon: "icon-192.png",
        badge: "icon-192.png",
        // make sure the phone plays its notification sound and buzzes every time
        silent: false,
        renotify: true,
        vibrate: [400, 120, 400, 120, 600],
        requireInteraction: true,
        // where a tap should take the phone (e.g. the owner's Organisers screen)
        data: { url: n.url || "./" },
      });
    }),
  );
});
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  var to = (e.notification.data && e.notification.data.url) || "./";
  if (!/^\.\/(\?[\w=&-]*)?$/.test(to)) to = "./"; // only pages of this app
  e.waitUntil(
    self.clients.matchAll({ type: "window" }).then(function (cs) {
      for (var i = 0; i < cs.length; i++) {
        if (to !== "./" && "navigate" in cs[i])
          return cs[i].navigate(to).then(function (c) { return c && c.focus(); }, function () { return self.clients.openWindow(to); });
        if ("focus" in cs[i]) return cs[i].focus();
      }
      return self.clients.openWindow(to);
    }),
  );
});
