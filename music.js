// Music station: a playable keyboard with scales and chords written on a staff, the circle of fifths,
// composers and musicians through time, and the instruments of the orchestra and the world.
// Loaded with station-gl.js, thinker-tunnel.js, card-board.js and music-data.js the first time it opens.
// Sound is made in the browser with the Web Audio API; nothing is downloaded.
//
// Sources: Grove Music Online summaries, Encyclopaedia Britannica, BBC and orchestra education pages.
// Pitches use equal temperament with A4 = 440 Hz.
(globalThis.lullStations??={}).music=(()=>{
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const CREDIT='Written for LULL from Grove Music Online summaries, Encyclopaedia Britannica and orchestra education pages.';
  const LETTERS='CDEFGAB',NATURAL=[0,2,4,5,7,9,11];
  const ROOTS=[['C',0],['G',7],['D',2],['A',9],['E',4],['B',11],['F♯',6],['D♭',1],['A♭',8],['E♭',3],['B♭',10],['F',5]];
  const SCALES={
    major:{name:'Major',steps:[2,2,1,2,2,2,1],text:'The bright, familiar scale of most nursery tunes and anthems: whole, whole, half, whole, whole, whole, half step.'},
    minor:{name:'Natural minor',steps:[2,1,2,2,1,2,2],text:'Sounds darker or sadder. It uses the same notes as the major scale three semitones above it, its relative major.'},
    harmonic:{name:'Harmonic minor',steps:[2,1,2,2,1,3,1],text:'A minor scale with a raised seventh note, giving a leading note that pulls up to the home note and an exotic gap of three semitones.'},
    pentatonic:{name:'Major pentatonic',steps:[2,2,3,2,3],text:'Five notes with no semitones, so nothing clashes. Found in folk music from Scotland to China; the black keys of a piano make one.'},
    minorpent:{name:'Minor pentatonic',steps:[3,2,2,3,2],text:'The five-note scale behind countless rock guitar solos and blues riffs.'},
    blues:{name:'Blues',steps:[3,2,1,1,3,2],text:'The minor pentatonic plus one extra “blue note” between the fourth and fifth, which gives the blues its bend.'},
    chromatic:{name:'Chromatic',steps:Array(12).fill(1),text:'All twelve notes, each a semitone apart: every white and black key in a row.'}};
  const CHORDS={
    major:{name:'Major',notes:[0,4,7],text:'Root, major third and perfect fifth. Sounds bright and settled.'},
    minor:{name:'Minor',notes:[0,3,7],text:'Root, minor third and fifth. One note lower in the middle makes it sound sadder.'},
    dim:{name:'Diminished',notes:[0,3,6],text:'Two minor thirds stacked. Tense and unstable, it wants to move on.'},
    aug:{name:'Augmented',notes:[0,4,8],text:'Two major thirds stacked. Dreamy and unresolved.'},
    dom7:{name:'Dominant seventh',notes:[0,4,7,10],text:'A major chord plus a minor seventh. It pulls strongly back home and is the heart of the blues.'},
    maj7:{name:'Major seventh',notes:[0,4,7,11],text:'A major chord plus a major seventh: soft and jazzy.'},
    min7:{name:'Minor seventh',notes:[0,3,7,10],text:'A minor chord plus a minor seventh: mellow, used in soul and jazz.'},
    sus4:{name:'Suspended fourth',notes:[0,5,7],text:'The third is replaced by a fourth, so it is neither major nor minor and seems to hang in the air.'}};
  const DEGNUM=[1,2,2,3,3,4,5,5,5,6,7,7];
  const INTERVALS=['root','minor 2nd','major 2nd','minor 3rd','major 3rd','perfect 4th','tritone','perfect 5th','minor 6th','major 6th','minor 7th','major 7th'];
  // Circle of fifths: [major key, relative minor, sharps (+) or flats (-)].
  const CIRCLE=[['C','A minor',0],['G','E minor',1],['D','B minor',2],['A','F♯ minor',3],['E','C♯ minor',4],['B','G♯ minor',5],['F♯','D♯ minor',6],['D♭','B♭ minor',-5],['A♭','F minor',-4],['E♭','C minor',-3],['B♭','G minor',-2],['F','D minor',-1]];
  const SHARPS=['F♯','C♯','G♯','D♯','A♯','E♯'],FLATS=['B♭','E♭','A♭','D♭','G♭','C♭'];
  const LOW=60,HIGH=84;// C4 to C6

  // Spell a pitch class from a root so each letter is used once (for seven-note scales and chords).
  function spell(rootName,semis,degree){
    const rl=LETTERS.indexOf(rootName[0]),acc=rootName.includes('♯')?1:rootName.includes('♭')?-1:0,rootPc=(NATURAL[rl]+acc+12)%12;
    const pc=(rootPc+semis)%12,letter=(rl+degree)%7;let diff=((pc-NATURAL[letter])%12+12)%12;if(diff>6)diff-=12;
    return {pc,letter,acc:diff,name:LETTERS[letter]+(diff===1?'♯':diff===2?'𝄪':diff===-1?'♭':diff===-2?'𝄫':'')};
  }
  const flatKey=r=>r.includes('♭')||r==='F';
  const plainName=(pc,flat)=>{const s=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'],f=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'];return (flat?f:s)[pc];};
  const freq=m=>440*Math.pow(2,(m-69)/12);

  function mount(api){
    const {box,action}=api,kit=globalThis.lullStationGL,renderer=kit.make(),flatView=kit.flatView();
    const M=globalThis.lullMusicians,INST=globalThis.lullInstruments;
    const tunnel=globalThis.lullThinkerTunnel(M,{api,kit,renderer,noun:'musician',
      intro:'Composers and musicians on a timeline, from medieval chant to hip hop. Time runs from left to right and each era or style has its own row. Tap a dot to read about them and see whom they learned from and whom they inspired.',
      credit:CREDIT});
    const instruments=globalThis.lullCardBoard(INST,{api,noun:'instrument',note:'instrument',credit:CREDIT,
      intro:'The four families of the orchestra, keyboards, and instruments from around the world. Each card says how the instrument makes its sound.',
      facts:(it,g)=>({'Family':g,'How it sounds':it[1]})});
    const state={view:'keys',root:0,mode:'scale',scale:'major',chord:'major',key:0,lit:new Map()};
    let canvas=null,hits=[],infoBox=null,audio=null,master=null;
    const repaint=()=>api.repaint();
    const VIEWS=[['keys','Keyboard: scales and chords'],['circle','Circle of fifths'],['musicians','Musicians through time'],['instruments','Instruments'],['play','Play']];
    // ---- Activities ----
    const Q=globalThis.lullActivity,PCN=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'],nm=m=>PCN[m%12]+(Math.floor(m/12)-1);
    const sigText=n=>n===0?'No sharps or flats':Math.abs(n)+(n>0?' sharp':' flat')+(Math.abs(n)>1?'s':'');
    const ear=(label)=>(g,x,y,w,h,shown)=>{g.textAlign='center';g.textBaseline='middle';g.font='700 '+Math.round(Math.min(64,h*.35))+'px Georgia, serif';g.fillStyle='#ffe0a8';g.fillText('♪ ♫',x+w/2,y+h*.38);
      g.font='700 13px ui-monospace, SFMono-Regular, Menlo, monospace';g.fillStyle='rgba(242,239,228,.8)';g.fillText(shown?label:'▶ Tap here to hear it again',x+w/2,y+h*.68);};
    const families=INST.filter(([f])=>f!=='Around the world');
    const quiz=Q('music',[
      {id:'higher',name:'Which is higher?',make(){const a=55+Math.floor(Math.random()*20),d=(1+Math.floor(Math.random()*7))*(Math.random()<.5?-1:1),b=a+d;
        return {prompt:'Listen: which note is higher?',options:['The first note','The second note'],answer:b>a?1:0,why:'You heard '+nm(a)+' then '+nm(b)+': '+Math.abs(d)+' semitone'+(Math.abs(d)>1?'s':'')+' '+(b>a?'up':'down')+'.',sound(){play(a,0,.7);play(b,.8,.8);},visual:ear(nm(a)+' → '+nm(b))};}},
      {id:'mood',name:'Major or minor?',make(){const r=55+Math.floor(Math.random()*10),minor=Math.random()<.5,notes=[r,r+(minor?3:4),r+7];
        return {prompt:'Listen to the chord. Major or minor?',options:['Major (bright)','Minor (sad)'],answer:minor?1:0,why:'It was '+PCN[r%12]+(minor?' minor':' major')+'. The only difference is the middle note: '+(minor?'three':'four')+' semitones above the root.',sound(){notes.forEach((n,k)=>play(n,k*.35,1.1));notes.forEach(n=>play(n,1.3,1.6));},visual:ear(notes.map(nm).join(' · '))};}},
      {id:'keys',name:'Key signatures',make(){const [k,minor,n]=Q.any(CIRCLE);return Q.choice('How many sharps or flats does '+k+' major have?',sigText(n),CIRCLE.map(c=>sigText(c[2])),k+' major: '+sigText(n).toLowerCase()+(n?' ('+(n>0?SHARPS:FLATS).slice(0,Math.abs(n)).join(' ')+')':'')+'. Its relative minor is '+minor+'.');}},
      {id:'family',name:'Instrument families',make(){const [fam,items]=Q.any(families),it=Q.any(items);return Q.choice('Which family does the '+it[0].toLowerCase()+' belong to?',fam,families.map(f=>f[0]),it[0]+': '+it[1].toLowerCase()+'. '+it[2]);}}
    ],{api,intro:'Quick-fire rounds of ten. Train your ears (turn the sound on), then test yourself on keys and instruments. Tap your answer on the board.'});

    // ---- Sound ----
    function ctx(){
      if(!audio){const AC=globalThis.AudioContext||globalThis.webkitAudioContext;if(!AC)return null;audio=new AC();master=audio.createGain();master.gain.value=.22;master.connect(audio.destination);}
      if(audio.state==='suspended')audio.resume();return audio;
    }
    function play(midi,at=0,len=.9){
      const a=ctx();if(!a)return;const t=a.currentTime+at,f=freq(midi);
      for(const [type,mul,vol] of [['triangle',1,1],['sine',2,.35],['sine',3,.12]]){
        const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.value=f*mul;
        g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(vol*.35,t+.25);g.gain.exponentialRampToValueAtTime(.0001,t+len);
        o.connect(g).connect(master);o.start(t);o.stop(t+len+.05);
      }
      const k=setTimeout(()=>{state.lit.set(midi,performance.now());repaint();setTimeout(()=>{state.lit.delete(midi);repaint();},Math.min(600,len*700));},at*1000);
      timers.push(k);
    }
    let timers=[];const hush=()=>{timers.forEach(clearTimeout);timers=[];state.lit.clear();};

    // ---- What is selected on the keyboard ----
    function selection(){
      const [rootName,rootPc]=ROOTS[state.root],base=LOW+rootPc,notes=[];
      if(state.mode==='scale'){
        const sc=SCALES[state.scale],seven=sc.steps.length===7;let s=0;
        for(let d=0;d<=sc.steps.length;d++){const sp=seven?spell(rootName,s%12,d%7):{pc:(rootPc+s)%12,name:plainName((rootPc+s)%12,flatKey(rootName))};notes.push({midi:base+s,semis:s,name:sp.name,letter:sp.letter??null,acc:sp.acc});s+=sc.steps[d]||0;}
      }else{
        const ch=CHORDS[state.chord],DEG=[0,1,1,2,2,3,4,4,4,5,6,6];ch.notes.forEach(s=>{const sp=spell(rootName,s%12,DEG[s%12]);notes.push({midi:base+s,semis:s,name:sp.name,letter:sp.letter,acc:sp.acc});});
      }
      return notes;
    }
    // A note's place on the treble staff: diatonic steps above E4 (the bottom line).
    function staffStep(n){
      if(n.letter==null){const pc=n.midi%12,flat=flatKey(ROOTS[state.root][0]);const nm=plainName(pc,flat);n.letter=LETTERS.indexOf(nm[0]);n.acc=nm.includes('♯')?1:nm.includes('♭')?-1:0;}
      const oct=Math.floor((n.midi-n.acc)/12)-1;return n.letter+7*oct-(2+7*4);
    }

    function rail(){
      const c=api.controls;c.replaceChildren();
      for(const [key,label] of VIEWS){const b=action(label,()=>{if(state.view!==key){hush();api.fade(()=>{state.view=key;build();});}});b.dataset.music=key;b.setAttribute('aria-pressed',String(state.view===key));c.append(b);}
    }
    function seg(el,label,options,current,set){
      const row=box('div','tunnel-legend');row.setAttribute('role','group');row.setAttribute('aria-label',label);
      for(const [key,text] of options){const b=action(text,()=>{set(key);row.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.opt===key)));});b.dataset.opt=key;b.setAttribute('aria-pressed',String(current===key));row.append(b);}
      el.append(row);return row;
    }
    function select(el,label,data,options,value,set){
      const s=box('select','');s.dataset[data]='';s.setAttribute('aria-label',label);options.forEach(([v,t])=>s.append(new Option(t,v)));s.value=value;s.onchange=()=>set(s.value);
      const l=box('label','physics-range');l.append(box('span','',label),s);el.append(l);return s;
    }
    function panelKeys(el){
      el.append(box('p','physics-guide','Tap the keys to play them. Each step from one key to the very next, black or white, is a semitone; two semitones make a whole tone. Choose a scale or a chord and a starting note: its notes light up on the keyboard and are written on the staff above.'));
      seg(el,'Show','scale chord'.split(' ').map(k=>[k,k==='scale'?'Scales':'Chords']),state.mode,k=>{state.mode=k;hush();api.fade(()=>build());});
      select(el,'Starting note','root',ROOTS.map(([n],i)=>[i,n]),state.root,v=>{state.root=Number(v);showKeys();repaint();});
      if(state.mode==='scale')select(el,'Scale','scale',Object.entries(SCALES).map(([k,s])=>[k,s.name]),state.scale,v=>{state.scale=v;showKeys();repaint();});
      else select(el,'Chord','chord',Object.entries(CHORDS).map(([k,c])=>[k,c.name]),state.chord,v=>{state.chord=v;showKeys();repaint();});
      const p=action(state.mode==='scale'?'Play the scale':'Play the chord',()=>{hush();const n=selection();if(state.mode==='scale'){const up=n.map(x=>x.midi),seq=[...up,...up.slice(0,-1).reverse()];seq.forEach((m,k)=>play(m,k*.28,.6));}else{n.forEach((x,k)=>play(x.midi,k*.3,1.4));n.forEach(x=>play(x.midi,n.length*.3+.2,1.8));}});
      p.dataset.play='';el.append(p);
      infoBox=box('div','astro-info');el.append(infoBox);
      el.append(box('p','physics-note','Sound is made in your browser. Pitches use equal temperament, with the A above middle C tuned to 440 Hz.'));
      showKeys();
    }
    function showKeys(){
      if(!infoBox)return;const n=selection(),rootName=ROOTS[state.root][0];
      if(state.mode==='scale'){
        const sc=SCALES[state.scale];
        infoBox.replaceChildren(box('h3','astro-name',rootName+' '+sc.name.toLowerCase()));
        infoBox.insertAdjacentHTML('beforeend',api.facts({'Notes':n.map(x=>x.name).join(' '),'Steps':sc.steps.map(s=>s===1?'H':s===2?'W':s===3?'W+H':s).join(' '),'Notes in it':String(sc.steps.length)}));
        infoBox.append(box('p','physics-guide',sc.text),box('p','physics-note','W = whole tone (two semitones), H = half step (one semitone).'));
        api.note('scale:'+sc.name,sc.name+' scale');
      }else{
        const ch=CHORDS[state.chord];
        infoBox.replaceChildren(box('h3','astro-name',rootName+' '+ch.name.toLowerCase()));
        infoBox.insertAdjacentHTML('beforeend',api.facts({'Notes':n.map(x=>x.name).join(' '),'Built from':ch.notes.map(s=>INTERVALS[s%12]).join(', ')}));
        infoBox.append(box('p','physics-guide',ch.text));
        api.note('chord:'+ch.name,ch.name+' chord');
      }
    }
    function panelCircle(el){
      el.append(box('p','physics-guide','Going clockwise, each key is a fifth (seven semitones) above the last and adds one sharp. Going anticlockwise adds one flat. Neighbours share all but one note, so music moves easily between them. Inside each major key is its relative minor, which uses the same notes. Tap a key to hear its main chords.'));
      select(el,'Key','key',CIRCLE.map(([k],i)=>[i,k+' major']),state.key,v=>{state.key=Number(v);showCircle(true);repaint();});
      infoBox=box('div','astro-info');el.append(infoBox);
      el.append(action('Show this key on the keyboard',()=>{const r=ROOTS.findIndex(([n])=>n===CIRCLE[state.key][0]);state.root=r;state.mode='scale';state.scale='major';api.fade(()=>{state.view='keys';build();});}));
      showCircle(false);
    }
    function showCircle(sound){
      if(!infoBox)return;const [key,minor,sig]=CIRCLE[state.key];const sel=api.dossierEl.querySelector('select[data-key]');if(sel)sel.value=state.key;
      const accs=sig>0?SHARPS.slice(0,sig):FLATS.slice(0,-sig);
      const notes=[];let s=0;for(let d=0;d<7;d++){notes.push(spell(key,s%12,d).name);s+=SCALES.major.steps[d];}
      infoBox.replaceChildren(box('h3','astro-name',key+' major'));
      infoBox.insertAdjacentHTML('beforeend',api.facts({'Key signature':sig?Math.abs(sig)+(sig>0?' sharp':' flat')+(Math.abs(sig)>1?'s':'')+': '+accs.join(' '):'no sharps or flats','Scale':notes.join(' '),'Relative minor':minor,'Neighbours':CIRCLE[(state.key+11)%12][0]+' major (one fifth down) and '+CIRCLE[(state.key+1)%12][0]+' major (one fifth up)'}));
      infoBox.append(box('p','physics-guide','The three main chords of a key are built on its 1st, 4th and 5th notes ('+[0,3,4].map(i=>notes[i]).join(', ')+'). They are the neighbours on the circle, and together they can play thousands of songs.'));
      api.note('key:'+key,key+' major');
      if(sound){hush();const r=LOW+ROOTS.find(([n])=>n===key)[1];[[0,4,7],[5,9,12],[7,11,14],[0,4,7]].forEach((c,k)=>c.forEach(i=>play(r+i,k*.7,.8)));}
    }
    function build(){
      rail();const v=state.view;
      api.dossier('Music',VIEWS.find(x=>x[0]===v)[1],'<div class="physics-record astro-record"></div>');
      const panel=api.dossierEl.querySelector('.astro-record');
      if(v==='play')quiz.panel(panel);else if(v==='keys')panelKeys(panel);else if(v==='circle')panelCircle(panel);else if(v==='musicians')tunnel.panel(panel);else instruments.panel(panel);
      const hint={play:'Tap an answer · turn your sound on',keys:'Tap a key to play it',circle:'Tap a key on the circle to hear it',musicians:'Tap a dot to read about a musician · drag to move along time',instruments:'Instruments · tap a card · zoom with the buttons'}[v];
      api.label(hint);
      if(v!==flatView.for)Object.assign(flatView,kit.flatView(),{for:v});
      canvas=api.projection('station-view music',hint,(g,w,h,t)=>{
        g.save();g.translate(-w/2,-h/2);
        if(v==='musicians'){renderer.begin(w,h,Math.min(2,devicePixelRatio||1));const overlay=tunnel.draw(w,h);renderer.end();tunnel.backdrop(g,w,h);g.drawImage(renderer.canvas,0,0,w,h);overlay?.(g);g.restore();return;}
        kit.flatPaint(g,w,h,t,renderer,flatView,(W,H)=>v==='play'?quiz.draw(W,H):v==='instruments'?instruments.draw(W,H):v==='keys'?drawKeys(W,H):drawCircle(W,H));g.restore();
      });
      canvas.tabIndex=0;
      if(v==='musicians'){tunnel.attach(canvas,repaint);return;}
      const tap=v==='play'?(x,y)=>quiz.tap(x,y):v==='instruments'?(x,y)=>instruments.tap(x,y):(x,y)=>{for(const hit of hits)if(hit.test(x,y)){hit.pick(x,y);return;}};
      kit.flatGestures(canvas,flatView,{repaint,tap,turn:null});
    }

    // ---- Keyboard and staff ----
    const INK='#f2efe4',GOLD='#ffe0a8';
    function drawKeys(W,H){
      hits=[];const sel=selection(),inSel=new Map(sel.map((n,k)=>[n.midi,k]));
      const whites=[];for(let m=LOW;m<=HIGH;m++)if(NATURAL.includes(m%12))whites.push(m);
      const kw=Math.min(64,(W-40)/whites.length),kx=(W-kw*whites.length)/2,kh=Math.min(H*.42,kw*5.2),ky=H-kh-24;
      const keys=[];whites.forEach((m,i)=>keys.push({m,x:kx+i*kw,y:ky,w:kw,h:kh,black:false}));
      for(let m=LOW;m<=HIGH;m++)if(!NATURAL.includes(m%12)){const left=keys.find(k=>k.m===m-1);keys.push({m,x:left.x+kw*.68,y:ky,w:kw*.64,h:kh*.62,black:true});}
      const blacks=keys.filter(k=>k.black);
      hits.push({test:(x,y)=>x>=kx&&x<=kx+kw*whites.length&&y>=ky&&y<=ky+kh,pick:(x,y)=>{const k=blacks.find(k=>x>=k.x&&x<=k.x+k.w&&y>=k.y&&y<=k.y+k.h)||keys.find(k=>!k.black&&x>=k.x&&x<=k.x+k.w);if(!k)return;play(k.m);const flat=flatKey(ROOTS[state.root][0]);api.label(plainName(k.m%12,flat)+(Math.floor(k.m/12)-1)+' · '+freq(k.m).toFixed(1)+' Hz'+(k.m===60?' · middle C':''));}});
      // Staff above the keyboard.
      const gap=Math.min(14,(ky-60)/12),sx0=kx,sx1=kx+kw*whites.length,bottom=ky-46-gap*3;
      return g=>{
        g.save();
        g.strokeStyle='rgba(242,239,228,.55)';g.lineWidth=1;for(let i=0;i<5;i++){const y=bottom-i*gap*2;g.beginPath();g.moveTo(sx0,y);g.lineTo(sx1,y);g.stroke();}
        g.fillStyle='rgba(242,239,228,.6)';g.font='600 11px ui-monospace, SFMono-Regular, Menlo, monospace';g.textAlign='left';g.textBaseline='middle';g.fillText('Treble staff',sx0,bottom-gap*8-14);
        const step=gap,n=sel.length,dx=(sx1-sx0-60)/Math.max(n,1);
        sel.forEach((note,k)=>{
          const st=staffStep(note),x=sx0+50+dx*(k+.5),y=bottom-st*step;
          g.strokeStyle='rgba(242,239,228,.55)';for(let l=-2;l>=st;l-=2){const ly=bottom-l*step;g.beginPath();g.moveTo(x-gap*1.4,ly);g.lineTo(x+gap*1.4,ly);g.stroke();}
          for(let l=10;l<=st;l+=2){const ly=bottom-l*step;g.beginPath();g.moveTo(x-gap*1.4,ly);g.lineTo(x+gap*1.4,ly);g.stroke();}
          const lit=state.lit.has(note.midi);
          g.save();g.translate(x,y);g.rotate(-.35);g.beginPath();g.ellipse(0,0,gap*.95,gap*.68,0,0,Math.PI*2);g.fillStyle=lit?GOLD:INK;g.fill();g.restore();
          if(state.mode==='scale'||n<5){g.beginPath();g.moveTo(x+gap*.85,y);g.lineTo(x+gap*.85,y-gap*6);g.strokeStyle=lit?GOLD:INK;g.lineWidth=1.4;g.stroke();g.lineWidth=1;}
          if(note.acc){g.fillStyle=INK;g.font=Math.round(gap*2)+'px Georgia, serif';g.textAlign='right';g.fillText(note.acc>0?'♯':'♭',x-gap*1.2,y);}
          g.fillStyle=lit?GOLD:'rgba(242,239,228,.8)';g.font='600 '+Math.round(clamp(gap,10,13))+'px ui-monospace, SFMono-Regular, Menlo, monospace';g.textAlign='center';g.fillText(note.name,x,bottom+gap*3.2);
        });
        // Keys: white first, then black on top. Notes in the scale or chord are marked with their order.
        for(const k of keys.filter(k=>!k.black).concat(blacks)){
          const on=inSel.has(k.m),lit=state.lit.has(k.m);
          g.beginPath();g.roundRect?g.roundRect(k.x+1,k.y,k.w-2,k.h,[0,0,5,5]):g.rect(k.x+1,k.y,k.w-2,k.h);
          g.fillStyle=lit?GOLD:k.black?(on?'#5b4a24':'#111'):(on?'#f6e3b6':'#f4f1e8');g.fill();g.strokeStyle='#05080a';g.lineWidth=1.2;g.stroke();
          if(on){g.beginPath();g.arc(k.x+k.w/2,k.y+k.h-(k.black?14:18),Math.min(10,k.w*.28),0,Math.PI*2);g.fillStyle=k.black?GOLD:'#7a5a1e';g.fill();g.fillStyle=k.black?'#1b1a12':'#fff';g.font='700 '+Math.round(Math.min(11,k.w*.3))+'px ui-monospace, SFMono-Regular, Menlo, monospace';g.textAlign='center';g.textBaseline='middle';g.fillText(state.mode==='scale'?String(inSel.get(k.m)%SCALES[state.scale].steps.length+1):INTERVALS[sel[inSel.get(k.m)].semis%12]==='root'?'R':String(DEGNUM[sel[inSel.get(k.m)].semis%12]),k.x+k.w/2,k.y+k.h-(k.black?14:18));}
          if(k.m===60){g.fillStyle='#7a6a48';g.font='600 9px ui-monospace, SFMono-Regular, Menlo, monospace';g.textAlign='center';g.fillText('middle C',k.x+k.w/2,k.y+k.h+12);}
        }
        g.restore();
      };
    }

    // ---- Circle of fifths ----
    function drawCircle(W,H){
      hits=[];const cx=W/2,cy=H/2,R=Math.min(W,H)*.44,r1=R*.66,r2=R*.38,seg=Math.PI*2/12,ang=i=>-Math.PI/2+i*seg;
      hits.push({test:(x,y)=>{const d=Math.hypot(x-cx,y-cy);return d>=r2&&d<=R;},pick:(x,y)=>{let a=Math.atan2(y-cy,x-cx)+Math.PI/2+seg/2;a=(a%(Math.PI*2)+Math.PI*2)%(Math.PI*2);state.key=Math.floor(a/seg)%12;showCircle(true);repaint();}});
      return g=>{
        g.save();g.textAlign='center';g.textBaseline='middle';
        const near=[(state.key+11)%12,state.key,(state.key+1)%12];
        for(let i=0;i<12;i++){
          const a0=ang(i)-seg/2,a1=a0+seg,on=i===state.key,nb=near.includes(i);
          for(const [ra,rb,fill] of [[r1,R,on?'rgba(255,224,168,.9)':nb?'rgba(255,224,168,.28)':'rgba(120,150,190,.16)'],[r2,r1,on?'rgba(255,224,168,.55)':nb?'rgba(255,224,168,.16)':'rgba(120,150,190,.09)']]){
            g.beginPath();g.arc(cx,cy,rb,a0,a1);g.arc(cx,cy,ra,a1,a0,true);g.closePath();g.fillStyle=fill;g.fill();g.strokeStyle='rgba(5,12,11,.9)';g.lineWidth=2;g.stroke();
          }
          const [key,minor,sig]=CIRCLE[i],a=ang(i);
          g.fillStyle=on?'#1b1a12':INK;g.font='700 '+Math.round(clamp(R/9,13,26))+'px Georgia, serif';g.fillText(key,cx+Math.cos(a)*(r1+R)/2,cy+Math.sin(a)*(r1+R)/2-(R>160?6:0));
          if(R>160){g.font='600 '+Math.round(clamp(R/24,9,12))+'px ui-monospace, SFMono-Regular, Menlo, monospace';g.fillStyle=on?'#3a2a0a':'rgba(220,230,240,.7)';g.fillText(sig?Math.abs(sig)+(sig>0?'♯':'♭'):'—',cx+Math.cos(a)*(r1+R)/2,cy+Math.sin(a)*(r1+R)/2+R/10);}
          g.font='600 '+Math.round(clamp(R/16,10,15))+'px Georgia, serif';g.fillStyle=on?'#1b1a12':'rgba(242,239,228,.85)';g.fillText(minor.replace(' minor','m'),cx+Math.cos(a)*(r2+r1)/2,cy+Math.sin(a)*(r2+r1)/2);
        }
        g.fillStyle=INK;g.font='600 '+Math.round(clamp(R/14,11,16))+'px Georgia, serif';g.fillText(CIRCLE[state.key][0]+' major',cx,cy-10);
        g.font='600 11px ui-monospace, SFMono-Regular, Menlo, monospace';g.fillStyle='rgba(220,230,240,.7)';g.fillText('↻ sharps · flats ↺',cx,cy+12);
        g.restore();
      };
    }

    build();
    return {
      open(id){
        const [kind,...rest]=String(id).split(':'),key=rest.join(':');
        if(kind==='musician'||kind==='thinker'){state.view='musicians';build();tunnel.open(key);return;}
        if(kind==='instrument'){state.view='instruments';instruments.open(key);}
        if(kind==='scale'){const k=Object.keys(SCALES).find(k=>SCALES[k].name===key);if(k){state.view='keys';state.mode='scale';state.scale=k;}}
        if(kind==='chord'){const k=Object.keys(CHORDS).find(k=>CHORDS[k].name===key);if(k){state.view='keys';state.mode='chord';state.chord=k;}}
        if(kind==='key'){const i=CIRCLE.findIndex(c=>c[0]===key);if(i>=0){state.view='circle';state.key=i;}}
        build();
      },
      get webgl(){return renderer.webgl;},
      dispose(){hush();renderer.release();audio?.close?.();}
    };
  }
  const M=globalThis.lullMusicians,count=b=>b?b.reduce((a,[,items])=>a+items.length,0):0;
  return {mount,total:(M?.thinkers.length||0)+count(globalThis.lullInstruments)+7+8+12};
})();
