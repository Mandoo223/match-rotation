// KoraLog: penalties, scoreboard, undo, safety net (backups/audit/conflicts), service worker, error reports
/* ---------- penalty shootout after a draw ---------- */
function pkList(k) { return EV.filter(function (e) { return e.t === "pk" && e.k === k; }); }
function pkWin() {
  var a = pkList("w"), b = pkList("b"), sa = pens("w"), sb = pens("b"), na = a.length, nb = b.length;
  if (na < 5 || nb < 5) {
    // decided early: one side can't catch up
    if (sa + (5 - na) < sb) return "Black win on penalties 🏆";
    if (sb + (5 - nb) < sa) return "White win on penalties 🏆";
    return na === nb ? "Round " + (na + 1) : (na > nb ? "Black" : "White") + " to shoot";
  }
  if (na === nb && sa !== sb) return (sa > sb ? "White" : "Black") + " win on penalties 🏆";
  return na === nb ? "Sudden death · round " + (na + 1) : (na > nb ? "Black" : "White") + " to shoot";
}
(function () {
  var ctl = document.querySelector(".ctl");
  if (!ctl) return;
  var bt = document.createElement("button");
  bt.id = "pkb";
  bt.className = "pkb";
  bt.textContent = "🥅 Penalties";
  bt.hidden = true;
  ctl.appendChild(bt);
  var M = document.createElement("div");
  M.className = "pinm pkm";
  document.body.appendChild(M);
  function dots(k) {
    var L = pkList(k), n = Math.max(5, L.length + (L.length >= 5 ? 1 : 0)), h = "";
    for (var i = 0; i < n; i++) h += '<i class="' + (L[i] ? (L[i].ok ? "ok" : "no") : "") + '"></i>';
    return h;
  }
  function side(k) {
    return '<div class="pks"><div class="pkh"><span class="memt"><i class="memd ' + k + '"></i>' + tn(k) + '</span><b>' + pens(k) + "</b></div>" +
      '<div class="pkd">' + dots(k) + "</div>" +
      '<div class="pka"><button data-k="' + k + '" data-ok="1" class="pky">⚽ Scored</button><button data-k="' + k + '" data-ok="0" class="pkn">✗ Missed</button></div></div>';
  }
  function render() {
    var done = /win/.test(pkWin());
    M.innerHTML = '<div class="pinc"><div class="mph"><b>Penalties</b><button data-a="x" class="mpx">✕</button></div>' +
      '<p class="pkst' + (done ? " won" : "") + '">' + pkWin() + "</p>" + side("w") + side("b") +
      '<div class="pina"><button data-a="undo"' + (EV.some(function (e) { return e.t === "pk"; }) ? "" : " disabled") + '>↶ Undo last</button><button data-a="x" class="pino">Done</button></div></div>';
    M.classList.toggle("pkdone", done);
  }
  function show() {
    var can = !document.body.classList.contains("viewer");
    bt.hidden = !(can && !run && sec >= MT && score("w") === score("b"));
    if (!bt.hidden) bt.textContent = pkTxt() ? "🥅 Penalties " + pens("w") + "-" + pens("b") : "🥅 Penalties";
  }
  bt.onclick = function () { render(); M.classList.add("on"); };
  // full time on a draw: ask once — finish as a draw, or go to penalties
  var Q = document.createElement("div");
  Q.className = "pinm pkq";
  document.body.appendChild(Q);
  var wasEnd = null;
  function ask() {
    Q.innerHTML = '<div class="pinc"><b>Full time · ' + score("w") + " – " + score("b") + '</b><p>It\'s a draw. How do you want to finish?</p>' +
      '<div class="pkqb"><button data-q="fin">🤝 Finish as a draw</button><button data-q="pk" class="pino">🥅 Penalties</button></div></div>';
    Q.classList.add("on");
  }
  Q.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (e.target !== Q && !b) return;
    Q.classList.remove("on");
    if (b && b.dataset.q === "pk") bt.onclick();
  });
  setInterval(function () {
    var end = !run && sec >= MT, key = "kl_pkq_" + DB;
    if (wasEnd === false && end && score("w") === score("b") && !document.body.classList.contains("viewer") && !pkTxt()) {
      try { if (!localStorage.getItem(key)) { localStorage.setItem(key, "1"); ask(); } } catch (x) { ask(); }
    }
    wasEnd = end;
  }, 700);
  M.addEventListener("click", function (e) {
    if (e.target === M) return M.classList.remove("on");
    var b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.a === "x") { M.classList.remove("on"); return draw(); }
    if (b.dataset.a === "undo") {
      for (var i = EV.length - 1; i >= 0; i--) if (EV[i].t === "pk") { var d = EV.splice(i, 1)[0]; sev([], d.id); break; }
    } else if (b.dataset.k) {
      if (/win/.test(pkWin())) return;
      addEv({ t: "pk", k: b.dataset.k, ok: b.dataset.ok === "1", m: MT });
      try { navigator.vibrate && navigator.vibrate(b.dataset.ok === "1" ? [60, 40, 60] : 120); } catch (x) {}
    }
    render();
    upd();
    show();
  });
  setInterval(show, 1000);
})();

