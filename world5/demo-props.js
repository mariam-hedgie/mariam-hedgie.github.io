/* Demo only: shows two ways to hint at CS, neuro and robotics in the painted world.
   Off unless the address has ?demo=a (props on the animals) or ?demo=b (small objects in the world). */
(function(){
  var PAINT=window.__PROPS||{},live=['helmet','glasses','hardhat','neuron'].every(function(k){return PAINT[k];});
  var m=(location.search.match(/demo=([ab])/)||[])[1];if(!m&&live)m='a';if(!m)return;   // props go live for everyone once all five painted pieces exist
  var NS='http://www.w3.org/2000/svg';
  var css=document.createElement('style');css.textContent=`
  #demo-layer{position:fixed;inset:0;z-index:1;pointer-events:none;overflow:hidden}
  #demo-layer svg{position:absolute;overflow:visible;filter:url(#paint) drop-shadow(0 1px 1.5px rgba(60,40,90,.25))}
  #demo-chip{position:fixed;left:14px;bottom:14px;z-index:50;display:flex;gap:6px;align-items:center;padding:6px 8px 6px 12px;border-radius:999px;background:rgba(255,255,255,.82);backdrop-filter:blur(8px);font:600 12.5px/1 var(--font,system-ui);color:#3b2f55;box-shadow:0 4px 18px rgba(60,40,90,.18)}
  #demo-chip a{padding:6px 10px;border-radius:999px;text-decoration:none;color:#3b2f55}
  #demo-chip a.on{background:#9b5c86;color:#fff}
  @keyframes dm-blink{0%,70%,100%{opacity:1}80%{opacity:.25}}
  @keyframes dm-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
  @keyframes dm-spin{to{transform:rotate(360deg)}}
  @keyframes dm-dash{to{stroke-dashoffset:-240}}
  @keyframes dm-arm{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(14deg)}}
  @keyframes dm-drop{0%{transform:translateY(0);opacity:0}20%{opacity:1}100%{transform:translateY(16px);opacity:0}}
  @keyframes dm-sway{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}}
  .dm-blink{animation:dm-blink 2.4s infinite}.dm-bob{animation:dm-bob 2.2s ease-in-out infinite}
  .dm-wheel{transform-box:fill-box;transform-origin:center;animation:dm-spin 1.6s linear infinite}
  .dm-arm{transform-box:fill-box;transform-origin:0% 100%;animation:dm-arm 3.2s ease-in-out infinite}
  .dm-drop{animation:dm-drop 1.6s ease-in infinite}
  .dm-sway{transform-box:fill-box;transform-origin:50% 100%;animation:dm-sway 3.6s ease-in-out infinite}
  html.paused #demo-layer *{animation-play-state:paused}`;
  document.head.appendChild(css);
  var layer=document.createElement('div');layer.id='demo-layer';document.body.appendChild(layer);
  layer.innerHTML='<svg width="0" height="0" style="position:absolute"><defs><filter id="paint" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="1.6"/><feGaussianBlur stdDeviation=".25"/></filter></defs></svg>';
  var chip=document.createElement('div');chip.id='demo-chip';
  chip.innerHTML='Demo&nbsp;<a href="?demo=a#home" class="'+(m==='a'?'on':'')+'">A · animals with props</a><a href="?demo=b#home" class="'+(m==='b'?'on':'')+'">B · objects in the world</a><a href="./#home">Off</a>';
  if(/demo=/.test(location.search))document.body.appendChild(chip);
  function img(src){var i=document.createElement('img');i.src=src;i.alt='';i.style.position='absolute';i.style.height='auto';layer.appendChild(i);return i;}   // painted version, used when it exists
  function svg(w,h,inner,cls){var s=document.createElementNS(NS,'svg');s.setAttribute('viewBox','0 0 '+w+' '+h);s.innerHTML=inner;if(cls)s.setAttribute('class',cls);layer.appendChild(s);return s;}
  function place(s,x,y,w,flip){s.style.left=(x-w/2)+'px';s.style.top=(y)+'px';s.style.width=w+'px';s.style.transform=flip?'scaleX(-1)':'';}

  /* ---------- props, drawn small and soft so they read as part of the painting ---------- */
  var P={
    // space and robotics: a round helmet with a springy antenna
    helmet:'<path d="M6 26 Q6 4 26 4 Q46 4 46 26Z" fill="#f4eefb" stroke="#b9a6d9" stroke-width="1.4"/><path d="M4 24 H48 V29 H4Z" fill="#c9b6ea"/><path d="M14 14 Q26 8 38 14 L36 20 Q26 15 16 20Z" fill="rgba(170,210,240,.75)"/>'+
        '<path d="M26 4 C26 -2 30 -2 28 -6 S24 -10 27 -13" fill="none" stroke="#9a83c9" stroke-width="1.6"/><circle cx="27" cy="-14" r="3.4" fill="#ff8fa8" class="dm-blink"/>',
    // a tiny takeaway coffee
    coffee:'<path d="M8 10 H32 L29 44 H11Z" fill="#f6efe6" stroke="#b9a6d9" stroke-width="1.2"/><path d="M9.5 20 H30.5 L29.6 31 H10.4Z" fill="#c9b6ea"/><path d="M20 27 c-2 -2 -4 0 -2 2 l2 2 2 -2 c2 -2 0 -4 -2 -2z" fill="#f6b2cf"/><rect x="6" y="6" width="28" height="5" rx="2" fill="#e8dcf3"/>'+
        '<path d="M15 3 q-3 -4 0 -8 M24 3 q-3 -4 0 -8" fill="none" stroke="rgba(255,255,255,.9)" stroke-width="1.6" stroke-linecap="round" class="dm-bob"/>',
    // CS: round glasses
    glasses:'<circle cx="10" cy="10" r="7" fill="rgba(255,255,255,.35)" stroke="#5b4a74" stroke-width="2"/><circle cx="28" cy="10" r="7" fill="rgba(255,255,255,.35)" stroke="#5b4a74" stroke-width="2"/><path d="M17 9 Q19 7 21 9" fill="none" stroke="#5b4a74" stroke-width="2"/>',
    // CS: a tiny laptop with code on screen
    laptop:'<rect x="6" y="2" width="36" height="24" rx="3" fill="#e9e3f5" stroke="#7d6a9e" stroke-width="1.5"/><rect x="9" y="5" width="30" height="18" rx="1.5" fill="#3b3157"/>'+
        '<path d="M14 10 l-3 3 3 3 M22 10 l3 3 -3 3" fill="none" stroke="#9fe0c9" stroke-width="1.6" stroke-linecap="round"/><path d="M27 17 h7" stroke="#f6c3d6" stroke-width="1.6" stroke-linecap="round" class="dm-blink"/>'+
        '<path d="M0 28 h48 l-4 4 h-40z" fill="#cfc4e6" stroke="#7d6a9e" stroke-width="1.2"/>',
    // robotics: a yellow hard hat with a blinking antenna
    hardhat:'<path d="M6 26 Q6 8 24 8 Q42 8 42 26Z" fill="#f7d77a"/><path d="M2 26 H46 V30 H2Z" rx="2" fill="#efc65a"/><path d="M24 8 V26" stroke="#e2b443" stroke-width="2"/>'+
        '<path d="M30 9 L36 -6" stroke="#7d6a9e" stroke-width="1.6"/><circle cx="36" cy="-7" r="3.2" fill="#ff8fa8" class="dm-blink"/>',
    // neuro: a floating neuron balloon on a string
    neuron:'<g class="dm-bob"><path d="M20 20 l-12 -10 M20 20 l14 -12 M20 20 l-14 6 M20 20 l13 8 M20 20 l2 -16" stroke="#e7a6c4" stroke-width="2.4" stroke-linecap="round"/><circle cx="20" cy="20" r="8" fill="#f3b9d2"/><circle cx="17.5" cy="18" r="2" fill="#fff" opacity=".7"/></g><path d="M20 28 Q16 44 21 60" fill="none" stroke="#7d6a9e" stroke-width="1"/>'
  };

  if(m==='a'){
    // Each prop is painted as part of its animal: pinned to a point of the animal's own painting (at, as fractions of its image),
    // in the region that carries it (the head), sized as a share of the animal's width, and anchored by its own point (grip).
    // So it bends with the head, tilts with the slope, turns with the animal, and takes the same light, haze and night colour.
    var WEAR={
      penguin:[{p:'helmet',at:[.6,.25],region:'head',w:.92,grip:[.5,.55]}],                    // the round space helmet goes over its head, face in the window
      fox:[{p:'glasses',at:[.875,.33],region:'head',w:.24,grip:[.5,.42]}],                       // little round glasses on the eye
      'polarbear-walk':[{p:'hardhat',at:[.84,.14],region:'head',w:.36,grip:[.5,.86]}],         // a hard hat on the crown, between the ears
      hedgehog:[{p:'neuron',at:[.42,.16],region:null,w:.42,grip:[.5,.97],upright:true}]           // a neuron balloon tied to its back, floating upright
    };
    var cache={},tries=0;
    var tryHook=setInterval(function(){
      var L=window.__life;if(!L||!L.cast||!L.cast.length||!window.Painted)return;
      if(++tries>150)clearInterval(tryHook);   // keep looking for half a minute: the forest and meadow animals arrive after the mountains
      function load(k){return cache[k]||(cache[k]=new Promise(function(res,rej){var i=new Image();i.onload=function(){res(i);};i.onerror=rej;i.src=PAINT[k];}));}
      L.cast.forEach(function(a){var list=WEAR[a.sp];if(!list||!a.body||a._worn)return;a._worn=1;
        Promise.all(list.map(function(it){return load(it.p);})).then(function(imgs){
          a.body.wear=list.map(function(it,i){return {at:it.at,region:it.region,w:it.w,upright:it.upright,body:new Painted.Body(L.w,imgs[i],{ground:it.grip,grid:10,regions:{}})};});
        }).catch(console.error);});
    },200);
  } else {
    // world objects live in the hero and scroll with it; positions are fractions of the first screen
    var hero=document.querySelector('.hero');hero.style.position='relative';
    var wl=document.createElement('div');wl.id='demo-layer';wl.style.position='absolute';wl.style.zIndex='0';hero.prepend(wl);layer.remove();wl.appendChild(layer.firstChild);
    function add(w,h,inner,css){var s=document.createElementNS(NS,'svg');s.setAttribute('viewBox','0 0 '+w+' '+h);s.innerHTML=inner;Object.assign(s.style,css);wl.appendChild(s);return s;}
    // robotics: a tiny rover crossing the snowy ridge
    var rover=add(70,46,'<g class="dm-bob" style="animation-duration:.9s"><rect x="12" y="10" width="40" height="16" rx="4" fill="#efe9f7" stroke="#7d6a9e" stroke-width="1.5"/><rect x="18" y="14" width="12" height="7" rx="1.5" fill="#8fb6e8"/><rect x="34" y="14" width="12" height="7" rx="1.5" fill="#8fb6e8"/>'+
      '<path d="M48 10 L54 -6" stroke="#7d6a9e" stroke-width="1.6"/><circle cx="54" cy="-7" r="3" fill="#ff8fa8" class="dm-blink"/><path d="M14 10 V2 h10" stroke="#7d6a9e" stroke-width="1.6" fill="none"/><rect x="22" y="-1" width="8" height="5" rx="1.5" fill="#f7d77a"/></g>'+
      '<g fill="#5b4a74"><circle class="dm-wheel" cx="16" cy="34" r="7"/><circle class="dm-wheel" cx="32" cy="34" r="7"/><circle class="dm-wheel" cx="48" cy="34" r="7"/></g><g fill="#cfc4e6"><circle cx="16" cy="34" r="2.4"/><circle cx="32" cy="34" r="2.4"/><circle cx="48" cy="34" r="2.4"/></g>',
      {width:'clamp(38px,4.2vw,58px)'});
    rover.style.top='36.5%';
    // neuro: a brain-wave line drawn faintly through the clouds
    add(600,60,'<path d="M0 30 C30 30 40 30 60 30 S80 6 95 30 110 54 125 30 140 22 160 30 220 30 240 30 260 4 275 30 290 52 305 30 330 30 400 30 420 30 440 10 455 30 470 50 485 30 520 30 560 30 600 30" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="3" stroke-linecap="round" stroke-dasharray="180 60" style="animation:dm-dash 6s linear infinite"/>',
      {left:'70%',top:'15%',width:'26%',opacity:'.9'});
    // robotics: a little robot arm watering a flower in the meadow
    add(90,80,'<rect x="6" y="66" width="26" height="10" rx="3" fill="#cfc4e6" stroke="#7d6a9e" stroke-width="1.4"/>'+
      '<g class="dm-arm" style="transform-origin:19px 66px"><path d="M19 66 L19 40" stroke="#efe9f7" stroke-width="7" stroke-linecap="round"/><path d="M19 66 L19 40" stroke="#7d6a9e" stroke-width="1.2" fill="none"/><circle cx="19" cy="40" r="4.5" fill="#f7d77a"/>'+
      '<path d="M19 40 L46 30" stroke="#efe9f7" stroke-width="6" stroke-linecap="round"/><path d="M46 30 l9 4 -2 5 -9 -3z" fill="#8fb6e8"/>'+
      '<circle class="dm-drop" cx="55" cy="42" r="1.8" fill="#8fb6e8"/><circle class="dm-drop" cx="58" cy="42" r="1.6" fill="#8fb6e8" style="animation-delay:.5s"/><circle class="dm-drop" cx="53" cy="42" r="1.5" fill="#8fb6e8" style="animation-delay:1s"/></g>'+
      '<g class="dm-sway"><path d="M60 78 Q58 66 61 56" stroke="#7aa874" stroke-width="2.2" fill="none"/><path d="M60 66 q-7 -2 -9 -8 q7 0 9 8" fill="#8fbf86"/>'+
      '<g fill="#f6b2cf"><circle cx="61" cy="50" r="4"/><circle cx="67" cy="54" r="4"/><circle cx="55" cy="54" r="4"/><circle cx="64" cy="59" r="4"/><circle cx="58" cy="59" r="4"/></g><circle cx="61" cy="55" r="3" fill="#fff3b0"/></g>',
      {left:'80%',top:'84%',width:'clamp(54px,6vw,84px)'});
    // CS: a paper-plane kite with a code tail over the forest
    add(80,70,'<g class="dm-bob" style="animation-duration:3s"><path d="M6 20 L64 4 L34 40 L28 26Z" fill="#f4eefb" stroke="#7d6a9e" stroke-width="1.3"/><path d="M28 26 L64 4" stroke="#7d6a9e" stroke-width="1"/></g><path d="M30 40 Q22 52 30 60 T26 70" fill="none" stroke="#7d6a9e" stroke-width="1" stroke-dasharray="2 3"/>'+
      '<text x="40" y="58" font-family="ui-monospace,Menlo,monospace" font-size="11" font-weight="700" fill="#9b5c86">&lt;/&gt;</text>',
      {left:'30%',top:'58%',width:'clamp(40px,4.4vw,64px)'});
    // the rover drives back and forth along the ridge, slowly, and turns only off-screen-ish at the ends
    var t0=performance.now();(function drive(t){var p=((t-t0)/1000/38)%2,u=p<1?p:2-p,e=u*u*(3-2*u);rover.style.left=(12+e*13)+'%';rover.style.transform=p<1?'':'scaleX(-1)';if(!document.documentElement.classList.contains('paused'))requestAnimationFrame(drive);else setTimeout(function(){requestAnimationFrame(drive);},500);})(t0);
  }
})();
