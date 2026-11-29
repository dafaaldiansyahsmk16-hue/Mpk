// Tempel tautan Google Form di antara tanda kutip, contoh: "https://forms.gle/xxxx"
var GFORM_URL = "";

// Lama minimal layar loading awal, dalam milidetik (1800 = 1,8 detik)
var LOADING_MS = 1800;

(function () {
  document.documentElement.classList.add("js");
  var $ = function (id) { return document.getElementById(id); };

  // tombol Google Form
  if (GFORM_URL) {
    $("gf").href = GFORM_URL;
    $("gf").hidden = false;
    $("gn").hidden = true;
  }

  // ---------- animasi teks muncul ----------
  var targets = [];
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.2 }) : null;

  // judul: muncul kata demi kata
  document.querySelectorAll(".rv").forEach(function (el) {
    var words = el.textContent.trim().split(/\s+/);
    el.textContent = "";
    words.forEach(function (w, i) {
      var sp = document.createElement("span");
      sp.className = "w";
      sp.style.setProperty("--i", i);
      sp.textContent = w;
      el.appendChild(sp);
      el.appendChild(document.createTextNode(" "));
    });
    targets.push(el);
  });

  // paragraf dan daftar: muncul bergantian
  document.querySelectorAll(".prose p, .fungsi li, .visi, .misi li, .proker li, h3").forEach(function (el) {
    var idx = Array.prototype.indexOf.call(el.parentNode.children, el);
    el.style.setProperty("--d", Math.min(idx, 5) * 90 + "ms");
    el.classList.add("fx");
    targets.push(el);
  });

  function startReveal() {
    targets.forEach(function (el) {
      if (io) io.observe(el); else el.classList.add("in");
    });
  }

  // ---------- layar loading awal ----------
  var loader = $("loader"), bar = $("ldbar"), pct = $("ldpct"),
      t0 = Date.now(), loaded = document.readyState === "complete", finished = false;

  window.addEventListener("load", function () { loaded = true; });

  function finish() {
    if (finished) return;
    finished = true;
    bar.style.width = "100%"; pct.textContent = "100%";
    setTimeout(function () {
      loader.classList.add("done");
      document.documentElement.classList.add("ready");
      startReveal();
      setTimeout(function () { loader.remove(); }, 800);
    }, 250);
  }

  function tick() {
    var el = Date.now() - t0, p = Math.min(1, el / LOADING_MS);
    var shown = (loaded ? 100 : 90) * (1 - (1 - p) * (1 - p));
    if (loaded && p >= 1) { finish(); return; }
    if (el > 8000) { finish(); return; }
    bar.style.width = shown + "%";
    pct.textContent = Math.round(shown) + "%";
    requestAnimationFrame(tick);
  }
  tick();

  // ---------- foto struktur yang digeser ----------
  var track = $("track"), slides = track.querySelectorAll(".slide"),
      prev = $("prev"), next = $("next"),
      down = false, sx = 0, sl = 0;

  function step() { return slides.length > 1 ? slides[1].offsetLeft - slides[0].offsetLeft : track.clientWidth; }

  function update() {
    var end = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
    var i = end ? slides.length - 1 : Math.round(track.scrollLeft / step());
    $("count").textContent = (i + 1) + " dari " + slides.length;
    prev.disabled = track.scrollLeft < 2;
    next.disabled = end;
  }

  track.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  prev.onclick = function () { track.scrollBy({ left: -step(), behavior: "smooth" }); };
  next.onclick = function () { track.scrollBy({ left: step(), behavior: "smooth" }); };

  // seret pakai mouse di laptop (di HP cukup digeser dengan jari)
  track.addEventListener("pointerdown", function (e) {
    if (e.pointerType !== "mouse") return;
    down = true; sx = e.clientX; sl = track.scrollLeft;
    track.classList.add("drag");
  });
  window.addEventListener("pointermove", function (e) {
    if (down) track.scrollLeft = sl - (e.clientX - sx);
  });
  window.addEventListener("pointerup", function () {
    if (down) { down = false; track.classList.remove("drag"); }
  });

  update();
})();
