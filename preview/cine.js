/* cine.js - cinematic layer for Abdelrahman Ali portfolio (preview branch only)
   Additive: loaded after v2.js. Never touches production behavior when absent.
   Scenes register themselves; shared utilities live on window.CINE. */
(function(){
"use strict";
if(window.CINE) return;
var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var hasGSAP = typeof gsap !== 'undefined';
var isTouch = window.matchMedia && window.matchMedia('(hover: none), (pointer: coarse)').matches;
var CINE = window.CINE = {
  reduced: reduced,
  hasGSAP: hasGSAP,
  touch: isTouch,
  scenes: {},
  _cleanup: [],
  /* audit 2026-12-04 (Claude+Gemini): global pin hygiene */
  refreshAll: null,
  dir: function(){ return document.documentElement.dir === 'rtl' ? -1 : 1; },
  isMobile: function(){ return window.matchMedia('(max-width:760px)').matches; },
  onCleanup: function(f){ this._cleanup.push(f); },
  cleanup: function(){ this._cleanup.forEach(function(f){ try{ f(); }catch(e){} }); this._cleanup = []; },
  /* finish a timeline cleanly on skip: resolve to final state instead of killing,
     so clearProps/final styles apply and Lenis never stays locked */
  skippable: function(tl, minMs){
    var t0 = performance.now(), done = false;
    function skip(){
      if(done || performance.now() - t0 < minMs) return;
      done = true;
      tl.progress(1);
      remove();
    }
    function remove(){
      window.removeEventListener('wheel', skip, {passive:true});
      window.removeEventListener('touchstart', skip, {passive:true});
      window.removeEventListener('pointerdown', skip);
      window.removeEventListener('keydown', skip);
    }
    window.addEventListener('wheel', skip, {passive:true});
    window.addEventListener('touchstart', skip, {passive:true});
    window.addEventListener('pointerdown', skip);
    window.addEventListener('keydown', skip);
    var prev = tl.eventCallback('onComplete');
    tl.eventCallback('onComplete', function(){ remove(); if(prev) prev(); });
    CINE.onCleanup(remove);
    return skip;
  },
  /* once per browser session */
  sessionSeen: function(key){
    try{
      var k = 'cine_' + key;
      if(sessionStorage.getItem(k)) return true;
      sessionStorage.setItem(k, '1');
      return false;
    }catch(e){ return false; }
  }
};
function ready(f){ if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', f); else setTimeout(f, 0); }
ready(function(){
  Object.keys(CINE.scenes).forEach(function(name){
    try{ CINE.scenes[name](CINE); }catch(e){ if(window.console) console.warn('cine scene', name, e); }
  });
});
window.addEventListener('pagehide', function(){ CINE.cleanup(); });

/* audit fixes: reload mid-pin must not restore a stale scroll offset into a pin;
   one global refresh after fonts, full load and every language switch, so lazy
   images and the EN/AR flip can't leave triggers below them stale */
if('scrollRestoration' in history) history.scrollRestoration = 'manual';
if(hasGSAP && typeof ScrollTrigger !== 'undefined'){
  ScrollTrigger.config({ignoreMobileResize:true});
  var _rT = 0;
  CINE.refreshAll = function(){ clearTimeout(_rT); _rT = setTimeout(function(){ ScrollTrigger.refresh(true); }, 250); };
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ CINE.refreshAll(); });
  window.addEventListener('load', function(){ CINE.refreshAll(); });
  if('MutationObserver' in window){
    new MutationObserver(function(ms){
      if(ms.some(function(m){ return m.attributeName === 'dir' || m.attributeName === 'lang'; })) CINE.refreshAll();
    }).observe(document.documentElement, {attributes:true, attributeFilter:['dir','lang']});
  }
}
/* reduced-motion read once at load; a live toggle rebuilds the page state cleanly */
try{
  var _rm = window.matchMedia('(prefers-reduced-motion: reduce)');
  var _rmOn = function(e){ if(e.matches !== reduced) location.reload(); };
  if(_rm.addEventListener) _rm.addEventListener('change', _rmOn); else _rm.addListener(_rmOn);
}catch(e){}
})();

/* ---------- scene 01: cinematic brand intro ----------
   Beats (reviewed by Claude + Gemini 2026-12-03):
   orange hairline sweep -> "A." monogram masked rise + dot snap ->
   gown-limo opens as a 2.39:1 slit, expands to full frame ->
   frame collapses into the first hero card's measured rect (shared element)
   while the paper hero wipes in -> headline by line, chars only on one word. */
