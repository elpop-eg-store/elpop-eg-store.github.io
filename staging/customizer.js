(function(){
  var HASH="ebd623f989e817a4f58a3be6a2f150279d2967cf0879a9fd54c39473a92e7d6d",SESS="elpop_admin_session";
  var $=function(i){return document.getElementById(i)};
  function sha(t){return crypto.subtle.digest("SHA-256",new TextEncoder().encode(t)).then(function(b){return[].map.call(new Uint8Array(b),function(x){return("0"+x.toString(16)).slice(-2)}).join("")});}
  function unlock(){$("lock").hidden=true;$("lock").style.display="none";$("app").hidden=false;boot();}
  if(sessionStorage.getItem(SESS)==="1")unlock();
  $("lockForm").onsubmit=function(e){e.preventDefault();sha($("pw").value).then(function(h){if(h===HASH){sessionStorage.setItem(SESS,"1");unlock();}else{$("lockErr").textContent="كلمة السر غلط";}});};
  var dev=window.innerWidth<800?390:1280,Z,S,pv=$("pv"),tab="colors",timer;
  function boot(){
    var s=document.createElement("script");s.src="cz-apply.js";s.onload=function(){Z=window.ELPOP_CZ;init();};document.head.appendChild(s);
  }
  function load(){try{return Z.merge(JSON.parse(localStorage.getItem(Z.KEY)||"null"));}catch(e){return Z.merge(null);}}
  function inject(){
    try{var w=pv.contentWindow,d=w.document;if(!d||!d.head||!d.body)return;
      if(!d.getElementById("cz-frame")){var st=d.createElement("style");st.id="cz-frame";st.textContent="#gate,.gate,.ins,.wa-float,.dock,.fly,.scrollbar,.toast{display:none!important}body{overflow:auto!important}";d.head.appendChild(st);}
      if(!w.ELPOP_CZ){if(!d.getElementById("cz-inj")){var sc=d.createElement("script");sc.id="cz-inj";sc.src="cz-apply.js";sc.onload=push;d.head.appendChild(sc);}}else if(!d.getElementById("elpop-cz")){push();}
    }catch(e){}
  }
  function push(){try{pv.contentWindow.postMessage({type:"elpop-cz",settings:S},location.origin);}catch(e){}}
  function save(){localStorage.setItem(Z.KEY,JSON.stringify(S));$("saved").textContent="تم الحفظ ✓";clearTimeout(timer);timer=setTimeout(function(){$("saved").textContent="محفوظ تلقائياً"},1500);push();}
  function fit(){var fw=pv.parentNode,cw=fw.clientWidth-16,ch=fw.clientHeight-20;if(cw<=0)return;var s=Math.min(1,cw/dev);pv.style.width=dev+"px";pv.style.height=Math.max(300,ch/s)+"px";pv.style.transform="translateX(-50%) scale("+s+")";}
  window.addEventListener("resize",fit);
  function init(){
    S=load();
    pv.addEventListener("load",function(){setTimeout(inject,200);});setInterval(inject,800);
    if(pv.contentDocument&&pv.contentDocument.readyState==="complete")inject();
    var T=[["colors","الألوان"],["bg","الخلفية والأشكال"],["font","الخطوط"],["text","النصوص"],["secs","الأقسام"],["grid","المنتجات"]];
    $("tabs").innerHTML="";T.forEach(function(t){var b=document.createElement("button");b.textContent=t[1];b.dataset.t=t[0];b.onclick=function(){tab=t[0];draw();};$("tabs").appendChild(b);});
    [].forEach.call(document.querySelectorAll(".dev button"),function(b){b.onclick=function(){[].forEach.call(document.querySelectorAll(".dev button"),function(x){x.classList.remove("on")});b.classList.add("on");dev=+b.dataset.w;fit();};});
    $("bReset").onclick=function(){if(confirm("ترجع كل الإعدادات للوضع الأصلي؟")){S=Z.merge(null);localStorage.removeItem(Z.KEY);push();draw();}};
    $("bCss").onclick=function(){dl("elpop-theme.css",Z.css(S),"text/css");};
    $("bJson").onclick=function(){dl("elpop-theme.json",JSON.stringify(S,null,2),"application/json");};
    $("bImp").onclick=function(){$("fImp").click();};
    $("fImp").onchange=function(){var f=this.files[0];if(!f)return;var r=new FileReader();r.onload=function(){try{S=Z.merge(JSON.parse(r.result));save();draw();}catch(e){alert("الملف مش صالح");}};r.readAsText(f);};
    [].forEach.call(document.querySelectorAll(".dev button"),function(x){x.classList.toggle("on",+x.dataset.w===dev);});fit();setTimeout(fit,300);
    draw();
  }
  function dl(n,t,m){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:m+";charset=utf-8"}));a.download=n;document.body.appendChild(a);a.click();a.remove();}
  function el(h){var d=document.createElement("div");d.innerHTML=h;return d;}
  var CN=[["bg","الخلفية"],["card","الكروت"],["primary","اللون الأساسي"],["secondary","اللون الثانوي"],["text","لون النص"],["hover","لون الهوفر"]];
  function slider(l,v,min,max,unit,fn){var r=el('<div class="row"><label>'+l+' <span class="val">'+v+unit+'</span></label><input type="range" min="'+min+'" max="'+max+'" value="'+v+'"></div>');var i=r.querySelector("input"),o=r.querySelector(".val");i.oninput=function(){o.textContent=i.value+unit;fn(+i.value);save();};return r;}
  function draw(){
    [].forEach.call($("tabs").children,function(b){b.classList.toggle("on",b.dataset.t===tab)});
    var B=$("body");B.innerHTML="";
    if(tab==="colors"){
      B.appendChild(el('<h3 class="h">ثيمات جاهزة</h3>'));var g=el('<div class="presets"></div>');
      Z.PRESETS.forEach(function(p){var b=document.createElement("button");b.innerHTML=p[0]+'<div class="sw">'+["bg","card","primary","text"].map(function(k){return'<i style="background:'+p[1][k]+'"></i>'}).join("")+'</div>';b.onclick=function(){S.c=Z.clone(p[1]);save();draw();};g.firstChild.appendChild(b);});
      B.appendChild(g);
      B.appendChild(el('<h3 class="h">ألوان مخصصة</h3>'));
      CN.forEach(function(c){var r=el('<div class="pick"><span>'+c[1]+'</span><code>'+S.c[c[0]]+'</code><input type="color" value="'+S.c[c[0]]+'"></div>');var i=r.querySelector("input"),o=r.querySelector("code");i.oninput=function(){S.c[c[0]]=i.value;o.textContent=i.value;save();};B.appendChild(r);});
    }
    if(tab==="bg"){
      var P=[["none","سادة"],["grid","شبكة"],["dots","نقاط"],["waves","موجات"],["grain","حُبيبات"]];
      B.appendChild(el('<h3 class="h">نقش الخلفية</h3>'));var sg=el('<div class="seg"></div>');
      P.forEach(function(p){var b=document.createElement("button");b.textContent=p[1];if(S.pattern===p[0])b.className="on";b.onclick=function(){S.pattern=p[0];save();draw();};sg.firstChild.appendChild(b);});B.appendChild(sg);
      B.appendChild(slider("شفافية الأشكال والنقش",S.pop,0,40,"%",function(v){S.pop=v}));
      B.appendChild(slider("استدارة الحواف",S.radius,0,24,"px",function(v){S.radius=v}));
    }
    if(tab==="font"){
      var sel='<select>'+Z.FONTS.map(function(f){return'<option value="'+f[0]+'"'+(S.font===f[0]?" selected":"")+'>'+f[1]+'</option>'}).join("")+'</select>';
      var r=el('<div class="row"><label>خط الموقع</label>'+sel+'</div>');r.querySelector("select").onchange=function(){S.font=this.value;save();};B.appendChild(r);
      B.appendChild(slider("حجم الخط",S.fs,80,130,"%",function(v){S.fs=v}));
    }
    if(tab==="text"){
      [["brand","اسم البراند (فاضي = ELPOP)","ELPOP"],["hero","عنوان الهيرو (فاضي = الأصلي)","البس هويتك."],["top","نص الشريط العلوي (فاضي = الأصلي)",""],["disc","نسبة الخصم في الشريط العلوي (رقم)","25"]].forEach(function(f){
        var r=el('<div class="row"><label>'+f[1]+'</label><input type="text" placeholder="'+f[2]+'"></div>');var i=r.querySelector("input");i.value=S.t[f[0]]||"";i.oninput=function(){S.t[f[0]]=i.value;save();};B.appendChild(r);});
      B.appendChild(el('<p class="note" style="padding:0">نسبة الخصم بتغيّر النص في الشريط بس. أسعار المنتجات بتتغير من لوحة الأدمن.</p>'));
    }
    if(tab==="secs"){
      var ord=S.order&&S.order.length?S.order.slice():Z.SECS.map(function(x){return x[0]});
      Z.SECS.forEach(function(x){if(ord.indexOf(x[0])<0)ord.push(x[0]);});
      var name={};Z.SECS.forEach(function(x){name[x[0]]=x[1]});
      B.appendChild(el('<h3 class="h">إظهار / إخفاء وترتيب الأقسام</h3>'));
      ord.forEach(function(id,i){var r=el('<div class="sec"><input type="checkbox"'+(S.sec[id]===false?"":" checked")+'><span>'+name[id]+'</span><button>↑</button><button>↓</button></div>');var bs=r.querySelectorAll("button");
        r.querySelector("input").onchange=function(){S.sec[id]=this.checked;save();};
        function mv(d){var j=i+d;if(j<0||j>=ord.length)return;var t=ord[i];ord[i]=ord[j];ord[j]=t;S.order=ord;save();draw();}
        bs[0].onclick=function(){mv(-1)};bs[1].onclick=function(){mv(1)};B.appendChild(r);});
      B.appendChild(el('<p class="note" style="padding:0">الشريط العلوي دايماً فوق. الأقسام اللي مش موجودة في الموقع (آراء العملاء، النشرة البريدية، الأكثر مبيعاً) مش معروضة هنا.</p>'));
    }
    if(tab==="grid"){
      B.appendChild(el('<h3 class="h">عدد أعمدة المنتجات</h3>'));var sg2=el('<div class="seg"></div>');
      [[0,"تلقائي"],[2,"2"],[3,"3"],[4,"4"]].forEach(function(p){var b=document.createElement("button");b.textContent=p[1];if(S.cols===p[0])b.className="on";b.onclick=function(){S.cols=p[0];save();draw();};sg2.firstChild.appendChild(b);});B.appendChild(sg2);
    }
  }
})();
