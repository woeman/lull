// Literature & Poetry station, four views:
//  - Living manuscript: a poem or passage writes itself in ink, then notes appear in the margin naming the
//    techniques it uses (metre, rhyme, metaphor and so on).
//  - Pop-up book: a classic opens and a paper-cut scene rises from the page, with what the book is about.
//  - Character constellation: the people of a story as stars, joined by how they are related.
//  - Writer's desk: a writer's desk from their own time, with objects to tap for facts about how they worked.
// Loaded with station-gl.js and literature-data.js the first time it opens.
(globalThis.lullStations??={}).literature=(()=>{
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=t=>t<0?0:t>1?1:t*t*(3-2*t);
  const CREDIT='Poems and passages are in the public domain; Bashō and Li Bai are translated for LULL. Notes written for LULL from Encyclopaedia Britannica, the Poetry Foundation, the British Library and writers’ house museums.';
  const INK='#f2efe4',GOLD='#ffe0a8',SERIF='Georgia, "Times New Roman", serif',MONO='ui-monospace, SFMono-Regular, Menlo, monospace';
  const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

  function mount(api){
    const {box,action}=api,kit=globalThis.lullStationGL,renderer=kit.make(),flatView=kit.flatView(),L=globalThis.lullLiterature;
    const state={view:'manuscript',text:0,book:0,cast:0,desk:0,started:performance.now(),person:0,link:-1,thing:0,instant:still()};
    let canvas=null,hits=[],infoBox=null,raf=0,until=0;
    const repaint=()=>api.repaint();
    // Animations run their own frame loop for a few seconds, then stop.
    const animate=seconds=>{until=Math.max(until,performance.now()+seconds*1000);if(raf)return;const tick=()=>{repaint();raf=performance.now()<until?requestAnimationFrame(tick):0;};raf=requestAnimationFrame(tick);};
    const restart=()=>{state.started=performance.now();animate(state.view==='manuscript'?manuscriptLength()+2:4);};
    const VIEWS=[['manuscript','Living manuscript'],['popup','Pop-up books'],['constellation','Character constellations'],['desk','Writers’ desks'],['play','Play']];
    // ---- Activities ----
    const Q=globalThis.lullActivity,allLines=L.texts.flatMap(t=>t[4].filter(l=>l.trim().length>12));
    const notes=L.texts.flatMap(t=>t[6].filter(n=>n[3]).map(n=>[t,...n])),labels=[...new Set(notes.map(n=>n[2]))];
    const quiz=Q('literature',[
      {id:'finish',name:'Finish the line',make(){const t=Q.any(L.texts.filter(t=>t[4].length>=2)),i=Math.floor(Math.random()*(t[4].length-1)),next=t[4][i+1];if(!next||next.trim().length<6)return null;
        return Q.choice('“'+t[4][i]+'” … What comes next?',next,allLines.filter(l=>!t[4].includes(l)),'From '+t[0]+', by '+t[1]+' ('+t[2]+').');}},
      {id:'book',name:'Name the book',make(){const b=Q.any(L.books);const clue=b[4]?'Which book begins: “'+b[4]+'”':'Which book is this? '+Q.hide(b[5],b[0]);
        return Q.choice(clue,b[0],L.books.map(x=>x[0]),b[0]+' by '+b[1]+' ('+b[2]+'). '+b[6]);}},
      {id:'device',name:'Spot the technique',make(){const n=Q.any(notes);return Q.choice('“'+n[4]+'” (from '+n[0][0]+'). Which technique is the writer using here?',n[2],labels,n[3]);}},
      {id:'desk',name:'Whose desk?',make(){const d=Q.any(L.desks),o=Q.any(d[4]),surname=d[0].split(' ').at(-1);return Q.choice('Whose desk is this on? '+o[1]+': “'+Q.hide(o[2],d[0],surname)+'”',d[0],L.desks.map(x=>x[0]),d[0]+' ('+d[1]+'), '+d[2]+'.');}}
    ],{api,intro:'Quick-fire rounds of ten: finish famous lines, name the book from its first words, spot the poet’s technique, and match the desk to the writer. Tap your answer on the board.'});

    function rail(){
      const c=api.controls;c.replaceChildren();
      for(const [key,label] of VIEWS){const b=action(label,()=>{if(state.view!==key)api.fade(()=>{state.view=key;build();restart();});});b.dataset.literature=key;b.setAttribute('aria-pressed',String(state.view===key));c.append(b);}
    }
    function select(el,label,data,options,value,set){
      const s=box('select','');s.dataset[data]='';s.setAttribute('aria-label',label);options.forEach(([v,t])=>s.append(new Option(t,v)));s.value=value;s.onchange=()=>set(Number(s.value));
      const l=box('label','physics-range');l.append(box('span','',label),s);el.append(l);return s;
    }
    function credit(el){const c=box('p','physics-note');c.textContent=CREDIT;el.append(c);}
    function build(){
      rail();const v=state.view;
      api.dossier('Literature & Poetry',VIEWS.find(x=>x[0]===v)[1],'<div class="physics-record astro-record"></div>');
      const el=api.dossierEl.querySelector('.astro-record');
      if(v==='play')quiz.panel(el);
      else if(v==='manuscript'){
        el.append(box('p','physics-guide','Watch a poem or a famous opening write itself, line by line. As each line appears, notes in the margin point out the techniques the writer is using. Tap a note to read it here.'));
        select(el,'Poem or passage','text',L.texts.map((t,i)=>[i,t[0]+' · '+t[1]]),state.text,i=>{state.text=i;state.note=null;showText();restart();});
        const row=box('div','tunnel-legend');const again=action('Write it again',()=>{state.instant=false;restart();});again.dataset.again='';const now=action('Show it all now',()=>{state.instant=true;repaint();});now.dataset.now='';row.append(again,now);el.append(row);
        infoBox=box('div','astro-info');el.append(infoBox);credit(el);showText();
      }else if(v==='popup'){
        el.append(box('p','physics-guide','Great books from around the world. Choose one and it opens into a paper-cut scene. Tap the book to open it again.'));
        select(el,'Book','book',L.books.map((b,i)=>[i,b[0]+' · '+b[1]]),state.book,i=>{state.book=i;showBook();restart();});
        infoBox=box('div','astro-info');el.append(infoBox);credit(el);showBook();
      }else if(v==='constellation'){
        el.append(box('p','physics-guide','The people of a story drawn as stars. Lines join characters who are connected; colours show families or sides. Tap a star to read about that character and see their links named.'));
        select(el,'Story','cast',L.casts.map((c,i)=>[i,c[0]+' · '+c[1]]),state.cast,i=>{state.cast=i;state.person=0;layout=null;showPerson();restart();});
        infoBox=box('div','astro-info');el.append(infoBox);credit(el);showPerson();
      }else{
        el.append(box('p','physics-guide','The desk of a writer in their own time and place. Tap an object to find out how they worked.'));
        select(el,'Writer','desk',L.desks.map((d,i)=>[i,d[0]+' · '+d[2]]),state.desk,i=>{state.desk=i;state.thing=0;showThing();restart();});
        infoBox=box('div','astro-info');el.append(infoBox);credit(el);showThing();
      }
      const hint={play:'Tap an answer',manuscript:'Tap a margin note',popup:'Tap the book to open it again',constellation:'Tap a star',desk:'Tap an object on the desk'}[v];
      api.label(hint);
      if(v!==flatView.for)Object.assign(flatView,kit.flatView(),{for:v});
      canvas=api.projection('station-view literature',hint,(g,w,h,t)=>{
        g.save();g.translate(-w/2,-h/2);
        kit.flatPaint(g,w,h,t,renderer,flatView,(W,H)=>({play:quiz.draw,manuscript:drawManuscript,popup:drawPopup,constellation:drawConstellation,desk:drawDesk})[v](W,H));g.restore();
      });
      canvas.tabIndex=0;
      kit.flatGestures(canvas,flatView,{repaint,turn:null,tap:v==='play'?(x,y)=>quiz.tap(x,y):(x,y)=>{for(const hit of hits)if(hit.test(x,y)){hit.pick(x,y);return;}}});
    }

    // ---- Living manuscript ----
    const RATE=34;// characters per second
    const manuscriptLength=()=>{const t=L.texts[state.text];return t[4].join('').length/RATE+t[4].length*.25;};
    function showText(note){
      const t=L.texts[state.text];if(!infoBox)return;const sel=api.dossierEl.querySelector('select[data-text]');if(sel)sel.value=state.text;
      infoBox.replaceChildren(box('h3','astro-name',t[0]));
      infoBox.insertAdjacentHTML('beforeend',api.facts({'Writer':t[1],'Written':t[2],'Form':t[3],...(t[5]?{'Rhyme scheme':t[5].split('').join(' ')}:{})}));
      if(note!=null){const n=t[6][note];infoBox.append(box('p','physics-guide',n[1]+': '+n[2]));api.note('device:'+n[1],n[1]);}
      else infoBox.append(box('p','physics-guide','Notes: '+t[6].map(n=>n[1]).join(', ')+'.'));
      api.note('text:'+t[0],t[0]);
    }
    function drawManuscript(W,H){
      hits=[];const t=L.texts[state.text],lines=t[4],notes=t[6],wide=W>=720;
      const marginW=wide?Math.min(300,W*.32):0,pageX=24,pageW=W-48-marginW,longest=Math.max(...lines.map(l=>l.length));
      let fs=clamp(Math.min(pageW/(longest*.5),(H-120)/(lines.length*1.9)),12,30);const lh=fs*1.75,top=Math.max(70,(H-lines.length*lh)/2+10);
      const el=(performance.now()-state.started)/1000;
      // When each line starts and ends being written.
      let clock=.4;const span=lines.map(l=>{const s=clock;clock+=l.length/RATE+.25;return [s,s+l.length/RATE];});
      const shownNotes=notes.map((n,k)=>({k,n,at:span[n[0]][1]+.15+(k*.05)})).filter(x=>state.instant||el>=x.at);
      const noteBoxes=[];
      if(wide){let y=top-fs;for(const {k,n} of shownNotes){const ly=top+n[0]*lh;y=Math.max(y,ly-fs*.8);noteBoxes.push({k,n,x:W-24-marginW+16,y,w:marginW-24,ly});y+=Math.max(46,fs*2.2)+8;}}
      for(const b of noteBoxes)hits.push({test:(x,y)=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+44,pick:()=>{state.note=b.k;showText(b.k);repaint();}});
      // On narrow screens, the notes are listed under the text instead.
      return g=>{
        g.save();
        // A sheet of paper.
        g.fillStyle='rgba(244,236,214,.06)';g.strokeStyle='rgba(244,236,214,.16)';g.beginPath();g.roundRect?g.roundRect(pageX-8,top-lh*1.7,pageW+16,lines.length*lh+lh*1.9,10):g.rect(pageX-8,top-lh*1.7,pageW+16,lines.length*lh+lh*1.9);g.fill();g.stroke();
        g.font='italic '+Math.round(fs*.7)+'px '+SERIF;g.fillStyle='rgba(244,236,214,.55)';g.textAlign='left';g.textBaseline='alphabetic';g.fillText(t[0]+' · '+t[1]+', '+t[2],pageX,top-lh*1.05);
        g.font=fs+'px '+SERIF;g.textBaseline='alphabetic';
        lines.forEach((line,i)=>{
          const [s,e]=span[i],p=state.instant?1:clamp((el-s)/(e-s),0,1);if(p<=0)return;
          const shown=line.slice(0,Math.ceil(line.length*p)),x=pageX+(t[3]==='Sonnet'&&i>=12?fs*1.5:0),y=top+i*lh;
          // Underline the words a note points to, once that note is showing.
          for(const {n,k} of shownNotes)if(n[0]===i&&n[3]){const at=line.indexOf(n[3]);if(at>=0){const x0=x+g.measureText(line.slice(0,at)).width,x1=x0+g.measureText(n[3]).width;g.strokeStyle=state.note===k?GOLD:'rgba(255,224,168,.55)';g.lineWidth=state.note===k?2.2:1.4;g.beginPath();g.moveTo(x0,y+4);g.lineTo(x1,y+4);g.stroke();}}
          g.fillStyle=INK;g.fillText(shown,x,y);
          // The pen nib follows the writing.
          if(p<1){const nx=x+g.measureText(shown).width;g.fillStyle=GOLD;g.beginPath();g.moveTo(nx+2,y);g.lineTo(nx+10,y-14);g.lineTo(nx+6,y-16);g.closePath();g.fill();}
          if(t[5]&&p===1){g.font='700 '+Math.round(fs*.6)+'px '+MONO;g.fillStyle='rgba(255,224,168,.8)';g.textAlign='right';g.fillText(t[5][i],pageX-12+pageW,y);g.textAlign='left';g.font=fs+'px '+SERIF;}
        });
        for(const b of noteBoxes){
          const on=state.note===b.k;g.strokeStyle=on?GOLD:'rgba(255,224,168,.35)';g.lineWidth=1;g.beginPath();g.moveTo(pageX+pageW+6,b.ly-fs*.35);g.lineTo(b.x-6,b.y+14);g.stroke();
          g.fillStyle=on?'rgba(255,224,168,.16)':'rgba(255,224,168,.06)';g.beginPath();g.roundRect?g.roundRect(b.x,b.y,b.w,44,6):g.rect(b.x,b.y,b.w,44);g.fill();g.stroke();
          g.font='700 12px '+MONO;g.fillStyle=GOLD;g.textBaseline='middle';g.fillText(b.n[1],b.x+10,b.y+14);
          g.font='italic 12px '+SERIF;g.fillStyle='rgba(242,239,228,.8)';let s=b.n[2];while(g.measureText(s).width>b.w-20&&s.length>8)s=s.slice(0,-2);g.fillText(s.length<b.n[2].length?s.trimEnd()+'…':s,b.x+10,b.y+31);g.textBaseline='alphabetic';
        }
        if(!wide&&shownNotes.length){g.font='600 12px '+MONO;g.fillStyle=GOLD;g.fillText(shownNotes.map(x=>x.n[1]).join(' · '),pageX,Math.min(H-16,top+lines.length*lh+lh*.6));}
        g.restore();
      };
    }

    // ---- Pop-up book ----
    function showBook(){
      const b=L.books[state.book];if(!infoBox)return;const sel=api.dossierEl.querySelector('select[data-book]');if(sel)sel.value=state.book;
      infoBox.replaceChildren(box('h3','astro-name',b[0]));
      infoBox.insertAdjacentHTML('beforeend',api.facts({'Writer':b[1],'Published':b[2],'From':b[3]}));
      if(b[4])infoBox.append(box('p','physics-note',b[4]));
      infoBox.append(box('p','physics-guide',b[5]),box('p','physics-guide','Why it matters: '+b[6]));
      api.note('book:'+b[0],b[0]);
    }
    let AX=1;// width of the pop-up stage in units of its height
    const SKIES={day:['#f2d9a6','#bfd8e4'],dusk:['#f0a96b','#5b4a7a'],night:['#1f2a4d','#0c1226']};
    // Paper-cut shapes. Each is drawn in page units: x across (0–1), y down to its base (0–1), s its size.
    const SHAPES={
      sun:(g,x,y,s)=>{g.moveTo(x+s,y);g.arc(x,y,s,0,Math.PI*2);},
      moon:(g,x,y,s)=>{g.moveTo(x+Math.cos(Math.PI*.35)*s,y+Math.sin(Math.PI*.35)*s);g.arc(x,y,s,Math.PI*.35,Math.PI*1.65);g.arc(x+s*.45,y,s*.8,Math.PI*1.5,Math.PI*.5,true);},
      hills:(g,x,y,s)=>{g.moveTo(0,1);g.lineTo(0,y);for(let k=0;k<=20;k++){const u=k/20;g.lineTo(u*AX,y-s*(.5+.5*Math.sin(u*9+1.3))*.9);}g.lineTo(AX,1);},
      peaks:(g,x,y,s)=>{g.moveTo(0,1);g.lineTo(0,y);[[.12,y-s],[.24,y-s*.4],[.4,y-s*1.2],[.55,y-s*.5],[.7,y-s*.95],[.85,y-s*.3],[1,y-s*.7]].forEach(([u,v])=>g.lineTo(u*AX,v));g.lineTo(AX,1);},
      jungle:(g,x,y,s)=>{g.moveTo(0,1);for(let k=0;k<=24;k++){const u=k/24;g.lineTo(u*AX,y-s*(.6+.4*Math.abs(Math.sin(u*31))));}g.lineTo(AX,1);},
      waves:(g,x,y,s)=>{g.moveTo(0,1);g.lineTo(0,y);for(let k=1;k<=16;k++){const u=k/16;g.quadraticCurveTo((u-1/32)*AX,y-s*.6,u*AX,y);}g.lineTo(AX,1);},
      water:(g,x,y,s)=>{g.rect(0,y-s,AX,1-(y-s));},
      snow:(g,x,y,s)=>{g.moveTo(0,1);g.lineTo(0,y);g.quadraticCurveTo(.3*AX,y-s,.6*AX,y-s*.3);g.quadraticCurveTo(.8*AX,y-s*.8,AX,y-s*.2);g.lineTo(AX,1);},
      island:(g,x,y,s)=>{g.moveTo(x-s,y);g.quadraticCurveTo(x-s*.4,y-s*.9,x,y-s*.7);g.quadraticCurveTo(x+s*.5,y-s*.4,x+s,y);},
      ship:(g,x,y,s)=>{g.moveTo(x-s*.5,y-s*.18);g.lineTo(x+s*.5,y-s*.18);g.lineTo(x+s*.38,y);g.lineTo(x-s*.38,y);g.closePath();g.rect(x-s*.02,y-s,s*.04,s*.82);g.moveTo(x+s*.04,y-s*.95);g.quadraticCurveTo(x+s*.4,y-s*.6,x+s*.04,y-s*.25);g.moveTo(x-s*.04,y-s*.85);g.quadraticCurveTo(x-s*.32,y-s*.55,x-s*.04,y-s*.3);},
      whale:(g,x,y,s)=>{g.moveTo(x-s*.5,y);g.quadraticCurveTo(x-s*.55,y-s*.45,x-s*.1,y-s*.42);g.quadraticCurveTo(x+s*.3,y-s*.4,x+s*.42,y-s*.12);g.lineTo(x+s*.55,y-s*.38);g.lineTo(x+s*.6,y-s*.05);g.lineTo(x+s*.4,y);g.closePath();g.moveTo(x-s*.4,y-s*.5);g.lineTo(x-s*.36,y-s*.7);g.lineTo(x-s*.3,y-s*.5);},
      windmill:(g,x,y,s)=>{g.moveTo(x-s*.12,y);g.lineTo(x-s*.07,y-s*.6);g.lineTo(x+s*.07,y-s*.6);g.lineTo(x+s*.12,y);g.closePath();for(let k=0;k<4;k++){const a=k*Math.PI/2+.5,cx=x,cy=y-s*.6;g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a)*s*.45-Math.sin(a)*s*.05,cy+Math.sin(a)*s*.45+Math.cos(a)*s*.05);g.lineTo(cx+Math.cos(a)*s*.45+Math.sin(a)*s*.05,cy+Math.sin(a)*s*.45-Math.cos(a)*s*.05);g.closePath();}},
      rider:(g,x,y,s)=>{g.moveTo(x-s*.35,y-s*.35);g.lineTo(x+s*.3,y-s*.4);g.lineTo(x+s*.42,y-s*.55);g.lineTo(x+s*.45,y-s*.4);g.lineTo(x+s*.3,y-s*.28);g.lineTo(x+s*.28,y);g.lineTo(x+s*.22,y);g.lineTo(x+s*.2,y-s*.25);g.lineTo(x-s*.22,y-s*.25);g.lineTo(x-s*.24,y);g.lineTo(x-s*.3,y);g.closePath();g.rect(x-s*.05,y-s*.75,s*.1,s*.38);g.moveTo(x+s*.06,y-s*.82);g.arc(x,y-s*.82,s*.06,0,Math.PI*2);g.moveTo(x+s*.05,y-s*.6);g.lineTo(x+s*.7,y-s*.9);g.lineTo(x+s*.7,y-s*.88);g.lineTo(x+s*.05,y-s*.56);},
      house:(g,x,y,s)=>{g.rect(x-s*.5,y-s*.4,s,s*.4);g.moveTo(x-s*.55,y-s*.4);g.lineTo(x,y-s*.62);g.lineTo(x+s*.55,y-s*.4);g.rect(x-s*.42,y-s*.5,s*.06,s*.12);g.rect(x+s*.36,y-s*.5,s*.06,s*.12);},
      tower:(g,x,y,s)=>{g.rect(x-s*.16,y-s*.8,s*.32,s*.8);for(let k=0;k<4;k++)g.rect(x-s*.18+k*s*.1,y-s*.88,s*.06,s*.08);g.rect(x-s*.5,y-s*.35,s*.34,s*.35);g.rect(x+s*.16,y-s*.45,s*.3,s*.45);},
      balcony:(g,x,y,s)=>{g.rect(x-s*.3,y-s,s*.6,s);g.rect(x-s*.42,y-s*.58,s*.84,s*.05);for(let k=0;k<7;k++)g.rect(x-s*.4+k*s*.13,y-s*.7,s*.03,s*.12);g.rect(x-s*.42,y-s*.72,s*.84,s*.03);},
      tree:(g,x,y,s)=>{g.rect(x-s*.04,y-s*.4,s*.08,s*.4);g.moveTo(x+s*.3,y-s*.6);g.arc(x,y-s*.6,s*.3,0,Math.PI*2);g.moveTo(x+s*.2,y-s*.85);g.arc(x,y-s*.85,s*.2,0,Math.PI*2);},
      blossom:(g,x,y,s)=>{g.moveTo(x,y);g.quadraticCurveTo(x+s*.05,y-s*.5,x+s*.25,y-s*.7);g.lineTo(x+s*.28,y-s*.66);g.quadraticCurveTo(x+s*.1,y-s*.45,x+s*.04,y);for(const [dx,dy,r] of [[.25,-.75,.16],[.05,-.8,.14],[.4,-.6,.12],[.15,-.62,.12]]){g.moveTo(x+s*(dx+r),y+s*dy);g.arc(x+s*dx,y+s*dy,s*r,0,Math.PI*2);}},
      pavilion:(g,x,y,s)=>{g.rect(x-s*.4,y-s*.08,s*.8,s*.08);for(const d of [-.32,-.1,.1,.32])g.rect(x+s*d-s*.02,y-s*.4,s*.04,s*.32);g.moveTo(x-s*.55,y-s*.4);g.quadraticCurveTo(x-s*.3,y-s*.45,x-s*.2,y-s*.62);g.lineTo(x+s*.2,y-s*.62);g.quadraticCurveTo(x+s*.3,y-s*.45,x+s*.55,y-s*.4);},
      skyline:(g,x,y,s)=>{g.moveTo(0,1);g.lineTo(0,y);[[.08,y],[.08,y-s*.5],[.14,y-s*.5],[.14,y-s*.3],[.3,y-s*.3],[.3,y-s*.8],[.33,y-s],[.36,y-s*.8],[.36,y-s*.35],[.55,y-s*.35],[.55,y-s*.55],[.62,y-s*.55],[.62,y-s*.3],[.85,y-s*.3],[.85,y-s*.65],[.9,y-s*.65],[.9,y],[1,y]].forEach(([u,v])=>g.lineTo(u*AX,v));g.lineTo(AX,1);},
      domes:(g,x,y,s)=>{g.moveTo(0,1);g.lineTo(0,y);g.lineTo(x-s*.5,y);for(const [d,h,r] of [[-.35,.5,.07],[-.15,.7,.1],[.08,.85,.12],[.3,.6,.08]]){const cx=x+s*d;g.lineTo(cx-s*r,y);g.lineTo(cx-s*r,y-s*h*.55);g.quadraticCurveTo(cx-s*r*1.5,y-s*h*.8,cx,y-s*h);g.quadraticCurveTo(cx+s*r*1.5,y-s*h*.8,cx+s*r,y-s*h*.55);g.lineTo(cx+s*r,y);}g.lineTo(AX,y);g.lineTo(AX,1);},
      hut:(g,x,y,s)=>{g.rect(x-s*.35,y-s*.35,s*.7,s*.35);g.moveTo(x-s*.5,y-s*.3);g.lineTo(x,y-s*.85);g.lineTo(x+s*.5,y-s*.3);},
      mushroom:(g,x,y,s)=>{g.rect(x-s*.08,y-s*.5,s*.16,s*.5);g.moveTo(x-s*.45,y-s*.48);g.quadraticCurveTo(x,y-s*1.1,x+s*.45,y-s*.48);},
      door:(g,x,y,s)=>{g.rect(x-s*.18,y-s*.9,s*.36,s*.9);g.moveTo(x-s*.18,y-s*.9);g.arc(x,y-s*.9,s*.18,Math.PI,0);},
      clock:(g,x,y,s)=>{g.moveTo(x+s*.42,y-s*.5);g.arc(x,y-s*.5,s*.42,0,Math.PI*2);},
      figure:(g,x,y,s)=>{g.moveTo(x-s*.2,y);g.lineTo(x-s*.14,y-s*.62);g.lineTo(x+s*.14,y-s*.62);g.lineTo(x+s*.2,y);g.closePath();g.moveTo(x+s*.12,y-s*.78);g.arc(x,y-s*.78,s*.12,0,Math.PI*2);},
      bolt:(g,x,y,s)=>{g.moveTo(x,y);g.lineTo(x+s*.25,y+s*.45);g.lineTo(x+s*.12,y+s*.47);g.lineTo(x+s*.3,y+s*.9);g.lineTo(x+s*.02,y+s*.42);g.lineTo(x+s*.14,y+s*.4);g.closePath();},
      butterflies:(g,x,y,s)=>{for(const [dx,dy] of [[0,0],[.3,.2],[-.25,.3],[.5,-.2],[.15,-.35]]){const cx=x+dx*s,cy=y+dy*s,r=s*.09;g.moveTo(cx,cy);g.quadraticCurveTo(cx-r*1.4,cy-r*1.4,cx-r,cy+r*.2);g.closePath();g.moveTo(cx,cy);g.quadraticCurveTo(cx+r*1.4,cy-r*1.4,cx+r,cy+r*.2);g.closePath();}}
    };
    const PAPER=[['#efe4c8','#d8c79e'],['#e6d3a8','#c9b07c'],['#d9c08a','#b8975c'],['#c8a46a','#9c7a40']];
    function drawPopup(W,H){
      hits=[];const b=L.books[state.book],[sky,layers]=b[7],el=state.instant?9:(performance.now()-state.started)/1000;
      const bw=Math.min(W*.9,H*1.25),bh=bw*.62,bx=(W-bw)/2,by=H*.5-bh*.38,spine=bx+bw/2;
      hits.push({test:(x,y)=>x>=bx&&x<=bx+bw&&y>=by-bh&&y<=by+bh,pick:()=>{state.instant=false;restart();}});
      const open=ease(el/.9);// cover swings open over the first second
      return g=>{
        g.save();
        // The open book: two pages lying flat, seen from above and in front.
        const pageY=by+bh*.55,ph=bh*.42,skew=bw*.06;
        g.fillStyle='#3b2a18';g.beginPath();g.moveTo(bx-10,pageY);g.lineTo(bx+bw+10,pageY);g.lineTo(bx+bw+10+skew,pageY+ph+12);g.lineTo(bx-10-skew,pageY+ph+12);g.closePath();g.fill();
        for(const s of [-1,1]){g.fillStyle=s<0?'#f3ead3':'#efe5cc';g.beginPath();g.moveTo(spine,pageY);g.lineTo(spine+s*bw/2,pageY+4);g.lineTo(spine+s*(bw/2+skew),pageY+ph);g.lineTo(spine,pageY+ph-6);g.closePath();g.fill();}
        g.fillStyle='rgba(60,40,20,.75)';g.font='italic '+Math.round(clamp(bw/32,11,20))+'px '+SERIF;g.textAlign='center';g.textBaseline='middle';g.fillText(b[0],spine-bw/4-skew/2,pageY+ph*.55);
        g.font=Math.round(clamp(bw/44,10,15))+'px '+SERIF;g.fillText(b[1]+' · '+b[2],spine+bw/4+skew/2,pageY+ph*.55);
        // The stage that pops up from the gutter: a backdrop, then layers that stand up one after another.
        const stageX=bx+bw*.04,stageW=bw*.92,stageTop=Math.max(14,by-bh*.55),stageH=pageY-stageTop;
        const P=(u,v)=>[stageX+u*stageW,stageTop+v*stageH];
        const rise=k=>ease((el-.7-k*.35)/.7);
        const back=rise(0);
        if(back>0){
          const [c1,c2]=SKIES[sky],h=stageH*back;g.save();g.beginPath();g.rect(stageX,pageY-h,stageW,h);g.clip();
          const grd=g.createLinearGradient(0,pageY-stageH,0,pageY);grd.addColorStop(0,c2);grd.addColorStop(1,c1);g.fillStyle=grd;g.fillRect(stageX,pageY-stageH,stageW,stageH);
          if(sky==='night'){g.fillStyle='rgba(255,255,255,.8)';for(let k=0;k<40;k++){const u=(k*97%100)/100,v=(k*53%60)/100;const [sx,sy]=P(u,v);g.fillRect(sx,sy,1.5,1.5);}}
          g.restore();
        }
        layers.forEach((layer,k)=>{
          const r=rise(k+1);if(r<=0)return;
          const shade=PAPER[Math.min(PAPER.length-1,k)];
          // Each layer stands on the page and grows upward from its base as it lifts.
          g.save();g.translate(stageX,pageY-stageH*r);g.scale(stageH,stageH*r);AX=stageW/stageH;
          g.beginPath();for(const [shape,x,y,s] of layer)SHAPES[shape](g,x*AX,y,s);
          g.restore();
          g.save();g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=10;g.shadowOffsetY=4;
          const grd=g.createLinearGradient(0,pageY-stageH,0,pageY);grd.addColorStop(0,shade[0]);grd.addColorStop(1,shade[1]);
          const isLight=layer.some(([s])=>s==='sun'||s==='moon');g.fillStyle=isLight?(sky==='night'?'#f4f0d8':'#ffe9a8'):grd;g.fill('nonzero');g.restore();
          g.strokeStyle='rgba(90,60,30,.35)';g.lineWidth=1;g.stroke();
        });
        // Fold line at the gutter.
        g.strokeStyle='rgba(60,40,20,.5)';g.beginPath();g.moveTo(spine,pageY);g.lineTo(spine,pageY+ph-6);g.stroke();
        // The cover, swinging open about the spine.
        if(open<1){const cw=bw/2*Math.cos(open*Math.PI);g.fillStyle='#5a1f1c';g.beginPath();g.moveTo(spine,pageY-2);g.lineTo(spine+cw,pageY);g.lineTo(spine+cw+skew*Math.sign(cw||1),pageY+ph+6);g.lineTo(spine,pageY+ph);g.closePath();g.fill();g.strokeStyle=GOLD;g.lineWidth=1.5;g.stroke();
          if(open<.5){g.fillStyle=GOLD;g.font='600 '+Math.round(clamp(bw/30,11,20))+'px '+SERIF;g.textAlign='center';g.fillText(b[0],spine+cw/2,pageY+ph*.5);}}
        g.restore();
      };
    }

    // ---- Character constellation ----
    let layout=null;
    function place(W,H){
      // A small force layout: linked characters pull together, everyone pushes apart. Seeded, so it is the same each time.
      const c=L.casts[state.cast],n=c[3].length;let seed=state.cast*7+3;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
      const p=c[3].map((_,i)=>{const a=i/n*Math.PI*2;return [Math.cos(a)*.3+rnd()*.05,Math.sin(a)*.3+rnd()*.05];});
      for(let it=0;it<400;it++){
        const f=p.map(()=>[0,0]);
        for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const dx=p[i][0]-p[j][0],dy=p[i][1]-p[j][1],d2=dx*dx+dy*dy+1e-4,k=.0016/d2;f[i][0]+=dx*k;f[i][1]+=dy*k;f[j][0]-=dx*k;f[j][1]-=dy*k;}
        for(const [a,b] of c[4]){const dx=p[b][0]-p[a][0],dy=p[b][1]-p[a][1],d=Math.hypot(dx,dy)||1e-3,k=(d-.28)*.06;f[a][0]+=dx/d*k;f[a][1]+=dy/d*k;f[b][0]-=dx/d*k;f[b][1]-=dy/d*k;}
        p.forEach((q,i)=>{q[0]+=clamp(f[i][0],-.02,.02)-q[0]*.004;q[1]+=clamp(f[i][1],-.02,.02)-q[1]*.004;});
      }
      const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
      return p.map(([x,y])=>[60+(x-x0)/((x1-x0)||1)*(W-120),70+(y-y0)/((y1-y0)||1)*(H-140)]);
    }
    const GROUP=['#ffd27a','#8fd0ff','#d9a3ff'];
    function showPerson(){
      const c=L.casts[state.cast];if(!infoBox)return;const sel=api.dossierEl.querySelector('select[data-cast]');if(sel)sel.value=state.cast;
      const [name,group,about]=c[3][state.person];
      infoBox.replaceChildren(box('h3','astro-name',name));
      infoBox.insertAdjacentHTML('beforeend',api.facts({'In':c[0]+' by '+c[1],'Side':c[2][group]}));
      infoBox.append(box('p','physics-guide',about));
      const links=c[4].filter(([a,b])=>a===state.person||b===state.person);
      if(links.length){const row=box('div','tunnel-links');row.append(box('span','','Connections'));for(const [a,b,rel] of links){const other=a===state.person?b:a;const text=a===state.person?rel+' '+c[3][b][0]:c[3][a][0]+' '+rel;const btn=action(text[0].toUpperCase()+text.slice(1),()=>{state.person=other;showPerson();repaint();});row.append(btn);}infoBox.append(row);}
      api.note('character:'+c[0]+':'+name,name);
    }
    function drawConstellation(W,H){
      hits=[];if(!layout||layout.W!==W||layout.H!==H||layout.cast!==state.cast)layout={W,H,cast:state.cast,p:place(W,H)};
      const c=L.casts[state.cast],P=layout.p,el=state.instant?9:(performance.now()-state.started)/1000;
      c[3].forEach((_,i)=>hits.push({test:(x,y)=>Math.hypot(x-P[i][0],y-P[i][1])<22,pick:()=>{state.person=i;showPerson();animate(1);}}));
      return g=>{
        g.save();
        // Faint background stars.
        g.fillStyle='rgba(255,255,255,.35)';for(let k=0;k<90;k++){const x=(k*137.5%1)*W||((k*61)%W),y=(k*89)%H;g.fillRect((k*211)%W,y,1.2,1.2);}
        const fade=i=>ease((el-i*.12)/.6);
        for(const [a,b,rel] of c[4]){
          const on=a===state.person||b===state.person,f=Math.min(fade(a),fade(b));if(f<=0)continue;
          g.strokeStyle=on?'rgba(255,224,168,'+(.85*f)+')':'rgba(180,200,255,'+(.22*f)+')';g.lineWidth=on?1.8:1;g.beginPath();g.moveTo(...P[a]);g.lineTo(...P[b]);g.stroke();
          if(on&&f>.9){const mx=(P[a][0]+P[b][0])/2,my=(P[a][1]+P[b][1])/2;g.font='italic 12px '+SERIF;const w=g.measureText(rel).width+10;g.fillStyle='rgba(5,10,20,.85)';g.fillRect(mx-w/2,my-9,w,18);g.fillStyle=GOLD;g.textAlign='center';g.textBaseline='middle';g.fillText(rel,mx,my);}
        }
        c[3].forEach(([name,group],i)=>{
          const f=fade(i);if(f<=0)return;const [x,y]=P[i],on=i===state.person,tw=.75+.25*Math.sin(performance.now()/700+i*1.7),r=(on?9:6)*f;
          const glow=g.createRadialGradient(x,y,0,x,y,r*4);glow.addColorStop(0,GROUP[group]+'aa');glow.addColorStop(1,GROUP[group]+'00');g.fillStyle=glow;g.globalAlpha=tw;g.beginPath();g.arc(x,y,r*4,0,Math.PI*2);g.fill();g.globalAlpha=1;
          g.fillStyle=on?'#fff':GROUP[group];g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
          g.font=(on?'700 ':'600 ')+'13px '+SERIF;g.fillStyle=on?GOLD:'rgba(242,239,228,'+(.9*f)+')';g.textAlign='center';g.textBaseline='top';g.fillText(name,x,y+r+6);
        });
        // Key to the colours.
        g.font='600 12px '+MONO;g.textAlign='left';g.textBaseline='middle';c[2].forEach((s,k)=>{g.fillStyle=GROUP[k];g.beginPath();g.arc(20,20+k*18,5,0,Math.PI*2);g.fill();g.fillStyle=INK;g.fillText(s,32,20+k*18);});
        g.restore();
      };
    }

    // ---- Writer's desk ----
    function showThing(){
      const d=L.desks[state.desk];if(!infoBox)return;const sel=api.dossierEl.querySelector('select[data-desk]');if(sel)sel.value=state.desk;
      const o=d[4][state.thing];
      infoBox.replaceChildren(box('h3','astro-name',o[1]));
      infoBox.insertAdjacentHTML('beforeend',api.facts({'Writer':d[0]+' ('+d[1]+')','Where and when':d[2]}));
      infoBox.append(box('p','physics-guide',o[2]));
      const row=box('div','tunnel-links');row.append(box('span','','On the desk'));d[4].forEach((x,i)=>{const b=action(x[1],()=>{state.thing=i;showThing();repaint();});if(i===state.thing)b.setAttribute('aria-pressed','true');row.append(b);});infoBox.append(row);
      api.note('desk:'+d[0]+':'+o[1],o[1]);
    }
    const WALLS={paper:['#e9dcc0','#cbb994'],plaster:['#d8ccb4','#b3a283'],wallpaper:['#5b6b4e','#3f4c36']};
    // Desk objects, drawn about (x, y) with size s.
    const THINGS={
      quill:(g,x,y,s)=>{g.strokeStyle='#efe7d6';g.lineWidth=s*.03;g.beginPath();g.moveTo(x-s*.3,y+s*.25);g.lineTo(x+s*.3,y-s*.45);g.stroke();g.fillStyle='#f4efe4';g.beginPath();g.moveTo(x+s*.3,y-s*.45);g.quadraticCurveTo(x+s*.05,y-s*.3,x-s*.1,y+s*.05);g.quadraticCurveTo(x+s*.25,y-s*.05,x+s*.3,y-s*.45);g.fill();},
      inkpot:(g,x,y,s)=>{g.fillStyle='#1d2430';g.beginPath();g.ellipse(x,y,s*.22,s*.08,0,0,Math.PI*2);g.fill();g.fillRect(x-s*.22,y-s*.22,s*.44,s*.22);g.beginPath();g.ellipse(x,y-s*.22,s*.22,s*.08,0,0,Math.PI*2);g.fillStyle='#2c3644';g.fill();g.fillStyle='#0a0c10';g.beginPath();g.ellipse(x,y-s*.24,s*.08,s*.03,0,0,Math.PI*2);g.fill();},
      candle:(g,x,y,s)=>{g.fillStyle='#b38b4d';g.beginPath();g.ellipse(x,y,s*.2,s*.06,0,0,Math.PI*2);g.fill();g.fillStyle='#f1e7cf';g.fillRect(x-s*.06,y-s*.5,s*.12,s*.5);const f=1+.08*Math.sin(performance.now()/120);g.fillStyle='#ffcf6a';g.beginPath();g.ellipse(x,y-s*.6,s*.04,s*.1*f,0,0,Math.PI*2);g.fill();g.fillStyle='rgba(255,210,120,.18)';g.beginPath();g.arc(x,y-s*.6,s*.45,0,Math.PI*2);g.fill();},
      lamp:(g,x,y,s)=>{g.fillStyle='#8a6a32';g.beginPath();g.ellipse(x,y,s*.18,s*.06,0,0,Math.PI*2);g.fill();g.fillRect(x-s*.03,y-s*.4,s*.06,s*.4);g.fillStyle='rgba(255,226,160,.9)';g.beginPath();g.moveTo(x-s*.22,y-s*.4);g.lineTo(x+s*.22,y-s*.4);g.lineTo(x+s*.12,y-s*.7);g.lineTo(x-s*.12,y-s*.7);g.closePath();g.fill();g.fillStyle='rgba(255,226,160,.15)';g.beginPath();g.arc(x,y-s*.55,s*.6,0,Math.PI*2);g.fill();},
      book:(g,x,y,s)=>{g.fillStyle='#6b2a22';g.fillRect(x-s*.3,y-s*.16,s*.6,s*.16);g.fillStyle='#e8dcc0';g.fillRect(x-s*.28,y-s*.2,s*.56,s*.05);g.fillStyle='#4a5c3a';g.fillRect(x-s*.26,y-s*.36,s*.52,s*.16);g.strokeStyle=GOLD;g.lineWidth=1;g.strokeRect(x-s*.2,y-s*.32,s*.4,s*.08);},
      papers:(g,x,y,s)=>{for(let k=2;k>=0;k--){g.save();g.translate(x+k*s*.03,y-k*s*.02);g.rotate(-.08+k*.06);g.fillStyle=k?'#e2d6bb':'#f4ecd8';g.fillRect(-s*.24,-s*.16,s*.48,s*.32);g.restore();}g.strokeStyle='rgba(60,50,40,.5)';g.lineWidth=1;for(let k=0;k<5;k++){g.beginPath();g.moveTo(x-s*.18,y-s*.1+k*s*.05);g.lineTo(x+s*.16,y-s*.1+k*s*.05);g.stroke();}},
      scroll:(g,x,y,s)=>{g.fillStyle='#efe2c2';g.fillRect(x-s*.4,y-s*.12,s*.8,s*.22);g.fillStyle='#8a5a2a';g.fillRect(x-s*.44,y-s*.15,s*.06,s*.28);g.fillRect(x+s*.38,y-s*.15,s*.06,s*.28);g.strokeStyle='rgba(40,30,20,.55)';for(let k=0;k<8;k++){g.beginPath();g.moveTo(x+s*.3-k*s*.08,y-s*.08);g.lineTo(x+s*.3-k*s*.08,y+s*.06);g.stroke();}},
      brush:(g,x,y,s)=>{g.strokeStyle='#9a7a4a';g.lineWidth=s*.04;g.beginPath();g.moveTo(x-s*.3,y);g.lineTo(x+s*.2,y-s*.12);g.stroke();g.fillStyle='#111';g.beginPath();g.moveTo(x+s*.2,y-s*.14);g.quadraticCurveTo(x+s*.34,y-s*.16,x+s*.38,y-s*.15);g.quadraticCurveTo(x+s*.34,y-s*.1,x+s*.2,y-s*.1);g.fill();},
      inkstone:(g,x,y,s)=>{g.fillStyle='#2a2a2e';g.beginPath();g.roundRect?g.roundRect(x-s*.22,y-s*.12,s*.44,s*.2,s*.05):g.rect(x-s*.22,y-s*.12,s*.44,s*.2);g.fill();g.fillStyle='#0c0c10';g.beginPath();g.ellipse(x-s*.08,y-s*.03,s*.08,s*.04,0,0,Math.PI*2);g.fill();g.fillStyle='#1a1a1a';g.fillRect(x+s*.06,y-s*.2,s*.08,s*.18);},
      skull:(g,x,y,s)=>{g.fillStyle='#e9e1cf';g.beginPath();g.arc(x,y-s*.2,s*.18,Math.PI,0);g.lineTo(x+s*.15,y);g.lineTo(x-s*.15,y);g.closePath();g.fill();g.fillStyle='#2a2520';for(const d of [-1,1]){g.beginPath();g.arc(x+d*s*.07,y-s*.14,s*.045,0,Math.PI*2);g.fill();}g.fillRect(x-s*.08,y-s*.04,s*.16,s*.02);},
      playbill:(g,x,y,s)=>{g.fillStyle='#efe3c4';g.fillRect(x-s*.2,y-s*.3,s*.4,s*.6);g.fillStyle='#5a1f1c';g.font='700 '+Math.round(s*.09)+'px '+SERIF;g.textAlign='center';g.textBaseline='middle';g.fillText('THE GLOBE',x,y-s*.18);g.font=Math.round(s*.06)+'px '+SERIF;g.fillText('HAMLET',x,y-s*.04);g.fillText('this afternoon',x,y+s*.06);},
      table:(g,x,y,s)=>{g.fillStyle='#5a3a1e';g.beginPath();for(let k=0;k<12;k++){const a=k/12*Math.PI*2;g.lineTo(x+Math.cos(a)*s*.45,y-s*.12+Math.sin(a)*s*.12);}g.closePath();g.fill();g.strokeStyle='#3a2410';g.stroke();},
      door:(g,x,y,s)=>{g.fillStyle='#6b4a2a';g.fillRect(x-s*.22,y-s*.7,s*.44,s*1.1);g.strokeStyle='#3a2410';g.lineWidth=2;g.strokeRect(x-s*.16,y-s*.6,s*.32,s*.4);g.strokeRect(x-s*.16,y-s*.12,s*.32,s*.4);g.fillStyle=GOLD;g.beginPath();g.arc(x+s*.15,y-s*.1,s*.03,0,Math.PI*2);g.fill();},
      box:(g,x,y,s)=>{g.fillStyle='#5a2e16';g.fillRect(x-s*.28,y-s*.14,s*.56,s*.14);g.fillStyle='#6e3a1c';g.beginPath();g.moveTo(x-s*.28,y-s*.14);g.lineTo(x+s*.28,y-s*.14);g.lineTo(x+s*.22,y-s*.26);g.lineTo(x-s*.22,y-s*.26);g.closePath();g.fill();g.fillStyle='#2a6a4a';g.fillRect(x-s*.2,y-s*.24,s*.4,s*.08);},
      letter:(g,x,y,s)=>{g.save();g.translate(x,y);g.rotate(.12);g.fillStyle='#f1e6cc';g.fillRect(-s*.2,-s*.12,s*.4,s*.24);g.strokeStyle='rgba(80,60,40,.6)';g.beginPath();g.moveTo(-s*.2,-s*.12);g.lineTo(0,s*.02);g.lineTo(s*.2,-s*.12);g.stroke();g.fillStyle='#8a1f1c';g.beginPath();g.arc(0,s*.02,s*.03,0,Math.PI*2);g.fill();g.restore();},
      toads:(g,x,y,s)=>{g.fillStyle='#7a5a2a';for(const d of [-1,1]){g.beginPath();g.ellipse(x+d*s*.12,y-s*.06,s*.1,s*.07,0,0,Math.PI*2);g.fill();g.beginPath();g.arc(x+d*s*.06,y-s*.12,s*.04,0,Math.PI*2);g.fill();}g.strokeStyle='#c9a45a';g.lineWidth=1.5;g.beginPath();g.moveTo(x-s*.06,y-s*.12);g.lineTo(x+s*.08,y-s*.2);g.moveTo(x+s*.06,y-s*.12);g.lineTo(x-s*.08,y-s*.2);g.stroke();},
      newspaper:(g,x,y,s)=>{g.save();g.translate(x,y);g.rotate(-.1);g.fillStyle='#e8e2d0';g.fillRect(-s*.26,-s*.18,s*.52,s*.34);g.fillStyle='#333';g.fillRect(-s*.22,-s*.14,s*.44,s*.05);g.fillStyle='rgba(50,50,50,.45)';for(let k=0;k<4;k++)g.fillRect(-s*.22+k*s*.115,-s*.06,s*.09,s*.18);g.restore();},
      booklet:(g,x,y,s)=>{for(let k=0;k<3;k++){g.fillStyle=k%2?'#efe6d0':'#f6f0e0';g.fillRect(x-s*.16+k*s*.05,y-s*.22-k*s*.03,s*.26,s*.34);}g.strokeStyle='#8a2a2a';g.lineWidth=1.5;g.beginPath();g.moveTo(x-s*.03,y-s*.28);g.lineTo(x-s*.03,y+s*.04);g.stroke();},
      flowers:(g,x,y,s)=>{g.fillStyle='#e9dfc6';g.fillRect(x-s*.24,y-s*.18,s*.48,s*.34);g.strokeStyle='#5a7a3a';g.lineWidth=1.5;g.beginPath();g.moveTo(x,y+s*.12);g.quadraticCurveTo(x-s*.02,y-s*.02,x+s*.04,y-s*.12);g.stroke();g.fillStyle='#c96a8a';for(let k=0;k<5;k++){const a=k/5*Math.PI*2;g.beginPath();g.arc(x+s*.04+Math.cos(a)*s*.035,y-s*.12+Math.sin(a)*s*.035,s*.025,0,Math.PI*2);g.fill();}},
      window:(g,x,y,s)=>{g.fillStyle='#9fc0d8';g.fillRect(x-s*.25,y-s*.45,s*.5,s*.6);g.strokeStyle='#efe6d0';g.lineWidth=4;g.strokeRect(x-s*.25,y-s*.45,s*.5,s*.6);g.beginPath();g.moveTo(x,y-s*.45);g.lineTo(x,y+s*.15);g.moveTo(x-s*.25,y-s*.15);g.lineTo(x+s*.25,y-s*.15);g.stroke();},
      basket:(g,x,y,s)=>{g.fillStyle='#a07a3a';g.beginPath();g.moveTo(x-s*.18,y-s*.16);g.lineTo(x+s*.18,y-s*.16);g.lineTo(x+s*.13,y);g.lineTo(x-s*.13,y);g.closePath();g.fill();g.strokeStyle='#a07a3a';g.lineWidth=2;g.beginPath();g.arc(x,y-s*.16,s*.15,Math.PI,0);g.stroke();g.strokeStyle='rgba(240,230,200,.6)';g.lineWidth=1;g.beginPath();g.moveTo(x,y-s*.31);g.lineTo(x,y-s*.9);g.stroke();},
      typewriter:(g,x,y,s)=>{g.fillStyle='#22262b';g.beginPath();g.moveTo(x-s*.4,y);g.lineTo(x+s*.4,y);g.lineTo(x+s*.32,y-s*.28);g.lineTo(x-s*.32,y-s*.28);g.closePath();g.fill();g.fillStyle='#f4efe4';g.fillRect(x-s*.2,y-s*.6,s*.4,s*.34);g.fillStyle='#3a3f45';g.fillRect(x-s*.36,y-s*.34,s*.72,s*.07);g.fillStyle='#d8d2c0';for(let r=0;r<3;r++)for(let k=0;k<9;k++){g.beginPath();g.arc(x-s*.26+k*s*.065+r*s*.02,y-s*.2+r*s*.06,s*.018,0,Math.PI*2);g.fill();}},
      pencil:(g,x,y,s)=>{for(let k=0;k<3;k++){g.save();g.translate(x+k*s*.06,y-k*s*.03);g.rotate(-.2+k*.15);g.fillStyle='#e9b43a';g.fillRect(-s*.25,-s*.02,s*.44,s*.04);g.fillStyle='#f0d7a8';g.beginPath();g.moveTo(s*.19,-s*.02);g.lineTo(s*.27,0);g.lineTo(s*.19,s*.02);g.fill();g.restore();}},
      chart:(g,x,y,s)=>{g.fillStyle='#efe6cf';g.fillRect(x-s*.22,y-s*.32,s*.44,s*.52);g.fillStyle='#444';for(let k=0;k<7;k++){const h=s*(.1+.25*((k*37%10)/10));g.fillRect(x-s*.18+k*s*.055,y+s*.14-h,s*.035,h);}},
      iceberg:(g,x,y,s)=>{g.fillStyle='#2a5a7a';g.fillRect(x-s*.3,y-s*.16,s*.6,s*.3);g.fillStyle='#e8f4fa';g.beginPath();g.moveTo(x-s*.08,y-s*.16);g.lineTo(x,y-s*.3);g.lineTo(x+s*.1,y-s*.16);g.fill();g.fillStyle='rgba(220,240,250,.45)';g.beginPath();g.moveTo(x-s*.22,y+s*.12);g.lineTo(x-s*.08,y-s*.16);g.lineTo(x+s*.1,y-s*.16);g.lineTo(x+s*.24,y+s*.12);g.fill();},
      medal:(g,x,y,s)=>{g.fillStyle='#c9a45a';g.beginPath();g.arc(x,y,s*.12,0,Math.PI*2);g.fill();g.strokeStyle='#8a2a2a';g.lineWidth=s*.04;g.beginPath();g.moveTo(x-s*.06,y-s*.1);g.lineTo(x-s*.1,y-s*.3);g.moveTo(x+s*.06,y-s*.1);g.lineTo(x+s*.1,y-s*.3);g.stroke();},
      cat:(g,x,y,s)=>{g.fillStyle='#2b2b2b';g.beginPath();g.ellipse(x,y-s*.1,s*.16,s*.1,0,0,Math.PI*2);g.fill();g.beginPath();g.arc(x+s*.14,y-s*.2,s*.07,0,Math.PI*2);g.fill();g.beginPath();g.moveTo(x+s*.09,y-s*.24);g.lineTo(x+s*.1,y-s*.32);g.lineTo(x+s*.14,y-s*.26);g.moveTo(x+s*.15,y-s*.26);g.lineTo(x+s*.2,y-s*.32);g.lineTo(x+s*.2,y-s*.22);g.fill();g.strokeStyle='#2b2b2b';g.lineWidth=s*.03;g.beginPath();g.moveTo(x-s*.15,y-s*.1);g.quadraticCurveTo(x-s*.3,y-s*.2,x-s*.24,y-s*.32);g.stroke();}
    };
    function drawDesk(W,H){
      hits=[];const d=L.desks[state.desk],el=state.instant?9:(performance.now()-state.started)/1000,[w1,w2]=WALLS[d[3]];
      const deskTop=H*.52,s=Math.min(W,H*1.4)*.2;
      const WALL=['window','door','playbill','chart'];
      const items=d[4].map(([kind,name,fact,x,y],i)=>({i,kind,name,x:x*W,y:WALL.includes(kind)||y<.5?deskTop-H*.06:deskTop+(y-.5)*(H-deskTop)*1.6}));
      for(const it of items)hits.push({test:(x,y)=>Math.abs(x-it.x)<s*.38&&y>it.y-s*.7&&y<it.y+s*.3,pick:()=>{state.thing=it.i;showThing();repaint();}});
      return g=>{
        g.save();
        const wall=g.createLinearGradient(0,0,0,deskTop);wall.addColorStop(0,w2);wall.addColorStop(1,w1);g.fillStyle=wall;g.fillRect(0,0,W,deskTop);
        if(d[3]==='wallpaper'){g.fillStyle='rgba(255,255,255,.05)';for(let x=0;x<W;x+=34)for(let y=0;y<deskTop;y+=34)g.fillRect(x+((y/34)%2?17:0),y,6,6);}
        const top=g.createLinearGradient(0,deskTop,0,H);top.addColorStop(0,'#7a5232');top.addColorStop(1,'#4a2e18');g.fillStyle=top;g.beginPath();g.moveTo(-20,deskTop);g.lineTo(W+20,deskTop);g.lineTo(W+80,H);g.lineTo(-80,H);g.closePath();g.fill();
        g.strokeStyle='rgba(30,15,5,.35)';for(let k=1;k<6;k++){const y=deskTop+(H-deskTop)*k/6;g.beginPath();g.moveTo(0,y);g.lineTo(W,y+8);g.stroke();}
        // Dim the room a little, as by candle or lamp light.
        const shade=g.createRadialGradient(W*.6,deskTop,10,W*.6,deskTop,W*.8);shade.addColorStop(0,'rgba(0,0,0,0)');shade.addColorStop(1,'rgba(0,0,0,.45)');g.fillStyle=shade;g.fillRect(0,0,W,H);
        g.fillStyle='rgba(40,25,10,.75)';g.font='italic '+Math.round(clamp(W/40,12,22))+'px '+SERIF;g.textAlign='left';g.textBaseline='top';g.fillText(d[0]+' · '+d[2],18,14);
        items.sort((a,b)=>a.y-b.y).forEach((it,k)=>{
          const a=ease((el-k*.12)/.5);if(a<=0)return;const on=it.i===state.thing;
          g.save();g.globalAlpha=a;
          if(on){g.fillStyle='rgba(255,224,168,.18)';g.beginPath();g.ellipse(it.x,it.y,s*.42,s*.18,0,0,Math.PI*2);g.fill();}
          (THINGS[it.kind]||THINGS.book)(g,it.x,it.y,s);
          g.restore();
          g.font=(on?'700 ':'600 ')+'12px '+MONO;const tw=g.measureText(it.name).width+12;g.fillStyle=on?'rgba(58,34,6,.92)':'rgba(10,10,14,.7)';g.fillRect(it.x-tw/2,it.y+s*.18,tw,19);g.fillStyle=on?GOLD:INK;g.textAlign='center';g.textBaseline='middle';g.fillText(it.name,it.x,it.y+s*.18+10);
        });
        g.restore();
      };
    }

    build();restart();
    return {
      open(id){
        const [kind,...rest]=String(id).split(':'),key=rest.join(':');
        if(kind==='text'){const i=L.texts.findIndex(t=>t[0]===key);if(i>=0){state.view='manuscript';state.text=i;}}
        if(kind==='book'){const i=L.books.findIndex(b=>b[0]===key);if(i>=0){state.view='popup';state.book=i;}}
        if(kind==='character'){const [work,name]=key.split(':');const i=L.casts.findIndex(c=>c[0]===work);if(i>=0){state.view='constellation';state.cast=i;state.person=Math.max(0,L.casts[i][3].findIndex(c=>c[0]===name));layout=null;}}
        if(kind==='desk'){const [who,thing]=key.split(':');const i=L.desks.findIndex(d=>d[0]===who);if(i>=0){state.view='desk';state.desk=i;state.thing=Math.max(0,L.desks[i][4].findIndex(o=>o[1]===thing));}}
        build();restart();
      },
      get webgl(){return renderer.webgl;},
      dispose(){cancelAnimationFrame(raf);raf=0;renderer.release();}
    };
  }
  const L=globalThis.lullLiterature;
  return {mount,total:L?L.texts.length+L.books.length+L.casts.reduce((a,c)=>a+c[3].length,0)+L.desks.reduce((a,d)=>a+d[4].length,0):95};
})();
