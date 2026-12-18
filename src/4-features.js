// KoraLog: landscape screen, PIN/organisers, share/QR, accounts, poster, players list, Who am I
/* ---------- landscape pitch-side screen ---------- */
(function () {
  var el = document.getElementById("land");
  if (!el || !MID) return;
  function rows(t, k) {
    var c = chg(D[t], k);
    if (!c.length) return '<div class="lnn">No changes</div>';
    return c.map(function (x) {
      if (x[3] === "m") return '<div class="lnrw"><span class="lnp">' + esc(L5(x[2])) + '</span><span class="lnm">' + esc(x[0]) + " · " + esc(x[1]) + "</span></div>";
      return '<div class="lnrw"><span class="lnp">' + esc(L5(x[2])) + '</span><span class="lno">▼ ' + esc(x[0]) + '</span><span class="lni">▲ ' + esc(x[1]) + "</span></div>";
    }).join("");
  }
  function upd2() {
    if (!document.body.classList.contains("board") && !window.matchMedia("(orientation: landscape) and (max-height: 520px)").matches) return;
    if (!D || !D.w) return;
    keepAwake();
    var np = Math.min(LP, Math.floor(sec / PS)), due = np > CONF && np >= 1, k = due ? CONF + 1 : np + 1;
    var left = PS - (sec % PS), done = sec >= MT;
    document.getElementById("lnt").textContent = fmt(Math.min(sec, MT));
    document.getElementById("lnbi").style.width = (done ? 100 : ((sec % PS) / PS) * 100) + "%";
    el.classList.toggle("due", due);
    el.classList.toggle("soon", !due && run && left <= 60 && k <= LP);
    document.getElementById("lns").textContent = done ? "Full time" : due ? "SUBSTITUTION NOW" : k > LP ? "No more changes" : "Next change in " + fmt(left);
    document.getElementById("lnsc").textContent = score("w") + " – " + score("b") + (pkTxt() ? " (" + pens("w") + "-" + pens("b") + " pens)" : "");
    document.getElementById("lnh").textContent = done || k > LP ? "" : (due ? "Now · minute " : "At minute ") + k * PM;
    document.getElementById("lnc").innerHTML = done || k > LP ? "" : '<div class="lng"><b>White</b>' + rows("w", k) + '</div><div class="lng"><b>Black</b>' + rows("b", k) + "</div>";
  }
  // Start / Pause and End match right on the pitch-side screen
  var lg = document.getElementById("lngo"), le = document.getElementById("lnend"), armT = null;
  function btns() {
    var done = sec >= MT && !run;
    lg.hidden = done;
    lg.textContent = run ? "❚❚ Pause" : sec > 0 ? "▶ Resume" : "▶ Start match";
    lg.classList.toggle("on", run);
    le.hidden = done || (sec === 0 && !run);
  }
  lg.onclick = function () {
    var g = $("go");
    if (g) g.click();
    setTimeout(btns, 50);
  };
  le.onclick = function () {
    // two taps so a pocket tap can't end the match
    if (!le.classList.contains("arm")) {
      le.classList.add("arm");
      le.textContent = "Tap to confirm";
      clearTimeout(armT);
      armT = setTimeout(function () { le.classList.remove("arm"); le.textContent = "End match"; }, 3000);
      return;
    }
    clearTimeout(armT);
    le.classList.remove("arm");
    le.textContent = "End match";
    $("eoc").onclick();
    btns();
  };
  setInterval(btns, 500);
  btns();
  setInterval(upd2, 500);
  window.addEventListener("orientationchange", function () { setTimeout(upd2, 300); });
  window.addEventListener("resize", upd2);
})();


/* ---------- control PIN: viewers can watch, only people with the PIN control ---------- */
function pinH(p) {
  var h1 = 0xdeadbeef, h2 = 0x41c6ce57, s = "koralog:" + p;
  for (var i = 0; i < s.length; i++) {
    var c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16) + (h1 >>> 0).toString(16);
}
// the old owner code is gone: the admin is recognised by his Google account
try { localStorage.removeItem("kl_owner"); } catch (e) {}
(function () {
  if (!MID || !SETUP) return;
  // PIN lock. The PIN hash lives in /pins/<id> (nobody can read it once the
  // database rules are on). Unlocking writes /eds/<id>/<uid>=hash, which the
  // rules accept only when it matches. SETUP.locked tells everyone it's locked.
  var K = "kl_ctl_" + MID,
    PINU = FB + "/pins/" + MID + ".json";
  function edU() { return FB + "/eds/" + MID + "/" + (myUid() || "x") + ".json"; }
  function locked() { return !!(SETUP.locked || SETUP.pin); }
  function put(u, v) {
    return fetch(u, { method: v === null ? "DELETE" : "PUT", body: v === null ? undefined : JSON.stringify(v) })
      .then(function (r) { return r.ok; })
      .catch(function () { return false; });
  }
  // true/false when the PIN can be checked here (old matches, or rules not on yet); null when only the server can tell
  function localCheck(hh) {
    if (SETUP.pin) return Promise.resolve(hh === SETUP.pin);
    return fetch(PINU)
      .then(function (r) { return r.ok ? r.json().then(function (v) { return v ? v === hh : null; }) : null; })
      .catch(function () { return null; });
  }
  function tryUnlock(hh) {
    return localCheck(hh).then(function (ok) {
      if (ok === false) return false;
      return put(edU(), hh).then(function (w) {
        if (!w) return false;
        try { localStorage.setItem(K, hh); } catch (x) {}
        remember(hh);
        return true;
      });
    });
  }
  function setPin(hh) {
    // order matters for the database rules: PIN first, then my editor key, then the public flag
    return put(PINU, hh)
      .then(function () { return put(edU(), hh); })
      .then(function () {
        try { localStorage.setItem(K, hh); } catch (x) {}
        remember(hh);
        SETUP.locked = true;
        rput("setup/locked", true);
        if (SETUP.pin) { SETUP.pin = null; rput("setup/pin", null); }
        return true;
      });
  }
  function clearPin() {
    put(PINU, null);
    SETUP.locked = null;
    SETUP.pin = null;
    rput("setup/locked", null);
    rput("setup/pin", null);
  }
  try {
    var pend = localStorage.getItem("kl_ctl_pending");
    if (pend && SETUP.pin === pend) { localStorage.setItem(K, pend); localStorage.removeItem("kl_ctl_pending"); }
  } catch (e) {}
  window.klIsCtl = function () { return isCtl(); };
  window.klCtlHash = function () { try { return localStorage.getItem(K) || SETUP.pin || ""; } catch (e) { return SETUP.pin || ""; } };
  function myPins() {
    try { return JSON.parse(localStorage.getItem("kl_mypins") || "[]"); } catch (e) { return []; }
  }
  function remember(h) {
    try {
      var L = myPins();
      if (h && L.indexOf(h) < 0) { L.push(h); localStorage.setItem("kl_mypins", JSON.stringify(L.slice(-20))); }
    } catch (e) {}
  }
  function isCtl() {
    try {
      if (window._stale) return false; // old version of the app: update first
      if (SETUP.open) return true; // owner opened control to everyone
      if (SETUP.owner && SETUP.owner === myUid()) return true;
      var acc = myAcc && myAcc();
      if (acc && String(acc.email).toLowerCase() === "mandodoak12@gmail.com") return true;
      // every approved organiser controls every match, like the admin
      if (acc && localStorage.getItem("kl_org") === "1") return true;
      // no account / not an approved organiser = viewer only
      if (!locked()) return !!acc && localStorage.getItem("kl_org") === "1";
      var mine = localStorage.getItem(K);
      if (SETUP.pin) return mine === SETUP.pin;
      return !!mine;
    } catch (e) { return !locked(); }
  }
  function ui() {
    var c = isCtl(), b = document.getElementById("pinb");
    document.body.classList.toggle("viewer", !c);
    var ql = document.getElementById("qrl");
    if (ql) ql.textContent = !locked() ? "" : c ? "🔒" : "👁";
    if (b) {
      b.hidden = c;
      b.textContent = !locked() ? "🔓" : c ? "🔒" : "🔑 Unlock";
      b.setAttribute("aria-label", !locked() ? "Lock match" : c ? "Locked" : "View only");
    }
  }
  window.klPinUi = ui;
  // refresh organiser status, then redraw
  setTimeout(function () { if (window.orgOk) orgOk().then(function () { ui(); if (window.render) try { window.render(); } catch (e) {} }); }, 0);
  // one-time jobs once we know who we are
  authGet().then(function () {
    try {
      // control link (#...&c=<hash>)
      var cm = location.hash.match(/[&#]c=([0-9a-f]+)/);
      if (cm) {
        history.replaceState(null, "", location.pathname + location.search + "#m=" + MID);
        tryUnlock(cm[1]).then(ui);
      }
      // signed-in organiser opening a match he controls: it becomes his
      if (isCtl() && !SETUP.owner && myAcc() && myUid()) { SETUP.owner = myUid(); rput("setup/owner", SETUP.owner); }
      // move an old readable PIN to the private place
      if (SETUP.pin && isCtl()) setPin(SETUP.pin);
      // a PIN this phone used before may open this match too
      if (locked() && !isCtl() && !cm) {
        var L = myPins().slice(), next = function () {
          var h = L.pop();
          if (!h) return;
          tryUnlock(h).then(function (ok) { if (ok) ui(); else next(); });
        };
        next();
      }
    } catch (e) {}
    ui();
  });
  var m = document.createElement("div");
  m.className = "pinm";
  m.id = "pinm";
  document.body.appendChild(m);
  function open() {
    var c = isCtl(), h;
    if (!c) h = "<b>View only</b><p>Enter the PIN to control this match (clock, substitutions, events).</p>";
    else if (locked()) h = "<b>Match locked</b><p>Only people with the PIN can control it. Set a new PIN or remove the lock.</p>";
    else h = "<b>Lock this match</b><p>Set a 4-digit PIN. Everyone can still watch, but only people with the PIN can control it.</p>";
    m.innerHTML = '<div class="pinc">' + h +
      '<input id="pini" inputmode="numeric" maxlength="8" autocomplete="off" placeholder="4-digit PIN"><div class="pine" id="pine"></div><div class="pina">' +
      (c && locked() ? '<button data-a="rm" class="pinx">Remove lock</button>' : "") +
      '<button data-a="close">Cancel</button><button data-a="ok" class="pino">' + (c ? "Save PIN" : "Unlock") + "</button></div></div>";
    m.classList.add("on");
    setTimeout(function () { var i = document.getElementById("pini"); if (i) i.focus(); }, 50);
  }
  m.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (e.target === m) return m.classList.remove("on");
    if (!b) return;
    var a = b.dataset.a, v = (document.getElementById("pini").value || "").trim(),
      er = function (t) { document.getElementById("pine").textContent = t; };
    if (a === "close") return m.classList.remove("on");
    if (a === "rm") {
      clearPin();
      try { localStorage.removeItem(K); } catch (x) {}
      m.classList.remove("on"); return ui();
    }
    if (!/^\d{4}$/.test(v)) return er("Enter 4 digits");
    var hh = pinH(v);
    b.disabled = true;
    (isCtl() ? setPin(hh).then(function () { return true; }) : tryUnlock(hh)).then(function (ok) {
      b.disabled = false;
      if (!ok) return er(navigator.onLine ? "Wrong PIN" : "No internet — try again");
      m.classList.remove("on");
      ui();
    });
  });
  var b = document.getElementById("pinb");
  if (b) b.onclick = open;
  ui();
})();


