/* ======================================================================
   Football moments: short full-screen animations for goals, cards,
   injuries, substitutions, kick-off / full-time whistles and penalties.
   They play on every phone watching the match (also when the event comes
   from someone else). Pure CSS transforms, about 1.5 s, never block taps.
   ====================================================================== */
(function () {
  if (!MID) return;
  var reduce = false;
  try { reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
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
  ].join("\n");
  document.head.appendChild(css);

  function play(kind, title, sub, extra) {
    if (reduce || document.hidden) return;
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
    h += '<div class="ttl">' + title + (sub ? "<small>" + sub + "</small>" : "") + "</div>";
    d.innerHTML = h;
    document.body.appendChild(d);
    try { if (navigator.vibrate) navigator.vibrate(kind === "goal" ? [80, 60, 80, 60, 200] : 60); } catch (e) {}
    setTimeout(function () { d.remove(); }, 1750);
  }
  window.klFx = play;

  function tname(k) { try { return tn(k); } catch (e) { return k === "w" ? "White" : "Black"; } }
  var seen = null, lastPer = null, wasRun = null, lastSec = null;
  function scan() {
    if (!Array.isArray(EV)) return;
    var ids = {};
    EV.forEach(function (e) { if (e && e.id) ids[e.id] = e; });
    if (seen === null) { seen = ids; lastPer = per; wasRun = run; lastSec = sec; return; }
    for (var id in ids) {
      if (seen[id]) continue;
      var e = ids[id];
      if (e.t === "g") play("goal", "GOAL!", esc(e.p || "") + " · " + tname(e.k));
      else if (e.t === "y") play("card", "Yellow card", esc(e.p || ""), "y");
      else if (e.t === "r") play("card", e.y2 ? "Second yellow" : "Red card", esc(e.p || ""), "r");
      else if (e.t === "i") play("inj", e.lt ? "Knock" : "Injury", esc(e.p || ""));
      else if (e.t === "pk") play("pk", e.ok ? "Scored!" : "Missed", tname(e.k), e.ok ? "" : "miss");
    }
    seen = ids;
    // kick-off and full time
    if (wasRun === false && run && sec < 5) play("wh", "Kick-off");
    // the clock keeps running after 90' until the organiser ends the match,
    // so blow the whistle when the time is reached (and at half time)
    if (lastSec !== null && run) {
      if (lastSec < MT && sec >= MT) play("wh", "Full time", score("w") + " – " + score("b"));
      else if (lastSec < MT / 2 && sec >= MT / 2 && sec < MT / 2 + 30) play("wh", "Half time", score("w") + " – " + score("b"));
    }
    lastSec = sec;
    wasRun = run;
    // a new period with substitutions
    lastPer = per;
  }
  setInterval(scan, 400);
})();
