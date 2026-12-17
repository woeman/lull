// Quick-fire activities, shared by the Arts & Culture stations: rounds of ten short questions with a score,
// a streak and a personal best. Each station supplies its games; a game's make() returns one question:
//   {prompt, options:[text, ...], answer:index, why, visual?(g, x, y, w, h, revealed), sound?()}
// The question is drawn on the board with big tappable answers, and mirrored as buttons in the side panel.
// Best scores are kept in localStorage under lull.play. Missed questions go to spaced review (review.js) when it is loaded.
globalThis.lullActivity=function(key,games,{api,intro}){
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const {box,action}=api,ROUND=10,KEY='lull.play';
  const INK='#f2efe4',GOLD='#ffe0a8',GOOD='#7fd18a',BAD='#ef8f6b',MONO='ui-monospace, SFMono-Regular, Menlo, monospace',SERIF='Georgia, "Times New Roman", serif';
  const RIGHT=['Correct!','Spot on.','Nailed it.','Yes!','Exactly right.','You got it.'];
  const verdict=s=>s===ROUND?'Perfect ten. Flawless.':s>=8?'Superb. You really know this.':s>=6?'Solid. A couple more and you’ve got it.':s>=4?'Getting there. Play again and it will stick.':'Tough round. The second go is always easier.';
  const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{};}catch{return {};}};
  const best=id=>load()[key+'.'+id]||0;
  const saveBest=(id,s)=>{const d=load(),k=key+'.'+id,first=!(k in d),better=s>(d[k]||0);if(first||better){d[k]=Math.max(s,d[k]||0);try{localStorage.setItem(KEY,JSON.stringify(d));}catch{}}return better;};
  const S={game:0,round:0,score:0,streak:0,top:0,q:null,picked:null,done:false,used:new Set(),newBest:false,line:''};
  let el=null,hits=[];
  const repaint=()=>api.repaint();

  function next(){
    const g=games[S.game];let q=null;
    for(let k=0;k<60;k++){const c=g.make();if(!c)continue;q=c;if(!S.used.has(q.prompt+'|'+q.options[q.answer]))break;}
    S.used.add(q.prompt+'|'+q.options[q.answer]);S.q=q;S.picked=null;
    if(q.sound)setTimeout(()=>q.sound(),250);
  }
  function start(i){S.game=i;S.round=0;S.score=0;S.streak=0;S.top=0;S.done=false;S.used.clear();S.newBest=false;next();render();repaint();}
  function pick(i){
    if(S.picked!==null||S.done||!S.q)return;S.picked=i;
    if(i===S.q.answer){S.score++;S.streak++;S.top=Math.max(S.top,S.streak);S.line=S.streak>=3?'Streak of '+S.streak+'!':RIGHT[Math.floor(Math.random()*RIGHT.length)];}
    else{S.streak=0;S.line='Not quite.';}
    remember(S.q,i===S.q.answer);
    render();repaint();
  }
  // Spaced review (review.js): a missed question comes back on Home tomorrow, then further apart.
  // Questions that need their sound or picture to make sense are left out.
  function remember(q,right){
    const R=globalThis.lullReview;if(!R||q.sound||(q.visual&&/\b(this|these|shown|pictured|gold dot)\b/i.test(q.prompt)))return;
    const two=q.options.length<=2;
    R.answered({from:'Play',subject:R.subject(key),prompt:q.prompt,right:q.options[q.answer],wrong:q.options.filter((_,k)=>k!==q.answer),why:q.why,options:q.options,keepOrder:two},right);
  }
  function advance(){
    if(S.picked===null)return;
    if(S.round+1>=ROUND){S.done=true;S.newBest=saveBest(games[S.game].id,S.score);render();repaint();return;}
    S.round++;next();render();repaint();
  }

  // ---- Side panel ----
  function panel(target){
    el=target;el.replaceChildren();
    el.append(box('p','physics-guide',intro||'Quick-fire rounds of ten. Pick a game, answer fast, and try to beat your best.'));
    const row=box('div','tunnel-legend');row.setAttribute('role','group');row.setAttribute('aria-label','Choose a game');
    games.forEach((g,i)=>{const b=action(g.name,()=>start(i));b.dataset.game=g.id;row.append(b);});el.append(row);
    el.append(box('div','activity-body'));
    if(!S.q||S.game>=games.length)start(0);else render();
  }
  function render(){
    if(!el)return;const g=games[S.game];
    el.querySelectorAll('[data-game]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.game===g.id)));
    const body=el.querySelector('.activity-body');if(!body)return;body.replaceChildren();
    const info=box('div','astro-info');body.append(info);
    if(S.done){
      info.append(box('h3','astro-name',S.score+' out of '+ROUND));
      info.insertAdjacentHTML('beforeend',api.facts({'Game':g.name,'Best streak':String(S.top),'Your best':best(g.id)+' out of '+ROUND+(S.newBest?' (new best!)':'')}));
      info.append(box('p','physics-guide',verdict(S.score)));
      const again=action('Play again',()=>start(S.game));again.dataset.restart='';info.append(again);
      return;
    }
    info.append(box('h3','astro-name',g.name+' · '+(S.round+1)+' of '+ROUND));
    info.insertAdjacentHTML('beforeend',api.facts({'Score':S.score+(S.streak>=2?' · streak '+S.streak:''),'Your best':best(g.id)+' out of '+ROUND}));
    info.append(box('p','physics-guide',S.q.prompt));
    if(S.q.sound){const r=action('Play the sound again',()=>S.q.sound());r.dataset.replay='';info.append(r);}
    const list=box('div','tunnel-links');list.append(box('span','','Your answer'));
    S.q.options.forEach((o,i)=>{const b=action(o,()=>pick(i));b.dataset.choice=i;if(S.picked!==null){b.disabled=true;if(i===S.q.answer)b.setAttribute('aria-pressed','true');}list.append(b);});
    info.append(list);
    if(S.picked!==null){
      const right=S.picked===S.q.answer;
      info.append(box('p','physics-guide',(right?S.line+' ':'Not quite. The answer is '+S.q.options[S.q.answer]+'. ')+S.q.why));
      const n=action(S.round+1>=ROUND?'See your score':'Next question',advance);n.dataset.next='';info.append(n);
    }
  }

  // ---- Board ----
  function wrap(g,text,max){const out=[];for(const para of String(text).split('\n')){let line='';for(const w of para.split(' ')){const t=line?line+' '+w:w;if(g.measureText(t).width>max&&line){out.push(line);line=w;}else line=t;}out.push(line);}return out;}
  function tile(g,x,y,w,h,text,fill,stroke,size){
    g.fillStyle=fill;g.strokeStyle=stroke;g.lineWidth=2;g.beginPath();g.roundRect?g.roundRect(x,y,w,h,10):g.rect(x,y,w,h);g.fill();g.stroke();
    g.fillStyle=INK;g.textAlign='center';g.textBaseline='middle';let fs=size;g.font='600 '+fs+'px '+SERIF;let lines=wrap(g,text,w-20);
    while((lines.length*fs*1.2>h-10||lines.some(l=>g.measureText(l).width>w-14))&&fs>10){fs--;g.font='600 '+fs+'px '+SERIF;lines=wrap(g,text,w-20);}
    lines.forEach((l,k)=>g.fillText(l,x+w/2,y+h/2+(k-(lines.length-1)/2)*fs*1.2));
  }
  function draw(W,H){
    hits=[];const g0=games[S.game],pad=Math.max(12,Math.min(28,W*.03)),narrow=W<560;
    if(S.done){
      const bw=Math.min(260,W-2*pad),bh=54,bx=W/2-bw/2,by=H*.62;
      hits.push({x:bx,y:by,w:bw,h:bh,go:()=>start(S.game)});
      const others=games.map((g,i)=>i).filter(i=>i!==S.game),ow=Math.min(200,(W-2*pad)/others.length-10),oy=by+bh+18,ox=W/2-(others.length*(ow+10)-10)/2;
      others.forEach((i,k)=>hits.push({x:ox+k*(ow+10),y:oy,w:ow,h:40,go:()=>start(i)}));
      return g=>{
        g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle=GOLD;g.font='700 '+Math.round(Math.min(96,H*.18))+'px '+SERIF;g.fillText(S.score+'/'+ROUND,W/2,H*.32);
        g.fillStyle=INK;g.font='600 '+(narrow?16:20)+'px '+SERIF;wrap(g,verdict(S.score),W-2*pad).forEach((l,k)=>g.fillText(l,W/2,H*.42+k*26));
        g.font='600 13px '+MONO;g.fillStyle='rgba(220,230,240,.75)';g.fillText((S.newBest?'New personal best! ':'Your best: '+best(g0.id)+'/'+ROUND+' · ')+'Best streak this round: '+S.top,W/2,H*.53);
        tile(g,bx,by,bw,bh,'Play again',  'rgba(255,224,168,.18)',GOLD,18);
        others.forEach((i,k)=>tile(g,ox+k*(ow+10),oy,ow,40,games[i].name,'rgba(242,239,228,.06)','rgba(242,239,228,.3)',13));
      };
    }
    const q=S.q;if(!q)return()=>{};
    const headH=narrow?26:34,optCols=q.options.length===3?1:2,optRows=Math.ceil(q.options.length/optCols),optH=narrow?clamp(H*.13,34,48):Math.min(64,H*.11),gap=narrow?6:10;
    // The answers and the Next button keep their places, so nothing jumps when you answer.
    // Leave room at the bottom for the board's zoom buttons and label.
    const optTop=H-Math.max(pad,48)-(optH+gap)-optRows*(optH+gap)+gap;
    const visTop=pad+headH,visH=Math.max(60,optTop-gap-visTop),feedH=narrow?visH:Math.min(visH*.6,116);
    const ow=(W-2*pad-(optCols-1)*gap)/optCols;
    q.options.forEach((o,i)=>{const c=i%optCols,r=Math.floor(i/optCols);hits.push({x:pad+c*(ow+gap),y:optTop+r*(optH+gap),w:ow,h:optH,go:()=>pick(i)});});
    const nextY=optTop+optRows*(optH+gap);
    if(S.picked!==null)hits.push({x:W-pad-Math.min(240,W-2*pad),y:nextY,w:Math.min(240,W-2*pad),h:optH,go:advance});
    if(q.sound)hits.push({x:W/2-70,y:visTop+visH/2-30,w:140,h:60,go:()=>q.sound()});
    return g=>{
      // Header: game, round dots, score.
      g.textBaseline='middle';g.textAlign='left';g.font='700 14px '+MONO;g.fillStyle=GOLD;g.fillText(g0.name,pad,pad+10);
      const dots=ROUND,dx=narrow?W-pad-dots*12:W/2-dots*7;for(let k=0;k<dots;k++){g.beginPath();g.arc(dx+k*(narrow?12:14),pad+10,4,0,Math.PI*2);g.fillStyle=k<S.round||(k===S.round&&S.picked!==null)?GOLD:k===S.round?'rgba(255,224,168,.5)':'rgba(242,239,228,.2)';g.fill();}
      if(!narrow){g.textAlign='right';g.fillStyle=INK;g.fillText('Score '+S.score+(S.streak>=2?'  ·  streak '+S.streak+' 🔥':''),W-pad,pad+10);}
      // Visual or big prompt.
      if(q.visual&&visH-34-(S.picked!==null?feedH:0)>=70){
        q.visual(g,pad,visTop,W-2*pad,visH-34-(S.picked!==null?feedH:0),S.picked!==null);
        if(S.picked===null){g.fillStyle=INK;g.textAlign='center';g.font='600 '+(narrow?15:18)+'px '+SERIF;const ls=wrap(g,q.prompt,W-2*pad);ls.slice(-2).forEach((l,k,a)=>g.fillText(l,W/2,visTop+visH-16-(a.length-1-k)*20));}
      }else{
        let fs=narrow?20:28;g.font='600 '+fs+'px '+SERIF;let ls=wrap(g,q.prompt,W-2*pad-20);
        while(ls.length*fs*1.3>visH-10&&fs>11){fs--;g.font='600 '+fs+'px '+SERIF;ls=wrap(g,q.prompt,W-2*pad-20);}
        g.fillStyle=INK;g.textAlign='center';ls.forEach((l,k)=>g.fillText(l,W/2,visTop+visH/2+(k-(ls.length-1)/2)*fs*1.3));
        if(q.sound){g.font='700 13px '+MONO;g.fillStyle=GOLD;g.fillText('▶ tap to hear it again',W/2,visTop+visH/2+(ls.length/2+1)*fs*1.3);}
      }
      // Feedback.
      if(S.picked!==null){
        const right=S.picked===q.answer,fy=visTop+visH-feedH;
        g.fillStyle='rgba(8,13,26,.98)';g.strokeStyle=right?GOOD:BAD;g.lineWidth=1.5;g.beginPath();g.roundRect?g.roundRect(pad,fy,W-2*pad,feedH-4,10):g.rect(pad,fy,W-2*pad,feedH-4);g.fill();g.stroke();
        g.textAlign='center';g.font='700 '+(narrow?16:19)+'px '+SERIF;g.fillStyle=right?GOOD:BAD;g.fillText(right?S.line:narrow||q.options[q.answer].length>40?'Not quite: the green one.':'Not quite. It’s '+q.options[q.answer]+'.',W/2,fy+14);
        g.font='500 '+(narrow?13:16)+'px '+SERIF;g.fillStyle=INK;wrap(g,q.why,W-2*pad-30).slice(0,Math.max(1,Math.floor((feedH-44)/20))).forEach((l,k)=>g.fillText(l,W/2,fy+40+k*20));
      }
      // Answers.
      q.options.forEach((o,i)=>{const h=hits[i];let fill='rgba(242,239,228,.06)',stroke='rgba(242,239,228,.35)';
        if(S.picked!==null){if(i===q.answer){fill='rgba(127,209,138,.25)';stroke=GOOD;}else if(i===S.picked){fill='rgba(239,143,107,.22)';stroke=BAD;}else{fill='rgba(242,239,228,.03)';stroke='rgba(242,239,228,.15)';}}
        tile(g,h.x,h.y,h.w,h.h,o,fill,stroke,narrow?13:18);});
      if(S.picked!==null){const h=hits.find(h=>h.go===advance);tile(g,h.x,h.y,h.w,h.h,S.round+1>=ROUND?'See your score →':'Next →','rgba(255,224,168,.2)',GOLD,narrow?15:18);}
    };
  }
  function tap(x,y){const h=hits.find(h=>x>=h.x&&x<=h.x+h.w&&y>=h.y&&y<=h.y+h.h);if(h)h.go();}
  return {panel,draw,tap,start};
};
// Helpers for making questions.
globalThis.lullActivity.shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
globalThis.lullActivity.any=a=>a[Math.floor(Math.random()*a.length)];
// A question whose right answer is `right`, with up to n-1 wrong answers drawn from `pool`.
globalThis.lullActivity.choice=(prompt,right,pool,why,n=4,extra={})=>{
  const wrong=globalThis.lullActivity.shuffle([...new Set(pool)].filter(p=>p!==right)).slice(0,n-1);
  const options=globalThis.lullActivity.shuffle([right,...wrong]);return {prompt,options,answer:options.indexOf(right),why,...extra};
};
// Hide a name inside a clue.
globalThis.lullActivity.hide=(text,...names)=>{let t=String(text);for(const n of names){for(const part of [n,...String(n).split(/[ ,]+/).filter(p=>p.length>3&&/^[A-Z]/.test(p)&&!/^(The|Great|Temple|Statue|Lighthouse|Hanging|Gardens|Mount|River|Saint)$/.test(p))]){t=t.split(part).join('…');}}return t.replace(/…(\s*…)+/g,'…');};
