/* ===== 1-core.js ===== */
// KoraLog core: clock, sync with Firebase, offline queue, pitch drawing, log
var MT = SETUP && SETUP.five ? 3600 : 5400,
  PS = ((SETUP && +SETUP.iv) || 10) * 60,
  NPd = Math.round(MT / PS),
  LP = NPd - 1,
  MSUB = (SETUP && +SETUP.ms) || 0,
  PM = PS / 60;
var LK = LEG ? "rot1" : "mr_" + (MID || "none");

var OFF = 0;
function now() {
  return Date.now() + OFF;
}

var XY = {
  LW: [16, 14],
  ST: [50, 14],
  RW: [84, 14],
  LCM: [24, 40],
  CM: [50, 40],
  RCM: [76, 40],
  LB: [14, 66],
  LCB: [37, 66],
  RCB: [63, 66],
  RB: [86, 66],
  GK: [50, 88],
};
var GRPS = { ATT: "A", MID: "M", DEF: "D" };
function isGrp(q) {
  return !!GRPS[q];
}
function posGroups(list) {
  return ["ATT", "MID", "DEF"].filter(function (g) {
    return list.filter(function (q) {
      return lineOf(q) === GRPS[g];
    }).length > 1;
  });
}
function posLabel(q) {
  return q === "ANY" ? "Any position" : q === "ATT" ? "Any attacker" : q === "MID" ? "Any midfielder" : q === "DEF" ? "Any defender" : q;
}
var POS = ["LW", "ST", "RW", "LCM", "CM", "RCM", "LB", "LCB", "RCB", "RB"];
var D0 = {
  w: {
    gk: "Ali",
    dot: "#fff",
    LW: [
      "Adam",
      "Amr",
      "Amr",
      "Adam",
      "Adam",
      "Adam",
      "Bature",
      "Bature",
      "Amr",
    ],
    ST: [
      "Farouk",
      "Farouk",
      "Iannis",
      "Iannis",
      "Iannis",
      "Mo",
      "Mo",
      "Mo",
      "Farouk",
    ],
    RW: ["Abdo", "Abdo", "Abdo", "Abdo", "Amr", "Amr", "Amr", "Amr", "Oti"],
    LCM: [
      "Saeed",
      "Saeed",
      "Saeed",
      "Farouk",
      "Farouk",
      "Farouk",
      "Farouk",
      "Saeed",
      "Saeed",
    ],
    CM: ["Mo", "Mo", "Adam", "Mo", "Mo", "Oti", "Oti", "Yamen", "Yamen"],
    RCM: [
      "Aly",
      "Iannis",
      "Aly",
      "Aly",
      "Saeed",
      "Saeed",
      "Iannis",
      "Iannis",
      "Iannis",
    ],
    LB: [
      "Ibrahim",
      "Ibrahim",
      "Ibrahim",
      "Ibrahim",
      "Ibrahim",
      "Aly",
      "Aly",
      "Aly",
      "Aly",
    ],
    LCB: [
      "Bature",
      "Bature",
      "Bature",
      "Bature",
      "Bature",
      "Ibrahim",
      "Ibrahim",
      "Ibrahim",
      "Bature",
    ],
    RCB: [
      "Yamen",
      "Yamen",
      "Yamen",
      "Yamen",
      "Yamen",
      "Yamen",
      "Adam",
      "Adam",
      "Adam",
    ],
    RB: ["Oti", "Oti", "Oti", "Oti", "Oti", "Abdo", "Abdo", "Abdo", "Abdo"],
    all: [
      "Oti",
      "Yamen",
      "Bature",
      "Ibrahim",
      "Aly",
      "Mo",
      "Saeed",
      "Abdo",
      "Farouk",
      "Adam",
      "Iannis",
      "Amr",
    ],
  },
  b: {
    gk: "GK",
    dot: "#25282a",
    LW: [
      "Abdelrahman",
      "Abdelrahman",
      "Abdelrahman",
      "Nasr",
      "Abdelrahman",
      "Mohamed-S",
      "Mohamed-S",
      "Mohamed-S",
      "Nasr",
    ],
    ST: [
      "Marwan",
      "Adham",
      "Adham",
      "Abdelrahman",
      "Marwan",
      "Abdelrahman",
      "Abdelrahman",
      "Abdelrahman",
      "Adham",
    ],
    RW: [
      "Aly",
      "Aly",
      "Ahmed",
      "Ahmed",
      "Adham",
      "Adham",
      "Adham",
      "Adham",
      "Mohamed",
    ],
    LCM: [
      "Ahmed",
      "Mohamed-S",
      "Mohamed-S",
      "Mohamed-S",
      "Mohamed-S",
      "Ahmed",
      "Ahmed",
      "Ahmed",
      "Ahmed",
    ],
    CM: [
      "Mohamed",
      "Mohamed",
      "Mohamed",
      "Aly",
      "Aly",
      "Aly",
      "Mohamed",
      "Omar",
      "Omar",
    ],
    RCM: [
      "Nasr",
      "Nasr",
      "Marwan",
      "Marwan",
      "Nasr",
      "Nasr",
      "Nasr",
      "Marwan",
      "Marwan",
    ],
    LB: [
      "Elholandy",
      "Elholandy",
      "Elholandy",
      "Elholandy",
      "Elholandy",
      "Doula",
      "Doula",
      "Doula",
      "Doula",
    ],
    LCB: [
      "Omar",
      "Omar",
      "Omar",
      "Omar",
      "Omar",
      "Omar",
      "Elholandy",
      "Elholandy",
      "Elholandy",
    ],
    RCB: [
      "Doula",
      "Doula",
      "Doula",
      "Doula",
      "Mohamed",
      "Mohamed",
      "Marwan",
      "Aly",
      "Aly",
    ],
    RB: [
      "Refay",
      "Refay",
      "Refay",
      "Refay",
      "Refay",
      "Refay",
      "Refay",
      "Refay",
      "Refay",
    ],
    all: [
      "Abdelrahman",
      "Marwan",
      "Aly",
      "Ahmed",
      "Mohamed",
      "Nasr",
      "Elholandy",
      "Omar",
      "Doula",
      "Refay",
      "Adham",
      "Mohamed-S",
    ],
  },
};
var D = D0;
if (LEG && SETUP && SETUP.lplan) D = SETUP.lplan;
if (SETUP && !LEG) {
  POS = SETUP.pos;
  XY = SETUP.xy;
  D = SETUP.plan;
}
var FIVE = !!(SETUP && SETUP.five);
if (FIVE) {
  document.body.classList.add("five");
  [].forEach.call(document.querySelectorAll(".htm"), function (e) {
    e.textContent = "30:00";
  });
  [].forEach.call(document.querySelectorAll(".ftm"), function (e) {
    e.textContent = "60:00";
  });
}
function L5(q) {
  return FIVE && q !== "GK" ? "" : q;
}
function PL5(q) {
  return FIVE && q !== "GK" ? "On pitch" : q;
}
function MBX() {
  return POS.filter(function (q) {
    return q !== "GK";
  }).length >= 10
    ? Math.floor((NPd * PM - 70) / PM)
    : null;
}
var CONF = 0;
try {
  CONF = JSON.parse(localStorage.getItem(LK) || "{}").conf || 0;
} catch (e) {}
var team = "w",
  per = 0,
  sec = 0,
  run = false,
  tm = null,
  base = 0,
  t0 = 0,
  ac = null,
  wl = null,
  lastP = 0,
  warned = -1;
// push = true only when the person pressed a clock button (start/pause/reset/
// half time/end/set time). Anything automatic (opening the app, a team tab,
// the period check) only saves on this phone: an old phone must never send
// its old clock to everyone.
function save(push) {
  try {
    localStorage.setItem(
      LK,
      JSON.stringify({ base: base, t0: t0, run: run, team: team, conf: CONF }),
    );
  } catch (e) {}
  if (!push) return;
  if (window.klIsCtl && !klIsCtl()) return;
  if (window.rput) rput("clock", { base: base, t0: t0, run: run });
  if (MID && navigator.onLine)
    try {
      fetch(FB + "/list/" + MID + ".json", {
        method: "PATCH",
        body: JSON.stringify({
          run: !!run,
          t0: t0 || 0,
          base: base || 0,
          mt: MT,
          pt: run ? 0 : Date.now(), // when the clock was paused (half-time reminder)
        }),
      }).catch(function () {});
    } catch (e) {}
}
function mkac() {
  try {
    if (!ac) {
      var A = window.AudioContext || window.webkitAudioContext;
      if (A) ac = new A();
    }
    ac && ac.resume();
  } catch (e) {}
}
document.addEventListener("pointerdown", mkac);
function soft() {
  try {
    if (!ac) return;
    var t = ac.currentTime,
      g = ac.createGain(),
      v = ac.createOscillator();
    v.type = "sine";
    v.frequency.value = 880;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.3, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
    v.connect(g);
    g.connect(ac.destination);
    v.start(t);
    v.stop(t + 0.4);
  } catch (e) {}
  try {
    navigator.vibrate && navigator.vibrate(150);
  } catch (e) {}
}
function whistle(C, t, pat) {
  var out = C.createDynamicsCompressor();
  out.threshold.value = -30;
  out.ratio.value = 20;
  out.attack.value = 0.001;
  out.release.value = 0.05;
  var mg = C.createGain();
  mg.gain.value = 4;
  var ws = C.createWaveShaper(),
    cv = new Float32Array(1024);
  for (var ci = 0; ci < 1024; ci++) {
    var xx = ci / 511.5 - 1;
    cv[ci] = (Math.tanh(xx * 2.2) / Math.tanh(2.2)) * 0.98;
  }
  ws.curve = cv;
  out.connect(mg);
  mg.connect(ws);
  ws.connect(C.destination);
  (
    pat || [
      [0, 0.22],
      [0.34, 0.22],
      [0.68, 1.0],
    ]
  ).forEach(function (b) {
    var s0 = t + b[0],
      d = b[1],
      g = C.createGain(),
      o = C.createOscillator(),
      o2 = C.createOscillator(),
      g2 = C.createGain(),
      lf = C.createOscillator(),
      lg = C.createGain(),
      la = C.createGain();
    o.type = "sawtooth";
    o.frequency.value = 2900;
    o2.type = "sine";
    o2.frequency.value = 5800;
    g2.gain.value = 0.25;
    lf.type = "sine";
    lf.frequency.value = 38;
    lg.gain.value = 160;
    lf.connect(lg);
    lg.connect(o.frequency);
    lg.connect(o2.frequency);
    var bp = C.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 3000;
    bp.Q.value = 2.5;
    var am = C.createGain();
    am.gain.value = 0.75;
    la.gain.value = 0.25;
    lf.connect(la);
    la.connect(am.gain);
    o.connect(bp);
    o2.connect(g2);
    g2.connect(bp);
    bp.connect(am);
    am.connect(g);
    g.connect(out);
    g.gain.setValueAtTime(0.0001, s0);
    g.gain.exponentialRampToValueAtTime(1, s0 + 0.015);
    g.gain.setValueAtTime(1, s0 + d - 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, s0 + d);
    [o, o2, lf].forEach(function (x) {
      x.start(s0);
      x.stop(s0 + d + 0.02);
    });
  });
}
function beep() {
  try {
    if (!ac) return;
    ac.resume && ac.resume();
    whistle(ac, ac.currentTime + 0.02);
  } catch (e) {}
}
function lock() {
  try {
    if (run && navigator.wakeLock && document.visibilityState === "visible")
      navigator.wakeLock
        .request("screen")
        .then(function (l) {
          wl = l;
        })
        .catch(function () {});
  } catch (e) {}
}
function unlock() {
  try {
    wl && wl.release();
    wl = null;
  } catch (e) {}
}
document.addEventListener("visibilitychange", function () {
  if (document.visibilityState === "visible") {
    if (run) {
      tick();
      lock();
    }
  }
});
function $(i) {
  return document.getElementById(i);
}
function chg(d, k) {
  var r = [];
  if (k < 1) return r;
  var was = {},
    now = {};
  POS.forEach(function (p) {
    was[d[p][k - 1]] = p;
    now[d[p][k]] = p;
  });
  var outs = Object.keys(was).filter(function (n) {
      return !(n in now);
    }),
    ins = Object.keys(now).filter(function (n) {
      return !(n in was);
    });
  ins.forEach(function (n) {
    var j = outs.findIndex(function (o) {
      return was[o] === now[n];
    });
    if (j < 0) j = 0;
    var o = outs.splice(j, 1)[0];
    r.push([o, n, now[n], "s"]);
  });
  Object.keys(now).forEach(function (n) {
    if (n in was && was[n] !== now[n])
      r.push([
        n,
        FIVE
          ? now[n] === "GK"
            ? "Goes in goal"
            : "Comes out of goal"
          : was[n] + " → " + now[n],
        now[n],
        "m",
      ]);
  });
  return r;
}
function rowH(c, lab) {
  if (c[3] === "m")
    return (
      '<div class="row mv"><div>' +
      (lab ? "<small>In-pitch change</small>" : "") +
      esc(c[0]) +
      "</div><div>" +
      (lab ? "<small>Moves</small>" : "") +
      '<span dir="ltr">' +
      esc(c[1]) +
      '</span></div><div class="pos">' +
      L5(c[2]) +
      "</div></div>"
    );
  return (
    '<div class="row"><div class="o">' +
    (lab ? "<small>Out</small>" : "") +
    esc(c[0]) +
    '</div><div class="i">' +
    (lab ? "<small>In</small>" : "") +
    esc(c[1]) +
    '</div><div class="pos">' +
    L5(c[2]) +
    "</div></div>"
  );
}
function srow(c) {
  if (c[3] === "m")
    return (
      '<div class="sr mv2"><span class="pb">' +
      L5(c[2]) +
      '</span><span class="sn">' +
      esc(c[0]) +
      '</span><span class="sv">' +
      esc(c[1]) +
      "</span></div>"
    );
  return (
    '<div class="sr"><span class="pb">' +
    L5(c[2]) +
    '</span><span class="so"><i>▼</i>' +
    esc(c[0]) +
    '</span><span class="si"><i>▲</i>' +
    esc(c[1]) +
    "</span></div>"
  );
}
function tl(i) {
  return i * PM;
}
function pad(n) {
  return (n < 10 ? "0" : "") + n;
}
function fmt(s) {
  return pad(Math.floor(s / 60)) + ":" + pad(s % 60);
}
function analysis() {
  var d = D[team],
    cur = sec > 0 && sec < MT ? Math.min(LP, Math.floor(sec / PS)) : -1,
    LC = { A: "#e8b64a", M: "#3fb68b", D: "#4a8fe0", G: "#b07cf0" };
  var h =
    '<div class="lgd"><span><i style="background:' +
    LC.A +
    '"></i>Attack</span><span><i style="background:' +
    LC.M +
    '"></i>Midfield</span><span><i style="background:' +
    LC.D +
    '"></i>Defense</span><span><i class="bn"></i>Bench</span></div>';
  d.all
    .map(function (n) {
      var on = [];
      for (var k = 0; k < NPd; k++) {
        var p = null;
        POS.forEach(function (q) {
          if (d[q][k] === n) p = FIVE && q !== "GK" ? "On" : q;
        });
        on.push(p);
      }
      return { n: n, on: on };
    })
    .sort(function (a, b) {
      return b.on.filter(Boolean).length - a.on.filter(Boolean).length;
    })
    .forEach(function (p) {
      var me = teamPlayers(team).filter(function (x) { return x.n === p.n; })[0];
      if (me && me.from > LP && !p.on.some(Boolean)) {
        h += '<div class="pcd pnh"><div class="pch"><b>' + esc(p.n) + '</b><span class="pnt">Not here yet</span></div>' +
          '<div class="pnx">When he arrives: <b>+ → Who\'s here → Arrived</b>. He joins at the next substitution.</div></div>';
        return;
      }
      var pos = [],
        pm = {},
        off = [],
        inj = {},
        injL = [];
      // minutes he was out injured: shown red with a cross, not as normal bench
      (EV || []).forEach(function (e) {
        if (!e || e.k !== team || e.p !== p.n) return;
        if (e.t === "i") {
          var a0 = Math.floor((+e.m || 0) / PM), b0 = e.lt && e.j != null ? Math.ceil(e.j / PM) : NPd;
          injL.push([a0, b0]);
        } else if (e.t === "ib" && injL.length && e.j != null) injL[injL.length - 1][1] = Math.ceil(e.j / PM);
      });
      injL.forEach(function (r) { for (var k = r[0]; k < Math.min(r[1], NPd); k++) if (!p.on[k]) inj[k] = 1; });
      var injT = injL.filter(function (r) { return r[1] > r[0]; }).map(function (r) { return tl(r[0]) + "–" + (r[1] >= NPd ? "end" : tl(Math.min(r[1], NPd))); });
      p.on.forEach(function (q, k) {
        if (inj[k]) return;
        if (q && pos.indexOf(q) < 0) pos.push(q);
        if (q) pm[q] = (pm[q] || 0) + PM;
        else if (k > 0 && !p.on[k - 1] && !inj[k - 1] && off.length)
          off[off.length - 1] =
            off[off.length - 1].split("–")[0] + "–" + tl(k + 1);
        else off.push(tl(k) + "–" + tl(k + 1));
      });
      var strip = p.on
        .map(function (q, k) {
          return (
            '<span class="sg' +
            (q ? "" : inj[k] ? " bn inj" : " bn") +
            (k === cur ? " now" : "") +
            '"' +
            (q ? ' style="background:' + LC[lineOf(q)] + '"' : "") +
            ">" +
            (q || (inj[k] ? "✚" : "")) +
            "</span>"
          );
        })
        .join("");
      h +=
        '<div class="pcd"><div class="pch"><b>' +
        esc(p.n) +
        '</b><span class="pmin">' +
        p.on.filter(Boolean).length * PM +
        "'</span></div>" +
        '<div class="strip">' +
        strip +
        '</div><div class="scl"><span>0</span><span>' +
        MT / 120 +
        "</span><span>" +
        MT / 60 +
        "</span></div>" +
        '<div class="pcf">' +
        pos
          .sort(function (a, b) {
            return pm[b] - pm[a];
          })
          .map(function (q) {
            return (
              '<span class="chp"><i style="background:' +
              LC[lineOf(q)] +
              '"></i>' +
              q +
              " <b>" +
              pm[q] +
              "'</b></span>"
            );
          })
          .join("") +
        (off.length
          ? '<span class="chp off">Bench ' + off.join(", ") + "</span>"
          : "") +
        (injT.length ? '<span class="chp offi">✚ Injured ' + injT.join(", ") + "</span>" : "") +
        "</div></div>";
    });
  $("anT").textContent =
    "Player summary — " + (team === "w" ? "White" : "Black");
  $("an").innerHTML = h;
}
function draw() {
  var d = D[team];
  $("tw").className = team === "w" ? "on" : "";
  $("tb").className = team === "b" ? "on" : "";
  var s = "";
  for (var i = 0; i < NPd; i++) {
    s +=
      '<button class="' +
      (i === per ? "on" : "") +
      '" data-i="' +
      i +
      '">' +
      tl(i) +
      "</button>";
  }
  $("strip").innerHTML = s;
  var cs = chg(d, per);
  $("ttl").textContent =
    per === 0
      ? "Starting lineup (0 - " + PM + ")"
      : "Substitutions at minute " + tl(per);
  var h = "";
  cs.forEach(function (c) {
    h += rowH(c, 1);
  });
  if (!cs.length)
    h = '<div style="color:var(--mute)">No changes, everyone stays.</div>';
  $("chg").innerHTML = h;
  var f = "",
    on = [];
  var TNM = teamNames(team);
  var RGK = POS.indexOf("GK") >= 0,
    LPm = window._lpm,
    anim =
      LPm && LPm.t === team && LPm.k !== per && Math.abs(LPm.k - per) === 1,
    nowM = {},
    ghosts = "";
  (RGK ? POS : POS.concat(["GK"])).forEach(function (p) {
    var nm =
      p === "GK" && !RGK ? (d.gk === "GK" ? "Goalkeeper" : d.gk) : d[p][per];
    nowM[p] = nm;
    var mv = anim && LPm.m[p] && LPm.m[p] !== nm;
    if (mv)
      ghosts +=
        '<div class="p ghost" style="left:' +
        XY[p][0] +
        "%;top:" +
        XY[p][1] +
        '%"><div class="dot" style="background:' +
        (p === "GK" ? "#f2b01e" : d.dot) +
        '"></div><span class="nm">' +
        esc(LPm.m[p]) +
        "</span></div>";
    var ch = cs.some(function (c) {
      return c[2] === p;
    });
    if (p !== "GK" || RGK) on.push(nm);
    f +=
      '<div class="p' +
      (ch ? " chg" : "") +
      (mv ? " enter" : "") +
      '" style="left:' +
      XY[p][0] +
      "%;top:" +
      XY[p][1] +
      '%"><div class="dot" style="background:' +
      (p === "GK" ? "#f2b01e" : d.dot) +
      ";color:" +
      (p === "GK" || d.dot === "#fff" ? "#111" : "#fff") +
      '">' +
      (function (x) { return x.length > 2 ? '<span class="i3">' + esc(x) + "</span>" : esc(x); })(((TNM[nm] || {}).i) || String(nm || "").replace(/[^\p{L}\p{N}]/gu, "").slice(0, 2).toUpperCase()) +
      '</div><span class="nm' +
      (ch ? " c" : "") +
      (window.inBin &&
      (inBin(team, p === "GK" ? "__gk" : nm) || isWait(team, nm))
        ? " off"
        : "") +
      '" title="' + esc(nm) + '">' +
      esc(((TNM[nm] || {}).s) || nm) +
      tags(team, p === "GK" ? "__gk" : nm) +
      '</span><div class="ps">' +
      L5(p) +
      "</div></div>";
  });
  $("pl").innerHTML = ghosts + f;
  window._lpm = { t: team, k: per, m: nowM };
  $("bn").innerHTML =
    "<b>Bench:</b> " +
    d.all
      .filter(function (x) {
        return on.indexOf(x) < 0;
      })
      .map(esc)
      .join(", ");
  var a = '<div class="tl2">',
    cur = CONF;
  for (var k = 1; k < NPd; k++) {
    var x = chg(d, k),
      st = k <= cur ? "done" : k === cur + 1 ? "nxt" : "";
    a +=
      '<div class="tb2 ' +
      st +
      '"><div class="tmk"><b>' +
      tl(k) +
      '\'</b></div><div class="tbody"><div class="tlab">' +
      (st === "done" ? "Done" : st === "nxt" ? "Next" : "Minute " + tl(k)) +
      "</div>" +
      x.map(srow).join("") +
      "</div></div>";
  }
  a += "</div>";
  window._drew = 1;
  $("all").innerHTML = a;
  analysis();
  if (window.drawEv) drawEv();
}
function tick() {
  sec = Math.floor((base + (run ? now() - t0 : 0)) / 1000);
  var np = Math.min(LP, Math.floor(sec / PS));
  if (run && sec % PS >= PS - 60 && np < LP && warned !== np) {
    warned = np;
    soft();
  }
  var tg = Math.min(np, CONF);
  if (np > CONF && window._due !== np) {
    window._due = np;
    beep();
    try {
      navigator.vibrate && navigator.vibrate([300, 150, 300]);
    } catch (e) {}
  }
  if (tg !== lastP) {
    lastP = tg;
    per = tg;
    draw();
  }
  if (window.dueChk) dueChk();
  upd();
}
function upd() {
  var sm = document.getElementById("sotm");
  if (sm) sm.textContent = fmt(Math.min(sec, MT));
  if (window.sinbin) sinbin();
  $("time").textContent = sec > MT ? (run ? fmt(MT) + " +" + Math.floor((sec - MT) / 60) : fmt(MT)) : fmt(sec);
  if (run && sec >= MT + 20 * 60 && $("eoc")) $("eoc").onclick();
  try {
    var pf = sec >= MT ? 1 : (sec % PS) / PS,
      lft = PS - (sec % PS),
      pb = $("pbi");
    pb.style.width = pf * 100 + "%";
    pb.className = run && lft <= 60 && sec < PS * LP ? "hot" : "";
    document.body.classList.toggle("running", !!run);
  } catch (e) {}
  if (run && sec < MT) {
    var l = PS * (Math.floor(sec / PS) + 1) - sec;
    $("next").textContent =
      sec >= PS * LP
        ? "No more substitutions, play to the end"
        : "Next substitution in " + fmt(l);
  } else if (sec >= MT)
    $("next").textContent = run
      ? "Full time — tap End match"
      : "Full time · " + score("w") + " - " + score("b") + pkTxt();
  else
    $("next").textContent =
      !FIVE && sec === MT / 2
        ? "Half-time · " +
          score("w") +
          " - " +
          score("b") +
          " — tap Start 2nd half"
        : sec
          ? "Paused"
          : "Press Start when the match kicks off";
}
$("go").onclick = function () {
  if (!run && sec >= MT) return;
  if (run) {
    base += now() - t0;
    run = false;
    clearInterval(tm);
    unlock();
    $("go").textContent = "Resume";
    save(true);
  } else {
    try {
      if (!ac) {
        var A = window.AudioContext || window.webkitAudioContext;
        if (A) ac = new A();
      }
      ac && ac.resume();
    } catch (e) {}
    t0 = now();
    run = true;
    tm = setInterval(tick, 250);
    lock();
    $("go").textContent = "Pause";
    save(true);
    if (window.rput)
      rput("clock", { base: base, t0: { ".sv": "timestamp" }, run: true });
  }
  upd();
};
$("rs").onclick = function () {
  $("cf").style.display = "flex";
};
$("cno").onclick = function () {
  $("cf").style.display = "none";
};
$("cyes").onclick = function () {
  $("cf").style.display = "none";
  window._endNo = 0;
  window._endW = 0;
  window._htNo = 0;
  window._htW = 0;
  run = false;
  clearInterval(tm);
  unlock();
  sec = 0;
  base = 0;
  per = 0;
  lastP = 0;
  warned = -1;
  EV = [];
  sev();
  CONF = 0;
  window._due = 0;
  if (window.rput) rput("conf", 0);
  // the clock on the server must go back to zero too, or the next sync brings the old time back
  if (window.rput) rput("clock", { base: 0, t0: 0, run: false });
  if (window.dueChk) dueChk();
  $("go").textContent = "Start";
  save(true);
  draw();
  upd();
};
$("tw").onclick = function () {
  if (team !== "w") flipP(-1);
  team = "w";
  save();
  draw();
};
$("tb").onclick = function () {
  if (team !== "b") flipP(1);
  team = "b";
  save();
  draw();
};
$("strip").onclick = function (e) {
  var b = e.target.closest("button");
  if (b) {
    per = +b.dataset.i;
    draw();
  }
};
try {
  var S = JSON.parse(localStorage.getItem(LK) || "null");
  if (S) {
    team = S.team || "w";
    base = S.base || 0;
    if (S.run) {
      t0 = S.t0;
      run = true;
      sec = Math.floor((base + now() - t0) / 1000);
      tm = setInterval(tick, 250);
      lock();
      $("go").textContent = "Pause";
    } else {
      sec = Math.floor(base / 1000);
      if (sec)
        $("go").textContent =
          sec >= MT
            ? "Match ended"
            : !FIVE && sec === MT / 2
              ? "Start 2nd half"
              : "Resume";
    }
    lastP = per = Math.min(CONF, Math.min(LP, Math.floor(sec / PS)));
    window._due = Math.min(LP, Math.floor(sec / PS));
    warned = sec % PS >= PS - 60 ? lastP : -1;
  }
} catch (e) {}
(function () {
  var g = $("go");
  function f() {
    g.dataset.s = g.textContent;
  }
  new MutationObserver(f).observe(g, { childList: true });
  f();
})();
$("tabs").onclick = function (e) {
  var b = e.target.closest("button");
  if (!b) return;
  var t = b.dataset.t;
  if (b.classList.contains("on") && t) t = "";
  [].forEach.call(this.children, function (x) {
    x.classList.toggle("on", x.dataset.t === t && !!t);
  });
  $("pa").hidden = t !== "pa";
  $("pb").hidden = t !== "pb";
  $("pc").hidden = t !== "pc";
};

