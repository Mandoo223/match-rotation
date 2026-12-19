/* KoraLog rotation engine: builds the substitution plan. Also sent to a Web Worker as text, so keep these three functions self-contained. */
function assignDP(players, POSL, costFn) {
  var n = players.length,
    M = 1 << n,
    INF = 1e9,
    dp = new Float64Array(M).fill(INF),
    ch = new Int8Array(M).fill(-1);
  dp[0] = 0;
  var CM = [];
  for (var ii = 0; ii < n; ii++) {
    CM.push(new Float64Array(n));
    for (var jj = 0; jj < n; jj++) CM[ii][jj] = costFn(players[ii], POSL[jj]);
  }
  for (var m = 0; m < M; m++) {
    if (dp[m] >= INF) continue;
    var i = 0,
      t = m;
    while (t) {
      i += t & 1;
      t >>= 1;
    }
    if (i >= n) continue;
    var pl = players[i];
    for (var j = 0; j < n; j++) {
      if (m & (1 << j)) continue;
      var c = CM[i][j];
      if (c >= INF) continue;
      var nm = m | (1 << j),
        v = dp[m] + c;
      if (v < dp[nm]) {
        dp[nm] = v;
        ch[nm] = j;
      }
    }
  }
  if (dp[M - 1] >= INF) return null;
  var res = {},
    m2 = M - 1;
  for (var k = n - 1; k >= 0; k--) {
    var j2 = ch[m2];
    res[POSL[j2]] = players[k];
    m2 ^= 1 << j2;
  }
  return { a: res, c: dp[M - 1] };
}

function lineOf(q) {
  if (q === "GK") return "G";
  if (/^(LW|RW|ST|LS|RS|LAM|RAM|CAM)$/.test(q)) return "A";
  if (/^(LB|RB|LCB|RCB|CB|LD|RD|DF)$/.test(q)) return "D";
  return "M";
}

