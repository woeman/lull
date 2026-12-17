// Mythology & Religion station: where the world's religions began and where they spread, on a globe and on
// a timeline; boards of gods and goddesses (Greek, Norse, Egyptian, Hindu and more) and of the great myths.
// Loaded with station-gl.js, card-board.js, economics-data.js (country outlines) and mythology-data.js.
//
// Sources: Encyclopaedia Britannica; Pew Research Center, The Global Religious Landscape (2020 estimates);
// World Religion Database. Countries: Natural Earth 1:110m (public domain). Explanations are written for LULL.
(globalThis.lullStations??={}).mythology=(()=>{
  const RAD=Math.PI/180,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const unit=(lon,lat)=>{lon*=RAD;lat*=RAD;return [Math.cos(lat)*Math.cos(lon),Math.cos(lat)*Math.sin(lon),Math.sin(lat)];};
  const COLOURS=['#e8b45c','#ef8f6b','#8fd18a','#7fc6d8','#d79ad8'];
  const CREDIT='Written for LULL from Encyclopaedia Britannica, the Pew Research Center’s Global Religious Landscape (2020 estimates) and the World Religion Database. Follower numbers are rounded estimates, and early dates are approximate. Borders: Natural Earth.';
  const MYTH_CREDIT='Retold for LULL from the texts named on each card, with help from Encyclopaedia Britannica. Myths have many versions; these are the best known.';
  // Timeline: the deep past is squeezed so the last 3,000 years have room.
  const KNOTS=[[-50000,0],[-2000,.12],[-500,.36],[500,.6],[1500,.82],[2030,1]];
  const toU=y=>{for(let i=1;i<KNOTS.length;i++){const [y0,u0]=KNOTS[i-1],[y1,u1]=KNOTS[i];if(y<=y1||i===KNOTS.length-1)return u0+(clamp(y,y0,y1)-y0)/(y1-y0)*(u1-u0);}return 1;};
  const yearText=y=>y<0?Math.round(-y).toLocaleString('en-GB')+' BC':'AD '+y;
  // A great-circle arc between two unit vectors.
  const arc=(a,b,n=32)=>{const d=Math.acos(clamp(a[0]*b[0]+a[1]*b[1]+a[2]*b[2],-1,1)),s=Math.sin(d)||1,pts=[];for(let k=0;k<=n;k++){const t=k/n,p=Math.sin((1-t)*d)/s,q=Math.sin(t*d)/s,lift=1+Math.sin(t*Math.PI)*Math.min(.12,d*.08);pts.push([(a[0]*p+b[0]*q)*lift,(a[1]*p+b[1]*q)*lift,(a[2]*p+b[2]*q)*lift]);}return pts;};

  function mount(api){
    const {box,action}=api,kit=globalThis.lullStationGL,renderer=kit.make(),flatView=kit.flatView();
    const M=globalThis.lullMythology,E=globalThis.lullEconomicsData;
    const R=M.religions.map(([name,family,lon,lat,place,year,when,founder,texts,followers,worship,text,spread],i)=>({i,name,family,lon,lat,place,year,when,founder,texts,followers,worship,text,v:unit(lon,lat),spread:spread.map(([lo,la,where])=>({where,v:unit(lo,la)}))}));
    const gods=globalThis.lullCardBoard(M.gods,{api,noun:'god or goddess',note:'god',credit:MYTH_CREDIT,
      intro:'Gods and goddesses from the great mythologies, one column for each. Each card says what they ruled and how to recognise them in art. Tap a card to read it.',
      facts:(it,g)=>({'Mythology':g,'Ruler of':it[1],'Look for':it[3]})});
    const myths=globalThis.lullCardBoard(M.myths,{api,noun:'myth',note:'myth',credit:MYTH_CREDIT,
      intro:'Famous myths from around the world, grouped by the kind of story. Notice how often different peoples told similar stories, such as a great flood. Tap a card to read it.',
      facts:(it,g)=>({'Kind of story':g,'From':it[1],'Told in':it[3]})});
    const state={view:'globe',family:-1,pick:0,lon:50,lat:25,zoom:1,idle:0};
    const countries=E.countries.map(([,,rings])=>rings.map(flat=>{const pts=[];for(let k=0;k<flat.length;k+=2)pts.push(unit(flat[k]/10,flat[k+1]/10));return pts;}));
    let canvas=null,hits=[],infoBox=null,listBox=null;
    const repaint=()=>api.repaint();
    const shown=()=>R.filter(r=>state.family<0||r.family===state.family);
    const VIEWS=[['globe','Where religions began'],['timeline','When they began'],['gods','Gods and goddesses'],['myths','Great myths'],['play','Play']];
    // ---- Activities ----
    const Q=globalThis.lullActivity,pantheons=M.gods.slice(0,4),mythCards=M.myths.flatMap(([kind,items])=>items),cultures=[...new Set(mythCards.map(m=>m[1]))];
    const quiz=Q('mythology',[
      {id:'god',name:'Name the god',make(){const [pan,items]=Q.any(M.gods),it=Q.any(items);
        return Q.choice('Rules over: '+Q.hide(it[1],it[0])+'. Look for: '+it[3]+'. Who is it?',it[0],items.map(x=>x[0]),it[0]+' ('+pan+'): '+it[2]);}},
      {id:'myth',name:'Whose mythology?',make(){const [pan,items]=Q.any(pantheons),it=Q.any(items);return Q.choice('Which mythology does '+it[0]+' come from?',pan,pantheons.map(p=>p[0]),it[0]+' rules over '+it[1].charAt(0).toLowerCase()+it[1].slice(1)+'. '+it[2]);}},
      {id:'faith',name:'Which religion?',make(){const r=Q.any(R),clue=Q.any([['Its place of worship: ',r.worship],['Its sacred texts: ',r.texts],['Founder or key figures: ',r.founder],['It began: ',r.when+', '+r.place]]);
        if(!clue[1]||/^No /.test(clue[1]))return null;return Q.choice(clue[0]+Q.hide(clue[1],r.name)+'. Which religion is it?',r.name,R.map(x=>x.name),r.text);}},
      {id:'story',name:'Where’s the story from?',make(){const m=Q.any(mythCards);return Q.choice('“'+Q.hide(m[2],m[0])+'” Which culture tells this story?',m[1],cultures,m[0]+'. Told in: '+m[3]+'.');}}
    ],{api,intro:'Quick-fire rounds of ten: name the god from their symbols, match myths to the peoples who told them, and spot the religion from a clue. Tap your answer on the board.'});

    function rail(){
      const c=api.controls;c.replaceChildren();
      for(const [key,label] of VIEWS){
        const b=action(label,()=>{if(state.view!==key)api.fade(()=>{state.view=key;build();});});b.dataset.mythology=key;b.setAttribute('aria-pressed',String(state.view===key));c.append(b);
      }
    }
    function panel(el){
      const guide={globe:'The birthplace of each of the world’s major religions, and of two of its oldest traditions. Choose a religion to see the lines to where it spread and where most of its followers live today. Drag to turn the globe; tap a pin to read about it.',
        timeline:'When each religion began, as far as we know. The far past is squeezed so the last 3,000 years have room. Every bar reaches today because all of these are still practised.'}[state.view];
      el.append(box('p','physics-guide',guide));
      const chips=box('div','tunnel-legend');chips.setAttribute('role','group');chips.setAttribute('aria-label','Which religions to show');
      const chip=(label,f)=>{const b=action(label,()=>{state.family=f;if(f>=0&&R[state.pick].family!==f)state.pick=R.findIndex(r=>r.family===f);build();});b.dataset.family=f;b.setAttribute('aria-pressed',String(state.family===f));if(f>=0)b.style.setProperty('--dot',COLOURS[f]);return b;};
      chips.append(chip('All',-1),...M.families.map((s,f)=>chip(s,f)));el.append(chips);
      const sel=box('select','');sel.dataset.religion='';sel.setAttribute('aria-label','Choose a religion');
      M.families.forEach((f,fi)=>{if(state.family>=0&&fi!==state.family)return;const og=document.createElement('optgroup');og.label=f;R.filter(r=>r.family===fi).forEach(r=>og.append(new Option(r.name,r.i)));sel.append(og);});
      sel.onchange=()=>choose(Number(sel.value),true);
      const l=box('label','physics-range');l.append(box('span','','Religion'),sel);el.append(l);listBox=sel;
      infoBox=box('div','astro-info');el.append(infoBox);
      const c=box('p','physics-note');c.textContent=CREDIT;el.append(c);
      show(true);
    }
    function choose(i,move){state.pick=i;show(move);repaint();}
    function show(move){
      const r=R[state.pick];if(!r||!infoBox)return;
      if(listBox)listBox.value=String(r.i);
      if(move){state.lon=r.lon;state.lat=clamp(r.lat,-50,50);state.idle=performance.now();}
      infoBox.replaceChildren(box('h3','astro-name',r.name));
      const facts={'Began':r.when+', '+r.place,'Founder or key figures':r.founder,'Sacred texts':r.texts,'Followers today':r.followers,'Place of worship':r.worship};
      if(r.spread.length)facts['Spread to']=r.spread.map(s=>s.where).join('; ');
      infoBox.insertAdjacentHTML('beforeend',api.facts(facts));
      infoBox.append(box('p','physics-guide',r.text));
      api.note('religion:'+r.name,r.name);
    }
    function build(){
      rail();const v=state.view;
      api.dossier('Mythology & Religion',VIEWS.find(x=>x[0]===v)[1],'<div class="physics-record astro-record"></div>');
      const el=api.dossierEl.querySelector('.astro-record');
      if(v==='play')quiz.panel(el);else if(v==='gods')gods.panel(el);else if(v==='myths')myths.panel(el);else panel(el);
      const hint={play:'Tap an answer',globe:'Drag to turn · tap a pin',timeline:'Tap a bar · zoom with the buttons',gods:'Gods and goddesses · tap a card · zoom with the buttons',myths:'Great myths · tap a card · zoom with the buttons'}[v];
      api.label(hint);
      const FLAT=v!=='globe';if(v!==flatView.for)Object.assign(flatView,kit.flatView(),{for:v});
      canvas=api.projection('station-view mythology',hint,(g,w,h,t)=>{
        g.save();g.translate(-w/2,-h/2);
        if(FLAT){kit.flatPaint(g,w,h,t,renderer,flatView,(WW,HH)=>v==='play'?quiz.draw(WW,HH):v==='gods'?gods.draw(WW,HH):v==='myths'?myths.draw(WW,HH):drawTimeline(WW,HH));g.restore();return;}
        renderer.begin(w,h,Math.min(2,devicePixelRatio||1));const overlay=drawGlobe(w,h);renderer.end();
        g.drawImage(renderer.canvas,0,0,w,h);overlay(g);g.restore();
      });
      canvas.tabIndex=0;
      const tapAt=(x,y)=>{let best=null,bd=Infinity;for(const hit of hits){const d=hit.rect?(x>=hit.rect[0]&&x<=hit.rect[0]+hit.rect[2]&&y>=hit.rect[1]&&y<=hit.rect[1]+hit.rect[3]?-1:Infinity):Math.hypot(hit.x-x,hit.y-y)-hit.r;if(d<bd){bd=d;best=hit;}}if(best&&bd<12)best.pick();};
      if(FLAT){kit.flatGestures(canvas,flatView,{repaint,tap:v==='play'?(x,y)=>quiz.tap(x,y):v==='gods'?(x,y)=>gods.tap(x,y):v==='myths'?(x,y)=>myths.tap(x,y):tapAt,turn:null});return;}
      kit.gestures(canvas,{repaint,
        turn:(dx,dy)=>{const k=60/(Math.min(canvas.clientWidth,canvas.clientHeight)*.42*state.zoom);state.lon-=dx*k;state.lat=clamp(state.lat+dy*k,-80,80);state.idle=performance.now();},
        zoom:f=>{state.zoom=clamp(state.zoom*f,.7,5);state.idle=performance.now();},tap:tapAt});
    }

    // ---- Globe ----
    function drawGlobe(w,h){
      if(performance.now()-state.idle>6000&&!matchMedia('(prefers-reduced-motion: reduce)').matches)state.lon=(state.lon+.03+540)%360-180;
      const Rr=Math.min(w*.42,h*.42)*state.zoom,cx=w/2,cy=h*.48,l0=state.lon*RAD,p0=state.lat*RAD;
      const c0=Math.cos(p0),s0=Math.sin(p0),cl=Math.cos(l0),sl=Math.sin(l0),f=[c0*cl,c0*sl,s0],e=[-sl,cl,0],nn=[-s0*cl,-s0*sl,c0];
      const project=(v,rim)=>{const z=v[0]*f[0]+v[1]*f[1]+v[2]*f[2];let x=v[0]*e[0]+v[1]*e[1]+v[2]*e[2],y=v[0]*nn[0]+v[1]*nn[1]+v[2]*nn[2];if(rim&&z<0){const k=1/(Math.hypot(x,y)||1);x*=k;y*=k;}return [cx+Rr*x,cy-Rr*y,z];};
      renderer.spheres([{x:cx,y:cy,r:Rr,kind:'globe',color:[.05,.12,.17],glow:1.06,alpha:.97}]);
      const strokes=[];
      for(let la=-60;la<=60;la+=30){const pts=[];for(let lo=-180;lo<=180;lo+=5){const p=project(unit(lo,la));pts.push(p[2]>0?[p[0],p[1]]:null);}strokes.push({points:pts,color:[.6,.75,.85,.1],width:1});}
      for(let lo=-180;lo<180;lo+=30){const pts=[];for(let la=-90;la<=90;la+=5){const p=project(unit(lo,la));pts.push(p[2]>0?[p[0],p[1]]:null);}strokes.push({points:pts,color:[.6,.75,.85,.1],width:1});}
      renderer.strokes(strokes);
      const land=[];for(const c of countries){const rings=[];for(const ring of c){let vis=false;const pts=ring.map(v=>{const q=project(v,true);if(q[2]>0)vis=true;return [q[0],q[1]];});if(vis)rings.push(pts);}if(rings.length)land.push(rings);}
      // Lines to where the chosen religion spread, drawn over the land in the overlay.
      const sel=R[state.pick],routes=[],ends=[];
      if(shown().includes(sel))for(const s of sel.spread){const pts=arc(sel.v,s.v).map(v=>{const q=project(v);return q[2]>0?[q[0],q[1]]:null;});routes.push(pts);const q=project(s.v);if(q[2]>0)ends.push([q[0],q[1],s.where]);}
      hits=[];const marks=[],labels=[];
      // Pins that share a birthplace (Judaism and Christianity in Jerusalem) are nudged apart.
      const placed=new Map();
      for(const r of shown()){
        const q=project(r.v);if(q[2]<=0)continue;const on=r.i===state.pick,key=Math.round(q[0]/6)+','+Math.round(q[1]/6),n=placed.get(key)||0;placed.set(key,n+1);
        const x=q[0]+n*12,y=q[1];
        marks.push([x,y,on,r.family]);
        hits.push({x,y,r:9,pick:()=>choose(r.i,false)});
        if(on||w>=700||state.family>=0||state.zoom>1.6)labels.push([r.name,x,y-16,on,!on]);
      }
      return g=>{
        g.save();g.beginPath();g.arc(cx,cy,Rr,0,Math.PI*2);g.clip();
        g.fillStyle='rgba(200,190,150,.26)';g.strokeStyle='rgba(225,215,185,.3)';g.lineWidth=.6;
        for(const rings of land){g.beginPath();for(const ring of rings){ring.forEach((q,k)=>k?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();}g.fill('evenodd');g.stroke();}
        g.strokeStyle=COLOURS[sel.family];g.lineWidth=2;g.setLineDash([6,4]);
        for(const pts of routes){g.beginPath();let pen=false;for(const p of pts){if(!p){pen=false;continue;}pen?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]);pen=true;}g.stroke();}
        g.setLineDash([]);
        for(const [x,y] of ends){g.beginPath();g.arc(x,y,4,0,Math.PI*2);g.fillStyle='#0b1324';g.fill();g.strokeStyle=COLOURS[sel.family];g.lineWidth=2;g.stroke();}
        for(const [x,y,on,fam] of marks.sort((a,b)=>a[2]-b[2])){
          g.beginPath();g.arc(x,y,(on?8:5)+3,0,Math.PI*2);g.fillStyle='rgba(0,0,0,.55)';g.fill();
          g.beginPath();g.arc(x,y,on?8:5,0,Math.PI*2);g.fillStyle=COLOURS[fam];g.fill();
          if(on){g.strokeStyle='#fff6e2';g.lineWidth=2;g.stroke();}
        }
        g.restore();
        kit.labels(g,[...labels,...ends.map(([x,y,t])=>[t,x,y+16,false,true])],'700 12px ui-monospace, SFMono-Regular, Menlo, monospace',{chip:true});
        // On phones the colour chips in the panel serve as the legend.
        if(w>=520)legend(g,14,14);
      };
    }
    function legend(g,x,y){
      g.save();g.font='600 12px ui-monospace, SFMono-Regular, Menlo, monospace';g.textBaseline='middle';g.textAlign='left';
      M.families.forEach((s,i)=>{const on=state.family<0||state.family===i;g.globalAlpha=on?1:.35;g.beginPath();g.arc(x+6,y+i*18+9,5,0,Math.PI*2);g.fillStyle=COLOURS[i];g.fill();g.fillStyle='#f2efe4';g.fillText(s,x+16,y+i*18+9);});
      g.globalAlpha=1;g.strokeStyle='rgba(242,239,228,.8)';g.setLineDash([5,3]);g.lineWidth=1.5;const ly=y+M.families.length*18+9;g.beginPath();g.moveTo(x,ly);g.lineTo(x+12,ly);g.stroke();g.setLineDash([]);g.fillStyle='#f2efe4';g.fillText('Where it spread',x+16,ly);
      g.restore();
    }

    // ---- Timeline ----
    function drawTimeline(WW,HH){
      const list=shown().slice().sort((a,b)=>a.year-b.year);hits=[];
      const L=Math.min(250,WW*.34),Rx=WW-24,top=44,bottom=HH-34,row=Math.min(30,(bottom-top)/list.length),X=y=>L+toU(y)*(Rx-L);
      list.forEach((r,j)=>hits.push({rect:[0,top+j*row,WW,row],pick:()=>choose(r.i,false)}));
      return g=>{
        g.save();g.font='600 11px ui-monospace, SFMono-Regular, Menlo, monospace';g.textBaseline='middle';
        let lastX=-Infinity;for(const y of [-50000,-2000,-1000,-500,0,500,1000,1500,2000]){const x=X(y);if(x-lastX<58)continue;lastX=x;g.strokeStyle='rgba(220,230,240,.12)';g.lineWidth=1;g.beginPath();g.moveTo(x,top-12);g.lineTo(x,bottom);g.stroke();g.fillStyle='rgba(220,230,240,.55)';g.textAlign='center';g.fillText(y===0?'AD 1':y<0?Math.round(-y).toLocaleString('en-GB')+' BC':String(y),x,top-22);}
        list.forEach((r,j)=>{
          const y=top+j*row+row/2,on=r.i===state.pick,x0=X(r.year),x1=X(2026),bh=Math.max(4,row*.5);
          if(on){g.fillStyle='rgba(255,224,168,.12)';g.fillRect(0,y-row/2,WW,row);}
          g.fillStyle=on?'#ffe0a8':'#f2efe4';g.textAlign='right';g.font=(on?'700 ':'600 ')+Math.round(clamp(row*.45,9,12))+'px ui-monospace, SFMono-Regular, Menlo, monospace';
          let t=r.name;while(g.measureText(t).width>L-16&&t.length>4)t=t.slice(0,-2).trimEnd()+'…';g.fillText(t.replace(/……$/,'…'),L-10,y);
          // The start of the bar fades in, because the earliest dates are uncertain.
          const grad=g.createLinearGradient(x0,0,Math.min(x1,x0+40),0);grad.addColorStop(0,COLOURS[r.family]+'30');grad.addColorStop(1,COLOURS[r.family]);
          g.fillStyle=grad;g.beginPath();g.roundRect?g.roundRect(x0,y-bh/2,Math.max(3,x1-x0),bh,bh/2):g.rect(x0,y-bh/2,Math.max(3,x1-x0),bh);g.fill();
          if(on){g.strokeStyle='#fff6e2';g.lineWidth=1.5;g.stroke();g.fillStyle='#ffe0a8';g.textAlign='left';g.font='600 11px ui-monospace, SFMono-Regular, Menlo, monospace';const lab=r.year<-5000?r.when:yearText(r.year)+(r.year<1000?' (about)':'');if(x0+8+g.measureText(lab).width<x1-8){g.fillStyle='#0b1324';g.fillText(lab,x0+8,y+.5);}}
        });
        g.textAlign='left';g.fillStyle='rgba(220,230,240,.6)';g.font='600 11px ui-monospace, SFMono-Regular, Menlo, monospace';const foot='Each bar starts when a religion began and runs to today. Faded starts mean the date is uncertain.';if(g.measureText(foot).width<WW-28)g.fillText(foot,14,HH-14);
        g.restore();
      };
    }

    build();
    return {
      open(id){
        const [kind,...rest]=String(id).split(':'),key=rest.join(':');
        if(kind==='religion'){const i=R.findIndex(r=>r.name===key);if(i>=0){state.pick=i;state.family=-1;if(state.view!=='timeline')state.view='globe';}}
        if(kind==='god'){state.view='gods';gods.open(key);}
        if(kind==='myth'){state.view='myths';myths.open(key);}
        build();if(kind==='religion')show(true);
      },
      get webgl(){return renderer.webgl;},
      dispose(){renderer.release();}
    };
  }
  const M=globalThis.lullMythology,count=list=>list.reduce((a,[,items])=>a+items.length,0);
  return {mount,total:M?M.religions.length+count(M.gods)+count(M.myths):102};
})();