var EV = [];
try {
  EV = JSON.parse(localStorage.getItem(LK + "ev") || "[]");
} catch (e) {}

var SB = 120,
  sbDone = {};
function sinbin() {
  var h = "",
    WT = { w: binWait("w"), b: binWait("b") };
  EV.forEach(function (e, i) {
    if (e.t !== "r" || e.s == null) return;
    var left = SB - (sec - e.s);
    var wt = (WT[e.k] || []).filter(function (w) {
      return w.x === e.p;
    })[0];
    if (wt && left > 0)
      h +=
        '<div class="sbx"><span class="ic rc"></span><b>' +
        esc(nm(e.k, e.p)) +
        "</b> (" +
        tn(e.k) +
        ") red card — <b>" +
        esc(wt.y) +
        '</b> comes on in <b class="cd">' +
        fmt(left) +
        "</b></div>";
    else if (wt && left > -30) {
      h +=
        '<div class="sbx ok"><b>' +
        esc(wt.y) +
        "</b> (" +
        tn(e.k) +
        ") can come on now · " +
        esc(nm(e.k, e.p)) +
        " to the bench</div>";
      if (!sbDone[i] && run) {
        sbDone[i] = 1;
        soft();
        setTimeout(soft, 400);
      }
    } else if (left > 0)
      h +=
        '<div class="sbx"><span class="ic rc"></span><b>' +
        esc(nm(e.k, e.p)) +
        "</b> (" +
        tn(e.k) +
        ') off — back in <b class="cd">' +
        fmt(left) +
        "</b></div>";
    else if (left > -30) {
      h +=
        '<div class="sbx ok"><b>' +
        esc(nm(e.k, e.p)) +
        "</b> (" +
        tn(e.k) +
        ") can come back now</div>";
      if (!sbDone[i] && run) {
        sbDone[i] = 1;
        soft();
        setTimeout(soft, 400);
      }
    }
  });
  var el = $("redw");
  if (el && el.innerHTML !== h) {
    el.innerHTML = h;
    if (el.parentNode && el.parentNode.classList)
      el.parentNode.classList.toggle("empty", !h);
  }
  var ak =
    EV.filter(function (e) {
      return e.t === "r" && e.s != null && sec >= e.s && sec - e.s < SB;
    }).length +
    ":" +
    CONF;
  if (ak !== window._ak) {
    window._ak = ak;
    if (window._drew) draw();
  }
}
function binWait(tk) {
  var r = [],
    k = Math.min(CONF, LP, Math.floor(sec / PS));
  if (k < 1 || !D[tk]) return r;
  var cs = chg(D[tk], k);
  EV.forEach(function (e) {
    if (e.t !== "r" || e.k !== tk || e.s == null || sec < e.s) return;
    var left = SB - (sec - e.s);
    if (left <= -30) return;
    cs.forEach(function (c) {
      if (c[3] === "s" && c[0] === e.p) r.push({ x: e.p, y: c[1], left: left });
    });
  });
  return r;
}
function isWait(tk, n) {
  return binWait(tk).some(function (w) {
    return w.y === n && w.left > 0;
  });
}
function inBin(k, n) {
  return EV.some(function (e) {
    return (
      e.t === "r" &&
      e.k === k &&
      e.p === n &&
      e.s != null &&
      sec - e.s < SB &&
      sec >= e.s
    );
  });
}
function newId() {
  return now().toString(36) + Math.random().toString(36).slice(2, 7);
}
function addEv(e) {
  e.id = newId();
  e.ts = now();
  EV.push(e);
  sev([e.id]);
}
function evObj() {
  var o = {};
  EV.forEach(function (e) {
    o[e.id] = e;
  });
  return o;
}
function sev(ids, delId) {
  EV.forEach(function (e, i) {
    if (!e.id) e.id = String(i);
  });
  try {
    localStorage.setItem(LK + "ev", JSON.stringify(EV));
  } catch (e) {}
  if (window.rput) {
    if (!ids) rput("ev", EV.length ? evObj() : null);
    else {
      ids.forEach(function (id) {
        var e = EV.filter(function (x) {
          return x.id === id;
        })[0];
        if (e) rput("ev/" + id, e);
      });
      if (delId) rput("ev/" + delId, null);
    }
  }
  if (MID)
    try {
      fetch(FB + "/list/" + MID + ".json", {
        method: "PATCH",
        body: JSON.stringify({ sw: score("w"), sk: score("b") }),
      }).catch(function () {});
    } catch (e) {}
}
function esc(x) {
  return String(x).replace(/[&<>"']/g, function (c) {
    return "&#" + c.charCodeAt(0) + ";";
  });
}
function tags(tk, n) {
  var h = "";
  EV.forEach(function (e) {
    if (e.k !== tk) return;
    if (e.t === "g" && e.p === n) h += '<span class="ic ball"></span>';
    if ((e.t === "y" || e.t === "r") && e.p === n)
      h += '<span class="ic ' + (e.t === "y" ? "yc" : "rc") + '"></span>';
  });
  return h ? '<span class="tags">' + h + "</span>" : "";
}
function onField(tk, k) {
  var d = D[tk];
  return POS.map(function (p) {
    return { n: d[p][k], p: p };
  });
}
function curMin() {
  return Math.min(MT / 60, Math.floor(sec / 60) + 1);
}
var SH = { t: "g", k: "w", step: 0, p: null };
function openSh(t) {
  SH = { t: t, k: team, step: 0, p: null };
  $("sh").style.display = "flex";
  rsh();
}
function closeSh() {
  $("sh").style.display = "none";
}
function rsh() {
  var T = SH.card ? "Card" : { g: "Goal", y: "Yellow card", r: "Red card" }[SH.t];
  $("shT").textContent = SH.step
    ? "Assist for " + SH.p
    : T + " — minute " + curMin();
  [].forEach.call($("shTeam").children, function (b) {
    b.className = b.dataset.k === SH.k ? "on" : "";
  });
  $("shTeam").style.display = SH.step ? "none" : "flex";
  var k = Math.min(LP, Math.floor(sec / PS)),
    on = onField(SH.k, k),
    d = D[SH.k],
    h = "";
  if (SH.step) {
    h = '<button class="no" data-n="">No assist</button>';
    on.forEach(function (x) {
      if (x.n !== SH.p)
        h +=
          '<button data-n="' +
          esc(x.n) +
          '">' +
          esc(x.n) +
          "<small>" +
          PL5(x.p) +
          "</small></button>";
    });
  } else {
    h =
      (SH.card
        ? '<div class="ctg"><button data-ct="y" class="' + (SH.t === "y" ? "on" : "") + '"><span class="ic yc"></span>Yellow</button><button data-ct="r" class="' + (SH.t === "r" ? "on" : "") + '"><span class="ic rc"></span>Red</button></div>'
        : "") + "<h3>On the pitch</h3>";
    on.forEach(function (x) {
      h +=
        '<button data-n="' +
        esc(x.n) +
        '">' +
        esc(x.n) +
        "<small>" +
        PL5(x.p) +
        "</small></button>";
    });
    if (SH.t !== "g") {
      if (POS.indexOf("GK") < 0)
        h +=
          '<button data-n="__gk">' +
          esc(d.gk === "GK" ? "Goalkeeper" : d.gk) +
          "<small>GK</small></button>";
      h += "<h3>Bench</h3>";
      d.all
        .filter(function (n) {
          return !on.some(function (x) {
            return x.n === n;
          });
        })
        .forEach(function (n) {
          h +=
            '<button data-n="' +
            esc(n) +
            '">' +
            esc(n) +
            "<small>Bench</small></button>";
        });
    }
  }
  $("shL").innerHTML = h;
}

// names like "Youssef elsayed", "Youssef emam", "youssef karim" -> "Youssef El", "Youssef Em", "Youssef K"
function nameMap(list) {
  var L = (list || []).filter(Boolean), out = {};
  // "New youssef karim" is how people mark a second Youssef: skip that first word
  var w = function (n) {
    var a = String(n).trim().split(/\s+/);
    if (a.length > 1 && /^new$/i.test(a[0])) a = a.slice(1).concat(["(new)"]);
    // "El Sayed" / "Al Ahly": "El" alone says nothing, use the word after it
    if (a.length > 1 && /^(el|al|abo|abu)$/i.test(a[0])) a = [a[0] + " " + a[1]].concat(a.slice(2));
    return a;
  };
  L.forEach(function (n) {
    var a = w(n), f = a[0] || n, fl = f.toLowerCase();
    var same = L.filter(function (m) { return m !== n && (w(m)[0] || "").toLowerCase() === fl; });
    var cap = function (x) { return x ? x.replace(/(^|\s)(\S)/g, function (m, a, b) { return a + b.toUpperCase(); }) : x; };
    var core = f.replace(/^(el|al|abo|abu) /i, "");
    if (!same.length || a.length < 2) {
      out[n] = { s: cap(f) + (same.length && a.length < 2 ? "" : ""), i: (core.replace(/[^\p{L}\p{N}]/gu, "").slice(0, 2) || "?").toUpperCase() };
      return;
    }
    // shortest prefix of the 2nd word that tells them apart
    var sec = a.slice(1).join(" "), k = 1;
    while (k < sec.length && same.some(function (m) {
      var b = w(m).slice(1).join(" ");
      return b.slice(0, k).toLowerCase() === sec.slice(0, k).toLowerCase();
    })) k++;
    out[n] = { s: cap(f) + " " + cap(sec.slice(0, k).trim()), i: (core.charAt(0) + sec.slice(0, Math.min(k, 2))).toUpperCase() };
  });
  Object.keys(out).forEach(function (n) {
    var clash = Object.keys(out).filter(function (m) { return m !== n && out[m].i === out[n].i; });
    if (clash.length) clash.concat([n]).forEach(function (m) {
      var f = (w(m)[0] || m).replace(/^(el|al|abo|abu) /i, "").replace(/[^\p{L}\p{N}]/gu, "");
      if (out[m].i.length < 3 && f.length >= 3) out[m].i = f.slice(0, 3).toUpperCase();
    });
  });
  // still the same label (e.g. "youssef karim" and "New youssef karim"): show them in full
  Object.keys(out).forEach(function (n) {
    var dup = Object.keys(out).filter(function (m) { return m !== n && out[m].s.toLowerCase() === out[n].s.toLowerCase(); });
    if (dup.length) dup.concat([n]).forEach(function (m) {
      out[m].s = w(m).map(function (x) { return x.charAt(0).toUpperCase() + x.slice(1); }).join(" ");
      out[m].i = out[m].i.slice(0, 2) + (/\(new\)/.test(out[m].s) ? "+" : "");
    });
  });
  return out;
}
function teamNames(t) {
  var d = D && D[t];
  return d ? nameMap((d.all || []).concat(d.gk && d.gk !== "GK" ? [d.gk] : [])) : {};
}
function nm(k, n) {
  return n === "__gk" ? (D[k].gk === "GK" ? "Goalkeeper" : D[k].gk) : n;
}
$("shL").onclick = function (e) {
  var b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.ct) {
    SH.t = b.dataset.ct;
    return rsh();
  }
  var n = b.dataset.n;
  if (SH.t === "g" && !SH.step) {
    SH.p = n;
    SH.step = 1;
    rsh();
    return;
  }
  if (SH.t === "g")
    addEv({ t: "g", k: SH.k, p: SH.p, a: n || null, m: curMin() });
  else {
    addEv({ t: SH.t, k: SH.k, p: n, m: curMin(), s: sec });
    if (
      SH.t === "y" &&
      EV.filter(function (e) {
        return e.t === "y" && e.k === SH.k && e.p === n;
      }).length %
        2 ===
        0
    )
      addEv({ t: "r", k: SH.k, p: n, m: curMin(), s: sec, y2: 1 });
  }
  closeSh();
  draw();
};
$("shTeam").onclick = function (e) {
  var b = e.target.closest("button");
  if (b) {
    SH.k = b.dataset.k;
    rsh();
  }
};
$("shX").onclick = closeSh;
$("sh").onclick = function (e) {
  if (e.target === this) closeSh();
};
document.querySelector(".ev").onclick = function (e) {
  var b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.x === "here") openXs(sec === 0 && !run ? "ci" : "late");
  else if (b.dataset.x) openXs(b.dataset.x);
  else if (b.dataset.e === "c") {
    openSh("y");
    SH.card = 1;
    rsh();
  } else openSh(b.dataset.e);
};
function pens(k) {
  return EV.filter(function (e) { return e.t === "pk" && e.k === k && e.ok; }).length;
}
function pkTxt() {
  return EV.some(function (e) { return e.t === "pk"; }) ? " · Pens " + pens("w") + "-" + pens("b") : "";
}
function score(k) {
  return EV.filter(function (e) {
    return e.t === "g" && e.k === k;
  }).length;
}
function logItems() {
  var L = EV.map(function (e, i) {
    return { m: e.m, e: e, i: i };
  });
  for (var k = 1; k < NPd; k++) {
    if (sec >= k * PS)
      ["w", "b"].forEach(function (tk) {
        chg(D[tk], k).forEach(function (c) {
          L.push({ m: k * PM, s: c, k: tk });
        });
      });
  }
  return L.sort(function (a, b) {
    return a.m - b.m;
  });
}
function tn(k) {
  return k === "w" ? "White" : "Black";
}
function drawEv() {
  [["sw", score("w")], ["sk", score("b")]].forEach(function (a) {
    var el = $(a[0]), v = String(a[1]);
    if (el.textContent !== v && el.textContent !== "") {
      el.classList.remove("bump");
      void el.offsetWidth;
      el.classList.add("bump");
    }
    el.textContent = v;
  });
  var h = "", lastM = null;
  logItems().forEach(function (x) {
    var e = x.e;
    if (x.m !== lastM) {
      h += '<div class="lgm"><span>' + x.m + "'</span></div>";
      lastM = x.m;
    }
    if (e && e.t === "s") {
      h +=
        '<div class="lg"><span class="m">' +
        e.m +
        "'</span><span>⇄ " +
        esc(e.a) +
        " in, " +
        esc(e.p) +
        " out<small>" +
        tn(e.k) +
        " · manual swap</small></span><span></span></div>";
      return;
    }
    if (e && e.t === "tr") {
      h +=
        '<div class="lg"><span class="m">' +
        e.m +
        "'</span><span>" +
        '<span class="ic2">🤝</span> Trade · ' +
        esc(e.p) +
        " ⇄ " +
        esc(e.a) +
        "<small>" +
        tn(e.k) +
        " · " +
        e.x +
        "' and " +
        e.j +
        "'</small></span><span></span></div>";
      return;
    }
    if (e && e.t === "le") {
      h +=
        '<div class="lg"><span class="m">' + e.m + "'</span><span>" +
        '<span class="ic2">⏱</span> Still late · ' + esc(e.p) + "<small>" + tn(e.k) + " · now joins at " + e.j + "'</small></span><span></span></div>";
      return;
    }
    if (e && e.t === "ib") {
      h += '<div class="lg"><span class="m">' + e.m + "'</span><span>" +
        '<span class="ic2">🩹</span> Injury now light · ' + esc(e.p) + "<small>" + tn(e.k) + " · back at " + e.j + "'</small></span><span></span></div>";
      return;
    }
    if (e && e.t === "iv") {
      h +=
        '<div class="lg"><span class="m">' +
        e.m +
        "'</span><span>" +
        '<span class="ic2">✚</span> Injury now serious · ' +
        esc(e.p) +
        "<small>" +
        tn(e.k) +
        " · out for the match</small></span><span></span></div>";
      return;
    }
    if (e && e.t === "pc") {
      h +=
        '<div class="lg"><span class="m">' +
        e.m +
        "'</span><span>" +
        '<span class="ic2">↕</span> Position change · ' +
        esc(e.p) +
        "<small>" +
        tn(e.k) +
        " · now " +
        esc(e.a) +
        "</small></span><span></span></div>";
      return;
    }
    if (e && e.t === "pk") return;
    if (e && (e.t === "i" || e.t === "l")) {
      h +=
        '<div class="lg"><span class="m">' +
        e.m +
        "'</span><span>" +
        (e.t === "i"
          ? '<span class="ic2">✚</span> ' +
            (e.lt ? "Light injury" : "Injury") +
            " · " +
            esc(e.p) +
            "<small>" +
            tn(e.k) +
            " · " +
            esc(e.a) +
            " came on" +
            (e.lt ? " · back at " + e.j + "'" : "") +
            "</small>"
          : '<span class="ic2">⏱</span> Late arrival · ' +
            esc(e.p) +
            "<small>" +
            tn(e.k) +
            " · joins at " +
            e.j +
            "'</small>") +
        "</span><span></span></div>";
      return;
    }
    if (e) {
      var w = {
        g: '<span class="ic ball"></span> Goal',
        y: '<span class="ic yc"></span> Yellow',
        r: '<span class="ic rc"></span> Red',
      }[e.t];
      h +=
        '<div class="lg"><span class="m">' +
        e.m +
        "'</span><span>" +
        w +
        " · " +
        esc(nm(e.k, e.p)) +
        "<small>" +
        tn(e.k) +
        (e.a ? " · assist " + esc(e.a) : "") +
        '</small></span><button class="x" data-i="' +
        x.i +
        '" aria-label="Delete">✕</button></div>';
    } else {
      var c = x.s, dot = '<i class="lgd ' + (x.k === "w" ? "tw" : "tb") + '"></i>';
      h +=
        '<div class="lg lgs">' + dot +
        (c[3] === "m"
          ? '<span class="lgn">' + esc(c[0]) + '</span><span class="lgmv">' + esc(c[1]) + "</span>"
          : '<span class="lgi">▲ ' + esc(c[1]) + '</span><span class="lgo">▼ ' + esc(c[0]) + "</span>") +
        '<b class="lgp">' + esc(L5(c[2])) + "</b></div>";
    }
  });
  if (pkTxt())
    h += '<div class="lg"><span class="m">PK</span><span>🥅 Penalties · White ' + pens("w") + " – " + pens("b") + " Black<small>" + pkWin() + "</small></span><span></span></div>";
  var hks = Object.keys(HIST || {}).sort();
  if (hks.length) {
    var hl = HIST[hks[hks.length - 1]], tm = new Date(hl.at);
    h = '<div class="hist"><div><b>🔁 Rotation changed</b><small>' + esc(hl.by) + " · " + ("0" + tm.getHours()).slice(-2) + ":" + ("0" + tm.getMinutes()).slice(-2) + " · minute " + hl.m + (hks.length > 1 ? " · " + hks.length + " changes saved" : "") + '</small></div><button id="histu">↶ Undo</button></div>' + h;
  }
  $("log").innerHTML = '<div id="krp"></div>' + (h || '<div style="color:var(--mute)">Nothing yet.</div>') + '<div id="ksafe"></div>';
  if (window.klReplay) klReplay($("krp"));
  if (window.klSafety) klSafety($("ksafe"));
  sinbin();
}
$("log").onclick = function (e) {
  var b = e.target.closest(".x");
  if (b) {
    var dd = EV.splice(+b.dataset.i, 1)[0];
    sev([], dd && dd.id);
    draw();
  }
};
$("cp").onclick = function () {
  var t =
    "Match summary\nWhite " + score("w") + " - " + score("b") + " Black" + pkTxt() + "\n";
  logItems().forEach(function (x) {
    var e = x.e;
    if (e && e.t === "s")
      t += e.m + "' Swap - " + e.a + " in, " + e.p + " out (" + tn(e.k) + ")\n";
    else if (e && e.t === "i")
      t +=
        e.m +
        "' " +
        (e.lt ? "Light injury" : "Injury") +
        " - " +
        e.p +
        " (" +
        tn(e.k) +
        "), " +
        e.a +
        " in" +
        (e.lt ? ", back at " + e.j + "'" : "") +
        "\n";
    else if (e && e.t === "tr")
      t +=
        e.m +
        "' Trade - " +
        e.p +
        " <-> " +
        e.a +
        " at " +
        e.x +
        "' and " +
        e.j +
        "'\n";
    else if (e && e.t === "ib")
      t += e.m + "' Injury now light - " + e.p + " (" + tn(e.k) + "), back at " + e.j + "'\n";
    else if (e && e.t === "iv")
      t += e.m + "' Injury now serious - " + e.p + " (" + tn(e.k) + ")\n";
    else if (e && e.t === "pc")
      t +=
        e.m +
        "' Position change - " +
        e.p +
        " now " +
        e.a +
        " (" +
        tn(e.k) +
        ")\n";
    else if (e && e.t === "l")
      t += e.m + "' Late arrival - " + e.p + " (" + tn(e.k) + ")\n";
    else if (e)
      t +=
        e.m +
        "' " +
        { g: "Goal", y: "Yellow", r: "Red" }[e.t] +
        " - " +
        nm(e.k, e.p) +
        " (" +
        tn(e.k) +
        ")" +
        (e.a ? " assist " + e.a : "") +
        "\n";
  });
  var b = this;
  try {
    navigator.clipboard.writeText(t).then(
      function () {
        b.textContent = "Copied";
        setTimeout(function () {
          b.textContent = "Copy";
        }, 1500);
      },
      function () {
        prompt0(t);
      },
    );
  } catch (e) {
    prompt0(t);
  }
};
function prompt0(t) {
  $("log").insertAdjacentHTML(
    "afterbegin",
    '<textarea style="width:100%;height:140px">' + esc(t) + "</textarea>",
  );
}

