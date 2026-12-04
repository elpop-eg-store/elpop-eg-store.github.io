/* ELPOP try-on hero (2026-12-04). Real product list; flat photos are cut out in the browser and worn on a real person photo (Pexels). */
(function(){
var sec=document.getElementById('tryhero');if(!sec)return;
var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var F={sh:62,wa:46,hp:52,yS:100,yW:222,yH:256,yF:528,hr:26};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]})}
function money(n){return Number(n||0).toLocaleString('en-US')+' EGP'}
function all(){var l=null;try{l=JSON.parse(localStorage.getItem('elpop_products_v1'))}catch(e){}return (l&&l.length?l:(window.ELPOP_SEED||[])).filter(function(p){return p&&p.img})}
function kind(p){var n=String(p.name||'');if(/بنطلون|بنطال|شورت|جينز|سروال/.test(n))return 'bottom';if(/طقم|لوك/.test(n))return null;if(/تيشيرت|تيشرت|هودي|جاكيت|قميص|سويت|بلوفر|جاكت/.test(n))return 'top';return null}
function cut(c){
  var w=c.width,h=c.height,ctx=c.getContext('2d'),d;try{d=ctx.getImageData(0,0,w,h)}catch(e){return null}
  var px=d.data,sr=0,sg=0,sb=0,n=0,x,y,o;
  var bi=[];for(x=0;x<w;x++){bi.push(x);bi.push((h-1)*w+x)}for(y=0;y<h;y++){bi.push(y*w);bi.push(y*w+w-1)}
  bi.forEach(function(i){sr+=px[i*4];sg+=px[i*4+1];sb+=px[i*4+2];n++});sr/=n;sg/=n;sb/=n;var T2=44*44*3;
  function isBg(i){o=i*4;var a=px[o]-sr,b=px[o+1]-sg,e=px[o+2]-sb;return a*a+b*b+e*e<T2}
  var dev=0;bi.forEach(function(i){if(!isBg(i))dev++});if(dev/bi.length>.015)return null;
  var seen=new Uint8Array(w*h),st=bi.filter(isBg),i,rm=0;
  while(st.length){i=st.pop();if(seen[i])continue;seen[i]=1;px[i*4+3]=0;rm++;var ix=i%w,iy=(i-ix)/w;
    if(ix+1<w&&isBg(i+1))st.push(i+1);if(ix>0&&isBg(i-1))st.push(i-1);if(iy+1<h&&isBg(i+w))st.push(i+w);if(iy>0&&isBg(i-w))st.push(i-w)}
  if(rm<w*h*.2||rm>w*h*.8)return null;
  var x0=w,x1=0,y0=h,y1=0;
  for(y=0;y<h;y++)for(x=0;x<w;x++)if(px[(y*w+x)*4+3]>0){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  ctx.putImageData(d,0,0);var cw=x1-x0+1,ch=y1-y0+1;if(cw<20||ch<20)return null;
  var o2=document.createElement('canvas');o2.width=cw;o2.height=ch;o2.getContext('2d').drawImage(c,x0,y0,cw,ch,0,0,cw,ch);
  return {url:o2.toDataURL('image/png'),ar:cw/ch};
}
function prep(p){return new Promise(function(res){var kd=kind(p);if(!kd){res(null);return}
  var im=new Image();im.crossOrigin='anonymous';
  im.onload=function(){var s=Math.min(1,360/im.naturalWidth),c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*s);c.height=Math.round(im.naturalHeight*s);
    c.getContext('2d').drawImage(im,0,0,c.width,c.height);var r=null;try{r=cut(c)}catch(e){}res(r?{p:p,kind:kd,url:r.url,ar:r.ar}:null)};
  im.onerror=function(){res(null)};im.src=p.img})}