/* ---------- scoreboard: big screen for a tablet by the pitch, screen never sleeps ---------- */
var wlB = null;
function boardOn() {
  return document.body.classList.contains("board") ||
    (document.body.classList.contains("mview") && window.matchMedia("(orientation: landscape) and (max-height: 520px)").matches);
}
function keepAwake() {
  try {
    if (boardOn() && !wlB && navigator.wakeLock && document.visibilityState === "visible") {
      wlB = 1;
      navigator.wakeLock.request("screen").then(function (l) {
        wlB = l;
        l.addEventListener("release", function () { wlB = null; });
      }).catch(function () { wlB = null; });
    } else if (!boardOn() && wlB && wlB.release) { wlB.release(); wlB = null; }
  } catch (e) {}
}
document.addEventListener("visibilitychange", function () { wlB = null; keepAwake(); });
(function () {
  var ctl = document.querySelector(".ctl"), land = document.getElementById("land");
  if (!ctl || !land) return;
  var b = document.createElement("button");
  b.id = "bdb"; b.className = "bdb"; b.textContent = "📺 Scoreboard";
  ctl.appendChild(b);
  var x = document.createElement("button");
  x.className = "lnx"; x.textContent = "✕ Exit";
  land.appendChild(x);
  b.onclick = function () {
    document.body.classList.add("board");
    try { var d = document.documentElement; (d.requestFullscreen || d.webkitRequestFullscreen).call(d).catch(function () {}); } catch (e) {}
    keepAwake();
    try { draw(); } catch (e) {}
  };
  x.onclick = function () {
    document.body.classList.remove("board");
    try { document.fullscreenElement && document.exitFullscreen(); } catch (e) {}
    keepAwake();
  };
  setInterval(keepAwake, 5000);
})();

/* ---------- undo the last rotation change ---------- */
document.addEventListener("click", function (e) {
  var b = e.target.closest && e.target.closest("#histu");
  if (!b) return;
  if (!klBigOk()) return;
  if (document.body.classList.contains("viewer")) return;
  var ks = Object.keys(HIST).sort(), k = ks[ks.length - 1];
  if (!k) return;
  if (b.dataset.arm !== "1") { b.dataset.arm = "1"; b.textContent = "Tap again to undo"; setTimeout(function () { b.dataset.arm = ""; b.textContent = "↶ Undo"; }, 3000); return; }
  var he = HIST[k];
  delete HIST[k];
  rput("hist/" + k, null);
  D = he.d;
  if (he.pl && SETUP) SETUP.players = he.pl;
  _noHist = 1;
  savePlan(he.pl || null);
  _noHist = 0;
  try { draw(); } catch (x) {}
});

/* ======================================================================
   Safety net: confirm big changes, block conflicting edits, audit log,
   automatic backups, sync status bar, stale-version lock
   ====================================================================== */
