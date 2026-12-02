/* ELPOP hero refresh: hero search pill submits into the real store search. */
function heroSearch(e){
  if(e&&e.preventDefault)e.preventDefault();
  var q=document.getElementById('heroQ'),v=q?q.value.trim():'';
  var s=document.getElementById('search');
  if(s){s.value=v;s.dispatchEvent(new Event('input',{bubbles:true}));}
  var shop=document.getElementById('shop');
  if(shop&&shop.scrollIntoView)shop.scrollIntoView({behavior:'smooth'});
  return false;
}