var DB = LEG ? FB + "/match" : FB + "/matches/" + (MID || "_none");
var AUD = DB.replace("/matches/", "/aud/"), BKP = DB.replace("/matches/", "/bk/"), HXU = DB.replace("/matches/", "/hx/");
var OB = [];
try {
  OB = JSON.parse(localStorage.getItem("kl_ob") || "[]");
} catch (e) {
  OB = [];
}
function obSave() {
  try {
    localStorage.setItem("kl_ob", JSON.stringify(OB));
  } catch (e) {}
  obUi();
}
function obUi() {
  var l = document.getElementById("live");
  if (!l) return;
  var t = l.lastChild;
  if (t && t.nodeType === 3)
    t.nodeValue = OB.length
      ? navigator.onLine
        ? " Syncing… " + OB.length
        : " Offline · " + OB.length + " saved on phone"
      : " Live sync";
  l.classList.toggle("pend", !!OB.length);
}
function obAdd(u, body, tn, mth) {
  body = body.replace(/\{"\.sv":"timestamp"\}/g, String(tn));
  if (!mth)
    OB = OB.filter(function (x) {
      return x.u !== u;
    });
  OB.push({ u: u, b: body, at: tn || Math.round(now()), mt: mth || undefined });
  obSave();
}
// a queued change is stale if someone else changed the same thing after it was made
var STALE = /\/(setup\/plan|plan|setup\/players|clock)\.json$/;
function updUrl(u) {
  var m = u.match(/^(.*\/matches\/[^/]+)\/(.*)\.json$/);
  return m ? m[1] + "/upd/" + m[2].replace(/\//g, "_") + ".json" : null;
}
var _obBusy = false;
var _nrT = 0;
function noRights() {
  if (Date.now() - _nrT < 8000) return;
  _nrT = Date.now();
  try {
    var t = document.createElement("div");
    t.className = "nrt";
    t.textContent = "You can't control this match — showing the live version";
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 4000);
  } catch (e) {}
  setTimeout(function () { if (window.pull) pull(); if (window.klPinUi) klPinUi(); }, 300);
}
setInterval(function () { if (OB.length && navigator.onLine) obFlush(); }, 15000);
function obFlush() {
  if (_obBusy || !OB.length) return Promise.resolve(!OB.length);
  _obBusy = true;
  function step() {
    if (!OB.length) {
      _obBusy = false;
      obSave();
      return true;
    }
    var it = OB[0], uu = STALE.test(it.u) ? updUrl(it.u) : null;
    var chk = uu && it.at ? fetch(uu).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }) : Promise.resolve(null);
    return chk.then(function (srv) {
      if ((srv && srv > it.at) || (STALE.test(it.u) && !it.at)) {
        // newer change already on the server: never overwrite it with an old one
        OB.shift();
        obSave();
        if (window.pull) setTimeout(pull, 200);
        return "skip";
      }
      return fetch(it.u, { method: it.mt || "PUT", body: it.b });
    })
      .then(function (r) {
        if (r === "skip") return step();
        if ((r.status === 401 || r.status === 403) && it.mt === "PATCH" && it.au) {
          OB.shift();
          obSave();
          revLost();
          return step();
        }
        if (r.status === 401 || r.status === 403) {
          // first time: maybe the sign-in token expired, refresh and retry
          if (!it.au) {
            it.au = 1;
            if (window.authGet) authGet(true);
            throw 0;
          }
          // still refused = no control rights on this match: drop the change and show the real match
          OB.shift();
          obSave();
          noRights();
          return step();
        }
        if (r.ok && STALE.test(it.u) && updUrl(it.u)) fetch(updUrl(it.u), { method: "PUT", body: '{".sv":"timestamp"}' }).catch(function () {});
        if (!r.ok && r.status >= 400 && r.status < 500) {
          it.bad = (it.bad || 0) + 1;
          if (it.bad < 3) throw 0;
        } else if (!r.ok) throw 0;
        OB.shift();
        obSave();
        return step();
      })
      .catch(function () {
        _obBusy = false;
        obSave();
        return false;
      });
  }
  return step();
}
window.addEventListener("online", function () {
  obFlush().then(function (ok) {
    if (ok && window.pull) pull();
  });
});
window.addEventListener("offline", obUi);
setInterval(function () {
  if (OB.length) obFlush();
}, 10000);
var _lastPlan = null, _lastPl = null, _noHist = 0, HIST = {}, REV = 0;
// one write for the whole rotation, stamped with the next version number.
// The server refuses it if someone else saved a newer version first.
function savePlan(players) {
  if (LEG || !MID) { rput("setup/plan", D); if (players) rput("setup/players", players); return rput("plan", { w: D.w, b: D.b }); }
  planHooks(D);
  if (players) try { _lastPl = JSON.stringify(players); } catch (e) {}
  REV = (REV || 0) + 1;
  var body = { "setup/plan": D, plan: { w: D.w, b: D.b }, rev: REV, "upd/setup_plan": { ".sv": "timestamp" } };
  if (players) body["setup/players"] = players;
  try {
    var ck = "klc_" + DB + "/setup.json", cs = JSON.parse(localStorage.getItem(ck) || "null");
    if (cs) { cs.plan = D; if (players) cs.players = players; localStorage.setItem(ck, JSON.stringify(cs)); }
  } catch (e) {}
  var u = DB + ".json", b = JSON.stringify(body), tn = Math.round(now());
  if (window.klAudit) { klAudit("setup/plan", D); if (players) klAudit("setup/players", players); }
  if (OB.length || !navigator.onLine) { obAdd(u, b, tn, "PATCH"); obFlush(); return; }
  fetch(u, { method: "PATCH", body: b }).then(function (r) {
    if (r.status === 401 || r.status === 403) return revLost();
    if (!r.ok) throw 0;
  }).catch(function () { obAdd(u, b, tn, "PATCH"); });
}
// our save lost the race: show what the server has
function revLost() {
  if (window.klToast) klToast("Fe 7ad 3addel el tabdelat abl ma enta t3addel. Shof el ta8yeer el awel w ba3den 3addel tany.", 1);
  setTimeout(function () { if (window.pull) pull(); }, 200);
}
function planHooks(v) {
  if (!_noHist && _lastPlan && _lastPlan !== JSON.stringify(v)) {
    var a = window.myAcc && myAcc(), hk = String(Date.now());
    var he = { at: Date.now(), by: (a && (a.name || String(a.email || "").split("@")[0])) || "Someone", m: typeof curMin === "function" ? curMin() : 0, d: JSON.parse(_lastPlan), pl: _lastPl ? JSON.parse(_lastPl) : null };
    HIST[hk] = he;
    var ks = Object.keys(HIST).sort();
    while (ks.length > 8) { var old = ks.shift(); delete HIST[old]; setTimeout(rput.bind(null, "hist/" + old, null), 0); }
    setTimeout(rput.bind(null, "hist/" + hk, he), 0);
  }
  try { _lastPlan = JSON.stringify(v); _knownUpd = Math.round(now()) + 3000; } catch (e) {}
}
function rput(k, v) {
  if (!MID) return;
  // last line of defence: a phone that may not control (viewer, old app
  // version) never sends match changes, whatever button got pressed
  if (window.klIsCtl && !klIsCtl() && !/^(\.\.\/)?subs\//.test(k)) return;
  // keep the previous rotation so a change can be undone
  if (k === "setup/plan" && !_noHist && _lastPlan && _lastPlan !== JSON.stringify(v)) {
    var a = window.myAcc && myAcc(), hk = String(Date.now());
    var he = { at: Date.now(), by: (a && (a.name || a.email)) || "Someone", m: typeof curMin === "function" ? curMin() : 0, d: JSON.parse(_lastPlan), pl: _lastPl ? JSON.parse(_lastPl) : null };
    HIST[hk] = he;
    var ks = Object.keys(HIST).sort();
    while (ks.length > 8) { var old = ks.shift(); delete HIST[old]; setTimeout(rput.bind(null, "hist/" + old, null), 0); }
    setTimeout(rput.bind(null, "hist/" + hk, he), 0);
  }
  if (k === "setup/plan") try { _lastPlan = JSON.stringify(v); _knownUpd = Math.round(now()) + 3000; } catch (e) {}
  if (window.klAudit) klAudit(k, v);
  if (k === "setup/players") try { _lastPl = JSON.stringify(v); } catch (e) {}
  var body = JSON.stringify(v),
    tn = Math.round(now()),
    u = DB + "/" + k + ".json";
  if (k.indexOf("setup/") === 0) {
    try {
      var ck = "klc_" + DB + "/setup.json",
        cs = JSON.parse(localStorage.getItem(ck) || "null");
      if (cs) {
        cs[k.slice(6)] = v;
        localStorage.setItem(ck, JSON.stringify(cs));
      }
    } catch (e) {}
  }
  if (OB.length || !navigator.onLine) {
    obAdd(u, body, tn);
    obFlush();
    return;
  }
  try {
    fetch(u, { method: "PUT", body: body })
      .then(function (r) {
        if (!r.ok) throw 0;
        if (STALE.test(u) && updUrl(u)) fetch(updUrl(u), { method: "PUT", body: '{".sv":"timestamp"}' }).catch(function () {});
      })
      .catch(function () {
        obAdd(u, body, tn);
      });
  } catch (e) {
    obAdd(u, body, tn);
  }
}
var _knownUpd = 0, _lastSync = 0;
function apply(o) {
  // an error answer ({"error":...}), an empty answer or a half-loaded one must
  // never wipe the clock and the log on this phone
  if (!o || typeof o !== "object" || o.error || !(o.setup || o.clock || o.ev)) return;
  _lastSync = Date.now();
  if (o.setup) REV = +o.rev || 0;
  if (o.upd && o.upd.setup_plan) _knownUpd = Math.max(_knownUpd, +o.upd.setup_plan || 0);
  if (o.setup && o.setup.plan && o.setup.plan.w && o.setup.plan.b) {
    D = o.setup.plan;
    if (o.setup.players && SETUP) SETUP.players = o.setup.players;
    try { _lastPlan = JSON.stringify(D); _lastPl = JSON.stringify((SETUP && SETUP.players) || null); } catch (e) {}
    if (SETUP) {
      SETUP.locked = o.setup.locked || null;
      SETUP.owner = o.setup.owner || null;
      SETUP.pin = o.setup.pin || null;
      SETUP.open = o.setup.open || null;
      if (window.klPinUi) klPinUi();
    }
  }
  if (o.setup) HIST = o.hist || {};
  var c = o.clock || { base: 0, t0: 0, run: false };
  var oe = o.ev || {};
  EV = Object.keys(oe)
    .filter(function (k) {
      return oe[k];
    })
    .map(function (k) {
      var e = oe[k];
      e.id = k;
      return e;
    })
    .sort(function (a, b) {
      return (a.ts || 0) - (b.ts || 0);
    });
  try {
    localStorage.setItem(LK + "ev", JSON.stringify(EV));
  } catch (e) {}
  clearInterval(tm);
  base = c.base || 0;
  t0 = c.t0 || 0;
  run = !!c.run;
  try {
    localStorage.setItem(
      LK,
      JSON.stringify({ base: base, t0: t0, run: run, team: team }),
    );
  } catch (e) {}
  if (run) {
    sec = Math.floor((base + now() - t0) / 1000);
    tm = setInterval(tick, 250);
    lock();
    $("go").textContent = "Pause";
  } else {
    unlock();
    sec = Math.floor(base / 1000);
    $("go").textContent =
      sec >= MT
        ? "Match ended"
        : !FIVE && sec === MT / 2
          ? "Start 2nd half"
          : sec
            ? "Resume"
            : "Start";
  }
  CONF = o.conf || 0;
  // same auto-confirm rule as dueChk, so the server's older value can't
  // pull the screen back to minute 0 on every sync (the 0 <-> 80 flicker)
  var npA = Math.min(LP, Math.floor(sec / PS));
  if (npA > CONF && (sec >= MT || npA - CONF > 1)) CONF = sec >= MT ? npA : npA - 1;
  window._due = Math.min(LP, Math.floor(sec / PS));
  var np = Math.min(CONF, window._due);
  if (np !== lastP) {
    lastP = per = np;
  }
  warned = sec % PS >= PS - 60 ? np : -1;
  draw();
  upd();
}
var bestRTT = 1e9;
function syncT(n) {
  n = n || 4;
  var a = Date.now();
  fetch(FB + "/nstate/ts.json", {
    method: "PUT",
    body: '{".sv":"timestamp"}',
  })
    .then(function (r) {
      return r.json();
    })
    .then(function (t) {
      var b = Date.now(),
        rt = b - a;
      if (typeof t === "number" && rt < 3000 && rt <= bestRTT * 1.5) {
        if (rt < bestRTT) bestRTT = rt;
        OFF = t - (a + b) / 2;
        if (run) {
          sec = Math.floor((base + now() - t0) / 1000);
          upd();
        }
      }
      var v = $("ver");
      if (v)
        v.textContent =
          "v" +
          VER +
          " · clock " +
          (OFF / 1000 >= 0 ? "+" : "") +
          (OFF / 1000).toFixed(1) +
          "s · ±" +
          (bestRTT / 2000).toFixed(2) +
          "s";
      if (n > 1)
        setTimeout(function () {
          syncT(n - 1);
        }, 300);
    })
    .catch(function () {});
}
syncT();
setInterval(syncT, 60000);
document.addEventListener("visibilitychange", function () {
  if (document.visibilityState === "visible") syncT();
});
function busyUi() {
  if (window.OB && OB.length) return true;
  return !!document.querySelector('.sh[style*="flex"], .pinm.on, body.evo, body.editing');
}
// load the new version for sure: a plain reload can get the old page back from
// GitHub's cache for up to 10 minutes, so ask for the page with a new address
function klUpdate() {
  var v = window._newVer || Date.now();
  location.replace(location.pathname + "?v=" + v + location.hash);
}
function chkVer() {
  if (location.protocol === "file:") return;
  fetch(location.pathname + "?u=" + Date.now(), { cache: "no-store" })
    .then(function (r) {
      return r.text();
    })
    .then(function (t) {
      var m = t.match(/var VER="(\d+)"/);
      // never reload in the middle of a running match; pick it up at the next pause/visit
      // update even mid-match (the clock is saved and resumes), but never while
      // something is open on screen or changes are still waiting to upload
      if (m && m[1] !== VER) window._newVer = m[1];
      if (m && m[1] !== VER && !busyUi()) klUpdate();
      else if (m && m[1] !== VER && !window._stale) { window._stale = 1; if (window.klPinUi) klPinUi(); if (window.klBar) klBar(); }
    })
    .catch(function () {});
}
chkVer();
setInterval(chkVer, 60000);
document.addEventListener("visibilitychange", function () {
  if (document.visibilityState === "visible") chkVer();
});
var pullT = null, pullBusy = 0, pullAgain = 0;
function pull() {
  // coalesce bursts of live events into one fetch, never two at once
  if (pullT) return;
  pullT = setTimeout(function () {
    pullT = null;
    if (pullBusy) return (pullAgain = 1);
    pull0();
  }, 350);
}
function pull0() {
  if (OB.length) {
    obFlush().then(function (ok) {
      if (ok) pull();
    });
    return;
  }
  pullBusy = 1;
  fetch(DB + ".json")
    .then(function (r) {
      return r.ok ? r.json() : null;
    })
    .then(apply)
    .catch(function () {})
    .then(function () {
      pullBusy = 0;
      if (pullAgain) {
        pullAgain = 0;
        pull();
      }
    });
}
// the live stream normally triggers pulls; also pull on open and every 20 s
// in case the stream is blocked by the network (some Wi-Fi / mobile proxies)
if (MID) { setTimeout(pull, 300); setInterval(function () { if (Date.now() - _lastSync > 15000) pull(); }, 20000); }
try {
  if (MID) var es = new EventSource(DB + ".json");
  es.addEventListener("put", pull);
  es.addEventListener("patch", pull);
  es.onopen = function () {
    $("live").className = "live on";
  };
  es.onerror = function () {
    $("live").className = "live";
  };
} catch (e) {}

var VPUB =
  "BGstPtaJRKihdbFVJMY-3E9CixSXsnhu3CmdwtCy3UETW8lfOhOxQCe8tKEmgCT4cgdZ0C4TpiaZNGutkZuKW6g";
function u8(b) {
  var p = "=".repeat((4 - (b.length % 4)) % 4),
    r = atob((b + p).replace(/-/g, "+").replace(/_/g, "/")),
    a = new Uint8Array(r.length);
  for (var i = 0; i < r.length; i++) a[i] = r.charCodeAt(i);
  return a;
}
function nbSet(t, on) {
  var b = $("nb");
  b.textContent = t;
  b.className = "nb" + (on ? " on" : "");
}
function hint(t) {
  $("nh").textContent = t || "";
}
var isIOS = /iP(hone|ad|od)/.test(navigator.userAgent),
  standalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    navigator.standalone;
function subKey(sub) {
  var e = sub.endpoint,
    h = 0;
  for (var i = 0; i < e.length; i++) h = (h * 31 + e.charCodeAt(i)) | 0;
  return "s" + (h >>> 0);
}
function saveSub(sub) {
  if (!MID) return;
  var j = sub.toJSON();
  j.t = Date.now();
  // The database only lets a phone add or change its own subscription, so it
  // goes straight there tagged with this phone's sign-in (u). If the save is
  // refused (this phone saved it earlier under an older sign-in) nothing is
  // lost: the saved subscription keeps working, so no "no control" message.
  authGet().then(function () {
    var u = myUid();
    if (!u) return;
    j.u = u;
    fetch((LEG ? FB + "/subs/" : DB + "/subs/") + subKey(sub) + ".json", { method: "PUT", body: JSON.stringify(j) }).catch(function () {});
  });
}
function sameKey(s) {
  try {
    var a = new Uint8Array(s.options.applicationServerKey), b = u8(VPUB);
    if (a.length !== b.length) return false;
    for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
    return true;
  } catch (e) {
    return true;
  }
}
function freshSub(reg) {
  return reg.pushManager.getSubscription().then(function (s) {
    if (s && sameKey(s)) return s;
    return (s ? s.unsubscribe() : Promise.resolve()).then(function () {
      return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: u8(VPUB) });
    });
  });
}
var swReg = null;
if ("serviceWorker" in navigator && location.protocol === "https:") {
  navigator.serviceWorker
    .register("sw.js")
    .then(function (r) {
      swReg = r;
      if (!r.pushManager) return null;
      return r.pushManager.getSubscription().then(function (s) {
        // made with an older server key: swap it silently (permission is already given)
        return s && !sameKey(s) ? freshSub(r).catch(function () { return null; }) : s;
      });
    })
    .then(function (s) {
      if (s) {
        saveSub(s);
        nbSet("Notifications on", 1);
      }
    })
    .catch(function () {});
}
if (!("PushManager" in window)) {
  if (isIOS && !standalone) {
    nbSet("Enable notifications");
    hint("iPhone: Share → Add to Home Screen, then open it from the icon");
  } else {
    $("nb").style.display = "none";
  }
}
$("nb").onclick = function () {
  if (isIOS && !standalone) {
    hint("iPhone: Share → Add to Home Screen, then open it from the icon");
    return;
  }
  if (
    !("serviceWorker" in navigator) ||
    !("PushManager" in window) ||
    !("Notification" in window)
  ) {
    hint(
      "This browser can't do notifications. Use Chrome (Android) or Safari from the Home Screen (iPhone).",
    );
    return;
  }
  if (Notification.permission === "denied") {
    hint(
      "Notifications are blocked. Allow them in the browser's site settings, then try again.",
    );
    return;
  }
  var btn = $("nb"),
    done = false;
  btn.disabled = true;
  nbSet("Enabling…");
  hint("Step 1/3: asking permission…");
  var to = setTimeout(function () {
    if (!done) {
      btn.disabled = false;
      nbSet("Enable notifications");
      hint(
        "Timed out. Check that notifications are allowed for this site, and that Google Play services are on (Android). Then try again.",
      );
    }
  }, 20000);
  function fin(ok, msg) {
    done = true;
    clearTimeout(to);
    btn.disabled = false;
    if (ok) {
      nbSet("Notifications on", 1);
      hint("");
    } else {
      nbSet("Enable notifications");
      hint(msg);
    }
  }
  var pp =
    Notification.permission === "granted"
      ? Promise.resolve("granted")
      : new Promise(function (res) {
          var r = Notification.requestPermission(res);
          if (r && r.then) r.then(res);
        });
  pp.then(function (p) {
    if (p !== "granted")
      throw new Error("Permission was not given (" + p + ")");
    hint("Step 2/3: preparing…");
    return navigator.serviceWorker.register("sw.js").then(function () {
      return navigator.serviceWorker.ready;
    });
  })
    .then(function (reg) {
      swReg = reg;
      hint("Step 3/3: subscribing…");
      return freshSub(reg);
    })
    .then(function (s) {
      saveSub(s);
      fin(true);
    })
    .catch(function (e) {
      fin(false, "Could not enable: " + ((e && e.message) || e));
    });
};

(function () {
  var sc = document.querySelector(".sc"),
    tb = document.createElement("div");
  tb.className = "topbar";
  tb.appendChild($("live"));
  tb.appendChild($("nb"));
  document.body.insertBefore(tb, document.body.firstChild);
  var nh = $("nh");
  nh.className = "nh2";
  tb.parentNode.insertBefore(nh, tb.nextSibling);
  var ev = document.querySelector(".ev");
  ev.classList.add("dock");
  document.body.appendChild(ev);
  $("ver").style.display = "none";
  var teams = $("teams");
  var pitch = $("pitch");
  pitch.parentNode.insertBefore(teams, pitch);
  sc.appendChild($("redw"));
  if (!$("redw").innerHTML) sc.classList.add("empty");
})();

(function () {
  ["teams", "strip", "pitch", "bn"].forEach(function (i) {
    $(i).classList.add("mg");
  });
  $("chg").parentNode.classList.add("mg");
  $("tabs").style.display = "none";
  var ev = document.querySelector(".ev");
  ev.classList.remove("dock");
  ev.classList.add("evpop");
  var nav = document.createElement("nav");
  nav.className = "bnav";
  nav.innerHTML =
    '<button data-v="m" class="on"><i class="ic1">◉</i>Match</button><button data-v="pa"><i class="ic1">⇄</i>Subs</button><button data-v="+" class="fab" aria-label="Add event">+</button><button data-v="pb"><i class="ic1">☰</i>Players</button><button data-v="pc"><i class="ic1">⏱</i>Log</button>';
  document.body.appendChild(nav);
  document.body.appendChild(ev);
  function show(v) {
    var ORD = ["m", "pa", "pb", "pc"],
      dir = ORD.indexOf(v) - ORD.indexOf(document.body.dataset.v || "m");
    if (window.edClose && !$("ed").hidden) edClose();
    setTimeout(function () {
      slideIn(v, dir);
    }, 0);
    document.body.dataset.v = v;
    ["pa", "pb", "pc"].forEach(function (i) {
      $(i).hidden = v !== i;
    });
    [].forEach.call(nav.children, function (b) {
      if (b.dataset.v !== "+") b.classList.toggle("on", b.dataset.v === v);
    });
    window.scrollTo(0, 0);
  }
  nav.onclick = function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.v === "+") {
      document.body.classList.toggle("evo");
      return;
    }
    show(b.dataset.v);
  };
  ev.addEventListener("click", function () {
    document.body.classList.remove("evo");
  });
  // tap anywhere outside closes the + menu
  document.addEventListener("click", function (e) {
    if (!document.body.classList.contains("evo")) return;
    if (e.target.closest(".ev") || e.target.closest(".bnav")) return;
    document.body.classList.remove("evo");
  }, true);
  show("m");
})();

