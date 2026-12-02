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

/* ---- batch 2 ---- */
(function () {
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* collapsing sticky header */
  var hdr = document.querySelector('header');
  if (hdr) {
    var shr = null;
    var onScr = function () {
      var s = (window.scrollY || 0) > 70;
      if (s !== shr) { shr = s; hdr.classList.toggle('fx-shrink', s); }
    };
    addEventListener('scroll', onScr, { passive: true });
    onScr();
  }

  /* theme toggle: expanding circle from the tap point (Telegram style) */
  function wireTheme() {
    var b = document.getElementById('themeBtn');
    if (!b || b.__fx) return false;
    b.__fx = 1;
    b.onclick = function (ev) {
      var h = document.documentElement;
      var t = h.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      var apply = function () {
        h.setAttribute('data-theme', t);
        var m = document.querySelector('meta[name=theme-color]');
        if (m) m.content = t === 'light' ? '#f5f6f2' : '#080a09';
        try { localStorage.setItem('elpop_theme', t); } catch (e) {}
      };
      if (RM || !document.startViewTransition) { apply(); return; }
      var x = (ev && ev.clientX) || innerWidth / 2, y = (ev && ev.clientY) || 0;
      var vt = document.startViewTransition(apply);
      vt.ready.then(function () {
        var r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
        document.documentElement.animate(
          { clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + r + 'px at ' + x + 'px ' + y + 'px)'] },
          { duration: 520, easing: 'cubic-bezier(.22,1,.36,1)', pseudoElement: '::view-transition-new(root)' }
        );
      }).catch(function () {});
    };
    return true;
  }
  var tw = 0;
  var twIv = setInterval(function () { if (wireTheme() || ++tw > 12) clearInterval(twIv); }, 400);

  /* quick view: product photo FLIP from grid card into the modal */
  function srcImgFor(id) {
    var bs = document.querySelectorAll('button.quick');
    for (var i = 0; i < bs.length; i++) {
      var oc = bs[i].getAttribute('onclick') || '';
      if (oc.indexOf("openView('" + id + "')") > -1) {
        var card = bs[i].closest('.product');
        var img = card && card.querySelector('.photo img, img');
        if (img) return img;
      }
    }
    return null;
  }
  function ghostOf(img, rect) {
    var g = img.cloneNode();
    g.className = 'fx-ghost';
    g.style.cssText += ';left:' + rect.left + 'px;top:' + rect.top + 'px;width:' + rect.width + 'px;height:' + rect.height + 'px;object-fit:cover;border-radius:14px;transition:left .55s cubic-bezier(.22,1,.36,1),top .55s cubic-bezier(.22,1,.36,1),width .55s cubic-bezier(.22,1,.36,1),height .55s cubic-bezier(.22,1,.36,1),opacity .25s ease,border-radius .55s;box-shadow:0 18px 60px rgba(0,0,0,.5);';
    document.body.appendChild(g);
    return g;
  }
  function wireFlip() {
    if (!window.openView || window.openView.__fx) return false;
    var ov = window.openView, cv = window.closeView;
    var f = function (id) {
      var src = RM ? null : srcImgFor(id);
      var from = src && src.getBoundingClientRect();
      ov(id);
      if (!from || !from.width) return;
      window.__fxSrc = src;
      setTimeout(function () {
        var tgt = document.querySelector('#viewModal .viewImg img');
        if (!tgt) return;
        var to = tgt.getBoundingClientRect();
        if (!to.width) return;
        var g = ghostOf(src, from);
        tgt.style.opacity = '0';
        requestAnimationFrame(function () {
          g.style.left = to.left + 'px'; g.style.top = to.top + 'px';
          g.style.width = to.width + 'px'; g.style.height = to.height + 'px';
          g.style.borderRadius = getComputedStyle(tgt).borderRadius || '18px';
        });
        setTimeout(function () {
          tgt.style.transition = 'opacity .25s'; tgt.style.opacity = '1';
          g.style.opacity = '0';
          setTimeout(function () { g.remove(); tgt.style.transition = ''; }, 300);
        }, 580);
      }, 60);
    };
    f.__fx = 1;
    window.openView = f;
    if (cv) {
      window.closeView = function () {
        var src = window.__fxSrc;
        var tgt = document.querySelector('#viewModal .viewImg img');
        var from = tgt && tgt.getBoundingClientRect();
        var to = src && src.isConnected && src.getBoundingClientRect();
        if (!RM && tgt && from && from.width && to && to.width) {
          var g = ghostOf(tgt, from);
          g.style.zIndex = '10001';
          cv();
          requestAnimationFrame(function () {
            g.style.left = to.left + 'px'; g.style.top = to.top + 'px';
            g.style.width = to.width + 'px'; g.style.height = to.height + 'px';
            g.style.borderRadius = '14px'; g.style.opacity = '.9';
          });
          setTimeout(function () { g.style.opacity = '0'; setTimeout(function () { g.remove(); }, 260); }, 560);
        } else cv();
      };
    }
    return true;
  }
  var fw = 0;
  var fwIv = setInterval(function () { if (wireFlip() || ++fw > 12) clearInterval(fwIv); }, 400);
})();
