/* ELPOP storefront — plain JS, no dependencies. */
(function () {
  "use strict";
  var LS = { products: "elpop_products_v1", cart: "elpop_cart_v1", fav: "elpop_fav_v1", orders: "elpop_orders_v1", settings: "elpop_settings_v1", last: "elpop_last_customer_v1" };
  var DEFAULT_SETTINGS = { whatsapp: "201111465578", email: "hello@elpop.store" };
  var GOVERNORATES = ["القاهرة","الجيزة","الإسكندرية","الدقهلية","الشرقية","المنوفية","القليوبية","البحيرة","الغربية","بورسعيد","دمياط","الإسماعيلية","السويس","كفر الشيخ","الفيوم","بني سويف","المنيا","أسيوط","سوهاج","قنا","الأقصر","أسوان","البحر الأحمر","الوادي الجديد","مطروح","شمال سيناء","جنوب سيناء"];

  function read(k, f) { try { var r = localStorage.getItem(k); return r ? JSON.parse(r) : f; } catch (e) { return f; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function money(n) { return Number(n || 0).toLocaleString("en-US") + " ج.م"; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]; }); }

  var settings = Object.assign({}, DEFAULT_SETTINGS, read(LS.settings, {}));
  var products = read(LS.products, null) || (window.ELPOP_SEED || []).slice();
  var cart = read(LS.cart, []);
  var favs = read(LS.fav, []);
  var favOnly = false;

  function byId(id) { return products.filter(function (p) { return String(p.id) === String(id); })[0]; }

  var toastTimer;
  window.showToast = function (m) {
    var t = document.getElementById("toast");
    if (!t) return;
    t.textContent = m; t.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove("show"); }, 2200);
  };

  /* ---------- products ---------- */
  window.renderProducts = function () {
    var box = document.getElementById("products");
    if (!box) return;
    var q = (document.getElementById("search").value || "").trim();
    var cat = document.getElementById("categoryFilter").value;
    var sort = document.getElementById("sortFilter").value;
    var list = products.filter(function (p) {
      return (!q || (p.name + " " + p.cat).indexOf(q) > -1) && (!cat || p.cat === cat) && (!favOnly || favs.indexOf(String(p.id)) > -1);
    });
    if (sort === "low") list.sort(function (a, b) { return a.price - b.price; });
    if (sort === "high") list.sort(function (a, b) { return b.price - a.price; });
    if (!list.length) { box.innerHTML = '<div class="empty" style="grid-column:1/-1">مفيش منتجات مطابقة. جرب كلمة تانية أو غيّر التصنيف.</div>'; return; }
    box.innerHTML = list.map(function (p) {
      var isFav = favs.indexOf(String(p.id)) > -1;
      return '<article class="product">' +
        '<div class="photo"><img src="' + esc(p.img) + '" alt="' + esc(p.name) + '" loading="lazy">' +
          '<button class="wish ' + (isFav ? "active" : "") + '" onclick="toggleFav(\'' + p.id + '\')" aria-label="المفضلة">' +
            '<svg viewBox="0 0 24 24" width="17" height="17" fill="' + (isFav ? "currentColor" : "none") + '" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7-4.4-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.6-7 9-7 9z"/></svg>' +
          '</button>' +
          '<button class="quick" onclick="openView(\'' + p.id + '\')">نظرة سريعة</button></div>' +
        '<div class="product-info"><h3>' + esc(p.name) + '</h3>' +
          '<div class="product-meta"><span class="price">' + money(p.price) + '</span><span class="catpill">' + esc(p.cat) + '</span></div>' +
          (p.stock === 0 ? '<button class="add" disabled style="opacity:.45;cursor:not-allowed">نفدت الكمية</button></div>' : '<button class="add" onclick="addToCart(\'' + p.id + '\')">أضف للسلة</button></div>') +
        '</article>';
    }).join("");
  };

  window.setCategory = function (c) { document.getElementById("categoryFilter").value = c || ""; favOnly = false; renderProducts(); };
  window.resetFilters = function () { document.getElementById("search").value = ""; document.getElementById("categoryFilter").value = ""; document.getElementById("sortFilter").value = "featured"; favOnly = false; renderProducts(); };
  window.showFavorites = function () { favOnly = !favOnly; document.getElementById("shop").scrollIntoView({ behavior: "smooth" }); renderProducts(); showToast(favOnly ? "بتعرض المفضلة بس" : "رجعت لكل المنتجات"); };
  window.toggleFav = function (id) { var i = favs.indexOf(String(id)); if (i > -1) favs.splice(i, 1); else favs.push(String(id)); write(LS.fav, favs); renderProducts(); if (favCb) favCb(favs.slice()); };

  /* ---------- drawers ---------- */
  window.openCart = function () { paintCart(); document.getElementById("overlay").classList.add("open"); document.getElementById("cartDrawer").classList.add("open"); document.body.style.overflow = "hidden"; };
  window.toggleMenu = function () { document.getElementById("overlay").classList.add("open"); document.getElementById("menuDrawer").classList.add("open"); document.body.style.overflow = "hidden"; };
  window.closeDrawers = function () {
    ["cartDrawer", "menuDrawer"].forEach(function (id) { var d = document.getElementById(id); if (d) d.classList.remove("open"); });
    document.getElementById("overlay").classList.remove("open");
    document.body.style.overflow = "";
  };

  /* ---------- quick view ---------- */
  window.openView = function (id) {
    var p = byId(id); if (!p) return;
    document.getElementById("viewBody").innerHTML =
      '<div class="view"><div class="viewImg"><img src="' + esc(p.img) + '" alt="' + esc(p.name) + '"></div>' +
      '<div class="viewInfo"><span class="catpill">' + esc(p.cat) + '</span><h3>' + esc(p.name) + '</h3><div class="viewPrice">' + money(p.price) + '</div>' +
      '<p>' + esc(p.desc || "منتج من تشكيلة ELPOP. السعر النهائي والتوفر بنأكدهم على واتساب قبل الشحن.") + '</p>' +
      '<button class="btn btn-primary" style="width:100%" onclick="addToCart(\'' + p.id + '\');closeView()">أضف للسلة</button>' +
      '<button class="btn btn-glass" style="width:100%;margin-top:8px" onclick="waProduct(\'' + p.id + '\')">اسأل عنه على واتساب</button></div></div>';
    document.getElementById("viewModal").classList.add("open");
    document.body.style.overflow = "hidden";
  };
  window.closeView = function () { document.getElementById("viewModal").classList.remove("open"); document.body.style.overflow = ""; };

  /* ---------- cart ---------- */
  function cartTotal() { return cart.reduce(function (s, l) { var p = byId(l.id); return s + (p ? p.price * l.qty : 0); }, 0); }
  function paintCount() { var n = cart.reduce(function (s, l) { return s + l.qty; }, 0); var c = document.getElementById("cartCount"); if (c) c.textContent = n; }
  function paintCart() {
    var box = document.getElementById("cartItems");
    if (!box) return;
    if (!cart.length) box.innerHTML = '<div class="empty">السلة فاضية — اختار حاجة تعجبك.</div>';
    else box.innerHTML = cart.map(function (l) {
      var p = byId(l.id); if (!p) return "";
      return '<div class="cart-item"><img src="' + esc(p.img) + '" alt=""><div><h4>' + esc(p.name) + '</h4><small>' + money(p.price) + '</small>' +
        '<div class="qty"><button onclick="changeQty(\'' + l.id + '\',-1)">−</button><b>' + l.qty + '</b><button onclick="changeQty(\'' + l.id + '\',1)">+</button></div></div>' +
        '<button class="remove" onclick="changeQty(\'' + l.id + '\',-' + l.qty + ')">حذف</button></div>';
    }).join("");
    document.getElementById("cartTotal").textContent = money(cartTotal());
    var t = document.getElementById("coTotal"); if (t) t.textContent = money(cartTotal());
  }
  window.addToCart = function (id) {
    var p = byId(id); if (!p) return;
    if (p.stock === 0) { showToast("نفدت الكمية حاليًا"); return; }
    var line = cart.filter(function (l) { return String(l.id) === String(id); })[0];
    if (line) line.qty += 1; else cart.push({ id: String(id), qty: 1 });
    write(LS.cart, cart); paintCount(); paintCart(); showToast("تمت الإضافة: " + p.name);
  };
  window.changeQty = function (id, d) {
    cart = cart.map(function (l) { if (String(l.id) === String(id)) l.qty = Math.max(0, l.qty + d); return l; }).filter(function (l) { return l.qty > 0; });
    write(LS.cart, cart); paintCount(); paintCart();
  };

  /* ---------- checkout ---------- */
  window.startCheckout = function () {
    if (!cart.length) { showToast("السلة فاضية"); return; }
    closeDrawers();
    var gov = document.getElementById("coGov");
    if (gov && !gov.options.length) gov.innerHTML = '<option value="">اختار المحافظة</option>' + GOVERNORATES.map(function (g) { return "<option>" + g + "</option>"; }).join("");
    var last = read(LS.last, null);
    if (last) { coName.value = last.name || ""; coPhone.value = last.phone || ""; coGov.value = last.gov || ""; coCity.value = last.city || ""; coAddr.value = last.addr || ""; }
    paintCart();
    document.getElementById("checkoutModal").classList.add("open");
    document.body.style.overflow = "hidden";
  };
  window.closeCheckout = function () { document.getElementById("checkoutModal").classList.remove("open"); document.body.style.overflow = ""; };
  window.closeDone = function () { document.getElementById("doneModal").classList.remove("open"); document.body.style.overflow = ""; };

  function waUrl(text) { return "https://wa.me/" + settings.whatsapp + "?text=" + encodeURIComponent(text); }
  window.waGeneral = function () { window.open(waUrl("مرحبًا ELPOP 👋 عايز أستفسر عن منتجاتكم."), "_blank"); };
  window.waProduct = function (id) { var p = byId(id); if (!p) return; window.open(waUrl("مرحبًا ELPOP 👋 عايز أعرف تفاصيل: " + p.name + " (" + money(p.price) + ")"), "_blank"); };

  document.getElementById("checkoutForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var name = coName.value.trim(), phone = coPhone.value.trim(), gov = coGov.value, city = coCity.value.trim(), addr = coAddr.value.trim(), note = coNote.value.trim();
    var miss = [];
    if (name.length < 3) miss.push("الاسم");
    if (!/^01[0-9]{9}$/.test(phone.replace(/\s/g, ""))) miss.push("رقم موبايل صحيح (01XXXXXXXXX)");
    if (!gov) miss.push("المحافظة");
    if (city.length < 2) miss.push("المدينة/المنطقة");
    if (addr.length < 8) miss.push("العنوان بالتفصيل");
    var err = document.getElementById("coErr");
    if (miss.length) { err.textContent = "محتاجين: " + miss.join("، "); err.style.display = "block"; return; }
    err.style.display = "none";
    var payment = (document.querySelector('input[name="pay"]:checked') || {}).value || "الدفع عند الاستلام";
    var order = {
      id: "E" + Date.now().toString().slice(-8), date: new Date().toISOString(),
      items: cart.map(function (l) { var p = byId(l.id) || { name: "منتج", price: 0 }; return { id: l.id, name: p.name, price: p.price, qty: l.qty }; }),
      total: cartTotal(), payment: payment,
      customer: { name: name, phone: phone, gov: gov, city: city, addr: addr, note: note }, status: "جديد"
    };
    var submitBtn = e.target.querySelector('button[type="submit"]');
    if (submitBtn) { submitBtn.disabled = true; submitBtn.setAttribute("data-label", submitBtn.textContent); submitBtn.textContent = "جاري تسجيل الطلب..."; }
    function resetBtn() { if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = submitBtn.getAttribute("data-label"); } }
    function finishOrder() {
      var orders = read(LS.orders, []); orders.unshift(order); write(LS.orders, orders);
      write(LS.last, { name: name, phone: phone, gov: gov, city: city, addr: addr });
      var lines = ["طلب جديد من ELPOP — رقم " + order.id, ""];
      order.items.forEach(function (it) { lines.push("• " + it.name + " × " + it.qty + " = " + money(it.price * it.qty)); });
      lines.push("", "الإجمالي: " + money(order.total), "طريقة الدفع: " + payment, "");
      lines.push("الاسم: " + name, "الموبايل: " + phone, "المحافظة: " + gov + " — " + city, "العنوان: " + addr);
      if (note) lines.push("ملاحظات: " + note);
      var text = lines.join("\n");
      document.getElementById("doneId").textContent = order.id;
      document.getElementById("doneSummary").innerHTML =
        '<div class="sumline"><span>الحالة</span><b>' + (order.db ? "مسجل في النظام" : "مسجل — هيتأكد على واتساب") + '</b></div>' +
        '<div class="sumline"><span>الإجمالي</span><b>' + money(order.total) + '</b></div>' +
        '<div class="sumline"><span>الدفع</span><b>' + esc(payment) + '</b></div>' +
        '<div class="sumline"><span>التوصيل</span><b>' + esc(gov + " — " + city) + '</b></div>';
      document.getElementById("doneWa").href = waUrl(text);
      cart = []; write(LS.cart, cart); paintCount(); paintCart(); renderProducts();
      closeCheckout();
      document.getElementById("doneModal").classList.add("open");
      setTimeout(function () { window.open(waUrl(text), "_blank"); }, 400);
      resetBtn();
    }
    if (window.ELPOP_BACKEND && window.ELPOP_BACKEND.placeOrder) {
      window.ELPOP_BACKEND.placeOrder({ name: name, phone: phone, gov: gov, city: city, addr: addr, note: note, payment: payment, items: order.items }).then(function (res) {
        if (res && res.ok) { order.id = res.order_no; order.db = true; order.total = res.total; finishOrder(); }
        else if (res && res.error && res.error.indexOf("out_of_stock:") === 0) {
          err.textContent = "نفدت الكمية من: " + res.error.slice(13) + ". عدّل السلة وحاول تاني.";
          err.style.display = "block";
          resetBtn();
        } else { order.db = false; finishOrder(); }
      });
    } else finishOrder();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { closeDrawers(); closeView(); closeCheckout(); closeDone(); }
  });

  var favCb = null;
  window.__elpop = {
    byId: byId,
    getFavs: function () { return favs.slice(); },
    setFavs: function (f) { favs = f.map(String); write(LS.fav, favs); renderProducts(); },
    onFavChange: function (cb) { favCb = cb; },
    setProducts: function (list) { products = list; write(LS.products, list); renderProducts(); paintCart(); },
    getProducts: function () { return products.slice(); }
  };

  function boot() {
    paintCount(); paintCart(); renderProducts();
    var wf = document.getElementById("waFoot"); if (wf) wf.href = waUrl("مرحبًا ELPOP 👋");
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
