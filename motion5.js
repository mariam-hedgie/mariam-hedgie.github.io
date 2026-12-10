/* motion, draft 13: the painted world (world5/) draws itself; this file runs the nav butterfly, the page companions and the Pause motion switch. */
(function(){
  var root=document.documentElement,btn=document.getElementById('motion'),tx=document.getElementById('motion-tx');
  var paused=root.classList.contains('paused'),raf=0,last=0;
  function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
  function mx(a,b,t){return a+(b-a)*t;}
  function ez(t){t=clamp(t,0,1);return t*t*(3-2*t);}
  var TAU=Math.PI*2;
  // ---- the butterfly in the menu: it perches on a letter of the current page's name, and flies over when you change pages
  var bf=document.getElementById('bfly'),bwrap=bf&&bf.parentNode,B={x:0,y:0,fx:0,fy:0,tx:0,ty:0,t:1,T:.9},bL=bf&&bf.querySelector('.p-wingL'),bR=bf&&bf.querySelector('.p-wingR');
  function perchTarget(to){
    var link=to||document.querySelector('.links [aria-current="page"]')||document.querySelector('.brand');
    var r=(link.querySelector('[data-perch]')||link).getBoundingClientRect(),w=bwrap.getBoundingClientRect();
    return {x:r.left-w.left+r.width/2-10,y:Math.max(1,r.top-w.top-19)};
  }
  function perch(instant,to){
    if(!bf)return;
    var p=perchTarget(to);if(!instant&&!paused&&B.t<1&&Math.abs(p.x-B.tx)<1)return;
    if(instant||paused){B.x=B.tx=p.x;B.y=B.ty=p.y;B.t=1;bput(.65);return;}
    B.fx=B.x;B.fy=B.y;B.tx=p.x;B.ty=p.y;B.t=0;var d=Math.hypot(B.tx-B.fx,B.ty-B.fy);B.T=clamp(d/650,.5,.85);B.ft=0;B.sw=clamp(d/18,10,22);
  }
  function bput(flap,tilt){
    bf.style.transform='translate3d('+B.x.toFixed(1)+'px,'+B.y.toFixed(1)+'px,0) rotate('+(tilt||0).toFixed(1)+'deg)';
    var k=(.22+.78*flap).toFixed(3);
    if(bL)bL.style.transform='scaleX('+k+')';
    if(bR)bR.style.transform='scaleX('+k+')';
  }
  // a swoop: it drops a little as it leaves, glides, then rises and lands on the letter from above
  function bez(a,b,c,d,t){var s=1-t;return s*s*s*a+3*s*s*t*b+3*s*t*t*c+t*t*t*d;}
  B.idle=3;
  function bupdate(dt){
    if(!bf)return;
    if(B.t>=1){   // perched: wings slowly open and close, and now and then a quick double flutter
      B.idle-=dt;B.rt=(B.rt||0)+dt;var f=.62+.08*Math.sin(B.rt*1.3);
      if(B.idle<0){var k=-B.idle;f=.65-.5*Math.abs(Math.sin(k*Math.PI*2*4));if(k>.5){B.idle=4+Math.random()*4;}}
      if(B.settle>0){B.settle=Math.max(0,B.settle-dt);f=.65-.45*Math.abs(Math.sin((.45-B.settle)*Math.PI*2*3))*(B.settle/.45);}
      bput(f,0);return;}
    B.t=Math.min(1,B.t+dt/B.T);B.ft=(B.ft||0)+dt;
    var u=B.t<.5?2*B.t*B.t:1-Math.pow(-2*B.t+2,2)/2,dx=B.tx-B.fx;
    var x=bez(B.fx,B.fx+dx*.3,B.tx-dx*.2,B.tx,u),y=bez(B.fy,B.fy+B.sw*.6,B.ty-B.sw*1.4,B.ty,u);
    var flut=Math.sin(B.ft*TAU*1.7)*1.6*Math.sin(B.t*Math.PI);   // a little bob on top of the swoop
    var vx=x-B.x;B.x=x;B.y=Math.max(1,y+flut);
    var tilt=clamp(vx*1.4,-18,18)*Math.sin(B.t*Math.PI);
    var rate=B.t<.75?9:5;   // fast wingbeats, slowing as it glides in to land
    bput(B.t===1?.65:.1+.9*Math.abs(Math.cos(B.ft*TAU*rate)),tilt);
    if(B.t===1){B.settle=.45;B.idle=4+Math.random()*4;}
  }

  // ---- the loop
  function frame(now){var dt=Math.min(.05,(now-last)/1000||0);last=now;bupdate(dt);raf=(!paused&&!document.hidden)?requestAnimationFrame(frame):0;}
  function start(){if(!raf&&!paused&&!document.hidden){last=performance.now();raf=requestAnimationFrame(frame);}}
  function sync(){btn.setAttribute('aria-pressed',String(paused));tx.textContent=paused?'Resume motion':'Pause motion';root.classList.toggle('paused',paused);}
  function setPaused(v){paused=v;if(paused&&raf){cancelAnimationFrame(raf);raf=0;}sync();start();}
  var rm=matchMedia('(prefers-reduced-motion: reduce)'),manualPause=false;
  btn.addEventListener('click',function(){if(!rm.matches){manualPause=!manualPause;setPaused(manualPause);}});
  function syncPreference(){btn.disabled=rm.matches;setPaused(manualPause||rm.matches);}
  if(rm.addEventListener)rm.addEventListener('change',syncPreference);
  syncPreference();
  document.addEventListener('visibilitychange',start);
  addEventListener('resize',function(){perch(true);});
  document.querySelectorAll('.links a,.brand').forEach(function(a){a.addEventListener('pointerdown',function(){perch(false,a);start();});});
  addEventListener('mh-view',function(){perch(false);start();});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){perch(true);});
  perch(true);sync();start();
})();
