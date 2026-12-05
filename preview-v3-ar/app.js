(function(){
'use strict';
var C=function(x,a,b){return Math.min(b===undefined?1:b,Math.max(a===undefined?0:a,x))};
var eio=function(x){return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};
var P=function(p,a,b){return eio(C((p-a)/(b-a)))};
var L=function(a,b,p){return a+(b-a)*p};
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- data (from the live site) ---------- */
var S=[
['01','Classic Sneaker','Floating hero, stitching macro and street style.',10,['samba-frontlow','samba-float','samba-letters'],'samba'],
['02','Stiletto Heels','Mirror finishes, floating pairs and cream leather.',6,['heels-hero','heels-floatpair','heels-macro'],'heels'],
['03','Croc Leather Bag','Burgundy croc embossing on red silk drapes.',4,['croc-dramatic','croc-bag','croc-macro'],'croc'],
['04','Evening Gown','Gold sequins, a grand staircase and a waiting limousine.',8,['gown-limo','gown-stairs','gown-night'],'gown'],
['05','Eyewear Editorial','Black acetate on silver branches, worn with sharp tailoring.',14,['eye-4','dg-portrait','dg-float'],'eye'],
['06','Athletic Tracksuits','Three colorways, one elevator, flash photography.',9,['ctre-greysun','ctre-two','ctre-navyover'],null],
['07','Running Shoe','Mint studio athletics, ready stance to full stride.',7,['asics-hero','asics-stride','asics-feet'],'asics'],
['08','Desert Lounge','A 16-second desert camp fashion film, built from one reference sheet: the clothes, the model and the location.',0,[],'desert','../videos/df.mp4','../videos/df.jpg','0:16'],
['09','Python-Effect Handbag','Amber light, black silk and python texture.',7,['bag-4','bag-2','bag-6'],'bag'],
['10','Niche Fragrance','Desert light, stone pedestals and a clear bottle.',9,['frag-hero','frag-drift','frag-oasis'],null],
['11','Gold Hair-Care','Black and gold bottles in a golden glow.',8,['gold-hero','gold-group','gold-tube'],null],
['12','Skincare Ritual','Lather, glass and fresh ingredients.',10,['skin-portrait','skin-hero','skin-lather'],null],
['13','Burnt Orange Bag','Sage studio, a vintage scooter and pebbled leather.',6,['obag-hero','obag-ride','obag-product'],null],
['14','Retro Red Runner','High-velocity red: smoke, sparks and light trails.',6,['red-hero','red-ignition','red-trail'],null],
['15','City Puffer','A black puffer through downtown streets.',6,['puff-hero','puff-downtown','puff-walk'],null],
['16','Denim Editorial','Ripped, pearl-studded denim and a black convertible.',5,['denim-hero','denim-seated','denim-detail'],null],
['17','Monochrome Derby','A chunky black derby in black-on-black studio light.',10,['derby-hero','derby-float','derby-onfeet'],null],
['18','Foam Runner','Marbled foam, floating on a blue gradient.',6,['foam-hero','foam-low','foam-macro'],null]
].map(function(a){return{no:a[0],t:a[1],cap:a[2],cnt:a[3],im:a[4],ref:a[5],vid:a[6],poster:a[7],dur:a[8]}});
var pimg=function(n){return '../preview-v4/photos/'+n+'.webp'};

/* ---------- intro ---------- */
var wm=$('#introWm'),word='ABDELRAHMAN ALI';
word.split('').forEach(function(ch,i){var s=document.createElement('span'),k=document.createElement('i');k.textContent=ch===' '?'\u00a0':ch;k.style.animationDelay=(0.15+i*0.045)+'s';s.appendChild(k);wm.appendChild(s)});
var dot=document.createElement('span'),di=document.createElement('i');di.textContent='.';di.className='o';di.style.animationDelay='1s';dot.appendChild(di);wm.appendChild(dot);
function start(){document.body.classList.remove('is-loading');document.body.classList.add('ready');$('#intro').classList.add('out');setTimeout(function(){$('#intro').style.display='none'},1100)}
setTimeout(start,reduce?50:2000);

/* ---------- nav ---------- */
var nav=$('#nav'),burger=$('#burger');
burger.addEventListener('click',function(){var o=!nav.classList.contains('open');nav.classList.toggle('open',o);burger.setAttribute('aria-expanded',o);document.body.style.overflow=o?'hidden':''});
$$('#navLinks a').forEach(function(a){a.addEventListener('click',function(){nav.classList.remove('open');burger.setAttribute('aria-expanded',false);document.body.style.overflow=''})});
var lightSecs=['proof','work','about'].map(function(id){return document.getElementById(id)});
function navState(){
  var y=window.scrollY;nav.classList.toggle('solid',y>60);
  var probe=24,light=false;
  lightSecs.forEach(function(s){var r=s.getBoundingClientRect();if(r.top<=probe&&r.bottom>probe)light=true});
  nav.classList.toggle('light',light);
}

/* ---------- reveal ---------- */
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.15});
$$('.rv').forEach(function(el,i){io.observe(el)});

