/* ELPOP effects: skeleton shimmer, staggered reveal, fly-to-cart, press haptic, order success check + confetti. */
(function () {
  "use strict";
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  function $(s, r) { return (r || document).querySelector(s); }

  /* skeleton cards until the first real product render */
  var grid = document.getElementById("products");
  if (grid && !grid.children.length) {
    for (var s = 0; s < 6; s++) { var sk = document.createElement("div"); sk.className = "fx-skel"; grid.appendChild(sk); }
  }

  /* staggered reveal for product cards (delay capped: item 8+ never waits, per the video's warning) */
  var io = ("IntersectionObserver" in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("fx-in"); io.unobserve(en.target); } });
  }, { threshold: 0.12 }) : null;
  function tagCards() {
    if (!grid) return;
    var n = 0;
    grid.querySelectorAll(".product:not(.fx-reveal)").forEach(function (c) {
      var delay = Math.min(n++, 7) * 55;
      c.style.transitionDelay = delay + "ms";
      c.classList.add("fx-reveal");
      if (io) io.observe(c); else c.classList.add("fx-in");
      setTimeout(function () { c.style.transitionDelay = "0ms"; }, delay + 600);
    });
  }
  if (grid) new MutationObserver(tagCards).observe(grid, { childList: true });
  tagCards();

  /* fly to cart (overlay ghost, bezier-ish ease, removed after landing — the video's "trap") */
  function cartBtn() { var c = document.getElementById("cartCount"); return c ? c.closest("button") : null; }
  function fly(img) {
    var target = cartBtn();
    if (!img || !target) return;
    var r = img.getBoundingClientRect(), t = target.getBoundingClientRect();
    if (!r.width) return;
    var ghost = img.cloneNode();
    ghost.className = "fx-fly";
    ghost.style.left = r.left + "px"; ghost.style.top = r.top + "px";
    ghost.style.width = r.width + "px"; ghost.style.height = r.height + "px";
    document.body.appendChild(ghost);
    var dx = (t.left + t.width / 2) - (r.left + r.width / 2);
    var dy = (t.top + t.height / 2) - (r.top + r.height / 2);
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      ghost.style.transform = "translate(" + dx + "px," + dy + "px) scale(.06)";
      ghost.style.opacity = ".25";
    }); });
    setTimeout(function () {
      ghost.remove();
      target.classList.remove("fx-cart-pop"); void target.offsetWidth; target.classList.add("fx-cart-pop");
      if (navigator.vibrate) { try { navigator.vibrate(12); } catch (e) {} }
    }, 700);
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest('button[onclick*="addToCart"]');
    if (!b || b.disabled) return;
    var scope = b.closest(".product") || b.closest(".modal-card") || b.closest(".view") || document;
    fly($("img", scope));
  }, true);

  /* order success: animated check + confetti when the done modal opens */
  var done = document.getElementById("doneModal");
  function celebrate() {
    var card = done.querySelector(".modal-card");
    if (card) {
      var old = card.querySelector(".fx-check"); if (old) old.remove();
      var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 74 74");
      svg.classList.add("fx-check");
      svg.innerHTML = '<circle cx="37" cy="37" r="34"/><path d="M23 38l10 10 19-22"/>';
      card.insertBefore(svg, card.firstChild);
    }
    var wrap = document.createElement("div");
    wrap.className = "fx-confetti";
    var colors = ["#d6f83c", "#ffffff", "#9fe870", "#ffd23c"];
    for (var i = 0; i < 44; i++) {
      var p = document.createElement("i");
      p.style.left = (Math.random() * 100) + "vw";
      p.style.background = colors[i % colors.length];
      p.style.animationDuration = (1.6 + Math.random() * 1.6) + "s";
      p.style.animationDelay = (Math.random() * 0.5) + "s";
      wrap.appendChild(p);
    }
    document.body.appendChild(wrap);
    setTimeout(function () { wrap.remove(); }, 3800);
  }
  if (done) new MutationObserver(function () {
    if (done.classList.contains("open")) celebrate();
  }).observe(done, { attributes: true, attributeFilter: ["class"] });
})();
