/* KoraLog guided tour: spotlights parts of the screen with a short explanation.
   Runs once per screen for new users; the ? button replays it. */
(function () {
  var TOURS = {
    home: [
      { el: "#hnew", t: "E3mel match", d: "Ekteb el le3iba w marakezhom, w el app ye3mel rotation 3adel lewa7do." },
      { el: "#hl .mc", t: "El matchat", d: "Dous 3ala ay match 3ashan teshaghalo. LIVE ya3ni el wa2t shaghal." },
    ],
    create: [
      { el: "#csz", t: "No3 el match", d: "5 aw 7 aw 11." },
      { el: "#cpl .pr2", t: "El le3iba", d: "Ekteb el esm w dous 3ala marakzo. Awel markaz tedous 3aleh howa el asasy." },
      { el: "#cpl .vmore", t: "More", d: "Law le3ib gay met2akhar, ekhtar emta hayewsal men Late. El met2akhar mesh lazem yel3ab 70'. W men hena 'Starts on the bench' law mesh fel asasy, w kam marra yo23od ber7a." },
      { el: "#cgen", t: "Build", d: "Byebny el rotation. Bos 3aleh w ba3daha save." },
    ],
    match: [
      { el: "#go", t: "Start", d: "Dous Start awel ma el match yebda2." },
      { el: "#chg", t: "Meen tale3 w meen dakhel", d: "El a7mar tale3, w el akhdar dakhel." },
      { el: "#qrb", t: "Link el ta7akom", d: "Dous QR w eb3at el link lel monazemeen bas, elly yefta7o yet7akem fel match. Law fat7 men icon el home screen: yedous 👁 View w yekteb el PIN marra wa7da." },
      { el: "#pinb", t: "2efl el match", d: "Dous 🔓 w 7ot PIN 4 ar2am. Kolo yetfarag, bas elly ma3ah el PIN bas yet7akem." },
      { el: ".bnav .fab", t: "Zorar el +", d: "Goal, kerout, esabat, taghyeer markaz, w el le3iba elly etakharo. Law el met2akhar wesel: Late → Arrived. Law lessa: +10'. El app yezabat ba2y el match bas, elly fat mayetghayarsh." },
      { el: "#pa", full: 1, go: "pa", t: "Subs", d: "Kol el tabdeelat bta3et el match kollo, meen tale3 w meen dakhel fe kol wa2t." },
      { el: "#pb", full: 1, go: "pb", t: "Players", d: "Kam di2i2a le3eb kol wa7ed w fe anhy markaz. Men hena Edit team." },
      { el: "#pc", full: 1, go: "pc", t: "Log", d: "Kol elly 7asal fel match, w te2dar tenso5o aw teb3ato." },
      { el: null, go: "m", t: "Naseeha", d: "E2leb el mobile bel 3ard 3ashan tetla3lak shasha kebira gamb el mal3ab. W efta7 el match marra 3al net abl ma tenzel el mal3ab, ba3d keda yeshtaghal men gheer net w yesync lewa7do lama el net yerga3." },
    ],
  };

  var OFF = { home: 0, create: 2, match: 6 }, TOT = 15;
  var ov, spot, card, steps, i, key;
  function wait() {
    if (!ov) build();
    ov.classList.add("on");
    spot.style.cssText = "left:50%;top:50%;width:0;height:0;opacity:1";
    card.style.cssText = "left:16px;right:16px;top:50%;transform:translateY(-50%);opacity:1";
    card.innerHTML = '<div class="tr-wait"><i></i><i></i><i></i></div>';
  }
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
    ov.addEventListener("touchmove", function (e) { e.preventDefault(); }, { passive: false });
    ov.addEventListener("wheel", function (e) { e.preventDefault(); }, { passive: false });
    function re() { if (ov.classList.contains("on") && steps && steps[i] && steps[i].el) { var el = document.querySelector(steps[i].el); if (el) (steps[i].full ? placeFull : place)(el); } }
    window.addEventListener("resize", re);
    setInterval(re, 400);
    window.addEventListener("scroll", re, { passive: true });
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
    if (n >= steps.length) return chain();
    i = Math.max(0, n);
    var s = steps[i];
    if (s.go) {
      var nb = document.querySelector('.bnav button[data-v="' + s.go + '"]');
      if (nb && document.body.dataset.v !== s.go) { nb.click(); window.scrollTo(0, 0); }
    }
    var el = s.el ? document.querySelector(s.el) : null;
    if (s.el && !visible(el)) return go(n > i ? n + 1 : i + 1);
    card.innerHTML =
      '<div class="tr-k">' + (s.last ? "" : OFF[key] + i + (key === "match" && steps[0].last ? 0 : 1) + " / " + TOT) + "</div><b>" + s.t + "</b><p>" + s.d + "</p>" +
      '<div class="tr-a"><button data-t="skip" class="tr-s">' + (i === steps.length - 1 ? "" : "Skip el tutorial") + "</button>" +
      (i ? '<button data-t="back">Rage3</button>' : "") +
      '<button data-t="next" class="tr-n">' + (i === steps.length - 1 && key !== "home" && !(key === "create" && !steps[i].last) && !(key === "match" && steps[i].last) ? "Tamam" : "Ba3do") + "</button></div>";
    ov.classList.add("on");
    spot.style.opacity = 0;
    card.style.opacity = 0;
    if (!el) {
      spot.style.cssText = "left:50%;top:50%;width:0;height:0;opacity:0";
      card.style.cssText = "left:16px;right:16px;top:50%;transform:translateY(-50%);opacity:0";
      show();
      return;
    }
    if (s.full) {
      card.style.cssText = "left:16px;right:16px;top:12px;opacity:0";
      card.style.opacity = 0;
      setTimeout(function () { placeFull(el); show(); }, s.go ? 480 : 30);
      return;
    }
    var fixed = getComputedStyle(el).position === "fixed" || el.closest(".bnav");
    var rr = el.getBoundingClientRect(), need = !fixed && (rr.top < 60 || rr.bottom > window.innerHeight - 220);
    if (need) el.scrollIntoView({ block: "center", behavior: "smooth" });
    setTimeout(function () { place(el); show(); }, need ? 450 : 30);
  }
  function show() {
    requestAnimationFrame(function () {
      spot.style.opacity = 1;
      card.style.opacity = 1;
    });
  }
  function placeFull(el) {
    var cb = card.getBoundingClientRect().bottom + 12, nav = document.querySelector(".bnav"), nb = nav ? nav.getBoundingClientRect().top - 10 : window.innerHeight - 10;
    var y = window.scrollY + el.getBoundingClientRect().top - cb;
    if (Math.abs(y - window.scrollY) > 2) window.scrollTo(0, Math.max(0, y));
    var er = el.getBoundingClientRect(), tp = Math.max(cb, er.top - 6), bt = Math.min(nb, er.bottom + 6);
    spot.style.cssText = "left:8px;right:8px;top:" + tp + "px;height:" + Math.max(80, bt - tp) + "px;opacity:" + spot.style.opacity;
  }
  function place(el) {
    var r = el.getBoundingClientRect(), pad = 6, vh = window.innerHeight;
    var top = Math.max(4, r.top - pad), h = Math.min(r.height + pad * 2, vh - 8);
    spot.style.cssText = "left:" + (r.left - pad) + "px;top:" + top + "px;width:" + (r.width + pad * 2) + "px;height:" + h + "px;opacity:" + spot.style.opacity;
    var below = top + h + 12, ch = card.offsetHeight || 180;
    var co = card.style.opacity;
    if (below + ch < vh - 10) card.style.cssText = "left:16px;right:16px;top:" + below + "px;opacity:" + co;
    else card.style.cssText = "left:16px;right:16px;top:" + Math.max(10, top - ch - 12) + "px;opacity:" + co;
  }
  function chain() {
    if (key === "home") {
      var b = document.getElementById("hnew");
      if (b) { wait(); b.click(); return setTimeout(function () { start("create", true); }, 450); }
    }
    if (key === "create") {
      var a = document.querySelector("#hl a.mc");
      if (a && !steps[i].last) {
        wait();
        try { sessionStorage.setItem("kl_tour_cont", "1"); localStorage.setItem("kl_tour_create", "1"); } catch (e) {}
        location.href = a.href;
        return;
      }
      if (steps[i].last) {
        try { localStorage.removeItem("kl_tour_match"); } catch (e) {}
        return end();
      }
      steps = steps.concat([{ el: null, last: 1, t: "Kamel gowa el match", d: "E3mel Build w save, w awel ma tefta7 el match el tutorial hayekamel hnak" }]);
      return go(i + 1);
    }
    end();
  }
  function home() {
    var nb = document.querySelector('.bnav button[data-v="m"]');
    if (nb && document.body.dataset.v && document.body.dataset.v !== "m") nb.click();
  }
  function end() {
    home();
    ov.classList.remove("on");
    document.body.classList.remove("touring");
    window.scrollTo({ top: 0, behavior: "smooth" });
    try { localStorage.setItem("kl_tour_" + key, "1"); } catch (e) {}
  }
  function skipAll() {
    home();
    ov.classList.remove("on");
    document.body.classList.remove("touring");
    window.scrollTo({ top: 0, behavior: "smooth" });
    try { ["home", "create", "match"].forEach(function (k) { localStorage.setItem("kl_tour_" + k, "1"); }); } catch (e) {}
  }
  function start(k, force) {
    key = k;
    try { if (!force && localStorage.getItem("kl_tour_" + k)) return; } catch (e) {}
    if (!ov) build();
    steps = TOURS[k];
    try { localStorage.setItem("kl_tour_" + k, "1"); } catch (e) {}
    document.body.classList.add("touring");
    go(0);
  }
  function current() {
    if (window.MID) return "match";
    var cv = document.getElementById("cv");
    return cv && !cv.hidden ? "create" : "home";
  }
  window.klTour = function (force) { start(current(), force); };
  window.__tourSel = function () { return steps && steps[i] && steps[i].el; };

  var help = document.createElement("button");
  help.className = "tr-help";
  help.id = "trhelp";
  help.setAttribute("aria-label", "Help tour");
  help.textContent = "? Tutorial";
  help.onclick = function () { window.klTour(true); };
  var mh = document.querySelector(".mhd");
  if (mh) { help.classList.add("tr-inh"); var q = document.getElementById("qrb"); mh.insertBefore(help, q || null); }
  else {
    var hs = document.getElementById("hsub"), ch = document.querySelector("#cv .chh");
    if (hs) { help.classList.add("tr-inh", "tr-home"); hs.parentNode.insertBefore(help, hs.nextSibling); }
    if (ch) {
      var h2 = help.cloneNode(true);
      h2.id = "trhelp2";
      h2.classList.add("tr-inh", "tr-cr");
      h2.onclick = function () { window.klTour(true); };
      ch.appendChild(h2);
    }
  }

  var cont0 = false;
  try { cont0 = sessionStorage.getItem("kl_tour_cont") === "1"; } catch (e) {}
  if (cont0) { wait(); document.body.classList.add("touring"); }
  setTimeout(function () {
    var cont = false;
    try { cont = sessionStorage.getItem("kl_tour_cont") === "1"; sessionStorage.removeItem("kl_tour_cont"); } catch (e) {}
    if (document.getElementById("welc")) return;
    window.klTour(cont ? "cont" : false);
  }, cont0 ? 500 : 1200);
  document.addEventListener("click", function (e) {
    if (e.target.closest && (e.target.closest("#hnew") || e.target.closest("#cback")) && !(ov && ov.classList.contains("on")))
      setTimeout(function () { window.klTour(false); }, 500);
  });
})();