function dueChk() {
  var np = Math.min(LP, Math.floor(sec / PS));
  if (np > CONF && (sec >= MT || np - CONF > 1)) {
    CONF = sec >= MT ? np : np - 1;
    try {
      save();
    } catch (e) {}
    try { if (window.klIsCtl && klIsCtl() && window.rput) rput("conf", CONF); } catch (e) {}
    lastP = per = Math.min(CONF, np);
    try {
      draw();
    } catch (e) {}
  }
  var k = CONF + 1,
    show = np > CONF && k <= LP;
  var el = $("so");
  if (!show) {
    if (el.style.display !== "none") el.style.display = "none";
    return;
  }
  if (el.dataset.k == String(k) && el.style.display === "flex") return;
  el.dataset.k = k;
  $("sot").textContent = "Substitution — minute " + k * PM;
  var h = "";
  ["w", "b"].forEach(function (t) {
    var x = chg(D[t], k);
    if (!x.length) return;
    var nb = "";
    EV.forEach(function (e) {
      if (e.t !== "r" || e.k !== t || e.s == null || sec < e.s) return;
      var left = SB - (sec - e.s);
      if (left <= 0) return;
      x.forEach(function (c) {
        if (c[3] === "s" && c[0] === e.p)
          nb +=
            '<div class="sbn"><span class="ic rc"></span><b>' +
            esc(c[1]) +
            "</b> waits — comes on when " +
            esc(c[0]) +
            "'s red card ends (" +
            fmt(left) +
            " left)</div>";
      });
    });
    h +=
      '<div class="sog"><div class="sogt ' +
      t +
      '">' +
      (t === "w" ? "White" : "Black") +
      "</div>" +
      x.map(srow).join("") +
      nb +
      "</div>";
  });
  $("sol").innerHTML = h || '<div class="sos">No changes</div>';
  el.style.display = "flex";
}
$("soc").onclick = function () {
  var k = +$("so").dataset.k;
  if (!k) return;
  CONF = k;
  rput("conf", k);
  save();
  $("so").style.display = "none";
  lastP = per = Math.min(CONF, Math.min(LP, Math.floor(sec / PS)));
  draw();
  dueChk();
};
setInterval(dueChk, 1000);
function htChk() {
  var el = $("ho"),
    show =
      !FIVE &&
      run &&
      sec >= MT / 2 &&
      sec < MT / 2 + 300 &&
      base < MT * 500 &&
      !window._htNo &&
      $("so").style.display !== "flex";
  if (show && el.style.display !== "flex") {
    $("hosc").textContent = score("w") + " - " + score("b");
    el.style.display = "flex";
    if (!window._htW) {
      window._htW = 1;
      try {
        ac &&
          whistle(ac, ac.currentTime + 0.02, [
            [0, 0.5],
            [0.7, 1.2],
          ]);
      } catch (e) {}
      try {
        navigator.vibrate && navigator.vibrate([500, 200, 900]);
      } catch (e) {}
    }
  } else if (!show && el.style.display === "flex") el.style.display = "none";
  if (show) $("hot").textContent = fmt(MT / 2) + " · now " + fmt(sec);
}
$("hoc").onclick = function () {
  run = false;
  clearInterval(tm);
  unlock();
  base = MT * 500;
  sec = MT / 2;
  $("go").textContent = "Start 2nd half";
  $("ho").style.display = "none";
  save(true);
  upd();
};
$("hok").onclick = function () {
  window._htNo = 1;
  $("ho").style.display = "none";
};
setInterval(htChk, 500);
function endChk() {
  // clock went back (reset here or on another phone): ask again at the next full time
  if (sec < MT) window._endAt = window._endW = window._endNo = 0;
  var el = $("eo"),
    show = run && sec >= MT && sec >= (window._endAt || 0) && !window._endNo;
  if (show && el.style.display !== "flex") {
    $("eosc").textContent = score("w") + " - " + score("b");
    var pk = $("eopk");
    if (pk) pk.hidden = score("w") !== score("b");
    el.style.display = "flex";
    if (!window._endW) {
      window._endW = 1;
      try {
        ac &&
          whistle(ac, ac.currentTime + 0.02, [
            [0, 0.5],
            [0.7, 0.5],
            [1.4, 1.5],
          ]);
      } catch (e) {}
      try {
        navigator.vibrate && navigator.vibrate([500, 200, 500, 200, 900]);
      } catch (e) {}
    }
  } else if (!show && el.style.display === "flex") el.style.display = "none";
  var g = $("go");
  if (g) g.classList.toggle("ended", !run && sec >= MT);
}
$("eoc").onclick = function () {
  run = false;
  clearInterval(tm);
  unlock();
  base = MT * 1000;
  sec = MT;
  $("go").textContent = "Match ended";
  $("eo").style.display = "none";
  save(true);
  upd();
  endChk();
};
// +2 min: keep playing, ask again 2 minutes later
$("eok").onclick = function () {
  window._endAt = sec + 120;
  $("eo").style.display = "none";
};
// draw → end the match and go straight to penalties
if ($("eopk")) $("eopk").onclick = function () {
  $("eoc").onclick();
  if (window.klOpenPk) klOpenPk();
};
setInterval(endChk, 1000);
var FORMS5 = {
  5: {
    pos: ["P1", "P2", "P3", "P4"],
    xy: { P1: [30, 24], P2: [70, 24], P3: [30, 60], P4: [70, 60] },
  },
};
var FORMS7 = {
  "2-3-1": {
    pos: ["ST", "LM", "CM", "RM", "LB", "RB"],
    xy: {
      ST: [50, 12],
      LM: [16, 38],
      CM: [50, 42],
      RM: [84, 38],
      LB: [30, 66],
      RB: [70, 66],
    },
  },
  "3-2-1": {
    pos: ["ST", "LCM", "RCM", "LCB", "CB", "RCB"],
    xy: {
      ST: [50, 12],
      LCM: [32, 38],
      RCM: [68, 38],
      LCB: [20, 66],
      CB: [50, 70],
      RCB: [80, 66],
    },
  },
  "3-1-2": {
    pos: ["LS", "RS", "CM", "LCB", "CB", "RCB"],
    xy: {
      LS: [33, 14],
      RS: [67, 14],
      CM: [50, 40],
      LCB: [20, 66],
      CB: [50, 70],
      RCB: [80, 66],
    },
  },
  "2-2-2": {
    pos: ["LS", "RS", "LCM", "RCM", "LB", "RB"],
    xy: {
      LS: [33, 14],
      RS: [67, 14],
      LCM: [30, 40],
      RCM: [70, 40],
      LB: [28, 66],
      RB: [72, 66],
    },
  },
};
var FORMS = {
  "4-3-3": {
    pos: ["LW", "ST", "RW", "LCM", "CM", "RCM", "LB", "LCB", "RCB", "RB"],
    xy: {
      LW: [16, 14],
      ST: [50, 14],
      RW: [84, 14],
      LCM: [24, 40],
      CM: [50, 40],
      RCM: [76, 40],
      LB: [14, 66],
      LCB: [37, 66],
      RCB: [63, 66],
      RB: [86, 66],
    },
  },
  "4-4-2": {
    pos: ["LS", "RS", "LM", "LCM", "RCM", "RM", "LB", "LCB", "RCB", "RB"],
    xy: {
      LS: [35, 14],
      RS: [65, 14],
      LM: [12, 40],
      LCM: [38, 40],
      RCM: [62, 40],
      RM: [88, 40],
      LB: [14, 66],
      LCB: [37, 66],
      RCB: [63, 66],
      RB: [86, 66],
    },
  },
  "3-5-2": {
    pos: ["LS", "RS", "LM", "LCM", "CM", "RCM", "RM", "LCB", "CB", "RCB"],
    xy: {
      LS: [35, 14],
      RS: [65, 14],
      LM: [10, 34],
      LCM: [30, 40],
      CM: [50, 40],
      RCM: [70, 40],
      RM: [90, 34],
      LCB: [25, 66],
      CB: [50, 66],
      RCB: [75, 66],
    },
  },
  "4-2-3-1": {
    pos: ["ST", "LAM", "CAM", "RAM", "LDM", "RDM", "LB", "LCB", "RCB", "RB"],
    xy: {
      ST: [50, 14],
      LAM: [16, 26],
      CAM: [50, 29],
      RAM: [84, 26],
      LDM: [34, 47],
      RDM: [66, 47],
      LB: [14, 66],
      LCB: [37, 66],
      RCB: [63, 66],
      RB: [86, 66],
    },
  },
  "3-4-3": {
    pos: ["LW", "ST", "RW", "LM", "LCM", "RCM", "RM", "LCB", "CB", "RCB"],
    xy: {
      LW: [16, 14],
      ST: [50, 14],
      RW: [84, 14],
      LM: [10, 40],
      LCM: [37, 40],
      RCM: [63, 40],
      RM: [90, 40],
      LCB: [25, 66],
      CB: [50, 66],
      RCB: [75, 66],
    },
  },
};
var FORMS11 = FORMS;
var SIZES = { 5: FORMS5, 7: FORMS7, 11: FORMS11 };
FORMS = Object.assign({}, FORMS5, FORMS7, FORMS11);
function esc2(x) {
  return String(x == null ? "" : x).replace(/[&<>"']/g, function (c) {
    return "&#" + c.charCodeAt(0) + ";";
  });
}
/* ===== 2-create.js ===== */
// KoraLog: rotation generator glue + home screen + create-match screen
/* ---------- rotation generator ---------- */

var _gw = null,
  _gid = 0,
  _gcb = {};
function genAsync() {
  var args = [].slice.call(arguments);
  return new Promise(function (res) {
    try {
      if (!_gw) {
        var src =
          [assignDP, lineOf, genTeam].map(String).join("\n") +
          "\nonmessage=function(e){var r;try{r=genTeam.apply(null,e.data.a)}catch(x){r={err:'Build failed: '+x.message}}postMessage({id:e.data.id,r:r})}";
        _gw = new Worker(
          URL.createObjectURL(new Blob([src], { type: "text/javascript" })),
        );
        _gw.onmessage = function (e) {
          var cb = _gcb[e.data.id];
          delete _gcb[e.data.id];
          cb && cb(e.data.r);
        };
        _gw.onerror = function () {
          var cbs = _gcb;
          _gcb = {};
          _gw = null;
          window._noW = 1;
          Object.keys(cbs).forEach(function (k) {
            cbs[k]({ err: "retry" });
          });
        };
      }
      if (window._noW) throw 0;
      var id = ++_gid,
        to = setTimeout(function () {
          if (_gcb[id]) {
            delete _gcb[id];
            res({ err: "Building took too long. Try again." });
          }
        }, 45000);
      _gcb[id] = function (r) {
        clearTimeout(to);
        if (r && r.err === "retry")
          return setTimeout(function () {
            res(genTeam.apply(null, args));
          }, 30);
        res(r);
      };
      _gw.postMessage({ id: id, a: args });
    } catch (x) {
      setTimeout(function () {
        res(genTeam.apply(null, args));
      }, 30);
    }
  });
}

/* ---------- home / create UI ---------- */
var CR = {
  iv: 10,
  ms: 0,
  rg: false,
  sz: "11",
  f: "4-3-3",
  t: "w",
  teams: { w: { gk: "", pl: [] }, b: { gk: "", pl: [] } },
};
function blank(n) {
  var a = [];
  for (var i = 0; i < n; i++) a.push({ n: "", p: [] });
  return a;
}
CR.teams.w.pl = blank(12);
CR.teams.b.pl = blank(12);
document.addEventListener(
  "click",
  function (e) {
    var b = e.target.closest(".arb");
    if (b) {
      e.preventDefault();
      e.stopPropagation();
      b.textContent = "…";
      var av = b.dataset.v === "1" ? "true" : "null";
      Promise.all([
        fetch(FB + "/matches/" + b.dataset.a + "/setup/arch.json", {
          method: "PUT",
          body: av,
        }),
        fetch(FB + "/list/" + b.dataset.a + "/arch.json", {
          method: "PUT",
          body: av,
        }),
      ]).then(function () {
        homeList();
      });
      return;
    }
    if (e.target.id === "arT") {
      window._showArch = !window._showArch;
      homeList();
    }
  },
  true,
);
function lsum(m) {
  var st = m.setup || {},
    ev = Array.isArray(m.ev) ? m.ev : m.ev ? Object.values(m.ev) : [];
  return {
    name: st.name,
    by: st.by,
    size: st.size || "11",
    f: st.f,
    at: st.at || 0,
    arch: st.arch || null,
    sw: ev.filter(function (e) {
      return e && e.t === "g" && e.k === "w";
    }).length,
    sk: ev.filter(function (e) {
      return e && e.t === "g" && e.k === "b";
    }).length,
  };
}
function getList() {
  return getJ(FB + "/list.json")
    .then(function (L) {
      if (L) return L;
      return fetch(FB + "/matches.json")
        .then(function (r) {
          return r.json();
        })
        .then(function (all) {
          var o = {};
          Object.keys(all || {}).forEach(function (id) {
            if (all[id] && all[id].setup) o[id] = lsum(all[id]);
          });
          if (Object.keys(o).length)
            fetch(FB + "/list.json", {
              method: "PUT",
              body: JSON.stringify(o),
            }).catch(function () {});
          return o;
        });
    });
}
if (!MID)
  setInterval(function () {
    if (!document.hidden && !$("hv").hidden) homeList();
  }, 30000);
