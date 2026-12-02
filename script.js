// Tempel tautan Google Form di antara tanda kutip, contoh: "https://forms.gle/xxxx"
var GFORM_URL = "https://forms.gle/tryWNwP8D8Tw3kQ99";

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

  // ---------- carousel 3D struktur organisasi ----------
  var track = $("track"), slides = Array.prototype.slice.call(track.querySelectorAll(".slide")),
      prev = $("prev"), next = $("next"), activeIndex = 0,
      down = false, sx = 0, sl = 0, scrollFrame = false;

  function centerSlide(index, behavior) {
    var slide = slides[index];
    var left = slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2;
    track.scrollTo({ left: left, behavior: behavior || "smooth" });
  }

  function update() {
    var trackCenter = track.getBoundingClientRect().left + track.clientWidth / 2;
    var nearest = 0, distance = Infinity;
    slides.forEach(function (slide, i) {
      var rect = slide.getBoundingClientRect();
      var d = Math.abs((rect.left + rect.width / 2) - trackCenter);
      if (d < distance) { distance = d; nearest = i; }
    });

    activeIndex = nearest;
    slides.forEach(function (slide, i) {
      slide.classList.toggle("is-active", i === activeIndex);
      slide.classList.toggle("is-prev", i === activeIndex - 1);
      slide.classList.toggle("is-next", i === activeIndex + 1);
    });

    $("orgRole").textContent = slides[activeIndex].getAttribute("data-role") || "";
    $("orgName").textContent = slides[activeIndex].getAttribute("data-name") || "";
    $("count").textContent = (activeIndex + 1) + " dari " + slides.length;
    prev.disabled = activeIndex === 0;
    next.disabled = activeIndex === slides.length - 1;
  }

  track.addEventListener("scroll", function () {
    if (scrollFrame) return;
    scrollFrame = true;
    requestAnimationFrame(function () { update(); scrollFrame = false; });
  }, { passive: true });

  window.addEventListener("resize", function () {
    centerSlide(activeIndex, "auto");
    update();
  });

  prev.onclick = function () {
    if (activeIndex > 0) centerSlide(activeIndex - 1);
  };
  next.onclick = function () {
    if (activeIndex < slides.length - 1) centerSlide(activeIndex + 1);
  };

  // Seret dengan mouse di komputer; di HP bisa digeser dengan jari.
  track.addEventListener("pointerdown", function (e) {
    if (e.pointerType !== "mouse") return;
    down = true; sx = e.clientX; sl = track.scrollLeft;
    track.classList.add("drag");
  });
  window.addEventListener("pointermove", function (e) {
    if (down) track.scrollLeft = sl - (e.clientX - sx);
  });
  window.addEventListener("pointerup", function () {
    if (down) {
      down = false;
      track.classList.remove("drag");
      centerSlide(activeIndex);
    }
  });

  // Pastikan slide pertama tepat berada di tengah saat halaman dibuka.
  centerSlide(0, "auto");
  update();
})();
