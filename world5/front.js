/* Small foreground accents. Ambient motion stays outside reading surfaces,
   while short tab and project gestures can use an unoccupied edge. */
(function(){
  var cv=document.getElementById('front');if(!cv)return;var x=cv.getContext('2d'),root=document.documentElement,A=window.__worldAssets||{};
  var W=0,H=0,dpr=1,T=0,last=performance.now(),imgs={},P={x:-1e4,y:-1e4};
  function rnd(a,b){return a+Math.random()*(b-a);}function clamp(v,a,b){return Math.max(a,Math.min(b,v));}function ez(t){t=clamp(t,0,1);return t*t*(3-2*t);}
  ['butterfly-open','butterfly-closed'].forEach(function(k){var i=new Image();i.onload=function(){imgs[k]=i;};i.src=A[k];});
  function size(){dpr=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+'px';cv.style.height=H+'px';x.setTransform(dpr,0,0,dpr,0,0);}
  size();addEventListener('resize',size);addEventListener('pointermove',function(e){P.x=e.clientX;P.y=e.clientY;},{passive:true});
  function paused(){return root.classList.contains('paused')||root.classList.contains('modal')||document.hidden;}
  function clearAt(px,py,w,h,ambient){
    var view=window.__view;
    return !!view&&(ambient?view.ambientClear:view.clear).call(view,px-w,py-h,px+w,py+h);
  }
  function page(){var h=(location.hash||'#home').slice(1);return h==='writing'?'writing':h===''||h.indexOf('home')===0||h==='skills'?'home':h;}

  // ---- places to land: the top edge of each visible box, and the space just after each heading
  function where(p){if(p.corner){var k=p.el.getBoundingClientRect();return [p.left?k.left+13:k.right-13,k.top-2];}if(p.edge){var r=p.el.getBoundingClientRect();return [r.left+r.width*p.fx,r.top];}var rg=document.createRange();rg.selectNodeContents(p.el);var q=rg.getBoundingClientRect();return [q.right+22,q.top+q.height*.55];}
  function perches(){var out=[];document.querySelectorAll('.view:not([hidden]) .block,.view:not([hidden]) .vhead .inner').forEach(function(b){var r=b.getBoundingClientRect();if(r.width<120||r.top<70||r.top>H-20)return;
      for(var k=0;k<2;k++)out.push({el:b,fx:rnd(.12,.88),edge:true});});
    document.querySelectorAll('.view:not([hidden]) .block h2,.view:not([hidden]) .vhead h1').forEach(function(h){var p={el:h,edge:false},q=where(p);if(q[1]>80&&q[1]<H-10&&q[0]+20<innerWidth)out.push(p);});
    var taken=BF.map(function(b){return b.tgt&&b.tgt.el;});return out.filter(function(p){var q=where(p);return taken.indexOf(p.el)<0&&clearAt(q[0],q[1]-11,20,16);});}

  // ---- butterflies: each has its own colour, size and pace
  var HUES=[0,-10],BF=[];
  function newBfly(i){return {x:rnd(0,W),y:rnd(H*.15,H*.85),vx:0,vy:0,hue:HUES[i%HUES.length],s:rnd(19,25),ph:Math.random()*9,st:'fly',t:0,wait:rnd(4,9),tgt:null,dir:1,wan:Math.random()*6.3};}
  function count(){return W<=600?1:2;}
  function bupdate(b,dt){b.t+=dt;b.ph+=dt;
    if(b.priority&&b.st==='fly'){
      var target=where(b.tgt),p=clamp(b.t/.95,0,1),t=ez(p);
      if(!b.tgt.el.getClientRects().length){b.tgt=null;b.priority=false;return;}
      b.x=b.from[0]+(target[0]-b.from[0])*t;
      b.y=b.from[1]+(target[1]-b.s*.32-b.from[1])*t-Math.sin(p*Math.PI)*24;
      b.closed=ez((p-.82)/.18);
      if(p===1){b.st='rest';b.t=0;b.wait=.8;}
      return;
    }
    if(b.st==='rest'){var q=where(b.tgt);b.x=q[0];b.y=q[1]-b.s*.32;var nearP=!b.tgt.corner&&Math.hypot(P.x-b.x,P.y-b.y)<70,gone=!b.tgt.el.getClientRects().length||b.y<-40||b.y>H+40;if(!b.standby&&(b.t>b.wait||nearP)||gone){b.st='fly';b.t=0;b.wait=rnd(5,11);b.vy=-40;b.tgt=null;b.priority=false;b.standby=false;}return;}
    if(!b.tgt&&b.t>b.wait){var ps=perches();if(ps.length){b.tgt=ps[Math.floor(Math.random()*ps.length)];}b.t=0;}
    var tx,ty;if(b.tgt){var q=where(b.tgt);tx=q[0];ty=q[1]-b.s*.32;if(ty<-40||ty>H+40){b.tgt=null;tx=b.x;ty=b.y;}}else{b.wan+=dt*rnd(-.6,.6);tx=b.x+Math.cos(b.wan)*120;ty=b.y+Math.sin(b.wan)*60;}
    var dx=tx-b.x,dy=ty-b.y,d=Math.hypot(dx,dy)||1,sp=b.tgt?clamp(d*1.2,30,90):60;
    b.vx+=(dx/d*sp-b.vx)*Math.min(1,dt*1.6);b.vy+=(dy/d*sp-b.vy)*Math.min(1,dt*1.6);
    b.x+=b.vx*dt;b.y+=(b.vy+Math.sin(b.ph*4)*12)*dt;if(Math.abs(b.vx)>4)b.dir=b.vx>0?1:-1;
    if(b.x<-60)b.x=W+50;if(b.x>W+60)b.x=-50;if(b.y<40)b.vy+=60*dt;if(b.y>H-10)b.vy-=60*dt;
    b.closed=b.tgt?ez((28-d)/22):0;
    if(b.tgt&&d<6){b.st='rest';b.t=0;b.wait=rnd(4,10);b.x=tx;b.y=ty;}}
  function bdraw(b,frozen){var o=imgs['butterfly-open'],c=imgs['butterfly-closed'];if(!o||!c)return;var resting=b.st==='rest';if(!clearAt(b.x,b.y,b.s*.7,b.s*.73,!resting&&!b.priority))return;
    if(window.__life?.reserved?.some(r=>r.body&&b.x+b.s*.65>r.body[0]&&b.x-b.s*.65<r.body[2]&&b.y+b.s*.65>r.body[1]&&b.y-b.s*.65<r.body[3]))return;
    var flap=resting?0:.5+.5*Math.sin(b.ph*12),w=b.s;
    x.save();x.translate(b.x,b.y);x.scale(b.dir,1);x.rotate(resting?0:clamp(b.vy/300,-.35,.35));if(b.hue)x.filter='hue-rotate('+b.hue+'deg)';
    var closed=resting?1:b.closed||0;
    if(closed<1){var k=.35+.65*(1-flap),ho=w*o.height/o.width;x.globalAlpha=1-closed;x.drawImage(o,-w/2*k,-ho/2,w*k,ho);}
    if(closed>0){var hc=w*c.height/c.width;x.globalAlpha=closed;x.drawImage(c,-w/2,-hc*.68,w,hc);}
    x.restore();}

  // ---- leaves: soft, warm colours, tumbling as they fall
  var lastCorner=-Infinity,lastLeaf=-Infinity,hoveredTile=null,handledTile=null,seedPerch=true;
  var LEAF=['#E8A15A','#EBC46B','#E58FA8','#D9725A','#A5C77F','#F2B5C9','#C9A0DC','#F4D08A'],LV=[];
  function want(){return page()==='writing'?1:0;}
  function room(){return (window.__life&&window.__life.pageVisit?1:0)+
    BF.filter(function(b){return b.priority;}).length+LV.filter(function(l){return l.target;}).length<2;}
  function cornerVisit(tile){
    if(paused()||!room()||tile===handledTile||T-lastCorner<5)return;
    var target={el:tile,corner:true},q=where(target);
    if(!clearAt(q[0],q[1]-11,19,16)){target.left=true;q=where(target);}
    if(q[1]<70||q[1]>H-20||!clearAt(q[0],q[1]-11,19,16))return;
    var nearest=BF.filter(function(b){return b.st==='rest'&&!b.priority;}).sort(function(a,b){
      return Math.hypot(a.x-q[0],a.y-q[1])-Math.hypot(b.x-q[0],b.y-q[1]);
    })[0];
    if(!nearest)return;
    nearest.from=[nearest.x,nearest.y];nearest.dir=q[0]>=nearest.x?1:-1;
    nearest.tgt=target;nearest.standby=false;nearest.priority=true;nearest.st='fly';nearest.t=0;nearest.closed=0;nearest.vy=-20;
    handledTile=tile;lastCorner=T;
  }
  addEventListener('pointerover',function(e){
    var tile=e.target.closest('.tile,.feat');if(tile!==hoveredTile)handledTile=null;hoveredTile=tile;
  });
  addEventListener('pointerout',function(e){
    if(hoveredTile&&!hoveredTile.contains(e.relatedTarget)){hoveredTile=null;handledTile=null;}
  });
  addEventListener('mh-section-tab',function(e){
    if(paused()||!room()||LV.some(l=>l.target)||T-lastLeaf<1.6)return;
    var box=e.detail.panel.querySelector('.block')||e.detail.panel;
    var q=box.getBoundingClientRect(),left=Math.max(15,q.left+22),right=Math.min(W-15,q.right-22);
    if(!q.width||q.top<65||q.top>H-14||right<=left)return;
    var leaf=newLeaf();leaf.target=box;leaf.fx=.8;leaf.x=clamp(q.left+q.width*leaf.fx,left,right);
    leaf.y=q.top-32;leaf.vy=48;leaf.sw=8;LV.push(leaf);lastLeaf=T;
  });
  function newLeaf(){return {x:rnd(-20,W+20),y:rnd(-80,-10),vy:rnd(22,40),sw:rnd(18,36),ph:Math.random()*6.3,f:rnd(.8,1.6),rot:Math.random()*6.3,vr:rnd(-1.4,1.4),s:rnd(5,9),c:LEAF[Math.floor(Math.random()*LEAF.length)],st:'fall',t:0,heart:Math.random()<.18};}
  // ---- snow: soft flakes while the snowy peaks are on screen, fading out as you scroll down into the forest
  var SN=[];
  for(var i=0;i<24;i++){
    SN.push({u:Math.random(),v:rnd(.08,.80),r:rnd(3.1,5.2),vy:rnd(.019,.036),ph:Math.random()*6.3,f:rnd(.4,1),rot:Math.random()*6.3,vr:rnd(-.35,.35)});
  }
  function flake(X,Y,r,rot){x.save();x.translate(X,Y);x.rotate(rot);x.lineCap='round';x.lineWidth=Math.max(.9,r*.17);x.beginPath();
    for(var k=0;k<6;k++){var c=Math.cos(k*1.0472),s=Math.sin(k*1.0472),bx=c*r*.55,by=s*r*.55,b2x=c*r*.8,b2y=s*r*.8;x.moveTo(0,0);x.lineTo(c*r,s*r);
      var c1=Math.cos(k*1.0472+.6),s1=Math.sin(k*1.0472+.6),c2=Math.cos(k*1.0472-.6),s2=Math.sin(k*1.0472-.6);x.moveTo(bx,by);x.lineTo(bx+c1*r*.28,by+s1*r*.28);x.moveTo(bx,by);x.lineTo(bx+c2*r*.28,by+s2*r*.28);
      x.moveTo(b2x,b2y);x.lineTo(b2x+c1*r*.16,b2y+s1*r*.16);x.moveTo(b2x,b2y);x.lineTo(b2x+c2*r*.16,b2y+s2*r*.16);}
    x.stroke();x.beginPath();x.arc(0,0,r*.14,0,6.283);x.fill();x.restore();}
  function snow(dt,frozen){
    var view=window.__view,r=view?.mountain;
    if(!r||r[1]+r[3]*.85<=0)return;
    var dark=root.getAttribute('data-mode')==='dark';
    x.fillStyle='#fff';x.strokeStyle='#fff';
    SN.forEach(function(f,i){
      if(!frozen){
        f.v+=f.vy*dt;f.ph+=dt*f.f;f.rot+=f.vr*dt;
        if(f.v>.86){f.v=.07;f.u=Math.random();}
      }
      if(W<=600&&i%2)return;
      var X=r[0]+(f.u+Math.sin(f.ph)*.013)*r[2],Y=r[1]+f.v*r[3],pad=f.r+4;
      if(X+pad<0||X-pad>W||Y+pad<0||Y-pad>H||!clearAt(X,Y,pad,pad,true))return;
      var fade=ez((f.v-.07)/.13)*(1-ez((f.v-.64)/.22));
      x.globalAlpha=fade*(dark?.64:.72);x.shadowColor=dark?'rgba(255,255,255,.45)':'rgba(140,120,190,.38)';
      x.shadowBlur=2;flake(X,Y,f.r,f.rot);x.shadowBlur=0;
    });
    x.globalAlpha=1;
  }
  var tops=[],topsT=0;
  function lupdate(l,dt){l.t+=dt;if(l.st==='rest'){var r=l.el.getBoundingClientRect();l.x=r.left+l.ox;l.y=r.top-3;if(l.t>.8)l.dead=true;return;}
    if(l.target){
      var target=l.target.getBoundingClientRect();
      if(!target.width||target.top>H||target.bottom<0){l.dead=true;return;}
      l.x=target.left+target.width*l.fx+Math.sin(l.t*7)*5;
      l.y=target.top-32+Math.min(29,l.t*48);
      l.rot-=dt*1.2;
      if(l.y>=target.top-3){l.st='rest';l.el=l.target;l.ox=l.x-target.left;l.t=0;}
      return;
    }
    l.ph+=dt*l.f;l.y+=l.vy*dt;l.x+=Math.sin(l.ph)*l.sw*dt+8*dt;l.rot+=l.vr*dt;
    for(var i=0;i<tops.length;i++){var q=tops[i];if(l.x>q[0]+6&&l.x<q[2]-6&&l.y>=q[1]-2&&l.y<=q[1]+l.vy*dt+3&&Math.random()<.5){l.st='rest';l.t=0;l.el=q[3];l.ox=l.x-q[0];l.rot=rnd(-.4,.4);return;}}
    if(l.y>H+30)l.dead=true;}
  function ldraw(l){if(!clearAt(l.x,l.y,l.s+2,l.s+2,!l.target))return;var a=l.st==='rest'?1-ez(l.t/.8):1;x.save();x.globalAlpha=.9*a;x.translate(l.x,l.y);x.rotate(l.rot);var flip=l.st==='rest'?1:.35+.65*Math.abs(Math.cos(l.ph*1.3));x.scale(1,flip);x.fillStyle=l.c;x.beginPath();
    if(l.heart){var s=l.s*.8;x.moveTo(0,s*.35);x.bezierCurveTo(-s,-s*.3,-s*.45,-s,0,-s*.45);x.bezierCurveTo(s*.45,-s,s,-s*.3,0,s*.35);}
    else{x.moveTo(-l.s,0);x.quadraticCurveTo(0,-l.s*.62,l.s,0);x.quadraticCurveTo(0,l.s*.62,-l.s,0);}
    x.fill();x.globalAlpha=.35*a;x.strokeStyle='#fff';x.lineWidth=.8;x.beginPath();x.moveTo(-l.s*.8,0);x.lineTo(l.s*.8,0);x.stroke();x.restore();}

  function frame(now){var dt=Math.min(.05,(now-last)/1000);last=now;x.clearRect(0,0,W,H);
    var frozen=paused();
    if(!frozen){
      while(BF.length<count())BF.push(newBfly(BF.length));
      while(BF.length>count())BF.pop();
    }
    if(!frozen){T+=dt;
      if(seedPerch&&page()==='work'){
        var candidate=BF.find(b=>!b.priority),spots=perches();
        if(candidate&&spots.length){
          var q=where(spots[0]);candidate.x=q[0];candidate.y=q[1]-candidate.s*.32;
          candidate.tgt=spots[0];candidate.st='rest';candidate.t=0;candidate.standby=true;seedPerch=false;
        }
      }
      if(hoveredTile)cornerVisit(hoveredTile);
      topsT-=dt;if(topsT<0){topsT=.25;tops=[].map.call(document.querySelectorAll('.view:not([hidden]) .block'),function(b){var r=b.getBoundingClientRect();return [r.left,r.top,r.right,b];}).filter(function(q){return q[1]>60&&q[1]<H;});}
      var n=want();if(LV.length<n&&Math.random()<dt*n*.18)LV.push(newLeaf());
      LV.forEach(function(l){lupdate(l,dt);});LV=LV.filter(function(l){return !l.dead;});BF.forEach(function(b){bupdate(b,dt);});}
    snow(dt,frozen);LV.forEach(function(l){if(!frozen||l.st==='rest')ldraw(l);});
    if(window.__view){
      window.__view.frontCorner=BF.find(b=>b.priority)?.tgt?.el||null;
      window.__view.frontMoments=BF.filter(b=>b.priority).length+LV.filter(l=>l.target).length;
    }
    BF.forEach(function(b){if(!frozen||b.st==='rest')bdraw(b,frozen);});
    requestAnimationFrame(frame);}
  addEventListener('mh-view',function(){
    hoveredTile=null;handledTile=null;
    BF.forEach(function(b){
      if(b.tgt&&!b.tgt.el.getClientRects().length){
        b.st='fly';b.tgt=null;b.priority=false;b.standby=false;b.t=0;seedPerch=true;
      }
    });
    if(!BF.some(b=>b.st==='rest'))seedPerch=true;
    LV=LV.filter(function(l){return !l.el||l.el.getClientRects().length;});
  });
  requestAnimationFrame(frame);
})();