CINE.scenes.s01intro = function(C){
  var ov = document.getElementById('cineIntro');
  if(!ov) return;
  var mode = window.__CINE_INTRO__ || 'off';
  var html = document.documentElement;
  function finish(){
    html.classList.remove('cine-intro-pending');
    try{ sessionStorage.setItem('cine_intro','1'); }catch(e){}
    if(ov.parentNode) ov.parentNode.removeChild(ov);
    document.body.style.overflow='';
    if(window.ScrollTrigger) ScrollTrigger.refresh();
  }
  if(mode === 'off'){ if(ov.parentNode) ov.parentNode.removeChild(ov); return; }
  if(!C.hasGSAP){ finish(); return; }

  document.body.style.overflow='hidden';

  if(mode === 'short'){
    ov.classList.add('ci-short');
    var tlS = gsap.timeline({onComplete: finish});
    tlS.to(ov,{opacity:0,duration:.55,ease:'power2.out',delay:.1});
    return;
  }

  var card = document.querySelector('.hero-strip .hcard');
  var heroTitle = document.getElementById('heroTitle');
  var rtl = C.dir() === -1;

  /* split one headline word into chars (LTR only; Arabic shaping forbids it) */
  if(heroTitle && !rtl){
    var row2 = heroTitle.querySelectorAll('.row>span')[1];
    if(row2 && row2.firstChild && row2.firstChild.nodeType===3){
      var word = row2.firstChild.textContent.split(' ')[0];
      var rest = row2.firstChild.textContent.slice(word.length);
      var frag = '';
      for(var i=0;i<word.length;i++) frag += '<span class="cine-ch">'+word[i]+'</span>';
      row2.firstChild.remove();
      row2.insertAdjacentHTML('afterbegin', frag + rest);
    }
  }

  var tl = gsap.timeline({onComplete: finish}); window.__CINE_T1=tl;
  if(C.isMobile()) tl.timeScale(1.6); /* about 1.5s on phones */
  C.skippable(tl, 300);

  /* 1. hairline sweep */
  tl.to('.ci-line',{scaleX:1,duration:.35,ease:'expo.inOut'},0)
  /* 2. monogram masked rise + dot snap, deliberate hold */
    .to('.ci-a',{y:0,yPercent:0,duration:.45,ease:'expo.out',onStart:function(){gsap.set('.ci-a',{yPercent:0})}},.15)
    .to('.ci-dot',{scale:1,duration:.3,ease:'back.out(2)'},.5)
    .to({},{duration:.15}) /* hold */
  /* 3. slit opens to full frame, monogram exits */
    .to('.ci-mono',{yPercent:-110,duration:.4,ease:'power3.in'},.75)
    .to('.ci-line',{opacity:0,duration:.2},.75)
    .to('.ci-frame',{clipPath:'inset(0% 0 0% 0)',duration:.55,ease:'expo.inOut'},.8)
    .to('.ci-frame img',{scale:1,duration:1.4,ease:'power2.out'},.8)
  /* 4. handoff: frame collapses into the hero card rect as the paper hero appears */
    .add(function(){
      if(!card) return;
      var r = card.getBoundingClientRect();
      var top = Math.max(0,r.top), left = Math.max(0,r.left);
      var right = Math.max(0, window.innerWidth - r.right);
      var bottom = Math.max(0, window.innerHeight - r.bottom);
      gsap.set(card,{opacity:0});
      tl.to(ov,{backgroundColor:'rgba(10,8,6,0)',duration:.5,ease:'power2.inOut'},1.25)
        .to('.ci-frame',{clipPath:'inset('+top+'px '+right+'px '+bottom+'px '+left+'px round 10px)',duration:.5,ease:'expo.inOut'},1.25)
        .set(card,{opacity:1},1.75)
        .to('.ci-frame',{opacity:0,duration:.15},1.75);
    },1.05);

  /* 5. hero content: headline by line (chars on one word LTR), fades, card cascade */
  if(heroTitle){
    var rows = heroTitle.querySelectorAll('.row>span');
    if(rtl){
      tl.from(rows,{opacity:0,y:26,duration:.5,stagger:.12,ease:'power3.out'},1.35);
    }else{
      tl.from(rows,{yPercent:112,duration:.55,stagger:.1,ease:'power4.out'},1.35);
      var chs = heroTitle.querySelectorAll('.cine-ch');
      if(chs.length) tl.from(chs,{yPercent:112,rotate:4,duration:.5,stagger:.02,ease:'power4.out'},1.42);
    }
  }
  tl.from('[data-fade]',{y:24,opacity:0,duration:.5,stagger:.09,ease:'power3.out'},1.45);
  var rest = document.querySelectorAll('.hero-strip .hcard:not(:first-child)');
  tl.fromTo(rest,{clipPath:'inset(100% 0 0 0)'},{clipPath:'inset(0% 0 0 0)',duration:.6,stagger:{each:.08,from:'start'},ease:'power4.inOut'},1.5)
    .fromTo(rest,{},{duration:.01},1.9); /* settle beat */
  var restImgs = document.querySelectorAll('.hero-strip .hcard:not(:first-child) img');
  tl.fromTo(restImgs,{scale:1.25},{scale:1,duration:.9,stagger:.07,ease:'power3.out'},1.5);
};

