/* ELPOP dress-up room (2026-12-04): flat product photos are cut out in the browser and placed on a drawn mannequin.
   Approximate fit only. Photos that contain a person or a busy background are not dressable. */
(function(){
var root=document.getElementById('dress');if(!root)return;
var FIG={
 man:{sh:62,wa:46,hp:52,yS:100,yW:222,yH:256,yF:528,hr:26,s:1,lab:'رجل'},
 woman:{sh:52,wa:36,hp:56,yS:102,yW:210,yH:252,yF:528,hr:24,s:.97,lab:'ست'},
 kid:{sh:46,wa:40,hp:44,yS:104,yW:206,yH:236,yF:500,hr:32,s:.7,lab:'طفل'}
};
var fig='man',worn={top:null,bottom:null},cache={},msg='';
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]})}
function money(n){return Number(n||0).toLocaleString('en-US')+' EGP'}
function all(){var l=null;try{l=JSON.parse(localStorage.getItem('elpop_products_v1'))}catch(e){}return (l&&l.length?l:(window.ELPOP_SEED||[])).filter(function(p){return p&&p.img})}
function kind(p){var n=String(p.name||'');if(/بنطلون|بنطال|شورت|جينز|سروال/.test(n))return 'bottom';if(/طقم|لوك/.test(n))return null;if(/تيشيرت|تيشرت|هودي|جاكيت|قميص|سويت|بلوفر|جاكت/.test(n))return 'top';return null}
function cut(c){
  var w=c.width,h=c.height,ctx=c.getContext('2d'),d;try{d=ctx.getImageData(0,0,w,h)}catch(e){return null}
  var px=d.data,sr=0,sg=0,sb=0,n=0,x,y,o;
  function add(i){sr+=px[i*4];sg+=px[i*4+1];sb+=px[i*4+2];n++}
  var bi=[];for(x=0;x<w;x++){bi.push(x);bi.push((h-1)*w+x)}for(y=0;y<h;y++){bi.push(y*w);bi.push(y*w+w-1)}
  bi.forEach(add);sr/=n;sg/=n;sb/=n;var T2=44*44*3;
  function isBg(i){o=i*4;var a=px[o]-sr,b=px[o+1]-sg,e=px[o+2]-sb;return a*a+b*b+e*e<T2}
  var dev=0;bi.forEach(function(i){if(!isBg(i))dev++});
  if(dev/bi.length>.015)return null;
  var seen=new Uint8Array(w*h),st=bi.filter(isBg),i,rm=0;
  while(st.length){i=st.pop();if(seen[i])continue;seen[i]=1;px[i*4+3]=0;rm++;var ix=i%w,iy=(i-ix)/w;
    if(ix+1<w&&isBg(i+1))st.push(i+1);if(ix>0&&isBg(i-1))st.push(i-1);if(iy+1<h&&isBg(i+w))st.push(i+w);if(iy>0&&isBg(i-w))st.push(i-w)}
  if(rm<w*h*.2||rm>w*h*.8)return null;
  var x0=w,x1=0,y0=h,y1=0;
  for(y=0;y<h;y++)for(x=0;x<w;x++)if(px[(y*w+x)*4+3]>0){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  ctx.putImageData(d,0,0);
  var cw=x1-x0+1,ch=y1-y0+1;if(cw<20||ch<20)return null;
  var o2=document.createElement('canvas');o2.width=cw;o2.height=ch;o2.getContext('2d').drawImage(c,x0,y0,cw,ch,0,0,cw,ch);
  return {url:o2.toDataURL('image/png'),ar:cw/ch};
}
function prep(p){
  var k=String(p.id);if(cache[k])return cache[k];
  cache[k]=new Promise(function(res){
    var kd=kind(p);if(!kd){res({ok:false,why:'set'});return}
    var im=new Image();im.crossOrigin='anonymous';
    im.onload=function(){var s=Math.min(1,360/im.naturalWidth),c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*s);c.height=Math.round(im.naturalHeight*s);
      c.getContext('2d').drawImage(im,0,0,c.width,c.height);var r=null;try{r=cut(c)}catch(e){}
      res(r?{ok:true,kind:kd,url:r.url,ar:r.ar}:{ok:false,why:'bg'})};
    im.onerror=function(){res({ok:false,why:'bg'})};im.src=p.img;
  });return cache[k];
}
function body(f){
  var g='#2f3832',st='rgba(255,255,255,.10)',cx=150;
  var t='<g transform="translate(150,540) scale('+f.s+') translate(-150,-540)" fill="'+g+'" stroke="'+st+'" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">';
  t+='<circle cx="'+cx+'" cy="'+(f.yS-f.hr-22)+'" r="'+f.hr+'"/>';
  t+='<rect x="'+(cx-9)+'" y="'+(f.yS-26)+'" width="18" height="30" rx="8"/>';
  [-1,1].forEach(function(d){
    t+='<line x1="'+(cx+d*(f.sh-4))+'" y1="'+(f.yS+10)+'" x2="'+(cx+d*(f.sh+16))+'" y2="'+(f.yH+16)+'" stroke-width="22" stroke="'+g+'"/>';
    t+='<line x1="'+(cx+d*f.hp*.5)+'" y1="'+(f.yH-6)+'" x2="'+(cx+d*f.hp*.46)+'" y2="'+(f.yF-14)+'" stroke-width="38" stroke="'+g+'"/>';
    t+='<ellipse cx="'+(cx+d*f.hp*.46)+'" cy="'+(f.yF-4)+'" rx="22" ry="9"/>';
  });
  t+='<path d="M'+(cx-f.sh)+','+f.yS+' L'+(cx+f.sh)+','+f.yS+' L'+(cx+f.wa)+','+f.yW+' L'+(cx+f.hp)+','+f.yH+' L'+(cx-f.hp)+','+f.yH+' L'+(cx-f.wa)+','+f.yW+' Z" stroke-width="14" stroke="'+g+'"/>';
  return t+'</g>';
}
function X(f,x){return 150+(x-150)*f.s}
function Y(f,y){return 540+(y-540)*f.s}
function place(f,slot,g){
  var W=300,H=560,w,h,x,y;
  if(slot==='top'){w=2*f.sh*1.2*f.s;h=w/g.ar;var maxh=(f.yH-f.yS+60)*f.s;if(h>maxh){h=maxh;w=h*g.ar}x=150-w/2;y=Y(f,f.yS-14)}
  else{h=(f.yF-f.yW-34)*f.s;w=h*g.ar;var maxw=2*f.hp*1.5*f.s;if(w>maxw){w=maxw;h=w/g.ar}x=150-w/2;y=Y(f,f.yW-6)}
  return 'left:'+(x/W*100)+'%;top:'+(y/H*100)+'%;width:'+(w/W*100)+'%;height:'+(h/H*100)+'%;'+(slot==='bottom'?'z-index:1':'z-index:2');
}
var ICON={man:'<svg viewBox="0 0 24 30"><circle cx="12" cy="5" r="3.6"/><path d="M5 11h14l-1.5 9h-2.5l-.5 9h-5l-.5-9H6.5z"/></svg>',
 woman:'<svg viewBox="0 0 24 30"><circle cx="12" cy="5" r="3.6"/><path d="M7 11h10l2.5 11H15l-.4 7h-5.2L9 22H4.5z"/></svg>',
 kid:'<svg viewBox="0 0 24 30"><circle cx="12" cy="10" r="4.6"/><path d="M6.5 16h11l-1 8h-2l-.3 5h-4.4l-.3-5h-2z"/></svg>'};
