/* ELPOP glass bottom bar (mobile). No libraries. Proxies clicks to the existing header buttons. */
(function(){
if(window.__ELP_BAR)return;window.__ELP_BAR=1;
var de=document.documentElement;
var css='@media(min-width:1024px){#elp-bar{display:none!important}}'+
'@media(max-width:1023px){'+
'header button[aria-label="سلة التسوق"],header button[aria-label="المفضلة"],header button[aria-label="Search"],header button[aria-label="حسابي"],header button[aria-label="الوضع الليلي"]{display:none!important}'+
'body{padding-bottom:calc(92px + env(safe-area-inset-bottom,0px))}'+
'a.fixed.bottom-5,.fixed.bottom-5.end-5{bottom:calc(98px + env(safe-area-inset-bottom,0px))!important}}'+
'#elp-bar{position:fixed;z-index:38;left:14px;right:14px;bottom:calc(12px + env(safe-area-inset-bottom,0px));height:64px;display:flex;align-items:stretch;justify-content:space-around;direction:rtl;padding:6px;border-radius:32px;'+
'background:linear-gradient(180deg,rgba(255,255,255,.62),rgba(255,255,255,.38));-webkit-backdrop-filter:blur(22px) saturate(180%);backdrop-filter:blur(22px) saturate(180%);'+
'border:1px solid rgba(255,255,255,.7);box-shadow:0 10px 30px rgba(0,0,0,.18),inset 0 1px 0 rgba(255,255,255,.8),inset 0 -1px 0 rgba(0,0,0,.04);font-family:inherit}'+
'html.elp-dark #elp-bar{background:linear-gradient(180deg,rgba(60,60,64,.6),rgba(28,28,30,.46));border-color:rgba(255,255,255,.14);box-shadow:0 10px 30px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.18)}'+
'html.elp-lite #elp-bar{-webkit-backdrop-filter:none;backdrop-filter:none;background:rgba(255,255,255,.94)}html.elp-lite.elp-dark #elp-bar{background:rgba(34,34,36,.96)}'+
'#elp-bar button{position:relative;flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;border:0;background:transparent;color:#3a3a3c;border-radius:26px;font-size:10.5px;font-weight:700;line-height:1;padding:0;-webkit-tap-highlight-color:transparent}'+
'html.elp-dark #elp-bar button{color:#e5e5ea}'+
'#elp-bar button.on{color:#FF2E00;background:rgba(255,46,0,.1)}'+
'#elp-bar svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}'+
'#elp-bar .b{position:absolute;top:5px;left:50%;margin-left:5px;min-width:17px;height:17px;padding:0 4px;border-radius:9px;background:#FF2E00;color:#fff;font-size:10px;font-weight:800;display:none;align-items:center;justify-content:center;box-shadow:0 0 0 2px rgba(255,255,255,.85)}'+
'#elp-bar .b.s{display:flex}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
var P={home:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
search:'<circle cx="11" cy="11" r="7"/><path d="m21 21-4.5-4.5"/>',
heart:'<path d="M12 20.5s-7.5-4.6-9.4-9.1C1.3 8.3 3.3 5 6.6 5c2 0 3.3 1 5.4 3.1C14.1 6 15.4 5 17.4 5c3.3 0 5.3 3.3 4 6.4-1.9 4.5-9.4 9.1-9.4 9.1z"/>',
bag:'<path d="M5.5 8h13l1 12.5h-15z"/><path d="M9 8a3 3 0 0 1 6 0"/>',
moon:'<path d="M20 14.5A8.2 8.2 0 0 1 9.5 4 8.2 8.2 0 1 0 20 14.5z"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>'};
var items=[['home','الرئيسية',null],['search','بحث','Search'],['heart','المفضلة','المفضلة'],['bag','السلة','سلة التسوق'],['moon','الوضع','الوضع الليلي']];
var bar=document.createElement('div');bar.id='elp-bar';bar.setAttribute('role','navigation');bar.setAttribute('aria-label','الأدوات');
var els={};
items.forEach(function(it){var b=document.createElement('button');b.type='button';b.setAttribute('aria-label',it[1]);
 b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+P[it[0]]+'</svg><span>'+it[1]+'</span>'+((it[0]==='heart'||it[0]==='bag')?'<i class="b"></i>':'');
 b.addEventListener('click',function(){
  if(it[0]==='home'){var lg=document.querySelector('header button[aria-label^="ELPOP"]');if(lg)lg.click();scrollTo({top:0,behavior:'smooth'});return}
  var h=document.querySelector('header button[aria-label="'+it[2]+'"]');if(h)h.click();
  if(it[0]==='moon')setTimeout(sync,60)});
 els[it[0]]=b;bar.appendChild(b)});
document.body.appendChild(bar);
function cnt(l){var h=document.querySelector('header button[aria-label="'+l+'"]');if(!h)return'';var s=h.querySelector('span');return s?(s.textContent||'').trim():''}
var last={};
function sync(){
 [['heart','المفضلة'],['bag','سلة التسوق']].forEach(function(p){var n=cnt(p[1]),b=els[p[0]].querySelector('.b');
  if(last[p[0]]!==n){var first=last[p[0]]===undefined;last[p[0]]=n;b.textContent=n;b.classList.toggle('s',!!n&&n!=='0');
   if(!first&&n&&b.animate)b.animate([{transform:'scale(.4)'},{transform:'scale(1.35)',offset:.55},{transform:'scale(1)'}],{duration:380,easing:'ease-out'})}});
 var d=de.classList.contains('elp-dark');els.moon.querySelector('svg').innerHTML=d?P.sun:P.moon;
 els.home.classList.toggle('on',scrollY<60)}
var t=0;function q(){if(t)return;t=setTimeout(function(){t=0;sync()},200)}
new MutationObserver(q).observe(document.getElementById('root')||document.body,{childList:true,subtree:true,characterData:true});
new MutationObserver(q).observe(de,{attributes:true,attributeFilter:['class']});
addEventListener('scroll',q,{passive:true});
sync();
})();
