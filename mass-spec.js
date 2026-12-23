// Mass spectrometer bench: a 90° magnetic-sector instrument in four stations
// (ion source, accelerator, magnet, detector). Unknown everyday
// and industrial samples are identified by comparing their spectra with a
// reference library. Loaded before research-deck.js and mounted as a Physics
// bench through massSpectrometer(panel), which draws in the shared 300 × 204
// instrument plate and uses the deck's bench helpers (physRange, caseState…).
//
// Physics
//  An ion of mass m and charge z accelerated through V moves at v = √(2zeV/m)
//  and a field B bends it on a circle of radius r = mv/(zeB). With the
//  detector slit fixed at r = 25 cm, the ion that reaches it has
//  m/z = r²B²e / 2V (in unified atomic mass units). The magnet scans B
//  exponentially, as sector instruments do, so lighter ions get longer dwell.
//  Peak width: Δm/m ≈ (source slit + detector slit) / r, plus the ion energy
//  spread (about 3 eV) divided by zV. Counts follow Poisson statistics.
//
// Sources
//  Isotope abundances: the Chemistry station's IUPAC/NIST data where present,
//  otherwise IUPAC 2013 representative abundances.
//  Reference patterns: simplified and rounded from 70 eV electron-ionisation
//  spectra in the NIST Chemistry WebBook (NIST Mass Spectrometry Data Center).
//  Ionisation energies: NIST Chemistry WebBook.
const massSpec=(()=>{
  const AXIS=[10,210],BIN=.05,NBIN=Math.round((AXIS[1]-AXIS[0])/BIN),R=.25,BMAX=1,U=1.66053907e-27,E=1.602176634e-19,ENERGY_SPREAD=3,SOURCE_SLIT=.25;
  const mzFor=(B,V)=>R*R*B*B*E/(2*V*U),fieldFor=(mz,V)=>Math.sqrt(mz*2*V*U/E)/R;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const SUB={0:'₀',1:'₁',2:'₂',3:'₃',4:'₄',5:'₅',6:'₆',7:'₇',8:'₈',9:'₉'};
  const pretty=f=>f.replace(/\d/g,d=>SUB[d]);

  // Representative abundances (%), used where the Chemistry data lacks an element.
  const FALLBACK={H:[[1,99.9885],[2,.0115]],B:[[10,19.9],[11,80.1]],C:[[12,98.93],[13,1.07]],N:[[14,99.636],[15,.364]],O:[[16,99.757],[17,.038],[18,.205]],F:[[19,100]],
    Si:[[28,92.223],[29,4.685],[30,3.092]],S:[[32,94.99],[33,.75],[34,4.25],[36,.01]],Cl:[[35,75.76],[37,24.24]],Ar:[[36,.3336],[38,.0629],[40,99.6035]],Br:[[79,50.69],[81,49.31]],
    Kr:[[78,.355],[80,2.286],[82,11.593],[83,11.5],[84,56.987],[86,17.279]],Xe:[[124,.095],[126,.089],[128,1.91],[129,26.401],[130,4.071],[131,21.232],[132,26.909],[134,10.436],[136,8.857]],
    Hg:[[196,.15],[198,9.97],[199,16.87],[200,23.1],[201,13.18],[202,29.86],[204,6.87]]};
  const abundanceCache=new Map();
  function abundances(sym){
    if(abundanceCache.has(sym))return abundanceCache.get(sym);
    let list=null;
    try{const iso=globalThis.labChemistry?.[sym]?.isotopes??(typeof labChemistry!=='undefined'?labChemistry[sym]?.isotopes:null);
      if(iso){const l=iso.map(([m,a])=>[Number(m),parseFloat(a)]).filter(([m,a])=>a>0);if(l.length)list=l;}}catch{}
    list??=FALLBACK[sym];
    const total=list.reduce((s,[,a])=>s+a,0),out=list.map(([m,a])=>[m,a/total]);
    abundanceCache.set(sym,out);return out;
  }
  // Nominal-mass isotope pattern of a formula such as 'CH2Cl2': [[mass, probability]].
  function pattern(formula){
    let dist=new Map([[0,1]]);
    for(const [,sym,n] of formula.matchAll(/([A-Z][a-z]?)(\d*)/g))for(let k=0;k<(Number(n)||1);k++){
      const next=new Map();
      for(const [m,p] of dist)for(const [mi,pi] of abundances(sym)){const q=p*pi;if(q>1e-6)next.set(m+mi,(next.get(m+mi)||0)+q);}
      dist=next;
    }
    return [...dist].sort((a,b)=>a[0]-b[0]);
  }

  // Reference library. ions: [formula, share of the ion current at 70 eV,
  // extra energy above the ionisation energy needed to make it (eV), charge].
  const LIBRARY={
    water:{name:'Water',formula:'H2O',ie:12.6,ions:[['H2O',100,0],['HO',23,5.8],['O',2,6.5]]},
    ammonia:{name:'Ammonia',formula:'NH3',ie:10.1,ions:[['NH3',100,0],['NH2',80,5.5],['NH',8,8],['N',2,12]]},
    methane:{name:'Methane',formula:'CH4',ie:12.6,ions:[['CH4',100,0],['CH3',86,1.7],['CH2',16,3.5],['CH',8,6],['C',3,9]]},
    nitrogen:{name:'Nitrogen',formula:'N2',ie:15.6,ions:[['N2',100,0],['N',7,9]]},
    oxygen:{name:'Oxygen',formula:'O2',ie:12.1,ions:[['O2',100,0],['O',22,6.5]]},
    carbonMonoxide:{name:'Carbon monoxide',formula:'CO',ie:14,ions:[['CO',100,0],['C',5,8],['O',2,10]]},
    carbonDioxide:{name:'Carbon dioxide',formula:'CO2',ie:13.8,ions:[['CO2',100,0],['CO',10,5.6],['O',10,5.3],['C',9,8]]},
    hydrogenCyanide:{name:'Hydrogen cyanide',formula:'HCN',ie:13.6,ions:[['HCN',100,0],['CN',17,6],['C',4,9]]},
    hydrogenSulfide:{name:'Hydrogen sulfide',formula:'H2S',ie:10.5,ions:[['H2S',100,0],['HS',45,3.8],['S',45,3]]},
    sulfurDioxide:{name:'Sulfur dioxide',formula:'SO2',ie:12.3,ions:[['SO2',100,0],['SO',49,4],['S',10,6],['O',3,8]]},
    hydrogenChloride:{name:'Hydrogen chloride',formula:'HCl',ie:12.7,ions:[['HCl',100,0],['Cl',17,5]]},
    methanol:{name:'Methanol',formula:'CH4O',ie:10.8,ions:[['CH3O',100,.8],['CH4O',67,0],['CHO',45,3.5],['CH3',15,4]]},
    ethanol:{name:'Ethanol',formula:'C2H6O',ie:10.5,ions:[['CH3O',100,1],['C2H5O',50,.8],['C2H6O',20,0],['CHO',25,4],['C2H3',22,4]]},
    acetone:{name:'Acetone',formula:'C3H6O',ie:9.7,ions:[['C2H3O',100,.8],['C3H6O',30,0],['CH3',25,3]]},
    benzene:{name:'Benzene',formula:'C6H6',ie:9.2,ions:[['C6H6',100,0],['C6H5',20,4.5],['C4H4',20,5],['C4H3',18,6],['C4H2',16,7],['C3H3',13,6]]},
    toluene:{name:'Toluene',formula:'C7H8',ie:8.8,ions:[['C7H7',100,1.5],['C7H8',60,0],['C5H5',12,5],['C3H3',8,7]]},
    chloromethane:{name:'Chloromethane',formula:'CH3Cl',ie:11.2,ions:[['CH3Cl',100,0],['CH3',80,2.5],['CH2Cl',10,2.5]]},
    dichloromethane:{name:'Dichloromethane',formula:'CH2Cl2',ie:11.3,ions:[['CH2Cl',100,1.3],['CH2Cl2',70,0],['CHCl',10,4],['CCl',8,5]]},
    chloroform:{name:'Chloroform',formula:'CHCl3',ie:11.4,ions:[['CHCl2',100,.5],['CCl',30,4],['CHCl',15,3],['CHCl3',1.5,0]]},
    carbonTetrachloride:{name:'Carbon tetrachloride',formula:'CCl4',ie:11.5,ions:[['CCl3',100,.5],['CCl2',30,3],['CCl',20,5],['Cl',15,6]]},
    bromomethane:{name:'Bromomethane',formula:'CH3Br',ie:10.5,ions:[['CH3Br',100,0],['CH3',30,2.5],['CH2Br',10,2.5],['Br',6,4]]},
    dibromomethane:{name:'Dibromomethane',formula:'CH2Br2',ie:10.5,ions:[['CH2Br',100,1],['CH2Br2',60,0],['Br',15,3]]},
    tetramethylsilane:{name:'Tetramethylsilane',formula:'C4H12Si',ie:9.8,ions:[['C3H9Si',100,.3],['CH5Si',15,4],['CH3Si',10,5],['C4H12Si',2,0]]},
    boronTrifluoride:{name:'Boron trifluoride',formula:'BF3',ie:15.6,ions:[['BF2',100,.5],['BF3',50,0],['BF',10,4],['B',3,8]]},
    sulfurHexafluoride:{name:'Sulfur hexafluoride',formula:'SF6',ie:15.3,ions:[['SF5',100,.3],['SF3',25,3],['SF4',8,2],['SF2',7,5],['SF',8,6]]},
    argon:{name:'Argon',formula:'Ar',ie:15.8,ions:[['Ar',100,0],['Ar',12,27.6,2]]},
    krypton:{name:'Krypton',formula:'Kr',ie:14,ions:[['Kr',100,0],['Kr',8,24.4,2]]},
    xenon:{name:'Xenon',formula:'Xe',ie:12.1,ions:[['Xe',100,0],['Xe',12,21,2]]},
    mercury:{name:'Mercury',formula:'Hg',ie:10.4,ions:[['Hg',100,0],['Hg',18,18.8,2]]}
  };
  // Isotope patterns are built on first use, once the Chemistry data has loaded.
  let prepared=false;
  function prepare(){
    if(prepared)return;prepared=true;abundanceCache.clear();
    for(const c of Object.values(LIBRARY)){const sum=c.ions.reduce((s,i)=>s+i[1],0);c.peaks=[];
      for(const [f,share,extra,z=1] of c.ions)for(const [m,p] of pattern(f))c.peaks.push({mz:m/z,z,ion:f,share:share/sum*p,extra});}
  }

  // Unknown samples. The ids are saved with progress, so they stay as first published. mix: [library key, relative amount].
  // A faint residue of water and nitrogen always lingers in the vacuum (added in mount).
  const SAMPLES=[
    {id:'glass',title:'Drops from a cold window',from:'Wiped from the inside of a window on a frosty morning. Start here: it is the simplest spectrum of the eleven.',mix:[['water',1]],answer:'water'},
    {id:'coolant',title:'Gas from an industrial fridge',from:'Many large cold stores and ice rinks still use this sharp-smelling gas to carry heat away.',mix:[['ammonia',1],['water',.05]],answer:'ammonia'},
    {id:'tender',title:'Liquid from an old tin of paint stripper',from:'A heavy, sweet-smelling solvent that evaporates quickly. Many countries now restrict it.',mix:[['dichloromethane',1]],answer:'dichloromethane'},
    {id:'flare',title:'Liquid from an unlabelled lab bottle',from:'Found at the back of a chemistry store. It is clear, and about two and a half times as dense as water.',mix:[['dibromomethane',1]],answer:'dibromomethane'},
    {id:'vent',title:'Gas from a volcanic vent',from:'Collected at a fumarole, a steaming vent on the side of a volcano. It smells of struck matches, with a hint of rotten eggs.',mix:[['sulfurDioxide',1],['hydrogenSulfide',.15]],answer:'sulfurDioxide'},
    {id:'beacon',title:'Gas from a cinema projector lamp',from:'The gas that fills the bright white arc lamps used in film projectors.',mix:[['xenon',1]],answer:'xenon'},
    {id:'switchgear',title:'Gas from high-voltage switchgear',from:'An insulating gas used in electricity substations. It is about five times as heavy as air.',mix:[['sulfurHexafluoride',1]],answer:'sulfurHexafluoride'},
    {id:'reactor',title:'A bead from an old thermometer',from:'A silver liquid bead, warmed in the inlet until it evaporates.',mix:[['mercury',1]],answer:'mercury'},
    {id:'galley',title:'Liquid from a tin of paint thinner',from:'A colourless solvent with a sweet, paint-like smell.',mix:[['toluene',1]],answer:'toluene'},
    {id:'thruster',title:'Gas from a chemical plant',from:'Used as a catalyst to speed up reactions. It fumes in moist air.',mix:[['boronTrifluoride',1]],answer:'boronTrifluoride'},
    {id:'hold',title:'Air near an antique fire extinguisher',from:'Most of this is air. Something else leaked out of a glass and brass extinguisher from the early 1900s.',mix:[['nitrogen',1],['oxygen',.27],['argon',.012],['water',.03],['carbonTetrachloride',.35]],answer:'carbonTetrachloride'}
  ];
  const RESIDUE=[['water',.008],['nitrogen',.006]];

  // Peaks of a sample at electron energy ee (eV): [{mz, z, rate}] with rate in arbitrary ion-current units.
  function efficiency(ee,ie){if(ee<=ie)return 0;const e=1-Math.exp(-(ee-ie)/15);return e*(ee>100?1-(ee-100)*.003:1);}
  function samplePeaks(mix,ee){
    const out=[];
    for(const [key,amount] of mix){const c=LIBRARY[key],eff=efficiency(ee,c.ie);if(!eff)continue;
      for(const p of c.peaks){const frag=p.extra>0?clamp((ee-c.ie-p.extra)/18,0,1):1;const rate=amount*eff*frag*p.share;if(rate>1e-6)out.push({mz:p.mz,z:p.z,ion:p.ion,rate,key});}}
    return out;
  }
  // The reference stick spectrum at 70 eV, normalised to a base peak of 100.
  function referenceSticks(key){
    const m=new Map();for(const p of LIBRARY[key].peaks){const k=Math.round(p.mz*2)/2;m.set(k,(m.get(k)||0)+p.share);}
    const top=Math.max(...m.values());return [...m].map(([mz,v])=>[mz,v/top*100]).filter(([,v])=>v>=.3).sort((a,b)=>a[0]-b[0]);
  }
  // Poisson sample (normal approximation for large means).
  function poisson(l){
    if(l<=0)return 0;
    if(l>40){let u=0,v=0;while(!u)u=Math.random();v=Math.random();return Math.max(0,Math.round(l+Math.sqrt(l)*Math.sqrt(-2*Math.log(u))*Math.cos(6.2832*v)));}
    const L=Math.exp(-l);let k=0,p=1;do{k++;p*=Math.random();}while(p>L);return k-1;
  }
  return {prepare,LIBRARY,SAMPLES,RESIDUE,AXIS,BIN,NBIN,R,BMAX,ENERGY_SPREAD,SOURCE_SLIT,mzFor,fieldFor,clamp,pretty,pattern,samplePeaks,referenceSticks,poisson};
})();

