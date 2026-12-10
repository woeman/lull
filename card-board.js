// A board of cards grouped in columns, shared by the Politics and Philosophy stations.
// Drawn flat on a solid board (kit.flatPaint) so it can be zoomed; tap a card or pick it from the list.
// groups: [[group name, [[name, who, explanation, extra], ...]], ...]
globalThis.lullCardBoard=function(groups,{api,noun,intro,credit,facts,thinkers,openThinker,note}){
  const {box,action}=api,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),n=groups.length;
  const colour=s=>{const h=(s/n*.85+.05)%1,l=.6,sat=.55,a=sat*Math.min(l,1-l),f=k=>{const x=(k+h*12)%12;return l-a*Math.max(-1,Math.min(x-3,9-x,1));};return [f(0),f(8),f(4)];};
  const css=(c,a=1)=>'rgba('+c.map(v=>Math.round(v*255)).join(',')+','+a+')';
  const article=/^[aeiou]/i.test(noun)?'an ':'a ';
  let pick=null,infoBox=null,hits=[];
  function panel(el){
    el.append(box('p','physics-guide',intro));
    const sel=box('select','');sel.dataset.card=note;sel.setAttribute('aria-label','Choose '+article+noun);sel.append(new Option('Choose '+article+noun+'…',''));
    groups.forEach(([g,items],gi)=>{const og=document.createElement('optgroup');og.label=g;items.forEach((it,ii)=>og.append(new Option(it[0],gi+':'+ii)));sel.append(og);});
    sel.onchange=()=>{if(sel.value){const [gi,ii]=sel.value.split(':').map(Number);choose(gi,ii);}};
    const l=box('label','physics-range');l.append(box('span','',noun[0].toUpperCase()+noun.slice(1)),sel);el.append(l);
    infoBox=box('div','astro-info');el.append(infoBox);
    const c=box('p','physics-note');c.innerHTML=credit;el.append(c);
    show();
  }
  function choose(gi,ii){pick=[gi,ii];show();api.repaint();}
  function show(){
    if(!infoBox)return;const sel=infoBox.parentElement?.querySelector('select[data-card]');if(sel)sel.value=pick?pick.join(':'):'';
    if(!pick){infoBox.replaceChildren(box('p','physics-guide','Tap a card on the board or choose from the list.'));return;}
    const [group,items]=groups[pick[0]],it=items[pick[1]];
    infoBox.replaceChildren(box('h3','astro-name',it[0]));
    infoBox.insertAdjacentHTML('beforeend',api.facts(facts(it,group)));
    infoBox.append(box('p','physics-guide',it[2]));
    // Link to thinkers in the tunnel whose surnames appear among the people named on the card.
    const found=(thinkers||[]).filter(t=>{const last=t[0].replace(/\s*\(.*\)$/,'').split(' ').at(-1);return last.length>3&&new RegExp('\\b'+last+'\\b').test(it[1]);});
    if(found.length&&openThinker){const row=box('div','tunnel-links');row.append(box('span','','Meet them in the tunnel'));for(const t of found.slice(0,4))row.append(action(t[0],()=>openThinker(t[0])));infoBox.append(row);}
    api.note(note+':'+it[0],it[0]);
  }
  function wrap(g,text,max){const words=text.split(' '),lines=[];let line='';for(const w of words){const t=line?line+' '+w:w;if(g.measureText(t).width>max&&line){lines.push(line);line=w;}else line=t;}if(line)lines.push(line);return lines;}
  function draw(W,H){
    hits=[];const pad=Math.max(10,W*.015);
    const cols=W/n>=105?n:clamp(Math.floor(W/130),1,n),rows=Math.ceil(n/cols),cw=(W-pad*2)/cols,gh=(H-pad*2)/rows;
    const fs=Math.round(clamp(cw/12,10,13));
    return g=>{
      g.save();g.textBaseline='middle';
      groups.forEach(([name,items],gi)=>{
        const gx=pad+(gi%cols)*cw,gy=pad+Math.floor(gi/cols)*gh,c=colour(gi),inner=cw-8;
        g.font='700 '+(fs-1)+'px ui-monospace, SFMono-Regular, Menlo, monospace';
        const head=wrap(g,name.toUpperCase(),inner-6).slice(0,3),hh=head.length*(fs+2)+10;
        g.fillStyle=css(c.map(x=>Math.min(1,x*.6+.4)));head.forEach((t,k)=>{g.textAlign='left';g.fillText(t,gx+6,gy+8+k*(fs+2)+fs/2);});
        g.fillStyle=css(c,.7);g.fillRect(gx+6,gy+hh,inner-6,2);
        const top=gy+hh+8,avail=gh-hh-14,ch=Math.min(fs*3.6,avail/items.length-4);
        items.forEach((it,ii)=>{
          const x=gx+4,y=top+ii*(ch+4),on=pick&&pick[0]===gi&&pick[1]===ii;
          g.beginPath();g.roundRect?g.roundRect(x,y,inner,ch,6):g.rect(x,y,inner,ch);
          g.fillStyle=on?'rgba(255,224,168,.95)':css(c.map(x=>x*.28),.95);g.fill();
          g.strokeStyle=on?'#fff2d6':css(c,.55);g.lineWidth=on?2:1;g.stroke();
          g.fillStyle=on?'#1b1a12':'#f2efe4';g.textAlign='center';
          // Shrink the text until the whole name fits on the card.
          let size=fs,lines;for(;;){g.font='600 '+size+'px ui-monospace, SFMono-Regular, Menlo, monospace';lines=wrap(g,it[0],inner-10);if(size<=8||(lines.length*(size+2)<=ch-2&&lines.every(t=>g.measureText(t).width<=inner-6)))break;size-=.5;}
          lines.forEach((t,k)=>g.fillText(t,x+inner/2,y+ch/2+(k-(lines.length-1)/2)*(size+2)));
          hits.push({rect:[x,y,inner,ch],pick:()=>choose(gi,ii)});
        });
      });
      g.restore();
    };
  }
  function tap(x,y){const h=hits.find(h=>x>=h.rect[0]&&x<=h.rect[0]+h.rect[2]&&y>=h.rect[1]&&y<=h.rect[1]+h.rect[3]);if(h)h.pick();}
  function open(name){groups.forEach(([,items],gi)=>items.forEach((it,ii)=>{if(it[0]===name)pick=[gi,ii];}));}
  return {panel,draw,tap,open,get pick(){return pick;},total:groups.reduce((a,[,items])=>a+items.length,0)};
};