function homeList() {
  $("hl").innerHTML = '<div class="hm">Loading…</div>';
  getList()
    .then(function (all) {
      all = all || {};
      if (!all.boudy) {
        all.boudy = {
          name: "Match 1",
          by: "Boudy",
          size: "11",
          f: "4-3-3",
          at: 1764547200000,
        };
        try {
          fetch(FB + "/list/boudy.json", {
            method: "PUT",
            body: JSON.stringify(all.boudy),
          }).catch(function () {});
        } catch (e) {}
      }
      var h = "",
        legH = "";
      var nArch = 0,
        nLive = 0,
        nAll = 0,
        liveH = "",
        restH = "";
      function stOf(st) {
        var mt = (st.mt || 5400) * 1000,
          ms = st.run
            ? (st.base || 0) + Date.now() - (st.t0 || Date.now())
            : st.base || 0;
        if (ms >= mt && (st.base || 0) > 0) return { k: "ft", t: "Full time" };
        if (st.run)
          return {
            k: "live",
            t: "LIVE " + Math.min(Math.floor(ms / 60000), mt / 60000) + "'",
          };
        if (ms > 0)
          return { k: "pause", t: "Paused " + Math.floor(ms / 60000) + "'" };
        return null;
      }
      Object.keys(all || {})
        .sort(function (a, b) {
          return (all[b].at || 0) - (all[a].at || 0);
        })
        .forEach(function (id) {
          var st = all[id];
          if (!st) return;
          if (!!st.arch !== !!window._showArch) {
            if (st.arch) nArch++;
            return;
          }
          nAll++;
          var SS = stOf(st),
            hh0 = h;
          h = "";
          h +=
            '<a class="mc mc2" href="#m=' +
            esc2(id) +
            '"><div class="mcl"><b>' +
            esc2(st.name) +
            '</b><div class="mtags"><span>' +
            esc2((st.size || "11") + "-a-side") +
            "</span>" +
            (st.f && st.f !== "5" ? "<span>" + esc2(st.f) + "</span>" : "") +
            "<span>" +
            new Date(st.at).toLocaleDateString(undefined, {
              day: "numeric",
              month: "short",
            }) +
            "</span></div><small>by " +
            esc2(st.by) +
            '</small></div><div class="mcr"><span class="ms"><i class="td tw"></i>' +
            (st.sw || 0) +
            "<em>–</em>" +
            (st.sk || 0) +
            '<i class="td tb"></i></span><button class="arb" data-a="' +
            esc2(id) +
            '" data-v="' +
            (st.arch ? 0 : 1) +
            '">' +
            (st.arch ? "Restore" : "Archive") +
            "</button></div>" +
            (SS
              ? '<span class="mst ' +
                SS.k +
                '">' +
                (SS.k === "live" ? "<i></i>" : "") +
                SS.t +
                "</span>"
              : "") +
            "</a>";
          if (SS && SS.k === "live") {
            nLive++;
            liveH += h;
          } else restH += h;
          h = hh0;
        });
      h +=
        (liveH ? '<div class="hsec live"><i></i>Live now</div>' + liveH : "") +
        '<div class="hsec">' +
        (liveH ? "Other matches" : "Recent") +
        "</div>" +
        restH +
        (window._showArch ? "" : legH);
      try {
        $("hsub").textContent = nAll
          ? nAll +
            " match" +
            (nAll > 1 ? "es" : "") +
            (nLive ? " · " + nLive + " live now" : "")
          : "";
      } catch (e) {}
      if (window._showArch)
        h =
          '<button class="arT" id="arT">‹ Back to matches</button>' +
          h.replace(/<a class="mc" href="#m=boudy">[\s\S]*?<\/a>/, "");
      else if (nArch)
        h +=
          '<button class="arT" id="arT">Archived matches (' +
          nArch +
          ")</button>";
      if (h.indexOf('class="mc') < 0 && !window._showArch && !nArch)
        h +=
          '<div class="hempty"><b>No matches yet</b><span>Create your first match — it takes a minute.</span></div>';
      $("hl").innerHTML = h;
    })
    .catch(function () {
      $("hl").innerHTML = '<div class="hm">Could not load matches</div>';
    });
}
function curPos() {
  var p = FORMS[CR.f].pos.slice();
  if (CR.rg) p.push("GK");
  return p;
}
function lateRow(p, i) {
  var K = Math.min(LP, Math.floor(sec / PS)),
    cur = p.from > 0 ? +p.from : 0,
    opts = [0];
  for (var k = K + 1; k <= LP && opts.length < 6; k++) opts.push(k);
  opts.push(LP + 1);
  return (
    '<div class="vrow vlate"><div><b>Late</b><small>When he gets here. Late players don\'t need 70\'</small></div></div><div class="chips lch">' +
    opts
      .map(function (k) {
        var on = k === 0 ? !cur : cur === k || (k === LP + 1 && cur > LP);
        return '<button data-lf="' + k + '" data-li="' + i + '" class="' + (on ? "on" : "") + '">' + (k === 0 ? "On time" : k > LP ? "Not here" : k * PM + "'") + "</button>";
      })
      .join("") +
    "</div>"
  );
}
function moreOpts(p, i, ed) {
  var adv = (p.off != null && p.off !== "") || p.lock || p.sb || (ed && p.from > 0);
  var opts = OFFV()
    .map(function (v) {
      return (
        '<option value="' +
        v +
        '"' +
        (String(p.off == null ? "" : p.off) === v ? " selected" : "") +
        ">" +
        (v === ""
          ? "Auto"
          : v === "0"
            ? "Never"
            : v + (v === "1" ? " time" : " times")) +
        "</option>"
      );
    })
    .join("");
  return (
    '<details class="vmore"' +
    (ed || adv || window["_mo" + i] ? " open" : "") +
    ' data-mo="' +
    i +
    '"><summary>⚙ More' +
    (adv ? " <b>•</b>" : "") +
    '</summary><div class="vrow"><div><b>Times on the bench</b><small>Auto = the app decides fairly</small></div><select class="offs" data-i="' +
    i +
    '">' +
    opts +
    '</select></div><div class="vrow"><div><b>Play main position only</b><small>He never moves to his other positions</small></div><button class="vlk' +
    (p.lock ? " on" : "") +
    '" data-l="' +
    i +
    '"><span class="sw"></span></button></div>' +
    (ed && !FIVE ? lateRow(p, i) : "") +
    (typeof sec === "undefined" || !(sec > 0)
      ? '<div class="vrow"><div><b>Starts on the bench</b><small>He is not in the starting lineup</small></div><button class="vlk' +
        (p.sb ? " on" : "") +
        '" data-sb="' +
        i +
        '"><span class="sw"></span></button></div>'
      : "") +
    (p.p && p.p.length >= 2 && p.p[0] !== "ANY"
      ? '<div class="vrow"><div><b>Plays more as</b><small>How his time is split between his positions</small></div><select class="mps" data-i="' +
        i +
        '"><option value=""' +
        (!p.mp ? " selected" : "") +
        '>Auto</option><option value="main"' +
        (p.mp === "main" ? " selected" : "") +
        ">Mostly " +
        p.p[0] +
        '</option><option value="even"' +
        (p.mp === "even" ? " selected" : "") +
        ">Even split</option></select></div>"
      : "") +
    "</details>"
  );
}
function crRender() {
  var f = { pos: curPos() },
    t = CR.teams[CR.t];
  $("cv").classList.toggle("five", CR.sz === "5");
  $("civ").innerHTML = [5, 10, 15]
    .map(function (v) {
      return (
        '<button data-v="' +
        v +
        '" class="' +
        (CR.iv === v ? "on" : "") +
        '">' +
        v +
        " min</button>"
      );
    })
    .join("");
  $("cms").innerHTML = [0, 1, 2, 3]
    .map(function (v) {
      return (
        '<button data-m="' +
        v +
        '" class="' +
        (CR.ms === v ? "on" : "") +
        '">' +
        (v ? v : "Whole bench") +
        "</button>"
      );
    })
    .join("");
  [].forEach.call($("gkt").children, function (b) {
    b.classList.toggle("on", (b.dataset.g === "1") === CR.rg);
  });
  $("cgkl").hidden = CR.rg;
  $("csz").innerHTML = ["5", "7", "11"]
    .map(function (z) {
      return (
        '<button data-z="' +
        z +
        '" class="' +
        (z === CR.sz ? "on" : "") +
        '">' +
        { 5: "5-a-side", 7: "7-a-side", 11: "11-a-side" }[z] +
        "</button>"
      );
    })
    .join("");
  $("cf1").innerHTML = Object.keys(SIZES[CR.sz])
    .map(function (k) {
      return (
        '<button data-f="' +
        k +
        '" class="' +
        (k === CR.f ? "on" : "") +
        '">' +
        k +
        "</button>"
      );
    })
    .join("");
  [].forEach.call($("ctm").children, function (b) {
    b.classList.toggle("on", b.dataset.t === CR.t);
  });
  $("cgk").value = t.gk;
  $("cpl").innerHTML = t.pl
    .map(function (p, i) {
      return (
        '<div class="pr2' +
        (p.n.trim() ? "" : " empty") +
        '"><div class="prh"><span class="pnum">' +
        (i + 1) +
        '</span><input data-i="' +
        i +
        '" autocomplete="off" autocapitalize="words" class="pn" placeholder="Player ' +
        (i + 1) +
        '" value="' +
        esc2(p.n) +
        '">' +
        "" +
        '<button class="px" data-x="' +
        i +
        '" aria-label="Remove">✕</button></div><div class="chips">' +
        f.pos
          .concat(posGroups(f.pos))
          .concat(["ANY"])
          .map(function (q) {
            var k = p.p.indexOf(q);
            return (
              '<button data-i="' +
              i +
              '" data-q="' +
              q +
              '" class="' +
              (k >= 0 ? "on" : "") +
              (q === "ANY" ? " any" : GRPS[q] ? " grp" : "") +
              '">' +
              (k >= 0 && q !== "ANY" ? "<i>" + (k + 1) + "</i>" : "") +
              posLabel(q) +
              "</button>"
            );
          })
          .join("") +
        "</div>" +
        moreOpts(p, i) +
        "</div>"
      );
    })
    .join("");
  cnt();
}
function cnt() {
  var S = curPos().length,
    n = CR.teams[CR.t].pl.filter(function (p) {
      return p.n.trim();
    }).length;
  $("ccount").textContent =
    n +
    " players · " +
    (n > S
      ? n - S + " on bench each period"
      : n === S
        ? "no subs"
        : "need " + (S - n) + " more");
}
function crErr(m) {
  $("cerr").textContent = m || "";
}
function build() {
  var out = {},
    f = { pos: curPos() };
  if (CR.sz === "5") {
    CR.iv = 5;
    CR.ms = 1;
    ["w", "b"].forEach(function (t) {
      CR.teams[t].pl.forEach(function (p) {
        p.p = ["ANY"];
      });
    });
  }
  for (var t in CR.teams) {
    var tm = CR.teams[t],
      pl = tm.pl
        .filter(function (p) {
          return p.n.trim();
        })
        .map(function (p) {
          return {
            n: p.n.trim(),
            off: p.off,
        sb: p.sb,
            lock: p.lock || undefined,
            p: p.p.filter(function (q) {
              return q === "ANY" || f.pos.indexOf(q) >= 0;
            }),
          };
        });
    var tn2 = t === "w" ? "White" : "Black";
    var S = f.pos.length;
    if (pl.length < S)
      return { err: tn2 + ": need at least " + S + " outfield players" };
    var dup = pl
      .map(function (p) {
        return p.n.toLowerCase();
      })
      .filter(function (n, i, a) {
        return a.indexOf(n) !== i;
      });
    if (dup.length) return { err: tn2 + ": duplicate name " + dup[0] };
    var bad = pl.filter(function (p) {
      return (
        p.p[0] !== "ANY" && !p.p.some(isGrp) && (p.p.length < (p.lock ? 1 : 2) || p.p.length > 3)
      );
    });
    if (bad.length)
      return {
        err: tn2 + ": " + bad[0].n + " needs 2 or 3 positions, or Any position",
      };
    out[t] = {
      pl: pl,
      tn: tn2,
      gk: CR.rg ? "" : tm.gk.trim() || "GK",
      dot: t === "w" ? "#fff" : "#25282a",
    };
  }
  var o = {
    mb: CR.sz === "11" ? Math.floor((90 - 70) / CR.iv) : null,
    mbm: 70,
    five: CR.sz === "5",
    np: Math.round((CR.sz === "5" ? 60 : 90) / CR.iv),
    m: CR.ms,
    ms: Math.max(2, Math.ceil(20 / CR.iv)),
  };
  return Promise.all(
    ["w", "b"].map(function (t) {
      return genAsync(out[t].pl, f.pos, 100, null, o);
    }),
  ).then(function (gs) {
    var r = {};
    for (var i = 0; i < 2; i++) {
      var t = ["w", "b"][i],
        g = gs[i];
      if (g.err) return { err: out[t].tn + ": " + g.err };
      g.plan.gk = out[t].gk;
      g.plan.dot = out[t].dot;
      r[t] = { plan: g.plan, players: out[t].pl };
    }
    return r;
  });
}
function preview(res) {
  var h = "";
  ["w", "b"].forEach(function (t) {
    var p = res[t].plan,
      POSL = curPos();
    h +=
      '<div class="pv"><div class="sogt">' +
      (t === "w" ? "White" : "Black") +
      '</div><table class="at"><tr><th>Player</th><th>Min</th><th>Positions</th></tr>' +
      p.all
        .map(function (n) {
          var mins = 0,
            ps = {};
          POSL.forEach(function (q) {
            p[q].forEach(function (x) {
              if (x === n) {
                mins += CR.iv;
                ps[q] = (ps[q] || 0) + CR.iv;
              }
            });
          });
          return (
            "<tr><td><b>" +
            esc2(n) +
            "</b></td><td>" +
            mins +
            "</td><td>" +
            (CR.sz === "5"
              ? ps.GK
                ? "GK " + ps.GK + "'"
                : "—"
              : Object.keys(ps)
                  .map(function (q) {
                    return q + " " + ps[q] + "'";
                  })
                  .join(" · ")) +
            "</td></tr>"
          );
        })
        .join("") +
      "</table></div>";
  });
  $("cpv").innerHTML = h;
}
var LAST = null;
function saveRost(pl) {
  var rp = {};
  pl.forEach(function (p) {
    if (p.n) rp[rkey(p.n)] = { n: p.n, p: p.p, lock: p.lock || null };
  });
  try {
    var g = JSON.parse(localStorage.getItem("kl_rgone") || "[]").filter(function (x) { return !rp[x]; });
    localStorage.setItem("kl_rgone", JSON.stringify(g));
  } catch (e) {}
  fetch(rosterU(), {
    method: "PATCH",
    body: JSON.stringify(rp),
  }).catch(function () {});
}
var ROST = {};
function rkey(n) {
  return n
    .trim()
    .toLowerCase()
    .replace(/[.$#\[\]\/]/g, "_");
}
// each organiser keeps his own player list (by account, or by phone if not signed in)
function rosterU() {
  return FB + "/rosters/" + (myUid() || "anon") + ".json";
}
function loadRost() {
  authGet()
    .then(function () {
      return fetch(rosterU()).then(function (r) { return r.ok ? r.json() : null; });
    })
    .then(function (o) {
      if (o) return o;
      // first time: start from the old shared list, then keep it as mine
      return fetch(FB + "/roster.json")
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (g) {
          if (g && myUid()) fetch(rosterU(), { method: "PUT", body: JSON.stringify(g) }).catch(function () {});
          return g;
        });
    })
    .then(function (o) {
      ROST = o || {};
      // names the organiser merged/deleted stay gone even if the server copy is stale
      try {
        var gone = JSON.parse(localStorage.getItem("kl_rgone") || "[]");
        gone.forEach(function (k) {
          if (ROST[k]) {
            delete ROST[k];
            fetch(rosterU().replace(".json", "/" + encodeURIComponent(k) + ".json"), { method: "DELETE" }).catch(function () {});
          }
        });
      } catch (e) {}
      $("rost").innerHTML = Object.keys(ROST)
        .map(function (k) {
          return (
            '<option value="' +
            esc2(ROST[k].n) +
            '">' +
            esc2((ROST[k].p || []).join(" ")) +
            "</option>"
          );
        })
        .join("");
    })
    .catch(function () {});
}
var PRAC_N = ["Ahmed", "Omar", "Mostafa", "Karim", "Youssef", "Hassan", "Mahmoud", "Ali", "Tarek", "Ziad", "Amr", "Hossam", "Sherif", "Mazen", "Adham", "Seif", "Khaled", "Marwan", "Ibrahim", "Nour", "Hamza", "Yassin", "Fady", "Walid"];
function initHome() {
  document.body.classList.add("homeon");
  homeList();
  crRender();
  loadRost();
  // practice match: sample players, saved on this phone only, anyone can try it
  var pb = document.createElement("button");
  pb.id = "hprac";
  pb.className = "hprac";
  pb.textContent = "🧪 Practice match";
  (function put() { var w = document.querySelector("#hv .hact"); if (w) w.appendChild(pb); else setTimeout(put, 200); })();
  pb.onclick = function () {
    window._practice = 1;
    try { localStorage.removeItem("kl_practice"); } catch (e) {}
    var N = PRAC_N;
    CR.sz = "11"; CR.f = "4-3-3"; CR.iv = 10; CR.ms = 0;
    CR.teams.w.pl = N.slice(0, 12).map(function (n) { return { n: n, p: ["ANY"] }; });
    CR.teams.b.pl = N.slice(12, 24).map(function (n) { return { n: n, p: ["ANY"] }; });
    $("cname").value = "Practice";
    $("cby").value = (myAcc() && myAcc().name) || "Me";
    try { crRender(); } catch (e) {}
    $("hv").hidden = true;
    $("cv").hidden = false;
    window.scrollTo(0, 0);
    setTimeout(function () { var g = $("cgen"); if (g) g.click(); }, 300);
  };
  $("hnew").onclick = function () {
    window._practice = 0;
    var ac = myAcc();
    if (ac && ac.name && !$("cby").value.trim()) $("cby").value = ac.name;
    $("hv").hidden = true;
    $("cv").hidden = false;
    window.scrollTo(0, 0);
  };
  $("cback").onclick = function () {
    klDraftSave();
    $("cv").hidden = true;
    $("hv").hidden = false;
    document.querySelectorAll(".kdraft").forEach(function (x) { x.remove(); });
    var hl = $("hl");
    if (hl && !hl.querySelector(".kdraft")) hl.insertAdjacentHTML("afterbegin", klDraftCard());
  };
  $("gkt").onclick = function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    CR.rg = b.dataset.g === "1";
    if (CR.sz === "5")
      ["w", "b"].forEach(function (t) {
        var pl = CR.teams[t].pl.filter(function (p) {
          return p.n.trim();
        });
        while (pl.length < (CR.rg ? 6 : 5)) pl.push({ n: "", p: [] });
        CR.teams[t].pl = pl;
      });
    ["w", "b"].forEach(function (t) {
      CR.teams[t].pl.forEach(function (p) {
        p.p = p.p.filter(function (q) {
          return q !== "GK";
        });
      });
    });
    LAST = null;
    $("cpv").innerHTML = "";
    $("csave").hidden = true;
    crRender();
  };
  $("csz").onclick = function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    CR.sz = b.dataset.z;
    if (CR.sz === "5") {
      CR.iv = 5;
      CR.ms = 1;
    } else if (CR.ms === 1 && CR.iv === 5) {
      CR.iv = 10;
      CR.ms = 0;
    }
    CR.f = Object.keys(SIZES[CR.sz])[0];
    var d = { 5: CR.rg ? 6 : 5, 7: 9, 11: 12 }[CR.sz];
    ["w", "b"].forEach(function (t) {
      var pl = CR.teams[t].pl;
      pl.forEach(function (p) {
        p.p = [];
      });
      var named = pl.filter(function (p) {
        return p.n.trim();
      });
      while (named.length < d) named.push({ n: "", p: [] });
      CR.teams[t].pl = named;
    });
    // practice match: refill the sample players for the new size and build straight away
    if (window._practice) {
      var N = PRAC_N, h = d;
      CR.teams.w.pl = N.slice(0, h).map(function (n) { return { n: n, p: ["ANY"] }; });
      CR.teams.b.pl = N.slice(12, 12 + h).map(function (n) { return { n: n, p: ["ANY"] }; });
    }
    LAST = null;
    $("cpv").innerHTML = "";
    $("csave").hidden = true;
    crRender();
    if (window._practice) (function go() { var g = $("cgen"); if (!g) return; if (g.disabled) return setTimeout(go, 300); g.click(); })();
  };
  $("cf1").onclick = function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    CR.f = b.dataset.f;
    ["w", "b"].forEach(function (t) {
      CR.teams[t].pl.forEach(function (p) {
        p.p = p.p.filter(function (q) {
          return FORMS[CR.f].pos.indexOf(q) >= 0;
        });
      });
    });
    LAST = null;
    $("cpv").innerHTML = "";
    crRender();
  };
  $("ctm").onclick = function (e) {
    var b = e.target.closest("button");
    if (b) {
      CR.t = b.dataset.t;
      crRender();
    }
  };
  $("cgk").oninput = function () {
    CR.teams[CR.t].gk = this.value;
  };
  $("cpl").oninput = function (e) {
    if (e.target.classList.contains("pn")) {
      CR.teams[CR.t].pl[+e.target.dataset.i].n = e.target.value;
      var pr = e.target.closest(".pr2");
      if (pr) pr.classList.toggle("empty", !e.target.value.trim());
      LAST = null;
      cnt();
    }
  };
  $("cpl").onclick = function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    var pl = CR.teams[CR.t].pl;
    if (b.dataset.x != null) {
      pl.splice(+b.dataset.x, 1);
      LAST = null;
      crRender();
      return;
    }
    if (b.dataset.sb != null) {
      pl[+b.dataset.sb].sb = !pl[+b.dataset.sb].sb;
      LAST = null;
      crRender();
      return;
    }
    if (b.dataset.l != null) {
      var pk = pl[+b.dataset.l];
      pk.lock = !pk.lock;
      LAST = null;
      crRender();
      return;
    }
    var p = pl[+b.dataset.i],
      q = b.dataset.q,
      k = p.p.indexOf(q);
    if (q === "ANY") {
      p.p = k >= 0 ? [] : ["ANY"];
    } else {
      p.p = p.p.filter(function (x) {
        return x !== "ANY";
      });
      k = p.p.indexOf(q);
      if (k >= 0) p.p.splice(k, 1);
      else {
        if (p.p.length >= 3) {
          crErr("Max 3 positions per player");
          return;
        }
        p.p.push(q);
      }
    }
    crErr("");
    LAST = null;
    crRender();
  };
  $("cpl").onchange = function (e) {
    if (e.target.classList.contains("pn")) {
      var pp = CR.teams[CR.t].pl[+e.target.dataset.i],
        rr = ROST[rkey(e.target.value)];
      if (rr && !pp.p.length) {
        var cp = curPos(),
          fp = (rr.p || []).filter(function (q) {
            return q === "ANY" || cp.indexOf(q) >= 0;
          });
        if (fp.length) {
          pp.n = rr.n;
          pp.p = fp;
          if (rr.lock) pp.lock = true;
          LAST = null;
          setTimeout(crRender, 0);
        }
      }
      return;
    }
    if (e.target.classList.contains("offs")) {
      CR.teams[CR.t].pl[+e.target.dataset.i].off =
        e.target.value === "" ? null : +e.target.value;
      LAST = null;
    }
    if (e.target.classList.contains("mps")) {
      CR.teams[CR.t].pl[+e.target.dataset.i].mp = e.target.value || null;
      LAST = null;
    }
  };
  $("civ").onclick = function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    CR.iv = +b.dataset.v;
    LAST = null;
    crRender();
  };
  $("cms").onclick = function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    CR.ms = +b.dataset.m;
    LAST = null;
    crRender();
  };
  /*IMPORT*/
  /* ---------- import lineup from screenshot (OCR) ---------- */
  function loadTess() {
    return new Promise(function (res, rej) {
      if (window.Tesseract) return res();
      var sc = document.createElement("script");
      sc.src =
        "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";
      sc.onload = function () {
        res();
      };
      sc.onerror = function () {
        rej();
      };
      document.head.appendChild(sc);
    });
  }
  function impMsg(t, c) {
    var el = $("cimpm");
    el.textContent = t;
    el.className = "impm" + (c ? " " + c : "");
  }
  $("cimp").onclick = function () {
    $("cimpf").click();
  };
  $("cimpf").onchange = function () {
    var f = this.files && this.files[0];
    this.value = "";
    if (!f) return;
    impMsg("Loading reader… (first time takes a few seconds)");
    loadTess()
      .then(function () {
        impMsg("Reading the picture…");
        return ocrBoth(f);
      })
      .then(function (L) {
        impApply(L);
      })
      .catch(function (e) {
        impMsg("Could not read the picture. Try a clearer screenshot.", "er");
      });
  };
  function prepImg(f) {
    return new Promise(function (res) {
      var u = URL.createObjectURL(f),
        im = new Image();
      im.onload = function () {
        var sc = Math.max(1, Math.min(2, 1600 / im.width)),
          c = document.createElement("canvas");
        c.width = im.width * sc;
        c.height = im.height * sc;
        var x = c.getContext("2d");
        x.drawImage(im, 0, 0, c.width, c.height);
        var d = x.getImageData(0, 0, c.width, c.height),
          a = d.data;
        for (var i = 0; i < a.length; i += 4) {
          var m = Math.min(a[i], a[i + 1], a[i + 2]),
            v = m > 170 ? 0 : 255;
          a[i] = a[i + 1] = a[i + 2] = v;
        }
        x.putImageData(d, 0, 0);
        URL.revokeObjectURL(u);
        c.toBlob(res);
      };
      im.onerror = function () {
        res(null);
      };
      im.src = u;
    });
  }
  function ocrBoth(f) {
    var W = null;
    return Tesseract.createWorker("eng+ara")
      .then(function (w) {
        W = w;
        return prepImg(f);
      })
      .then(function (pf) {
        return Promise.all([
          pf ? W.recognize(pf, {}, { blocks: true, text: true }) : null,
          W.recognize(f, {}, { blocks: true, text: true }),
        ]);
      })
      .then(function (rs) {
        W.terminate();
        var c = rs
          .filter(Boolean)
          .map(function (r) {
            return parseLineup(r.data);
          })
          .filter(Boolean);
        function n(L) {
          return L.rows.reduce(function (a, r) {
            return a + r.length;
          }, 0);
        }
        function ok(L) {
          var t = n(L);
          return [4, 5, 6, 7, 10, 11].indexOf(t) >= 0;
        }
        c.sort(function (a, b) {
          return ok(b) - ok(a) || n(b) + b.bench.length - n(a) - a.bench.length;
        });
        var B = c[0];
        if (B && B.rows.length && B.rows[0].length > 1)
          c.slice(1).forEach(function (o) {
            if (o.rows.length && o.rows[0].length === 1 && B.rows[0].length > 1)
              B.rows.unshift(o.rows[0]);
          });
        return B || null;
      });
  }
  function parseLineup(data) {
    var W = [];
    (data.words || []).forEach(function (w) {
      W.push(w);
    });
    if (!W.length && data.blocks)
      data.blocks.forEach(function (b) {
        b.paragraphs.forEach(function (p) {
          p.lines.forEach(function (l) {
            l.words.forEach(function (w) {
              W.push(w);
            });
          });
        });
      });
    var benchY = null;
    W.forEach(function (w) {
      if (/^bench$|^subs$|^substitutes$|^البدلاء$|^احتياط/i.test(w.text.trim()))
        benchY = w.bbox.y0;
    });
    var logoB = -1,
      maxY = W.reduce(function (a, w) {
        return Math.max(a, w.bbox.y1);
      }, 0);
    W.forEach(function (w) {
      if (/hagz|yalla/i.test(w.text) && w.bbox.y1 < maxY * 0.35)
        logoB = Math.max(logoB, w.bbox.y1);
    });
    W = W.filter(function (w) {
      return w.bbox.y0 > logoB;
    });
    var stop =
      /^(bench|subs|substitutes|yalla|hagz|vs|captain|gk|tonight|tell|spot|opens|kick-off|who's|white|black|bibs|levels|me|if|البدلاء|احتياطي?)$/i;
    var C = W.filter(function (w) {
      var t = w.text.replace(/[‎‏]/g, "").trim();
      w.t = t;
      var ar = /[\u0600-\u06FF]/.test(t);
      return (
        w.confidence >= (ar ? 60 : 60) &&
        (!ar || t.length >= 3) &&
        (ar || /^[A-Z]/.test(t) || w.confidence >= 85) &&
        (ar || t.length > 3 || w.confidence >= 80) &&
        t.length >= 2 &&
        !/^[A-Z]{1,2}$/.test(t) &&
        /^[A-Za-z؀-ۿ][A-Za-z0-9؀-ۿ.'_\-]*$/.test(t) &&
        !stop.test(t)
      );
    });
    if (!C.length) return null;
    var hs = C.map(function (w) {
        return w.bbox.y1 - w.bbox.y0;
      }).sort(function (a, b) {
        return a - b;
      }),
      mh = hs[Math.floor(hs.length / 2)];
    C = C.filter(function (w) {
      var h = w.bbox.y1 - w.bbox.y0;
      return h > mh * 0.6 && h < mh * 1.6;
    });
    C.sort(function (a, b) {
      return a.bbox.y0 + a.bbox.y1 - (b.bbox.y0 + b.bbox.y1);
    });
    var rows = [];
    C.forEach(function (w) {
      var yc = (w.bbox.y0 + w.bbox.y1) / 2,
        r = rows[rows.length - 1];
      if (r && Math.abs(r.y - yc) < mh * 0.8) r.w.push(w);
      else rows.push({ y: yc, w: [w] });
    });
    rows.forEach(function (r) {
      r.w.sort(function (a, b) {
        return a.bbox.x0 - b.bbox.x0;
      });
      var nm = [];
      r.w.forEach(function (w) {
        var l = nm[nm.length - 1];
        if (l && w.bbox.x0 - l.x1 < mh * 0.7) {
          l.t += " " + w.t;
          l.x1 = w.bbox.x1;
        } else nm.push({ t: w.t, x0: w.bbox.x0, x1: w.bbox.x1 });
      });
      r.n = nm;
    });
    var bench = [],
      pitch = [],
      midY =
        rows.reduce(function (a, r) {
          return a + r.y;
        }, 0) / Math.max(1, rows.length),
      bTop = benchY != null && benchY < midY;
    rows.forEach(function (r) {
      if (bTop && r.y < benchY - mh * 2.5) return;
      if (
        benchY != null &&
        (bTop ? r.y < benchY + mh * 4 : r.y > benchY - mh)
      )
        bench = bench.concat(
          r.n.map(function (x) {
            return x.t;
          }),
        );
      else pitch.push(r);
    });
    pitch.sort(function (a, b) {
      return b.y - a.y;
    });
    // Goalkeeper drawn at the top (pitch shown upside down): read from the top instead.
    if (
      pitch.length > 1 &&
      pitch[pitch.length - 1].n.length === 1 &&
      pitch[0].n.length > 1
    ) {
      // seen from the other goal: top/bottom AND left/right are swapped
      pitch.reverse();
      pitch.forEach(function (r) { r.n.reverse(); });
      var flipX = true;
    }
    // where each name sits across the pitch (0 = left edge, 100 = right edge)
    var xs0 = Infinity, xs1 = -Infinity;
    pitch.forEach(function (r) { r.n.forEach(function (x) { xs0 = Math.min(xs0, x.x0); xs1 = Math.max(xs1, x.x1); }); });
    return {
      rows: pitch.map(function (r) {
        return r.n.map(function (x) {
          return x.t;
        });
      }),
      xs: pitch.map(function (r) {
        return r.n.map(function (x) {
          var xp = xs1 > xs0 ? Math.round((((x.x0 + x.x1) / 2) - xs0) / (xs1 - xs0) * 100) : 50;
          return flipX ? 100 - xp : xp;
        });
      }),
      bench: bench,
    };
  }
  function formRows(f) {
    var xy = FORMS[f].xy,
      ps = FORMS[f].pos.slice().sort(function (a, b) {
        return xy[b][1] - xy[a][1];
      }),
      rows = [];
    ps.forEach(function (q) {
      var r = rows[rows.length - 1];
      if (r && Math.abs(xy[r[0]][1] - xy[q][1]) < 8) r.push(q);
      else rows.push([q]);
    });
    rows.forEach(function (r) {
      r.sort(function (a, b) {
        return xy[a][0] - xy[b][0];
      });
    });
    return rows;
  }
  window._parseL = parseLineup;
  window._imp = function (L) {
    impApply(L);
  };
  function impApply(L) {
    window._lastL = L;
    if (!L || !L.rows.length)
      return impMsg(
        "No names found. Use a screenshot that shows the names clearly.",
        "er",
      );
    var rows = L.rows.slice(),
      gk = null;
    if (rows[0].length === 1) {
      gk = rows.shift()[0];
    }
    var out = rows.reduce(function (a, r) {
        return a + r.length;
      }, 0),
      sz = null;
    Object.keys(SIZES).forEach(function (z) {
      var any = Object.keys(SIZES[z])[0];
      if (SIZES[z][any].pos.length === out) sz = z;
    });
    if (!sz && gk) {
      var all = out + 1;
      Object.keys(SIZES).forEach(function (z) {
        var any = Object.keys(SIZES[z])[0];
        if (SIZES[z][any].pos.length === all) sz = z;
      });
    }
    var miss = !sz;
    if (!sz) sz = CR.sz;
    var cnt = rows
        .map(function (r) {
          return r.length;
        })
        .join("-"),
      f = null;
    Object.keys(SIZES[sz]).forEach(function (k) {
      if (
        formRows(k)
          .map(function (r) {
            return r.length;
          })
          .join("-") === cnt
      )
        f = f || k;
    });
    var tm = CR.teams[CR.t],
      tot = {},
      seen = {};
    [].concat
      .apply([], rows)
      .concat(L.bench)
      .concat(gk ? [gk] : [])
      .forEach(function (n) {
        var k = n.toLowerCase();
        tot[k] = (tot[k] || 0) + 1;
      });
    function uniq(n) {
      var k = n.toLowerCase();
      if (tot[k] < 2) return n;
      seen[k] = (seen[k] || 0) + 1;
      return n + " " + seen[k];
    }
    // no exact match (a name wasn't read): take the formation whose lines fit best
    if (!f) {
      var bestD = 1e9;
      Object.keys(SIZES[sz]).forEach(function (k) {
        var fk = formRows(k);
        if (fk.length !== rows.length) return;
        var d = 0;
        fk.forEach(function (r, i) { d += r.length >= rows[i].length ? r.length - rows[i].length : 99; });
        if (d < bestD) { bestD = d; CR.f = k; }
      });
      if (bestD < 99) var fitF = CR.f;
    }
    CR.sz = sz;
    CR.f = f || fitF || Object.keys(SIZES[sz])[0];
    var fr = formRows(CR.f),
      pl = [];
    if (f) {
      rows.forEach(function (r, i) {
        r.forEach(function (n, j) {
          pl.push({ n: uniq(n), p: [fr[i][j]] });
        });
      });
    } else if (L.xs && rows.length === fr.length) {
      // a name was missed in some row: still put everyone in his own line,
      // at the free spot closest to where he stands in the picture
      var xyF = FORMS[CR.f].xy, xsR = L.xs.slice(L.xs.length - rows.length);
      rows.forEach(function (r, i) {
        var free = fr[i].slice();
        r.forEach(function (n, j) {
          var x = xsR[i] && xsR[i][j] != null ? xsR[i][j] : 50, best = null, bd = 1e9;
          free.forEach(function (q) { var dd = Math.abs(xyF[q][0] - x); if (dd < bd) { bd = dd; best = q; } });
          if (best) free.splice(free.indexOf(best), 1);
          pl.push({ n: uniq(n), p: best ? [best] : [] });
        });
      });
    } else {
      var flat = [].concat.apply([], fr),
        names = [].concat.apply([], rows);
      names.forEach(function (n, i) {
        pl.push({ n: uniq(n), p: flat[i] ? [flat[i]] : [] });
      });
    }
    if (gk) {
      if (CR.rg) pl.unshift({ n: uniq(gk), p: ["GK"] });
      else tm.gk = gk;
    }
    L.bench.forEach(function (n) {
      pl.push({ n: uniq(n), p: [], sb: CR.sz === "5" ? undefined : 1 });
    });
    tm.pl = pl;
    LAST = null;
    crRender();
    if (!CR.rg && gk) $("cgk").value = gk;
    impMsg(
      CR.sz === "5"
        ? "✓ " +
            pl.length +
            " players" +
            (gk ? " · goalkeeper " + gk : "") +
            (miss ? " (check the list)" : "") +
            ". Check the names, then Build rotation."
        : "✓ " +
            pl.length +
            " players · " +
            CR.f +
            (miss
              ? " (count didn't match a match type — check the list)"
              : f
                ? ""
                : " (formation guessed)") +
            ". Check the names, then tap a 2nd position for each player.",
      "ok",
    );
  }

  $("cadd").onclick = function () {
    CR.teams[CR.t].pl.push({ n: "", p: [] });
    crRender();
  };
  $("cgen").onclick = function () {
    crErr("");
    if (!$("cname").value.trim()) return crErr("Enter a match name");
    if (!$("cby").value.trim()) return crErr("Enter your name");
    $("cgen").textContent = "Building…";
    var bb = $("cgen");
    bb.disabled = true;
    var szAt = CR.sz + "|" + CR.f;
    Promise.resolve(build()).then(function (r) {
      bb.disabled = false;
      $("cgen").textContent = "Build rotation";
      // size or formation changed while this was building: this result is for the old one
      if (szAt !== CR.sz + "|" + CR.f) return;
      if (r.err) {
        crErr(r.err);
        return;
      }
      LAST = r;
      preview(r);
      $("csave").hidden = false;
      $("cpv").scrollIntoView({ behavior: "smooth" });
    });
  };
  $("csave").onclick = function () {
    if (!LAST) return;
    var id = (window._practice ? "practice_" : "") + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      f = FORMS[CR.f];
    var setup = {
      five: CR.sz === "5" ? 1 : null,
      iv: CR.iv,
      ms: CR.ms,
      rg: CR.rg,
      size: CR.sz,
      name: $("cname").value.trim(),
      by: $("cby").value.trim(),
      pin: /^\d{4}$/.test($("cpin").value.trim()) ? pinH($("cpin").value.trim()) : null,
      at: Date.now(),
      f: CR.f,
      pos: curPos(),
      xy: Object.assign({ GK: [50, 88] }, f.xy),
      plan: { w: LAST.w.plan, b: LAST.b.plan },
      players: { w: LAST.w.players, b: LAST.b.players },
    };
    if (myUid()) setup.owner = myUid();
    if (window._practice) { setup.open = true; setup.practice = 1; setup.name = "🧪 " + setup.name; }
    try {
      if (setup.pin) localStorage.setItem("kl_ctl_pending", setup.pin);
    } catch (x) {}
    var rp = {};
    ["w", "b"].forEach(function (t) {
      (LAST[t].players || []).forEach(function (p) {
        if (p.n) rp[rkey(p.n)] = { n: p.n, p: p.p, lock: p.lock || null };
      });
    });
    if (!window._practice)
      fetch(rosterU(), {
        method: "PATCH",
        body: JSON.stringify(rp),
      }).catch(function () {});
    this.textContent = "Saving…";
    fetch(FB + "/matches/" + id + ".json", {
      method: "PUT",
      body: JSON.stringify({ setup: setup, plan: setup.plan, rev: 1 }),
    })
      .then(function (r) {
        if (!r.ok) throw 0;
        return fetch(FB + "/list/" + id + ".json", {
          method: "PUT",
          body: JSON.stringify(lsum({ setup: setup })),
        }).catch(function () {});
      })
      .then(function () {
        klDraftClear();
        location.hash = "m=" + id;
        location.reload();
      })
      .catch(function () {
        crErr("Could not save — check internet");
        $("csave").textContent = "Create match";
      });
  };
}
window.addEventListener("hashchange", function () {
  location.reload();
});

var LEGP = {
  w: {
    Oti: ["RB", "CM", "RW"],
    Yamen: ["RCB", "CM", "RW"],
    Bature: ["LCB", "LW", "CM"],
    Ibrahim: ["LB", "LCB"],
    Aly: ["RCM", "LW", "LB"],
    Mo: ["CM", "ST", "LW"],
    Saeed: ["LCM", "RCM", "LW"],
    Abdo: ["RW", "RB", "RCM"],
    Farouk: ["ST", "LCM"],
    Adam: ["LW", "CM", "RCB"],
    Iannis: ["ST", "RCM"],
    Amr: ["LW", "RW", "CM"],
  },
  b: {
    Abdelrahman: ["LW", "ST", "RW"],
    Marwan: ["ST", "RCB", "RCM"],
    Aly: ["RW", "CM", "RCB"],
    Ahmed: ["LCM", "RW", "ST"],
    Mohamed: ["CM", "RW", "RCB"],
    Nasr: ["RCM", "ST", "LW"],
    Elholandy: ["LB", "ST", "LCB"],
    Omar: ["LCB", "CM", "LCM"],
    Doula: ["RCB", "CM", "LB"],
    Refay: ["RB", "CM", "LCB"],
    Adham: ["RW", "ST", "LCM"],
    "Mohamed-S": ["LCM", "RW", "LW"],
  },
};
function OFFV() {
  var n =
      $("cv") && !$("cv").hidden
        ? Math.round((CR.sz === "5" ? 60 : 90) / CR.iv)
        : NPd,
    a = [""];
  for (var i = 0; i <= Math.min(n, 12); i++) a.push(String(i));
  return a;
}
function teamPlayers(t) {
  var sp = SETUP && SETUP.players && SETUP.players[t];
  if (sp)
    return sp.map(function (p) {
      return {
        n: p.n,
        p: p.p.slice(),
        off: p.off,
        sb: p.sb,
        lock: p.lock,
        ret: p.ret,
        mp: p.mp,
        from: p.from,
      };
    });
  if (LEG)
    return D[t].all.map(function (n) {
      return { n: n, p: (LEGP[t][n] || []).slice() };
    });
  return D[t].all.map(function (n) {
    var ps = [];
    POS.forEach(function (q) {
      if (D[t][q].indexOf(n) >= 0 && ps.indexOf(q) < 0) ps.push(q);
    });
    return { n: n, p: ps.slice(0, 3) };
  });
}
var ED = null;
function edRender() {
  var h = "";
  ED.pl.forEach(function (p, i) {
    if (ED.op !== i) {
      var sm = (p.p || []).map(posLabel).join(" · ") || "No position yet";
      var tg = (p.from > 0 ? "<em>" + (p.from > LP ? "Not here" : "Late " + p.from * PM + "'") + "</em>" : "") + (p.sb ? '<em>Starts on bench</em>' : "") + (p.lock ? "<em>Main position only</em>" : "") + (p.off != null && p.off !== "" ? "<em>Bench " + (p.off === "0" ? "never" : p.off + "×") + "</em>" : "");
      var badP = !(p.p && p.p.length) ;
      h +=
        '<button class="edrow' + (badP ? " bad" : "") + '" data-op="' + i + '"><span class="pnum">' + (i + 1) + '</span><span class="edm"><b>' + (esc(p.n) || "New player") + "</b><small>" + esc(sm) + "</small>" + (tg ? '<span class="edt">' + tg + "</span>" : "") + '</span><span class="chev">Edit ›</span></button>';
      return;
    }
    h +=
      '<div class="pr2 edopen"><div class="prh"><span class="pnum">' +
      (i + 1) +
      '</span><input data-i="' +
      i +
      '" class="pn" value="' +
      esc(p.n) +
      '">' +
      "" +
      '<button class="px" data-x="' +
      i +
      '" aria-label="Remove">✕</button></div><div class="chips">' +
      POS.concat(posGroups(POS))
        .concat(["ANY"])
        .map(function (q) {
          var k = p.p.indexOf(q);
          return (
            '<button data-i="' +
            i +
            '" data-q="' +
            q +
            '" class="' +
            (k >= 0 ? "on" : "") +
            (q === "ANY" ? " any" : GRPS[q] ? " grp" : "") +
            '">' +
            (k >= 0 && q !== "ANY" ? "<i>" + (k + 1) + "</i>" : "") +
            posLabel(q) +
            "</button>"
          );
        })
        .join("") +
      "</div>" +
      moreOpts(p, i, 1) +
      '<button class="eddone" data-op="-1">Done</button></div>';
  });
  $("edl").innerHTML = h;
}
$("edb").onclick = function () {
  if (window.klBigOk && !klBigOk()) return;
  ED = {
    t: team,
    pl: teamPlayers(team).map(function (p) {
      return { n: p.n, o: p.n, p: p.p, off: p.off, sb: p.sb, lock: p.lock, ret: p.ret, mp: p.mp, from: p.from };
    }),
  };
  $("edgkl").hidden = POS.indexOf("GK") >= 0;
  $("edgk").value = D[team].gk === "GK" ? "" : D[team].gk || "";
  var k = Math.min(LP, Math.floor(sec / PS));
  $("edh").textContent =
    (team === "w" ? "White" : "Black") +
    " — " +
    (sec > 0
      ? "minutes 0–" + (k + 1) * PM + " stay as played; the rest is rebuilt."
      : "the whole rotation will be rebuilt.") +
    " First position tapped = main.";
  $("an").hidden = true;
  $("edb").hidden = true;
  $("ed").hidden = false;
  document.body.classList.remove("evo");
  document.body.classList.add("editing");
  setTimeout(function () {
    $("ed").scrollIntoView({ block: "start" });
  }, 0);
  ED.op = -1;
  document.body.classList.add("editing");
  $("ede").textContent = "";
  edRender();
};
function edClose() {
  document.body.classList.remove("editing");
  $("ed").hidden = true;
  $("an").hidden = false;
  $("edb").hidden = false;
  document.body.classList.remove("editing");
}
$("edc").onclick = edClose;
$("edx").onclick = function () {
  edClose();
  window.scrollTo(0, 0);
};
$("edl").oninput = function (e) {
  if (e.target.classList.contains("pn"))
    ED.pl[+e.target.dataset.i].n = e.target.value;
};
$("edl").onclick = function (e) {
  var b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.op != null) {
    ED.op = +b.dataset.op;
    edRender();
    var o = $("edl").querySelector(".edopen");
    if (o) o.scrollIntoView({ block: "start", behavior: "smooth" });
    return;
  }
  if (b.dataset.x != null) {
    ED.pl.splice(+b.dataset.x, 1);
    edRender();
    return;
  }
  if (b.dataset.lf != null) {
    var lk = +b.dataset.lf;
    ED.pl[+b.dataset.li].from = lk || undefined;
    edRender();
    return;
  }
  if (b.dataset.sb != null) {
    ED.pl[+b.dataset.sb].sb = !ED.pl[+b.dataset.sb].sb;
    edRender();
    return;
  }
  if (b.dataset.l != null) {
    var pk = ED.pl[+b.dataset.l];
    pk.lock = !pk.lock;
    edRender();
    return;
  }
  var p = ED.pl[+b.dataset.i],
    q = b.dataset.q,
    k = p.p.indexOf(q);
  if (q === "ANY") {
    p.p = k >= 0 ? [] : ["ANY"];
  } else {
    p.p = p.p.filter(function (x) {
      return x !== "ANY";
    });
    k = p.p.indexOf(q);
    if (k >= 0) p.p.splice(k, 1);
    else {
      if (p.p.length >= 3) {
        $("ede").textContent = "Max 3 positions per player";
        return;
      }
      p.p.push(q);
    }
  }
  $("ede").textContent = "";
  edRender();
};
$("edl").onchange = function (e) {
  if (e.target.classList.contains("offs"))
    ED.pl[+e.target.dataset.i].off =
      e.target.value === "" ? null : +e.target.value;
  if (e.target.classList.contains("mps"))
    ED.pl[+e.target.dataset.i].mp = e.target.value || null;
};
$("eda").onclick = function () {
  ED.pl.push({ n: "", o: null, p: [] });
  ED.op = ED.pl.length - 1;
  edRender();
  var o = $("edl").querySelector(".edopen");
  if (o) {
    o.scrollIntoView({ block: "start", behavior: "smooth" });
    var inp = o.querySelector("input");
    if (inp) inp.focus();
  }
};

