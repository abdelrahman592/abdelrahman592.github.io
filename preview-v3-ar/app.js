(function(){
'use strict';
var C=function(x,a,b){return Math.min(b===undefined?1:b,Math.max(a===undefined?0:a,x))};
var eio=function(x){return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};
var P=function(p,a,b){return eio(C((p-a)/(b-a)))};
var L=function(a,b,p){return a+(b-a)*p};
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- data ---------- */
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
var SAR=[
['سنيكر كلاسيك','لقطة معلّقة في الهوا، ماكرو للخياطة، وستايل شارع.'],
['كعب ستيليتو','تشطيبات مرايا، أزواج معلّقة، وجلد كريمي.'],
['شنطة جلد كروك','نقشة كروك بورجوندي على ستائر حرير أحمر.'],
['فستان سهرة','ترتر دهبي، سلم كبير، وليموزين مستنية.'],
['نظارات إعلانية','أسيتات أسود على فروع فضية، مع تفصيل قماش حاد.'],
['تراكات رياضية','تلات ألوان، أسانسير واحد، وتصوير بفلاش.'],
['جزمة جري','استوديو نعناعي، من وقفة الاستعداد للخطوة الكاملة.'],
['لاونج الصحرا','فيلم أزياء 16 ثانية في مخيم صحراوي، اتبنى من شيت مرجع واحد: الهدوم والموديل والمكان.'],
['شنطة نقشة ثعبان','إضاءة عنبرية، حرير أسود، وملمس ثعبان.'],
['عطر نيش','ضوء صحراوي، قواعد حجرية، وزجاجة شفافة.'],
['عناية بالشعر دهبي','زجاجات سودا ودهبي في وهج دافي.'],
['روتين عناية بالبشرة','رغوة وزجاج ومكونات طازجة.'],
['شنطة برتقالي محروق','استوديو سيدج، سكوتر قديم، وجلد محبب.'],
['جزمة حمرا ريترو','أحمر بسرعة عالية: دخان وشرر ومسارات ضوء.'],
['جاكيت بافر','بافر أسود في شوارع وسط البلد.'],
['دنيم إعلاني','دنيم مقطّع باللؤلؤ، وعربية مكشوفة سودا.'],
['ديربي أسود','ديربي أسود تقيل في إضاءة استوديو أسود على أسود.'],
['فوم رانر','فوم مرخّم معلّق على تدرّج أزرق.']
];
var pimg=function(n){return '../preview-v4/photos/'+n+'.webp'};

/* ---------- i18n ---------- */
var WA_EN='https://wa.me/201556528559?text='+encodeURIComponent("Hi Abdelrahman, I'd like to start with one photo of my product.");
var WA_AR='https://wa.me/201556528559?text='+encodeURIComponent('أهلاً عبدالرحمن، حابب أبدأ بصورة واحدة لمنتجي');
var D={
en:{
nLogo:'Abdelrahman Ali <span>— Giza</span>',
nFilms:'Films',nWork:'Work',nProcess:'Process',nAbout:'About',nContact:'Contact',navWa:'WhatsApp ↗',
kickA:'AI product &amp; fashion studio',kickB:'Based in Giza · Working worldwide',
hT1:'Reference in<b>.</b>',hT2:'Campaign out<b>.</b>',
tC0:'Footwear',tC1:'Bags',tC2:'Fragrance',tC3:'Skincare',
heroSub:'<b>Campaign images and short ad films</b> for your product, starting from one simple photo. Finished by hand, ready for your store, ads and social.',
ctaStart:'Send one product photo on WhatsApp ↗',
pLabel:'01 — Proof',pH:'Source <b class="g">→</b> Result<b>.</b>',
pNote:'Every campaign starts from a simple photo of your product. Same product, new scene: shape, colour and logo are checked against your photo before delivery.',
c1:'01 Source photo',pk0:'Source photo',pk1:'Logo · checked',pk2:'Colour · checked',pk3:'Shape · checked',c2:'02 Logo · checked',c3:'03 New scene',c4:'04 Colour · checked',c5:'05 Shape · checked',c6:'Final campaign image',
st1:'01 Send one photo',st2:'02 Generate &amp; upscale',st3:'03 Finish by hand',st4:'04 Delivered',
fLabel:'02 — Films',fTitle:'AI Ad<br>Films<b>.</b>',
fNote:'Short ad films built with AI from product and character references, edited to final cut. Preview each film in motion, tap to watch with sound.',
fm1:'Black jacket — Cairo fashion film',fm2:'Desert Lounge — fashion film',fm3:'Face care — skincare ad',fm4:'Cream jar — skincare ad',
wLabel:'03 — Work',wTitle:'Selected<br>Work<b>.</b>',
wNote:'131 AI concept images in 18 series. Each series leads with its strongest final frames; where a source reference informed the work, a source → result pair is one tap away. All series are self-initiated concept studies, not commissioned by or affiliated with the brands shown.',
hint:'Scroll →',jump:'Jump to a series',
prLabel:'04 — Process',prTitle:'How the work<br>is made<b>.</b>',
prNote:'Each image is generated with AI, upscaled to high-resolution detail, then retouched and reviewed by hand before delivery. Films follow the same path: reference preparation, generation, edit, review.',
p1h:'Send one photo',p1p:'Send a simple photo of your product on WhatsApp. That is all it takes to start. If I need more, I will ask.',
p2h:'Generate &amp; upscale',p2p:'Scenes are generated with AI from your photo and upscaled for high-resolution detail.',
p3h:'Finish by hand',p3p:'Every image is retouched and reviewed by hand before delivery. Films are edited to a final cut.',
fpTitle:'Commercial use',fpP:'Every final image and film is yours to use in your ads, store, social and print. Your product assets and logos stay yours. AI-generated images follow the generation tools\' terms, so exclusive copyright registration cannot be promised.',
aLabel:'05 — About',aTitle:'Behind<br>the work<b>.</b>',
aBody:'I\'m <b>Abdelrahman</b>, a Giza-based visual artist with six years of hands-on retouching, photography and video editing, now focused on AI product and fashion imagery. I art-direct every campaign, generate the scenes with AI, then retouch and review each image myself.',
cKick:'Contact',cTitle:'Got a product photo<br>ready<b class="g">?</b>',
cP:'Send one photo of your product and a word about what you need. I reply with ideas and a quote.',
ctaContact:'Send one product photo on WhatsApp ↗',
lPhone:'Phone',lMail:'Email',lMostaql:'Mostaql',lFreelancer:'Freelancer',ftB:'Based in Giza · Working worldwide',
lbAria:'Series viewer',lbClose:'Close',lbPrevA:'Previous',lbNextA:'Next',
lbFilm:'Film',lbPreview:'Preview',lbFashionFilm:'Fashion film',lbSrc:'Source reference',lbFin:'Final campaign image',lbFrame:'Film frame'
},
ar:{
nLogo:'عبدالرحمن علي <span>— الجيزة</span>',
nFilms:'الأفلام',nWork:'الأعمال',nProcess:'طريقة الشغل',nAbout:'عني',nContact:'تواصل',navWa:'واتساب ↗',
kickA:'استوديو منتجات وأزياء بالذكاء الاصطناعي',kickB:'من الجيزة · بنشتغل مع العالم كله',
hT1:'تدخل بصورة<b>.</b>',hT2:'تطلع بحملة<b>.</b>',
tC0:'أحذية',tC1:'شنط',tC2:'عطور',tC3:'سكين كير',
heroSub:'<b>صور حملات وأفلام إعلانية قصيرة</b> لمنتجك، وكل اللي محتاجه منك صورة واحدة بسيطة. وأنا بظبطها بإيدي وتطلع جاهزة لمتجرك وإعلاناتك والسوشيال ميديا.',
ctaStart:'ابعتلي صورة منتجك على واتساب ↗',
pLabel:'01 — قبل وبعد',pH:'من الصورة <b class="g">←</b> للنتيجة<b>.</b>',
pNote:'كل حملة بتبدأ بصورة بسيطة من منتجك. نفس المنتج في مشهد جديد، وقبل التسليم بقارن الشكل واللون واللوجو بصورتك الأصلية.',
c1:'01 الصورة الأصلية',pk0:'الصورة الأصلية',pk1:'اللوجو · مطابق',pk2:'اللون · مطابق',pk3:'الشكل · مطابق',c2:'02 اللوجو · مطابق',c3:'03 مشهد جديد',c4:'04 اللون · مطابق',c5:'05 الشكل · مطابق',c6:'صورة الحملة النهائية',
st1:'01 ابعت صورة واحدة',st2:'02 توليد وتحسين الدقة',st3:'03 لمسة أخيرة بإيدي',st4:'04 التسليم',
fLabel:'02 — الأفلام',fTitle:'أفلام إعلانية<br>بالذكاء الاصطناعي<b>.</b>',
fNote:'أفلام إعلانية قصيرة بتتعمل بالذكاء الاصطناعي من صور المنتج والشخصيات المرجعية، وبتتظبط في المونتاج لحد النسخة النهائية. شوف كل فيلم وهو بيتحرك، واضغط عليه تشوفه بالصوت.',
fm1:'جاكيت أسود — فيلم أزياء في القاهرة',fm2:'لاونج الصحرا — فيلم أزياء',fm3:'عناية بالوش — إعلان للبشرة',fm4:'برطمان كريم — إعلان بشرة',
wLabel:'03 — الأعمال',wTitle:'أعمال<br>مختارة<b>.</b>',
wNote:'131 صورة بالذكاء الاصطناعي في 18 سلسلة. كل سلسلة بتبدأ بأقوى صورها النهائية، ولو فيه صورة مرجعية أثّرت في الشغل، الأصل والنتيجة على بعد ضغطة واحدة. كل السلاسل شغل شخصي، مش متعمول لحساب البراندات اللي ظاهرة ولا تابع ليها.',
hint:'اسحب ←',jump:'اختار سلسلة',
prLabel:'04 — طريقة الشغل',prTitle:'الشغل بيتعمل<br>إزاي<b>.</b>',
prNote:'كل صورة بتتولّد بالذكاء الاصطناعي، وبعدها بحسّن دقتها عشان التفاصيل تطلع واضحة، وبظبطها وأراجعها بإيدي قبل التسليم. والأفلام بنفس الخطوات: تجهيز المراجع، توليد، مونتاج، مراجعة.',
p1h:'ابعت صورة واحدة',p1p:'ابعت صورة بسيطة لمنتجك على واتساب، وده كل اللي محتاجه عشان نبدأ. لو احتجت حاجة تانية هقولك.',
p2h:'توليد وتحسين الدقة',p2p:'بولّد المشاهد بالذكاء الاصطناعي من صورتك، وبحسّن دقتها عشان التفاصيل تطلع واضحة.',
p3h:'لمسة أخيرة بإيدي',p3p:'كل صورة بتتظبط وبتتراجع بإيدي قبل ما تتسلم، والأفلام بتتمونتج لحد النسخة النهائية.',
fpTitle:'حقوق الاستخدام',fpP:'كل صورة وفيلم نهائي من حقك تستخدمه في إعلاناتك ومتجرك والسوشيال والطباعة. وصور منتجاتك ولوجوهاتك تفضل ملكك. الصور المتولّدة بالذكاء الاصطناعي بتخضع لشروط أدوات التوليد، عشان كده مقدرش أوعد بتسجيل حقوق ملكية حصرية.',
aLabel:'05 — عني',aTitle:'ورا<br>الشغل<b>.</b>',
aBody:'أنا <b>عبدالرحمن</b>، فنان بصري من الجيزة، عندي ست سنين شغل فعلي في الريتاتش والتصوير ومونتاج الفيديو، ودلوقتي بركّز على صور المنتجات والأزياء بالذكاء الاصطناعي. أنا اللي بحدد الاتجاه الفني لكل حملة، وبولّد المشاهد، وبعدين بريتّش كل صورة وأراجعها بنفسي.',
cKick:'تواصل',cTitle:'عندك صورة لمنتجك<br>جاهزة<b class="g">?</b>',
cP:'ابعتلي صورة واحدة لمنتجك وسطرين عن اللي محتاجه، وهرد عليك بأفكار وسعر.',
ctaContact:'ابعتلي صورة منتجك على واتساب ↗',
lPhone:'تليفون',lMail:'إيميل',lMostaql:'مستقل',lFreelancer:'فريلانسر',ftB:'من الجيزة · بنشتغل مع العالم كله',
lbAria:'معرض السلسلة',lbClose:'إغلاق',lbPrevA:'اللي قبل',lbNextA:'اللي بعد',
lbFilm:'فيلم',lbPreview:'معاينة',lbFashionFilm:'فيلم أزياء',lbSrc:'الصورة الأصلية',lbFin:'صورة الحملة النهائية',lbFrame:'لقطة من الفيلم'
}};
var lang='en';
try{var st=localStorage.getItem('aaLang');if(st==='ar'||st==='en')lang=st;else if((navigator.language||'').toLowerCase().indexOf('ar')===0)lang='ar';}catch(e){}
function t(k){return (D[lang]&&D[lang][k]!=null)?D[lang][k]:(D.en[k]!=null?D.en[k]:'')}
function plural(n){if(lang!=='ar')return n+(n===1?' image':' images');if(n===1)return 'صورة واحدة';if(n===2)return 'صورتين';return n+(n>=3&&n<=10?' صور':' صورة')}
function seriesTitle(s,i){return lang==='ar'?SAR[i][0]:s.t}
function seriesCap(s,i){return lang==='ar'?SAR[i][1]:s.cap}

/* ---------- intro ---------- */
var wm=$('#introWm'),word='ABDELRAHMAN ALI';
word.split('').forEach(function(ch,i){var s=document.createElement('span'),k=document.createElement('i');k.textContent=ch===' '?'\u00a0':ch;k.style.animationDelay=(0.15+i*0.045)+'s';s.appendChild(k);wm.appendChild(s)});
var dot=document.createElement('span'),di=document.createElement('i');di.textContent='.';di.className='o';di.style.animationDelay='1s';dot.appendChild(di);wm.appendChild(dot);
var started=false;
function start(){if(started)return;started=true;document.body.classList.remove('is-loading');document.body.classList.add('ready');var n=$('#intro');if(n){n.classList.add('out');setTimeout(function(){n.style.display='none'},1100)}}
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
$$('.rv').forEach(function(el){io.observe(el)});

/* ---------- hero parallax ---------- */
var tiles=$$('.tile');
function heroPar(){var y=window.scrollY;if(y>window.innerHeight*1.3)return;tiles.forEach(function(t){var k=parseFloat(t.dataset.par)||.06;t.firstElementChild.style.transform='translateY('+(-y*k)+'px)'})}

/* ---------- proof (scroll-driven) ---------- */
var proof=$('#proof'),pRes=$('#pRes'),pLine=$('#pLine'),pTagA=$('#pTagA'),pTagB=$('#pTagB'),pPip=$('#pPip'),pChecks=$$('#pChecks .pchip');
var steps=$$('#steps li'),proofBar=$('#proofBar');
function proofUpdate(){
  var r=proof.getBoundingClientRect(),H=window.innerHeight,total=r.height-H,p=C(-r.top/total);
  if(r.bottom<-50||r.top>H+50)return;
  var rtl=document.documentElement.dir==='rtl';
  var wipe=P(p,.10,.58), e=wipe*wipe*(3-2*wipe), x=(1-e)*100;
  pRes.style.clipPath=rtl?'inset(0 0 0 '+x+'%)':'inset(0 '+x+'% 0 0)';
  pLine.style.opacity=(wipe>0.01&&wipe<0.94)?1:0;pLine.style.insetInlineStart=(e*100)+'%';
  pTagA.style.opacity=1-P(wipe,.35,.55);pTagB.style.opacity=P(wipe,.6,.85);
  var pip=P(p,.58,.72);pPip.style.opacity=pip;pPip.style.transform='translateY('+((1-pip)*16)+'px)';
  pChecks.forEach(function(c,i){var v=P(p,.66+i*.08,.74+i*.08);c.style.opacity=v;c.style.transform='translateY('+((1-v)*8)+'px)'});
  var on=p>=.84?3:p>=.58?2:p>=.1?1:0;steps.forEach(function(s,i){s.classList.toggle('on',i===on)});
  proofBar.style.width=(p*100)+'%';
}

/* ---------- films ---------- */
var navEl=document.getElementById('nav');function setNavH(){if(navEl)document.documentElement.style.setProperty('--navh',navEl.offsetHeight+'px')}setNavH();addEventListener('resize',setNavH);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(setNavH);
var films=$$('.film');
var fio=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target.querySelector('video');
  if(e.isIntersecting){if(!v.src){v.src=v.dataset.src}v.addEventListener('playing',function(){v.classList.add('on')},{once:true});var pr=v.play();if(pr&&pr.catch)pr.catch(function(){})}else{v.pause()}})},{threshold:.55});