function genTeam(players, POSL, trials, pre, opt) {
  opt = opt || {};
  if (opt.five) return gen5(players, POSL, pre, opt.np || 18);
  var GL = { ATT: "A", MID: "M", DEF: "D" },
    BR = {};
  players = players.map(function (p) {
    if (!p.p || !p.p.some(function (q) { return GL[q]; })) return p;
    var ex = [],
      br = {};
    p.p.forEach(function (q, i) {
      var qs = GL[q]
        ? POSL.filter(function (x) {
            return x !== "GK" && lineOf(x) === GL[q];
          })
        : [q];
      qs.forEach(function (x) {
        if (ex.indexOf(x) < 0) {
          ex.push(x);
          br[x] = i;
        }
      });
    });
    BR[p.n] = br;
    return Object.assign({}, p, { p: ex.length ? ex : ["ANY"] });
  });
  function gen5(players, POSL, pre, NP) {
    var R5 = {},
      F5 = {};
    players.forEach(function (p) {
      if (p.ret != null) R5[p.n] = +p.ret;
      if (p.from != null) F5[p.n] = +p.from;
    });
    var names = players.map(function (p) {
        return p.n;
      }),
      S = POSL.length;
    if (names.length < S) return { err: "Need at least " + S + " players" };
    var hasGK = POSL.indexOf("GK") >= 0,
      hist = [],
      pl = {},
      gkc = {},
      wait = {};
    names.forEach(function (n) {
      pl[n] = 0;
      gkc[n] = 0;
      wait[n] = 0;
    });
    function rec(a) {
      var on = {};
      POSL.forEach(function (q) {
        on[a[q]] = 1;
        pl[a[q]]++;
        if (q === "GK") gkc[a[q]]++;
      });
      names.forEach(function (n) {
        if (on[n]) {
          wait[n] = 0;
          orun[n] = (orun[n] || 0) + 1;
        } else {
          wait[n]++;
          orun[n] = 0;
        }
      });
    }
    var orun = {};
    if (pre && pre.length) {
      pre.forEach(function (a) {
        var b = {};
        POSL.forEach(function (q) {
          b[q] = names.indexOf(a[q]) >= 0 ? a[q] : null;
        });
        hist.push(b);
      });
    } else {
      var a0 = {},
        o = POSL.filter(function (q) {
          return q !== "GK";
        });
      o.forEach(function (q, i) {
        a0[q] = names[i];
      });
      if (hasGK) a0.GK = names[o.length];
      hist.push(a0);
    }
    var free = names.filter(function (n) {
      return !POSL.some(function (q) {
        return hist[hist.length - 1][q] === n;
      });
    });
    POSL.forEach(function (q) {
      if (!hist[hist.length - 1][q]) hist[hist.length - 1][q] = free.shift();
    });
    hist.forEach(rec);
    for (var k = hist.length; k < NP; k++) {
      var prev = hist[k - 1],
        nx = {};
      POSL.forEach(function (q) {
        nx[q] = prev[q];
      });
      var onN = POSL.map(function (q) {
          return nx[q];
        }),
        bench = names.filter(function (n) {
          return onN.indexOf(n) < 0 && !(F5[n] > k);
        });
      if (bench.length) {
        var cand = POSL.filter(function (q) {
          return q !== "GK";
        });
        var oq = cand.sort(function (a, b) {
          return (
            orun[nx[b]] - orun[nx[a]] ||
            pl[nx[b]] - pl[nx[a]] ||
            (a < b ? -1 : 1)
          );
        })[0];
        var inn = bench.sort(function (a, b) {
          return (
            (R5[b] === k) - (R5[a] === k) || wait[b] - wait[a] || pl[a] - pl[b]
          );
        })[0];
        nx[oq] = inn;
      }
      if (hasGK) {
        var cur = nx.GK,
          oc = POSL.filter(function (q) {
            return q !== "GK";
          }).sort(function (a, b) {
            return gkc[nx[a]] - gkc[nx[b]] || pl[nx[b]] - pl[nx[a]];
          })[0];
        if (oc && nx[oc] !== cur && gkc[nx[oc]] <= gkc[cur]) {
          nx.GK = nx[oc];
          nx[oc] = cur;
        }
      }
      hist.push(nx);
      rec(nx);
    }
    var plan = { all: names };
    POSL.forEach(function (q) {
      plan[q] = hist.map(function (h) {
        return h[q];
      });
    });
    return { plan: plan };
  }
  var NP = opt.np || 9,
    S = POSL.length,
    N = players.length,
    B = N - S,
    MS = opt.m ? Math.min(opt.m, B) : B;
  if (N < S) return { err: "Need at least " + S + " players" };
  var P = {},
    LK = {};
  players.forEach(function (p) {
    P[p.n] = p.p;
    if (p.lock && p.p[0] !== "ANY") LK[p.n] = 1;
  });
  var names = players.map(function (p) {
    return p.n;
  });
  function rank(n, pos) {
    var i = P[n].indexOf(pos);
    if (BR[n] && pos in BR[n]) i = BR[n][pos];
    if (LK[n]) return i === 0 ? 0 : 1e9;
    if (i >= 0) return i;
    return P[n].indexOf("ANY") >= 0 ? 1.5 : OOPOK ? 30 : 1e9;
  }
  var OOPOK = false;

  var FX = {},
    RET = {},
    FROM = {},
    SB = {},
    MPf = {};
  players.forEach(function (p) {
    if (p.mp) MPf[p.n] = p.mp;
    if (p.off != null && p.off !== "") FX[p.n] = +p.off;
    if (p.ret != null) RET[p.n] = +p.ret;
    if (p.from != null) FROM[p.n] = +p.from;
    if (p.sb) SB[p.n] = 1;
  });
  var sumF = 0,
    autoN = 0;
  names.forEach(function (n) {
    if (n in FX) sumF += FX[n];
    else autoN++;
  });
  var TB = B * NP,
    MST = opt.ms || 2,
    MB = opt.mb != null ? opt.mb : null;
  var lateN = names.filter(function (n) {
    return FROM[n] > 0 || n in RET;
  }).length;
  if (MB != null && !opt.mbSoft && !lateN && B > 0 && TB - sumF > autoN * MB)
    return {
      err:
        "With " +
        N +
        " players not everyone can play " +
        opt.mbm +
        "+ minutes. Max " +
        Math.floor((NP * (N - B)) / (NP - MB)) +
        " players per team (or set bench turns manually).",
    };
  if (B > 0 && sumF > TB)
    return {
      err: "Too many bench turns set (" + sumF + "). Max total is " + TB,
    };
  if (B > 0 && autoN === 0 && sumF !== TB)
    return { err: "Bench turns must add up to " + TB + " (now " + sumF + ")" };
  var best = null,
    cap = B ? Math.ceil(autoN ? (TB - sumF) / autoN : 0) : 0;
  var GAP = Math.max(
    2,
    Math.min(Math.ceil(NP / 2), Math.floor(NP / Math.max(1, cap))),
  );
  function capOf(n, lv) {
    if (n in FX) return FX[n];
    var c0 = lv >= 3 ? 99 : cap + (lv >= 2 ? 2 : 0);
    // Late or injured players are exempt from the 70-minute minimum.
    if (FROM[n] > 0 || n in RET) return Math.max(c0, 99);
    return MB != null && (lv < 3 || !opt.mbSoft) ? Math.min(c0, MB) : c0;
  }
  for (var pass = 0; pass < 2 && !best; pass++) {
    var HARD = pass === 0;
    var T0 = Date.now();
    for (var tr = 0; tr < trials || (!best && pass === 1 && tr < 300); tr++) {
      // spend at most ~1.2 s looking for a better rotation, but always try at least 30
      if (best && opt.tmax && tr >= 30 && Date.now() - T0 > opt.tmax) break;
      var ordN = names
          .filter(function (n) {
            return FX[n] !== 0;
          })
          .sort(function (a, b) {
            return (FROM[a] > 0 || !!SB[a]) - (FROM[b] > 0 || !!SB[b]);
          }),
        bench = ordN.slice(Math.max(0, ordN.length - B));
      if (bench.length < B) bench = names.slice(N - B);
      var on = names.filter(function (n) {
          return bench.indexOf(n) < 0;
        }),
        cnt = {},
        pp = {};
      names.forEach(function (n) {
        cnt[n] = 0;
      });
      var LO = {};
      bench.forEach(function (n) {
        cnt[n] = 1;
        LO[n] = [0];
      });
      function addpp(a) {
        for (var q in a) {
          var k = a[q] + "|" + q;
          pp[k] = (pp[k] || 0) + 1;
        }
      }
      var hist,
        cost,
        ok = true,
        newIn = [],
        ENT = {};
      if (pre && pre.length) {
        hist = pre.map(function (a) {
          return Object.assign({}, a);
        });
        cost = 0;
        names.forEach(function (n) {
          cnt[n] = 0;
        });
        LO = {};
        hist.forEach(function (a, hi) {
          addpp(a);
          var onn = POSL.map(function (q) {
            return a[q];
          });
          names.forEach(function (n) {
            if (onn.indexOf(n) < 0) {
              cnt[n]++;
              (LO[n] = LO[n] || []).push(hi);
            }
          });
        });
        var lastOn = POSL.map(function (q) {
            return hist[hist.length - 1][q];
          }),
          prevOn =
            hist.length > 1
              ? POSL.map(function (q) {
                  return hist[hist.length - 2][q];
                })
              : lastOn;
        newIn = lastOn.filter(function (n) {
          return prevOn.indexOf(n) < 0;
        });
        hist.forEach(function (a, hi) {
          if (!hi) return;
          var o1 = POSL.map(function (q) {
            return hist[hi - 1][q];
          });
          POSL.forEach(function (q) {
            if (o1.indexOf(a[q]) < 0) ENT[a[q]] = hi;
          });
        });
        bench = names.filter(function (n) {
          return lastOn.indexOf(n) < 0;
        });
      } else {
        var r0 = assignDP(on, POSL, function (n, q) {
          return rank(n, q);
        });
        if (!r0) {
          OOPOK = true;
          r0 = assignDP(on, POSL, function (n, q) {
            return rank(n, q);
          });
          OOPOK = false;
        }
        if (!r0) continue;
        hist = [r0.a];
        cost = r0.c;
        addpp(r0.a);
      }
      for (var k = hist.length; k < NP && ok; k++) {
        var prev = hist[k - 1],
          onNow = POSL.map(function (q) {
            return prev[q];
          }),
          prevPos = {};
        POSL.forEach(function (q) {
          prevPos[prev[q]] = q;
        });
        var got = null;
        function combos(arr, k) {
          var res = [];
          (function go(st, acc) {
            if (acc.length === k) {
              res.push(acc.slice());
              return;
            }
            for (var x = st; x < arr.length; x++) {
              acc.push(arr[x]);
              go(x + 1, acc);
              acc.pop();
            }
          })(0, []);
          return res;
        }
        for (var lv = 0; lv < 4 && !got; lv++) {
          for (var oo = 0; oo < 2 && !got; oo++) {
            OOPOK = oo === 1;
            var cand = onNow.filter(function (n) {
              if (lv < 3 && opt.hold && n === opt.hold.n && k >= opt.hold.from && k <= opt.hold.to) return false;
              return (
                names.indexOf(n) >= 0 &&
                (lv >= 1 || !(n in ENT) || k - ENT[n] >= MST) &&
                cnt[n] < capOf(n, lv)
              );
            });
            var BB =
              onNow.filter(function (n) {
                return names.indexOf(n) >= 0;
              }).length +
              bench.length -
              POSL.length;
            if (BB < 0) break;
            BB = Math.min(BB, MS);
            var ab = bench.filter(function (n) {
              return !(FROM[n] > k) && !(RET[n] > k);
            });
            BB = Math.min(BB, ab.length);
            if (cand.length < BB) continue;
            var insS =
              ab.length > BB
                ? combos(ab, BB)
                    .filter(function (c) {
                      return ab.every(function (n) {
                        return RET[n] !== k || c.indexOf(n) >= 0;
                      });
                    })
                    .map(function (c) {
                      return {
                        c: c,
                        s:
                          -c.reduce(function (a, n) {
                            var lo = LO[n];
                            return (
                              a +
                              cnt[n] * 10 +
                              (lo && lo.length ? k - lo[lo.length - 1] : 0)
                            );
                          }, 0) +
                          Math.random() * 3,
                      };
                    })
                    .sort(function (a, b) {
                      return a.s - b.s;
                    })
                    .slice(0, 4)
                    .map(function (x) {
                      return x.c;
                    })
                : [ab];
            for (var ii = 0; ii < insS.length && !got; ii++) {
              var ins = insS[ii];
              var cs = combos(cand, BB)
                .map(function (c) {
                  return {
                    c: c,
                    s:
                      c.reduce(function (a, n) {
                        var lo = LO[n],
                          g = lo && lo.length ? k - lo[lo.length - 1] : 99;
                        return (
                          a +
                          cnt[n] * 10 +
                          (g < GAP ? (GAP - g) * 25 : 0) +
                          ((k * 90) / NP === 40
                            ? hist.every(function (hh) {
                                return POSL.some(function (qq) {
                                  return hh[qq] === n;
                                });
                              })
                              ? -60
                              : 30
                            : 0)
                        );
                      }, 0) +
                      Math.random() * 6,
                  };
                })
                .sort(function (a, b) {
                  return a.s - b.s;
                })
                .slice(0, 300);
              var bestC = null,
                nf = 0;
              for (var ci = 0; ci < cs.length && nf < 8 && ci < 60; ci++) {
                var outs = cs[ci].c,
                  nxt = onNow
                    .filter(function (n) {
                      return outs.indexOf(n) < 0 && names.indexOf(n) >= 0;
                    })
                    .concat(ins);
                if (nxt.length !== POSL.length) continue;
                var r = assignDP(nxt, POSL, function (n, q) {
                  if (opt.hold && n === opt.hold.n && k >= opt.hold.from && k <= opt.hold.to)
                    return q === opt.hold.q ? -50 : 500;
                  var c = rank(n, q);
                  if (c >= 1e9) return c;
                  if (c === 30) {
                    var oth = 0;
                    for (var ho = 0; ho < hist.length; ho++)
                      for (var qo in hist[ho])
                        if (hist[ho][qo] === n && lineOf(qo) !== lineOf(q))
                          oth++;
                    c = 30 - Math.min(8, oth);
                    if (
                      prevPos[n] &&
                      P[n].indexOf(prevPos[n]) < 0 &&
                      P[n][0] !== "ANY"
                    )
                      c += 25;
                    return c;
                  }
                  var an = P[n].indexOf(q) < 0;
                  var lp = 0;
                  if (an) {
                    var us = {};
                    for (var hz = 0; hz < hist.length; hz++)
                      for (var qz in hist[hz])
                        if (hist[hz][qz] === n) us[qz] = 1;
                    if (!us[q] && Object.keys(us).length >= 3) {
                      if (HARD) return 1e9;
                      lp += 60;
                    }
                    if (
                      !us[q] &&
                      Object.keys(us).some(function (z) {
                        return lineOf(z) === lineOf(q);
                      })
                    ) {
                      if (HARD) return 1e9;
                      lp += 40;
                    }
                    var ul = {};
                    Object.keys(us).forEach(function (z) {
                      ul[lineOf(z)] = 1;
                    });
                    if (
                      ul[lineOf(q)] &&
                      !(prevPos[n] && lineOf(prevPos[n]) === lineOf(q))
                    ) {
                      if (HARD) return 1e9;
                      lp += 40;
                    }
                    var L = lineOf(q);
                    if (prevPos[n] && lineOf(prevPos[n]) === L) lp += 2;
                    var lc = 0;
                    for (var hk = 0; hk < hist.length; hk++)
                      for (var qq in hist[hk])
                        if (hist[hk][qq] === n && lineOf(qq) === L) lc++;
                    lp += lc * 0.7;
                    if (P[n][0] === "ANY") {
                      var lastL = null,
                        lastC = 0;
                      for (var hz = 0; hz < hist.length; hz++)
                        for (var qz in hist[hz])
                          if (hist[hz][qz] === n) {
                            var lz = lineOf(qz);
                            if (lz === lastL) lastC++;
                            else {
                              lastL = lz;
                              lastC = 1;
                            }
                          }
                      if (lastL && lastL !== lineOf(q) && lastC < 3)
                        lp += (3 - lastC) * 10;
                    }
                    if (P[n][0] === "ANY") {
                      var Lq = lineOf(q),
                        rl = 0,
                        tl = 0;
                      for (var hr2 = hist.length - 1; hr2 >= 0; hr2--) {
                        var inL = false;
                        for (var q5 in hist[hr2])
                          if (hist[hr2][q5] === n && lineOf(q5) === Lq)
                            inL = true;
                        if (inL) rl++;
                        else break;
                      }
                      for (var h6 = 0; h6 < hist.length; h6++)
                        for (var q6 in hist[h6])
                          if (hist[h6][q6] === n && lineOf(q6) === Lq) tl++;
                      if (rl >= 2 || tl >= Math.ceil(NP / 3)) {
                        if (HARD) return 1e9;
                        lp += 80;
                      }
                    }
                    if (P[n][0] === "ANY" && prevPos[n] === q) {
                      var run = 0;
                      for (
                        var hr = hist.length - 1;
                        hr >= 0 && hist[hr][q] === n;
                        hr--
                      )
                        run++;
                      if (run >= 3) lp += (run - 2) * 12;
                    }
                  } else if (P[n].length >= 2) {
                    var u2 = {},
                      nu = 0;
                    for (var hy = 0; hy < hist.length; hy++)
                      for (var qy in hist[hy])
                        if (hist[hy][qy] === n && !u2[qy]) {
                          u2[qy] = 1;
                          nu++;
                        }
                    if (nu === 1 && !u2[q] && !prevPos[n])
                      lp -= k >= 4 ? 1.6 : 0.5;
                  }
                  return (
                    c * 4 +
                    lp +
                    (pp[n + "|" + q] || 0) * 0.25 +
                    (prevPos[n] && prevPos[n] !== q ? 25 : 0)
                  );
                });
                if (r) {
                  nf++;
                  var tc = r.c + cs[ci].s * 0.15;
                  if (!bestC || tc < bestC.tc)
                    bestC = { r: r, outs: outs, ins: ins, tc: tc };
                }
              }
              if (bestC) got = bestC;
            }
          }
        }
        OOPOK = false;
        if (!got) {
          ok = false;
          break;
        }
        got.outs.forEach(function (n) {
          cnt[n]++;
          (LO[n] = LO[n] || []).push(k);
        });
        bench.forEach(function (n) {
          if (got.ins.indexOf(n) < 0) cnt[n]++;
        });
        newIn = got.ins;
        got.ins.forEach(function (n) {
          ENT[n] = k;
        });
        bench = bench
          .filter(function (n) {
            return got.ins.indexOf(n) < 0;
          })
          .concat(got.outs);
        hist.push(got.r.a);
        addpp(got.r.a);
        cost += got.r.c;
      }
      if (!ok) continue;
      var mins = names.map(function (n) {
          return NP - cnt[n];
        }),
        spread = Math.max.apply(null, mins) - Math.min.apply(null, mins),
        zero = B
          ? names.filter(function (n) {
              return cnt[n] === 0;
            }).length
          : 0;
      var fxp = 0;
      names.forEach(function (n) {
        if (n in FX) fxp += Math.abs(cnt[n] - FX[n]);
      });
      var am = names
        .filter(function (n) {
          return !(n in FX);
        })
        .map(function (n) {
          return NP - cnt[n];
        });
      spread = am.length
        ? Math.max.apply(null, am) - Math.min.apply(null, am)
        : 0;
      zero = B
        ? names.filter(function (n) {
            return !(n in FX) && cnt[n] === 0;
          }).length
        : 0;
      var gp = 0;
      names.forEach(function (n) {
        var lo = LO[n] || [];
        for (var gi = 1; gi < lo.length; gi++) {
          var gg = lo[gi] - lo[gi - 1];
          if (gg < GAP) gp += (GAP - gg) * (GAP - gg);
        }
      });
      var MV = 0;
      for (var hm = 1; hm < hist.length; hm++)
        for (var qm in hist[hm]) {
          var pm = hist[hm][qm];
          if (
            pm !== hist[hm - 1][qm] &&
            POSL.some(function (z) {
              return hist[hm - 1][z] === pm;
            })
          )
            MV++;
        }
      var one = 0;
      names.forEach(function (n) {
        if ((P[n].length < 2 && P[n][0] !== "ANY") || LK[n]) return;
        var u3 = {},
          nu3 = 0;
        hist.forEach(function (h) {
          for (var q3 in h)
            if (h[q3] === n && !u3[q3]) {
              u3[q3] = 1;
              nu3++;
            }
        });
        if (nu3 === 1) one++;
        if (P[n][0] === "ANY" && nu3 < 2) one += 3;
        if (P[n][0] === "ANY" && nu3 >= 2) {
          var pc = {};
          hist.forEach(function (h) {
            for (var q4 in h) if (h[q4] === n) pc[q4] = (pc[q4] || 0) + 1;
          });
          var vv = Object.keys(pc).map(function (z) {
            return pc[z];
          });
          one += (Math.max.apply(null, vv) - Math.min.apply(null, vv)) * 0.6;
        }
      });
      // injury cover: the sub keeps the injured player's spot until he returns
      var HOLDP = 0;
      if (opt.hold && opt.hold.n) {
        for (var hk = opt.hold.from; hk <= opt.hold.to; hk++)
          if (hist[hk] && hist[hk][opt.hold.q] !== opt.hold.n) HOLDP++;
      }
      cost += HOLDP * 400;
      var OOP = 0;
      hist.forEach(function (h) {
        for (var qx in h) {
          var nx = h[qx];
          if (P[nx] && P[nx][0] !== "ANY" && P[nx].indexOf(qx) < 0) OOP++;
        }
      });
      var ANYB = 0;
      names.forEach(function (n) {
        if (P[n][0] !== "ANY") return;
        var lc = {},
          rn = 0,
          lastL = null;
        hist.forEach(function (h) {
          var l = null;
          for (var q7 in h) if (h[q7] === n) l = lineOf(q7);
          if (!l) {
            rn = 0;
            lastL = null;
            return;
          }
          lc[l] = (lc[l] || 0) + 1;
          rn = l === lastL ? rn + 1 : 1;
          lastL = l;
          if (rn > 2) ANYB++;
        });
        Object.keys(lc).forEach(function (l) {
          if (lc[l] > Math.ceil(NP / 3)) ANYB += lc[l] - Math.ceil(NP / 3);
        });
        if (Object.keys(lc).length < Math.min(3, hist.length > 0 ? 3 : 0))
          ANYB += 1;
      });
      var MAINP = 0;
      names.forEach(function (n) {
        if (P[n][0] === "ANY") return;
        var on = 0,
          mn = 0;
        hist.forEach(function (h) {
          for (var q8 in h)
            if (h[q8] === n) {
              on++;
              if (q8 === P[n][0]) mn++;
            }
        });
        var tg = MPf[n] === "main" ? 0.8 : MPf[n] === "even" ? 0.4 : 0.5;
        if (on && mn < on * tg)
          MAINP += (on * tg - mn) * (MPf[n] === "main" ? 2 : 1);
        if (MPf[n] === "even" && on && mn > Math.ceil(on * 0.6))
          MAINP += (mn - Math.ceil(on * 0.6)) * 2;
      });
      cost += ANYB * 200 + MAINP * 25;
      cost +=
        OOP * 20 +
        spread * 8 +
        zero * 30 +
        fxp * 80 +
        gp * 30 +
        one * 15 +
        MV * 35;
      if (!best || cost < best.cost) best = { cost: cost, hist: hist };
    }
  }
  if (!best)
    return {
      err: "Could not build a rotation — add more positions to some players",
    };
  // No bench (team is short): nobody comes on from outside, so rotate
  // positions INSIDE the pitch instead — players swap spots each period, only
  // between positions both of them were given (never into a spot they can't play).
  if (B === 0 && !opt.noRot) {
    var H = best.hist, k0 = pre && pre.length ? pre.length : 1, used = {};
    names.forEach(function (n) { used[n] = {}; });
    H.forEach(function (h, k) {
      if (k < k0) POSL.forEach(function (q) { if (h[q]) used[h[q]][q] = (used[h[q]][q] || 0) + 1; });
    });
    var ok = function (n, q) { return !LK[n] && rank(n, q) < 30 && (q !== "GK" || P[n].indexOf("GK") >= 0); };
    for (var k = Math.max(1, k0); k < H.length; k++) {
      var cur = {}, prevH = H[k - 1];
      POSL.forEach(function (q) { cur[q] = prevH[q]; });
      var swaps = [];
      for (var i = 0; i < POSL.length; i++)
        for (var j = i + 1; j < POSL.length; j++) {
          var q1 = POSL[i], q2 = POSL[j], a = cur[q1], b = cur[q2];
          if (!a || !b || !ok(a, q2) || !ok(b, q1)) continue;
          // prefer swaps that give both players a spot they've played least
          var gain = (used[a][q1] || 0) + (used[b][q2] || 0) - (used[a][q2] || 0) - (used[b][q1] || 0);
          // small preference to stay near their favourite spots
          gain -= (rank(a, q2) + rank(b, q1)) * 0.01;
          if (gain > 0) swaps.push({ q1: q1, q2: q2, g: gain });
        }
      swaps.sort(function (x, y) { return y.g - x.g || (x.q1 + x.q2 < y.q1 + y.q2 ? -1 : 1); });
      var moved = {};
      swaps.forEach(function (w) {
        if (moved[w.q1] || moved[w.q2]) return;
        var t = cur[w.q1]; cur[w.q1] = cur[w.q2]; cur[w.q2] = t;
        moved[w.q1] = moved[w.q2] = 1;
      });
      H[k] = cur;
      POSL.forEach(function (q) { used[cur[q]][q] = (used[cur[q]][q] || 0) + 1; });
    }
  }
  var plan = { all: names };
  POSL.forEach(function (q) {
    plan[q] = best.hist.map(function (h) {
      return h[q];
    });
  });
  return { plan: plan };
}