/* ---------- invite: QR code + link to open the match directly ---------- */
(function () {
  if (!MID || !SETUP) return;
  var base = location.origin + location.pathname.replace(/index\.html$/, "") + "#m=" + MID;
  var m = document.createElement("div");
  m.className = "pinm";
  m.id = "qrm";
  document.body.appendChild(m);
  var mode = "ctl";
  function load(cb) {
    if (window.qrcode) return cb();
    var s = document.createElement("script");
    s.src = "js/qrcode.js?v=" + VER;
    s.onload = cb;
    s.onerror = function () { cb(true); };
    document.body.appendChild(s);
  }
  function lk() { return !!(SETUP.locked || SETUP.pin); }
  function boss() {
    var a = window.myAcc && myAcc();
    return (SETUP.owner && SETUP.owner === myUid()) || (a && String(a.email).toLowerCase() === "mandodoak12@gmail.com");
  }
  function ctl() { return !lk() || (window.klIsCtl && window.klIsCtl()); }
  function url() { var h = window.klCtlHash && window.klCtlHash(); return mode === "ctl" && lk() && ctl() && h ? base + "&c=" + h : base; }
  function render() {
    var u = url(), svg = "";
    try { var q = qrcode(0, "M"); q.addData(u); q.make(); svg = q.createSvgTag({ cellSize: 6, margin: 3, scalable: true }); } catch (e) { svg = '<div class="qre">QR needs a connection the first time</div>'; }
    var c = ctl(), lockB = !c
        ? '<button data-a="lock" class="qrl">🔑 Unlock with PIN</button>'
        : lk()
          ? '<button data-a="lock" class="qrl on">🔒 Locked · change or remove PIN</button>'
          : '<button data-a="lock" class="qrl">🔓 Lock with a PIN</button>';
    m.innerHTML = '<div class="pinc qrc"><b>' + (c && lk() ? "Control link" : c ? "Match link" : "Watch link") + '</b><p>' +
      (c && lk()
        ? "Whoever scans this or opens the link can <u>control</u> the match. Share it only with the organisers."
        : c
          ? "Anyone with this link can watch and control. Lock it with a PIN so only organisers control."
          : "Anyone with this link can watch the match live.") +
      "</p>" + lockB + (boss() ? '<button data-a="open" class="qrl' + (SETUP.open ? " on" : "") + '">' + (SETUP.open ? "🌐 Open to everyone · tap to close" : "🌐 Let anyone control this match") + "</button>" : "") +
      '<div class="qrbox">' + svg + '</div><div class="qru">' + esc(u.replace(/^https?:\/\//, "")) + "</div>" +
      '<div class="pina"><button data-a="close">Close</button><button data-a="copy">Copy link</button>' + (navigator.share ? '<button data-a="share" class="pino">Share</button>' : "") + "</div>" +
      '<button data-a="lineup" class="qrl qri">📸 Lineup image for WhatsApp</button>' +
      '<div class="qrh">Tip: after opening, tap <b>Share ⬆︎ → Add to Home Screen</b> to keep KoraLog like an app.</div></div>';
  }
  function open() { mode = "ctl"; m.classList.add("on"); m.innerHTML = '<div class="pinc"><b>Loading…</b></div>'; load(render); }
  m.addEventListener("click", function (e) {
    if (e.target === m) return m.classList.remove("on");
    var b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.q) { mode = b.dataset.q; return render(); }
    var a = b.dataset.a;
    if (a === "close") return m.classList.remove("on");
    if (a === "lineup") return shareLineup(b);
    if (a === "open") {
      SETUP.open = SETUP.open ? null : true;
      rput("setup/open", SETUP.open);
      if (window.klPinUi) klPinUi();
      return render();
    }
    if (a === "lock") {
      m.classList.remove("on");
      var pb = document.getElementById("pinb");
      if (pb) pb.click();
      return;
    }
    if (a === "copy") {
      var done = function () { b.textContent = "Copied ✓"; };
      try { navigator.clipboard.writeText(url()).then(done, done); } catch (x) { done(); }
    }
    if (a === "share") { try { navigator.share({ title: SETUP.name || "KoraLog match", text: "Join the match on KoraLog", url: url() }).catch(function () {}); } catch (x) {} }
  });
  var b = document.getElementById("qrb");
  if (b) b.onclick = open;
})();

/* ---------- add to home screen hint ---------- */
(function () {
  var standalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  if (standalone) return;
  try { if (localStorage.getItem("kl_a2hs")) return; } catch (e) {}
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent), deferred = null;
  function show(android) {
    var d = document.createElement("div");
    d.className = "a2hs";
    d.id = "a2hs";
    d.innerHTML = '<img src="logo.jpg" alt=""><div><b>Add KoraLog to your Home Screen</b><small>' +
      (android ? "Open it like an app, full screen." : "Tap <b>Share ⬆︎</b> then <b>Add to Home Screen</b>.") + "</small></div>" +
      (android ? '<button class="a2i">Install</button>' : "") + '<button class="a2x" aria-label="Close">✕</button>';
    document.body.appendChild(d);
    d.addEventListener("click", function (e) {
      if (e.target.closest(".a2i") && deferred) { deferred.prompt(); deferred = null; }
      if (e.target.closest(".a2x") || e.target.closest(".a2i")) {
        d.remove();
        try { localStorage.setItem("kl_a2hs", "1"); } catch (x) {}
      }
    });
  }
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); deferred = e; show(true); });
  if (ios) setTimeout(function () { show(false); }, 4000);
})();

/* ---------- manual clock fix: tap the clock ---------- */
$("time").onclick = function () {
  if (document.body.classList.contains("viewer")) return;
  var o = document.getElementById("tfix");
  if (!o) {
    o = document.createElement("div");
    o.id = "tfix";
    o.className = "tfix";
    o.innerHTML =
      '<div class="tfc"><b>Fix the clock</b><div class="tfv" id="tfv"></div><div class="tfb">' +
      [-60, -10, 10, 60]
        .map(function (d) {
          return '<button data-d="' + d + '">' + (d > 0 ? "+" : "−") + (Math.abs(d) >= 60 ? Math.abs(d) / 60 + "'" : Math.abs(d) + "s") + "</button>";
        })
        .join("") +
      '</div><label>Set minute <input id="tfm" type="number" inputmode="numeric" min="0"></label><div class="tfb"><button id="tfx">Cancel</button><button id="tfok" class="on">Save</button></div></div>';
    document.body.appendChild(o);
    o.onclick = function (e) {
      var b = e.target.closest("button");
      if (e.target === o || (b && b.id === "tfx")) return (o.hidden = true);
      if (!b) return;
      if (b.dataset.d) o._s = Math.max(0, Math.min(MT, o._s + +b.dataset.d));
      if (b.id === "tfok") {
        var nb = o._s * 1000;
        if (run) {
          t0 = now();
          base = nb;
          rput && rput("clock", { base: base, t0: { ".sv": "timestamp" }, run: true });
        } else base = nb;
        sec = o._s;
        save(true);
        upd();
        if (window.draw) draw();
        return (o.hidden = true);
      }
      $("tfv").textContent = fmt(o._s);
      $("tfm").value = Math.floor(o._s / 60);
    };
    $("tfm").oninput = function () {
      var v = parseInt(this.value, 10);
      if (!isNaN(v)) {
        o._s = Math.max(0, Math.min(MT, v * 60));
        $("tfv").textContent = fmt(o._s);
      }
    };
  }
  o._s = Math.floor(sec);
  $("tfv").textContent = fmt(o._s);
  $("tfm").value = Math.floor(o._s / 60);
  o.hidden = false;
};

/* ---------- team switch inside the Players tab ---------- */
$("pbt").onclick = function (e) {
  var b = e.target.closest("[data-pt]");
  if (!b) return;
  $(b.dataset.pt === "w" ? "tw" : "tb").onclick();
  pbtSync();
  // editing a team? switch the editor to the team that was tapped
  if (document.body.classList.contains("editing") && window.ED && ED.t !== team) $("edb").onclick();
};
function pbtSync() {
  [].forEach.call($("pbt").children, function (b) {
    b.className = b.dataset.pt === team ? "on" : "";
  });
}
setInterval(pbtSync, 500);
pbtSync();

