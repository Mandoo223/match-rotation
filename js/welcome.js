/* KoraLog welcome screen: shown once on the first visit to the home page. */
(function () {
  if (window.MID) return;
  try { if (localStorage.getItem("kl_welcome")) return; } catch (e) {}
  var SL = [
    {
      art: '<div class="wv wv-pitch"><i class="wp a"></i><i class="wp b"></i><i class="wp c"></i><i class="wp d out"></i><i class="wp e in"></i><span class="wl"></span><span class="wc"></span></div>',
      t: "Rotation 3adel lewa7do",
      d: "Ekteb el le3iba w marakezhom, w KoraLog yewaza3 el da2aye2 3al kol. Mafeesh 7ad yetzolem.",
    },
    {
      art: '<div class="wv wv-clock"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="wr0"/><circle cx="60" cy="60" r="52" class="wr1"/></svg><b>10:00</b><small>Tabdeel!</small></div>',
      t: "Mesh hatensa tabdeel",
      d: "El sa3a shaghala 3ala kol el mobilat. Awel ma yegy el wa2t, yetla3lak meen tale3 w meen dakhel.",
    },
    {
      art: '<div class="wv wv-qr"><div class="wqr"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="wph"></div></div>',
      t: "El shella kollaha ma3ak",
      d: "Eb3at QR lel monazemeen, w el ba2y yetfarag live men mobilo.",
    },
  ];
  var i = 0, w = document.createElement("div");
  w.id = "welc";
  w.className = "welc";
  w.innerHTML =
    '<button class="wskip">Skip</button><div class="wtop"><img src="logo.png" alt="" class="wlogo"><div class="wbrand">KORALOG</div></div>' +
    '<div class="wtrack">' + SL.map(function (s, k) {
      return '<section class="wslide' + (k ? "" : " on") + '">' + s.art + "<h1>" + s.t + "</h1><p>" + s.d + "</p></section>";
    }).join("") + "</div>" +
    '<div class="wdots">' + SL.map(function (s, k) { return '<i class="' + (k ? "" : "on") + '"></i>'; }).join("") + "</div>" +
    '<button class="wgo">Ba3do</button>';
  document.body.appendChild(w);
  document.body.classList.add("welcoming");
  function go(n) {
    if (n >= SL.length) return close();
    i = Math.max(0, n);
    [].forEach.call(w.querySelectorAll(".wslide"), function (s, k) { s.className = "wslide" + (k === i ? " on" : k < i ? " past" : ""); });
    [].forEach.call(w.querySelectorAll(".wdots i"), function (d, k) { d.className = k === i ? "on" : ""; });
    w.querySelector(".wgo").textContent = i === SL.length - 1 ? "Yalla nebda2" : "Ba3do";
  }
  function close() {
    try { localStorage.setItem("kl_welcome", "1"); } catch (e) {}
    w.classList.add("bye");
    document.body.classList.remove("welcoming");
    setTimeout(function () {
      w.remove();
      if (window.klTour) window.klTour(false);
    }, 450);
  }
  w.querySelector(".wgo").onclick = function () { go(i + 1); };
  w.querySelector(".wskip").onclick = close;
  var sx = null;
  w.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
  w.addEventListener("touchend", function (e) {
    if (sx == null) return;
    var dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1));
    sx = null;
  });
})();