var PH={
 man:{id:'8159073',who:'Nyara Aquino',dw:900,dh:900,x0:199,y0:0,cw:482,ch:900,top:{cx:438,y:182,w:272,h:320},bot:{cx:445,y:428,h:370,w:215}},
 woman:{id:'17745197',who:'Dmitriy Steinke',dw:875,dh:1313,x0:209,y0:330,cw:482,ch:900,top:{cx:452,y:532,w:218,h:210},bot:{cx:452,y:700,h:400,w:165}},
 kid:{id:'14571337',who:'Vika Glitter',dw:876,dh:1312,x0:156,y0:140,cw:568,ch:1060,top:{cx:455,y:322,w:232,h:340},bot:{cx:445,y:650,h:430,w:190}}
};
function phUrl(k){return 'https://images.pexels.com/photos/'+PH[k].id+'/pexels-photo-'+PH[k].id+'.jpeg?auto=compress&cs=tinysrgb&w=900'}
function phHtml(k){var f=PH[k];return '<div class="ph"><img alt="" draggable="false" src="'+phUrl(k)+'" style="width:'+(f.dw/f.cw*100)+'%;height:'+(f.dh/f.ch*100)+'%;left:'+(-f.x0/f.cw*100)+'%;top:'+(-f.y0/f.ch*100)+'%"></div>'}
function gboxP(k,slot,ar){var f=PH[k],b=f[slot==='top'?'top':'bot'],w,h;
 if(slot==='top'){w=b.w;h=w/ar;if(h>b.h){h=b.h;w=h*ar}}else{h=b.h;w=h*ar;if(w>b.w){w=b.w;h=w/ar}}
 return {x:(b.cx-w/2-f.x0)/f.cw*300,y:(b.y-f.y0)/f.ch*560,w:w/f.cw*300,h:h/f.ch*560}}