// after kick-off, big changes (edit team, restore a backup/version, undo) are for the match owner only
function klBigOk() {
  if (!(run || sec > 0)) return true;
  var a = window.myAcc && myAcc();
  var boss = (SETUP && SETUP.owner && SETUP.owner === myUid()) || (a && String(a.email).toLowerCase() === "mandodoak12@gmail.com") || (a && localStorage.getItem("kl_org") === "1");
  if (!boss) klToast("El ta3deel el kbeer ba3d bedayet el match le sa7eb el match bas.", 1);
  return !!boss;
}
function klToast(msg, bad) {
  try {
    var t = document.createElement("div");
    t.className = "nrt" + (bad ? "" : " ok");
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 5000);
  } catch (e) {}
}
// how many slots change from period k on
function klDiff(a, b, k) {
  var n = 0, ps = POS.filter(function (q) { return a && a[q] && b && b[q]; });
  ps.forEach(function (q) {
    for (var i = k; i < Math.max(a[q].length, b[q].length); i++) if (a[q][i] !== b[q][i]) n++;
  });
  return n;
}
// 3 + 4: ask first, then make sure nobody changed the rotation meanwhile
function klCommit(oldT, newT, k, doIt, onNo) {
  var n = klDiff(oldT, newT, k);
  var M = document.createElement("div");
  M.className = "pinm on kcm";
  M.innerHTML = '<div class="pinc"><b>Akid?</b><p>El tabdelat hatet8ayar: <b>' + n + "</b> ta8yeer" + (k ? " men d2i2a " + k * PM : "") + '.</p><p class="kcs">Law 7ad tany bey3addel delwa2ty, el ta8yeer bta3o hayeb2a el asas.</p><div class="pina"><button data-a="no">La2, rage3</button><button data-a="ok" class="pino">Aywa, 3addel</button></div></div>';
  document.body.appendChild(M);
  M.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b && e.target !== M) return;
    var ok = b && b.dataset.a === "ok";
    M.remove();
    if (!ok) { if (onNo) onNo(); try { rxs(); } catch (x) {} return; }
    var uu = DB + "/upd/setup_plan.json";
    fetch(uu).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }).then(function (srv) {
      if (srv && _knownUpd && srv > _knownUpd + 1000) {
        klToast("Fe 7ad 3addel el tabdelat abl ma enta t3addel. Shof el ta8yeer el awel w ba3den 3addel tany.", 1);
        try { closeXs(); } catch (x) {}
        pull();
        return;
      }
      doIt();
    });
  });
}

