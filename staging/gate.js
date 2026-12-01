/* ELPOP first-open welcome with Google sign-in. Needs a free OAuth Web Client ID (set below). */
(function () {
  "use strict";
  /* Put the Google OAuth Web Client ID between the quotes, e.g. "1234-abc.apps.googleusercontent.com" */
  var CLIENT_ID = "357084814108-mekn62cgsuo7tbrc2q43s2p6l4p1sahc.apps.googleusercontent.com";
  var preview = /[?&]gate=preview/.test(location.search);
  var ls = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }, del: function (k) { try { localStorage.removeItem(k); } catch (e) {} } };
  function user() { try { return JSON.parse(ls.get("elpop_user") || "null"); } catch (e) { return null; } }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function jwt(t) { var p = t.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"); return JSON.parse(decodeURIComponent(escape(atob(p + "===".slice((p.length + 3) % 4))))); }

  function badge() {
    var u = user(), old = document.getElementById("gusr"); if (old) old.remove();
    var host = document.querySelector("#about .wrap"); if (!host) return;
    var d = document.createElement("div"); d.id = "gusr"; d.className = "gusr";
    if (u) { d.innerHTML = (u.picture ? '<img alt="" referrerpolicy="no-referrer" src="' + esc(u.picture) + '">' : "") + '<span>مسجّل بحساب جوجل: ' + esc(u.name) + " (" + esc(u.email) + ')</span><button type="button" id="gout">تسجيل الخروج</button>'; }
    else if (CLIENT_ID) { d.innerHTML = '<span>داخل كزائر.</span><button type="button" id="gin" style="color:#c8ff3d">سجّل بجوجل</button>'; }
    else return;
    host.insertBefore(d, host.firstChild);
    var o = document.getElementById("gout"); if (o) o.onclick = function () { ls.del("elpop_user"); ls.del("elpop_gate"); if (window.google && google.accounts) try { google.accounts.id.disableAutoSelect(); } catch (e) {} badge(); };
    var i = document.getElementById("gin"); if (i) i.onclick = function () { ls.del("elpop_gate"); show(); };
  }

  function close(box) { box.classList.add("out"); document.body.style.overflow = ""; setTimeout(function () { box.remove(); }, 400); badge(); }

  function show() {
    if (document.getElementById("gate")) return;
    var box = document.createElement("div"); box.id = "gate"; box.className = "gate"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "أهلاً في ELPOP");
    box.innerHTML = '<div class="card"><div class="lg">EL<span>POP</span></div><h2>أهلاً بيك في ELPOP</h2><p>سجّل بحساب جوجل عشان نعرفك ونجهّز طلباتك أسرع. التسجيل مجاني ومش بياخد غير اسمك وإيميلك.</p>' +
      (CLIENT_ID ? '<div class="gbtn" id="gbtn"></div>' : '<div class="pv">معاينة: زرار جوجل بيظهر هنا بعد ما نضيف الـ Client ID. دلوقتي مفيش تسجيل حقيقي.</div>') +
      '<button class="guest" id="gguest" type="button">كمّل كزائر</button><div class="fine">بنستخدم اسمك وإيميلك من جوجل لتجهيز الطلب بس. مبنشاركهمش مع حد. تقدر تخرج في أي وقت من صفحة «المزيد».</div></div>';
    document.body.appendChild(box); document.body.style.overflow = "hidden";
    document.getElementById("gguest").onclick = function () { ls.set("elpop_gate", "guest"); close(box); };
    if (!CLIENT_ID) return;
    var s = document.createElement("script"); s.src = "https://accounts.google.com/gsi/client"; s.async = true; s.defer = true;
    s.onload = function () {
      try {
        google.accounts.id.initialize({ client_id: CLIENT_ID, callback: function (r) {
          try { var p = jwt(r.credential); ls.set("elpop_user", JSON.stringify({ name: p.name || "", email: p.email || "", picture: p.picture || "" })); ls.set("elpop_gate", "google"); close(box); } catch (e) {}
        } });
        google.accounts.id.renderButton(document.getElementById("gbtn"), { theme: "filled_black", size: "large", shape: "pill", text: "continue_with", locale: "ar", width: 300 });
      } catch (e) {}
    };
    document.head.appendChild(s);
  }

  function start() {
    if (!CLIENT_ID && !preview) return;
    if (ls.get("elpop_gate") && !preview) { badge(); return; }
    show();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
