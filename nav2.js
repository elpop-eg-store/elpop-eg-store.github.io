/* nav2.js — زرار الرجوع: المودال والأدراج بتسجل في الـ history، والرجوع يقفلها بالترتيب */
(function () {
  "use strict";
  var stack = []; /* LIFO: 'qv' | 'tryon' | 'menu' */
  function push(tok) {
    stack.push(tok);
    try { history.pushState({ elpopNav: tok }, ""); } catch (e) {}
  }
  function closeTok(tok) {
    try {
      if (tok === "qv" && window.closeView) window.closeView();
      else if (tok === "tryon" && window.closeTryon) window.closeTryon();
      else if (tok === "menu" && window.closeDrawers) window.closeDrawers();
    } catch (e) {}
  }
  window.addEventListener("popstate", function () {
    if (stack.length) closeTok(stack.pop());
  });
  function wrap(name, tok, openSel) {
    var orig = window[name];
    if (typeof orig !== "function" || orig.__nav2) return;
    var f = function () {
      var r = orig.apply(this, arguments);
      if (document.querySelector(openSel)) push(tok);
      return r;
    };
    f.__nav2 = 1;
    if (orig.__fx) f.__fx = 1;
    window[name] = f;
  }
  function init() {
    wrap("openView", "qv", "#viewModal.open");
    wrap("openTryon", "tryon", ".to-back.open");
    wrap("toggleMenu", "menu", "#menuDrawer.open");
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
  /* effects.js يعيد تغليف openView بعد التحميل — نعيد التأكيد إن الغلافة لسه موجودة */
  var tries = 0;
  var iv = setInterval(function () {
    init();
    if (++tries > 24) clearInterval(iv);
  }, 500);
})();