function bodySvg(){return phHtml('man')}
function gbox(kd,ar){return gboxP('man',kd,ar)}
var ARW='<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M14 8H3M7 4L3 8l4 4"/></svg>';
var items=[],cur=0,busy=false,queued=null,timer=0,holdUntil=0,L={},els={};
function build(){
  sec.innerHTML='<div class="th-fig">'+bodySvg()+'</div><div class="th-copy"><span class="th-eye">جرّب القطعة عليه</span><div class="th-mask th-tm"><h2 class="th-title"></h2></div><div class="th-mask th-pm"><div class="th-price"></div></div><a class="th-shop" href="#shop">تسوق دلوقتي '+ARW+'</a></div>'
  +'<div class="th-rail"></div><div class="th-dashes"></div>'
  +'<div class="th-pill"><img alt=""><div class="th-meta"><b></b><small></small></div><div class="th-pp"></div><button type="button" class="th-add">أضف للسلة</button></div>'
  +'<div class="th-hint">اسحب لتتصفح</div><p class="th-note">صورة الشخص من Pexels والتلبيس تقريبي والقطع عينات تجريبية، مش منتجات ELPOP الحقيقية. <a class="th-cr" href="https://www.pexels.com/photo/8159073/" target="_blank" rel="noopener">Photo: Nyara Aquino / Pexels</a></p><div class="th-tiles"></div>';
  els.fig=sec.querySelector('.th-fig');els.copy=sec.querySelector('.th-copy');els.eye=sec.querySelector('.th-eye');
  els.tm=sec.querySelector('.th-tm');els.pm=sec.querySelector('.th-pm');els.title=sec.querySelector('.th-title');els.price=sec.querySelector('.th-price');els.shop=sec.querySelector('.th-shop');
  els.rail=sec.querySelector('.th-rail');els.dashes=sec.querySelector('.th-dashes');els.pill=sec.querySelector('.th-pill');els.pimg=els.pill.querySelector('img');
  els.pb=els.pill.querySelector('b');els.ps=els.pill.querySelector('small');els.pp=els.pill.querySelector('.th-pp');els.add=els.pill.querySelector('.th-add');els.hint=sec.querySelector('.th-hint');els.note=sec.querySelector('.th-note');
  els.wear=items.map(function(it,i){var im=document.createElement('img');im.className='th-wear'+(i===cur?' on':'');im.alt='';im.src=it.url;els.fig.appendChild(im);return im});
  els.dashes.innerHTML=items.map(function(_,i){return '<i></i>'}).join('');
  els.add.addEventListener('click',function(){if(window.addToCart)window.addToCart(items[cur].p.id)});
}
function layout(){
  var W=sec.clientWidth,H=sec.clientHeight,m=W<820,u=m?W/390:Math.min(W/1440,H/900);var HDR=60,PB=m?96:Math.max(52*u,100),PH=m?58:60*u;L={W:W,H:H,m:m,u:u,PB:PB};var MID=(H+HDR)/2;
  var figH,figW,figT,cT;
  if(!m){
    var cs=els.copy.style;cs.right=(42*u)+'px';cs.left='auto';cs.top=(MID-183*u)+'px';
    els.eye.style.cssText='font-size:'+(11.4*u)+'px;letter-spacing:.04em';
    els.tm.style.marginTop=(16*u)+'px';els.title.style.fontSize=(46*u)+'px';
    els.pm.style.marginTop=(12*u)+'px';els.price.style.fontSize=(26.5*u)+'px';
    els.shop.style.cssText='margin-top:'+(26*u)+'px;height:'+(42*u)+'px;padding:0 '+(20*u)+'px;font-size:'+(14.5*u)+'px';
    cT=HDR+8;figH=H-PB-PH-14-cT;
  }else{
    var cs2=els.copy.style;cs2.right='20px';cs2.left='20px';cs2.top=(HDR+14)+'px';
    els.eye.style.cssText='font-size:10.5px';els.tm.style.marginTop='8px';els.title.style.fontSize='clamp(28px,8vw,36px)';
    els.pm.style.marginTop='6px';els.price.style.fontSize='19px';els.shop.style.cssText='margin-top:12px;height:38px;padding:0 16px;font-size:13.5px';
    var bt=els.shop.offsetTop+38+8;cT=Math.max(bt,HDR+130);figH=H-PB-PH-10-cT;
  }
  figW=figH*300/560;figT=cT;L.fig={x:(W-figW)/2,y:figT,w:figW,h:figH};
  var fs=els.fig.style;fs.left=L.fig.x+'px';fs.top=figT+'px';fs.width=figW+'px';fs.height=figH+'px';
  items.forEach(function(it,i){var b=gbox(it.kind,it.ar),e=els.wear[i];e.style.left=(b.x/300*100)+'%';e.style.top=(b.y/560*100)+'%';e.style.width=(b.w/300*100)+'%';e.style.height=(b.h/560*100)+'%'});
  var ps=els.pill.style;
  if(!m){ps.width=(474*u)+'px';ps.height=(60*u)+'px';ps.bottom=PB+'px';ps.borderRadius=(10*u)+'px';ps.padding='0 '+(12*u)+'px 0 '+(10*u)+'px';ps.left='50%';ps.right='auto';
    els.pimg.style.cssText='width:'+(42*u)+'px;height:'+(42*u)+'px;border-radius:'+(4*u)+'px';els.pill.querySelector('.th-meta').style.cssText='margin-right:'+(15*u)+'px';
    els.pb.style.fontSize=(13*u)+'px';els.ps.style.fontSize=(11.5*u)+'px';els.pp.style.cssText='font-size:'+(14*u)+'px;margin:0 '+(25*u)+'px 0 0';
    els.add.style.cssText='height:'+(40*u)+'px;padding:0 '+(15*u)+'px;font-size:'+(14*u)+'px;border-radius:'+(6*u)+'px';
    els.hint.style.cssText='left:'+(44*u)+'px;bottom:'+(66*u)+'px;font-size:'+(14.5*u)+'px';els.note.style.bottom=(14*u)+'px';
  }else{ps.width='auto';ps.left='12px';ps.right='12px';ps.transform='none';ps.height='58px';ps.bottom=PB+'px';ps.borderRadius='12px';ps.padding='0 10px';
    els.pimg.style.cssText='width:40px;height:40px;border-radius:6px';els.pill.querySelector('.th-meta').style.cssText='margin-right:12px';
    els.pb.style.fontSize='12px';els.ps.style.fontSize='11px';els.pp.style.cssText='font-size:13px;margin:0 10px 0 0';els.add.style.cssText='height:40px;padding:0 13px;font-size:13px;border-radius:8px';
    els.hint.style.display='none';els.note.style.bottom=(PB+PH+4)+'px';els.note.style.fontSize='9.5px'}
  if(!m)els.pill.style.transform='translateX(-50%)';
  L.pack={h:m?150*u*0.9:289*u};L.cy=m?(cT+0.40*figH):(MID-13*u);
  var ds=els.dashes.style;ds.gap=(m?4:5*u)+'px';ds.left=(m?20:348*u)+'px';ds.top=(m?L.cy+0.5*L.pack.h+14:(MID+190*u))+'px';
  [].forEach.call(els.dashes.children,function(d){d.style.height=(m?2:2*u)+'px';d.style.width=(d.classList.contains('on')?(m?18:20*u):(m?5:5*u))+'px'});
}
function pw(it){return Math.min(L.pack.h*it.ar,300*L.u)}
function slotLeft(slot,w){return (slot===0?(L.m?102:393)*L.u:(L.m?10:120)*L.u)-w}
function slotTop(h){return L.cy-h/2}
function mkPack(idx,slot){var it=items[idx],w=pw(it),h=L.pack.h,e=document.createElement('img');e.className='th-pack';e.src=it.url;e.alt=it.p.name;e.draggable=false;
  e.style.cssText='width:'+w+'px;height:'+h+'px;left:'+slotLeft(slot,w)+'px;top:'+slotTop(h)+'px;object-fit:contain';e.dataset.idx=idx;e.dataset.slot=slot;
  e.addEventListener('click',function(){if(dragged)return;user();goTo(idx)});e.addEventListener('pointerenter',function(){hover++});e.addEventListener('pointerleave',function(){hover=Math.max(0,hover-1)});return e}
