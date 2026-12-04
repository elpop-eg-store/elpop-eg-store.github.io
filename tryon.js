/* ELPOP virtual fitting room: photo try-on preview (customer picks a photo from gallery/files; no live camera) (on-device MediaPipe pose; no photo leaves the device). Approximate 2D overlay, labeled as such. */
(function(){
var VISION='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
var MODEL='https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';
var landmarker=null,posePromise=null,stream=null,raf=0,cur=null;
var S={x:0,y:0,w:0,on:false};
function T(s){try{if(window.__i18n&&window.__i18n.applied&&window.__i18n.applied())return window.__i18n.tr(s)}catch(e){}return s}
function svg(){return '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-2.5h6L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.2"/></svg>'}
function inject(){
  document.querySelectorAll('#products .product .photo').forEach(function(ph){
    if(ph.querySelector('.tryon-btn'))return;
    var img=ph.querySelector('img');if(!img)return;
    var b=document.createElement('button');
    b.className='tryon-btn';b.type='button';
    b.innerHTML=svg()+'<span>'+T('جربها')+'</span>';
    b.setAttribute('aria-label',T('جربها على صورتك'));
    b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();window.openTryon(img.currentSrc||img.src,img.alt||'');});
    ph.appendChild(b);
  });
}
/* زرار "جربها عليك" داخل صفحة تفاصيل المنتج */
function injectViewBtn(){
  var body=document.getElementById('viewBody');if(!body)return;
  var info=body.querySelector('.viewInfo');if(!info||info.querySelector('.tryon-view-btn'))return;
  var im=body.querySelector('.viewImg img');if(!im)return;
  var b=document.createElement('button');
  b.type='button';b.className='tryon-view-btn';
  b.innerHTML=svg()+'<span>'+T('جربها عليك')+'</span>';
  b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();var h=info.querySelector('h3');window.openTryon(im.currentSrc||im.src,(h&&h.textContent)||'');});
  var primary=info.querySelector('.btn-primary');
  if(primary)info.insertBefore(b,primary);else info.appendChild(b);
}
function watchView(){
  var body=document.getElementById('viewBody');if(!body||body.__toWatch)return;body.__toWatch=1;
  new MutationObserver(function(){injectViewBtn()}).observe(body,{childList:true,subtree:true});
  injectViewBtn();
}
function buildModal(){
  var back=document.createElement('div');back.className='to-back';
  back.innerHTML='<div class="to-modal"><div class="to-head"><b>'+T('غرفة القياس')+'</b><span class="to-note">'+T('معاينة تقريبية على صورتك')+'</span><button class="to-x" aria-label="إغلاق">×</button></div><div class="to-stage"><img class="to-photo" alt="" hidden><img class="to-gar" alt=""><div class="to-guide" hidden><svg viewBox="0 0 200 260" aria-hidden="true"><circle cx="100" cy="42" r="26"/><path d="M55 100 Q100 78 145 100 L156 190 Q100 206 44 190 Z"/></svg><span>'+T('اختار صورة واضحة ليك واقف وكتفك باين')+'</span></div><div class="to-load" hidden><div><div class="to-spin"></div>'+T('بنجهز الأداة...')+'</div></div><div class="to-hint" hidden>'+T('مش قادرين نلاقي كتفك في الصورة - جرب صورة تانية وانت واقف ووشك وكتفك باينين')+'</div></div><div class="to-pick"><button type="button" class="to-pickbtn">'+T('اختار صورة من المعرض')+'</button><input type="file" accept="image/*" hidden></div><div class="to-name"></div></div>';
  back.addEventListener('click',function(e){
    if(e.target===back||e.target.closest('.to-x')){closeTryon();return}
  });
  document.body.appendChild(back);
  return back;
}
function removeBg(c){
  var w=c.width,h=c.height,ctx=c.getContext('2d');
  var d;try{d=ctx.getImageData(0,0,w,h)}catch(e){return}
  var px=d.data,sr=0,sg=0,sb=0,n=0,x,y,o;
  for(x=0;x<w;x+=2){for(y=0;y<2;y++){o=((y*(h-1))*w+x)*4;sr+=px[o];sg+=px[o+1];sb+=px[o+2];n++}}
  for(y=0;y<h;y+=2){for(x=0;x<2;x++){o=(y*w+x*(w-1))*4;sr+=px[o];sg+=px[o+1];sb+=px[o+2];n++}}
  sr/=n;sg/=n;sb/=n;
  var T2=48*48*3;
  function isBg(i){o=i*4;var dr=px[o]-sr,dg=px[o+1]-sg,db=px[o+2]-sb;return dr*dr+dg*dg+db*db<T2}
  var seen=new Uint8Array(w*h),stack=[],i;
  for(x=0;x<w;x++){if(isBg(x))stack.push(x);if(isBg((h-1)*w+x))stack.push((h-1)*w+x)}
  for(y=0;y<h;y++){if(isBg(y*w))stack.push(y*w);if(isBg(y*w+w-1))stack.push(y*w+w-1)}
  var removed=0;
  while(stack.length){i=stack.pop();if(seen[i])continue;seen[i]=1;px[i*4+3]=0;removed++;
    var ix=i%w,iy=(i-ix)/w;
    if(ix+1<w&&isBg(i+1))stack.push(i+1);
    if(ix>0&&isBg(i-1))stack.push(i-1);
    if(iy+1<h&&isBg(i+w))stack.push(i+w);
    if(iy>0&&isBg(i-w))stack.push(i-w);
  }
  if(removed>w*h*0.02&&removed<w*h*0.75)ctx.putImageData(d,0,0);
}
function prepGarment(src,cb){
  var im=new Image();im.crossOrigin='anonymous';
  im.onload=function(){
    var W=im.naturalWidth,H=im.naturalHeight;
    var sx=W*0.20,sw=W*0.60,sy=H*0.14,sh=H*0.58;
    var c=document.createElement('canvas');c.width=Math.max(2,sw);c.height=Math.max(2,sh);
    c.getContext('2d').drawImage(im,sx,sy,sw,sh,0,0,c.width,c.height);
    removeBg(c);
    cb(c.toDataURL('image/png'));
  };
  im.onerror=function(){cb(src)};
  im.src=src;
}
function withTimeout(p,ms){return Promise.race([p,new Promise(function(_,rj){setTimeout(function(){rj(new Error('timeout'))},ms)})])}
function ensurePose(){
  if(landmarker)return Promise.resolve(landmarker);
  if(posePromise)return posePromise;
  posePromise=import(VISION+'/+esm').then(function(vis){
    return vis.FilesetResolver.forVisionTasks(VISION+'/wasm').then(function(files){
      function make(del){return vis.PoseLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:MODEL,delegate:del},runningMode:'IMAGE',numPoses:1})}
      return make('GPU').catch(function(){return make('CPU')});
    });
  }).then(function(l){landmarker=l;return l}).catch(function(e){posePromise=null;throw e});
  return posePromise;
}
function openTryon(src,name){
  cur=null;stopCam();
  var back=document.querySelector('.to-back')||buildModal();
  var modal=back.querySelector('.to-modal');
  modal.querySelector('.to-name').textContent=name;
  back.classList.add('open');
  document.body.style.overflow='hidden';
  var photo=modal.querySelector('.to-photo'),gar=modal.querySelector('.to-gar'),hint=modal.querySelector('.to-hint'),load=modal.querySelector('.to-load'),stage=modal.querySelector('.to-stage'),inp=modal.querySelector('input[type=file]'),pb=modal.querySelector('.to-pickbtn');
  load.hidden=true;hint.hidden=false;hint.classList.remove('err');hint.textContent=T('اختار صورة ليك من المعرض (واقف وكتفك باين) وهنجرب عليها القطعة');gar.style.opacity='0';photo.hidden=true;photo.removeAttribute('src');
  prepGarment(src,function(u){gar.src=u});
  cur={photo:photo,gar:gar,hint:hint,stage:stage,back:back,load:load};
  S.on=false;
  var guide=stage.querySelector('.to-guide');if(guide)guide.hidden=true;
  inp.value='';
  pb.onclick=function(){inp.click()};
  inp.onchange=function(){
    var f=inp.files&&inp.files[0];if(!f)return;
    var me=cur;gar.style.opacity='0';hint.hidden=true;hint.classList.remove('err');load.hidden=false;
    var url=URL.createObjectURL(f);
    photo.onload=function(){
      photo.hidden=false;
      withTimeout(ensurePose(),45000).then(function(){if(cur!==me)return;place()}).catch(function(err){
        load.hidden=true;hint.hidden=false;hint.classList.add('err');hint.textContent=T('التحميل خد وقت طويل - اتأكد من النت وجرب تاني')});
    };
    photo.onerror=function(){load.hidden=true;hint.hidden=false;hint.classList.add('err');hint.textContent=T('الصورة دي مش مدعومة - اختار صورة JPG أو PNG')};
    photo.src=url;
  };
}
function vis(p){return p&&(p.visibility==null||p.visibility>0.45)}
function normAng(a){while(a>Math.PI/2)a-=Math.PI;while(a<-Math.PI/2)a+=Math.PI;return a}
function place(){
  if(!cur||!landmarker)return;
  var v=cur.photo,st=cur.stage,gar=cur.gar;
  var res;try{res=landmarker.detect(v)}catch(e){res=null}
  cur.load.hidden=true;
  var lm=res&&res.landmarks&&res.landmarks[0];
  var okS=lm&&vis(lm[11])&&vis(lm[12]);
  if(!okS){
    cur.hint.hidden=false;cur.hint.classList.add('err');cur.hint.textContent=T('مش قادرين نلاقي كتفك في الصورة - جرب صورة تانية وانت واقف ووشك وكتفك باينين');
    gar.style.opacity='0';return
  }
  cur.hint.hidden=false;cur.hint.classList.remove('err');cur.hint.textContent=T('معاينة تقريبية - المقاس الحقيقي ممكن يختلف');
  var W=st.clientWidth,H=st.clientHeight,vw=v.naturalWidth,vh=v.naturalHeight;
  var sc=Math.min(W/vw,H/vh),dw=vw*sc,dh=vh*sc,ox=(W-dw)/2,oy=(H-dh)/2;
  function PX(p){return ox+p.x*dw}
  function PY(p){return oy+p.y*dh}
  var lx=PX(lm[11]),ly=PY(lm[11]),rx=PX(lm[12]),ry=PY(lm[12]);
  var mx=(lx+rx)/2,my=(ly+ry)/2,d=Math.hypot(rx-lx,ry-ly);
  var ang=normAng(Math.atan2(ry-ly,rx-lx));
  if(Math.abs(ang)<0.035)ang=0;
  if(ang>0.15)ang=0.15;if(ang<-0.15)ang=-0.15;
  var torso=0;
  if(vis(lm[23])&&vis(lm[24])){var hy=(PY(lm[23])+PY(lm[24]))/2;torso=Math.max(0,hy-my)}
  var gw=gar.naturalWidth||1,gh=gar.naturalHeight||1;
  var tw=d*1.85;
  if(torso>0){tw=Math.min(tw,torso*1.30*(gw/gh));tw=Math.max(tw,d*1.15)}
  var th=tw*(gh/gw);
  var maxW=W*0.92,maxH=H*0.86;
  if(th>maxH){th=maxH;tw=th*(gw/gh)}
  if(tw>maxW){tw=maxW;th=tw*(gh/gw)}
  if(tw<50){tw=50;th=tw*(gh/gw)}
  var cx=mx,topY=my-th*0.07;
  if(topY<-th*0.18)topY=-th*0.18;
  if(topY>H*0.55)topY=H*0.55;
  var cy=topY+th/2;
  if(cx<tw*0.35)cx=tw*0.35;
  if(cx>W-tw*0.35)cx=W-tw*0.35;
  gar.style.width=tw+'px';gar.style.height=th+'px';
  gar.style.transform='translate('+(cx-tw/2)+'px,'+(cy-th/2)+'px) rotate('+ang.toFixed(3)+'rad)';
  gar.style.opacity='0.94';
}
function stopCam(){var ph=cur&&cur.photo;if(ph&&ph.src&&ph.src.indexOf('blob:')===0)URL.revokeObjectURL(ph.src);if(raf)cancelAnimationFrame(raf);raf=0;if(stream){stream.getTracks().forEach(function(t){t.stop()});stream=null}}
function closeTryon(){stopCam();cur=null;var back=document.querySelector('.to-back');if(back)back.classList.remove('open');document.body.style.overflow=''}
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeTryon()});
window.openTryon=openTryon;window.closeTryon=closeTryon;
function boot(){inject();watchView();var box=document.getElementById('products');if(box)new MutationObserver(inject).observe(box,{childList:true,subtree:true})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
