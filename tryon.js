/* ELPOP virtual fitting room v11 (2026-12-05): photo try-on.
   Customer picks a photo from gallery/files (no live camera). The garment is cut out of its
   studio background, fitted to the shoulders/hips with the on-device pose model, bent along
   the arms, shaded and grounded with a soft shadow. Nothing leaves the device. */
(function(){
var VISION='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
var MODEL='https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';
var landmarker=null,posePromise=null,cur=null;
var GCACHE={},GPEND={};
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
  back.innerHTML='<div class="to-modal"><div class="to-head"><b>'+T('غرفة القياس')+'</b><span class="to-note">'+T('معاينة تقريبية على صورتك')+'</span><button class="to-x" aria-label="إغلاق">×</button></div><div class="to-stage"><img class="to-photo" alt="" hidden><canvas class="to-shad"></canvas><canvas class="to-gar"></canvas><div class="to-guide" hidden><svg viewBox="0 0 200 260" aria-hidden="true"><circle cx="100" cy="42" r="26"/><path d="M55 100 Q100 78 145 100 L156 190 Q100 206 44 190 Z"/></svg><span>'+T('اختار صورة واضحة ليك واقف وكتفك باين')+'</span></div><div class="to-load" hidden><div><div class="to-spin"></div>'+T('بنجهز الأداة...')+'</div></div><div class="to-hint" hidden>'+T('مش قادرين نلاقي كتفك في الصورة - جرب صورة تانية وانت واقف ووشك وكتفك باينين')+'</div></div><div class="to-pick"><button type="button" class="to-pickbtn">'+T('اختار صورة من المعرض')+'</button><input type="file" accept="image/*" hidden></div><div class="to-name"></div></div>';
  back.addEventListener('click',function(e){
    if(e.target===back||e.target.closest('.to-x')){closeTryon();return}
  });
  document.body.appendChild(back);
  return back;
}

/* ---------- garment cutout ---------- */
function loadImg(src){
  return new Promise(function(res,rej){
    var im=new Image();im.crossOrigin='anonymous';
    im.onload=function(){res(im)};im.onerror=function(){rej(new Error('img'))};
    im.src=src;
  });
}
function boxBlur(A,w,h,r){
  var out=new Float32Array(A.length),tmp=new Float32Array(A.length),x,y,i,sum,cnt,k;
  for(y=0;y<h;y++){
    for(x=0;x<w;x++){
      sum=0;cnt=0;
      for(k=-r;k<=r;k++){i=x+k;if(i>=0&&i<w){sum+=A[y*w+i];cnt++}}
      tmp[y*w+x]=sum/cnt;
    }
  }
  for(x=0;x<w;x++){
    for(y=0;y<h;y++){
      sum=0;cnt=0;
      for(k=-r;k<=r;k++){i=y+k;if(i>=0&&i<h){sum+=tmp[i*w+x];cnt++}}
      out[y*w+x]=sum/cnt;
    }
  }
  return out;
}
function cutout(im){
  var MW=760;
  var nw=im.naturalWidth||im.width, nh=im.naturalHeight||im.height;
  var sc=Math.min(1,MW/Math.max(nw,nh));
  var w=Math.max(8,Math.round(nw*sc)), h=Math.max(8,Math.round(nh*sc));
  var cv=document.createElement('canvas');cv.width=w;cv.height=h;
  var cx=cv.getContext('2d');cx.drawImage(im,0,0,w,h);
  var id=null;try{id=cx.getImageData(0,0,w,h)}catch(e){}
  if(!id)return {canvas:cv,w:w,h:h,ok:false};
  var px=id.data,N=w*h,x,y,i,o;
  /* studio backdrop colour = mean of the border ring */
  var sr=0,sg=0,sb=0,n=0,step=Math.max(1,Math.round(Math.min(w,h)/120)),k;
  for(x=0;x<w;x+=step){for(k=0;k<2;k++){y=k?h-1:0;o=(y*w+x)*4;sr+=px[o];sg+=px[o+1];sb+=px[o+2];n++}}
  for(y=0;y<h;y+=step){for(k=0;k<2;k++){x=k?w-1:0;o=(y*w+x)*4;sr+=px[o];sg+=px[o+1];sb+=px[o+2];n++}}
  sr/=n;sg/=n;sb/=n;
  var tol=62*62*3;
  function isBg(q){o=q*4;var dr=px[o]-sr,dg=px[o+1]-sg,db=px[o+2]-sb;return dr*dr+dg*dg+db*db<tol}
  var seen=new Uint8Array(N),st=[],removed=0;
  for(x=0;x<w;x++){if(isBg(x))st.push(x);if(isBg((h-1)*w+x))st.push((h-1)*w+x)}
  for(y=0;y<h;y++){if(isBg(y*w))st.push(y*w);if(isBg(y*w+w-1))st.push(y*w+w-1)}
  while(st.length){
    i=st.pop();if(seen[i])continue;seen[i]=1;px[i*4+3]=0;removed++;
    x=i%w;y=(i-x)/w;
    if(x+1<w&&!seen[i+1]&&isBg(i+1))st.push(i+1);
    if(x>0&&!seen[i-1]&&isBg(i-1))st.push(i-1);
    if(y+1<h&&!seen[i+w]&&isBg(i+w))st.push(i+w);
    if(y>0&&!seen[i-w]&&isBg(i-w))st.push(i-w);
  }
  if(removed>N*0.82){try{id=cx.getImageData(0,0,w,h)}catch(e){}px=id.data} /* backdrop too greedy: keep as is */
  /* fill pinholes inside the garment */
  var reach=new Uint8Array(N);st=[];
  for(x=0;x<w;x++){if(px[x*4+3]===0)st.push(x);var b2=(h-1)*w+x;if(px[b2*4+3]===0)st.push(b2)}
  for(y=0;y<h;y++){var l0=y*w;if(px[l0*4+3]===0)st.push(l0);var r0=y*w+w-1;if(px[r0*4+3]===0)st.push(r0)}
  while(st.length){
    i=st.pop();if(reach[i])continue;reach[i]=1;
    x=i%w;y=(i-x)/w;
    if(x+1<w&&!reach[i+1]&&px[(i+1)*4+3]===0)st.push(i+1);
    if(x>0&&!reach[i-1]&&px[(i-1)*4+3]===0)st.push(i-1);
    if(y+1<h&&!reach[i+w]&&px[(i+w)*4+3]===0)st.push(i+w);
    if(y>0&&!reach[i-w]&&px[(i-w)*4+3]===0)st.push(i-w);
  }
  for(i=0;i<N;i++){if(px[i*4+3]===0&&!reach[i])px[i*4+3]=255}
  /* feather the edge and pull it in ~1px so no pale halo survives */
  var A=new Float32Array(N);
  for(i=0;i<N;i++)A[i]=px[i*4+3];
  A=boxBlur(A,w,h,1);A=boxBlur(A,w,h,1);
  for(i=0;i<N;i++){
    var a=(A[i]-62)/(255-62);
    if(a<0)a=0;if(a>1)a=1;
    px[i*4+3]=Math.round(a*255);
  }
  /* crop to the garment */
  var minX=w,minY=h,maxX=-1,maxY=-1;
  for(y=0;y<h;y++){for(x=0;x<w;x++){if(px[(y*w+x)*4+3]>40){if(x<minX)minX=x;if(x>maxX)maxX=x;if(y<minY)minY=y;if(y>maxY)maxY=y}}}
  if(maxX<0||maxY<0)return {canvas:cv,w:w,h:h,ok:false};
  maxY=maxY-Math.round((maxY-minY)*0.045);
  var CW=maxX-minX+1,CH=maxY-minY+1;
  var c2=document.createElement('canvas');c2.width=CW;c2.height=CH;
  var c2x=c2.getContext('2d');
  var id2=c2x.createImageData(CW,CH);
  for(y=0;y<CH;y++){
    var s0=((y+minY)*w+minX)*4,d0=(y*CW)*4;
    id2.data.set(px.subarray(s0,s0+CW*4),d0);
  }
  c2x.putImageData(id2,0,0);
  /* silhouette metrics */
  var rowMin=new Int32Array(CH),rowMax=new Int32Array(CH);
  for(y=0;y<CH;y++){
    rowMin[y]=-1;rowMax[y]=-1;
    for(x=0;x<CW;x++){if(id2.data[(y*CW+x)*4+3]>110){if(rowMin[y]<0)rowMin[y]=x;rowMax[y]=x}}
  }
  var yTop=-1,yBot=-1,maxW=0,yMaxW=0;
  for(y=0;y<CH;y++){
    if(rowMin[y]>=0){if(yTop<0)yTop=y;yBot=y;var rw=rowMax[y]-rowMin[y];if(rw>maxW){maxW=rw;yMaxW=y}}
  }
  if(yTop<0)return {canvas:c2,w:CW,h:CH,ok:false};
  var shoulderY=-1,armpitY=-1;
  for(y=yTop;y<=yBot;y++){
    if(rowMin[y]<0)continue;
    var ww=rowMax[y]-rowMin[y];
    if(shoulderY<0&&ww>=maxW*0.74)shoulderY=y;
    else if(shoulderY>=0&&armpitY<0&&ww<maxW*0.66)armpitY=y;
  }
  if(shoulderY<0)shoulderY=yTop+Math.round((yBot-yTop)*0.16);
  var cuffLx=CW,cuffLy=yTop,cuffRx=0,cuffRy=yTop;
  for(y=yTop;y<=yBot;y++){
    if(rowMin[y]<0)continue;
    if(rowMin[y]<cuffLx){cuffLx=rowMin[y];cuffLy=y}
    if(rowMax[y]>cuffRx){cuffRx=rowMax[y];cuffRy=y}
  }
  return {canvas:c2,w:CW,h:CH,ok:true,rowMin:rowMin,rowMax:rowMax,yTop:yTop,yBot:yBot,
          shoulderY:shoulderY,armpitY:armpitY,maxW:maxW,cuffLx:cuffLx,cuffLy:cuffLy,cuffRx:cuffRx,cuffRy:cuffRy};
}
function prep(src){
  if(GCACHE[src])return Promise.resolve(GCACHE[src]);
  if(GPEND[src])return GPEND[src];
  GPEND[src]=loadImg(src).then(function(im){
    var g=cutout(im);
    GCACHE[src]=g;
    return g;
  }).catch(function(e){GPEND[src]=null;throw e});
  return GPEND[src];
}

/* ---------- pose ---------- */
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
function vis(p){return p&&(p.visibility==null||p.visibility>0.4)}

/* ---------- textured triangle raster (mesh warp) ---------- */
function tri(out,W,H,img,p0,p1,p2){
  var det=(p1.x-p0.x)*(p2.y-p0.y)-(p2.x-p0.x)*(p1.y-p0.y);
  if(Math.abs(det)<1e-6)return;
  var a=((p1.u-p0.u)*(p2.y-p0.y)-(p2.u-p0.u)*(p1.y-p0.y))/det;
  var b=((p2.u-p0.u)*(p1.x-p0.x)-(p1.u-p0.u)*(p2.x-p0.x))/det;
  var c=p0.u-a*p0.x-b*p0.y;
  var d=((p1.v-p0.v)*(p2.y-p0.y)-(p2.v-p0.v)*(p1.y-p0.y))/det;
  var e=((p2.v-p0.v)*(p1.x-p0.x)-(p1.v-p0.v)*(p2.x-p0.x))/det;
  var f=p0.v-d*p0.x-e*p0.y;
  var minX=Math.max(0,Math.floor(Math.min(p0.x,p1.x,p2.x))),maxX=Math.min(W-1,Math.ceil(Math.max(p0.x,p1.x,p2.x)));
  var minY=Math.max(0,Math.floor(Math.min(p0.y,p1.y,p2.y))),maxY=Math.min(H-1,Math.ceil(Math.max(p0.y,p1.y,p2.y)));
  var sw=img.w,sh=img.h,sd=img.data,od=out.data;
  var x,y,u,v,x0,y0,fx,fy,i00,i10,i01,i11,o,r,g2,b2,al,w00,w10,w01,w11,shd;
  for(y=minY;y<=maxY;y++){
    for(x=minX;x<=maxX;x++){
      /* inside test in dest space, 0.6px tolerance so cells never crack */
      var d0=(p1.x-p0.x)*(y-p0.y)-(p1.y-p0.y)*(x-p0.x);
      var d1=(p2.x-p1.x)*(y-p1.y)-(p2.y-p1.y)*(x-p1.x);
      var d2=(p0.x-p2.x)*(y-p2.y)-(p0.y-p2.y)*(x-p2.x);
      var sgn=det>0?1:-1;
      if(d0*sgn<-0.7||d1*sgn<-0.7||d2*sgn<-0.7)continue;
      u=a*x+b*y+c;v=d*x+e*y+f;
      if(u<0||v<0||u>sw-1.001||v>sh-1.001)continue;
      x0=u|0;y0=v|0;fx=u-x0;fy=v-y0;
      i00=(y0*sw+x0)*4;i10=i00+4;i01=i00+sw*4;i11=i01+4;
      w00=(1-fx)*(1-fy);w10=fx*(1-fy);w01=(1-fx)*fy;w11=fx*fy;
      al=sd[i00+3]*w00+sd[i10+3]*w10+sd[i01+3]*w01+sd[i11+3]*w11;
      if(al<6)continue;
      r=sd[i00]*w00+sd[i10]*w10+sd[i01]*w01+sd[i11]*w11;
      g2=sd[i00+1]*w00+sd[i10+1]*w10+sd[i01+1]*w01+sd[i11+1]*w11;
      b2=sd[i00+2]*w00+sd[i10+2]*w10+sd[i01+2]*w01+sd[i11+2]*w11;
      /* soft cylindrical shading so the fabric reads as volume, not a decal */
      var uu=u/sw,vv=v/sh;
      var edge=Math.abs(uu-0.5)*2;
      shd=(1-0.30*edge*edge*edge)*(1-0.12*vv);
      o=(y*W+x)*4;
      od[o]=r*shd;od[o+1]=g2*shd;od[o+2]=b2*shd;od[o+3]=al;
    }
  }
}
function warp(out,W,H,img,mesh){
  var cols=mesh.cols,rows=mesh.rows,P=mesh.pts,i,j;
  for(j=0;j<rows;j++){
    for(i=0;i<cols;i++){
      var p00=P[j][i],p10=P[j][i+1],p01=P[j+1][i],p11=P[j+1][i+1];
      tri(out,W,H,img,p00,p10,p11);
      tri(out,W,H,img,p00,p11,p01);
    }
  }
}

/* ---------- modal ---------- */
function openTryon(src,name){
  cur=null;
  var back=document.querySelector('.to-back')||buildModal();
  var modal=back.querySelector('.to-modal');
  modal.querySelector('.to-name').textContent=name;
  back.classList.add('open');
  document.body.style.overflow='hidden';
  var photo=modal.querySelector('.to-photo'),gar=modal.querySelector('.to-gar'),shad=modal.querySelector('.to-shad'),
      hint=modal.querySelector('.to-hint'),load=modal.querySelector('.to-load'),stage=modal.querySelector('.to-stage'),
      inp=modal.querySelector('input[type=file]'),pb=modal.querySelector('.to-pickbtn');
  load.hidden=true;hint.hidden=false;hint.classList.remove('err');
  hint.textContent=T('اختار صورة ليك من المعرض (واقف وكتفك باين) وهنجرب عليها القطعة');
  gar.style.opacity='0';shad.style.opacity='0';
  photo.hidden=true;photo.removeAttribute('src');
  var guide=stage.querySelector('.to-guide');if(guide)guide.hidden=true;
  var me={photo:photo,gar:gar,shad:shad,hint:hint,stage:stage,back:back,load:load,g:null};
  cur=me;
  prep(src).then(function(g){if(cur===me)me.g=g}).catch(function(){});
  inp.value='';
  pb.onclick=function(){inp.click()};
  inp.onchange=function(){
    var f=inp.files&&inp.files[0];if(!f)return;
    gar.style.opacity='0';shad.style.opacity='0';hint.hidden=true;hint.classList.remove('err');load.hidden=false;
    var url=URL.createObjectURL(f);
    photo.onload=function(){
      photo.hidden=false;
      Promise.all([withTimeout(ensurePose(),45000),prep(src)]).then(function(r){
        if(cur!==me)return;
        me.g=r[1];
        place();
      }).catch(function(){
        if(cur!==me)return;
        load.hidden=true;hint.hidden=false;hint.classList.add('err');
        hint.textContent=T('التحميل خد وقت طويل - اتأكد من النت وجرب تاني');
      });
    };
    photo.onerror=function(){load.hidden=true;hint.hidden=false;hint.classList.add('err');hint.textContent=T('الصورة دي مش مدعومة - اختار صورة JPG أو PNG')};
    photo.src=url;
  };
}
function stopPhoto(){var ph=cur&&cur.photo;if(ph&&ph.src&&ph.src.indexOf('blob:')===0)URL.revokeObjectURL(ph.src)}
function closeTryon(){stopPhoto();cur=null;var back=document.querySelector('.to-back');if(back)back.classList.remove('open');document.body.style.overflow=''}
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeTryon()});