/* ---------- 70-minute warning + pre-kickoff Check-in button ---------- */
function w70Chk() {
  var el = $("w70");
  if (!el || FIVE || !MBX() || !D || !D.w) return el && (el.hidden = true);
  var msgs = [];
  ["w", "b"].forEach(function (t) {
    var pl = teamPlayers(t),
      m = {};
    POS.forEach(function (q) {
      if (q === "GK" || !D[t][q]) return;
      D[t][q].forEach(function (n) {
        m[n] = (m[n] || 0) + PM;
      });
    });
    var low = pl.filter(function (p) {
      return !(p.from > 0) && p.ret == null && (m[p.n] || 0) < 70;
    });
    if (low.length) {
      var out = POS.filter(function (q) {
          return q !== "GK";
        }).length,
        mx = Math.floor((NPd * out) / (NPd - MBX()));
      msgs.push(
        "<b>" + (t === "w" ? "White" : "Black") + ":</b> " +
          low.map(function (p) { return esc(p.n) + " " + (m[p.n] || 0) + "'"; }).join(", ") +
          (pl.length > mx ? " — " + pl.length + " players is too many for 70' each (max " + mx + ")" : ""),
      );
    }
  });
  el.innerHTML = msgs.length ? "⚠ Under 70 minutes<br>" + msgs.join("<br>") : "";
  el.hidden = !msgs.length;
  var cb = $("cib");
  if (cb) cb.hidden = !(sec === 0 && !run) || document.body.classList.contains("viewer");
}
$("cibb").onclick = function () {
  openXs("ci");
};
setInterval(w70Chk, 1500);
setTimeout(w70Chk, 300);


/* ---------- organiser accounts: passwordless email link ---------- */
(function () {
  var IT = "https://identitytoolkit.googleapis.com/v1/accounts:";
  function post(path, body) {
    return fetch(IT + path + "?key=" + AK, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    }).then(function (r) {
      return r.json().then(function (j) {
        if (!r.ok || j.error) throw new Error((j.error && j.error.message) || "ERR");
        return j;
      });
    });
  }
  function keep(j, email) {
    try {
      localStorage.setItem("kl_auth", JSON.stringify({ id: j.idToken, rt: j.refreshToken, exp: Date.now() + (+j.expiresIn || 3600) * 1000 }));
      var old = myAcc() || {};
      localStorage.setItem("kl_acc", JSON.stringify({ email: email, uid: j.localId, name: old.uid === j.localId ? old.name : undefined }));
      localStorage.removeItem("kl_signin_email");
    } catch (e) {}
    AUTH = j.idToken;
  }
  // real phone model where the browser tells it (Chrome on Android), a size-based guess for iPhones
  var MODEL = "";
  try {
    if (navigator.userAgentData && navigator.userAgentData.getHighEntropyValues)
      navigator.userAgentData.getHighEntropyValues(["model", "platformVersion"]).then(function (v) { if (v && v.model) MODEL = v.model; });
  } catch (e) {}
  function iphoneGuess() {
    var w = Math.min(screen.width, screen.height), h = Math.max(screen.width, screen.height), k = w + "x" + h;
    var T = { "320x568": "SE (1st) / 5s", "375x667": "SE / 6 / 7 / 8", "414x736": "6+ / 7+ / 8+", "375x812": "X / XS / 11 Pro / 12-13 mini", "414x896": "XR / XS Max / 11 / 11 Pro Max", "390x844": "12 / 13 / 14", "428x926": "12-13 Pro Max / 14 Plus", "393x852": "14 Pro / 15 / 16", "430x932": "14 Pro Max / 15 Plus / 15 Pro Max / 16 Plus", "402x874": "16 Pro / 17", "440x956": "16 Pro Max / 17 Pro Max", "420x912": "Air" };
    return T[k] ? "iPhone " + T[k] : "iPhone";
  }
  function devName() {
    var u = navigator.userAgent, ios = (u.match(/OS (\d+)[_.](\d+)/) || []);
    var d = /iPhone/.test(u) ? iphoneGuess() : /iPad/.test(u) ? "iPad" : /Android/.test(u) ? (MODEL || (u.match(/Android[^;]*;\s*([^;)]+)/) || [])[1] || "Android") : /Mac/.test(u) ? "Mac" : /Windows/.test(u) ? "Windows PC" : "Device";
    if (d === "K") d = MODEL || "Android phone";
    if (ios[1] && /iPhone|iPad/.test(u)) d += " · iOS " + ios[1] + "." + ios[2];
    var b = /CriOS|Chrome/.test(u) && !/Edg/.test(u) ? "Chrome" : /Safari/.test(u) ? "Safari" : /Firefox|FxiOS/.test(u) ? "Firefox" : /Edg/.test(u) ? "Edge" : "Browser";
    var app = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone ? " (app)" : "";
    return d.trim() + " · " + b + app;
  }
  window.klDevName = devName;
  function backUrl() {
    return location.origin + location.pathname;
  }
  // finish sign-in from a link (opened directly, or pasted into the app)
  function finish(link, email) {
    var q = {};
    try {
      var u = new URL(link);
      u.searchParams.forEach(function (v, k) { q[k] = v; });
      // the hosted handler may wrap the real link in "link" or "continueUrl"
      if (!q.oobCode && q.link) new URL(q.link).searchParams.forEach(function (v, k) { q[k] = v; });
    } catch (e) {}
    if (!q.oobCode || (q.mode && q.mode !== "signIn")) return Promise.reject(new Error("BAD_LINK"));
    var anon = AUTH;
    return post("signInWithEmailLink", { email: email, oobCode: q.oobCode, idToken: anon || undefined })
      .catch(function (e) {
        // email already has an account (signed in before on another phone): sign into it
        return post("signInWithEmailLink", { email: email, oobCode: q.oobCode });
      })
      .then(function (j) {
        keep(j, email);
        return fetch(FB + "/orgreq/" + j.localId + ".json", {
          method: "PUT",
          body: JSON.stringify({ email: email, device: devName(), at: Date.now() }),
        }).catch(function () {}).then(function () { return j; });
      });
  }
  var M = document.createElement("div");
  M.className = "pinm acm";
  document.body.appendChild(M);
  function close() { M.classList.remove("on"); }
  function render(step, msg) {
    var a = myAcc(), h = '<div class="pinc"><b>';
    if (a && (step === "name" || !a.name)) {
      h += "What's your name?</b><p>It shows on the matches you create, so players know who's organising.</p>" +
        '<input id="acn" autocomplete="name" placeholder="Your name" value="' + esc(a.gname || "") + '"><div class="pine" id="ace">' + (msg || "") + "</div>" +
        '<div class="pina"><button data-a="name" class="pino">Save</button></div>';
    } else if (a && step !== "out") {
      h += "Signed in</b><p><b>" + esc(a.name || "") + "</b><br>" + esc(a.email) + "<br>Matches you create are yours on every phone you sign in on — no PIN needed.</p>" +
        '<div class="pina"><button data-a="close">Close</button><button data-a="out">Sign out</button></div>' +
        '<button class="acx" data-a="ename">Change my name</button>';
    } else if (step === "email") {
      h += "Sign in with email</b><p>We'll email you a sign-in link.</p>" +
        '<input id="acm" type="email" inputmode="email" autocomplete="email" placeholder="you@email.com"><div class="pine" id="ace">' + (msg || "") + "</div>" +
        '<div class="pina"><button data-a="close">Close</button><button data-a="send" class="pino">Send link</button></div>';
    } else if (step === "sent") {
      h += "Check your email</b><p>We sent a sign-in link to <b>" + esc(localStorage.getItem("kl_signin_email") || "") + "</b>. Open it on this phone.</p>" +
        '<p class="ach">Using KoraLog from the home screen? Long-press the link in the email → <b>Copy</b>, then paste it here:</p>' +
        '<input id="acl" placeholder="Paste the link" autocomplete="off"><div class="pine" id="ace">' + (msg || "") + "</div>" +
        '<div class="pina"><button data-a="close">Close</button><button data-a="paste" class="pino">Sign in</button></div>' +
        '<button class="acx" data-a="resend">Resend link</button><button class="acx" data-a="again">Use another email</button>';
    } else {
      h += "Organiser sign-in</b><p>Sign in once and every match you create opens with full control on your phones. Watchers never need to sign in.</p>" +
        '<div id="gbtn" class="gbtn"></div><div class="pine" id="ace">' + (msg || "") + "</div>" +
        '<button class="acx" data-a="mail">Use email instead</button><button class="acx" data-a="close">Close</button>';
    }
    M.innerHTML = h + "</div>";
    M.classList.add("on");
    if (document.getElementById("gbtn")) gInit();
    var ni = document.getElementById("acn");
    if (ni) setTimeout(function () { ni.focus(); }, 50);
  }
  // ---- Google sign-in (Google Identity Services → Firebase signInWithIdp) ----
  var GCID = "261450868307-hdl204lcdqpsglree5g4l3cka5l8vpd9.apps.googleusercontent.com";
  function gInit() {
    var go = function () {
      try {
        google.accounts.id.initialize({ client_id: GCID, callback: gDone, ux_mode: "popup", auto_select: false });
        google.accounts.id.renderButton(document.getElementById("gbtn"), { theme: "filled_black", size: "large", shape: "pill", text: "continue_with", width: 280 });
      } catch (e) {}
    };
    if (window.google && google.accounts && google.accounts.id) return go();
    if (!document.getElementById("gsi")) {
      var sc = document.createElement("script");
      sc.id = "gsi"; sc.src = "https://accounts.google.com/gsi/client"; sc.async = true; sc.onload = go;
      sc.onerror = function () { var x = document.getElementById("ace"); if (x) x.textContent = navigator.onLine ? "Google sign-in could not load — use email instead" : "No internet"; };
      document.head.appendChild(sc);
    } else setTimeout(go, 500);
  }
  function gDone(r) {
    var x = document.getElementById("ace");
    if (x) x.textContent = "Signing in…";
    var body = function (withAnon) {
      var o = { postBody: "id_token=" + r.credential + "&providerId=google.com", requestUri: location.origin, returnSecureToken: true, returnIdpCredential: true };
      if (withAnon && AUTH) o.idToken = AUTH;
      return o;
    };
    authGet()
      .then(function () { return post("signInWithIdp", body(true)); })
      .catch(function () { return post("signInWithIdp", body(false)); })
      .then(function (j) {
        if (!j.email) throw new Error("NO_EMAIL");
        keep(j, j.email);
        var acc = myAcc() || {};
        acc.gname = j.displayName || j.fullName || "";
        try { localStorage.setItem("kl_acc", JSON.stringify(acc)); } catch (e) {}
        render("name");
      })
      .catch(function (e) { if (x) x.textContent = "Could not sign in — try again or use email"; });
  }
  window.klAccount = function () {
    render(localStorage.getItem("kl_signin_email") && !myAcc() ? "sent" : "");
  };
  M.addEventListener("click", function (e) {
    if (e.target === M) return close();
    var b = e.target.closest("button");
    if (!b) return;
    var a = b.dataset.a, err = function (t) { var x = document.getElementById("ace"); if (x) x.textContent = t; };
    if (a === "close") return close();
    if (a === "again") { localStorage.removeItem("kl_signin_email"); return render("email"); }
    if (a === "mail") return render("email");
    if (a === "ename") return render("name");
    if (a === "name") {
      var nm0 = (document.getElementById("acn").value || "").trim();
      if (nm0.length < 2) return err("Write your name");
      var acc = myAcc() || {};
      acc.name = nm0;
      try { localStorage.setItem("kl_acc", JSON.stringify(acc)); } catch (x2) {}
      // tell the owner who this is (name + email + device)
      fetch(FB + "/orgreq/" + acc.uid + ".json", { method: "PATCH", body: JSON.stringify({ name: nm0, email: acc.email, device: devName(), at: Date.now() }) }).catch(function () {});
      fetch(FB + "/orgs/" + acc.uid + "/name.json", { method: "PUT", body: JSON.stringify(nm0) }).catch(function () {});
      return location.reload();
    }
    if (a === "resend") {
      var em0 = localStorage.getItem("kl_signin_email") || "";
      b.disabled = true; b.textContent = "Sending…";
      post("sendOobCode", { requestType: "EMAIL_SIGNIN", email: em0, continueUrl: backUrl(), canHandleCodeInApp: true })
        .then(function () { render("sent", "New link sent ✓ — use the newest email"); })
        .catch(function () { b.disabled = false; b.textContent = "Resend link"; err("Could not send — try again"); });
      return;
    }
    if (a === "out") {
      try { localStorage.removeItem("kl_acc"); localStorage.removeItem("kl_auth"); } catch (x) {}
      AUTH = "";
      authGet(true).then(function () { location.reload(); });
      return;
    }
    if (a === "send") {
      var em = (document.getElementById("acm").value || "").trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return err("Enter a valid email");
      var fix = em.replace(/\.(con|cmo|ocm|co)$/, ".com").replace(/@(gmial|gmal|gamil|gmai)\./, "@gmail.");
      if (fix !== em && !b.dataset.ok) {
        document.getElementById("acm").value = fix;
        b.dataset.ok = "1";
        return err("Did you mean " + fix + "? Tap Send link again.");
      }
      b.disabled = true; b.textContent = "Sending…";
      post("sendOobCode", { requestType: "EMAIL_SIGNIN", email: em, continueUrl: backUrl(), canHandleCodeInApp: true })
        .then(function () { localStorage.setItem("kl_signin_email", em); render("sent"); })
        .catch(function (x) {
          b.disabled = false; b.textContent = "Send link";
          err(/OPERATION_NOT_ALLOWED|CONFIGURATION/.test(x.message) ? "Email sign-in is not switched on yet" : navigator.onLine ? "Could not send — try again" : "No internet");
        });
    }
    if (a === "paste") {
      var link = (document.getElementById("acl").value || "").trim();
      b.disabled = true; b.textContent = "Signing in…";
      finish(link, localStorage.getItem("kl_signin_email") || "")
        .then(function () { render("name"); })
        .catch(function (x) {
          b.disabled = false; b.textContent = "Sign in";
          err(x.message === "BAD_LINK" ? "That doesn't look like the sign-in link" : /INVALID_EMAIL|EMAIL_NOT_FOUND|MISMATCH/.test(x.message) ? "This link was sent to a different email — tap “Use another email” and send a new link" : /EXPIRED|INVALID_OOB/.test(x.message) ? "Link expired or already used — send a new one" : "Could not sign in: " + x.message);
        });
    }
  });
  // opened from the email on this browser
  if (/[?&]oobCode=/.test(location.search)) {
    var em = localStorage.getItem("kl_signin_email") || prompt("Confirm your email") || "";
    authGet().then(function () {
      return finish(location.href, em.trim().toLowerCase());
    }).then(function () {
      history.replaceState(null, "", location.pathname + location.hash);
      render("");
      var hs = document.getElementById("hsub"); if (hs) hs.textContent = "Signed in ✓";
    }).catch(function () {
      history.replaceState(null, "", location.pathname + location.hash);
      render("sent", "Link expired — send a new one");
    });
  }
  // signed in but never told us a name: ask once
  if (myAcc() && !myAcc().name && !/[?&]oobCode=/.test(location.search)) setTimeout(function () { render("name"); }, 900);
  // account button on the home screen
  var hh = document.querySelector("#hv .hh");
  if (hh) {
    var ab = document.createElement("button");
    ab.id = "accb";
    ab.className = "accb";
    var a0 = myAcc();
    ab.textContent = a0 ? "👤 " + String(a0.name || (a0.email || "Account").split("@")[0]).split(" ")[0].slice(0, 12) : "Sign in";
    ab.title = a0 ? (a0.name ? a0.name + " · " : "") + a0.email : "Organiser sign-in";
    if (a0) ab.classList.add("in");
    ab.onclick = window.klAccount;
    hh.insertBefore(ab, document.getElementById("hnew"));
  }
})();

