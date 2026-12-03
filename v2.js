(function(){
function ready(f){if(document.readyState!=='loading')f();else document.addEventListener('DOMContentLoaded',f);}
ready(function(){try{
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var rtl=function(){return document.documentElement.dir==='rtl'};
var D={en:{all:'All',tabs:['Fashion','Footwear','Bags & Eyewear','Beauty & Fragrance'],more:'Show all work',less:'Show fewer',ref:'Reference',res:'Result',hint:'Drag to compare the source photo with the final campaign image.',note:'Every image below is a finished campaign piece. Filter by category, tap any image to enlarge.',x:'of'},
ar:{all:'الكل',tabs:['أزياء','أحذية','شنط ونظارات','عناية وعطور'],more:'شوف كل الأعمال',less:'اعرض أقل',ref:'الأصل',res:'النتيجة',hint:'اسحب وقارن الصورة الأصلية بالنتيجة النهائية.',note:'كل صورة هنا حملة جاهزة. اختار القسم واضغط على أي صورة لتكبيرها.',x:'من'}};
var t=function(){return rtl()?D.ar:D.en};

/* ---- compare sliders from existing proof pairs ---- */
var proof=$('#proof');
var pairs=$$('[data-duo]',proof).map(function(f){return {ref:$('.duo-ref img',f),res:$('.duo-res img',f)};}).filter(function(p){return p.ref&&p.res});
var cmps=[];
if(proof&&pairs.length){
 var row=document.createElement('div');row.className='cmp-row';
 pairs.forEach(function(p){
  var f=document.createElement('figure');f.className='cmp';
  f.innerHTML='<img alt="'+(p.res.alt||'')+'" src="'+p.res.getAttribute('src')+'" loading="lazy" decoding="async"><div class="cmp-ref"><img alt="'+(p.ref.alt||'')+'" src="'+p.ref.getAttribute('src')+'" loading="lazy" decoding="async"></div><span class="cmp-line"></span><span class="cmp-knob">&#8249;&#8250;</span><span class="cmp-tag l"></span><span class="cmp-tag r"></span><input type="range" min="0" max="100" value="50" aria-label="Compare reference and result">';
  var inp=$('input',f);
  function set(v){f.style.setProperty('--p',v+'%');inp.value=v;}
  inp.addEventListener('input',function(){f.__u=1;set(inp.value)});
  f.__set=set;set(96);
  row.appendChild(f);cmps.push(f);
 });
 var last=$$('.cta-row',proof)[0];proof.insertBefore(row,last||null);
 var hint=document.createElement('p');hint.className='cmp-hint';row.after(hint);
 /* cycle through all proof pairs; reference and result always change together */
 var pool=[],seenR={};
 $$('figure.duo[data-duo]').forEach(function(d){var a=$('.duo-ref img',d),b=$('.duo-res img',d);if(!a||!b)return;var ra=a.getAttribute('src');if(seenR[ra])return;seenR[ra]=1;pool.push({ref:ra,res:b.getAttribute('src'),ra:a.alt,rb:b.alt});});
 if(pool.length>cmps.length&&!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)){
  var shown=cmps.map(function(f,i){var r=$('.cmp-ref img',f).getAttribute('src');for(var k=0;k<pool.length;k++)if(pool[k].ref===r)return k;return i});
  cmps.forEach(function(f,i){
   var over=false,vis=false,busy=false;
   f.addEventListener('pointerenter',function(){over=true});f.addEventListener('pointerleave',function(){over=false});
   f.addEventListener('touchstart',function(){over=true;clearTimeout(f.__h);f.__h=setTimeout(function(){over=false},9000)},{passive:true});
   if('IntersectionObserver' in window)new IntersectionObserver(function(es){vis=es[0].isIntersecting}).observe(f);
   function next(){for(var o=1;o<=pool.length;o++){var k=(shown[i]+o)%pool.length;if(shown.indexOf(k)<0)return k}return shown[i]}
   function tick(){
    if(document.hidden||over||!vis||busy)return;
    var k=next();if(k===shown[i])return;var P=pool[k],ia=new Image(),ib=new Image(),n=0,prev=shown[i];busy=true;shown[i]=k;
    function go(){if(++n<2)return;
     f.classList.add('swap');
     setTimeout(function(){var im=$$('img',f);var rimg=$('.cmp-ref img',f),simg=f.querySelector(':scope > img');
      rimg.src=P.ref;rimg.alt=P.ra||'';simg.src=P.res;simg.alt=P.rb||'';f.__set(50);
      requestAnimationFrame(function(){f.classList.remove('swap');busy=false});},520);}
    ia.onload=ib.onload=go;ia.onerror=ib.onerror=function(){shown[i]=prev;busy=false};ia.src=P.ref;ib.src=P.res;
   }
   setInterval(tick,5200+i*1700);
  });
 }
 if('IntersectionObserver' in window){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;var f=e.target;io.unobserve(f);if(f.__u)return;
   var t0=null,from=96,to=50,d=1500;
   (function step(ts){if(f.__u)return;if(t0===null)t0=ts;var k=Math.min(1,(ts-t0)/d);k=1-Math.pow(1-k,3);f.__set(Math.round(from+(to-from)*k));if(k<1)requestAnimationFrame(step)})(performance.now());
  });},{threshold:.55});
  cmps.forEach(function(f){io.observe(f)});
 } else cmps.forEach(function(f){f.__set(50)});
}

