/* ELPOP backend — Supabase: accounts, orders, tracking, product sync, wishlist. */
(function () {
  "use strict";
  var SUPA_URL = "https://levsecagiagpkwwctjcy.supabase.co";
  var SUPA_KEY = "sb_publishable_qMf-TT-B75obh-CsoBnsGA_iwKkGA9U";
  var QUEUE_KEY = "elpop_queue_v1";
  var sb = null, user = null, favWiring = false;

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]; }); }
  function money(n) { return Number(n || 0).toLocaleString("en-US") + " ج.م"; }
  function lsRead(k, f) { try { var r = localStorage.getItem(k); return r ? JSON.parse(r) : f; } catch (e) { return f; } }
  function lsWrite(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function toast(m) { if (window.showToast) window.showToast(m); }

  var STATUS_AR = { Pending: "قيد المراجعة", Confirmed: "تم التأكيد", Shipped: "تم الشحن", Delivered: "تم التسليم", Cancelled: "ملغي" };
  function stAr(s) { return STATUS_AR[s] || s || "—"; }
  function fmtDate(d) { try { return new Date(d).toLocaleString("ar-EG", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }); } catch (e) { return ""; } }

  /* ---------- supabase loader ---------- */
  var loadPromise = null;
  function load() {
    if (loadPromise) return loadPromise;
    loadPromise = new Promise(function (resolve) {
      if (window.supabase && window.supabase.createClient) return resolve(true);
      var s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js";
      s.onload = function () { resolve(true); };
      s.onerror = function () { resolve(false); };
      document.head.appendChild(s);
      setTimeout(function () { resolve(!!(window.supabase && window.supabase.createClient)); }, 12000);
    }).then(function (ok) {
      if (ok && !sb) {
        sb = window.supabase.createClient(SUPA_URL, SUPA_KEY);
        sb.auth.getSession().then(function (r) { user = r.data && r.data.session ? r.data.session.user : null; paintAcctBtn(); });
        sb.auth.onAuthStateChange(function (_e, sess) {
          var was = user; user = sess ? sess.user : null;
          paintAcctBtn();
          if (user && !was) { syncWishlistDown(); fillProfile(); }
          if (document.getElementById("bkAcctModal").classList.contains("open")) renderAcct();
        });
      }
      return ok && !!sb;
    });
    return loadPromise;
  }

  /* ---------- product sync ---------- */
  function syncProducts() {
    return load().then(function (ok) {
      if (!ok) return;
      return sb.from("store_products").select("id,data,price,stock,sort").eq("active", true).order("sort", { ascending: true }).then(function (r) {
        if (r.error || !r.data || !r.data.length) return;
        var list = r.data.map(function (row) {
          var p = Object.assign({}, row.data || {});
          p.id = row.id; p.price = Number(row.price); p.stock = row.stock;
          return p;
        });
        if (window.__elpop && window.__elpop.setProducts) window.__elpop.setProducts(list);
      });
    }).catch(function () {});
  }

  /* ---------- order placement (called from app.js checkout) ---------- */
  function placeOrder(payload) {
    return load().then(function (ok) {
      if (!ok) { enqueue(payload); return { ok: false, queued: true }; }
      return sb.rpc("place_order", { p: payload }).then(function (r) {
        if (r.error) {
          var m = String(r.error.message || "");
          if (m.indexOf("out_of_stock:") === 0) return { ok: false, error: m };
          enqueue(payload);
          return { ok: false, queued: true };
        }
        saveProfile(payload);
        return { ok: true, order_no: r.data.order_no, total: r.data.total };
      }).catch(function () { enqueue(payload); return { ok: false, queued: true }; });
    });
  }
  function enqueue(payload) {
    var q = lsRead(QUEUE_KEY, []); q.push({ payload: payload, at: Date.now() }); lsWrite(QUEUE_KEY, q);
  }
  function retryQueue() {
    var q = lsRead(QUEUE_KEY, []);
    if (!q.length) return;
    load().then(function (ok) {
      if (!ok) return;
      var left = [];
      q.reduce(function (p, item) {
        return p.then(function () {
          return sb.rpc("place_order", { p: item.payload }).then(function (r) {
            if (r.error && String(r.error.message || "").indexOf("out_of_stock:") !== 0) left.push(item);
          }).catch(function () { left.push(item); });
        });
      }, Promise.resolve()).then(function () { lsWrite(QUEUE_KEY, left); });
    });
  }

  /* ---------- profile ---------- */
  function saveProfile(p) {
    if (!user) return;
    sb.from("profiles").upsert({ id: user.id, name: p.name, phone: p.phone, gov: p.gov, city: p.city, addr: p.addr, updated_at: new Date().toISOString() }).then(function () {});
  }
  function fillProfile() {
    if (!user) return;
    sb.from("profiles").select("name,phone,gov,city,addr").eq("id", user.id).maybeSingle().then(function (r) {
      if (r.data) lsWrite("elpop_last_customer_v1", r.data);
    });
  }

  /* ---------- wishlist ---------- */
  function syncWishlistDown() {
    if (!user || !window.__elpop) return;
    sb.from("wishlist").select("product_id").then(function (r) {
      if (r.error || !r.data) return;
      var remote = r.data.map(function (x) { return String(x.product_id); });
      var local = window.__elpop.getFavs();
      var union = local.slice();
      remote.forEach(function (id) { if (union.indexOf(id) < 0) union.push(id); });
      window.__elpop.setFavs(union);
      var missing = union.filter(function (id) { return remote.indexOf(id) < 0; });
      if (missing.length) sb.from("wishlist").upsert(missing.map(function (id) { return { user_id: user.id, product_id: id }; })).then(function () {});
    });
    wireFavSync();
  }
  function wireFavSync() {
    if (favWiring || !window.__elpop || !window.__elpop.onFavChange) return;
    favWiring = true;
    window.__elpop.onFavChange(function (favs) {
      if (!user) return;
      sb.from("wishlist").select("product_id").then(function (r) {
        if (r.error || !r.data) return;
        var remote = r.data.map(function (x) { return String(x.product_id); });
        var add = favs.filter(function (id) { return remote.indexOf(id) < 0; });
        var del = remote.filter(function (id) { return favs.indexOf(id) < 0; });
        if (add.length) sb.from("wishlist").upsert(add.map(function (id) { return { user_id: user.id, product_id: id }; })).then(function () {});
        if (del.length) sb.from("wishlist").delete().eq("user_id", user.id).in("product_id", del).then(function () {});
      });
    });
  }

  /* ---------- injected UI ---------- */
  function paintAcctBtn() {
    var b = document.getElementById("bkAcctBtn");
    if (b) b.classList.toggle("on", !!user);
  }
  function injectUI() {
    var actions = document.querySelector("header .actions");
    if (actions && !document.getElementById("bkAcctBtn")) {
      var b = document.createElement("button");
      b.className = "iconbtn"; b.id = "bkAcctBtn"; b.title = "حسابي";
      b.setAttribute("aria-label", "حسابي");
      b.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/></svg>';
      b.onclick = function () { openAcct(); };
      actions.insertBefore(b, actions.firstChild);
    }
    var menu = document.querySelector("#menuDrawer .menu-links");
    if (menu && !document.getElementById("bkTrackLink")) {
      var a = document.createElement("a");
      a.href = "#"; a.id = "bkTrackLink"; a.textContent = "تتبع طلبك";
      a.onclick = function (e) { e.preventDefault(); if (window.closeDrawers) window.closeDrawers(); openTrack(); };
      menu.insertBefore(a, menu.lastChild);
    }
    if (!document.getElementById("bkAcctModal")) {
      var m1 = document.createElement("div");
      m1.className = "modal"; m1.id = "bkAcctModal";
      m1.innerHTML = '<div class="modal-card"><div class="drawer-head"><h2>حسابي</h2><button class="close" onclick="ELPOP_BACKEND.closeAcct()" aria-label="إغلاق">✕</button></div><div id="bkAcctBody"></div></div>';
      document.body.appendChild(m1);
      m1.addEventListener("click", function (e) { if (e.target === m1) closeAcct(); });
    }
    if (!document.getElementById("bkTrackModal")) {
      var m2 = document.createElement("div");
      m2.className = "modal"; m2.id = "bkTrackModal";
      m2.innerHTML = '<div class="modal-card"><div class="drawer-head"><h2>تتبع طلبك</h2><button class="close" onclick="ELPOP_BACKEND.closeTrack()" aria-label="إغلاق">✕</button></div>' +
        '<div class="formgrid">' +
        '<div class="field full"><label for="bkTNo">رقم الطلب</label><input id="bkTNo" placeholder="E2612010001" style="direction:ltr;text-align:left"></div>' +
        '<div class="field full"><label for="bkTPhone">رقم الموبايل المستخدم في الطلب</label><input id="bkTPhone" type="tel" inputmode="tel" placeholder="01XXXXXXXXX" style="direction:ltr;text-align:left"></div>' +
        '</div>' +
        '<p class="err" id="bkTErr"></p>' +
        '<div class="modal-actions"><button class="btn btn-primary" type="button" onclick="ELPOP_BACKEND.doTrack()">تتبع</button></div>' +
        '<div id="bkTResult"></div></div>';
      document.body.appendChild(m2);
      m2.addEventListener("click", function (e) { if (e.target === m2) closeTrack(); });
    }
    if (!document.getElementById("bkPrint")) {
      var p = document.createElement("div");
      p.id = "bkPrint"; p.style.display = "none";
      document.body.appendChild(p);
    }
  }
  function openModal(id) { document.getElementById(id).classList.add("open"); document.body.style.overflow = "hidden"; }
  function closeModal(id) { var m = document.getElementById(id); if (m) m.classList.remove("open"); document.body.style.overflow = ""; }

  /* ---------- account modal ---------- */
  function openAcct() { injectUI(); renderAcct(); openModal("bkAcctModal"); load(); }
  function closeAcct() { closeModal("bkAcctModal"); }
  function renderAcct() {
    var body = document.getElementById("bkAcctBody");
    if (!body) return;
    if (!user) {
      body.innerHTML =
        '<div class="bk-tabs"><button id="bkTabIn" class="on" type="button">تسجيل الدخول</button><button id="bkTabUp" type="button">حساب جديد</button></div>' +
        '<div class="formgrid">' +
        '<div class="field full" id="bkNameWrap" style="display:none"><label for="bkName">الاسم</label><input id="bkName" autocomplete="name"></div>' +
        '<div class="field full"><label for="bkEmail">الإيميل</label><input id="bkEmail" type="email" autocomplete="email" style="direction:ltr;text-align:left"></div>' +
        '<div class="field full"><label for="bkPass">كلمة السر</label><input id="bkPass" type="password" autocomplete="current-password" style="direction:ltr;text-align:left"></div>' +
        '</div>' +
        '<p class="err" id="bkAErr"></p>' +
        '<div class="modal-actions"><button class="btn btn-primary" type="button" id="bkGo">دخول</button></div>' +
        '<p class="fineprint">حسابك بيخليك تتبع طلباتك وتوصل لمفضلتك من أي جهاز.</p>';
      var mode = "in";
      document.getElementById("bkTabIn").onclick = function () { mode = "in"; document.getElementById("bkTabIn").classList.add("on"); document.getElementById("bkTabUp").classList.remove("on"); document.getElementById("bkNameWrap").style.display = "none"; document.getElementById("bkGo").textContent = "دخول"; };
      document.getElementById("bkTabUp").onclick = function () { mode = "up"; document.getElementById("bkTabUp").classList.add("on"); document.getElementById("bkTabIn").classList.remove("on"); document.getElementById("bkNameWrap").style.display = ""; document.getElementById("bkGo").textContent = "إنشاء الحساب"; };
      document.getElementById("bkGo").onclick = function () {
        var email = document.getElementById("bkEmail").value.trim();
        var pass = document.getElementById("bkPass").value;
        var err = document.getElementById("bkAErr");
        err.style.display = "none";
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { err.textContent = "اكتب إيميل صحيح"; err.style.display = "block"; return; }
        if (pass.length < 6) { err.textContent = "كلمة السر 6 حروف على الأقل"; err.style.display = "block"; return; }
        var btn = document.getElementById("bkGo");
        btn.disabled = true; btn.innerHTML = '<span class="bk-spin"></span>';
        load().then(function (ok) {
          if (!ok) { btn.disabled = false; btn.textContent = mode === "in" ? "دخول" : "إنشاء الحساب"; err.textContent = "الشبكة مش متاحة دلوقتي. جرب تاني."; err.style.display = "block"; return; }
          var p = mode === "in"
            ? sb.auth.signInWithPassword({ email: email, password: pass })
            : sb.auth.signUp({ email: email, password: pass, options: { data: { name: document.getElementById("bkName").value.trim() } } });
          p.then(function (r) {
            btn.disabled = false; btn.textContent = mode === "in" ? "دخول" : "إنشاء الحساب";
            if (r.error) {
              var m = r.error.message || "";
              err.textContent = /Invalid login/i.test(m) ? "الإيميل أو كلمة السر غلط" : (/already registered|already been registered/i.test(m) ? "الإيميل ده مسجل قبل كده. سجل دخولك." : "حصلت مشكلة. جرب تاني.");
              err.style.display = "block"; return;
            }
            if (mode === "up" && !(r.data && r.data.session)) {
              body.innerHTML = '<p class="bk-muted" style="text-align:center;padding:18px 0">تم إنشاء حسابك. بعنلك إيميل تأكيد — افتحه واضغط اللينك، وبعدين سجل دخولك من هنا.</p>';
              return;
            }
            toast(mode === "in" ? "أهلًا بيك" : "تم إنشاء حسابك");
            renderAcct();
          });
        });
      };
      return;
    }
    body.innerHTML =
      '<div class="bk-row"><div><b>' + esc(user.email) + '</b><div class="bk-muted">مسجل دخولك</div></div>' +
      '<button class="btn btn-glass" type="button" id="bkOut" style="padding:8px 14px;font-size:12px">خروج</button></div>' +
      '<h3 style="margin:16px 0 6px;font-size:14px">طلباتي</h3><div id="bkMyOrders"><div class="bk-empty"><span class="bk-spin"></span></div></div>' +
      '<div class="modal-actions" style="margin-top:14px"><button class="btn btn-glass" type="button" onclick="ELPOP_BACKEND.closeAcct();ELPOP_BACKEND.openTrack()">تتبع طلب برقمه</button></div>';
    document.getElementById("bkOut").onclick = function () { sb.auth.signOut().then(function () { toast("سجلت خروجك"); renderAcct(); }); };
    sb.from("orders").select("order_no,status,total,items,created_at,governorate,city,address,customer_name,phone,history").order("created_at", { ascending: false }).limit(20).then(function (r) {
      var box = document.getElementById("bkMyOrders");
      if (!box) return;
      if (r.error || !r.data || !r.data.length) { box.innerHTML = '<div class="bk-empty">لسه مفيش طلبات على حسابك.</div>'; return; }
      box.innerHTML = r.data.map(function (o, i) {
        return '<div class="bk-row bk-order" data-i="' + i + '"><div><b style="direction:ltr;display:inline-block">' + esc(o.order_no || "—") + '</b>' +
          '<div class="bk-muted">' + fmtDate(o.created_at) + ' — ' + money(o.total) + '</div></div>' +
          '<span class="bk-badge bk-' + esc(o.status) + '">' + esc(stAr(o.status)) + '</span></div>';
      }).join("");
      Array.prototype.forEach.call(box.querySelectorAll(".bk-order"), function (el) {
        el.onclick = function () { showReceipt(r.data[Number(el.getAttribute("data-i"))], "bkMyOrders"); };
      });
      box.insertAdjacentHTML("beforeend", '<div id="bkRcpt"></div>');
    });
  }

  /* ---------- tracking + receipt ---------- */
  function openTrack() { injectUI(); openModal("bkTrackModal"); load(); }
  function closeTrack() { closeModal("bkTrackModal"); }
  function doTrack() {
    var no = document.getElementById("bkTNo").value.trim();
    var phone = document.getElementById("bkTPhone").value.trim().replace(/\s/g, "");
    var err = document.getElementById("bkTErr");
    var res = document.getElementById("bkTResult");
    err.style.display = "none"; res.innerHTML = "";
    if (!no || !/^01[0-9]{9}$/.test(phone)) { err.textContent = "اكتب رقم الطلب ورقم موبايل صحيح (01XXXXXXXXX)"; err.style.display = "block"; return; }
    res.innerHTML = '<div class="bk-empty"><span class="bk-spin"></span></div>';
    load().then(function (ok) {
      if (!ok) { res.innerHTML = '<div class="bk-empty">الشبكة مش متاحة دلوقتي. جرب تاني.</div>'; return; }
      sb.rpc("track_order_no", { p_no: no, p_phone: phone }).then(function (r) {
        if (r.error || !r.data) { res.innerHTML = '<div class="bk-empty">ملقيناش طلب بالبيانات دي. اتأكد من الرقم والموبايل.</div>'; return; }
        res.innerHTML = '<div id="bkRcpt"></div>';
        showReceipt(r.data, "bkRcpt");
      });
    });
  }
  function showReceipt(o, mountId) {
    var mount = document.getElementById(mountId);
    if (!mount) return;
    var items = (o.items || []).map(function (it) {
      return '<div class="sumline"><span>' + esc(it.name) + (it.size ? " — " + esc(it.size) : "") + " × " + it.qty + '</span><b>' + money(it.price * it.qty) + "</b></div>";
    }).join("");
    var hist = (o.history || []).map(function (h) {
      return "<li>" + esc(stAr(h.status)) + "<small>" + fmtDate(h.at) + "</small></li>";
    }).join("");
    mount.innerHTML =
      '<div class="summary" style="margin-top:14px">' +
      '<div class="sumline"><span>رقم الطلب</span><b style="direction:ltr">' + esc(o.order_no || "—") + "</b></div>" +
      '<div class="sumline"><span>الحالة</span><span class="bk-badge bk-' + esc(o.status) + '">' + esc(stAr(o.status)) + "</span></div>" +
      '<div class="sumline"><span>التاريخ</span><b>' + fmtDate(o.created_at) + "</b></div>" +
      (o.name ? '<div class="sumline"><span>الاسم</span><b>' + esc(o.name) + "</b></div>" : "") +
      (o.gov ? '<div class="sumline"><span>التوصيل</span><b>' + esc(o.gov + (o.city ? " — " + o.city : "")) + "</b></div>" : "") +
      '<div style="border-top:1px solid var(--line);margin:8px 0"></div>' + items +
      '<div class="sumline"><span>الإجمالي</span><b>' + money(o.total) + "</b></div>" +
      "</div>" +
      (hist ? '<h3 style="margin:10px 0 4px;font-size:13px">حالة الطلب</h3><ul class="bk-timeline">' + hist + "</ul>" : "") +
      '<div class="modal-actions"><button class="btn btn-glass" type="button" id="bkPrintBtn">اطبع الإيصال</button></div>';
    var data = { order_no: o.order_no, status: o.status, created_at: o.created_at, name: o.name, gov: o.gov, city: o.city, address: o.address, items: o.items, total: o.total };
    document.getElementById("bkPrintBtn").onclick = function () { printReceipt(data); };
  }
  function printReceipt(o) {
    var p = document.getElementById("bkPrint");
    var items = (o.items || []).map(function (it) {
      return "<tr><td>" + esc(it.name) + (it.size ? " — " + esc(it.size) : "") + "</td><td>" + it.qty + "</td><td>" + money(it.price * it.qty) + "</td></tr>";
    }).join("");
    p.innerHTML =
      '<div dir="rtl" style="font-family:sans-serif;max-width:520px;margin:auto">' +
      '<h2 style="margin:0">ELPOP — إيصال طلب</h2>' +
      '<p>رقم الطلب: <b style="direction:ltr;display:inline-block">' + esc(o.order_no || "—") + "</b><br>" +
      "التاريخ: " + fmtDate(o.created_at) + "<br>الحالة: " + esc(stAr(o.status)) + "<br>" +
      (o.name ? "الاسم: " + esc(o.name) + "<br>" : "") +
      (o.gov ? "العنوان: " + esc(o.gov + (o.city ? " — " + o.city : "") + (o.address ? " — " + o.address : "")) : "") + "</p>" +
      '<table style="width:100%;border-collapse:collapse" border="1" cellpadding="6"><tr><th>المنتج</th><th>الكمية</th><th>السعر</th></tr>' + items + "</table>" +
      '<h3 style="text-align:left">الإجمالي: ' + money(o.total) + "</h3>" +
      "<p>الدفع عند الاستلام. لأي استفسار راسلنا على واتساب.</p></div>";
    p.style.display = "block";
    window.print();
    setTimeout(function () { p.style.display = "none"; }, 500);
  }

  /* ---------- boot ---------- */
  function boot() {
    injectUI();
    paintAcctBtn();
    syncProducts();
    retryQueue();
    window.addEventListener("online", retryQueue);
  }
  window.ELPOP_BACKEND = {
    placeOrder: placeOrder,
    openAcct: openAcct, closeAcct: closeAcct,
    openTrack: openTrack, closeTrack: closeTrack,
    doTrack: doTrack,
    ready: load
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
