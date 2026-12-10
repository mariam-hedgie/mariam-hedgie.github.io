/* Small painted pieces that live in the landscape beside the animals (a droid, a rover, a signal flower, balloons),
   plus the weather: falling leaves by day, fireflies and the odd shooting star at night.
   Each piece is pinned to a spot in a painted band (fractions of that band's on-screen rect), so it scrolls, scales and
   drifts in parallax with the painting. Only pieces whose art exists are listed in window.__NATURE by the build. */
(function(){
  var N=window.__NATURE||{},root=document.documentElement;
  var still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  function paused(){return root.classList.contains('paused')||root.classList.contains('modal');}
  function isNight(){return root.getAttribute('data-mode')==='dark';}

  /* ---------- painted pieces ---------- */
  // band: 0 = mountains, .35 = forest. fx/fy = ground point as a fraction of the band; w = width as a fraction of the (unscaled) band width
  var SPOT={
    'rover-mini':{band:0,fx:[.5,.64],fy:.605,w:.032,speed:.0022},        // drives slowly along the ridge, out and back
    droid:{band:.35,fx:[.035,.15],fy:.86,w:.026,speed:.0034},            // rolls through the clearing
    'signal-flower':{band:.35,fx:.955,fy:.9,w:.026,sway:1},              // grows at the edge of the flower bed
    balloons:{band:.35,fx:.885,fy:.47,w:.034,bob:1}                       // tied to a branch on the right-hand tree
  };
  var css=document.createElement('style');css.textContent=
    '#nature-layer{position:fixed;inset:0;z-index:1;pointer-events:none;overflow:hidden}'+
    '#nature-layer img{position:absolute;height:auto;transform-origin:50% 100%;opacity:0;transition:opacity .6s}'+
    '#ambient{position:fixed;inset:0;width:100%;height:100%;z-index:1;pointer-events:none}'+
    '[data-mode="dark"] #nature-layer img{filter:brightness(.72) saturate(.85) hue-rotate(-8deg)}'+
    '@keyframes nt-sway{0%,100%{rotate:-4deg}50%{rotate:4deg}}@keyframes nt-bob{0%,100%{translate:0 0}50%{translate:0 -5px}}'+
    '#nature-layer .sway{animation:nt-sway 4.5s ease-in-out infinite}#nature-layer .bob{animation:nt-bob 3.6s ease-in-out infinite}'+
    'html.paused #nature-layer img{animation-play-state:paused}';
  document.head.appendChild(css);
  var layer=document.createElement('div');layer.id='nature-layer';document.body.appendChild(layer);
  var els={},mv={};
  Object.keys(N).forEach(function(k){var s=SPOT[k];if(!s)return;var i=document.createElement('img');i.src=N[k];i.alt='';if(s.sway)i.className='sway';if(s.bob)i.className='bob';layer.appendChild(i);els[k]=i;
    if(Array.isArray(s.fx))mv[k]={u:s.fx[0]+(s.fx[1]-s.fx[0])*Math.random(),dir:Math.random()<.5?-1:1,wait:0};});

  // Movers keep a little personal space: before a step would bring them into an animal (or another piece),
  // they stop, wait a moment and head back the other way, as a shy small thing would.
  function boxesNear(self){
    var out=[],L=window.__life;
    if(L&&L.cast)L.cast.forEach(function(a){var b=a.body&&a.body.bbox;if(b&&a.vis!==0&&b[2]>b[0])out.push(b);});
    Object.keys(els).forEach(function(k){if(k===self)return;var e=els[k];if(e.style.opacity!=='1')return;var r=e.getBoundingClientRect();out.push([r.left,r.top,r.right,r.bottom]);});
    return out;
  }
  function hits(box,list,pad){for(var i=0;i<list.length;i++){var b=list[i];if(box[0]-pad<b[2]&&box[2]+pad>b[0]&&box[1]-pad<b[3]&&box[3]+pad>b[1])return b;}return null;}

  /* ---------- weather: leaves by day, fireflies and shooting stars by night ---------- */
  var cv=document.createElement('canvas');cv.id='ambient';document.body.insertBefore(cv,layer);
  var g=cv.getContext('2d'),DPR=1,VW=0,VH=0;
  function fit(){DPR=Math.min(2,devicePixelRatio||1);VW=innerWidth;VH=innerHeight;cv.width=VW*DPR;cv.height=VH*DPR;}
  fit();addEventListener('resize',fit);
  var LEAF=['#e8955a','#d9644f','#f2c14e','#e57fa0','#c39bd8','#9cc77a','#f0a36b'];
  function leaf(top){var s=8+Math.random()*7;return {x:Math.random()*VW,y:top?-20-Math.random()*VH*.6:Math.random()*VH,s:s,vy:14+Math.random()*16,amp:14+Math.random()*26,ph:Math.random()*6.3,f:.5+Math.random()*.6,rot:Math.random()*6.3,vr:(Math.random()-.5)*1.6,c:LEAF[(Math.random()*LEAF.length)|0]};}
  function fly(){return {x:Math.random()*VW,y:VH*(.35+Math.random()*.62),vx:0,vy:0,ph:Math.random()*6.3,rate:.6+Math.random()*.9,r:1.4+Math.random()*1.2};}
  var leaves=[],flies=[],star=null,nextStar=4+Math.random()*6,nightMix=isNight()?1:0;
  var nLeaves=VW<600?6:11,nFlies=VW<600?10:18;
  for(var i=0;i<nLeaves;i++)leaves.push(leaf(false));
  for(i=0;i<nFlies;i++)flies.push(fly());
  function drawLeaf(p,a){g.save();g.translate(p.x,p.y);g.rotate(p.rot);g.globalAlpha=a*.85;g.fillStyle=p.c;
    g.beginPath();g.moveTo(0,-p.s);g.quadraticCurveTo(p.s*.75,0,0,p.s);g.quadraticCurveTo(-p.s*.75,0,0,-p.s);g.fill();
    g.globalAlpha=a*.35;g.strokeStyle='#fff';g.lineWidth=.7;g.beginPath();g.moveTo(0,-p.s*.8);g.lineTo(0,p.s*.9);g.stroke();g.restore();}
  function weather(dt,t){
    g.setTransform(DPR,0,0,DPR,0,0);g.clearRect(0,0,VW,VH);
    nightMix+=((isNight()?1:0)-nightMix)*Math.min(1,dt*2.5);
    var day=1-nightMix;
    if(day>.02)leaves.forEach(function(p,i){
      p.ph+=dt*p.f;p.y+=p.vy*dt;p.rot+=p.vr*dt;var x=p.x+Math.sin(p.ph)*p.amp;
      if(p.y>VH+20){leaves[i]=leaf(true);return;}
      drawLeaf({x:x,y:p.y,s:p.s,rot:p.rot+Math.sin(p.ph)*.5,c:p.c},day);
    });
    if(nightMix>.02){
      g.globalCompositeOperation='lighter';
      flies.forEach(function(f){
        f.ph+=dt*f.rate;f.vx+=(Math.random()-.5)*14*dt;f.vy+=(Math.random()-.5)*14*dt;f.vx*=.985;f.vy*=.985;
        f.x+=f.vx*dt*6;f.y+=f.vy*dt*6;
        if(f.x<-10)f.x=VW+10;if(f.x>VW+10)f.x=-10;if(f.y<VH*.3)f.vy+=4*dt;if(f.y>VH)f.vy-=4*dt;
        var glow=Math.max(0,Math.sin(f.ph*2.2))*.9+.1,a=nightMix*glow,R=f.r*7;
        var gr=g.createRadialGradient(f.x,f.y,0,f.x,f.y,R);gr.addColorStop(0,'rgba(246,240,160,'+(.85*a)+')');gr.addColorStop(.25,'rgba(220,240,140,'+(.35*a)+')');gr.addColorStop(1,'rgba(200,230,120,0)');
        g.fillStyle=gr;g.beginPath();g.arc(f.x,f.y,R,0,6.3);g.fill();
      });
      nextStar-=dt;
      if(!star&&nextStar<=0){var fromLeft=Math.random()<.5,sx=VW*(fromLeft?.1+Math.random()*.45:.45+Math.random()*.45),sy=VH*(.04+Math.random()*.22),ang=(fromLeft?1:-1)*(.35+Math.random()*.25);
        star={x:sx,y:sy,dx:Math.cos(ang)*(fromLeft?1:1),dy:Math.abs(Math.sin(ang)),len:110+Math.random()*80,t:0,dur:.9+Math.random()*.4,sp:520+Math.random()*200};if(!fromLeft)star.dx=-Math.abs(Math.cos(ang));}
      if(star){star.t+=dt;var k=star.t/star.dur,hx=star.x+star.dx*star.sp*star.t,hy=star.y+star.dy*star.sp*star.t,fade=Math.sin(Math.min(1,k)*3.1416)*nightMix;
        var tx=hx-star.dx*star.len,ty=hy-star.dy*star.len,lg=g.createLinearGradient(hx,hy,tx,ty);
        lg.addColorStop(0,'rgba(255,255,245,'+(.95*fade)+')');lg.addColorStop(1,'rgba(200,210,255,0)');
        g.strokeStyle=lg;g.lineWidth=1.6;g.lineCap='round';g.beginPath();g.moveTo(hx,hy);g.lineTo(tx,ty);g.stroke();
        if(k>=1){star=null;nextStar=7+Math.random()*9;}}
      g.globalCompositeOperation='source-over';
    }
  }

  /* ---------- one loop for both ---------- */
  var rects={},hooked=false;
  function hook(){var L=window.__life;if(hooked||!L||!L.cast||!L.cast.length)return;hooked=true;
    var B=L.cast.find(function(c){return c.body;}).body,proto=Object.getPrototypeOf(B),od=proto.draw;
    proto.draw=function(o){if(o&&o.rect&&o.bg&&o.bg.y!=null)rects[o.bg.y]={r:o.rect,t:performance.now()};return od.call(this,o);};}
  var last=performance.now();
  (function tick(now){
    var dt=Math.min(.05,(now-last)/1000);last=now;if(paused())dt=0;
    hook();
    var others=null;
    Object.keys(els).forEach(function(k){
      var s=SPOT[k],rr=rects[s.band],el=els[k];
      if(!rr||now-rr.t>400){el.style.opacity=0;return;}var r=rr.r,kk=r[4]||1;
      var w=r[2]/kk*s.w,h=el.offsetHeight||w,fx=s.fx,face=1,m=mv[k];
      if(m){
        if(m.wait>0)m.wait-=dt;
        else if(dt>0){
          var nu=m.u+m.dir*s.speed*dt*(1+.6*Math.sin(now/2300));                 // a gentle, uneven pace
          if(nu<s.fx[0]||nu>s.fx[1]){m.dir=-m.dir;m.wait=1.2+Math.random()*1.5;} // the end of its path: rest, then turn
          else{
            var nx=r[0]+r[2]*nu,ny=r[1]+r[3]*s.fy,box=[nx-w/2,ny-h,nx+w/2,ny];
            others=others||boxesNear(k);var b=hits(box,others,8);
            if(b&&((b[0]+b[2])/2-nx)*m.dir>0){m.dir=-m.dir;m.wait=.8+Math.random()*1.4;}   // someone ahead: stop and go back
            else m.u=nu;
          }
        }
        fx=m.u;face=m.dir;
      }
      var x=r[0]+r[2]*fx,y=r[1]+r[3]*s.fy;
      el.style.width=w+'px';el.style.left=(x-w/2)+'px';el.style.top=(y-h)+'px';
      el.style.transform=face<0?'scaleX(-1)':'';
      el.style.opacity=(y>-40&&y<innerHeight+200)?1:0;
    });
    if(!still)weather(dt,now/1000);
    requestAnimationFrame(tick);
  })(last);
})();