/* ---------- draft: an unfinished new match is kept on this phone ---------- */
function klDraftNames() {
  var n = 0;
  ["w", "b"].forEach(function (t) { CR.teams[t].pl.forEach(function (p) { if (p.n && p.n.trim()) n++; }); });
  return n;
}
// several drafts can wait at once: starting a new match never replaces an old one
var _drId = null;
function klDrafts() {
  var L = [];
  try {
    L = JSON.parse(localStorage.getItem("kl_drafts") || "[]");
    var o = JSON.parse(localStorage.getItem("kl_draft") || "null"); // older version kept only one
    if (o) { o.id = "d" + o.at; L.push(o); localStorage.removeItem("kl_draft"); klDraftPut(L); }
  } catch (e) {}
  return (Array.isArray(L) ? L : []).filter(function (d) { return d && d.cr && d.cr.teams && Date.now() - d.at < 30 * 864e5; });
}
function klDraftPut(L) {
  try { localStorage.setItem("kl_drafts", JSON.stringify(L.slice(0, 5))); } catch (e) {}
}
function klDraftSave() {
  if (window._practice || $("cv").hidden || !klDraftNames()) return;
  _drId = _drId || "d" + Date.now();
  var L = klDrafts().filter(function (d) { return d.id !== _drId; });
  L.unshift({ id: _drId, at: Date.now(), cr: CR, name: $("cname").value, by: $("cby").value });
  klDraftPut(L);
}
function klDraftClear(id) {
  id = id || _drId;
  if (id === _drId) _drId = null;
  klDraftPut(klDrafts().filter(function (d) { return d.id !== id; }));
}
function klDraftCard() {
  return klDrafts().map(function (d) {
    var n = 0;
    ["w", "b"].forEach(function (t) { (d.cr.teams[t].pl || []).forEach(function (p) { if (p.n && p.n.trim()) n++; }); });
    if (!n) return "";
    var ago = Math.round((Date.now() - d.at) / 60000);
    ago = ago < 1 ? "just now" : ago < 60 ? ago + " min ago" : ago < 1440 ? Math.round(ago / 60) + " h ago" : Math.round(ago / 1440) + " days ago";
    return '<div class="kdraft" data-id="' + esc(d.id) + '"><div><b>📝 Draft' + (d.name ? ": " + esc(d.name) : "") + "</b><small>" + n + " players · " + ago + '</small></div><button data-dr="go">Continue</button><button data-dr="x" class="kdx" aria-label="Discard">✕</button></div>';
  }).join("");
}
document.addEventListener("click", function (e) {
  var b = e.target.closest("[data-dr]"), c = b && b.closest(".kdraft");
  if (!c) return;
  if (b.dataset.dr === "x") {
    if (!confirm2()) return;
    klDraftClear(c.dataset.id);
    c.remove();
    return;
  }
  var d = klDrafts().filter(function (x) { return x.id === c.dataset.id; })[0];
  if (!d) return;
  Object.keys(d.cr).forEach(function (k) { CR[k] = d.cr[k]; });
  $("hnew").click();
  _drId = d.id;
  $("cname").value = d.name || "";
  $("cby").value = d.by || $("cby").value;
  try { crRender(); } catch (x) {}
});
function confirm2() { try { return window.confirm("Delete this draft?"); } catch (e) { return true; } }
// whatever draws the home list, keep the draft card on top of it
(function () {
  var hl = document.getElementById("hl");
  if (!hl || MID) return;
  var put = function () {
    if (hl.querySelector(".kdraft") || /Loading/.test(hl.textContent)) return;
    hl.insertAdjacentHTML("afterbegin", klDraftCard());
  };
  new MutationObserver(put).observe(hl, { childList: true });
  put();
})();
setInterval(klDraftSave, 2000);
document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") klDraftSave(); });
/* ===== 3-events.js ===== */
// KoraLog: in-match actions — injury, late arrival, swaps, check-in, edit team
/* ---------- injury / late arrival ---------- */
var XS = {};
function xsK() {
  return Math.min(CONF, LP, Math.floor(sec / PS));
}
function openXs(m) {
  XS = {
    m: m,
    k: team,
    p: null,
    y: null,
    n: "",
    lt: false,
    ps: FIVE ? ["ANY"] : [],
  };
  $("xsE").textContent = "";
  $("xs").style.display = "flex";
  rxs();
}
function closeXs() {
  $("xs").style.display = "none";
}
function minsOf(t, n, K) {
  var c = 0;
  for (var k = 0; k < K; k++)
    POS.forEach(function (q) {
      if (D[t][q][k] === n) c++;
    });
  return c * PM;
}
function trPairs(t, A, B) {
  var d = D[t],
    K0 = Math.min(NPd - 1, Math.floor(sec / PS) + (sec > 0 ? 1 : 0)),
    res = [];
  function on(n, k) {
    return POS.some(function (q) {
      return d[q][k] === n;
    });
  }
  for (var x = K0; x < NPd; x++) {
    var a = on(A, x),
      b = on(B, x);
    if (a === b) continue;
    for (var y = x + 1; y < NPd; y++) {
      if (on(A, y) !== a && on(B, y) !== b) {
        res.push({ x: x, y: y, a: a });
        break;
      }
    }
  }
  return res;
}
function rxs() {
  var t = XS.k,
    K = xsK(),
    d = D[t],
    h = "";
  [].forEach.call($("xsTeam").children, function (b) {
    b.className = b.dataset.k === t ? "on" : "";
  });
  if (XS.m === "ci") {
    $("xsT").textContent = "Check-in";
    XS.away = XS.away || {};
    XS.ciI = XS.ciI || {};
    var ciP = teamPlayers(t);
    if (!XS.ciI[t]) {
      // players already marked "not here" start as ✕ — tap them when they arrive
      XS.ciI[t] = 1;
      ciP.forEach(function (p) {
        if (p.from != null && p.from > K) XS.away[t + "|" + p.n] = true;
      });
    }
    var wasOff = function (p) { return p.from != null && p.from > K; },
      nAway = ciP.filter(function (p) {
        return XS.away[t + "|" + p.n] && !wasOff(p);
      }).length,
      nBack = ciP.filter(function (p) {
        return !XS.away[t + "|" + p.n] && wasOff(p);
      }).length;
    h +=
      '<p class="xnote">Tap a name to switch ✓ here / ✕ not here. When someone arrives, tap him back to ✓ and confirm.</p><div class="pl2 ci">' +
      ciP
        .map(function (p) {
          var a = XS.away[t + "|" + p.n];
          return (
            '<button data-ci="' + esc(p.n) + '" class="' + (a ? "" : "sel") + '">' + (a ? "✕ " : "✓ ") + esc(p.n) + "</button>"
          );
        })
        .join("") +
      "</div>";
    if (XS.ciM == null) XS.ciM = 10;
    if (nAway)
      h +=
        '<p class="xnote"><b>They will be late by</b></p><div class="pl2">' +
        [10, 15, 20, 30, 0]
          .map(function (v) {
            return (
              '<button data-cim="' + v + '" class="' + (XS.ciM === v ? "sel" : "") + '">' + (v ? v + "'" : "Don't know") + "</button>"
            );
          })
          .join("") +
        "</div>";
    var still = ciP.filter(function (p) { return XS.away[t + "|" + p.n]; }).length;
    h += nAway || nBack
      ? '<button class="xgo" id="xgo">Confirm' + (nBack ? " — " + nBack + " arrived" : "") + (nAway ? " — " + nAway + " not here" : "") + "</button>"
      : still
        ? '<p class="xnote">' + still + " not here yet. Tap a name when he arrives.</p>"
        : '<p class="xnote">Everyone is here 👍</p>';
    $("xsB").innerHTML = h;
    return;
  }
  if (XS.m === "tr") {
    $("xsT").textContent = "Trade turns";
    h +=
      '<p class="xnote">Two players swap turns: one sits a period instead of the other, and they swap back later. Same minutes for both, nobody else changes.</p><h3 class="xh">First player</h3><div class="pl2">';
    d.all.forEach(function (n) {
      h +=
        '<button data-ta="' +
        esc(n) +
        '" class="' +
        (XS.p === n ? "sel" : "") +
        '">' +
        esc(n) +
        "</button>";
    });
    h += "</div>";
    if (XS.p) {
      h += '<h3 class="xh">Trades with</h3><div class="pl2">';
      d.all
        .filter(function (n) {
          return n !== XS.p;
        })
        .forEach(function (n) {
          h +=
            '<button data-tb="' +
            esc(n) +
            '" class="' +
            (XS.y === n ? "sel" : "") +
            '">' +
            esc(n) +
            "</button>";
        });
      h += "</div>";
    }
    if (XS.p && XS.y) {
      var pr = trPairs(t, XS.p, XS.y);
      if (!pr.length)
        h +=
          '<p class="xnote">No possible trade — they are on and off at the same times for the rest of the match.</p>';
      else {
        h += '<h3 class="xh">Which trade?</h3><div class="pl2">';
        pr.forEach(function (o, i) {
          var sit = o.a ? XS.p : XS.y,
            pl = o.a ? XS.y : XS.p;
          h +=
            '<button data-tp="' +
            i +
            '" class="' +
            (XS.tp === i ? "sel" : "") +
            '">' +
            o.x * PM +
            "'–" +
            (o.x + 1) * PM +
            "': " +
            esc(pl) +
            " plays, " +
            esc(sit) +
            " sits<small>back at " +
            o.y * PM +
            "'–" +
            (o.y + 1) * PM +
            "'</small></button>";
        });
        h += "</div>";
        if (XS.tp != null)
          h += '<button class="xgo" id="xgo">Confirm trade</button>';
      }
    }
    $("xsB").innerHTML = h;
    return;
  }
  if (XS.m === "swap") {
    $("xsT").textContent = curMin() === 0 ? "Starting squad — who starts on the bench?" : "Swap now — minute " + curMin();
    var on = onField(t, K),
      onN = on.map(function (x) {
        return x.n;
      });
    var bn = d.all.filter(function (n) {
      return onN.indexOf(n) < 0;
    });
    h += '<p class="xnote">' + (curMin() === 0 ? "Pick a starter to move to the bench" : "Who goes off?") + '</p><div class="pl2">';
    on.forEach(function (x) {
      h +=
        '<button data-n="' +
        esc(x.n) +
        '" class="' +
        (XS.p === x.n ? "sel" : "") +
        '">' +
        esc(x.n) +
        "<small>" +
        PL5(x.p) +
        "</small></button>";
    });
    h += "</div>";
    if (XS.p) {
      var pq = on.filter(function (x) {
        return x.n === XS.p;
      })[0].p;
      h +=
        '<h3 style="margin:14px 0 8px;font-size:14px;color:var(--mute)">Who comes on (' +
        pq +
        ")?</h3>";
      if (!bn.length) h += '<p class="xnote">No one on the bench.</p>';
      else {
        h += '<div class="pl2">';
        bn.forEach(function (n) {
          h +=
            '<button data-y="' +
            esc(n) +
            '" class="' +
            (XS.y === n ? "sel" : "") +
            '">' +
            esc(n) +
            "<small>" +
            minsOf(t, n, K + 1) +
            " min played</small></button>";
        });
        h += "</div>";
        if (XS.y)
          h +=
            '<button class="xgo" id="xgo">Confirm — ' +
            esc(XS.p) +
            " off, " +
            esc(XS.y) +
            " on</button>";
      }
    }
  } else if (XS.m === "inj") {
    $("xsT").textContent = "Injury — minute " + curMin();
    var on = onField(t, K),
      onN = on.map(function (x) {
        return x.n;
      });
    if (XS.rt == null || XS.rt <= K || XS.rt >= NPd) XS.rt = Math.min(K + 1, NPd - 1);
    var RT = XS.rt;
    var canL = K + 1 < NPd,
      onNs = onField(t, K).map(function (x) {
        return x.n;
      }),
      lts = teamPlayers(t).filter(function (p) {
        return (
          p.ret != null && D[t].all.indexOf(p.n) >= 0 && onNs.indexOf(p.n) < 0
        );
      });
    var sers = canL ? EV.filter(function (e) {
      return e.t === "i" && !e.lt && !e.bk && e.k === t && teamPlayers(t).every(function (p) { return p.n !== e.p; });
    }) : [];
    if (sers.length) {
      h += '<p class="xnote">Serious injury turned out light? He comes back at ' + (K + 1) * PM + "' and the rotation is rebuilt with him.</p><div class=\"pl2\" style=\"margin-bottom:12px\">";
      sers.forEach(function (e) {
        h += '<button data-lg="' + esc(e.id) + '">' + esc(e.p) + "<small>Make light — back at " + (K + 1) * PM + "'</small></button>";
      });
      h += "</div>";
    }
    if (lts.length) {
      h +=
        '<p class="xnote">Light injury turned serious? He won\'t come back and the rotation is rebuilt without him.</p><div class="pl2" style="margin-bottom:12px">';
      lts.forEach(function (p) {
        h +=
          '<button data-sv="' +
          esc(p.n) +
          '">' +
          esc(p.n) +
          "<small>Make serious — out for the match</small></button>";
      });
      h += "</div>";
    }
    h +=
      '<div class="injt"><button data-lt="0" class="' +
      (XS.lt ? "" : "on") +
      '"><i>🚑</i><b>Serious</b><small>Out for the match</small></button>' +
      (canL
        ? '<button data-lt="1" class="' +
          (XS.lt ? "on" : "") +
          '"><i>🩹</i><b>Light</b><small>Back at ' +
          RT * PM +
          "'</small></button>"
        : "") +
      "</div>";
    if (XS.lt && canL) {
      h += '<p class="xnote"><b>Back at minute</b></p><div class="rtp">';
      for (var rk = K + 1; rk < NPd; rk++) h += '<button data-rt="' + rk + '" class="' + (rk === RT ? "on" : "") + '">' + rk * PM + "'</button>";
      h += "</div>";
    }
    h +=
      '<p class="xnote">' +
      (XS.lt
        ? "Who got a knock? He leaves now and comes back on at minute " +
          RT * PM +
          ". The rotation is rebuilt around it."
        : "Who got injured? He leaves now and the rest of the match is rebuilt without him.") +
      '</p><div class="pl2">';
    on.forEach(function (x) {
      h +=
        '<button data-n="' +
        esc(x.n) +
        '" class="' +
        (XS.p === x.n ? "sel" : "") +
        '">' +
        esc(x.n) +
        "<small>" +
        PL5(x.p) +
        "</small></button>";
    });
    h += "</div>";
    if (XS.p) {
      var pq = on.filter(function (x) {
          return x.n === XS.p;
        })[0].p,
        pl = teamPlayers(t),
        PP = {};
      pl.forEach(function (p) {
        PP[p.n] = p.p;
      });
      var bn = d.all
        .filter(function (n) {
          return onN.indexOf(n) < 0;
        })
        .map(function (n) {
          var ps = PP[n] || [];
          return {
            n: n,
            fit: ps.indexOf(pq) >= 0 || ps[0] === "ANY",
            m: minsOf(t, n, K + 1),
          };
        })
        .sort(function (a, b) {
          return b.fit - a.fit || a.m - b.m;
        });
      if (!XS.y && bn.length) XS.y = bn[0].n;
      h +=
        '<h3 style="margin:14px 0 8px;font-size:14px;color:var(--mute)">Who comes on for ' +
        esc(XS.p) +
        " (" +
        pq +
        ")?</h3>";
      if (!bn.length)
        h +=
          '<p class="xnote">No one on the bench. Add a late player first, or play with one less.</p>';
      else {
        h += '<div class="pl2 yy">';
        bn.forEach(function (b) {
          h +=
            '<button data-y="' +
            esc(b.n) +
            '" class="' +
            (XS.y === b.n ? "sel" : "") +
            '">' +
            esc(b.n) +
            "<small>" +
            (b.fit ? pq + " ✓ · " : "") +
            b.m +
            " min played</small></button>";
        });
        h +=
          '</div><button class="xgo" id="xgo">Confirm — ' +
          esc(XS.p) +
          " off, " +
          esc(XS.y) +
          " on</button>";
      }
    }
  } else if (XS.m === "pos") {
    $("xsT").textContent = "Position change — minute " + curMin();
    var all = teamPlayers(t),
      onP = {};
    onField(t, K).forEach(function (x) {
      onP[x.n] = x.p;
    });
    h +=
      '<p class="xnote">Who wants to change position? If he\'s on the pitch he moves now, and the rest of the rotation is rebuilt.</p><div class="pl2">';
    all.forEach(function (p) {
      h +=
        '<button data-n="' +
        esc(p.n) +
        '" class="' +
        (XS.p === p.n ? "sel" : "") +
        '">' +
        esc(p.n) +
        "<small>" +
        (onP[p.n] ? "now " + onP[p.n] : "bench") +
        " · " +
        (p.p[0] === "ANY" ? "Any" : p.p.join("/")) +
        "</small></button>";
    });
    h += "</div>";
    if (XS.p) {
      h +=
        '<h3 style="margin:14px 0 8px;font-size:14px;color:var(--mute)">New position(s) for ' +
        esc(XS.p) +
        ' — first = where he plays now</h3><div class="xch">';
      POS.filter(function (q) {
        return q !== "GK";
      })
        .concat(["ANY"])
        .forEach(function (q) {
          var i = XS.ps.indexOf(q);
          h +=
            '<button data-q="' +
            q +
            '" class="' +
            (i >= 0 ? "on" : "") +
            '">' +
            (i >= 0 && q !== "ANY" ? i + 1 + " · " : "") +
            posLabel(q) +
            "</button>";
        });
      h += "</div>";
      if (XS.ps.length)
        h +=
          '<button class="xgo" id="xgo">Confirm — ' +
          esc(XS.p) +
          " → " +
          (XS.ps[0] === "ANY" ? "Any position" : XS.ps.join("/")) +
          "</button>";
    }
  } else {
    $("xsT").textContent = "Late arrival";
    if (K >= LP) {
      h = '<p class="xnote">No more substitutions left in this match.</p>';
    } else {
      var J = XS.j && XS.j > K ? XS.j : K + 1, pend = teamPlayers(t).filter(function (p) { return p.from != null && p.from > K; });
      if (pend.length) {
        h += '<h3 class="xh">Still not here?</h3>';
        pend.forEach(function (p) {
          h += '<div class="lrow"><b>' + esc(p.n) + "</b><span>" + (p.from > LP ? "not here yet" : "joins at " + p.from * PM + "'") + "</span>" +
            (p.from < LP ? '<button data-lx="' + esc(p.n) + '" data-nj="' + (p.from + 1) + '">+' + PM + "'</button>" : "") +
            '<button data-lx="' + esc(p.n) + '" data-nj="' + (K + 1) + '" class="lnow">' + (p.from === K + 1 ? "Next change" : "Arrived") + "</button></div>";
        });
        h += '<h3 class="xh">Another late player</h3>';
      }
      h += '<p class="xnote">Joins at:</p><div class="xch ljo">';
      for (var jj = K + 1; jj <= LP; jj++) h += '<button data-lj="' + jj + '" class="' + (jj === J ? "on" : "") + '">' + jj * PM + "'</button>";
      var lr = lateRoster();
      h += "</div>" + (lr || '<p class="xnote">Everyone in this team is already marked late.</p>');
      if (lr) h += '<button class="xgo" id="xgo">Confirm' + (XS.n ? " — " + esc(XS.n) + " late" : "") + "</button>";
    }
  }
  $("xsB").innerHTML = h;
  var nmI = $("xnm");
  if (nmI)
    nmI.oninput = function () {
      XS.n = this.value;
    };
}
function lateRoster() {
  // Only players already in this match's lineup (selected team) who aren't marked late yet.
  var K = xsK(), ps = teamPlayers(XS.k).filter(function (p) { return !(p.from != null && p.from > K); });
  if (!ps.length) return "";
  return '<h3 class="xh">Who is late?</h3><div class="pl2">' + ps.map(function (p) {
    return '<button data-rp="' + esc(p.n) + '" class="' + (XS.n === p.n ? "sel" : "") + '">' + esc(p.n) + "</button>";
  }).join("") + "</div>";
}
$("xsTeam").onclick = function (e) {
  var b = e.target.closest("button");
  if (b) {
    XS.k = b.dataset.k;
    XS.p = null;
    XS.y = null;
    $("xsE").textContent = "";
    rxs();
  }
};
$("xsX").onclick = closeXs;
$("xs").onclick = function (e) {
  if (e.target === this) closeXs();
};
function rebuildT(t, pl, pre, ev, btn, xo) {
  var err = function (m) {
    $("xsE").textContent = m;
  };
  btn.textContent = "Building…";
  btn.disabled = true;
  genAsync(
    pl.map(function (p) {
      return { n: p.n, p: p.p, off: p.off, sb: p.sb, lock: p.lock, ret: p.ret, mp: p.mp, from: p.from };
    }),
    POS,
    120,
    pre,
    {
      tmax: 800,
      five: FIVE,
      mb: MBX(),
      mbm: 70,
      mbSoft: 0,
      np: NPd,
      m: MSUB,
      ms: Math.max(2, Math.ceil(20 / PM)),
      hold: xo && xo.hold,
    },
  ).then(function (g) {
    btn.disabled = false;
    if (g.err) {
      rxs();
      return err(g.err);
    }
    var np = g.plan;
    np.gk = D[t].gk;
    np.dot = D[t].dot;
    klCommit(D[t], np, xsK(), function () {
    var nd = { w: D.w, b: D.b };
    nd[t] = np;
    D = nd;
    var players =
      SETUP && SETUP.players
        ? JSON.parse(JSON.stringify(SETUP.players))
        : { w: teamPlayers("w"), b: teamPlayers("b") };
    players[t] = pl.map(function (p) {
      var o = { n: p.n, p: p.p };
      if (p.off != null) o.off = p.off;
      if (p.sb) o.sb = 1;
      if (p.lock) o.lock = true;
      if (p.ret != null) o.ret = p.ret;
      if (p.mp) o.mp = p.mp;
      if (p.from != null) o.from = p.from;
      return o;
    });
    if (SETUP) SETUP.players = players;
    savePlan(players);
    saveRost(pl);
    addEv(ev);
    closeXs();
    lastP = per = xsK();
    draw();
    });
  });
}
$("xsB").onclick = function (e) {
  var b = e.target.closest("button");
  if (!b) return;
  var t = XS.k,
    K = xsK();
  $("xsE").textContent = "";
  if (XS.m === "ci" && b.dataset.cim != null) {
    XS.ciM = +b.dataset.cim;
    return rxs();
  }
  if (XS.m === "ci" && b.dataset.ci != null) {
    var ck = t + "|" + b.dataset.ci;
    XS.away[ck] = !XS.away[ck];
    return rxs();
  }
  if (XS.m === "late" && b.dataset.rp != null) {
    XS.n = b.dataset.rp;
    return rxs();
  }
  if (XS.m === "tr") {
    if (b.dataset.ta != null) {
      XS.p = b.dataset.ta;
      XS.y = null;
      XS.tp = null;
      return rxs();
    }
    if (b.dataset.tb != null) {
      XS.y = b.dataset.tb;
      XS.tp = null;
      return rxs();
    }
    if (b.dataset.tp != null) {
      XS.tp = +b.dataset.tp;
      return rxs();
    }
    if (b.id === "xgo" && XS.tp != null) {
      var o = trPairs(t, XS.p, XS.y)[XS.tp];
      if (!o) return;
      var A = XS.p,
        B = XS.y,
        d = D[t];
      [o.x, o.y].forEach(function (k) {
        POS.forEach(function (q) {
          if (d[q][k] === A) d[q][k] = B;
          else if (d[q][k] === B) d[q][k] = A;
        });
      });
      savePlan();
      addEv({
        t: "tr",
        k: t,
        p: A,
        a: B,
        m: curMin(),
        x: o.x * PM,
        j: o.y * PM,
      });
      closeXs();
      draw();
    }
    return;
  }
  if (b.dataset.lg != null) {
    var ie = EV.filter(function (e) { return e.id === b.dataset.lg; })[0];
    if (!ie) return;
    var pre3 = [];
    for (var k3 = 0; k3 <= K; k3++) {
      var a3 = {};
      POS.forEach(function (q) { a3[q] = D[t][q][k3]; });
      pre3.push(a3);
    }
    var ps3 = ie.ps;
    if (!ps3 || !ps3.length) {
      ps3 = [];
      POS.forEach(function (q) { if (D[t][q].indexOf(ie.p) >= 0 && ps3.indexOf(q) < 0) ps3.push(q); });
      if (!ps3.length) ps3 = ["ANY"];
    }
    var pl3 = teamPlayers(t);
    pl3.push({ n: ie.p, p: ps3, ret: K + 1 });
    ie.bk = curMin();
    sev([ie.id]);
    rebuildT(t, pl3, pre3, { t: "ib", k: t, p: ie.p, m: curMin(), j: (K + 1) * PM }, b);
    return;
  }
  if (b.dataset.sv != null) {
    var sn = b.dataset.sv,
      pre2 = [];
    for (var k2 = 0; k2 <= K; k2++) {
      var a2 = {};
      POS.forEach(function (q) {
        a2[q] = D[t][q][k2];
      });
      pre2.push(a2);
    }
    var pl2 = teamPlayers(t).filter(function (p) {
      return p.n !== sn;
    });
    if (pl2.length < POS.length)
      return ($("xsE").textContent = "Not enough players left");
    EV.forEach(function (e) {
      if (e.t === "i" && e.lt && e.k === t && e.p === sn) {
        e.lt = 0;
        e.sv = curMin();
        sev([e.id]);
      }
    });
    rebuildT(t, pl2, pre2, { t: "iv", k: t, p: sn, m: curMin() }, b);
    return;
  }
  if (b.dataset.rt != null) {
    XS.rt = +b.dataset.rt;
    rxs();
    return;
  }
  if (b.dataset.lt != null) {
    XS.lt = b.dataset.lt === "1";
    XS.rt = null;
    rxs();
    return;
  }
  if (b.dataset.n != null) {
    XS.p = b.dataset.n;
    XS.y = null;
    if (XS.m === "pos") XS.ps = [];
    rxs();
    return;
  }
  if (b.dataset.y != null) {
    XS.y = b.dataset.y;
    rxs();
    return;
  }
  if (b.dataset.q) {
    var q = b.dataset.q,
      i = XS.ps.indexOf(q);
    if (q === "ANY") XS.ps = i >= 0 ? [] : ["ANY"];
    else {
      XS.ps = XS.ps.filter(function (x) {
        return x !== "ANY";
      });
      i = XS.ps.indexOf(q);
      if (i >= 0) XS.ps.splice(i, 1);
      else {
        if (XS.ps.length >= 3) {
          $("xsE").textContent = "Max 3 positions";
          return;
        }
        XS.ps.push(q);
      }
    }
    rxs();
    return;
  }
  if (XS.m === "late" && b.dataset.lj != null) {
    XS.j = +b.dataset.lj;
    return rxs();
  }
  if (b.id !== "xgo" && !(XS.m === "late" && b.dataset.lx != null)) return;
  var pre = [];
  for (var k = 0; k <= K; k++) {
    var a = {};
    POS.forEach(function (q) {
      a[q] = D[t][q][k];
    });
    pre.push(a);
  }
  var pl = teamPlayers(t);
  if (XS.m === "ci") {
    var gone = pl.filter(function (p) {
        return XS.away[t + "|" + p.n] && !(p.from != null && p.from > K);
      }),
      back = pl.filter(function (p) {
        return !XS.away[t + "|" + p.n] && p.from != null && p.from > K;
      });
    if (!gone.length && !back.length) return;
    back.forEach(function (me) {
      delete me.from;
    });
    if (pl.length - gone.length < POS.length)
      return ($("xsE").textContent = "Not enough players here to start");
    var ciJ = XS.ciM ? Math.min(LP, K + Math.max(1, Math.ceil(XS.ciM / PM))) : LP + 1;
    gone.forEach(function (me) {
      me.from = ciJ;
    });
    POS.forEach(function (q) {
      var cur = pl.filter(function (p) {
        return p.n === pre[K][q];
      })[0];
      if (cur && cur.from > K) {
        var used = POS.map(function (x) {
            return pre[K][x];
          }),
          sub = pl.filter(function (p) {
            return used.indexOf(p.n) < 0 && !(p.from != null && p.from > K);
          })[0];
        if (sub) pre[K][q] = sub.n;
      }
    });
    rebuildT(
      t,
      pl,
      pre,
      gone.length
        ? { t: "l", k: t, p: gone.map(function (p) { return p.n; }).join(", "), m: curMin(), j: ciJ * PM }
        : { t: "l", k: t, p: back.map(function (p) { return p.n; }).join(", "), m: curMin(), j: K * PM },
      b,
    );
    return;
  }
  if (XS.m === "swap") {
    if (!XS.p || !XS.y) return;
    POS.forEach(function (q) {
      if (pre[K][q] === XS.p) pre[K][q] = XS.y;
    });
    rebuildT(t, pl, pre, { t: "s", k: t, p: XS.p, a: XS.y, m: curMin() }, b);
    return;
  }
  if (XS.m === "pos") {
    if (!XS.p || !XS.ps.length) return;
    var nq = XS.ps[0];
    pl.forEach(function (p) {
      if (p.n === XS.p) {
        // New position comes first, his old ones stay as options: no lock for the rest of the match.
        var old = (p.p || []).filter(function (x) {
          return XS.ps.indexOf(x) < 0 && x !== "ANY";
        });
        p.p = nq === "ANY" ? ["ANY"] : XS.ps.concat(old).slice(0, 3);
        p.lock = false;
      }
    });
    var cur = null;
    POS.forEach(function (q) {
      if (pre[K][q] === XS.p) cur = q;
    });
    if (cur && nq !== "ANY" && POS.indexOf(nq) >= 0 && nq !== cur) {
      var o = pre[K][nq];
      pre[K][nq] = XS.p;
      pre[K][cur] = o;
    }
    rebuildT(
      t,
      pl,
      pre,
      {
        t: "pc",
        k: t,
        p: XS.p,
        a: XS.ps[0] === "ANY" ? "Any" : XS.ps.join("/"),
        m: curMin(),
      },
      b,
    );
    return;
  }
  if (XS.m === "inj" && XS.lt) {
    if (!XS.p || !XS.y) return;
    var hq = null, RT2 = Math.max(K + 1, XS.rt || K + 1);
    POS.forEach(function (q) { if (pre[K][q] === XS.p) hq = q; });
    POS.forEach(function (q) {
      if (pre[K][q] === XS.p) pre[K][q] = XS.y;
    });
    pl.forEach(function (p) {
      if (p.n === XS.p) p.ret = Math.max(K + 1, XS.rt || K + 1);
    });
    rebuildT(
      t,
      pl,
      pre,
      { t: "i", lt: 1, k: t, p: XS.p, a: XS.y, m: curMin(), j: RT2 * PM },
      b,
      hq ? { hold: { n: XS.y, q: hq, from: K, to: RT2 - 1 } } : null,
    );
    return;
  }
  if (XS.m === "inj") {
    if (!XS.p || !XS.y) return;
    POS.forEach(function (q) {
      if (pre[K][q] === XS.p) pre[K][q] = XS.y;
    });
    pl = pl.filter(function (p) {
      return p.n !== XS.p;
    });
    if (pl.length < POS.length)
      return ($("xsE").textContent = "Not enough players left");
    var gone = teamPlayers(t).filter(function (p) { return p.n === XS.p; })[0];
    rebuildT(t, pl, pre, { t: "i", k: t, p: XS.p, a: XS.y, m: curMin(), ps: gone ? gone.p : null }, b);
  } else if (b.dataset.lx != null) {
    var who = b.dataset.lx, nj = +b.dataset.nj;
    pl.forEach(function (p) {
      if (p.n === who) p.from = nj;
    });
    rebuildT(t, pl, pre, { t: "le", k: t, p: who, m: curMin(), j: nj * PM }, b);
  } else {
    var n = (XS.n || "").trim();
    if (!n) return ($("xsE").textContent = "Pick the late player");
    var me = pl.filter(function (p) { return p.n === n; })[0];
    if (!me) return ($("xsE").textContent = "Pick a player from this match");
    var J = XS.j && XS.j > K ? XS.j : K + 1;
    me.from = J;
    POS.forEach(function (q) {
      if (pre[K] && pre[K][q] === n) {
        var used = POS.map(function (x) { return pre[K][x]; }), sub = pl.filter(function (p) { return used.indexOf(p.n) < 0 && !(p.from != null && p.from > K); })[0];
        if (sub) pre[K][q] = sub.n;
      }
    });
    return rebuildT(t, pl, pre, { t: "l", k: t, p: n, m: curMin(), j: J * PM }, b);
    if (
      D.w.all.concat(D.b.all).some(function (x) {
        return x.toLowerCase() === n.toLowerCase();
      })
    )
      return ($("xsE").textContent = "This name is already used");
    if (!XS.ps.length)
      return ($("xsE").textContent = "Pick his positions, or Any position");
    var J = XS.j && XS.j > K ? XS.j : K + 1;
    pl.push({ n: n, p: XS.ps.slice(), from: J });
    rebuildT(
      t,
      pl,
      pre,
      { t: "l", k: t, p: n, m: curMin(), j: J * PM },
      b,
    );
  }
};

