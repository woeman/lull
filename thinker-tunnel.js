// Time tunnel of thinkers, shared by the Economics and Politics stations.
// Time runs along the tunnel; each school of thought is a coloured lane around it;
// lines join thinkers to those they influenced. Fly along time, roll the tunnel, tap a thinker.
globalThis.lullThinkerTunnel=function(D,{api,kit,renderer,noun='thinker',intro,credit}){
  const {box,action}=api,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),TURN=Math.PI*2;
  // Time is stretched where thinkers are dense: ancient centuries are compressed, the last two expanded.
  const KNOTS=[[-800,0],[1400,.2],[1750,.4],[1900,.62],[2030,1]];
  const U=y=>{for(let i=1;i<KNOTS.length;i++){const [y0,u0]=KNOTS[i-1],[y1,u1]=KNOTS[i];if(y<=y1||i===KNOTS.length-1)return u0+(clamp(y,y0,y1)-y0)/(y1-y0)*(u1-u0);}return 1;};
  const Y=u=>{for(let i=1;i<KNOTS.length;i++){const [y0,u0]=KNOTS[i-1],[y1,u1]=KNOTS[i];if(u<=u1||i===KNOTS.length-1)return y0+(clamp(u,u0,u1)-u0)/(u1-u0)*(y1-y0);}return 2030;};
  const yearText=y=>y<0?Math.round(-y)+' BC':String(Math.round(y));
  const S=D.schools.length,LEN=11;
  const colour=s=>{const h=(s*137.5)%360/360,l=s%2?.62:.55,sat=.7,a=sat*Math.min(l,1-l),f=n=>{const k=(n+h*12)%12;return l-a*Math.max(-1,Math.min(k-3,9-k,1));};return [f(0),f(8),f(4)];};
  const css=c=>'rgb('+c.map(v=>Math.round(v*255)).join(',')+')';
  // Place each thinker: x along time, around the tunnel by school, spread a little so neighbours do not overlap.
  const seen={};const nodes=D.thinkers.map(([name,dates,from,work,idea,school,year],i)=>{
    const k=seen[school]=(seen[school]||0)+1,ang=school/S*TURN+((k%3)-1)*.07,r=1+((k*7)%5-2)*.05;
    return {i,name,dates,from,work,idea,school,year,u:U(year),ang,r};});
  const into=nodes.map(()=>[]),out=nodes.map(()=>[]);for(const [a,b] of D.edges){out[a].push(b);into[b].push(a);}
  const state={sel:null,school:-1,focus:.5,roll:0,zoom:1,idle:0};
  let infoBox=null,slider=null,sliderOut=null,hits=[];
  function select(i,move=true){
    state.sel=i;const n=nodes[i];if(move)state.focus=n.u;state.roll=-n.ang+Math.PI*.5+.35;
    if(slider){slider.value=Math.round(state.focus*1000);sliderOut.textContent=yearText(Y(state.focus));}
    show();api.repaint();
  }
  function show(){
    if(!infoBox)return;const pick=infoBox.parentElement?.querySelector('select[data-thinker]');if(pick)pick.value=state.sel??'';
    if(state.sel===null){infoBox.replaceChildren(box('p','physics-guide','Choose a '+noun+' from the list or tap a point in the tunnel.'));return;}
    const n=nodes[state.sel];
    infoBox.replaceChildren(box('h3','astro-name',n.name));
    infoBox.insertAdjacentHTML('beforeend',api.facts({'Lived':n.dates,'From':n.from,'School':D.schools[n.school],'Key work':n.work}));
    infoBox.append(box('p','physics-guide',n.idea));
    for(const [label,list] of [['Influenced by',into[n.i]],['Influenced',out[n.i]]]){
      if(!list.length)continue;const row=box('div','tunnel-links');row.append(box('span','',label));
      for(const j of list){const b=action(nodes[j].name,()=>select(j));row.append(b);}infoBox.append(row);
    }
    api.note('thinker:'+n.name,n.name);
  }
  function panel(el){
    el.append(box('p','physics-guide',intro));
    const pick=box('select','');pick.dataset.thinker='';pick.setAttribute('aria-label','Choose a '+noun);pick.append(new Option('Choose a '+noun+'…',''));
    D.schools.forEach((s,si)=>{const g=document.createElement('optgroup');g.label=s;nodes.filter(n=>n.school===si).forEach(n=>g.append(new Option(n.name,n.i)));pick.append(g);});
    pick.onchange=()=>{if(pick.value!=='')select(Number(pick.value));};
    const l1=box('label','physics-range');l1.append(box('span','',noun[0].toUpperCase()+noun.slice(1)),pick);el.append(l1);
    const lab=box('label','physics-range');slider=box('input','');slider.type='range';slider.min=0;slider.max=1000;slider.value=Math.round(state.focus*1000);sliderOut=box('output','',yearText(Y(state.focus)));
    slider.oninput=()=>{state.focus=Number(slider.value)/1000;sliderOut.textContent=yearText(Y(state.focus));api.repaint();};
    lab.append(box('span','','Travel through time'),slider,sliderOut);el.append(lab);
    infoBox=box('div','astro-info');el.append(infoBox);
    const legend=box('div','tunnel-legend');
    const all=action('All schools',()=>{state.school=-1;mark();api.repaint();});all.dataset.school='-1';legend.append(all);
    D.schools.forEach((s,si)=>{const b=action(s,()=>{state.school=state.school===si?-1:si;mark();api.repaint();});b.dataset.school=si;b.style.setProperty('--key',css(colour(si)));legend.append(b);});
    const mark=()=>legend.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.school)===state.school)));mark();
    el.append(box('p','physics-note','Schools, tap to highlight one:'),legend);
    el.append(box('p','physics-note','Each '+noun+' is placed at about age 35. Lines join a '+noun+' to later ones they influenced as teacher, collaborator or acknowledged source; most real influence was wider than these lines show.'));
    const c=box('p','physics-note');c.innerHTML=credit;el.append(c);
    show();
  }
  function draw(w,h){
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
    panel,draw,state,backdrop,
    turn(dx,dy){state.idle=performance.now();state.focus=clamp(state.focus-dx*.0009/state.zoom,0,1);state.roll+=dy*.01;if(slider){slider.value=Math.round(state.focus*1000);sliderOut.textContent=yearText(Y(state.focus));}},
    zoom(f){state.zoom=clamp(state.zoom*f,.6,3);},
    tap(x,y){let best=null,bd=Infinity;for(const h of hits){const d=Math.hypot(h.x-x,h.y-y)-h.r;if(d<bd||(Math.abs(d-bd)<2&&h.z>best.z)){bd=d;best=h;}}if(best&&bd<6)best.pick();},
    open(name){const i=nodes.findIndex(n=>n.name===name);if(i>=0)select(i);},
    total:nodes.length
  };
};
