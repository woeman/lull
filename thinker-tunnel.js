// Thinkers through time, shared by the Economics, Politics and Philosophy stations.
// Default view: a timeline. Time runs left to right and each school of thought has its own row, so every
// thinker sits at a fixed, readable place. Tap a thinker to see who influenced them and whom they influenced.
// Optional view: the same thinkers in a 3D tunnel you can fly along.
globalThis.lullThinkerTunnel=function(D,{api,kit,renderer,noun='thinker',intro,credit}){
  const {box,action}=api,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),TURN=Math.PI*2;
  // Time is stretched where thinkers are dense: three quarters of the axis follows how many thinkers lived
  // before each year, one quarter follows plain years, so busy centuries get room and quiet ones shrink.
  const years=D.thinkers.map(t=>t[6]).sort((a,b)=>a-b),y0=years[0]-40,y1=Math.max(years.at(-1)+20,2030);
  const cdf=y=>{if(y<=years[0])return 0;if(y>=years.at(-1))return 1;let lo=0,hi=years.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(years[m]<=y)lo=m;else hi=m;}const f=(y-years[lo])/((years[hi]-years[lo])||1);return (lo+f)/(years.length-1);};
  const U=y=>{y=clamp(y,y0,y1);return .75*cdf(y)+.25*(y-y0)/(y1-y0);};
  const Y=u=>{let lo=y0,hi=y1;for(let k=0;k<40;k++){const m=(lo+hi)/2;if(U(m)<u)lo=m;else hi=m;}return (lo+hi)/2;};
  const yearText=y=>y<0?Math.round(-y)+' BC':String(Math.round(y));
  const S=D.schools.length,LEN=11;
  const colour=s=>{const h=(s*137.5)%360/360,l=s%2?.66:.6,sat=.7,a=sat*Math.min(l,1-l),f=n=>{const k=(n+h*12)%12;return l-a*Math.max(-1,Math.min(k-3,9-k,1));};return [f(0),f(8),f(4)];};
  const css=(c,a=1)=>'rgba('+c.map(v=>Math.round(v*255)).join(',')+','+a+')';
  const seen={};const nodes=D.thinkers.map(([name,dates,from,work,idea,school,year],i)=>{
    const k=seen[school]=(seen[school]||0)+1,ang=school/S*TURN+((k%3)-1)*.07,r=1+((k*7)%5-2)*.05;
    return {i,name,dates,from,work,idea,school,year,u:U(year),ang,r};});
  const into=nodes.map(()=>[]),out=nodes.map(()=>[]);for(const [a,b] of D.edges){out[a].push(b);into[b].push(a);}
  const byTime=nodes.map(n=>n.i).sort((a,b)=>nodes[a].year-nodes[b].year||nodes[a].name.localeCompare(nodes[b].name));
  // Rows ordered by when each school flourished, so the timeline reads from top left to bottom right.
  const mean=D.schools.map((_,s)=>{const m=nodes.filter(n=>n.school===s);return m.reduce((a,n)=>a+n.u,0)/(m.length||1);});
  const rowOf=[];D.schools.map((_,s)=>s).sort((a,b)=>mean[a]-mean[b]).forEach((s,r)=>rowOf[s]=r);
  const state={mode:'timeline',sel:null,school:-1,focus:.5,roll:0,zoom:1,idle:0,a:0,b:1};
  let infoBox=null,slider=null,sliderOut=null,sliderRow=null,hits=[],laneHits=[],plot=[0,1];
  const keepInView=n=>{const span=state.b-state.a;if(n.u<state.a+span*.08||n.u>state.b-span*.08){state.a=clamp(n.u-span/2,0,1-span);state.b=state.a+span;}};
  function select(i,move=true){
    state.sel=i;const n=nodes[i];
    if(move){state.focus=n.u;keepInView(n);}state.roll=-n.ang+Math.PI*.5+.35;
    if(slider){slider.value=Math.round(state.focus*1000);sliderOut.textContent=yearText(Y(state.focus));}
    show();api.repaint();
  }
  function step(d){const k=state.sel===null?(d>0?-1:byTime.length):byTime.indexOf(state.sel);select(byTime[clamp(k+d,0,byTime.length-1)]);}
  function show(){
    if(!infoBox)return;const root=infoBox.parentElement,pick=root?.querySelector('select[data-thinker]');if(pick)pick.value=state.sel??'';
    root?.querySelectorAll('[data-step]').forEach(b=>{const k=state.sel===null?-1:byTime.indexOf(state.sel);b.disabled=b.dataset.step==='-1'?k<=0:k>=byTime.length-1;});
    if(state.sel===null){infoBox.replaceChildren(box('p','physics-guide','Tap a dot, search for a name, or press Next to walk through them in order.'));return;}
    const n=nodes[state.sel];
    infoBox.replaceChildren(box('h3','astro-name',n.name));
    infoBox.insertAdjacentHTML('beforeend',api.facts({'Lived':n.dates,'From':n.from,[D.schoolLabel||'School']:D.schools[n.school],[D.workLabel||'Key work']:n.work}));
    infoBox.append(box('p','physics-guide',n.idea));
    for(const [label,list] of [['Influenced by',into[n.i]],['Influenced',out[n.i]]]){
      if(!list.length)continue;const row=box('div','tunnel-links');row.append(box('span','',label));
      for(const j of list){const b=action(nodes[j].name,()=>select(j));row.append(b);}infoBox.append(row);
    }
    api.note('thinker:'+n.name,n.name);
  }
  function setMode(m){state.mode=m;infoBox?.parentElement?.querySelectorAll('[data-tunnel-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tunnelMode===m)));if(sliderRow)sliderRow.hidden=m!=='tunnel';zoomBar&&(zoomBar.hidden=m!=='timeline');api.repaint();}
  function panel(el){
    el.append(box('p','physics-guide',intro));
    // Search by name, or step through in order of time.
    const find=box('input','');find.type='search';find.placeholder='Type a name…';find.setAttribute('aria-label','Find a '+noun);find.dataset.thinkerSearch='';
    const listId='thinkers-'+Math.random().toString(36).slice(2,8),dl=document.createElement('datalist');dl.id=listId;find.setAttribute('list',listId);
    for(const i of byTime)dl.append(new Option(nodes[i].name));
    find.oninput=()=>{const q=find.value.trim().toLowerCase();if(!q)return;const hit=nodes.find(n=>n.name.toLowerCase()===q)||(q.length>=4&&nodes.filter(n=>n.name.toLowerCase().includes(q)).length===1?nodes.find(n=>n.name.toLowerCase().includes(q)):null);if(hit)select(hit.i);};
    const l0=box('label','physics-range');l0.append(box('span','','Find'),find,dl);el.append(l0);
    const steps=box('div','physics-buttons tunnel-steps');
    const prev=action('◀ Earlier',()=>step(-1));prev.dataset.step='-1';const next=action('Later ▶',()=>step(1));next.dataset.step='1';steps.append(prev,next);el.append(steps);
    const pick=box('select','');pick.dataset.thinker='';pick.setAttribute('aria-label','Choose a '+noun);pick.append(new Option('Or choose from the list…',''));
    D.schools.forEach((s,si)=>{const g=document.createElement('optgroup');g.label=s;nodes.filter(n=>n.school===si).sort((a,b)=>a.year-b.year).forEach(n=>g.append(new Option(n.name,n.i)));pick.append(g);});
    pick.onchange=()=>{if(pick.value!=='')select(Number(pick.value));};
    const l1=box('label','physics-range');l1.append(box('span','',noun[0].toUpperCase()+noun.slice(1)),pick);el.append(l1);
    infoBox=box('div','astro-info');el.append(infoBox);
    const legend=box('div','tunnel-legend');
    const all=action('All schools',()=>{state.school=-1;mark();api.repaint();});all.dataset.school='-1';legend.append(all);
    D.schools.map((s,si)=>si).sort((a,b)=>rowOf[a]-rowOf[b]).forEach(si=>{const b=action(D.schools[si],()=>{state.school=state.school===si?-1:si;mark();api.repaint();});b.dataset.school=si;b.style.setProperty('--key',css(colour(si)));legend.append(b);});
    const mark=()=>legend.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.school)===state.school)));mark();markSchools=mark;
    el.append(box('p','physics-note','Schools, tap to highlight one:'),legend);
    const modes=box('div','physics-buttons tunnel-modes');
    for(const [m,label] of [['timeline','Timeline'],['tunnel','3D tunnel']]){const b=action(label,()=>setMode(m));b.dataset.tunnelMode=m;modes.append(b);}
    el.append(box('p','physics-note','View:'),modes);
    sliderRow=box('label','physics-range');slider=box('input','');slider.type='range';slider.min=0;slider.max=1000;slider.value=Math.round(state.focus*1000);sliderOut=box('output','',yearText(Y(state.focus)));
    slider.oninput=()=>{state.focus=Number(slider.value)/1000;sliderOut.textContent=yearText(Y(state.focus));api.repaint();};
    sliderRow.append(box('span','','Travel through time'),slider,sliderOut);el.append(sliderRow);
    el.append(box('p','physics-note','Each '+noun+' is placed at about age 35. Lines join a '+noun+' to those they learned from and those they influenced; real influence was wider than these lines show.'));
    const c=box('p','physics-note');c.innerHTML=credit;el.append(c);
    setMode(state.mode);show();
  }
  let markSchools=()=>{};
  // ---- Timeline ----
  function drawTimeline(w,h){
    const L=clamp(w*.19,84,190),R=14,T=30,B=44,lh=(h-T-B)/S,span=state.b-state.a;
    const X=u=>L+(u-state.a)/span*(w-L-R);plot=[L,w-R];
    const strokes=[],points=[],labels=[],rows=[];hits=[];laneHits=[];
    // Year grid: pick round years that are at least 70 px apart.
    const ticks=[];let last=-1e9;
    for(const yr of [-600,-500,-400,-300,-200,-100,1,200,400,600,800,1000,1200,1400,1500,1600,1650,1700,1750,1800,1825,1850,1875,1900,1910,1920,1930,1940,1950,1960,1970,1980,1990,2000,2010,2020]){const x=X(U(yr));if(x<L-1||x>w-R+1||x-last<70)continue;last=x;ticks.push([yr,x]);strokes.push({points:[[x,T],[x,h-B]],color:[.6,.9,.8,.10],width:1});}
    for(let s=0;s<S;s++){
      const r=rowOf[s],y=T+(r+.5)*lh,on=state.school===-1||state.school===s;
      strokes.push({points:[[L,y],[w-R,y]],color:[...colour(s),on?(state.school===s?.5:.2):.06],width:state.school===s?2:1});
      rows.push([s,y,on]);laneHits.push([T+r*lh,T+(r+1)*lh,s]);
    }
    const linked=state.sel===null?new Set():new Set([...into[state.sel],...out[state.sel]]);
    const pos=nodes.map(n=>[X(n.u),T+(rowOf[n.school]+.5)*lh]);
    // Influence lines for the chosen thinker only, as arcs: gold from teachers, teal to those they influenced.
    if(state.sel!==null){
      const arc=(a,b,col)=>{const [x0,y0]=pos[a],[x1,y1]=pos[b],mx=(x0+x1)/2,my=Math.min(y0,y1)-Math.max(18,Math.abs(x1-x0)*.18),pts=[];for(let k=0;k<=24;k++){const t=k/24,q=1-t;pts.push([q*q*x0+2*q*t*mx+t*t*x1,q*q*y0+2*q*t*my+t*t*y1]);}strokes.push({points:pts,color:col,width:2});};
      for(const j of into[state.sel])arc(j,state.sel,[1,.82,.45,.9]);
      for(const j of out[state.sel])arc(state.sel,j,[.45,.95,.85,.9]);
    }
    for(const n of nodes){
      const [x,y]=pos[n.i];if(x<L-6||x>w-R+6)continue;
      const on=state.school===-1||state.school===n.school,sel=state.sel===n.i,link=linked.has(n.i);
      points.push({x,y,size:sel?20:link?15:11,color:[...(sel?[1,.88,.6]:colour(n.school)),on||link?1:.2]});
      hits.push({x,y,r:Math.max(7,lh*.45),pick:()=>select(n.i,false)});
      if(on||sel||link)labels.push(x>w-R-150?[n.name,x-9,y,sel,!sel&&!link,'right']:[n.name,x+9,y,sel,!sel&&!link,'left']);
    }
    renderer.strokes(strokes);renderer.points(points);
    const fs=Math.round(clamp(lh*.62,9,12));
    return g=>{
      // School names in a column on the left.
      g.save();g.fillStyle='rgba(4,10,12,.92)';g.fillRect(0,0,L-4,h);g.textBaseline='middle';g.textAlign='right';
      g.font='600 '+clamp(fs,9,11)+'px ui-monospace, SFMono-Regular, Menlo, monospace';
      for(const [s,y,on] of rows){let t=D.schools[s];while(g.measureText(t).width>L-16&&t.length>4)t=t.slice(0,-2).trimEnd()+'…';t=t.replace(/……$/,'…');g.fillStyle=css(colour(s),on?1:.35);g.fillText(t,L-10,y);}
      g.textAlign='center';g.fillStyle='rgba(220,240,230,.8)';g.font='600 10px ui-monospace, SFMono-Regular, Menlo, monospace';
      for(const [yr,x] of ticks)g.fillText(yearText(yr),x,T-14);
      g.restore();
      kit.labels(g,labels,'700 '+fs+'px ui-monospace, SFMono-Regular, Menlo, monospace',{chip:true,stay:true,gap:Math.max(lh*.9,fs*1.5)});
    };
  }
  let zoomBar=null;
  function zoomTime(f,cx){const span=state.b-state.a,ns=clamp(span/f,.04,1),c=cx===undefined?(state.a+state.b)/2:cx;state.a=clamp(c-(c-state.a)*ns/span,0,1-ns);state.b=state.a+ns;}
  function attach(canvas,repaint){
    kit.gestures(canvas,{repaint,turn:(dx,dy)=>turn(dx,dy),zoom:f=>zoom(f),tap:(x,y)=>tap(x,y)});
    zoomBar=document.createElement('div');zoomBar.className='station-zoom';
    for(const [text,label,act] of [['+','Zoom in on time',()=>zoomTime(1.5,state.sel!==null?nodes[state.sel].u:undefined)],['−','Zoom out on time',()=>zoomTime(1/1.5)],['All','Show all of time',()=>{state.a=0;state.b=1;}]]){
      const b=document.createElement('button');b.type='button';b.textContent=text;b.setAttribute('aria-label',label);b.onclick=()=>{act();repaint();};zoomBar.append(b);
    }
    canvas.parentElement?.append(zoomBar);zoomBar.hidden=state.mode!=='timeline';
  }
  function turn(dx,dy){
    state.idle=performance.now();
    if(state.mode==='timeline'){const span=state.b-state.a,d=-dx/Math.max(1,plot[1]-plot[0])*span;state.a=clamp(state.a+d,0,1-span);state.b=state.a+span;return;}
    state.focus=clamp(state.focus-dx*.0009/state.zoom,0,1);state.roll+=dy*.01;if(slider){slider.value=Math.round(state.focus*1000);sliderOut.textContent=yearText(Y(state.focus));}
  }
  function zoom(f){if(state.mode==='timeline')zoomTime(f);else state.zoom=clamp(state.zoom*f,.6,3);}
  function tap(x,y){
    let best=null,bd=Infinity;for(const h of hits){const d=Math.hypot(h.x-x,h.y-y)-h.r;if(d<bd){bd=d;best=h;}}
    if(best&&bd<4){best.pick();return;}
    if(state.mode==='timeline'&&x<plot[0]){const lane=laneHits.find(([a,b])=>y>=a&&y<b);if(lane){state.school=state.school===lane[2]?-1:lane[2];markSchools();api.repaint();}}
  }
  function drawTunnel(w,h){
    if(state.sel===null&&performance.now()-state.idle>6000&&!matchMedia('(prefers-reduced-motion: reduce)').matches)state.roll+=.0025;
    const yaw=.62,cy=Math.cos(yaw),sy=Math.sin(yaw),pit=.18,cp=Math.cos(pit),sp=Math.sin(pit);
    const scale=Math.min(w,h)*.36*state.zoom,cx=w/2,cyy=h*.5,DIST=4.6;
    // World: x along time (focus at 0), tunnel radius 1 around the x axis.
    const P=(u,ang,r=1)=>{const x=(u-state.focus)*LEN,a=ang+state.roll,y=Math.cos(a)*r,z=Math.sin(a)*r;
      const x1=x*cy+z*sy,z1=-x*sy+z*cy,y1=y*cp-z1*sp,z2=y*sp+z1*cp,k=DIST/(DIST-z2);return [cx+x1*scale*k,cyy-y1*scale*k,z2,k];};
    const strokes=[],points=[],labels=[];hits=[];
    // Rings for dates along the tunnel.
    for(const yr of [-500,1,500,1000,1500,1700,1800,1850,1900,1950,2000]){
      const u=U(yr);if(Math.abs(u-state.focus)*LEN>DIST*1.6)continue;const pts=[];for(let k=0;k<=48;k++){const q=P(u,k/48*TURN,1.25);pts.push(q[2]<DIST-.4?[q[0],q[1]]:null);}
      strokes.push({points:pts,color:[.6,.9,.8,.16],width:1});const q=P(u,-Math.PI/2-state.roll,1.38);if(q[2]<DIST-.4)labels.push([yearText(yr),q[0],q[1],false,true]);
    }
    // Lanes.
    for(let s=0;s<S;s++){const pts=[];for(let k=0;k<=40;k++){const q=P(k/40,s/S*TURN);pts.push(q[2]<DIST-.4?[q[0],q[1]]:null);}
      const on=state.school===-1||state.school===s;strokes.push({points:pts,color:[...colour(s),on?.22:.06],width:on&&state.school===s?2:1});}
    const pos=nodes.map(n=>P(n.u,n.ang,n.r));
    // Influence lines: faint for all, bright for the chosen thinker.
    for(const [a,b] of D.edges){
      const A=pos[a],B=pos[b];if(A[2]>DIST-.4||B[2]>DIST-.4)continue;
      const hot=state.sel===a||state.sel===b,dim=state.school!==-1&&nodes[a].school!==state.school&&nodes[b].school!==state.school;
      strokes.push({points:[[A[0],A[1]],[B[0],B[1]]],color:hot?[1,.86,.55,.95]:[.75,.9,.85,dim?.05:.16],width:hot?2.2:1});
    }
    renderer.strokes(strokes);
    // Thinkers, nearest drawn last.
    const order=nodes.map((n,i)=>i).sort((a,b)=>pos[a][2]-pos[b][2]);
    for(const i of order){
      const n=nodes[i],q=pos[i];if(q[2]>DIST-.4)continue;
      const on=state.school===-1||state.school===n.school,sel=state.sel===i,near=Math.abs(n.u-state.focus)<.06,link=state.sel!==null&&(into[state.sel].includes(i)||out[state.sel].includes(i));
      points.push({x:q[0],y:q[1],size:(sel?20:link?14:10)*Math.min(1.6,q[3]),color:[...(sel?[1,.88,.6]:colour(n.school)),on?1:.18]});
      hits.push({x:q[0],y:q[1],r:Math.max(8,6*q[3]),z:q[2],pick:()=>{state.idle=performance.now();select(i,false);}});
      if(sel||link||(on&&near&&q[3]>.9))labels.push([n.name,q[0]+10,q[1],sel,!sel&&!link,'left']);
    }
    renderer.points(points);
    return g=>kit.labels(g,labels,'700 '+Math.round(Math.max(10,Math.min(12,w/80)))+'px ui-monospace, SFMono-Regular, Menlo, monospace',{chip:true});
  }
  // A dark board behind the tunnel so names stay readable over the room artwork.
  // A dark board behind the tunnel so names stay readable over the room artwork. It also clips what follows.
  function backdrop(g,w,h){const pad=6;g.beginPath();g.roundRect?g.roundRect(pad,pad,w-pad*2,h-pad*2,12):g.rect(pad,pad,w-pad*2,h-pad*2);
    const grad=g.createRadialGradient(w/2,h/2,0,w/2,h/2,Math.max(w,h)*.6);grad.addColorStop(0,'rgba(7,17,20,.9)');grad.addColorStop(1,'rgba(3,8,10,.95)');g.fillStyle=grad;g.fill();
    g.strokeStyle='rgba(170,230,210,.28)';g.lineWidth=1;g.stroke();g.clip();}
  return {
    panel,state,backdrop,attach,turn,zoom,tap,
    draw:(w,h)=>state.mode==='timeline'?drawTimeline(w,h):drawTunnel(w,h),
    open(name){const i=nodes.findIndex(n=>n.name===name);if(i>=0)select(i);},
    total:nodes.length
  };
};
