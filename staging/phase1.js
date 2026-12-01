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