films.forEach(function(f){fio.observe(f);f.addEventListener('click',function(){openLb({vid:f.dataset.src,poster:f.querySelector('video').poster,t:f.dataset.title,no:t('lbFilm'),cap:t('lbPreview'),cnt:0,im:[],single:true})})});

/* ---------- work track ---------- */
var track=$('#track'),jump=$('#jump');
function renderWork(){
  track.innerHTML='';jump.innerHTML='';
  S.forEach(function(s,i){
    var cover=s.vid?s.poster:pimg(s.im[0]);
    var b=document.createElement('button');b.className='card';b.setAttribute('aria-label',seriesTitle(s,i));
    var meta=s.vid?(t('lbFilm')+' '+s.dur):plural(s.cnt);
    b.innerHTML='<img loading="lazy" src="'+cover+'" alt="'+seriesTitle(s,i)+'">'+(s.vid?'<span class="play">▶</span>':'')+'<span class="card-t"><span class="m"><span>'+s.no+' / 18</span><span>'+meta+'</span></span><h3 class="h">'+seriesTitle(s,i)+'</h3><p>'+seriesCap(s,i)+'</p></span>';
    b.addEventListener('click',function(){openLb(s)});track.appendChild(b);
    var j=document.createElement('button');j.innerHTML='<span>'+s.no+'</span>'+seriesTitle(s,i);j.addEventListener('click',function(){openLb(s)});jump.appendChild(j);
  });
}
renderWork();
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
  var i=S.indexOf(s);
  $('#lbNo').textContent=s.single?s.no:(s.no+' / 18');
  $('#lbTitle').textContent=s.single?s.t:(i>-1?seriesTitle(s,i):s.t);
  $('#lbCap').textContent=s.single?s.cap:(i>-1?seriesCap(s,i):s.cap);
  var cnt=s.single?t('lbPreview'):(s.vid?(t('lbFashionFilm')+' · '+s.dur):(s.im.length<s.cnt?(plural(s.im.length)+' · '+plural(s.cnt).replace(/^\d+/,'')+' '+(lang==='ar'?'في السلسلة':'in the series')):plural(s.im.length)));
  if(lang==='ar'&&!s.single&&!s.vid&&s.im.length<s.cnt)cnt=s.im.length+' صور معاينة · '+s.cnt+' في السلسلة';
  if(lang==='en'&&!s.single&&!s.vid&&s.im.length<s.cnt)cnt=s.im.length+' preview images · '+s.cnt+' in the series';
  $('#lbCount').textContent=cnt;
  var pr=$('#lbPair');pr.innerHTML='';
  if(s.ref&&!s.single){var f1=document.createElement('figure');f1.innerHTML='<img src="../sources/'+s.ref+'-ref.jpg" alt="'+t('lbSrc')+'"><figcaption>'+t('lbSrc')+'</figcaption>';
    var f2=document.createElement('figure');f2.innerHTML='<img src="'+(s.vid?s.poster:pimg(s.im[0]))+'" alt="'+t('lbFin')+'"><figcaption>'+(s.vid?t('lbFrame'):t('lbFin'))+'</figcaption>';pr.appendChild(f1);pr.appendChild(f2)}
  lb.hidden=false;document.body.classList.add('lb-open');requestAnimationFrame(function(){lb.classList.add('show')});
  show(0);$('#lbX').focus();
}
function show(i){
  var n=cur.list.length;idx=(i+n)%n;var it=cur.list[idx];lbMedia.innerHTML='';
  if(it.vid){var v=document.createElement('video');v.src=it.vid;v.poster=it.poster||'';v.controls=true;v.playsinline=true;v.setAttribute('playsinline','');v.autoplay=true;lbMedia.appendChild(v);var pp=v.play();if(pp&&pp.catch)pp.catch(function(){})}
  else{var im=document.createElement('img');im.src=it.img;im.alt=cur.t;lbMedia.appendChild(im)}
  lbThumbs.innerHTML='';
  if(n>1)cur.list.forEach(function(x,k){var b=document.createElement('button');b.className=k===idx?'on':'';b.innerHTML='<img loading="lazy" src="'+(x.img||x.poster)+'" alt="'+t('lbPreview')+' '+(k+1)+'">';b.addEventListener('click',function(){show(k)});lbThumbs.appendChild(b)});
  $('#lbPrev').style.display=$('#lbNext').style.display=n>1?'':'none';
}
function closeLb(){lb.classList.remove('show');document.body.classList.remove('lb-open');var v=$('video',lbMedia);if(v)v.pause();setTimeout(function(){lb.hidden=true;lbMedia.innerHTML=''},350);if(lastFocus&&lastFocus.focus)lastFocus.focus()}
$('#lbX').addEventListener('click',closeLb);
$('#lbPrev').addEventListener('click',function(){show(idx-1)});$('#lbNext').addEventListener('click',function(){show(idx+1)});
document.addEventListener('keydown',function(e){if(lb.hidden)return;if(e.key==='Escape')closeLb();if(e.key==='ArrowLeft')show(idx-1);if(e.key==='ArrowRight')show(idx+1)});
var tx=null;lb.addEventListener('touchstart',function(e){tx=e.touches[0].clientX},{passive:true});
lb.addEventListener('touchend',function(e){if(tx===null)return;var d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>50)show(idx+(d<0?1:-1));tx=null});

