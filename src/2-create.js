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
