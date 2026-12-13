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
      us = {},
      nl = 0;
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
  var _fromM = false;
  try {
    _fromM = sessionStorage.getItem("home") === "1";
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
    done = !run && sec >= MT,
    live = run || (sec > 0 && !done);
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