$("eds").onclick = function () {
  var t = ED.t,
    err = function (m) {
      $("ede").textContent = m;
    };
  var pl = ED.pl
    .filter(function (p) {
      return p.n.trim();
    })
    .map(function (p) {
      return {
        n: p.n.trim(),
        o: p.o,
        p: p.p,
        off: p.off,
        sb: p.sb,
        lock: p.lock,
        ret: p.ret,
        mp: p.mp,
        from: p.from,
      };
    });
  if (pl.length < POS.length)
    return err("Need at least " + POS.length + " players");
  var low = pl.map(function (p) {
    return p.n.toLowerCase();
  });
  for (var i = 0; i < low.length; i++)
    if (low.indexOf(low[i]) !== i) return err("Duplicate name: " + pl[i].n);
  var bad = pl.filter(function (p) {
    return (
      p.p[0] !== "ANY" && !p.p.some(isGrp) && (p.p.length < (p.lock ? 1 : 2) || p.p.length > 3)
    );
  });
  if (bad.length)
    return err(bad[0].n + " needs 2 or 3 positions, or Any position");
  var ren = {};
  pl.forEach(function (p) {
    if (p.o && p.o !== p.n) ren[p.o] = p.n;
  });
  var pre = null;
  if (sec > 0) {
    var K = Math.min(LP, Math.floor(sec / PS));
    pre = [];
    for (var k = 0; k <= K; k++) {
      var a = {};
      POS.forEach(function (q) {
        var n = D[t][q][k];
        a[q] = ren[n] || n;
      });
      pre.push(a);
    }
    // Someone marked late now: take him off the pitch for the current period.
    POS.forEach(function (q) {
      var cur = pl.filter(function (p) {
        return p.n === pre[K][q];
      })[0];
      if (cur && cur.from > K) {
        var used = POS.map(function (x) {
            return pre[K][x];
          }),
          sub = pl.filter(function (p) {
            return used.indexOf(p.n) < 0 && !(p.from > K);
          })[0];
        if (sub) pre[K][q] = sub.n;
      }
    });
  }
  this.textContent = "Building…";
  var me = this;
  me.disabled = true;
  genAsync(
    pl.map(function (p) {
      return { n: p.n, p: p.p, off: p.off, sb: p.sb, lock: p.lock, ret: p.ret, mp: p.mp, from: p.from };
    }),
    POS,
    120,
    pre,
    {
      tmax: 800,
      five: FIVE,
      mb: MBX(),
      mbm: 70,
      mbSoft: 0,
      np: NPd,
      m: MSUB,
      ms: Math.max(2, Math.ceil(20 / PM)),
    },
  ).then(function (g) {
    me.disabled = false;
    me.textContent = "Save & rebuild";
    if (g.err) return err(g.err);
    var np = g.plan;
    np.gk = POS.indexOf("GK") >= 0 ? "" : $("edgk").value.trim() || "GK";
    np.dot = D[t].dot;
    klCommit(D[t], np, run || sec > 0 ? Math.min(Math.floor(sec / PS), NPd - 1) : 0, function () {
    var nd = { w: D.w, b: D.b };
    nd[t] = np;
    D = nd;
    if (Object.keys(ren).length) {
      EV.forEach(function (e) {
        if (e.k === t) {
          if (ren[e.p]) e.p = ren[e.p];
          if (e.a && ren[e.a]) e.a = ren[e.a];
        }
      });
      sev(
        EV.filter(function (e) {
          return e.k === t;
        }).map(function (e) {
          return e.id;
        }),
      );
    }
    var players =
      SETUP && SETUP.players
        ? JSON.parse(JSON.stringify(SETUP.players))
        : { w: teamPlayers("w"), b: teamPlayers("b") };
    players[t] = pl.map(function (p) {
      var o = { n: p.n, p: p.p };
      if (p.off != null) o.off = p.off;
      if (p.sb) o.sb = 1;
      if (p.lock) o.lock = true;
      if (p.ret != null) o.ret = p.ret;
      if (p.mp) o.mp = p.mp;
      if (p.from != null) o.from = p.from;
      return o;
    });
    if (SETUP) SETUP.players = players;
    savePlan(players);
    saveRost(pl);
    $("ed").hidden = true;
    document.body.classList.remove("editing");
    $("an").hidden = false;
    $("edb").hidden = false;
    draw();
    });
  });
};
function anyBad(t) {
  var pl = teamPlayers(t),
    bad = false;
  pl.forEach(function (p) {
    if (p.p[0] !== "ANY" || D[t].all.indexOf(p.n) < 0) return;
    var seen = {},
      last = null,
      us = {};
    for (var k = 0; k < NPd; k++) {
      var q = null;
      POS.forEach(function (z) {
        if (D[t][z][k] === p.n) q = z;
      });
      if (!q) continue;
      var l = lineOf(q);
      if (!us[q]) {
        if (
          Object.keys(us).some(function (z) {
            return lineOf(z) === l && z !== q;
          })
        )
          bad = true;
        us[q] = 1;
      }
      if (l !== last) {
        if (seen[l]) bad = true;
        seen[l] = 1;
        last = l;
      }
    }
    if (Object.keys(seen).length < 2) bad = true;
    var lc2 = {};
    for (var k2 = 0; k2 < NPd; k2++)
      POS.forEach(function (z) {
        if (D[t][z][k2] === p.n) lc2[lineOf(z)] = (lc2[lineOf(z)] || 0) + 1;
      });
    if (
      Object.keys(lc2).some(function (z) {
        return lc2[z] > Math.ceil(NPd / 3);
      })
    )
      bad = true;
  });
  return bad;
}
function autoFixAny() {
  // disabled: it silently rebuilt the rotation on any phone that opened the match before kick-off
  return;
  if (FIVE) return;
  if (window._afx || run || sec > 0 || !D || !D.w) return;
  window._afx = 1;
  var key = "afx_" + (MID || "x");
  try {
    if (localStorage.getItem(key) === VER) return;
    localStorage.setItem(key, VER);
  } catch (e) {}
  var ts = ["w", "b"].filter(function (t) {
    return anyBad(t);
  });
  if (!ts.length) return;
  Promise.all(
    ts.map(function (t) {
      var pl = teamPlayers(t);
      return genAsync(
        pl.map(function (p) {
          return {
            n: p.n,
            p: p.p,
            off: p.off,
        sb: p.sb,
            lock: p.lock,
            ret: p.ret,
            mp: p.mp,
          };
        }),
        POS,
        100,
        null,
        {
          five: FIVE,
          mb: MBX(),
          mbm: 70,
          mbSoft: 0,
          np: NPd,
          m: MSUB,
          ms: Math.max(2, Math.ceil(20 / PM)),
        },
      );
    }),
  ).then(function (gs) {
    if (run || sec > 0) return;
    var ch = false;
    gs.forEach(function (g, i) {
      if (g.err) return;
      var t = ts[i],
        np = g.plan;
      np.gk = D[t].gk;
      np.dot = D[t].dot;
      var nd = { w: D.w, b: D.b };
      nd[t] = np;
      D = nd;
      ch = true;
    });
    if (ch) {
      savePlan();
      draw();
    }
  });
}
setTimeout(autoFixAny, 2500);
if (LEG) rput("plan", { w: D.w, b: D.b });
if (!MID) {
  initHome();
  try {
    sessionStorage.removeItem("home");
  } catch (x) {}
} else {
  document.body.classList.add("mview");
  var hb = document.createElement("div");
  hb.className = "mhd";
  hb.innerHTML =
    '<a href="#" id="toHome"><img src="logo.jpg" alt="" class="mlogo">‹ Matches</a><span><b>' +
    esc2(SETUP.name) +
    "</b> · by " +
    esc2(SETUP.by) +
    " · " +
    esc2(SETUP.five ? "5-a-side" : SETUP.f) +
    '</span><button id="qrb" class="pinb shb2" aria-label="Share and lock"><span class="shl" id="qrl"></span>Share</button><button id="pinb" class="pinb" hidden></button>';
  document.body.insertBefore(hb, document.body.firstChild);
  $("toHome").onclick = function (e) {
    e.preventDefault();
    try {
      sessionStorage.setItem("home", "1");
    } catch (x) {}
    location.hash = "";
    location.reload();
  };
}
draw();
upd();
dueChk();

