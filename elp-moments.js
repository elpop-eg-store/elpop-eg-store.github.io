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
