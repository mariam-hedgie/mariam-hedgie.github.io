
(function(){
  var A=window.__worldAssets=%%WORLD_ASSETS%%,root=document.documentElement,cv=document.getElementById('gl'),world=new Painted.World(cv),imgs={},paused=false,night=0,nightT=0;
  function load(k){return new Promise(function(resolve,reject){var image=new Image();image.decoding='async';
    image.onload=function(){imgs[k]=image;resolve();};image.onerror=function(){reject(new Error('Could not load world asset '+k));};image.src=A[k];});}
  var LOCK=true,BH=941/1672,TW=0,TL=0,WY=0,W=0,H=0,bands,ZM=1,CAM=null;
  var TXT=[],panels=[],reading=[], range=document.createRange(),measureDirty=true;
  function scan(){
    measureDirty=true;
    var active=document.querySelector('.view:not([hidden])');
    panels=active?[...active.querySelectorAll('.block,.vhead .inner')]:[];
    reading=active?[...active.querySelectorAll('.block,.vhead .inner,.hero .inner,.idx,.book,.book-nav')]:[];
    TXT=[...document.querySelectorAll('.nav a,.nav button,.motion')];
    if(active)TXT.push(...active.querySelectorAll('h1,h2,h3,h4,p,li,dt,dd,label,a,button,input,textarea,select,.pgn'));
  }
  var view=window.__view={world:world,W:0,H:0,text:[],ledges:[],boxes:[],reading:[],mountain:null,
    rect:function(b){var k=(b.k&&W>=900&&W>=H*1.2)?b.k:1,z=ZM;return [W/2+(TL-W/2)*z,WY+b.y*TW*z,TW*k*z,BH*TW*k*z,k];},   // b.k scales a band from its top-left corner (mountains only, on wide screens) so the peak sits further right and leaves open sky for the hero text; the 5th value lets animals keep their usual size
    clear:function(x0,y0,x1,y1){return !this.text.some(function(q){return x0<q[2]&&x1>q[0]&&y0<q[3]&&y1>q[1];});},
    ambientClear:function(x0,y0,x1,y1){
      return this.clear(x0,y0,x1,y1)&&!this.reading.some(q=>x0<q.right&&x1>q.left&&y0<q.bottom&&y1>q.top);
    }
  };
  function measurePage(){
    measureDirty=false;
    view.measureVersion=(view.measureVersion||0)+1;
    view.boxes=panels.map(function(el){return {el:el,rect:el.getBoundingClientRect()};}).filter(function(box){
      return box.rect.width&&box.rect.bottom>0&&box.rect.top<H;
    });
    view.reading=reading.map(el=>el.getBoundingClientRect()).filter(q=>q.width&&q.bottom>0&&q.top<H);
    view.ledges=view.boxes.map(function(box){return box.el;});
    view.text=[];
    TXT.forEach(function(el){
      if(el.matches('li')&&el.querySelector('p,h3,h4'))return;
      var bounds=el.getBoundingClientRect();
      if(!bounds.width||bounds.bottom<0||bounds.top>H||bounds.right<0||bounds.left>W)return;
      if(el.closest('.l-sheet')&&el.closest('.l-sheet').inert)return;
      var control=el.matches('button,input,select,textarea')&&!el.classList.contains('pj-more');
      if(el.closest('.book-in')){
        var book=el.closest('.book-in').getBoundingClientRect();
        if(bounds.right<=book.left||bounds.left>=book.right)return;
      }
      range.selectNodeContents(el);
      var rects=control?[bounds]:range.getClientRects();
      for(var q of rects)if(q.width&&q.height)view.text.push([q.left-5,q.top-4,q.right+5,q.bottom+4]);
    });
  }
  function size(){if(window.__glowSize)__glowSize();W=innerWidth;H=innerHeight;TW=Math.max(W,H*1.25);TL=(W-TW)/2;world.size(W,H,Math.min(2,devicePixelRatio||1));view.W=W;view.H=H;}
  var P1=['mountains','mountains-n','forest','forest-n','meadow','meadow-n','snowleopard','polarbear-walk','polarbear-sit-cute','seal-sit','penguin-sit','penguin','owl-flying','owl-downstroke','owl-level','owl-flare','enaga-up','enaga-down','enaga-folded'];
  var P2=Object.keys(A).filter(function(k){return P1.indexOf(k)<0;});
  Promise.all(P1.map(load)).then(function(){
    bands={mountains:{day:world.tex(imgs.mountains),night:world.tex(imgs['mountains-n']),y:0,k:1.26,fade:[-2,-1],haze:.12},
      forest:{day:world.tex(imgs.forest),night:world.tex(imgs['forest-n']),y:.35,fade:[0,.3],haze:.04},
      meadow:{day:world.tex(imgs.meadow),night:world.tex(imgs['meadow-n']),y:.72,fade:[0,.3],haze:0,lift:[.47,.62]}};
    world._imgs=imgs;var life=new Life(world,imgs);window.__life=life;var M=bands.mountains,F=bands.forest,D=bands.meadow;
    // the ridge line the snow leopard walks along (v as a function of u)
    var ridge=[[-.1,.7],[0,.668],[.023,.654],[.05,.633],[.078,.61],[.11,.582],[.143,.555],[.168,.545],[.191,.545],[.223,.553],[.249,.563],[.27,.581],[.302,.596],[.335,.604],[.374,.628],[.4,.639],[.433,.654],[.465,.668],[.5,.683],[.56,.71]];   // traced on the lit crest of the near hill, so paws stay on the snow line
    function onRidge(u){for(var i=1;i<ridge.length;i++){if(u<=ridge[i][0]){var a=ridge[i-1],b=ridge[i];return a[1]+(b[1]-a[1])*(u-a[0])/(b[0]-a[0]);}}return ridge[ridge.length-1][1];}
    // mountains: only snow animals. Two snow leopards, two penguins, polar bears and birds; every path ends off the edge or in the mist, so no one turns round in view
    window.__ridges={};var ridge2=[[.5,.715],[.53,.703],[.55,.692],[.58,.675],[.604,.659],[.63,.64],[.649,.625],[.67,.613],[.694,.603],[.715,.594],[.735,.588],[.76,.588],[.794,.595],[.81,.601],[.86,.617],[.95,.64],[1.1,.68]];   // the crest of the front ridge on the right, traced on the painting
    var crest=ridge.filter(function(q){return q[0]<=.465;}).concat([[.5,.688]],ridge2.filter(function(q){return q[0]>=.53;}));   // one crest from the left edge to the right edge: the back ridge runs down into the front ridge
    function onCrest(u){for(var i=1;i<crest.length;i++){if(u<=crest[i][0]){var a=crest[i-1],b=crest[i];return a[1]+(b[1]-a[1])*(u-a[0])/(b[0]-a[0]);}}return crest[crest.length-1][1];}
    var crestDir=Math.random()<.5?1:-1;window.__crestDir=crestDir;M.flow=crestDir;   // everyone on the crest walks the same way: they leave one edge and come back in at the other
    __ridges.front=crest;
    function onRidge2(u){for(var i=1;i<ridge2.length;i++){if(u<=ridge2[i][0]){var a=ridge2[i-1],b=ridge2[i];return a[1]+(b[1]-a[1])*(u-a[0])/(b[0]-a[0]);}}return ridge2[ridge2.length-1][1];}
    life.add('snowleopard',M,[-.06,1.1,.6,.6],{oneWay:crestDir,slope:onCrest,depth:[.5,.6],u:.12,pois:[{u:.14,v:.545},{u:.22,v:.526,act:'rest'},{u:.3,v:.55},{u:.36,v:.575,act:'rest'}]});
    life.add('snowleopard',M,[-.06,1.1,.6,.6],{oneWay:crestDir,slope:onCrest,depth:[.5,.6],u:.9,pois:[{u:.62,v:.6},{u:.86,v:.62,act:'rest'}]});
    // the polar bear cub walks the shoulders of the big right peak, heavy and slow; the penguin waddles on the near ridge
    var ridge3=[[.6,.6],[.66,.545],[.72,.505],[.78,.478],[.84,.49],[.9,.52],[.98,.56],[1.1,.6]];
    function onRidge3(u){for(var i=1;i<ridge3.length;i++){if(u<=ridge3[i][0]){var a=ridge3[i-1],b=ridge3[i];return a[1]+(b[1]-a[1])*(u-a[0])/(b[0]-a[0]);}}return ridge3[ridge3.length-1][1];}
    life.add('polarbear-walk',M,[.6,1.08,.5,.5],{slope:onRidge3,depth:[.45,.6],u:.76,pois:[{u:.72,v:.505,act:'rest'},{u:.84,v:.49,act:'rest'},{u:.94,v:.54}]});
    life.add('penguin',M,[-.06,1.1,.6,.6],{oneWay:crestDir,slope:onCrest,depth:[.5,.6],u:.4,pois:[{u:.4,v:.585},{u:.45,v:.61,act:'rest'}]});life.add('penguin',M,[-.06,1.1,.6,.6],{oneWay:crestDir,slope:onCrest,depth:[.5,.6],u:.05,pois:[{u:.1,v:.565,act:'rest'},{u:.3,v:.55}]});
    var tall=innerWidth<innerHeight*.9,trio=tall?[[.47,.8],[.5,.806],[.532,.8]]:[[.697,.613],[.722,.606],[.75,.6]];   // portrait screens only show the middle of the painting, so the trio sits in the valley there
    life.sitter('penguin-sit',M,trio[0][0],trio[0][1],{dir:-1});life.sitter('polarbear-sit-cute',M,trio[1][0],trio[1][1],{dir:-1});life.sitter('seal-sit',M,trio[2][0],trio[2][1],{dir:-1});   // three friends sitting together just in front of the crest, right of the peak; the rover and walkers pass behind them
    life.flock(M,5);
    life.flyer(M,{size:.03});
    var glow=new Glow(document.getElementById('glow'));
    var HR=null;function homeRange(){if(HR!=null)return HR;var hv=document.getElementById('v-home');if(!hv)return HR=0;var cur=document.querySelector('[id^="v-"]:not([hidden])');
      if(cur&&cur!==hv){cur.hidden=true;hv.hidden=false;}var y=scrollY;HR=Math.max(0,document.documentElement.scrollHeight-innerHeight);
      if(cur&&cur!==hv){hv.hidden=true;cur.hidden=false;if(scrollY!==y)scrollTo(0,y);}return HR;}   /* Home's scroll length at this window size, read in one layout pass */
    addEventListener('resize',function(){HR=null;});addEventListener('mh-view',function(){HR=null;});
    /* Every page scrolls as far as Home: a shorter page gets empty space at its end, so its scroll reaches the meadow and the footer lands there, as on Home */
    function fitLength(){var hv=document.getElementById('v-home'),cur=document.querySelector('[id^="v-"]:not([hidden])');if(!cur)return;
      if(cur===hv){if(cur.style.paddingBottom)cur.style.paddingBottom='';return;}
      var pad=parseFloat(cur.style.paddingBottom)||0,natural=document.documentElement.scrollHeight-innerHeight-pad,want=Math.max(0,Math.round(homeRange()-natural));
      if(Math.abs(want-pad)>1)cur.style.paddingBottom=want?want+'px':'';}
    size();var last=performance.now();
    function frame(now){var dt=Math.min(.05,(now-last)/1000);last=now;paused=root.classList.contains('paused')||root.classList.contains('modal')||document.hidden;life.frozen=paused;if(paused)dt=0;night=root.getAttribute('data-mode')==='dark'?1:0;if(paused)nightT=night;{
        var sy=scrollY,previousWY=WY;fitLength();
        var scrollRange=Math.max(document.documentElement.scrollHeight-H,homeRange());   /* every page moves the scenery at Home's pace, so short pages don't race */
        var target=scrollRange>10?Painted.clamp(sy/scrollRange,0,1):0,camDt=Math.min(.05,(now-(view.camT||now))/1000);view.camT=now;
        CAM=CAM==null||LOCK||matchMedia('(prefers-reduced-motion: reduce)').matches?target:Painted.dmp(CAM,target,7,camDt);   // the view glides after the page a little, as one piece
        var ease=1-Math.pow(1-CAM,2);ZM=LOCK?1:1+.09*(1-ease);   // a touch closer in at the top; it eases back as you scroll, so each screen shows more of the landscape
        WY=-CAM*((bands.meadow.y+BH)*TW*ZM-H);
        if(measureDirty||sy!==view.lastScroll||document.querySelector("#book .leaf.next,#book .leaf.prev"))measurePage();
        var rel=dt>0?((-(sy-(view.lastScroll==null?sy:view.lastScroll)))-(WY-previousWY))/dt:0;
        view.lastScroll=sy;
        view.relV=dt?Painted.dmp(view.relV||0,rel,6,dt):0;
        var shift=Painted.clamp(view.relV*.55,-H,H);
        view.textAhead=view.text.map(function(q){return [q[0],Math.min(q[1],q[1]+shift),q[2],Math.max(q[3],q[3]+shift)];});
        nightT=Painted.dmp(nightT,night,3,dt);world.night=nightT;world.time=(world.time||0)+dt;
        var lamps=[];
        if(night&&!paused){
          lamps=glow.lights.filter(lamp=>!lamp.cool).sort((a,b)=>b.strength-a.strength).slice(0,6);
          var streak=glow.lights.find(lamp=>lamp.cool);
          if(streak)lamps.push(streak);
          lamps.push({x:W*.52,y:H*.26,radius:Math.max(W,H)*.75,strength:.035*nightT,cool:true});
        }
        world.setLights(lamps,view);
        var gl=world.gl;gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
        ['mountains','forest','meadow'].forEach(function(k){world.band(bands[k],view.rect(bands[k]));});
        view.mountain=view.rect(M);
        life.frame(dt,view);glow.frame(dt,nightT,view,bands,paused);}
      requestAnimationFrame(frame);}
    requestAnimationFrame(frame);
    // phase 2: the forest and meadow cast load while you read the first screen
    Promise.all(P2.map(load)).then(function(){bands.forest.sway=world.tex(imgs['sway-forest']);bands.meadow.sway=world.tex(imgs['sway-meadow']);
    var mk={meadow:world.tex(imgs['mask-meadow']),forest:world.tex(imgs['mask-forest'])};
    life.owl(F,[[.09,.532],[.70,.605],[.745,.567]]);
    life.sitter('koala',F,.17,.545,{branch:true,dir:1});life.sitter('enaga-perched',F,.13,.36,{branch:true,dir:1});var wideS=innerWidth>=innerHeight*.9;   // wide screens: the Home cards cover the middle of the painting, so the middle birds perch in the trees at the sides instead
    life.sitter('enaga-perched',F,wideS?.935:.665,wideS?.42:.405,{branch:true,dir:-1});life.sitter('otter',F,wideS&&innerWidth<1180?.955:.81,wideS&&innerWidth<1180?.6:.635,{branch:true,dir:-1});life.sitter('enaga-perched',F,wideS?.055:.42,wideS?.31:.33,{branch:true,dir:1});life.sitter('enaga-perched',F,.88,.47,{branch:true,dir:-1});
    var fpois=[{u:.13,v:.78},{u:.3,v:.8},{u:.45,v:.77},{u:.62,v:.8},{u:.76,v:.77},{u:.9,v:.8}];
    life.add('fox',F,[.02,.98,.76,.86],{depth:[.72,.9],pois:fpois,u:.2,rest:true});life.add('redpanda',F,[.02,.98,.74,.84],{depth:[.72,.9],pois:fpois,u:.82});
    life.occluder(F,[.703,.5,.757,.748],.749,.012,mk.forest);
    var mpois=[{u:.27,v:.6},{u:.4,v:.66},{u:.5,v:.5},{u:.6,v:.62},{u:.78,v:.52},{u:.9,v:.58}];
    life.add('bunny',D,[.02,.98,.46,.64],{depth:[.42,.75],pois:mpois,u:.3,rest:true});life.add('pom',D,[.02,.98,.44,.6],{depth:[.42,.75],pois:mpois});
    life.add('persian',D,[.02,.98,.5,.64],{depth:[.42,.75],pois:mpois,u:.85,rest:true});
    life.add('alpaca',D,[.02,.98,.42,.46],{depth:[.42,.75],u:.2,pois:innerWidth>=innerHeight*.9?[]:[{u:.3,v:.44,act:'rest'},{u:.7,v:.45,act:'rest'}]});   // wide screens: its two spots sit under the Home cards, so it only rests where it can be seen
    // pony and elephant: stay where the cards don't cover them. Wide screens: the pony keeps to the open margin left of the Home cards, the elephant to the right.
    // Phones, tablets and any screen without room beside the cards: the open strip just above the footer (clear of the robot arm).
    var PE={pony:{size:.066,side:{area:[.02,.98,.44,.5],v:[.47,.48]},strip:{u:[.58,.61],u0:.6}},elephant:{size:.088,side:{area:[.02,.98,.43,.47],v:[.45,.46]},strip:{u:[.5,.54],u0:.51}}};
    life.add('pony',D,[.02,.98,.44,.5],{depth:[.42,.75],u:.12,pois:[{u:.12,v:.47,act:'rest'},{u:.9,v:.48,act:'rest'}]});life.add('elephant',D,[.02,.98,.43,.47],{depth:[.42,.75],u:.86,pois:[{u:.86,v:.46,act:'rest'},{u:.14,v:.45,act:'rest'}]});
    function fitPE(){var c=document.getElementById('home-skills'),f=document.querySelector('footer');if(!c||!f)return;var r=view.rect(D);if(!r||!(r[2]>0))return;
      var cb=c.getBoundingClientRect(),W=innerWidth,gap=Math.min(cb.left,W-cb.right),ew=r[2]/(r[4]||1)*PE.elephant.size*.85,side=innerWidth>=innerHeight*.9&&gap>=ew+28;
      var d=document.documentElement.scrollHeight-(f.getBoundingClientRect().top+scrollY),sv=1-(d+10)/r[3];if(!side&&!(sv>.5&&sv<.98))return;
      var U=function(x){return (x-r[0])/r[2];};
      life.cast.forEach(function(a){var P=PE[a.sp];if(!P)return;var mode=side?'side':'strip',area,depth,pois;
        if(side){var hw=r[2]/(r[4]||1)*P.size*.45,xl=Math.max(hw+12,cb.left/2),xr=Math.min(W-hw-12,W-(W-cb.right)/2),L={u:U(xl),v:P.side.v[0],act:'rest'},R={u:U(xr),v:P.side.v[1],act:'rest'};
          area=a.sp==='pony'?[Math.max(.02,U(hw+14)),U(cb.left-hw),P.side.area[2],P.side.area[3]]:[U(cb.right+hw),Math.min(.98,U(W-hw-14)),P.side.area[2],P.side.area[3]];/* kept inside the screen edge, so never half cut off */depth=[.42,.75];pois=[a.sp==='pony'?L:R];}
        else{area=[.49,.62,sv-.003,sv+.003];depth=[.9,1.3];pois=P.strip.u.map(function(u){return {u:u,v:sv,act:'rest'};});}
        var same=a.peMode===mode&&a.pois&&a.pois.length===pois.length&&a.pois.every(function(q,k){return Math.abs(q.u-pois[k].u)<.004&&Math.abs(q.v-pois[k].v)<.002;});if(same)return;
        if(a.visit&&a.visit.point)a.visit.point.taken=null;a.visit=null;a.area=area;a.depth=depth;a.pois=pois;a.lastDest=null;
        if(a.peMode!==mode||a.u<area[0]||a.u>area[1]){a.u=mode==='side'?pois[0].u:P.strip.u0;a.v=a.tv=pois[0].v;}else if(mode==='strip'){a.v=a.tv=sv;}
        a.peMode=mode;});
      if(innerWidth<innerHeight*.9&&sv>.5&&sv<.98)life.cast.forEach(function(a){if(a.kind==='thing'&&a.s&&(a.sp==='robot-arm'||a.sp==='signal-flower'))a.s.fy=sv+(a.sp==='signal-flower'?.004:0);});}   // phones: the robot arm and its flower stand on the same open strip above the footer
    fitPE();setTimeout(fitPE,1500);addEventListener('resize',fitPE);addEventListener('mh-view',function(){setTimeout(fitPE,60);});
    life.add('bunny',F,[.02,.98,.78,.88],{depth:[.72,.9],pois:fpois,u:.55});
    life.sitter('bunny2',D,(innerWidth>=innerHeight*.9)?.92:.3,(innerWidth>=innerHeight*.9)?.735:.57,{dir:-1,lim:(innerWidth>=innerHeight*.9)?[.9,.95]:[.22,.4]});   // wide screens: in the lavender right of the Home cards, in front of the walkers' path so it never blocks them
    life.add('hedgehog',D,[.02,.98,.56,.66],{depth:[.42,.66],pois:[{u:.35,v:.62},{u:.5,v:.64},{u:.66,v:.6}]});
    life.occluder(D,[-.01,.585,.3,1.01],.665,.05,mk.meadow,true);life.occluder(D,[.56,.63,1.01,1.01],.69,.05,mk.meadow,true);
    life.butterflies(D,[[.12,.6],[.2,.64],[.08,.66],[.3,.58],[.45,.62],[.62,.62],[.75,.64],[.88,.6],[.85,.42],[.92,.3],[.18,.48]],4);life.butterflies(F,[[.1,.86],[.3,.88],[.48,.85],[.62,.87],[.85,.86],[.72,.8]],4);
    life.petals(F,[[.19,.37,.042],[.72,.52,.04],[.44,.29,.039]],[.74,.92],10);life.petals(D,[[.10,.50,.05],[.35,.27,.043],[.90,.16,.046]],[.42,.9],5);
    life.pageWalker=life.cast.find(function(a){return a.sp==='hedgehog';});life.pageActors=['hedgehog','pom','bunny'].map(function(sp){return life.cast.find(function(a){return a.sp===sp&&a.band===D;});}).filter(Boolean);
    }).catch(console.error);}).catch(console.error);
  addEventListener('resize',function(){size();scan();});addEventListener('mh-view',scan);
  addEventListener('mh-book-layout',function(){measureDirty=true;});
  addEventListener('mh-letter-flight',function(){measureDirty=true;});
  if(document.fonts)document.fonts.ready.then(function(){measureDirty=true;});
  if(window.ResizeObserver)new ResizeObserver(function(){measureDirty=true;}).observe(document.querySelector('main'));
  scan();
})();