function shareCard(btn) {
  var W = 1080,
    H = 1350,
    c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  var x = c.getContext("2d");
  var F = "system-ui,-apple-system,Segoe UI,Roboto,Cairo,sans-serif";
  var g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#0d1411");
  g.addColorStop(1, "#070a09");
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  var rg = x.createRadialGradient(W / 2, -80, 40, W / 2, -80, 900);
  rg.addColorStop(0, "rgba(241,210,122,.30)");
  rg.addColorStop(1, "rgba(241,210,122,0)");
  x.fillStyle = rg;
  x.fillRect(0, 0, W, H);
  x.strokeStyle = "rgba(255,255,255,.05)";
  x.lineWidth = 4;
  x.beginPath();
  x.arc(W / 2, 560, 250, 0, Math.PI * 2);
  x.stroke();
  x.beginPath();
  x.moveTo(0, 560);
  x.lineTo(W, 560);
  x.stroke();
  x.strokeStyle = "rgba(241,210,122,.35)";
  x.lineWidth = 3;
  rr(x, 40, 40, W - 80, H - 80, 48);
  x.stroke();
  function rr(x, a, b, w, h, r) {
    x.beginPath();
    x.moveTo(a + r, b);
    x.arcTo(a + w, b, a + w, b + h, r);
    x.arcTo(a + w, b + h, a, b + h, r);
    x.arcTo(a, b + h, a, b, r);
    x.arcTo(a, b, a + w, b, r);
    x.closePath();
  }
  function txt(t, X, Y, sz, col, al, wt) {
    x.font = (wt || 800) + " " + sz + "px " + F;
    x.fillStyle = col;
    x.textAlign = al || "left";
    x.textBaseline = "alphabetic";
    x.fillText(t, X, Y);
  }
  function fit(t, mw, sz, wt) {
    x.font = (wt || 800) + " " + sz + "px " + F;
    while (sz > 24 && x.measureText(t).width > mw) {
      sz -= 2;
      x.font = (wt || 800) + " " + sz + "px " + F;
    }
    return sz;
  }
  var nmT = (SETUP && SETUP.name) || "Match",
    sw = score("w"),
    sk = score("b"),
    done = !run && sec >= MT;
  var draw2 = function (img) {
    if (img) {
      x.save();
      rr(x, 96, 96, 120, 120, 28);
      x.clip();
      x.drawImage(img, 96, 96, 120, 120);
      x.restore();
    }
    txt("KORALOG", 244, 140, 30, "#f1d27a", "left", 800);
    var fs = fit(nmT, W - 340, 58);
    txt(nmT, 244, 200, fs, "#ffffff", "left", 800);
    var sub = [
      SETUP && SETUP.five
        ? "5-a-side"
        : SETUP && SETUP.size
          ? SETUP.size + "-a-side"
          : "",
      new Date().toLocaleDateString(undefined, {
        weekday: "short",
        day: "numeric",
        month: "short",
      }),
    ]
      .filter(Boolean)
      .join("  ·  ");
    txt(sub, W / 2, 330, 32, "rgba(255,255,255,.6)", "center", 600);
    var st = done
      ? "FULL TIME"
      : sec > 0
        ? "LIVE · " + Math.floor(sec / 60) + "'"
        : "KICK-OFF SOON";
    x.font = "800 30px " + F;
    var sw2 = x.measureText(st).width + 60;
    rr(x, W / 2 - sw2 / 2, 370, sw2, 58, 29);
    x.fillStyle = done ? "rgba(241,210,122,.16)" : "rgba(74,222,128,.16)";
    x.fill();
    txt(st, W / 2, 410, 30, done ? "#f1d27a" : "#4ade80", "center", 800);
    [
      [175, "w", "#ffffff", "White"],
      [W - 175, "b", "#111", "Black"],
    ].forEach(function (t) {
      x.beginPath();
      x.arc(t[0], 560, 78, 0, Math.PI * 2);
      x.fillStyle = t[2];
      x.fill();
      x.lineWidth = 6;
      x.strokeStyle = "rgba(241,210,122,.8)";
      x.stroke();
      x.beginPath();
      x.arc(t[0], 560, 26, 0, Math.PI * 2);
      x.lineWidth = 10;
      x.strokeStyle = "#d4af37";
      x.stroke();
      txt(t[3], t[0], 690, 40, "#fff", "center", 800);
    });
    var gg = x.createLinearGradient(0, 470, 0, 640);
    gg.addColorStop(0, "#fbe7a6");
    gg.addColorStop(1, "#c9a03a");
    txt(sw + " – " + sk, W / 2, 618, 150, gg, "center", 900);
    x.fillStyle = "rgba(255,255,255,.08)";
    x.fillRect(110, 750, W - 220, 2);
    function evs(k) {
      return EV.filter(function (e) {
        return e.k === k && (e.t === "g" || e.t === "y" || e.t === "r");
      }).sort(function (a, b) {
        return a.m - b.m;
      });
    }
    [
      [110, "w", "left"],
      [W - 110, "b", "right"],
    ].forEach(function (t) {
      var y = 820;
      evs(t[1])
        .slice(0, 9)
        .forEach(function (e) {
          var n = nm(e.k, e.p),
            lab =
              (e.t === "g" ? "⚽ " : e.t === "y" ? "🟨 " : "🟥 ") +
              n +
              "  " +
              e.m +
              "'";
          var fs2 = fit(lab, W / 2 - 140, 38, 700);
          txt(
            lab,
            t[0],
            y,
            fs2,
            e.t === "g" ? "#fff" : "rgba(255,255,255,.75)",
            t[2],
            700,
          );
          if (e.t === "g" && e.a) {
            txt(
              "assist " + e.a,
              t[0],
              y + 34,
              24,
              "rgba(255,255,255,.45)",
              t[2],
              600,
            );
            y += 30;
          }
          y += 62;
        });
      if (!evs(t[1]).length)
        txt("—", t[0], y, 38, "rgba(255,255,255,.3)", t[2], 700);
    });
    txt(
      "Made with KoraLog",
      W / 2,
      H - 90,
      30,
      "rgba(241,210,122,.8)",
      "center",
      700,
    );
    try { c.toBlob(function (bl) {
      if (!bl) return;
      var f = new File([bl], "koralog-" + sw + "-" + sk + ".png", {
        type: "image/png",
      });
      btn.textContent = "Share card";
      try {
        if (navigator.canShare && navigator.canShare({ files: [f] })) {
          navigator
            .share({ files: [f], title: nmT, text: nmT + " " + sw + "–" + sk })
            .catch(function () {});
          return;
        }
      } catch (e) {}
      var a = document.createElement("a");
      a.href = URL.createObjectURL(bl);
      a.download = f.name;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        URL.revokeObjectURL(a.href);
        a.remove();
      }, 2000);
    }, "image/png"); } catch (e) { btn.textContent = "Share card"; if (window.klToast) klToast("Couldn't make the image on this phone. Try again.", 1); }
  };
  btn.textContent = "Making…";
  var im = new Image();
  im.onload = function () {
    ((document.fonts && document.fonts.ready) || Promise.resolve()).then(
      function () {
        draw2(im);
      },
    );
  };
  im.onerror = function () {
    draw2(null);
  };
  im.src = "logo.jpg";
}
$("shr").onclick = function () {
  shareCard(this);
};


function flipP(d) {
  var p = $("pitch");
  if (!p) return;
  p.classList.remove("flipL", "flipR");
  void p.offsetWidth;
  p.classList.add(d > 0 ? "flipR" : "flipL");
  setTimeout(function () {
    p.classList.remove("flipL", "flipR");
  }, 650);
}
function slideIn(v, dir) {
  if (!dir) return;
  var els =
    v === "m"
      ? [].slice.call(
          document.querySelectorAll(".clock,.strip,.mg,.pitch,#bn,#teams"),
        )
      : [$(v)];
  var c = dir > 0 ? "slR" : "slL";
  els.forEach(function (e) {
    if (!e) return;
    e.classList.remove("slR", "slL");
    void e.offsetWidth;
    e.classList.add(c);
    setTimeout(function () {
      e.classList.remove(c);
    }, 450);
  });
}
(function () {
  var g = $("go");
  g.addEventListener("click", function (e) {
    if (!run) return;
    var r = g.getBoundingClientRect(),
      w = document.createElement("span");
    w.className = "kick";
    w.style.left = r.left + r.width / 2 + "px";
    w.style.top = r.top + r.height / 2 + "px";
    document.body.appendChild(w);
    setTimeout(function () {
      w.remove();
    }, 900);
    var t = $("time");
    t.classList.remove("tpop");
    void t.offsetWidth;
    t.classList.add("tpop");
  });
})();
try {
  obUi();
  if (OB.length) obFlush();
} catch (e) {}
/* ===== 4-features.js ===== */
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
/* ===== 5-extras.js ===== */
// KoraLog: penalties, scoreboard, undo, safety net (backups/audit/conflicts), service worker, error reports
/* ---------- penalty shootout after a draw ---------- */
function pkList(k) { return EV.filter(function (e) { return e.t === "pk" && e.k === k; }); }
function pkWin() {
  var a = pkList("w"), b = pkList("b"), sa = pens("w"), sb = pens("b"), na = a.length, nb = b.length, n = Math.max(5, na, nb);
  // decided as soon as one side can't catch up within 5 (then kick for kick)
  if (na <= 5 && nb <= 5) {
    if (sa + (5 - na) < sb) return "Black win on penalties 🏆";
    if (sb + (5 - nb) < sa) return "White win on penalties 🏆";
  }
  if (na === nb && na >= 5 && sa !== sb) return (sa > sb ? "White" : "Black") + " win on penalties 🏆";
  // like the real thing: 5 kicks each, then one each (sudden death)
  return "White " + sa + " – " + sb + " Black · " + (na >= 5 && nb >= 5 ? "sudden death" : "kicks " + na + "/5 – " + nb + "/5");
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
  window.klOpenPk = function () { render(); M.classList.add("on"); };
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

// sent back home because the match was deleted: say so once
if (!MID) {
  try {
    if (sessionStorage.getItem("kl_gone")) {
      sessionStorage.removeItem("kl_gone");
      klToast("El match da etmasa7.");
    }
  } catch (e) {}
}
/* ===== 6-anim.js ===== */
/* ======================================================================
   Football moments: short full-screen animations for goals, cards,
   injuries, substitutions, kick-off / full-time whistles and penalties.
   They play on every phone watching the match (also when the event comes
   from someone else). Pure CSS transforms, about 1.5 s, never block taps.
   ====================================================================== */
(function () {
  if (!MID) return;
  var css = document.createElement("style");
  css.textContent = [
    ".kfx{position:fixed;inset:0;z-index:250;pointer-events:none;display:grid;place-items:center;overflow:hidden}",
    ".kfx .bg{position:absolute;inset:0;animation:kfxBg 1.6s ease forwards}",
    "@keyframes kfxBg{0%{opacity:0}15%{opacity:1}75%{opacity:1}100%{opacity:0}}",
    ".kfx .ttl{position:relative;font:900 64px/1 system-ui,-apple-system,sans-serif;letter-spacing:-2px;color:#fff;text-shadow:0 8px 30px rgba(0,0,0,.5);animation:kfxTtl 1.6s cubic-bezier(.2,1.4,.3,1) forwards;text-align:center}",
    ".kfx .ttl small{display:block;font-size:20px;letter-spacing:0;font-weight:800;margin-top:10px;opacity:.95}",
    "@keyframes kfxTtl{0%{transform:scale(.3);opacity:0}25%{transform:scale(1.08);opacity:1}40%{transform:scale(1)}80%{opacity:1}100%{transform:scale(1.15);opacity:0}}",
    /* goal: ball flies into the net, net bulges, confetti */
    ".kfx.goal .bg{background:radial-gradient(70% 60% at 50% 45%,rgba(62,207,110,.5),transparent 75%),rgba(4,20,10,.86)}",
    ".kfx .net{position:absolute;top:22%;left:50%;width:220px;height:120px;margin-left:-110px;border:5px solid #fff;border-bottom:0;border-radius:6px 6px 0 0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.25) 0 2px,transparent 2px 14px),repeating-linear-gradient(90deg,rgba(255,255,255,.25) 0 2px,transparent 2px 14px);animation:kfxNet 1.6s ease forwards}",
    "@keyframes kfxNet{0%,30%{transform:scale(1)}42%{transform:scale(1.06,1.12)}55%{transform:scale(1)}85%{opacity:1}100%{opacity:0}}",
    ".kfx .ball{position:absolute;left:50%;bottom:8%;width:46px;height:46px;margin-left:-23px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff 0 30%,#ddd 31% 100%);box-shadow:inset -6px -6px 0 rgba(0,0,0,.12);animation:kfxBall 1.6s cubic-bezier(.3,.7,.4,1) forwards}",
    ".kfx .ball::after{content:'';position:absolute;inset:14px;background:#111;clip-path:polygon(50% 0,100% 38%,82% 100%,18% 100%,0 38%)}",
    "@keyframes kfxBall{0%{transform:translate(0,0) scale(1) rotate(0)}38%{transform:translate(0,-58vh) scale(.55) rotate(540deg)}48%{transform:translate(0,-55vh) scale(.5) rotate(600deg)}85%{opacity:1}100%{transform:translate(0,-55vh) scale(.5) rotate(620deg);opacity:0}}",
    ".kfx .cf{position:absolute;top:-10px;width:9px;height:14px;border-radius:2px;animation:kfxCf 1.6s ease-in forwards}",
    "@keyframes kfxCf{0%{transform:translateY(0) rotate(0);opacity:0}10%{opacity:1}100%{transform:translateY(105vh) rotate(720deg);opacity:.9}}",
    /* card: the card flips out of the referee's pocket */
    ".kfx.card .bg{background:rgba(0,0,0,.78)}",
    ".kfx .kc{position:absolute;top:24%;width:110px;height:150px;border-radius:12px;box-shadow:0 20px 40px rgba(0,0,0,.5);animation:kfxCard 1.6s cubic-bezier(.2,1.3,.3,1) forwards}",
    ".kfx .kc.y{background:linear-gradient(160deg,#ffe066,#f2c200)}.kfx .kc.r{background:linear-gradient(160deg,#ff6b6b,#d61f1f)}",
    "@keyframes kfxCard{0%{transform:translateY(60vh) rotate(-25deg) rotateY(90deg)}35%{transform:translateY(0) rotate(-6deg) rotateY(0)}50%{transform:rotate(4deg)}60%{transform:rotate(0)}85%{opacity:1}100%{transform:translateY(-10px);opacity:0}}",
    ".kfx.card .ttl{margin-top:200px;font-size:40px}",
    /* injury: a medical cross pulses */
    ".kfx.inj .bg{background:radial-gradient(60% 50% at 50% 40%,rgba(229,72,77,.45),transparent 70%),rgba(18,6,6,.86)}",
    ".kfx .crs{position:absolute;top:22%;width:120px;height:120px;animation:kfxPulse 1.6s ease forwards}",
    ".kfx .crs::before,.kfx .crs::after{content:'';position:absolute;background:#fff;border-radius:8px}.kfx .crs::before{left:40px;top:0;width:40px;height:120px}.kfx .crs::after{top:40px;left:0;width:120px;height:40px}",
    "@keyframes kfxPulse{0%{transform:scale(.2);opacity:0}25%{transform:scale(1.1);opacity:1}40%,60%{transform:scale(1)}50%{transform:scale(1.08)}85%{opacity:1}100%{opacity:0}}",
    ".kfx.inj .ttl{margin-top:190px;font-size:38px}",
    /* substitution: two arrows swap */
    ".kfx.sub .bg{background:radial-gradient(70% 50% at 50% 50%,rgba(241,210,122,.28),rgba(8,10,8,.85))}",
    ".kfx .arr{position:absolute;top:30%;font:900 90px/1 system-ui;animation:kfxUp 1.6s ease forwards}",
    ".kfx .arr.in{left:22%;color:#4ade80}.kfx .arr.out{right:22%;color:#f87171;animation-name:kfxDn}",
    "@keyframes kfxUp{0%{transform:translateY(40px);opacity:0}30%{transform:translateY(-10px);opacity:1}80%{opacity:1}100%{transform:translateY(-40px);opacity:0}}",
    "@keyframes kfxDn{0%{transform:translateY(-40px);opacity:0}30%{transform:translateY(10px);opacity:1}80%{opacity:1}100%{transform:translateY(40px);opacity:0}}",
    ".kfx.sub .ttl{font-size:44px;margin-top:170px}",
    /* whistle: shakes with sound waves */
    ".kfx.wh .bg{background:radial-gradient(70% 55% at 50% 40%,rgba(241,210,122,.22),transparent 70%),rgba(6,8,7,.86)}",
    ".kfx .whs{position:absolute;top:24%;width:150px;height:110px;animation:kfxWh 1.6s ease forwards}",
    "@keyframes kfxWh{0%{transform:scale(.3) rotate(-20deg);opacity:0}20%{transform:scale(1.1) rotate(8deg);opacity:1}30%{transform:rotate(-8deg)}40%{transform:rotate(8deg)}50%{transform:rotate(-4deg)}60%{transform:rotate(0)}85%{opacity:1}100%{opacity:0}}",
    ".kfx .wv{position:absolute;top:calc(26% + 20px);width:60px;height:60px;border:4px solid rgba(255,255,255,.7);border-radius:50%;animation:kfxWave 1.2s ease-out .2s 2 forwards;opacity:0}",
    "@keyframes kfxWave{0%{transform:scale(.6);opacity:.9}100%{transform:scale(3.2);opacity:0}}",
    ".kfx.wh .ttl{margin-top:190px;font-size:46px}",
    /* penalty: ball shoots, keeper dives */
    ".kfx.pk .bg{background:radial-gradient(70% 60% at 50% 45%,rgba(241,210,122,.35),transparent 75%),rgba(10,10,6,.86)}",
    ".kfx.pk.miss .bg{background:radial-gradient(70% 60% at 50% 45%,rgba(229,72,77,.35),transparent 75%),rgba(15,5,5,.86)}",
    ".kfx.pk.miss .ball{animation-name:kfxMiss}",
    "@keyframes kfxMiss{0%{transform:translate(0,0) scale(1)}40%{transform:translate(38vw,-62vh) scale(.5) rotate(500deg)}85%{opacity:1}100%{transform:translate(44vw,-66vh) scale(.45);opacity:0}}",
    /* brace / hat-trick: a gold badge drops in above the title */
    ".kfx .bdg{position:absolute;top:12%;padding:8px 18px;border-radius:999px;font:900 18px/1 system-ui;letter-spacing:2px;color:#1a1408;background:linear-gradient(135deg,#ffe9a8,#e7b84a);box-shadow:0 10px 30px rgba(231,184,74,.5);animation:kfxBdg 1.9s cubic-bezier(.2,1.5,.3,1) forwards}",
    "@keyframes kfxBdg{0%{transform:translateY(-80px) scale(.6);opacity:0}30%{transform:translateY(0) scale(1.1);opacity:1}45%{transform:scale(1)}85%{opacity:1}100%{opacity:0}}",
    /* kick-off: the ball rolls through the centre circle */
    ".kfx .cc{position:absolute;top:calc(50% - 90px);width:180px;height:180px;border:4px solid rgba(255,255,255,.35);border-radius:50%;animation:kfxPulse 1.6s ease forwards}",
    ".kfx.ko .ball{bottom:auto;top:calc(50% - 23px);left:-60px;margin:0;animation:kfxRoll 1.6s cubic-bezier(.3,.8,.3,1) forwards}",
    "@keyframes kfxRoll{0%{transform:translateX(0) rotate(0)}55%{transform:translateX(calc(50vw + 37px)) rotate(720deg)}85%{opacity:1}100%{transform:translateX(calc(50vw + 37px)) rotate(760deg);opacity:0}}",
    ".kfx.ko .ttl{margin-top:260px;font-size:46px}",
    /* clock ring: last seconds of a period (substitution coming) */
    ".kring.soon .kr1{stroke:#ffb547;animation:krSoon .8s ease-in-out infinite}",
    ".kring.soon .time{animation:krT .8s ease-in-out infinite}",
    "@keyframes krSoon{50%{filter:drop-shadow(0 0 14px rgba(255,181,71,.9))}}",
    "@keyframes krT{50%{transform:scale(1.08);color:#ffcf7a}}",
  ].join("\n");
  document.head.appendChild(css);

  function play(kind, title, sub, extra) {
    if (document.hidden) return;
    var d = document.createElement("div");
    d.className = "kfx " + kind + (extra ? " " + extra : "");
    var h = '<div class="bg"></div>';
    if (kind === "goal" || kind === "pk") {
      h += '<div class="net"></div><div class="ball"></div>';
      if (kind === "goal" || extra !== "miss")
        for (var i = 0; i < 36; i++)
          h += '<i class="cf" style="left:' + Math.round(Math.random() * 100) + "%;background:" + ["#f1d27a", "#3ecf6e", "#fff", "#60a5fa", "#f87171"][i % 5] + ";animation-delay:" + (0.35 + Math.random() * 0.4).toFixed(2) + "s;animation-duration:" + (1 + Math.random() * 0.6).toFixed(2) + 's"></i>';
    }
    if (kind === "card") h += '<div class="kc ' + extra + '"></div>';
    if (kind === "inj") h += '<div class="crs"></div>';
    if (kind === "sub") h += '<div class="arr in">↑</div><div class="arr out">↓</div>';
    if (kind === "wh")
      h += '<div class="wv"></div><svg class="whs" viewBox="0 0 150 110"><defs><linearGradient id="kwg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#b9c2bd"/></linearGradient></defs><rect x="8" y="34" width="70" height="26" rx="6" fill="url(#kwg)"/><circle cx="96" cy="62" r="40" fill="url(#kwg)"/><circle cx="96" cy="62" r="14" fill="#2b302d"/><rect x="58" y="22" width="22" height="16" rx="4" fill="#f1d27a"/><path d="M60 24 C40 0 10 6 6 26" stroke="#f1d27a" stroke-width="5" fill="none" stroke-linecap="round"/></svg>';
    if (kind === "goal" && window._kfxBadge) { h += '<div class="bdg">' + window._kfxBadge + "</div>"; window._kfxBadge = ""; }
    if (extra === "ko") h += '<div class="cc"></div><div class="ball"></div>';
    h += '<div class="ttl">' + title + (sub ? "<small>" + sub + "</small>" : "") + "</div>";
    d.innerHTML = h;
    document.body.appendChild(d);
    try { if (navigator.vibrate) navigator.vibrate(kind === "goal" ? [80, 60, 80, 60, 200] : 60); } catch (e) {}
    setTimeout(function () { d.remove(); }, 2000);
  }
  window.klFx = play;

  // was this team behind at some point before this goal?
  function wasBehind(k) {
    var a = 0, b = 0, behind = false;
    EV.filter(function (x) { return x && x.t === "g"; }).slice(0, -1).forEach(function (x) {
      if (x.k === k) a++; else b++;
      if (a < b) behind = true;
    });
    return behind;
  }
  function tname(k) { try { return tn(k); } catch (e) { return k === "w" ? "White" : "Black"; } }
  var seen = null, wasRun = null, lastSec = null;
  function scan() {
    if (!Array.isArray(EV)) return;
    var ids = {};
    EV.forEach(function (e) { if (e && e.id) ids[e.id] = e; });
    if (seen === null) { seen = ids; wasRun = run; lastSec = sec; return; }
    for (var id in ids) {
      if (seen[id]) continue;
      var e = ids[id];
      if (e.t === "g") {
        var mine = EV.filter(function (x) { return x && x.t === "g" && x.k === e.k && x.p === e.p; }).length;
        var me = score(e.k), them = score(e.k === "w" ? "b" : "w");
        window._kfxBadge = mine >= 3 ? "🎩 HAT-TRICK" : mine === 2 ? "⚽⚽ BRACE" : "";
        play("goal", me === them ? "EQUALISER!" : me === them + 1 && me > 1 && EV.some(function (x) { return x && x.t === "g" && x.k !== e.k; }) && wasBehind(e.k) ? "COMEBACK!" : "GOAL!", esc(e.p || "") + " · " + tname(e.k));
      }
      else if (e.t === "y") play("card", "Yellow card", esc(e.p || ""), "y");
      else if (e.t === "r") play("card", e.y2 ? "Second yellow" : "Red card", esc(e.p || ""), "r");
      else if (e.t === "i") play("inj", e.lt ? "Knock" : "Injury", esc(e.p || ""));
      else if (e.t === "pk") play("pk", e.ok ? "Scored!" : "Missed", tname(e.k), e.ok ? "" : "miss");
    }
    seen = ids;
    // kick-off and full time
    if (wasRun === false && run && sec < 5) play("wh", "Kick-off", "", "ko");
    // the clock keeps running after 90' until the organiser ends the match,
    // so blow the whistle when the time is reached (and at half time)
    if (lastSec !== null && run) {
      if (lastSec < MT && sec >= MT) play("wh", "Full time", score("w") + " – " + score("b"));
      else if (lastSec < MT / 2 && sec >= MT / 2 && sec < MT / 2 + 30) play("wh", "Half time", score("w") + " – " + score("b"));
    }
    // last 10 seconds before a substitution: the clock ring glows orange
    var ring = document.querySelector(".kring");
    if (ring) {
      var left = PS - (sec % PS);
      ring.classList.toggle("soon", !!run && sec < MT && left <= 10 && left > 0);
    }
    lastSec = sec;
    wasRun = run;
    // a new period with substitutions
  }
  setInterval(scan, 400);
})();