/* ---------- scene 02: the call sheet ----------
   Reviewed by Claude + Gemini 2026-12-03: keep it editorial (hairlines, no boxes),
   thin orange rule draws left to right while the row dims to ~35%,
   neutral copy (no "old way" judgement), sneaker source photo hands off into
   the proof section's first pair, mobile keeps the sequence without the pin. */
CINE.scenes.s02sheet = function(C){
  var sec = document.getElementById('cineS2');
  if(!sec) return;
  var rows = [].slice.call(sec.querySelectorAll('.s2-row'));
  var rules = [].slice.call(sec.querySelectorAll('.s2-rule'));
  var title = sec.querySelector('.s2-title .row>span');
  var out = sec.querySelector('.s2-out');
  var thumbs = [].slice.call(sec.querySelectorAll('.s2-thumbs img'));

  if(C.reduced || !C.hasGSAP){
    /* static final state: list crossed off, photo shown */
    gsap.set(rules,{scaleX:1});
    gsap.set(rows,{opacity:.35});
    gsap.set(out,{opacity:1});
    return;
  }

  var rtl = C.dir() === -1;

  if(C.isMobile()){
    /* no pin: rows reveal, strikes run once, fold on a short scrub */
    gsap.set(rows,{opacity:0,y:26});
    gsap.set(out,{opacity:0,y:34});
    ScrollTrigger.create({trigger:sec,start:'top 78%',once:true,
      onEnter:function(){
        gsap.to(rows,{opacity:1,y:0,duration:.6,stagger:.09,ease:'power3.out'});
        if(title) gsap.from(title,{yPercent:110,duration:.7,ease:'power4.out'});
      }});
    ScrollTrigger.create({trigger:sec,start:'top 55%',once:true,
      onEnter:function(){
        gsap.to(rules,{scaleX:1,duration:.5,stagger:.34,ease:'power2.inOut',delay:.5});
        gsap.to(rows,{opacity:.35,duration:.4,stagger:.34,delay:.5});
        gsap.to(thumbs,{opacity:.9,duration:.8,stagger:.18,delay:.3});
        gsap.to(out,{opacity:1,y:0,duration:.8,delay:2.2,ease:'power3.out'});
      }});
    gsap.to(sec.querySelector('.s2-list'),{rotateX:-70,opacity:.3,transformOrigin:'top center',
      scrollTrigger:{trigger:sec,start:'bottom 45%',end:'bottom 0%',scrub:.6}});
    return;
  }

  /* desktop: pinned, scrubbed */
  gsap.set(out,{opacity:0,y:50});
  var tl = gsap.timeline({scrollTrigger:{trigger:sec,start:'top top',end:'+=165%',pin:true,scrub:.6,anticipatePin:1}});
  if(title) tl.from(title,{yPercent:112,duration:.5,ease:'power4.out'},0);
  tl.from(rows,{opacity:0,y:34,duration:.5,stagger:.07,ease:'power3.out'},.06)
    .to(thumbs,{opacity:.92,duration:.5,stagger:.1,ease:'power2.out'},.2)
    .to(rules,{scaleX:1,duration:.5,stagger:.06,ease:'power2.inOut'},.55)
    .to(rows,{opacity:.35,duration:.4,stagger:.06},.6)
    .to(sec.querySelector('.s2-list'),{rotateX:-72,opacity:0,transformOrigin:'top center',duration:.55,ease:'power2.inOut'},1.15)
    .to('.s2-thumbs',{opacity:0,duration:.4},1.2)
    .to(out,{opacity:1,y:0,duration:.6,ease:'power3.out'},1.3);
};

/* ---------- scene 03: the transformation ----------
   Reviewed by Gemini 2026-12-03: radial darkroom front from the product's own
   position, tight feather (each pixel either source or result, never a ghost),
   no RGB split, key-light bias, exposure rim decays instead of overshooting,
   no slogans over the image, only the corner label swap. */
