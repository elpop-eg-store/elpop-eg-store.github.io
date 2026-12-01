/* ELPOP customizer engine: turns saved settings into CSS and applies them to the storefront. */
(function(){
  if(window.ELPOP_CZ)return;
  var KEY="elpop_cz";
  var D={c:{bg:"#080a09",card:"#111512",primary:"#b7ff39",secondary:"#d5ff8a",text:"#f7faf7",hover:"#d2ff83"},radius:22,pattern:"none",pop:12,font:"",fs:100,t:{brand:"",hero:"",top:"",disc:""},sec:{},order:[],cols:0};
  var SECS=[["top","الشريط العلوي"],["hero","الواجهة الرئيسية (الهيرو)"],["collections","الأقسام / التصنيفات"],["fresh","وصل حديثاً"],["picks","مختارات ELPOP"],["shop","المتجر"],["promo","بانر العرض"],["about","عن ELPOP"]];
  var FONTS=[["","الخط الحالي (Cairo)"],["Cairo","Cairo"],["Tajawal","Tajawal"],["IBM Plex Sans Arabic","IBM Plex Sans Arabic"],["Readex Pro","Readex Pro"]];
  var PRESETS=[
   ["الحالي (أخضر ليموني)",{bg:"#080a09",card:"#111512",primary:"#b7ff39",secondary:"#d5ff8a",text:"#f7faf7",hover:"#d2ff83"}],
   ["Dark Street",{bg:"#121212",card:"#1e1e1e",primary:"#ff2d2d",secondary:"#ff6b4a",text:"#ffffff",hover:"#ff5757"}],
   ["Cyber Neon",{bg:"#0a1128",card:"#131f45",primary:"#39ff14",secondary:"#7dff63",text:"#eaffea",hover:"#6bff4d"}],
   ["Cairo Sand",{bg:"#f3e7d3",card:"#fffaf0",primary:"#c2570c",secondary:"#7a4a2a",text:"#3b2616",hover:"#e06a1a"}],
   ["Clean Minimal",{bg:"#ffffff",card:"#f2f2f2",primary:"#111111",secondary:"#555555",text:"#111111",hover:"#333333"}],
   ["Royal Gold",{bg:"#0b0b0b",card:"#171717",primary:"#d4af37",secondary:"#e8c868",text:"#f5efe0",hover:"#f0cf63"}],
   ["Tactical Blue",{bg:"#2b3036",card:"#373d44",primary:"#1e90ff",secondary:"#5aaeff",text:"#eef3f7",hover:"#4aa3ff"}]];
  function clone(o){return JSON.parse(JSON.stringify(o));}
  function merge(s){var o=clone(D);if(!s)return o;for(var k in s){if(o[k]&&typeof o[k]==="object"&&!Array.isArray(o[k])&&s[k]&&typeof s[k]==="object"){for(var j in s[k])o[k][j]=s[k][j];}else o[k]=s[k];}return o;}
  function lum(h){h=String(h).replace("#","");if(h.length===3)h=h.replace(/./g,"$&$&");var r=parseInt(h.substr(0,2),16),g=parseInt(h.substr(2,2),16),b=parseInt(h.substr(4,2),16);return(.299*r+.587*g+.114*b)/255;}
  function on(h){return lum(h)>.6?"#0a0d08":"#ffffff";}
  function noise(){return "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E\")";}
  function pat(s){var w=s.c.text,p=s.pattern;
    if(p==="grid")return "background-image:linear-gradient("+w+" 1px,transparent 1px),linear-gradient(90deg,"+w+" 1px,transparent 1px);background-size:30px 30px";
    if(p==="dots")return "background-image:radial-gradient("+w+" 1.3px,transparent 1.5px);background-size:20px 20px";
    if(p==="waves")return "background-image:repeating-radial-gradient(circle at 0 100%,transparent 0 16px,"+w+" 16px 17px),repeating-radial-gradient(circle at 100% 0,transparent 0 16px,"+w+" 16px 17px)";
    if(p==="grain")return "background-image:"+noise()+";background-size:160px 160px";
    return "";}
  function css(s){s=merge(s);var c=s.c,r=[];
    r.push("html,html[data-theme=light],html[data-theme=dark]{--bg:"+c.bg+";--panel:"+c.card+";--panel2:"+c.card+";--muted:color-mix(in srgb,"+c.text+" 62%,"+c.bg+");--white:"+c.text+";--green:"+c.primary+";--green2:"+c.secondary+";--line:color-mix(in srgb,"+c.text+" 14%,transparent);--radius:"+s.radius+"px}");
    r.push("body{background:"+c.bg+"!important;color:"+c.text+"!important;font-size:"+(16*s.fs/100)+"px}");
    r.push("header{background:color-mix(in srgb,"+c.bg+" 82%,transparent)!important}");
    r.push(".announcement,.btn-primary,.count{background:"+c.primary+"!important;color:"+on(c.primary)+"!important}");
    r.push(".btn-primary:hover{background:"+c.hover+"!important}.navlinks a:hover,.iconbtn:hover{color:"+c.hover+"!important;border-color:"+c.hover+"!important}");
    r.push(".iconbtn,.navlinks,.navlinks a,.trust,.trust *,.menu-links a{color:"+c.text+"}.btn-glass{color:"+c.text+"!important}");
    r.push("button[onclick*=addToCart],.product button,.quick button{background:"+c.primary+"!important;color:"+on(c.primary)+"!important}");
    r.push(".hero h1,.hero p,.hero .btn-glass,.hero .hero-tag,.hero .hero-tag *{color:#fff!important}.hero h1 em,.hero .eyebrow{color:"+c.primary+"!important}");
    r.push(".logo span,.hero h1 em,.eyebrow{color:"+c.primary+"!important}");
    r.push(".product,.cat,.feature,.promo,.modal-card,.drawer,.stepbox{background-color:"+c.card+"!important;color:"+c.text+"!important;border-radius:"+s.radius+"px!important}");
    r.push(".btn,.iconbtn,input,select{border-radius:"+Math.min(s.radius*2,999)+"px}");
    if(s.font)r.push("html body,body *:not(svg):not(path){font-family:'"+s.font+"',system-ui,sans-serif!important}");
    var p=pat(s);if(p&&s.pop>0)r.push("body::before{content:'';position:fixed;inset:0;pointer-events:none;z-index:0;opacity:"+(s.pop/100)+";"+p+"}main,header,footer{position:relative;z-index:1}header{z-index:20}");
    if(s.cols)r.push("#products{display:grid!important;grid-template-columns:repeat("+s.cols+",minmax(0,1fr))!important}");
    SECS.forEach(function(x){if(s.sec[x[0]]===false)r.push("[data-cz='"+x[0]+"']{display:none!important}");});
    var ord=s.order&&s.order.length?s.order:[];
    if(ord.length){r.push("main{display:flex!important;flex-direction:column}");ord.forEach(function(id,i){r.push("main>[data-cz='"+id+"']{order:"+i+"}");});}
    return r.join("\n");}
  function esc(t){return String(t).replace(/[&<>]/g,function(m){return{"&":"&amp;","<":"&lt;",">":"&gt;"}[m];});}
  function tag(doc){
    var m=doc.querySelector("main");
    function up(el){while(el&&el.parentNode&&el.parentNode!==m)el=el.parentNode;return el&&el.parentNode===m?el:null;}
    var map={hero:"#home",collections:"#collections",fresh:"#fresh",picks:"#picks",shop:"#shop",promo:".promo",about:"#about"};
    if(m)for(var k in map){var e=up(doc.querySelector(map[k]));if(e)e.setAttribute("data-cz",k);}
    var a=doc.querySelector(".announcement");if(a)a.setAttribute("data-cz","top");
  }
  function apply(s,doc){doc=doc||document;s=merge(s);tag(doc);
    var st=doc.getElementById("elpop-cz");if(!st){st=doc.createElement("style");st.id="elpop-cz";doc.head.appendChild(st);}
    st.textContent=css(s);
    if(s.c.bg!==D.c.bg||s.c.text!==D.c.text){doc.documentElement.setAttribute('data-theme',lum(s.c.bg)>.5?'light':'dark');doc.documentElement.setAttribute('data-cz-theme','1');}else if(doc.documentElement.getAttribute('data-cz-theme')){doc.documentElement.removeAttribute('data-cz-theme');}
    if(s.font){var l=doc.getElementById("elpop-cz-font");if(!l){l=doc.createElement("link");l.id="elpop-cz-font";l.rel="stylesheet";doc.head.appendChild(l);}l.href="https://fonts.googleapis.com/css2?family="+encodeURIComponent(s.font).replace(/%20/g,"+")+":wght@400;700;900&display=swap";}
    [].forEach.call(doc.querySelectorAll(".logo"),function(a){if(a.dataset.o===undefined)a.dataset.o=a.innerHTML;var b=s.t.brand;if(b)a.innerHTML=b.length>3?esc(b.slice(0,-3))+"<span>"+esc(b.slice(-3))+"</span>":esc(b);else a.innerHTML=a.dataset.o;});
    var h=doc.querySelector(".hero h1");if(h){if(h.dataset.o===undefined)h.dataset.o=h.innerHTML;if(s.t.hero)h.textContent=s.t.hero;else h.innerHTML=h.dataset.o;}
    var top=doc.querySelector(".announcement");
    if(top){if(top.dataset.o===undefined)top.dataset.o=top.textContent;var d=String(s.t.disc||"").replace(/\D/g,"");
      if(s.t.top)top.textContent=s.t.top;else if(d)top.textContent=top.dataset.o.replace(/\d+%/,d+"%");else top.textContent=top.dataset.o;}
  }
  window.ELPOP_CZ={KEY:KEY,D:D,SECS:SECS,FONTS:FONTS,PRESETS:PRESETS,css:css,apply:apply,merge:merge,clone:clone};
  if(window!==window.top){var fs=document.createElement("style");fs.textContent="#gate,.gate,.ins{display:none!important}body{overflow:auto!important}";document.head.appendChild(fs);}
  function go(){var saved=null;try{saved=JSON.parse(localStorage.getItem(KEY)||"null");}catch(e){}if(saved)apply(saved);}
  if(document.readyState==="complete")setTimeout(go,50);else window.addEventListener("load",function(){setTimeout(go,300);});
  window.addEventListener("message",function(e){if(e.origin!==location.origin||!e.data||e.data.type!=="elpop-cz")return;apply(e.data.settings);});
})();
