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
(function () {
  var f0 = window.fetch;
  window.fetch = function (u, o) {
    if (typeof u === "string" && AUTH && u.indexOf("firebaseio.com") >= 0)
      u +=
        (u.indexOf("?") >= 0 ? "&" : "?") + "auth=" + encodeURIComponent(AUTH);
    return f0.call(window, u, o);
  };
})();
function authGet(force) {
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
            return r.json();
          })
          .then(function (j) {
            if (!j.id_token) throw 0;
            return keep(j.id_token, j.refresh_token, j.expires_in);
          })
          .catch(signUp)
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
  (function L(f) {
    if (!f.length) return;
    var s = document.createElement("script");
    s.src = f[0] + "?v=" + VER;
    s.onload = function () {
      L(f.slice(1));
    };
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
Promise.race([
  authGet(),
  new Promise(function (r) {
    setTimeout(r, 6000);
  }),
]).then(_boot);

/* Auto-update: when the app comes back to the screen, reload if a newer version is published. */
(function () {
  var busy = false;
  function chk() {
    if (busy || document.visibilityState !== "visible" || !navigator.onLine) return;
    busy = true;
    fetch("index.html?u=" + Date.now(), { cache: "no-store" })
      .then(function (r) {
        return r.text();
      })
      .then(function (t) {
        var m = t.match(/VER="(\d+)"/);
        if (m && m[1] !== VER && !(window.run && window.sec > 0)) location.reload();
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
