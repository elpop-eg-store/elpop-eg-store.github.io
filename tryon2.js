/* ELPOP try-on v2: photorealistic AI try-on via a free hosted model (IDM-VTON on Hugging Face).
   The customer's photo is sent to that third-party space only after explicit consent. Camera overlay stays as fallback. */
(function () {
  "use strict";
  var SPACE = "https://yisol-idm-vton.hf.space";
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

  function garDesc(name) { return /بنطلون|بنطال/.test(name || "") ? "pants" : "shirt"; }

  function upload(blob, fname) {
    var fd = new FormData();
    fd.append("files", blob, fname);
    return fetch(SPACE + "/upload", { method: "POST", body: fd }).then(function (r) {
      if (!r.ok) throw new Error("upload " + r.status);
      return r.json();
    }).then(function (a) { return a && a[0]; });
  }
  function fileData(path, fname) {
    return { path: path, url: SPACE + "/file=" + path, orig_name: fname, size: null, mime_type: "image/jpeg", meta: { _type: "gradio.FileData" } };
  }
  function dataUrlToBlob(u) {
    return fetch(u).then(function (r) { return r.blob(); });
  }

  function runAI(st, personBlob) {
    var sh = "elpop" + Date.now() + "" + Math.floor(Math.random() * 1e4);
    st.set("رفع الصور...", 0);
    return Promise.all([upload(personBlob, "person.jpg"), dataUrlToBlob(cur.src).then(function (b) { return upload(b, "garment.jpg"); })]).then(function (paths) {
      if (!paths[0] || !paths[1]) throw new Error("upload failed");
      st.set("في الطابور...", 0);
      var body = {
        data: [
          { background: fileData(paths[0], "person.jpg"), layers: [], composite: null, id: null },
          fileData(paths[1], "garment.jpg"),
          garDesc(cur.name), true, false, 30, 42
        ],
        fn_index: 2, session_hash: sh
      };
      return fetch(SPACE + "/queue/join", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).then(function (r) {
        if (!r.ok) throw new Error("join " + r.status);
        return r.json();
      }).then(function () {
        return new Promise(function (resolve, reject) {
          fetch(SPACE + "/queue/data?session_hash=" + sh).then(function (r) {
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
                  if (msg.msg === "estimation" && msg.rank_eta) st.set("في الطابور... متوقع حوالي " + Math.ceil(msg.rank_eta) + " ثانية", 0);
                  else if (msg.msg === "process_starts") st.set("القطعة بتتركب على صورتك...", 1);
                  else if (msg.msg === "log" && msg.log) st.note(msg.log);
                  else if (msg.msg === "process_completed") {
                    var d = msg.output && msg.output.data;
                    if (d && d[0] && d[0].url) ok(d[0].url);
                    else fail((d && typeof d[2] === "string" && d[2]) || "الخدمة مشغولة دلوقتي");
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

  function buildPanel(modal) {
    if (modal.querySelector(".to-ai")) return;
    var stage = modal.querySelector(".to-stage");
    if (!stage) return;
    var tabs = el("div", "to-tabs");
    var bCam = el("button", "on", T("كاميرا لايف"));
    var bAI = el("button", "", T("صورة واقعية AI"));
    bCam.type = "button"; bAI.type = "button";
    tabs.appendChild(bCam); tabs.appendChild(bAI);
    var panel = el("div", "to-ai");
    panel.hidden = true;
    panel.innerHTML =
      '<p class="to-ai-t">' + T("صورة واقعية بالذكاء الاصطناعي") + '</p>' +
      '<label class="to-ai-pick"><input type="file" accept="image/*" capture="user" hidden><span>' + T("اختار صورتك أو صوّر نفسك") + '</span></label>' +
      '<img class="to-ai-prev" alt="" hidden>' +
      '<label class="to-ai-consent"><input type="checkbox"><span>' + T("موافق إن صورتي تتبعت مرة واحدة لخدمة ذكاء اصطناعي خارجية مجانية (Hugging Face) عشان القطعة تتركب عليها. الصورة بتتستخدم للتركيب بس.") + '</span></label>' +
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
      if (!person) return;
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
        errBox.hidden = false;
        errBox.textContent = T("الخدمة المجانية مش قادرة دلوقتي") + (e && e.message ? " (" + e.message + "). " : ". ") + T("جرب تاني بعد شوية، أو استخدم وضع الكاميرا الليف.");
      }).finally(function () { go.disabled = !(person && consent.checked); });
    });
    bCam.addEventListener("click", function () { bCam.classList.add("on"); bAI.classList.remove("on"); panel.hidden = true; stage.hidden = false; });
    bAI.addEventListener("click", function () { bAI.classList.add("on"); bCam.classList.remove("on"); stage.hidden = true; panel.hidden = false; });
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
