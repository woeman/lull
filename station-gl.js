// Shared WebGL renderer for the Astronomy, Geology and Biology stations.
// Stations project their own geometry to screen space in JavaScript (which also
// gives them hit testing and labels) and hand this renderer three kinds of
// primitive, all in CSS pixels with the origin at the top left:
//   strokes  [{points:[[x,y],...], color:[r,g,b,a], width, closed}]
//   points   [{x, y, size, color:[r,g,b,a]}]            soft glowing dots
//   spheres  [{x, y, r, kind, color:[r,g,b], light:[x,y,z], spin, tilt, seed}]
// Spheres are shaded per pixel (lit side, terminator and a surface pattern
// chosen by kind). The result is a canvas the station copies into the shared
// projection. Where WebGL is unavailable the same calls draw with Canvas 2D.
globalThis.lullStationGL=(()=>{
  const SPHERE_KINDS={sun:0,rock:1,bands:2,earth:3,moon:4,cell:5,glass:6,ice:7};
  const vertexStroke=`attribute vec2 p;attribute vec4 c;attribute float e;uniform vec2 v;varying vec4 vc;varying float ve;
void main(){gl_Position=vec4(p.x/v.x*2.-1.,1.-p.y/v.y*2.,0.,1.);vc=c;ve=e;}`;
  const fragmentStroke=`precision mediump float;varying vec4 vc;varying float ve;
void main(){float a=1.-smoothstep(.35,1.,abs(ve));gl_FragColor=vec4(vc.rgb*vc.a*a,vc.a*a);}`;
  const vertexPoint=`attribute vec2 p;attribute vec4 c;attribute float s;uniform vec2 v;varying vec4 vc;
void main(){gl_Position=vec4(p.x/v.x*2.-1.,1.-p.y/v.y*2.,0.,1.);gl_PointSize=s;vc=c;}`;
  const fragmentPoint=`precision mediump float;varying vec4 vc;
void main(){float d=length(gl_PointCoord-.5)*2.;float core=1.-smoothstep(.0,.42,d);float halo=(1.-smoothstep(.2,1.,d))*.45;float a=clamp(core+halo,0.,1.)*vc.a;
gl_FragColor=vec4(mix(vc.rgb,vec3(1.),core*.55)*a,a);}`;
  const vertexSphere=`attribute vec2 p;attribute vec2 q;attribute vec4 k;attribute vec3 col;attribute vec3 lit;attribute vec3 x;uniform vec2 v;
varying vec2 vq;varying vec4 vk;varying vec3 vcol;varying vec3 vlit;varying vec3 vx;
void main(){gl_Position=vec4(p.x/v.x*2.-1.,1.-p.y/v.y*2.,0.,1.);vq=q;vk=k;vcol=col;vlit=lit;vx=x;}`;
  // k = (kind, glow extent, seed, alpha); x = (spin, tilt, detail)
  const fragmentSphere=`precision highp float;varying vec2 vq;varying vec4 vk;varying vec3 vcol;varying vec3 vlit;varying vec3 vx;
float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p*=2.03;a*=.5;}return s;}
float spot(vec2 d,vec3 m){return 1.-smoothstep(m.z*.25,m.z*1.15,length(d-m.xy));}
void main(){
  vec2 q=vq*vk.y;float rr=dot(q,q);int kind=int(vk.x+.5);
  if(rr>1.){
    if(vk.y<=1.001)discard;
    float g=1.-smoothstep(0.,vk.y*vk.y-1.,rr-1.);
    vec3 gc=kind==0?vec3(1.,.78,.45):vcol;
    float a=g*g*(kind==0?.75:.35)*vk.w;gl_FragColor=vec4(gc*a,a);return;
  }
  vec3 nrm=vec3(q.x,q.y,sqrt(1.-rr));
  float ct=cos(vx.y),st=sin(vx.y);vec3 b=vec3(ct*nrm.x+st*nrm.y,-st*nrm.x+ct*nrm.y,nrm.z);
  float cs=cos(vx.x),sn=sin(vx.x);vec3 s=vec3(cs*b.x+sn*b.z,b.y,-sn*b.x+cs*b.z);
  vec3 sp=s*2.2+vk.z*7.13;
  vec3 base=vcol;float emit=0.;
  if(kind==0){float g=fbm(sp*3.5);base=mix(vec3(1.,.55,.18),vec3(1.,.93,.7),g)*(.62+.38*nrm.z)+.25*vec3(1.,.8,.5);emit=1.;}
  else if(kind==1){float g=fbm(sp*1.6);base=vcol*(.72+.5*g);float c=fbm(sp*6.);base*=.9+.2*c;}
  else if(kind==2){float lat=s.y;float w=fbm(vec3(lat*4.,s.x*.6,s.z*.6)+vk.z);float band=sin(lat*(18.+vx.z*6.)+w*3.2);base=vcol*(.78+.22*band)+(w-.5)*.12;}
  else if(kind==3){float land=fbm(sp*1.3);float cloud=fbm(sp*2.6+3.1);base=land>.56?mix(vec3(.30,.45,.22),vec3(.55,.46,.30),smoothstep(.6,.75,land)):vec3(.10,.24,.48);
    if(abs(s.y)>.86)base=vec3(.9,.95,1.);base=mix(base,vec3(.95),smoothstep(.55,.72,cloud)*.8);}
  else if(kind==4){vec2 d=b.xy;float m=0.;
    m=max(m,spot(d,vec3(-.30,.42,.26)));m=max(m,spot(d,vec3(.17,.40,.16)));m=max(m,spot(d,vec3(.38,.13,.21)));m=max(m,spot(d,vec3(.70,.30,.11)));
    m=max(m,spot(d,vec3(.60,-.10,.15)));m=max(m,spot(d,vec3(.42,-.28,.10)));m=max(m,spot(d,vec3(-.16,-.33,.17)));m=max(m,spot(d,vec3(-.58,.08,.33)));
    m=max(m,spot(d,vec3(-.46,-.38,.10)));m=max(m,spot(d,vec3(.02,.72,.10)*vec3(1.,1.,1.)));m=max(m,spot(d,vec3(.05,.18,.07)));
    float g=fbm(vec3(q*9.,vk.z));base=vec3(.78,.77,.73)*(.86+.22*g);base=mix(base,vec3(.47,.48,.48)*(.9+.2*g),m*.62);
    base+=.25*(1.-smoothstep(.0,.05,length(d-vec2(-.15,-.72))));}
  else if(kind==5){float g=fbm(sp*2.);base=vcol*(.75+.4*g);}
  else if(kind==6){float g=fbm(sp*1.4);base=vcol*(.6+.5*g);float rim=pow(1.-nrm.z,2.);gl_FragColor=vec4((base*.45+vcol*rim)*vk.w,(.30+.6*rim)*vk.w);return;}
  else if(kind==7){float g=fbm(sp*1.2);base=vcol*(.85+.25*g);}
  vec3 L=normalize(vlit);float d=dot(nrm,L);float lit=emit>0.?1.:smoothstep(-.06,.22,d)*(.18+.82*max(d,0.))+.035;
  if(emit<=0.&&kind!=4)lit+=.12*pow(1.-nrm.z,3.)*smoothstep(-.3,.3,d);
  // Night sides fade toward transparency, as in the rest of the hologram deck.
  vec3 col=base*lit;float a=vk.w*(emit>0.?1.:mix(.2,1.,smoothstep(-.15,.25,d)));gl_FragColor=vec4(col*a,a);}`;

  function compile(gl,vs,fs){
    const prog=gl.createProgram();
    for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
      const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh));
      gl.attachShader(prog,sh);
    }
    gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(prog));
    return prog;
  }
  // Expand polylines into feathered quads: x,y,r,g,b,a,edge per vertex.
  function strokeVertices(strokes,ratio){
    const out=[];
    for(const s of strokes){
      const pts=s.points;if(!pts||pts.length<2)continue;
      const w=(s.width||1)*ratio*.5+.75,[r,g,b,a]=s.color,count=s.closed?pts.length:pts.length-1;
      for(let i=0;i<count;i++){
        const p=pts[i],q=pts[(i+1)%pts.length];
        if(!p||!q)continue;
        const x0=p[0]*ratio,y0=p[1]*ratio,x1=q[0]*ratio,y1=q[1]*ratio;
        let dx=x1-x0,dy=y1-y0;const len=Math.hypot(dx,dy);if(len<1e-3)continue;
        const ax=-dy/len*w,ay=dx/len*w,ex=dx/len*w*.5,ey=dy/len*w*.5;
        const A=[x0+ax-ex,y0+ay-ey,1],B=[x0-ax-ex,y0-ay-ey,-1],C=[x1+ax+ex,y1+ay+ey,1],D=[x1-ax+ex,y1-ay+ey,-1];
        for(const v of [A,B,C,C,B,D])out.push(v[0],v[1],r,g,b,p[2]??a,v[2]);
      }
    }
    return new Float32Array(out);
  }
  function make(){
    const canvas=document.createElement('canvas');
    let gl=null;
    if(!/[?&]renderer=canvas\b/.test(location.search)){
      try{gl=canvas.getContext('webgl',{premultipliedAlpha:true,alpha:true,antialias:true,preserveDrawingBuffer:true});}catch{gl=null;}
    }
    let ratio=1,width=0,height=0;
    if(gl){
      try{
        const progs={stroke:compile(gl,vertexStroke,fragmentStroke),point:compile(gl,vertexPoint,fragmentPoint),sphere:compile(gl,vertexSphere,fragmentSphere)};
        const buffer=gl.createBuffer();
        const bind=(prog,layout)=>{
          gl.useProgram(prog);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
          const stride=layout.reduce((a,[,n])=>a+n,0)*4;let offset=0;
          for(const [name,n] of layout){const loc=gl.getAttribLocation(prog,name);if(loc>=0){gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,n,gl.FLOAT,false,stride,offset);}offset+=n*4;}
          gl.uniform2f(gl.getUniformLocation(prog,'v'),canvas.width,canvas.height);
        };
        const disable=prog=>{const n=gl.getProgramParameter(prog,gl.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++)gl.disableVertexAttribArray(gl.getAttribLocation(prog,gl.getActiveAttrib(prog,i).name));};
        const draw=(prog,layout,data,modeName)=>{
          if(!data.length)return;bind(prog,layout);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STREAM_DRAW);
          gl.drawArrays(gl[modeName],0,data.length/layout.reduce((a,[,n])=>a+n,0));disable(prog);
        };
        const maxPoint=gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE)[1]||64;
        return {
          canvas,webgl:true,
          begin(w,h,r){ratio=r;width=w;height=h;const pw=Math.max(1,Math.round(w*r)),ph=Math.max(1,Math.round(h*r));
            if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph;}
            gl.viewport(0,0,pw,ph);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);},
          strokes(list){draw(progs.stroke,[['p',2],['c',4],['e',1]],strokeVertices(list,ratio),'TRIANGLES');},
          points(list){const out=new Float32Array(list.length*7);let i=0;
            for(const p of list){out.set([p.x*ratio,p.y*ratio,...p.color,Math.min(maxPoint,p.size*ratio)],i);i+=7;}
            draw(progs.point,[['p',2],['c',4],['s',1]],out,'POINTS');},
          spheres(list){const out=[];
            for(const s of list){
              const glow=s.glow||1,R=s.r*glow*ratio,cx=s.x*ratio,cy=s.y*ratio,kind=SPHERE_KINDS[s.kind]??1,[lx,ly,lz]=s.light||[0,0,1];
              const c=s.color||[1,1,1];
              for(const [u,v] of [[-1,-1],[1,-1],[-1,1],[-1,1],[1,-1],[1,1]])
                out.push(cx+u*R,cy+v*R,u,-v,kind,glow,s.seed||0,s.alpha??1,c[0],c[1],c[2],lx,ly,lz,s.spin||0,s.tilt||0,s.detail||0);
            }
            draw(progs.sphere,[['p',2],['q',2],['k',4],['col',3],['lit',3],['x',3]],new Float32Array(out),'TRIANGLES');},
          end(){gl.flush();},
          release(){gl.getExtension('WEBGL_lose_context')?.loseContext();}
        };
      }catch(error){console.warn('Station WebGL unavailable, using Canvas 2D',error);gl=null;}
    }
    // Canvas 2D fallback with the same interface.
    const c2=canvas.getContext('2d');
    const css=(c,a=1)=>'rgba('+Math.round(c[0]*255)+','+Math.round(c[1]*255)+','+Math.round(c[2]*255)+','+(a*(c[3]??1)).toFixed(3)+')';
    return {
      canvas,webgl:false,
      begin(w,h,r){ratio=r;width=w;height=h;const pw=Math.max(1,Math.round(w*r)),ph=Math.max(1,Math.round(h*r));
        if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph;}
        c2.setTransform(r,0,0,r,0,0);c2.clearRect(0,0,w,h);c2.globalCompositeOperation='lighter';},
      strokes(list){c2.globalCompositeOperation='source-over';
        for(const s of list){if(!s.points||s.points.length<2)continue;c2.strokeStyle=css(s.color);c2.lineWidth=s.width||1;c2.beginPath();let pen=false;
          for(const p of s.points){if(!p){pen=false;continue;}if(pen)c2.lineTo(p[0],p[1]);else c2.moveTo(p[0],p[1]);pen=true;}
          if(s.closed)c2.closePath();c2.stroke();}},
      points(list){c2.globalCompositeOperation='lighter';for(const p of list){c2.fillStyle=css(p.color);const r=Math.max(.5,p.size*.28);c2.beginPath();c2.arc(p.x,p.y,r,0,7);c2.fill();}},
      spheres(list){c2.globalCompositeOperation='source-over';
        for(const s of list){const c=s.color||[1,1,1],[lx,ly]=s.light||[0,0,1];
          if(s.kind==='sun'){const g=c2.createRadialGradient(s.x,s.y,0,s.x,s.y,s.r*(s.glow||1));g.addColorStop(0,'#fff2c8');g.addColorStop(1/(s.glow||1),'#ffb347');g.addColorStop(1,'#ffb34700');c2.fillStyle=g;}
          else{const g=c2.createRadialGradient(s.x+lx*s.r*.5,s.y-ly*s.r*.5,s.r*.1,s.x,s.y,s.r);g.addColorStop(0,css([...c,1]));g.addColorStop(1,css([c[0]*.15,c[1]*.15,c[2]*.15,1]));c2.fillStyle=g;}
          c2.globalAlpha=s.alpha??1;c2.beginPath();c2.arc(s.x,s.y,s.kind==='sun'?s.r*(s.glow||1):s.r,0,7);c2.fill();c2.globalAlpha=1;}},
      end(){},release(){}
    };
  }
  return {make};
})();