CINE.scenes.s03transform = function(C){
  var sec = document.getElementById('cineS3');
  if(!sec) return;
  var canvas = sec.querySelector('.s3-canvas');
  var fbRes = sec.querySelector('.s3-fb-res');
  var capA = sec.querySelector('.s3-cap-a');
  var capB = sec.querySelector('.s3-cap-b');

  if(C.reduced){
    sec.classList.add('no-gl');
    if(fbRes) fbRes.style.clipPath = 'circle(120% at 50% 52%)';
    gsap.set(capA,{opacity:0});
    gsap.set(capB,{opacity:1});
    return;
  }

  /* touch devices: CSS develop (clip-path circle), no WebGL, unless a real-device pass proves the shader smooth */
  var useGL = !C.touch && !(window.CINE_FORCE_GL === false);
  var SRC = '../preview-v4/sources/samba-ref.webp', RES = '../preview-v4/photos/samba-float.webp';
  var renderer = null, progress = 0, t0 = performance.now(), raf = 0, live = false;
  var dprCap = C.isMobile() ? 1.5 : 2;

  /* scroll progress drives everything; a darkroom curve with a mid-development catch */
  function curve(p){
    if(p < 0.15) return p * 0.35;
    if(p < 0.78){
      var q = (p - 0.15) / 0.63;              /* 0..1 across the develop */
      var eased = q < 0.5 ? 2*q*q : 1-Math.pow(-2*q+2,2)/2;
      var catchHold = Math.sin(Math.min(1,q*1.15)*Math.PI) * 0.05; /* brief settle */
      return 0.05 + eased * 0.86 - catchHold;
    }
    return 1.0;
  }

  function paint(){
    raf = 0;
    if(!live) return;
    var time = (performance.now() - t0) / 1000;
    if(renderer) renderer.draw(progress, time);
    else if(fbRes) fbRes.style.clipPath = 'circle(' + (progress*78).toFixed(1) + '% at 50% 52%)';
    if(progress > 0.78 && progress < 1.001){ raf = requestAnimationFrame(paint); }
    else { raf = 0; }
  }
  function kick(){ if(!raf && live) raf = requestAnimationFrame(paint); }

  function boot(){
    var srcImg = new Image(), resImg = new Image(), left = 2;
    function ready(){
      if(--left) return;
      if(useGL && window.CINEGL && canvas){
        try{ renderer = window.CINEGL.create(canvas); }catch(e){ renderer = null; }
      }
      if(renderer){
        renderer.setTextures(srcImg, resImg);
        renderer.setOrigin(0.5, 0.52);   /* the sneaker sits just below centre in both frames */
      }else{
        sec.classList.add('no-gl');
      }
      kick();
    }
    srcImg.onload = ready; resImg.onload = ready;
    srcImg.onerror = function(){ left--; ready(); };
    resImg.onerror = function(){ left--; ready(); };
    srcImg.src = SRC; resImg.src = RES;
  }

  var st = ScrollTrigger.create({
    trigger: sec, start: 'top top', end: (C.isMobile() ? '+=75%' : '+=110%'), pin: true, scrub: .5, anticipatePin: 1,
    onUpdate: function(self){
      progress = curve(self.progress);
      kick();
    },
    onToggle: function(self){ live = self.isActive; if(live) kick(); }
  });

  /* captions swap only at the end; nothing is said over the image while it develops */
  ScrollTrigger.create({trigger: sec, start: 'top top', end: (C.isMobile() ? '+=75%' : '+=110%'),
    onUpdate: function(self){
      var p = self.progress;
      gsap.set(capA,{opacity: p < .78 ? 1 : 0});
      gsap.set(capB,{opacity: p >= .78 ? 1 : 0});
    }});

  boot();
  C.onCleanup(function(){ live = false; if(raf) cancelAnimationFrame(raf); });
};

/* ---------- scene 04: how it is built ----------
   Reviewed by Claude + Gemini 2026-12-03: real distinct frames (no slicing the final),
   lighting = the real final with a contrast pass, hairline frames, varied sizes,
   staggered timing, one active label, mobile without pin or translateZ. */
CINE.scenes.s04process = function(C){
  var sec = document.getElementById('cineS4');
  if(!sec) return;
  var L = [].slice.call(sec.querySelectorAll('.s4-l'));
  var fin = sec.querySelector('.s4-final');
  var labs = [].slice.call(sec.querySelectorAll('.s4-labels li'));
  function on(i){ labs.forEach(function(el,k){ el.classList.toggle('on', k===i); }); }
  if(C.reduced || !C.hasGSAP){
    gsap.set(fin,{opacity:1}); labs.forEach(function(el){ el.classList.add('on'); }); return;
  }
  var d = C.dir(), mob = C.isMobile();
  var from = [{x:-60*d,y:-40},{x:70*d,y:30},{x:-50*d,y:60},{x:60*d,y:70},{x:0,y:0}];
  var tl = gsap.timeline({defaults:{ease:'power2.out'}});
  L.forEach(function(el,i){
    var t = i*0.9;
    tl.fromTo(el,{opacity:0,x:from[i].x,y:from[i].y,scale:mob?1:1.06},{opacity:i===4?.55:1,x:0,y:0,scale:1,duration:.8},t)
      .call(function(){ on(i); },null,t+.05)
      .call(function(){ on(i); },null,t+.05);
  });
  tl.addLabel('hold',4.6)
    .to(L.slice(0,4),{opacity:.0,duration:.7,stagger:.1},'hold+=.2')
    .to(L[4],{opacity:0,duration:.5},'hold+=.5')
    .to(fin,{opacity:1,duration:.9},'hold+=.4')
    .call(function(){ on(5); },null,'hold+=.9')
    .to({}, {duration:.6});
  tl.call(function(){},null,0);
  var cfg = mob
    ? {trigger:sec,start:'top 65%',end:'bottom 70%',scrub:.5}
    : {trigger:sec,start:'top top',end:'+=220%',pin:true,scrub:.5,anticipatePin:1};
  tl.pause(); 
  ScrollTrigger.create(Object.assign({animation:tl},cfg,{onLeaveBack:function(){ on(-1); }}));
};

