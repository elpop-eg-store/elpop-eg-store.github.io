/* ELPOP admin — real Supabase auth, orders, products, team, CSV. */
(function () {
  "use strict";
  var SUPA_URL = "https://levsecagiagpkwwctjcy.supabase.co";
  var SUPA_KEY = "sb_publishable_qMf-TT-B75obh-CsoBnsGA_iwKkGA9U";
  var sb = null, user = null, role = null, ordersCache = [];

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]; }); }
  function money(n) { return Number(n || 0).toLocaleString("en-US") + " ج.م"; }
  function fmtDate(d) { try { return new Date(d).toLocaleString("ar-EG", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }); } catch (e) { return ""; } }
  var STATUS = ["Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"];
  var STATUS_AR = { Pending: "قيد المراجعة", Confirmed: "تم التأكيد", Shipped: "تم الشحن", Delivered: "تم التسليم", Cancelled: "ملغي" };
  function stAr(s) { return STATUS_AR[s] || s || "—"; }
  var toastTimer;
  function toast(m) { var t = $("admToast"); t.textContent = m; t.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove("show"); }, 2400); }

  function load() {
    return new Promise(function (resolve) {
      if (window.supabase && window.supabase.createClient) return resolve(true);
      var s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js";
      s.onload = function () { resolve(true); };
      s.onerror = function () { resolve(false); };
      document.head.appendChild(s);
      setTimeout(function () { resolve(!!(window.supabase && window.supabase.createClient)); }, 12000);
    }).then(function (ok) {
      if (ok && !sb) sb = window.supabase.createClient(SUPA_URL, SUPA_KEY);
      return ok && !!sb;
    });
  }

  /* ---------- auth ---------- */
  function showLogin() { $("admLogin").hidden = false; $("admApp").hidden = true; }
  function showApp() { $("admLogin").hidden = true; $("admApp").hidden = false; }

  function checkSession() {
    return load().then(function (ok) {
      if (!ok) { showLogin(); return; }
      return sb.auth.getSession().then(function (r) {
        var sess = r.data && r.data.session;
        if (!sess) { showLogin(); return; }
        user = sess.user;
        return loadRole().then(function (isAdm) {
          if (!isAdm) {
            return sb.auth.signOut().then(function () {
              showLogin();
              var e = $("admErr"); e.textContent = "الحساب ده مش من فريق الإدارة.";
            });
          }
          enterApp();
        });
      });
    });
  }
  function loadRole() {
    return sb.from("admins").select("email,role").eq("email", (user.email || "").toLowerCase()).maybeSingle().then(function (r) {
      if (r.error || !r.data) { role = null; return false; }
      role = r.data.role;
      return true;
    }).catch(function () { role = null; return false; });
  }

  $("admGo").onclick = function () {
    var email = $("admEmail").value.trim(), pass = $("admPass").value, err = $("admErr");
    err.textContent = "";
    if (!email || !pass) { err.textContent = "اكتب الإيميل وكلمة السر"; return; }
    var btn = $("admGo"); btn.disabled = true; btn.innerHTML = '<span class="adm-spin"></span>';
    load().then(function (ok) {
      if (!ok) { btn.disabled = false; btn.textContent = "دخول"; err.textContent = "الشبكة مش متاحة دلوقتي."; return; }
      sb.auth.signInWithPassword({ email: email, password: pass }).then(function (r) {
        if (r.error) { btn.disabled = false; btn.textContent = "دخول"; err.textContent = "الإيميل أو كلمة السر غلط"; return; }
        user = r.data.user;
        loadRole().then(function (isAdm) {
          btn.disabled = false; btn.textContent = "دخول";
          if (!isAdm) { sb.auth.signOut(); err.textContent = "الحساب ده مش من فريق الإدارة."; return; }
          enterApp();
        });
      });
    });
  };
  $("admPass").addEventListener("keydown", function (e) { if (e.key === "Enter") $("admGo").click(); });
  $("admOut").onclick = function () { sb.auth.signOut().then(showLogin); };

  function enterApp() {
    $("admWho").textContent = user.email;
    $("admRole").textContent = role === "owner" ? "مالك" : "عضو فريق";
    $("tabBtnTeam").hidden = role !== "owner";
    showApp();
    loadOrders();
    loadProducts();
    if (role === "owner") loadTeam();
    startRealtime();
    if (window.Notification && Notification.permission === "default") Notification.requestPermission().catch(function () {});
  }

  /* ---------- live new orders ---------- */
  var rtStarted = false, pollTimer = null;
  function updateBadge() {
    var n = ordersCache.filter(function (o) { return o.status === "Pending"; }).length;
    var b = document.querySelector('.adm-tabs button[data-tab="orders"]');
    if (b) b.innerHTML = "الطلبات" + (n ? ' <span style="background:#d6f83c;color:#10130f;border-radius:999px;padding:1px 8px;font-size:11px">' + n + "</span>" : "");
  }
  function startRealtime() {
    if (rtStarted) return; rtStarted = true;
    try {
      sb.channel("orders-rt").on("postgres_changes", { event: "INSERT", schema: "public", table: "orders" }, function (p) {
        var o = p.new;
        if (!o || ordersCache.some(function (x) { return x.id === o.id; })) return;
        ordersCache.unshift(o); paintOrders(); updateBadge();
        toast("طلب جديد: " + (o.order_no || ""));
        if (window.Notification && Notification.permission === "granted") {
          try { new Notification("ELPOP — طلب جديد " + (o.order_no || ""), { body: (o.customer_name || "") + " — " + money(o.total) }); } catch (e) {}
        }
      }).subscribe(function (st) { if (st !== "SUBSCRIBED") startPolling(); });
    } catch (e) { startPolling(); }
  }
  function startPolling() {
    if (pollTimer) return;
    pollTimer = setInterval(function () {
      var newest = ordersCache.length ? ordersCache[0].created_at : null;
      sb.from("orders").select("id,order_no,created_at,customer_name,phone,governorate,city,address,note,items,total,status,payment_method,history").order("created_at", { ascending: false }).limit(200)
        .then(function (r) {
          if (r.error || !r.data) return;
          var fresh = newest ? r.data.filter(function (o) { return o.created_at > newest; }) : [];
          ordersCache = r.data; paintOrders(); updateBadge();
          if (fresh.length) toast("طلب جديد: " + (fresh[0].order_no || ""));
        });
    }, 45000);
  }

  /* ---------- tabs ---------- */
  Array.prototype.forEach.call(document.querySelectorAll(".adm-tabs button"), function (b) {
    b.onclick = function () {
      document.querySelectorAll(".adm-tabs button").forEach(function (x) { x.classList.remove("on"); });
      b.classList.add("on");
      $("tabOrders").hidden = b.dataset.tab !== "orders";
      $("tabProducts").hidden = b.dataset.tab !== "products";
      $("tabTeam").hidden = b.dataset.tab !== "team";
    };
  });

  /* ---------- orders ---------- */
  $("ordFilter").innerHTML = '<option value="">كل الحالات</option>' + STATUS.map(function (s) { return "<option>" + s + "</option>"; }).join("");
  $("ordReload").onclick = loadOrders;
  $("ordSearch").oninput = paintOrders;
  $("ordFilter").onchange = paintOrders;

  function loadOrders() {
    $("ordList").innerHTML = '<div class="adm-empty"><span class="adm-spin"></span></div>';
    sb.from("orders").select("id,order_no,created_at,customer_name,phone,governorate,city,address,note,items,total,status,payment_method,history").order("created_at", { ascending: false }).limit(200)
      .then(function (r) {
        if (r.error) { $("ordList").innerHTML = '<div class="adm-empty">حصلت مشكلة في تحميل الطلبات.</div>'; return; }
        ordersCache = r.data || [];
        paintOrders();
        updateBadge();
      });
  }
  function paintOrders() {
    var q = ($("ordSearch").value || "").trim();
    var f = $("ordFilter").value;
    var list = ordersCache.filter(function (o) {
      return (!f || o.status === f) &&
        (!q || (o.order_no || "").indexOf(q.toUpperCase()) > -1 || (o.customer_name || "").indexOf(q) > -1 || (o.phone || "").indexOf(q) > -1);
    });
    if (!list.length) { $("ordList").innerHTML = '<div class="adm-empty">مفيش طلبات مطابقة.</div>'; return; }
    $("ordList").innerHTML = list.map(function (o, i) {
      return '<div class="adm-row" data-i="' + ordersCache.indexOf(o) + '">' +
        "<div><b dir=ltr>" + esc(o.order_no || o.id) + "</b> <span class='adm-muted'>" + fmtDate(o.created_at) + "</span>" +
        "<div class='adm-muted'>" + esc(o.customer_name || "—") + " — " + esc(o.phone || "") + " — " + esc(o.governorate || "") + "</div></div>" +
        "<div style='text-align:left'><b>" + money(o.total) + "</b><br><span class='adm-badge st-" + esc(o.status) + "'>" + esc(stAr(o.status)) + "</span></div></div>";
    }).join("");
    Array.prototype.forEach.call($("ordList").querySelectorAll(".adm-row"), function (el) {
      el.onclick = function () { orderDetail(ordersCache[Number(el.getAttribute("data-i"))]); };
    });
  }
  function orderDetail(o) {
    var d = $("ordDetail");
    d.hidden = false;
    var items = (o.items || []).map(function (it) {
      return "<tr><td>" + esc(it.name) + (it.size ? " — " + esc(it.size) : "") + "</td><td>" + it.qty + "</td><td>" + money(it.price) + "</td><td>" + money(it.price * it.qty) + "</td></tr>";
    }).join("");
    var hist = (o.history || []).map(function (h) { return "<li>" + esc(stAr(h.status)) + "<small>" + fmtDate(h.at) + "</small></li>"; }).join("");
    d.innerHTML =
      "<h3>طلب <b dir=ltr>" + esc(o.order_no || o.id) + "</b></h3>" +
      '<div class="adm-kv"><span>الحالة</span><span class="adm-badge st-' + esc(o.status) + '">' + esc(stAr(o.status)) + "</span></div>" +
      '<div class="adm-kv"><span>التاريخ</span><b>' + fmtDate(o.created_at) + "</b></div>" +
      '<div class="adm-kv"><span>العميل</span><b>' + esc(o.customer_name || "—") + "</b></div>" +
      '<div class="adm-kv"><span>الموبايل</span><b dir=ltr>' + esc(o.phone || "—") + "</b></div>" +
      '<div class="adm-kv"><span>العنوان</span><b>' + esc([o.governorate, o.city, o.address].filter(Boolean).join(" — ")) + "</b></div>" +
      (o.note ? '<div class="adm-kv"><span>ملاحظات</span><b>' + esc(o.note) + "</b></div>" : "") +
      '<div class="adm-kv"><span>الدفع</span><b>' + esc(o.payment_method || "الدفع عند الاستلام") + "</b></div>" +
      '<table class="adm-items"><tr><th>المنتج</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th></tr>' + items +
      "<tr><td colspan=3><b>الإجمالي</b></td><td><b>" + money(o.total) + "</b></td></tr></table>" +
      (hist ? "<h3>سجل الحالة</h3><ul class='adm-timeline'>" + hist + "</ul>" : "") +
      '<div class="adm-actions"><select id="ordNewStatus">' +
      STATUS.map(function (s) { return "<option" + (s === o.status ? " selected" : "") + ">" + s + "</option>"; }).join("") +
      '</select><button class="adm-btn" id="ordSave">حفظ الحالة</button>' +
      '<button class="adm-btn ghost" id="ordPrint">اطبع الإيصال</button>' +
      (o.phone ? '<a class="adm-btn ghost" style="text-decoration:none;display:inline-flex;align-items:center" target="_blank" rel="noopener" href="https://wa.me/2' + encodeURIComponent(String(o.phone).replace(/\D/g, "").slice(1)) + ">راسل العميل واتساب</a>" : "") +
      '<button class="adm-btn ghost" id="ordClose">إغلاق</button></div>';
    d.scrollIntoView({ behavior: "smooth" });
    $("ordClose").onclick = function () { d.hidden = true; };
    $("ordPrint").onclick = function () { printOrder(o); };
    $("ordSave").onclick = function () {
      var ns = $("ordNewStatus").value;
      if (ns === o.status) { d.hidden = true; return; }
      var btn = $("ordSave"); btn.disabled = true; btn.innerHTML = '<span class="adm-spin"></span>';
      sb.rpc("set_order_status", { p_id: o.id, p_status: ns }).then(function (r) {
        btn.disabled = false; btn.textContent = "حفظ الحالة";
        if (r.error) { toast("معتمدش التغيير: " + (r.error.message || "")); return; }
        toast("اتحفظت الحالة: " + stAr(ns));
        d.hidden = true;
        loadOrders();
      });
    };
  }
  function printOrder(o) {
    var p = document.createElement("div"); p.id = "admPrint";
    var items = (o.items || []).map(function (it) {
      return "<tr><td>" + esc(it.name) + (it.size ? " — " + esc(it.size) : "") + "</td><td>" + it.qty + "</td><td>" + money(it.price * it.qty) + "</td></tr>";
    }).join("");
    p.innerHTML = '<div dir="rtl" style="font-family:sans-serif;max-width:520px;margin:auto">' +
      "<h2>ELPOP — إيصال طلب</h2><p>رقم الطلب: <b dir=ltr>" + esc(o.order_no || o.id) + "</b><br>التاريخ: " + fmtDate(o.created_at) +
      "<br>العميل: " + esc(o.customer_name || "") + " — <b dir=ltr>" + esc(o.phone || "") + "</b><br>العنوان: " +
      esc([o.governorate, o.city, o.address].filter(Boolean).join(" — ")) + "</p>" +
      '<table border="1" cellpadding="6" style="width:100%;border-collapse:collapse"><tr><th>المنتج</th><th>الكمية</th><th>السعر</th></tr>' + items + "</table>" +
      "<h3 style='text-align:left'>الإجمالي: " + money(o.total) + "</h3><p>طريقة الدفع: " + esc(o.payment_method || "الدفع عند الاستلام") + "</p></div>";
    document.body.appendChild(p);
    window.print();
    setTimeout(function () { p.remove(); }, 500);
  }
  $("ordCsv").onclick = function () {
    if (!ordersCache.length) { toast("مفيش طلبات للتصدير"); return; }
    var head = ["order_no", "date", "name", "phone", "gov", "city", "address", "items", "total", "payment", "status"];
    var rows = ordersCache.map(function (o) {
      return [o.order_no || o.id, o.created_at, o.customer_name, o.phone, o.governorate, o.city, o.address,
        (o.items || []).map(function (it) { return it.name + " x" + it.qty; }).join(" | "),
        o.total, o.payment_method, stAr(o.status)];
    });
    var csv = "﻿" + [head].concat(rows).map(function (r) {
      return r.map(function (c) { return '"' + String(c == null ? "" : c).replace(/"/g, '""') + '"'; }).join(",");
    }).join("\r\n");
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = "elpop-orders-" + new Date().toISOString().slice(0, 10) + ".csv";
    a.click();
    toast("اتحمل ملف الطلبات");
  };

  /* ---------- products ---------- */
  $("prodNew").onclick = function () { productForm(null); };
  $("prodPublish").onclick = publishSeed;

  function loadProducts() {
    $("prodList").innerHTML = '<div class="adm-empty"><span class="adm-spin"></span></div>';
    sb.from("store_products").select("id,data,price,stock,active,sort,updated_at").order("sort", { ascending: true })
      .then(function (r) {
        if (r.error) { $("prodList").innerHTML = '<div class="adm-empty">حصلت مشكلة في تحميل المنتجات.</div>'; return; }
        var list = r.data || [];
        if (!list.length) { $("prodList").innerHTML = '<div class="adm-empty">القاعدة فاضية — الموقع شغال بالكتالوج التجريبي. دوس "انشر كتالوج الموقع الحالي" عشان تبدأ تديره من هنا.</div>'; return; }
        $("prodList").innerHTML = list.map(function (p) {
          var name = (p.data && p.data.name) || p.id;
          return '<div class="adm-row" data-id="' + esc(p.id) + '"><div><b>' + esc(name) + "</b>" +
            "<div class='adm-muted'>" + esc((p.data && p.data.cat) || "") + " — مخزون: " + (p.stock == null ? "—" : p.stock) + (p.active ? "" : " — مخفي") + "</div></div>" +
            "<div style='text-align:left'><b>" + money(p.price) + "</b></div></div>";
        }).join("");
        Array.prototype.forEach.call($("prodList").querySelectorAll(".adm-row"), function (el) {
          el.onclick = function () { productForm(list.filter(function (p) { return p.id === el.getAttribute("data-id"); })[0]); };
        });
      });
  }
  function productForm(p) {
    var d = $("prodEdit");
    d.hidden = false;
    var data = (p && p.data) || {};
    d.innerHTML = "<h3>" + (p ? "تعديل منتج" : "منتج جديد") + "</h3>" +
      '<div class="adm-form">' +
      '<div class="full"><label>اسم المنتج</label><input id="pfName" value="' + esc(data.name || "") + '"></div>' +
      "<div><label>التصنيف</label><input id='pfCat' value='" + esc(data.cat || "") + "'></div>" +
      "<div><label>السعر (ج.م)</label><input id='pfPrice' type='number' min='0' step='1' value='" + (p ? p.price : "") + "'></div>" +
      "<div><label>المخزون (فاضي = بدون تتبع)</label><input id='pfStock' type='number' min='0' step='1' value='" + (p && p.stock != null ? p.stock : "") + "'></div>" +
      "<div><label>الترتيب</label><input id='pfSort' type='number' step='1' value='" + (p ? p.sort : 0) + "'></div>" +
      "<div class='full'><label>رابط الصورة</label><input id='pfImg' dir='ltr' value='" + esc(data.img || "") + "'></div>" +
      "<div class='full'><label>الوصف</label><textarea id='pfDesc' rows='2'>" + esc(data.desc || "") + "</textarea></div>" +
      "<div><label><input id='pfActive' type='checkbox'" + (!p || p.active ? " checked" : "") + "> ظاهر على الموقع</label></div>" +
      "</div>" +
      '<div class="adm-actions"><button class="adm-btn" id="pfSave">حفظ</button>' +
      (p ? '<button class="adm-btn danger" id="pfHide">' + (p.active ? "إخفاء من الموقع" : "إظهار") + "</button>" : "") +
      '<button class="adm-btn ghost" id="pfCancel">إلغاء</button></div>';
    d.scrollIntoView({ behavior: "smooth" });
    $("pfCancel").onclick = function () { d.hidden = true; };
    if (p) $("pfHide").onclick = function () {
      sb.from("store_products").update({ active: !p.active, updated_at: new Date().toISOString() }).eq("id", p.id).then(function (r) {
        if (r.error) { toast("معتمدش: " + r.error.message); return; }
        toast(p.active ? "اتخفى من الموقع" : "ظهر على الموقع"); d.hidden = true; loadProducts();
      });
    };
    $("pfSave").onclick = function () {
      var name = $("pfName").value.trim(), price = Number($("pfPrice").value);
      if (name.length < 2 || !(price >= 0)) { toast("اكتب اسم وسعر صحيح"); return; }
      var row = {
        data: { name: name, cat: $("pfCat").value.trim(), img: $("pfImg").value.trim(), desc: $("pfDesc").value.trim() },
        price: price,
        stock: $("pfStock").value === "" ? null : Number($("pfStock").value),
        sort: Number($("pfSort").value || 0),
        active: $("pfActive").checked,
        updated_at: new Date().toISOString()
      };
      var btn = $("pfSave"); btn.disabled = true;
      var q = p
        ? sb.from("store_products").update(row).eq("id", p.id)
        : sb.from("store_products").insert([Object.assign({ id: "p" + Date.now().toString(36) }, row)]);
      q.then(function (r) {
        btn.disabled = false;
        if (r.error) { toast("معتمدش الحفظ: " + r.error.message); return; }
        toast("اتحفظ المنتج"); d.hidden = true; loadProducts();
      });
    };
  }
  function publishSeed() {
    var seed = window.ELPOP_SEED || [];
    if (!seed.length) { toast("ملف الكتالوج مش متاح"); return; }
    if (!confirm("هيرفع " + seed.length + " منتج من كتالوج الموقع الحالي للقاعدة (بدون تكرار). متابعة؟")) return;
    var btn = $("prodPublish"); btn.disabled = true; btn.innerHTML = '<span class="adm-spin"></span>';
    var rows = seed.map(function (p, i) {
      return { id: String(p.id), data: { name: p.name, cat: p.cat, img: p.img, desc: p.desc || "" }, price: Number(p.price) || 0, stock: null, sort: i, active: true, updated_at: new Date().toISOString() };
    });
    sb.from("store_products").upsert(rows, { onConflict: "id" }).then(function (r) {
      btn.disabled = false; btn.textContent = "انشر كتالوج الموقع الحالي للقاعدة";
      if (r.error) { toast("معتمدش النشر: " + r.error.message); return; }
      toast("اتنشر الكتالوج — الموقع دلوقتي بيقرا من القاعدة");
      loadProducts();
    });
  }

  /* ---------- team (owner) ---------- */
  $("teamAdd").onclick = function () {
    var em = $("teamEmail").value.trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { toast("اكتب إيميل صحيح"); return; }
    sb.from("admins").upsert([{ email: em, role: "staff" }], { onConflict: "email" }).then(function (r) {
      if (r.error) { toast("معتمدش: " + r.error.message); return; }
      $("teamEmail").value = ""; toast("اتضاف للفريق"); loadTeam();
    });
  };
  function loadTeam() {
    sb.from("admins").select("email,role").order("email").then(function (r) {
      if (r.error || !r.data) { $("teamList").innerHTML = '<div class="adm-empty">مش متاح.</div>'; return; }
      $("teamList").innerHTML = r.data.map(function (a) {
        return '<div class="adm-row"><div><b dir=ltr>' + esc(a.email) + "</b></div>" +
          "<div><span class='adm-badge'>" + (a.role === "owner" ? "مالك" : "عضو") + "</span>" +
          (a.role !== "owner" ? ' <button class="adm-btn danger" style="width:auto;padding:6px 12px;font-size:12px" data-em="' + esc(a.email) + '">إزالة</button>' : "") + "</div></div>";
      }).join("");
      Array.prototype.forEach.call($("teamList").querySelectorAll("button[data-em]"), function (b) {
        b.onclick = function () {
          if (!confirm("شيل " + b.getAttribute("data-em") + " من الفريق؟")) return;
          sb.from("admins").delete().eq("email", b.getAttribute("data-em")).then(function (r) {
            if (r.error) { toast("معتمدش: " + r.error.message); return; }
            toast("اتشال من الفريق"); loadTeam();
          });
        };
      });
    });
  }

  checkSession();
})();
