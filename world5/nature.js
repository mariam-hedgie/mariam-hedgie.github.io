/* Small painted pieces that live in the landscape beside the animals: a droid, a rover, a signal flower, balloons.
   Each one is pinned to a spot in a painted band (fractions of that band's on-screen rect), so it scrolls and scales with the painting.
   Only pieces whose art exists are listed in window.__NATURE by the build. */
(function(){
  var N=window.__NATURE||{};if(!Object.keys(N).length)return;
  // band: 0 = mountains, .35 = forest. fx/fy = ground point as a fraction of the band; w = width as a fraction of the band width
  var SPOT={
    'rover-mini':{band:0,fx:[.54,.7],fy:.605,w:.032,period:70},          // drives slowly along the ridge, out and back
    droid:{band:.35,fx:[.035,.15],fy:.86,w:.026,period:40,roll:1},       // rolls through the clearing
    'signal-flower':{band:.35,fx:.955,fy:.9,w:.026,sway:1},             // grows at the edge of the flower bed
    balloons:{band:.35,fx:.885,fy:.47,w:.034,bob:1}                      // tied to a branch on the right-hand tree
  };
  var css=document.createElement('style');css.textContent=
    '#nature-layer{position:fixed;inset:0;z-index:1;pointer-events:none;overflow:hidden}'+
    '#nature-layer img{position:absolute;height:auto;transform-origin:50% 100%;opacity:0;transition:opacity .6s}'+
    '[data-mode="dark"] #nature-layer img{filter:brightness(.72) saturate(.85) hue-rotate(-8deg)}'+
    '@keyframes nt-sway{0%,100%{rotate:-4deg}50%{rotate:4deg}}@keyframes nt-bob{0%,100%{translate:0 0}50%{translate:0 -5px}}'+
    '#nature-layer .sway{animation:nt-sway 4.5s ease-in-out infinite}#nature-layer .bob{animation:nt-bob 3.6s ease-in-out infinite}'+
    'html.paused #nature-layer img{animation-play-state:paused}';
  document.head.appendChild(css);
  var layer=document.createElement('div');layer.id='nature-layer';document.body.appendChild(layer);
  var els={};Object.keys(N).forEach(function(k){if(!SPOT[k])return;var i=document.createElement('img');i.src=N[k];i.alt='';if(SPOT[k].sway)i.className='sway';if(SPOT[k].bob)i.className='bob';layer.appendChild(i);els[k]=i;});
  var hook=setInterval(function(){
    var L=window.__life;if(!L||!L.cast||!L.cast.length)return;clearInterval(hook);
    var B=L.cast.find(function(c){return c.body;}).body,proto=Object.getPrototypeOf(B),od=proto.draw,rects={};
    proto.draw=function(o){if(o&&o.rect&&o.bg&&o.bg.y!=null)rects[o.bg.y]={r:o.rect,t:performance.now()};return od.call(this,o);};
    var bandOf={};L.cast.forEach(function(a){if(a.band&&a.body)bandOf[a.band.y]=1;});
    var t0=performance.now(),paused=function(){return document.documentElement.classList.contains('paused');},tp=0,last=t0;
    (function tick(now){
      if(!paused())tp+=(now-last)/1000;last=now;
      Object.keys(els).forEach(function(k){
        var s=SPOT[k],rr=rects[s.band],el=els[k];
        if(!rr||now-rr.t>400){el.style.opacity=0;return;}var r=rr.r;
        var fx=s.fx,face=1;
        if(Array.isArray(fx)){var p=(tp/s.period)%2,u=p<1?p:2-p,e=u*u*(3-2*u);fx=fx[0]+(fx[1]-fx[0])*e;face=p<1?1:-1;}   // eased out-and-back; it turns only at the far ends, at rest
        var w=r[2]*s.w,x=r[0]+r[2]*fx,y=r[1]+r[3]*s.fy;
        el.style.width=w+'px';el.style.left=(x-w/2)+'px';el.style.top=(y-el.offsetHeight)+'px';
        el.style.transform=face<0?'scaleX(-1)':'';
        if(s.roll){el.style.rotate='0deg';}
        el.style.opacity=(y>-40&&y<innerHeight+200)?1:0;
      });
      requestAnimationFrame(tick);
    })(t0);
  },200);
})();