/* ---------- lineup image for WhatsApp: starting XI on a pitch + sub schedule ---------- */
function lineupCanvas(t) {
  var d = D[t], W = 1080,
    F = "system-ui,-apple-system,Segoe UI,Roboto,Cairo,sans-serif", gold = "#f1d27a",
    LCc = { A: "#e8b64a", M: "#3fb68b", D: "#4a8fe0", G: "#f2b01e" },
    NM = teamNames(t);
  var posOf = function (q) { return q === "GK" ? "G" : FIVE ? "M" : lineOf(q); };
  var posTxt = function (q) { return FIVE && q !== "GK" ? "" : L5(q); };
  // substitutions, one row per player swap, with the position
  var rows = [];
  for (var k = 1; k <= LP; k++)
    chg(d, k).forEach(function (r) { if (r[3] === "s") rows.push({ m: k * PM, o: r[0], i: r[1], q: r[2] }); });
  var RGK = POS.indexOf("GK") >= 0, starters = [];
  (RGK ? POS : POS.concat(["GK"])).forEach(function (p) {
    var n = p === "GK" && !RGK ? (d.gk === "GK" ? "" : d.gk) : d[p][0];
    if (n && (p !== "GK" || RGK)) starters.push(n);
  });
  var bench = (d.all || []).filter(function (n) { return starters.indexOf(n) < 0; });
  var PX = 50, PY = 388, PW = W - 100, PH = 770;
  var subTop = PY + PH + 165, H = 1920;
  var c = document.createElement("canvas"), x = c.getContext("2d");
  c.width = W; c.height = H;
  function rr(a, b, w, h, r) {
    x.beginPath(); x.moveTo(a + r, b);
    x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r);
    x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath();
  }
  function txt(s, X, Y, sz, col, al, wt) {
    x.font = (wt || 800) + " " + sz + "px " + F; x.fillStyle = col;
    x.textAlign = al || "left"; x.textBaseline = "middle"; x.fillText(s, X, Y);
  }
  function fitT(s, mw, sz, wt) {
    x.font = (wt || 800) + " " + sz + "px " + F;
    while (sz > 16 && x.measureText(s).width > mw) { sz -= 1; x.font = (wt || 800) + " " + sz + "px " + F; }
    return sz;
  }
  function pill(s, cx, cy, bg, fg, sz, pad) {
    x.font = "900 " + sz + "px " + F;
    var w = x.measureText(s).width + pad * 2, h = sz + pad * 1.1;
    rr(cx - w / 2, cy - h / 2, w, h, h / 2); x.fillStyle = bg; x.fill();
    txt(s, cx, cy + 1, sz, fg, "center", 900);
    return w;
  }
  // background
  var bg = x.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#0e1512"); bg.addColorStop(1, "#060908");
  x.fillStyle = bg; x.fillRect(0, 0, W, H);
  var glow = x.createRadialGradient(W / 2, -80, 40, W / 2, -80, 950);
  glow.addColorStop(0, "rgba(241,210,122,.26)"); glow.addColorStop(1, "rgba(241,210,122,0)");
  x.fillStyle = glow; x.fillRect(0, 0, W, H);
  // header: team badge + name, match name, formation chips
  var tn = t === "w" ? "WHITE" : "BLACK", nm = (SETUP && SETUP.name) || "Match";
  x.beginPath(); x.arc(110, 120, 56, 0, 7);
  x.fillStyle = t === "w" ? "#f4f6f5" : "#141816"; x.fill();
  x.lineWidth = 6; x.strokeStyle = gold; x.stroke();
  txt(tn[0], 110, 122, 52, t === "w" ? "#111" : "#fff", "center", 900);
  txt(tn + " LINEUP", 196, 92, 30, gold, "left", 900);
  txt(nm, 196, 146, fitT(nm, W - 260, 58), "#f3f6f4", "left", 900);
  var mm = (d.all || []).map(function (n) {
    var c2 = 0;
    POS.forEach(function (q) { (d[q] || []).forEach(function (v) { if (v === n) c2++; }); });
    return c2 * PM;
  }).filter(function (v) { return v > 0; });
  var chips = [SETUP.f || "", MT / 60 + " min", "Sub every " + PM + "'"].filter(Boolean), cx0 = 70;
  chips.forEach(function (ch) {
    x.font = "800 26px " + F; var w = x.measureText(ch).width + 36;
    rr(cx0, 206, w, 50, 25); x.fillStyle = "rgba(255,255,255,.06)"; x.fill();
    x.strokeStyle = "rgba(255,255,255,.12)"; x.lineWidth = 2; x.stroke();
    txt(ch, cx0 + w / 2, 232, 26, "#d7dfdb", "center", 800); cx0 += w + 14;
  });
  // two clear lines for the players, full width, above the pitch
  if (mm.length) {
    var lo = Math.min.apply(0, mm), hi = Math.max.apply(0, mm);
    var ar = function (v) { return String(v).replace(/\d/g, function (c) { return "٠١٢٣٤٥٦٧٨٩"[c]; }); };
    var l1 = lo === hi ? "الكل بيلعب " + ar(lo) + " دقيقة" : "الكل بيلعب بين " + ar(lo) + " و " + ar(hi) + " دقيقة";
    var l2 = "اللي بيتأخر بيلعب على قد ما يلحق، ومحدش هيلعب أقل من ٧٠ دقيقة بسببه";
    var bx0 = 50, bw0 = W - 100, by0 = 278, bh0 = 92;
    rr(bx0, by0, bw0, bh0, 22);
    x.fillStyle = "rgba(241,210,122,.10)"; x.fill();
    x.fillStyle = gold; rr(bx0 + bw0 - 10, by0 + 16, 5, bh0 - 32, 3); x.fill();
    x.save(); x.direction = "rtl"; x.textAlign = "right"; x.textBaseline = "middle";
    x.font = "800 " + fitT(l1, bw0 - 60, 30, 800) + "px " + F; x.fillStyle = "#f6e7b8";
    x.fillText(l1, bx0 + bw0 - 28, by0 + 30);
    x.font = "600 " + fitT(l2, bw0 - 60, 23, 600) + "px " + F; x.fillStyle = "#cdd6d2";
    x.fillText(l2, bx0 + bw0 - 28, by0 + 66);
    x.restore();
  }
  // pitch
  var pg = x.createLinearGradient(0, PY, 0, PY + PH);
  pg.addColorStop(0, "#22643b"); pg.addColorStop(1, "#174a2c");
  rr(PX, PY, PW, PH, 40); x.fillStyle = pg; x.fill();
  x.save(); rr(PX, PY, PW, PH, 40); x.clip();
  for (var i = 0; i < 12; i += 2) { x.fillStyle = "rgba(255,255,255,.035)"; x.fillRect(PX, PY + (PH / 12) * i, PW, PH / 12); }
  x.strokeStyle = "rgba(255,255,255,.25)"; x.lineWidth = 4;
  x.strokeRect(PX + 28, PY + 28, PW - 56, PH - 56);
  x.beginPath(); x.moveTo(PX + 28, PY + PH / 2); x.lineTo(PX + PW - 28, PY + PH / 2); x.stroke();
  x.beginPath(); x.arc(W / 2, PY + PH / 2, 105, 0, 7); x.stroke();
  x.strokeRect(W / 2 - 230, PY + PH - 28 - 175, 460, 175);
  x.strokeRect(W / 2 - 230, PY + 28, 460, 175);
  x.restore();
  // players: dot with initials, full-width name tag, coloured position pill
  (RGK ? POS : POS.concat(["GK"])).forEach(function (p) {
    var n = p === "GK" && !RGK ? (d.gk === "GK" ? "Goalkeeper" : d.gk) : d[p][0];
    if (!n || !XY[p]) return;
    var cx = PX + (XY[p][0] / 100) * PW, cy = PY + (XY[p][1] / 100) * PH - 30;
    cy = Math.max(PY + 62, Math.min(PY + PH - 150, cy));
    var col = LCc[posOf(p)], info = NM[n] || {}, ini = info.i || n.slice(0, 2).toUpperCase();
    x.save(); x.shadowColor = "rgba(0,0,0,.45)"; x.shadowBlur = 18; x.shadowOffsetY = 6;
    x.beginPath(); x.arc(cx, cy, 42, 0, 7);
    x.fillStyle = p === "GK" ? "#f2b01e" : t === "w" ? "#f6f7f6" : "#151816"; x.fill(); x.restore();
    x.lineWidth = 6; x.strokeStyle = col; x.beginPath(); x.arc(cx, cy, 42, 0, 7); x.stroke();
    txt(ini, cx, cy + 2, ini.length > 2 ? 26 : 32, p === "GK" || t === "w" ? "#111" : "#fff", "center", 900);
    var gap = 260;
    POS.forEach(function (q) {
      if (q === p || !XY[q] || Math.abs(XY[q][1] - XY[p][1]) > 6) return;
      gap = Math.min(gap, (Math.abs(XY[q][0] - XY[p][0]) / 100) * PW - 24);
    });
    var nn = info.s || n, sz = fitT(nn, Math.max(150, gap - 30), 28, 800);
    x.font = "800 " + sz + "px " + F;
    var tw = x.measureText(nn).width + 30;
    rr(cx - tw / 2, cy + 50, tw, sz + 16, (sz + 16) / 2); x.fillStyle = "rgba(6,10,8,.78)"; x.fill();
    txt(nn, cx, cy + 50 + (sz + 16) / 2 + 1, sz, "#fff", "center", 800);
    var pt = posTxt(p);
    if (pt) pill(pt, cx, cy + 50 + sz + 16 + 20, col, "#0b0f0d", 19, 10);
  });
  // legend
  var lgY = PY + PH + 38, lx = 70;
  [["Attack", "A"], ["Midfield", "M"], ["Defense", "D"], ["Keeper", "G"]].forEach(function (L) {
    if (FIVE && (L[1] === "A" || L[1] === "D")) return;
    x.beginPath(); x.arc(lx + 10, lgY, 10, 0, 7); x.fillStyle = LCc[L[1]]; x.fill();
    txt(L[0], lx + 30, lgY + 1, 24, "#aeb9b4", "left", 700);
    x.font = "700 24px " + F; lx += 30 + x.measureText(L[0]).width + 36;
  });
  // bench
  var by = PY + PH + 96;
  txt("BENCH", 70, by, 28, gold, "left", 900);
  var bx = 200;
  bench.forEach(function (n) {
    var s2 = (NM[n] && NM[n].s) || n;
    x.font = "800 30px " + F; var w = x.measureText(s2).width + 40;
    if (bx + w > W - 60) return;
    rr(bx, by - 26, w, 52, 26); x.fillStyle = "rgba(255,255,255,.07)"; x.fill();
    txt(s2, bx + w / 2, by + 1, 30, "#eef3f0", "center", 800); bx += w + 12;
  });
  if (!bench.length) txt("—", 200, by, 30, "#9fb0a8", "left", 700);
  // every player's match: one row each, a cell per period with his position (or bench)
  var NPx = d[POS[0]] ? d[POS[0]].length : NPd;
  var plist = (d.all || []).map(function (n) {
    var on = [];
    for (var k2 = 0; k2 < NPx; k2++) {
      var q2 = null;
      POS.forEach(function (q) { if (d[q][k2] === n) q2 = q; });
      on.push(q2);
    }
    return { n: n, on: on, mins: on.filter(Boolean).length * PM };
  });
  plist.sort(function (a, b) {
    return (b.on[0] ? 1 : 0) - (a.on[0] ? 1 : 0) || b.mins - a.mins || a.n.localeCompare(b.n);
  });
  var gTop = subTop - 10, nameW = 230, totW = 78, gx = 60 + nameW, cellW = (W - 120 - nameW - totW) / NPx;
  txt("WHO PLAYS WHEN", 70, gTop, 28, gold, "left", 900);

  var hY = gTop + 46;
  for (var k3 = 0; k3 < NPx; k3++) txt(String(k3 * PM), gx + k3 * cellW + cellW / 2, hY, 20, "#8fa29a", "center", 800);
  txt("min", gx + NPx * cellW + totW / 2, hY, 20, "#8fa29a", "center", 800);
  var rowH = Math.min(48, (H - 80 - (hY + 24)) / Math.max(1, plist.length));
  x.strokeStyle = "rgba(255,255,255,.05)"; x.lineWidth = 2;
  for (var k5 = 1; k5 < NPx; k5++) { x.beginPath(); x.moveTo(gx + k5 * cellW, hY + 20); x.lineTo(gx + k5 * cellW, hY + 24 + plist.length * rowH); x.stroke(); }
  plist.forEach(function (pp, ri) {
    var y = hY + 24 + ri * rowH, cy2 = y + rowH / 2, label = (NM[pp.n] && NM[pp.n].s) || pp.n;
    if (ri % 2 === 0) { rr(56, y + 2, W - 112, rowH - 4, 10); x.fillStyle = "rgba(255,255,255,.03)"; x.fill(); }
    txt(label, 70, cy2 + 1, fitT(label, nameW - 24, Math.round(rowH * 0.56), 800), "#eef3f0", "left", 800);
    // join periods in the same spot into one bar: "RB" over 0–20 instead of RB, RB
    var segs = [];
    pp.on.forEach(function (q, k4) {
      var L = segs[segs.length - 1];
      if (L && L.q === q) L.n++;
      else segs.push({ q: q, k: k4, n: 1 });
    });
    segs.forEach(function (g) {
      var cx3 = gx + g.k * cellW + 3, cw = g.n * cellW - 6, ch = rowH - 12;
      rr(cx3, y + 6, cw, ch, ch / 2);
      if (g.q) {
        x.fillStyle = LCc[posOf(g.q)]; x.fill();
        var tq = posTxt(g.q) || "Playing";
        txt(tq, cx3 + cw / 2, cy2 + 1, fitT(tq, cw - 10, Math.round(rowH * 0.46), 900), "#0b0f0d", "center", 900);
      } else {
        x.save(); x.clip();
        x.fillStyle = "rgba(255,255,255,.04)"; x.fillRect(cx3, y + 6, cw, ch);
        x.strokeStyle = "rgba(255,255,255,.09)"; x.lineWidth = 6;
        for (var sx = cx3 - ch; sx < cx3 + cw; sx += 16) { x.beginPath(); x.moveTo(sx, y + 6 + ch); x.lineTo(sx + ch, y + 6); x.stroke(); }
        x.restore();
        if (cw > 60) txt("bench", cx3 + cw / 2, cy2 + 1, Math.round(rowH * 0.36), "#7d8e87", "center", 800);
      }
    });
    txt(pp.mins + "'", gx + NPx * cellW + totW / 2, cy2 + 1, Math.round(rowH * 0.5), pp.mins >= 70 || FIVE ? gold : "#f87171", "center", 900);
  });
  txt("Made with KoraLog", W / 2, H - 42, 24, "rgba(241,210,122,.7)", "center", 700);
  return c;
}
function shareLineup(btn) {
  var label = btn.textContent;
  btn.textContent = "Making image…";
  var files = [], blobs = [];
  var done = function () {
    btn.textContent = label;
    try {
      if (navigator.canShare && navigator.canShare({ files: files })) {
        navigator.share({ files: files, title: (SETUP && SETUP.name) || "Lineup" }).catch(function () {});
        return;
      }
    } catch (e) {}
    blobs.forEach(function (bl, i) {
      var a = document.createElement("a");
      a.href = URL.createObjectURL(bl);
      a.download = files[i].name;
      document.body.appendChild(a); a.click(); a.remove();
    });
  };
  ["w", "b"].forEach(function (t) {
    try {
    lineupCanvas(t).toBlob(function (bl) {
      if (!bl) return;
      blobs.push(bl);
      files.push(new File([bl], "lineup-" + (t === "w" ? "white" : "black") + ".png", { type: "image/png" }));
      if (files.length === 2) done();
    });
    } catch (e) { if (window.klToast) klToast("Couldn't make the image on this phone. Try again.", 1); }
  });
}