/* ---------- language ---------- */
function setLang(l){
  lang=(l==='ar')?'ar':'en';
  var h=document.documentElement;h.setAttribute('lang',lang);
  if(lang==='ar')h.setAttribute('dir','rtl');else h.removeAttribute('dir');
  $$('[data-i18n]').forEach(function(el){var k=el.getAttribute('data-i18n');var v=t(k);if(v)el.innerHTML=v});
  $$('[data-i18n-aria]').forEach(function(el){var k=el.getAttribute('data-i18n-aria');var v=t(k);if(v)el.setAttribute('aria-label',v)});
  $$('[data-i18n-title]').forEach(function(el){var k=el.getAttribute('data-i18n-title');var v=t(k);if(v)el.setAttribute('data-title',v)});
  $$('[data-wa]').forEach(function(a){a.setAttribute('href',lang==='ar'?WA_AR:WA_EN)});
  document.title=lang==='ar'?'عبدالرحمن علي | تصوير منتجات وأزياء بالذكاء الاصطناعي':'Abdelrahman Ali | AI Product & Fashion Photography';
  var b=$('#langBtn');if(b)b.textContent=(lang==='ar'?'EN':'عربي');
  try{localStorage.setItem('aaLang',lang)}catch(e){}
  renderWork();workLayout();req();
  $$('[data-i18n-alt]').forEach(function(e){e.alt=t(e.getAttribute('data-i18n-alt'))});
}
$('#langBtn').addEventListener('click',function(){setLang(lang==='ar'?'en':'ar')});

/* ---------- loop ---------- */
var ticking=false;
function frame(){ticking=false;navState();heroPar();proofUpdate();workUpdate()}
function req(){if(!ticking){ticking=true;requestAnimationFrame(frame)}}
window.addEventListener('scroll',req,{passive:true});
window.addEventListener('resize',function(){workLayout();req()});
window.addEventListener('load',function(){workLayout();req()});
setLang(lang);
workLayout();frame();
})();