// 2: who changed what, and when
var _lastRun = null;
function klWho() {
  var a = window.myAcc && myAcc();
  return (a && (a.name || String(a.email || "").split("@")[0])) || "Guest";
}
function klAudit(k, v) {
  if (!AUD) return;
  if (!MID || !/\/matches\//.test(DB)) return;
  var what = null;
  if (k === "setup/plan") what = "Rotation";
  else if (k === "setup/players") what = "Players";
  else if (k === "setup/open") what = v ? "Opened control to everyone" : "Closed control";
  else if (k === "clock") {
    if (v && _lastRun !== null && !!v.run === _lastRun) return;
    _lastRun = !!(v && v.run);
    what = v && v.run ? "Clock started" : "Clock paused";
  } else if (k === "ev") what = "Log rewritten";
  else if (k.indexOf("ev/") === 0) what = v ? "Event: " + (v.t || "") + (v.p ? " " + v.p : "") : "Event deleted";
  if (!what) return;
  var e = { at: { ".sv": "timestamp" }, by: klWho(), dev: window.klDevName ? klDevName() : "", w: String(what).slice(0, 80), m: typeof curMin === "function" ? curMin() : 0 };
  fetch(AUD + "/" + Date.now() + Math.floor(Math.random() * 90 + 10) + ".json", { method: "PUT", body: JSON.stringify(e) }).catch(function () {});
}

// 1: backup every 5 minutes while this phone controls the match
var _bkSig = "";
function klBackup(force) {
  if (!MID || !/\/matches\//.test(DB) || !(window.klIsCtl && klIsCtl())) return;
  var st = { clock: { base: base, t0: t0, run: run }, plan: D, players: (SETUP && SETUP.players) || null, ev: EV.length ? evObj() : null };
  var sig = JSON.stringify([st.plan, st.players, st.ev, run]);
  if (!force && sig === _bkSig) return;
  _bkSig = sig;
  st.at = { ".sv": "timestamp" };
  st.by = klWho();
  st.m = curMin();
  fetch(BKP + "/" + Date.now() + ".json", { method: "PUT", body: JSON.stringify(st) }).then(function () {
    return fetch(BKP + ".json?shallow=true").then(function (r) { return r.json(); });
  }).then(function (ks) {
    ks = Object.keys(ks || {}).sort();
    ks.slice(0, Math.max(0, ks.length - 24)).forEach(function (k) { fetch(BKP + "/" + k + ".json", { method: "DELETE" }).catch(function () {}); });
  }).catch(function () {});
}
setInterval(klBackup, 5 * 60 * 1000);
setTimeout(function () { klBackup(); }, 20000);

// Log tab: history of changes + backups to restore
// "Today 16:28" / "Yesterday 15:29" / "Sat 12 Dec 17:32"
function klDay(t) {
  var d = new Date(+t), n = new Date(), y = new Date(n - 864e5);
  var same = function (a, b) { return a.toDateString() === b.toDateString(); };
  var day = same(d, n) ? "Today" : same(d, y) ? "Yesterday" : d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
  return day + " " + klHm(t);
}
function klHm(t) { var d = new Date(t); return ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2); }
function klSafety(box) {
  if (!AUD) { setTimeout(function () { klSafety(box); }, 300); return; }
  if (!box || !MID) return;
  Promise.all([
    fetch(AUD + ".json?orderBy=%22$key%22&limitToLast=40").then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }),
    fetch(BKP + ".json").then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }),
    fetch(HXU + ".json?shallow=true").then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }),
  ]).then(function (rs) {
    var hx = Object.keys(rs[2] || {}).sort().reverse();
    var A = rs[0] || {}, ks = Object.keys(A).sort().reverse(), bks = Object.keys(rs[1] || {}).sort().reverse();
    var ctl = window.klIsCtl && klIsCtl();
    var h = '<details class="kaud"><summary>📜 Changes (' + ks.length + ")</summary>" +
      (ks.length ? ks.map(function (k) { var e = A[k]; return '<div class="kar"><span>' + klHm(e.at) + "</span><span>" + esc(e.w) + "<small>" + esc(e.by) + (e.dev ? " · " + esc(e.dev) : "") + " · " + e.m + "'</small></span></div>"; }).join("") : '<p class="mpe">Nothing yet.</p>') +
      "</details>";
    if (ctl)
      h += '<details class="kaud"><summary>🛟 Backups (' + bks.length + ")</summary>" +
        (bks.length ? bks.map(function (k) {
          var b = (rs[1] || {})[k] || {}, ev = b.ev ? Object.keys(b.ev).map(function (i) { return b.ev[i]; }) : [];
          var g = function (t) { return ev.filter(function (e) { return e && e.t === "g" && e.k === t; }).length; };
          var c = b.clock || {}, st = !c.base && !c.run ? "Before kick-off" : (b.m != null ? b.m : Math.floor((c.base || 0) / 60000)) + "' · " + (c.run ? "clock running" : "clock paused");
          return '<div class="kar kbk"><span>' + klDay(+k).replace(/ (\S+)$/, "<br>$1") + '</span><span><b>' + g("w") + " – " + g("b") + "</b> · " + st +
            "<small>" + ev.length + " events" + (b.by ? " · by " + esc(b.by) : "") + "</small></span><button data-bk=\"" + esc(k) + '">Restore</button></div>';
        }).join("") : '<p class="mpe">First backup in a few minutes.</p>') +
        "</details>";
    if (ctl && hx.length)
      h += '<details class="kaud"><summary>🕘 Every rotation version (' + hx.length + ")</summary>" +
        hx.map(function (k) { return '<div class="kar"><span>v' + (+k) + '</span><span>Rotation version ' + (+k) + "<small>" + (+k === REV ? "current" : "saved on the server") + "</small></span>" + (+k === REV ? "" : '<button data-hx="' + esc(k) + '">Restore</button>') + "</div>"; }).join("") +
        "</details>";
    box.innerHTML = h;
  });
}
document.addEventListener("click", function (e) {
  var b = e.target.closest && e.target.closest("[data-hx]");
  if (!b || !(window.klIsCtl && klIsCtl())) return;
  if (!klBigOk()) return;
  if (b.dataset.arm !== "1") { b.dataset.arm = "1"; b.textContent = "Akid? dos tany"; setTimeout(function () { b.dataset.arm = ""; b.textContent = "Restore"; }, 3000); return; }
  b.textContent = "…";
  fetch(HXU + "/" + b.dataset.hx + ".json").then(function (r) { return r.json(); }).then(function (x) {
    if (!x || !x.plan) return;
    D = x.plan;
    if (x.players && SETUP) SETUP.players = x.players;
    savePlan(x.players || null);
    klToast("Rage3t le version " + (+b.dataset.hx) + " ✓");
    try { draw(); } catch (y) {}
  });
});
document.addEventListener("click", function (e) {
  var b = e.target.closest && e.target.closest("[data-bk]");
  if (!b || !(window.klIsCtl && klIsCtl())) return;
  if (!klBigOk()) return;
  if (b.dataset.arm !== "1") { b.dataset.arm = "1"; b.textContent = "Akid? dos tany"; setTimeout(function () { b.dataset.arm = ""; b.textContent = "Restore"; }, 3000); return; }
  b.textContent = "…";
  klBackup(true);
  fetch(BKP + "/" + b.dataset.bk + ".json").then(function (r) { return r.json(); }).then(function (st) {
    if (!st || !st.plan) return;
    D = st.plan;
    if (st.players && SETUP) SETUP.players = st.players;
    savePlan(st.players || null);
    rput("ev", st.ev || null);
    if (st.clock) { base = st.clock.base; t0 = st.clock.t0; run = st.clock.run; rput("clock", st.clock); }
    klToast("Rage3t el backup bta3 " + klHm(+b.dataset.bk) + " ✓");
    setTimeout(pull, 500);
  });
});

