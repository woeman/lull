// Economics station: income per person around the world from 1820 to 2022,
// historic and modern trade routes, and supply and demand. Loaded with
// station-gl.js and economics-data.js the first time the station opens.
//
// Sources
//  GDP per person and population: Our World in Data CO2 dataset (CC BY 4.0), GDP from the
//    Maddison Project Database 2023 (J. Bolt and J. L. van Zanden), 2011 international dollars.
//  Countries: Natural Earth 1:110m (public domain).
//  Trade routes: UNESCO Silk Roads Programme; Encyclopaedia Britannica (trans-Saharan trade,
//    Manila galleon, Suez and Panama canals); Trans-Atlantic Slave Trade Database (slavevoyages.org);
//    UNCTAD Review of Maritime Transport. Routes are simplified paths.
//  Supply and demand: OpenStax Principles of Economics 3e, chapter 3 (CC BY 4.0).
(globalThis.lullStations??={}).economics=(()=>{
  const RAD=Math.PI/180,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const unit=(lon,lat)=>{lon*=RAD;lat*=RAD;return [Math.cos(lat)*Math.cos(lon),Math.cos(lat)*Math.sin(lon),Math.sin(lat)];};
  const money=v=>'$'+new Intl.NumberFormat('en').format(Math.round(v/10)*10);
  const people=k=>k>=1e6?(k/1e6).toFixed(2)+' billion':k>=1000?(k/1000).toFixed(1)+' million':Math.round(k)+' thousand';
  // [name, era, colour, waypoints [lon, lat], text, goods]
  const ROUTES=[
    ['Silk Roads','About 130 BC to the 1450s',[1,.78,.35],[[108.9,34.3],[103.8,36.1],[94.7,40.1],[87.6,43.8],[76,39.5],[67,39.65],[61.8,37.6],[51.4,35.7],[44.4,33.3],[38.3,34.55],[36.2,36.2]],
      'A web of overland routes between China and the Mediterranean, opened up after the Han envoy Zhang Qian travelled west around 130 BC. Few traders went the whole way; goods passed from city to city through many hands.','Silk, porcelain, horses, glass, spices, and ideas: Buddhism and paper-making travelled the same roads.'],
    ['Indian Ocean monsoon routes','About 100 BC onwards',[.4,.85,1],[[39.5,-8.9],[43,-3],[45,12.8],[52,13],[63,12],[76.2,10.2],[80.2,5.6],[92,5.8],[98.5,4.5],[100.6,2.6],[104,1.2],[110,8],[113.3,22.3]],
      'Sailors learned to ride the monsoon: the winds blow from the south-west in summer and from the north-east in winter, so ships could cross the ocean one way and return months later. Ports from Kilwa in East Africa to Guangzhou in China were linked.','Spices, pepper, cotton cloth, gold, ivory, porcelain.'],
    ['Trans-Saharan trade','About 700 to 1600',[.95,.6,.3],[[-3,16.8],[-4,20],[-5,23.6],[-4.3,31.3],[-5,34]],
      'Camel caravans crossed the Sahara between West Africa and the Mediterranean, taking about two months. The trade made the empires of Ghana, Mali and Songhai rich, and Timbuktu grew into a centre of trade and learning.','Gold travelled north; salt, cloth and copper travelled south.'],
    ['Manila galleons','1565 to 1815',[.85,.55,1],[[120.9,14.6],[124.3,12.6],[134,24],[143,35],[160,40],[180,40],[-150,40],[-128,38],[-117,30],[-109,22],[-99.9,16.8],[-112,13],[-135,13],[-160,13],[170,13.5],[144.7,13.4],[126,12.6],[120.9,14.6]],
      'For 250 years Spanish galleons crossed the Pacific between Manila and Acapulco, about once a year, linking Asia with the Americas and Europe. Westbound ships followed the trade winds near 13° N; eastbound ships went far north to catch the westerlies.','Mexican and Peruvian silver went west; Chinese silk and porcelain and Asian spices went east.'],
    ['Atlantic slave trade','About 1500 to 1866',[.85,.35,.35],[[-3,53.4],[-10,45],[-17,20],[-12,8],[2.4,6.2],[-10,3],[-30,6],[-55,12],[-76.8,17.9],[-74,25],[-60,37],[-35,45],[-15,51],[-3,53.4]],
      'European ships carried goods to West Africa, where they were traded for enslaved people, who were then forced across the Atlantic in brutal conditions (the Middle Passage). About 12.5 million Africans were put on ships and about 10.7 million survived the crossing. Plantation crops grown with their forced labour returned to Europe.','Manufactured goods to Africa; enslaved people to the Americas; sugar, cotton and tobacco to Europe.'],
    ['Asia to Europe via Suez','Since 1869',[.35,1,.7],[[121.8,31],[118,24],[112,12],[105,2.5],[100.3,3.2],[95,6],[80.5,5.5],[60,13],[51,12.3],[43.4,12.6],[38,20],[33.5,27.8],[32.5,30],[32.3,31.4],[20,34.5],[11,37.5],[-5.6,35.95],[-9.6,38.5],[-9.5,43.5],[-5.5,48.3],[1.3,50.5],[4,51.95]],
      'Today most goods travel in standard steel containers on huge ships. The Suez Canal, opened in 1869, saves ships the long voyage around Africa; roughly 12% of world trade passes through it. Shanghai, Singapore and Rotterdam are among the busiest container ports.','Electronics, clothing, machinery and car parts in containers; oil and gas in tankers.'],
    ['Asia to America via Panama','Since 1914',[.45,.75,1],[[121.8,31],[140,34],[160,38],[180,39],[-160,37],[-135,30],[-112,18],[-90,10.5],[-79.6,8.9],[-79.9,9.4],[-77,14],[-74,20],[-72.5,30],[-74,40.5]],
      'The Panama Canal, opened in 1914, cuts through the Isthmus of Panama with locks that lift ships about 26 metres. It saves ships the voyage around South America; roughly 5% of world seaborne trade uses it.','Containers from Asia to the eastern United States; grain and energy the other way.']
  ];
  // Supply and demand scenarios for a market (coffee): [name, demand shift, supply shift, explanation]
  const SCENARIOS=[
    ['Frost destroys coffee crops',0,-2.2,'Supply falls: at every price, growers have less to sell. The supply curve shifts left, so the price rises and fewer kilograms are bought.'],
    ['A study says coffee is healthy',2.2,0,'Demand rises: at every price, people want more. The demand curve shifts right, so both the price and the quantity sold go up.'],
    ['New farms start producing',0,2.2,'Supply rises: the supply curve shifts right, so the price falls and more coffee is bought.'],
    ['A recession cuts incomes',-2.2,0,'For most goods, lower incomes mean lower demand. The demand curve shifts left, so the price and the quantity both fall.']
  ];

  function mount(api){
    const {box,action}=api,kit=globalThis.lullStationGL,renderer=kit.make(),flatView=kit.flatView(),D=globalThis.lullEconomicsData;
    const state={view:'wealth',year:D.years.length-1,lon:20,lat:20,zoom:1,idle:0,pick:'CHN',route:'Silk Roads',dS:0,sS:0,scenario:null};
    const T=globalThis.lullEconomicsThinkers,tunnel=globalThis.lullThinkerTunnel(T,{api,kit,renderer,noun:'economist',
      intro:'Economic ideas as a tunnel through time. Each coloured lane running along it is a school of thought, each point an economist, and the lines show who learned from whom. Drag sideways to travel through time, drag up or down to roll the tunnel, and tap a point to read about that person.',
      credit:'Economists, schools and key works follow the reference notes <i>Economics, Money and Finance</i> supplied for LULL, checked against the Nobel Prize records and Encyclopaedia Britannica. Summaries are written for LULL.'});
    let canvas=null,hits=[],size=[1,1],infoBox=null,range=null,yearOut=null,sdBox=null;
    const repaint=()=>api.repaint();
    const countries=D.countries.map(([iso,name,rings,gdp,pop])=>({iso,name,gdp,pop,rings:rings.map(flat=>{const pts=[];for(let k=0;k<flat.length;k+=2)pts.push(unit(flat[k]/10,flat[k+1]/10));return pts;}),
      center:(()=>{let best=rings[0];for(const r of rings)if(r.length>best.length)best=r;let x=0,y=0;for(let k=0;k<best.length;k+=2){x+=best[k];y+=best[k+1];}return [x/best.length*2/10,y/best.length*2/10];})()}));
    const routes=ROUTES.map(r=>{const pts=[];for(let i=0;i+1<r[3].length;i++){const a=unit(...r[3][i]),b=unit(...r[3][i+1]),ang=Math.acos(clamp(a[0]*b[0]+a[1]*b[1]+a[2]*b[2],-1,1)),n=Math.max(2,Math.ceil(ang/RAD/2));
      for(let k=0;k<n;k++){const t=k/n,s=Math.sin(ang)||1,wa=Math.sin((1-t)*ang)/s,wb=Math.sin(t*ang)/s;pts.push([a[0]*wa+b[0]*wb,a[1]*wa+b[1]*wb,a[2]*wa+b[2]*wb]);}}
      pts.push(unit(...r[3].at(-1)));return {name:r[0],color:r[2],pts};});
    // Colour scale for GDP per person on a log scale from $500 to $100,000.
    const STOPS=[[.16,.10,.36],[.23,.32,.55],[.13,.55,.55],[.35,.74,.40],[.98,.85,.30]];
    const shade=v=>{const t=clamp((Math.log10(v)-Math.log10(500))/(5-Math.log10(500)),0,1)*(STOPS.length-1),i=Math.min(STOPS.length-2,Math.floor(t)),f=t-i;return STOPS[i].map((c,k)=>c+(STOPS[i+1][k]-c)*f);};
    const css=c=>'rgb('+c.map(v=>Math.round(v*255)).join(',')+')';
    function rail(){
      const c=api.controls;c.replaceChildren();
      for(const [key,label] of [['wealth','Wealth around the world'],['trade','Trade routes'],['market','Supply and demand'],['thinkers','Economists and schools']]){
        const b=action(label,()=>{if(state.view!==key)api.fade(()=>{state.view=key;build();});});b.dataset.economics=key;b.setAttribute('aria-pressed',String(state.view===key));c.append(b);
      }
    }
    function credit(html){const p=box('p','physics-note');p.innerHTML=html;return p;}
    function build(){
      rail();
      api.dossier('Economics',{wealth:'Income per person, 1820 to 2022',trade:'Trade routes',market:'Supply and demand',thinkers:'Economists through time'}[state.view],'<div class="physics-record astro-record"></div>');
      const panel=api.dossierEl.querySelector('.astro-record');
      ({wealth:panelWealth,trade:panelTrade,market:panelMarket,thinkers:tunnel.panel})[state.view](panel);
      const hint={wealth:'Income per person in '+D.years[state.year]+' · drag to turn, tap a country',trade:'Trade routes · drag to turn, tap a route',market:'A market for coffee · drag the sliders',thinkers:'Drag sideways to travel through time · tap an economist'}[state.view];
      api.label(hint);
      const draw={wealth:drawWealth,trade:drawTrade,market:drawMarket,thinkers:(w,h)=>tunnel.draw(w,h)}[state.view];
      const FLAT=state.view==='market';if(state.view!==flatView.for){Object.assign(flatView,kit.flatView(),{for:state.view});}
      canvas=api.projection('station-view economics',hint,(g,w,h,t)=>{
        size=[w,h];if(FLAT){g.save();g.translate(-w/2,-h/2);kit.flatPaint(g,w,h,t,renderer,flatView,(W,H,tt)=>draw(W,H,tt));g.restore();return;}
        size=[w,h];renderer.begin(w,h,Math.min(2,devicePixelRatio||1));
        g.save();g.translate(-w/2,-h/2);const overlay=draw(w,h,t);renderer.end();if(state.view==='thinkers')tunnel.backdrop(g,w,h);g.drawImage(renderer.canvas,0,0,w,h);overlay?.(g);g.restore();
      });
      canvas.tabIndex=0;
      const globe=state.view!=='market'&&state.view!=='thinkers';
      const tapAt=(x,y)=>{let best=null,bd=Infinity;for(const hit of hits){const d=hit.poly?(hit.poly.some(p=>kit.inside(p,x,y))?-hit.rank:Infinity):Math.hypot(hit.x-x,hit.y-y)-hit.r;if(d<bd){bd=d;best=hit;}}if(best&&bd<10)best.pick();};
      if(FLAT){kit.flatGestures(canvas,flatView,{repaint,tap:tapAt,turn:null});return;}
      if(state.view==='thinkers'){kit.gestures(canvas,{repaint,turn:(dx,dy)=>tunnel.turn(dx,dy),zoom:f=>tunnel.zoom(f),tap:(x,y)=>tunnel.tap(x,y)});return;}
      kit.gestures(canvas,{repaint,
        turn:globe?(dx,dy)=>{const k=60/(Math.min(...size)*.42*state.zoom);state.lon-=dx*k;state.lat=clamp(state.lat+dy*k,-80,80);state.idle=performance.now();}:null,
        zoom:globe?f=>{state.zoom=clamp(state.zoom*f,.7,5);state.idle=performance.now();}:null,
        tap:tapAt});
    }
    function globe(w,h){
      if(performance.now()-state.idle>6000&&!matchMedia('(prefers-reduced-motion: reduce)').matches)state.lon=(state.lon+.03+540)%360-180;
      const R=Math.min(w*.42,h*.45)*state.zoom,cx=w/2,cy=h*.47,l0=state.lon*RAD,p0=state.lat*RAD;
      const c0=Math.cos(p0),s0=Math.sin(p0),cl=Math.cos(l0),sl=Math.sin(l0),f=[c0*cl,c0*sl,s0],e=[-sl,cl,0],n=[-s0*cl,-s0*sl,c0];
      const project=(v,rim)=>{const z=v[0]*f[0]+v[1]*f[1]+v[2]*f[2];let x=v[0]*e[0]+v[1]*e[1]+v[2]*e[2],y=v[0]*n[0]+v[1]*n[1]+v[2]*n[2];if(rim&&z<0){const k=1/(Math.hypot(x,y)||1);x*=k;y*=k;}return [cx+R*x,cy-R*y,z];};
      renderer.spheres([{x:cx,y:cy,r:R,kind:'globe',color:[.05,.13,.19],glow:1.06,alpha:.97}]);
      const strokes=[];
      for(let la=-60;la<=60;la+=30){const pts=[];for(let lo=-180;lo<=180;lo+=5){const p=project(unit(lo,la));pts.push(p[2]>0?[p[0],p[1]]:null);}strokes.push({points:pts,color:[.5,.8,.75,.10],width:1});}
      for(let lo=-180;lo<180;lo+=30){const pts=[];for(let la=-90;la<=90;la+=5){const p=project(unit(lo,la));pts.push(p[2]>0?[p[0],p[1]]:null);}strokes.push({points:pts,color:[.5,.8,.75,.10],width:1});}
      renderer.strokes(strokes);
      return {R,cx,cy,project};
    }
    function countryShapes(project){
      const out=[];
      for(const c of countries){const rings=[];for(const ring of c.rings){let vis=false;const pts=ring.map(v=>{const q=project(v,true);if(q[2]>0)vis=true;return [q[0],q[1]];});if(vis)rings.push(pts);}if(rings.length)out.push({c,rings});}
      return out;
    }

    // ---- Wealth ----
    function panelWealth(panel){
      panel.append(box('p','physics-guide','Gross domestic product (GDP) per person: the value of everything a country produces in a year, divided by its population. Values are adjusted for inflation and for differences in prices between countries, so they compare what people could actually buy.'));
      const label=box('label','physics-range');range=box('input','');range.type='range';range.min=0;range.max=D.years.length-1;range.step=1;range.value=state.year;yearOut=box('output','',String(D.years[state.year]));
      range.oninput=()=>setYear(Number(range.value));label.append(box('span','','Year'),range,yearOut);panel.append(label);
      const pick=box('select','');pick.setAttribute('aria-label','Choose a country');
      for(const c of [...countries].filter(c=>c.gdp.some(Boolean)).sort((a,b)=>a.name.localeCompare(b.name)))pick.append(new Option(c.name,c.iso));
      pick.value=state.pick;pick.onchange=()=>{state.pick=pick.value;const c=countries.find(x=>x.iso===pick.value);if(c){state.lon=c.center[0];state.lat=clamp(c.center[1],-60,60);state.idle=performance.now();}showCountry();repaint();};
      const l2=box('label','physics-range');l2.append(box('span','','Country'),pick);panel.append(l2);
      infoBox=box('div','astro-info');panel.append(infoBox);
      panel.append(box('p','physics-note','In 1820 average income across the world was about $1,080 a year in today’s prices; by 2022 it was about $16,200, some fifteen times higher. Growth came first to Western Europe and North America (the “Great Divergence”). Since 1950 many Asian economies have caught up fast: South Korea’s income per person rose almost forty-fold from 1950 to 2022. Grey countries have no estimate for that year.'));
      panel.append(credit('Data: Maddison Project Database 2023 (Bolt and van Zanden) via <a href="https://github.com/owid/co2-data" target="_blank" rel="noopener">Our World in Data</a> (CC BY 4.0), in 2011 international dollars. Borders: Natural Earth (today’s countries are shown for every year).'));
      showCountry();
    }
    function setYear(i){
      state.year=i;if(range)range.value=i;if(yearOut)yearOut.textContent=D.years[i];
      api.label('Income per person in '+D.years[i]+' · drag to turn, tap a country');
      const y=D.years[i];if(y<1950||y%10===0)api.note('year:'+y,'Incomes in '+y);
      showCountry();repaint();
    }
    function showCountry(){
      if(!infoBox)return;const c=countries.find(x=>x.iso===state.pick),i=state.year,y=D.years[i];
      const pick=api.dossierEl.querySelector('.astro-record select');if(pick&&c)pick.value=c.iso;
      if(!c){infoBox.replaceChildren(box('p','physics-guide','Tap a country.'));return;}
      infoBox.replaceChildren(box('h3','astro-name',c.name));
      const v=c.gdp[i],first=c.gdp.findIndex(Boolean),facts={'Year':String(y),'GDP per person':v?money(v):'No estimate for this year'};
      if(c.pop[i])facts['Population']=people(c.pop[i]);
      if(v&&first>=0&&first<i)facts['Change since '+D.years[first]]='×'+(v/c.gdp[first]).toFixed(1);
      infoBox.insertAdjacentHTML('beforeend',api.facts(facts));
    }
    function drawWealth(w,h){
      const {R,cx,cy,project}=globe(w,h);hits=[];
      const shapes=countryShapes(project),i=state.year;
      shapes.forEach(({c,rings})=>hits.push({poly:rings,rank:-c.rings.reduce((a,r)=>a+r.length,0),pick:()=>{state.pick=c.iso;showCountry();repaint();}}));
      const labels=[];const sel=shapes.find(s=>s.c.iso===state.pick);if(sel){const q=project(unit(...sel.c.center));if(q[2]>0)labels.push([sel.c.name+' · '+(sel.c.gdp[i]?money(sel.c.gdp[i]):'no data'),q[0],q[1],true]);}
      return g=>{
        g.save();g.beginPath();g.arc(cx,cy,R,0,Math.PI*2);g.clip();
        for(const {c,rings} of shapes){
          const v=c.gdp[i],on=c.iso===state.pick;g.beginPath();for(const ring of rings){ring.forEach((q,k)=>k?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();}
          g.fillStyle=v?css(shade(v)):'rgba(120,128,124,.45)';g.globalAlpha=.92;g.fill('evenodd');g.globalAlpha=1;
          g.strokeStyle=on?'#ffe6b8':'rgba(6,14,12,.7)';g.lineWidth=on?2.2:.6;g.stroke();
        }
        g.restore();
        // Year and legend.
        g.fillStyle='rgba(255,236,200,.95)';g.font='600 '+Math.round(Math.max(18,Math.min(30,w/30)))+'px Georgia, serif';g.textAlign='left';g.textBaseline='top';g.shadowColor='#000';g.shadowBlur=6;g.fillText(String(D.years[i]),18,14);g.shadowBlur=0;
        const lw=Math.min(260,w*.32),lx=w-lw-18,ly=h-46;g.fillStyle='rgba(4,14,12,.8)';g.fillRect(lx-10,ly-24,lw+20,52);
        for(let k=0;k<=lw;k++){g.fillStyle=css(shade(Math.pow(10,Math.log10(500)+(5-Math.log10(500))*k/lw)));g.fillRect(lx+k,ly,1.5,10);}
        g.font='600 10px ui-monospace, monospace';g.fillStyle='#e8f6ef';g.textAlign='center';
        for(const v of [1000,10000,100000]){const x=lx+(Math.log10(v)-Math.log10(500))/(5-Math.log10(500))*lw;g.fillText(money(v),Math.min(x,lx+lw-14),ly+14);}
        g.textAlign='left';g.fillText('GDP per person, a year',lx,ly-18);
        kit.labels(g,labels,'700 12px ui-monospace, SFMono-Regular, Menlo, monospace',{chip:true});
      };
    }

    // ---- Trade routes ----
    function panelTrade(panel){
      panel.append(box('p','physics-guide','Trade lets places specialise in what they produce best and exchange the rest. These routes carried goods, people and ideas between continents. Pick a route or tap one on the globe.'));
      const row=box('div','physics-buttons');
      for(const r of ROUTES){const b=action(r[0],()=>{state.route=r[0];focusRoute();showRoute();repaint();});b.dataset.route=r[0];row.append(b);}
      panel.append(row);
      infoBox=box('div','astro-info');panel.append(infoBox);
      panel.append(credit('Routes are simplified. Sources: UNESCO Silk Roads Programme; Encyclopaedia Britannica; <a href="https://www.slavevoyages.org/" target="_blank" rel="noopener">Trans-Atlantic Slave Trade Database</a>; UNCTAD <i>Review of Maritime Transport</i>.'));
      focusRoute();showRoute();
    }
    function focusRoute(){const r=ROUTES.find(x=>x[0]===state.route),p=r[3][Math.floor(r[3].length/2)];state.lon=p[0];state.lat=clamp(p[1],-50,50);state.idle=performance.now();}
    function showRoute(){
      if(!infoBox)return;const r=ROUTES.find(x=>x[0]===state.route);
      api.dossierEl.querySelectorAll('[data-route]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.route===state.route)));
      infoBox.replaceChildren(box('h3','astro-name',r[0]));
      infoBox.insertAdjacentHTML('beforeend',api.facts({'When':r[1],'Goods':r[5]}));
      infoBox.append(box('p','physics-guide',r[4]));
      api.note('route:'+r[0],r[0]);
    }
    function drawTrade(w,h,t){
      const {R,cx,cy,project}=globe(w,h);hits=[];
      const land=countryShapes(project),lines=[],dots=[],labels=[];
      for(const r of routes){
        const on=r.name===state.route,pts=r.pts.map(v=>{const q=project(v);return q[2]>0?[q[0],q[1]]:null;});
        lines.push({pts,color:r.color,on});
        // Moving dots show the direction of travel.
        const n=r.pts.length,count=on?14:6;for(let k=0;k<count;k++){const idx=Math.floor((((t||0)*.05+k/count)%1)*(n-1)),q=project(r.pts[idx]);if(q[2]>0)dots.push([q[0],q[1],on?3.4:2.4,r.color]);}
        r.pts.forEach((v,k)=>{if(k%3)return;const q=project(v);if(q[2]>0)hits.push({x:q[0],y:q[1],r:6,pick:()=>{state.route=r.name;showRoute();repaint();}});});
        if(on){const mid=project(r.pts[Math.floor(n/2)]);if(mid[2]>0)labels.push([r.name,mid[0],mid[1]-16,true]);}
      }
      // Land and routes are drawn together in 2D so the routes sit on top of the land.
      return g=>{
        g.save();g.beginPath();g.arc(cx,cy,R,0,Math.PI*2);g.clip();
        g.fillStyle='rgba(170,190,150,.30)';g.strokeStyle='rgba(200,220,190,.35)';g.lineWidth=.6;
        for(const {rings} of land){g.beginPath();for(const ring of rings){ring.forEach((q,k)=>k?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();}g.fill('evenodd');g.stroke();}
        g.lineCap='round';g.lineJoin='round';
        for(const l of [...lines].sort((a,b)=>a.on-b.on)){
          g.strokeStyle='rgba(0,0,0,.55)';g.lineWidth=l.on?6:4;trace(g,l.pts);g.stroke();
          g.strokeStyle=css(l.color);g.globalAlpha=l.on?1:.55;g.lineWidth=l.on?3:1.8;trace(g,l.pts);g.stroke();g.globalAlpha=1;
        }
        for(const [x,y,r,c] of dots){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle='#fff8e8';g.fill();g.strokeStyle=css(c);g.lineWidth=1.5;g.stroke();}
        g.restore();
        kit.labels(g,labels,'700 12px ui-monospace, SFMono-Regular, Menlo, monospace',{chip:true});
      };
    }
    function trace(g,pts){g.beginPath();let pen=false;for(const p of pts){if(!p){pen=false;continue;}if(pen)g.lineTo(p[0],p[1]);else g.moveTo(p[0],p[1]);pen=true;}}

    // ---- Supply and demand ----
    function panelMarket(panel){
      panel.append(box('p','physics-guide','In a market, buyers want more of a good when it is cheap (the demand curve slopes down) and sellers offer more when the price is high (the supply curve slopes up). The price settles where the two cross: the equilibrium, where the amount people want to buy equals the amount offered.'));
      const row=box('div','physics-buttons');
      SCENARIOS.forEach(s=>{const b=action(s[0],()=>{state.dS=s[1];state.sS=s[2];state.scenario=s[0];sync();api.note('market:'+s[0],s[0]);});b.dataset.scenario=s[0];row.append(b);});
      panel.append(row);
      const mk=(text,key)=>{const label=box('label','physics-range'),r=box('input','');r.type='range';r.min=-3;r.max=3;r.step=.1;r.value=state[key];r.dataset.shift=key;
        r.oninput=()=>{state[key]=Number(r.value);state.scenario=null;sync();};label.append(box('span','',text),r);return label;};
      panel.append(mk('Shift demand','dS'),mk('Shift supply','sS'));
      const reset=action('Back to the start',()=>{state.dS=0;state.sS=0;state.scenario=null;sync();});const r2=box('div','physics-buttons');r2.append(reset);panel.append(r2);
      sdBox=box('div','astro-info');panel.append(sdBox);
      panel.append(box('p','physics-note','The numbers are illustrative. Real markets also respond to expectations, government rules and how quickly producers can change what they make.'));
      panel.append(credit('Supply, demand and equilibrium: <a href="https://openstax.org/details/books/principles-economics-3e" target="_blank" rel="noopener">OpenStax Principles of Economics 3e</a> (CC BY 4.0), chapter 3.'));
      sync();
    }
    // Demand: P = 8 − 0.7(Q − dS). Supply: P = 1 + 0.6(Q − sS). Positive shifts move either curve to the right.
    const demand=(q,d)=>8-.7*(q-d),supply=(q,s)=>1+.6*(q-s),eq=(d,s)=>{const q=(7+.7*d+.6*s)/1.3;return [q,demand(q,d)];};
    function sync(){
      if(!sdBox)return;
      api.dossierEl.querySelectorAll('[data-shift]').forEach(r=>{r.value=state[r.dataset.shift];});
      api.dossierEl.querySelectorAll('[data-scenario]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.scenario===state.scenario)));
      const [q0,p0]=eq(0,0),[q,p]=eq(state.dS,state.sS),arrow=(a,b)=>Math.abs(a-b)<.005?'unchanged':a<b?'up':'down';
      const s=SCENARIOS.find(x=>x[0]===state.scenario);
      sdBox.replaceChildren(box('h3','astro-name',s?s[0]:'Equilibrium'));
      sdBox.insertAdjacentHTML('beforeend',api.facts({'Price':'$'+p.toFixed(2)+' per kg ('+arrow(p0,p)+')','Quantity':q.toFixed(1)+' million kg a week ('+arrow(q0,q)+')'}));
      if(s)sdBox.append(box('p','physics-guide',s[3]));
      repaint();
    }
    function drawMarket(w,h){
      hits=[];const L=w*.16,Rr=w*.86,T=h*.17,B=h*.80,X=q=>L+q/10*(Rr-L),Y=p=>B-p/10*(B-T),strokes=[],labels=[],points=[];
      for(let k=0;k<=10;k+=2){strokes.push({points:[[X(k),T],[X(k),B]],color:[.6,.9,.8,.10],width:1},{points:[[L,Y(k)],[Rr,Y(k)]],color:[.6,.9,.8,.10],width:1});labels.push([String(k),X(k),B+14,false,true],['$'+k,L-18,Y(k),false,true]);}
      strokes.push({points:[[L,T],[L,B],[Rr,B]],color:[1,.95,.85,.7],width:1.4});
      labels.push(['Quantity (million kg a week)',(L+Rr)/2,B+34,false,true],['Price per kg',L-30,T-22,false,true,'left']);
      const line=(fn,v)=>{const pts=[];for(let q=0;q<=10;q+=.25){const p=fn(q,v);if(p>=0&&p<=10)pts.push([X(q),Y(p)]);}return pts;};
      const moved=state.dS||state.sS,[q0,p0]=eq(0,0),[q,p]=eq(state.dS,state.sS);
      if(moved){strokes.push({points:line(demand,0),color:[.45,.75,1,.35],width:1.6},{points:line(supply,0),color:[1,.6,.4,.35],width:1.6});points.push({x:X(q0),y:Y(p0),size:9,color:[1,1,1,.5]});}
      strokes.push({points:line(demand,state.dS),color:[.45,.75,1,1],width:3},{points:line(supply,state.sS),color:[1,.6,.4,1],width:3});
      strokes.push({points:[[L,Y(p)],[X(q),Y(p)],[X(q),B]],color:[1,.86,.5,.75],width:1.2});
      points.push({x:X(q),y:Y(p),size:16,color:[1,.86,.55,1]});
      const dEnd=line(demand,state.dS).at(-1),sEnd=line(supply,state.sS).at(-1);
      if(dEnd)labels.push(['Demand',dEnd[0]+8,dEnd[1]-12,false,false,'left']);if(sEnd)labels.push(['Supply',sEnd[0]+8,sEnd[1],false,false,'left']);
      labels.push(['$'+p.toFixed(2)+' · '+q.toFixed(1)+' million kg',X(q)+14,Y(p)-20,true,false,'left']);
      renderer.strokes(strokes);renderer.points(points);
      return g=>kit.labels(g,labels,'700 12px ui-monospace, SFMono-Regular, Menlo, monospace',{chip:true});
    }

    build();
    return {
      open(id){
        const [kind,...rest]=String(id).split(':'),key=rest.join(':');
        if(kind==='route'&&ROUTES.some(r=>r[0]===key)){state.view='trade';state.route=key;}
        else if(kind==='market'){state.view='market';const s=SCENARIOS.find(x=>x[0]===key);if(s){state.dS=s[1];state.sS=s[2];state.scenario=s[0];}}
        else if(kind==='thinker'){state.view='thinkers';build();tunnel.open(key);return;}
        else if(kind==='year'){state.view='wealth';const i=D.years.indexOf(Number(key));if(i>=0)state.year=i;}
        build();
      },
      get webgl(){return renderer.webgl;},
      dispose(){renderer.release();}
    };
  }
  // Trackable: snapshot years (1820, 1870, 1913 and each decade 1950 to 2020), trade routes, market scenarios, economists.
  return {mount,total:3+8+ROUTES.length+SCENARIOS.length+(globalThis.lullEconomicsThinkers?.thinkers.length||0),_test:{ROUTES,SCENARIOS}};
})();
