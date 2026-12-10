/* The painted world, draft 12: one WebGL canvas behind the page.
   It paints the three scenes as one tall picture (mountains, forest, meadow) and the animals inside it.
   Ideas taken from Valerie's site: few animals per section, bodies that bend instead of jointed pieces,
   a soft shadow under each animal, and animals that sink back where they pass behind the text.
   What makes them feel painted in, not stuck on top:
   - each animal takes on the colour of the scene around it (light wrap and a little haze);
   - its outline breaks up into brush-stroke edges;
   - its feet sink into the grass: the bottom of the animal fades into the painting with grass-shaped strokes. */
(function(){
  var TAU=6.2832,S=Math.sin,C=Math.cos;
  function clamp(v,a,b){return Math.max(a,Math.min(b,v));}function mx(a,b,t){return a+(b-a)*t;}
  function sstep(a,b,x){var t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);}function dmp(a,b,k,dt){return a+(b-a)*(1-Math.exp(-k*dt));}
  function rnd(a,b){return a+Math.random()*(b-a);}

  var VS='attribute vec2 p;attribute vec2 uv;uniform vec2 R;uniform vec2 origin;varying vec2 v;varying vec2 s;void main(){v=uv;s=p;vec2 q=p-origin;gl_Position=vec4(q.x/R.x*2.-1.,1.-q.y/R.y*2.,0.,1.);}';
  var LIGHTS='uniform vec4 lights[8];uniform int lightCount;uniform vec2 lightViewport;uniform sampler2D lightMask;'+
    'vec3 lit(vec3 color){if(lightCount==0)return color;float clear=1.-smoothstep(0.,.55,texture2D(lightMask,s/lightViewport).a);'+
    ' if(clear<=0.)return color;'+
    ' vec3 spill=vec3(0.);for(int i=0;i<8;i++){if(i>=lightCount)break;vec4 lamp=lights[i];'+
    ' vec2 d=(s-lamp.xy)/abs(lamp.z);vec3 tint=lamp.z>0.?vec3(.76,1.,.24):vec3(.81,.90,1.);'+
    ' spill+=tint*lamp.w*exp(-dot(d,d));}return color*(1.+min(spill,vec3(.72))*clear);}';
  var FS_BG='precision mediump float;varying vec2 v;varying vec2 s;uniform sampler2D t;uniform sampler2D t2;uniform sampler2D nz;uniform float night;uniform vec2 fade;uniform vec4 clip;uniform float soft;uniform sampler2D mk;uniform float useMk;uniform sampler2D sw;uniform float useSw;uniform float time;uniform vec2 lift;'+LIGHTS+
    'void main(){float sm=texture2D(sw,v).a*useSw;float g=.5+.5*sin(time*.23-v.x*1.4);g*=g;float wv=.65*sin(time*.8-v.x*5.)+.35*sin(time*.47-v.x*2.6+1.7);vec2 q=v+vec2(sm*sm*.0009*wv*(.3+.7*g),0.);vec3 c=mix(texture2D(t,q).rgb,texture2D(t2,q).rgb,night);float L=smoothstep(lift.x,1.,v.y)*lift.y;c=mix(c,vec3(dot(c,vec3(.299,.587,.114))),L*.55);c=mix(c,mix(vec3(.975,.96,.97),vec3(.30,.28,.45),night),L);float a=smoothstep(fade.x,fade.y,v.y);'+
    ' float n=texture2D(nz,v*vec2(9.,5.)).g;a*=smoothstep(clip.y,clip.y+soft,v.y+n*soft*.8)*smoothstep(clip.x-soft*.5,clip.x+soft*.5,v.x)*(1.-smoothstep(clip.z-soft*.5,clip.z+soft*.5,v.x))*(1.-step(clip.w,v.y));a*=mix(1.,texture2D(mk,q).a,useMk);gl_FragColor=vec4(lit(c)*a,a);}';
  var FS_CP='precision mediump float;varying vec2 v;uniform sampler2D t;uniform float a;void main(){gl_FragColor=texture2D(t,v)*a;}';
  var FS_SH='precision mediump float;varying vec2 v;uniform float a;uniform vec3 tone;void main(){vec2 d=(v-.5)*2.;float r=dot(d,d);float k=exp(-r*2.6)*(1.-smoothstep(.7,1.,r));gl_FragColor=vec4(tone*k*a,k*a);}';
  var FS_AN='precision mediump float;varying vec2 v;varying vec2 s;uniform sampler2D t;uniform sampler2D bg;uniform sampler2D bg2;uniform sampler2D nz;uniform float night;'+
    'uniform vec4 rect;uniform float a;uniform float haze;uniform float grass;uniform float gnd;uniform float feet;uniform vec2 nzo;'+LIGHTS+
    'vec3 env(vec2 q){return mix(texture2D(bg,q).rgb,texture2D(bg2,q).rgb,night);}'+
    'void main(){vec4 c=texture2D(t,v);if(c.a<.004)discard;vec3 col=c.rgb/c.a;'+
    ' vec2 q=(s-rect.xy)/rect.zw;vec3 e=(env(q+vec2(.02,0.))+env(q-vec2(.02,0.))+env(q+vec2(0.,.035))+env(q-vec2(0.,.035)))*.25;'+
    ' float le=dot(e,vec3(.299,.587,.114));col*=mix(vec3(1.),e/max(le,.25),.32);'+       // take on the scene's light
    ' col=mix(col,e,clamp((1.-c.a)*.75+haze,0.,1.));'+                                    // edges and distance melt into it
    ' float n=texture2D(nz,v*2.3+nzo).r;float al=smoothstep(n*.5,n*.5+.38,c.a);'+          // brush-stroke outline
    ' float fz=clamp((s.y-(gnd-feet))/feet,0.,1.);float g=texture2D(nz,vec2(s.x/70.,s.y/240.)+nzo).g;'+
    ' al*=1.-smoothstep(.3,1.,fz*(.45+g*.8))*.7*grass;'+                                       // feet sink into the grass
        ' gl_FragColor=vec4(lit(col)*al,al)*a;}';

  function World(canvas){var gl=canvas.getContext('webgl',{premultipliedAlpha:true,alpha:true,antialias:true});this.gl=gl;this.cv=canvas;
    function sh(tp,src){var s=gl.createShader(tp);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(s));return s;}
    function prog(fs,us){var p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);
      var o={p:p,lp:gl.getAttribLocation(p,'p'),lu:gl.getAttribLocation(p,'uv'),u:{}};('R origin '+us).split(' ').forEach(function(n){o.u[n]=gl.getUniformLocation(p,n);});return o;}
    var lightUniforms=' lights[0] lightCount lightViewport lightMask';
    this.P={bg:prog(FS_BG,'t t2 nz night fade clip soft mk useMk sw useSw time lift'+lightUniforms),sh:prog(FS_SH,'a tone'),cp:prog(FS_CP,'t a'),an:prog(FS_AN,'t bg bg2 nz night rect a haze grass gnd feet nzo'+lightUniforms)};
    this.bp=gl.createBuffer();this.bu=gl.createBuffer();this.bi=gl.createBuffer();gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    this.nz=this.tex(noiseCanvas(),true);this.night=0;
    this.lights=new Float32Array(32);this.lightCount=0;}
  function noiseCanvas(){   // red: blotchy brush dabs for the outline; green: tall grass strokes for the feet
    var c=document.createElement('canvas');c.width=c.height=256;var x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,256,256);x.globalCompositeOperation='lighter';
    for(var i=0;i<900;i++){var px=Math.random()*256,py=Math.random()*256,r=rnd(3,9),a=Math.random()*3.14;x.save();x.translate(px,py);x.rotate(a);x.fillStyle='rgba(255,0,0,'+rnd(.08,.25)+')';x.beginPath();x.ellipse(0,0,r*2.2,r,0,0,TAU);x.fill();x.restore();
      for(var k=-1;k<=1;k++)for(var l=-1;l<=1;l++){if(!k&&!l)continue;x.save();x.translate(px+k*256,py+l*256);x.rotate(a);x.fillStyle='rgba(255,0,0,.12)';x.beginPath();x.ellipse(0,0,r*2.2,r,0,0,TAU);x.fill();x.restore();}}
    for(var j=0;j<500;j++){var gx=Math.random()*256,gy=Math.random()*256,hgt=rnd(30,90);x.strokeStyle='rgba(0,255,0,'+rnd(.15,.45)+')';x.lineWidth=rnd(1.5,4);
      for(var k2=-1;k2<=1;k2++){x.beginPath();x.moveTo(gx+k2*256,gy);x.quadraticCurveTo(gx+k2*256+rnd(-6,6),gy-hgt*.5,gx+k2*256+rnd(-10,10),gy-hgt);x.stroke();x.beginPath();x.moveTo(gx+k2*256,gy+256);x.quadraticCurveTo(gx+k2*256,gy+256-hgt*.5,gx+k2*256+rnd(-10,10),gy+256-hgt);x.stroke();}}
    return c;}
  World.prototype.tex=function(img,rep){var gl=this.gl,t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    var w=rep?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);return t;};
  World.prototype.size=function(w,h,d){this.cv.width=Math.round(w*d);this.cv.height=Math.round(h*d);this.cv.style.width=w+'px';this.cv.style.height=h+'px';this.gl.viewport(0,0,this.cv.width,this.cv.height);this.W=w;this.H=h;};
  World.prototype.setLights=function(lamps,view){
    this.lightCount=Math.min(lamps.length,8);
    if(!this.lightCount)return;
    this.lights.fill(0);
    lamps.slice(0,8).forEach((lamp,i)=>{
      this.lights.set([lamp.x,lamp.y,lamp.cool?-lamp.radius:lamp.radius,lamp.strength],i*4);
    });
    if(this.lightMask&&this.lightMaskVersion===view.measureVersion)return;
    this.lightMaskVersion=view.measureVersion;
    var c=this.lightCanvas||(this.lightCanvas=document.createElement('canvas'));
    c.width=Math.ceil(this.W/4);c.height=Math.ceil(this.H/4);
    var ctx=c.getContext('2d'),sx=c.width/this.W,sy=c.height/this.H;
    // Keep the reserved rectangles fully dark, feathering the light only outside them.
    ctx.shadowColor='#000';
    ctx.shadowBlur=8;
    ctx.beginPath();
    function block(left,top,right,bottom){
      var x=Math.floor(left*sx),y=Math.floor(top*sy);
      ctx.rect(x,y,Math.ceil(right*sx)-x,Math.ceil(bottom*sy)-y);
    }
    view.text.forEach(box=>block(...box));
    view.reading.forEach(box=>block(box.left,box.top,box.right,box.bottom));
    ctx.fill();
    var gl=this.gl;
    gl.activeTexture(gl.TEXTURE5);
    if(!this.lightMask){
      this.lightMask=this.tex(c);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
    }else{
      gl.bindTexture(gl.TEXTURE_2D,this.lightMask);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);
    }
  };
  World.prototype.useLights=function(){
    var gl=this.gl,U=this.cur.u;
    gl.uniform1i(U.lightCount,this.lightCount);
    this.bind(5,this.lightMask||this.nz,'lightMask');
    if(!this.lightCount)return;
    gl.uniform2f(U.lightViewport,this.W,this.H);
    gl.uniform4fv(U['lights[0]'],this.lights);
  };
  World.prototype.use=function(P){var gl=this.gl;gl.useProgram(P.p);var target=this.mixRect;
    gl.uniform2f(P.u.R,target?target[2]:this.W,target?target[3]:this.H);
    gl.uniform2f(P.u.origin,target?target[0]:0,target?target[1]:0);this.cur=P;};
  World.prototype.mesh=function(pos,uv,idx,st){var gl=this.gl,P=this.cur;gl.bindBuffer(gl.ARRAY_BUFFER,this.bp);gl.bufferData(gl.ARRAY_BUFFER,pos,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(P.lp);gl.vertexAttribPointer(P.lp,2,gl.FLOAT,false,0,0);
    if(st){gl.bindBuffer(gl.ARRAY_BUFFER,st.u);gl.enableVertexAttribArray(P.lu);gl.vertexAttribPointer(P.lu,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,st.i);}
    else{gl.bindBuffer(gl.ARRAY_BUFFER,this.bu);gl.bufferData(gl.ARRAY_BUFFER,uv,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(P.lu);gl.vertexAttribPointer(P.lu,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,this.bi);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.DYNAMIC_DRAW);}
    gl.drawElements(gl.TRIANGLES,idx.length,gl.UNSIGNED_SHORT,0);};
  World.prototype.bind=function(unit,tex,name){var gl=this.gl;gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniform1i(this.cur.u[name],unit);};
  var QUV=new Float32Array([0,0,1,0,0,1,1,1]),QI=new Uint16Array([0,1,2,1,3,2]);
  // Blending two painted poses exactly: draw each into an offscreen layer with additive weights (premultiplied), so the result is
  // mix(A, B, t) per pixel. Shared parts (chest, face) stay fully solid; only the parts that differ cross-fade. Then put the layer on screen once.
  World.prototype.mixBegin=function(x,y,width,height){
    if(this.capture){this.capture.commands.push(()=>this.mixBegin(x,y,width,height));return;}
    var gl=this.gl, d=this.cv.width/this.W, x0=Math.floor(x*d), y0=Math.floor(y*d);
    var W=Math.max(1,Math.ceil((x+width)*d)-x0),H=Math.max(1,Math.ceil((y+height)*d)-y0);
    var capW=Math.min(this.cv.width,Math.ceil(W/32)*32),capH=Math.min(this.cv.height,Math.ceil(H/32)*32);
    W=Math.min(W,capW);H=Math.min(H,capH);
    this.mixRect=[x0/d,y0/d,W/d,H/d,W,H];
    if(!this.fbo){
      this.fbo=gl.createFramebuffer();this.ft=gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D,this.ft);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER,this.fbo);
    if(this.fw!==capW||this.fh!==capH){
      gl.bindTexture(gl.TEXTURE_2D,this.ft);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,capW,capH,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,this.ft,0);this.fw=capW;this.fh=capH;
    }
    gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.blendFunc(gl.ONE,gl.ONE);
  };
  World.prototype.mixEnd=function(a){
    if(this.capture){this.capture.commands.push(()=>this.mixEnd(a));return;}
    var gl=this.gl,r=this.mixRect,u=r[4]/this.fw,v=r[5]/this.fh;
    this.mixRect=null;
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,this.cv.width,this.cv.height);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    this.use(this.P.cp);this.bind(0,this.ft,'t');gl.uniform1f(this.cur.u.a,a==null?1:a);
    this.mesh(quad(r[0],r[1],r[2],r[3]),new Float32Array([0,v,u,v,0,0,u,0]),QI);
  };
  function quad(x,y,w,h){return new Float32Array([x,y,x+w,y,x,y+h,x+w,y+h]);}
  World.prototype.band=function(b,r,clip,soft,mask){var gl=this.gl;this.use(this.P.bg);this.bind(0,b.day,'t');this.bind(1,b.night,'t2');this.bind(2,this.nz,'nz');gl.uniform1f(this.cur.u.night,this.night);gl.uniform2f(this.cur.u.fade,b.fade[0],b.fade[1]);
    var c=clip||[-1,-1,2,2];gl.uniform4f(this.cur.u.clip,c[0],c[1],c[2],c[3]);gl.uniform1f(this.cur.u.soft,soft||.0001);this.bind(3,mask||this.nz,'mk');gl.uniform1f(this.cur.u.useMk,mask?1:0);this.bind(4,b.sway||this.nz,'sw');gl.uniform1f(this.cur.u.useSw,b.sway?1:0);gl.uniform1f(this.cur.u.time,this.time||0);var lf=b.lift||[2,0];gl.uniform2f(this.cur.u.lift,lf[0],lf[1]);this.useLights();this.mesh(quad(r[0],r[1],r[2],r[3]),QUV,QI);};
  World.prototype.dab=function(x,y,w,h,a,c){
    if(this.capture){this.capture.commands.push(()=>this.dab(x,y,w,h,a,c));return;}
    var gl=this.gl;this.use(this.P.sh);gl.uniform1f(this.cur.u.a,a);gl.uniform3f(this.cur.u.tone,c[0],c[1],c[2]);this.mesh(quad(x-w/2,y-h/2,w,h),QUV,QI);};
  World.prototype.shadow=function(x,y,w,h,a){
    if(this.capture){this.capture.commands.push(()=>this.shadow(x,y,w,h,a*this.actorAlpha));return;}
    if(this.textClear&&!this.textClear(x-w/2,y-h/2,x+w/2,y+h/2))return;
    var gl=this.gl;this.use(this.P.sh);gl.uniform1f(this.cur.u.a,a);var n=this.night;gl.uniform3f(this.cur.u.tone,mx(.22,.04,n),mx(.16,.03,n),mx(.36,.12,n));this.mesh(quad(x-w/2,y-h/2,w,h),QUV,QI);};

  // ---- one painted animal, bending on a soft grid
  // rig.regions: name -> {box:[u0,v0,u1,v1], pivot:[u,v], soft, parent}
  function Body(world,img,rig){this.w=world;this.tex=world.tex(img);this.rig=rig;this.ar=img.naturalHeight/img.naturalWidth;
    var N=rig.grid||46,M=Math.max(8,Math.round(N*this.ar));this.N=N;this.M=M;var n=(N+1)*(M+1);this.uv=new Float32Array(n*2);this.pos=new Float32Array(n*2);
    var idx=[];for(var j=0;j<M;j++)for(var i=0;i<N;i++){var a=j*(N+1)+i,b=a+1,c=a+N+1,d=c+1;idx.push(a,b,c,b,d,c);}this.idx=new Uint16Array(idx);
    var names=this.names=Object.keys(rig.regions),W=this.wt=names.map(function(){return new Float32Array(n);});this.fur=new Float32Array(n);this.core=new Float32Array(n);
    var cu=rig.core?rig.core[0]:.5,cv=rig.core?rig.core[1]:.5;
    for(var j=0;j<=M;j++)for(var i=0;i<=N;i++){var k=j*(N+1)+i,u=i/N,v=j/M;this.uv[k*2]=u;this.uv[k*2+1]=v;
      for(var r=0;r<names.length;r++){var R=rig.regions[names[r]],B=R.box,s=R.soft||.05;W[r][k]=sstep(B[0]-s,B[0]+s,u)*(1-sstep(B[2]-s,B[2]+s,u))*sstep(B[1]-s,B[1]+s,v)*(1-sstep(B[3]-s,B[3]+s,v));}
      var dd=Math.hypot(u-cu,(v-cv)*this.ar);this.fur[k]=sstep(.12,.5,dd);this.core[k]=sstep(.15,.4,v)*(1-sstep(.65,.85,v));}
    // a child region (a tail tip, say) takes over from its parent where it lies
    for(var r=0;r<names.length;r++){var par=rig.regions[names[r]].parent;if(!par)continue;var pi=names.indexOf(par);for(var k=0;k<n;k++)W[pi][k]*=1-W[r][k];}
    var gl=world.gl;this.st={u:gl.createBuffer(),i:gl.createBuffer()};gl.bindBuffer(gl.ARRAY_BUFFER,this.st.u);gl.bufferData(gl.ARRAY_BUFFER,this.uv,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,this.st.i);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,this.idx,gl.STATIC_DRAW);
    this.pose={};}
  function aff(rot,px,py,dx,dy,sc){sc=sc||1;var c=C(rot*.01745)*sc,s=S(rot*.01745)*sc;return [c,-s,px-c*px+s*py+dx,s,c,py-s*px-c*py+dy];}   // rotate and scale about the pivot, then shift
  function mul(A,B){return [A[0]*B[0]+A[1]*B[3],A[0]*B[1]+A[1]*B[4],A[0]*B[2]+A[1]*B[5]+A[2],A[3]*B[0]+A[4]*B[3],A[3]*B[1]+A[4]*B[4],A[3]*B[2]+A[4]*B[5]+A[5]];}
  // o: {x,y ground point px, w px, flip, pitch, sx, sy, lift, wave:{amp,k,ph}, jig:[jx,jy], alpha, haze, rect, gnd, feet, grass, nzo}
  Body.prototype.draw=function(o){
    var world=this.w,self=this;
    if(world.capture){
      var pose=this.pose, snapshot={...o};
      world.capture.boxes.push(this.bounds(o));
      world.capture.commands.push(function(){self.pose=pose;self.draw({...snapshot,alpha:(snapshot.alpha??1)*world.actorAlpha});});
      return;
    }
var N=this.N,M=this.M,P=this.pose,ar=this.ar,names=this.names,rig=this.rig,self=this;
    var gu=rig.ground[0],gv=rig.ground[1]*ar,fl=o.face!=null?(o.face<0?-1:1)*Math.max(.42,Math.abs(o.face)):(o.flip?-1:1),cp=C((o.pitch||0)*.01745),sp=S((o.pitch||0)*.01745),sx=o.sx||1,sy=o.sy||1;
    var T={};names.forEach(function(nm){var R=rig.regions[nm],q=P[nm]||{},A=aff(q.rot||0,R.pivot[0],R.pivot[1]*ar,q.dx||0,q.dy||0,q.sc||1);T[nm]=A;});
    names.forEach(function(nm){var par=rig.regions[nm].parent;if(par)T[nm]=mul(T[par],T[nm]);});
    var Ts=names.map(function(nm){return T[nm];}),wv=o.wave||{amp:0,k:1,ph:0},jx=(o.jig||[0,0])[0],jy=(o.jig||[0,0])[1];
    for(var k=0,n=(N+1)*(M+1);k<n;k++){var u=this.uv[k*2],x=u,y=this.uv[k*2+1]*ar,ox=0,oy=0,ws=0;
      for(var r=0;r<Ts.length;r++){var w=this.wt[r][k];if(w<.002)continue;var A=Ts[r];ox+=w*(A[0]*x+A[1]*y+A[2]-x);oy+=w*(A[3]*x+A[4]*y+A[5]-y);ws+=w;}
      if(ws>1){ox/=ws;oy/=ws;}x+=ox;y+=oy;
      y+=wv.amp*S(u*wv.k*TAU-wv.ph)*this.core[k];                       // a soft wave runs along the back
      x+=jx*this.fur[k];y+=jy*this.fur[k];                                // loose fur lags behind the body
      var pivot=o.anchorPitch?0:ar*.4;var rx=(x-gu)*sx,ry=(y-gv)*sy+pivot;var X=rx*cp-ry*sp,Y=rx*sp+ry*cp-pivot;
      this.pos[k*2]=o.x+fl*X*o.w;this.pos[k*2+1]=o.y+Y*o.w-(o.lift||0);}
    var points=this.pos,mnx=Infinity,mny=Infinity,mxx=-Infinity,mxy=-Infinity;
    for(var k=0;k<points.length;k+=2){
      mnx=Math.min(mnx,points[k]);mny=Math.min(mny,points[k+1]);
      mxx=Math.max(mxx,points[k]);mxy=Math.max(mxy,points[k+1]);
    }
    this.bbox=[mnx,mny,mxx,mxy];
    var wd=this.w,gl=wd.gl;
    if(mxx<0||mnx>wd.W||mxy<0||mny>wd.H||wd.textClear&&!wd.textClear(...this.bbox))return;
    wd.use(wd.P.an);wd.bind(0,this.tex,'t');wd.bind(1,o.bg.day,'bg');wd.bind(2,o.bg.night,'bg2');wd.bind(3,wd.nz,'nz');var U=wd.cur.u;
    gl.uniform1f(U.night,wd.night);gl.uniform4f(U.rect,o.rect[0],o.rect[1],o.rect[2],o.rect[3]);gl.uniform1f(U.a,o.alpha==null?1:o.alpha);gl.uniform1f(U.haze,o.haze||0);
    gl.uniform1f(U.grass,o.grass==null?1:o.grass);gl.uniform1f(U.gnd,o.y);gl.uniform1f(U.feet,o.feet);gl.uniform2f(U.nzo,o.nzo[0],o.nzo[1]);
    wd.useLights();
    wd.mesh(this.pos,this.uv,this.idx,this.st);
    // things it wears (a hat, glasses, a balloon on a string) are painted with it, pinned to a point of its painting:
    // they follow that region's bend, the body's pitch, squash, lift and turn, and share its light, haze, fade and depth
    if(this.wear)for(var wi=0;wi<this.wear.length;wi++){var q=this.wear[wi],A=q.region&&T[q.region],ax=q.at[0],ay=q.at[1]*ar;
      if(A){var ax2=A[0]*ax+A[1]*ay+A[2];ay=A[3]*ax+A[4]*ay+A[5];ax=ax2;}
      var pv=o.anchorPitch?0:ar*.4,qx=(ax-gu)*sx,qy=(ay-gv)*sy+pv,QX=qx*cp-qy*sp,QY=qx*sp+qy*cp-pv,rot=A?Math.atan2(A[3],A[0])*57.3:0;
      q.body.draw({x:o.x+fl*QX*o.w,y:o.y+QY*o.w-(o.lift||0),w:o.w*q.w*sx,face:o.face!=null?o.face:(o.flip?-1:1),pitch:q.upright?0:(o.pitch||0)+rot,anchorPitch:true,
        alpha:o.alpha,haze:o.haze,rect:o.rect,bg:o.bg,feet:1,grass:0,nzo:o.nzo,jig:[0,0]});}
  };
  Body.prototype.bounds=function(o){var g=this.rig.ground,w=o.w*(o.sx||1),h=w*this.ar*(o.sy||1);
    var d=o.face<0||o.flip?1-g[0]:g[0],y=o.y-(o.lift||0),pad=3+Math.abs(o.pitch||0)*o.w*.012;
    return [o.x-w*d-pad,y-h*g[1]-pad,o.x+w*(1-d)+pad,y+h*(1-g[1])+pad];};
  window.Painted={World:World,Body:Body,clamp:clamp,mx:mx,sstep:sstep,dmp:dmp,rnd:rnd};
})();
