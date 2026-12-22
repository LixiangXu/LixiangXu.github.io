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
