(function(){
  var S=[],JK="جاكيت خفيف بقصة عريضة",OLD=1690,NEW=1268;
  function fmt(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,",")+" ج.م";}
  var PAGES={
   ship:["الشحن والتوصيل","<p>بنوصّل لمحافظات مصر. مدة وتكلفة التوصيل بتتحدد حسب محافظتك وبنأكدها معاك على واتساب قبل ما تأكد الطلب.</p><p>هنتواصل معاك قبل الشحن لتأكيد بياناتك وعنوانك والقطعة والمقاس.</p>"],
   ret:["الاستبدال والاسترجاع","<p>لو القطعة وصلتك فيها عيب أو مقاسها مش مناسب، كلمنا على واتساب في أسرع وقت وهنرتب معاك الحل.</p><p>شروط ومدة الاستبدال بنوضحها لك قبل تأكيد الطلب.</p>"],
   faq:["الأسئلة الشائعة","<h4>أطلب إزاي؟</h4><p>أضف القطعة للسلة، كمّل بياناتك وعنوانك، وبنأكد معاك على واتساب.</p><h4>طرق الدفع إيه؟</h4><p>الدفع عند الاستلام، فودافون كاش، أو إنستاباي.</p><h4>مش عارف مقاسي؟</h4><p>ابعتلنا على واتساب وهنساعدك تختار.</p><h4>التوصيل بياخد قد إيه وبكام؟</h4><p>بيتحدد حسب المحافظة وبنأكده معاك على واتساب قبل الشحن.</p>"],
   terms:["الشروط والأحكام","<p>الأسعار والتوفر بنأكدهم معاك على واتساب قبل الشحن، والطلب بيتأكد بعد تواصلنا معاك.</p><p>صور وفيديوهات المنتجات وعرض الـ360 حالياً توضيحية لحد ما صور المنتجات الحقيقية تتضاف.</p><p>باستخدامك للمتجر بتوافق على الشروط دي، وممكن نحدّثها مع الوقت.</p>"],
   size:["دليل المقاسات","SIZE"],
   soon:["قريباً","<p>الرابط ده هيتضاف قريباً.</p>"]
  };
  function modal(k,extra){
    var m=document.getElementById("lmodal");
    if(!m){m=document.createElement("div");m.id="lmodal";m.onclick=function(e){if(e.target===m||e.target.classList.contains("lx"))m.classList.remove("open");};document.body.appendChild(m);}
    var p=PAGES[k],body=p[1];
    if(body==="SIZE"){body='<p>القصة: '+(extra&&extra.over?"أوفرسايز (واسعة)":"حسب المنتج")+'.</p><table><tr><th>المقاس</th><th>الطول (سم)</th><th>العرض (سم)</th></tr>'+["S","M","L","XL"].map(function(s){return "<tr><td>"+s+"</td><td>—</td><td>—</td></tr>";}).join("")+'</table><p>القياسات بالسنتيمتر هتتضاف بعد قياس القطع الفعلية. لو محتاج مقاسك دلوقتي اسأل على واتساب.</p>';}
    m.innerHTML='<div class="lbox"><button class="lx" aria-label="إغلاق">✕</button><h2>'+p[0]+'</h2>'+body+'</div>';m.classList.add("open");
  }
  window.elpopPage=modal;
  function deco(root){
    [].forEach.call((root||document).querySelectorAll(".product,.lcard"),function(c){
      var h=c.querySelector("h3");if(!h||h.textContent.trim()!==JK)return;
      var pe=c.querySelector(".price,.lp");if(pe&&!pe.querySelector("s")){pe.innerHTML='<s class="old">'+fmt(OLD)+'</s>'+fmt(NEW)+'<span class="sale">-25%</span>';}
    });
  }
  function sections(){
    if(document.getElementById("fresh")||!S.length)return;
    var anchor=document.getElementById("collections");if(!anchor)return;
    function sec(id,eb,t,ids){
      var s=document.createElement("section");s.id=id;s.setAttribute("data-pg","home");
      s.innerHTML='<div class="wrap"><div class="section-head"><div><span class="eyebrow">'+eb+'</span><h2>'+t+'</h2></div></div><div class="lrow">'+ids.map(function(i){var p=S.filter(function(x){return String(x.id)===i;})[0];if(!p)return"";
        return '<div class="lcard"><img src="'+p.img+'" alt="'+p.name+'" loading="lazy" onclick="openView(\''+p.id+'\')"><div class="li"><h3>'+p.name+'</h3><div class="lp">'+fmt(p.price)+'</div><button type="button" onclick="addToCart(\''+p.id+'\')">إضافة سريعة</button></div></div>';}).join("")+'</div></div>';
      return s;}
    var a=sec("fresh","جديد","وصل حديثاً",["8","7","6","5"]),b=sec("picks","ELPOP","مختارات ELPOP",["1","2","3","4"]);
    anchor.parentNode.insertBefore(a,anchor.nextSibling);a.parentNode.insertBefore(b,a.nextSibling);deco(a);
  }
  function footer(){
    [].forEach.call(document.querySelectorAll('a[href="admin.html"]'),function(a){a.remove();});
    var f=document.querySelector("footer .footgrid");if(!f||f.dataset.l)return;f.dataset.l=1;
    var cols=f.children;
    cols[2].innerHTML='<h4>مساعدة</h4><a href="#" data-p="ship">الشحن والتوصيل</a><a href="#" data-p="ret">الاستبدال والاسترجاع</a><a href="#" data-p="faq">الأسئلة الشائعة</a><a href="#" data-p="terms">الشروط والأحكام</a><a href="privacy.html">سياسة الخصوصية</a><a href="#" id="waFoot" target="_blank" rel="noopener">تواصل معنا</a><p class="lmeta">المقر: القاهرة، مصر</p>';
    [].forEach.call(cols[3].querySelectorAll("a"),function(a){a.dataset.p="soon";});
    f.onclick=function(e){var t=e.target.closest("a[data-p]");if(!t)return;e.preventDefault();modal(t.dataset.p);};
    if(window.waGeneral){var w=document.getElementById("waFoot");if(w){w.href="#";w.removeAttribute("target");w.onclick=function(e){e.preventDefault();window.waGeneral();};}}
  }
  function banner(){
    [].forEach.call(document.querySelectorAll("body *"),function(e){if(e.children.length===0&&/^كتالوج تجريبي/.test((e.textContent||"").trim()))e.textContent="عرض الجمعة السوداء - خصم حتى 25%";});
  }
  function view(){
    var vb=document.getElementById("viewBody");if(!vb)return;
    new MutationObserver(function(){
      var btn=vb.querySelector('button[onclick^="addToCart"]');if(!btn)return;
      var id=(btn.getAttribute("onclick").match(/'(\d+)'/)||[])[1],p=S.filter(function(x){return String(x.id)===id;})[0];if(!p)return;
      var vp=vb.querySelector(".viewPrice");if(p.name===JK&&vp&&!vp.querySelector("s"))vp.innerHTML='<s class="old">'+fmt(OLD)+'</s>'+fmt(NEW)+'<span class="sale">-25%</span>';
      if(vb.querySelector(".lspec"))return;
      var d=document.createElement("div");d.className="lspec";
      var over=/أوفر|عريض|واسع/.test(p.name);
      d.innerHTML='<button type="button" class="lbtn" data-sz="1">دليل المقاسات (S / M / L / XL)</button><p class="lmeta">الخامة والوزن: '+(p.fabric||"هتتضاف بعد تأكيدها")+'<br>العناية بالقطعة: '+(p.care||"هتتضاف مع بيانات الخامة")+'</p>';
      d.onclick=function(e){if(e.target.closest("[data-sz]"))modal("size",{over:over});};
      btn.parentNode.insertBefore(d,btn);
    }).observe(vb,{childList:true,subtree:true});
  }
  function init(){
    S=window.ELPOP_SEED||[];
    S.forEach(function(p){if(p.name===JK&&p.price===OLD){p.oldPrice=OLD;p.price=NEW;}});
    banner();sections();footer();view();
    var o=window.renderProducts;if(o&&!o.__l){window.renderProducts=function(){o.apply(this,arguments);deco();};window.renderProducts.__l=1;window.renderProducts();}
    deco();
    if(window.paintCount)try{window.paintCount();}catch(e){}
  }
  setTimeout(init,150);
})();
