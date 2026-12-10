// History station: world borders on a globe from 2000 BC to AD 2010, and a
// timeline of major empires. Loaded with station-gl.js and history-data.js
// the first time the station opens.
//
// Sources
//  Borders: historical-basemaps by André Ourednik and contributors, GNU GPL v3
//    (https://github.com/aourednik/historical-basemaps). Borders are approximate,
//    especially in early periods, and show a few snapshot years rather than every change.
//  Empire dates and notes: Encyclopaedia Britannica articles for each empire, and
//    UNESCO World Heritage listings (Qhapaq Ñan, the Andean road system).
(globalThis.lullStations??={}).history=(()=>{
  const RAD=Math.PI/180,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const unit=(lon,lat)=>{lon*=RAD;lat*=RAD;return [Math.cos(lat)*Math.cos(lon),Math.cos(lat)*Math.sin(lon),Math.sin(lat)];};
  const yearText=y=>y<0?(-y)+' BC':y<1000?'AD '+y:String(y);
  // [name, rulers as named in the data, snapshot year, start, end, text]
  const EMPIRES=[
    ['Middle Kingdom of Egypt',['Egypt'],-2000,-2050,-1710,'Mentuhotep II reunited Egypt around 2050 BC. Pharaohs ruled a narrow strip along the Nile, where the yearly flood left fertile mud for farming in the middle of the desert.'],
    ['Achaemenid Persian Empire',['Achaemenid Empire'],-500,-550,-330,'Founded by Cyrus the Great around 550 BC, it reached from Egypt and Anatolia to the Indus valley. Royal couriers using relay stations carried messages along the Royal Road, about 2,700 km long, from Sardis to Susa.'],
    ['Empire of Alexander',['Empire of Alexander'],-323,-336,-323,'Alexander III of Macedon conquered the Persian Empire between 334 and 330 BC and pushed on to the Indus. He died in Babylon in 323 BC, and his generals divided the empire between them.'],
    ['Mauryan Empire',['Mauryan Empire'],-200,-322,-185,'Founded by Chandragupta Maurya around 322 BC, it covered most of the Indian subcontinent. Emperor Ashoka turned to Buddhism and had his edicts carved on rocks and pillars across the empire.'],
    ['Han dynasty',['Han Empire','Han'],-1,-206,220,'The Han ruled China from 206 BC to AD 220. Silk Road trade linked China with Central Asia and, through many middlemen, with Rome. Paper-making was improved under the Han.'],
    ['Roman Empire',['Roman Empire','Rome'],200,-27,476,'Augustus became the first emperor in 27 BC. At its greatest extent, under Trajan in AD 117, the empire ringed the Mediterranean. The western half ended in 476; the eastern half lasted until 1453 as the Byzantine Empire.'],
    ['Gupta Empire',['Gupta Empire'],400,320,550,'Northern India under the Guptas saw advances in mathematics and astronomy. Aryabhata, born in 476, worked with a place-value number system and calculated π to four decimal places.'],
    ['Abbasid Caliphate',['Abbasid Caliphate'],800,750,1258,'The Abbasids founded Baghdad in 762, and it became one of the largest cities in the world. Scholars there translated and extended Greek, Persian and Indian works on mathematics, medicine and astronomy. The Mongols sacked Baghdad in 1258.'],
    ['Tang dynasty',['Tang Empire'],800,618,907,'Tang China traded along the Silk Road, and its capital Chang’an (now Xi’an) was among the largest cities in the world. Woodblock printing spread; the oldest surviving dated printed book, the Diamond Sutra, was printed in 868.'],
    ['Byzantine Empire',['Byzantine Empire','Eastern Roman Empire'],1000,330,1453,'The eastern Roman Empire, ruled from Constantinople, which Constantine made his capital in 330. It kept Roman law and Greek learning alive until the Ottomans captured the city in 1453.'],
    ['Mongol Empire',['Mongol Empire'],1279,1206,1368,'Genghis Khan united the Mongol tribes in 1206. Within decades his successors ruled from Korea to Eastern Europe: the largest connected land empire in history. By 1279 it had split into four khanates.'],
    ['Mali Empire',['Mali'],1400,1235,1670,'Founded by Sundiata Keita around 1235, Mali grew rich on gold and trade across the Sahara. Mansa Musa’s pilgrimage to Mecca in 1324 became famous for the gold he gave away, and Timbuktu became a centre of Islamic learning.'],
    ['Inca Empire',['Inca Empire'],1530,1438,1533,'The largest state in the Americas before Europeans arrived. It was run from Cusco along a road network of about 30,000 km, without wheeled vehicles or writing; records were kept on knotted cords called quipu. Spanish forces captured the ruler Atahualpa in 1532.'],
    ['Ottoman Empire',['Ottoman Empire','Ottoman Sultanate'],1600,1299,1922,'Founded around 1299 in Anatolia, it captured Constantinople in 1453 and at its height ruled south-east Europe, the Middle East and North Africa. The sultanate was abolished in 1922 and the Republic of Turkey founded in 1923.'],
    ['Mughal Empire',['Mughal Empire'],1700,1526,1857,'Founded by Babur in 1526, it ruled most of the Indian subcontinent around 1700. Shah Jahan built the Taj Mahal at Agra as a tomb for his wife Mumtaz Mahal. The British deposed the last emperor after the uprising of 1857.'],
    ['Spanish Empire',['Spain'],1783,1492,1898,'After Columbus reached the Caribbean in 1492, Spain conquered the Aztec and Inca empires. Silver from Potosí and Mexico crossed the Atlantic, and the Manila galleons linked Mexico with Asia from 1565 to 1815. Most of its American colonies won independence in the 1810s and 1820s.'],
    ['Qing dynasty',['Qing Empire','Manchu Empire'],1783,1644,1912,'The Manchu Qing dynasty ruled China from 1644 to 1912, the last imperial dynasty. Its territory peaked in the 18th century, including Mongolia, Xinjiang and Tibet.'],
    ['Russian Empire',['Russian Empire'],1880,1721,1917,'Peter the Great proclaimed Russia an empire in 1721. It spread across Siberia to the Pacific and into Central Asia, spanning Europe and northern Asia, until the revolutions of 1917.'],
    ['British Empire',['United Kingdom','United Kingdom of Great Britain and Ireland'],1920,1600,1997,'Around 1920 the British Empire covered about a quarter of the world’s land and ruled about a quarter of its people, the largest empire in history. Most colonies became independent between 1947 and the 1980s; Hong Kong passed to China in 1997.'],
    ['Soviet Union',['USSR'],1960,1922,1991,'The Union of Soviet Socialist Republics was formed in 1922 from most of the former Russian Empire. A one-party communist state, it rivalled the United States in the Cold War until it broke into 15 countries in 1991.']
  ];
  const PRECISION={1:'Approximate',2:'Moderately precise',3:'Fixed by international law'};

  function mount(api){
    const {box,action}=api,kit=globalThis.lullStationGL,renderer=kit.make(),flatView=kit.flatView(),D=globalThis.lullHistoryData;
    const state={view:'map',index:D.years.findIndex(y=>y.year===200),lon:30,lat:25,zoom:1,idle:0,pick:null,empire:'Roman Empire',playing:false};
    let canvas=null,hits=[],size=[1,1],infoBox=null,timer=null,range=null,yearOut=null;
    const repaint=()=>api.repaint();
    // A polity's colour comes from whoever rules it, so colonies share their empire's colour.
    const rulerKey=name=>{const m=/\(([^)]+)\)$/.exec(name);name=m?m[1]:name;return name==='United Kingdom of Great Britain and Ireland'?'United Kingdom':name;};
    // Large empires get fixed, well-separated colours (Britain in the traditional red); other regions get muted colours from their name.
    const MAJOR={'United Kingdom':352,'France':214,'Spain':46,'Portugal':128,'Netherlands':28,'Belgium':62,'German Empire':300,'Germany':300,'Italy':100,'Empire of Japan':330,'Japan':330,
      'Russian Empire':268,'Russia':268,'USSR':268,'Ottoman Empire':168,'Qing Empire':38,'Manchu Empire':38,'Mughal Empire':150,'Roman Empire':352,'Han':40,'Han Empire':40,'Mongol Empire':200,
      'Achaemenid Empire':280,'Empire of Alexander':200,'Abbasid Caliphate':140,'Tang Empire':40,'Byzantine Empire':300,'Inca Empire':22,'Mali':48,'Mauryan Empire':170,'Gupta Empire':170,'United States':225,'Austro-Hungarian Empire':10,'Austrian Empire':10};
    const hue=s=>{if(s in MAJOR)return MAJOR[s];let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return ((h>>>0)%360);};
    const sat=s=>s in MAJOR?62:30;
    // Unit vectors for a year, built when the year is first shown.
    const cache=new Map();
    function year(i){
      if(cache.has(i))return cache.get(i);
      const Y=D.years[i],polities=Y.p.map(([n,r,prec,rings])=>{
        const name=D.names[n],ruler=D.names[r]||name,key=rulerKey(ruler);
        let area=0,big=null,bigA=-1;
        const vecs=rings.map(flat=>{const pts=[];let a=0;for(let k=0;k<flat.length;k+=2)pts.push(unit(flat[k]/10,flat[k+1]/10));
          for(let k=0,j=flat.length-2;k<flat.length;j=k,k+=2)a+=(flat[j]*flat[k+1]-flat[k]*flat[j+1])/200;a=Math.abs(a);area+=a;if(a>bigA){bigA=a;big=flat;}return pts;});
        let cx=0,cy=0;for(let k=0;k<big.length;k+=2){cx+=big[k];cy+=big[k+1];}const c=[cx/(big.length/2)/10,cy/(big.length/2)/10];
        return {name,ruler,key,prec,rings:vecs,area,center:c,label:unit(...c)};
      });
      const out={year:Y.year,polities};cache.set(i,out);return out;
    }
    function rail(){
      const c=api.controls;c.replaceChildren();
      for(const [key,label] of [['map','World map through time'],['timeline','Timeline of empires']]){
        const b=action(label,()=>{if(state.view!==key)api.fade(()=>{state.view=key;build();});});b.dataset.history=key;b.setAttribute('aria-pressed',String(state.view===key));c.append(b);
      }
    }
    function credit(html){const p=box('p','physics-note');p.innerHTML=html;return p;}
    const SOURCE='<a href="https://github.com/aourednik/historical-basemaps" target="_blank" rel="noopener">historical-basemaps</a> by André Ourednik and contributors (GNU GPL v3)';
    function build(){
      stop();rail();
      api.dossier('History',{map:'The world through time',timeline:'Empires through time'}[state.view],'<div class="physics-record astro-record"></div>');
      const panel=api.dossierEl.querySelector('.astro-record');
      (state.view==='map'?panelMap:panelTimeline)(panel);
      const hint=state.view==='map'?'World in '+yearText(D.years[state.index].year)+' · drag to turn, tap a country':'Empires through time · tap an empire';
      api.label(hint);
      const FLAT=state.view==='timeline';if(state.view!==flatView.for){Object.assign(flatView,kit.flatView(),{for:state.view});}
      canvas=api.projection('station-view history',hint,(g,w,h,t)=>{
        size=[w,h];if(FLAT){g.save();g.translate(-w/2,-h/2);kit.flatPaint(g,w,h,t,renderer,flatView,(W,H,tt)=>(state.view==='map'?drawMap:drawTimeline)(W,H,tt));g.restore();return;}
        size=[w,h];renderer.begin(w,h,Math.min(2,devicePixelRatio||1));
        g.save();g.translate(-w/2,-h/2);const overlay=(state.view==='map'?drawMap:drawTimeline)(w,h);renderer.end();g.drawImage(renderer.canvas,0,0,w,h);overlay?.(g);g.restore();
      });
      canvas.tabIndex=0;
      const globe=state.view==='map';
      const tapAt=(x,y)=>{let best=null;for(const hit of hits){if(hit.poly?hit.poly.some(p=>kit.inside(p,x,y)):Math.hypot(hit.x-x,hit.y-y)<hit.r){if(!best||hit.area<best.area)best=hit;}}best?.pick();};
      if(FLAT){kit.flatGestures(canvas,flatView,{repaint,tap:tapAt,turn:null});return;}
      kit.gestures(canvas,{repaint,
        turn:globe?(dx,dy)=>{const k=60/(Math.min(...size)*.42*state.zoom);state.lon-=dx*k;state.lat=clamp(state.lat+dy*k,-80,80);state.idle=performance.now();}:null,
        zoom:globe?f=>{state.zoom=clamp(state.zoom*f,.7,5);state.idle=performance.now();}:null,
        tap:tapAt});
    }

    // ---- World map through time ----
    function panelMap(panel){
      panel.append(box('p','physics-guide','Borders of states, empires and peoples at 28 moments from 2000 BC to AD 2010. Colonies share the colour of the power that ruled them. Step through time and watch empires grow and break apart.'));
      const label=box('label','physics-range');range=box('input','');range.type='range';range.min=0;range.max=D.years.length-1;range.step=1;range.value=state.index;yearOut=box('output','',yearText(D.years[state.index].year));
      range.oninput=()=>{setYear(Number(range.value));};label.append(box('span','','Year'),range,yearOut);panel.append(label);
      const row=box('div','physics-buttons');
      row.append(action('Earlier',()=>setYear(Math.max(0,state.index-1))),action('Later',()=>setYear(Math.min(D.years.length-1,state.index+1))));
      const play=action('Play',()=>{if(state.playing)stop();else{state.playing=true;play.textContent='Pause';play.setAttribute('aria-pressed','true');if(state.index===D.years.length-1)setYear(0);timer=setInterval(()=>{if(state.index>=D.years.length-1)stop();else setYear(state.index+1);},1800);}});
      play.setAttribute('aria-pressed','false');play.dataset.play='';row.append(play);panel.append(row);
      const pick=box('select','');pick.setAttribute('aria-label','Jump to an empire');pick.append(new Option('Jump to an empire…',''));
      for(const e of EMPIRES)pick.append(new Option(e[0]+' · '+yearText(e[2]),e[0]));
      pick.onchange=()=>{if(pick.value)jump(pick.value);};
      const l2=box('label','physics-range');l2.append(box('span','','Empires'),pick);panel.append(l2);
      infoBox=box('div','astro-info');panel.append(infoBox);
      panel.append(box('p','physics-note','Before about 1800 most borders were not surveyed, and many peoples lived outside any state. Treat early borders as rough outlines.'));
      panel.append(credit('Borders: '+SOURCE+'. Empire dates: Encyclopaedia Britannica.'));
      showPick();
    }
    function stop(){if(timer){clearInterval(timer);timer=null;}state.playing=false;const b=api.dossierEl?.querySelector('[data-play]');if(b){b.textContent='Play';b.setAttribute('aria-pressed','false');}}
    function setYear(i){
      state.index=i;if(range)range.value=i;if(yearOut)yearOut.textContent=yearText(D.years[i].year);
      if(state.pick){const p=year(i).polities.find(q=>q.name===state.pick.name)||year(i).polities.find(q=>q.key===state.pick.key);state.pick=p?{name:p.name,key:p.key}:null;}
      api.label('World in '+yearText(D.years[i].year)+' · drag to turn, tap a country');
      api.note('year:'+D.years[i].year,'The world in '+yearText(D.years[i].year));
      showPick();repaint();
    }
    function jump(name){
      const e=EMPIRES.find(x=>x[0]===name);if(!e)return;
      const i=D.years.findIndex(y=>y.year===e[2]);state.index=i;
      const p=year(i).polities.filter(q=>e[1].includes(q.ruler)||e[1].includes(q.name)).sort((a,b)=>b.area-a.area)[0];
      if(p){state.pick={name:p.name,key:p.key};state.lon=p.center[0];state.lat=clamp(p.center[1],-60,60);state.idle=performance.now();}
      state.empire=name;
      if(state.view!=='map'){state.view='map';api.fade(build);return;}
      setYear(i);
    }
    function showPick(){
      if(!infoBox)return;const Y=year(state.index);
      const p=state.pick&&(Y.polities.find(q=>q.name===state.pick.name)||Y.polities.find(q=>q.key===state.pick.key));
      if(!p){infoBox.replaceChildren(box('h3','astro-name',yearText(Y.year)),box('p','physics-guide','Tap a coloured region on the globe to see who held it.'));return;}
      const e=EMPIRES.find(x=>x[1].includes(p.ruler)||x[1].includes(p.name));
      infoBox.replaceChildren(box('h3','astro-name',p.name||p.ruler));
      const facts={'Year shown':yearText(Y.year)};
      if(p.ruler&&p.ruler!==p.name)facts['Ruled by']=p.ruler;
      if(e)facts['Empire lasted']=yearText(e[3])+' to '+yearText(e[4]);
      facts['Border precision']=PRECISION[p.prec]||'Approximate';
      infoBox.insertAdjacentHTML('beforeend',api.facts(facts));
      if(e){infoBox.append(box('p','physics-guide',e[5]));api.note('empire:'+e[0],e[0]);}
    }
    function drawMap(w,h){
      if(performance.now()-state.idle>6000&&!matchMedia('(prefers-reduced-motion: reduce)').matches)state.lon=(state.lon+.03+540)%360-180;
      const R=Math.min(w*.42,h*.46)*state.zoom,cx=w/2,cy=h*.47,l0=state.lon*RAD,p0=state.lat*RAD;
      const c0=Math.cos(p0),s0=Math.sin(p0),cl=Math.cos(l0),sl=Math.sin(l0);
      const f=[c0*cl,c0*sl,s0],e=[-sl,cl,0],n=[-s0*cl,-s0*sl,c0];
      const project=v=>{const z=v[0]*f[0]+v[1]*f[1]+v[2]*f[2];let x=v[0]*e[0]+v[1]*e[1]+v[2]*e[2],y=v[0]*n[0]+v[1]*n[1]+v[2]*n[2];
        // Points over the horizon are pulled onto the rim, which clips the fills to the visible half.
        if(z<0){const k=1/Math.hypot(x,y||1e-9);x*=k;y*=k;}return [cx+R*x,cy-R*y,z];};
      hits=[];
      renderer.spheres([{x:cx,y:cy,r:R,kind:'globe',color:[.05,.14,.20],glow:1.06,alpha:.97}]);
      const strokes=[];
      for(let la=-60;la<=60;la+=30){const pts=[];for(let lo=-180;lo<=180;lo+=5){const p=project(unit(lo,la));pts.push(p[2]>0?[p[0],p[1]]:null);}strokes.push({points:pts,color:[.5,.8,.75,.10],width:1});}
      for(let lo=-180;lo<180;lo+=30){const pts=[];for(let la=-90;la<=90;la+=5){const p=project(unit(lo,la));pts.push(p[2]>0?[p[0],p[1]]:null);}strokes.push({points:pts,color:[.5,.8,.75,.10],width:1});}
      renderer.strokes(strokes);
      const Y=year(state.index),shapes=[],labels=[];
      for(const p of Y.polities){
        const rings=[];
        for(const ring of p.rings){let vis=false;const pts=ring.map(v=>{const q=project(v);if(q[2]>0)vis=true;return [q[0],q[1]];});if(vis)rings.push(pts);}
        if(!rings.length)continue;
        const on=state.pick&&(state.pick.name===p.name),same=state.pick&&state.pick.key===p.key;
        shapes.push({rings,p,on,same});
        hits.push({poly:rings,area:p.area,pick:()=>{state.pick={name:p.name,key:p.key};stop();showPick();repaint();}});
      }
      // Labels for the biggest visible regions, and always for the selection.
      const ranked=shapes.filter(s=>project(s.p.label)[2]>.2).sort((a,b)=>b.p.area-a.p.area);
      for(const s of ranked.slice(0,10)){const q=project(s.p.label);labels.push([s.p.name||s.p.ruler,q[0],q[1],s.on,false]);}
      const sel=shapes.find(s=>s.on);if(sel&&!ranked.slice(0,10).includes(sel)){const q=project(sel.p.label);if(q[2]>0)labels.push([sel.p.name||sel.p.ruler,q[0],q[1],true,false]);}
      return g=>{
        g.save();g.beginPath();g.arc(cx,cy,R,0,Math.PI*2);g.clip();
        for(const s of shapes){
          const hh=hue(s.p.key),light=s.on?68:s.same?58:46;
          g.beginPath();for(const ring of s.rings){ring.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();}
          g.fillStyle=`hsla(${hh},${s.on?78:sat(s.p.key)}%,${light}%,${s.on?.92:s.same?.84:.7})`;g.fill('evenodd');
          g.strokeStyle=s.on?'#ffe6b8':'rgba(8,16,14,.75)';g.lineWidth=s.on?2:.7;g.stroke();
        }
        g.restore();
        g.fillStyle='rgba(255,236,200,.95)';g.font='600 '+Math.round(Math.max(18,Math.min(30,w/30)))+'px Georgia, serif';g.textAlign='left';g.textBaseline='top';
        g.shadowColor='#000';g.shadowBlur=6;g.fillText(yearText(Y.year),18,14);g.shadowBlur=0;
        kit.labels(g,labels,'700 '+Math.round(Math.max(10,Math.min(12,w/80)))+'px ui-monospace, SFMono-Regular, Menlo, monospace',{chip:true});
      };
    }

    // ---- Timeline of empires ----
    function panelTimeline(panel){
      panel.append(box('p','physics-guide','Twenty large empires on one time line, from 2050 BC to 1997. Long bars are not always the most powerful states; tap one to see it on the map.'));
      const pick=box('select','');pick.setAttribute('aria-label','Choose an empire');
      for(const x of EMPIRES)pick.append(new Option(x[0]+' · '+yearText(x[3])+' to '+yearText(x[4]),x[0]));
      pick.value=state.empire;pick.onchange=()=>{state.empire=pick.value;api.fade(build);};
      const l2=box('label','physics-range');l2.append(box('span','','Empire'),pick);panel.append(l2);
      infoBox=box('div','astro-info');panel.append(infoBox);
      const e=EMPIRES.find(x=>x[0]===state.empire)||EMPIRES[5];
      infoBox.replaceChildren(box('h3','astro-name',e[0]));
      infoBox.insertAdjacentHTML('beforeend',api.facts({'Lasted':yearText(e[3])+' to '+yearText(e[4]),'About':(e[4]-e[3])+' years'}));
      infoBox.append(box('p','physics-guide',e[5]));
      const row=box('div','physics-buttons');row.append(action('Show on the map',()=>jump(e[0])));panel.append(row);
      panel.append(credit('Dates: Encyclopaedia Britannica. Start and end dates of empires are often debated; these are commonly used ones.'));
      api.note('empire:'+e[0],e[0]);
    }
    function drawTimeline(w,h){
      hits=[];const L=w*.05,Rr=w*.97,T=h*.07,B=h*.86,t0=-2200,t1=2050,X=t=>L+(t-t0)/(t1-t0)*(Rr-L);
      const rows=EMPIRES.length,dy=(B-T)/rows,strokes=[],labels=[],points=[];
      for(let t=-2000;t<=2000;t+=500){strokes.push({points:[[X(t),T-8],[X(t),B]],color:[.6,.9,.8,t===0?.35:.14],width:1});labels.push([t===0?'AD 1':yearText(t),X(t),B+18,false,true]);}
      EMPIRES.forEach((e,i)=>{
        const y=T+dy*(i+.5),on=e[0]===state.empire,hh=hue(rulerKey(e[1][0]))/360;
        const c=hsl(hh,on?.8:.55,on?.68:.52);
        strokes.push({points:[[X(e[3]),y],[X(e[4])+1.5,y]],color:[...c,on?1:.9],width:Math.max(4,dy*.55)});
        const right=X(e[4])+8,left=X(e[3])-8,useLeft=right>w*.80;
        labels.push([e[0],useLeft?left:right,y,on,false,useLeft?'right':'left']);
        hits.push({x:(X(e[3])+X(e[4]))/2,y,r:Math.max(14,(X(e[4])-X(e[3]))/2),area:1,pick:()=>{state.empire=e[0];api.fade(build);}});
      });
      renderer.strokes(strokes);renderer.points(points);
      const px=Math.round(Math.max(8,Math.min(12,dy*.6)));
      return g=>kit.labels(g,labels,'700 '+px+'px ui-monospace, SFMono-Regular, Menlo, monospace',{chip:true,all:true});
    }
    function hsl(h,s,l){const a=s*Math.min(l,1-l),f=n=>{const k=(n+h*12)%12;return l-a*Math.max(-1,Math.min(k-3,9-k,1));};return [f(0),f(8),f(4)];}

    build();
    return {
      open(id){
        const [kind,...rest]=String(id).split(':'),key=rest.join(':');
        if(kind==='empire'&&EMPIRES.some(e=>e[0]===key)){state.view='map';build();jump(key);return;}
        if(kind==='year'){const i=D.years.findIndex(y=>String(y.year)===key);if(i>=0)state.index=i;}
        state.view='map';build();
      },
      get webgl(){return renderer.webgl;},
      dispose(){stop();renderer.release();}
    };
  }
  // Trackable: 28 snapshot years and 20 empires.
  return {mount,total:28+EMPIRES.length,_test:{EMPIRES}};
})();