// 5 + 7: a bar that says loudly when this phone is not in sync or out of date
function klBar() {
  var el = document.getElementById("kbar");
  if (!el) { el = document.createElement("div"); el.id = "kbar"; document.body.appendChild(el); }
  var msg = "", act = "";
  if (window._stale) { msg = "⚠️ Fe update gdeed. El t7akom 2afel le7d ma t3mel update."; act = '<button onclick="klUpdate()">Update</button>'; }
  else if (_health && window.klIsCtl && klIsCtl() && (function () {
    // drop the "clock still running" note if this phone sees the clock stopped (old report)
    var hs = _health.filter(function (x) { return !/Clock still running/.test(x) || (run && sec > MT); });
    if (!hs.length) return false;
    msg = "⚠️ Moshkela fel match: " + esc(hs.slice(0, 2).join(" · "));
    if (run && sec > MT && $("eoc")) act = '<button onclick="$(\'eoc\').onclick()">End match</button>';
    return true;
  })()) {}
  else if (!navigator.onLine) msg = "📴 Mafeesh net — el ta8yeerat mt5azzena 3al mobile" + (OB.length ? " (" + OB.length + ")" : "");
  else if (OB.length && OB[0].at && now() - OB[0].at > 15000) msg = "⏳ " + OB.length + " ta8yeer lessa mat ba3atoush";
  else if (MID && _lastSync && Date.now() - _lastSync > 45000 && document.visibilityState === "visible") msg = (function (s) { return "📡 Akher ta7dees men " + (s < 60 ? s + " sanya" : Math.round(s / 60) + " d2i2a"); })(Math.round((Date.now() - _lastSync) / 1000));
  el.innerHTML = msg ? "<span>" + msg + "</span>" + act : "";
  el.className = msg ? "on" + (window._stale ? " st" : "") : "";
}
setInterval(klBar, 3000);
var _health = null;
function klHealth() {
  if (!MID || !/\/matches\//.test(DB)) return;
  fetch(FB + "/health/" + MID + ".json").then(function (r) { return r.ok ? r.json() : null; }).then(function (h) {
    _health = h && h.issues && h.issues.length ? h.issues : null;
    klBar();
  }).catch(function () {});
}
setInterval(klHealth, 60000);
setTimeout(klHealth, 5000);
window.addEventListener("online", klBar);
window.addEventListener("offline", klBar);
// keep in sync even if the live stream silently dies
setInterval(function () { if (MID && document.visibilityState === "visible" && Date.now() - _lastSync > 30000) pull(); }, 15000);

/* ---------- offline-ready for everyone: register the service worker on every visit ---------- */
try {
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    navigator.serviceWorker.register("sw.js").then(function (reg) {
      reg.update && reg.update();
    }).catch(function () {});
  }
} catch (e) {}

