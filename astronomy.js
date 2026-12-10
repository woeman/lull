// Astronomy station: a solar system orrery, a night sky star map and the phases
// of the Moon. Loaded with astronomy-data.js and station-gl.js the first time
// the station opens (see lazyStations in research-deck.js).
//
// Sources
//  Planet orbits: E. M. Standish, Keplerian Elements for Approximate Positions of
//    the Major Planets, Table 1 (valid 1800-2050), NASA JPL Solar System Dynamics.
//  Planet facts: NASA NSSDCA Planetary Fact Sheet (D. R. Williams).
//  Pole directions: IAU WGCCRE report on cartographic coordinates (2015).
//  Moon and Sun positions: low-precision series after J. Meeus, Astronomical Algorithms (2nd ed.), ch. 25 and 47.
//  Stars and constellation lines: see astronomy-data.js.
(globalThis.lullStations??={}).astronomy=(()=>{
  const RAD=Math.PI/180,TURN=Math.PI*2,OBLIQUITY=23.43928*RAD,J2000=Date.UTC(2000,0,1,12),DAY=86400000;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const wrap=d=>((d%360)+540)%360-180;
  const fmt=new Intl.NumberFormat('en');

  // a (au), e, I, L, long. perihelion, long. node (deg) and rates per century.
  const ELEMENTS={
    Mercury:[0.38709927,0.20563593,7.00497902,252.25032350,77.45779628,48.33076593,0.00000037,0.00001906,-0.00594749,149472.67411175,0.16047689,-0.12534081],
    Venus:[0.72333566,0.00677672,3.39467605,181.97909950,131.60246718,76.67984255,0.00000390,-0.00004107,-0.00078890,58517.81538729,0.00268329,-0.27769418],
    Earth:[1.00000261,0.01671123,-0.00001531,100.46457166,102.93768193,0,0.00000562,-0.00004392,-0.01294668,35999.37244981,0.32327364,0],
    Mars:[1.52371034,0.09339410,1.84969142,-4.55343205,-23.94362959,49.55953891,0.00001847,0.00007882,-0.00813131,19140.30268499,0.44441088,-0.29257343],
    Jupiter:[5.20288700,0.04838624,1.30439695,34.39644051,14.72847983,100.47390909,-0.00011607,-0.00013253,-0.00183714,3034.74612775,0.21252668,0.20469106],
    Saturn:[9.53667594,0.05386179,2.48599187,49.95424423,92.59887831,113.66242448,-0.00125060,-0.00050991,0.00193609,1222.49362201,-0.41897216,-0.28867794],
    Uranus:[19.18916464,0.04725744,0.77263783,313.23810451,170.95427630,74.01692503,-0.00196176,-0.00004397,-0.00242939,428.48202785,0.40805281,0.04240589],
    Neptune:[30.06992276,0.00859048,1.77004347,-55.12002969,44.96476227,131.78422574,0.00026291,0.00005105,0.00035372,218.45945325,-0.32241464,-0.00508664]
  };
  // NASA Planetary Fact Sheet (metric). Day = length of the solar day in hours.
  const PLANETS={
    Mercury:{kind:'rock',color:[.62,.58,.54],pole:[281.01,61.41],diameter:4879,mass:'0.330',gravity:3.7,day:4222.6,year:88.0,temp:167,moons:[],
      text:'The smallest planet and the closest to the Sun. With almost no atmosphere to hold heat, its surface swings from about 430 °C in the day to −180 °C at night.'},
    Venus:{kind:'rock',color:[.93,.80,.56],pole:[272.76,67.16],diameter:12104,mass:'4.87',gravity:8.9,day:2802.0,year:224.7,temp:464,moons:[],
      text:'Almost the size of Earth, but wrapped in a thick carbon dioxide atmosphere under clouds of sulfuric acid. Its greenhouse effect makes it the hottest planet. It rotates backwards, and so slowly that one turn takes longer than its 225-day orbit.'},
    Earth:{kind:'earth',color:[.3,.5,.8],pole:[0,90],diameter:12756,mass:'5.97',gravity:9.8,day:24.0,year:365.2,temp:15,moons:['the Moon'],
      text:'The only world known to support life. Liquid water covers about 71% of its surface, and the 23.4° tilt of its axis gives the seasons.'},
    Mars:{kind:'rock',color:[.78,.42,.27],pole:[317.68,52.89],diameter:6792,mass:'0.642',gravity:3.7,day:24.7,year:687.0,temp:-65,moons:['Phobos','Deimos'],
      text:'A cold desert world. Iron oxide dust gives it its red colour. It has the largest volcano in the solar system, Olympus Mons, and the canyon system Valles Marineris.'},
    Jupiter:{kind:'bands',color:[.82,.70,.56],pole:[268.06,64.50],diameter:142984,mass:'1,898',gravity:23.1,day:9.9,year:4331,temp:-110,moons:['Io','Europa','Ganymede','Callisto'],detail:.4,
      text:'The largest planet, more than twice as massive as all the other planets combined. The Great Red Spot is a storm wider than Earth. Its moon Ganymede is the largest moon in the solar system.'},
    Saturn:{kind:'bands',color:[.88,.80,.6],pole:[40.59,83.54],diameter:120536,mass:'568',gravity:9.0,day:10.7,year:10747,temp:-140,moons:['Titan','Enceladus','Rhea','Iapetus','Dione','Tethys','Mimas'],detail:.1,
      text:'A gas giant whose average density is lower than water. Its bright rings are mostly water ice, in pieces from dust grains to boulders. Titan, its largest moon, has a thick nitrogen atmosphere.'},
    Uranus:{kind:'ice',color:[.62,.85,.88],pole:[257.31,-15.18],diameter:51118,mass:'86.8',gravity:8.7,day:17.2,year:30589,temp:-195,moons:['Miranda','Ariel','Umbriel','Titania','Oberon'],
      text:'An ice giant tipped on its side: its axis is tilted about 98°, so each pole has decades of continuous sunlight and then decades of darkness. Methane in the atmosphere gives its blue-green colour.'},
    Neptune:{kind:'ice',color:[.36,.52,.92],pole:[299.36,43.46],diameter:49528,mass:'102',gravity:11.0,day:16.1,year:59800,temp:-200,moons:['Triton','Proteus','Nereid'],
      text:'The farthest planet, an ice giant with the fastest winds measured in the solar system, over 2,000 km/h. It was found in 1846 by calculation, from the pull it had on the orbit of Uranus. Its largest moon, Triton, orbits backwards.'}
  };
  const SUN={text:'A middle-aged star about 4.6 billion years old, holding 99.8% of the mass in the solar system. In its core, at about 15 million °C, nuclear fusion turns hydrogen into helium and releases the energy that reaches us as sunlight.'};
  const MOON_TEXT='Earth’s only natural satellite. It is tidally locked, so the same face always points toward Earth. Its dark patches, the maria, are ancient lava plains.';
  const PHASES=[['New Moon','The Moon is between Earth and the Sun, so its lit side faces away from us.'],
    ['Waxing crescent','A thin sliver of the sunlit side comes into view after sunset.'],
    ['First quarter','The Moon has travelled a quarter of its orbit. Half of the disc we see is lit.'],
    ['Waxing gibbous','More than half of the disc is lit, and the lit part is growing.'],
    ['Full Moon','Earth is between the Sun and the Moon, so we see the whole sunlit side. It rises at sunset.'],
    ['Waning gibbous','The lit part is shrinking. The Moon now rises after sunset.'],
    ['Last quarter','Three quarters of the way round. The other half of the disc is lit, and it is visible in the morning.'],
    ['Waning crescent','A thin crescent in the dawn sky before the next New Moon.']];
  const SYNODIC=29.530589;

  // ---- Positions -------------------------------------------------------------
  function daysSinceJ2000(ms){return (ms-J2000)/DAY;}
  function elementsAt(name,d){
    const E=ELEMENTS[name],T=d/36525;return E.slice(0,6).map((v,i)=>v+E[i+6]*T);
  }
  function orbitPoint(el,E){
    const [a,e,I,,peri,node]=el,w=(peri-node)*RAD,O=node*RAD,i=I*RAD;
    const xp=a*(Math.cos(E)-e),yp=a*Math.sqrt(1-e*e)*Math.sin(E);
    const cw=Math.cos(w),sw=Math.sin(w),cO=Math.cos(O),sO=Math.sin(O),ci=Math.cos(i),si=Math.sin(i);
    return [(cw*cO-sw*sO*ci)*xp+(-sw*cO-cw*sO*ci)*yp,(cw*sO+sw*cO*ci)*xp+(-sw*sO+cw*cO*ci)*yp,sw*si*xp+cw*si*yp];
  }
  function heliocentric(name,d){
    const el=elementsAt(name,d),e=el[1],M=wrap(el[3]-el[4])*RAD;
    let E=M+e*Math.sin(M);
    for(let k=0;k<8;k++)E-=(E-e*Math.sin(E)-M)/(1-e*Math.cos(E));
    return orbitPoint(el,E);
  }
  function eclipticToEquatorial([x,y,z]){return [x,y*Math.cos(OBLIQUITY)-z*Math.sin(OBLIQUITY),y*Math.sin(OBLIQUITY)+z*Math.cos(OBLIQUITY)];}
  function equatorialToEcliptic([x,y,z]){return [x,y*Math.cos(OBLIQUITY)+z*Math.sin(OBLIQUITY),-y*Math.sin(OBLIQUITY)+z*Math.cos(OBLIQUITY)];}
  function unitRaDec(ra,dec){ra*=RAD;dec*=RAD;return [Math.cos(dec)*Math.cos(ra),Math.cos(dec)*Math.sin(ra),Math.sin(dec)];}
  function raDec([x,y,z]){const r=Math.hypot(x,y,z);return [(Math.atan2(y,x)/RAD+360)%360,Math.asin(z/r)/RAD];}
  // Geocentric ecliptic longitude and latitude of the Moon, and longitude of the Sun (degrees).
  function moonSun(d){
    const T=d/36525,s=x=>Math.sin(x*RAD);
    const L=218.3164477+481267.88123421*T,D=297.8501921+445267.1114034*T,M=357.5291092+35999.0502909*T,Mp=134.9633964+477198.8675055*T,F=93.2720950+483202.0175233*T;
    const lon=L+6.288774*s(Mp)+1.274027*s(2*D-Mp)+0.658314*s(2*D)+0.213618*s(2*Mp)-0.185116*s(M)-0.114332*s(2*F)+0.058793*s(2*D-2*Mp)+0.057066*s(2*D-M-Mp)+0.053322*s(2*D+Mp)+0.045758*s(2*D-M)-0.040923*s(M-Mp)-0.034720*s(D)-0.030383*s(M+Mp);
    const lat=5.128122*s(F)+0.280602*s(Mp+F)+0.277693*s(Mp-F)+0.173237*s(2*D-F)+0.055413*s(2*D-Mp+F)+0.046271*s(2*D-Mp-F);
    const L0=280.46646+36000.76983*T,C=(1.914602-0.004817*T)*s(M)+0.019993*s(2*M)+0.000289*s(3*M);
    return {moon:((lon%360)+360)%360,moonLat:lat,sun:(((L0+C)%360)+360)%360};
  }
  function elongation(d){const m=moonSun(d);return ((m.moon-m.sun)%360+360)%360;}
  function nextPhase(d,target){
    // Step forward until the elongation passes the target, then refine.
    let a=d,ea=(elongation(a)-target+360)%360;
    for(let i=0;i<31*4;i++){const b=a+.25,eb=(elongation(b)-target+360)%360;if(eb<ea&&ea>300){let lo=a,hi=b;for(let k=0;k<20;k++){const mid=(lo+hi)/2;((elongation(mid)-target+360)%360)>180?lo=mid:hi=mid;}return hi;}a=b;ea=eb;}
    return null;
  }
  // New, first quarter, full and last quarter are named within about a day (12°) of the exact moment.
function phaseIndex(psi){const q=Math.round(psi/90)%4;if(Math.abs(psi-Math.round(psi/90)*90)<=12)return q*2;return Math.floor(psi/90)*2+1;}
  const dateText=ms=>new Date(ms).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'});

  // ---- Star catalogue ----------------------------------------------------------
  let catalogue=null;
  function stars(){
    if(catalogue)return catalogue;
    const D=globalThis.lullAstronomyData,list=[];
    for(let i=0;i<D.stars.length;i+=5){
      const [ra,dec,mag,bv,hip]=D.stars.slice(i,i+5);
      list.push({ra,dec,mag,bv,hip,v:unitRaDec(ra,dec),color:bvColor(bv),name:D.names[hip]});
    }
    const cons=Object.entries(D.cons).map(([id,[name,gen,en,ra,dec,rank]])=>({id,name,gen,en,ra,dec,rank,v:unitRaDec(ra,dec),
      lines:(D.lines[id]||[]).map(seg=>seg.map(([r,d])=>unitRaDec(r,d)))})).sort((a,b)=>a.name.localeCompare(b.name));
    const brightest=new Map();
    for(const s of list){const c=s.name?.[2];if(c&&!brightest.has(c))brightest.set(c,s);}
    return catalogue={list,cons,byId:new Map(cons.map(c=>[c.id,c])),brightest,bright:D.bright};
  }
  // Approximate surface temperature from B−V colour (Ballesteros 2012) and a display colour.
  function bvTemperature(bv){return 4600*(1/(.92*bv+1.7)+1/(.92*bv+.62));}
  function bvColor(bv){
    const t=bvTemperature(clamp(bv,-.4,2));
    const k=t/100;let r,g,b;
    r=k<=66?1:clamp(329.7*Math.pow(k-60,-.1332)/255,0,1);
    g=k<=66?clamp((99.47*Math.log(k)-161.12)/255,0,1):clamp(288.12*Math.pow(k-60,-.0755)/255,0,1);
    b=k>=66?1:k<=19?0:clamp((138.5*Math.log(k-10)-305.04)/255,0,1);
    return [r*.85+.15,g*.85+.15,b*.85+.15];
  }
  function starTitle(s){
    const n=s.name,c=n&&catalogue.byId.get(n[2]);
    if(n?.[0])return n[0];
    if(n?.[1]&&c)return n[1]+' '+c.gen;
    return 'HIP '+s.hip;
  }

  // ---- Station -----------------------------------------------------------------
  function mount(api){
    const {box,action}=api;
    const renderer=globalThis.lullStationGL.make();
    const state={view:'system',selected:'Sun',speed:7,days:daysSinceJ2000(Date.now()),scale:'compressed',
      az:-.5,el:.52,zoom:1,sky:{yaw:84*RAD,pitch:2*RAD,fov:95*RAD},lines:true,names:true,grid:true,star:null,con:'Ori',
      moonOffset:0,south:false};
    let lastT=null,hits=[],disposed=false,canvas=null,size=[1,1];

    function note(id,label){api.note(id,label);}
    function setView(view){
      if(state.view===view&&canvas)return;
      api.fade(()=>{state.view=view;build();});
    }
    function rail(){
      const c=api.controls;c.replaceChildren();
      for(const [key,label] of [['system','Solar system'],['sky','Night sky'],['moon','Moon phases']]){
        const b=action(label,()=>{setView(key);});b.dataset.astro=key;b.setAttribute('aria-pressed',String(state.view===key));c.append(b);
      }
    }
    function build(){
      rail();
      if(state.view==='system')buildSystem();else if(state.view==='sky')buildSky();else buildMoon();
      project();
    }

    // Shared projection: GL draws into renderer.canvas, which is copied into the hologram canvas, then labels.
    function project(){
      const labels={system:'Solar system orrery. Drag to turn, pinch or scroll to zoom, tap a planet.',sky:'Star map of the night sky. Drag to look around, pinch or scroll to zoom, tap a star.',moon:'The Moon as seen from Earth, lit by the Sun.'}[state.view];
      api.label({system:'Solar system · drag to turn',sky:'Night sky · drag to look around',moon:'Moon phases · '+(state.south?'southern':'northern')+' hemisphere view'}[state.view]);
      canvas=api.projection('station-view astronomy',labels,(g,w,h,t)=>{
        size=[w,h];
        const now=performance.now();
        if(lastT!==null&&state.view==='system'){const dt=clamp((now-lastT)/1000,0,.25);if(state.speed)state.days+=dt*state.speed;}
        lastT=now;
        const ratio=Math.min(2,devicePixelRatio||1);
        renderer.begin(w,h,ratio);
        g.save();g.translate(-w/2,-h/2);
        const draw=state.view==='system'?drawSystem:state.view==='sky'?drawSky:drawMoon;
        const overlay=draw(w,h,t);
        renderer.end();
        const dark=state.view==='sky'||state.view==='system';
        g.canvas.parentElement?.classList.toggle('is-night',dark);
        g.canvas.parentElement?.classList.toggle('is-space',state.view==='system');
        if(dark){
          // Night falls over the whole room, deepest at the centre, so faint stars read as they would outdoors.
          g.save();g.setTransform(1,0,0,1,0,0);g.fillStyle='rgba(1,3,9,.80)';g.fillRect(0,0,g.canvas.width,g.canvas.height);g.restore();
          g.save();g.translate(w/2,h/2);g.scale(w/h,1);
          const glass=g.createRadialGradient(0,0,0,0,0,h*.5);
          glass.addColorStop(0,'rgba(0,2,7,.75)');glass.addColorStop(.7,'rgba(0,2,7,.5)');glass.addColorStop(1,'rgba(0,2,7,0)');
          g.fillStyle=glass;g.fillRect(-h*.5,-h*.5,h,h);g.restore();
        }
        g.drawImage(renderer.canvas,0,0,w,h);
        overlay?.(g);
        g.restore();
        if(state.view==='system')updateClock();
      });
      canvas.tabIndex=0;
      gestures(canvas);
    }
    const repaint=()=>api.repaint();

    // ---- Gestures ----
    function gestures(c){
      const pointers=new Map();let start=null,pinch=0,moved=false;
      c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);moved=false;start=[e.clientX,e.clientY];
        if(pointers.size===2){const [a,b]=[...pointers.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1]);}};
      c.onpointermove=e=>{
        if(!pointers.has(e.pointerId))return;
        const prev=pointers.get(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);
        if(pointers.size===2){const [a,b]=[...pointers.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoom(d/pinch);pinch=d;moved=true;repaint();return;}
        const dx=e.clientX-prev[0],dy=e.clientY-prev[1];
        if(Math.hypot(e.clientX-start[0],e.clientY-start[1])>5)moved=true;
        if(moved){turn(dx,dy);repaint();}
      };
      const end=e=>{
        if(!pointers.has(e.pointerId))return;pointers.delete(e.pointerId);pinch=0;
        if(!moved&&e.type==='pointerup'&&!pointers.size){const r=c.getBoundingClientRect();tap(e.clientX-r.left,e.clientY-r.top);}
      };
      c.onpointerup=c.onpointercancel=end;
      c.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0015));repaint();};
      c.onkeydown=e=>{
        const k={ArrowLeft:[-24,0],ArrowRight:[24,0],ArrowUp:[0,-24],ArrowDown:[0,24]}[e.key];
        if(k){turn(...k);repaint();e.preventDefault();}
        else if(e.key==='+'||e.key==='='){zoom(1.15);repaint();}
        else if(e.key==='-'){zoom(1/1.15);repaint();}
      };
    }
    function turn(dx,dy){
      if(state.view==='system'){state.az+=dx*.008;state.el=clamp(state.el+dy*.006,.02,Math.PI/2);}
      else if(state.view==='sky'){const k=state.sky.fov/Math.min(...size);state.sky.yaw+=dx*k;state.sky.pitch=clamp(state.sky.pitch+dy*k,-89.5*RAD,89.5*RAD);}
      else if(state.view==='moon'){state.moonOffset=clamp(state.moonOffset+dx*.05,-30,30);syncMoon();}
    }
    function zoom(f){
      if(state.view==='system')state.zoom=clamp(state.zoom*f,.6,14);
      else if(state.view==='sky')state.sky.fov=clamp(state.sky.fov/f,12*RAD,140*RAD);
    }
    function tap(x,y){
      let best=null,bd=Infinity;
      for(const h of hits){const d=Math.hypot(h.x-x,h.y-y)-h.r;if(d<bd){bd=d;best=h;}}
      if(best&&bd<16)best.pick();
    }

    // ---- Solar system ----
    let clock=null,scaleNote=null;
    function buildSystem(){
      api.dossier('Astronomy','Solar system','<div class="physics-record astro-record"></div>');
      const panel=api.dossierEl.querySelector('.astro-record');
      const pick=box('select','');pick.setAttribute('aria-label','Choose a body');
      for(const n of ['Sun',...Object.keys(PLANETS)])pick.append(new Option(n,n));
      pick.value=state.selected;pick.onchange=()=>selectBody(pick.value);
      const label=box('label','physics-range');label.append(box('span','','Focus'),pick);panel.append(label);
      const info=box('div','astro-info');panel.append(info);
      clock=box('p','physics-guide astro-clock');clock.setAttribute('aria-live','off');panel.append(clock);
      const speeds=box('div','physics-buttons');speeds.setAttribute('aria-label','Time speed');
      for(const [v,t] of [[0,'Pause'],[1,'1 day/s'],[7,'1 week/s'],[30.44,'1 month/s'],[365.25,'1 year/s']]){
        const b=action(t,()=>{state.speed=v;speeds.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));repaint();});
        b.setAttribute('aria-pressed',String(v===state.speed));speeds.append(b);
      }
      panel.append(speeds);
      const row=box('div','physics-buttons');
      row.append(action('Today',()=>{state.days=daysSinceJ2000(Date.now());repaint();}),
        action('True distances',()=>{state.scale=state.scale==='true'?'compressed':'true';row.children[1].setAttribute('aria-pressed',String(state.scale==='true'));scaleText();repaint();}));
      row.children[1].setAttribute('aria-pressed',String(state.scale==='true'));
      panel.append(row);
      scaleNote=box('p','physics-note');panel.append(scaleNote);scaleText();
      panel.append(labLink());
      panel.append(credit('Orbits: <a href="https://ssd.jpl.nasa.gov/planets/approx_pos.html" target="_blank" rel="noopener">NASA JPL approximate planet positions</a> (Standish). Facts: <a href="https://nssdc.gsfc.nasa.gov/planetary/factsheet/" target="_blank" rel="noopener">NASA Planetary Fact Sheet</a>.'));
      showBody(info);
      const today=Date.now(),ms=J2000+state.days*DAY;if(Math.abs(today-ms)>DAY*36500)state.days=daysSinceJ2000(today);
    }
    function scaleText(){if(scaleNote)scaleNote.textContent=state.scale==='true'?'Distances are to scale. Planet and Sun sizes are enlarged so they stay visible: at true size every planet would be far smaller than a pixel.':'Distances are compressed so the inner planets fit beside the outer ones: Neptune is really 78 times farther from the Sun than Mercury. Planet and Sun sizes are enlarged.';}
    function labLink(){const b=action('Launch moons in the Orbital lab ↗',()=>api.openLab('orbit'),'field-link');return b;}
    function credit(html){const p=box('p','physics-note');p.innerHTML=html;return p;}
    function selectBody(name){
      state.selected=name;const pick=api.dossierEl.querySelector('select');if(pick)pick.value=name;
      showBody(api.dossierEl.querySelector('.astro-info'));repaint();
    }
    function showBody(info){
      if(!info)return;
      const name=state.selected;
      info.replaceChildren(box('h3','astro-name',name));
      if(name==='Sun'){
        info.append(box('p','physics-guide',SUN.text));
        info.insertAdjacentHTML('beforeend',api.facts({'Diameter':'1,391,400 km','Mass':'1,988,500 × 10²⁴ kg','Surface temperature':'about 5,500 °C','Light to reach Earth':'about 8 min 20 s'}));
        note('sun','The Sun');return;
      }
      const p=PLANETS[name],a=ELEMENTS[name][0],au=149.6,light=a*149597870.7/299792.458;
      info.append(box('p','physics-guide',p.text));
      const hours=p.day,day=hours>48?fmt.format(Math.round(hours/24*10)/10)+' Earth days':hours+' hours';
      const year=p.year>1000?fmt.format(Math.round(p.year/365.25*10)/10)+' Earth years':fmt.format(p.year)+' days';
      info.insertAdjacentHTML('beforeend',api.facts({'Diameter':fmt.format(p.diameter)+' km','Mass':p.mass+' × 10²⁴ kg','Surface gravity':p.gravity+' m/s²',
        'Average distance from the Sun':fmt.format(Math.round(a*au*10)/10)+' million km ('+(Math.round(a*100)/100)+' au)','Sunlight takes':light>3600?Math.floor(light/3600)+' h '+Math.round(light%3600/60)+' min':Math.floor(light/60)+' min '+Math.round(light%60)+' s',
        'Length of day':day,'Length of year':year,'Mean temperature':p.temp+' °C','Major moons':p.moons.length?p.moons.join(', '):'none'}));
      const k=box('p','physics-note','Kepler’s third law: the square of the orbital period in years equals the cube of the distance in au. For '+name+', '+(Math.round(a*1000)/1000)+'³ = '+(Math.round(a**3*100)/100)+' and '+(Math.round(p.year/365.25*100)/100)+'² = '+(Math.round((p.year/365.25)**2*100)/100)+'.');
      info.append(k);note('planet:'+name,name);
    }
    function updateClock(){if(clock)clock.textContent=dateText(J2000+state.days*DAY)+(state.speed?' · time running':' · paused');}
    function poleVector(ra,dec){return equatorialToEcliptic(unitRaDec(ra,dec));}
    function drawSystem(w,h,t){
      const S=Math.min(w*.43,h*.78)*state.zoom,cx=w/2,cy=h*.47,az=state.az,el=state.el;
      const ca=Math.cos(az),sa=Math.sin(az),ce=Math.cos(el),se=Math.sin(el);
      const scale=r=>state.scale==='true'?r/30.1:Math.pow(r/30.1,.38);
      const view=([x,y,z])=>{const x1=x*ca-y*sa,y1=x*sa+y*ca;return [x1,y1*se+z*ce,-y1*ce+z*se];};
      const toScreen=p=>{const r=Math.hypot(...p)||1e-9,k=scale(r)/r,[vx,vy,vz]=view([p[0]*k,p[1]*k,p[2]*k]),persp=3.2/(3.2-vz*.9);return [cx+vx*S*persp,cy-vy*S*persp,vz,persp];};
      hits=[];
      const strokes=[],spheres=[],labels=[],rings=[];
      // Orbits
      for(const name of Object.keys(ELEMENTS)){
        const el=elementsAt(name,state.days),pts=[];
        for(let i=0;i<=180;i++){const p=toScreen(orbitPoint(el,i/180*TURN));pts.push([p[0],p[1]]);}
        const on=name===state.selected;
        strokes.push({points:pts,color:on?[1,.82,.52,.9]:[.55,.9,.8,.32],width:on?1.6:1});
      }
      const sun=toScreen([1e-6,0,0]);
      const sunR=Math.max(6,S*(state.scale==='true'?.018:.04));
      spheres.push({x:sun[0],y:sun[1],r:sunR,kind:'sun',glow:2.6,seed:1,spin:t*.02});
      hits.push({x:sun[0],y:sun[1],r:sunR,pick:()=>selectBody('Sun')});
      labels.push(['Sun',sun[0],sun[1]+sunR+12,state.selected==='Sun']);
      const bodies=Object.keys(PLANETS).map(name=>{
        const p=heliocentric(name,state.days),s=toScreen(p),info=PLANETS[name];
        const r=Math.max(2.6,Math.min(w,h)*.014*Math.sqrt(state.zoom)*Math.pow(info.diameter/4879,.36)*Math.min(1.6,s[3]));
        const L=view(p.map(v=>-v)),len=Math.hypot(...L);
        const pole=view(poleVector(...info.pole));
        return {name,s,r,info,light:[L[0]/len,L[1]/len,L[2]/len],pole};
      }).sort((a,b)=>a.s[2]-b.s[2]);
      for(const b of bodies){
        const tilt=Math.atan2(b.pole[0],b.pole[1]);
        spheres.push({x:b.s[0],y:b.s[1],r:b.r,kind:b.info.kind,color:b.info.color,light:b.light,spin:t*.15,tilt,seed:b.name.length,detail:b.info.detail||0,glow:b.name===state.selected?1.6:1});
        if(b.name==='Saturn'){
          // Rings: 1.24 to 2.27 Saturn radii, in the planet's equatorial plane.
          const n=poleVector(...b.info.pole),u0=[n[1],-n[0],0],ul=Math.hypot(...u0),u=u0.map(v=>v/ul),v=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]];
          const U=view(u),V=view(v);
          for(const [k,alpha] of [[1.24,.25],[1.5,.45],[1.75,.6],[1.95,.5],[2.05,.18],[2.15,.42],[2.27,.3]]){
            const pts=[];for(let i=0;i<=96;i++){const a=i/96*TURN,c=Math.cos(a),s=Math.sin(a),x=c*U[0]+s*V[0],y=c*U[1]+s*V[1],z=c*U[2]+s*V[2];
              const px=b.s[0]+x*b.r*k,py=b.s[1]-y*b.r*k,behind=z<0&&Math.hypot(x*k,y*k)<1;pts.push(behind?null:[px,py]);}
            rings.push({points:pts,color:[.95,.86,.66,alpha],width:Math.max(.8,b.r*.12)});
          }
        }
        hits.push({x:b.s[0],y:b.s[1],r:b.r+4,pick:()=>selectBody(b.name)});
        labels.push([b.name,b.s[0],b.s[1]+b.r+12,b.name===state.selected]);
      }
      renderer.strokes(strokes);
      renderer.spheres(spheres);
      // Rings are drawn after the planets so the near half crosses in front of Saturn.
      renderer.strokes(rings);
      return g=>drawLabels(g,labels);
    }
    function drawLabels(g,labels){
      g.font='600 11px ui-monospace, SFMono-Regular, Menlo, monospace';g.textAlign='center';g.textBaseline='middle';
      // Skip a label that would overlap one already placed; selected labels go first.
      const placed=[];labels.sort((a,b)=>(b[3]?1:0)-(a[3]?1:0));
      for(const [text,x,y,on,dim] of labels){
        const half=g.measureText(text).width/2+3;
        if(placed.some(([px,py,ph])=>Math.abs(px-x)<ph+half&&Math.abs(py-y)<13))continue;
        placed.push([x,y,half]);
        g.fillStyle=on?'#ffe0a8':dim?'rgba(190,230,214,.55)':'rgba(214,244,230,.85)';
        g.shadowColor='#000';g.shadowBlur=4;g.fillText(text,x,y);g.shadowBlur=0;
      }
    }

    // ---- Night sky ----
    function buildSky(){
      const cat=stars();
      api.dossier('Astronomy','Night sky','<div class="physics-record astro-record"></div>');
      const panel=api.dossierEl.querySelector('.astro-record');
      panel.append(box('p','physics-guide','Every star brighter than magnitude 6, about the faintest the eye can see from a dark site, with the 88 constellations. The Sun, Moon and planets are shown where they are today.'));
      const pick=box('select','');pick.setAttribute('aria-label','Constellation');
      for(const c of cat.cons)pick.append(new Option(c.name+' · '+c.en,c.id));
      pick.value=state.con;pick.onchange=()=>{selectConstellation(pick.value,true);};
      const label=box('label','physics-range');label.append(box('span','','Constellation'),pick);panel.append(label);
      const info=box('div','astro-info');panel.append(info);
      const row=box('div','physics-buttons');
      for(const [key,text] of [['lines','Figures'],['names','Names'],['grid','Equator and ecliptic']]){
        const b=action(text,()=>{state[key]=!state[key];b.setAttribute('aria-pressed',String(state[key]));repaint();});b.setAttribute('aria-pressed',String(state[key]));row.append(b);
      }
      panel.append(row);
      panel.append(box('p','physics-note','Magnitude measures brightness: smaller numbers are brighter, and each step of 1 is about 2.5 times dimmer. Star colours follow their measured B−V colour index: blue-white stars are hotter than orange and red ones.'));
      panel.append(credit('Stars to magnitude 6 from XHIP (Anderson and Francis 2012) and constellation figures after the IAU, via <a href="https://github.com/ofrohn/d3-celestial" target="_blank" rel="noopener">d3-celestial</a> © Olaf Frohn (BSD 3-Clause). Distances of the brightest stars are Hipparcos values.'));
      showSkyInfo();
    }
    function selectConstellation(id,slew){
      const c=catalogue.byId.get(id);if(!c)return;state.con=id;state.star=null;
      if(slew){state.sky.yaw=c.ra*RAD;state.sky.pitch=clamp(c.dec*RAD,-89*RAD,89*RAD);state.sky.fov=Math.min(state.sky.fov,70*RAD);}
      const pick=api.dossierEl.querySelector('select');if(pick)pick.value=id;
      showSkyInfo();repaint();note('con:'+id,c.name);
    }
    function selectStar(s){
      state.star=s;if(s.name?.[2]){state.con=s.name[2];const pick=api.dossierEl.querySelector('select');if(pick)pick.value=s.name[2];note('con:'+s.name[2],catalogue.byId.get(s.name[2])?.name||s.name[2]);}
      showSkyInfo();repaint();
    }
    function showSkyInfo(){
      const info=api.dossierEl.querySelector('.astro-info');if(!info)return;
      const c=catalogue.byId.get(state.con);info.replaceChildren();
      if(state.star){
        const s=state.star,b=catalogue.bright[s.hip];
        info.append(box('h3','astro-name',starTitle(s)));
        const facts={'Constellation':c?c.name:'—','Apparent magnitude':String(s.mag),'Surface temperature':'about '+fmt.format(Math.round(bvTemperature(s.bv)/100)*100)+' K (from colour)',
          'Right ascension':(()=>{const h=s.ra/15;return Math.floor(h)+'h '+String(Math.round(h%1*60)).padStart(2,'0')+'m';})(),'Declination':(s.dec>=0?'+':'−')+Math.abs(s.dec).toFixed(1)+'°'};
        if(b){facts['Distance']='about '+fmt.format(b[0])+' light-years';facts['Spectral type']=b[1];}
        if(s.name?.[0]&&s.name?.[1]&&c)facts['Designation']=s.name[1]+' '+c.gen;
        info.insertAdjacentHTML('beforeend',api.facts(facts));
        if(b)info.append(box('p','physics-note','The light you see left this star about '+fmt.format(b[0])+' years ago.'));
      }
      if(c&&!state.star){
        info.append(box('h3','astro-name',c.name));
        const bs=catalogue.brightest.get(c.id);
        info.insertAdjacentHTML('beforeend',api.facts({'Meaning':c.en,'Genitive':c.gen,'Brightest star':bs?starTitle(bs)+' (magnitude '+bs.mag+')':'—'}));
        info.append(box('p','physics-note','One of the 88 constellations the International Astronomical Union recognises. Each is an area of sky with fixed boundaries; the lines are a traditional figure joining its brighter stars.'));
      }
    }
    function drawSky(w,h,t){
      const cat=stars(),{yaw,pitch,fov}=state.sky;
      const f=[Math.cos(pitch)*Math.cos(yaw),Math.cos(pitch)*Math.sin(yaw),Math.sin(pitch)];
      let r=[f[1],-f[0],0];const rl=Math.hypot(...r)||1;r=r.map(v=>v/rl);
      const u=[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]];
      const S=Math.min(w,h)/2/(2*Math.tan(fov/4)),cx=w/2,cy=h/2;
      const project=v=>{const c=v[0]*f[0]+v[1]*f[1]+v[2]*f[2];if(c<-.25)return null;const k=2/(1+c);
        return [cx+k*(v[0]*r[0]+v[1]*r[1]+v[2]*r[2])*S,cy-k*(v[0]*u[0]+v[1]*u[1]+v[2]*u[2])*S,c];};
      const onScreen=p=>p&&p[0]>-40&&p[0]<w+40&&p[1]>-40&&p[1]<h+40;
      hits=[];const strokes=[],points=[],labels=[];
      const greatCircle=(a,b,steps)=>{const pts=[];const dot=clamp(a[0]*b[0]+a[1]*b[1]+a[2]*b[2],-1,1),om=Math.acos(dot),so=Math.sin(om)||1;
        for(let i=0;i<=steps;i++){const s=i/steps,ka=Math.sin((1-s)*om)/so,kb=Math.sin(s*om)/so;pts.push(project([a[0]*ka+b[0]*kb,a[1]*ka+b[1]*kb,a[2]*ka+b[2]*kb]));}return pts;};
      const circle=(axis,color,width)=>{let a=[axis[1],-axis[0],0];if(Math.hypot(...a)<1e-6)a=[1,0,0];const al=Math.hypot(...a);a=a.map(v=>v/al);
        const b=[axis[1]*a[2]-axis[2]*a[1],axis[2]*a[0]-axis[0]*a[2],axis[0]*a[1]-axis[1]*a[0]];const pts=[];
        for(let i=0;i<=180;i++){const t=i/180*TURN;pts.push(project([a[0]*Math.cos(t)+b[0]*Math.sin(t),a[1]*Math.cos(t)+b[1]*Math.sin(t),a[2]*Math.cos(t)+b[2]*Math.sin(t)]));}
        strokes.push({points:pts,color,width});};
      if(state.grid){
        circle([0,0,1],[.55,.85,.95,.38],1.1);
        circle(eclipticToEquatorial([0,0,1]),[1,.78,.45,.42],1.1);
      }
      if(state.lines){
        for(const c of cat.cons){
          const on=c.id===state.con;
          for(const seg of c.lines)for(let i=0;i+1<seg.length;i++)strokes.push({points:greatCircle(seg[i],seg[i+1],6),color:on?[1,.84,.55,.85]:[.55,.85,.78,.34],width:on?1.6:1});
        }
      }
      renderer.strokes(strokes);
      const zoomBoost=clamp(95*RAD/fov,1,4),limit=Math.min(6.1,4.2+zoomBoost*.9);
      for(const s of cat.list){
        if(s.mag>limit)continue;const p=project(s.v);if(!onScreen(p))continue;
        const twinkle=1+.08*Math.sin(t*2.3+s.hip);
        const size=clamp((6.8-s.mag)*2.3*Math.sqrt(zoomBoost),2.4,34)*twinkle;
        points.push({x:p[0],y:p[1],size,color:[...s.color,clamp(.5+(6.2-s.mag)*.18,.4,1)]});
        hits.push({x:p[0],y:p[1],r:Math.max(3,size*.3),pick:()=>selectStar(s)});
        if(state.names&&s.name?.[0]&&s.mag<1.6+zoomBoost*.8)labels.push([s.name[0],p[0],p[1]-size*.45-8,state.star===s,true]);
      }
      // Sun, Moon and planets today.
      const d=daysSinceJ2000(Date.now()),earth=heliocentric('Earth',d),bodies=[];
      bodies.push(['Sun',raDecToV(eclipticToEquatorial(earth.map(v=>-v))),[1,.86,.6],10]);
      const ms=moonSun(d),mv=[Math.cos(ms.moonLat*RAD)*Math.cos(ms.moon*RAD),Math.cos(ms.moonLat*RAD)*Math.sin(ms.moon*RAD),Math.sin(ms.moonLat*RAD)];
      bodies.push(['Moon',eclipticToEquatorial(mv),[.92,.92,.88],9]);
      for(const name of Object.keys(PLANETS)){if(name==='Earth')continue;const p=heliocentric(name,d);bodies.push([name,eclipticToEquatorial([p[0]-earth[0],p[1]-earth[1],p[2]-earth[2]]),PLANETS[name].color,6]);}
      for(const [name,v,col,sz] of bodies){
        const len=Math.hypot(...v),p=project(v.map(x=>x/len));if(!onScreen(p))continue;
        points.push({x:p[0],y:p[1],size:sz*2.2,color:[...col,1]});
        labels.push([name,p[0],p[1]+sz+8,false]);
        hits.push({x:p[0],y:p[1],r:sz,pick:()=>{api.fade(()=>{state.view=name==='Moon'?'moon':'system';if(name!=='Moon')state.selected=name;build();});}});
      }
      renderer.points(points);
      if(state.names){
        for(const c of cat.cons){const p=project(c.v);if(onScreen(p)&&(c.rank<=2||fov<70*RAD||c.id===state.con))labels.push([c.name.toUpperCase(),p[0],p[1],c.id===state.con,true]);}
      }
      return g=>{
        drawLabels(g,labels);
        if(state.star){const p=project(state.star.v);if(p){g.strokeStyle='#ffe0a8';g.lineWidth=1.2;g.beginPath();g.arc(p[0],p[1],11,0,TURN);g.stroke();}}
        // Compass for orientation: the direction of the north celestial pole.
        const np=project([0,0,1]);g.font='10px ui-monospace, monospace';g.fillStyle='rgba(200,235,220,.7)';g.textAlign='left';
        g.fillText('RA '+(((yaw/RAD+360)%360)/15).toFixed(1)+'h  Dec '+(pitch/RAD).toFixed(0)+'°',12,h-14);
        if(np&&np[0]>0&&np[0]<w&&np[1]>0&&np[1]<h){g.textAlign='center';g.fillText('N pole',np[0],np[1]-10);}
      };
    }
    function raDecToV(v){const l=Math.hypot(...v);return v.map(x=>x/l);}

    // ---- Moon phases ----
    let moonInfo=null,moonRange=null;
    function buildMoon(){
      api.dossier('Astronomy','Moon phases','<div class="physics-record astro-record"></div>');
      const panel=api.dossierEl.querySelector('.astro-record');
      panel.append(box('p','physics-guide','Half of the Moon is always lit by the Sun. As it orbits Earth every 29.5 days, we see different amounts of that lit half. Drag the Moon or the slider to move through the month.'));
      const label=box('label','physics-range'),cap=box('span',''),out=box('output','');cap.append(box('span','','Date'),out);
      moonRange=box('input','');moonRange.type='range';moonRange.min=-30;moonRange.max=30;moonRange.step=.25;moonRange.value=state.moonOffset;
      moonRange.oninput=()=>{state.moonOffset=Number(moonRange.value);syncMoon();repaint();};
      label.append(cap,moonRange);panel.append(label);
      moonInfo=box('div','astro-info');panel.append(moonInfo);
      const row=box('div','physics-buttons');
      const hemi=action('Southern Hemisphere view',()=>{state.south=!state.south;hemi.setAttribute('aria-pressed',String(state.south));api.label('Moon phases · '+(state.south?'southern':'northern')+' hemisphere view');syncMoon();repaint();});
      hemi.setAttribute('aria-pressed',String(state.south));
      row.append(action('Today',()=>{state.moonOffset=0;moonRange.value=0;syncMoon();repaint();}),hemi);panel.append(row);
      panel.append(box('p','physics-note','From the Southern Hemisphere the Moon appears upside down compared with the northern view, so a waxing Moon is lit on the left. Eclipses happen only when a New or Full Moon lies close to the Sun’s path, because the Moon’s orbit is tilted about 5° to Earth’s.'));
      panel.append(credit('Positions: low-precision series after J. Meeus, <i>Astronomical Algorithms</i>. Moon facts: <a href="https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html" target="_blank" rel="noopener">NASA Moon Fact Sheet</a>. The surface pattern is illustrative.'));
      syncMoon();note('moon','The Moon');
    }
    function syncMoon(){
      if(!moonInfo)return;
      const ms=Date.now()+state.moonOffset*DAY,d=daysSinceJ2000(ms),psi=elongation(d),[name,text]=PHASES[phaseIndex(psi)];
      const lit=Math.round((1-Math.cos(psi*RAD))/2*100),age=psi/360*SYNODIC;
      if(moonRange&&Number(moonRange.value)!==state.moonOffset)moonRange.value=state.moonOffset;
      const out=moonRange?.parentElement.querySelector('output');if(out)out.textContent=dateText(ms)+(Math.abs(state.moonOffset)<.13?' · today':'');
      const full=nextPhase(d,180),fresh=nextPhase(d,0);
      moonInfo.replaceChildren(box('h3','astro-name',name),box('p','physics-guide',text));
      moonInfo.insertAdjacentHTML('beforeend',api.facts({'Disc lit':lit+'%','Days since New Moon':age.toFixed(1),'Next Full Moon':full?dateText(J2000+full*DAY):'—','Next New Moon':fresh?dateText(J2000+fresh*DAY):'—',
        'Diameter':'3,475 km','Average distance':'384,400 km'}));
      moonInfo.append(box('p','physics-note',MOON_TEXT));
    }
    function drawMoon(w,h,t){
      const d=daysSinceJ2000(Date.now()+state.moonOffset*DAY),psi=elongation(d)*RAD;
      const R=Math.min(w*.25,h*.3),cx=w*.5,cy=h*.45;
      const flip=state.south?-1:1;
      hits=[];
      renderer.spheres([{x:cx,y:cy,r:R,kind:'moon',light:[Math.sin(psi)*flip,0,-Math.cos(psi)],tilt:state.south?Math.PI:0,seed:3}]);
      // Earthshine: a faint ashen glow on the dark side near New Moon.
      const shine=Math.max(0,Math.cos(psi))*.10;
      if(shine>.01)renderer.spheres([{x:cx,y:cy,r:R,kind:'moon',light:[-Math.sin(psi)*flip,0,Math.cos(psi)],alpha:shine,seed:3,tilt:state.south?Math.PI:0}]);
      // Orbit diagram: Sun to the left, Earth in the centre, the Moon at its elongation (view from above the north pole).
      const D=Math.min(w,h)*.13,ox=w-D-18,oy=h-D-22,strokes=[],pts=[];
      for(let i=0;i<=72;i++){const a=i/72*TURN;pts.push([ox+Math.cos(a)*D,oy+Math.sin(a)*D]);}
      strokes.push({points:pts,color:[.6,.9,.8,.45],width:1});
      for(let k=-2;k<=2;k++)strokes.push({points:[[ox-D*2.1,oy+k*D*.35],[ox-D*1.45,oy+k*D*.35]],color:[1,.85,.55,.5],width:1});
      renderer.strokes(strokes);
      const mx=ox-Math.cos(psi)*D,my=oy-Math.sin(psi)*D;
      renderer.spheres([{x:ox,y:oy,r:D*.16,kind:'earth',light:[-1,0,0],seed:2},{x:mx,y:my,r:D*.09,kind:'moon',light:[-1,0,0],seed:3}]);
      return g=>{
        g.font='10px ui-monospace, monospace';g.fillStyle='rgba(214,244,230,.8)';g.textAlign='center';
        g.fillText('Sunlight',ox-D*1.78,oy-D*.95);g.fillText('Earth',ox,oy+D*.16+11);g.fillText('Moon',mx,my-D*.09-7);
        g.fillText('Seen from above',ox,oy+D+14);
      };
    }

    // The room clock drives the projection while ambient motion plays. When it is paused
    // (Pause motion, reduced motion), keep a running orrery moving with a light timer.
    const timer=setInterval(()=>{
      if(state.view==='system'&&state.speed&&!document.hidden&&document.documentElement.dataset.ambient!=='playing'&&canvas?.isConnected)repaint();
    },50);
    build();
    return {
      open(id){
        if(id==='moon'){state.view='moon';build();}
        else if(id==='sun'||id?.startsWith('planet:')){state.view='system';state.selected=id==='sun'?'Sun':id.slice(7);build();}
        else if(id?.startsWith('con:')){state.view='sky';stars();build();selectConstellation(id.slice(4),true);}
      },
      get webgl(){return renderer.webgl;},
      dispose(){disposed=true;clearInterval(timer);renderer.release();document.getElementById('stage')?.classList.remove('is-night','is-space');}
    };
  }
  return {mount,total:8+1+1+88};
})();
