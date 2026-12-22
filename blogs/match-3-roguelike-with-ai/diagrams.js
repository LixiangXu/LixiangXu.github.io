// Selecting a part of a diagram (pointer, tap or keyboard) shows its game page in the panel next to it.
(function () {
  document.querySelectorAll(".gs").forEach(function (gs) {
    var nodes = Array.from(gs.querySelectorAll(".gs-node"));
    var link = gs.querySelector(".gs-shot"), img = link.querySelector("img");
    var title = gs.querySelector(".gs-title"), text = gs.querySelector(".gs-text"), code = gs.querySelector(".gs-code");
    function show(n) {
      if (n.classList.contains("on")) return;
      nodes.forEach(function (m) { m.classList.toggle("on", m === n); m.setAttribute("aria-pressed", m === n); });
      var d = n.dataset;
      img.src = link.href = d.shot;
      img.alt = "Game page: " + d.title;
      title.textContent = d.title; text.textContent = d.text; code.textContent = d.code;
    }
    nodes.forEach(function (n) {
      n.addEventListener("pointerenter", function () { show(n); });
      n.addEventListener("focus", function () { show(n); });
      n.addEventListener("click", function () { show(n); });
      n.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); show(n); } });
    });
    // Fetch the other pages once the diagram is near the screen, so switching is instant.
    new IntersectionObserver(function (entries, io) {
      if (!entries.some(function (x) { return x.isIntersecting; })) return;
      io.disconnect();
      nodes.forEach(function (n) { new Image().src = n.dataset.shot; });
    }, { rootMargin: "600px" }).observe(gs);
  });
})();

// An image with data-video is the still first frame of a silent looping video, laid over it here.
// It plays only while on screen. With reduced motion, or if it can't play, the still remains.
(function () {
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function overlay(img, src, enlarged) {
    var box = img.parentElement, v = document.createElement("video");
    box.classList.add("clip");
    v.muted = v.loop = v.playsInline = true;
    v.preload = "none"; v.poster = img.src; v.src = src;
    v.controls = enlarged;
    if (!enlarged) { v.setAttribute("aria-hidden", "true"); v.tabIndex = -1; }
    box.appendChild(v);
    if (calm) return;
    new IntersectionObserver(function (entries) {
      if (!entries[entries.length - 1].isIntersecting) return v.pause();
      v.play().catch(function (e) { if (e.name === "NotAllowedError" && !enlarged) v.remove(); });
    }, { threshold: 0.2 }).observe(v);
  }
  document.querySelectorAll("img[data-video]").forEach(function (img) {
    var still = img.src, src = img.dataset.video;
    if (!calm) overlay(img, src, false);
    if (typeof lightboxQuarto === "undefined") return;
    lightboxQuarto.on("slide_after_load", function (d) {
      var big = d.slide && d.slide.querySelector(".gslide-image img");
      if (big && big.src === still && !big.parentElement.querySelector("video")) overlay(big, src, true);
    });
  });
})();