/* ---------- My players: the organiser's private player list ---------- */
(function () {
  var hh = document.querySelector("#hv .hh");
  if (!hh || MID) return;
  var PS2 = ["GK", "LW", "ST", "RW", "LCM", "CM", "RCM", "LB", "LCB", "RCB", "RB"];
  var M = document.createElement("div");
  M.className = "pinm acm mpl";
  document.body.appendChild(M);
  var Q = "", ED = null;
  function save(k, v) {
    fetch(rosterU().replace(".json", "/" + encodeURIComponent(k) + ".json"), {
      method: v ? "PUT" : "DELETE",
      body: v ? JSON.stringify(v) : undefined,
    }).catch(function () {});
    try {
      var g = JSON.parse(localStorage.getItem("kl_rgone") || "[]").filter(function (x) { return x !== k; });
      if (!v) g.push(k);
      localStorage.setItem("kl_rgone", JSON.stringify(g.slice(-300)));
    } catch (e) {}
    if (v) ROST[k] = v;
    else delete ROST[k];
  }
  function render() {
    var keys = Object.keys(ROST).filter(function (k) {
      return !Q || (ROST[k].n || "").toLowerCase().indexOf(Q) >= 0;
    }).sort(function (a, b) { return (ROST[a].n || "").localeCompare(ROST[b].n || ""); });
    var h = '<div class="pinc"><div class="mph"><b>My players</b><button data-a="close" class="mpx">✕</button></div>' +
      '<p>' + Object.keys(ROST).length + " players · only you can see this list. Names you type when creating a match come from here.</p>" +
      '<div class="mpr"><input id="mpq" placeholder="Search or add a name" value="' + esc(Q) + '" autocomplete="off"><button data-a="add" class="pino">Add</button></div>' + dupH() + '<div class="mpl2">';
    keys.forEach(function (k) {
      var p = ROST[k], open = ED === k;
      h += '<div class="mpi' + (open ? " on" : "") + '"><button class="mpn" data-e="' + esc(k) + '"><b>' + esc(p.n) + "</b><small>" + (esc((p.p || []).join(" · ")) || "Any position") + "</small></button>";
      if (open)
        h += '<div class="mpp">' + PS2.map(function (q) {
            var i = (p.p || []).indexOf(q);
            return '<button data-k="' + esc(k) + '" data-q="' + q + '" class="' + (i >= 0 ? "on" : "") + '">' + (i >= 0 ? '<i>' + (i + 1) + "</i>" : "") + q + "</button>";
          }).join("") + '</div><div class="mpa"><button data-del="' + esc(k) + '" class="pinx">Delete</button><button data-e="' + esc(k) + '">Done</button></div>';
      h += "</div>";
    });
    if (!keys.length) h += '<div class="mpe">' + (Q ? "No player called “" + esc(Q) + "” yet — tap Add." : "No players yet. They're saved here when you create a match.") + "</div>";
    M.innerHTML = h + "</div></div>";
  }
  // the same person saved twice ("youssef karim" / "New youssef karim" / "Youssef  Karim")
  function norm(n) { return String(n || "").toLowerCase().replace(/\bnew\b/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim(); }
  function dups() {
    var K = Object.keys(ROST), out = [];
    K.forEach(function (a, i) {
      K.slice(i + 1).forEach(function (b) {
        if (norm(ROST[a].n) && norm(ROST[a].n) === norm(ROST[b].n)) out.push([a, b]);
      });
    });
    return out;
  }
  function dupH() {
    return dups().slice(0, 5).map(function (d) {
      return '<div class="mpd"><span>Same person? <b>' + esc(ROST[d[0]].n) + "</b> and <b>" + esc(ROST[d[1]].n) + '</b></span><button data-mg="' + esc(d[0]) + "|" + esc(d[1]) + '">Merge</button></div>';
    }).join("");
  }
  function openM() {
    Q = ""; ED = null;
    M.classList.add("on");
    render();
    loadRost();
    setTimeout(function () { if (M.classList.contains("on")) render(); }, 900);
  }
  M.addEventListener("input", function (e) {
    if (e.target.id !== "mpq") return;
    Q = e.target.value.trim().toLowerCase();
    var pos = e.target.selectionStart;
    render();
    var i = document.getElementById("mpq");
    i.focus();
    try { i.setSelectionRange(pos, pos); } catch (x) {}
  });
  M.addEventListener("click", function (e) {
    if (e.target === M) return M.classList.remove("on");
    var b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.a === "close") return M.classList.remove("on");
    if (b.dataset.a === "add") {
      var n = (document.getElementById("mpq").value || "").trim();
      if (!n) return;
      var k = rkey(n);
      if (!ROST[k]) save(k, { n: n, p: [] });
      Q = ""; ED = k;
      return render();
    }
    if (b.dataset.e != null) { ED = ED === b.dataset.e ? null : b.dataset.e; return render(); }
    if (b.dataset.q) {
      var p = ROST[b.dataset.k], L = (p.p || []).slice(), i = L.indexOf(b.dataset.q);
      if (i >= 0) L.splice(i, 1); else L.push(b.dataset.q);
      save(b.dataset.k, { n: p.n, p: L, lock: p.lock || null });
      return render();
    }
    if (b.dataset.del) { save(b.dataset.del, null); ED = null; return render(); }
    if (b.dataset.mg) {
      var ks = b.dataset.mg.split("|"), A = ROST[ks[0]], B = ROST[ks[1]];
      if (!A || !B) return render();
      // keep the shorter, cleaner name; join their positions
      var keep = norm(A.n).length && !/\bnew\b/i.test(A.n) ? ks[0] : ks[1], drop = keep === ks[0] ? ks[1] : ks[0];
      var P = (ROST[keep].p || []).concat((ROST[drop].p || []).filter(function (q) { return (ROST[keep].p || []).indexOf(q) < 0; }));
      save(keep, { n: ROST[keep].n, p: P, lock: ROST[keep].lock || null });
      save(drop, null);
      return render();
    }
  });
  var bt = document.createElement("button");
  bt.id = "mplb";
  bt.className = "accb mplb";
  bt.textContent = "👥 Players";
  bt.onclick = openM;
  var wrap = document.createElement("div");
  wrap.className = "hact";
  var ab = document.getElementById("accb");
  wrap.appendChild(bt);
  if (ab) wrap.appendChild(ab);
  // one tidy row under "N matches": Tutorial · Players · Sign in
  hh.appendChild(wrap);
  var tries = 0, mv = setInterval(function () {
    var th = document.getElementById("trhelp");
    if (th && th.parentNode !== wrap) { wrap.insertBefore(th, wrap.firstChild); clearInterval(mv); }
    if (++tries > 30) clearInterval(mv);
  }, 100);
})();


