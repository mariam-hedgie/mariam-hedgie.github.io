/* Who lives in the painting, and how. Draft 12 rules, from Valerie's site and Mariam's notes:
   - few animals per section, always gently moving, never abrupt;
   - they live IN the scene: each follows paths through it (down a ridge, around a rose bush, behind a tree trunk),
     stops at things (sniffs flowers, rests on a ledge), and passes behind flowers and trunks that are in front of it;
   - your cursor: far away they watch you; close by they ease away along their path, then look back. No jumps.
   - scrolling disturbs them a little: they look up, birds take off. */
(function(){
  var Pt=window.Painted,clamp=Pt.clamp,mx=Pt.mx,dmp=Pt.dmp,rnd=Pt.rnd,sstep=Pt.sstep,S=Math.sin,C=Math.cos,TAU=6.2832;
  function legs(xs,top,piv){var n=['legBN','legBF','legFF','legFN'],o={};xs.forEach(function(r,i){var kn=piv+(.99-piv)*.5,cx=(r[0]+r[1])/2;
      o[n[i]]={box:[r[0],top,r[1],kn+.03],pivot:[cx,piv],soft:.018,leg:{hip:[cx,piv],knee:[cx,kn],paw:[cx,.99],front:i>=2}};o[n[i]+'_l']={box:[r[0],kn-.01,r[1],1.03],pivot:[cx,kn],soft:.018,parent:n[i]};});return o;}
  function ext(a,b){for(var k in b)a[k]=b[k];return a;}
  var RIGS={
    bunny:{ground:[.45,.99],core:[.42,.55],regions:ext(legs([[.05,.29],[.29,.45],[.48,.62],[.62,.8]],.74,.7),{
      head:{box:[.55,.2,1.02,.58],pivot:[.6,.52],soft:.07},ears:{box:[.47,-.02,.74,.3],pivot:[.6,.3],soft:.05,parent:'head'},tail:{box:[-.02,.3,.2,.64],pivot:[.18,.48],soft:.05}})},
    pom:{ground:[.47,.99],core:[.48,.5],regions:ext(legs([[.1,.22],[.22,.36],[.54,.66],[.66,.8]],.74,.7),{
      head:{box:[.6,-.02,1.02,.5],pivot:[.68,.44],soft:.08},tail:{box:[-.02,-.02,.55,.42],pivot:[.46,.36],soft:.08},tailtip:{box:[-.02,-.02,.3,.3],pivot:[.25,.18],soft:.07,parent:'tail'}})},
    fox:{ground:[.5,.99],core:[.5,.5],regions:ext(legs([[.08,.21],[.21,.33],[.5,.62],[.62,.76]],.64,.6),{
      head:{box:[.6,.02,1.02,.5],pivot:[.64,.46],soft:.07},tail:{box:[-.02,-.02,.42,.64],pivot:[.38,.5],soft:.07},tailtip:{box:[-.02,-.02,.3,.38],pivot:[.22,.38],soft:.06,parent:'tail'}})},
    hedgehog:{ground:[.5,.99],core:[.45,.5],regions:{legB:{box:[.12,.82,.38,1.03],pivot:[.25,.8],soft:.04},legF:{box:[.52,.82,.78,1.03],pivot:[.65,.8],soft:.04},head:{box:[.56,.12,1.02,.78],pivot:[.62,.55],soft:.08}}},
    persian:{ground:[.47,.99],core:[.5,.55],regions:ext(legs([[.06,.2],[.2,.33],[.59,.72],[.72,.87]],.78,.74),{
      head:{box:[.7,.02,1.02,.5],pivot:[.76,.45],soft:.07},tail:{box:[-.02,-.02,.46,.46],pivot:[.42,.42],soft:.08},tailtip:{box:[-.02,-.02,.3,.3],pivot:[.25,.25],soft:.07,parent:'tail'}})},
    redpanda:{ground:[.5,.99],core:[.55,.55],regions:ext(legs([[.07,.2],[.2,.34],[.48,.62],[.62,.78]],.7,.66),{
      head:{box:[.56,.12,1.02,.56],pivot:[.6,.5],soft:.07},tail:{box:[-.02,-.02,.5,.62],pivot:[.42,.5],soft:.08},tailtip:{box:[-.02,-.02,.33,.36],pivot:[.3,.32],soft:.07,parent:'tail'}})},
    snowleopard:{ground:[.5,.99],core:[.55,.55],regions:ext(legs([[.04,.17],[.17,.32],[.54,.67],[.7,.86]],.66,.62),{
      head:{box:[.68,.08,1.02,.46],pivot:[.72,.44],soft:.07},tail:{box:[-.02,-.02,.5,.52],pivot:[.42,.46],soft:.08},tailtip:{box:[-.02,-.02,.32,.32],pivot:[.25,.3],soft:.07,parent:'tail'}})},
    'owl-perched':{ground:[.5,.99],core:[.5,.6],regions:{wingL:{box:[-.02,.3,.3,.88],pivot:[.26,.36],soft:.06},wingR:{box:[.7,.3,1.02,.88],pivot:[.74,.36],soft:.06},head:{box:[.08,-.02,.92,.48],pivot:[.5,.5],soft:.08}}},
    'owl-flying':{ground:[.5,.75],core:[.6,.6],regions:{wingN:{box:[-.02,-.02,.52,.66],pivot:[.48,.6],soft:.07},wingF:{box:[.74,-.02,1.02,.4],pivot:[.78,.4],soft:.06},
      head:{box:[.6,.28,.92,.66],pivot:[.66,.58],soft:.06},tail:{box:[.08,.68,.46,1.02],pivot:[.44,.74],soft:.06}}}
  };
  RIGS.arcticfox={ground:[.5,.99],core:[.5,.5],regions:ext(legs([[.1,.2],[.21,.32],[.6,.7],[.72,.84]],.64,.62),{
      head:{box:[.6,-.02,1.02,.46],pivot:[.66,.42],soft:.07},tail:{box:[-.02,-.02,.45,.62],pivot:[.4,.52],soft:.08},tailtip:{box:[-.02,-.02,.3,.36],pivot:[.24,.36],soft:.07,parent:'tail'}})};
  RIGS['polarbear-sit-cute']={ground:[.5,.99],core:[.5,.62],regions:{head:{box:[.08,-.02,.95,.5],pivot:[.5,.48],soft:.08}}};RIGS['seal-sit']={ground:[.5,.99],core:[.55,.6],regions:{head:{box:[-.02,-.02,.52,.62],pivot:[.42,.58],soft:.08}}};RIGS['penguin-sit']={ground:[.5,.99],core:[.5,.62],regions:{head:{box:[.12,-.02,.95,.44],pivot:[.5,.42],soft:.07}}};RIGS.polarbear={ground:[.5,.99],core:[.5,.6],regions:{head:{box:[.18,-.02,.98,.5],pivot:[.55,.48],soft:.08}}};
  RIGS.bunny2={ground:[.5,.99],core:[.45,.6],regions:{head:{box:[.6,.05,1.02,.6],pivot:[.66,.55],soft:.07},ears:{box:[.6,-.02,.92,.3],pivot:[.74,.28],soft:.05,parent:'head'},tail:{box:[-.02,.3,.22,.72],pivot:[.18,.5],soft:.05}}};
  RIGS.snowhare={ground:[.5,.99],core:[.5,.6],regions:{head:{box:[.55,.12,1.02,.62],pivot:[.62,.58],soft:.07},ears:{box:[.44,-.02,.76,.34],pivot:[.62,.32],soft:.05,parent:'head'}}};
  // Normalized chest and eye landmarks from the individual paintings.
  var ENAGA={
    'enaga-up':{chest:[.74,.73],eye:[.78,.51]},
    'enaga-down':{chest:[.68,.39],eye:[.75,.15]},
    'enaga-folded':{chest:[.79,.65],eye:[.89,.29]}
  };
  Object.keys(ENAGA).forEach(function(key){var chest=ENAGA[key].chest;RIGS[key]={ground:chest,core:chest,regions:{}};});
  RIGS['butterfly-open']={ground:[.5,.5],core:[.5,.5],regions:{}};RIGS['butterfly-closed']={ground:[.62,.92],core:[.6,.6],regions:{}};
  RIGS['polarbear-walk']={ground:[.5,.99],core:[.45,.5],regions:ext(legs([[.03,.17],[.19,.35],[.56,.71],[.76,.92]],.6,.56),{head:{box:[.7,-.02,1.02,.55],pivot:[.74,.45],soft:.07}})};
  RIGS.penguin={ground:[.5,.99],core:[.45,.55],regions:{head:{box:[.15,-.02,.9,.38],pivot:[.5,.36],soft:.07},flipper:{box:[.7,.3,1.02,.62],pivot:[.74,.34],soft:.05},feet:{box:[.15,.86,.8,1.03],pivot:[.5,.86],soft:.03}}};
  RIGS.alpaca={ground:[.5,.99],core:[.4,.6],regions:ext(legs([[.05,.17],[.18,.3],[.52,.63],[.64,.76]],.74,.7),{head:{box:[.55,-.02,1.02,.42],pivot:[.66,.4],soft:.08}})};
  RIGS.llama={ground:[.5,.99],core:[.4,.6],regions:ext(legs([[.05,.16],[.17,.29],[.5,.6],[.61,.72]],.72,.68),{head:{box:[.55,-.02,1.02,.4],pivot:[.66,.38],soft:.08}})};
  RIGS.pony={ground:[.5,.99],core:[.45,.5],regions:ext(legs([[.13,.25],[.27,.4],[.51,.63],[.72,.88]],.72,.68),{head:{box:[.56,-.02,1.02,.46],pivot:[.68,.44],soft:.08},tail:{box:[-.02,.22,.26,.78],pivot:[.24,.34],soft:.08}})};
  RIGS.elephant={ground:[.5,.99],core:[.42,.5],regions:ext(legs([[.07,.21],[.24,.39],[.44,.59],[.63,.82]],.76,.72),{head:{box:[.46,-.02,1.02,.66],pivot:[.56,.5],soft:.09},tail:{box:[-.02,.3,.14,.62],pivot:[.13,.38],soft:.05}})};
  RIGS.fennec={ground:[.5,.99],core:[.5,.55],regions:ext(legs([[.22,.32],[.33,.42],[.62,.71],[.72,.82]],.7,.66),{head:{box:[.62,-.02,1.02,.48],pivot:[.68,.44],soft:.07},ears:{box:[.5,-.02,.98,.22],pivot:[.72,.22],soft:.05,parent:'head'},tail:{box:[-.02,.35,.28,.92],pivot:[.26,.5],soft:.07}})};
  RIGS.koala={ground:[.55,.84],core:[.45,.5],regions:{head:{box:[.3,-.02,1.02,.48],pivot:[.52,.46],soft:.08}}};
  RIGS.otter={ground:[.55,.55],core:[.5,.4],regions:{head:{box:[.68,-.02,1.02,.4],pivot:[.74,.36],soft:.07},tail:{box:[-.02,.52,.38,1.02],pivot:[.15,.52],soft:.07},tailtip:{box:[-.02,.75,.4,1.02],pivot:[.2,.75],soft:.06,parent:'tail'}}};
  RIGS['owl-level']={ground:[.69,.51],core:[.72,.5],regions:{wingN:{box:[-.02,.2,.62,1.02],pivot:[.6,.5],soft:.07},wingF:{box:[.8,.2,1.02,.8],pivot:[.82,.5],soft:.05}}};
  RIGS['enaga-perched']={ground:[.6,.72],core:[.6,.4],regions:{tail:{box:[-.02,.55,.45,1.02],pivot:[.42,.6],soft:.06}}};
  RIGS['bunny-crouch']={ground:[.5,.95],core:[.5,.6],regions:{head:{box:[.74,.2,1.02,.85],pivot:[.78,.55],soft:.06},ears:{box:[.36,-.02,.78,.46],pivot:[.72,.42],soft:.05,parent:'head'}}};
  RIGS['bunny-leap']={ground:[.5,.9],core:[.5,.5],regions:{legB:{box:[-.02,.35,.34,1.02],pivot:[.3,.5],soft:.05},legF:{box:[.74,.48,1.02,.85],pivot:[.76,.55],soft:.04},ears:{box:[.28,-.02,.76,.42],pivot:[.75,.36],soft:.05}}};
  RIGS['owl-flying'].ground=[.72,.63];
  RIGS['owl-downstroke']={ground:[.69,.41],core:[.62,.45],regions:{wingN:{box:[-.02,.22,.55,1.02],pivot:[.46,.34],soft:.07},wingF:{box:[.72,.3,1.02,.96],pivot:[.75,.38],soft:.06},head:{box:[.45,-.02,.82,.44],pivot:[.6,.42],soft:.06}}};
  RIGS['owl-flare']={ground:[.59,.46],core:[.62,.48],regions:{wingN:{box:[-.02,-.02,.46,.78],pivot:[.44,.42],soft:.07},wingF:{box:[.7,-.02,1.02,.62],pivot:[.72,.36],soft:.06},head:{box:[.38,.04,.82,.46],pivot:[.6,.44],soft:.06}}};
  // gait, speed (painting widths per second), step rate (Hz), fluff, size (painting widths)
  var SPEC={'polarbear-walk':{gait:'walk',speed:.007,rate:.5,fluff:.7,size:.052,bear:true},penguin:{gait:'waddle',speed:.006,rate:1.5,fluff:.3,size:.026},alpaca:{gait:'walk',speed:.008,rate:.6,fluff:.7,size:.06},llama:{gait:'walk',speed:.009,rate:.6,fluff:.5,size:.062},pony:{gait:'walk',speed:.009,rate:.7,fluff:.6,size:.066},elephant:{gait:'walk',speed:.006,rate:.45,fluff:.4,size:.088},fennec:{gait:'trot',speed:.02,rate:1.2,fluff:.5,size:.05},koala:{gait:'sit',size:.05,fluff:.3},otter:{gait:'sit',size:.06,fluff:.3},arcticfox:{gait:'trot',speed:.018,rate:1,fluff:.8,size:.045},polarbear:{gait:'sit',speed:0,rate:0,fluff:.4,size:.036},snowhare:{gait:'sit',speed:0,rate:0,fluff:.4,size:.034},bunny:{gait:'hop',speed:0.05,rate:1.2,fluff:.5,size:0.07},pom:{gait:'trot',speed:0.03,rate:1.7,fluff:1,size:0.075},
    persian:{gait:'walk',speed:0.016,rate:.7,fluff:.9,size:0.085},hedgehog:{gait:'shuffle',speed:0.012,rate:2.2,fluff:.3,size:0.05},
    fox:{gait:'trot',speed:0.03,rate:1.5,fluff:.5,size:0.06},redpanda:{gait:'walk',speed:0.016,rate:.8,fluff:.6,size:0.06},
    snowleopard:{gait:'walk',speed:0.008,rate:.6,fluff:.6,size:.045,cute:1.08,tall:1.12,stride:.6}};/* the snow leopard takes shorter steps so it walks tall instead of stalking low */SPEC['polarbear-walk'].cute=1.15;SPEC.polarbear.cute=1.14;SPEC['polarbear-sit-cute']={gait:'sit',size:.03,fluff:.4};SPEC['seal-sit']={gait:'sit',size:.036,fluff:.35};SPEC['penguin-sit']={gait:'sit',size:.024,fluff:.3};SPEC.bunny2={gait:'sit',size:.032,fluff:.5};SPEC['enaga-perched']={gait:'sit',size:.02,fluff:.2};

  function Life(world,imgs){this.w=world;this.imgs=imgs;this.cast=[];this.occ=[];this.T=0;this.P={x:-1e4,y:-1e4,t:-1e9,v:0};this.scrollKick=0;var self=this,lastY=scrollY;
    addEventListener('pointermove',function(e){var now=performance.now(),dt=Math.max(16,now-self.P.t);self.P.v=Math.hypot(e.clientX-self.P.x,e.clientY-self.P.y)/dt*1000;self.P.x=e.clientX;self.P.y=e.clientY;self.P.t=now;},{passive:true});
    addEventListener('mh-letter-flight',function(e){if(!self.frozen){self.letterFlight=e.detail.envelope;self.letterUntil=self.T+e.detail.duration/1000;}});
    addEventListener('scroll',function(){var d=Math.abs(scrollY-lastY);lastY=scrollY;self.scrollKick=Math.min(1,self.scrollKick+d/400);},{passive:true});}
  function spring(o,key,target,k,damp,dt){var v=o.sp_[key+'v']||0,x=o.sp_[key]||0;v+=((target-x)*k-v*damp)*dt;x+=v*dt;o.sp_[key+'v']=v;o.sp_[key]=x;return x;}
  // a path is a list of [u, v] points in the painting; loop paths wrap around; 'rest' marks points where it likes to stop
  // area: [u0,u1,v0,v1] of ground in the painting. Animals cross it in one direction, rest now and then, drift nearer or farther,
  // leave past the edge of the painting, stay away for a while, and come back from either side. So they never flip round in view.
  Life.prototype.add=function(sp,band,area,opt){opt=opt||{};if(!opt.oneWay){if(!band.flow)band.flow=Math.random()<.5?1:-1;opt.oneWay=band.flow;}   // rule: everyone in a scene walks the same way, so no two ever meet head on; they overtake on another lane or wait behind
    var a={oneWay:opt.oneWay||0,pois:opt.pois||null,st0:opt.rest||null,sp:sp,S:SPEC[sp],band:band,area:area,depth:opt.depth||[area[2],area[3]],slope:opt.slope||null,
      u:opt.u!=null?opt.u:Pt.rnd(area[0],area[1]),v:opt.v!=null?opt.v:Pt.rnd(area[2],area[3]),tv:0,dir:opt.oneWay||(Math.random()<.5?1:-1),st:'go',t:0,wait:0,bout:Pt.rnd(3,7),ph:Math.random(),vel:0,
      sp_:{},lastLift:0,nzo:[Math.random(),Math.random()]};a.tv=a.v;if(a.st0){a.st='rest';a.wait=Pt.rnd(6,12);a.act='sniff';}a.body=new Pt.Body(this.w,this.imgs[sp],RIGS[sp]);if(sp==='bunny'){a.crouch=new Pt.Body(this.w,this.imgs['bunny-crouch'],RIGS['bunny-crouch']);a.leap=new Pt.Body(this.w,this.imgs['bunny-leap'],RIGS['bunny-leap']);}this.cast.push(a);return a;};
  // drop a walker at a random free spot. At the start anywhere; later only where it is out of sight but about to scroll into view.
  Life.prototype.free=function(a,u,v){for(var i=0;i<this.cast.length;i++){var o=this.cast[i];if(o===a||o.band!==a.band||o.u==null||!(o.area&&!o.kind||o.kind==='sitter'&&!o.branch||o.kind==='thing'&&!o.aloft)||o.st==='away')continue;
      if(Math.abs(o.u-u)<.13&&Math.abs(o.v-v)<.09)return false;}return true;};
  Life.prototype.drop=function(a,view,anywhere){var ar=a.area,r=view.rect(a.band),H=view.H,below=r[1]+r[3]>H,best=null;
    for(var i=0;i<40;i++){var u=Pt.rnd(Math.max(ar[0],.03),Math.min(ar[1],.97)),v=a.slope?a.slope(u):Pt.rnd(ar[2],ar[3]),y=r[1]+v*r[3];
      if(!anywhere){var off=below?(y>H+40&&y<H*1.9):(y<-60&&y>-H*.9);if(!off)continue;}
      else{var x=r[0]+u*r[2],w=r[2]*a.S.size,hb=w*(a.body.ar||.8),TB=view.text||[],clash=false;for(var k=0;k<TB.length;k++){var q=TB[k];if(x+w*.6>q[0]-16&&x-w*.6<q[2]+16&&y>q[1]-16&&y-hb<q[3]+16){clash=true;break;}}if(clash)continue;}
      if(this.free(a,u,v)){best=[u,v];break;}}
    if(!best)return false;a.u=best[0];a.v=a.tv=best[1];a.dir=a.oneWay||(Math.random()<.5?1:-1);a.vis=1;
    if(Math.random()<.45){a.st='rest';a.t=0;a.wait=Pt.rnd(2,7);a.act=Math.random()<.5?'sniff':'rest';}return true;};
  // how many other ground animals are walking right now in its scene (calm: one at a time in the mountains and forest, two in the meadow)
  // Under a glass card? Only counts when the card leaves open painting beside it (wide screens); on phones the cards fill the width and nothing changes.
  Life.prototype.underCard=function(view,x,y){var B=view.boxes||[];for(var i=0;i<B.length;i++){var q=B[i].rect;if(q.width<view.W*.86&&x>q.left+6&&x<q.right-6&&y>q.top+6&&y<q.bottom-6)return true;}return false;};
  Life.prototype.movers=function(self){var n=0;for(var i=0;i<this.cast.length;i++){var c=this.cast[i];if(c!==self&&!c.kind&&c.area&&c.band===self.band&&c.st==='go'&&c.vis>.3)n++;}var y=self.band.y||0;return n+(y<.2?-1:y>.7?0:1);};   // mountains: up to three walk at once
  Life.prototype.spread=function(view){var self=this;this.cast.forEach(function(a){if(!a.kind&&a.area&&!a._placed){a._placed=1;self.drop(a,view,true);a.vis=1;var bk='n'+(a.band.y||0),k=self[bk]=(self[bk]||0)+1;if((a.band.y||0)<.2||k===1){a.st='go';}else{a.st='look';a.t=0;a.wait=Pt.rnd(1.2,3)+k*1.5;}}});};   // on arrival everyone is doing something: the mountain animals all walk, the others look around
  Life.prototype.occluder=function(band,clip,z,soft,mask,dayOnly){this.occ.push({band:band,clip:clip,z:z,soft:soft||.04,mask:mask,dayOnly:dayOnly});};
  Life.prototype.flyer=function(band,opt){var a={sp:'flyer',band:band,opt:opt,t:Math.random()*opt.period,sp_:{},nzo:[Math.random(),Math.random()],body:new Pt.Body(this.w,this.imgs['owl-flying'],RIGS['owl-flying'])};a.trip={dir:Math.random()<.5?1:-1,v0:Pt.rnd(.3,.42),v1:Pt.rnd(.3,.42),T:Pt.rnd(26,40),gap:Pt.rnd(3,12),wob:Pt.rnd(.6,1.6)};a.t=a.trip.T*Pt.rnd(.3,.5);this.cast.push(a);return a;};
  Life.prototype.owl=function(band,perches){var a={sp:'owl',band:band,perches:perches,pi:0,at:perches[0],st:'perch',t:0,wait:rnd(10,16),sp_:{},nzo:[Math.random(),Math.random()],
      body:new Pt.Body(this.w,this.imgs['owl-perched'],RIGS['owl-perched']),fly:new Pt.Body(this.w,this.imgs['owl-flying'],RIGS['owl-flying']),down:new Pt.Body(this.w,this.imgs['owl-downstroke'],RIGS['owl-downstroke']),flare:new Pt.Body(this.w,this.imgs['owl-flare'],RIGS['owl-flare'])};this.cast.push(a);return a;};
  

  function intersects(a,b,gap){
    return a[0]<b[2]+gap&&a[2]>b[0]-gap&&a[1]<b[3]+gap&&a[3]>b[1]-gap;
  }
  function envelope(boxes){
    return boxes.reduce(function(a,b){return a?
      [Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.max(a[3],b[3])]:b;
    },null);
  }
  function actorPriority(a){
    return a.sp==='owl'?0:a.kind==='sitter'||a.kind==='thing'?1:a.area?2:a.kind==='flock'?3:a.sp==='flyer'?4:5;
  }
  // birds plan each crossing below the hero text when it is on screen, so they never fly through the words
  function skyV(view,r,v){var h=document.querySelector('.view:not([hidden]) .hero .inner');if(h){var q=h.getBoundingClientRect();if(q.bottom>0&&q.top<view.H){var floor=(q.bottom+36-r[1])/r[3];if(v<floor)v=Math.min(.5,floor+Math.random()*.06);}}return v;}
  function shifted(box,x,y){return [box[0]+x,box[1]+y,box[2]+x,box[3]+y];}
  // Rule 1 of the ground: nobody stands on top of anybody. Every grounded body (walkers, sitters on the ground, objects) keeps its box clear of the others,
  // at any depth. A move is refused when it would make the overlap with anyone bigger than it was. Birds, butterflies and branch sitters are exempt.
  function solid(o){return o.st!=='away'&&!o.branch&&!o.aloft&&(o.area&&!o.kind||o.kind==='sitter'||o.kind==='thing');}
  Life.prototype.footprint=function(a,view,u,v){var r=view.rect(a.band),Wp=r[2],dz=clamp((v-a.depth[0])/Math.max(.01,a.depth[1]-a.depth[0]),0,1),w=Wp/(r[4]||1)*a.S.size*mx(.75,1.12,dz),hb=w*a.body.ar,gx=r[0]+u*Wp,gy=r[1]+v*r[3];return [gx-w*.55,gy-hb*1.1,gx+w*.55,gy+4];};   // the same box it is drawn in
  function lap(a,b){var x=Math.min(a[2],b[2])-Math.max(a[0],b[0]),y=Math.min(a[3],b[3])-Math.max(a[1],b[1]);return x>0&&y>0?x*y:0;}
  Life.prototype.crowds=function(a,view,u0,v0,u1,v1){if(u0===u1&&v0===v1)return false;var A=this.footprint(a,view,u0,v0),B=this.footprint(a,view,u1,v1),before=0,after=0,band=view.rect(a.band)[1];
    for(var i=0;i<this.cast.length;i++){var o=this.cast[i];if(o===a||o.band!==a.band||!o.screenBox||!solid(o))continue;var q=shifted(o.screenBox,0,band-(o.boxY??band));   // its whole drawn box
      before+=lap(A,q);after+=lap(B,q);}
    return after>before+.5;};
  // the nearest animal standing in its lane just ahead (same band, feet at about the same depth), or null
  Life.prototype.blockerAhead=function(a){var m=a.screenBox;if(!m)return null;var cx=(m[0]+m[2])/2,w=m[2]-m[0],h=m[3]-m[1],look=a.dir>0?[cx,m[1],m[2]+w*.3,m[3]]:[m[0]-w*.3,m[1],cx,m[3]],best=null,bd=1e9;
    for(var i=0;i<this.cast.length;i++){var o=this.cast[i],b=o.screenBox;if(o===a||o.band!==a.band||!b||!(o.area&&!o.kind||o.kind==='sitter'||o.kind==='thing'&&!o.aloft)||o.st==='away'||o.branch)continue;
      var ox=(b[0]+b[2])/2;if((ox-cx)*a.dir<=0)continue;
      if(Math.abs(b[3]-m[3])>Math.max(h,b[3]-b[1])*.9)continue;   // only someone well above or below its line can be passed
      if(!intersects(look,b,2))continue;var d=Math.abs(ox-cx);if(d<bd){bd=d;best=o;}}
    return best;};
  // after waiting a moment: on open ground it steps to a nearer or farther lane; on a ridge (or facing a sitter) it turns back the way it came
  // rule: no one turns round in view. Seen, it pauses where it is; it only turns while off screen
  function seen(a,view){var b=a.screenBox;if(!b)return false;var W=view&&view.W||innerWidth,H=view&&view.H||innerHeight;return b[2]>0&&b[0]<W&&b[3]>0&&b[1]<H;}
  Life.prototype.turnOrWait=function(a,at){if(a.visit){a.visit.point.taken=null;a.visit=null;}
    if(seen(a,this.view)){a.st='rest';a.t=0;a.wait=Pt.rnd(2,4);a.vel=0;a.act='stand';return;}
    a.st='turn';a.t=0;a.turnK=0;a.turnAt=at;};
  Life.prototype.giveWay=function(a,o){a.stuck=0;
    if(!a.slope&&a.area[3]-a.area[2]>.06){var up=(o.v||0)>=a.v,tv=clamp(a.v+(up?-1:1)*.07,a.area[2],a.area[3]);if(Math.abs(tv-a.v)>.03){a.tv=tv;return;}}
    var meeting=o.kind==='sitter'||o.kind==='thing'||o.st!=='go'||o.dir===-a.dir;
    if(!meeting)return;   // just following someone slower: wait behind them
    if(o.dir===-a.dir&&o.st==='go'&&actorPriority(o)===actorPriority(a)&&this.cast.indexOf(o)<this.cast.indexOf(a)&&o.stuck>0)return;   // two meeting head on: only one of them turns
    this.turnOrWait(a,a.u);};
  Life.prototype.frame=function(dt,view){this.view=view;
    var world=this.w,items=[],self=this,live=!this.frozen&&performance.now()-this.P.t<4000;
    world.textClear=view.clear.bind(view);world.actorAlpha=1;
    this.T+=dt;this.scrollKick=Math.max(0,this.scrollKick-dt*.8);
    var kick=this.frozen?0:this.scrollKick;
    if(view.H&&view.text.length)this.spread(view);
    var cast=this.cast.slice().sort((a,b)=>actorPriority(a)-actorPriority(b));
    var resolved=[],reservations=[];
    this.pageMoment(dt,view,true);
    if(this.pageBox)reservations.push({box:this.pageBox,body:this.pageBox});
    cast.forEach(function(a){
      if(self.pageVisit&&a===self.pageVisit.actor)return;
      var airborne=a.kind==='petal'||a.kind==='flock'||a.sp==='flyer'||a.kind==='bfly'&&a.st==='fly'||a.sp==='owl'&&a.st!=='perch';
      if(self.frozen&&airborne)return;
      var planned=a.screenBox;
      if(planned&&a.area){
        var rect=view.rect(a.band);
        planned=shifted(planned,(a.dir||1)*(a.vel||0)*rect[2]*.65,rect[1]-(a.boxY??rect[1]));
      }
      var cx0=a.screenBox?(a.screenBox[0]+a.screenBox[2])/2:0,yieldNow=!!(planned&&reservations.some(r=>intersects(planned,r.box,10)&&(!a.area||((r.box[0]+r.box[2])/2-cx0)*(a.dir||1)>0)));   // only someone ahead makes it wait, never someone behind
      var blocker=a.area&&!a.kind&&a.st!=='away'&&a.st!=='turn'?self.blockerAhead(a):null;   // ground animals never walk through each other
      if(blocker)yieldNow=true;
      a.yieldT=yieldNow?.8:Math.max(0,(a.yieldT||0)-dt);a.yielding=a.yieldT>0;
      a.stuck=blocker?(a.stuck||0)+dt:0;
      if(blocker&&!self.frozen&&a.st==='go'&&a.stuck>1.6)self.giveWay(a,blocker);
      var item={a:a,commands:[],boxes:[],alpha:1};
      world.capture=item;
      if(a.kind==='thing')a.step(a,dt,view);   // painted objects (the rover, the droid...) from nature.js
      else if(a.kind==='sitter')self.doSitter(a,dt,view,live);
      else if(a.kind==='flock')self.doFlock(a,dt,view);
      else if(a.kind==='bfly')self.doBfly(a,dt,view,live);
      else if(a.kind==='petal')self.doPetal(a,dt,view);
      else if(a.sp==='flyer')self.doFlyer(a,dt,view);
      else if(a.sp==='owl')self.doOwl(a,dt,view,live,kick);
      else self.doWalker(a,dt,view,live,kick);
      world.capture=null;
      item.z=a.band.y*10+(a.kind==='flock'||a.sp==='flyer'?0:a.kind==='bfly'?a.v+.02:a.kind==='petal'?a.depthNow:a.sp==='owl'?.5:a.v);
      item.box=envelope(item.boxes.filter(q=>view.clear(...q)));
      var previous=a.screenBox,bandY=view.rect(a.band)[1],oldBandY=a.boxY??bandY;
      a.screenBox=item.box;a.boxY=bandY;
      if(item.box&&item.box[2]>0&&item.box[0]<view.W&&item.box[3]>0&&item.box[1]<view.H){
        var box=item.box, dx=previous?clamp((box[0]-previous[0])*9,-45,45):0;
        var dy=previous?clamp((box[1]-previous[1]-(bandY-oldBandY))*9,-36,36):0;
        var sweep=envelope([box,shifted(box,dx,dy)]);
        var blocked=reservations.some(r=>intersects(sweep,r.box,12));
        var overlap=resolved.some(r=>intersects(box,r,5));
        var grounded=a.area||a.kind==='sitter'||a.kind==='thing'||a.sp==='owl'&&a.st==='perch';
        a.spacingAlpha=dmp(a.spacingAlpha??1,blocked&&!grounded?0:1,4,dt);a.ovA=dmp(a.ovA??1,overlap&&!grounded?0:1,4,dt);
        item.alpha=a.ovA*a.spacingAlpha;   // ground animals stay solid: they stop and give way instead of fading
        if(!overlap&&item.alpha>.04){reservations.push({box:sweep,body:box,actor:a});resolved.push(box);}
      }
      if(a.sp==='owl'&&a.landing)reservations.push({box:a.landing});
      items.push(item);
    });
    this.reserved=reservations;
    this.occ.forEach(function(o){items.push({z:o.band.y*10+o.z,o:o});});
    items.sort((a,b)=>a.z-b.z);
    items.forEach(function(item){
      if(item.o){
        var o=item.o,r=view.rect(o.band);
        if(r[1]<=view.H&&r[1]+r[3]>=0&&(!o.dayOnly||world.night<=.5))world.band(o.band,r,o.clip,o.soft,o.mask);
      }else if(item.alpha>.015){
        world.actorAlpha=item.alpha;item.commands.forEach(draw=>draw());
      }
    });
    world.actorAlpha=1;
    this.pageMoment(0,view,false);
  };

  // Page visitors: when a panel comes into view, one of three animals pays it a short visit, taking turns.
  // hedgehog: walks along the top edge and hops off the corner. pom: peeks out from the side, watches the cursor, turns and goes.
  // bunny: hops along the top edge, stops to look, turns and hops away.
  Life.prototype.pageMoment=function(dt,view,prepare){
    var list=this.pageActors||(this.pageActors=[this.pageWalker].filter(Boolean)),self=this;
    if(prepare)this.pageBox=null;
    if(!list.length)return;
    var m=this.pageVisit;
    if(prepare&&!this.frozen&&!m){
      this.seenPanels=this.seenPanels||new WeakSet();
      var fresh=view.boxes.find(function(b){return !self.seenPanels.has(b.el)&&b.rect.top>110&&b.rect.top<view.H*.7;});
      if(fresh){this.seenPanels.add(fresh.el);this.nextPageVisit=Math.min(this.nextPageVisit||5,Math.max(this.T+.9,this.lastVisitEnd+3||0));}
    }
    if(prepare&&!this.frozen&&!m&&(view.frontMoments||0)<2&&this.T>=(this.nextPageVisit||5)){
      this.pvI=(this.pvI||0)%list.length;var actor=list[this.pvI],r0=view.rect(actor.band);
      var mode=actor.sp==='pom'?'peek':actor.sp==='bunny'?'hop':'walk';
      var w0=Math.min(59,r0[2]*.041)*(mode==='walk'?1:1.3),h0=w0*actor.body.ar;
      var panel=view.boxes.find(function(box){
        var q=box.rect;
        if(!(q.width>185&&q.top>110&&q.top<view.H-95&&q.right<view.W-7))return false;
        return mode==='peek'?q.right<view.W-w0*1.2&&view.clear(q.right-w0*.2,q.top+20,q.right+w0*1.1,q.top+Math.min(q.height*.5,72)+10)
          :view.clear(q.right-w0*(mode==='hop'?3.6:1.9),q.top-h0-4,q.right+w0*.6,q.top+5);
      });
      if(panel){m=this.pageVisit={el:panel.el,t:0,mode:mode,actor:actor};this.pvI++;}
      else this.nextPageVisit=this.T+2;
    }
    if(!m)return;
    var actor=m.actor,r=view.rect(actor.band),w=Math.min(59,r[2]*.041)*(m.mode==='walk'?1:1.3),h=w*actor.body.ar;
    var box=view.boxes.find(function(entry){return entry.el===m.el;});
    if(prepare&&!this.frozen)m.t+=dt;
    if(!box||m.t>=5.9){if(!this.frozen){this.pageVisit=null;this.lastVisitEnd=this.T;this.nextPageVisit=this.T+7;}return;}
    var q=box.rect,t=m.t,x=q.right-w*1.55,y=q.top+1,pitch=0,opacity=1,walk=0,face=1,sy=1,head=0;
    var P=this.P,near=!this.frozen&&performance.now()-P.t<4000;
    if(m.mode==='peek'){
      y=q.top+Math.min(q.height*.5,72)+h*.5;
      if(!this.frozen&&((near&&Math.hypot(P.x-q.right,P.y-y)<150)||t>3.8))m.duck=m.duck==null?t:m.duck;
      var turn=m.duck==null?0:sstep(0,.35,t-m.duck),retreat=m.duck==null?0:sstep(.3,.75,t-m.duck);
      x=q.right+w*mx(-.4,.45,sstep(0,.7,t))-w*.9*retreat;
      face=1;
      opacity=sstep(0,.5,t)*(1-retreat);
      head=near&&m.duck==null?clamp((P.y-(y-h*.7))/12,-14,14):S(t*2)*5;
      sy=1+.015*S(t*3);
    }else if(m.mode==='hop'){
      var hops=[[.5,1.1],[1.4,2.0],[2.3,2.9]],moved=0,lift=0;
      hops.forEach(function(hp){var k=clamp((t-hp[0])/(hp[1]-hp[0]),0,1);moved+=sstep(.1,.9,k);if(k>0&&k<1){lift=S(Math.PI*k);sy=1-.06*S(Math.PI*clamp(k/.25,0,1))+.04*lift;pitch=-8*S(Math.PI*k);}});
      var back=sstep(4.5,5.4,t),tn=sstep(4.15,4.5,t);
      x=q.right-w*.55-moved*w*.85-back*w*1.4;
      face=-1;   // keeps facing along the edge, no turning round in view
      y=q.top+1-lift*h*.32+back*38-S(back*Math.PI)*h*.3;
      head=t>2.9&&t<4.15&&near?clamp((P.y-(y-h*.8))/14,-12,12):0;
      opacity=sstep(0,.4,t)*(1-sstep(5.1,5.6,t));
    }else{
      var along=sstep(0,1.85,t), hop=sstep(4,4.72,t);
      x=mx(q.right-w*1.55,q.right-w*.43,along)+hop*w*.95;
      y=q.top+1+34*hop-13*S(hop*Math.PI);
      walk=S(along*TAU*3)*(1-sstep(1.65,1.85,t));
      pitch=7*(sstep(1.9,2.25,t)-sstep(2.7,3,t))-6*S(hop*Math.PI);
      sy=1-.04*(sstep(3,3.25,t)-sstep(3.8,4,t));head=pitch*.65;
      opacity=sstep(0,.45,t)*(1-sstep(4.55,5.15,t));
    }
    // shy: if the cursor comes close, it shrinks back, slips away and fades (the pom already ducks on its own)
    if(m.mode!=='peek'){if(m.flee==null&&!this.frozen&&near&&Math.hypot(P.x-x,P.y-(y-h*.5))<150)m.flee=t;
      if(m.flee!=null){var fk=sstep(0,.55,t-m.flee);x+=fk*w*.6;y+=fk*10;sy*=1-.08*S(Math.PI*clamp((t-m.flee)/.25,0,1));opacity*=1-fk;if(fk>=1&&t<5.5)m.t=5.6;}}
    var bounds=m.mode==='peek'?[x-w*.56,y-h*1.05,x+w*.56,y+3]:[x-w*.56,y-h*1.13,x+w*.56,y+3];
    if(opacity<.01||(m.mode!=='peek'&&!view.clear(...bounds)))return;
    if(prepare){this.pageBox=bounds;return;}
    var o={x:x,y:y,w:w,face:face,pitch:pitch,sx:1,sy:sy,bg:actor.band,rect:r,feet:1,grass:0,nzo:actor.nzo,haze:.02,alpha:opacity,jig:[0,0]};
    actor.body.pose=m.mode==='walk'?{head:{rot:head},legB:{rot:walk*11},legF:{rot:-walk*11}}:{head:{rot:head}};
    if(m.mode!=='peek')view.world.shadow(x,y,w*.63,w*.075,.2*opacity);
    actor.body.draw(o);
  };

  var STRIDE={walk:.34,trot:.42,hop:.75,shuffle:.28,waddle:.12};   // kept short: neighbouring legs share one painting, so wide swings would smear the fur between them
  // one leg: phase offset, stance fraction, stride (image widths), leg length (image widths). Returns its turn and lift.
  function leg(ph,off,stance,S_,L,clear){var p=((ph-off)%1+1)%1,f=stance,x,dy=0;
    if(p<f){x=S_*f*(.5-p/f);}else{var q=(p-f)/(1-f);x=S_*f*(-.5+sstep(0,1,q));dy=-clear*Math.pow(S(Math.PI*q),2);}
    return {rot:-Math.atan2(x,L)*57.3,dy:dy};}
  // two-bone leg: from the root transform, find where the planned paw point is in the unbent painting, then bend hip and knee to reach it.
  // Front legs fold with the joint forward (wrist), hind legs with the joint back (hock).
  function solveLegs(plan,pose,o,body){var ar=body.ar,rig=body.rig,gu=rig.ground[0],gv=rig.ground[1]*ar,cp=C((o.pitch||0)*.01745),sp=S((o.pitch||0)*.01745),sx=o.sx||1,sy=o.sy||1,lift=(o.lift||0)/o.w;
    plan.forEach(function(P_){var nm=P_[0],L=P_[1],X=L.paw[0]+P_[2]-gu,Y=P_[3]+lift;
      var rx=X*cp+(Y+ar*.4)*sp,ry=-X*sp+(Y+ar*.4)*cp,tx=rx/sx+gu,ty=(ry-ar*.4)/sy+gv;
      var hx=L.hip[0],hy=L.hip[1]*ar,kx=L.knee[0],ky=L.knee[1]*ar,fx=L.paw[0],fy=L.paw[1]*ar,L1=Math.hypot(kx-hx,ky-hy),L2=Math.hypot(fx-kx,fy-ky);
      var dx=tx-hx,dy=ty-hy,d=clamp(Math.hypot(dx,dy),Math.abs(L1-L2)+1e-4,L1+L2-1e-4),a0=Math.atan2(dy,dx);tx=hx+d*C(a0);ty=hy+d*S(a0);var A=Math.acos(clamp((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1)),s=L.front?-1:1;
      var ka=a0+s*A,Kx=hx+L1*C(ka),Ky=hy+L1*S(ka),up=(ka-Math.atan2(ky-hy,kx-hx))*57.3,lo=(Math.atan2(ty-Ky,tx-Kx)-Math.atan2(fy-ky,fx-kx))*57.3-up;
      pose[nm]={rot:up};pose[nm+'_l']={rot:lo};});}
  var GAIT={walk:{off:{legBN:0,legFN:.25,legBF:.5,legFF:.75},stance:.62},couplet:{off:{legBN:0,legFN:.15,legBF:.5,legFF:.65},stance:.65},
    trot:{off:{legFN:0,legBF:0,legFF:.5,legBN:.5},stance:.55},shuffle:{off:{legB:0,legF:.5},stance:.6}};   // ground covered per step cycle, in body lengths: feet never slide
  Life.prototype.doSitter=function(a,dt,view,live){var P=this.P,T=this.T,B=a.band,r=view.rect(B),Wp=r[2],body=a.body;a.t+=dt;
    if(a.hop==null){a.hop=-1;a.next=Pt.rnd(6,14);}
    var gx=r[0]+a.u*Wp,gy=r[1]+a.v*r[3];if(gy<-200||gy>view.H+250)return;var w=Wp/(r[4]||1)*a.S.size,hb=w*body.ar,dx=P.x-gx,dy=P.y-(gy-hb*.6),d=Math.hypot(dx,dy);
    var o={x:gx,y:gy,w:w,face:a.dir,lift:0,sy:1+.014*S(T*1.9+a.nzo[0]*5),sx:1,pitch:0};
    if(a.sp==='snowhare'||a.sp==='bunny2'){a.next-=dt;if(a.hop<0&&a.next<0){a.hop=0;a.hu0=a.u;a.hu1=clamp(a.u+a.dir*Pt.rnd(.015,.03),a.lim[0],a.lim[1]);if(a.hu1===a.u)a.dir=-a.dir;}
      if(a.hop>=0){a.hop+=dt/.5;var k=a.hop;a.u=mx(a.hu0,a.hu1,sstep(.15,.85,k));if(a.slope)a.v=a.slope(a.u);o.lift=hb*.18*S(Math.PI*clamp((k-.15)/.6,0,1));o.sx=1+.12*S(Math.PI*clamp((k-.15)/.6,0,1));o.sy=1-.08*S(Math.PI*clamp(k/.2,0,1))-.06*S(Math.PI*clamp((k-.75)/.25,0,1));
        if(k>=1){a.hop=-1;a.next=Pt.rnd(5,12);}}}
    var look=live&&d<520?clamp(-Math.atan2(dy,Math.abs(dx))*57.3*.4,-14,10):S(T*.35+a.nzo[1]*5)*7,shy=live&&d<w*.8+110;
    var hd=spring(a,'h',look+(shy?8:0),25,7,dt),ea=spring(a,'e',(shy?-14:0)+S(T*.7+a.nzo[0])*4,30,5,dt);body.pose={head:{rot:hd},ears:{rot:ea}};
    a.box=[gx-w*.5,gy-hb,gx+w*.5,gy];var TB=view.text||[],box=[gx-w*.55,gy-hb,gx+w*.55,gy],ins=false;for(var i=0;i<TB.length;i++){var q=TB[i];if(box[0]<q[2]&&box[2]>q[0]&&box[1]<q[3]&&box[3]>q[1]){ins=true;break;}}a.vis=dmp(a.vis==null?1:a.vis,ins?.45:1,3,dt);
    if(a.vis>.02&&!a.branch)view.world.shadow(gx,gy,w*.8,w*.12,.28*a.vis*(1-clamp(o.lift/hb,0,1)));
    if(a.sp==='otter'){body.pose.tail={rot:S(T*.9+a.nzo[0]*4)*6};body.pose.tailtip={rot:S(T*.9-1+a.nzo[0]*4)*9};}
    if(a.S.cute){body.pose=body.pose||{};var hq=body.pose.head=Object.assign({},body.pose.head||{});hq.sc=a.S.cute;}o.bg=B;o.rect=r;o.feet=a.branch?1:hb*.08;o.nzo=a.nzo;o.alpha=a.vis;o.grass=a.branch?0:.4;o.haze=B.haze||0;o.jig=[0,0];body.draw(o);};
  Life.prototype.sitter=function(sp,band,u,v,opt){opt=opt||{};var a={sp:sp,S:SPEC[sp],band:band,u:u,v:v,dir:opt.dir||1,slope:opt.slope||null,lim:opt.lim||[u-.05,u+.05],branch:!!opt.branch,t:0,sp_:{},nzo:[Math.random(),Math.random()],kind:'sitter'};
    a.body=new Pt.Body(this.w,this.imgs[sp],RIGS[sp]);this.cast.push(a);return a;};
  // a small flock of shima enaga: bounding flight (a burst of wingbeats, then wings folded), blending the two wing paintings exactly
  Life.prototype.flock=function(band,n){var self=this,f={kind:'flock',band:band,birds:[],t:0,trip:null,sp_:{},nzo:[0,0]};for(var i=0;i<n;i++)f.birds.push({up:new Pt.Body(this.w,this.imgs['enaga-up'],RIGS['enaga-up']),dn:new Pt.Body(this.w,this.imgs['enaga-down'],RIGS['enaga-down']),ox:-i*Pt.rnd(.03,.05),oy:Pt.rnd(-.04,.04),ph:Math.random(),vis:1,nzo:[Math.random(),Math.random()]});f.trip={dir:Math.random()<.5?1:-1,v0:Pt.rnd(.3,.42),v1:Pt.rnd(.3,.42),T:Pt.rnd(24,34),gap:Pt.rnd(3,10)};f.t=f.trip.T*Pt.rnd(.3,.5);this.cast.push(f);return f;};
  function blendPoses(world,poses,opacity){
    var visible=poses.filter(function(p){return p.o.alpha>.002;});
    if(!visible.length)return;
    if(visible.length===1){visible[0].body.draw({...visible[0].o,alpha:opacity});return;}
    var r=envelope(visible.map(p=>p.body.bounds(p.o)));
    var total=visible.reduce((sum,p)=>sum+p.o.alpha,0);
    world.mixBegin(r[0],r[1],r[2]-r[0],r[3]-r[1]);
    visible.forEach(p=>p.body.draw({...p.o,alpha:p.o.alpha/total}));
    world.mixEnd(opacity);
  }
  function landmarkSize(body,marks){
    return Math.hypot(marks.eye[0]-marks.chest[0],(marks.eye[1]-marks.chest[1])*body.ar);
  }
  Life.prototype.doFlock=function(f,dt,view){
    var r=view.rect(f.band),Wp=r[2],self=this;f.t+=dt;
    if(f.t>f.trip.T){
      if(f.t<f.trip.T+f.trip.gap)return;
      f.trip={dir:Math.random()<.5?1:-1,v0:skyV(view,r,Pt.rnd(.1,.36)),v1:skyV(view,r,Pt.rnd(.1,.36)),T:Pt.rnd(24,34),gap:Pt.rnd(3,10)};
      f.t=0;
    }
    if(!f.trip.sky){f.trip.sky=1;f.trip.v0=skyV(view,r,f.trip.v0);f.trip.v1=skyV(view,r,f.trip.v1);}
    var tr=f.trip,k=f.t/tr.T;
    f.birds.forEach(function(b,i){
      if(!b.fo){
        b.fo=new Pt.Body(self.w,self.imgs['enaga-folded'],RIGS['enaga-folded']);
        b.poseWidths=[b.up,b.dn,b.fo].map(function(body,index){
          return landmarkSize(b.up,ENAGA['enaga-up'])/landmarkSize(body,ENAGA[['enaga-up','enaga-down','enaga-folded'][index]]);
        });
      }
      var span=mx(-.20,1.24,k),uu=(tr.dir>0?span:1-span)+b.ox*tr.dir;
      var v=mx(tr.v0,tr.v1,sstep(0,1,k))+b.oy;
      var phase=(f.t*.42+b.ph+i*.31)%1, flap=sstep(0,.12,phase)*(1-sstep(.3,.44,phase));   // flap-and-glide: a short burst of wingbeats, then a long glide with wings tucked
      var beat=sstep(.15,.85,.5+.5*S((f.t+b.ph)*TAU*3.2));   // slower beats, eased at each end
      var x=r[0]+uu*Wp,y=r[1]+v*r[3]-S(phase*TAU)*Wp*.004,bw=Wp*.026;
      if(x<-bw*2||x>view.W+bw*2||y<-100||y>view.H+100)return;
      b.vis=dmp(b.vis==null?1:b.vis,view.clear(x-bw,y-bw,x+bw,y+bw)?1:.3,5,dt);
      var base={x:x,y:y,face:tr.dir,bg:f.band,rect:r,feet:1,grass:0,nzo:b.nzo,haze:.08,jig:[0,0],pitch:-S(phase*TAU)*4,anchorPitch:true};
      var weights=[flap*(1-beat),flap*beat,1-flap];
      blendPoses(self.w,[b.up,b.dn,b.fo].map((body,i)=>({body:body,o:{...base,w:bw*b.poseWidths[i],alpha:weights[i]}})),b.vis);
    });
  };
  // painted butterflies: rest on a flower with wings closed (slowly opening and closing), then flutter to another flower nearby
  Life.prototype.butterflies=function(band,spots,n){for(var i=0;i<n;i++){var s=spots[i%spots.length];this.cast.push({kind:'bfly',band:band,spots:spots,u:s[0],v:s[1],at:s,st:'rest',t:0,wait:Pt.rnd(2,8),dir:Math.random()<.5?1:-1,sp_:{},vis:1,nzo:[Math.random(),Math.random()],
      op:new Pt.Body(this.w,this.imgs['butterfly-open'],RIGS['butterfly-open']),cl:new Pt.Body(this.w,this.imgs['butterfly-closed'],RIGS['butterfly-closed'])});}};
  Life.prototype.doBfly=function(b,dt,view,live){
    var P=this.P,r=view.rect(b.band),Wp=r[2],w=Wp*.02,self=this;b.t+=dt;
    var x=r[0]+b.u*Wp,y=r[1]+b.v*r[3];
    if(y<-70||y>view.H+70)return;
    b.cool=(b.cool||0)-dt;
    var near=live&&P.v>500&&Math.hypot(P.x-x,P.y-y)<70&&b.cool<=0;
    if(!this.frozen&&b.st==='rest'&&(b.t>b.wait||near)){
      var choices=b.spots.filter(function(spot){
        return spot!==b.at&&Math.abs(spot[0]-b.u)<.26&&!self.cast.some(other=>other!==b&&other.band===b.band&&other.kind==='bfly'&&(other.at===spot||other.to===spot));
      });
      if(choices.length){
        b.from=[b.u,b.v];b.to=choices[Math.floor(Math.random()*choices.length)];
        b.st='fly';b.t=0;b.dur=Pt.rnd(2.5,4.5);b.dir=b.to[0]>b.u?1:-1;
      }else{b.wait=Pt.rnd(2,4);b.t=0;}
      if(near)b.cool=8;
    }
    var closed=1,flap=0,shadowY=y;
    if(b.st==='fly'){
      var k=clamp(b.t/b.dur,0,1),t=sstep(0,1,k),arc=Math.pow(S(Math.PI*k),2);
      b.u=mx(b.from[0],b.to[0],t)+S(b.t*2.3+b.nzo[0]*5)*.01*arc;
      var surface=mx(b.from[1],b.to[1],t);
      b.v=surface-.06*arc+S(b.t*3.1)*.008*arc;
      x=r[0]+b.u*Wp;y=r[1]+b.v*r[3];shadowY=r[1]+surface*r[3];
      closed=sstep(.82,1,k);flap=Math.abs(S(b.t*TAU*4.5));
      if(k>=1){b.st='rest';b.at=b.to;b.to=null;b.t=0;b.wait=Pt.rnd(4,10);}
    }
    if(!view.clear(x-w,y-w,x+w,y+w))return;
    if(b.st==='fly')view.world.shadow(x,shadowY,w*.48,w*.11,.14);
    var base={x:x,y:y,face:b.dir,bg:b.band,rect:r,feet:1,grass:0,nzo:b.nzo,haze:0,jig:[0,0],anchorPitch:true};
    blendPoses(this.w,[
      {body:b.op,o:{...base,w:w,sx:.23+.77*flap,pitch:8*b.dir*(1-closed),alpha:1-closed}},
      {body:b.cl,o:{...base,w:w*.7,alpha:closed}}
    ],1);
  };
  Life.prototype.petals=function(band,crowns,ground,n){for(var i=0;i<n;i++){var p={kind:'petal',band:band,crowns:crowns,ground:ground,sp_:{},nzo:[0,0]};this.respawn(p,true);this.cast.push(p);}};
  Life.prototype.respawn=function(p,first){var c=p.crowns[Math.floor(Math.random()*p.crowns.length)];var angle=rnd(0,TAU), radius=Math.sqrt(Math.random())*c[2];
    p.u=c[0]+C(angle)*radius;p.v=c[1]+S(angle)*radius*.53;p.crownV=p.v;p.depthNow=p.v;p.gv=Pt.rnd(p.ground[0],p.ground[1]);p.st='fall';p.t=first?Pt.rnd(0,6):0;p.wait=first?Pt.rnd(0,8):Pt.rnd(0,3);
    p.leaf=Math.random()<.25;p.c=p.leaf?[.62,.76,.55]:[[.97,.78,.84],[.95,.7,.8],[.99,.88,.91]][Math.floor(Math.random()*3)];p.sz=Pt.rnd(.0032,.005);p.ph=Math.random()*TAU;p.f=Pt.rnd(1.5,3);};
  Life.prototype.doPetal=function(p,dt,view){var r=view.rect(p.band),Wp=r[2];p.t+=dt;if(p.t<p.wait)return;var k=p.t-p.wait,wind=.6+.4*S(this.T*.37);
    if(p.st==='fall'){p.v+=dt*.022;p.u+=dt*(.006*wind+S(k*1.3+p.ph)*.004);if(p.v>=p.gv){p.v=p.gv;p.st='lie';p.t=0;p.wait=0;p.life=Pt.rnd(2.5,4);}}
    else if(p.t>p.life){this.respawn(p,false);return;}if(this.w.night>.9)return;
    var x=r[0]+p.u*Wp,y=r[1]+p.v*r[3];if(y<-20||y>view.H+20||p.u<-.05||p.u>1.05)return;
    var TB=view.text||[];for(var i=0;i<TB.length;i++){var q=TB[i];if(x>q[0]-8&&x<q[2]+8&&y>q[1]-8&&y<q[3]+8)return;}
    p.depthNow=p.v;var depth=.7+.6*clamp((p.v-.4)/.5,0,1),s=Wp*p.sz*depth,flip=p.st==='fall'?.3+.7*Math.abs(C(k*p.f+p.ph)):.5,a=p.st==='fall'?.85:.85*(1-clamp(p.t/p.life,0,1));
    view.world.dab(x,y,s*(p.leaf?1.6:1.2),s*flip,a*(1-this.w.night),p.c);};
  Life.prototype.doWalker=function(a,dt,view,live,kick){var P=this.P,T=this.T,B=a.band,r=view.rect(B),Wp=r[2],ar=a.area;a.t+=dt;
    if(a.st==='away'&&!this.frozen&&a.t>a.wait&&this.movers(a)>=2)a.wait=a.t+Pt.rnd(2,5);
    if(a.st==='away'){if(!this.frozen&&a.t>a.wait){a.st='go';a.t=0;a.dir=a.oneWay||a.dir||1;a.vel=0;a.sp_={};a.hopping=false;a.vis=1;a.cool=0;a.visit=null;a.mayLeave=null;a.bout=Pt.rnd(3,7);
      var through=ar[0]<=.03&&ar[1]>=.97;   // a path that runs edge to edge: back in at the far edge, same heading
      if(through||!this.drop(a,view,false)){var hidL=ar[0]<=.03,hidR=ar[1]>=.97;if(a.dir>0&&!hidL&&hidR)a.dir=-1;else if(a.dir<0&&!hidR&&hidL)a.dir=1;a.vis=1;a.u=a.dir>0?ar[0]-.06:ar[1]+.06;a.v=a.tv=a.slope?a.slope(a.u):Pt.rnd(ar[2],ar[3]);}}else return;}
    var u00=a.u,v00=a.v;   // where it stood at the start of this frame
    var v=a.v,u=a.u;if(a.slope)v=a.slope(u);a.mist=a.slope?sstep(.67,.76,v):0;
    var gx=r[0]+u*Wp,gy=r[1]+v*r[3];var dz=clamp((v-a.depth[0])/Math.max(.01,a.depth[1]-a.depth[0]),0,1),w=Wp/(r[4]||1)*a.S.size*mx(.75,1.12,dz),body=a.body,hb=w*body.ar;
    var hid=a.st!=='away'&&this.underCard(view,gx,gy-hb*.5),hx=gx+a.dir*w*.35,hy=gy-hb*.6,dx=P.x-hx,dy=P.y-hy,d=Math.hypot(dx,dy),ahead=dx*a.dir>0,near=w*.8+120,far=Math.max(420,view.W*.38),onscreen=gy>-200&&gy<view.H+250;
    // ---- decide, gently
    if(!this.frozen&&(a.st==='go'||a.st==='rest'||a.st==='look')){
      if(live&&d<near&&!(a.cool>0)){a.st=ahead?'shy':'go';if(!ahead)a.hurry=1.25;a.t=0;a.cool=5;}
      else if(a.st==='go'&&a.pois&&!a.visit&&!a.skipPoi){
        var self_=this,ahead=a.pois.filter(q=>(q.u-a.u)*a.dir>.035&&(q.u-a.u)*a.dir<.45&&q!==a.lastDest&&!q.taken&&!self_.underCard(view,r[0]+q.u*Wp,r[1]+(a.slope?a.slope(q.u):q.v)*r[3]-hb*.5));   // never picks a resting spot hidden behind a card
        if(ahead.length){
          var destination=ahead.reduce((p,q)=>Math.abs(p.u-a.u)<Math.abs(q.u-a.u)?p:q);
          a.visit={stage:'approach',point:destination};destination.taken=a;
          a.tv=clamp(destination.v,ar[2],ar[3]);
        }else a.skipPoi=true;
      }
      else if(a.st==='go'&&!a.visit&&a.t>a.bout&&!hid){a.st='rest';a.t=0;a.wait=Pt.rnd(5,11);}
      else if(a.st==='go'&&!hid&&live&&ahead&&d<far&&Math.random()<dt*.12){a.st='look';a.t=0;a.wait=Pt.rnd(2,3.5);}
      else if(a.st==='go'&&!hid&&kick>.5&&Math.random()<dt*2){a.st='look';a.t=0;a.wait=Pt.rnd(1,1.8);a.up=true;}
      else if((a.st==='rest'||a.st==='look')&&hid&&!a.visit&&a.wait>a.t+1.5){a.wait=a.t+1.5;}   // scrolled behind a card while resting: moves on soon
      else if((a.st==='rest'||a.st==='look')&&a.t>a.wait&&this.movers(a)>=2&&!hid){a.wait=a.t+Pt.rnd(2,4);}
      else if((a.st==='rest'||a.st==='look')&&a.t>a.wait){a.st='go';a.t=0;a.up=false;a.bout=Pt.rnd(3,8);a.tv=Pt.rnd(ar[2],ar[3]);a.skipPoi=false;}}
    if(!this.frozen&&a.st==='shy'&&(!live||d>near*1.5)&&a.t>1.2){if(this.movers(a)>=2){a.st='rest';a.t=0;a.wait=Pt.rnd(2,4);}else{a.st='go';a.t=0;a.bout=Pt.rnd(2,5);}}
    if(a.st!=='shy')a.cool=(a.cool||0)-dt;
    a.hurry=dmp(a.hurry||1,1,.6,dt);
    var visit=a.visit,moving=a.st==='go',tgt=moving&&!a.yielding?a.S.speed*a.hurry*.8*(hid?1.6:1):0;   // a little quicker while behind a card
    if(visit){
      if(!this.frozen&&visit.stage==='approach'&&this.underCard(view,r[0]+visit.point.u*Wp,r[1]+(a.slope?a.slope(visit.point.u):visit.point.v)*r[3]-hb*.5)){visit.point.taken=null;a.lastDest=visit.point;a.visit=visit=null;}   // its spot scrolled behind a card: it gives that spot up
    }
    if(visit){
      var distance=(visit.point.u-a.u)*a.dir;
      if(!this.frozen&&visit.stage==='approach'&&distance<Math.max(.025,a.S.speed))visit.stage='brake';
      if(visit.stage==='brake')tgt=Math.min(tgt,Math.max(0,distance)*3);
      if(!this.frozen&&visit.stage==='brake'&&(distance<=.004||distance<=.018&&a.S.gait==='hop'&&!a.hopping)){
        visit.stage='plant';visit.t=0;a.st='rest';a.t=0;a.wait=Infinity;tgt=0;
      }
      if(visit.stage==='plant'||visit.stage==='act'||visit.stage==='depart'){
        visit.t+=dt;tgt=0;
        if(visit.stage==='plant'&&visit.t>.32&&!a.hopping){visit.stage='act';visit.t=0;a.act=visit.point.act||'sniff';visit.wait=rnd(2.5,5);}
        if(!this.frozen&&visit.stage==='act'&&hid&&visit.wait>visit.t+1.5)visit.wait=visit.t+1.5;
        if(visit.stage==='act'&&visit.t>visit.wait){visit.stage='depart';visit.t=0;}
        if(visit.stage==='depart'&&visit.t>.28){
          visit.point.taken=null;a.lastDest=visit.point;a.visit=null;if(this.movers(a)>=2){a.st='rest';a.t=0;a.wait=rnd(3,6);a.act='rest';}else{a.st='go';a.t=0;a.bout=rnd(3,8);}
        }
      }
    }
    a.vel=dmp(a.vel,tgt,tgt>a.vel?.85:1.7,dt);
    var g=a.S.gait,pace=a.vel/a.S.speed,go=pace>.05||!!a.hopping,cyc=clamp(pace,0,1);
    var pu=u00,pv=v00;   // where it stood at the start of the frame, in case any of this frame's moves is not allowed
    // ---- move: the step cycle follows the distance covered
    var step=visit&&visit.stage==='brake'?Math.min(a.vel*dt,Math.max(0,(visit.point.u-a.u)*a.dir)):a.vel*dt;
    if(g==='hop'){var hopLen=STRIDE.hop*a.S.size*mx(.75,1.12,dz);
      if(dt&&!a.hopping&&a.st==='go'&&!a.yielding){a.chain=a.lastEnd!=null&&a.t-a.lastEnd<.05;a.hopping=true;a.hk=0;a.hops=(a.hops||0)+1;}
      if(dt&&a.hopping){var k0=a.hk;a.hk=Math.min(1,a.hk+dt/.62);a.u+=a.dir*hopLen*(sstep(.18,.9,a.hk)-sstep(.18,.9,k0));
        a.next_=a.st==='go'&&!a.yielding&&a.hops<4;if(a.hk>=1){a.hopping=false;a.lastEnd=a.t;if(a.st==='go'&&a.hops>Pt.rnd(2,5)){a.st='rest';a.t=0;a.wait=Pt.rnd(2,5);a.hops=0;a.lastEnd=null;}
          else if(a.st==='go'&&!a.yielding){a.hopping=true;a.hk=0;a.chain=true;a.hops++;}}}   // chain straight into the next hop from the crouch
      if(dt)a.vel=a.hopping?a.S.speed:0;}
    else{a.ph+=step*(r[4]||1)/(STRIDE[g]*(a.S.stride||1)*a.S.size*mx(.75,1.12,dz));a.u+=a.dir*step;}   /* same stride the feet are planted with, so they never drift behind */
    a.v=dmp(a.v,a.tv,a.hurry<.9?.6:.18,dt);
    if(dt&&this.crowds(a,view,u,a.slope?a.slope(u):v,a.u,a.slope?a.slope(a.u):a.v)){a.u=pu;a.v=pv;a.vel=0;if(a.hopping){a.hopping=false;a.hk=0;}a.yieldT=.8;a.yielding=true;a.hardStuck=(a.hardStuck||0)+dt;if(a.hardStuck>2.5&&a.st==='go'){a.hardStuck=0;this.turnOrWait(a,a.u);}}else if(dt)a.hardStuck=0;   // rule: a step may never push it further into another animal or object; boxed in for a while, it turns back
    if(dt&&a.mayLeave==null)a.mayLeave=true;   // never turn round in view: leave by the edge or the mist
    var endU=a.dir>0?ar[1]:ar[0],hiddenEnd=a.mayLeave&&(a.dir>0?ar[1]>=.97:ar[0]<=.03);   // only the painting's own edges hide a leaving animal
    if(dt&&!hiddenEnd&&!a.leaving&&a.st!=='turn'&&(a.u-endU)*a.dir>0){a.u=endU;this.turnOrWait(a,endU);}   // an end in plain view: it stops and turns back, it never fades out
    if(a.leaving&&dt){a.leaving+=dt;a.vis=Math.max(0,1-a.leaving/1.4);if(a.vis<=0){a.leaving=0;a.st='away';a.t=0;a.wait=Pt.rnd(2,6);a.contacts=null;return;}}
    if(dt&&a.st==='turn'){a.u=dmp(a.u,a.turnAt!=null?a.turnAt:endU,2,dt);a.turnK=Math.min(1,a.t/1.3);if(a.turnK>=1){a.turnDone=a.shownTurn||a.turnDone;a.contacts=null;a.dir=-a.dir;a.mayLeave=null;a.st='rest';a.t=0;a.wait=Pt.rnd(1,3);a.turnK=0;a.skipPoi=false;a.turnAt=null;}}
    if(dt&&((a.dir>0&&a.u>ar[1]+.07)||(a.dir<0&&a.u<ar[0]-.07))){if(a.visit){a.visit.point.taken=null;a.visit=null;}a.contacts=null;a.st='away';a.t=0;a.wait=Pt.rnd(1,4);return;}
    u=a.u;v=a.slope?a.slope(u):a.v;gx=r[0]+u*Wp;gy=r[1]+v*r[3];
    dz=clamp((v-a.depth[0])/Math.max(.01,a.depth[1]-a.depth[0]),0,1);w=Wp/(r[4]||1)*a.S.size*mx(.75,1.12,dz);hb=w*body.ar;
    if(gy<-200||gy>view.H+250)return;
    var TB=view.text||[],hit=function(bx){for(var i=0;i<TB.length;i++){var q=TB[i];if(bx[0]<q[2]&&bx[2]>q[0]&&bx[1]<q[3]&&bx[3]>q[1])return true;}return false;};
    var hw=a.crouch?.7:.55,box=[gx-w*hw,gy-hb*1.1-(a.crouch?hb*.12:0),gx+w*hw,gy+4],ahead_=[Math.min(box[0],box[0]+a.dir*w*.9),box[1]-30,Math.max(box[2],box[2]+a.dir*w*.9),box[3]+30];
    var inside=hit(box);a.vis=dmp(a.vis==null?1:a.vis,inside?.45:1,3,dt);
    var TA=view.textAhead||TB,hitA=function(bx){for(var i=0;i<TA.length;i++){var q=TA[i];if(bx[0]<q[2]&&bx[2]>q[0]&&bx[1]<q[3]&&bx[3]>q[1])return true;}return false;};
    if(dt&&!a.visit&&!inside&&(hitA(ahead_)||hitA(box))){var best=null;for(var c=0;c<13;c++){var tv=mx(ar[2],ar[3],c/12),gy2=r[1]+tv*r[3],b2=[Math.min(box[0],ahead_[0]),gy2-hb*1.1,Math.max(box[2],ahead_[2]),gy2+4],mid=[b2[0],Math.min(b2[1],box[1]),b2[2],Math.max(b2[3],box[3])];if(!hitA(b2)&&!hitA(mid)&&(best==null||Math.abs(tv-a.v)<Math.abs(best-a.v)))best=tv;}
      if(best!=null){a.tv=best;a.hurry=Math.min(a.hurry||1,.5);a.blockN=0;}else if(a.st==='go'){a.blockN=(a.blockN||0)+1;if(a.blockN>=2){a.blockN=0;a.st='rest';a.t=0;a.wait=Pt.rnd(3,5);}else{a.st='rest';a.t=0;a.wait=2;}}}
    // ---- pose
    var pose=body.pose={},o={x:gx,y:gy,w:w,face:a.dir,pitch:0,sx:1,sy:1,lift:0,wave:{amp:0,k:1,ph:0}},ph=a.ph*TAU;
    var headT=0,earT=0,tailT=0,lookAng=clamp(Math.atan2(dy,Math.abs(dx))*57.3,-30,22);
    if(a.slope&&go){var v2=a.slope(u+a.dir*.01);o.pitch=clamp(Math.atan2((v2-v)*r[3],.01*Wp)*57.3*.6,-16,16);}
    var rg=body.rig.regions,ar_=body.ar;
    if(g==='hop'){var k=a.hk||0,hp=a.hopping?1:0;
      if(hp){   // one committed half-bound: gather, push, fly, forepaws land one after the other, hind paws come under, settle
        o.pitch+=-6*sstep(.05,.25,k)+11*sstep(.25,.6,k)-5*sstep(.6,.92,k);o.lift=hb*.085*S(Math.PI*clamp((k-.22)/.48,0,1));
        o.sy=1-.045*S(Math.PI*clamp(k/.24,0,1))-.04*S(Math.PI*clamp((k-.64)/.24,0,1))+.03*S(Math.PI*clamp((k-.3)/.3,0,1));o.sx=1+.05*S(Math.PI*clamp((k-.28)/.36,0,1));
        var hind=k<.22?-4*sstep(0,.22,k):k<.36?mx(-4,32,sstep(.22,.36,k)):k<.8?mx(32,-10,sstep(.36,.62,k)):mx(-10,0,sstep(.8,.95,k));
        var fore=function(t0){return k<.3?0:k<t0?mx(0,-26,sstep(.3,t0-.04,k)):mx(-26,0,sstep(t0,t0+.22,k));};
        pose.legBN={rot:hind};pose.legBF={rot:hind*.92};pose.legFF={rot:fore(.62)};pose.legFN={rot:fore(.68)};
        headT=-.5*o.pitch;earT=-10*S(Math.PI*clamp((k-.22)/.45,0,1))+6*S(Math.PI*clamp((k-.62)/.3,0,1));}
      else{var sniff=a.st==='rest';headT=sniff?8+S(T*13)*1.2:0;earT=S(T*.8+a.nzo[1]*5)*5;}}
    else if(g==='waddle'){var wd=S(a.ph*TAU),idl=1-cyc,fb=Math.pow(Math.max(0,S(T*.8+a.nzo[1]*9)),10);o.pitch+=wd*7*cyc+S(T*2.6+a.nzo[0]*6)*4.5*idl;o.lift=Math.abs(wd)*hb*.03*cyc;pose.feet={rot:wd*10*cyc};pose.flipper={rot:-10-12*Math.abs(wd)*cyc+S(T*1.3)*3+S(T*15)*16*fb*idl};   // standing still it rocks side to side and now and then flaps its flippers
    headT=-wd*3*cyc+S(T*.5+a.nzo[0]*5)*4;}
    else{var G=GAIT[a.S.bear||a.sp==='redpanda'?'couplet':g==='walk'?'walk':g==='trot'?'trot':'shuffle'],st_=a.sp==='snowleopard'?.62:a.S.bear?.76:G.stance,Sn=STRIDE[g]*.8*(a.S.stride||1);
      a.plan=[];for(var nm in G.off){var R_=rg[nm];if(!R_||!R_.leg)continue;var p_=((a.ph-G.off[nm])%1+1)%1,f_=st_,xo,yo,SS=STRIDE[g]*(a.S.stride||1);
        a.contacts=a.contacts||{};
        var cycle=Math.floor(a.ph-G.off[nm]),contact=a.contacts[nm],stride=SS*w/Wp;
        if(!contact||contact.dir!==a.dir||contact.cycle!==cycle){
          var nominal=(R_.leg.paw[0]-body.rig.ground[0])*w/Wp;
          var startU=a.u+a.dir*(nominal+stride*(.5*f_-p_));
          var start=[startU,a.slope?a.slope(startU):v];
          var at=contact&&contact.dir===a.dir&&contact.cycle===cycle-1?contact.next:start;
          var nextU=at[0]+a.dir*stride;
          var nextV=a.slope?a.slope(nextU):mx(a.v,a.tv,.24);
          contact=a.contacts[nm]={cycle:cycle,dir:a.dir,at:at,next:[nextU,nextV]};
        }
        var q=clamp((p_-f_)/(1-f_),0,1),swing=sstep(0,1,q);
        var pawU=mx(contact.at[0],contact.next[0],swing);
        var pawV=a.slope?a.slope(pawU):mx(contact.at[1],contact.next[1],swing);
        xo=(pawU-a.u)*a.dir*Wp/w-(R_.leg.paw[0]-body.rig.ground[0]);
        yo=(pawV-v)*r[3]/w-.035*ar_*Math.pow(S(Math.PI*q),2);
        a.plan.push([nm,R_.leg,xo,yo]);}
      if(g==='trot'){o.lift=hb*.012*Math.abs(C(ph))*cyc;headT=-1*S(ph*2)*cyc;tailT=-5*cyc;o.wave={amp:.005*cyc,k:.8,ph:ph*2};}
      else if(a.S.bear){o.lift=hb*.006*Math.abs(C(ph))*cyc;o.wave={amp:.004*cyc,k:.75,ph:ph};o.pitch+=S(ph)*1.2*cyc;headT=-3*cyc+S(ph)*3*cyc;}
      else if(g==='walk'){o.lift=hb*.008*Math.abs(C(ph))*cyc;o.wave={amp:.008*cyc,k:.6,ph:ph};headT=a.sp==='snowleopard'?-o.pitch*.7:S(ph*2)*1*cyc;}
      else{o.pitch+=S(ph)*1.2*cyc;o.lift=Math.abs(S(ph))*hb*.008*cyc;['legB','legF'].forEach(function(nm,i){var R2=rg[nm];if(!R2)return;var Lr=leg(a.ph,i*.5,.6,STRIDE.shuffle,(.99-R2.pivot[1])*ar_,.02*ar_*cyc);pose[nm]={rot:Lr.rot*cyc,dy:Lr.dy};});}}
    if(!go){o.sy*=1+.011*S(T*2.1+a.nzo[0]*6);
      if(a.st==='rest'&&g!=='hop')headT+=(g==='shuffle'?6+S(T*8)*1.5:10+S(T*.5)*3);
      else if(g!=='hop')headT+=S(T*.4+a.nzo[1]*7)*5;}
    if(a.st==='look'){headT=a.up?-12:-lookAng*.5+S(T*1.5)*2;earT-=5;tailT+=a.sp==='pom'?S(T*9)*7:0;}
    if(a.st==='shy'){var cr=sstep(0,.8,a.t);earT-=12*cr;headT+=8*cr;o.sy*=1-.05*cr;tailT-=6*cr;if(a.sp==='hedgehog'){o.sy*=1-.1*cr;headT=14*cr;}}
    if(a.sp==='pom'&&a.st!=='look')tailT+=S(T*2)*3;
    if(a.sp==='fox'||a.sp==='redpanda'||a.sp==='snowleopard'||a.sp==='persian')tailT+=S(T*(a.sp==='persian'?.8:1.2)+a.nzo[0]*4)*(a.sp==='snowleopard'?7:5)+S(ph)*3*cyc;
    if(a.plan&&g!=='hop'&&g!=='shuffle')solveLegs(a.plan,pose,o,body);a.plan=null;
    var hd=spring(a,'h',headT,40,9,dt),ea=spring(a,'e',earT,40,5.5,dt),tl=spring(a,'t',tailT,30,5.5,dt),tp=spring(a,'tp',tl*1.1+S(T*1.4+a.nzo[1]*3)*4,18,4,dt);
    pose.head={rot:hd};pose.ears={rot:ea};pose.tail={rot:tl};pose.tailtip={rot:tp-tl};
    var acc=(o.lift-a.lastLift)/Math.max(dt,.001);a.lastLift=o.lift;var fj=a.S.fluff;
    o.jig=[spring(a,'jx',-a.dir*pace*.006*fj,50,7,dt),spring(a,'jy',clamp(acc/(hb*8),-1,1)*.018*fj,100,8,dt)];
    var lifted=clamp(o.lift/hb,0,1);if((a.vis==null?1:a.vis)>.02)view.world.shadow(gx,gy-hb*.01,w*.85*(1-lifted*.4),w*.13*(1-lifted*.3),.3*(1-lifted*.7)*(a.vis==null?1:a.vis));
    if(a.S.cute){body.pose=body.pose||{};var hp=body.pose.head=Object.assign({},body.pose.head||{});hp.sc=a.S.cute;o.sy=(o.sy||1)*(a.S.tall||.97);}
    o.bg=B;o.rect=r;o.feet=hb*.1;o.nzo=a.nzo;o.alpha=a.vis;o.grass=a.slope?.4:1;o.haze=(B.haze||0)*(1-dz*.5)+(a.mist||0)*.8;
    if(a.crouch&&a.hopping&&!this.frozen){var k=a.hk,chain=a.chain,wS=chain?0:1-sstep(0,.14,k),wL=sstep(.2,.34,k)*(1-sstep(.58,.74,k)),wC=1-wS-wL;
      if(k>.88&&!a.next_)wS=sstep(.88,1,k),wC=1-wS;
      var base={x:o.x,y:o.y,face:o.face,bg:B,rect:r,nzo:a.nzo,haze:o.haze,grass:1,feet:o.feet,jig:[0,0]},lift=o.lift;
      a.crouch.pose={head:{rot:-2+3*S(T*9)*(k>.72?1:0)},ears:{rot:earT*.6}};a.leap.pose={legB:{rot:mx(-14,10,sstep(.3,.6,k))},legF:{rot:mx(8,-6,sstep(.32,.6,k))},ears:{rot:-6}};
      blendPoses(this.w,[
        {body:body,o:{...base,w:w,alpha:wS,pitch:o.pitch,sy:o.sy,sx:o.sx,lift:o.lift}},
        {body:a.crouch,o:{...base,w:w*1.08,alpha:wC,sy:1-.04*S(Math.PI*clamp(k/.26,0,1)),lift:lift*.3*(1-sstep(.55,.69,k))}},
        {body:a.leap,o:{...base,w:w*1.28,alpha:wL,lift:lift,pitch:mx(-8,8,sstep(.32,.62,k)),grass:0}}
      ],o.alpha);return;
    }
    if(a.st==='turn'){
      var turn=sstep(0,1,a.turnK);
      if(a.sp==='fox'&&!a.turnDone&&this.imgs['fox-three-quarter']){
        if(!a.turnBody)a.turnBody=new Pt.Body(this.w,this.imgs['fox-three-quarter'],{...RIGS.fox,ground:[.50,.985],regions:{}});
        var mix=turn<.5?sstep(0,.5,turn):1-sstep(.5,1,turn);
        var face=turn<.5?a.dir:-a.dir;
        blendPoses(this.w,[{body:body,o:{...o,face:face,alpha:1-mix}},
          {body:a.turnBody,o:{...o,w:w*.95,face:a.dir,alpha:mix,lift:0}}],o.alpha);
        if(turn>.9&&gx-w*.5>0&&gx+w*.5<view.W&&!inside)a.shownTurn=true;
      }else{
        body.draw({...o,face:o.face*C(Math.PI*turn),sx:o.sx*(1-.08*S(Math.PI*turn))});
      }
      return;
    }
    body.draw(o);};

  // a bird in the mountain sky: it crosses at a random height and direction, at its own pace, and is gone for a while between visits
  Life.prototype.doFlyer=function(a,dt,view){var o=a.opt,r=view.rect(a.band),Wp=r[2];a.t+=dt;
    if(!a.trip||a.t>a.trip.T){if(!a.trip||a.t>a.trip.T+a.trip.gap){var dir=Math.random()<.5?1:-1;a.trip={dir:dir,v0:skyV(view,r,Pt.rnd(.1,.36)),v1:skyV(view,r,Pt.rnd(.1,.36)),T:Pt.rnd(26,40),gap:Pt.rnd(3,12),wob:Pt.rnd(.6,1.6)};a.t=0;}else return;}
    if(!a.trip.sky){a.trip.sky=1;a.trip.v0=skyV(view,r,a.trip.v0);a.trip.v1=skyV(view,r,a.trip.v1);}
    var tr=a.trip,k=a.t/tr.T,uu=tr.dir>0?mx(-.08,1.08,k):mx(1.08,-.08,k),vv=mx(tr.v0,tr.v1,sstep(0,1,k))+S(k*TAU*tr.wob)*.025;
    var x=r[0]+uu*Wp,y=r[1]+vv*r[3];if(y<-200||y>view.H+200)return;
    var beat=(a.t%5)<1.6;a.bw=dmp(a.bw||0,beat?1:0,3,dt);var flap=mx(-.25+S(a.t*1.1)*.08,S(a.t*TAU*1.15),a.bw),fw=a.body;fw.pose={wingN:{rot:-18*flap},wingF:{rot:-14*flap},head:{rot:S(a.t*.9)*3},tail:{rot:3*flap}};
    var TBf=view.text||[],ov=false,bw=Wp/(r[4]||1)*o.size;for(var ti=0;ti<TBf.length;ti++){var zf=TBf[ti];if(x+bw*.5>zf[0]&&x-bw*.5<zf[2]&&y+bw*.3>zf[1]&&y-bw*.45<zf[3]){ov=true;break;}}a.vis=dmp(a.vis==null?1:a.vis,ov?.4:1,3,dt);
    fw.draw({alpha:a.vis,x:x,y:y,w:Wp/(r[4]||1)*o.size,face:tr.dir,pitch:-flap*2+C(k*TAU*tr.wob)*5,bg:a.band,rect:r,feet:1,nzo:a.nzo,haze:.1,jig:[0,0]});};

  // the owl. One continuous path per flight: a cubic curve from chest to chest, starting along a take-off tangent and arriving slowly
  // along a landing tangent. Lean and crouch with talons on the branch, release on a downstroke and blend into the flying painting
  // (chests aligned), flap with eased glides, pitch up and flare to land, blend back at touchdown, settle. Arrivals from outside start in flight.
  function bez(p0,p1,p2,p3,t){var s=1-t;return [s*s*s*p0[0]+3*s*s*t*p1[0]+3*s*t*t*p2[0]+t*t*t*p3[0],s*s*s*p0[1]+3*s*s*t*p1[1]+3*s*t*t*p2[1]+t*t*t*p3[1]];}
  // Perches can be branches in the painting or the top of a heading on the page (it sits on the words, and rides along when you scroll).
  // Flight uses three paintings: wings up, wings down, and the landing flare. One wingbeat runs up -> down -> up, each painting bent a little
  // toward the next and swapped where they look most alike. Take-off and landing go through the flare pose.
  Life.prototype.doOwl=function(a,dt,view,live,kick){var T=this.T,P=this.P,body=a.body,r=view.rect(a.band),Wp=r[2],w=Wp*.036;a.t+=dt;
    function pt(p){if(p.scr)return p.scr;if(p.ledge){var q=p.ledge.getBoundingClientRect();return [q.right-Math.min(q.width*.24,w*.75),q.top];}return [r[0]+p[0]*Wp,r[1]+p[1]*r[3]];}
    function onScreen(q){return q[1]>60&&q[1]<view.H-60&&q[0]>40&&q[0]<view.W-40;}
    function TBhit(q,pad){var TB=view.text||[],bx=[q[0]-w*.6,q[1]-w*1.1,q[0]+w*.6,q[1]-4];for(var i=0;i<TB.length;i++){var z=TB[i];if(bx[0]<z[2]+pad&&bx[2]>z[0]-pad&&bx[1]<z[3]+pad&&bx[3]>z[1]-pad)return true;}return false;}
    var chestP=w*body.ar*.48;a.landing=null;
    var life=this;
    function available(q){
      var spot=[q[0]-w*.7,q[1]-w,q[0]+w*.7,q[1]+6],last=life.reserved||[];
      return !last.some(r=>r.actor!==a&&r.body&&intersects(spot,r.body,18));
    }
    function pickTarget(from){var opts=[];a.perches.forEach(function(p){if(p!==from&&!TBhit(pt(p),30)&&available(pt(p)))opts.push(p);});
      (view.ledges||[]).forEach(function(el){var p={ledge:el};var q=pt(p);if(from&&from.ledge===el)return;if(onScreen(q)&&q[0]>view.W*.12&&!TBhit(q,30)&&available(q))opts.push(p);});
      if(!opts.length||Math.random()<.2)return {off:[Math.random()<.5?-.12:1.12,Pt.rnd(.12,.35)]};return opts[Math.floor(Math.random()*opts.length)];}
    if(a.st==='away'){if(a.t<a.wait)return;a.st='fly';a.flightDir=0;a.t=0;a.fromOff=true;a.to=pickTarget(null);if(a.to.off)a.to=a.perches[0];var tq=pt(a.to),side=tq[0]>view.W*.5?1:-1;a.from={scr:[side>0?view.W+70:-70,clamp(tq[1]-view.H*.22,50,view.H*.55)]};a.dur=Pt.rnd(5.5,7.5);}
    if(a.st==='perch'){var cur=a.at||a.perches[0],q=pt(cur),dx=P.x-q[0],d=Math.hypot(dx,P.y-q[1]+w*.5);
      if(cur.ledge&&(q[1]<-w*1.6||q[1]>view.H+w*.3)){if(this.frozen)return;a.st='away';a.t=0;a.wait=Pt.rnd(2,5);a.at=a.perches[0];return;}   // its heading scrolled away; it comes back later
      if(q[1]<-250||q[1]>view.H+300)return;
      var watching=this.letterFlight&&T<this.letterUntil&&onScreen(q);
      var startle=!watching&&live&&d<w+130&&!(a.cool>0);a.cool=(a.cool||0)-dt;
      if(!this.frozen&&!watching&&(startle||(!cur.ledge&&TBhit(q,40))||a.t>a.wait)){a.st='fly';a.flightDir=0;a.t=0;a.fromOff=false;a.cool=startle?20:6;a.from=cur;a.to=pickTarget(cur);
        var qa=pt(a.from),qb=a.to.off?[r[0]+a.to.off[0]*Wp,r[1]+a.to.off[1]*r[3]]:pt(a.to);a.dur=clamp(Math.abs(qb[0]-qa[0])/Wp*9,4.4,7.5);}
      var look=live&&d<520?clamp(-dx/14,-18,18):S(T*.3+a.nzo[0])*12;if(watching){var target=this.letterFlight.getBoundingClientRect();look=clamp((target.left+target.width*.5-q[0])/12,-23,23);}
      var hd=spring(a,'h',look,25,7,dt),rf=spring(a,'w',(live&&d<w+260)?6:S(T*.5)*1,20,7,dt);
      body.pose={head:{rot:hd},wingL:{rot:rf},wingR:{rot:-rf}};if(!cur.ledge)view.world.shadow(q[0],q[1],w*.6,w*.08,.16*sstep(0,.4,a.t));
      a.fvis=dmp(a.fvis==null?1:a.fvis,1,4,dt);var settle=a.t<1.2?Math.exp(-a.t*4.5)*S(a.t*15):0;body.draw({x:q[0],y:q[1],w:w,face:a.face||1,pitch:settle*(a.face||1)*5,sy:1+.012*S(T*2)-settle*.045,bg:a.band,rect:r,feet:w*.05,grass:0,nzo:a.nzo,haze:.05,jig:[0,0],alpha:a.fvis});return;}
    // ---- flight
    var tT=a.t,D=a.dur,lean=a.fromOff?0:.65,land=a.to.off?0:1.15,fl=D-lean-land;
    var A=a.from.off?[r[0]+a.from.off[0]*Wp,r[1]+a.from.off[1]*r[3]]:pt(a.from),Bq=a.to.off?[r[0]+a.to.off[0]*Wp,r[1]+a.to.off[1]*r[3]]:pt(a.to);
    var A0=[A[0],A[1]-chestP],B0=[Bq[0],Bq[1]-chestP],dir=a.flightDir||(a.flightDir=Bq[0]>A[0]?1:-1),dist=Math.abs(Bq[0]-A[0]);
    var P1=[A0[0]+dir*dist*.22,A0[1]-Math.min(r[3]*.12,dist*.3)],P2=[B0[0]-dir*dist*.28,B0[1]-Math.min(r[3]*.08,dist*.15)];
    if(!a.to.off){
      var start=bez(A0,P1,P2,B0,.83);
      a.landing=[Math.min(start[0],B0[0])-w*1.05,Math.min(start[1],B0[1])-w*.7,
        Math.max(start[0],B0[0])+w*1.05,Bq[1]+w*.3];
    }
    var chest,pitch=0,mode,sy=1,k;
    if(tT<lean){k=tT/lean;chest=A0;mode='lean';sy=1-.07*S(Math.PI*k);pitch=dir*6*sstep(0,1,k);}
    else if(tT<lean+fl){k=(tT-lean)/fl;var e=!a.to.off?(k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2)*.94+k*.06:k;chest=bez(A0,P1,P2,B0,e);mode='fly';
      var n2=bez(A0,P1,P2,B0,Math.min(1,e+.01));pitch=clamp(Math.atan2(n2[1]-chest[1],Math.abs(n2[0]-chest[0])+1e-3)*57.3*.4,-12,12);}
    else{k=(tT-lean-fl)/land;chest=B0;mode='land';sy=1-.06*S(Math.PI*clamp(k/.7,0,1));}
    a.pit=dmp(a.pit==null?pitch:a.pit,pitch,8,dt);pitch=a.pit;
    // wingbeat phase: steady ~2.4 beats a second, slowing to a glide now and then (wings held level, mid-stroke)
    var glideWant=mode==='fly'&&!a.fromOff&&k>.35&&k<.65&&S(a.nzo[0]*7)>-.3?1:0;a.gl=dmp(a.gl||0,glideWant,2,dt);a.wph=((a.wph||0)+dt*1.85*(1-a.gl*.85))%1;
    var p=a.wph,wDn=0,bend=0;   // p 0 = wings up; .45 = wings down
    if(p<.45){var q1=p/.45;wDn=sstep(.25,.55,q1);bend=q1;}else{var q2=(p-.45)/.55;wDn=1-sstep(.45,.75,q2);bend=1-q2;}
    bend=mx(bend,.85,a.gl);
    // take-off and landing pass through the flare (wings open, talons reaching)
    var flareW=mode==='lean'?sstep(.5,1,k):mode==='fly'?(1-sstep(0,.12,k))*(!a.fromOff?1:0)+(a.to.off?0:sstep(.86,1,k)):mode==='land'?1-sstep(.55,.85,k):0;
    if(mode==='lean')flareW=sstep(.55,1,k);
    var perchW=mode==='lean'?1-flareW:mode==='land'?sstep(.55,.85,k):0,flyW=1-flareW-perchW;flyW=Math.max(0,flyW);
    a.chest=chest;var fa=1,TB2=view.text||[],fb=[chest[0]-w,chest[1]-w,chest[0]+w,chest[1]+w*.6];for(var ti=0;ti<TB2.length;ti++){var z2=TB2[ti];if(fb[0]<z2[2]&&fb[2]>z2[0]&&fb[1]<z2[3]&&fb[3]>z2[1]){fa=.45;break;}}
    a.fvis=dmp(a.fvis==null?1:a.fvis,fa,5,dt);var av=a.fvis,base={face:dir,bg:a.band,rect:r,feet:1,grass:0,nzo:a.nzo,haze:.05,jig:[0,0],x:chest[0],y:chest[1],anchorPitch:true};
    var wb=-14+28*bend;   // each painting bends toward the next pose before the swap
    if(!a.lvl)a.lvl=new Pt.Body(this.w,this.imgs['owl-level'],RIGS['owl-level']);
    var weights=(1-a.gl)*flyW, perchPoint=mode==='lean'?A:Bq;
    a.lvl.pose={wingN:{rot:S(a.t*1.3)*2},wingF:{rot:S(a.t*1.3)*2}};
    a.fly.pose={wingN:{rot:wb*.6},wingF:{rot:wb*.45},head:{rot:-pitch*.5},tail:{rot:3*bend}};
    a.down.pose={wingN:{rot:-14+28*(1-bend)*.5},wingF:{rot:-8+16*(1-bend)*.5},head:{rot:-pitch*.5}};
    var brake=mode==='land'?1.8*(1-sstep(.3,.9,k)):1;a.flare.pose={wingN:{rot:S(a.t*TAU*2.4)*6*brake},wingF:{rot:S(a.t*TAU*2.4)*5*brake}};
    body.pose={};
    var flareWidth=w*1.66,flareX=base.x,flareY=base.y,flarePitch=pitch;
    if(mode==='land'){
      // The talons in the flare painting are ahead of its chest. Bring their
      // contact point onto the branch as the perched painting takes over.
      var plant=sstep(0,.55,k);
      flarePitch=mx(pitch,0,plant);
      flareX=mx(flareX,Bq[0]-dir*.245*flareWidth,plant);
      flareY=mx(flareY,Bq[1]-.215*a.flare.ar*flareWidth,plant);
    }
    blendPoses(this.w,[
      {body:a.lvl,o:{...base,w:w*1.78,pitch:pitch,alpha:a.gl*flyW}},
      {body:a.fly,o:{...base,w:w*1.71,pitch:pitch,alpha:weights*(1-wDn)}},
      {body:a.down,o:{...base,w:w*1.58,pitch:pitch,alpha:weights*wDn}},
      {body:a.flare,o:{...base,x:flareX,y:flareY,w:flareWidth,pitch:flarePitch,alpha:flareW}},
      {body:body,o:{...base,x:perchPoint[0],y:perchPoint[1],w:w,face:mode==='lean'?(a.face||1):dir,sy:sy,alpha:perchW}}
    ],av);
    if(tT>=D){if(a.to.off){a.st='away';a.t=0;a.wait=Pt.rnd(3,8);}else{a.st='perch';a.at=a.to;a.t=0;a.wait=Pt.rnd(12,30);a.face=mode==='lean'?(a.face||1):dir;a.pit=0;a.sp_.h=-7;a.sp_.hv=0;a.sp_.w=16;a.sp_.wv=0;}}};
  window.Life=Life;
})();
