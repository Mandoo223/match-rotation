/* KoraLog guided tour: spotlights parts of the screen with a short explanation.
   Runs once per screen for new users; the ? button replays it. */
(function () {
  var TOURS = {
    home: [
      { el: "#hnew", t: "Create a match", d: "Add players and positions. KoraLog builds a fair rotation for you." },
      { el: "#hl", t: "Your matches", d: "Tap a match to run it. LIVE = clock running." },
    ],
    create: [
      { el: "#csz", t: "Match size", d: "5, 7 or 11-a-side." },
      { el: "#cpl", t: "Players", d: "Write the name, tap his positions. First tap = main position." },
      { el: "#cgen", t: "Build", d: "Builds the rotation. Check it, then save." },
    ],
    match: [
      { el: "#go", t: "Start", d: "Start the clock at kick-off." },
      { el: "#chg", t: "Who changes", d: "Red goes off, green comes on." },
      { el: ".bnav .fab", t: "Events", d: "Goals, cards, injuries, position change, late players." },
      { el: null, t: "Tip", d: "Turn your phone sideways for a big pitch-side screen." },
    ],
  };

  var ov, spot, card, steps, i, key;
  function build() {
    ov = document.createElement("div");
    ov.className = "tr-ov";
    ov.id = "trov";
    spot = document.createElement("div");
    spot.className = "tr-spot";
    card = document.createElement("div");
    card.className = "tr-card";
    ov.appendChild(spot);
    ov.appendChild(card);
    document.body.appendChild(ov);
    ov.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.t === "next") go(i + 1);
      else if (b.dataset.t === "back") go(i - 1);
      else if (b.dataset.t === "skip") skipAll();
      else end();
    });
  }
  function visible(el) {
    if (!el) return false;
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }
  function go(n) {
    if (n >= steps.length) return end();
    i = Math.max(0, n);
    var s = steps[i], el = s.el ? document.querySelector(s.el) : null;
    if (s.el && !visible(el)) return go(n > i ? n + 1 : i + 1);
    card.innerHTML =
      '<div class="tr-k">' + (i + 1) + " / " + steps.length + "</div><b>" + s.t + "</b><p>" + s.d + "</p>" +
      '<div class="tr-a"><button data-t="skip" class="tr-s">' + (i === steps.length - 1 ? "" : "Skip tutorial") + "</button>" +
      (i ? '<button data-t="back">Back</button>' : "") +
      '<button data-t="next" class="tr-n">' + (i === steps.length - 1 ? "Got it" : "Next") + "</button></div>";
    ov.classList.add("on");
    if (!el) {
      spot.style.cssText = "left:50%;top:50%;width:0;height:0";
      card.style.cssText = "left:16px;right:16px;top:50%;transform:translateY(-50%)";
      return;
    }
    var fixed = getComputedStyle(el).position === "fixed" || el.closest(".bnav");
    if (!fixed) el.scrollIntoView({ block: "center", behavior: "smooth" });
    setTimeout(function () { place(el); }, fixed ? 30 : 380);
  }
  function place(el) {
    var r = el.getBoundingClientRect(), pad = 6, vh = window.innerHeight;
    var top = Math.max(4, r.top - pad), h = Math.min(r.height + pad * 2, vh - 8);
    spot.style.cssText = "left:" + (r.left - pad) + "px;top:" + top + "px;width:" + (r.width + pad * 2) + "px;height:" + h + "px";
    var below = top + h + 12, ch = card.offsetHeight || 180;
    if (below + ch < vh - 10) card.style.cssText = "left:16px;right:16px;top:" + below + "px";
    else card.style.cssText = "left:16px;right:16px;top:" + Math.max(10, top - ch - 12) + "px";
  }
  function end() {
    ov.classList.remove("on");
    try { localStorage.setItem("kl_tour_" + key, "1"); } catch (e) {}
  }
  function skipAll() {
    ov.classList.remove("on");
    try { ["home", "create", "match"].forEach(function (k) { localStorage.setItem("kl_tour_" + k, "1"); }); } catch (e) {}
  }
  function start(k, force) {
    key = k;
    try { if (!force && localStorage.getItem("kl_tour_" + k)) return; } catch (e) {}
    if (!ov) build();
    steps = TOURS[k];
    go(0);
  }
  function current() {
    if (window.MID) return "match";
    var cv = document.getElementById("cv");
    return cv && !cv.hidden ? "create" : "home";
  }
  window.klTour = function (force) { start(current(), force); };

  var help = document.createElement("button");
  help.className = "tr-help";
  help.id = "trhelp";
  help.setAttribute("aria-label", "Help tour");
  help.textContent = "? Tutorial";
  help.onclick = function () { window.klTour(true); };
  document.body.appendChild(help);

  setTimeout(function () { window.klTour(false); }, 1200);
  document.addEventListener("click", function (e) {
    if (e.target.closest && (e.target.closest("#hnew") || e.target.closest("#cback")))
      setTimeout(function () { window.klTour(false); }, 500);
  });
})();
