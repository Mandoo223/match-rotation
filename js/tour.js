/* KoraLog guided tour: spotlights parts of the screen with a short explanation.
   Runs once per screen for new users; the ? button replays it. */
(function () {
  var TOURS = {
    home: [
      { el: null, t: "Welcome to KoraLog", d: "KoraLog runs your casual football matches: it builds a fair substitution rotation, runs the clock and tells you exactly who goes on and off. This quick tour shows you around." },
      { el: "#hnew", t: "Create a match", d: "Start here. You set the match size, the players and their positions, and KoraLog builds the whole rotation for you." },
      { el: "#hl", t: "Your matches", d: "Every match you create is listed here. Live matches show a red LIVE badge with the current minute. Tap a match to open it, or Archive it when you're done." },
      { el: null, t: "Tip", d: "Tap the ? button at the top any time to see this tour again." },
    ],
    create: [
      { el: "#cname", t: "Name the match", d: "Give the match a name and write who's organising it, so everyone recognises it in the list." },
      { el: "#csz", t: "Match size", d: "Pick 5, 7 or 11-a-side. 5-a-side is names only: no positions, one change every 5 minutes, 60 minutes, no half-time." },
      { el: "#civ", t: "How often to sub", d: "Choose how often substitutions happen: every 5, 10 or 15 minutes." },
      { el: "#cms", t: "How many change each time", d: "How many players swap at each substitution. 'Whole bench' brings every bench player on at once." },
      { el: "#gkt", t: "Goalkeeper", d: "Fixed: one keeper plays the whole match. Rotating: the keeper is part of the rotation too." },
      { el: "#ctm", t: "White and Black", d: "Fill in both teams. Switch between them here." },
      { el: "#cimp", t: "Import from a screenshot", d: "Have a lineup screenshot (for example from Yalla Hagz)? Import it and the names are read for you." },
      { el: "#cpl", t: "Players and positions", d: "Write each name, then tap the positions he can play. The first one you tap is his main position. 'Any position' means he can play anywhere. Under ⚙ More you can fix how many times he sits on the bench, lock him to his main position, or choose how his time is split." },
      { el: "#cgen", t: "Build the rotation", d: "KoraLog builds a fair plan: everyone gets similar minutes, mostly in their own positions, and in 11-a-side everyone plays at least 70 minutes. Check the preview, then save the match." },
    ],
    match: [
      { el: null, t: "Running a match", d: "This is the match screen. Keep it open on the touchline; it tells you what to do and when." },
      { el: "#go", t: "Start the clock", d: "Press Start at kick-off. Pause and continue whenever you need. Every phone viewing this match shows the same clock." },
      { el: ".pbar", t: "Countdown to the next change", d: "The bar fills up until the next substitution and turns red in the last minute." },
      { el: "#strip", t: "Substitution moments", d: "Each number is a substitution minute. Tap one to preview who will be on the pitch then." },
      { el: "#chg", t: "Who changes", d: "Shows who goes off (red) and who comes on (green) at the selected moment, and in which position." },
      { el: "#teams", t: "White or Black", d: "Switch the team you're looking at." },
      { el: "#pitch", t: "The pitch", d: "The current lineup with each player's position. A green ring means that player is coming on at this change." },
      { el: null, t: "When it's time to sub", d: "A window pops up listing every change. Make the swaps on the pitch, then tap 'Confirm — done'. Your phone also vibrates if notifications are on." },
      { el: ".bnav .fab", t: "Match events", d: "The + button: goals, yellow and red cards, injuries (serious = out for the match, light = back at the next change), position change, and late arrivals. The rotation is rebuilt automatically when needed." },
      { el: ".bnav button[data-v=pa]", t: "Subs", d: "The full substitution schedule for the whole match." },
      { el: ".bnav button[data-v=pb]", t: "Players", d: "Each player's minutes and positions, a fairness meter, and Edit team to change players or positions mid-match." },
      { el: ".bnav button[data-v=pc]", t: "Log", d: "Everything that happened in the match, ready to copy or share." },
      { el: null, t: "Turn your phone sideways", d: "In landscape you get a big pitch-side screen: huge clock, countdown and the next changes for both teams. Tap ? any time to replay this tour." },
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
      '<div class="tr-a"><button data-t="skip" class="tr-s">' + (i === steps.length - 1 ? "" : "Skip") + "</button>" +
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
  help.textContent = "?";
  help.onclick = function () { window.klTour(true); };
  document.body.appendChild(help);

  setTimeout(function () { window.klTour(false); }, 1200);
  document.addEventListener("click", function (e) {
    if (e.target.closest && (e.target.closest("#hnew") || e.target.closest("#cback")))
      setTimeout(function () { window.klTour(false); }, 500);
  });
})();