/* ---------- hero parallax ---------- */
var tiles=$$('.tile');
function heroPar(){var y=window.scrollY;if(y>window.innerHeight*1.3)return;tiles.forEach(function(t){var k=parseFloat(t.dataset.par)||.06;t.firstElementChild.style.transform='translateY('+(-y*k)+'px)'})}

/* ---------- proof (scroll-driven) ---------- */
var proof=$('#proof'),stage=$('#stage'),lyrs={};$$('.lyr').forEach(function(l){lyrs[l.dataset.k]=l});
var DEF={ref:[430,430,-560,-60,140,20,0],logo:[300,380,-190,-290,280,12,-4],scene:[330,420,520,-230,-120,-18,2],col:[330,230,520,200,200,-10,0],shape:[400,300,-70,250,-140,6,12]};
var RES=[500,625];
var steps=$$('#steps li'),proofBar=$('#proofBar');
function proofUpdate(){
  var r=proof.getBoundingClientRect(),H=window.innerHeight,total=r.height-H,p=C(-r.top/total);
  if(r.bottom<-50||r.top>H+50)return;
  var W=window.innerWidth,mob=W<900,u=mob?Math.min(W/640,H/980):Math.min(W/1440,H/900),xs=mob?.5:1,ys=mob?.8:1;
  var appear=P(p,0,.08),spread=P(p,.12,.40),conv=P(p,.50,.66),land=P(p,.62,.78),fin=P(p,.80,1);
  var k=spread*(1-conv),sc=L(1,.88,conv);
  Object.keys(DEF).forEach(function(key,i){
    var d=DEF[key],el=lyrs[key],fl=Math.sin(p*14+i*1.7)*14*k;
    el.style.width=d[0]*u+'px';el.style.height=d[1]*u+'px';el.style.left=-d[0]*u/2+'px';el.style.top=-d[1]*u/2+'px';
    el.style.transform='translate3d('+(d[2]*xs*k*u)+'px,'+((d[3]*ys*k+fl)*u)+'px,'+(d[4]*k)+'px) rotateY('+(d[5]*k)+'deg) rotateX('+(d[6]*k)+'deg) scale('+sc+')';
    if(key==='ref'){el.style.opacity=appear*(1-P(p,.58,.68));el.style.clipPath='inset(0 0 '+((1-appear)*100)+'% 0)'}
    else{el.style.opacity=C((spread-.12)*4)*(1-P(p,.52,.62));}
    var chip=el.querySelector('.chip');if(chip)chip.style.opacity=(key==='ref'?appear:C((spread-.5)*3))*(1-conv);
  });
  var res=lyrs.res,rs=mob?.62:1;
  res.style.width=480*u*rs+'px';res.style.height=600*u*rs+'px';res.style.left=-480*u*rs/2+'px';res.style.top=-600*u*rs/2+'px';
  res.style.opacity=land;res.style.transform='translate3d(0,0,'+L(-200,60,land)+'px) scale('+(L(.8,1+fin*.04,land))+')';
  res.style.filter='blur('+((1-land)*10)+'px)';res.style.clipPath='polygon(0 0,'+L(0,140,land)+'% 0,'+L(-40,100,land)+'% 100%,0 100%)';
  stage.style.transform='rotateY('+(Math.sin(p*5)*6)+'deg) rotateX('+(Math.cos(p*4)*2)+'deg)';
  var on=p>=.74?3:p>=.55?2:p>=.14?1:0;steps.forEach(function(s,i){s.classList.toggle('on',i===on)});
  proofBar.style.width=(p*100)+'%';
}

/* ---------- films ---------- */
var films=$$('.film');
var fio=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target.querySelector('video');
  if(e.isIntersecting){if(!v.src){v.src=v.dataset.src}var pr=v.play();if(pr&&pr.catch)pr.catch(function(){})}else{v.pause()}})},{threshold:.55});
films.forEach(function(f){fio.observe(f);f.addEventListener('click',function(){openLb({vid:f.dataset.src,poster:f.querySelector('video').poster,t:f.dataset.title,no:'Film',cap:'Tap to watch with sound.',cnt:0,im:[],single:true})})});