var hover=0,pressed=false,dragged=false,vis=true,inView=false;
function buildRail(anim){els.rail.innerHTML='';var n=items.length,slots=Math.min(2,n-1);
  for(var s=0;s<slots;s++){var e=mkPack((cur+1+s)%n,s);els.rail.appendChild(e);
    if(anim&&!RM)e.animate([{transform:'translateX(-'+(45*L.u)+'px)',opacity:0},{transform:'none',opacity:1}],{duration:350,easing:'cubic-bezier(.22,.61,.36,1)'})}
  [].forEach.call(els.dashes.children,function(d,i){d.classList.toggle('on',i===cur);d.style.width=(i===cur?(L.m?18:20*L.u):(L.m?5:5*L.u))+'px'})}
function setPill(i){var it=items[i];els.pimg.src=it.url;els.pb.textContent=it.p.name;els.ps.textContent=it.p.cat||'';els.pp.textContent=money(it.p.price)}
function setText(i){var it=items[i];els.title.textContent=it.p.name;els.price.textContent=money(it.p.price)}
function swap(t){
  var A=cur;if(t===A)return;
  if(RM){cur=t;els.wear.forEach(function(w,i){w.classList.toggle('on',i===t)});setText(t);buildRail(false);setPill(t);return}
  busy=true;var tm=els.tm,pm=els.pm;
  var wa=els.wear[A],wt=els.wear[t];wa.style.zIndex=1;wt.style.zIndex=2;
  var oldT=els.title,oldP=els.price;
  // title and price roll: clone old to absolute, animate out; new in
  function roll(mask,node,txt){var old=node.cloneNode(true);old.classList.add('abs');old.style.position='absolute';old.style.top='0';old.style.right='0';mask.appendChild(old);
    node.textContent=txt;old.animate([{transform:'translateY(0)'},{transform:'translateY(-105%)'}],{duration:250,delay:100,easing:'cubic-bezier(.55,0,.8,.3)',fill:'forwards'}).onfinish=function(){old.remove()};
    node.animate([{transform:'translateY(105%)'},{transform:'translateY(0)'}],{duration:450,delay:350,easing:'cubic-bezier(.22,.61,.36,1)',fill:'backwards'})}
  roll(tm,els.title,items[t].p.name);roll(pm,els.price,money(items[t].p.price));
  // rail packs fade (flyer excluded)
  var rp=[].slice.call(els.rail.children),fly=rp.filter(function(e){return +e.dataset.idx===t})[0],dir=1;
  rp.forEach(function(e){if(e!==fly)e.animate([{opacity:1},{opacity:0}],{duration:200,delay:100,fill:'forwards'})});
  var it=items[t],b=gbox(it.kind,it.ar),F0=L.fig,sc=F0.w/300;
  var tw=b.w*sc,th=b.h*sc,tcx=F0.x+(b.x+b.w/2)*sc,tcy=F0.y+(b.y+b.h/2)*sc+th*.06;
  var fl;
  if(fly){var r=fly.getBoundingClientRect(),sr=sec.getBoundingClientRect();fl=fly.cloneNode(true);fl.className='th-fly';fl.style.left=(r.left-sr.left)+'px';fl.style.top=(r.top-sr.top)+'px';fl.style.width=r.width+'px';fl.style.height=r.height+'px';fl.style.opacity=1;fly.remove()}
  else{var w0=pw(it),h0=L.pack.h;fl=document.createElement('img');fl.className='th-fly';fl.src=it.url;fl.alt='';fl.style.cssText='object-fit:contain;width:'+w0+'px;height:'+h0+'px;left:'+slotLeft(0,w0)+'px;top:'+slotTop(h0)+'px'}
  fl.style.objectFit='contain';sec.appendChild(fl);
  var fw=parseFloat(fl.style.width),fh=parseFloat(fl.style.height),fx=parseFloat(fl.style.left)+fw/2,fy=parseFloat(fl.style.top)+fh/2;
  var k=Math.min(.86*tw/fw,.86*th/fh);
  fl.animate([{transform:'translate(0,0) scale(1)'},{transform:'translate('+(tcx-fx)+'px,'+(tcy-fy)+'px) scale('+k+')'}],{duration:950,delay:60,easing:'cubic-bezier(.22,.9,.3,1)',fill:'forwards'});
  fl.animate(fly?[{opacity:1,offset:0},{opacity:1,offset:.45},{opacity:.6,offset:.72},{opacity:0,offset:1}]:[{opacity:0,offset:0},{opacity:1,offset:.18},{opacity:.6,offset:.72},{opacity:0,offset:1}],{duration:1010,delay:60,easing:'ease-in-out',fill:'forwards'}).onfinish=function(){fl.remove()};
  wt.classList.add('on');
  var wan=wt.animate([{opacity:0},{opacity:1}],{duration:760,delay:420,easing:'cubic-bezier(.45,0,.25,1)',fill:'both'});
  wan.onfinish=function(){wa.classList.remove('on');wa.style.zIndex=''};
  setTimeout(function(){cur=t;buildRail(true);
    var meta=[els.pimg,els.pb,els.ps,els.pp];meta.forEach(function(e){e.animate([{opacity:1},{opacity:0}],{duration:150,fill:'forwards'})});
    setTimeout(function(){setPill(t);meta.forEach(function(e){e.animate([{opacity:0},{opacity:1}],{duration:150,fill:'forwards'})})},150)},600);
  setTimeout(function(){busy=false;wt.getAnimations().forEach(function(a){a.cancel()});[].forEach.call(els.wear,function(w,i){w.classList.toggle('on',i===cur)});
    if(queued!=null){var q=queued;queued=null;swap(q)}else schedule(2000)},1200);
}
function goTo(t){var n=items.length;t=(t%n+n)%n;if(busy){queued=(t===cur?null:t);return}swap(t)}
function step(d){var n=items.length,base=(busy&&queued!=null)?queued:cur;goTo((base+d+n)%n)}
function user(){holdUntil=Date.now()+6000}
function paused(){return hover>0||pressed||!vis||!inView||document.hidden}
function schedule(ms){clearTimeout(timer);if(RM)return;timer=setTimeout(function(){if(busy)return;if(paused()||Date.now()<holdUntil){schedule(400);return}step(1)},ms)}
function tiles(){if(RM)return;var cols=L.m?5:10,rows=L.m?9:6,n=cols*rows,box=sec.querySelector('.th-tiles');box.style.gridTemplateColumns='repeat('+cols+',1fr)';box.style.gridTemplateRows='repeat('+rows+',1fr)';
  var ord=[],i,j,t;for(i=0;i<n;i++){ord.push(i);box.appendChild(document.createElement('i'))}
  for(i=n-1;i>0;i--){j=Math.floor(Math.random()*(i+1));t=ord[i];ord[i]=ord[j];ord[j]=t}
  var t0=performance.now(),k=0;(function f(){var el=performance.now()-t0,upto=Math.min(n,Math.ceil(el/600*n));for(;k<upto;k++)box.children[ord[k]].style.visibility='hidden';if(k<n&&el<1000)requestAnimationFrame(f);else box.remove()})()}
