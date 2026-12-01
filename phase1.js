(function(){
  var K="elpop_theme",h=document.documentElement;
  function apply(t){h.setAttribute("data-theme",t);var m=document.querySelector('meta[name=theme-color]');if(m)m.content=t==="light"?"#f5f6f2":"#080a09";}
  var saved=null;try{saved=localStorage.getItem(K);}catch(e){}
  apply(saved||"dark");
  var SUN='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/></svg>';
  function init(){
    var nav=document.querySelector("header .nav");
    if(nav&&!document.getElementById("themeBtn")){
      var b=document.createElement("button");b.id="themeBtn";b.className="themebtn";b.setAttribute("aria-label","الوضع الفاتح / الداكن");b.innerHTML=SUN;
      b.onclick=function(){var t=h.getAttribute("data-theme")==="light"?"dark":"light";apply(t);try{localStorage.setItem(K,t);}catch(e){}};
      nav.appendChild(b);
    }
    var box=document.getElementById("products");
    if(box&&!document.getElementById("cats")){
      var d=document.createElement("div");d.id="cats";d.className="cats";
      var C=[["","الكل"],["رجالي","رجالي"],["حريمي","حريمي"],["أطفال","أطفال"],["ستريت وير","ستريت وير"]];
      d.innerHTML=C.map(function(c,i){return '<button type="button" data-c="'+c[0]+'" class="'+(i?"":"on")+'">'+c[1]+'</button>';}).join("");
      d.onclick=function(e){var t=e.target.closest("button");if(!t)return;
        [].forEach.call(d.children,function(x){x.classList.toggle("on",x===t);});
        var cv=t.getAttribute("data-c");if(window.setCategory)window.setCategory(cv==="أطفال"?"":cv);
        if(cv==="أطفال"){var p=document.getElementById("products");if(p)p.innerHTML='<div class="empty" style="grid-column:1/-1">مفيش منتجات أطفال لسه. هنضيفها لما تتجهز.</div>';}
      };
      box.parentNode.insertBefore(d,box);
    }
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
(function(){
  var S=window.ELPOP_SEED||[];
  var SUBS=[["تيشيرتات","تيشيرت"],["هوديز","هودي"],["جاكيتات","جاكيت"],["بناطيل","بنطلون"]];
  function num(t){return parseFloat(String(t).replace(/[^\d.]/g,""))||0;}
  function applyPrice(){
    var mn=+(document.getElementById("prMin")||{}).value||0,mx=+(document.getElementById("prMax")||{}).value||Infinity;
    [].forEach.call(document.querySelectorAll("#products .product"),function(c){var pe=c.querySelector(".price");var v=pe?num(pe.textContent):0;c.style.display=(v>=mn&&v<=mx)?"":"none";});
  }
  function wrap(){
    var o=window.renderProducts;if(!o||o.__w)return;
    window.renderProducts=function(){o.apply(this,arguments);applyPrice();};window.renderProducts.__w=1;
  }
  function jsonld(){
    if(document.getElementById("ldp")||!S.length)return;
    var s=document.createElement("script");s.type="application/ld+json";s.id="ldp";
    s.textContent=JSON.stringify({"@context":"https://schema.org","@graph":[{"@type":"Organization","name":"ELPOP","url":"https://elpop-eg-store.github.io/"}].concat(S.map(function(p){return {"@type":"Product","name":p.name,"category":p.cat,"offers":{"@type":"Offer","price":String(p.price),"priceCurrency":"EGP","url":"https://elpop-eg-store.github.io/#/shop"}};}))});
    document.head.appendChild(s);
  }
  function setup(){
    wrap();jsonld();
    var box=document.getElementById("products");
    if(box&&!document.getElementById("pr")){
      var d=document.createElement("div");d.id="pr";d.className="pr";
      d.innerHTML='السعر من <input id="prMin" type="number" inputmode="numeric" min="0" placeholder="0"> إلى <input id="prMax" type="number" inputmode="numeric" min="0" placeholder="أي سعر">';
      d.oninput=applyPrice;var c=document.getElementById("cats");box.parentNode.insertBefore(d,c?c.nextSibling:box);
    }
    var a=document.querySelector('.navlinks a[href="#shop"]');
    if(a&&!document.getElementById("mega")){
      var w=document.createElement("span");w.className="mm";a.parentNode.insertBefore(w,a);w.appendChild(a);
      var m=document.createElement("div");m.id="mega";m.className="mega";
      var cats=["رجالي","حريمي","ستريت وير"],h="";
      cats.forEach(function(c){
        var items=S.filter(function(p){return p.cat===c;});
        var subs=SUBS.filter(function(s){return items.some(function(p){return p.name.indexOf(s[1])>-1;});});
        h+='<div><b>'+c+'</b><a data-c="'+c+'" data-q="">كل '+c+'</a>'+subs.map(function(s){return '<a data-c="'+c+'" data-q="'+s[1]+'">'+s[0]+'</a>';}).join("")+'</div>';
      });
      h+='<div><b>أطفال</b><a data-kids="1">قريباً</a></div>';
      m.innerHTML=h;w.appendChild(m);
      m.onclick=function(e){var t=e.target.closest("a");if(!t)return;
        var sr=document.getElementById("search");
        if(t.dataset.kids){var b=document.querySelector('#cats button[data-c="أطفال"]');if(b)b.click();}
        else{if(sr)sr.value=t.dataset.q;if(window.setCategory)window.setCategory(t.dataset.c);}
        var sh=document.getElementById("shop");if(sh&&sh.scrollIntoView)sh.scrollIntoView();};
    }
  }
  var vb=null;
  function picks(){
    vb=document.getElementById("viewBody");if(!vb)return;
    new MutationObserver(function(){
      if(vb.querySelector(".pick"))return;
      var btn=vb.querySelector('button[onclick^="addToCart"]');if(!btn)return;
      var id=(btn.getAttribute("onclick").match(/'(\d+)'/)||[])[1];
      var p=S.filter(function(x){return String(x.id)===id;})[0];if(!p||(!p.sizes&&!p.colors))return;
      var d=document.createElement("div");d.className="pick";
      function grp(l,a){return a&&a.length?'<span>'+l+'</span><div>'+a.map(function(x){return '<button type="button">'+x+'</button>';}).join("")+'</div>':"";}
      d.innerHTML=grp("المقاس",p.sizes)+grp("اللون",p.colors);
      d.onclick=function(e){var t=e.target.closest("button");if(!t)return;[].forEach.call(t.parentNode.children,function(x){x.classList.toggle("on",x===t);});};
      btn.parentNode.insertBefore(d,btn);
    }).observe(vb,{childList:true,subtree:true});
  }
  function init(){S=window.ELPOP_SEED||[];setup();picks();}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){setTimeout(init,50);});else setTimeout(init,50);
})();