/* ---------- scene 05: contact-sheet reel ----------
   Reviewed by Claude + Gemini 2026-12-03: one lane, mixed aspect with stagger,
   focus via overlay opacity (not filter), live frame HUD, native scroll-snap on touch,
   resolved ending with a link into the gallery. */
CINE.scenes.s05reel = function(C){
  var sec = document.getElementById('cineS5');
  if(!sec) return;
  var track = sec.querySelector('.s5-track');
  var fr = [].slice.call(sec.querySelectorAll('.s5-f'));
  var num = sec.querySelector('.s5-num'), ser = sec.querySelector('.s5-series');
  var end = sec.querySelector('.s5-end');
  var names = null;
  function seriesName(k){ var el = document.querySelector('[data-s5n="'+k+'"]'); return el; }
  var cur = -1;
  function setFocus(i){
    if(i === cur) return; cur = i;
    num.textContent = (i+1 < 10 ? '0' : '') + (i+1);
    var key = 's5s' + fr[i].getAttribute('data-s');
    var src = sec.querySelector('.s5-names [data-i18n="'+key+'"]');
    if(src) ser.innerHTML = src.innerHTML;
  }
  function shade(el, v){ el.querySelector('.s5-shade').style.opacity = v; }
  if(C.reduced || !C.hasGSAP){
    fr.forEach(function(f){ shade(f,0); });
    if(end) end.style.opacity = 1;
    return;
  }
  if(C.isMobile()){
    fr.forEach(function(f){ shade(f,.5); });
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){ var i = fr.indexOf(e.target); fr.forEach(function(f,k){ shade(f,k===i?0:.5); }); setFocus(i); } });
    },{root:track,rootMargin:'0px -40% 0px -40%',threshold:0});
    fr.forEach(function(f){ io.observe(f); });
    C.onCleanup(function(){ io.disconnect(); });
    return;
  }
  var d = C.dir();
  function dist(){ return Math.max(0, track.scrollWidth - window.innerWidth); }
  var st = ScrollTrigger.create({
    trigger: sec, start:'top top', end:function(){ return '+=' + Math.round(dist()*0.62 + window.innerHeight*0.4); },
    pin:true, scrub:true, anticipatePin:1, invalidateOnRefresh:true,
    onUpdate:function(self){
      var p = self.progress, x = -dist() * p;
      track.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)';
      var mid = window.innerWidth/2, best = 0, bd = 1e9;
      fr.forEach(function(f,i){
        var r = f.getBoundingClientRect(), c = r.left + r.width/2, dd = Math.abs(c-mid);
        if(dd < bd){ bd = dd; best = i; }
        var k = Math.min(1, dd / (window.innerWidth*.42));
        shade(f, (0.5*k).toFixed(3));
        f.style.scale = (1.035 - 0.035*k).toFixed(4);
      });
      setFocus(best);
      end.style.opacity = p > .93 ? 1 : 0;
    }
  });
  C.onCleanup(function(){ st.kill(); });
};

/* ---------- scene 06: film stage ----------
   Reviewed by Claude + Gemini 2026-12-03: asymmetric non-interactive flanks, cut with a short
   dip to black, hairline = real currentTime/duration via rAF, one decoder at a time,
   play() rejection handled, pause on hidden/offscreen, saveData/slow = posters only,
   keyboard-reachable pause control, only real metadata. */