/* ---------- work track ---------- */
var track=$('#track'),jump=$('#jump');
S.forEach(function(s,i){
  var cover=s.vid?s.poster:pimg(s.im[0]);
  var b=document.createElement('button');b.className='card';b.setAttribute('aria-label',s.t);
  b.innerHTML='<img loading="lazy" src="'+cover+'" alt="'+s.t+'">'+(s.vid?'<span class="play">▶</span>':'')+'<span class="card-t"><span class="m"><span>'+s.no+' / 18</span><span>'+(s.vid?'Film '+s.dur:s.cnt+' images')+'</span></span><h3 class="h">'+s.t+'</h3><p>'+s.cap+'</p></span>';
  b.addEventListener('click',function(){openLb(s)});track.appendChild(b);
  var j=document.createElement('button');j.innerHTML='<span>'+s.no+'</span>'+s.t;j.addEventListener('click',function(){openLb(s)});jump.appendChild(j);
});
var pin=$('#workPin'),sticky=$('#workSticky'),workBar=$('#workBar'),workCount=$('#workCount'),workRange=0;
function workLayout(){
  if(window.innerWidth<=900){pin.style.height='';track.style.transform='';workRange=0;return}
  workRange=Math.max(0,track.scrollWidth-window.innerWidth+0);
  pin.style.height=(workRange*1.05+window.innerHeight)+'px';
}
function workUpdate(){
  if(!workRange){var tr=track;var m=tr.scrollWidth-tr.clientWidth;var q=m>0?tr.scrollLeft/m:0;workBar.style.width=(q*100)+'%';workCount.textContent=pad(Math.round(q*(S.length-1))+1)+' / 18';return}
  var r=pin.getBoundingClientRect(),H=window.innerHeight,tot=r.height-H,p=C(-r.top/(tot||1));
  track.style.transform='translate3d('+(-p*workRange)+'px,0,0)';
  workBar.style.width=(p*100)+'%';workCount.textContent=pad(Math.round(p*(S.length-1))+1)+' / 18';
}
track.addEventListener('scroll',function(){if(!workRange)workUpdate()},{passive:true});
function pad(n){return n<10?'0'+n:''+n}

/* ---------- lightbox ---------- */
var lb=$('#lb'),lbMedia=$('#lbMedia'),lbThumbs=$('#lbThumbs'),cur=null,idx=0,lastFocus=null;
function items(s){return s.single?[{vid:s.vid,poster:s.poster}]:(s.vid?[{vid:s.vid,poster:s.poster}]:s.im.map(function(n){return{img:pimg(n)}}))}
function openLb(s){
  cur=s;cur.list=items(s);idx=0;lastFocus=document.activeElement;
  $('#lbNo').textContent=s.single?s.no:s.no+' / 18';$('#lbTitle').textContent=s.t;$('#lbCap').textContent=s.cap;
  $('#lbCount').textContent=s.single?'Preview':(s.vid?'Fashion film · '+s.dur:'Showing '+s.im.length+' of '+s.cnt+' images');
  var pr=$('#lbPair');pr.innerHTML='';
  if(s.ref&&!s.single){var f1=document.createElement('figure');f1.innerHTML='<img src="../sources/'+s.ref+'-ref.jpg" alt="Source reference"><figcaption>Source reference</figcaption>';
    var f2=document.createElement('figure');f2.innerHTML='<img src="'+(s.vid?s.poster:pimg(s.im[0]))+'" alt="Final campaign image"><figcaption>'+(s.vid?'Film frame':'Final campaign image')+'</figcaption>';pr.appendChild(f1);pr.appendChild(f2)}
  lb.hidden=false;document.body.classList.add('lb-open');requestAnimationFrame(function(){lb.classList.add('show')});
  show(0);$('#lbX').focus();
}
function show(i){
  var n=cur.list.length;idx=(i+n)%n;var it=cur.list[idx];lbMedia.innerHTML='';
  if(it.vid){var v=document.createElement('video');v.src=it.vid;v.poster=it.poster||'';v.controls=true;v.playsinline=true;v.setAttribute('playsinline','');v.autoplay=true;lbMedia.appendChild(v);var pp=v.play();if(pp&&pp.catch)pp.catch(function(){})}
  else{var im=document.createElement('img');im.src=it.img;im.alt=cur.t;lbMedia.appendChild(im)}
  lbThumbs.innerHTML='';
  if(n>1)cur.list.forEach(function(x,k){var b=document.createElement('button');b.className=k===idx?'on':'';b.innerHTML='<img src="'+(x.img||x.poster)+'" alt="">';b.addEventListener('click',function(){show(k)});lbThumbs.appendChild(b)});
  $('#lbPrev').style.display=$('#lbNext').style.display=n>1?'':'none';
}
function closeLb(){lb.classList.remove('show');document.body.classList.remove('lb-open');var v=$('video',lbMedia);if(v)v.pause();setTimeout(function(){lb.hidden=true;lbMedia.innerHTML=''},350);if(lastFocus&&lastFocus.focus)lastFocus.focus()}
$('#lbX').addEventListener('click',closeLb);
$('#lbPrev').addEventListener('click',function(){show(idx-1)});$('#lbNext').addEventListener('click',function(){show(idx+1)});
document.addEventListener('keydown',function(e){if(lb.hidden)return;if(e.key==='Escape')closeLb();if(e.key==='ArrowLeft')show(idx-1);if(e.key==='ArrowRight')show(idx+1)});
var tx=null;lb.addEventListener('touchstart',function(e){tx=e.touches[0].clientX},{passive:true});
lb.addEventListener('touchend',function(e){if(tx===null)return;var d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>50)show(idx+(d<0?1:-1));tx=null});

/* ---------- loop ---------- */
var ticking=false;
function frame(){ticking=false;navState();heroPar();proofUpdate();workUpdate()}
function req(){if(!ticking){ticking=true;requestAnimationFrame(frame)}}
window.addEventListener('scroll',req,{passive:true});
window.addEventListener('resize',function(){workLayout();req()});
window.addEventListener('load',function(){workLayout();req()});
workLayout();frame();
})();
