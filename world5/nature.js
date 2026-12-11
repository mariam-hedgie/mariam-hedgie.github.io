/* Small painted pieces that live in the landscape beside the animals (a droid, a rover, a signal flower, balloons),
   plus the weather: falling leaves by day, fireflies and the odd shooting star at night.
   Each piece is pinned to a spot in a painted band (fractions of that band's on-screen rect) and painted by the animal engine,
   so it scrolls, scales, shades and sorts in depth exactly like the painting around it. Only pieces whose art exists are listed in window.__NATURE by the build. */
(function(){
  var N=window.__NATURE||{},root=document.documentElement;
  var still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  function paused(){return root.classList.contains('paused')||root.classList.contains('modal');}
  function isNight(){return root.getAttribute('data-mode')==='dark';}

  /* ---------- painted pieces ---------- */
  // band: 0 = mountains, .35 = forest. fx/fy = ground point as a fraction of the band; w = width as a fraction of the (unscaled) band width
  var SPOT={
    'rover-mini':{band:0,fx:[.3,.7],fy:.65,w:.056,speed:.0032,ridge:'front',patrol:1},   // drives the whole crest (the line the snow leopards walk), one way like them: out at one edge, back in at the other
    robodog:{band:0,fx:[-.06,1.1],fy:.65,w:.04,speed:.0032,ridge:'front',wrap:1,trot:1,lane:.005},   /* walks a lane just in front of the rover's, so the two can pass */   // a little robot dog walks the crest with the rover, at the same pace
    drone:{band:.72,fx:[.08,.92],fy:.34,w:.065,speed:.0022,bob:1,patrol:1},        // hovers and drifts slowly over the meadow
    'robot-arm':{band:.72,fx:.14,fy:.56,w:.07,sway:.5},                  // stands at the left edge of the meadow, clear of the text, watering the signal flower beside it
    droid:{band:.35,fx:[-.06,.15],fy:.86,w:.04,speed:.0034},            // rolls through the clearing
    'signal-flower':{band:.72,fx:.19,fy:.565,w:.042,sway:1},           // grows in the meadow under the robot arm's watering can (it was hidden behind the front bushes)
    balloons:{band:.35,fx:.885,fy:.47,w:.034,bob:1}                       // tied to a branch on the right-hand tree
  };
  if(innerWidth<innerHeight*.9){SPOT['rover-mini'].fx=[.37,.63];SPOT['robot-arm'].fx=.4;SPOT['robot-arm'].fy=.82;SPOT['signal-flower'].fx=.448;SPOT['signal-flower'].fy=.825;SPOT.droid.fx=[.3,.62];}   // portrait screens show only the middle third of the painting: bring these pieces into it
  else if(innerWidth<1400){SPOT['robot-arm'].fx=.125;SPOT['signal-flower'].fx=.17;}   // laptops: the Home cards start a little further left, so the arm and its flower step left to stay in the open
  var css=document.createElement('style');css.textContent=
    '#ambient{position:fixed;inset:0;width:100%;height:100%;z-index:1;pointer-events:none}';
  document.head.appendChild(css);

  // Each piece is painted by the same engine as the animals (window.__life): same light, haze, night colour, fade behind text,
  // depth order and masks. It joins the cast as kind 'thing', so animals treat it as solid and give way to it.
  function groundAt(s,u){return gat(s,u)+(s.lane||0);}
  function gat(s,u){var g=s.ground||(s.ridge&&window.__ridges&&__ridges[s.ridge]);if(!g)return s.fy;if(u<=g[0][0])return g[0][1];for(var i=1;i<g.length;i++)if(u<=g[i][0]){var a=g[i-1],b=g[i];return a[1]+(b[1]-a[1])*(u-a[0])/(b[0]-a[0]);}return g[g.length-1][1];}
  function hits(box,list,pad){for(var i=0;i<list.length;i++){var b=list[i];if(box[0]-pad<b[2]&&box[2]+pad>b[0]&&box[1]-pad<b[3]&&box[3]+pad>b[1])return b;}return null;}
  function others(L,self){var out=[];L.cast.forEach(function(c){if(c===self||!c.body||!c.body.bbox||c.st==='away'||c.aloft||c.branch)return;if(!(c.area||c.kind==='sitter'||c.kind==='thing'))return;if(c.band!==self.band)return;if((c.kind==='sitter'||c.kind==='thing')&&self.v!=null&&c.v!=null&&Math.abs(c.v-self.v)>.003)return;   /* sitters just off the path: pass behind them */out.push(c.body.bbox);});return out;}
  function step(a,dt,view){var Pt=window.Painted,s=a.s,r=view.rect(a.band),kk=r[4]||1,w=r[2]/kk*s.w,T=performance.now()/1000,live=dt>0&&!window.__life.frozen,m=a.mv;
    /* Motion with a little physics: each mover eases its speed up and down (no instant starts or stops), brakes for anyone ahead,
       slows into the end of a patrol and turns round in place, leans a touch as it speeds up, and its tilt follows the ground through a spring. */
    var accel=0;
    if(m&&live){if(m.vel==null){m.vel=0;m.face=m.dir;m.gait=0;}
      var want=0,lo=s.fx[0],hi=s.fx[1],px=r[0]+r[2]*a.u,py=r[1]+r[3]*groundAt(s,a.u),seen=px>-w&&px<view.W+w&&py>-w&&py<view.H+w;
      if(m.wait>0)m.wait-=dt;
      else if(Math.abs(m.face-m.dir)>.04)want=0;                                                   // still turning round
      else{want=s.speed*(1+.45*Math.sin(T/2.3+a.nzo[0]*6))*(window.__life.underCard&&window.__life.underCard(view,px,py-w*.3)?2.5:1);   // quicker while behind a card, so it is mostly seen in the open                                         // a gentle, uneven cruising pace
        if(!s.wrap){var left=m.dir>0?hi-a.u:a.u-lo;want*=Math.max(.18,Math.min(1,left/.02));}   // ease off into the end of the track
        var ahead=a.u+m.dir*Math.max(.006,m.vel*.9),nx=r[0]+r[2]*ahead,ny=r[1]+r[3]*groundAt(s,ahead),h=w*a.body.ar,box=[nx-w*.5,ny-h,nx+w*.5,ny],b=a.aloft||m.ghost>0?null:hits(box,others(window.__life,a),6);if(m.ghost>0)m.ghost-=dt;
        if(b&&((b[0]+b[2])/2-nx)*m.dir>0){want=0;m.blocked=(m.blocked||0)+dt;                        // someone ahead: brake and wait behind them
          if(m.blocked>2.6&&(s.patrol||!seen)&&!s.wrap){m.dir=-m.dir;m.blocked=0;m.wait=.5;}
          else if(m.blocked>4&&s.wrap){m.ghost=2.5;m.blocked=0;}}   // held up too long on a one-way path: step round them      // a patrol that stays blocked turns back
        else m.blocked=0;}
      var v0=m.vel;m.vel=Pt.dmp(m.vel,want,want>m.vel?1.4:2.6,dt);accel=(m.vel-v0)/dt/(s.speed||1);   // speeds up gently, brakes a bit quicker
      var nu=a.u+m.dir*m.vel*dt;
      if(nu<lo||nu>hi){if(s.wrap)nu=m.dir>0?lo:hi;
        else{nu=Math.max(lo,Math.min(hi,nu));m.vel=0;if(s.patrol||!seen){m.dir=-m.dir;m.wait=.6+Math.random()*1.2;}else m.wait=1.5+Math.random()*2;}}   // end of the track: turn round (a patrol may do it in view)
      a.u=nu;m.face=Pt.dmp(m.face,m.dir,2.2,dt);m.gait+=dt*m.vel/(s.speed||1)*6.5;}
    a.v=groundAt(s,a.u);var x=r[0]+r[2]*a.u,y=r[1]+r[3]*a.v,face=m?(m.face==null?m.dir:m.face):(s.face||1),fd=face<0?-1:1,pitch=0,spd=m&&m.vel!=null?m.vel/(s.speed||1):0;
    if(s.ground||s.ridge){var d=.012,sl=(groundAt(s,a.u+d)-groundAt(s,a.u-d))*r[3]/(2*d*r[2]);pitch=Math.atan(sl)*57.3*fd;}   // wheels follow the surface
    if(s.sway)pitch+=Math.sin(T*1.4)*4*(s.sway===1?1:s.sway);
    if(m&&live){pitch-=Math.max(-1,Math.min(1,accel))*3*fd*(s.bob?-1:1);                           // leans back as it pulls away (a drone dips its nose instead)
      if(s.bob)pitch+=fd*Math.min(1,spd)*5;}                                                       // a drone banks into the way it flies
    a.pitchS=a.pitchS==null||!live?pitch:Pt.dmp(a.pitchS,pitch,5,dt);pitch=a.pitchS;            // tilt follows through a spring, never snaps
    if(s.trot&&m){var tp=m.gait+a.nzo[0]*6,k=Math.min(1,spd);y-=w*.03*k*Math.abs(Math.sin(tp));pitch+=Math.sin(tp*2)*1.5*k;}   // trotting bob in step with its speed
    if(s.ridge&&!s.trot&&m){y-=w*.008*Math.min(1,spd)*(Math.sin((m.gait||0)*1.7)+.5*Math.sin((m.gait||0)*4.3+1));}   // a little suspension on rough ground
    if(s.bob)y-=w*.05*(1+.7*Math.sin(T*1.75)+.3*Math.sin(T*.63+1));                              // hovering drifts on two slow rhythms
    if(y<-w*3||y>view.H+w*2)return;
    if(!a.aloft)view.world.shadow(x,y,w*.8,w*.12,.24);
    a.body.draw({x:x,y:y,w:w,face:face,pitch:pitch,anchorPitch:!!s.sway||!!a.aloft,bg:a.band,rect:r,feet:a.aloft?1:w*a.body.ar*.08,grass:s.grass||0,haze:a.band.haze||0,alpha:1,nzo:a.nzo,jig:[0,0]});}

  var joined={};
  (function join(){var L=window.__life;
    if(L&&L.cast&&window.Painted)Object.keys(N).forEach(function(k){var s=SPOT[k];if(!s||joined[k])return;
      var hasBand=L.cast.find(function(c){return c.band&&Math.abs((c.band.y||0)-s.band)<.01;});if(!hasBand)return;   // its band's animals have arrived
      joined[k]=1;var img=new Image();img.onload=function(){
        var a={kind:'thing',sp:k,s:s,band:hasBand.band,u:Array.isArray(s.fx)?s.fx[0]+(s.fx[1]-s.fx[0])*Math.random():s.fx,v:s.fy,aloft:!!s.bob,
          nzo:[Math.random(),Math.random()],sp_:{},body:new Painted.Body(L.w,img,{ground:[.5,s.base||.97],grid:10,regions:{}})};
        if(Array.isArray(s.fx))a.mv={dir:s.wrap&&window.__crestDir||(Math.random()<.5?-1:1),wait:0};
        a.step=step;L.cast.push(a);};img.src=N[k];});
    if(Object.keys(joined).length<Object.keys(N).filter(function(k){return SPOT[k];}).length)setTimeout(join,400);})();

  /* ---------- weather: leaves by day, fireflies and shooting stars by night ---------- */
  var cv=document.createElement('canvas');cv.id='ambient';document.body.appendChild(cv);
  var g=cv.getContext('2d'),DPR=1,VW=0,VH=0;
  function fit(){DPR=Math.min(2,devicePixelRatio||1);VW=innerWidth;VH=innerHeight;cv.width=VW*DPR;cv.height=VH*DPR;}
  fit();addEventListener('resize',fit);
  var LEAF=['#e8955a','#d9644f','#f2c14e','#e57fa0','#c39bd8','#9cc77a','#f0a36b'];
  function leaf(top){var s=8+Math.random()*7;return {x:Math.random()*VW,y:top?-20-Math.random()*VH*.6:Math.random()*VH,s:s,vy:14+Math.random()*16,amp:14+Math.random()*26,ph:Math.random()*6.3,f:.5+Math.random()*.6,rot:Math.random()*6.3,vr:(Math.random()-.5)*1.6,c:LEAF[(Math.random()*LEAF.length)|0]};}
  function fly(){return {x:Math.random()*VW,y:VH*(.35+Math.random()*.62),vx:0,vy:0,ph:Math.random()*6.3,rate:.6+Math.random()*.9,r:1.4+Math.random()*1.2};}
  var leaves=[],flies=[],star=null,nextStar=1.5+Math.random()*2.5,nightMix=isNight()?1:0;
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
        star={x:sx,y:sy,dx:Math.cos(ang)*(fromLeft?1:1),dy:Math.abs(Math.sin(ang)),len:150+Math.random()*110,t:0,dur:1.1+Math.random()*.5,sp:520+Math.random()*200};if(!fromLeft)star.dx=-Math.abs(Math.cos(ang));}
      if(star){star.t+=dt;var k=star.t/star.dur,hx=star.x+star.dx*star.sp*star.t,hy=star.y+star.dy*star.sp*star.t,fade=Math.sin(Math.min(1,k)*3.1416)*nightMix;
        var tx=hx-star.dx*star.len,ty=hy-star.dy*star.len,lg=g.createLinearGradient(hx,hy,tx,ty);
        lg.addColorStop(0,'rgba(255,255,245,'+(.95*fade)+')');lg.addColorStop(1,'rgba(200,210,255,0)');
        g.strokeStyle=lg;g.lineWidth=2.2;g.lineCap='round';g.beginPath();g.moveTo(hx,hy);g.lineTo(tx,ty);g.stroke();g.fillStyle='rgba(255,255,240,'+(.9*fade)+')';g.beginPath();g.arc(hx,hy,2,0,6.283);g.fill();
        if(k>=1){star=null;nextStar=3+Math.random()*5;}}
      g.globalCompositeOperation='source-over';
    }
  }

  /* ---------- weather loop ---------- */
  var last=performance.now();
  (function tick(now){
    var dt=Math.min(.05,(now-last)/1000);last=now;if(paused())dt=0;
    if(!still)weather(dt,now/1000);
    requestAnimationFrame(tick);
  })(last);
})();
