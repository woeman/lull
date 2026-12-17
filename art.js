// Art & Architecture station: painters, sculptors and architects on a timeline, a board of building
// styles, the parts of buildings drawn one by one (column orders, arches, the flying buttress), and an
// artist's colour wheel with colour harmonies.
// Loaded with station-gl.js, thinker-tunnel.js, card-board.js and art-data.js the first time it opens.
//
// Sources: Encyclopaedia Britannica, Smarthistory, the Metropolitan Museum's Heilbrunn Timeline of Art
// History and museum collection pages. Summaries are written for LULL.
(globalThis.lullStations??={}).art=(()=>{
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const CREDIT='Written for LULL from Encyclopaedia Britannica, Smarthistory and the Metropolitan Museum’s Heilbrunn Timeline of Art History.';
  // The artist's (red–yellow–blue) colour wheel, starting at red and going round through orange and yellow.
  const HUES=[['Red','#e8291c',1],['Red-orange','#f25d12',3],['Orange','#f7941d',2],['Yellow-orange','#fbbf24',3],['Yellow','#f9e43a',1],['Yellow-green','#a8cf3a',3],['Green','#3fa34d',2],['Blue-green','#1e8c8c',3],['Blue','#1f5fd1',1],['Blue-violet','#4b3bc2',3],['Violet','#7d2fa8',2],['Red-violet','#b8236e',3]];
  const KIND=['','Primary','Secondary','Tertiary'];
  const HARMONY={
    complementary:{name:'Complementary',steps:[0,6],text:'Two colours opposite each other on the wheel. Side by side they make each other look brighter; mixed, they cancel out into a brownish grey.',art:'Van Gogh’s Café Terrace at Night sets yellow-orange lamplight against a blue-violet sky. Monet’s Impression, Sunrise puts an orange sun on blue water.'},
    analogous:{name:'Analogous',steps:[-1,0,1],text:'Three neighbours on the wheel. They share a colour, so they sit together calmly and feel natural, like a sunset or a forest.',art:'Monet’s late Water Lilies are built almost entirely from blues, blue-greens and violets.'},
    triadic:{name:'Triadic',steps:[0,4,8],text:'Three colours evenly spaced around the wheel, making a triangle. Lively and balanced, especially the three primaries.',art:'Mondrian’s compositions use only the triad red, yellow and blue, with black lines on white.'},
    split:{name:'Split complementary',steps:[0,5,7],text:'One colour plus the two neighbours of its opposite. It keeps the punch of complementary colours with less clash.',art:'A common choice in posters and in many Impressionist landscapes: warm orange light against blue-green and blue-violet shade.'},
    tetradic:{name:'Square',steps:[0,3,6,9],text:'Four colours evenly spaced: two pairs of complements. Very rich, so artists usually let one colour lead and use the others as accents.',art:'Matisse’s paper cut-outs often mix four or more strong colours, one of them dominant.'}};

  function mount(api){
    const {box,action}=api,kit=globalThis.lullStationGL,renderer=kit.make(),flatView=kit.flatView();
    const A=globalThis.lullArtists,STYLES=globalThis.lullArtStyles,PARTS=globalThis.lullArtParts;
    const tunnel=globalThis.lullThinkerTunnel(A,{api,kit,renderer,noun:'artist',
      intro:'Painters, sculptors and architects on a timeline, from ancient Greece to today. Time runs from left to right and each movement has its own row. Tap a dot to read about that artist and their key work, and see whom they learned from and whom they inspired. Drag sideways or use the zoom buttons to look closer.',
      credit:CREDIT});
    const styles=globalThis.lullCardBoard(STYLES,{api,noun:'style',note:'style',credit:CREDIT,
      intro:'The great building styles, grouped by period. Each card says how to spot that style and where to see it. Tap a card to read it.',
      facts:(it,g)=>({'Period':g,'See it at':it[1]})});
    const state={view:'artists',part:0,hue:0,harmony:'complementary'};
    let canvas=null,hits=[],infoBox=null;
    const repaint=()=>api.repaint();
    const VIEWS=[['artists','Artists through time'],['styles','Building styles'],['parts','Columns and arches'],['colour','The colour wheel'],['play','Play']];
    // ---- Activities ----
    const Q=globalThis.lullActivity,people=A.thinkers,styleCards=STYLES.flatMap(([period,items])=>items.map(it=>[...it,period]));
    const swatches=(cols,op,shown)=>(g,x,y,w,h)=>{
      const n=cols.length,r=Math.max(4,Math.min(h*.32,w/(n*2.6))),gapX=w/(n),cy=y+h*.45;
      cols.forEach((c,k)=>{const cx=x+gapX*(k+.5),hidden=k===n-1&&!shown;
        g.beginPath();g.arc(cx,cy,r,0,Math.PI*2);g.fillStyle=hidden?'rgba(242,239,228,.08)':HUES[c][1];g.fill();g.strokeStyle='rgba(242,239,228,.5)';g.lineWidth=1.5;g.stroke();
        g.fillStyle='#f2efe4';g.textAlign='center';g.textBaseline='middle';
        if(hidden){g.font='700 '+Math.round(r*.8)+'px Georgia, serif';g.fillText('?',cx,cy);}
        else{g.font='600 13px ui-monospace, SFMono-Regular, Menlo, monospace';g.fillText(HUES[c][0],cx,cy+r+16);}
        if(k<n-1){g.font='700 '+Math.round(r*.6)+'px Georgia, serif';g.fillStyle='#ffe0a8';g.fillText(k===n-2?op:'+',cx+gapX/2,cy);}});
    };
    const play=Q('art',[
      {id:'mix',name:'Colour mixing',make(){
        if(Math.random()<.35){const i=Math.floor(Math.random()*12),o=(i+6)%12;return Q.choice('What is the complementary colour of '+HUES[i][0].toLowerCase()+', the one opposite it on the wheel?',HUES[o][0],HUES.map(h=>h[0]),HUES[i][0]+' and '+HUES[o][0].toLowerCase()+' sit opposite each other. Side by side they make each other glow.',4,{visual:(g,x,y,w,h,shown)=>swatches([i,o],'↔',shown)(g,x,y,w,h)});}
        const i=Q.any([1,2,3,5,6,7,9,10,11]),d=HUES[i][2]===2?2:1,a=(i-d+12)%12,b=(i+d)%12;
        return Q.choice('Mix '+HUES[a][0].toLowerCase()+' and '+HUES[b][0].toLowerCase()+'. What do you get?',HUES[i][0],HUES.map(h=>h[0]),HUES[i][0]+' is a '+(d===2?'secondary colour: two primaries mixed.':'tertiary colour: a primary mixed with the secondary next to it.'),4,{visual:(g,x,y,w,h,shown)=>swatches([a,b,i],'=',shown)(g,x,y,w,h)});}},
      {id:'who',name:'Who made it?',make(){const t=Q.any(people),near=people.filter(p=>p!==t&&Math.abs(p[6]-t[6])<250).map(p=>p[0]);
        return Q.choice('Who made '+t[3]+'?',t[0],near.length>=3?near:people.map(p=>p[0]),t[0]+' ('+t[1]+'): '+t[4]);}},
      {id:'style',name:'Name that style',make(){const c=Q.any(styleCards),same=styleCards.filter(x=>Math.abs(STYLES.findIndex(g=>g[0]===x[3])-STYLES.findIndex(g=>g[0]===c[3]))<=1).map(x=>x[0]);
        return Q.choice('Which building style is this? “'+Q.hide(c[2],c[0])+'”',c[0],same,'See it at: '+c[1]+'.');}},
      {id:'movement',name:'Which movement?',make(){const t=Q.any(people.filter(p=>A.schools[p[5]]!=='Architects'));return Q.choice(t[0]+' ('+t[1]+') belongs to which movement or period?',A.schools[t[5]],A.schools.filter(x=>x!=='Architects'),'Key work: '+t[3]+'.');}}
    ],{api,intro:'Quick-fire rounds of ten: mix colours, match artists to masterpieces and spot building styles. Tap your answer on the board and try to beat your best.'});

    function rail(){
      const c=api.controls;c.replaceChildren();
      for(const [key,label] of VIEWS){
        const b=action(label,()=>{if(state.view!==key)api.fade(()=>{state.view=key;build();});});b.dataset.art=key;b.setAttribute('aria-pressed',String(state.view===key));c.append(b);
      }
    }
    function credit(el,text){const c=box('p','physics-note');c.textContent=text;el.append(c);}
    function panelParts(el){
      el.append(box('p','physics-guide','Buildings are made of a few clever parts used again and again. Tap a drawing to see its parts named and read what it does.'));
      const sel=box('select','');sel.dataset.part='';sel.setAttribute('aria-label','Choose a part');PARTS.forEach((p,i)=>sel.append(new Option(p[0],i)));sel.value=state.part;
      sel.onchange=()=>{state.part=Number(sel.value);showPart();repaint();};
      const l=box('label','physics-range');l.append(box('span','','Part'),sel);el.append(l);
      infoBox=box('div','astro-info');el.append(infoBox);credit(el,CREDIT);showPart();
    }
    function showPart(){
      const p=PARTS[state.part];if(!infoBox)return;
      const sel=api.dossierEl.querySelector('select[data-part]');if(sel)sel.value=state.part;
      infoBox.replaceChildren(box('h3','astro-name',p[0]));infoBox.insertAdjacentHTML('beforeend',api.facts({'See it at':p[2]}));infoBox.append(box('p','physics-guide',p[1]));
      api.note('part:'+p[0],p[0]);
    }
    function panelColour(el){
      el.append(box('p','physics-guide','Painters use a wheel of twelve colours. Red, yellow and blue are the primaries; mixing two primaries gives a secondary (orange, green, violet); mixing a primary with its neighbouring secondary gives a tertiary. Tap a colour on the wheel, then try each harmony.'));
      const row=box('div','tunnel-legend');row.setAttribute('role','group');row.setAttribute('aria-label','Colour harmony');
      for(const [key,h] of Object.entries(HARMONY)){const b=action(h.name,()=>{state.harmony=key;row.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.harmony===key)));showColour();repaint();});b.dataset.harmony=key;b.setAttribute('aria-pressed',String(state.harmony===key));row.append(b);}
      el.append(row);
      const sel=box('select','');sel.dataset.hue='';sel.setAttribute('aria-label','Choose a colour');HUES.forEach((h,i)=>sel.append(new Option(h[0],i)));sel.value=state.hue;
      sel.onchange=()=>{state.hue=Number(sel.value);showColour();repaint();};
      const l=box('label','physics-range');l.append(box('span','','Colour'),sel);el.append(l);
      infoBox=box('div','astro-info');el.append(infoBox);
      el.append(box('p','physics-note','Outer ring: tints (the colour mixed with white). Middle ring: the pure hue. Inner ring: shades (mixed with black). Warm colours run from red to yellow; cool colours from green to violet.'));
      showColour();
    }
    const picked=()=>HARMONY[state.harmony].steps.map(s=>(state.hue+s+12)%12);
    function showColour(){
      if(!infoBox)return;const h=HARMONY[state.harmony],hue=HUES[state.hue];
      const sel=api.dossierEl.querySelector('select[data-hue]');if(sel)sel.value=state.hue;
      infoBox.replaceChildren(box('h3','astro-name',h.name+' · '+hue[0]));
      infoBox.insertAdjacentHTML('beforeend',api.facts({'Colours':picked().map(i=>HUES[i][0]).join(', '),[hue[0]+' is']:KIND[hue[2]]+(state.hue<=4||state.hue===11?', warm':state.hue>=6&&state.hue<=10?', cool':'')}));
      infoBox.append(box('p','physics-guide',h.text),box('p','physics-guide','In art: '+h.art));
      api.note('harmony:'+h.name,h.name);
    }
    function build(){
      rail();const v=state.view;
      api.dossier('Art & Architecture',VIEWS.find(x=>x[0]===v)[1],'<div class="physics-record astro-record"></div>');
      const panel=api.dossierEl.querySelector('.astro-record');
      if(v==='play')play.panel(panel);else if(v==='artists')tunnel.panel(panel);else if(v==='styles')styles.panel(panel);else if(v==='parts')panelParts(panel);else panelColour(panel);
      const hint={play:'Tap an answer',artists:'Tap a dot to read about an artist · drag to move along time',styles:'Building styles · tap a card · zoom with the buttons',parts:'Tap a drawing to name its parts',colour:'Tap a colour on the wheel'}[v];
      api.label(hint);
      if(v!==flatView.for)Object.assign(flatView,kit.flatView(),{for:v});
      canvas=api.projection('station-view art',hint,(g,w,h,t)=>{
        g.save();g.translate(-w/2,-h/2);
        if(v==='artists'){renderer.begin(w,h,Math.min(2,devicePixelRatio||1));const overlay=tunnel.draw(w,h);renderer.end();tunnel.backdrop(g,w,h);g.drawImage(renderer.canvas,0,0,w,h);overlay?.(g);g.restore();return;}
        kit.flatPaint(g,w,h,t,renderer,flatView,(W,H)=>v==='play'?play.draw(W,H):v==='styles'?styles.draw(W,H):v==='parts'?drawParts(W,H):drawWheel(W,H));g.restore();
      });
      canvas.tabIndex=0;
      if(v==='artists'){tunnel.attach(canvas,repaint);return;}
      const tap=v==='play'?(x,y)=>play.tap(x,y):v==='styles'?(x,y)=>styles.tap(x,y):(x,y)=>{for(const hit of hits)if(hit.test(x,y)){hit.pick(x,y);return;}};
      kit.flatGestures(canvas,flatView,{repaint,tap,turn:null});
    }

    // ---- Columns and arches ----
    const INK='#f2efe4',GOLD='#ffe0a8',STONE='rgba(214,200,170,.16)';
    function lab(g,text,x,y,tx,on){g.strokeStyle='rgba(255,224,168,.6)';g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.lineTo(tx-4,y);g.stroke();g.beginPath();g.arc(x,y,2,0,Math.PI*2);g.fillStyle=GOLD;g.fill();g.fillStyle=on?GOLD:INK;g.textAlign='left';g.fillText(text,tx,y);}
    function column(g,x,top,w,h,order,on){
      // Proportions follow the usual height-to-diameter rule: Doric about 6, Ionic 9, Corinthian 10.
      const ent=h*.2,shaftTop=top+ent,baseH=order==='Doric'?0:h*.04,capH=order==='Corinthian'?h*.1:h*.05,d=Math.min(w*.5,(h-ent)/({Doric:6,Ionic:9,Corinthian:10}[order]));
      const cx=x+w/2,bottom=top+h;
      g.fillStyle=STONE;g.strokeStyle=on?GOLD:INK;g.lineWidth=1.3;
      const R=(x0,y0,ww,hh)=>{g.beginPath();g.rect(x0,y0,ww,hh);g.fill();g.stroke();};
      // Entablature: cornice, frieze, architrave.
      R(cx-w*.46,top,w*.92,ent*.28);R(cx-w*.42,top+ent*.28,w*.84,ent*.4);R(cx-w*.42,top+ent*.68,w*.84,ent*.32);
      if(order==='Doric')for(let k=-2;k<=2;k++){const tx=cx+k*w*.17-5;g.beginPath();for(let j=0;j<3;j++){g.moveTo(tx+j*5,top+ent*.32);g.lineTo(tx+j*5,top+ent*.64);}g.stroke();}
      // Capital.
      const capY=shaftTop;
      if(order==='Doric'){R(cx-d*.7,capY,d*1.4,capH*.4);g.beginPath();g.moveTo(cx-d*.68,capY+capH*.4);g.quadraticCurveTo(cx-d*.6,capY+capH,cx-d/2,capY+capH);g.lineTo(cx+d/2,capY+capH);g.quadraticCurveTo(cx+d*.6,capY+capH,cx+d*.68,capY+capH*.4);g.closePath();g.fill();g.stroke();}
      if(order==='Ionic'){R(cx-d*.75,capY,d*1.5,capH*.35);for(const s of [-1,1]){const vx=cx+s*d*.62,vy=capY+capH*.75;g.beginPath();for(let a=0;a<12.5;a+=.25){const r=capH*.5*(1-a/14);const px=vx+s*Math.cos(a)*r,py=vy+Math.sin(a)*r;a?g.lineTo(px,py):g.moveTo(px,py);}g.stroke();}g.beginPath();g.moveTo(cx-d*.62,capY+capH*.35);g.lineTo(cx+d*.62,capY+capH*.35);g.stroke();}
      if(order==='Corinthian'){R(cx-d*.75,capY,d*1.5,capH*.18);g.beginPath();g.moveTo(cx-d*.75,capY+capH*.18);g.lineTo(cx-d/2,capY+capH);g.lineTo(cx+d/2,capY+capH);g.lineTo(cx+d*.75,capY+capH*.18);g.closePath();g.fill();g.stroke();
        for(let row=0;row<2;row++)for(let k=-2;k<=2;k++){const lx=cx+k*d*.22,ly=capY+capH*(.95-row*.38);g.beginPath();g.moveTo(lx,ly);g.quadraticCurveTo(lx-d*.12,ly-capH*.22,lx,ly-capH*.42);g.quadraticCurveTo(lx+d*.12,ly-capH*.22,lx,ly);g.stroke();}}
      // Shaft with flutes.
      const sy=capY+capH,sh=bottom-baseH-sy;
      g.beginPath();g.moveTo(cx-d/2,sy);g.lineTo(cx-d*.56,sy+sh);g.lineTo(cx+d*.56,sy+sh);g.lineTo(cx+d/2,sy);g.closePath();g.fill();g.stroke();
      g.save();g.globalAlpha=.45;for(let k=-2;k<=2;k++){g.beginPath();g.moveTo(cx+k*d*.17,sy+2);g.lineTo(cx+k*d*.19,sy+sh-2);g.stroke();}g.restore();
      if(baseH){R(cx-d*.7,bottom-baseH,d*1.4,baseH*.5);R(cx-d*.62,bottom-baseH*.5,d*1.24,baseH*.5);}
      R(cx-w*.46,bottom,w*.92,h*.03);
      return {cx,top,ent,capY,capH,sy,sh,bottom,baseH,d};
    }
    function arch(g,x,top,w,h,kind,on){
      const cx=x+w/2,bottom=top+h,span=w*.56,r=span/2,spring=top+h*.45,pier=w*.16;
      g.fillStyle=STONE;g.strokeStyle=on?GOLD:INK;g.lineWidth=1.3;
      g.beginPath();g.rect(cx-r-pier,spring,pier,bottom-spring);g.rect(cx+r,spring,pier,bottom-spring);g.fill();g.stroke();
      // Voussoirs: wedge-shaped stones round the curve, with the keystone at the top.
      const n=11,ring=w*.1,pts=[];
      for(let k=0;k<=n;k++){
        const t=k/n;let ix,iy,ox,oy;
        if(kind==='Pointed arch'){const s=t<.5?-1:1,a=(t<.5?t:1-t)*2*Math.PI/3,c=cx-s*r*.5,R=r*1.5;ix=c+s*Math.cos(Math.PI-a)*-R;iy=spring-Math.sin(a)*R;ox=c+s*Math.cos(Math.PI-a)*-(R+ring);oy=spring-Math.sin(a)*(R+ring);}
        else{const extra=kind==='Horseshoe arch'?.18:0,a=Math.PI*(1+extra)-t*Math.PI*(1+2*extra),c0=kind==='Horseshoe arch'?spring-r*.25:spring;ix=cx+Math.cos(a)*r;iy=c0-Math.sin(a)*r;ox=cx+Math.cos(a)*(r+ring);oy=c0-Math.sin(a)*(r+ring);}
        pts.push([ix,iy,ox,oy]);
      }
      for(let k=0;k<n;k++){const [a,b,c,d]=pts[k],[e,f,gg,hh]=pts[k+1];g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.lineTo(gg,hh);g.lineTo(e,f);g.closePath();g.fillStyle=k===(n>>1)?'rgba(255,224,168,.35)':STONE;g.fill();g.stroke();}
      const mid=pts[n>>1];
      return {cx,spring,r,pier,keystone:[(mid[0]+mid[2])/2,(mid[1]+mid[3])/2],bottom};
    }
    function buttress(g,x,top,w,h,on){
      const nave=x+w*.3,naveW=w*.32,bottom=top+h,wallTop=top+h*.2;
      g.fillStyle=STONE;g.strokeStyle=on?GOLD:INK;g.lineWidth=1.3;
      // Nave walls with tall windows, the roof and the vault inside.
      g.beginPath();g.rect(nave,wallTop,w*.04,bottom-wallTop);g.rect(nave+naveW,wallTop,w*.04,bottom-wallTop);g.fill();g.stroke();
      g.beginPath();g.moveTo(nave-w*.02,wallTop);g.lineTo(nave+naveW/2+w*.02,top);g.lineTo(nave+naveW+w*.06,wallTop);g.closePath();g.fill();g.stroke();
      g.beginPath();g.moveTo(nave+w*.04,wallTop+h*.08);g.quadraticCurveTo(nave+naveW/2+w*.02,wallTop-h*.05,nave+naveW,wallTop+h*.08);g.stroke();
      // Flying buttresses: half-arches out to heavy piers on both sides.
      for(const s of [-1,1]){
        const wall=s<0?nave:nave+naveW+w*.04,pierX=s<0?x+w*.02:x+w*.9,pierTop=top+h*.35;
        g.beginPath();g.rect(pierX,pierTop,w*.08,bottom-pierTop);g.fill();g.stroke();
        g.beginPath();g.moveTo(pierX+(s<0?w*.08:0),pierTop+h*.02);g.quadraticCurveTo(s<0?wall-w*.05:wall+w*.05,pierTop+h*.04,wall,wallTop+h*.14);g.lineTo(wall,wallTop+h*.2);g.quadraticCurveTo(s<0?wall-w*.07:wall+w*.07,pierTop+h*.12,pierX+(s<0?w*.08:0),pierTop+h*.14);g.closePath();g.fill();g.stroke();
        g.beginPath();g.moveTo(pierX+w*.04,pierTop);g.lineTo(pierX+w*.04,pierTop-h*.1);g.stroke();
      }
      return {nave,naveW,wallTop,bottom};
    }
    // The chosen part is drawn large with its pieces named; the others wait as small drawings to tap.
    function drawParts(W,H){
      hits=[];const n=PARTS.length,wide=W>=600;
      const big=wide?{x:12,y:12,w:W*.56,h:H-24}:{x:12,y:12,w:W-24,h:H*.6};
      const area=wide?{x:W*.58+12,y:12,w:W*.42-24,h:H-24}:{x:12,y:H*.6+12,w:W-24,h:H*.4-24};
      const cols=wide?2:4,rows=Math.ceil(n/cols),cw=area.w/cols,ch=area.h/rows;
      const cells=PARTS.map((p,i)=>({i,x:area.x+(i%cols)*cw,y:area.y+Math.floor(i/cols)*ch}));
      for(const c of cells)hits.push({test:(x,y)=>x>=c.x&&x<=c.x+cw&&y>=c.y&&y<=c.y+ch,pick:()=>{state.part=c.i;showPart();repaint();}});
      const drawOne=(g,i,x,y,w,h,on)=>{
        const name=PARTS[i][0];
        if(name.endsWith('column'))return ['column',column(g,x,y,w,h,name.split(' ')[0],on)];
        if(name.endsWith('arch'))return ['arch',arch(g,x,y,w,h,name,on)];
        return ['buttress',buttress(g,x,y,w,h,on)];
      };
      return g=>{
        g.save();g.textBaseline='middle';
        const fs=Math.round(clamp(big.w/38,11,15));
        // Large drawing, leaving room on its right for the names of the parts.
        const bw=big.w*.55,bx=big.x+big.w*.06,by=big.y+fs*2.4,bh=big.h-fs*4,tx=bx+bw+18;
        g.font='600 '+Math.round(fs*1.25)+'px Georgia, serif';g.fillStyle=GOLD;g.textAlign='left';g.fillText(PARTS[state.part][0],big.x+8,big.y+fs);
        const [kind,o]=drawOne(g,state.part,bx,by,bw,bh,true);
        g.font='600 '+fs+'px ui-monospace, SFMono-Regular, Menlo, monospace';
        if(kind==='column'){lab(g,'Cornice',o.cx+bw*.46,o.top+o.ent*.14,tx,1);lab(g,'Frieze',o.cx+bw*.42,o.top+o.ent*.48,tx);lab(g,'Architrave',o.cx+bw*.42,o.top+o.ent*.84,tx);lab(g,'Capital',o.cx+o.d*.62,o.capY+o.capH/2,tx,1);lab(g,'Shaft (fluted)',o.cx+o.d*.53,o.sy+o.sh/2,tx);if(o.baseH)lab(g,'Base',o.cx+o.d*.7,o.bottom-o.baseH/2,tx);}
        if(kind==='arch'){lab(g,'Keystone',o.keystone[0],o.keystone[1],tx,1);lab(g,'Voussoirs',o.cx+o.r*.95,o.spring-o.r*.45,tx);lab(g,'Springing point',o.cx+o.r,o.spring,tx);lab(g,'Pier',o.cx+o.r+o.pier/2,(o.spring+o.bottom)/2,tx);}
        if(kind==='buttress'){lab(g,'Flying buttress',bx+bw*.82,by+bh*.4,tx,1);lab(g,'Pier',bx+bw*.95,by+bh*.75,tx);lab(g,'Thin wall with windows',o.nave+o.naveW+bw*.04,by+bh*.6,tx);lab(g,'Vault',o.nave+o.naveW/2,o.wallTop+bh*.03,tx);}
        g.strokeStyle='rgba(255,224,168,.18)';g.beginPath();wide?(g.moveTo(area.x-10,24),g.lineTo(area.x-10,H-24)):(g.moveTo(24,area.y-8),g.lineTo(W-24,area.y-8));g.stroke();
        for(const c of cells){
          const on=c.i===state.part,sf=Math.round(clamp(cw/14,9,12));
          if(on){g.fillStyle='rgba(255,224,168,.08)';g.beginPath();g.roundRect?g.roundRect(c.x+2,c.y+2,cw-4,ch-4,8):g.rect(c.x+2,c.y+2,cw-4,ch-4);g.fill();g.strokeStyle='rgba(255,224,168,.45)';g.stroke();}
          g.save();g.globalAlpha=on?1:.8;drawOne(g,c.i,c.x+cw*.2,c.y+8,cw*.6,ch-sf*2-18,on);g.restore();
          g.font='600 '+sf+'px ui-monospace, SFMono-Regular, Menlo, monospace';g.fillStyle=on?GOLD:INK;g.textAlign='center';g.fillText(PARTS[c.i][0],c.x+cw/2,c.y+ch-sf);
        }
        g.restore();
      };
    }

    // ---- Colour wheel ----
    const mix=(hex,t,to)=>{const n=parseInt(hex.slice(1),16),c=[n>>16,n>>8&255,n&255],m=to==='white'?255:0;return 'rgb('+c.map(v=>Math.round(v+(m-v)*t)).join(',')+')';};
    function drawWheel(W,H){
      hits=[];const cx=W*(W>=640?.38:.5),cy=H*(W>=640?.5:.42),R=Math.min(W>=640?W*.27:W*.36,H*(W>=640?.42:.34)),rIn=R*.38;
      const seg=Math.PI*2/12,ang=i=>-Math.PI/2+i*seg;
      const tapHue=(x,y)=>{let a=Math.atan2(y-cy,x-cx)+Math.PI/2+seg/2;a=(a%(Math.PI*2)+Math.PI*2)%(Math.PI*2);state.hue=Math.floor(a/seg)%12;showColour();repaint();};
      hits.push({test:(x,y)=>{const d=Math.hypot(x-cx,y-cy);return d>=rIn&&d<=R+8;},pick:tapHue});
      const chosen=picked();
      return g=>{
        g.save();
        for(let i=0;i<12;i++){
          const a0=ang(i)-seg/2,a1=a0+seg,[name,hex,kind]=HUES[i];
          for(const [r0,r1,fill] of [[R*.8,R,mix(hex,.45,'white')],[R*.56,R*.8,hex],[rIn,R*.56,mix(hex,.45,'black')]]){
            g.beginPath();g.arc(cx,cy,r1,a0,a1);g.arc(cx,cy,r0,a1,a0,true);g.closePath();g.fillStyle=fill;g.fill();g.strokeStyle='rgba(5,12,11,.9)';g.lineWidth=2;g.stroke();
          }
          if(chosen.includes(i)){g.beginPath();g.arc(cx,cy,R+4,a0+.02,a1-.02);g.arc(cx,cy,rIn-4,a1-.02,a0+.02,true);g.closePath();g.strokeStyle=i===state.hue?'#fff':'rgba(255,255,255,.75)';g.lineWidth=i===state.hue?3:2;g.stroke();}
          // Primary, secondary and tertiary marks.
          const la=ang(i);g.fillStyle=kind===1?'#fff':kind===2?'rgba(255,255,255,.75)':'rgba(255,255,255,.45)';g.font=(kind===1?'700 ':'600 ')+(kind===3?10:12)+'px ui-monospace, SFMono-Regular, Menlo, monospace';g.textAlign='center';g.textBaseline='middle';
          const txt=name,off=R+12+g.measureText(txt).width/2*Math.abs(Math.cos(la))+6*Math.abs(Math.sin(la));g.fillText(txt,cx+Math.cos(la)*off,cy+Math.sin(la)*off);
        }
        // The harmony as a shape joining the chosen colours.
        const p=chosen.map(i=>[cx+Math.cos(ang(i))*R*.68,cy+Math.sin(ang(i))*R*.68]);
        g.beginPath();p.forEach(([x,y],k)=>k?g.lineTo(x,y):g.moveTo(x,y));if(p.length>2)g.closePath();g.strokeStyle='#fff';g.lineWidth=2.5;g.stroke();
        for(const [x,y] of p){g.beginPath();g.arc(x,y,6,0,Math.PI*2);g.fillStyle='#fff';g.fill();}
        g.beginPath();g.arc(cx,cy,rIn-8,0,Math.PI*2);g.fillStyle='rgba(5,12,11,.95)';g.fill();
        g.fillStyle=INK;g.font='600 '+Math.round(clamp(rIn/5,10,15))+'px Georgia, serif';g.textAlign='center';g.fillText(HARMONY[state.harmony].name,cx,cy-8);g.font='12px ui-monospace, SFMono-Regular, Menlo, monospace';g.fillStyle='rgba(220,230,240,.7)';g.fillText('warm ↔ cool',cx,cy+12);
        // Swatches of the chosen colours, as a painter might lay them out.
        const sx=W>=640?W*.74:W*.1,sy=W>=640?H*.25:cy+R+46,sw=W>=640?W*.2:W*.8,sh=W>=640?H*.5:Math.min(70,H-sy-14);
        if(W>=640&&sh>20){chosen.forEach((i,k)=>{const big=k===0;const x=W>=640?sx:sx+k*sw/chosen.length,y=W>=640?sy+k*sh/chosen.length:sy,ww=W>=640?sw:sw/chosen.length,hh=W>=640?sh/chosen.length:sh;g.fillStyle=HUES[i][1];g.fillRect(x,y,ww-4,hh-4);g.fillStyle=i===4||i===3||i===5?'#1b1a12':'#fff';g.font=(big?'700 ':'600 ')+'12px ui-monospace, SFMono-Regular, Menlo, monospace';g.textAlign='left';g.fillText(HUES[i][0],x+8,y+16);});}
        g.restore();
      };
    }

    build();
    return {
      open(id){
        const [kind,...rest]=String(id).split(':'),key=rest.join(':');
        if(kind==='artist'||kind==='thinker'){state.view='artists';build();tunnel.open(key);return;}
        if(kind==='style'){state.view='styles';styles.open(key);}
        if(kind==='part'){const i=PARTS.findIndex(p=>p[0]===key);if(i>=0){state.view='parts';state.part=i;}}
        if(kind==='harmony'){const k=Object.keys(HARMONY).find(k=>HARMONY[k].name===key);if(k){state.view='colour';state.harmony=k;}}
        build();
      },
      get webgl(){return renderer.webgl;},
      dispose(){renderer.release();}
    };
  }
  const A=globalThis.lullArtists,count=b=>b?b.reduce((a,[,items])=>a+items.length,0):0;
  return {mount,total:(A?.thinkers.length||0)+count(globalThis.lullArtStyles)+(globalThis.lullArtParts?.length||0)+5};
})();