/* ---- films: play muted loops when visible ---- */
if('IntersectionObserver' in window){
 var fo=new IntersectionObserver(function(es){es.forEach(function(e){var c=e.target,v=$('video',c);if(!v)return;
  if(e.isIntersecting){v.muted=true;var p=v.play();if(p&&p.catch)p.catch(function(){});c.classList.add('playing')}
  else{v.pause();c.classList.remove('playing')}});},{threshold:.6});
 $$('#films .vcard').forEach(function(c){fo.observe(c)});
}

/* ---- curated gallery ---- */
var W=window.__ROT;var work=$('#work');
if(W&&W.SER&&work){
 var SER=W.SER;var all=[];SER.forEach(function(a,i){a.forEach(function(u){all.push({u:u,c:i})})});
 var pick=['gown-limo','samba-float','croc-dramatic','gold-hero','ctre-group','obag-hero','asics-hero','skin-hero','denim-hero','derby-onfeet','frag-hero','gown-stairs'];
 var front=pick.map(function(k){return all.filter(function(x){return x.u.indexOf('/'+k+'.')>-1})[0]}).filter(Boolean);
 var cur='all',expanded=false,vis=[];
 var gal=document.createElement('div');gal.className='gal';
 gal.innerHTML='<div class="gal-tabs" role="tablist"></div><div class="gal-grid"></div><div class="gal-more"><button type="button"></button></div>';
 var anchor=$('.sindex',work)||$('.series',work);work.insertBefore(gal,anchor);
 document.documentElement.classList.add('v2g');
 var tabs=$('.gal-tabs',gal),grid=$('.gal-grid',gal),more=$('.gal-more button',gal);
 var count=function(i){return SER[i].length};
 function renderTabs(){var T=t();var h='<button class="gal-tab'+(cur==='all'?' on':'')+'" data-c="all">'+T.all+'<b>'+all.length+'</b></button>';
  T.tabs.forEach(function(n,i){h+='<button class="gal-tab'+(cur===String(i)?' on':'')+'" data-c="'+i+'">'+n+'<b>'+count(i)+'</b></button>'});tabs.innerHTML=h;}
 function renderGrid(){var list;
  if(cur==='all')list=expanded?all:front;else list=all.filter(function(x){return String(x.c)===cur});
  vis=list;var T=t();
  grid.innerHTML=list.map(function(x,i){return '<figure class="gal-item" style="animation-delay:'+Math.min(i,10)*35+'ms" data-i="'+i+'"><img loading="'+(i<8?"eager":"lazy")+'" decoding="async" src="'+x.u+'" alt="'+T.tabs[x.c]+'"></figure>'}).join('');
  more.parentNode.style.display=cur==='all'?'flex':'none';more.textContent=expanded?T.less:T.more+' ('+all.length+')';}
 function render(){renderTabs();renderGrid();var n=$('.sec-note',work);if(n){n.removeAttribute('data-i18n');n.textContent=t().note;}var g=$('.ghost',work);if(g)g.textContent=String(all.length);
  $$('.cmp-tag.l').forEach(function(e){e.textContent=t().ref});$$('.cmp-tag.r').forEach(function(e){e.textContent=t().res});var h=$('.cmp-hint');if(h)h.textContent=t().hint;}
 tabs.addEventListener('click',function(e){var b=e.target.closest('.gal-tab');if(!b)return;cur=b.dataset.c;render();});
 more.addEventListener('click',function(){expanded=!expanded;renderGrid();if(!expanded)gal.scrollIntoView({behavior:'smooth',block:'start'})});
 /* lightbox */
 var lb=document.createElement('div');lb.className='v2lb';lb.innerHTML='<button class="x" aria-label="Close">&times;</button><button class="pv" aria-label="Previous">&#8249;</button><img alt=""><button class="nx" aria-label="Next">&#8250;</button><div class="ct"></div>';document.body.appendChild(lb);
 var li=0,im=$('img',lb),ct=$('.ct',lb);
 function show(i){li=(i+vis.length)%vis.length;im.src=vis[li].u;im.alt=t().tabs[vis[li].c];ct.textContent=(li+1)+' '+t().x+' '+vis.length;}
 function open(i){show(i);lb.classList.add('open');document.body.style.overflow='hidden'}
 function close(){lb.classList.remove('open');document.body.style.overflow=''}
 grid.addEventListener('click',function(e){var f=e.target.closest('.gal-item');if(f)open(+f.dataset.i)});
 $('.x',lb).onclick=close;$('.pv',lb).onclick=function(e){e.stopPropagation();show(li-1)};$('.nx',lb).onclick=function(e){e.stopPropagation();show(li+1)};
 lb.addEventListener('click',function(e){if(e.target===lb)close()});
 document.addEventListener('keydown',function(e){if(!lb.classList.contains('open'))return;if(e.key==='Escape')close();if(e.key==='ArrowRight')show(li+(rtl()?-1:1));if(e.key==='ArrowLeft')show(li+(rtl()?1:-1))});
 var sx=null;lb.addEventListener('touchstart',function(e){sx=e.touches[0].clientX},{passive:true});
 lb.addEventListener('touchend',function(e){if(sx===null)return;var dx=e.changedTouches[0].clientX-sx;sx=null;if(Math.abs(dx)>50)show(li+(dx<0?1:-1))},{passive:true});
 render();
 var lbtn=$('#langBtn');if(lbtn)lbtn.addEventListener('click',function(){setTimeout(render,80)});
 if(localStorage&&localStorage.getItem('aaLang')==='ar')setTimeout(render,200);
}
}catch(e){console&&console.warn('v2',e)}});
})();