CINE.scenes.s06films = function(C){
  var sec = document.getElementById('cineS6'); if(!sec) return;
  var vs = [].slice.call(sec.querySelectorAll('.s6-v'));
  var vids = vs.map(function(v){ return v.querySelector('video'); });
  var bars = vs.map(function(v){ return v.querySelector('.s6-bar'); });
  var nEl = sec.querySelector('.s6-n'), meta = sec.querySelector('.s6-meta');
  var btn = sec.querySelector('.s6-pause'), prev = sec.querySelector('.s6-prev'), next = sec.querySelector('.s6-next');
  var dip = sec.querySelector('.s6-dip');
  var cn = navigator.connection || {};
  var lite = C.reduced || cn.saveData || /(^|-)2g$/.test(cn.effectiveType || '');
  var userPaused = false, active = -1, visible = false, raf = 0;
  function label(k){ var e = sec.querySelector('.s6-names [data-i18n="'+k+'"]'); return e ? e.textContent : ''; }
  function setBtn(){ btn.textContent = label(userPaused ? 's6play' : 's6pause'); }
  function attach(i, pre){ var v = vids[i]; if(v && !v.getAttribute('src')){ if(pre) v.preload = 'metadata'; v.setAttribute('src', v.getAttribute('data-src')); if(pre) v.load(); } }
  function detach(i){ var v = vids[i]; if(v && v.getAttribute('src') && i !== active){ v.pause(); v.removeAttribute('src'); v.load(); } }
  function labelVids(){ vids.forEach(function(v,k){ if(v) v.setAttribute('aria-label', label('s6film') + ' 0' + (k+1)); }); }
  labelVids();
  if('MutationObserver' in window){
    new MutationObserver(function(){ labelVids(); setBtn(); })
      .observe(document.documentElement, {attributes:true, attributeFilter:['lang','dir']});
  }
  vids.forEach(function(v,i){ if(v) v.addEventListener('play', function(){ vs[i].classList.remove('s6-needtap'); }); });
  function tryPlay(i){
    var v = vids[i]; if(!v || lite || userPaused || !visible || document.hidden) return;
    attach(i);
    var p = v.play(); if(p && p.catch) p.catch(function(){ vs[i].classList.add('s6-needtap'); /* autoplay blocked (Low Power Mode): show a tap-to-play affordance, poster stays */ });
  }
  function loop(){
    raf = 0;
    var v = vids[active];
    if(v && isFinite(v.duration) && v.duration > 0){ bars[active].style.transform = 'scaleX(' + (v.currentTime / v.duration).toFixed(4) + ')'; }
    if(visible && !document.hidden && !userPaused) raf = requestAnimationFrame(loop);
  }
  function kick(){ if(!raf) raf = requestAnimationFrame(loop); }
  function showMeta(i){
    var v = vids[i];
    function w(){ if(isFinite(v.duration) && v.duration > 0){ var s = Math.round(v.duration); meta.textContent = '0:' + (s < 10 ? '0' : '') + s + ' \u00b7 9:16'; } }
    if(v.readyState >= 1) w(); else v.addEventListener('loadedmetadata', w, {once:true});
  }
  function pauseAll(){ vids.forEach(function(v){ v.pause(); }); }
  function select(i){
    if(i === active) return;
    var old = active; active = i;
    vs.forEach(function(el,k){ el.classList.toggle('on', k === i); });
    vids.forEach(function(v,k){ if(k !== i) v.pause(); });
    if(old >= 0) bars[old].style.transform = 'scaleX(0)';
    nEl.textContent = '0' + (i+1);
    if(prev){ if(i > 0){ prev.src = vids[i-1].getAttribute('poster'); prev.style.visibility = 'visible'; } else prev.style.visibility = 'hidden'; }
    if(next){ if(i < vids.length-1){ next.src = vids[i+1].getAttribute('poster'); next.style.visibility = 'visible'; } else next.style.visibility = 'hidden'; }
    vids[i].currentTime = 0;
    if(old >= 0 && !C.reduced && dip){ gsap.fromTo(dip,{opacity:.9},{opacity:0,duration:.18,ease:'power2.out'}); }
    tryPlay(i); showMeta(i); kick();
    if(i+1 < vids.length) attach(i+1, true); /* one card ahead: metadata buffered before it enters */
    vids.forEach(function(v,k){ if(Math.abs(k-i) > 1) detach(k); });
  }
  btn.addEventListener('click', function(){
    userPaused = !userPaused; setBtn();
    if(userPaused) pauseAll(); else { tryPlay(active); kick(); }
  });
  document.addEventListener('keydown', function(e){ if(visible && e.key === 'Escape'){ if(!userPaused) btn.click(); } });
  document.addEventListener('visibilitychange', function(){ if(document.hidden) pauseAll(); else { tryPlay(active); kick(); } });
  vs.forEach(function(el,i){ el.style.pointerEvents = 'auto'; el.addEventListener('click', function(){ if(vids[i].paused && i === active){ userPaused = false; el.classList.remove('s6-needtap'); setBtn(); tryPlay(i); kick(); } }); });

  if(C.isMobile()){
    var ratios = vs.map(function(){ return 0; });
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ ratios[vs.indexOf(e.target)] = e.intersectionRatio; });
      var best = -1, br = .6; ratios.forEach(function(r,k){ if(r >= br){ br = r; best = k; } });
      visible = best >= 0;
      if(best >= 0){ select(best); tryPlay(best); kick(); } else { pauseAll(); }
    },{threshold:[0,.2,.4,.6,.8,1]});
    vs.forEach(function(el){ io.observe(el); });
    C.onCleanup(function(){ io.disconnect(); });
    setBtn(); return;
  }
  vs[0].classList.add('on'); setBtn();
  var N = vids.length;
  var st = ScrollTrigger.create({trigger:sec,start:'top top',end:'+=' + (N*(C.isMobile()?38:38)) + '%',pin:true,anticipatePin:1,
    onToggle:function(self){ visible = self.isActive; if(visible){ tryPlay(Math.max(active,0)); kick(); } else { pauseAll(); } },
    onUpdate:function(self){ var i = Math.min(N-1, Math.floor(self.progress * N)); visible = true; select(i); }
  });
  C.onCleanup(function(){ st.kill(); pauseAll(); });
};

