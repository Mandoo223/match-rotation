// Rotation engine checks. Run: node tests/rotation_test.js
const fs = require("fs");
const path = require("path");
eval(fs.readFileSync(path.join(__dirname, "../js/rotation.js"), "utf8"));
let fail = 0;
function check(name, ok, info) {
  console.log((ok ? "PASS " : "FAIL ") + name + (ok ? "" : " " + (info || "")));
  if (!ok) fail++;
}
const POS = ["LW","ST","RW","LCM","CM","RCM","LB","LCB","RCB","RB"];
const TWO = [["a",["LW","ST"]],["b",["ST","LCM"]],["c",["RW","RB"]],["d",["LCM","RCM"]],["e",["CM","ST"]],["f",["RCM","LW"]],["g",["LB","LCB"]],["h",["LCB","CM"]],["i",["RCB","RW"]],["j",["RB","CM"]],["x",["LB","RCB"]],["k",["LW","RW"]]];
function on(plan, n, k, pos) { return pos.some((q) => plan[q][k] === n); }

// 1) 11-a-side, 12 players: no duplicates, only chosen positions, everyone 70+ min
{
  const pl = TWO.map(([n, p]) => ({ n, p }));
  const r = genTeam(pl, POS, 60, null, { np: 9, m: 0, ms: 2, mb: 2, mbm: 70 });
  check("11-a-side builds", !r.err, r.err);
  if (!r.err) {
    let dup = 0, oop = 0;
    for (let k = 0; k < 9; k++) {
      const seen = {};
      POS.forEach((q) => { const n = r.plan[q][k]; if (seen[n]) dup++; seen[n] = 1; const p = pl.find((x) => x.n === n); if (p.p.indexOf(q) < 0) oop++; });
    }
    check("no player twice in a period", dup === 0, dup);
    check("players only in their positions", oop === 0, oop);
    const mins = pl.map((p) => { let c = 0; for (let k = 0; k < 9; k++) if (on(r.plan, p.n, k, POS)) c++; return c * 10; });
    check("everyone plays 70+ minutes", Math.min(...mins) >= 70, Math.min(...mins));
  }
}
// 2) too many players for 70 min gives a clear error
{
  const pl = [...Array(13)].map((_, i) => ({ n: "p" + i, p: ["ANY"] }));
  const r = genTeam(pl, POS, 20, null, { np: 9, m: 0, ms: 2, mb: 2, mbm: 70 });
  check("13 players -> error message", !!r.err);
}
// 3) 5-a-side queue: fair minutes, one change per period
{
  const P5 = ["P1","P2","P3","P4"];
  const pl = [...Array(6)].map((_, i) => ({ n: "p" + i, p: ["ANY"] }));
  const r = genTeam(pl, P5, 10, null, { five: true, np: 12 });
  const mins = pl.map((p) => { let c = 0; for (let k = 0; k < 12; k++) if (on(r.plan, p.n, k, P5)) c++; return c; });
  check("5-a-side minutes within one period", Math.max(...mins) - Math.min(...mins) <= 1, mins.join(","));
  let maxCh = 0;
  for (let k = 1; k < 12; k++) { let c = 0; P5.forEach((q) => { if (r.plan[q][k] !== r.plan[q][k - 1]) c++; }); maxCh = Math.max(maxCh, c); }
  check("5-a-side one change at a time", maxCh <= 1, maxCh);
}
// 4) Any-position player spreads over lines
{
  const pl = TWO.slice(0, 11).map(([n, p]) => ({ n, p })).concat([{ n: "any", p: ["ANY"] }]);
  const r = genTeam(pl, POS, 60, null, { np: 9, m: 0, ms: 2 });
  const lines = {};
  for (let k = 0; k < 9; k++) POS.forEach((q) => { if (r.plan[q][k] === "any") lines[lineOf(q)] = 1; });
  check("Any player uses 2+ lines", Object.keys(lines).length >= 2, Object.keys(lines).join(""));
}
// light injury with a later return: he must not come back before his minute
{
  const pl = [...Array(12)].map((_, i) => ({ n: "p" + i, p: [POS[i % 10], POS[(i + 3) % 10]] }));
  pl[0].ret = 4;
  const r = genTeam(pl, POS, 40, null, { np: 9, m: 0, ms: 2, mb: 2, mbm: 70 });
  const early = [1, 2, 3].some((k) => POS.some((q) => r.plan && r.plan[q][k] === "p0"));
  check("injured player waits until his return minute", !r.err && !early, r.err || "came back early");
}
// the sub who replaced the injured player keeps that spot until he returns
{
  const pl = [...Array(12)].map((_, i) => ({ n: "p" + i, p: ["ANY"] }));
  const g = genTeam(pl, POS, 40, null, { np: 9, m: 0, ms: 2, mb: 2, mbm: 70 });
  const pre = [0, 1, 2].map((k) => { const a = {}; POS.forEach((q) => (a[q] = g.plan[q][k])); return a; });
  const q = POS[0], hurt = pre[2][q], on2 = POS.map((x) => pre[2][x]);
  const sub = pl.map((p) => p.n).find((n) => on2.indexOf(n) < 0);
  pre[2][q] = sub;
  const pl2 = pl.map((p) => Object.assign({}, p, p.n === hurt ? { ret: 5 } : {}));
  const r = genTeam(pl2, POS, 40, pre, { np: 9, m: 0, ms: 2, mb: 2, mbm: 70, hold: { n: sub, q: q, from: 2, to: 4 } });
  const held = !r.err && [2, 3, 4].every((k) => r.plan[q][k] === sub);
  const mins = pl2.filter((p) => p.n !== hurt).map((p) => { let c = 0; for (let k = 0; k < 9; k++) if (POS.some((x) => r.plan[x][k] === p.n)) c++; return c * 10; });
  check("injury sub keeps the spot until the return", held, r.err || POS.map(() => 0) && [2, 3, 4].map((k) => r.plan[q][k]).join(","));
  check("still everyone else 70+", Math.min(...mins) >= 70, Math.min(...mins));
}
// team is short (no bench): players swap spots inside the pitch, only to spots they were given
{
  const pl = POS.map((q, i) => ({ n: "s" + i, p: i % 2 ? [q, POS[(i + 1) % POS.length]] : [q] }));
  pl[1].p = [POS[1], POS[2]]; pl[2].p = [POS[2], POS[1]];
  const r = genTeam(pl, POS, 40, null, { np: 9, m: 0, ms: 2 });
  let moves = 0, bad = 0;
  for (let k = 1; k < 9; k++) POS.forEach((q) => { if (r.plan[q][k] !== r.plan[q][k - 1]) moves++; });
  for (let k = 0; k < 9; k++) POS.forEach((q) => { const p = pl.find((x) => x.n === r.plan[q][k]); if (!p || p.p.indexOf(q) < 0) bad++; });
  check("no bench: positions rotate inside the pitch", !r.err && moves > 0, r.err || moves);
  check("no bench: nobody put in a spot he wasn't given", bad === 0, bad);
  const pre = [0, 1, 2].map((k) => { const a = {}; POS.forEach((q) => (a[q] = r.plan[q][k])); return a; });
  const r2 = genTeam(pl, POS, 40, pre, { np: 9, m: 0, ms: 2 });
  check("no bench: confirmed periods never change", [0, 1, 2].every((k) => POS.every((q) => r2.plan[q][k] === pre[k][q])));
}
process.exit(fail ? 1 : 0);