function bind(){
  var sx=0,sy=0,st=0;
  sec.addEventListener('pointerdown',function(e){if(e.target.closest('button,a'))return;pressed=true;dragged=false;sx=e.clientX;sy=e.clientY;st=1});
  window.addEventListener('pointerup',function(e){if(!st)return;st=0;pressed=false;var dx=e.clientX-sx,dy=e.clientY-sy;
    if(Math.abs(dx)>40&&Math.abs(dx)>=Math.abs(dy)){dragged=true;user();step(dx<0?1:-1);setTimeout(function(){dragged=false},50)}});
  window.addEventListener('pointercancel',function(){st=0;pressed=false});
  document.addEventListener('keydown',function(e){if(!inView||e.target.closest&&e.target.closest('input,textarea,select'))return;
    var k=e.key,nx=['ArrowRight','ArrowDown','PageDown'],pv=['ArrowLeft','ArrowUp','PageUp'];
    if(nx.indexOf(k)>-1||pv.indexOf(k)>-1){var r=sec.getBoundingClientRect();if(r.top>innerHeight*.5||r.bottom<innerHeight*.5)return;e.preventDefault();user();step(nx.indexOf(k)>-1?1:-1)}});
  [els.pill,els.shop].forEach(function(e){e.addEventListener('pointerenter',function(){hover++});e.addEventListener('pointerleave',function(){hover=Math.max(0,hover-1)})});
  sec.addEventListener('pointerleave',function(){hover=0});
  document.addEventListener('visibilitychange',function(){if(!document.hidden)schedule(2000)});
  window.addEventListener('resize',function(){layout();buildRail(false)});
  var first=true;if('IntersectionObserver'in window)new IntersectionObserver(function(es){inView=es[0].isIntersecting&&es[0].intersectionRatio>.35;if(inView){if(first){first=false;tiles();schedule(2600)}else schedule(1500)}},{threshold:[0,.35,.6]}).observe(sec);else{inView=true;tiles();schedule(2600)}
}
function init(){
  var A=all();Promise.all(A.map(prep)).then(function(r){items=r.filter(Boolean);
    if(items.length<2){sec.hidden=true;return}
    build();layout();setText(0);setPill(0);buildRail(false);bind();
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){layout()})})
}
init();
})();