/* ---------- error monitoring: every crash on any phone is reported (max 5 per visit) ---------- */
(function () {
  var sent = 0, seen = {}, counted = 0;
  function rep(msg, where) {
    try {
      msg = String(msg || "").slice(0, 300);
      if (!msg || seen[msg] || sent >= 5 || !navigator.onLine) return;
      if (/Script error\.?$|ResizeObserver|Failed to fetch|NetworkError|Load failed/i.test(msg)) return;
      seen[msg] = 1; sent++;
      var e = { msg: msg, where: String(where || "").slice(0, 300), v: typeof VER !== "undefined" ? VER : "", dev: window.klDevName ? klDevName() : "", m: MID || "", at: { ".sv": "timestamp" } };
      fetch(FB + "/errs/" + Date.now() + Math.floor(Math.random() * 90 + 10) + ".json", { method: "PUT", body: JSON.stringify(e) }).catch(function () {});
      // public counter per version (no details): the auto-rollback watches it.
      // One mark per phone per version, under its sign-in; "o" = an organiser's
      // phone (the database checks it), "a" = anyone else. Only organiser
      // crashes can roll the site back on their own.
      if (!counted) {
        counted = 1;
        var cv = typeof VER !== "undefined" ? VER : "0";
        (window.authGet ? authGet() : Promise.resolve()).then(function () {
          var u = window.myUid && myUid();
          if (!u) return;
          var cu = FB + "/errc/" + cv + "/" + u + ".json";
          var org = (window.isAdmin && isAdmin()) || localStorage.getItem("kl_org") === "1";
          return fetch(cu, { method: "PUT", body: org ? '"o"' : '"a"' }).then(function (r) {
            if (!r.ok && org) return fetch(cu, { method: "PUT", body: '"a"' });
          });
        }).catch(function () {});
      }
    } catch (x) {}
  }
  window.addEventListener("error", function (ev) { rep(ev.message, (ev.filename || "").split("/").pop() + ":" + ev.lineno + ":" + ev.colno); });
  window.addEventListener("unhandledrejection", function (ev) { var r = ev.reason; rep(r && r.message ? r.message : r, r && r.stack ? String(r.stack).split("\n").slice(0, 2).join(" ") : "promise"); });
  window.klReport = rep;
})();

/* ---------- housekeeping (admin's phone, once a day): matches older than 90 days keep
   their result and log, but their backups, change log, versions and push
   subscriptions are deleted so the free database never fills up ---------- */
(function () {
  if (MID || !window.isAdmin) return;
  setTimeout(function () {
    if (!isAdmin()) return;
    try { if (Date.now() - (+localStorage.getItem("kl_clean") || 0) < 864e5) return; localStorage.setItem("kl_clean", String(Date.now())); } catch (e) { return; }
    fetch(FB + "/list.json").then(function (r) { return r.json(); }).then(function (L) {
      var old = Date.now() - 90 * 864e5;
      Object.keys(L || {}).forEach(function (id) {
        var m = L[id];
        if (!m || !m.at || m.at > old || m.clean || /^practice_/.test(id)) return;
        ["bk", "aud", "hx", "health"].forEach(function (k) { fetch(FB + "/" + k + "/" + id + ".json", { method: "DELETE" }).catch(function () {}); });
        ["hist", "subs", "upd"].forEach(function (k) { fetch(FB + "/matches/" + id + "/" + k + ".json", { method: "DELETE" }).catch(function () {}); });
        fetch(FB + "/list/" + id + ".json", { method: "PATCH", body: JSON.stringify({ arch: true, clean: 1 }) }).catch(function () {});
      });
    }).catch(function () {});
  }, 8000);
})();

