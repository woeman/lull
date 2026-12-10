// Politics station: political thinkers in a 3D time tunnel, boards of ideologies, key ideas and
// systems of government, and a globe of landmark documents and turning points.
// Loaded with station-gl.js, economics-data.js (country outlines), thinker-tunnel.js,
// politics-thinkers.js and politics-ideas.js the first time the station opens.
//
// Sources
//  Thinkers, ideologies, concepts, systems and landmarks: the reference notes "Political Thought:
//    A History" supplied for LULL, checked against Encyclopaedia Britannica. Explanations are written for LULL.
//  Countries: Natural Earth 1:110m (public domain).
(globalThis.lullStations??={}).politics=(()=>{
  const RAD=Math.PI/180,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const unit=(lon,lat)=>{lon*=RAD;lat*=RAD;return [Math.cos(lat)*Math.cos(lon),Math.cos(lat)*Math.sin(lon),Math.sin(lat)];};
  const yearText=y=>y<0?Math.round(-y)+' BC':String(Math.round(y));
  const BOARDS={
    ideologies:{title:'Ideologies',noun:'ideology',intro:'An ideology is a connected set of beliefs about how society should be run. They come in families that share a root idea and then disagree about the rest. Tap a card to read about it.',fields:['Key thinkers','Core belief','High point']},
    concepts:{title:'Key ideas',noun:'idea',intro:'The big ideas of political thought, grouped by the question they answer. Tap a card for who came up with it and what it means.',fields:['Who and when','What it means']},
    systems:{title:'Systems of government',noun:'system',intro:'How countries are actually governed: who holds power, how the government is formed, how power is divided across territory, and how votes become seats. Tap a card for how it works and examples.',fields:['Examples','How it works']}
  };
  const colour=(s,n)=>{const h=(s/n*.85+.05)%1,l=.6,sat=.55,a=sat*Math.min(l,1-l),f=k=>{const x=(k+h*12)%12;return l-a*Math.max(-1,Math.min(x-3,9-x,1));};return [f(0),f(8),f(4)];};
  const css=(c,a=1)=>'rgba('+c.map(v=>Math.round(v*255)).join(',')+','+a+')';
  // Landmark timeline: ancient centuries compressed, modern ones stretched.
  const KNOTS=[[-1800,0],[0,.2],[1500,.38],[1800,.58],[2020,1]];
  const toU=y=>{for(let i=1;i<KNOTS.length;i++){const [y0,u0]=KNOTS[i-1],[y1,u1]=KNOTS[i];if(y<=y1||i===KNOTS.length-1)return u0+(clamp(y,y0,y1)-y0)/(y1-y0)*(u1-u0);}return 1;};
  const fromU=u=>{for(let i=1;i<KNOTS.length;i++){const [y0,u0]=KNOTS[i-1],[y1,u1]=KNOTS[i];if(u<=u1||i===KNOTS.length-1)return y0+(clamp(u,u0,u1)-u0)/(u1-u0)*(y1-y0);}return 2020;};

  function mount(api){
    const {box,action}=api,kit=globalThis.lullStationGL,renderer=kit.make(),flatView=kit.flatView();
    const I=globalThis.lullPoliticsIdeas,E=globalThis.lullEconomicsData;
    const tunnel=globalThis.lullThinkerTunnel(globalThis.lullPoliticsThinkers,{api,kit,renderer,noun:'thinker',
      intro:'Political thought as a tunnel through time. Each coloured lane running along it is a tradition or school, each point a thinker, and the lines show who drew on whom. Drag sideways to travel through time, drag up or down to roll the tunnel, and tap a point to read about that person.',
      credit:'Thinkers, dates and key works follow the reference notes <i>Political Thought: A History</i> supplied for LULL, checked against Encyclopaedia Britannica. Summaries are written for LULL.'});
    const state={view:'thinkers',pick:{ideologies:null,concepts:null,systems:null},mark:I.landmarks.length-1,until:1,lon:10,lat:35,zoom:1,idle:0};
    let canvas=null,hits=[],infoBox=null;
    const repaint=()=>api.repaint();
    const countries=E.countries.map(([iso,name,rings])=>({rings:rings.map(flat=>{const pts=[];for(let k=0;k<flat.length;k+=2)pts.push(unit(flat[k]/10,flat[k+1]/10));return pts;})}));
    const landmarks=I.landmarks.map(([year,name,place,lon,lat,why])=>({year,name,place,why,v:unit(lon,lat),lon,lat}));

    function rail(){
      const c=api.controls;c.replaceChildren();
      for(const [key,label] of [['thinkers','Thinkers through time'],['ideologies','Ideologies'],['concepts','Key ideas'],['systems','Systems of government'],['landmarks','Landmarks in history']]){
        const b=action(label,()=>{if(state.view!==key)api.fade(()=>{state.view=key;build();});});b.dataset.politics=key;b.setAttribute('aria-pressed',String(state.view===key));c.append(b);
      }
    }
    function credit(html){const p=box('p','physics-note');p.innerHTML=html;return p;}
    function build(){
      rail();const v=state.view,B=BOARDS[v];
      api.dossier('Politics',{thinkers:'Political thinkers through time',landmarks:'Landmarks in political history'}[v]||B.title,'<div class="physics-record astro-record"></div>');
      const panel=api.dossierEl.querySelector('.astro-record');
      if(v==='thinkers')tunnel.panel(panel);else if(v==='landmarks')panelLandmarks(panel);else panelBoard(panel,v);
      const hint=v==='thinkers'?'Drag sideways to travel through time · tap a thinker':v==='landmarks'?'Drag to turn · tap a landmark':B.title+' · tap a card · zoom with the buttons';
      api.label(hint);
      const FLAT=!!B;if(v!==flatView.for){Object.assign(flatView,kit.flatView(),{for:v});}
      canvas=api.projection('station-view politics',hint,(g,w,h,t)=>{
        g.save();g.translate(-w/2,-h/2);
        if(FLAT){kit.flatPaint(g,w,h,t,renderer,flatView,(W,H)=>drawBoard(W,H,v));g.restore();return;}
        renderer.begin(w,h,Math.min(2,devicePixelRatio||1));
        const overlay=v==='thinkers'?tunnel.draw(w,h):drawLandmarks(w,h);renderer.end();
        if(v==='thinkers')tunnel.backdrop(g,w,h);
        g.drawImage(renderer.canvas,0,0,w,h);overlay?.(g);g.restore();
      });
      canvas.tabIndex=0;
      const tapAt=(x,y)=>{let best=null,bd=Infinity;for(const hit of hits){const d=hit.rect?(x>=hit.rect[0]&&x<=hit.rect[0]+hit.rect[2]&&y>=hit.rect[1]&&y<=hit.rect[1]+hit.rect[3]?-1:Infinity):Math.hypot(hit.x-x,hit.y-y)-hit.r;if(d<bd){bd=d;best=hit;}}if(best&&bd<10)best.pick();};
      if(FLAT){kit.flatGestures(canvas,flatView,{repaint,tap:tapAt,turn:null});return;}
      if(v==='thinkers'){kit.gestures(canvas,{repaint,turn:(dx,dy)=>tunnel.turn(dx,dy),zoom:f=>tunnel.zoom(f),tap:(x,y)=>tunnel.tap(x,y)});return;}
      kit.gestures(canvas,{repaint,
        turn:(dx,dy)=>{const [w,h]=[canvas.clientWidth,canvas.clientHeight],k=60/(Math.min(w,h)*.42*state.zoom);state.lon-=dx*k;state.lat=clamp(state.lat+dy*k,-80,80);state.idle=performance.now();},
        zoom:f=>{state.zoom=clamp(state.zoom*f,.7,5);state.idle=performance.now();},tap:tapAt});
    }

    // ---- Boards of cards (ideologies, key ideas, systems) ----
    function panelBoard(panel,v){
      const B=BOARDS[v],groups=I[v];
      panel.append(box('p','physics-guide',B.intro));
      const pick=box('select','');pick.dataset.card=v;pick.setAttribute('aria-label','Choose an '+B.noun);pick.append(new Option('Choose '+(B.noun==='system'?'a ':'an ')+B.noun+'…',''));
      groups.forEach(([g,items],gi)=>{const og=document.createElement('optgroup');og.label=g;items.forEach((it,ii)=>og.append(new Option(it[0],gi+':'+ii)));pick.append(og);});
      pick.onchange=()=>{if(pick.value){const [gi,ii]=pick.value.split(':').map(Number);choose(v,gi,ii);}};
      const l=box('label','physics-range');l.append(box('span','',B.noun[0].toUpperCase()+B.noun.slice(1)),pick);panel.append(l);
      infoBox=box('div','astro-info');panel.append(infoBox);
      panel.append(credit('Grouping and examples follow the reference notes <i>Political Thought: A History</i> supplied for LULL, checked against Encyclopaedia Britannica. Explanations are written for LULL.'));
      showCard(v);
    }
    function choose(v,gi,ii){state.pick[v]=[gi,ii];showCard(v);repaint();}
    function showCard(v){
      if(!infoBox)return;const B=BOARDS[v],p=state.pick[v],pick=api.dossierEl.querySelector('select[data-card]');
      if(pick)pick.value=p?p.join(':'):'';
      if(!p){infoBox.replaceChildren(box('p','physics-guide','Tap a card on the board or choose from the list.'));return;}
      const [group,items]=I[v][p[0]],it=items[p[1]];
      infoBox.replaceChildren(box('h3','astro-name',it[0]));
      const facts={'Group':group};
      if(v==='ideologies'){facts['Key thinkers']=it[1];facts['High point']=it[3];}else facts[B.fields[0]]=it[1];
      infoBox.insertAdjacentHTML('beforeend',api.facts(facts));
      infoBox.append(box('p','physics-guide',it[2]));
      // Link to thinkers in the tunnel whose names appear here.
      const T=globalThis.lullPoliticsThinkers.thinkers,found=T.filter(t=>{const last=t[0].split(' ').at(-1);return last.length>3&&new RegExp('\\b'+last+'\\b').test(it[1]);});
      if(found.length){const row=box('div','tunnel-links');row.append(box('span','','Meet them in the tunnel'));for(const t of found.slice(0,4))row.append(action(t[0],()=>api.fade(()=>{state.view='thinkers';build();tunnel.open(t[0]);})));infoBox.append(row);}
      api.note(v.slice(0,-1)+':'+it[0],it[0]);
    }
    function wrap(g,text,max){const words=text.split(' '),lines=[];let line='';for(const w of words){const t=line?line+' '+w:w;if(g.measureText(t).width>max&&line){lines.push(line);line=w;}else line=t;}if(line)lines.push(line);return lines;}
    function drawBoard(W,H,v){
      hits=[];const groups=I[v],n=groups.length,pad=Math.max(10,W*.015);
      const cols=W/n>=105?n:clamp(Math.floor(W/130),1,n),rows=Math.ceil(n/cols),cw=(W-pad*2)/cols,gh=(H-pad*2)/rows,sel=state.pick[v];
      const fs=Math.round(clamp(cw/12,10,13));
      return g=>{
        g.save();g.textBaseline='middle';
        groups.forEach(([name,items],gi)=>{
          const gx=pad+(gi%cols)*cw,gy=pad+Math.floor(gi/cols)*gh,c=colour(gi,n),inner=cw-8;
          g.font='700 '+(fs-1)+'px ui-monospace, SFMono-Regular, Menlo, monospace';
          const head=wrap(g,name.toUpperCase(),inner-6).slice(0,2),hh=head.length*(fs+2)+10;
          g.fillStyle=css(c.map(x=>Math.min(1,x*.6+.4)));head.forEach((t,k)=>{g.textAlign='left';g.fillText(t,gx+6,gy+8+k*(fs+2)+fs/2);});
          g.fillStyle=css(c,.7);g.fillRect(gx+6,gy+hh,inner-6,2);
          const top=gy+hh+8,avail=gh-hh-14,ch=Math.min(fs*3.6,avail/items.length-4);
          g.font='600 '+fs+'px ui-monospace, SFMono-Regular, Menlo, monospace';
          items.forEach((it,ii)=>{
            const x=gx+4,y=top+ii*(ch+4),on=sel&&sel[0]===gi&&sel[1]===ii;
            g.beginPath();g.roundRect?g.roundRect(x,y,inner,ch,6):g.rect(x,y,inner,ch);
            g.fillStyle=on?'rgba(255,224,168,.95)':css(c.map(x=>x*.28),.95);g.fill();
            g.strokeStyle=on?'#fff2d6':css(c,.55);g.lineWidth=on?2:1;g.stroke();
            g.fillStyle=on?'#1b1a12':'#f2efe4';g.textAlign='center';
            // Shrink the text until the whole name fits on the card.
            let size=fs,lines;for(;;){g.font='600 '+size+'px ui-monospace, SFMono-Regular, Menlo, monospace';lines=wrap(g,it[0],inner-10);if(size<=8||(lines.length*(size+2)<=ch-2&&lines.every(t=>g.measureText(t).width<=inner-6)))break;size-=.5;}
            lines.forEach((t,k)=>g.fillText(t,x+inner/2,y+ch/2+(k-(lines.length-1)/2)*(size+2)));
            hits.push({rect:[x,y,inner,ch],pick:()=>choose(v,gi,ii)});
          });
        });
        g.restore();
      };
    }

    // ---- Landmarks on a globe ----
    let slider=null,sliderOut=null;
    function panelLandmarks(panel){
      panel.append(box('p','physics-guide','Documents, revolutions and turning points that changed how people are governed, from the first written laws to the present. Move the slider to travel through time; landmarks appear as their year arrives.'));
      const lab=box('label','physics-range');slider=box('input','');slider.type='range';slider.min=0;slider.max=1000;slider.value=Math.round(state.until*1000);sliderOut=box('output','',yearText(fromU(state.until)));
      slider.oninput=()=>{state.until=Number(slider.value)/1000;sliderOut.textContent=yearText(fromU(state.until));const last=landmarks.findLastIndex(m=>toU(m.year)<=state.until);if(last>=0&&last!==state.mark){state.mark=last;showMark(false);}repaint();};
      lab.append(box('span','','Up to the year'),slider,sliderOut);panel.append(lab);
      const pick=box('select','');pick.dataset.landmark='';pick.setAttribute('aria-label','Choose a landmark');
      landmarks.forEach((m,i)=>pick.append(new Option(yearText(m.year)+' · '+m.name,i)));pick.value=state.mark;
      pick.onchange=()=>{state.mark=Number(pick.value);state.until=Math.max(state.until,toU(landmarks[state.mark].year));showMark(true);repaint();};
      const l2=box('label','physics-range');l2.append(box('span','','Landmark'),pick);panel.append(l2);
      infoBox=box('div','astro-info');panel.append(infoBox);
      panel.append(credit('Landmarks follow the reference notes <i>Political Thought: A History</i> supplied for LULL, checked against Encyclopaedia Britannica. Locations are approximate. Borders: Natural Earth (today’s countries).'));
      showMark(true);
    }
    function showMark(move){
      const m=landmarks[state.mark];if(!m||!infoBox)return;
      if(move){state.lon=m.lon;state.lat=clamp(m.lat,-60,60);state.idle=performance.now();}
      if(slider){slider.value=Math.round(state.until*1000);sliderOut.textContent=yearText(fromU(state.until));}
      const pick=api.dossierEl.querySelector('select[data-landmark]');if(pick)pick.value=state.mark;
      infoBox.replaceChildren(box('h3','astro-name',m.name));
      infoBox.insertAdjacentHTML('beforeend',api.facts({'Year':yearText(m.year),'Place':m.place}));
      infoBox.append(box('p','physics-guide',m.why));
      api.note('landmark:'+m.name,m.name);
    }
    function drawLandmarks(w,h){
      if(performance.now()-state.idle>6000&&!matchMedia('(prefers-reduced-motion: reduce)').matches)state.lon=(state.lon+.03+540)%360-180;
      const R=Math.min(w*.42,h*.42)*state.zoom,cx=w/2,cy=h*.47,l0=state.lon*RAD,p0=state.lat*RAD;
      const c0=Math.cos(p0),s0=Math.sin(p0),cl=Math.cos(l0),sl=Math.sin(l0),f=[c0*cl,c0*sl,s0],e=[-sl,cl,0],nn=[-s0*cl,-s0*sl,c0];
      const project=(v,rim)=>{const z=v[0]*f[0]+v[1]*f[1]+v[2]*f[2];let x=v[0]*e[0]+v[1]*e[1]+v[2]*e[2],y=v[0]*nn[0]+v[1]*nn[1]+v[2]*nn[2];if(rim&&z<0){const k=1/(Math.hypot(x,y)||1);x*=k;y*=k;}return [cx+R*x,cy-R*y,z];};
      renderer.spheres([{x:cx,y:cy,r:R,kind:'globe',color:[.05,.12,.17],glow:1.06,alpha:.97}]);
      const strokes=[];
      for(let la=-60;la<=60;la+=30){const pts=[];for(let lo=-180;lo<=180;lo+=5){const p=project(unit(lo,la));pts.push(p[2]>0?[p[0],p[1]]:null);}strokes.push({points:pts,color:[.5,.8,.75,.10],width:1});}
      for(let lo=-180;lo<180;lo+=30){const pts=[];for(let la=-90;la<=90;la+=5){const p=project(unit(lo,la));pts.push(p[2]>0?[p[0],p[1]]:null);}strokes.push({points:pts,color:[.5,.8,.75,.10],width:1});}
      renderer.strokes(strokes);
      const land=[];for(const c of countries){const rings=[];for(const ring of c.rings){let vis=false;const pts=ring.map(v=>{const q=project(v,true);if(q[2]>0)vis=true;return [q[0],q[1]];});if(vis)rings.push(pts);}if(rings.length)land.push(rings);}
      hits=[];const marks=[],labels=[],now=fromU(state.until);
      landmarks.forEach((m,i)=>{
        if(m.year>now+.5)return;const q=project(m.v);if(q[2]<=0)return;
        const age=toU(now)-toU(m.year),fresh=clamp(1-age/.25,.25,1),sel=i===state.mark;
        marks.push([q[0],q[1],sel?8:4+fresh*2,sel,fresh]);
        hits.push({x:q[0],y:q[1],r:8,pick:()=>{state.mark=i;showMark(false);repaint();}});
        if(sel)labels.push([yearText(m.year)+' · '+m.name,q[0],q[1]-18,true]);
      });
      return g=>{
        g.save();g.beginPath();g.arc(cx,cy,R,0,Math.PI*2);g.clip();
        g.fillStyle='rgba(170,190,150,.28)';g.strokeStyle='rgba(200,220,190,.32)';g.lineWidth=.6;
        for(const rings of land){g.beginPath();for(const ring of rings){ring.forEach((q,k)=>k?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();}g.fill('evenodd');g.stroke();}
        for(const [x,y,r,sel,fresh] of marks.sort((a,b)=>a[3]-b[3])){
          g.beginPath();g.arc(x,y,r+3,0,Math.PI*2);g.fillStyle='rgba(0,0,0,.5)';g.fill();
          g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=sel?'#ffe0a8':'rgba(255,170,120,'+(.35+fresh*.6)+')';g.fill();
          if(sel){g.strokeStyle='#fff6e2';g.lineWidth=2;g.stroke();}
        }
        g.restore();
        g.fillStyle='rgba(255,236,200,.95)';g.font='600 '+Math.round(Math.max(18,Math.min(30,w/30)))+'px Georgia, serif';g.textAlign='left';g.textBaseline='top';g.shadowColor='#000';g.shadowBlur=6;g.fillText(yearText(now),18,14);g.shadowBlur=0;
        kit.labels(g,labels,'700 12px ui-monospace, SFMono-Regular, Menlo, monospace',{chip:true});
      };
    }

    build();
    return {
      open(id){
        const [kind,...rest]=String(id).split(':'),key=rest.join(':');
        if(kind==='thinker'){state.view='thinkers';build();tunnel.open(key);return;}
        if(kind==='landmark'){const i=landmarks.findIndex(m=>m.name===key);if(i>=0){state.view='landmarks';state.mark=i;state.until=Math.max(state.until,toU(landmarks[i].year));}}
        for(const v of Object.keys(BOARDS))if(kind===v.slice(0,-1))I[v].forEach(([,items],gi)=>items.forEach((it,ii)=>{if(it[0]===key){state.view=v;state.pick[v]=[gi,ii];}}));
        build();
      },
      get webgl(){return renderer.webgl;},
      dispose(){renderer.release();}
    };
  }
  // Trackable: thinkers, ideologies, key ideas, systems of government and landmarks.
  const I=globalThis.lullPoliticsIdeas,count=v=>I?I[v].reduce((a,[,items])=>a+items.length,0):0;
  return {mount,total:(globalThis.lullPoliticsThinkers?.thinkers.length||0)+count('ideologies')+count('concepts')+count('systems')+(I?.landmarks.length||0)};
})();