/* ---------- scene 07: the index (series picker) ----------
   Beats (Claude + Gemini, 2026-12-03): 55/45 split, one frame beside the type,
   clip-path wipe from the row edge, hold previous until next decodes,
   prefetch+decode one viewport away, row 01 lit on entry, focus moved to the
   series heading after the jump, touch = first tap selects, second tap jumps. */
CINE.scenes.s07index = function(C){
  var sec = document.getElementById('cineS7'); if(!sec) return;
  var rows = [].slice.call(sec.querySelectorAll('.s7-row'));
  var stage = sec.querySelector('.s7-stage');
  var imgs = [].slice.call(stage.querySelectorAll('.s7-img'));
  if(!rows.length || imgs.length < 2) return;
  var cur = 0, slot = 0;
  var hoverable = window.matchMedia && window.matchMedia('(hover:hover) and (pointer:fine)').matches;

  /* real counts come from the gallery tabs (the archive is larger than the 4 images
     rendered per series article); Arabic plural: 1 صورة, 2 صورتان, 3-10 صور, 11+ صورة */
  function syncCounts(){
    var ar = document.documentElement.dir === 'rtl';
    rows.forEach(function(row, i){
      var tab = document.querySelector('.gal-tab[data-c="' + i + '"] b');
      if(!tab) return;
      var n = parseInt(tab.textContent, 10);
      if(!(n > 0)) return;
      var word = ar ? (n === 1 ? 'صورة' : n === 2 ? 'صورتان' : n <= 10 ? 'صور' : 'صورة') : (n === 1 ? 'photo' : 'photos');
      var c = row.querySelector('.s7-count');
      if(c) c.textContent = n + ' ' + word;
    });
  }
  syncCounts();
  if('MutationObserver' in window){
    new MutationObserver(syncCounts).observe(document.documentElement, {attributes:true, attributeFilter:['dir']});
  }

  /* prefetch + decode every series image one viewport before the section */
  if('IntersectionObserver' in window){
    var pre = new IntersectionObserver(function(es){
      es.forEach(function(e){
        if(!e.isIntersecting) return;
        pre.disconnect();
        rows.forEach(function(r){ var im = new Image(); im.src = r.getAttribute('data-img'); if(im.decode) im.decode().catch(function(){}); });
      });
    }, {rootMargin:'100% 0px'});
    pre.observe(sec);
  }

  function swapTo(i){
    var src = rows[i].getAttribute('data-img');
    var next = imgs[1 - slot], prev = imgs[slot];
    function show(){
      stage.className = 's7-stage ' + rows[i].getAttribute('data-cls');
      if(next.getAttribute('src') !== src) next.src = src;
      next.classList.add('on'); prev.classList.remove('on');
      slot = 1 - slot;
    }
    if(C.reduced){ show(); return; }
    /* hold the previous image until the next one has decoded */
    var held = new Image(), done = false;
    function once(){ if(done) return; done = true; show(); }
    held.onload = function(){ if(held.decode) held.decode().then(once, once); else once(); };
    held.onerror = once;
    held.src = src;
    setTimeout(once, 900); /* never leave the stage stuck */
  }

  function setActive(i){
    if(i === cur) return;
    cur = i;
    rows.forEach(function(r, k){ r.classList.toggle('on', k === i); });
    swapTo(i);
    var live = sec.querySelector('.s7-live');
    if(live) live.textContent = rows[i].querySelector('.s7-name').textContent;
  }

  function navigate(row, i){
    /* the site replaces the series articles with a tabbed gallery; the #sN anchors
       are display:none, so a jump must open that series' tab in the gallery */
    var gal = document.querySelector('#work .gal');
    var tab = gal && gal.querySelector('.gal-tab[data-c="' + i + '"]');
    var target = gal || document.querySelector(row.getAttribute('href'));
    if(!target) return;
    if(tab) tab.click(); /* re-renders the tablist: any captured node is now detached */
    if(C.hasGSAP && window.ScrollTrigger) ScrollTrigger.refresh();
    if(typeof lenis !== 'undefined' && lenis) lenis.scrollTo(target);
    else target.scrollIntoView({behavior: C.reduced ? 'auto' : 'smooth'});
    /* focus the (fresh) tab after the scroll settles; on touch the tap's own focus lands late */
    setTimeout(function(){
      var fresh = document.querySelector('.gal-tab[data-c="' + i + '"]');
      if(fresh) fresh.focus({preventScroll:true});
    }, C.reduced ? 60 : 700);
    try{ history.replaceState(null, '', '#work'); }catch(e){}
  }

  rows.forEach(function(row, i){
    if(hoverable){
      row.addEventListener('pointerenter', function(){ setActive(i); });
    }
    row.addEventListener('focus', function(){ setActive(i); });
  });
  /* audit fix (both reviewers flagged the two-tap trap): only a real finger tap
     (pointerdown right before the click) selects first. Keyboard Enter and
     VoiceOver/TalkBack activation fire a click with no pointerdown - those must
     navigate directly, or AT users can never leave this scene. */
  var sawPointer = false;
  sec.addEventListener('pointerdown', function(e){
    sawPointer = !!(e.target && e.target.closest && e.target.closest('.s7-row'));
  }, true);
  /* capture on the section so it runs before the site's per-anchor lenis binding */
  sec.addEventListener('click', function(e){
    var row = e.target && e.target.closest ? e.target.closest('.s7-row') : null;
    if(!row || !sec.contains(row)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    var i = rows.indexOf(row);
    var wasTap = sawPointer; sawPointer = false;
    if(!hoverable && wasTap && !row.classList.contains('on')){ setActive(i); return; } /* touch: first tap selects */
    navigate(row, i);
  }, true);
};

/* ---------- scene 08: the bookend ----------
   Beats (Claude + Gemini, 2026-12-03): intro reversed - bars close with the
   intro's easing, the slit collapses into the dot, "One photo" appears and the
   dot travels to become its period (RTL: period on the left). No pulse.
   ~1.4 viewport scrub with a dead hold at the end so Lenis momentum burns off
   inside the stage. Reduced motion: static dot + line, no pin. */
CINE.scenes.s08bookend = function(C){
  var sec = document.getElementById('cineS8'); if(!sec) return;
  var img = sec.querySelector('.s8-img');
  var orb = sec.querySelector('.s8-orb');
  var line = sec.querySelector('.s8-line');
  var per = sec.querySelector('.s8-per');
  if(C.reduced || !C.hasGSAP) return; /* CSS holds the static end state */

  ScrollTrigger.config({ignoreMobileResize:true});
  gsap.set(orb, {xPercent:-50, yPercent:-50, scale:0, opacity:1});
  gsap.set(line, {y:22});

  /* distance from centre to the period's seat; measured so Arabic flips it */
  function travel(){
    var txt = line.querySelector('[data-i18n]');
    var w = txt ? txt.offsetWidth : 0;
    var gap = parseFloat(getComputedStyle(line).gap) || 0;
    var d = w / 2 + gap + per.offsetWidth / 2;
    return (document.documentElement.dir === 'rtl' ? -1 : 1) * d;
  }

  var tl = gsap.timeline({scrollTrigger:{
    trigger: sec, start:'top top', end:'+=50%', scrub:true, pin:true,
    anticipatePin:1, invalidateOnRefresh:true
  }});
  tl.to('.s8-bar-t', {scaleY:1, ease:'power2.inOut', duration:.4}, 0)
    .to('.s8-bar-b', {scaleY:1, ease:'power2.inOut', duration:.4}, 0)
    .to(img, {opacity:.3, ease:'power2.inOut', duration:.4}, 0)
    .to(img, {scaleX:0, ease:'power2.in', duration:.25}, .42)
    .fromTo(orb, {scale:0}, {scale:1, ease:'power2.out', duration:.12}, .55)
    .to(line, {opacity:1, y:0, ease:'power2.out', duration:.18}, .62)
    .to(orb, {x:travel, ease:'power2.inOut', duration:.16}, .7)
    .to(orb, {opacity:0, duration:.04}, .86)
    .to(per, {opacity:1, duration:.04}, .86)
    .to({}, {duration:.14}); /* dead hold: momentum dies here, not in contact */

  if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ ScrollTrigger.refresh(); });
};