function clamp(v,a,b){return v<a?a:(v>b?b:v)}
function place(){
  if(!cur||!landmarker||!cur.g)return;
  var v=cur.photo,st=cur.stage,g=cur.g,gar=cur.gar,shad=cur.shad;
  var res;try{res=landmarker.detect(v)}catch(e){res=null}
  cur.load.hidden=true;
  var lm=res&&res.landmarks&&res.landmarks[0];
  if(!lm||!vis(lm[11])||!vis(lm[12])){
    cur.hint.hidden=false;cur.hint.classList.add('err');
    cur.hint.textContent=T('مش قادرين نلاقي كتفك في الصورة - جرب صورة تانية وانت واقف ووشك وكتفك باينين');
    gar.style.opacity='0';shad.style.opacity='0';return;
  }
  cur.hint.hidden=false;cur.hint.classList.remove('err');
  cur.hint.textContent=T('معاينة تقريبية - المقاس الحقيقي ممكن يختلف');

  var W=st.clientWidth,H=st.clientHeight,vw=v.naturalWidth,vh=v.naturalHeight;
  if(!W||!H||!vw||!vh)return;
  var fitS=Math.min(W/vw,H/vh),dw=vw*fitS,dh=vh*fitS,ox=(W-dw)/2,oy=(H-dh)/2;
  var dpr=Math.min(2,window.devicePixelRatio||1);
  var CW=Math.round(W*dpr),CH=Math.round(H*dpr);
  if(gar.width!==CW){gar.width=CW;gar.height=CH;shad.width=CW;shad.height=CH}
  gar.style.width='100%';gar.style.height='100%';shad.style.width='100%';shad.style.height='100%';
  var rx=ox*dpr,ry=oy*dpr,rw=dw*dpr,rh=dh*dpr;
  function LX(p){return rx+p.x*rw}
  function LY(p){return ry+p.y*rh}

  var bL={x:LX(lm[11]),y:LY(lm[11])},bR={x:LX(lm[12]),y:LY(lm[12])};
  var bw=Math.hypot(bR.x-bL.x,bR.y-bL.y);
  if(bw<20)return;
  var bmx=(bL.x+bR.x)/2,bmy=(bL.y+bR.y)/2;
  var ang=Math.atan2(bR.y-bL.y,bR.x-bL.x);
  while(ang>Math.PI/2)ang-=Math.PI;while(ang<-Math.PI/2)ang+=Math.PI;
  ang=clamp(ang,-0.22,0.22);
  var ca=Math.cos(ang),sa=Math.sin(ang);

  /* body frame: hips, or a proportional guess when the crop cuts them off */
  var hipL=vis(lm[23])?{x:LX(lm[23]),y:LY(lm[23])}:null;
  var hipR=vis(lm[24])?{x:LX(lm[24]),y:LY(lm[24])}:null;
  var hipY,hipHalf;
  if(hipL&&hipR){hipY=(hipL.y+hipR.y)/2;hipHalf=Math.abs(hipR.x-hipL.x)/2}
  else{hipY=bmy+bw*1.12;hipHalf=bw*0.42}
  hipY=clamp(hipY,bmy+bw*0.7,bmy+bw*1.6);

  /* garment scale: its torso is ~0.66 of the flat width; oversized fit sits just past the shoulders */
  var TUNE=window.__toTune||{};
  var COMP=TUNE.comp==null?1.0:TUNE.comp, DMAX=TUNE.dmax==null?0.2:TUNE.dmax, KF=TUNE.kf==null?1.05:TUNE.kf, TG=TUNE.tg==null?0.66:TUNE.tg;
  var gShoulderMidX=(g.rowMin[g.shoulderY]+g.rowMax[g.shoulderY])/2;
  var torsoG=Math.max(40,g.maxW*TG);
  var kx=(bw*KF)/torsoG;
  var ghT=Math.max(40,g.yBot-g.shoulderY);
  var ky=clamp((hipY-bmy)/ghT,kx*0.82,kx*1.22);

  function T2(u,vv){
    var dx=(u-gShoulderMidX)*kx,dy=(vv-g.shoulderY)*ky;
    return {x:bmx+dx*ca-dy*sa,y:bmy+dx*sa+dy*ca};
  }
  /* flat garments are wider than a worn one: pull the sleeve zone in toward the body */
  function baseMap(u,vv){
    var p=T2(u,vv);
    var th=0.55*bw,off=p.x-bmx;
    if(Math.abs(off)>th){
      var sg=off<0?-1:1;
      p.x=bmx+sg*(th+(Math.abs(off)-th)*COMP);
    }
    return p;
  }
  /* arm targets: bend the sleeves down along the arms */
  function armDelta(side){
    var sh=side<0?bL:bR;
    var el=side<0?lm[13]:lm[14],wr=side<0?lm[15]:lm[16];
    var dirx=0,diry=1,armLen=bw*1.05;
    if(vis(el)&&vis(wr)){
      var e1={x:LX(el),y:LY(el)},w2={x:LX(wr),y:LY(wr)};
      var L1=Math.hypot(e1.x-sh.x,e1.y-sh.y),L2=Math.hypot(w2.x-e1.x,w2.y-e1.y);
      armLen=Math.max(L1+L2,bw*0.7);
      dirx=w2.x-sh.x;diry=w2.y-sh.y;
      var dl=Math.hypot(dirx,diry)||1;dirx/=dl;diry/=dl;
    }
    if(diry<0.25){dirx=0;diry=1}
    var A=baseMap(side<0?g.cuffLx:g.cuffRx,side<0?g.cuffLy:g.cuffRy);
    var curx=A.x-sh.x,cury=A.y-sh.y;
    var curL=Math.hypot(curx,cury)||1;
    var a0=Math.atan2(cury,curx),a1=Math.atan2(diry,dirx);
    var dd=a1-a0;
    while(dd>Math.PI)dd-=2*Math.PI;while(dd<-Math.PI)dd+=2*Math.PI;
    return {delta:clamp(dd,-DMAX,DMAX),sh:sh};
  }
  var dL=armDelta(-1),dR=armDelta(1);

  function map(u,vv){
    var p=baseMap(u,vv);
    var e=(p.x-bmx)/(0.5*bw);
    var wgt=clamp((Math.abs(e)-0.92)/0.6,0,1);
    if(wgt>0&&p.y<hipY+bw*0.10){
      var D=e<0?dL:dR;
      if(D.delta){
        var dx=p.x-D.sh.x,dy=p.y-D.sh.y;
        var th2=D.delta*wgt,c2=Math.cos(th2),s2=Math.sin(th2);
        p.x=D.sh.x+dx*c2-dy*s2;
        p.y=D.sh.y+dx*s2+dy*c2;
      }
    }
    return p;
  }

  var cols=12,rows=16,pts=[],j,i2;
  for(j=0;j<=rows;j++){
    var row=[];
    for(i2=0;i2<=cols;i2++){
      var u=(i2/cols)*g.w,vv=(j/rows)*g.h;
      var q=map(u,vv);
      row.push({x:q.x,y:q.y,u:u,v:vv});
    }
    pts.push(row);
  }
  var gctx=gar.getContext('2d');
  gctx.clearRect(0,0,CW,CH);
  var out=gctx.createImageData(CW,CH);
  var gsrc;try{gsrc=g.canvas.getContext('2d').getImageData(0,0,g.w,g.h)}catch(e){gsrc=null}
  if(gsrc)warp(out,CW,CH,{data:gsrc.data,w:g.w,h:g.h},{cols:cols,rows:rows,pts:pts});
  gctx.putImageData(out,0,0);

  /* head is never covered by the garment: soft-cut the face ellipse */
  var headW=bw*0.44;
  if(vis(lm[7])&&vis(lm[8]))headW=Math.hypot(LX(lm[7])-LX(lm[8]),LY(lm[7])-LY(lm[8]))||headW;
  var hcx=vis(lm[7])&&vis(lm[8])?(LX(lm[7])+LX(lm[8]))/2:bmx;
  var hcy=vis(lm[7])&&vis(lm[8])?(LY(lm[7])+LY(lm[8]))/2:LY(lm[0])||bmy-bw*0.4;
  hcy+=headW*0.34;
  gctx.save();
  gctx.globalCompositeOperation='destination-out';
  var grd=gctx.createRadialGradient(hcx,hcy,headW*0.35,hcx,hcy,headW*0.78);
  grd.addColorStop(0,'rgba(0,0,0,1)');grd.addColorStop(0.72,'rgba(0,0,0,1)');grd.addColorStop(1,'rgba(0,0,0,0)');
  gctx.fillStyle=grd;
  gctx.beginPath();gctx.ellipse(hcx,hcy,headW*0.66,headW*0.86,0,0,Math.PI*2);gctx.fill();
  /* neck shadow so the collar sits on the body instead of floating */
  gctx.globalCompositeOperation='source-atop';
  var nsh=gctx.createRadialGradient(bmx,bmy-bw*0.02,0,bmx,bmy-bw*0.02,bw*0.34);
  nsh.addColorStop(0,'rgba(0,0,0,0.42)');nsh.addColorStop(1,'rgba(0,0,0,0)');
  gctx.fillStyle=nsh;gctx.fillRect(0,0,CW,CH);
  gctx.restore();

  /* soft contact shadow under the garment */
  var sctx=shad.getContext('2d');
  sctx.clearRect(0,0,CW,CH);
  sctx.save();
  try{sctx.filter='brightness(0) blur('+(7*dpr).toFixed(1)+'px)'}catch(e){}
  sctx.globalAlpha=0.5;
  sctx.drawImage(gar,0,3*dpr);
  sctx.restore();

  gar.style.opacity='1';
  shad.style.opacity='0.75';
}
window.openTryon=openTryon;window.closeTryon=closeTryon;
function boot(){inject();watchView();var box=document.getElementById('products');if(box)new MutationObserver(inject).observe(box,{childList:true,subtree:true})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
