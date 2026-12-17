// Film station, four views:
//  - Frame rate: a walking figure and a bouncing ball played at 2 to 60 frames a second, with the film strip
//    of frames underneath, to show how still pictures become movement.
//  - Shot types: the same small scene filmed by a virtual camera from ten classic set-ups (wide shot,
//    close-up, low angle, Dutch angle…), with a side view showing where the camera stands.
//  - Screen shapes: one landscape framed in the aspect ratios of film and television history.
//  - Milestones: a board of landmark films from Muybridge’s horse to streaming.
// Loaded with station-gl.js, card-board.js and film-data.js the first time it opens.
//
// Sources: Encyclopaedia Britannica, the British Film Institute, the American Society of Cinematographers
// and the Library of Congress National Film Registry. Explanations are written for LULL.
(globalThis.lullStations??={}).film=(()=>{
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),RAD=Math.PI/180;
  const INK='#f2efe4',GOLD='#ffe0a8',MONO='ui-monospace, SFMono-Regular, Menlo, monospace',SERIF='Georgia, "Times New Roman", serif';
  const CREDIT='Written for LULL from Encyclopaedia Britannica, the British Film Institute, the American Society of Cinematographers and the Library of Congress National Film Registry.';
  const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- A tiny 3D scene for the virtual camera ----
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const l=Math.hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l];};
  const ellipse=(cx,cy,rx,ry,n=20,from=0,to=Math.PI*2)=>{const p=[];for(let k=0;k<=n;k++){const a=from+(to-from)*k/n;p.push([cx+Math.cos(a)*rx,cy+Math.sin(a)*ry]);}return p;};
  // A person as a flat cut-out standing at (ox, 0, oz), facing the camera (or seen from the back).
  function person(ox,oz,{back=false,skin='#d9a77c',shirt='#3f6f8f',trousers='#2a3242',hair='#3a2a1e'}={}){
    const parts=[],P=(pts,fill)=>parts.push({pts:pts.map(([x,y])=>[ox+x,y,oz]),fill});
    if(back){shirt='#1d2733';trousers='#141a24';skin='#2a2f38';hair='#15181e';}
    P([[-.17,0],[-.02,0],[-.03,.86],[-.16,.86]],trousers);P([[.02,0],[.17,0],[.16,.86],[.03,.86]],trousers);
    P([[-.19,0],[-.01,0],[-.01,.05],[-.18,.05]],'#141414');P([[.01,0],[.19,0],[.18,.05],[.01,.05]],'#141414');
    P([[-.2,1.42],[-.27,.88],[-.2,.86],[-.14,1.3]],shirt);P([[.2,1.42],[.27,.88],[.2,.86],[.14,1.3]],shirt);
    P([[-.27,.88],[-.2,.86],[-.21,.79],[-.27,.8]],skin);P([[.27,.88],[.2,.86],[.21,.79],[.27,.8]],skin);
    P([[-.17,.84],[.17,.84],[.21,1.42],[-.21,1.42]],shirt);
    P([[-.05,1.4],[.05,1.4],[.05,1.52],[-.05,1.52]],skin);
    P(ellipse(0,1.63,.1,.125),skin);
    if(back){P(ellipse(0,1.645,.105,.125),hair);return parts;}
    P([...ellipse(0,1.65,.106,.11,14,0,Math.PI),[-.1,1.6],[-.07,1.7],[.07,1.7],[.1,1.6]],hair);
    for(const s of [-1,1]){
      P(ellipse(s*.038,1.632,.019,.01,12),'#f7f3ea');P(ellipse(s*.038,1.632,.008,.008,10),'#3b5d3a');P(ellipse(s*.038,1.632,.0035,.0035,8),'#0c0c0c');
      P([[s*.018,1.652],[s*.06,1.656],[s*.06,1.661],[s*.018,1.658]],hair);
    }
    P([[0,1.62],[-.013,1.59],[.013,1.59]],'#c4906a');
    P([[-.028,1.566],[.028,1.566],[.02,1.558],[-.02,1.558]],'#9a4a42');
    return parts;
  }
  function world(ots,top){
    const groups=[];
    const G=(order,anchor,items)=>groups.push({order,anchor,items});
    G(0,null,[{pts:[[-400,0,-60],[400,0,-60],[400,0,500],[-400,0,500]],fill:'#4f6b3a'}]);
    G(2,null,[{pts:ellipse(0,0,.32,.16).map(([x,z])=>[x+.06,.002,z+.05]),fill:'rgba(0,0,0,.25)'}]);
    const hills=[];for(let k=0;k<=40;k++){const x=-240+k*12;hills.push([x,10+7*Math.sin(k*.9)+4*Math.sin(k*2.3),160]);}
    G(3,null,[{pts:[[-240,0,160],...hills,[240,0,160]],fill:'#6f86a0'}]);
    const tree=(x,z,s)=>[{pts:[[x-.18*s,0,z],[x+.18*s,0,z],[x+.12*s,2.2*s,z],[x-.12*s,2.2*s,z]],fill:'#5a3e2b'},{pts:ellipse(x,3*s,1.3*s,1.2*s).map(([a,b])=>[a,b,z]),fill:'#2f5a2e'},{pts:ellipse(x+.5*s,3.6*s,.8*s,.7*s).map(([a,b])=>[a,b,z]),fill:'#3b6d37'}];
    G(4,[6,0,9],tree(6,9,1.4));G(4,[-14,0,30],tree(-14,30,1.6));G(4,[16,0,40],tree(16,40,1.8));
    const hx=-7,hz=16;G(4,[hx,0,hz],[{pts:[[hx-3,0,hz],[hx+3,0,hz],[hx+3,3,hz],[hx-3,3,hz]],fill:'#c9b48d'},{pts:[[hx-3.4,3,hz],[hx+3.4,3,hz],[hx,5.2,hz]],fill:'#8a3f2f'},{pts:[[hx-.6,0,hz],[hx+.6,0,hz],[hx+.6,1.9,hz],[hx-.6,1.9,hz]],fill:'#5a3e2b'},{pts:[[hx+1.4,1.5,hz],[hx+2.4,1.5,hz],[hx+2.4,2.4,hz],[hx+1.4,2.4,hz]],fill:'#f0d98a'}]);
    G(5,[0,0,0],person(0,0));
    if(ots)G(5,[-.7,0,-1.5],person(-.7,-1.5,{back:true}));
    if(top){
      // Seen from straight above, a cut-out is edge-on, so add the top of the head and shoulders.
      G(6,null,[{pts:ellipse(0,0,.25,.12).map(([x,z])=>[x,1.42,z]),fill:'#3f6f8f'},{pts:ellipse(0,0,.1,.11).map(([x,z])=>[x,1.76,z]),fill:'#3a2a1e'},{pts:ellipse(0,0,.035,.05).map(([x,z])=>[x,1.77,z-.08]),fill:'#d9a77c'}]);
    }
    return groups;
  }
  // Draws the scene as seen by camera cam into the rectangle [x, y, w, h].
  function film(g,cam,x,y,w,h){
    const f=norm(sub(cam.target,cam.pos));let up=Math.abs(f[1])>.99?[0,0,1]:[0,1,0];
    let r=norm(cross(f,up));up=cross(r,f);
    if(cam.roll){const c=Math.cos(cam.roll*RAD),s=Math.sin(cam.roll*RAD),r2=[r[0]*c+up[0]*s,r[1]*c+up[1]*s,r[2]*c+up[2]*s];up=[up[0]*c-r[0]*s,up[1]*c-r[1]*s,up[2]*c-r[2]*s];r=r2;}
    const t=Math.tan(cam.fov*RAD/2),near=.02;
    const toCam=p=>{const d=sub(p,cam.pos);return [dot(d,r),dot(d,up),dot(d,f)];};
    const proj=([a,b,c])=>[x+w/2+a/c/t*w/2,y+h/2-b/c/t*w/2];
    const clip=pts=>{const out=[];for(let i=0;i<pts.length;i++){const p=pts[i],q=pts[(i+1)%pts.length],pi=p[2]>=near,qi=q[2]>=near;if(pi)out.push(p);if(pi!==qi){const k=(near-p[2])/(q[2]-p[2]);out.push([p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k,near]);}}return out;};
    g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
    const sky=g.createLinearGradient(0,y,0,y+h);sky.addColorStop(0,'#7fb0d8');sky.addColorStop(1,'#d8e6ee');g.fillStyle=sky;g.fillRect(x,y,w,h);
    const groups=world(cam.ots,cam.top).map(G=>({...G,depth:G.anchor?toCam(G.anchor)[2]:0}));
    groups.sort((a,b)=>a.order<5&&b.order<5?a.order-b.order:a.order<5?-1:b.order<5?1:b.depth-a.depth||a.order-b.order);
    for(const G of groups)for(const it of G.items){const pts=clip(it.pts.map(toCam));if(pts.length<3)continue;g.beginPath();pts.forEach((p,k)=>{const [sx,sy]=proj(p);k?g.lineTo(sx,sy):g.moveTo(sx,sy);});g.closePath();g.fillStyle=it.fill;g.fill();}
    g.restore();
  }
  // The camera set-up for each shot type, in metres. The person stands at the origin, 1.75 m tall.
  const fit=(w,fov=40)=>w/2/Math.tan(fov*RAD/2);
  const CAMS=[
    {pos:[0,2.2,-fit(34)],target:[0,2.2,0],fov:40},
    {pos:[0,1,-fit(3.6)],target:[0,.95,0],fov:40},
    {pos:[0,1.3,-fit(1.35)],target:[0,1.28,0],fov:40},
    {pos:[0,1.62,-fit(.5)],target:[0,1.6,0],fov:40},
    {pos:[0,1.632,-fit(.19)],target:[0,1.632,0],fov:40},
    {pos:[-.75,1.7,-2.8],target:[.1,1.45,0],fov:40,ots:true},
    {pos:[0,.35,-2.4],target:[0,1.25,0],fov:44},
    {pos:[0,3.4,-2.3],target:[0,.9,0],fov:44},
    {pos:[0,6.5,.001],target:[0,0,0],fov:40,top:true},
    {pos:[0,1.3,-fit(1.5)],target:[0,1.3,0],fov:40,roll:16}];

  function mount(api){
    const {box,action}=api,kit=globalThis.lullStationGL,renderer=kit.make(),flatView=kit.flatView(),F=globalThis.lullFilm;
    const history=globalThis.lullCardBoard(F.milestones,{api,noun:'film',note:'film',credit:CREDIT,
      intro:'Landmark moments in the history of film, from the first moving photographs to streaming. Tap a card to read why it matters.',
      facts:(it,g)=>({'Era':g,'Year':it[3],'Made by':it[1]})});
    const state={view:'fps',rate:4,shot:3,ratio:6,playing:!still(),clock:0,last:0};
    let canvas=null,hits=[],infoBox=null,raf=0;
    const repaint=()=>api.repaint();
    const VIEWS=[['fps','Frame rate'],['shots','Shot types'],['ratios','Screen shapes'],['history','Milestones'],['play','Play']];
    // ---- Activities ----
    const Q=globalThis.lullActivity,dated=F.milestones.flatMap(([era,items])=>items).filter(it=>/^\d{4}$/.test(it[3]));
    const framed=(cam,ratio)=>(g,x,y,w,h)=>{const fh=Math.min(h-10,(w-10)/Math.max(ratio,16/9)),fw=fh*ratio,fx=x+(w-fw)/2,fy=y+(h-fh)/2;film(g,cam,fx,fy,fw,fh);g.strokeStyle=GOLD;g.lineWidth=2;g.strokeRect(fx,fy,fw,fh);};
    const quiz=Q('film',[
      {id:'shot',name:'Name that shot',make(){const i=Math.floor(Math.random()*F.shots.length),sh=F.shots[i];
        return Q.choice('What kind of shot is this?',sh[0],F.shots.map(x=>x[0]),sh[2]+' '+sh[3],4,{visual:framed(CAMS[i],16/9)});}},
      {id:'first',name:'Which came first?',make(){let a,b;do{a=Q.any(dated);b=Q.any(dated);}while(a===b||Math.abs(a[3]-b[3])<3);
        return {prompt:'Which came first?',options:[a[0],b[0]],answer:Number(a[3])<Number(b[3])?0:1,why:a[0]+': '+a[3]+'. '+b[0]+': '+b[3]+'.'};}},
      {id:'shape',name:'Which screen shape?',make(){const r=Q.any(F.ratios);return Q.choice('Which screen shape is this?',r[1],F.ratios.map(x=>x[1]),'Used for: '+r[2]+'. '+r[3],4,{visual:framed({pos:[0,1.4,-14],target:[0,1.9,0],fov:2*Math.atan(r[0]*Math.tan(14*RAD))/RAD},r[0])});}},
      {id:'era',name:'Which decade?',make(){const m=Q.any(dated),dec=Math.floor(m[3]/10)*10,opts=[dec,dec-20,dec+20,dec+(Math.random()<.5?-10:10)].filter(d=>d<=2020);
        const q=Q.choice('In which decade did this happen? '+m[0]+': '+Q.hide(m[2],m[0]).replace(/\b1[89]\d\d\b|\b20\d\d\b/g,'…'),dec+'s',[...new Set(opts)].map(d=>d+'s'),m[0]+': '+m[3]+', '+m[1]+'.');return q;}}
    ],{api,intro:'Quick-fire rounds of ten: name the camera shot, guess the screen shape, and put film history in order. Tap your answer on the board.'});
    // The frame-rate view keeps its own clock so pausing freezes the film.
    const loop=()=>{raf=0;if(state.view!=='fps'||!state.playing||!canvas?.isConnected)return;const now=performance.now();state.clock+=Math.min(.1,(now-(state.last||now))/1000);state.last=now;repaint();raf=requestAnimationFrame(loop);};
    const play=()=>{state.last=performance.now();if(!raf)raf=requestAnimationFrame(loop);};

    function rail(){
      const c=api.controls;c.replaceChildren();
      for(const [key,label] of VIEWS){const b=action(label,()=>{if(state.view!==key)api.fade(()=>{state.view=key;build();});});b.dataset.film=key;b.setAttribute('aria-pressed',String(state.view===key));c.append(b);}
    }
    function select(el,label,data,options,value,set){
      const s=box('select','');s.dataset[data]='';s.setAttribute('aria-label',label);options.forEach(([v,t])=>s.append(new Option(t,v)));s.value=value;s.onchange=()=>set(Number(s.value));
      const l=box('label','physics-range');l.append(box('span','',label),s);el.append(l);return s;
    }
    const credit=el=>{const c=box('p','physics-note');c.textContent=CREDIT;el.append(c);};
    function showRate(){
      if(!infoBox)return;const [fps,name,text]=F.rates[state.rate];
      api.dossierEl.querySelectorAll('[data-fps]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.fps)===fps)));
      infoBox.replaceChildren(box('h3','astro-name',name));
      infoBox.insertAdjacentHTML('beforeend',api.facts({'Each picture shows for':(1000/fps).toFixed(fps>20?1:0)+' milliseconds','Pictures in a 2-hour film':(fps*7200).toLocaleString('en-GB')}));
      infoBox.append(box('p','physics-guide',text));
      api.note('rate:'+fps,name);
    }
    function showShot(){
      if(!infoBox)return;const [name,kind,text,why,example]=F.shots[state.shot];
      const sel=api.dossierEl.querySelector('select[data-shot]');if(sel)sel.value=state.shot;
      infoBox.replaceChildren(box('h3','astro-name',name));
      infoBox.insertAdjacentHTML('beforeend',api.facts({'Type':'Shot '+kind.toLowerCase(),'Why use it':why,'Famous example':example}));
      infoBox.append(box('p','physics-guide',text));
      api.note('shot:'+name,name);
    }
    function showRatio(){
      if(!infoBox)return;const [ratio,name,use,text]=F.ratios[state.ratio];
      const sel=api.dossierEl.querySelector('select[data-ratio]');if(sel)sel.value=state.ratio;
      infoBox.replaceChildren(box('h3','astro-name',name));
      infoBox.insertAdjacentHTML('beforeend',api.facts({'Width ÷ height':ratio.toFixed(2),'Used for':use}));
      infoBox.append(box('p','physics-guide',text));
      api.note('ratio:'+name,name);
    }
    function build(){
      rail();const v=state.view;
      api.dossier('Film',VIEWS.find(x=>x[0]===v)[1],'<div class="physics-record astro-record"></div>');
      const el=api.dossierEl.querySelector('.astro-record');
      if(v==='fps'){
        el.append(box('p','physics-guide','A film is a series of still pictures, called frames, shown so fast that your brain sees movement. Choose a speed to watch the same walk at different frame rates. The strip below shows the frames, one after another.'));
        const row=box('div','tunnel-legend');row.setAttribute('role','group');row.setAttribute('aria-label','Frames per second');
        F.rates.forEach(([fps],i)=>{const b=action(fps+' fps',()=>{state.rate=i;showRate();repaint();});b.dataset.fps=fps;row.append(b);});el.append(row);
        const ctl=box('div','tunnel-legend');const p=action(state.playing?'Pause':'Play',()=>{state.playing=!state.playing;p.textContent=state.playing?'Pause':'Play';p.setAttribute('aria-pressed',String(!state.playing));if(state.playing)play();});p.dataset.play='';
        const step=action('Next frame',()=>{state.playing=false;p.textContent='Play';state.clock=(Math.floor(state.clock*F.rates[state.rate][0]+1e-6)+1)/F.rates[state.rate][0];repaint();});step.dataset.step='';ctl.append(p,step);el.append(ctl);
        infoBox=box('div','astro-info');el.append(infoBox);credit(el);showRate();
      }else if(v==='shots'){
        el.append(box('p','physics-guide','Directors choose how big a person looks in the frame, and where the camera stands, to make us feel something. The same actor, filmed ten classic ways. The side view shows where the camera is.'));
        select(el,'Shot','shot',F.shots.map((s,i)=>[i,s[0]]),state.shot,i=>{state.shot=i;showShot();repaint();});
        infoBox=box('div','astro-info');el.append(infoBox);credit(el);showShot();
      }else if(v==='ratios'){
        el.append(box('p','physics-guide','The shape of the picture, its aspect ratio, is its width divided by its height. The same view is shown in the shapes used through film and television history. Tap a frame or choose one.'));
        select(el,'Screen shape','ratio',F.ratios.map((r,i)=>[i,r[1]]),state.ratio,i=>{state.ratio=i;showRatio();repaint();});
        infoBox=box('div','astro-info');el.append(infoBox);credit(el);showRatio();
      }else if(v==='play')quiz.panel(el);else history.panel(el);
      const hint={play:'Tap an answer',fps:'Choose a frame rate · tap the strip to step',shots:'Tap a shot in the list or on the board',ratios:'Tap a frame shape',history:'Milestones · tap a card · zoom with the buttons'}[v];
      api.label(hint);
      if(v!==flatView.for)Object.assign(flatView,kit.flatView(),{for:v});
      canvas=api.projection('station-view film',hint,(g,w,h,t)=>{
        g.save();g.translate(-w/2,-h/2);
        kit.flatPaint(g,w,h,t,renderer,flatView,(W,H)=>({fps:drawRate,shots:drawShots,ratios:drawRatios,history:history.draw,play:quiz.draw})[v](W,H));g.restore();
      });
      canvas.tabIndex=0;
      kit.flatGestures(canvas,flatView,{repaint,turn:null,tap:v==='play'?(x,y)=>quiz.tap(x,y):v==='history'?(x,y)=>history.tap(x,y):(x,y)=>{for(const hit of hits)if(hit.test(x,y)){hit.pick(x,y);return;}}});
      if(v==='fps'&&state.playing)play();
    }

    // ---- Frame rate ----
    // A side-on walker and a bouncing ball, drawn at time s (seconds) in the box [x, y, w, h].
    function walker(g,s,x,y,w,h,thin){
      const loop=4,u=(s%loop)/loop,ground=y+h*.86,size=h*.5,px=x+w*(.1+.8*u),ph=s*Math.PI*2*1.1;
      g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
      g.fillStyle='#0d1830';g.fillRect(x,y,w,h);g.fillStyle='#1d2b45';g.fillRect(x,ground,w,y+h-ground);
      g.strokeStyle='rgba(242,239,228,.15)';g.lineWidth=1;for(let k=1;k<10;k++){const gx=x+w*k/10;g.beginPath();g.moveTo(gx,ground);g.lineTo(gx,ground+6);g.stroke();}
      // Ball: bounces twice per loop, moving the other way.
      const bu=((s+1.3)%loop)/loop,bx=x+w*(.9-.8*bu),by=ground-Math.abs(Math.sin(bu*Math.PI*4))*h*.55,br=Math.max(3,h*.06),sq=Math.abs(Math.sin(bu*Math.PI*4))<.08?.7:1;
      g.fillStyle='#e8b45c';g.beginPath();g.ellipse(bx,by-br*sq,br/sq,br*sq,0,0,Math.PI*2);g.fill();
      // Walker: hip swings, legs and arms swing in opposite pairs.
      const hipY=ground-size*.5+Math.abs(Math.cos(ph))*size*.03,L=size*.25,lw=Math.max(2,size*(thin?.05:.07));
      g.lineCap='round';g.lineJoin='round';
      const limb=(ax,ay,a1,a2,len,col)=>{const kx=ax+Math.sin(a1)*len,ky=ay+Math.cos(a1)*len,fx=kx+Math.sin(a1-a2)*len,fy=ky+Math.cos(a1-a2)*len;g.strokeStyle=col;g.lineWidth=lw;g.beginPath();g.moveTo(ax,ay);g.lineTo(kx,ky);g.lineTo(fx,fy);g.stroke();};
      const sw=Math.sin(ph)*.5;
      limb(px,hipY,-sw,-Math.max(0,Math.cos(ph))*.6,L,'#6d8fb0');limb(px,hipY-size*.33,sw*.8,.4,L*.8,'#6d8fb0');
      g.strokeStyle=INK;g.lineWidth=lw*1.3;g.beginPath();g.moveTo(px,hipY);g.lineTo(px+size*.03,hipY-size*.36);g.stroke();
      limb(px,hipY,sw,-Math.max(0,-Math.cos(ph))*.6,L,INK);limb(px,hipY-size*.33,-sw*.8,.4,L*.8,INK);
      g.fillStyle=INK;g.beginPath();g.arc(px+size*.04,hipY-size*.45,size*.08,0,Math.PI*2);g.fill();
      g.restore();
    }
    function drawRate(W,H){
      hits=[];const fps=F.rates[state.rate][0],frame=Math.floor(state.clock*fps+1e-6),shown=frame/fps;
      const stripH=clamp(H*.24,50,150),mainH=H-stripH-(W<520?96:60),mainW=Math.min(W-40,mainH*16/9),mx=(W-mainW)/2,my=20;
      const cell=stripH*.62*16/9+12,count=Math.max(3,Math.floor((W-40)/cell)),sx=(W-count*cell)/2,sy=my+mainH+30;
      hits.push({test:(x,y)=>y>sy-10,pick:()=>{api.dossierEl.querySelector('[data-step]')?.click();}});
      return g=>{
        walker(g,shown,mx,my,mainW,mainH);
        g.strokeStyle='rgba(242,239,228,.35)';g.lineWidth=1;g.strokeRect(mx,my,mainW,mainH);
        g.font='700 13px '+MONO;g.fillStyle=GOLD;g.textAlign='left';g.textBaseline='top';g.fillText(fps+' frames a second · frame '+(frame%(fps*60)+1),mx+10,my+10);
        // The film strip: the latest frames, oldest on the left, with sprocket holes.
        g.fillStyle='#14110c';g.fillRect(sx-8,sy-14,count*cell+16,stripH+28);
        g.fillStyle='#3a332a';for(let k=0;k<count*cell/14;k++){g.fillRect(sx+k*14,sy-10,7,6);g.fillRect(sx+k*14,sy+stripH+4,7,6);}
        for(let k=0;k<count;k++){
          const n=frame-(count-1-k);if(n<0)continue;const fx=sx+k*cell+6,fw=cell-12,fh=stripH*.62,fy=sy+(stripH-fh)/2-4;
          walker(g,n/fps,fx,fy,fw,fh,true);
          g.strokeStyle=k===count-1?GOLD:'rgba(242,239,228,.25)';g.lineWidth=k===count-1?2:1;g.strokeRect(fx,fy,fw,fh);
          g.font='600 10px '+MONO;g.fillStyle=k===count-1?GOLD:'rgba(242,239,228,.6)';g.textAlign='center';g.textBaseline='top';g.fillText(String(n%(fps*60)+1),fx+fw/2,fy+fh+3);
        }
        g.font='600 11px '+MONO;g.fillStyle='rgba(220,230,240,.6)';g.textAlign='left';g.textBaseline='alphabetic';const foot='The film strip: each frame is a still picture. The gold one is on screen now.';if(W>=520&&g.measureText(foot).width<W-20)g.fillText(foot,sx-8,H-12);
      };
    }

    // ---- Shot types ----
    // Side view of the set: the person, the camera and what it can see.
    function side(g,cam,x,y,w,h){
      g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.fillStyle='#0d1830';g.fillRect(x,y,w,h);
      const zs=[-.4,.5,cam.pos[2]],ys=[0,1.9,cam.pos[1]];if(cam.ots)zs.push(-1.5);
      const z0=Math.min(...zs)-.6,z1=Math.max(...zs)+.6,y1=Math.max(...ys)+.5,s=Math.min((w-30)/(z1-z0),(h-40)/(y1+.3));
      const X=z=>x+15+(z-z0)*s,Y=v=>y+h-20-v*s;
      g.fillStyle='#1d2b45';g.fillRect(x,Y(0),w,h);
      const fig=(z,col)=>{const r=.11*s;g.fillStyle=col;g.beginPath();g.arc(X(z),Y(1.63),Math.max(1.5,r),0,Math.PI*2);g.fill();g.fillRect(X(z)-Math.max(1,.12*s),Y(1.48),Math.max(2,.24*s),Math.max(2,.62*s));g.fillRect(X(z)-Math.max(1,.08*s),Y(.86),Math.max(2,.16*s),Math.max(2,.86*s));};
      fig(0,INK);if(cam.ots)fig(-1.5,'#6d8fb0');
      // The camera's view, top and bottom edges of the picture.
      const f=norm(sub(cam.target,cam.pos)),a=Math.atan2(f[1],f[2]),half=Math.atan(Math.tan(cam.fov*RAD/2)*9/16),len=Math.hypot(z1-z0,y1)*1.5;
      const cx=X(cam.pos[2]),cy=Y(cam.pos[1]);
      g.fillStyle='rgba(255,224,168,.12)';g.strokeStyle='rgba(255,224,168,.55)';g.lineWidth=1;g.beginPath();g.moveTo(cx,cy);
      for(const d of [a+half,a-half])g.lineTo(cx+Math.cos(d)*len*s,cy-Math.sin(d)*len*s);g.closePath();g.fill();g.stroke();
      g.save();g.translate(cx,cy);g.rotate(-a);g.fillStyle=GOLD;g.fillRect(-16,-7,16,14);g.beginPath();g.moveTo(0,-4);g.lineTo(8,-8);g.lineTo(8,8);g.lineTo(0,4);g.fill();g.beginPath();g.arc(-11,-10,4,0,Math.PI*2);g.arc(-4,-10,4,0,Math.PI*2);g.fill();g.restore();
      g.font='600 11px '+MONO;g.fillStyle='rgba(220,230,240,.7)';g.textAlign='left';g.textBaseline='top';g.fillText(w>=260?'Side view: where the camera stands':'Side view',x+8,y+8);
      g.restore();
    }
    function drawShots(W,H){
      hits=[];const wide=W>=760;let vx,vy,vw,vh,dx,dy,dw,dh;
      // Thumbnails of every shot (wide boards) sit under the picture, to tap.
      const n=F.shots.length,tw=Math.min(110,(W-30)/n-6),th=tw*9/16,tx=(W-n*(tw+6))/2;
      if(wide){dw=W*.32;vw=Math.min(W-dw-60,(H-th-110)*16/9);vh=vw*9/16;vx=20;vy=Math.max(36,(H-vh-th-60)/2);dx=vx+vw+20;dy=vy;dh=vh;dw=W-dx-20;}
      else{vw=Math.min(W*.6,(H-90)*16/9);vh=vw*9/16;vx=12;vy=Math.max(30,(H-vh)/2-20);dx=vx+vw+10;dw=W-dx-12;dy=vy;dh=vh;}
      const ty=vy+vh+30,thumbs=wide&&ty+th+20<H;
      if(thumbs)F.shots.forEach((s,i)=>hits.push({test:(x,y)=>x>=tx+i*(tw+6)&&x<=tx+i*(tw+6)+tw&&y>=ty&&y<=ty+th,pick:()=>{state.shot=i;showShot();repaint();}}));
      return g=>{
        const cam=CAMS[state.shot];
        film(g,cam,vx,vy,vw,vh);g.strokeStyle=GOLD;g.lineWidth=2;g.strokeRect(vx,vy,vw,vh);
        g.font='700 14px '+SERIF;g.fillStyle=GOLD;g.textAlign='left';g.textBaseline='bottom';g.fillText(F.shots[state.shot][0],vx,vy-6);
        side(g,cam,dx,dy,dw,dh);
        if(thumbs)F.shots.forEach((s,i)=>{const x=tx+i*(tw+6);film(g,CAMS[i],x,ty,tw,th);g.strokeStyle=i===state.shot?GOLD:'rgba(242,239,228,.3)';g.lineWidth=i===state.shot?2:1;g.strokeRect(x,ty,tw,th);g.font='600 9px '+MONO;g.fillStyle=i===state.shot?GOLD:'rgba(242,239,228,.7)';g.textAlign='center';g.textBaseline='top';g.fillText(s[0].replace(' shot','').replace('Extreme ','Ext. '),x+tw/2,ty+th+4);});
      };
    }

    // ---- Screen shapes ----
    function drawRatios(W,H){
      hits=[];const R=F.ratios,maxR=Math.max(...R.map(r=>r[0])),h=Math.min(H*.62,(W-40)/maxR),cx=W/2,cy=H*.46;
      const frames=R.map(([ratio],i)=>({i,ratio,x:cx-ratio*h/2,y:cy-h/2,w:ratio*h,h}));
      const bw=Math.min(84,(W-30)/R.length-8),by=cy+h/2+26,bx=(W-R.length*(bw+8))/2;
      R.forEach((r,i)=>{const x=bx+i*(bw+8);hits.push({test:(px,py)=>px>=x&&px<=x+bw&&py>=by&&py<=by+60,pick:()=>{state.ratio=i;showRatio();repaint();}});});
      // Tapping picks the narrowest frame that contains the point, so inner frames can be reached.
      hits.push({test:(x,y)=>Math.abs(y-cy)<=h/2+20&&Math.abs(x-cx)<=maxR*h/2,pick:x=>{const f=frames.filter(f=>Math.abs(x-cx)<=f.w/2).sort((a,b)=>a.w-b.w);const cur=frames[state.ratio];const next=f.find(f=>f.w>cur.w&&Math.abs(x-cx)>cur.w/2)||f[0];state.ratio=next.i;showRatio();repaint();}});
      return g=>{
        // Render once across the widest frame (14° above and below the centre); every frame is the same height.
        film(g,{pos:[0,1.4,-14],target:[0,1.9,0],fov:2*Math.atan(maxR*Math.tan(14*RAD))/RAD},cx-maxR*h/2,cy-h/2,maxR*h,h);
        const sel=frames[state.ratio];
        g.fillStyle='rgba(6,10,20,.78)';g.beginPath();g.rect(cx-maxR*h/2-1,cy-h/2-1,maxR*h+2,h+2);g.rect(sel.x+sel.w,sel.y,-sel.w,sel.h);g.fill();
        g.font='600 10px '+MONO;g.textBaseline='bottom';
        for(const f of frames){if(f===sel)continue;g.strokeStyle='rgba(242,239,228,.3)';g.setLineDash([4,4]);g.lineWidth=1;g.strokeRect(f.x,f.y,f.w,f.h);}
        g.setLineDash([]);g.strokeStyle=GOLD;g.lineWidth=2.5;g.strokeRect(sel.x,sel.y,sel.w,sel.h);
        g.font='700 14px '+SERIF;g.fillStyle=GOLD;g.textAlign='center';g.fillText(R[state.ratio][1],cx,cy-h/2-10);
        // A ruler of all shapes underneath, narrowest to widest.
        R.forEach(([ratio],i)=>{const x=bx+i*(bw+8),rh=bw/maxR,rw=ratio*rh;g.fillStyle=i===state.ratio?'rgba(255,224,168,.85)':'rgba(242,239,228,.25)';g.fillRect(x+(bw-rw)/2,by,rw,rh);g.fillStyle=i===state.ratio?GOLD:'rgba(242,239,228,.75)';g.font='600 10px '+MONO;g.textAlign='center';g.textBaseline='top';g.fillText(ratio.toFixed(2),x+bw/2,by+rh+4);});
      };
    }

    build();
    return {
      open(id){
        const [kind,...rest]=String(id).split(':'),key=rest.join(':');
        if(kind==='rate'){const i=F.rates.findIndex(r=>String(r[0])===key);if(i>=0){state.view='fps';state.rate=i;}}
        if(kind==='shot'){const i=F.shots.findIndex(s=>s[0]===key);if(i>=0){state.view='shots';state.shot=i;}}
        if(kind==='ratio'){const i=F.ratios.findIndex(r=>r[1]===key);if(i>=0){state.view='ratios';state.ratio=i;}}
        if(kind==='film'){state.view='history';history.open(key);}
        build();
      },
      get webgl(){return renderer.webgl;},
      dispose(){cancelAnimationFrame(raf);raf=0;renderer.release();}
    };
  }
  const F=globalThis.lullFilm;
  return {mount,total:F?F.rates.length+F.ratios.length+F.shots.length+F.milestones.reduce((a,[,items])=>a+items.length,0):58};
})();
