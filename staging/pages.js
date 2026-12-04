/* ELPOP pages.js: separate app-style pages, rotating hero videos, 360 for every product, 360 video tiles. */
(function () {
  "use strict";
  var RM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  window.__pages = true;

  /* every product gets a 360 view. 5 uses the hoodie renders, 8 uses the jacket renders (labelled as similar pieces) */
  var VW = window.ELPOP_VIEWS = window.ELPOP_VIEWS || {};
  var FALLBACK = { "5": "2", "8": "6" };
  Object.keys(FALLBACK).forEach(function (k) { if (!VW[k] && VW[FALLBACK[k]]) VW[k] = VW[FALLBACK[k]]; });

  /* ---------- pages ---------- */
  var main = $("main"), foot = $("footer");
  var map = { "#home": "home", "#collections": "home", "#shop": "shop", "#reel": "reel", "#about": "more" };
  var homeSecs = ["#home", "#collections"];
  function tag() {
    $$("main > section, body > section").forEach(function (s) {
      if (s.hasAttribute("data-pg")) return;
      var id = s.id ? "#" + s.id : "";
      s.setAttribute("data-pg", id && map[id] ? map[id] : (s.querySelector(".promo") ? "shop" : "home"));
    });
  }
  tag(); new MutationObserver(function () { tag(); if (window.build360) build360(); }).observe(document.body, { childList: true });
  if (foot) foot.setAttribute("data-pg", "more");
  var order = ["home", "shop", "reel", "cart", "more"], cur = null, prev = "home";
  var dock = $(".dock"), pill = dock && $(".pill", dock);
  function mark(p) {
    var i = order.indexOf(p); if (!pill || i < 0) return;
    pill.style.right = "calc(7px + " + i + " * (100% - 14px) / 6)";
    $$("button", dock).forEach(function (b, j) { b.classList.toggle("on", j === i); });
  }
  function go(p, push) {
    if (order.indexOf(p) < 0) p = "home";
    if (window.closeView) try { closeView(); } catch (e) {}
    if (cur && cur !== "cart") prev = cur;
    if (p === "cart") { window.__origOpenCart && __origOpenCart(); var d = $("#cartDrawer"); d && d.classList.remove("open"); var o = $("#overlay"); o && o.classList.remove("open"); document.body.style.overflow = ""; }
    else { var dr = $("#menuDrawer"); dr && dr.classList.remove("open"); }
    document.body.setAttribute("data-page", p); cur = p; mark(p);
    window.scrollTo(0, 0);
    if (main && !RM) { main.classList.remove("pgAnim"); void main.offsetWidth; main.classList.add("pgAnim"); }
    if (push !== false) { try { history.pushState({ p: p }, "", "#/" + p); } catch (e) {} }
    var hv = $(".hero-vid"); if (hv && hero) hero.pause(p !== "home");
  }
  window.elpopGo = go;
  window.__origOpenCart = window.openCart;
  window.openCart = function () { go("cart"); };
  var origClose = window.closeDrawers;
  window.closeDrawers = function () { origClose && origClose(); };
  /* cart X goes back to the page before */
  var cx = $("#cartDrawer .close"); if (cx) { cx.removeAttribute("onclick"); cx.addEventListener("click", function () { go(prev || "home"); }); }
  /* dock: capture so the old scroll handlers do not run */
  if (dock) dock.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-k]"); if (!b) return;
    e.stopPropagation(); e.preventDefault();
    if (navigator.vibrate) try { navigator.vibrate(8); } catch (x) {}
    var k = b.getAttribute("data-k"); if (k === "try") { location.href = "try.html"; return; } go(k === "menu" ? "more" : k);
  }, true);
  /* in-page links */
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
    var h = a.getAttribute("href"); if (!map[h]) return;
    e.preventDefault(); go(map[h]);
    if (a.closest(".drawer")) { var d = $("#menuDrawer"); d && d.classList.remove("open"); var o = $("#overlay"); o && o.classList.remove("open"); document.body.style.overflow = ""; }
  }, true);
  $$(".logo").forEach(function (l) { l.addEventListener("click", function (e) { e.preventDefault(); go("home"); }); });
  addEventListener("popstate", function (e) { var h = (location.hash.match(/^#\/(\w+)/) || [])[1]; go(h || "home", false); });

  /* ---------- hero: rotating videos ---------- */
  var P = "https://www.pexels.com/video/";
  var clips = [
    { s: "/assets/1-hero.mp4", u: P + "fashionable-men-crossing-the-street-8126749/", t: "شباب بستايل الشارع" },
    { s: "/assets/9-hero-b.mp4", u: P + "a-fashionable-man-and-a-woman-posing-in-the-street-9822026/", t: "لوك ستريت" },
    { s: "/assets/2-hero-c.mp4", u: P + "a-fashionable-woman-walking-while-holding-a-coffee-cup-8164198/", t: "لوك كاجوال" },
    { s: "/assets/8-hero-d.mp4", u: P + "a-woman-in-a-trench-coat-walking-in-the-street-7223722/", t: "ستايل المدينة" },
    { s: "/assets/10-hero-e.mp4", u: P + "a-man-and-a-woman-walking-past-at-each-other-9155182/", t: "موضة بالحركة" }
  ];
  var hero = null, home = $("#home"), v1 = $(".hero-vid"), credit = $(".hero-credit");
  if (home && v1) {
    var v2 = v1.cloneNode(false); v2.removeAttribute("src"); v2.className = "hero-vid off"; v2.loop = false; v1.loop = false; v1.removeAttribute("loop");
    v2.muted = true; v2.setAttribute("playsinline", ""); v2.preload = "auto";
    home.insertBefore(v2, v1.nextSibling);
    var dots = document.createElement("div"); dots.className = "hero-dots"; dots.innerHTML = clips.map(function () { return "<i></i>"; }).join(""); home.appendChild(dots);
    var vs = [v1, v2], a = 0, idx = 0, timer = null, paused = false;
    function paint() { $$("i", dots).forEach(function (d, j) { d.classList.toggle("on", j === idx); }); if (credit) { credit.href = clips[idx].u; credit.textContent = "فيديو من Pexels (مش منتجات ELPOP) • " + clips[idx].t; } }
    function show(n) {
      var from = vs[a], to = vs[1 - a]; idx = n % clips.length;
      var done = false, ready = function () { if (done) return; done = true; to.classList.remove("off"); from.classList.add("off"); a = 1 - a; setTimeout(function () { try { from.pause(); } catch (e) {} }, 1000); };
      to.src = clips[idx].s; to.currentTime = 0;
      to.addEventListener("playing", ready, { once: true });
      var pr = to.play(); if (pr && pr.catch) pr.catch(function () {}); setTimeout(ready, 1500);
      paint();
    }
    function sched() { clearTimeout(timer); if (RM) return; timer = setTimeout(function () { if (!paused) show(idx + 1); sched(); }, 6500); }
    hero = { pause: function (p) { paused = p; var c = vs[a]; try { if (p) c.pause(); else c.play().catch(function () {}); } catch (e) {} } };
    paint(); sched();
    dots.addEventListener("click", function (e) { var i = $$("i", dots).indexOf(e.target); if (i > -1) { show(i); sched(); } });
    home.addEventListener("click", function (e) { if (e.target.closest("a,button,.hero-card,.dots")) return; show(idx + 1); sched(); });
  }

  /* ---------- product: full screen, 360 starts by itself ---------- */
  var prevOpen = window.openView;
  window.openView = function (id) {
    prevOpen(id);
    var b = $("#viewBody .v3btn");
    if (b) { b.click(); var n = $("#viewBody .note3"); if (n && FALLBACK[String(id)]) n.textContent = "عرض تجريبي: مفيش صور 360 حقيقية للقطعة دي لسه، ده تمثيل لقطعة مشابهة. هنستبدله بصور القطعة الحقيقية."; }
    var vm = $("#viewModal .modal-card"); if (vm) vm.scrollTop = 0;
  };

  /* tapping anywhere on a product card opens it full screen */
  document.addEventListener("click", function (e) {
    var c = e.target.closest && e.target.closest(".product"); if (!c || e.target.closest("button.add, .add, a")) return;
    var q = $("button.quick", c), m = q && /openView\('([^']+)'\)/.exec(q.getAttribute("onclick") || "");
    if (m && !e.target.closest("button.quick")) { e.preventDefault(); window.openView(m[1]); }
  });

  /* ---------- video page: 360 clips for every product ---------- */
  function build360() {
    var seed = window.ELPOP_SEED || []; if (!seed.length || $("#reel360")) return;
    var host = $("#reel"); if (!host) return;
    var sec = document.createElement("div"); sec.id = "reel360";
    var items = seed.filter(function (p) { return VW[String(p.id)]; });
    sec.innerHTML = '<div class="wrap"><div class="section-head"><div><span class="eyebrow">فيديو 360</span><h2>كل قطعة من كل الجهات</h2></div></div><div class="t360grid">' +
      items.map(function (p) { var V = VW[String(p.id)], o = [0, 1, 2, 3, 2, 1].map(function (k, j) { return '<img draggable="false" alt="" loading="lazy" src="' + V[k] + '"' + (j > 3 ? ' style="transform:scaleX(-1)"' : "") + '>'; }).join("");
        return '<button class="t360" data-id="' + p.id + '">' + o + '<span class="dg">360° تجريبي</span><span class="lb"><b>' + p.name + '</b><small>' + p.price + ' ج.م</small></span></button>'; }).join("") +
      '</div><p class="t360note">دي لقطات 360 تجريبية متولدة من صور قطع مشابهة، مش تصوير حقيقي لمنتجات ELPOP. اضغط على أي قطعة تفتح بشاشة كاملة وتقدر تحركها بإيدك.</p></div>';
    host.appendChild(sec);
    var tiles = $$(".t360", sec).map(function (t) { return { el: t, fr: $$("img", t), vis: false, off: Math.random() * 6 }; });
    if ("IntersectionObserver" in window) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { tiles.forEach(function (t) { if (t.el === e.target) t.vis = e.isIntersecting; }); }); }, { threshold: 0.15 }); tiles.forEach(function (t) { io.observe(t.el); }); } else tiles.forEach(function (t) { t.vis = true; });
    var t0 = performance.now();
    function tick(now) {
      if (cur === "reel" && !RM) tiles.forEach(function (t) {
        if (!t.vis) return; var n = t.fr.length, p = (((now - t0) / 1000 + t.off) / 5 % 1) * n, i = Math.floor(p), f = p - i;
        t.fr.forEach(function (e, k) { e.style.opacity = k === i % n ? 1 : (k === (i + 1) % n ? Math.max(0, Math.min(1, (f - 0.4) / 0.3)) : 0); });
      });
      requestAnimationFrame(tick);
    }
    if (RM) tiles.forEach(function (t) { t.fr[0].style.opacity = 1; });
    requestAnimationFrame(tick);
    sec.addEventListener("click", function (e) { var t = e.target.closest(".t360"); if (t && window.openView) openView(t.getAttribute("data-id")); });
  }
  window.build360 = build360; build360(); setTimeout(build360, 600);

  /* start page */
  var h0 = (location.hash.match(/^#\/(\w+)/) || [])[1];
  go(h0 && order.indexOf(h0) > -1 ? h0 : "home", false);
  try { history.replaceState({ p: cur }, "", location.pathname + (cur === "home" ? "" : "#/" + cur)); } catch (e) {}
})();
