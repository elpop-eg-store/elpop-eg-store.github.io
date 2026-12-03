/* ELPOP fitting stage (2026-12-04): built from the store's real product list. No invented data. */
(function(){
var root=document.getElementById('fit');if(!root)return;
var sel=null,cat='';
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]})}
function money(n){return Number(n||0).toLocaleString('en-US')+' ج.م'}
function all(){var l=null;try{l=JSON.parse(localStorage.getItem('elpop_products_v1'))}catch(e){}return (l&&l.length?l:(window.ELPOP_SEED||[])).filter(function(p){return p&&p.img})}
function cats(l){var o=[];l.forEach(function(p){if(p.cat&&o.indexOf(p.cat)<0)o.push(p.cat)});return o}
function isSeed(p){return (window.ELPOP_SEED||[]).some(function(s){return String(s.id)===String(p.id)&&s.img===p.img})}
function card(p,cls){return '<button type="button" class="fit-card" data-id="'+esc(p.id)+'"><img loading="lazy" alt="'+esc(p.name)+'" src="'+esc(p.img)+'"><b>'+esc(p.name)+'</b><small>'+money(p.price).replace(' ج.م',' EGP')+'</small></button>'}
function render(){
  var A=all();if(!A.length){root.hidden=true;return}root.hidden=false;
  var cs=cats(A);if(cat&&cs.indexOf(cat)<0)cat='';
  var L=A.filter(function(p){return !cat||p.cat===cat});
  var i=0;L.forEach(function(p,k){if(String(p.id)===String(sel))i=k});
  var cur=L[i];sel=cur.id;
  function at(k){return L[(k%L.length+L.length)%L.length]}
  var left=[],right=[];
  if(L.length>=5){left=[at(i-2),at(i-1)];right=[at(i+1),at(i+2)]}
  else{var o=L.filter(function(_,k){return k!==i});left=o.slice(0,Math.ceil(o.length/2));right=o.slice(Math.ceil(o.length/2))}
  var pills='<button type="button" class="fit-pill'+(cat?'':' on')+'" data-cat="">الكل</button>'+cs.map(function(c){return '<button type="button" class="fit-pill'+(c===cat?' on':'')+'" data-cat="'+esc(c)+'">'+esc(c)+'</button>'}).join('');
  var strip=L.filter(function(_,k){return k!==i}).map(card).join('');
  root.innerHTML='<div class="fit-bg"></div><div class="fit-word"><b>FIT</b></div><div class="wrap fit-in">'
  +'<div class="fit-head"><span class="eyebrow">غرفة القياس</span><h2>شوف اللوك قبل ما تطلبه</h2><p>اختار قطعة وشوفها على المنصة، وبعدين جربها عليك بكاميرتك.</p></div>'
  +'<div class="fit-pills">'+pills+'</div>'
  +'<div class="fit-stagewrap"><div class="fit-col">'+left.map(card).join('')+'</div>'
  +'<div class="fit-stage"><span class="fit-badge">'+esc(cur.cat||'')+'</span><img alt="'+esc(cur.name)+'" src="'+esc(cur.img)+'"></div>'
  +'<div class="fit-col">'+right.map(card).join('')+'</div></div>'
  +'<div class="fit-strip">'+strip+'</div>'
  +'<div class="fit-bar"><img alt="" src="'+esc(cur.img)+'"><div class="fit-meta"><b>'+esc(cur.name)+'</b><small>'+money(cur.price).replace(' ج.م',' EGP')+'</small></div>'
  +'<button type="button" class="btn btn-glass" data-act="try">جربها عليك</button><button type="button" class="btn btn-primary" data-act="add">أضف للسلة</button></div>'
  +(isSeed(cur)?'<p class="fit-note">صور المنتجات الحالية عينات تجريبية، مش منتجات ELPOP الحقيقية.</p>':'')+'</div>';
}
root.addEventListener('click',function(e){
  var t=e.target.closest&&e.target.closest('button');if(!t)return;
  if(t.hasAttribute('data-cat')){cat=t.getAttribute('data-cat');sel=null;render();return}
  if(t.classList.contains('fit-card')){sel=t.getAttribute('data-id');render();return}
  var a=t.getAttribute('data-act');
  if(a==='add'&&window.addToCart)window.addToCart(sel);
  if(a==='try'&&window.openTryon){var p=all().filter(function(x){return String(x.id)===String(sel)})[0];if(p)window.openTryon(p.img,p.name)}
});
function hook(){var r=window.renderProducts;if(r&&!r.__fit){var w=function(){var x=r.apply(this,arguments);try{render()}catch(e){}return x};w.__fit=1;window.renderProducts=w}}
hook();render();
})();