/* ---------- player name suggestions: name + positions, clear even with many similar names ---------- */
(function () {
  var box = document.createElement("div");
  box.className = "sug";
  box.hidden = true;
  document.body.appendChild(box);
  var cur = null;
  function hide() { box.hidden = true; cur = null; }
  function used() {
    try {
      return CR.teams.w.pl.concat(CR.teams.b.pl).map(function (p) { return (p.n || "").trim().toLowerCase(); });
    } catch (e) { return []; }
  }
  function show(inp) {
    var q = inp.value.trim().toLowerCase(), u = used(), mine = q;
    var L = Object.keys(ROST || {}).map(function (k) { return ROST[k]; }).filter(function (r) {
      var n = (r.n || "").toLowerCase();
      if (!q) return false;
      if (n === mine) return false;
      return n.split(/\s+/).some(function (w) { return w.indexOf(q) === 0; }) || n.indexOf(q) === 0;
    }).sort(function (a, b) { return a.n.localeCompare(b.n); }).slice(0, 8);
    if (!L.length) return hide();
    cur = inp;
    box.innerHTML = L.map(function (r) {
      var taken = u.indexOf(r.n.toLowerCase()) >= 0;
      return '<button type="button" data-n="' + esc(r.n) + '"' + (taken ? ' class="tk"' : "") + "><b>" + esc(r.n) + "</b><small>" +
        (taken ? "already in a team" : esc((r.p || []).join(" · ")) || "Any position") + "</small></button>";
    }).join("");
    var rc = inp.getBoundingClientRect();
    box.style.left = Math.max(8, rc.left) + "px";
    box.style.width = Math.min(window.innerWidth - 16, Math.max(rc.width, 260)) + "px";
    box.style.top = rc.bottom + window.scrollY + 4 + "px";
    box.hidden = false;
  }
  document.addEventListener("input", function (e) {
    if (e.target.classList && e.target.classList.contains("pn")) show(e.target);
  });
  document.addEventListener("focusin", function (e) {
    if (!(e.target.classList && e.target.classList.contains("pn"))) hide();
  });
  document.addEventListener("pointerdown", function (e) {
    if (!box.hidden && !box.contains(e.target) && e.target !== cur) hide();
  });
  box.addEventListener("pointerdown", function (e) { e.preventDefault(); });
  box.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b || !cur) return;
    var inp = cur;
    inp.value = b.dataset.n;
    hide();
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    inp.dispatchEvent(new Event("change", { bubbles: true }));
  });
  window.addEventListener("scroll", function () { if (cur) show(cur); }, { passive: true });
})();


