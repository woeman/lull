// Mathematics station: surfaces z = f(x, y) with level curves and slices,
// the five Platonic solids, conic sections cut from a double cone, and the
// two ideas of calculus (slope and area). Loaded with station-gl.js the
// first time the station opens. Everything is computed here; there is no data file.
//
// Sources
//  Surfaces, critical points, contour lines: OpenStax Calculus Volume 3 (Strang and Herman), ch. 4, CC BY-NC-SA 4.0.
//  Platonic solids, Euler's formula, dihedral angles: Euclid, Elements book XIII; H. S. M. Coxeter, Regular Polytopes (1973), table I.
//  Conic sections and eccentricity: OpenStax Precalculus 2e, ch. 10 (CC BY 4.0); Apollonius of Perga, Conics.
//  Derivative and integral: OpenStax Calculus Volume 1, ch. 3 and 5 (CC BY-NC-SA 4.0).
(globalThis.lullStations??={}).mathematics=(()=>{
  const TURN=Math.PI*2,DEG=Math.PI/180,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const OPENSTAX=(book,url)=>'<a href="https://openstax.org/details/books/'+url+'" target="_blank" rel="noopener">OpenStax '+book+'</a>';

  // ---- Surfaces: [formula, f, half-width of the domain, text] ----
  const SURFACES={
    'Paraboloid':{formula:'z = x² + y²',f:(x,y)=>x*x+y*y,d:1.6,point:'One minimum, at the origin',
      text:'A bowl. Every slice through the middle is a parabola and every level curve is a circle. Spin a parabola about its axis and you get this shape, which is why satellite dishes and car headlights use it: it sends parallel rays to a single focus.'},
    'Saddle':{formula:'z = x² − y²',f:(x,y)=>x*x-y*y,d:1.6,point:'A saddle point at the origin',
      text:'Along the x-direction the origin is a minimum; along the y-direction it is a maximum. A point like this is a saddle point: the surface is flat there but it is neither a peak nor a pit. This hyperbolic paraboloid is also made of straight lines, two through every point.'},
    'Ripple':{formula:'z = sin(r) / r,  r = √(x² + y²)',f:(x,y)=>{const r=Math.hypot(x,y);return r<1e-6?1:Math.sin(r)/r;},d:12,point:'A peak at the origin with value 1',
      text:'Rings that fade with distance, like a stone dropped into a pond. At the origin the formula reads 0 ÷ 0, but as r shrinks sin(r)/r gets closer and closer to 1: a limit fills the gap.'},
    'Bell':{formula:'z = e^−(x² + y²)',f:(x,y)=>Math.exp(-(x*x+y*y)),d:2.4,point:'One maximum, at the origin',
      text:'The two-dimensional bell curve of the normal distribution, used to describe measurement errors and many natural variations. The volume under the whole surface is exactly π.'},
    'Monkey saddle':{formula:'z = x³ − 3xy²',f:(x,y)=>x*x*x-3*x*y*y,d:1.3,point:'A flat point at the origin that is neither a peak nor a saddle',
      text:'Three hills and three valleys meet at the origin: room for a monkey’s two legs and its tail. The surface is flat at the origin, but the usual second-derivative test cannot classify the point.'}
  };

  // ---- Platonic solids, built from their vertices; faces come from the convex hull ----
  const PHI=(1+Math.sqrt(5))/2;
  const signs=(...v)=>{let out=[[]];for(const c of v)out=out.flatMap(p=>c===0?[[...p,0]]:[[...p,c],[...p,-c]]);return out;};
  const cyc=v=>[[v[0],v[1],v[2]],[v[1],v[2],v[0]],[v[2],v[0],v[1]]];
  const SOLIDS={
    'Tetrahedron':{verts:[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]],face:'Triangle',meet:3,dihedral:'70.53°',dual:'Tetrahedron',element:'fire',
      text:'Four triangles, the simplest solid with flat faces. It is its own dual: joining the centres of its faces gives another tetrahedron.'},
    'Cube':{verts:signs(1,1,1),face:'Square',meet:3,dihedral:'90°',dual:'Octahedron',element:'earth',
      text:'Six squares. It is the only Platonic solid that fills space with no gaps, which is why boxes, bricks and dice are cubes.'},
    'Octahedron':{verts:cyc([1,0,0]).flatMap(v=>signs(...v)),face:'Triangle',meet:4,dihedral:'109.47°',dual:'Cube',element:'air',
      text:'Eight triangles, like two square pyramids joined at their bases. Crystals of diamond, fluorite and magnetite often grow in this shape.'},
    'Dodecahedron':{verts:[...signs(1,1,1),...cyc([0,1/PHI,PHI]).flatMap(v=>signs(...v))],face:'Pentagon',meet:3,dihedral:'116.57°',dual:'Icosahedron',element:'the heavens',
      text:'Twelve regular pentagons. Its coordinates involve the golden ratio φ = (1 + √5) / 2 ≈ 1.618.'},
    'Icosahedron':{verts:cyc([0,1,PHI]).flatMap(v=>signs(...v)),face:'Triangle',meet:5,dihedral:'138.19°',dual:'Dodecahedron',element:'water',
      text:'Twenty triangles, five at every corner. Many viruses build their protein shells (capsids) with icosahedral symmetry.'}
  };
  function hull(verts){
    const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
    const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
    const faces=[],seen=new Set();
    for(let i=0;i<verts.length;i++)for(let j=i+1;j<verts.length;j++)for(let k=j+1;k<verts.length;k++){
      let n=cross(sub(verts[j],verts[i]),sub(verts[k],verts[i]));const len=Math.hypot(...n);if(len<1e-9)continue;n=n.map(v=>v/len);
      const d=dot(n,verts[i]);let above=0,below=0;const on=[];
      verts.forEach((v,m)=>{const s=dot(n,v)-d;if(s>1e-6)above++;else if(s<-1e-6)below++;else on.push(m);});
      if(above&&below)continue;
      if(above)n=n.map(v=>-v);
      const key=on.join(',');if(seen.has(key))continue;seen.add(key);
      const c=on.reduce((a,m)=>a.map((v,q)=>v+verts[m][q]/on.length),[0,0,0]),u=sub(verts[on[0]],c),w=cross(n,u);
      on.sort((a,b)=>{const pa=sub(verts[a],c),pb=sub(verts[b],c);return Math.atan2(dot(pa,w),dot(pa,u))-Math.atan2(dot(pb,w),dot(pb,u));});
      faces.push({idx:on,n,c});
    }
    const edges=new Set();for(const f of faces)f.idx.forEach((a,q)=>{const b=f.idx[(q+1)%f.idx.length];edges.add(Math.min(a,b)+'-'+Math.max(a,b));});
    return {faces,edges:[...edges].map(e=>e.split('-').map(Number))};
  }
  for(const s of Object.values(SOLIDS)){const r=Math.hypot(...s.verts[0]);s.verts=s.verts.map(v=>v.map(c=>c/r));Object.assign(s,hull(s.verts));}

  // ---- Conic sections ----
  const HALF=30*DEG; // half-angle of the cone
  const CONICS={
    'Circle':{text:'The plane is level, at right angles to the cone’s axis. Every point is the same distance from the centre.',equation:'x² + y² = r²',e:'0',seen:'Wheels, ripples, and the cross-section of any round pipe.'},
    'Ellipse':{text:'The plane is tilted, but less steeply than the side of the cone, so it cuts all the way round one half of the cone.',equation:'x²/a² + y²/b² = 1',e:'Between 0 and 1',seen:'Planets, moons and comets travel in ellipses with the Sun or planet at one focus (Kepler’s first law).'},
    'Parabola':{text:'The plane is exactly as steep as the side of the cone, so the curve never closes.',equation:'y = ax²',e:'Exactly 1',seen:'A thrown ball or a jet of water follows a parabola when air resistance is small.'},
    'Hyperbola':{text:'The plane is steeper than the side of the cone, so it cuts both halves and makes two separate branches.',equation:'x²/a² − y²/b² = 1',e:'Greater than 1',seen:'A spacecraft swinging past a planet fast enough to escape follows one branch of a hyperbola.'}
  };
  const conicFor=tilt=>{const crit=90-HALF/DEG;return tilt<.5?'Circle':Math.abs(tilt-crit)<.5?'Parabola':tilt<crit?'Ellipse':'Hyperbola';};

  // ---- Calculus ----
  const FUNCTIONS={
    'x²':{f:x=>x*x,df:x=>2*x,dname:'2x',a:0,b:2,area:'8/3 ≈ 2.667',exact:8/3,x0:1,range:[-.3,2.3],y:[-.5,4.6]},
    'sin x':{f:Math.sin,df:Math.cos,dname:'cos x',a:0,b:Math.PI,area:'2',exact:2,x0:1,range:[-.3,3.5],y:[-1.2,1.3]},
    '1/x':{f:x=>1/x,df:x=>-1/(x*x),dname:'−1/x²',a:1,b:Math.E,area:'1 (this is why the natural logarithm of e is 1)',exact:1,x0:1.5,range:[.3,3.2],y:[-.3,3.4]}
  };

  function mount(api){
    const {box,action}=api,kit=globalThis.lullStationGL,renderer=kit.make(),flatView=kit.flatView();
    const state={view:'surface',surface:'Saddle',slice:0,solid:'Dodecahedron',dual:false,tilt:30,offset:.6,fn:'x²',calc:'slope',x0:null,n:8,yaw:.7,pitch:-.45,zoom:1,idle:0};
    let canvas=null,infoBox=null,size=[1,1];
    const repaint=()=>api.repaint();
    // Projected points carry a depth in slot 2, which the renderer would read as alpha: pass x and y only.
    const strokes2d=list=>renderer.strokes(list.map(s=>({...s,points:s.points.map(p=>p&&[p[0],p[1]])})));
    const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
    function rail(){
      const c=api.controls;c.replaceChildren();
      for(const [key,label] of [['surface','Surfaces'],['solid','Platonic solids'],['conic','Conic sections'],['calc','Calculus']]){
        const b=action(label,()=>{if(state.view!==key)api.fade(()=>{state.view=key;build();});});b.dataset.maths=key;b.setAttribute('aria-pressed',String(state.view===key));c.append(b);
      }
    }
    function credit(html){const p=box('p','physics-note');p.innerHTML=html;return p;}
    function slider(text,min,max,step,value,input){
      const label=box('label','physics-range'),out=box('output','');const r=box('input','');r.type='range';r.min=min;r.max=max;r.step=step;r.value=value;
      r.oninput=()=>{out.textContent=input(Number(r.value))??'';repaint();};out.textContent=input(Number(value),true)??'';
      label.append(box('span','',text),r,out);return label;
    }
    function select(text,options,value,change){
      const pick=box('select','');pick.setAttribute('aria-label',text);for(const o of options)pick.append(new Option(o,o));pick.value=value;
      pick.onchange=()=>change(pick.value);const label=box('label','physics-range');label.append(box('span','',text),pick);return label;
    }
    function build(){
      rail();
      api.dossier('Mathematics',{surface:'Surfaces in three dimensions',solid:'The Platonic solids',conic:'Conic sections',calc:'Slope and area'}[state.view],'<div class="physics-record astro-record"></div>');
      const panel=api.dossierEl.querySelector('.astro-record');
      ({surface:panelSurface,solid:panelSolid,conic:panelConic,calc:panelCalc})[state.view](panel);
      const hint={surface:'Surface · drag to turn',solid:'Platonic solid · drag to turn',conic:'Double cone · drag to turn',calc:'Graph · drag to move the point'}[state.view];
      api.label(hint);
      const draw={surface:drawSurface,solid:drawSolid,conic:drawConic,calc:drawCalc}[state.view];
      const FLAT=state.view==='calc';if(state.view!==flatView.for){Object.assign(flatView,kit.flatView(),{for:state.view});}
      canvas=api.projection('station-view mathematics',hint,(g,w,h,t)=>{
        size=[w,h];if(FLAT){g.save();g.translate(-w/2,-h/2);kit.flatPaint(g,w,h,t,renderer,flatView,(W,H,tt)=>draw(W,H,tt));g.restore();return;}
        renderer.begin(w,h,Math.min(2,devicePixelRatio||1));
        g.save();g.translate(-w/2,-h/2);const overlay=draw(w,h,t);renderer.end();g.drawImage(renderer.canvas,0,0,w,h);overlay?.(g);g.restore();
      });
      canvas.tabIndex=0;
      const flat=state.view==='calc';
      const tapAt=flat?(x)=>{const F=FUNCTIONS[state.fn],w=canvas.clientWidth*flatView.z;state.x0=clamp(F.range[0]+(x-w*.1)/(w*.8)*(F.range[1]-F.range[0]),F.range[0]+.05,F.range[1]-.05);syncCalc();repaint();}:null;
      if(FLAT){kit.flatGestures(canvas,flatView,{repaint,tap:tapAt,turn:(dx)=>{const F=FUNCTIONS[state.fn],span=F.range[1]-F.range[0];state.x0=clamp(state.x0+dx*span/(canvas.clientWidth*.8),F.range[0]+.05,F.range[1]-.05);syncCalc();}});return;}
      kit.gestures(canvas,{repaint,
        turn:flat?(dx)=>{const F=FUNCTIONS[state.fn],span=F.range[1]-F.range[0];state.x0=clamp(state.x0+dx*span/(canvas.clientWidth*.8),F.range[0]+.05,F.range[1]-.05);syncCalc();}
          :(dx,dy)=>{state.yaw+=dx*.01;state.pitch=clamp(state.pitch+dy*.008,-1.4,1.4);state.idle=performance.now();},
        zoom:flat?null:f=>{state.zoom=clamp(state.zoom*f,.6,2.6);},
        tap:tapAt});
    }
    function camera(w,h,scale){
      if(!still()&&performance.now()-state.idle>5000)state.yaw+=.003;
      const cy=Math.cos(state.yaw),sy=Math.sin(state.yaw),cp=Math.cos(state.pitch),sp=Math.sin(state.pitch),S=scale*state.zoom,cx=w/2,cyy=h*.43;
      // World axes: x right, y into the screen, z up. Returns [screen x, screen y, depth (towards viewer +)].
      const rot=([x,y,z])=>{const x1=x*cy-y*sy,y1=x*sy+y*cy;return [x1,z*cp+y1*sp,-y1*cp+z*sp];};
      return Object.assign(v=>{const [x1,z1,d]=rot(v),k=4/(4-d);return [cx+x1*S*k,cyy-z1*S*k,d];},{rot});
    }
    const heat=v=>{v=clamp(v,0,1);return [.15+.85*Math.min(1,v*1.6),.45+.5*Math.sin(v*Math.PI*.9),1-.75*v];};

    // ---- Surfaces ----
    function panelSurface(panel){
      panel.append(box('p','physics-guide','A function of two inputs, z = f(x, y), makes a surface: each point (x, y) on the floor gets a height z. The rings on the floor are level curves, joining points of equal height, just like the contour lines on a hiking map.'));
      panel.append(select('Surface',Object.keys(SURFACES),state.surface,v=>{state.surface=v;state.slice=0;api.fade(build);}));
      infoBox=box('div','astro-info');panel.append(infoBox);
      const S=SURFACES[state.surface];
      panel.append(slider('Slice at y =',-1,1,.02,state.slice,(v,first)=>{state.slice=v;return fmt(v*S.d);}));
      panel.append(box('p','physics-note','The gold curve is a slice: fix y and the surface becomes an ordinary graph of z against x. Calculus in several variables works by taking slices like this.'));
      panel.append(credit('Surfaces and level curves: '+OPENSTAX('Calculus Volume 3','calculus-volume-3')+', chapter 4.'));
      infoBox.replaceChildren(box('h3','astro-name',state.surface));
      infoBox.insertAdjacentHTML('beforeend',api.facts({'Equation':S.formula,'Special point':S.point,'Shown for':'−'+fmt(S.d)+' ≤ x, y ≤ '+fmt(S.d)}));
      infoBox.append(box('p','physics-guide',S.text));
      api.note('surface:'+state.surface,state.surface);
    }
    const fmt=v=>{const r=Math.round(v*100)/100;return (r<0?'−':'')+String(Math.abs(r));};
    function drawSurface(w,h){
      const S=SURFACES[state.surface],N=36,cam=camera(w,h,Math.min(w,h)*.29),grid=[];
      let lo=Infinity,hi=-Infinity;
      for(let i=0;i<=N;i++){grid[i]=[];for(let j=0;j<=N;j++){const x=(i/N*2-1)*S.d,y=(j/N*2-1)*S.d,z=S.f(x,y);grid[i][j]=z;lo=Math.min(lo,z);hi=Math.max(hi,z);}}
      const Z=z=>((z-lo)/(hi-lo||1))*1.2-.45,floor=-.75,P=(i,j)=>[i/N*2-1,j/N*2-1,Z(grid[i][j])];
      const strokes=[],labels=[];
      // Floor frame and contour lines (marching squares).
      strokes.push({points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>cam([x,y,floor])),color:[.6,.9,.8,.35],width:1,closed:true});
      for(let k=1;k<10;k++){
        const level=lo+(hi-lo)*k/10,col=[...heat(k/10),.75];
        for(let i=0;i<N;i++)for(let j=0;j<N;j++){
          const c=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]],pts=[];
          for(let e=0;e<4;e++){const [a,b]=[c[e],c[(e+1)%4]],za=grid[a[0]][a[1]],zb=grid[b[0]][b[1]];
            if((za<level)!==(zb<level)){const u=(level-za)/(zb-za);pts.push([(a[0]+(b[0]-a[0])*u)/N*2-1,(a[1]+(b[1]-a[1])*u)/N*2-1]);}}
          for(let q=0;q+1<pts.length;q+=2)strokes.push({points:[cam([...pts[q],floor]),cam([...pts[q+1],floor])],color:col,width:1.2});
        }
      }
      // Mesh lines coloured by height; nearer lines are brighter.
      for(let i=0;i<=N;i+=2)for(const dir of [0,1]){
        const pts=[];for(let j=0;j<=N;j++)pts.push(dir?P(j,i):P(i,j));
        for(let q=0;q<pts.length-1;q++){const a=pts[q],b=pts[q+1],v=((a[2]+b[2])/2+.45)/1.2,A=cam(a),B=cam(b),near=clamp(.55+(A[2]+B[2])*.25,.25,1);
          strokes.push({points:[A,B],color:[...heat(v),.85*near],width:1.3});}
      }
      // Axes through the origin of the domain.
      const axis=[[[-1.15,0,floor],[1.15,0,floor],'x'],[[0,-1.15,floor],[0,1.15,floor],'y'],[[0,0,floor],[0,0,.95],'z']];
      for(const [a,b,name] of axis){const A=cam(a),B=cam(b);strokes.push({points:[A,B],color:[1,.95,.85,.55],width:1.2});labels.push([name,B[0],B[1]-10,false]);}
      // The slice y = c.
      const slice=[];for(let i=0;i<=N;i++){const x=(i/N*2-1)*S.d,y=state.slice*S.d;slice.push(cam([i/N*2-1,state.slice,Z(S.f(x,y))]));}
      strokes.push({points:slice,color:[1,.82,.45,1],width:3});
      strokes.push({points:[[-1,state.slice,floor],[1,state.slice,floor]].map(cam),color:[1,.82,.45,.5],width:1.2});
      strokes2d(strokes);
      return g=>kit.labels(g,labels,'700 12px ui-monospace, SFMono-Regular, Menlo, monospace',{chip:true});
    }

    // ---- Platonic solids ----
    function panelSolid(panel){
      panel.append(box('p','physics-guide','A Platonic solid has identical regular polygons for faces, with the same number meeting at every corner. There are exactly five. The angles meeting at a corner must add up to less than 360°, or the corner would lie flat; only five combinations of triangles, squares and pentagons pass that test.'));
      const row=box('div','physics-buttons');
      for(const name of Object.keys(SOLIDS)){const b=action(name,()=>{state.solid=name;api.fade(build);});b.setAttribute('aria-pressed',String(state.solid===name));row.append(b);}
      panel.append(row);
      infoBox=box('div','astro-info');panel.append(infoBox);
      const s=SOLIDS[state.solid],V=s.verts.length,E=s.edges.length,F=s.faces.length;
      infoBox.replaceChildren(box('h3','astro-name',state.solid));
      infoBox.insertAdjacentHTML('beforeend',api.facts({'Faces':F+' '+s.face.toLowerCase()+'s','Edges':String(E),'Corners (vertices)':V+', with '+s.meet+' faces at each','Angle between faces':s.dihedral,'Dual':s.dual,'Euler’s formula':V+' − '+E+' + '+F+' = '+(V-E+F)}));
      infoBox.append(box('p','physics-guide',s.text));
      const d=action('Show the dual',()=>{state.dual=!state.dual;d.setAttribute('aria-pressed',String(state.dual));repaint();});d.setAttribute('aria-pressed',String(state.dual));
      const r2=box('div','physics-buttons');r2.append(d);panel.append(r2);
      panel.append(box('p','physics-note','Euler’s formula, vertices − edges + faces = 2, holds for every solid without holes. The dual swaps faces and corners: put a point at the centre of each face and join neighbours. In the Timaeus, Plato matched these solids to the elements; this one stood for '+s.element+'.'));
      panel.append(credit('Euclid, <i>Elements</i> book XIII, proves there are only five. Angles: H. S. M. Coxeter, <i>Regular Polytopes</i>.'));
      api.note('solid:'+state.solid,state.solid);
    }
    function drawSolid(w,h){
      const s=SOLIDS[state.solid],cam=camera(w,h,Math.min(w,h)*.33),light=[-.45,.35,.82];
      const scr=s.verts.map(v=>cam(v));
      // Depth of a face normal after rotation: transform the normal as a direction.
      const o=cam([0,0,0]);
      const faces=s.faces.map(f=>{const n=cam.rot(f.n),c=cam.rot(f.c);return {f,depth:c[2],facing:-n[0]*c[0]-n[1]*c[1]+n[2]*(4-c[2])};}).sort((a,b)=>a.depth-b.depth);
      const fills=[],strokes=[];
      for(const {f,facing} of faces){
        if(facing<=0)continue;
        // Shade by how directly the face points at the light (in camera space).
        const [nx,ny,nz]=cam.rot(f.n),lam=clamp(nx*light[0]+ny*light[1]+nz*light[2],0,1),k=.28+.72*lam;
        fills.push({points:f.idx.map(i=>[scr[i][0],scr[i][1]]),color:[.30*k+.08,.62*k+.1,.70*k+.12,.92],pattern:0});
      }
      // Hidden edges faint, visible edges bright.
      const visible=new Set();for(const {f,facing} of faces)if(facing>0)f.idx.forEach((a,q)=>{const b=f.idx[(q+1)%f.idx.length];visible.add(Math.min(a,b)+'-'+Math.max(a,b));});
      for(const [a,b] of s.edges){const on=visible.has(a+'-'+b);strokes.push({points:[scr[a],scr[b]],color:on?[.85,1,.95,.95]:[.6,.9,.8,.22],width:on?1.8:1});}
      strokes2d(strokes.filter(x=>x.width<1.5));renderer.fills(fills);strokes2d(strokes.filter(x=>x.width>=1.5));
      const points=s.verts.map((v,i)=>({x:scr[i][0],y:scr[i][1],size:scr[i][2]>o[2]?9:5,color:[1,.86,.55,scr[i][2]>o[2]?1:.35]}));
      if(state.dual){
        // Dual: one vertex at each face centre, joined across every shared edge.
        const D=s.faces.map(f=>cam(f.c.map(v=>v*1.0))),dual=[];
        for(let i=0;i<s.faces.length;i++)for(let j=i+1;j<s.faces.length;j++){const shared=s.faces[i].idx.filter(v=>s.faces[j].idx.includes(v)).length;if(shared===2)dual.push({points:[D[i],D[j]],color:[1,.75,.35,.95],width:2});}
        strokes2d(dual);for(const p of D)points.push({x:p[0],y:p[1],size:8,color:[1,.7,.3,1]});
      }
      renderer.points(points);
    }

    // ---- Conic sections ----
    function panelConic(panel){
      panel.append(box('p','physics-guide','Slice a double cone with a flat plane and the edge of the cut is a conic section. Tilt the plane to move through all four. The Greek mathematician Apollonius of Perga named the ellipse, parabola and hyperbola about 2,200 years ago.'));
      const crit=90-HALF/DEG;
      panel.append(slider('Tilt of the plane',0,90,1,state.tilt,(v,first)=>{state.tilt=Math.abs(v-crit)<1.5?crit:v;showConic(first);return Math.round(state.tilt)+'°';}));
      const row=box('div','physics-buttons');
      for(const [name,t] of [['Circle',0],['Ellipse',30],['Parabola',crit],['Hyperbola',80]]){const b=action(name,()=>{state.tilt=t;const r=panel.querySelector('input[type=range]');r.value=t;r.dispatchEvent(new Event('input'));});row.append(b);}
      panel.append(row);
      infoBox=box('div','astro-info');panel.append(infoBox);
      panel.append(box('p','physics-note','Eccentricity e measures how stretched a conic is: e = sin(tilt) ÷ cos(cone half-angle). This cone’s sides make 30° with its axis, so the parabola comes at a tilt of exactly 60°.'));
      panel.append(credit('Conic sections and eccentricity: '+OPENSTAX('Precalculus 2e','precalculus-2e')+' (CC BY 4.0), chapter 10.'));
      showConic(true);
    }
    let lastConic=null;
    function showConic(force){
      const name=conicFor(state.tilt);if(!infoBox||(!force&&name===lastConic)){updateE();return;}lastConic=name;const c=CONICS[name];
      infoBox.replaceChildren(box('h3','astro-name',name));
      infoBox.insertAdjacentHTML('beforeend',api.facts({'Standard equation':c.equation,'Eccentricity':c.e,'Here':'e = <span class="maths-e"></span>'}));
      infoBox.append(box('p','physics-guide',c.text),box('p','physics-note',c.seen));
      updateE();api.note('conic:'+name,name);
    }
    function updateE(){const el=infoBox?.querySelector('.maths-e');if(el)el.textContent=(Math.sin(state.tilt*DEG)/Math.cos(HALF)).toFixed(3);}
    function drawConic(w,h){
      const cam=camera(w,h,Math.min(w,h)*.25),H=1.25,R=H*Math.tan(HALF),strokes=[];
      // Cone: two nappes meeting at the origin, axis along z.
      for(let k=0;k<24;k++){const a=k/24*TURN,top=cam([R*Math.cos(a),R*Math.sin(a),H]),bot=cam([-R*Math.cos(a),-R*Math.sin(a),-H]),near=clamp(.5+(top[2]+bot[2])*.15,.2,.8);
        strokes.push({points:[bot,cam([0,0,0]),top],color:[.55,.85,.95,.35*near+.1],width:1});}
      for(const z of [-H,-H*.5,H*.5,H]){const pts=[];for(let k=0;k<=64;k++){const a=k/64*TURN,r=Math.abs(z)*Math.tan(HALF);pts.push(cam([r*Math.cos(a),r*Math.sin(a),z]));}strokes.push({points:pts,color:[.55,.85,.95,.4],width:1});}
      // Cutting plane: through (0, 0, offset), tilted about the x axis.
      const t=state.tilt*DEG,n=[0,-Math.sin(t),Math.cos(t)],d=state.offset*Math.cos(t),u=[1,0,0],v=[0,Math.cos(t),Math.sin(t)],c0=[0,0,state.offset];
      const corner=(a,b)=>cam([c0[0]+u[0]*a+v[0]*b,c0[1]+u[1]*a+v[1]*b,c0[2]+u[2]*a+v[2]*b]);
      const S=1.5,quad=[corner(-S,-S),corner(S,-S),corner(S,S),corner(-S,S)];
      renderer.fills([{points:quad.map(p=>[p[0],p[1]]),color:[.95,.75,.35,.14],pattern:0}]);
      strokes.push({points:quad,color:[1,.82,.5,.55],width:1.2,closed:true});
      // Intersection: along each generator p = s·g, solve n·p = d.
      const curve=[];let run=[];
      for(let k=0;k<=360;k++){
        const a=k/360*TURN,g=[Math.sin(HALF)*Math.cos(a),Math.sin(HALF)*Math.sin(a),Math.cos(HALF)],den=n[0]*g[0]+n[1]*g[1]+n[2]*g[2];
        const s=Math.abs(den)<1e-6?Infinity:d/den,p=g.map(x=>x*s);
        const ok=Math.abs(p[2])<=H&&Math.abs((p[0]-c0[0])*u[0]+(p[1]-c0[1])*u[1]+(p[2]-c0[2])*u[2])<=S*1.01;
        // Points on the far branch come from negative s (the lower cone); break the line where it jumps.
        if(ok&&(!run.length||Math.sign(s)===run.sign)){run.push(cam(p));run.sign=Math.sign(s);}
        else{if(run.length>1)curve.push(run);run=ok?Object.assign([cam(p)],{sign:Math.sign(s)}):[];}
      }
      if(run.length>1)curve.push(run);
      // Join the ends of a closed curve (circle or ellipse).
      if(curve.length===2&&conicFor(state.tilt)!=='Hyperbola'&&curve[0].sign===curve[1].sign){curve[1].push(...curve[0]);curve.shift();}
      strokes2d(strokes);
      strokes2d(curve.map(pts=>({points:pts,color:[1,.86,.45,1],width:3.2})));
    }

    // ---- Calculus ----
    function panelCalc(panel){
      const F=FUNCTIONS[state.fn];if(state.x0===null||state.x0<F.range[0]||state.x0>F.range[1])state.x0=F.x0;
      panel.append(box('p','physics-guide','Calculus rests on two ideas. The derivative is the slope of a curve at a single point: how fast it is rising there. The integral is the area under a curve. The fundamental theorem of calculus says each undoes the other.'));
      const row=box('div','physics-buttons');
      for(const [key,text] of [['slope','Slope (derivative)'],['area','Area (integral)']]){const b=action(text,()=>{state.calc=key;api.fade(build);});b.setAttribute('aria-pressed',String(state.calc===key));row.append(b);}
      panel.append(row);
      panel.append(select('Function',Object.keys(FUNCTIONS).map(k=>'f(x) = '+k),'f(x) = '+state.fn,v=>{state.fn=v.slice(7);state.x0=null;api.fade(build);}));
      if(state.calc==='area')panel.append(slider('Rectangles',1,64,1,state.n,v=>{state.n=v;syncCalc();return String(v);}));
      infoBox=box('div','astro-info');panel.append(infoBox);
      panel.append(box('p','physics-note',state.calc==='slope'?'Drag across the graph to move the point. The gold line touches the curve there; its slope is the derivative. As the second point closes in, the slope of the chord through both points approaches the slope of the tangent: that limit is the definition of the derivative.':'Thin rectangles under the curve add up to an estimate of the area, a Riemann sum. More, thinner rectangles get closer; the exact area is the limit, which is the integral.'));
      panel.append(credit('Derivatives and integrals: '+OPENSTAX('Calculus Volume 1','calculus-volume-1')+', chapters 3 and 5.'));
      syncCalc();api.note('calc:'+(state.calc==='slope'?'derivative':'integral'),state.calc==='slope'?'The derivative':'The integral');
    }
    function syncCalc(){
      if(!infoBox)return;const F=FUNCTIONS[state.fn];
      if(state.calc==='slope'){
        infoBox.replaceChildren(box('h3','astro-name','f(x) = '+state.fn));
        infoBox.insertAdjacentHTML('beforeend',api.facts({'Derivative':'f′(x) = '+F.dname,'At the point':'x = '+state.x0.toFixed(2)+', f(x) = '+F.f(state.x0).toFixed(3),'Slope there':F.df(state.x0).toFixed(3)}));
      }else{
        const {a,b}=F,dx=(b-a)/state.n;let sum=0;for(let i=0;i<state.n;i++)sum+=F.f(a+(i+.5)*dx)*dx;
        infoBox.replaceChildren(box('h3','astro-name','Area under f(x) = '+state.fn));
        infoBox.insertAdjacentHTML('beforeend',api.facts({'From':'x = '+fmt(a)+' to x = '+(b===Math.PI?'π':b===Math.E?'e':fmt(b)),'Midpoint rectangles':state.n+' give '+sum.toFixed(4),'Exact integral':F.area,'Error':Math.abs(sum-F.exact).toExponential(1)}));
      }
    }
    function drawCalc(w,h){
      const F=FUNCTIONS[state.fn],[x0,x1]=F.range,[y0,y1]=F.y,L=w*.1,Rr=w*.9,T=h*.08,B=h*.76;
      const X=x=>L+(x-x0)/(x1-x0)*(Rr-L),Y=y=>B-(y-y0)/(y1-y0)*(B-T),strokes=[],fills=[],labels=[],points=[];
      // Axes and grid.
      for(let gx=Math.ceil(x0);gx<=x1;gx++)strokes.push({points:[[X(gx),T],[X(gx),B]],color:[.6,.9,.8,.12],width:1});
      for(let gy=Math.ceil(y0);gy<=y1;gy++)strokes.push({points:[[L,Y(gy)],[Rr,Y(gy)]],color:[.6,.9,.8,.12],width:1});
      strokes.push({points:[[L,Y(0)],[Rr,Y(0)]],color:[1,.95,.85,.6],width:1.3},{points:[[X(0),T],[X(0),B]],color:[1,.95,.85,.6],width:1.3});
      labels.push(['x',Rr+10,Y(0),false],['y',X(0),T-10,false]);
      for(let gx=Math.ceil(x0);gx<=x1;gx++)if(gx)labels.push([String(gx),X(gx),Y(0)+16,false,true]);
      if(state.calc==='area'){
        const {a,b}=F,dx=(b-a)/state.n;
        for(let i=0;i<state.n;i++){const xm=a+(i+.5)*dx,yv=F.f(xm);fills.push({points:[[X(a+i*dx),Y(0)],[X(a+(i+1)*dx),Y(0)],[X(a+(i+1)*dx),Y(yv)],[X(a+i*dx),Y(yv)]],color:[.95,.72,.30,.35],pattern:0});
          if(state.n<=32)strokes.push({points:[[X(a+i*dx),Y(0)],[X(a+i*dx),Y(yv)],[X(a+(i+1)*dx),Y(yv)],[X(a+(i+1)*dx),Y(0)]],color:[1,.82,.5,.8],width:1});}
      }
      const curve=[];for(let i=0;i<=300;i++){const x=x0+(x1-x0)*i/300,y=F.f(x);curve.push(y>=y0-1&&y<=y1+1?[X(x),Y(y)]:null);}
      renderer.fills(fills);strokes2d(strokes);
      strokes2d([{points:curve,color:[.45,.95,.85,1],width:2.8}]);
      if(state.calc==='slope'){
        const p=state.x0,yp=F.f(p),m=F.df(p),span=(x1-x0)*.35;
        strokes2d([{points:[[X(p-span),Y(yp-m*span)],[X(p+span),Y(yp+m*span)]],color:[1,.82,.45,1],width:2.2}]);
        // A chord to a nearby point, showing the limit.
        const hgap=.5,q=Math.min(x1,p+hgap);strokes2d([{points:[[X(p),Y(yp)],[X(q),Y(F.f(q))]],color:[.95,.6,.95,.7],width:1.4}]);
        points.push({x:X(p),y:Y(yp),size:14,color:[1,.86,.55,1]},{x:X(q),y:Y(F.f(q)),size:9,color:[.95,.6,.95,.9]});
        labels.push(['slope '+m.toFixed(2),X(p)+12,Y(yp)-22,true,false,'left']);
      }
      renderer.points(points);
      return g=>kit.labels(g,labels,'700 12px ui-monospace, SFMono-Regular, Menlo, monospace',{chip:true});
    }

    build();
    return {
      open(id){
        const [kind,...rest]=String(id).split(':'),key=rest.join(':');
        if(kind==='surface'&&SURFACES[key]){state.view='surface';state.surface=key;}
        else if(kind==='solid'&&SOLIDS[key]){state.view='solid';state.solid=key;}
        else if(kind==='conic'&&CONICS[key]){state.view='conic';state.tilt={Circle:0,Ellipse:30,Parabola:60,Hyperbola:80}[key];}
        else if(kind==='calc'){state.view='calc';state.calc=key==='integral'?'area':'slope';}
        build();
      },
      get webgl(){return renderer.webgl;},
      dispose(){renderer.release();}
    };
  }
  // Trackable: 5 surfaces, 5 solids, 4 conics, derivative and integral.
  return {mount,total:Object.keys(SURFACES).length+Object.keys(SOLIDS).length+Object.keys(CONICS).length+2,_test:{SOLIDS,conicFor}};
})();
