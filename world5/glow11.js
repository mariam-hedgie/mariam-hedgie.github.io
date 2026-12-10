/* Quiet mountain stars and the occasional flying beetle. */
(function(){
  var TAU=Math.PI*2;
  function rnd(a,b){return a+Math.random()*(b-a);}

  function Glow(canvas){
    this.cv=canvas;
    this.x=canvas.getContext('2d');
    this.stars=Array.from({length:36},()=>({u:Math.random(),v:rnd(.025,.29),s:rnd(.55,1.15),phase:rnd(0,TAU),speed:rnd(.4,.85)}));
    this.flies=Array.from({length:12},(_,i)=>({
      band:i%2?'forest':'meadow',u:rnd(.08,.92),v:rnd(.47,.9),heading:rnd(0,TAU),phase:rnd(0,TAU),
      wingPhase:rnd(0,TAU),pulse:rnd(.6,1),speed:rnd(.003,.006)
    }));
    this.lights=[];
    this.star=null;
    this.next=rnd(7,13);
    window.__glowSize=()=>this.size();
    this.size();
  }
  Glow.prototype.size=function(){
    var d=Math.min(2,devicePixelRatio||1);
    this.W=innerWidth;this.H=innerHeight;
    this.cv.width=Math.round(this.W*d);this.cv.height=Math.round(this.H*d);
    this.cv.style.width=this.W+'px';this.cv.style.height=this.H+'px';
    this.x.setTransform(d,0,0,d,0,0);
  };
  function halo(x,px,py,r,color,alpha){
    var g=x.createRadialGradient(px,py,0,px,py,r);
    g.addColorStop(0,'rgba('+color+','+alpha+')');
    g.addColorStop(.35,'rgba('+color+','+(alpha*.35)+')');
    g.addColorStop(1,'rgba('+color+',0)');
    x.fillStyle=g;x.beginPath();x.arc(px,py,r,0,TAU);x.fill();
  }
  Glow.prototype.drawStars=function(dt,night,view,mountain){
    var x=this.x;
    this.stars.forEach(function(star){
      star.phase+=dt*star.speed;
      var px=mountain[0]+star.u*mountain[2],py=mountain[1]+star.v*mountain[3],r=star.s*3;
      if(px<-r||px>view.W+r||py<-r||py>view.H+r||!view.ambientClear(px-r,py-r,px+r,py+r))return;
      var brightness=(.42+.28*Math.sin(star.phase))*night;
      halo(x,px,py,r,'226,221,255',brightness*.55);
      x.fillStyle='rgba(255,250,240,'+brightness+')';x.beginPath();x.arc(px,py,star.s,0,TAU);x.fill();
    });
  };
  Glow.prototype.drawFireflies=function(dt,night,view,bands){
    var x=this.x;
    this.flies.forEach((f)=>{
      var r=view.rect(bands[f.band]);
      f.heading+=rnd(-.7,.7)*dt;
      f.u+=Math.cos(f.heading)*f.speed*dt;
      f.v+=Math.sin(f.heading)*f.speed*dt*.65;
      if(f.u<.03||f.u>.97){f.u=Painted.clamp(f.u,.03,.97);f.heading=Math.PI-f.heading;}
      if(f.v<.43||f.v>.95){f.v=Painted.clamp(f.v,.43,.95);f.heading=-f.heading;}
      f.phase+=dt*f.pulse;
      f.wingPhase+=dt*37;
      var px=r[0]+f.u*r[2],py=r[1]+f.v*r[3],pad=11;
      if(px<-pad||px>view.W+pad||py<-pad||py>view.H+pad||!view.ambientClear(px-pad,py-pad,px+pad,py+pad))return;
      var light=Math.pow(Math.max(0,Math.sin(f.phase)),2)*night;
      if(light<.08)return;
      this.lights.push({x:px-1.95*Math.cos(f.heading),y:py-1.95*Math.sin(f.heading),radius:76,strength:.52*light});
      x.save();x.translate(px,py);x.rotate(f.heading);
      halo(x,-2.6,0,7.5,'255,217,133',light*.63);
      var wings=.55+.65*Math.abs(Math.sin(f.wingPhase));
      x.fillStyle='rgba(230,224,255,'+(light*.72)+')';
      [-1,1].forEach(function(side){
        x.beginPath();x.ellipse(-.8,side*1.85,2.35,wings,side*.55,0,TAU);x.fill();
      });
      x.globalAlpha=light;
      x.fillStyle='#241e35';x.strokeStyle='rgba(207,193,226,.74)';x.lineWidth=.55;
      x.beginPath();x.ellipse(.4,0,2.75,1.27,0,0,TAU);x.fill();x.stroke();
      x.beginPath();x.arc(3.1,0,.85,0,TAU);x.fill();
      x.fillStyle='#ffe1a0';x.beginPath();x.ellipse(-1.95,0,1.1,.9,0,0,TAU);x.fill();
      x.restore();
    });
  };
  Glow.prototype.drawShootingStar=function(dt,night,view,mountain){
    var x=this.x,skyBottom=Math.min(view.H,mountain[1]+mountain[3]*.30);
    if(!this.star){
      this.next-=dt;
      if(this.next>0||skyBottom<105)return;
      this.next=rnd(9,16);
      var dir=Math.random()<.5?1:-1,px=view.W*(dir>0?rnd(.12,.48):rnd(.52,.88));
      var py=rnd(Math.max(67,mountain[1]+20),skyBottom-30);
      this.star={x:px,y:py,dx:dir*view.W*.36,dy:Math.min(68,skyBottom*.22),t:0};
    }
    var s=this.star;
    s.t+=dt;
    if(s.t>=.92){this.star=null;return;}
    var px=s.x+s.dx*s.t,py=s.y+s.dy*s.t,a=Math.sin(Math.PI*s.t/.92)*night;
    var tx=px-s.dx*.28*a,ty=py-s.dy*.28*a;
    if(Math.min(py,ty)<0||py>skyBottom||!view.ambientClear(Math.min(px,tx)-9,Math.min(py,ty)-9,Math.max(px,tx)+9,Math.max(py,ty)+9))return;
    this.lights.push({x:px,y:py,radius:250,strength:.60*a,cool:true});
    var gradient=x.createLinearGradient(px,py,tx,ty);
    gradient.addColorStop(0,'rgba(255,245,251,'+a+')');
    gradient.addColorStop(1,'rgba(228,210,255,0)');
    x.strokeStyle=gradient;x.lineWidth=1.6;x.lineCap='round';
    x.beginPath();x.moveTo(px,py);x.lineTo(tx,ty);x.stroke();
    halo(x,px,py,8,'255,239,247',a*.7);
  };
  Glow.prototype.frame=function(dt,night,view,bands,frozen){
    this.lights.length=0;
    this.x.clearRect(0,0,this.W,this.H);
    if(night<.05)return;
    var mountain=view.mountain;
    if(mountain&&mountain[1]+mountain[3]*.31>0)this.drawStars(dt,night,view,mountain);
    if(frozen)return;
    this.drawFireflies(dt,night,view,bands);
    if(mountain)this.drawShootingStar(dt,night,view,mountain);
  };
  window.Glow=Glow;
})();
