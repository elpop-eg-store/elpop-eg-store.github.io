/* ELPOP virtual fitting room: live camera try-on preview (on-device MediaPipe pose; no photo leaves the device). Approximate 2D overlay, labeled as such. */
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
    b.setAttribute('aria-label',T('جربها بالكاميرا'));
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
  back.innerHTML='<div class="to-modal"><div class="to-head"><b>'+T('غرفة القياس')+'</b><span class="to-note">'+T('معاينة تقريبية بالكاميرا')+'</span><button class="to-x" aria-label="إغلاق">×</button></div><div class="to-stage"><div class="to-inner"><video autoplay playsinline muted></video><img class="to-gar" alt=""></div><div class="to-load" hidden><div><div class="to-spin"></div>'+T('بنجهز الكاميرا...')+'</div></div><div class="to-hint" hidden>'+T('قف قدام الكاميرا وخلي جسمك يبان')+'</div></div><div class="to-name"></div></div>';
  back.addEventListener('click',function(e){
    if(e.target===back||e.target.closest('.to-x')){closeTryon();return}
    if(e.target.closest('.to-goai')){var tb=back.querySelector('.to-tabs');var ai=tb&&[...tb.querySelectorAll('button')].find(function(x){return /AI/.test(x.textContent)});if(ai)ai.click();}
  });
  document.body.appendChild(back);
  return back;
}
function prepGarment(src,cb){
  var im=new Image();im.crossOrigin='anonymous';
  im.onload=function(){
    var W=im.naturalWidth,H=im.naturalHeight;
    var sx=W*0.20,sw=W*0.60,sy=H*0.14,sh=H*0.58;
    var c=document.createElement('canvas');c.width=Math.max(2,sw);c.height=Math.max(2,sh);
    c.getContext('2d').drawImage(im,sx,sy,sw,sh,0,0,c.width,c.height);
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
      function make(del){return vis.PoseLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:MODEL,delegate:del},runningMode:'VIDEO',numPoses:1})}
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
  var video=modal.querySelector('video'),gar=modal.querySelector('.to-gar'),hint=modal.querySelector('.to-hint'),load=modal.querySelector('.to-load'),stage=modal.querySelector('.to-stage');
  load.hidden=false;hint.hidden=true;hint.classList.remove('err');gar.style.opacity='0';
  prepGarment(src,function(u){gar.src=u});
  cur={video:video,gar:gar,hint:hint,stage:stage,back:back};
  S.on=false;
  Promise.all([withTimeout(ensurePose(),45000),withTimeout(navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:960},height:{ideal:720}},audio:false}),15000)])
  .then(function(r){
    if(!cur||cur.back!==back)return;
    stream=r[1];video.srcObject=stream;
    return withTimeout(video.play(),6000).catch(function(){}).then(function(){load.hidden=false;load.firstElementChild.lastChild.textContent=T('بنجهز التتبع...');setTimeout(function(){if(cur&&cur.back===back)load.hidden=true},400);tick();});
  }).catch(function(err){
    load.hidden=true;hint.hidden=false;hint.classList.add('err');
    var msg=(err&&(err.name==='NotAllowedError'||err.name==='NotFoundError'||err.name==='NotReadableError'))?T('الكاميرا مش متاحة - اسمح بالوصول من إعدادات المتصفح'):T('التحميل خد وقت طويل - اتأكد من النت وجرب تاني');
    hint.innerHTML=msg+' <button type="button" class="to-goai">'+T('جرب صورة AI بدل الكاميرا')+'</button>';
  });
}
function tick(){
  if(!cur)return;
  raf=requestAnimationFrame(tick);
  var v=cur.video,st=cur.stage,gar=cur.gar;
  if(!landmarker||v.readyState<2||!v.videoWidth)return;
  var res;try{res=landmarker.detectForVideo(v,performance.now())}catch(e){return}
  var lm=res&&res.landmarks&&res.landmarks[0];
  var ok=lm&&lm[11]&&lm[12]&&(lm[11].visibility==null||lm[11].visibility>0.45)&&(lm[12].visibility==null||lm[12].visibility>0.45);
  if(!ok){cur.hint.hidden=false;cur.hint.classList.contains('err')||(cur.hint.textContent=T('قف قدام الكاميرا وخلي جسمك يبان'));gar.style.opacity='0';S.on=false;return}
  cur.hint.hidden=true;
  var W=st.clientWidth,H=st.clientHeight,vw=v.videoWidth,vh=v.videoHeight;
  var sc=Math.max(W/vw,H/vh),dw=vw*sc,dh=vh*sc,ox=(W-dw)/2,oy=(H-dh)/2;
  var lx=ox+lm[11].x*dw,ly=oy+lm[11].y*dh,rx=ox+lm[12].x*dw,ry=oy+lm[12].y*dh;
  var mx=(lx+rx)/2,my=(ly+ry)/2,d=Math.hypot(rx-lx,ry-ly);
  var gw=gar.naturalWidth||1,gh=gar.naturalHeight||1;
  var tw=d*2.5,th=tw*(gh/gw),tx=mx-tw/2,ty=my-th*0.16;
  if(!S.on){S.x=tx;S.y=ty;S.w=tw;S.on=true}else{S.x+=(tx-S.x)*0.35;S.y+=(ty-S.y)*0.35;S.w+=(tw-S.w)*0.35}
  gar.style.width=S.w+'px';gar.style.transform='translate('+S.x+'px,'+S.y+'px)';gar.style.opacity='0.94';
}
function stopCam(){if(raf)cancelAnimationFrame(raf);raf=0;if(stream){stream.getTracks().forEach(function(t){t.stop()});stream=null}}
function closeTryon(){stopCam();cur=null;var back=document.querySelector('.to-back');if(back)back.classList.remove('open');document.body.style.overflow=''}
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeTryon()});
window.openTryon=openTryon;window.closeTryon=closeTryon;
function boot(){inject();watchView();var box=document.getElementById('products');if(box)new MutationObserver(inject).observe(box,{childList:true,subtree:true})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
