["gesturestart", "gesturechange", "gestureend"].forEach(function (t) {
  document.addEventListener(
    t,
    function (e) {
      e.preventDefault();
    },
    { passive: false },
  );
});
var FB = "https://match-rotation-default-rtdb.firebaseio.com/m";
var MID = (location.hash.match(/m=([\w-]+)/) || [])[1] || null,
  SETUP = null;
var LEG = MID === "boudy";
var AK = "AIzaSyCMIxGN-hUd3CpuM-uv9ZJyjRMD8uYculA",
  AUTH = "";
var KW = "https://koralog-push.mandodoak12.workers.dev/api/write";
(function () {
  var f0 = window.fetch;
  function direct(u, o) {
    if (typeof u === "string" && AUTH && u.indexOf("firebaseio.com") >= 0)
      u +=
        (u.indexOf("?") >= 0 ? "&" : "?") + "auth=" + encodeURIComponent(AUTH);
    return f0.call(window, u, o);
  }
  // Every change to a match goes through the KoraLog server, which checks who
  // is asking and refuses old versions. If that server isn't reachable yet,
  // fall back to writing directly (the database rules still protect it).
  // practice matches never touch the server: they live in this phone only
  function local(u, o) {
    var mm = u.match(/firebaseio\.com\/m\/(matches|list|aud|bk|hx|health)\/(practice_[\w-]+)((?:\/[^?.]*)?)\.json/);
    var st = {};
    try { st = JSON.parse(localStorage.getItem("kl_practice") || "{}"); } catch (e) {}
    var key = mm[1] + "/" + mm[2], path = (mm[3] || "").split("/").filter(Boolean);
    var meth = (o && o.method) || "GET";
    function walk(obj, ps, mk) {
      for (var i = 0; i < ps.length - 1; i++) {
        if (!obj[ps[i]] || typeof obj[ps[i]] !== "object") { if (!mk) return null; obj[ps[i]] = {}; }
        obj = obj[ps[i]];
      }
      return obj;
    }
    var root = { v: st[key] };
    var full = ["v"].concat(path);
    function sv(x) {
      if (x && typeof x === "object") {
        if (x[".sv"] === "timestamp") return Date.now();
        var r = Array.isArray(x) ? [] : {};
        for (var k in x) r[k] = sv(x[k]);
        return r;
      }
      return x;
    }
    var out = null;
    if (meth === "GET") {
      var cur = root;
      for (var i = 0; i < full.length && cur != null; i++) cur = cur[full[i]];
      out = cur == null ? null : cur;
      if (/shallow=true/.test(u) && out && typeof out === "object") { var sh = {}; for (var k in out) sh[k] = true; out = sh; }
    } else {
      var body = o.body == null ? null : sv(JSON.parse(o.body));
      if (meth === "PATCH") {
        for (var k2 in body || {}) {
          var ps = full.concat(k2.split("/")), par = walk(root, ps, true);
          par[ps[ps.length - 1]] = body[k2];
        }
      } else {
        var par2 = walk(root, full, true);
        if (meth === "DELETE" || body === null) delete par2[full[full.length - 1]];
        else par2[full[full.length - 1]] = body;
      }
      if (root.v === undefined) delete st[key]; else st[key] = root.v;
      try { localStorage.setItem("kl_practice", JSON.stringify(st)); } catch (e) {}
      out = body;
    }
    return Promise.resolve(new Response(JSON.stringify(out), { status: 200, headers: { "content-type": "application/json" } }));
  }
  window.fetch = function (u, o) {
    if (typeof u === "string" && /\/m\/(matches|list|aud|bk|hx|health)\/practice_/.test(u)) return local(u, o);
    var m = o && o.method;
    var hit = typeof u === "string" && m && m !== "GET" &&
      u.match(/firebaseio\.com\/m\/(matches|list)\/([\w-]+)(\/[^?]*)?\.json/);
    if (!hit) return direct(u, o);
    var mid = hit[2], rest = (hit[3] || "").replace(/^\//, "");
    // notification sign-ups go straight to the database: any viewer may add
    // their own phone, and the database rules stop them touching anyone else's
    if (hit[1] === "matches" && /^subs\//.test(rest)) return direct(u, o);
    var p = hit[1] === "list" ? "@list" + (rest ? "/" + rest : "") : rest;
    var v = null;
    try { v = o.body == null ? null : JSON.parse(o.body); } catch (e) { return direct(u, o); }
    var send = function () {
      return f0.call(window, KW, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ tok: AUTH, mid: mid, ops: [{ p: p, m: m, v: v }] }),
      });
    };
    // the app opens before the sign-in is ready: wait for it. No sign-in (bad
    // network) counts as offline, so the change is kept on the phone and sent later
    return authGet().then(function (tok) {
      if (!tok) throw new TypeError("no sign-in yet");
      return send().then(function (r) {
        // sign-in expired: renew it once and try again
        return r.status !== 401 ? r : authGet(true).then(function (t2) {
          if (!t2) throw new TypeError("no sign-in yet");
          return send();
        });
      }).then(function (r) {
        // worker not ready / doesn't know this kind of change / failed: write directly
        // (the database rules still decide) so nothing is ever lost
        if (r.status === 404 || r.status === 400 || r.status === 429 || r.status >= 500) return direct(u, o);
        // 403 = no control, 409 = someone saved a newer version: the app treats both like a refused write
        if (r.status === 403 || r.status === 409) return new Response("null", { status: 401 });
        return r;
      }, function (e) { if (!AUTH) throw e; return direct(u, o); });
    });
  };
})();
var _authP = null; // one sign-in refresh at a time
function authGet(force) {
  if (_authP) return _authP;
  var p = authGo(force), done = function () { _authP = null; };
  _authP = p;
  p.then(done, done);
  return p;
}
function authGo(force) {
  var st = null;
  try {
    st = JSON.parse(localStorage.getItem("kl_auth") || "null");
  } catch (e) {}
  if (st && !force && st.exp > Date.now() + 120000) {
    AUTH = st.id;
    return Promise.resolve(AUTH);
  }
  function keep(id, rt, ttl) {
    AUTH = id;
    try {
      localStorage.setItem(
        "kl_auth",
        JSON.stringify({
          id: id,
          rt: rt,
          exp: Date.now() + (+ttl || 3600) * 1000,
        }),
      );
    } catch (e) {}
    return id;
  }
  function signUp() {
    return fetch(
      "https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=" + AK,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: '{"returnSecureToken":true}',
      },
    )
      .then(function (r) {
        return r.json();
      })
      .then(function (j) {
        if (!j.idToken) throw 0;
        return keep(j.idToken, j.refreshToken, j.expiresIn);
      });
  }
  var p =
    st && st.rt
      ? fetch("https://securetoken.googleapis.com/v1/token?key=" + AK, {
          method: "POST",
          headers: { "content-type": "application/x-www-form-urlencoded" },
          body:
            "grant_type=refresh_token&refresh_token=" +
            encodeURIComponent(st.rt),
        })
          .then(function (r) {
            return r.json().then(function (j) {
              if (j && j.id_token) return keep(j.id_token, j.refresh_token, j.expires_in);
              // Only when Google itself says this sign-in is over do we become a
              // guest. A weak network must never do that: it silently turned
              // organisers into guests who can't control their own match.
              var why = String((j && j.error && j.error.message) || "");
              if (r.status !== 400 || !/TOKEN_EXPIRED|INVALID_REFRESH_TOKEN|USER_NOT_FOUND|USER_DISABLED/.test(why)) throw 0;
              try { localStorage.removeItem("kl_acc"); localStorage.removeItem("kl_org"); } catch (e) {}
              return signUp();
            });
          })
      : signUp();
  return p.catch(function () {
    return "";
  });
}
function myUid() {
  try {
    var t = AUTH || (JSON.parse(localStorage.getItem("kl_auth") || "null") || {}).id;
    if (!t) return null;
    var b = t.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(b + "===".slice((b.length + 3) % 4))).user_id || null;
  } catch (e) {
    return null;
  }
}
function myAcc() {
  try {
    return JSON.parse(localStorage.getItem("kl_acc") || "null");
  } catch (e) {
    return null;
  }
}
(function () {
  try {
    var a = myAcc(), t = (JSON.parse(localStorage.getItem("kl_auth") || "null") || {}).id;
    if (!a || !a.email || !t) return;
    var b = t.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    var j = JSON.parse(atob(b + "===".slice((b.length + 3) % 4)));
    if (j.firebase && j.firebase.sign_in_provider === "anonymous") {
      localStorage.removeItem("kl_acc");
      localStorage.removeItem("kl_org");
    }
  } catch (e) {}
})();
setInterval(function () {
  authGet();
}, 600000);
document.addEventListener("visibilitychange", function () {
  if (document.visibilityState === "visible") authGet();
});
function getJ(u) {
  var c = new AbortController(),
    t = setTimeout(function () {
      c.abort();
    }, 8000),
    ck = "klc_" + u;
  return fetch(u, { signal: c.signal, cache: "no-store" })
    .then(function (r) {
      clearTimeout(t);
      if (!r.ok) throw 0;
      return r.json();
    })
    .then(function (j) {
      try {
        if (j) localStorage.setItem(ck, JSON.stringify(j));
      } catch (e) {}
      return j;
    })
    .catch(function () {
      clearTimeout(t);
      try {
        return JSON.parse(localStorage.getItem(ck) || "null");
      } catch (e) {
        return null;
      }
    });
}
function bootApp() {
  if (document.readyState === "loading")
    return document.addEventListener("DOMContentLoaded", bootApp);
  var b = document.getElementById("boot");
  if (b) b.remove();
  // load the app scripts one after another; on a weak connection a file can fail or hang,
  // so retry it (up to 4 tries, fresh copy) instead of leaving a half-loaded page forever
  (function L(f, tries) {
    if (!f.length) return;
    tries = tries || 0;
    var done = false, s = document.createElement("script");
    s.src = f[0] + "?v=" + VER + (tries ? "&r=" + tries + "-" + Date.now() : "");
    function fail(msg) {
      var m = document.createElement("div");
      m.style.cssText = "position:fixed;left:12px;right:12px;bottom:24px;z-index:999;background:#5b1a1a;color:#fff;padding:14px;border-radius:14px;font:700 15px system-ui;text-align:center";
      m.innerHTML = msg + "<br><button style=\"margin-top:8px;font:800 15px system-ui;padding:8px 16px;border-radius:10px;border:0\" onclick=\"location.reload()\">Try again</button>";
      document.body.appendChild(m);
    }
    function again() {
      if (done) return;
      done = true;
      try { s.remove(); } catch (e) {}
      if (tries >= 3) {
        var m = document.createElement("div");
        m.style.cssText = "position:fixed;left:12px;right:12px;bottom:24px;z-index:999;background:#5b1a1a;color:#fff;padding:14px;border-radius:14px;font:700 15px system-ui;text-align:center";
        m.innerHTML = "Connection problem — the app didn't finish loading.<br><button style=\"margin-top:8px;font:800 15px system-ui;padding:8px 16px;border-radius:10px;border:0\" onclick=\"location.reload()\">Try again</button>";
        document.body.appendChild(m);
        return;
      }
      setTimeout(function () { L(f, tries + 1); }, 600 * (tries + 1));
    }
    // still loading after 25 s: say so (no second copy, it may still arrive)
    var t = setTimeout(function () { if (!done) fail("Slow connection — still loading the app…"); }, 25000);
    s.onload = function () {
      if (done) return;
      done = true;
      clearTimeout(t);
      L(f.slice(1), 0);
    };
    s.onerror = function () { clearTimeout(t); again(); };
    document.body.appendChild(s);
  })(["js/rotation.js", "js/app.js", "js/welcome.js", "js/tour.js"]);
}
function _boot() {
  if (MID && !LEG)
    getJ(FB + "/matches/" + MID + "/setup.json").then(function (x) {
      SETUP = x;
      if (!SETUP) MID = null;
      bootApp();
    });
  else if (LEG) {
    SETUP = { name: "Match 1", by: "Boudy", f: "4-3-3" };
    getJ(FB + "/match/setup.json").then(function (x) {
      if (x) {
        SETUP.lplan = x.plan;
        SETUP.players = x.players;
      }
      bootApp();
    });
  } else bootApp();
}
// Open fast: if this phone already knows the match, start the app right away
// (sign-in and fresh data follow in the background). Only a match never opened
// before waits for the network, and never more than a few seconds.
(function () {
  var cached = null;
  try { if (MID && !LEG) cached = JSON.parse(localStorage.getItem("klc_" + FB + "/matches/" + MID + "/setup.json") || "null"); } catch (e) {}
  var a = authGet();
  if (cached || (!MID && !LEG)) {
    if (cached) {
      SETUP = cached;
      bootApp();
      // getJ gives null only when the server really answered "no such match"
      // (a network problem gives the saved copy), so it was deleted: don't keep showing it
      getJ(FB + "/matches/" + MID + "/setup.json").then(function (x) {
        if (x !== null || /^practice_/.test(MID)) return;
        try {
          // created offline and not sent yet? then it isn't deleted
          if ((localStorage.getItem("kl_ob") || "").indexOf("/matches/" + MID) >= 0) return;
          localStorage.removeItem("klc_" + FB + "/matches/" + MID + "/setup.json");
          sessionStorage.setItem("kl_gone", "1");
        } catch (e) {}
        location.replace(location.pathname + "?gone=" + Date.now());
      });
    }
    else bootApp();
    return;
  }
  Promise.race([a, new Promise(function (r) { setTimeout(r, 3000); })]).then(_boot);
})();

/* Auto-update: when the app comes back to the screen, reload if a newer version is published. */
(function () {
  var busy = false;
  function chk() {
    if (location.protocol === "file:" || busy || document.visibilityState !== "visible" || !navigator.onLine) return;
    busy = true;
    fetch("index.html?u=" + Date.now(), { cache: "no-store" })
      .then(function (r) {
        return r.text();
      })
      .then(function (t) {
        var m = t.match(/VER="(\d+)"/);
        if (m && m[1] !== VER && !(window.busyUi && busyUi())) location.replace(location.pathname + "?v=" + m[1] + location.hash);
      })
      .catch(function () {})
      .then(function () {
        busy = false;
      });
  }
  document.addEventListener("visibilitychange", chk);
  setInterval(chk, 5 * 60 * 1000);
  setTimeout(chk, 4000);
})();