/* ---------- database size (measured every night by GitHub), shown to the admin ---------- */
function klUsage(box) {
  fetch(FB + "/usage.json").then(function (r) { return r.ok ? r.json() : null; }).then(function (u) {
    if (!u || !box) return;
    var mb = u.bytes / 1048576, pct = Math.round(mb / 10.24);
    box.innerHTML = '<div class="kusage' + (pct >= 70 ? " bad" : "") + '"><b>Database: ' + mb.toFixed(1) + " MB of 1024 MB (" + pct + "%)</b><small>" + u.matches + " matches · measured " + new Date(u.at).toLocaleDateString() + (pct >= 70 ? " · getting full: delete old matches" : "") + "</small></div>";
  }).catch(function () {});
}

/* ---------- modern header: back · match name · live dot · one ⋯ menu ---------- */
document.body.classList.add("ui2");
(function () {
  if (!MID) return;
  var hd = document.querySelector(".mhd"), tb = document.querySelector(".topbar");
  if (!hd) return;
  document.body.classList.add("ui2");
  var sp = hd.querySelector("span");
  if (sp) sp.innerHTML = "<b>" + esc(SETUP.name || "Match") + "</b><small>" + esc((SETUP.by ? "by " + SETUP.by + " · " : "") + (SETUP.five ? "5-a-side" : SETUP.f || "")) + "</small>";
  var a = document.getElementById("toHome");
  if (a) a.innerHTML = '<span class="bk">‹</span>';
  var live = document.getElementById("live");
  setInterval(function () { hd.classList.toggle("lvon", !!(live && /\bon\b/.test(live.className))); }, 1000);
  var mb = document.createElement("button");
  mb.id = "kmenu";
  mb.className = "kmenu";
  mb.setAttribute("aria-label", "Menu");
  mb.innerHTML = "<i></i><i></i><i></i>";
  hd.appendChild(mb);
  var M = document.createElement("div");
  M.className = "ksheet";
  M.innerHTML = '<div class="ksb"><div class="ksg"></div><div id="ksl"></div></div>';
  document.body.appendChild(M);
  // the menu holds the real buttons, so everything keeps working as before
  var items = [["meb", "👤"], ["qrb", "🔗"], ["nb", "🔔"], ["trhelp", "❓"]];
  var list = M.querySelector("#ksl");
  // some buttons are added a moment later (tutorial, Who am I): keep adopting them
  var tries = 0, adopt = setInterval(function () { items.forEach(add); if (++tries > 40) clearInterval(adopt); }, 150);
  items.forEach(add);
  function add(it) {
    var b = document.getElementById(it[0]);
    if (!b || b.closest(".ksr")) return;
    var row = document.createElement("div");
    row.className = "ksr";
    row.innerHTML = '<span class="ksi">' + it[1] + "</span>";
    if (it[0] === "trhelp") b.textContent = "Tutorial";
    if (it[0] === "meb") b.textContent = "Who am I?";
    row.appendChild(b);
    list.appendChild(row);
  }
  if (tb) tb.classList.add("tbhide");
  mb.onclick = function () { M.classList.add("on"); };
  M.addEventListener("click", function (e) {
    if (e.target === M || e.target.closest(".ksr button")) setTimeout(function () { M.classList.remove("on"); }, 60);
  });
})();

/* ---------- clock ring: thin gold ring that fills as the match goes ---------- */
(function () {
  if (!MID) return;
  var t = document.querySelector(".card.clock .time");
  if (!t) return;
  var w = document.createElement("div");
  w.className = "kring";
  w.innerHTML = '<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54" class="kr0"/><circle cx="60" cy="60" r="54" class="kr1" pathLength="100"/></svg>';
  t.parentNode.insertBefore(w, t);
  w.appendChild(t);
  var c = w.querySelector(".kr1"), last = -1;
  setInterval(function () {
    var p = typeof sec === "number" && MT ? Math.max(0, Math.min(100, Math.round(sec / MT * 1000) / 10)) : 0;
    if (p === last) return;
    last = p;
    c.style.strokeDasharray = p + " 100";
    w.classList.toggle("run", !!window.run);
  }, 500);
})();

