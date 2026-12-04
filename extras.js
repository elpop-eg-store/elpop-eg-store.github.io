/* ELPOP extras: glass dock, motion, install prompt, reel, 3D view. */
(function () {
  "use strict";
  var RM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var ls = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  function ico(d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; }

  /* ---------- scroll progress ---------- */
  var sb = document.createElement("div"); sb.className = "scrollbar"; document.body.appendChild(sb);

  /* ---------- glass dock ---------- */
  var items = [
    { k: "home", t: "الرئيسية", d: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>', f: function () { window.scrollTo({ top: 0, behavior: RM ? "auto" : "smooth" }); } },
    { k: "shop", t: "المتجر", d: '<path d="M6 7h12l1 13H5L6 7z"/><path d="M9 7a3 3 0 016 0"/>', f: function () { var s = $("#shop"); if (s) s.scrollIntoView({ behavior: RM ? "auto" : "smooth" }); } },
    { k: "reel", t: "فيديو", d: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.5v5l4.5-2.5z" fill="currentColor"/>', f: function () { var s = $("#reel"); if (s) s.scrollIntoView({ behavior: RM ? "auto" : "smooth" }); } },
    { k: "cart", t: "السلة", d: '<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.6 12.5a1 1 0 001 .8h9.3a1 1 0 001-.8L21 8H6"/>', f: function () { window.openCart && openCart(); } },
    { k: "menu", t: "المزيد", d: '<circle cx="5" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="19" cy="12" r="1.5" fill="currentColor"/>', f: function () { window.toggleMenu && toggleMenu(); } },
    { k: "try", t: "جرّب", d: '<circle cx="12" cy="5" r="2.6"/><path d="M5 20l2-8 5-2 5 2 2 8"/><path d="M9 20v-4M15 20v-4"/>', f: function () { location.href = "try.html"; } }
  ];
  var dock = document.createElement("nav"); dock.className = "dock"; dock.setAttribute("aria-label", "التنقل");
  dock.innerHTML = '<div class="pill"></div>' + items.map(function (it) { return '<button type="button" data-k="' + it.k + '" aria-label="' + it.t + '">' + ico(it.d) + '<span>' + it.t + '</span>' + (it.k === "cart" ? '<b class="badge" id="dockBadge">0</b>' : "") + '</button>'; }).join("");
  document.body.appendChild(dock);
  var pill = $(".pill", dock);
  function setActive(i) { pill.style.right = "calc(7px + " + i + " * (100% - 14px) / 6)"; $$("button", dock).forEach(function (b, j) { b.classList.toggle("on", j === i); }); }
  items.forEach(function (it, i) { $$("button", dock)[i].addEventListener("click", function () { if (navigator.vibrate) try { navigator.vibrate(8); } catch (e) {} it.f(); if (i < 3) setActive(i); }); });
  setActive(0);
  setTimeout(function () { dock.classList.add("in"); }, 400);
  /* active by scroll */
  var secs = [["#home", 0], ["#shop", 1], ["#reel", 2]];
  function onScroll() {
    var h = document.documentElement, max = h.scrollHeight - innerHeight;
    sb.style.transform = "scaleX(" + (max > 0 ? scrollY / max : 0) + ")";
    var mid = scrollY + innerHeight * 0.45, act = 0;
    secs.forEach(function (s) { var e = $(s[0]); if (e && e.getBoundingClientRect().top + scrollY <= mid) act = s[1]; });
    if (!window.__pages) setActive(act);
    var hero = $(".hero-bg, .hero img"); if (hero && !RM && scrollY < innerHeight) hero.style.transform = "translateY(" + scrollY * 0.18 + "px) scale(1.06)";
  }
  addEventListener("scroll", function () { requestAnimationFrame(onScroll); }, { passive: true }); onScroll();
  /* badge */
  var cc = $("#cartCount"), badge = $("#dockBadge");
  function syncBadge() { var n = parseInt(cc && cc.textContent, 10) || 0; badge.textContent = n; badge.classList.toggle("on", n > 0); badge.classList.remove("bump"); void badge.offsetWidth; if (n > 0) badge.classList.add("bump"); }
  if (cc) { new MutationObserver(syncBadge).observe(cc, { childList: true, characterData: true, subtree: true }); syncBadge(); }
  /* hide dock while a modal/drawer is open */
  function modalOpen() { return $$(".modal.open, .drawer.open, .ins.open, #viewModal.open, #checkoutModal.open, #doneModal.open").length > 0; }
  new MutationObserver(function () { dock.classList.toggle("hide", modalOpen()); }).observe(document.body, { attributes: true, subtree: true, attributeFilter: ["class"] });

  /* ---------- reveal on scroll ---------- */
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: 0.12 }) : null;
  function reveal(root) {
    $$(".section-head, .cat, .product, .feature, .chip, .phone, .footgrid > div, .collection, .promo, .trust > *", root).forEach(function (el, i) {
      if (el.classList.contains("rv")) return;
      el.classList.add("rv"); el.style.transitionDelay = Math.min((i % 4) * 90, 270) + "ms";
      if (io) io.observe(el); else el.classList.add("in");
    });
  }

  /* ---------- tilt + magnetic + ripple (delegated) ---------- */
  var tiltEl = null;
  document.addEventListener("pointermove", function (e) {
    if (RM || e.pointerType === "touch") return;
    var p = e.target.closest && e.target.closest(".product");
    if (tiltEl && tiltEl !== p) { tiltEl.style.transform = ""; tiltEl.classList.remove("moving"); tiltEl = null; }
    if (!p) return; tiltEl = p; p.classList.add("tilt", "moving");
    var r = p.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    p.style.transform = "perspective(800px) rotateY(" + (-x * 10) + "deg) rotateX(" + (y * 10) + "deg) translateZ(6px)";
  });
  document.addEventListener("pointerleave", function () { if (tiltEl) { tiltEl.style.transform = ""; tiltEl = null; } }, true);
  document.addEventListener("pointerdown", function (e) {
    var b = e.target.closest && e.target.closest(".btn, .add, .chip, .go");
    if (!b || RM) return;
    var r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) / 3, d = document.createElement("span");
    d.className = "rip"; d.style.cssText = "width:" + s + "px;height:" + s + "px;left:" + (e.clientX - r.left - s / 2) + "px;top:" + (e.clientY - r.top - s / 2) + "px";
    if (getComputedStyle(b).position === "static") b.style.position = "relative"; b.style.overflow = "hidden";
    b.appendChild(d); setTimeout(function () { d.remove(); }, 700);
  });
  /* fly-to-cart */
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("button");
    if (!b || RM || !/addToCart/.test(b.getAttribute("onclick") || "")) return;
    var card = b.closest(".product, .view"), img = card && $("img", card), cartBtn = $('button[data-k="cart"]', dock);
    if (!img || !cartBtn) return;
    var a = img.getBoundingClientRect(), c = cartBtn.getBoundingClientRect(), f = document.createElement("img");
    f.src = img.src; f.className = "fly"; f.style.left = a.left + a.width / 2 - 32 + "px"; f.style.top = a.top + a.height / 2 - 32 + "px";
    document.body.appendChild(f); requestAnimationFrame(function () { requestAnimationFrame(function () {
      f.style.transform = "translate(" + (c.left + c.width / 2 - a.left - a.width / 2) + "px," + (c.top + c.height / 2 - a.top - a.height / 2) + "px) scale(.2)"; f.style.opacity = ".2"; }); });
    setTimeout(function () { f.remove(); }, 900);
  }, true);
  /* hero entrance + pointer parallax */
  var hero = $(".hero"); if (hero && !RM) {
    hero.addEventListener("pointermove", function (e) { var r = hero.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5; $$(".hero h1, .hero .card-float, .hero-card, .hero .stat", hero).forEach(function (el, i) { el.style.transform = "translateX(" + (-x * (8 + i * 4)) + "px)"; el.style.transition = "transform .3s"; }); });
  }
  $$(".hero .hero-card, .hero .stat").forEach(function (el) { el.classList.add("floaty"); });

  /* ---------- reel (interactive video) ---------- */
  function buildReel() {
    var seed = window.ELPOP_SEED || [], idx = [0, 1, 2, 4, 5, 7], ch = idx.map(function (i, n) { return { p: seed[i], t: n * 3 }; }).filter(function (c) { return c.p; });
    if (!ch.length || $("#reel")) return;
    var sec = document.createElement("section"); sec.id = "reel";
    sec.innerHTML = '<div class="wrap"><div class="section-head"><div><span class="eyebrow">فيديو تفاعلي</span><h2>شوف القطع بالحركة</h2></div></div></div>' +
      '<div class="reelWrap"><div class="phone" id="phone"><video id="reelV" src="/assets/28-reel.mp4" poster="/assets/30-reel-poster.jpg" playsinline muted loop preload="metadata"></video><span class="tag">عرض تجريبي من صور المنتجات</span>' +
      '<div class="play"><span>' + ico('<path d="M8 5v14l11-7z" fill="currentColor"/>') + '</span></div>' +
      '<div class="ctl"><button class="mute" id="reelMute" aria-label="الصوت">' + ico('<path d="M11 5L6 9H3v6h3l5 4z"/><path d="M16 9l5 6M21 9l-5 6"/>') + '</button><div class="bar" id="reelBar"><i id="reelFill"></i></div></div></div>' +
      '<div class="chap"><h2>اضغط على أي قطعة</h2><p>الفيديو بيتنقل للقطعة اللي اخترتها. اضغط على الفيديو للتشغيل والإيقاف، واسحب الشريط للتقديم. الفيديو ده عرض تجريبي متعمل من صور الكتالوج التجريبي، مش تصوير حقيقي.</p>' +
      ch.map(function (c, n) { return '<button class="chip' + (n ? "" : " on") + '" data-t="' + c.t + '" data-id="' + c.p.id + '"><img src="' + c.p.img + '" alt=""><span><b>' + c.p.name + '</b><small>' + c.p.price + ' ج.م</small></span><span class="go">شوف التفاصيل</span></button>'; }).join("") + '</div></div>';
    var foot = $("footer"); foot.parentNode.insertBefore(sec, foot);
    var v = $("#reelV"), ph = $("#phone"), fill = $("#reelFill"), bar = $("#reelBar");
    function tog() { if (v.paused) { v.play().catch(function () {}); } else v.pause(); }
    v.addEventListener("play", function () { ph.classList.add("playing"); }); v.addEventListener("pause", function () { ph.classList.remove("playing"); });
    ph.addEventListener("click", function (e) { if (e.target.closest(".ctl")) return; tog(); });
    $("#reelMute").addEventListener("click", function (e) { e.stopPropagation(); v.muted = !v.muted; });
    bar.addEventListener("click", function (e) { var r = bar.getBoundingClientRect(); v.currentTime = ((e.clientX - r.left) / r.width) * (v.duration || 18); });
    v.addEventListener("timeupdate", function () { fill.style.width = (v.currentTime / (v.duration || 18)) * 100 + "%"; var n = Math.min(ch.length - 1, Math.floor(v.currentTime / 3)); $$(".chip", sec).forEach(function (c, j) { c.classList.toggle("on", j === n); }); });
    $$(".chip", sec).forEach(function (c) { c.addEventListener("click", function () {
      var t = +c.getAttribute("data-t"); if (c.classList.contains("on") && !v.paused) { window.openView && openView(c.getAttribute("data-id")); return; }
      v.currentTime = t + 0.05; v.play().catch(function () {}); setTimeout(function () { }, 0);
      if (c.dataset.armed) { window.openView && openView(c.getAttribute("data-id")); } c.dataset.armed = "1"; $$(".chip", sec).forEach(function (o) { if (o !== c) delete o.dataset.armed; });
    }); });
    /* autoplay muted when visible */
    if (io && "IntersectionObserver" in window) new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting && !v.paused) v.pause(); }); }, { threshold: 0.2 }).observe(ph);
    reveal(sec);
  }

  /* ---------- 360 view: drag through multi-angle photos ---------- */
  var origOpen = window.openView;
  window.openView = function (id) {
    origOpen(id);
    var V = window.ELPOP_VIEWS && window.ELPOP_VIEWS[String(id)];
    var info = $("#viewBody .viewInfo"), img = $("#viewBody .viewImg"); if (!info || !img) return;
    if (!V) { var n = document.createElement("p"); n.style.cssText = "font-size:12px;color:#8e998f;margin-top:8px"; n.textContent = "عرض الـ360 مش متاح للقطعة دي لسه."; info.appendChild(n); return; }
    var b = document.createElement("button"); b.className = "btn btn-glass v3btn"; b.textContent = "عرض 360° من كل الزوايا (تجريبي)";
    b.onclick = function () { open360(img, V); };
    info.appendChild(b);
  };
  function open360(box, V) {
    var order = [[0, 0], [1, 0], [2, 0], [3, 0], [2, 1], [1, 1], [0, 1]], n = order.length, orig = box.innerHTML;
    box.innerHTML = '<div class="stage3" id="stage3">' + order.map(function (o) { return '<img class="fr" draggable="false" src="' + V[o[0]] + '" style="' + (o[1] ? "transform:scaleX(-1);" : "") + 'opacity:0" alt="">'; }).join("") +
      '<div class="hint3">اسحب يمين وشمال</div><button class="back3" id="back3">رجوع للصورة</button><div class="note3">عرض تجريبي: صور من 4 زوايا لقطعة مشابهة وزواياها المعكوسة، مش صور منتج ELPOP الحقيقي.</div></div>';
    var st = $("#stage3"), fr = $$(".fr", st), ang = 0, vel = RM ? 0 : 0.35, drag = false, lx = 0, raf, auto = !RM;
    function paint() { var p = ((ang % 360) + 360) % 360 / 360 * n, i = Math.floor(p), f = p - i; fr.forEach(function (e, k) { e.style.opacity = k === i % n ? 1 : (k === (i + 1) % n ? Math.max(0, Math.min(1, (f - 0.35) / 0.3)) : 0); }); }
    function loop() { if (!drag) { ang += vel; vel += ((auto ? 0.35 : 0) - vel) * 0.03; } paint(); raf = requestAnimationFrame(loop); }
    st.addEventListener("pointerdown", function (e) { drag = true; auto = false; lx = e.clientX; st.setPointerCapture(e.pointerId); var h = $(".hint3", st); if (h) h.remove(); });
    st.addEventListener("pointermove", function (e) { if (!drag) return; var dx = e.clientX - lx; lx = e.clientX; ang -= dx * 0.7; vel = -dx * 0.5; });
    st.addEventListener("pointerup", function () { drag = false; }); st.addEventListener("pointercancel", function () { drag = false; });
    $("#back3").onclick = function (e) { e.stopPropagation(); cancelAnimationFrame(raf); box.innerHTML = orig; };
    loop();
  }

  /* ---------- install prompt ---------- */
  var deferred = null, standalone = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
  var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); deferred = e; var g = $("#insGo"); if (g) { g.textContent = "تثبيت التطبيق"; } });
  addEventListener("appinstalled", function () { ls.set("elpop_installed", "1"); closeIns(); });
  var sheet;
  function closeIns() { if (sheet) sheet.classList.remove("open"); }
  function showIns(force) {
    if (standalone) return;
    if (!force) { var last = +ls.get("elpop_ins_seen") || 0; if (ls.get("elpop_installed") || Date.now() - last < 7 * 864e5) return; }
    if (!sheet) {
      sheet = document.createElement("div"); sheet.className = "ins";
      sheet.innerHTML = '<div class="sheet" role="dialog" aria-label="تثبيت ELPOP"><img class="ico" src="/assets/24-icon-192.png" alt="ELPOP"><h3>ثبّت ELPOP على موبايلك</h3><p>افتح المتجر من أيقونة على الشاشة الرئيسية، زي أي تطبيق، وبسرعة أكبر.</p><div id="insSteps"></div><button class="go" id="insGo">تثبيت التطبيق</button><button class="later" id="insLater">مش دلوقتي</button></div>';
      document.body.appendChild(sheet);
      sheet.addEventListener("click", function (e) { if (e.target === sheet) dismiss(); });
      $("#insLater").onclick = dismiss;
      $("#insGo").onclick = function () {
        if (deferred) { deferred.prompt(); deferred.userChoice.then(function () { deferred = null; dismiss(); }); }
        else dismiss();
      };
    }
    var steps = $("#insSteps"), go = $("#insGo");
    if (deferred) { steps.innerHTML = ""; go.textContent = "تثبيت التطبيق"; }
    else if (isIOS) { steps.innerHTML = '<div class="steps">١. اضغط زر المشاركة ' + ico('<path d="M12 3v12"/><path d="M8 7l4-4 4 4"/><path d="M5 12v8h14v-8"/>') + ' في سفاري<br>٢. اختار «إضافة إلى الشاشة الرئيسية»<br>٣. اضغط «إضافة»</div>'; go.textContent = "تمام، فهمت"; }
    else { steps.innerHTML = '<div class="steps">من قائمة المتصفح (⋮) اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».</div>'; go.textContent = "تمام، فهمت"; }
    sheet.classList.add("open");
  }
  function dismiss() { ls.set("elpop_ins_seen", String(Date.now())); closeIns(); }
  window.elpopInstall = function () { showIns(true); };
  setTimeout(function () { showIns(false); }, 1500);

  /* ---------- service worker ---------- */
  if ("serviceWorker" in navigator && location.protocol !== "file:") addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); });

  /* ---------- hero video (stock footage) ---------- */
  var hs = $("#home");
  if (hs && !$(".hero-vid")) {
    var hv = document.createElement("video"); hv.className = "hero-vid"; hv.src = "/assets/1-hero.mp4"; hv.muted = true; hv.loop = true; hv.autoplay = true; hv.setAttribute("playsinline", ""); hv.setAttribute("muted", ""); hv.preload = "auto";
    hs.insertBefore(hv, hs.firstChild);
    var cr = document.createElement("a"); cr.className = "hero-credit"; cr.href = "https://www.pexels.com/video/fashionable-men-crossing-the-street-8126749/"; cr.target = "_blank"; cr.rel = "noopener"; cr.textContent = "فيديو ستايل شارع من Pexels (RDNE Stock project) • مش منتجات ELPOP";
    hs.appendChild(cr);
    var tryPlay = function () { hv.play().catch(function () {}); };
    if (RM) hv.removeAttribute("autoplay"); else { tryPlay(); document.addEventListener("pointerdown", function once() { if (hv.paused) tryPlay(); document.removeEventListener("pointerdown", once); }); }
  }

  /* ---------- init ---------- */
  buildReel(); reveal(document);
  var pr = $("#products"); if (pr) new MutationObserver(function () { reveal(pr); }).observe(pr, { childList: true });
})();
