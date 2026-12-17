// Wonders of the World station: the Seven Wonders of the Ancient World, the New Seven Wonders, the Seven
// Natural Wonders and other great wonders, on a globe, side by side at their true heights, and on a timeline.
// Loaded with station-gl.js, economics-data.js (country outlines) and wonders-data.js the first time it opens.
//
// Sources: Encyclopaedia Britannica, UNESCO World Heritage listings, New7Wonders Foundation. Countries:
// Natural Earth 1:110m (public domain). Explanations are written for LULL.
(globalThis.lullStations??={}).wonders=(()=>{
  const RAD=Math.PI/180,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const unit=(lon,lat)=>{lon*=RAD;lat*=RAD;return [Math.cos(lat)*Math.cos(lon),Math.cos(lat)*Math.sin(lon),Math.sin(lat)];};
  const yearText=y=>y<0?Math.round(-y).toLocaleString('en-GB')+' BC':'AD '+Math.round(y);
  const COLOURS=['#e8b45c','#7fc6d8','#8fd18a','#d79ad8'];
  const CREDIT='Written for LULL from Encyclopaedia Britannica, UNESCO World Heritage listings and the New7Wonders Foundation. Ancient sizes and dates are estimates. Borders: Natural Earth (today’s countries).';
  // Timeline: the deep past is squeezed so recent centuries get room.
  const KNOTS=[[-9600,0],[-3000,.14],[0,.46],[1500,.78],[2030,1]];
  const toU=y=>{for(let i=1;i<KNOTS.length;i++){const [y0,u0]=KNOTS[i-1],[y1,u1]=KNOTS[i];if(y<=y1||i===KNOTS.length-1)return u0+(clamp(y,y0,y1)-y0)/(y1-y0)*(u1-u0);}return 1;};

  function mount(api){
    const {box,action}=api,kit=globalThis.lullStationGL,renderer=kit.make(),flatView=kit.flatView();
    const D=globalThis.lullWonders,E=globalThis.lullEconomicsData;
    const W=D.wonders.map(([name,group,lon,lat,place,year,built,by,size,today,lost,height,width,shape,text],i)=>({i,name,group,lon,lat,place,year,built,by,size,today,lost,height,width,shape,text,v:unit(lon,lat)}));
    const state={view:'globe',group:-1,pick:0,lon:31,lat:30,zoom:1,idle:0};
    const countries=E.countries.map(([,,rings])=>rings.map(flat=>{const pts=[];for(let k=0;k<flat.length;k+=2)pts.push(unit(flat[k]/10,flat[k+1]/10));return pts;}));
    let canvas=null,hits=[],infoBox=null,listBox=null;
    const repaint=()=>api.repaint();
    const shown=()=>W.filter(w=>state.group<0||w.group===state.group);
    const VIEWS=[['globe','Wonders on the globe'],['heights','How tall they are'],['timeline','When they stood'],['play','Play']];
    // ---- Activities ----
    const A=globalThis.lullActivity,country=w=>w.place.split(',').at(-1).trim();
    const tall=W.filter(w=>w.height),built=W.filter(w=>w.year!==null);
    const twoShapes=(a,b)=>(g,x,y,w,h,shown)=>{
      const base=y+h-22,top=y+28,maxH=Math.max(a.height,b.height),scale=shown?Math.min((base-top)/maxH,w*.28/Math.max(a.width||1,b.width||1)):0;
      [[a,x+w*.3],[b,x+w*.7]].forEach(([wd,cx],k)=>{
        const hh=shown?wd.height*scale:(base-top)*.7,bw=shown?Math.max(3,wd.width*scale):Math.min(w*.2,hh*.7);
        g.beginPath();(SHAPES[wd.shape]||SHAPES.facade)(g,cx,base,bw,hh);g.fillStyle=shown?COLOURS[wd.group]+'c0':'rgba(242,239,228,.12)';g.fill();g.strokeStyle=shown?COLOURS[wd.group]:'rgba(242,239,228,.5)';g.lineWidth=1.5;g.stroke();
        g.fillStyle='#f2efe4';g.font='600 13px ui-monospace, SFMono-Regular, Menlo, monospace';g.textAlign='center';g.textBaseline='top';g.fillText(wd.name,cx,base+6);
        g.textBaseline='bottom';g.fillStyle='#ffe0a8';g.fillText(shown?Math.round(wd.height)+' m':'?',cx,base-hh-6);});
      g.fillStyle='rgba(120,110,90,.6)';g.fillRect(x,base,w,2);
    };
    const play=A('wonders',[
      {id:'taller',name:'Which is taller?',make(){let a,b;do{a=A.any(tall);b=A.any(tall);}while(a===b||Math.max(a.height,b.height)/Math.min(a.height,b.height)<1.25);
        const q=A.choice('Which is taller?',(a.height>b.height?a:b).name,[a.name,b.name],a.name+': '+Math.round(a.height)+' m. '+b.name+': '+Math.round(b.height)+' m.',2);q.options=[a.name,b.name];q.answer=a.height>b.height?0:1;q.visual=twoShapes(a,b);return q;}},
      {id:'where',name:'Where in the world?',make(){const w=A.any(W);return A.choice('Where would you go to see '+w.name+'?',country(w),W.map(country),w.name+' is in '+w.place+'. '+w.size+'.');}},
      {id:'older',name:'Which came first?',make(){let a,b;do{a=A.any(built);b=A.any(built);}while(a===b||Math.abs(a.year-b.year)<300);
        return {prompt:'Which was built first?',options:[a.name,b.name],answer:a.year<b.year?0:1,why:a.name+': '+a.built+'. '+b.name+': '+b.built+'.'};}},
      {id:'standing',name:'Still standing?',make(){const w=A.any(built);const up=w.lost===null;return {prompt:'Can you still visit '+w.name+' today?',options:['Yes, it’s still there','No, it’s gone'],answer:up?0:1,why:w.today+'.'};}}
    ],{api,intro:'Quick-fire rounds of ten about the wonders. Tap your answer on the board, see why, and try to beat your best score.'});

    function rail(){
      const c=api.controls;c.replaceChildren();
      for(const [key,label] of VIEWS){
        const b=action(label,()=>{if(state.view!==key)api.fade(()=>{state.view=key;build();});});b.dataset.wonders=key;b.setAttribute('aria-pressed',String(state.view===key));c.append(b);
      }
    }
    function panel(el){
      const guide={globe:'Every wonder in its real place. Drag to turn the globe, pinch or scroll to zoom, and tap a pin to read about it. Use the buttons to show one list at a time.',
        heights:'Every wonder that is a building or statue, drawn side by side at the same scale, with a person for size. Tap one to read about it. The tallest set the scale, so try one list at a time.',
        timeline:'When each wonder was built and, for the lost ones, when it was destroyed. A bar that reaches the right-hand edge is still standing. The far past is squeezed so the last few thousand years have room.'}[state.view];
      el.append(box('p','physics-guide',guide));
      const chips=box('div','tunnel-legend');chips.setAttribute('role','group');chips.setAttribute('aria-label','Which wonders to show');
      const chip=(label,g)=>{const b=action(label,()=>{state.group=g;if(g>=0&&W[state.pick].group!==g)state.pick=W.findIndex(w=>w.group===g);build();});b.dataset.group=g;b.setAttribute('aria-pressed',String(state.group===g));if(g>=0)b.style.setProperty('--key',COLOURS[g]);return b;};
      chips.append(chip('All',-1),...D.short.map((s,g)=>chip(s,g)));el.append(chips);
      if(state.group>=0)el.append(box('p','physics-note',D.intro[state.group]));
      const sel=box('select','');sel.dataset.wonder='';sel.setAttribute('aria-label','Choose a wonder');
      D.groups.forEach((g,gi)=>{if(state.group>=0&&gi!==state.group)return;const og=document.createElement('optgroup');og.label=g;W.filter(w=>w.group===gi).forEach(w=>og.append(new Option(w.name,w.i)));sel.append(og);});
      sel.onchange=()=>choose(Number(sel.value),true);
      const l=box('label','physics-range');l.append(box('span','','Wonder'),sel);el.append(l);listBox=sel;
      infoBox=box('div','astro-info');el.append(infoBox);
      const c=box('p','physics-note');c.textContent=CREDIT;el.append(c);
      show(true);
    }
    function choose(i,move){state.pick=i;show(move);repaint();}
    function show(move){
      const w=W[state.pick];if(!w||!infoBox)return;
      if(listBox)listBox.value=String(w.i);
      if(move){state.lon=w.lon;state.lat=clamp(w.lat,-60,60);state.idle=performance.now();}
      infoBox.replaceChildren(box('h3','astro-name',w.name));
      const facts={'List':D.groups[w.group],'Where':w.place,[w.group===2?'How old':'Built']:w.built,[w.group===2?'Made by':'Built by']:w.by,'Size':w.size,'Today':w.today};
      infoBox.insertAdjacentHTML('beforeend',api.facts(facts));
      infoBox.append(box('p','physics-guide',w.text));
      api.note('wonder:'+w.name,w.name);
    }
    function build(){
      rail();const v=state.view;
      api.dossier('Wonders of the World',VIEWS.find(x=>x[0]===v)[1],'<div class="physics-record astro-record"></div>');
      if(v==='play')play.panel(api.dossierEl.querySelector('.astro-record'));else panel(api.dossierEl.querySelector('.astro-record'));
      const hint={globe:'Drag to turn · tap a pin',heights:'Tap a wonder · zoom with the buttons',timeline:'Tap a bar · zoom with the buttons',play:'Tap an answer'}[v];
      api.label(hint);
      const FLAT=v!=='globe';if(v!==flatView.for)Object.assign(flatView,kit.flatView(),{for:v});
      canvas=api.projection('station-view wonders',hint,(g,w,h,t)=>{
        g.save();g.translate(-w/2,-h/2);
        if(FLAT){kit.flatPaint(g,w,h,t,renderer,flatView,(WW,HH)=>v==='play'?play.draw(WW,HH):v==='heights'?drawHeights(WW,HH):drawTimeline(WW,HH));g.restore();return;}
        renderer.begin(w,h,Math.min(2,devicePixelRatio||1));const overlay=drawGlobe(w,h);renderer.end();
        g.drawImage(renderer.canvas,0,0,w,h);overlay(g);g.restore();
      });
      canvas.tabIndex=0;
      const tapAt=(x,y)=>{let best=null,bd=Infinity;for(const hit of hits){const d=hit.rect?(x>=hit.rect[0]&&x<=hit.rect[0]+hit.rect[2]&&y>=hit.rect[1]&&y<=hit.rect[1]+hit.rect[3]?-1:Infinity):Math.hypot(hit.x-x,hit.y-y)-hit.r;if(d<bd){bd=d;best=hit;}}if(best&&bd<12)best.pick();};
      if(FLAT){kit.flatGestures(canvas,flatView,{repaint,tap:v==='play'?(x,y)=>play.tap(x,y):tapAt,turn:null});return;}
      kit.gestures(canvas,{repaint,
        turn:(dx,dy)=>{const k=60/(Math.min(canvas.clientWidth,canvas.clientHeight)*.42*state.zoom);state.lon-=dx*k;state.lat=clamp(state.lat+dy*k,-80,80);state.idle=performance.now();},
        zoom:f=>{state.zoom=clamp(state.zoom*f,.7,5);state.idle=performance.now();},tap:tapAt});
    }

    // ---- Globe ----
    function drawGlobe(w,h){
      if(performance.now()-state.idle>6000&&!matchMedia('(prefers-reduced-motion: reduce)').matches)state.lon=(state.lon+.03+540)%360-180;
      const R=Math.min(w*.42,h*.42)*state.zoom,cx=w/2,cy=h*.48,l0=state.lon*RAD,p0=state.lat*RAD;
      const c0=Math.cos(p0),s0=Math.sin(p0),cl=Math.cos(l0),sl=Math.sin(l0),f=[c0*cl,c0*sl,s0],e=[-sl,cl,0],nn=[-s0*cl,-s0*sl,c0];
      const project=(v,rim)=>{const z=v[0]*f[0]+v[1]*f[1]+v[2]*f[2];let x=v[0]*e[0]+v[1]*e[1]+v[2]*e[2],y=v[0]*nn[0]+v[1]*nn[1]+v[2]*nn[2];if(rim&&z<0){const k=1/(Math.hypot(x,y)||1);x*=k;y*=k;}return [cx+R*x,cy-R*y,z];};
      renderer.spheres([{x:cx,y:cy,r:R,kind:'globe',color:[.05,.12,.17],glow:1.06,alpha:.97}]);
      const strokes=[];
      for(let la=-60;la<=60;la+=30){const pts=[];for(let lo=-180;lo<=180;lo+=5){const p=project(unit(lo,la));pts.push(p[2]>0?[p[0],p[1]]:null);}strokes.push({points:pts,color:[.6,.75,.85,.1],width:1});}
      for(let lo=-180;lo<180;lo+=30){const pts=[];for(let la=-90;la<=90;la+=5){const p=project(unit(lo,la));pts.push(p[2]>0?[p[0],p[1]]:null);}strokes.push({points:pts,color:[.6,.75,.85,.1],width:1});}
      renderer.strokes(strokes);
      const land=[];for(const c of countries){const rings=[];for(const ring of c){let vis=false;const pts=ring.map(v=>{const q=project(v,true);if(q[2]>0)vis=true;return [q[0],q[1]];});if(vis)rings.push(pts);}if(rings.length)land.push(rings);}
      hits=[];const marks=[],labels=[];
      for(const wd of shown()){
        const q=project(wd.v);if(q[2]<=0)continue;const sel=wd.i===state.pick;
        marks.push([q[0],q[1],sel,wd.group]);
        hits.push({x:q[0],y:q[1],r:9,pick:()=>choose(wd.i,false)});
        // Phones and the full list: only the chosen wonder is named, unless the globe is zoomed in or one list is shown.
        if(sel||w>=700||state.group>=0||state.zoom>1.6)labels.push([wd.name,q[0],q[1]-16,sel,!sel]);
      }
      return g=>{
        g.save();g.beginPath();g.arc(cx,cy,R,0,Math.PI*2);g.clip();
        g.fillStyle='rgba(200,190,150,.26)';g.strokeStyle='rgba(225,215,185,.3)';g.lineWidth=.6;
        for(const rings of land){g.beginPath();for(const ring of rings){ring.forEach((q,k)=>k?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();}g.fill('evenodd');g.stroke();}
        for(const [x,y,sel,gr] of marks.sort((a,b)=>a[2]-b[2])){
          g.beginPath();g.arc(x,y,(sel?8:5)+3,0,Math.PI*2);g.fillStyle='rgba(0,0,0,.55)';g.fill();
          g.beginPath();g.arc(x,y,sel?8:5,0,Math.PI*2);g.fillStyle=COLOURS[gr];g.fill();
          if(sel){g.strokeStyle='#fff6e2';g.lineWidth=2;g.stroke();}
        }
        g.restore();
        kit.labels(g,labels,'700 12px ui-monospace, SFMono-Regular, Menlo, monospace',{chip:true});
        legend(g,14,14);
      };
    }
    function legend(g,x,y){
      g.save();g.font='600 12px ui-monospace, SFMono-Regular, Menlo, monospace';g.textBaseline='middle';g.textAlign='left';
      D.short.forEach((s,i)=>{const on=state.group<0||state.group===i;g.globalAlpha=on?1:.35;g.beginPath();g.arc(x+6,y+i*18+9,5,0,Math.PI*2);g.fillStyle=COLOURS[i];g.fill();g.fillStyle='#f2efe4';g.fillText(s,x+16,y+i*18+9);});
      g.restore();
    }

    // ---- Heights ----
    // Simple outlines, drawn in a box of width bw and height bh standing on the ground at (x, base).
    const SHAPES={
      pyramid:(g,x,b,w,h)=>{g.moveTo(x-w/2,b);g.lineTo(x,b-h);g.lineTo(x+w/2,b);},
      steppyramid:(g,x,b,w,h)=>{const n=6,sh=h*.85/n;for(let k=0;k<n;k++){const ww=w*(1-k/n*.75);g.rect(x-ww/2,b-(k+1)*sh,ww,sh);}g.rect(x-w*.1,b-h,w*.2,h*.15);},
      terraces:(g,x,b,w,h)=>{for(let k=0;k<4;k++){const ww=w*(1-k*.2);g.rect(x-ww/2,b-(k+1)*h/4,ww,h/4);}},
      temple:(g,x,b,w,h)=>{g.rect(x-w/2,b-h*.1,w,h*.1);const n=8;for(let k=0;k<n;k++)g.rect(x-w/2+w*.04+k*(w*.92-w*.06)/(n-1),b-h*.78,w*.06,h*.68);g.rect(x-w/2,b-h*.86,w,h*.08);g.moveTo(x-w/2,b-h*.86);g.lineTo(x,b-h);g.lineTo(x+w/2,b-h*.86);},
      seated:(g,x,b,w,h)=>{g.rect(x-w/2,b-h*.45,w,h*.45);g.rect(x-w*.3,b-h*.82,w*.6,h*.4);g.moveTo(x+w*.12,b-h*.9);g.arc(x,b-h*.9,w*.12,0,Math.PI*2);},
      mausoleum:(g,x,b,w,h)=>{g.rect(x-w/2,b-h*.45,w,h*.45);g.rect(x-w*.42,b-h*.68,w*.84,h*.23);g.moveTo(x-w*.42,b-h*.68);g.lineTo(x,b-h*.95);g.lineTo(x+w*.42,b-h*.68);g.rect(x-w*.06,b-h,w*.12,h*.06);},
      statue:(g,x,b,w,h)=>{g.rect(x-w*.35,b-h*.12,w*.7,h*.12);g.rect(x-w*.18,b-h*.85,w*.36,h*.73);g.moveTo(x+w*.12,b-h*.92);g.arc(x,b-h*.92,w*.12,0,Math.PI*2);g.rect(x+w*.12,b-h,w*.08,h*.3);},
      lighthouse:(g,x,b,w,h)=>{g.rect(x-w/2,b-h*.55,w,h*.55);g.rect(x-w*.35,b-h*.85,w*.7,h*.3);g.rect(x-w*.2,b-h,w*.4,h*.15);},
      wall:(g,x,b,w,h)=>{g.rect(x-w/2,b-h*.75,w,h*.75);for(let k=0;k<6;k++)g.rect(x-w/2+k*w/5.5,b-h,w/11,h*.25);},
      facade:(g,x,b,w,h)=>{g.rect(x-w/2,b-h,w,h);},
      arena:(g,x,b,w,h)=>{g.moveTo(x-w/2,b);g.lineTo(x-w/2,b-h*.8);g.quadraticCurveTo(x,b-h*1.1,x+w/2,b-h*.8);g.lineTo(x+w/2,b);},
      dome:(g,x,b,w,h)=>{g.rect(x-w*.5,b-h*.4,w,h*.4);g.moveTo(x-w*.3,b-h*.4);g.bezierCurveTo(x-w*.36,b-h*.75,x-w*.05,b-h*.85,x,b-h);g.bezierCurveTo(x+w*.05,b-h*.85,x+w*.36,b-h*.75,x+w*.3,b-h*.4);},
      cross:(g,x,b,w,h)=>{g.rect(x-w*.12,b-h*.22,w*.24,h*.22);g.rect(x-w*.08,b-h*.92,w*.16,h*.7);g.rect(x-w/2,b-h*.8,w,h*.05);g.moveTo(x+w*.07,b-h*.96);g.arc(x,b-h*.96,w*.07,0,Math.PI*2);},
      stones:(g,x,b,w,h)=>{for(let k=0;k<5;k++)g.rect(x-w/2+k*w/4.5,b-h*.85,w/9,h*.85);g.rect(x-w/2,b-h,w,h*.15);},
      moai:(g,x,b,w,h)=>{g.moveTo(x-w*.4,b);g.lineTo(x-w*.45,b-h*.85);g.lineTo(x-w*.2,b-h);g.lineTo(x+w*.4,b-h);g.lineTo(x+w*.5,b-h*.6);g.lineTo(x+w*.35,b-h*.55);g.lineTo(x+w*.4,b);},
      liberty:(g,x,b,w,h)=>{g.rect(x-w/2,b-h*.5,w,h*.5);g.rect(x-w*.2,b-h*.92,w*.4,h*.42);g.rect(x+w*.12,b-h,w*.1,h*.2);},
      tower:(g,x,b,w,h)=>{g.moveTo(x-w/2,b);g.quadraticCurveTo(x-w*.12,b-h*.45,x-w*.03,b-h*.95);g.lineTo(x,b-h);g.lineTo(x+w*.03,b-h*.95);g.quadraticCurveTo(x+w*.12,b-h*.45,x+w/2,b);},
      bridge:(g,x,b,w,h)=>{g.rect(x-w/2,b-h,w*.25,h);g.rect(x+w/4,b-h,w*.25,h);g.rect(x-w/2,b-h*.7,w,h*.04);g.rect(x-w/2,b-h*.35,w,h*.04);},
      sails:(g,x,b,w,h)=>{g.rect(x-w/2,b-h*.15,w,h*.15);for(const [o,s] of [[-.35,.7],[-.05,1],[.25,.8]]){g.moveTo(x+w*o-w*.12,b-h*.15);g.quadraticCurveTo(x+w*o,b-h*s,x+w*o+w*.18,b-h*.15*s-h*.1);}},
      towers:(g,x,b,w,h)=>{g.rect(x-w/2,b-h*.25,w,h*.25);for(const [o,s] of [[-.35,.6],[-.15,.75],[0,1],[.15,.75],[.35,.6]]){g.moveTo(x+w*o-w*.06,b-h*.25);g.lineTo(x+w*o,b-h*s);g.lineTo(x+w*o+w*.06,b-h*.25);}},
      spire:(g,x,b,w,h)=>{g.moveTo(x-w/2,b);g.lineTo(x-w*.28,b-h*.45);g.lineTo(x-w*.12,b-h*.75);g.lineTo(x,b-h);g.lineTo(x+w*.12,b-h*.75);g.lineTo(x+w*.28,b-h*.45);g.lineTo(x+w/2,b);}
    };
    function drawHeights(WW,HH){
      const list=shown().filter(w=>w.height).sort((a,b)=>a.height-b.height);hits=[];
      if(!list.length)return g=>{g.fillStyle='#f2efe4';g.font='600 16px Georgia, serif';g.textAlign='center';g.fillText('Natural wonders are not buildings, so they have no height to compare. Choose another list.',WW/2,HH/2);};
      const narrow=WW-60<74*list.filter(w=>w.height).length,top=40,base=HH-(narrow?170:96),maxH=Math.max(...list.map(w=>w.height),2),avail=WW-60;
      // One scale for all: as tall as the board allows, but the widest wonder may take at most 60% of the width.
      // Wonders stand in evenly spaced slots and may overlap, tallest at the back, like a skyline.
      const scale=Math.min((base-top)/maxH,avail*.6/Math.max(...list.map(w=>w.width||1))),slot=avail/list.length;
      const items=list.map((w,j)=>({w,cx:40+slot*(j+.5),sw:slot}));
      for(const it of items)hits.push({rect:[it.cx-it.sw/2,top-10,it.sw,base-top+60],pick:()=>choose(it.w.i,false)});
      return g=>{
        g.save();
        // Scale lines every 10, 50 or 100 m.
        const step=maxH>400?100:maxH>120?25:maxH>40?10:5;g.font='600 11px ui-monospace, SFMono-Regular, Menlo, monospace';g.textAlign='left';g.textBaseline='middle';
        for(let m=step;m<=maxH;m+=step){const y=base-m*scale;g.strokeStyle='rgba(220,230,240,.12)';g.lineWidth=1;g.beginPath();g.moveTo(10,y);g.lineTo(WW-10,y);g.stroke();g.fillStyle='rgba(220,230,240,.5)';g.fillText(m+' m',14,y-7);}
        g.fillStyle='rgba(120,110,90,.5)';g.fillRect(0,base,WW,2);
        const back=[...items].sort((a,b)=>b.w.height-a.w.height||(a.w.i===state.pick)-(b.w.i===state.pick));
        for(const {w,cx} of back){
          const sel=w.i===state.pick,h=w.height*scale,bw=Math.max(2,w.width*scale);
          g.beginPath();(SHAPES[w.shape]||SHAPES.facade)(g,cx,base,bw,h);
          g.fillStyle=sel?'rgba(255,224,168,.92)':COLOURS[w.group]+(w.lost===null?'a8':'50');g.fill();
          g.strokeStyle=sel?'#fff6e2':COLOURS[w.group];g.lineWidth=sel?1.8:1.2;if(w.lost!==null)g.setLineDash([4,3]);g.stroke();g.setLineDash([]);
        }
        for(const {w,cx} of items){
          const sel=w.i===state.pick,h=w.height*scale;
          g.fillStyle=sel?'#ffe0a8':'#f2efe4';g.font=(sel?'700 ':'600 ')+'11px ui-monospace, SFMono-Regular, Menlo, monospace';
          if(narrow){
            // Many wonders: names slant down from the ground line so they do not run into each other.
            g.save();g.translate(cx+4,base+10);g.rotate(Math.PI/3);g.textAlign='left';g.fillText(w.name.length>22?w.name.slice(0,21)+'…':w.name,0,0);g.restore();
            if(sel||slot>=34){g.textAlign='center';g.fillStyle=sel?'#ffe0a8':'rgba(220,230,240,.7)';g.fillText(Math.round(w.height)+(slot>=34?'':' m'),cx,base-h-10);}
            continue;
          }
          g.textAlign='center';
          const words=w.name.replace(/^(Great|Statue of|Temple of|Lighthouse of|Mausoleum at|Colossus of|Hanging Gardens of|Moai of) /,'').split(' ');const lines=[];let line='';
          for(const wd of words){const t=line?line+' '+wd:wd;if(g.measureText(t).width>Math.min(110,slot-6)&&line){lines.push(line);line=wd;}else line=t;}lines.push(line);
          lines.slice(0,3).forEach((t,k2)=>g.fillText(t,cx,base+14+k2*13));
          g.fillStyle=sel?'#ffe0a8':'rgba(220,230,240,.7)';g.fillText(Math.round(w.height)+' m',cx,base-h-10);
        }
        // A person, 1.7 m tall, next to the first (smallest) item.
        const ph=Math.max(1.5,1.7*scale),px=26;
        g.fillStyle='#f2efe4';g.beginPath();g.arc(px,base-ph*.9,ph*.1,0,Math.PI*2);g.fill();g.fillRect(px-ph*.08,base-ph*.8,ph*.16,ph*.8);
        g.font='600 10px ui-monospace, SFMono-Regular, Menlo, monospace';g.textAlign='center';g.fillText('person',px,base-Math.max(ph,10)-8);
        g.textAlign='left';g.fillStyle='rgba(220,230,240,.6)';g.fillText('Dashed outlines are lost wonders, drawn from ancient descriptions.',14,HH-12);
        g.restore();
      };
    }

    // ---- Timeline ----
    function drawTimeline(WW,HH){
      const list=shown().filter(w=>w.year!==null).sort((a,b)=>a.year-b.year);hits=[];
      if(!list.length)return g=>{g.fillStyle='#f2efe4';g.font='600 16px Georgia, serif';g.textAlign='center';g.fillText('Natural wonders were not built, so they have no dates here. Choose another list.',WW/2,HH/2);};
      const L=Math.min(220,WW*.3),R=WW-24,top=44,bottom=HH-34,row=Math.min(26,(bottom-top)/list.length),X=y=>L+toU(y)*(R-L);
      list.forEach((w,j)=>hits.push({rect:[0,top+j*row,WW,row],pick:()=>choose(w.i,false)}));
      return g=>{
        g.save();g.font='600 11px ui-monospace, SFMono-Regular, Menlo, monospace';g.textBaseline='middle';
        for(const y of [-9000,-3000,-2000,-1000,0,500,1000,1500,1800,2000]){const x=X(y);g.strokeStyle='rgba(220,230,240,.12)';g.beginPath();g.moveTo(x,top-12);g.lineTo(x,bottom);g.stroke();g.fillStyle='rgba(220,230,240,.6)';g.textAlign='center';g.fillText(y===0?'AD 1':y<0?(-y)+' BC':String(y),x,top-22);}
        const nowX=X(2026);g.strokeStyle='rgba(255,224,168,.5)';g.setLineDash([3,3]);g.beginPath();g.moveTo(nowX,top-12);g.lineTo(nowX,bottom);g.stroke();g.setLineDash([]);
        list.forEach((w,j)=>{
          const y=top+j*row+row/2,sel=w.i===state.pick,x0=X(w.year),x1=X(w.lost===null?2026:w.lost),bh=Math.max(4,row*.5);
          if(sel){g.fillStyle='rgba(255,224,168,.12)';g.fillRect(0,y-row/2,WW,row);}
          g.fillStyle=sel?'#ffe0a8':'#f2efe4';g.textAlign='right';g.font=(sel?'700 ':'600 ')+Math.round(clamp(row*.5,9,12))+'px ui-monospace, SFMono-Regular, Menlo, monospace';
          let t=w.name;while(g.measureText(t).width>L-16&&t.length>4)t=t.slice(0,-2).trimEnd()+'…';g.fillText(t.replace(/……$/,'…'),L-10,y);
          g.fillStyle=COLOURS[w.group]+(w.lost===null?'':'99');g.beginPath();g.roundRect?g.roundRect(x0,y-bh/2,Math.max(3,x1-x0),bh,bh/2):g.rect(x0,y-bh/2,Math.max(3,x1-x0),bh);g.fill();
          if(sel){g.strokeStyle='#fff6e2';g.lineWidth=1.5;g.stroke();}
          if(w.lost!==null){g.fillStyle='#f2efe4';g.beginPath();g.arc(x1,y,bh*.45,0,Math.PI*2);g.fill();}
        });
        g.textAlign='left';g.fillStyle='rgba(220,230,240,.6)';g.fillText('Bars start when a wonder was built and end with a white dot when it was lost. The dashed line is today.',14,HH-14);
        g.restore();
      };
    }

    build();
    return {
      open(id){
        const [kind,...rest]=String(id).split(':'),key=rest.join(':');
        if(kind==='wonder'){const i=W.findIndex(w=>w.name===key);if(i>=0){state.pick=i;if(state.group>=0&&W[i].group!==state.group)state.group=-1;}}
        build();show(true);
      },
      get webgl(){return renderer.webgl;},
      dispose(){renderer.release();}
    };
  }
  return {mount,total:globalThis.lullWonders?.wonders.length||42};
})();
