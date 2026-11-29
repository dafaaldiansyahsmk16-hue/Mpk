// Tempel tautan Google Form di antara tanda kutip, contoh: "https://forms.gle/xxxx"
var GFORM_URL = "";

(function () {
  document.documentElement.classList.add("js");
  var $ = function (id) { return document.getElementById(id); };

  // tombol Google Form
  if (GFORM_URL) {
    $("gf").href = GFORM_URL;
    $("gf").hidden = false;
    $("gn").hidden = true;
  }

  // animasi teks: judul muncul kata demi kata
  var els = document.querySelectorAll(".rv");
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.3 }) : null;

  els.forEach(function (el) {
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
    if (io) io.observe(el); else el.classList.add("in");
  });

  // foto struktur yang digeser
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