/* ---------- tap a player on the pitch to see his full name ---------- */
(function () {
  var pitch = document.getElementById("pitch");
  if (!pitch) return;
  var tip = document.createElement("div");
  tip.className = "ptip";
  tip.hidden = true;
  document.body.appendChild(tip);
  var tm = null;
  pitch.addEventListener("click", function (e) {
    var el = e.target.closest(".p");
    if (!el || el.classList.contains("ghost")) return;
    var nmEl = el.querySelector(".nm"), full = nmEl && nmEl.getAttribute("title");
    if (!full) return;
    var ps = el.querySelector(".ps");
    tip.innerHTML = "<b>" + esc(full) + "</b>" + (ps && ps.textContent ? "<small>" + esc(ps.textContent) + "</small>" : "");
    var r = el.getBoundingClientRect();
    tip.hidden = false;
    var tw = tip.offsetWidth;
    tip.style.left = Math.min(window.innerWidth - tw - 8, Math.max(8, r.left + r.width / 2 - tw / 2)) + "px";
    tip.style.top = r.top + window.scrollY - tip.offsetHeight - 8 + "px";
    // arrow points at the player even when the bubble is pushed in from the edge
    tip.style.setProperty("--ax", (r.left + r.width / 2 - parseFloat(tip.style.left)) + "px");
    tip.classList.remove("on", "out"); void tip.offsetWidth; tip.classList.add("on");
    [].forEach.call(pitch.querySelectorAll(".p.sel"), function (x) { x.classList.remove("sel"); });
    el.classList.remove("sel"); void el.offsetWidth; el.classList.add("sel");
    try { navigator.vibrate && navigator.vibrate(12); } catch (x) {}
    clearTimeout(tm);
    tm = setTimeout(hide, 2600);
  });
  function hide() {
    if (tip.hidden) return;
    clearTimeout(tm);
    tip.classList.remove("on");
    tip.classList.add("out");
    [].forEach.call(pitch.querySelectorAll(".p.sel"), function (x) { x.classList.remove("sel"); });
    setTimeout(function () { if (tip.classList.contains("out")) tip.hidden = true; }, 180);
  }
  document.addEventListener("pointerdown", function (e) {
    if (!tip.hidden && !e.target.closest("#pitch .p")) hide();
  });
  window.addEventListener("scroll", hide, { passive: true });
})();

/* ---------- "Who am I?": each player opens the group link, picks his name, sees only his match ---------- */
(function () {
  if (!MID || !D || !D.w) return;
  var KEY = "kl_me_" + MID;
  var M = document.createElement("div");
  M.className = "pinm mem";
  document.body.appendChild(M);
  var LCc = { A: "#e8b64a", M: "#3fb68b", D: "#4a8fe0", G: "#f2b01e" };
  function me() { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { return null; } }
  function setMe(v) { try { v ? localStorage.setItem(KEY, JSON.stringify(v)) : localStorage.removeItem(KEY); } catch (e) {} }
  function timeline(t, n) {
    var d = D[t], NPx = d[POS[0]] ? d[POS[0]].length : NPd, on = [];
    for (var k = 0; k < NPx; k++) {
      var q = null;
      POS.forEach(function (p) { if (d[p][k] === n) q = p; });
      if (!q && POS.indexOf("GK") < 0 && d.gk === n) q = "GK";
      on.push(q);
    }
    var segs = [];
    on.forEach(function (q, k) {
      var L = segs[segs.length - 1];
      if (L && L.q === q) L.n++; else segs.push({ q: q, k: k, n: 1 });
    });
    return { on: on, segs: segs, mins: on.filter(Boolean).length * PM, benches: segs.filter(function (s) { return !s.q; }).length };
  }
  function pick() {
    var h = '<div class="pinc"><div class="mph"><b>Who are you?</b><button data-a="x" class="mpx">✕</button></div><p>Tap your name to see when you play and where.</p>';
    ["w", "b"].forEach(function (t) {
      var list = (D[t].all || []).concat(POS.indexOf("GK") < 0 && D[t].gk && D[t].gk !== "GK" ? [D[t].gk] : []);
      h += '<h3 class="memh"><i class="memd ' + t + '"></i>' + (t === "w" ? "White" : "Black") + '</h3><div class="memg">' +
        list.map(function (n) { return '<button data-t="' + t + '" data-n="' + esc(n) + '">' + esc(n) + "</button>"; }).join("") + "</div>";
    });
    M.innerHTML = h + "</div>";
  }
  function card(m) {
    var t = m.t, n = m.n, T = timeline(t, n), cur = sec > 0 && sec < MT ? Math.min(LP, Math.floor(sec / PS)) : -1;
    var lineOfQ = function (q) { return q === "GK" ? "G" : FIVE ? "M" : lineOf(q); };
    var h = '<div class="pinc"><div class="mph"><span class="memt"><i class="memd ' + t + '"></i>' + (t === "w" ? "White" : "Black") + '</span><button data-a="x" class="mpx">✕</button></div>' +
      '<div class="memn">' + esc(n) + "</div>";
    // what's happening for me right now
    if (cur >= 0) {
      var nowQ = T.on[cur], nxt = null;
      for (var k = cur + 1; k < T.on.length; k++) if (T.on[k] !== nowQ) { nxt = { k: k, q: T.on[k] }; break; }
      h += '<div class="memnow ' + (nowQ ? "on" : "off") + '"><b>' + (nowQ ? "Now: " + (FIVE && nowQ !== "GK" ? "playing" : nowQ) : "Now: on the bench") + "</b>" +
        (nxt ? "<small>" + (!nxt.q ? "You come off at " + nxt.k * PM + "'" : nowQ ? "At " + nxt.k * PM + "' you move to " + nxt.q : "You go in at " + nxt.k * PM + "'" + (FIVE ? "" : " · " + nxt.q)) + "</small>" : "<small>No more changes for you</small>") + "</div>";
    }
    h += '<div class="memtl">';
    T.segs.forEach(function (s) {
      var a = s.k * PM, b = (s.k + s.n) * PM, live = cur >= s.k && cur < s.k + s.n;
      h += '<div class="memrow' + (live ? " mlv" : "") + (s.q ? "" : " mb0") + '"><span class="memtm">' + a + "' → " + Math.min(b, MT / 60) + "'</span>" +
        (s.q ? '<span class="mempos" style="background:' + LCc[lineOfQ(s.q)] + '">' + (FIVE && s.q !== "GK" ? "Playing" : esc(s.q)) + "</span>" : '<span class="mempos mbn">Bench</span>') +
        '<span class="memd2">' + s.n * PM + "'</span></div>";
    });
    h += '</div><div class="memsum"><span><b>' + T.mins + "'</b> playing</span><span><b>" + T.benches + "</b>× bench</span></div>" +
      '<button data-a="ch" class="acx">Not you? Pick another name</button></div>';
    M.innerHTML = h;
  }
  function render() { var m = me(); if (m && D[m.t] && (D[m.t].all || []).concat([D[m.t].gk]).indexOf(m.n) >= 0) card(m); else pick(); }
  function openM() { M.classList.add("on"); render(); }
  M.addEventListener("click", function (e) {
    if (e.target === M) return M.classList.remove("on");
    var b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.a === "x") return M.classList.remove("on");
    if (b.dataset.a === "ch") { setMe(null); bt.innerHTML = "👤 Who am I?"; return pick(); }
    if (b.dataset.n) { setMe({ t: b.dataset.t, n: b.dataset.n }); bt.innerHTML = "👤 " + esc(String(b.dataset.n).split(/\s+/)[0]); try { navigator.vibrate && navigator.vibrate(12); } catch (x) {} return card(me()); }
  });
  setInterval(function () { if (M.classList.contains("on") && me()) card(me()); }, 5000);
  var bt = document.createElement("button");
  bt.id = "meb";
  bt.className = "meb";
  var m0 = me();
  bt.innerHTML = m0 ? "👤 " + esc(String(m0.n).split(/\s+/)[0]) : "👤 Who am I?";
  bt.onclick = openM;
  var tb = document.querySelector(".topbar");
  if (tb) tb.appendChild(bt); else document.body.appendChild(bt);
  window.klMe = openM;
  // first visit from the group link as a watcher: ask once
  if (!m0 && document.body.classList.contains("viewer") && !sessionStorage.getItem("kl_me_ask")) {
    try { sessionStorage.setItem("kl_me_ask", "1"); } catch (e) {}
    setTimeout(openM, 1200);
  }
})();

