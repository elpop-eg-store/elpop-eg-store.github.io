/* ELPOP try-on v15 (AI tab, 2026-12-06): photorealistic AI try-on via Leffa (MIT license, commercial use OK) on a free Hugging Face ZeroGPU space.
   IDM-VTON was dropped: its CC BY-NC-SA license does not allow commercial use.
   Leffa is the ONLY external destination for the customer's photo, and nothing is uploaded before the consent box is ticked and the button pressed.
   The photo is sent at most once per press: one upload + one queue join to Leffa. No mirror spaces, no retries elsewhere.
   If Leffa is busy or the free ZeroGPU quota is out, the tab switches to the on-device quick preview and NOTHING is uploaded. */
(function () {
  "use strict";
  var SPACE = { base: "https://franciszzj-leffa.hf.space", kind: "leffa" };
  var cur = { src: "", name: "" };
  function T(s) { try { if (window.__i18n && window.__i18n.applied && window.__i18n.applied()) return window.__i18n.tr(s); } catch (e) {} return s; }
  function el(tag, cls, txt) { var d = document.createElement(tag); if (cls) d.className = cls; if (txt != null) d.textContent = txt; return d; }

  /* track the current garment whenever the fitting room opens */
  var origOpen = window.openTryon;
  if (typeof origOpen === "function" && !origOpen.__to2) {
    var wrapped = function (src, name) { cur.src = src; cur.name = name || ""; return origOpen.apply(this, arguments); };
    wrapped.__to2 = 1; wrapped.__nav2 = origOpen.__nav2; /* keep nav2 from re-wrapping wrongly */
    window.openTryon = wrapped;
  }

  function garType(name) {
    var lower = /بنطلون|بنطال|بنطلونات/.test(name || "");
    var dress = /فستان/.test(name || "");
    return lower ? "lower_body" : (dress ? "dresses" : "upper_body");
  }

  function upload(space, blob, fname) {
    var fd = new FormData();
    fd.append("files", blob, fname);
    return fetch(space.base + "/gradio_api/upload", { method: "POST", body: fd }).then(function (r) {
      if (!r.ok) throw new Error("upload " + r.status);
      return r.json();
    }).then(function (a) { return a && a[0]; });
  }
  function fileData(space, path, fname) {
    return { path: path, url: space.base + "/file=" + path, orig_name: fname, size: null, mime_type: "image/jpeg", meta: { _type: "gradio.FileData" } };
  }
  function dataUrlToBlob(u) {
    return fetch(u).then(function (r) { return r.blob(); });
  }

  function payload(space, pPath, gPath) {
    return { data: [fileData(space, pPath, "person.jpg"), fileData(space, gPath, "garment.jpg"), false, 30, 2.5, 42, "viton_hd", garType(cur.name), false], fn_index: 2 };
  }
  function quotaErr(t) { return /quota|ZeroGPU|exceeded|rate/i.test(t || ""); }

  function runOnSpace(space, st, personBlob) {
    var sh = "elpop" + Date.now() + "" + Math.floor(Math.random() * 1e4);
    st.set(T("رفع الصور..."));
    return Promise.all([upload(space, personBlob, "person.jpg"), dataUrlToBlob(cur.src).then(function (b) { return upload(space, b, "garment.jpg"); })]).then(function (paths) {
      if (!paths[0] || !paths[1]) throw new Error("upload failed");
      st.set(T("في الطابور..."));
      var body = payload(space, paths[0], paths[1]);
      body.session_hash = sh;
      return fetch(space.base + "/gradio_api/queue/join", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).then(function (r) {
        if (!r.ok) throw new Error("join " + r.status);
        return r.json();
      }).then(function () {
        return new Promise(function (resolve, reject) {
          fetch(space.base + "/gradio_api/queue/data?session_hash=" + sh).then(function (r) {
            if (!r.ok || !r.body) { reject(new Error("stream " + r.status)); return; }
            var reader = r.body.getReader(), dec = new TextDecoder(), buf = "", done = false;
            function fail(m) { if (!done) { done = true; reject(new Error(m)); } }
            function ok(u) { if (!done) { done = true; resolve(u); } }
            (function pump() {
              reader.read().then(function (res) {
                if (res.done) { fail("انقطع الاتصال قبل ما النتيجة توصل"); return; }
                buf += dec.decode(res.value, { stream: true });
                var parts = buf.split("\n\n"); buf = parts.pop();
                parts.forEach(function (blk) {
                  var line = blk.split("\n").filter(function (l) { return l.indexOf("data:") === 0; })[0];
                  if (!line) return;
                  var msg; try { msg = JSON.parse(line.slice(5)); } catch (e) { return; }
                  if (msg.msg === "estimation" && msg.rank_eta) st.set(T("في الطابور...") + " ~" + Math.ceil(msg.rank_eta) + " " + T("ثانية"));
                  else if (msg.msg === "process_starts") st.set(T("القطعة بتتركب على صورتك..."));
                  else if (msg.msg === "process_completed") {
                    var out = msg.output || {};
                    if (out.error) { fail(String(out.error)); return; }
                    var d = out.data;
                    if (d && d[0] && d[0].url) ok(d[0].url);
                    else if (d && d[0] && d[0].path) ok(space.base + "/file=" + d[0].path);
                    else fail("الخدمة مشغولة دلوقتي");
                  } else if (msg.msg === "process_error") fail("حصل خطأ في الخدمة");
                  else if (msg.msg === "close_stream") fail("الخدمة قفلت قبل النتيجة");
                });
                pump();
              }).catch(function () { fail("مشكلة في الاتصال بالخدمة"); });
            })();
          }).catch(function () { fail("مشكلة في الاتصال بالخدمة"); });
        });
      });
    });
  }

  /* flatten transparent/cutout photos onto white and cap the size, so the model never sees alpha or a black backdrop */
  function flatten(blob) {
    return new Promise(function (resolve) {
      var url = URL.createObjectURL(blob), im = new Image();
      im.onload = function () {
        try {
          var w = im.naturalWidth, h = im.naturalHeight, k = Math.min(1, 1024 / Math.max(w, h));
          var cw = Math.max(2, Math.round(w * k)), ch = Math.max(2, Math.round(h * k));
          var c = document.createElement("canvas"); c.width = cw; c.height = ch;
          var x = c.getContext("2d");
          x.fillStyle = "#ffffff"; x.fillRect(0, 0, cw, ch);
          x.drawImage(im, 0, 0, cw, ch);
          URL.revokeObjectURL(url);
          c.toBlob(function (b) { resolve(b || blob); }, "image/jpeg", 0.92);
        } catch (e) { URL.revokeObjectURL(url); resolve(blob); }
      };
      im.onerror = function () { URL.revokeObjectURL(url); resolve(blob); };
      im.src = url;
    });
  }

  /* one destination, one attempt: flatten, upload to Leffa, done. Never a second space. */
  function runAI(st, rawBlob) {
    return flatten(rawBlob).then(function (personBlob) {
      return runOnSpace(SPACE, st, personBlob).catch(function (e) {
        var msg = (e && e.message) || "";
        if (quotaErr(msg) || /مشغول|busy|queue/i.test(msg)) {
          var q = new Error(msg); q.onDeviceFallback = true; throw q;
        }
        throw e;
      });
    });
  }

  function buildPanel(modal) {
    if (modal.querySelector(".to-ai")) return;
    var stage = modal.querySelector(".to-stage");
    if (!stage) return;
    var tabs = el("div", "to-tabs");
    var bCam = el("button", "on", T("معاينة سريعة"));
    var bAI = el("button", "", T("صورة واقعية AI"));
    bCam.type = "button"; bAI.type = "button";
    tabs.appendChild(bCam); tabs.appendChild(bAI);
    var panel = el("div", "to-ai");
    panel.hidden = true;
    panel.innerHTML =
      '<p class="to-ai-t">' + T("صورة واقعية بالذكاء الاصطناعي") + '</p>' +
      '<label class="to-ai-pick"><input type="file" accept="image/*" hidden><span>' + T("اختار صورتك أو صوّر نفسك") + '</span></label>' +
      '<img class="to-ai-prev" alt="" hidden>' +
      '<label class="to-ai-consent"><input type="checkbox"><span>' + T("موافق إن صورتي تتبعت مرة واحدة بس لخدمة ذكاء اصطناعي خارجية مجانية (Hugging Face - Leffa) عشان القطعة تتركب عليها. مش بنبعتها لأي خدمة تانية. لو الخدمة ردت إنها مشغولة، هنعرضلك المعاينة السريعة على جهازك، وصورتك مش هتتبعت تاني ولا لأي مكان تاني. إحنا مش بنحفظ الصورة في موقعنا، لكن الخدمة الخارجية ليها سياستها الخاصة.") + '</span></label>' +
      '<button type="button" class="to-ai-go" disabled>' + T("اعمل التركيب الواقعي") + '</button>' +
      '<div class="to-ai-st" hidden></div>' +
      '<div class="to-ai-res" hidden><img alt=""><a class="to-ai-dl" target="_blank" rel="noopener">' + T("افتح الصورة بحجمها الكامل") + '</a></div>' +
      '<div class="to-ai-err" hidden></div>';
    stage.parentNode.insertBefore(tabs, stage);
    stage.parentNode.insertBefore(panel, stage.nextSibling);

    var file = panel.querySelector('input[type=file]');
    var consent = panel.querySelector('.to-ai-consent input');
    var go = panel.querySelector('.to-ai-go');
    var prev = panel.querySelector('.to-ai-prev');
    var stBox = panel.querySelector('.to-ai-st');
    var resBox = panel.querySelector('.to-ai-res');
    var errBox = panel.querySelector('.to-ai-err');
    var person = null;
    /* shown above the stage when we drop to the on-device preview; inline styles so no css file has to change */
    var fb = el("div", "to-ai-fb");
    fb.style.cssText = "margin:10px 14px 0;padding:10px 12px;border-radius:12px;background:#1b2418;border:1px solid #3d4d3d;color:#dbeecb;font-size:12.5px;line-height:1.7;text-align:right";
    fb.style.display = "none";
    stage.parentNode.insertBefore(fb, stage);
    function goQuick(msg) {
      fb.textContent = msg;
      fb.style.display = "";
      bAI.classList.remove("on"); bCam.classList.add("on");
      panel.hidden = true; stage.hidden = false;
      var pk = modal.querySelector(".to-pick"); if (pk) pk.hidden = false;
    }
    function gate() { go.disabled = !(person && consent.checked); }
    file.addEventListener("change", function () {
      person = file.files && file.files[0] ? file.files[0] : null;
      if (person) { prev.src = URL.createObjectURL(person); prev.hidden = false; } else { prev.hidden = true; }
      gate();
    });
    consent.addEventListener("change", gate);
    var st = {
      set: function (m) { stBox.hidden = false; errBox.hidden = true; stBox.textContent = m; },
      note: function (m) { stBox.hidden = false; stBox.textContent = m; }
    };
    go.addEventListener("click", function () {
      if (!person || !consent.checked) return; /* hard gate: nothing leaves the device without consent */
      var garEl = document.querySelector(".to-back.open .to-gar");
      if (garEl && garEl.src && garEl.src.indexOf("data:") === 0) cur.src = garEl.src;
      var nameEl = document.querySelector(".to-back.open .to-name");
      if (nameEl && nameEl.textContent) cur.name = nameEl.textContent;
      resBox.hidden = true; errBox.hidden = true; go.disabled = true;
      runAI(st, person).then(function (url) {
        stBox.hidden = true;
        resBox.hidden = false;
        resBox.querySelector("img").src = url;
        resBox.querySelector("a").href = url;
      }).catch(function (e) {
        stBox.hidden = true;
        if (e && e.onDeviceFallback) {
          /* busy or free quota out: switch to the on-device preview, upload nothing else */
          resBox.hidden = true; errBox.hidden = true;
          goQuick(T("الخدمة المجانية مشغولة دلوقتي، فتحنالك المعاينة السريعة على جهازك. صورتك ما اتبعتتش لأي مكان تاني."));
          return;
        }
        errBox.hidden = false;
        errBox.textContent = T("حصلت مشكلة في الخدمة المجانية") + (e && e.message ? " (" + e.message + "). " : ". ") + T("جرب تاني بعد شوية، أو استخدم المعاينة السريعة.");
      }).finally(function () { go.disabled = !(person && consent.checked); });
    });
    var pick = modal.querySelector(".to-pick");
    bCam.addEventListener("click", function () { bCam.classList.add("on"); bAI.classList.remove("on"); panel.hidden = true; stage.hidden = false; if (pick) pick.hidden = false; });
    bAI.addEventListener("click", function () { bAI.classList.add("on"); bCam.classList.remove("on"); stage.hidden = true; panel.hidden = false; if (pick) pick.hidden = true; });
  }

  /* inject the panel whenever the fitting room modal appears */
  var obs = new MutationObserver(function () {
    var m = document.querySelector(".to-back.open .to-modal");
    if (m) buildPanel(m);
  });
  function boot() { obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