/* ---------- Replay: slide through the match minute by minute ---------- */
var _rpM = null;
function klReplay(box) {
  if (!box || !MID || !EV) return;
  if (!sec && !run && !EV.length) { box.className = ""; box.innerHTML = ""; return; }
  var end = Math.max(1, Math.min(MT / 60, sec >= MT ? MT / 60 : curMin()));
  if (_rpM == null || _rpM > end) _rpM = end;
  var ic = { g: "⚽", y: "🟨", r: "🟥", i: "✚", ib: "🩹", pk: "🎯" };
  function at(m) {
    var ev = EV.filter(function (e) { return e && +e.m <= m && ic[e.t]; });
    var g = function (t) { return ev.filter(function (e) { return e.t === "g" && e.k === t; }).length; };
    return { ev: ev, w: g("w"), b: g("b") };
  }
  function paint() {
    var s = at(_rpM), last = s.ev.slice(-3).reverse();
    box.querySelector(".rph").innerHTML = "<b>" + _rpM + "'</b><span>" + esc(tn("w")) + " <i>" + s.w + " – " + s.b + "</i> " + esc(tn("b")) + "</span>";
    box.querySelector(".rpe").innerHTML = last.length ? last.map(function (e) { return "<div><em>" + e.m + "'</em> " + ic[e.t] + " " + esc(e.p || "") + "</div>"; }).join("") : '<div class="mpe">Nothing happened yet.</div>';
    // marks on the track for every goal/card
    box.querySelector(".rpk").innerHTML = EV.filter(function (e) { return e && ic[e.t] && +e.m <= end; }).map(function (e) {
      return '<i class="' + e.t + '" style="left:' + ((+e.m - 0.5) / end * 100).toFixed(1) + '%"></i>';
    }).join("");
  }
  box.className = "card krp";
  box.innerHTML = '<div class="rpt">⏪ Replay</div><div class="rph"></div><div class="rpw"><div class="rpk"></div><input type="range" min="0" max="' + end + '" value="' + _rpM + '"></div><div class="rpe"></div><button class="rpl">See the lineup at this minute</button>';
  var r = box.querySelector("input");
  r.oninput = function () { _rpM = +r.value; paint(); try { navigator.vibrate && navigator.vibrate(4); } catch (e) {} };
  box.querySelector(".rpl").onclick = function () {
    var b = document.querySelector('.bnav button[data-v="m"]');
    if (b) b.click();
    var k = Math.min(LP, Math.floor(Math.max(0, _rpM - 1) / PM));
    var sb = document.querySelector('#strip button[data-i="' + k + '"]');
    if (sb) sb.click(); else { per = k; draw(); }
    setTimeout(function () { var p = document.getElementById("strip"); if (p) p.scrollIntoView({ block: "center", behavior: "smooth" }); }, 150);
  };
  paint();
}

/* ---------- someone else changed the match: tell the organiser ---------- */
(function () {
  if (!MID) return;
  var lastK = null;
  function look() {
    if (!(window.klIsCtl && klIsCtl()) || document.visibilityState !== "visible" || !AUD) return;
    fetch(AUD + ".json?orderBy=%22$key%22&limitToLast=5").then(function (r) { return r.ok ? r.json() : null; }).then(function (A) {
      if (!A) return;
      var ks = Object.keys(A).sort();
      if (lastK === null) { lastK = ks[ks.length - 1] || ""; return; }
      var me = klWho(), dev = window.klDevName ? klDevName() : "";
      ks.filter(function (k) { return k > lastK; }).forEach(function (k) {
        var e = A[k] || {};
        if (e.by === me && (!e.dev || e.dev === dev)) return;
        klToast("✏️ " + (e.by || "Someone") + (e.dev ? " (" + e.dev + ")" : "") + ": " + (e.w || "changed something"));
        try { navigator.vibrate && navigator.vibrate([60, 40, 60]); } catch (x) {}
      });
      if (ks.length) lastK = ks[ks.length - 1];
    }).catch(function () {});
  }
  setTimeout(look, 4000);
  setInterval(look, 12000);
  window._klLook = look;
})();