function massSpectrometer(panel){
  massSpec.prepare();
  const M=massSpec,{LIBRARY,SAMPLES,AXIS,BIN,NBIN,clamp,pretty}=M,key='mass-spectrometer';
  const s=caseState(key,{sample:0,ee:70,kv:4,scan:10,slit:.3,ref:'',solved:''});
  if(!SAMPLES[s.sample])s.sample=0;
  const solved=new Set(s.solved.split(',').filter(Boolean));
  const data=new Float32Array(NBIN).fill(NaN);
  let peaks=[],scanning=false,scanT=0,scanMz=AXIS[0],scanned=null,park=null,sel=null,focus=null,focusAt=0,anim=0,lastChange=0,stale=false;
  const V=()=>s.kv*1000,mzMax=()=>Math.min(AXIS[1],M.mzFor(M.BMAX,V()));
  const sample=()=>SAMPLES[s.sample];
  const sigma=(mz,z)=>mz*Math.hypot((M.SOURCE_SLIT+s.slit)/(M.R*1000),M.ENERGY_SPREAD/(z*V()))/2.355;
  const transmission=()=>s.slit/(s.slit+.6)*(.55+.45*Math.min(1,s.kv/4));
  function rebuild(){peaks=M.samplePeaks([...sample().mix,...M.RESIDUE],s.ee);}
  rebuild();
  const binMz=i=>AXIS[0]+(i+.5)*BIN,binOf=mz=>Math.floor((mz-AXIS[0])/BIN);
  // With the magnet parked on a peak, the detector current is the ion flux times the
  // share of the beam that fits through the slit, whatever the mass, so every peak
  // has the same height scale. The exponential sweep gives each bin a dwell time
  // proportional to 1/m. Ions arrive
  // at random (Poisson counts); the trace shows the count rate, so heavier peaks are
  // as tall as lighter ones but noisier.
  const dwellAt=mz=>s.scan*BIN/(mz*Math.log(AXIS[1]/AXIS[0]));
  function rate(mz){
    let d=0;
    for(const p of peaks){const sg=sigma(p.mz,p.z),x=(mz-p.mz)/sg;if(x*x<40)d+=p.rate*Math.exp(-.5*x*x);}
    return 4e6*d*transmission()+180;
  }
  function fill(from,to){for(let i=Math.max(0,binOf(from));i<NBIN&&binMz(i)<to;i++)if(binMz(i)>=from){const mz=binMz(i),t=dwellAt(mz);data[i]=M.poisson(rate(mz)*t)/t*.004;}}

  // ---- Reading the measured spectrum ----
  function top(){let m=0;for(let i=0;i<NBIN;i++)if(data[i]>m)m=data[i];return Math.max(m,25);}
  function heightNear(mz,w=.3){let m=-1;for(let i=binOf(mz-w);i<=binOf(mz+w);i++)if(i>=0&&i<NBIN&&data[i]>m)m=data[i];return m;}
  function basePeak(){let m=-1,at=-1;for(let i=0;i<NBIN;i++)if(data[i]>m){m=data[i];at=i;}return at<0||m<20?null:binMz(at);}
  function snap(mz){let m=-1,at=mz;for(let i=binOf(mz-.6);i<=binOf(mz+.6);i++)if(i>=0&&i<NBIN&&data[i]>m){m=data[i];at=binMz(i);}return m>12?Math.round(at*20)/20:Math.round(mz*2)/2;}
  const hasData=()=>scanned!==null;

  // ---- Controls and readings (the side panel) ----
  fieldQuestion(panel,'What is in the sample?');
  fieldGuide(panel,'Ionise the sample, accelerate the ions and bend them in a magnet. Only ions with the right mass-to-charge ratio (m/z) curve onto the detector slit, so sweeping the field draws the spectrum. Then match its peaks against the reference library.');
  const meter=physMeter(panel,['Magnet','On the slit','Peak width','Base peak']);
  const pick=instrumentSelect(panel,'Sample',SAMPLES.map((x,i)=>[String(i),(solved.has(x.id)?'✓ ':'')+x.title]),String(s.sample),v=>{s.sample=+v;save();rebuild();clear();showSample();});
  const lore=box('p','physics-note');panel.append(lore);
  function showSample(){lore.textContent=sample().from;}
  showSample();
  const controls={};
  function station(n,name,tip){panel.append(box('small','signal-date','Part '+n+' · '+name));if(tip)panel.append(box('p','physics-note',tip));}
  function dial(name,label,min,max,step,value,fmtv,change){physRange(panel,label,min,max,step,value,fmtv,v=>{change(v);focus=name;focusAt=performance.now();lastChange=focusAt;if(hasData())stale=true;save();update();});controls[name]=panel.lastElementChild.querySelector('input');}
  station(1,'Ion source','A beam of electrons knocks an electron off each molecule. Reference spectra are recorded at 70 eV. Lower energies break fewer molecules apart and leave the whole-molecule ion; below about 9–16 eV nothing ionises.');
  dial('source','Electron energy',5,120,1,s.ee,v=>v+' eV',v=>{s.ee=v;rebuild();});
  station(2,'Accelerator','Every ion falls through the same voltage, so lighter ions fly faster. A higher voltage makes the small spread in ion energy matter less and sharpens the peaks, but heavy ions then need more field than the magnet can give.');
  dial('accel','Accelerating voltage',1,20,.5,s.kv,v=>v.toFixed(1)+' kV',v=>{s.kv=v;});
  station(3,'Magnet','The field sweeps upward so each m/z in turn reaches the slit: m/z = r²B²e ÷ 2V. A slow sweep collects more ions and gives a smoother trace.');
  dial('magnet','Sweep time',2,60,1,s.scan,v=>v+' s',v=>{s.scan=v;});
  const go=physButtons(panel),scanButton=go('Scan the sample',()=>{scanning?stopScan():startScan();});
  station(4,'Detector','A narrow slit separates neighbouring masses but lets fewer ions through, so small peaks sink into the noise. A wide slit smears the peaks together.');
  dial('detector','Slit width',.05,4,.05,s.slit,v=>v.toFixed(2)+' mm',v=>{s.slit=v;});

  panel.append(box('small','signal-date','Peak inspector'));
  panel.append(box('p','physics-note','Tap a peak on the trace to read it. When the magnet is idle, it parks at that m/z so you can watch which ions reach the slit.'));
  const inspect=physMeter(panel,['m/z','Of base peak','M+1','M+2']);
  const carbon=box('p','physics-note');panel.append(carbon);

  panel.append(box('small','signal-date','Reference library · 70 eV'));
  const libraryKeys=Object.keys(LIBRARY).sort((a,b)=>LIBRARY[a].name.localeCompare(LIBRARY[b].name));
  instrumentSelect(panel,'Overlay a reference',[['','None'],...libraryKeys.map(k=>[k,LIBRARY[k].name+' · '+pretty(LIBRARY[k].formula)])],s.ref,v=>{s.ref=v;save();update();});
  const clues=box('div','physics-note');
  clues.innerHTML='<b>Isotope clues</b><br>Carbon: M+1 is about 1.1% of M for each carbon atom.<br>Chlorine: peaks 2 apart in a 3 : 1 ratio; two chlorines give 9 : 6 : 1.<br>Bromine: peaks 2 apart in a 1 : 1 ratio; two bromines give 1 : 2 : 1.<br>Sulfur: M+2 is about 4.5% of M for each sulfur atom.<br>Boron: peaks 1 apart in a 1 : 4 ratio.<br>Noble gases and mercury: a cluster of many isotopes, as distinctive as a fingerprint.<br>A peak at a half-integer m/z comes from an ion carrying two charges.';
  panel.append(clues);
  stationLink(panel,'Check isotope abundances in Chemistry',key,'chemistry','isotope-check',()=>{elementIndex=signalLamp('Cl').number-1;chemistryState.panel='nucleus';});

  const form=box('div','field-finding'),flabel=box('label','signal-field','Identify the sample'),answer=box('select','');
  answer.add(new Option('Choose a compound',''));for(const k of libraryKeys)answer.add(new Option(LIBRARY[k].name+' · '+pretty(LIBRARY[k].formula),k));flabel.append(answer);
  const result=box('p','signal-result');result.setAttribute('role','status');
  const check=fieldButton('Check answer','mass-check',()=>{
    if(!answer.value)return;
    const smp=sample(),guess=LIBRARY[answer.value],truth=LIBRARY[smp.answer];
    if(!hasData()){result.textContent='Scan the sample first, so there is a spectrum to compare.';return;}
    if(answer.value===smp.answer){
      solved.add(smp.id);s.solved=[...solved].join(',');save();
      pick.options[s.sample].text='✓ '+smp.title;
      result.innerHTML='<b>Right.</b> It is '+truth.name.toLowerCase()+' ('+pretty(truth.formula)+'). '+solved.size+' of '+SAMPLES.length+' samples identified.';
    }else{
      const sticks=M.referenceSticks(answer.value),gb=sticks.reduce((a,b)=>b[1]>a[1]?b:a),base=basePeak();
      result.textContent='Not quite. '+guess.name+'’s tallest reference peak is at m/z '+gb[0]+(base?'; your sample’s tallest peak is at m/z '+fmtMz(base)+'.':'.')+(smp.answer==='carbonTetrachloride'?' Remember that most of this sample is air.':'');
    }
  },'signal-primary');
  answer.onchange=()=>{check.disabled=!answer.value;};check.disabled=true;
  form.append(flabel,check,result);panel.append(form);
  panel.append(box('p','physics-note','Simulated 90° magnetic sector, 25 cm radius, 1.0 T magnet. Reference patterns are simplified from 70 eV electron-ionisation spectra in the NIST Chemistry WebBook and rounded; isotope abundances come from the Chemistry station. Masses are nominal (whole numbers).'));

  function save(){caseWrite(key,s);}
  function fmtMz(v){const r=Math.round(v*2)/2;return Number.isInteger(r)?String(r):r.toFixed(1);}
  function clear(){data.fill(NaN);scanned=null;scanning=false;sel=null;park=null;stale=false;scanButton.textContent='Scan the sample';update();physicsRefresh();}
  function startScan(){data.fill(NaN);scanning=true;scanT=0;scanMz=AXIS[0];scanned={ee:s.ee,kv:s.kv,slit:s.slit,scan:s.scan};stale=false;park=null;scanButton.textContent='Stop the sweep';update();}
  function stopScan(){scanning=false;scanButton.textContent='Scan the sample';const b=basePeak();if(b!==null&&sel===null)sel=b;update();}
  const resonance=()=>scanning?scanMz:park??sel??(basePeak()||44);
  function update(){
    const mz=resonance(),B=M.fieldFor(mz,V());
    const width=sigma(mz,1)*2.355,base=basePeak();
    meter(B>M.BMAX?'1.000 T (maximum)':B.toFixed(3)+' T','m/z '+(B>M.BMAX?fmtMz(Math.round(mzMax())):fmtMz(Math.round(mz*10)/10)),'±'+(width/2).toFixed(2)+' at m/z '+Math.round(mz),base?'m/z '+fmtMz(base)+(stale?' · settings changed':''):'Not scanned');
    if(sel!==null&&hasData()){
      const h=heightNear(sel),t=top(),pct=v=>v<0?'—':(v/h*100).toFixed(v/h<.1?1:0)+'%';
      const h1=heightNear(sel+1),h2=heightNear(sel+2),bg=heightNear(sel-3.5,.4);
      if(h<0){inspect('m/z '+fmtMz(sel),sel>mzMax()?'Beyond the magnet':'Not scanned','—','—');carbon.textContent='';return;}
      inspect('m/z '+fmtMz(sel),(h/t*100).toFixed(1)+'%',h>0?pct(h1):'—',h>0?pct(h2):'—');
      const r=h>0&&h1>=0?(h1-Math.max(0,bg))/h:0,n=Math.round(r*100/1.1);
      carbon.textContent=h>t*.05&&n>=1&&n<=12?'If this ion holds no nitrogen, silicon or sulfur, an M+1 of '+(r*100).toFixed(1)+'% suggests about '+n+' carbon atom'+(n===1?'':'s')+'.':'';
    }else{inspect('—','—','—','—');carbon.textContent='';}
  }
  function focusControl(name){const c=controls[name];if(!c)return;c.scrollIntoView({block:'center',behavior:'smooth'});c.focus({preventScroll:true});focus=name;focusAt=performance.now();}

  // ---- The drawing ----
  const X0=-134,X1=138,YB=76,YT=2,X=mz=>X0+(mz-AXIS[0])/(AXIS[1]-AXIS[0])*(X1-X0),MZ=x=>AXIS[0]+(x-X0)/(X1-X0)*(AXIS[1]-AXIS[0]);
  const LX0=6,LX1=142,LY0=-94,LY1=-24,LOUPE=6;
  // Schematic geometry: ions leave the source along y = EY, enter the magnet at EX
  // and bend 90° upward on radius RD to the detector slit at (EX + RD, DY).
  const EY=-42,EX=-82,RD=30,DY=-90,SX=EX+RD;
  const glow=(g,colour,blur)=>{g.shadowColor=colour;g.shadowBlur=blur;};
  function ionPath(r,slitHalf){
    // Returns points along the ion's path and whether it reaches the detector.
    const pts=[[-124,EY],[EX,EY]];
    for(let a=.05;a<=Math.PI/2+1e-6;a+=.05){
      const x=EX+r*Math.sin(a),y=EY-r+r*Math.cos(a),d=Math.hypot(x-EX,y-(EY-RD));
      if(Math.abs(d-RD)>8){pts.push([x,y]);return {pts,hit:false};}
      pts.push([x,y]);
    }
    const xe=pts[pts.length-1][0];
    if(Math.abs(xe-SX)>slitHalf){pts.push([xe,EY-RD-Math.max(2,Math.min(26,40/(1+Math.abs(xe-SX))))]);return {pts,hit:false};}
    pts.push([xe,DY]);return {pts,hit:true};
  }
  function drawSchematic(g,t){
    const hl=name=>focus===name&&performance.now()-focusAt<2500;
    const ring=(name,x,y,w,h)=>{if(hl(name)){g.save();g.strokeStyle='#ffe2a8';g.lineWidth=1.2;g.setLineDash([3,2]);g.strokeRect(x,y,w,h);g.restore();}};
    physText(g,'MAGNETIC SECTOR',-140,-86,brassInk,7);
    physText(g,'r 25 cm · 90°',-140,-77,paperInk,6);
    // 1 · Source
    g.fillStyle='#173734';g.fillRect(-142,EY-9,18,18);g.strokeStyle='#9ec3b4';g.lineWidth=.8;g.strokeRect(-142,EY-9,18,18);
    const heat=clamp(s.ee/120,0,1);g.save();glow(g,'#ffb15a',6*heat);physLine(g,-139,EY+6,-127,EY+6,'rgba(255,'+Math.round(150+90*heat)+',120,'+(.35+.65*heat)+')',1.6);g.restore();
    physText(g,'1 SOURCE',-142,EY+18,paperInk,5.5);physText(g,s.ee+' eV',-142,EY+25,glassInk,5.5);ring('source',-144,EY-11,22,22);
    // 2 · Accelerator plates
    for(const x of [-118,-108,-98]){physLine(g,x,EY-10,x,EY-2.5,'#c9a46e',1.2);physLine(g,x,EY+2.5,x,EY+10,'#c9a46e',1.2);}
    physText(g,'2 ACCEL',-111,EY+18,paperInk,5.5);physText(g,s.kv.toFixed(1)+' kV',-111,EY+25,glassInk,5.5);ring('accel',-121,EY-12,26,24);
    // 3 · Magnet: a quarter annulus around (EX, EY - RD)
    const cx=EX,cy=EY-RD;
    g.beginPath();g.arc(cx,cy,RD+9,Math.PI/2,0,true);g.arc(cx,cy,RD-9,0,Math.PI/2,false);g.closePath();
    const B=M.fieldFor(resonance(),V());g.fillStyle='rgba(120,90,160,'+(.18+.3*clamp(B/M.BMAX,0,1))+')';g.fill();g.strokeStyle='#b9a1d8';g.lineWidth=.8;g.stroke();
    physText(g,'3 MAGNET',cx+RD+12,cy+20,paperInk,5.5);physText(g,Math.min(B,M.BMAX).toFixed(3)+' T',cx+RD+12,cy+27,glassInk,5.5);ring('magnet',cx-2,cy-2,RD+13,RD+13);
    // Flight tube to the detector
    physLine(g,SX-7,cy,SX-7,DY+2,'#5f8a80',.7);physLine(g,SX+7,cy,SX+7,DY+2,'#5f8a80',.7);
    // 4 · Detector slit
    const slitHalf=clamp(s.slit*1.6,.6,6.5);
    g.fillStyle='#c9a46e';g.fillRect(SX-10,DY-2,10-slitHalf,3);g.fillRect(SX+slitHalf,DY-2,10-slitHalf,3);
    g.fillStyle='#1d3e39';g.fillRect(SX-6,DY-8,12,5);g.strokeStyle='#9ec3b4';g.strokeRect(SX-6,DY-8,12,5);
    physText(g,'4 DETECTOR',SX+12,DY-2,paperInk,5.5);physText(g,s.slit.toFixed(2)+' mm',SX+12,DY+5,glassInk,5.5);ring('detector',SX-12,DY-11,24,16);
    // Ion beams: the strongest few ions, each on its own radius.
    const res=resonance(),byMz=new Map();
    for(const p of peaks){const k=Math.round(p.mz*2)/2;byMz.set(k,(byMz.get(k)||0)+p.rate);}
    const strongest=[...byMz].sort((a,b)=>b[1]-a[1]).slice(0,5),maxRate=strongest[0]?.[1]||1;
    let landed=0;
    for(const [mz,rate] of strongest){
      const r=RD*Math.sqrt(mz/res),{pts,hit}=ionPath(clamp(r,RD*.25,RD*4),slitHalf),a=.25+.75*rate/maxRate;
      g.save();if(hit)glow(g,'#8fffe6',5);
      fieldPath(g,pts,hit?'rgba(170,255,230,'+a+')':'rgba(143,221,208,'+(a*.45)+')',hit?1.5:.8);
      // Moving ion packets
      let len=0;const seg=[];for(let i=1;i<pts.length;i++){const d=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);seg.push(d);len+=d;}
      for(let k=0;k<3;k++){let u=((t*.06+k/3+mz*.013)%1)*len,i=0;while(i<seg.length-1&&u>seg[i]){u-=seg[i];i++;}
        const f=seg[i]?u/seg[i]:0,x=pts[i][0]+(pts[i+1][0]-pts[i][0])*f,y=pts[i][1]+(pts[i+1][1]-pts[i][1])*f;
        g.beginPath();g.arc(x,y,hit?1.5:1,0,physTurn);g.fillStyle=hit?'#e9fff8':'#8fddd0';g.fill();}
      if(!hit){const [x,y]=pts[pts.length-1];g.beginPath();g.arc(x,y,1.8,0,physTurn);g.fillStyle='rgba(255,190,120,'+a+')';g.fill();}
      else landed++;
      g.restore();
    }
    if(!peaks.length){physText(g,'NO IONS: RAISE THE',-140,-66,'#f0b48a',5.5);physText(g,'ELECTRON ENERGY',-140,-59,'#f0b48a',5.5);}
    else if(landed){g.save();glow(g,'#9fffe8',8);g.fillStyle='#bfffee';g.fillRect(SX-4,DY-7,8,3);g.restore();}
  }
  function trace(g,x0,x1,mz0,mz1,y0,y1,scale,colour,width){
    // Draws the measured counts between mz0 and mz1 into the box, one point per half pixel.
    const cols=Math.max(2,Math.round((x1-x0)*2)),pts=[];let run=[];
    const flush=()=>{if(run.length>1)pts.push(run);run=[];};
    for(let c=0;c<cols;c++){
      const a=mz0+(mz1-mz0)*c/cols,b=mz0+(mz1-mz0)*(c+1)/cols;let m=-1;
      for(let i=binOf(a);i<=binOf(b);i++)if(i>=0&&i<NBIN&&!Number.isNaN(data[i])&&data[i]>m)m=data[i];
      if(m<0){flush();continue;}
      run.push([x0+(x1-x0)*(c+.5)/cols,y1-(y1-y0)*Math.min(1,m/scale)]);
    }
    flush();
    for(const r of pts){g.save();glow(g,colour,4);fieldPath(g,r,colour,width);g.restore();}
  }
  function sticks(g,x0,x1,mz0,mz1,y0,y1,local){
    // Reference lines in amber. In the loupe they are scaled to the tallest line in view, like the trace.
    if(!s.ref)return;
    const list=M.referenceSticks(s.ref).filter(([mz])=>mz>=mz0&&mz<=mz1),k=local?Math.max(...list.map(l=>l[1]),1e-9):100;
    for(const [mz,v] of list){const x=x0+(x1-x0)*(mz-mz0)/(mz1-mz0);physLine(g,x,y1,x,y1-(y1-y0)*Math.min(1,v/k),'rgba(234,195,138,.85)',1);}
  }
  function drawSpectrum(g){
    const scale=top();
    physText(g,'SPECTRUM · RELATIVE INTENSITY',X0,YT-6,brassInk,6.5);
    if(s.ref)physText(g,'■ '+LIBRARY[s.ref].name.toUpperCase(),X1,YT-6,'#eac38a',5.5,'right');
    for(const f of [.25,.5,.75,1]){const y=YB-(YB-YT)*f;physLine(g,X0,y,X1,y,'#88b6a622',.6);}
    physLine(g,X0,YB,X1,YB,'#9fc8b8',.8);
    for(let m=AXIS[0];m<=AXIS[1];m+=10){const x=X(m);physLine(g,x,YB,x,YB+(m%50===0?3.5:2),'#9fc8b8',.6);if((m%50===0||m===10)&&m<AXIS[1]-10)physText(g,String(m),x,YB+10,paperInk,6,'center');}
    physText(g,'m/z',X1,YB+10,paperInk,6,'right');
    const cut=mzMax();
    if(cut<AXIS[1]){g.fillStyle='rgba(240,160,110,.10)';g.fillRect(X(cut),YT,X1-X(cut),YB-YT);physText(g,'BEYOND 1.0 T',X1-2,YT+8,'#f0b48a',5.5,'right');}
    sticks(g,X0,X1,AXIS[0],AXIS[1],YT,YB);
    trace(g,X0,X1,AXIS[0],AXIS[1],YT,YB,scale,'#8fddd0',1.1);
    if(scanning){const x=X(scanMz);physLine(g,x,YT,x,YB,'rgba(255,226,168,.7)',.8);}
    if(sel!==null&&hasData()){const x=X(sel);physLine(g,x,YT,x,YB,'rgba(255,226,168,.5)',.6);g.beginPath();g.moveTo(x-3,YT-1);g.lineTo(x+3,YT-1);g.lineTo(x,YT+3);g.closePath();g.fillStyle='#ffe2a8';g.fill();}
    if(!hasData())physText(g,'PRESS “SCAN THE SAMPLE” TO SWEEP THE MAGNET',(X0+X1)/2,(YT+YB)/2,'#d3d9be',6.5,'center');
  }
  function drawLoupe(g){
    const c=scanning?scanMz:sel??basePeak();
    g.fillStyle='rgba(8,28,30,.75)';g.fillRect(LX0,LY0,LX1-LX0,LY1-LY0);g.strokeStyle='#739d8b80';g.lineWidth=.6;g.strokeRect(LX0,LY0,LX1-LX0,LY1-LY0);
    if(c===null){physText(g,'LOUPE · TAP A PEAK',(LX0+LX1)/2,(LY0+LY1)/2+2,'#9fb7a9',6,'center');return;}
    const a=Math.round(c)-LOUPE,b=Math.round(c)+LOUPE,y0=LY0+9,y1=LY1-8;
    physText(g,'LOUPE · m/z '+a+'–'+b,LX0+3,LY0+7,brassInk,5.5);
    for(let m=a;m<=b;m++){const x=LX0+(LX1-LX0)*(m-a)/(b-a);physLine(g,x,y1,x,y1+(m%5===0?3:1.5),'#9fc8b8',.5);if(m%2===0)physText(g,String(m),x,y1+7.5,paperInk,4.8,'center');}
    let peak=25;for(let i=binOf(a);i<=binOf(b);i++)if(i>=0&&i<NBIN&&data[i]>peak)peak=data[i];
    sticks(g,LX0,LX1,a,b,y0,y1,true);
    trace(g,LX0,LX1,a,b,y0,y1,peak,'#a9ffe9',1.2);
    physText(g,'×'+Math.max(1,Math.round(top()/peak)),LX1-3,LY0+7,glassInk,5.5,'right');
  }
  function draw(g){
    drawSchematic(g,anim);drawLoupe(g);drawSpectrum(g);
  }
  function selectAt(p){
    if(p.y<YT-4||p.y>YB+12||p.x<X0-4||p.x>X1+4)return false;
    const mz=clamp(MZ(p.x),AXIS[0],AXIS[1]);
    sel=hasData()?snap(mz):Math.round(mz);
    if(!scanning)park=Math.min(sel,mzMax());
    lastChange=performance.now();update();return true;
  }
  return {hint:'Scan the sample, then tap a peak',draw,update,
    down(p){
      if(selectAt(p))return;
      // Tapping a station on the schematic jumps to its dial in the terminal.
      const hit=[['detector',SX-12,DY-11,60,18],['source',-144,EY-11,22,36],['accel',-121,EY-12,26,36],['magnet',EX-2,EY-RD-2,RD+50,RD+13]].find(([,x,y,w,h])=>p.x>=x&&p.x<=x+w&&p.y>=y&&p.y<=y+h);
      if(hit)focusControl(hit[0]);
      return false;
    },
    move(p){selectAt(p);},up(){},cancel(){},
    running:()=>scanning||performance.now()-lastChange<2500||performance.now()-focusAt<2600,
    advance(dt){
      anim+=dt*8;
      if(!scanning)return;
      const span=Math.log(AXIS[1]/AXIS[0]),from=scanMz;scanT+=dt;
      scanMz=Math.min(AXIS[0]*Math.exp(span*scanT/s.scan),mzMax());
      fill(from,scanMz);
      if(scanMz>=mzMax()-1e-9)stopScan();
      else update();
    },
    evidence:()=>sample().title+' · '+(scanned?scanned.ee+' eV, '+scanned.kv.toFixed(1)+' kV, slit '+scanned.slit.toFixed(2)+' mm, '+scanned.scan+' s sweep · base peak m/z '+(basePeak()!==null?fmtMz(basePeak()):'—'):'not yet scanned')+(s.ref?' · overlay: '+LIBRARY[s.ref].name:'')+'.'};
}
