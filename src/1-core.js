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
