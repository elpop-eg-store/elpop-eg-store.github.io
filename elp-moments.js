(function(){var s=document.createElement('script');s.src='/elp-bar.js?v=1';s.defer=true;document.head.appendChild(s)})();
/* ELPOP moments: light tactile feedback. No libraries. Transform/opacity only. */
(function(){
if(window.__ELP_MOMENTS)return;window.__ELP_MOMENTS=1;
var de=document.documentElement;
var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
if(RM||!Element.prototype.animate)return;
function lite(){return de.classList.contains('elp-lite')}
var SEL='button,a[href],[role=button],.chip,.pill';
var EASE='cubic-bezier(.2,.9,.3,1.4)';
var down=null;
function target(e){var t=e.target&&e.target.closest?e.target.closest(SEL):null;
 if(!t||t.disabled||t.closest('input,textarea,select'))return null;
 var r=t.getBoundingClientRect();if(r.width>300&&r.height>200)return null;return t}
function press(e){var t=target(e);if(!t)return;
 down=t;t.style.transition='scale 80ms ease-out';t.style.scale='.93'}
function release(e,cancel){var t=down;if(!t)return;down=null;
 t.style.transition='';t.style.scale='';
 if(cancel)return;
 t.animate([{scale:.93},{scale:1.05,offset:.45},{scale:.985,offset:.72},{scale:1}],{duration:380,easing:'ease-out'})}
document.addEventListener('pointerdown',press,{passive:true});
document.addEventListener('pointerup',function(e){release(e,false)},{passive:true});
document.addEventListener('pointercancel',function(e){release(e,true)},{passive:true});
document.addEventListener('scroll',function(){if(down)release(null,true)},{passive:true,capture:true});

function hdr(label){return document.querySelector('header button[aria-label="'+label+'"]')}
function bounce(el){if(!el)return;
 el.animate([{transform:'translateY(0) scale(1)'},{transform:'translateY(-7px) scale(1.12,.92)',offset:.25},
 {transform:'translateY(0) scale(.92,1.1)',offset:.5},{transform:'translateY(-2px) scale(1.04)',offset:.72},{transform:'translateY(0) scale(1)'}],
 {duration:520,easing:'ease-out'})}
function pop(el){if(!el)return;
 el.animate([{transform:'scale(.4)'},{transform:'scale(1.35)',offset:.55},{transform:'scale(.95)',offset:.8},{transform:'scale(1)'}],{duration:420,easing:'ease-out'})}
document.addEventListener('click',function(e){
 var t=e.target.closest&&e.target.closest('button');if(!t)return;
 if(t.getAttribute('aria-label')==='Wishlist'){var s=t.querySelector('svg');if(s)
  s.animate([{transform:'scale(1)'},{transform:'scale(.7,1.2)',offset:.2},{transform:'scale(1.4,.85)',offset:.45},{transform:'scale(.92)',offset:.7},{transform:'scale(1)'}],{duration:480,easing:'ease-out'});return}
 if(t.getAttribute('aria-label')==='الوضع الليلي'){t.animate([{transform:'rotate(0) scale(1)'},{transform:'rotate(200deg) scale(.8)',offset:.5},{transform:'rotate(360deg) scale(1)'}],{duration:520,easing:'cubic-bezier(.3,1.3,.4,1)'})}
},true);
/* badge change: pop the count */
function watch(){['سلة التسوق','المفضلة'].forEach(function(l){var b=hdr(l);if(!b||b.__em)return;b.__em=1;
 var last=(b.innerText||'').trim();
 new MutationObserver(function(){var n=(b.innerText||'').trim();if(n!==last){last=n;
  var sp=b.querySelector('span');pop(sp||b);if(l==='سلة التسوق')bounce(b)}}).observe(b,{childList:true,subtree:true,characterData:true})})}
watch();new MutationObserver(function(){watch()}).observe(document.body,{childList:true});
var rt=0;new MutationObserver(function(){if(rt)return;rt=setTimeout(function(){rt=0;watch()},300)}).observe(document.getElementById('root')||document.body,{childList:true,subtree:true});
/* page and modal entrance: soft rise when new overlays mount */
var seen=new WeakSet();
new MutationObserver(function(ms){if(lite())return;ms.forEach(function(m){m.addedNodes.forEach(function(n){
 if(n.nodeType!==1||seen.has(n))return;seen.add(n);
 var cs=getComputedStyle(n);
 if(cs.position==='fixed'&&cs.zIndex>=40&&n.getBoundingClientRect().height>300&&n.id!=='elp-fly'){
  n.animate([{opacity:0,transform:'translateY(18px) scale(.985)'},{opacity:1,transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.8,.3,1)'})}})})}).observe(document.body,{childList:true,subtree:true});
})();

/* ELPOP polish v1: scroll progress, glass header, reveal on scroll, WhatsApp bubble, price wrap, focus rings. No libraries. Transform/opacity only. */
(function(){
if(window.__ELP_POLISH)return;window.__ELP_POLISH=1;
var de=document.documentElement;
var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function lite(){return de.classList.contains('elp-lite')}
var css='html{scroll-behavior:smooth}'+
'::selection{background:#FF2E00;color:#fff}'+
'a,button{-webkit-tap-highlight-color:transparent}'+
'a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid #FF2E00;outline-offset:2px}'+
'#elp-prog{position:fixed;top:0;left:0;right:0;height:3px;z-index:60;pointer-events:none;transform-origin:100% 50%;transform:scaleX(0);background:linear-gradient(270deg,#FF2E00,#ff7a4d);will-change:transform}'+
'html.elp-dark #elp-prog{filter:invert(1) hue-rotate(180deg)}'+
'header.elp-hs{-webkit-backdrop-filter:blur(16px) saturate(170%);backdrop-filter:blur(16px) saturate(170%);background-color:rgba(255,255,255,.78)!important;box-shadow:0 6px 24px rgba(0,0,0,.08)}'+
'html.elp-lite header.elp-hs{-webkit-backdrop-filter:none;backdrop-filter:none;background-color:rgba(255,255,255,.96)!important}'+
'a[aria-label="WhatsApp"].fixed{-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);background:linear-gradient(180deg,rgba(60,220,130,.9),rgba(8,150,80,.82))!important;border:1px solid rgba(255,255,255,.5)!important;box-shadow:0 10px 24px rgba(8,150,80,.35),inset 0 1px 0 rgba(255,255,255,.55)!important}'+
'html:not(.elp-dark) a[aria-label="WhatsApp"].fixed.bg-emerald-600{background:linear-gradient(180deg,rgba(60,220,130,.92),rgba(8,150,80,.85))!important}'+
'html.elp-dark a[aria-label="WhatsApp"].fixed{filter:invert(1) hue-rotate(180deg)}'+
'@media(max-width:1023px){a[aria-label="WhatsApp"].fixed{width:56px;padding:0!important;font-size:0!important;gap:0!important;justify-content:center}a[aria-label="WhatsApp"].fixed svg{width:26px!important;height:26px!important}}'+
'a[aria-label="WhatsApp"].fixed::before{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:0 0 0 0 rgba(37,211,102,.55);animation:elpwa 2.8s ease-out infinite;pointer-events:none}'+
'@keyframes elpwa{0%{box-shadow:0 0 0 0 rgba(37,211,102,.5)}70%,100%{box-shadow:0 0 0 16px rgba(37,211,102,0)}}'+
'html.elp-lite a[aria-label="WhatsApp"].fixed::before{display:none}'+
'@media(prefers-reduced-motion:reduce){a[aria-label="WhatsApp"].fixed::before{display:none}html{scroll-behavior:auto}}'+
'.elp-nw{white-space:nowrap}.elp-pw{flex-wrap:wrap}'+
'.line-through:not(button):not(.cursor-not-allowed){display:none!important}.elp-nd{display:none!important}'+
'#elp-sticky{position:fixed;z-index:37;left:84px;right:14px;bottom:calc(88px + env(safe-area-inset-bottom,0px));display:none;align-items:center;gap:10px;direction:rtl;padding:8px 8px 8px 8px;border-radius:24px;background:linear-gradient(180deg,rgba(255,255,255,.92),rgba(255,255,255,.8));-webkit-backdrop-filter:blur(20px) saturate(180%);backdrop-filter:blur(20px) saturate(180%);border:1px solid rgba(0,0,0,.08);box-shadow:0 10px 28px rgba(0,0,0,.2),inset 0 1px 0 rgba(255,255,255,.8);font-family:inherit}'+
'html.elp-st a[aria-label="WhatsApp"].fixed{bottom:calc(88px + env(safe-area-inset-bottom,0px))!important}html.elp-st body{padding-bottom:calc(168px + env(safe-area-inset-bottom,0px))!important}#elp-sticky.on{display:flex}@media(min-width:1024px){#elp-sticky{display:none!important}}'+
'#elp-sticky .n{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;padding-inline-start:8px}'+
'#elp-sticky .n b{font-size:12.5px;font-weight:800;color:#111;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
'#elp-sticky .n i{font-style:normal;font-size:12px;font-weight:700;color:#555}'+
'#elp-sticky button{flex:none;height:44px;padding:0 20px;border:0;border-radius:18px;background:linear-gradient(180deg,#333,#0a0a0a);color:#fff;font-weight:800;font-size:14px;font-family:inherit;box-shadow:0 6px 14px rgba(0,0,0,.25),inset 0 1px 0 rgba(255,255,255,.3)}'+
'html.elp-lite #elp-sticky{-webkit-backdrop-filter:none;backdrop-filter:none;background:rgba(255,255,255,.96)}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
/* scroll progress + glass header */
var pr=document.createElement('div');pr.id='elp-prog';pr.setAttribute('aria-hidden','true');document.body.appendChild(pr);
var tk=0;
function onScroll(){if(tk)return;tk=requestAnimationFrame(function(){tk=0;
 var h=de.scrollHeight-innerHeight;pr.style.transform='scaleX('+(h>0?Math.min(1,scrollY/h):0)+')';
 var hd=document.querySelector('header');if(hd)hd.classList.toggle('elp-hs',scrollY>24)})}
addEventListener('scroll',function(){onScroll();if(sk||document.querySelector('h1'))stickyTick()},{passive:true});onScroll();
/* price wrap fix */
function fixPrices(){var els=document.querySelectorAll('span,div,p,del,s');
 for(var i=0;i<els.length;i++){var e=els[i];if(e.__np||e.children.length)continue;
  var t=(e.textContent||'').trim();if(t.length>14||t.indexOf('ج.م')<0)continue;
  e.__np=1;e.classList.add('elp-nw');var p=e.parentElement;if(p&&getComputedStyle(p).display==='flex')p.classList.add('elp-pw')}}
/* bar: home is "on" only on the home page */
var barObs=null;
function barFix(){var bar=document.getElementById('elp-bar');var b=bar&&bar.querySelector('button[aria-label="الرئيسية"]');if(!b)return;
 var s=history.state||{};var home=!s.p||s.p==='home';
 if(!home&&b.classList.contains('on'))b.classList.remove('on');
 if(!barObs){barObs=new MutationObserver(function(){barFix()});barObs.observe(b,{attributes:true,attributeFilter:['class']})}}
/* hide unsupported discount badges (placeholder old prices) */
function hideDisc(){var els=document.querySelectorAll('span,div');
 for(var i=0;i<els.length;i++){var e=els[i];if(e.__nd||e.children.length)continue;
  if(/^[-+]?\d{1,2}%[-+]?$/.test((e.textContent||'').trim())){e.__nd=1;e.classList.add('elp-nd')}}}

/* immediate (pre-paint) hiding of discount badges as nodes are added */
var DR=/^[-+]?\d{1,2}%[-+]?$/;
function dchk(n){if(n.nodeType!==1)return;
 if(!n.children.length){if(!n.__nd&&DR.test((n.textContent||'').trim())){n.__nd=1;n.classList.add('elp-nd')}return}
 var ls=n.querySelectorAll('span,div');for(var i=0;i<ls.length;i++){var e=ls[i];if(e.__nd||e.children.length)continue;if(DR.test((e.textContent||'').trim())){e.__nd=1;e.classList.add('elp-nd')}}}
new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var m=ms[i];
 if(m.type==='characterData'){if(m.target.parentElement)dchk(m.target.parentElement);continue}
 for(var j=0;j<m.addedNodes.length;j++)dchk(m.addedNodes[j])}}).observe(document.getElementById('root')||document.body,{childList:true,subtree:true,characterData:true});
dchk(document.getElementById('root')||document.body);
/* sticky add-to-cart on product page (mobile) */
var sk=null;
function atc(){var bs=document.querySelectorAll('main button,#root button');
 for(var i=0;i<bs.length;i++){var b=bs[i];if((b.textContent||'').trim()==='أضف للسلة'&&!b.closest('#elp-sticky,header,[role=dialog],dialog,.fixed'))return b}return null}
function stickyTick(){
 var b=atc();
 if(!b){if(sk)sk.classList.remove('on');de.classList.remove('elp-st');return}
 if(!sk){sk=document.createElement('div');sk.id='elp-sticky';sk.innerHTML='<div class="n"><b></b><i></i></div><button type="button">أضف للسلة</button>';
  sk.querySelector('button').addEventListener('click',function(){var a=atc();if(a)a.click()});document.body.appendChild(sk)}
 var h1=document.querySelector('h1');sk.querySelector('b').textContent=h1?h1.textContent.trim():'';
 var pr='';var c=b;for(var k=0;k<6&&c&&!pr;k++){c=c.parentElement;if(!c)break;var ls=c.querySelectorAll('span,div,p');for(var j=0;j<ls.length;j++){var l=ls[j];if(l.children.length)continue;var t=(l.textContent||'').trim();if(t.length<14&&t.indexOf('ج.م')>-1&&!l.classList.contains('line-through')){pr=t;break}}}
 sk.querySelector('i').textContent=pr;
 var r=b.getBoundingClientRect();var on=r.bottom<0||r.top>innerHeight;sk.classList.toggle('on',on);de.classList.toggle('elp-st',on)}
/* reveal on scroll */
var io=null;
if(!RM&&'IntersectionObserver' in window&&Element.prototype.animate){
 io=new IntersectionObserver(function(es){es.forEach(function(en){
  if(!en.isIntersecting)return;var el=en.target;io.unobserve(el);
  if(lite())return;
  var r=en.boundingClientRect;if(r.top<innerHeight*.55)return;
  var idx=el.__ri||0;
  el.animate([{opacity:0,transform:'translateY(26px) scale(.985)'},{opacity:1,transform:'none'}],{duration:520,delay:Math.min(idx,4)*70,easing:'cubic-bezier(.2,.8,.3,1)',fill:'backwards'})})},{threshold:.12});
}
function watchReveal(){if(!io)return;
 var root=document.getElementById('root');if(!root)return;
 var sel='section h2,section .grid>*,section article,footer>div>*';
 var els=root.querySelectorAll(sel);
 for(var i=0;i<els.length;i++){var e=els[i];if(e.__rv)continue;
  if(e.closest('header,#elp-bar,[role=dialog],dialog,.fixed'))continue;
  var r=e.getBoundingClientRect();if(r.width<60||r.height<24)continue;
  e.__rv=1;var sib=e.parentElement?Array.prototype.indexOf.call(e.parentElement.children,e):0;e.__ri=sib;io.observe(e)}}
var t3=0;function tick(){if(t3)return;t3=setTimeout(function(){t3=0;fixPrices();hideDisc();watchReveal();barFix();onScroll();stickyTick()},250)}
new MutationObserver(tick).observe(document.getElementById('root')||document.body,{childList:true,subtree:true});
addEventListener('popstate',tick);
setTimeout(tick,300);setInterval(function(){if(!document.hidden){fixPrices();hideDisc()}},2000);addEventListener('scroll',function(){clearTimeout(window.__elpsc);window.__elpsc=setTimeout(hideDisc,120)},{passive:true});
})();

/* ELPOP claims guard: no invented measurements, fabric specs, stock or service promises. Placeholder data is replaced by honest Arabic text until real data is added. */
(function(){
if(window.__ELP_CLAIMS)return;window.__ELP_CLAIMS=1;
var WA='01111465578';
var R=[
['في صفحة كل منتج دليل مقاسات بالسنتيمتر. القصات أوفرسايز، ولو بين مقاسين خد الأصغر.','مقاسات كل منتج بالسنتيمتر هتتضاف قريبًا. لحد ما تتضاف، كلمنا على واتساب '+WA+' قبل ما تطلب وهنساعدك تختار المقاس.'],
['من 2 إلى 4 أيام عمل، وتوصيل سريع خلال 24 ساعة للقاهرة والجيزة.','من 2 إلى 4 أيام عمل.'],
['أيوه، خلال 14 يوم من الاستلام والقطعة بحالتها وعليها التيكت.','أيوه، خلال 14 يوم من الاستلام. كلمنا على واتساب '+WA+' وهنوضحلك الخطوات.'],
['التوصيل العادي من 2 إلى 4 أيام عمل، والسريع خلال 24 ساعة داخل القاهرة والجيزة.','التوصيل من 2 إلى 4 أيام عمل.'],
['14 يوم من الاستلام بشرط إن القطعة غير مستعملة وعليها التيكت. بنرجع المبلغ بنفس طريقة الدفع بعد فحص القطعة.','14 يوم من الاستلام. تفاصيل خطوات الاستبدال والاسترجاع بنأكدها معاك على واتساب '+WA+'.'],
['الأسعار بالجنيه المصري وشاملة الضريبة.','الأسعار بالجنيه المصري.'],
['متوفر في المخزون','هنأكد توفر المقاس معاك قبل الشحن'],
['دفع آمن','الدفع عند الاستلام']
];
var WR=/\s*[\d٠-٩]+\s*(?:جرام|gsm)/gi;
function prod(){var s=history.state||{};return s.p==='product'}
function fixNode(n){var v=n.nodeValue;if(!v||v.length<3)return;var o=v,p=n.parentElement;if(!p)return;
 if(p.closest('script,style,input,textarea'))return;
 for(var i=0;i<R.length;i++){if(v.indexOf(R[i][0])>-1)v=v.split(R[i][0]).join(R[i][1])}
 if(prod()&&!p.closest('header,footer,#elp-sticky')){
  if(/^\s*\d{1,3}\s*%\s*\S/.test(v)&&v.length<90)v='تفاصيل الخامة لهذا المنتج هتتضاف قريبًا.';
  else if(p.tagName==='P'&&v.length>24&&/(جرام|gsm)/i.test(v))v='وصف المنتج هيتضاف قريبًا.';
 }
 if(WR.test(v)){WR.lastIndex=0;v=v.replace(WR,'')}WR.lastIndex=0;
 if(v!==o)n.nodeValue=v}
function walk(root){var w=document.createTreeWalker(root,4,null),n;while((n=w.nextNode()))fixNode(n)}
function hide(e){if(e&&!e.classList.contains('elp-nd'))e.classList.add('elp-nd')}
function sections(){
 document.querySelectorAll('h2').forEach(function(h){var t=h.textContent||'';
  if(t.indexOf('انضم لعائلة ELPOP')>-1||t.indexOf('@ELPOP.EG')>-1)hide(h.closest('section'))});
 document.querySelectorAll('a[href="#social"],a[href="#tiktok"]').forEach(hide);
 document.querySelectorAll('table').forEach(function(tb){if(tb.__sg)return;var t=tb.textContent||'';
  if(t.indexOf('الصدر')<0&&t.indexOf('الطول')<0)return;tb.__sg=1;
  var m=document.createElement('div');m.className='elp-sgm';m.dir='rtl';
  m.style.cssText='padding:18px 8px;text-align:center;line-height:1.9;font-weight:700';
  m.innerHTML='مقاسات كل منتج بالسنتيمتر هتتضاف قريبًا.<br><span style="font-weight:500;color:#555">قبل ما تطلب، ابعتلنا على واتساب وهنأكد لك المقاس المناسب.</span><br><a href="https://wa.me/20'+WA.slice(1)+'" target="_blank" rel="noopener" style="display:inline-block;margin-top:12px;padding:10px 22px;border-radius:999px;background:#0a0a0a;color:#fff;font-weight:800;text-decoration:none">واتساب '+WA+'</a>';
  tb.parentNode.insertBefore(m,tb);hide(tb);
  var nx=tb.parentNode.querySelectorAll('p,div');nx.forEach(function(e){if(!e.children.length&&(e.textContent||'').indexOf('القياسات تقريبية')>-1)hide(e)})})}
var root=document.getElementById('root')||document.body;
function pass(){walk(root);sections()}
var mo=new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var m=ms[i];
 if(m.type==='characterData'){fixNode(m.target);continue}
 for(var j=0;j<m.addedNodes.length;j++){var a=m.addedNodes[j];if(a.nodeType===3)fixNode(a);else if(a.nodeType===1)walk(a)}}
 sections()});
mo.observe(root,{childList:true,subtree:true,characterData:true});
pass();setInterval(function(){if(!document.hidden)pass()},2500);addEventListener('popstate',function(){setTimeout(pass,100)});
})();
/* ELPOP honesty pass: label the demo catalogue, neutral care copy, no sales claims. */
(function(){
if(window.__ELP_HONESTY)return;window.__ELP_HONESTY=1;
var WA='01111465578';
var NOTE='كتالوج تجريبي — السعر النهائي والتوفر بنأكدهم معاك على واتساب قبل الشحن.';
var MAP={
 'اغسل بالماء البارد على الوجه المقلوب، ولا تستخدم مبيضات.':'تعليمات الغسيل هنأكدها معاك قبل الشحن.',
 'تصفح الأكثر مبيعاً':'تصفح المجموعة',
 'الأكثر مبيعاً':'كل المنتجات'
};
function bar(){
 var d=document.createElement('div');d.id='elp-demo-note';d.setAttribute('dir','rtl');d.setAttribute('role','note');
 d.style.cssText='display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;background:#111;color:#fff;font-size:12px;line-height:1.5;padding:7px 12px;border-bottom:1px solid #FF2E00;text-align:center;position:relative;z-index:5';
 d.innerHTML='<span style="width:7px;height:7px;border-radius:50%;background:#FF2E00;flex:0 0 auto"></span><span>'+NOTE+'</span><a href="https://wa.me/20'+WA.slice(1)+'" target="_blank" rel="noopener" style="color:#FF2E00;font-weight:800;text-decoration:none;white-space:nowrap">واتساب '+WA+'</a>';
 return d;
}
function swap(){
 var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,null),n,t,k;
 while(n=w.nextNode()){t=n.nodeValue;if(!t||t.length<6)continue;
  for(k in MAP){if(t.indexOf(k)>-1){n.nodeValue=t.split(k).join(MAP[k]);}}}
}
var GW=/\s*[\d\u0660-\u0669]+\s*(?:\u062c\u0631\u0627\u0645|gsm)/gi;
function grams(){
 var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,null),n,p2,v,x;
 while(n=w.nextNode()){p2=n.parentElement;if(p2&&/^(SCRIPT|STYLE|TEXTAREA)$/.test(p2.tagName))continue;
  v=n.nodeValue;if(!v||!/\u062c\u0631\u0627\u0645|gsm/i.test(v))continue;
  GW.lastIndex=0;x=v.replace(GW,'');if(x!==v)n.nodeValue=x;}
}
function ldclean(){
 var all=document.querySelectorAll('script[type="application/ld+json"]'),i,t;
 for(i=0;i<all.length;i++){t=all[i].textContent||'';
  if(t.indexOf('ItemList')>-1||t.indexOf('"Product"')>-1){if(all[i].parentNode)all[i].parentNode.removeChild(all[i]);}}
}
function pass(){
 ldclean();
 grams();
 var h=document.querySelector('header');
 if(h&&!document.getElementById('elp-demo-note')){try{h.insertAdjacentElement('afterend',bar());}catch(e){}}
 swap();
}
pass();
setTimeout(pass,800);setTimeout(pass,2000);setTimeout(pass,4000);
new MutationObserver(function(){pass();}).observe(document.documentElement,{childList:true,subtree:true});
setInterval(pass,1500);
})();
/* ELPOP design refresh: layered dark-aware surfaces, consistent product cards, brand band. */
(function(){
if(window.__ELP_DESIGN)return;window.__ELP_DESIGN=1;
var CSS=[
'.elp-card{position:relative;border-radius:18px!important;overflow:hidden;border:1px solid rgba(10,10,10,.09)!important;background:#fff!important;transition:transform .28s cubic-bezier(.2,.7,.2,1),box-shadow .28s,border-color .28s;will-change:transform}',
'.elp-card:hover{transform:translateY(-4px);box-shadow:0 18px 40px -22px rgba(10,10,10,.45);border-color:rgba(255,46,0,.45)!important}',
'.elp-card img{aspect-ratio:4/5;object-fit:cover;width:100%;display:block}',
'html.elp-dark .elp-card{background:#fff!important;border-color:#e6e6e6!important}',
'html.elp-dark .elp-card:hover{border-color:#b9b9b9!important;box-shadow:0 18px 40px -22px rgba(0,0,0,.9)}',
'#elp-promo{margin:34px 16px 8px;border-radius:24px;padding:30px 24px;background:radial-gradient(circle at 12% 0%,#3a0d05 0,#0a0a0a 62%);color:#fff;display:flex;flex-direction:column;gap:14px;align-items:flex-start;overflow:hidden;position:relative}',
'#elp-promo:after{content:"";position:absolute;inset:auto -40px -70px auto;width:220px;height:220px;border-radius:50%;background:radial-gradient(circle,#ff2e0055,transparent 70%)}',
'#elp-promo .eb{font-size:11.5px;letter-spacing:1px;font-weight:900;color:#ff7a58;max-width:100%;overflow-wrap:anywhere;line-height:1.7}',
'#elp-promo h3{margin:0;font-size:26px;line-height:1.3;font-weight:900}',
'#elp-promo p{margin:0;font-size:13px;line-height:1.9;color:#cfcac7;max-width:420px}',
'#elp-promo a{margin-top:4px;display:inline-flex;align-items:center;gap:8px;background:#FF2E00;color:#fff;font-weight:900;font-size:13px;padding:12px 22px;border-radius:999px;text-decoration:none;box-shadow:0 12px 28px -14px #ff2e00}',
'#elp-promo a:active{transform:scale(.97)}',
'html:not(.elp-dark) .min-h-0.bg-white{background:#F6F5F2!important}',
'html.elp-dark .elp-card,html.elp-dark .elp-card *{color:#111!important}',
'html.elp-dark .elp-card .text-white,html.elp-dark .elp-card .text-white *{color:#fff!important}',
'html.elp-dark h1,html.elp-dark h2,html.elp-dark h3,html.elp-dark header a,html.elp-dark header button{color:#111!important}',
'html.elp-dark .elp-card button[aria-label="Wishlist"]{background:#ececec!important;border-color:#d8d8d8!important}',
'html.elp-dark .elp-card .elp-price{color:#FF5A36!important}',
'.elp-price{color:#FF2E00!important;font-weight:900!important;letter-spacing:-.2px}',
'html.elp-dark .elp-price{color:#FF5A36!important}'
].join('\n');
function style(){if(document.getElementById('elp-design'))return;var s=document.createElement('style');s.id='elp-design';s.textContent=CSS;document.head.appendChild(s)}
function tag(){
 var imgs=document.querySelectorAll('main img'),i,el,card,k,t,ok,w;
 var all=document.querySelectorAll('.elp-card');
 for(i=0;i<all.length;i++)all[i].classList.remove('elp-card');
 for(i=0;i<imgs.length;i++){
  el=imgs[i];card=el.parentElement;ok=null;
  for(k=0;k<4&&card;k++){
   t=card.innerText||'';
   w=card.getBoundingClientRect().width;
   if(t.indexOf('\u062c.\u0645')>-1&&t.length<140&&card.querySelectorAll('img').length===1&&!card.querySelector('h2')&&w>0&&w<620){ok=card;break;}
   card=card.parentElement;
  }
  if(ok&&ok!==document.body&&ok!==document.documentElement)ok.classList.add('elp-card');
 }
}
function price(){
 var cards=document.querySelectorAll('.elp-card'),i,j,els;
 for(i=0;i<cards.length;i++){els=cards[i].querySelectorAll('span,div,p,b,strong');
  for(j=0;j<els.length;j++){if(els[j].children.length)continue;
   if(/^[\d\u0660-\u0669,\u066c.]+\s*\u062c\.?\u0645$/.test((els[j].textContent||'').trim())){els[j].classList.add('elp-price');break;}}}
}
function promo(){
 if(document.getElementById('elp-promo'))return;
 var f=document.querySelector('footer');if(!f)return;
 var d=document.createElement('section');d.id='elp-promo';d.setAttribute('dir','rtl');
 d.innerHTML='<div class="eb">ستايل الشارع المصري</div><h3>خليك مختلف مع ELPOP</h3><p>قطع ستريت وير بقصات أوفرسايز وخامات ثقيلة، وطلب سهل مع الدفع عند الاستلام في كل محافظات مصر.</p><a href="#products">تسوق المجموعة</a>';
 f.parentNode.insertBefore(d,f);
}
function pass(){style();tag();price();promo()}
pass();setTimeout(pass,900);setTimeout(pass,2200);
new MutationObserver(pass).observe(document.documentElement,{childList:true,subtree:true});
setInterval(pass,1800);
})();
/* ELPOP motion pack from reference videos: fly-to-cart, press response, premium card edge. */
(function(){
if(window.__ELP_MOTION)return;window.__ELP_MOTION=1;
var CSS=[
'@keyframes elpShake{0%,100%{transform:translateX(0)}20%{transform:translateX(-3px)}60%{transform:translateX(3px)}}',
'@keyframes elpPop{0%{transform:scale(.94)}60%{transform:scale(1.03)}100%{transform:scale(1)}}',
'.elp-fly{position:fixed;z-index:2147482000;border-radius:12px;object-fit:cover;pointer-events:none;transition:transform .62s cubic-bezier(.5,-0.1,.6,1),opacity .62s ease-in;will-change:transform,opacity}',
'.elp-shake{animation:elpShake .32s ease-in-out}',
'.elp-pop{animation:elpPop .34s cubic-bezier(.2,.8,.2,1)}',
'.elp-card{transition:transform .28s cubic-bezier(.2,.7,.2,1),box-shadow .28s,border-color .28s}',
'.elp-card:hover{box-shadow:0 0 0 1px rgba(255,46,0,.35),0 22px 44px -26px rgba(255,46,0,.45)}'
].join('\n');
function style(){if(document.getElementById('elp-motion'))return;var s=document.createElement('style');s.id='elp-motion';s.textContent=CSS;document.head.appendChild(s)}
function cartTarget(){
 var els=document.querySelectorAll('button,a,[role=button]'),i,el,t;
 for(i=0;i<els.length;i++){el=els[i];t=((el.innerText||'')+' '+(el.getAttribute('aria-label')||'')+' '+(el.title||'')).trim();
  if(/السلة|سلة|carte|cart/i.test(t)&&el.getBoundingClientRect().top>window.innerHeight*0.5)return el;}
 for(i=0;i<els.length;i++){el=els[i];t=((el.innerText||'')+' '+(el.getAttribute('aria-label')||'')).trim();
  if(/السلة|سلة|cart/i.test(t))return el;}
 return null;
}
function pickImg(btn,card){
 var img=card?card.querySelector('img'):null;if(img)return img;
 var bt=btn.getBoundingClientRect().top,best=null,bestA=0,list=document.querySelectorAll('img');
 for(var i=0;i<list.length;i++){var r=list[i].getBoundingClientRect();
  if(r.width<110||r.height<110)continue;if(r.top>bt+30)continue;
  var a=r.width*r.height;if(a>bestA){bestA=a;best=list[i];}}
 return best;
}
document.addEventListener('click',function(e){
 var b=e.target.closest&&e.target.closest('button');if(!b)return;
 var label=(b.innerText||'').trim();
 if(!/أضف للسلة/.test(label))return;
 var card=b.closest('.elp-card');
 var old=b.innerText;b.classList.add('elp-shake');
 setTimeout(function(){b.classList.remove('elp-shake')},360);
 if(b.dataset.elpBusy)return;b.dataset.elpBusy='1';
 setTimeout(function(){try{b.innerText='تمت الإضافة ✓';b.classList.add('elp-pop');setTimeout(function(){b.innerText=old;b.classList.remove('elp-pop');delete b.dataset.elpBusy},1500)}catch(x){}},60);
},true);
style();
})();
/* ELPOP reference effects: Hero card->product transition, circular theme reveal, Arabic eyebrows. */
(function(){
if(window.__ELP_FX2)return;window.__ELP_FX2=1;
var de=document.documentElement;
var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var CSS=[
'.elp-hero-fly{position:fixed;object-fit:cover;z-index:99998;pointer-events:none;will-change:left,top,width,height;box-shadow:0 24px 60px -30px rgba(0,0,0,.55)}'
].join('\n');
function style(){if(document.getElementById('elp-fx2'))return;var s=document.createElement('style');s.id='elp-fx2';s.textContent=CSS;document.head.appendChild(s)}
function heroFly(card,img){
 var r=img.getBoundingClientRect();
 if(r.width<120||r.height<120)return;
 var c=document.createElement('img');
 c.src=img.currentSrc||img.src;c.className='elp-hero-fly';c.alt='';
 c.style.left=r.left+'px';c.style.top=r.top+'px';c.style.width=r.width+'px';c.style.height=r.height+'px';
 c.style.borderRadius=getComputedStyle(card).borderRadius||'14px';
 c.style.transition='left .42s cubic-bezier(.22,.8,.28,1),top .42s cubic-bezier(.22,.8,.28,1),width .42s cubic-bezier(.22,.8,.28,1),height .42s cubic-bezier(.22,.8,.28,1),border-radius .42s';
 document.body.appendChild(c);
 var t0=Date.now();
 var iv=setInterval(function(){
  var cands=[];
  var all=document.querySelectorAll('img');
  for(var i=0;i<all.length;i++){var im=all[i];if(im===c)continue;
   if(im.closest('.elp-card'))continue;if(im.closest('.elpop-rail'))continue;
   var q=im.getBoundingClientRect();
   if(q.width>=240&&q.height>=240&&q.top<520&&q.top>-80)cands.push(im);}
  var late=Date.now()-t0>1300;
  if(!cands.length&&!late)return;
  clearInterval(iv);
  var t=cands[0];
  if(!t){c.remove();return;}
  var q=t.getBoundingClientRect();
  t.style.opacity='0';
  c.style.left=q.left+'px';c.style.top=q.top+'px';c.style.width=q.width+'px';c.style.height=q.height+'px';c.style.borderRadius='0px';
  setTimeout(function(){t.style.opacity='';c.remove()},460);
 },40);
}
document.addEventListener('click',function(e){
 var card=e.target.closest?e.target.closest('.elp-card'):null;
 if(card&&!RM){
  var img=card.querySelector('img');
  if(img&&!card.querySelector('.elp-price')===false)heroFly(card,img);
 }
},true);
var MAP={'MOST WANTED':'من التشكيلة','FRESH DROP':'إصدار جديد','BEST SELLERS':'من التشكيلة','NEW ARRIVALS':'وصل حديثاً'};
function arabic(){
 var els=document.querySelectorAll('span,p,div,h1,h2,h3,a');
 for(var i=0;i<els.length;i++){var el=els[i];if(el.children.length)continue;
  var t=(el.textContent||'').trim();
  if(MAP[t])el.textContent=MAP[t];}
}
style();arabic();setTimeout(arabic,1200);setTimeout(arabic,2600);
var q=0;
new MutationObserver(function(){if(q)return;q=1;requestAnimationFrame(function(){q=0;arabic()})}).observe(document.body,{childList:true,subtree:true});
})();
/* ELPOP effects 3: staggered card reveal (80ms), category tile container expansion. */
(function(){
if(window.__ELP_FX3)return;window.__ELP_FX3=1;
var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
if(RM||!window.IntersectionObserver)return;
var CSS=[
'.elp-pre{opacity:0;transform:translateY(16px)}',
'.elp-in{opacity:1;transform:none;transition:opacity .42s ease,transform .42s cubic-bezier(.2,.8,.2,1)}',
'.elp-expand{position:fixed;z-index:2147482000;background:#111;pointer-events:none;border-radius:14px;transition:left .45s cubic-bezier(.3,.7,.2,1),top .45s cubic-bezier(.3,.7,.2,1),width .45s cubic-bezier(.3,.7,.2,1),height .45s cubic-bezier(.3,.7,.2,1),border-radius .45s,opacity .3s}'
].join('\n');
var st=document.createElement('style');st.id='elp-fx3';st.textContent=CSS;document.head.appendChild(st);
var queue=[],timer=0;
function flush(){timer=0;var n=0;queue.forEach(function(el){setTimeout(function(){el.classList.add('elp-in')},n*80);n++});queue=[]}
var io=new IntersectionObserver(function(es){
 es.forEach(function(e){if(e.isIntersecting){io.unobserve(e.target);queue.push(e.target);if(!timer)timer=setTimeout(flush,30)}});
},{threshold:.08});
function tag(){
 var cs=document.querySelectorAll('.elp-card');
 for(var i=0;i<cs.length;i++){var c=cs[i];if(c.dataset.elpS)continue;
  c.dataset.elpS='1';
  var r=c.getBoundingClientRect();
  if(r.top<window.innerHeight&&r.bottom>0&&window.scrollY<50&&false){continue}
  c.classList.add('elp-pre');io.observe(c);
  (function(el){setTimeout(function(){el.classList.add('elp-in')},3000)})(c);
 }
}
tag();setTimeout(tag,900);setTimeout(tag,2200);
var q=0;new MutationObserver(function(){if(q)return;q=1;requestAnimationFrame(function(){q=0;tag()})}).observe(document.body,{childList:true,subtree:true});
document.addEventListener('click',function(e){
 var a=e.target.closest?e.target.closest('a,button,[role=button]'):null;
 if(!a||!/تسوق المجموعة/.test(a.innerText||''))return;
 var tile=a;for(var k=0;k<5&&tile.parentElement;k++){var rr=tile.getBoundingClientRect();if(rr.width>140&&rr.height>160)break;tile=tile.parentElement}
 var r=tile.getBoundingClientRect();
 var d=document.createElement('div');d.className='elp-expand';
 d.style.left=r.left+'px';d.style.top=r.top+'px';d.style.width=r.width+'px';d.style.height=r.height+'px';
 document.body.appendChild(d);
 requestAnimationFrame(function(){requestAnimationFrame(function(){d.style.left='0px';d.style.top='0px';d.style.width='100vw';d.style.height='100vh';d.style.borderRadius='0px'})});
 setTimeout(function(){d.style.opacity='0'},480);
 setTimeout(function(){d.remove()},820);
},true);
})();