function render(){
  var A=all();if(!A.length){root.hidden=true;return}root.hidden=false;
  var f=FIG[fig];
  var fb=Object.keys(FIG).map(function(k){return '<button type="button" class="dr-fbtn'+(k===fig?' on':'')+'" data-fig="'+k+'">'+ICON[k]+'<span>'+FIG[k].lab+'</span></button>'}).join('');
  var gs='';['bottom','top'].forEach(function(s){var w=worn[s];if(w&&w.g)gs+='<img class="dr-g" alt="" src="'+w.g.url+'" style="'+place(f,s,w.g)+'">'});
  var cards=A.map(function(p){
    var c=cache[String(p.id)],tag='';var isW=(worn.top&&String(worn.top.id)===String(p.id))||(worn.bottom&&String(worn.bottom.id)===String(p.id));
    if(c&&c.then===undefined){}
    return '<button type="button" class="dr-card'+(isW?' worn':'')+'" data-id="'+esc(p.id)+'"><span class="dr-tag" hidden></span><img loading="lazy" alt="'+esc(p.name)+'" src="'+esc(p.img)+'"><b>'+esc(p.name)+'</b><small>'+money(p.price)+'</small></button>'}).join('');
  root.innerHTML='<div class="wrap"><div class="dr-head"><span class="eyebrow">غرفة التلبيس</span><h2>اختار مجسّم وشوف القطعة عليه</h2><p>اختار رجل أو ست أو طفل، وبعدين دوس على أي قطعة تلبسها عليه.</p></div>'
  +'<div class="dr-fig">'+fb+'</div><div class="dr-grid"><div class="dr-stage"><div class="dr-canvas"><svg viewBox="0 0 300 560" aria-hidden="true">'+body(f)+'</svg>'+gs+'</div></div>'
  +'<div><div class="dr-list">'+cards+'</div><p class="dr-msg" id="drMsg">'+esc(msg)+'</p><div class="dr-bar"><button type="button" class="btn btn-glass" data-act="clear">شيل كل اللبس</button><button type="button" class="btn btn-primary" data-act="addworn"'+((worn.top||worn.bottom)?'':' disabled style="opacity:.5"')+'>أضف اللي لابسه للسلة</button></div></div></div>'
  +'<p class="dr-note">التلبيس تقريبي: بنقص صورة القطعة وبنحطها على مجسّم مرسوم، فالمقاس والقصة مش دقيقين. بتشتغل بس مع الصور اللي القطعة فيها لوحدها على خلفية سادة. الصور الحالية عينات تجريبية مش منتجات ELPOP الحقيقية.</p></div>';
  A.forEach(function(p){prep(p).then(function(r){var b=root.querySelector('.dr-card[data-id="'+String(p.id).replace(/"/g,'')+'"] .dr-tag');if(!b)return;b.hidden=false;if(r.ok){b.textContent='تتلبس';b.className='dr-tag'}else{b.textContent='صورة بشخص';b.className='dr-tag no'}})});
}
root.addEventListener('click',function(e){
  var t=e.target.closest&&e.target.closest('button');if(!t)return;
  if(t.hasAttribute('data-fig')){fig=t.getAttribute('data-fig');render();return}
  var a=t.getAttribute('data-act');
  if(a==='clear'){worn={top:null,bottom:null};msg='';render();return}
  if(a==='addworn'){['top','bottom'].forEach(function(s){if(worn[s]&&window.addToCart)window.addToCart(worn[s].id)});return}
  if(t.classList.contains('dr-card')){
    var id=t.getAttribute('data-id'),p=all().filter(function(x){return String(x.id)===id})[0];if(!p)return;
    prep(p).then(function(r){
      if(!r.ok){msg=r.why==='set'?'دي طقم أو لوك كامل، مينفعش تتلبس لوحدها على المجسّم.':'صورة القطعة دي عليها شخص أو خلفية مش سادة، فمينفعش تتلبس على المجسّم. جربها بالكاميرا من زرار "جربها عليك".';render();return}
      var cur=worn[r.kind];if(cur&&String(cur.id)===id){worn[r.kind]=null;msg=''}else{worn[r.kind]={id:p.id,g:r};msg='لبست: '+p.name}
      render();
    });
  }
});
render();
})();