/* ---------- organisers: people sign in, ask for access, the owner approves ---------- */
var ADMIN_EMAIL = "mandodoak12@gmail.com";
function isAdmin() { var a = myAcc(); return !!(a && String(a.email).toLowerCase() === ADMIN_EMAIL); }
function orgOk() {
  if (isAdmin()) return Promise.resolve(true);
  var u = myUid();
  if (!myAcc() || !u) return Promise.resolve(false);
  return fetch(FB + "/orgs/" + u + ".json").then(function (r) { return r.ok ? r.json() : null; }).then(function (v) {
    try { v ? localStorage.setItem("kl_org", "1") : localStorage.removeItem("kl_org"); } catch (e) {}
    return !!v;
  }).catch(function () { return localStorage.getItem("kl_org") === "1"; });
}
(function () {
  if (MID) return;
  var hn = document.getElementById("hnew");
  if (!hn) return;
  var M = document.createElement("div");
  M.className = "pinm acm org";
  document.body.appendChild(M);
  var open0 = hn.onclick;
  function gate(h) { M.innerHTML = '<div class="pinc">' + h + "</div>"; M.classList.add("on"); }
  hn.onclick = function () {
    var self = this, args = arguments;
    orgOk().then(function (ok) {
      if (ok) return open0.apply(self, args);
      if (!myAcc())
        return gate("<b>Organisers only</b><p>Sign in first. Then ask for access, and the owner approves you.</p>" +
          '<div class="pina"><button data-a="x">Close</button><button data-a="in" class="pino">Sign in</button></div>');
      gate("<b>Waiting for approval</b><p>You're signed in as <b>" + esc(myAcc().email) + "</b> on <b>" + esc(klDevName()) +
        "</b>. The owner has to approve you before you can create matches.</p>" +
        '<div class="pina"><button data-a="x">Close</button><button data-a="req" class="pino">Ask again</button></div>');
    });
  };
  M.addEventListener("click", function (e) {
    if (e.target === M) return M.classList.remove("on");
    var b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.a === "x") return M.classList.remove("on");
    if (b.dataset.a === "in") { M.classList.remove("on"); return window.klAccount(); }
    if (b.dataset.a === "oal") return ownerAlerts(b);
    if (b.dataset.a === "req") {
      fetch(FB + "/orgreq/" + myUid() + ".json", { method: "PUT", body: JSON.stringify({ email: myAcc().email, device: klDevName(), at: Date.now() }) })
        .then(function () { b.textContent = "Sent ✓"; b.disabled = true; });
      return;
    }
    // owner panel actions
    var u = b.dataset.u;
    if (!u) return;
    var R = window._orgR || {}, p;
    if (b.dataset.do === "ok") p = fetch(FB + "/orgs/" + u + ".json", { method: "PUT", body: JSON.stringify(R[u]) }).then(function () { return fetch(FB + "/orgreq/" + u + ".json", { method: "DELETE" }); });
    if (b.dataset.do === "no") p = fetch(FB + "/orgreq/" + u + ".json", { method: "DELETE" });
    if (b.dataset.do === "rm") p = fetch(FB + "/orgs/" + u + ".json", { method: "DELETE" });
    b.disabled = true;
    p && p.then(panel);
  });
  function when(t) {
    if (!t) return "";
    var m = Math.round((Date.now() - t) / 60000);
    return m < 1 ? "just now" : m < 60 ? m + " min ago" : m < 1440 ? Math.round(m / 60) + " h ago" : Math.round(m / 1440) + " d ago";
  }
  function panel() {
    Promise.all([
      fetch(FB + "/orgreq.json").then(function (r) { return r.ok ? r.json() : null; }),
      fetch(FB + "/orgs.json").then(function (r) { return r.ok ? r.json() : null; }),
    ]).catch(function () { return [null, null]; }).then(function (v) {
      var R = (window._orgR = v[0] || {}), O = (window._orgO = v[1] || {});
      var pend = Object.keys(R).filter(function (u) { return !O[u]; });
      var row = function (u, x, btns) {
        return '<div class="orgr"><div><b>' + esc(x.name || x.email || "?") + "</b>" + (x.name ? "<small>" + esc(x.email || "") + "</small>" : "") + "<small>📱 " + esc(x.device || "Unknown device") + (x.at ? " · " + when(x.at) : "") + "</small></div><div class=\"orgb\">" + btns + "</div></div>";
      };
      var h = '<div class="mph"><b>Organisers</b><button data-a="x" class="mpx">✕</button></div>' +
        '<h3 class="memh">Waiting (' + pend.length + ")</h3>" +
        (pend.length ? pend.map(function (u) { return row(u, R[u], '<button data-u="' + u + '" data-do="no" class="orgn">✕</button><button data-u="' + u + '" data-do="ok" class="orgy">✓ Approve</button>'); }).join("") : '<p class="mpe">No requests.</p>') +
        '<h3 class="memh">Approved (' + Object.keys(O).length + ")</h3>" +
        (Object.keys(O).length ? Object.keys(O).map(function (u) { return row(u, O[u], '<button data-u="' + u + '" data-do="rm" class="orgn">Remove</button>'); }).join("") : '<p class="mpe">Only you for now.</p>') +
        '<h3 class="memh">Alerts</h3><div class="orgr"><div><b>New requests</b><small>' +
        (alertsOn() ? "This phone gets a notification as soon as someone asks." : "Get a notification on this phone as soon as someone asks.") +
        '</small></div><div class="orgb"><button data-a="oal" class="orgy">' + (alertsOn() ? "🔔 On ✓" : "🔔 Turn on") + "</button></div></div>" +
        '<h3 class="memh">App errors</h3><div id="kerrs"><p class="mpe">Loading…</p></div><h3 class="memh">Database</h3><div id="kuse"><p class="mpe">Measured every night.</p></div>';
      gate(h);
      if (window.klUsage) klUsage(document.getElementById("kuse"));
      fetch(FB + "/errs.json?orderBy=%22$key%22&limitToLast=30").then(function (r) { return r.ok ? r.json() : null; }).then(function (E) {
        var el = document.getElementById("kerrs");
        if (!el) return;
        var ks = Object.keys(E || {}).sort().reverse();
        el.innerHTML = ks.length ? ks.map(function (k) { var e = E[k]; return '<div class="orgr"><div><b>' + esc(e.msg || "?") + "</b><small>" + esc((e.at ? new Date(e.at).toLocaleString() : "") + " · v" + (e.v || "?") + " · " + (e.dev || "")) + "</small><small>" + esc(e.where || "") + "</small></div></div>"; }).join("") : '<p class="mpe">No errors 🎉</p>';
      }).catch(function () {});
    });
  }
  // owner alerts: this phone's push subscription is kept under /asubs, and the
  // push server announces every new access request to it (push/worker.js orgAlerts)
  function alertsOn() { return localStorage.getItem("kl_oalert") === "1" && "Notification" in window && Notification.permission === "granted"; }
  function saveOwnerSub(s) {
    var j = s.toJSON();
    j.t = Date.now();
    return fetch(FB + "/asubs/" + subKey(s) + ".json", { method: "PUT", body: JSON.stringify(j) }).then(function (r) {
      if (!r.ok) throw new Error("could not save (" + r.status + ")");
    });
  }
  function ownerAlerts(b) {
    if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
      b.textContent = isIOS && !standalone ? "Add to Home Screen first" : "Not on this browser";
      return;
    }
    if (Notification.permission === "denied") { b.textContent = "Blocked in site settings"; return; }
    b.disabled = true;
    b.textContent = "Turning on…";
    var pp = Notification.permission === "granted" ? Promise.resolve("granted") : new Promise(function (res) {
      var r = Notification.requestPermission(res);
      if (r && r.then) r.then(res);
    });
    pp.then(function (p) {
      if (p !== "granted") throw new Error("permission not given");
      return navigator.serviceWorker.register("sw.js").then(function () { return navigator.serviceWorker.ready; });
    })
      .then(freshSub)
      .then(saveOwnerSub)
      .then(function () {
        try { localStorage.setItem("kl_oalert", "1"); } catch (e) {}
        b.textContent = "🔔 On ✓";
        b.disabled = false;
      })
      .catch(function () {
        b.textContent = "🔔 Try again";
        b.disabled = false;
      });
  }
  if (isAdmin()) {
    // the phone's subscription can change: keep the saved copy current
    if (alertsOn() && "serviceWorker" in navigator)
      navigator.serviceWorker.ready.then(function (r) { return r.pushManager && r.pushManager.getSubscription(); })
        .then(function (s) { if (s && sameKey(s)) return saveOwnerSub(s); }).catch(function () {});
    // opened from an alert: go straight to the requests
    if (/[?&]org=1\b/.test(location.search)) setTimeout(panel, 300);
    var ob = document.createElement("button");
    ob.className = "accb orgbt";
    ob.textContent = "🛡 Organisers";
    ob.onclick = panel;
    var put = function () { var w = document.querySelector("#hv .hact"); if (w) w.appendChild(ob); else setTimeout(put, 200); };
    put();
    // show a dot when someone is waiting
    fetch(FB + "/orgreq.json?shallow=true").then(function (r) { return r.ok ? r.json() : null; }).then(function (R) {
      fetch(FB + "/orgs.json?shallow=true").then(function (r) { return r.ok ? r.json() : null; }).then(function (O) {
        var n = Object.keys(R || {}).filter(function (u) { return !(O || {})[u]; }).length;
        if (n) ob.textContent = "🛡 Organisers · " + n;
      }).catch(function () {});
    }).catch(function () {});
  }
})();
