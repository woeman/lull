// Biology station: 3D animal and plant cells, the DNA double helix with
// transcription and translation of a real gene, and a kelp forest food web.
// Loaded with station-gl.js the first time the station opens.
//
// Sources
//  Cell structures and functions: OpenStax Biology 2e (Clark, Douglas and Choi), ch. 4, CC BY 4.0.
//  DNA structure and the genetic code: OpenStax Biology 2e ch. 14 and 15; standard genetic code (NCBI translation table 1).
//  Gene: human HBB (haemoglobin subunit beta), NCBI RefSeq NM_000518, start of the coding sequence; sickle-cell variant c.20A>T (Glu6Val).
//  Food web: OpenStax Biology 2e ch. 46 (energy transfer between trophic levels);
//    sea otters and kelp: J. A. Estes and J. F. Palmisano (1974), Science 185:1058-1060.
(globalThis.lullStations??={}).biology=(()=>{
  const TURN=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  // Organelles: positions in a cell of radius 1. kind: sphere, glass, capsule, stack, er, dots, pair.
  const ORGANELLES={
    'Plasma membrane':{text:'A thin, flexible double layer of phospholipids with proteins set in it. It controls what enters and leaves the cell.',cells:['animal','plant']},
    'Cell wall':{text:'A rigid layer of cellulose outside the membrane that supports the cell and protects it. Plant cells have one; animal cells do not.',cells:['plant']},
    'Nucleus':{text:'Holds the cell’s DNA, wrapped in a double membrane with pores, and directs the cell’s activity. Inside, the nucleolus assembles ribosomes.',cells:['animal','plant']},
    'Nucleolus':{text:'A dense region inside the nucleus where ribosomal RNA is made and ribosome parts are assembled.',cells:['animal','plant']},
    'Ribosomes':{text:'Tiny machines that read messenger RNA and join amino acids into proteins. They float free or sit on the rough ER.',cells:['animal','plant']},
    'Rough endoplasmic reticulum':{text:'Folded membranes studded with ribosomes. Proteins made here are folded and modified, then sent on to membranes or out of the cell.',cells:['animal','plant']},
    'Smooth endoplasmic reticulum':{text:'Tubes without ribosomes that make lipids, break down some toxins and store calcium.',cells:['animal','plant']},
    'Golgi apparatus':{text:'A stack of flattened sacs that sorts, modifies and packages proteins and lipids into vesicles, like a post office.',cells:['animal','plant']},
    'Mitochondria':{text:'Carry out cellular respiration, releasing energy from food as ATP. They have their own DNA, a clue that they began as bacteria.',cells:['animal','plant']},
    'Lysosomes':{text:'Small sacs of digestive enzymes that break down worn-out parts, food particles and invading bacteria. Typical of animal cells.',cells:['animal']},
    'Vesicles':{text:'Small membrane bubbles that carry materials around the cell and to the surface.',cells:['animal','plant']},
    'Centrosome':{text:'Organises the cell’s microtubules. In animal cells it holds a pair of centrioles, which help pull chromosomes apart when the cell divides.',cells:['animal']},
    'Chloroplasts':{text:'Carry out photosynthesis, using the green pigment chlorophyll to capture light energy and make sugar from carbon dioxide and water. Like mitochondria, they have their own DNA.',cells:['plant']},
    'Central vacuole':{text:'A large sac of water and dissolved substances. Its pressure against the cell wall keeps the plant firm; when it shrinks, plants wilt.',cells:['plant']}
  };
  // DNA: start of the coding sequence of human HBB (NM_000518), 31 codons.
  const HBB='ATGGTGCATCTGACTCCTGAGGAGAAGTCTGCCGTTACTGCCCTGTGGGGCAAGGTGAACGTGGATGAAGTTGGTGGTGAGGCCCTGGGCAGG';
  const CODE='FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
  const AMINO={A:'Alanine',R:'Arginine',N:'Asparagine',D:'Aspartic acid',C:'Cysteine',Q:'Glutamine',E:'Glutamic acid',G:'Glycine',H:'Histidine',I:'Isoleucine',L:'Leucine',K:'Lysine',M:'Methionine',F:'Phenylalanine',P:'Proline',S:'Serine',T:'Threonine',W:'Tryptophan',Y:'Tyrosine',V:'Valine','*':'Stop'};
  const BASES={A:['Adenine',[.36,.86,.45],'T'],T:['Thymine',[.95,.40,.36],'A'],G:['Guanine',[1,.82,.32],'C'],C:['Cytosine',[.40,.62,1],'G']};
  const translate=codon=>CODE['TCAG'.indexOf(codon[0])*16+'TCAG'.indexOf(codon[1])*4+'TCAG'.indexOf(codon[2])];
  // Kelp forest food web (North Pacific). level 0 producers ... 4 apex; 5 decomposers.
  const SPECIES={
    'Giant kelp':{level:0,x:-.45,color:[.45,.62,.25],text:'A brown alga that can grow over 30 cm a day, forming underwater forests that shelter hundreds of species.'},
    'Phytoplankton':{level:0,x:.45,color:[.35,.75,.45],text:'Microscopic drifting algae that make much of the ocean’s food by photosynthesis.'},
    'Sea urchins':{level:1,x:-.62,color:[.55,.35,.65],text:'Spiny grazers that feed on kelp. Without predators they can multiply and strip a forest bare, leaving an urchin barren.'},
    'Abalone':{level:1,x:-.18,color:[.75,.62,.50],text:'Large sea snails that graze on drifting pieces of kelp.'},
    'Zooplankton':{level:1,x:.45,color:[.65,.80,.95],text:'Tiny drifting animals such as copepods and krill that eat phytoplankton.'},
    'Sunflower sea star':{level:2,x:-.45,color:[.95,.55,.30],text:'A fast, many-armed predator of urchins and abalone. Since 2013 a wasting disease has killed most of them along the Pacific coast, and urchin numbers have soared.'},
    'Rockfish':{level:2,x:.40,color:[.85,.45,.35],text:'Fish that shelter in the kelp and eat zooplankton and smaller animals.'},
    'Sea otter':{level:3,x:-.35,color:[.62,.48,.36],text:'Eats urchins, abalone and crabs. By keeping urchins in check, otters protect the kelp: a keystone species.'},
    'Harbour seal':{level:3,x:.40,color:[.58,.60,.62],text:'Hunts fish such as rockfish in and around the kelp.'},
    'Orca':{level:4,x:0,color:[.25,.28,.32],text:'The top predator. In the Aleutian Islands, orcas that began eating sea otters in the 1990s let urchins spread and the kelp decline.'},
    'Decomposers':{level:5,x:0,color:[.62,.55,.42],text:'Bacteria and other decomposers break down dead plants, animals and waste, returning nutrients that the kelp and plankton need.'}
  };
  const EATS=[['Giant kelp','Sea urchins'],['Giant kelp','Abalone'],['Phytoplankton','Zooplankton'],['Sea urchins','Sunflower sea star'],['Abalone','Sunflower sea star'],
    ['Sea urchins','Sea otter'],['Abalone','Sea otter'],['Zooplankton','Rockfish'],['Rockfish','Harbour seal'],['Harbour seal','Orca'],['Sea otter','Orca']];
  const LEVELS=['Producers','Primary consumers','Secondary consumers','Tertiary consumers','Apex predator'];

  function mount(api){
    const {box,action}=api,kit=globalThis.lullStationGL,renderer=kit.make(),flatView=kit.flatView();
    const state={view:'cell',cell:'animal',yaw:.6,pitch:-.35,zoom:1,idle:0,organelle:'Nucleus',offset:0,variant:false,bp:null,spin:true,species:'Sea otter',otters:true};
    let canvas=null,hits=[],size=[1,1],infoBox=null,dnaBox=null;
    const repaint=()=>api.repaint();
    function rail(){
      const c=api.controls;c.replaceChildren();
      for(const [key,label] of [['cell','Cells'],['dna','DNA and genes'],['eco','Food web']]){
        const b=action(label,()=>{if(state.view!==key)api.fade(()=>{state.view=key;build();});});b.dataset.biology=key;b.setAttribute('aria-pressed',String(state.view===key));c.append(b);
      }
    }
    function credit(html){const p=box('p','physics-note');p.innerHTML=html;return p;}
    const OPENSTAX='<a href="https://openstax.org/details/books/biology-2e" target="_blank" rel="noopener">OpenStax Biology 2e</a> (CC BY 4.0)';
    function build(){
      rail();
      api.dossier('Biology',{cell:'Cells',dna:'DNA and genes',eco:'A kelp forest food web'}[state.view],'<div class="physics-record astro-record"></div>');
      const panel=api.dossierEl.querySelector('.astro-record');
      ({cell:panelCell,dna:panelDna,eco:panelEco})[state.view](panel);
      const hint={cell:(state.cell==='animal'?'Animal':'Plant')+' cell · drag to turn, tap a part',dna:'DNA double helix · drag to turn, tap a base pair',eco:'Kelp forest · tap a species'}[state.view];
      api.label(hint);
      const draw={cell:drawCell,dna:drawDna,eco:drawEco}[state.view];
      const FLAT=state.view==='eco';if(state.view!==flatView.for){Object.assign(flatView,kit.flatView(),{for:state.view});}
      canvas=api.projection('station-view biology',hint,(g,w,h,t)=>{
        size=[w,h];if(FLAT){g.save();g.translate(-w/2,-h/2);kit.flatPaint(g,w,h,t,renderer,flatView,(W,H,tt)=>draw(W,H,tt));g.restore();return;}
        size=[w,h];renderer.begin(w,h,Math.min(2,devicePixelRatio||1));
        g.save();g.translate(-w/2,-h/2);const overlay=draw(w,h,t);renderer.end();g.drawImage(renderer.canvas,0,0,w,h);overlay?.(g);g.restore();
      });
      canvas.tabIndex=0;
      const rotates=state.view!=='eco';
      const tapAt=(x,y)=>{let best=null,bd=Infinity;for(const hit of hits){const d=Math.hypot(hit.x-x,hit.y-y)-hit.r;if(d<bd||(d===bd&&hit.z>best.z)){bd=d;best=hit;}}if(best&&bd<12)best.pick();};
      if(FLAT){kit.flatGestures(canvas,flatView,{repaint,tap:tapAt,turn:null});return;}
      kit.gestures(canvas,{repaint,
        turn:rotates?(dx,dy)=>{state.yaw+=dx*.01;state.pitch=clamp(state.pitch+dy*.008,-1.3,1.3);state.idle=performance.now();}:null,
        zoom:rotates?f=>{state.zoom=clamp(state.zoom*f,.6,3);}:null,
        tap:tapAt});
    }
    const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
    function camera(w,h,scale){
      if(!still()&&performance.now()-state.idle>5000)state.yaw+=.0025;
      const cy=Math.cos(state.yaw),sy=Math.sin(state.yaw),cp=Math.cos(state.pitch),sp=Math.sin(state.pitch),S=scale*state.zoom,cx=w/2,cyy=h*.46;
      return ([x,y,z])=>{const x1=x*cy+z*sy,z1=-x*sy+z*cy,y1=y*cp-z1*sp,z2=y*sp+z1*cp,k=3.4/(3.4-z2);return [cx+x1*S*k,cyy-y1*S*k,z2,S*k];};
    }

    // ---- Cells ----
    function panelCell(panel){
      const row=box('div','physics-buttons');
      for(const [key,text] of [['animal','Animal cell'],['plant','Plant cell']]){const b=action(text,()=>{state.cell=key;if(!ORGANELLES[state.organelle].cells.includes(key))state.organelle='Nucleus';api.fade(build);});b.setAttribute('aria-pressed',String(state.cell===key));row.append(b);}
      panel.append(row);
      const pick=box('select','');pick.setAttribute('aria-label','Choose a structure');
      for(const [name,o] of Object.entries(ORGANELLES))if(o.cells.includes(state.cell))pick.append(new Option(name,name));
      pick.value=state.organelle;pick.onchange=()=>{state.organelle=pick.value;showOrganelle();repaint();};
      const label=box('label','physics-range');label.append(box('span','','Structure'),pick);panel.append(label);
      infoBox=box('div','astro-info');panel.append(infoBox);
      panel.append(box('p','physics-note',state.cell==='animal'?'Most animal cells are about 10 to 30 micrometres across, too small to see without a microscope. Parts are simplified and not to scale.':'Plant cells are often 10 to 100 micrometres long. Unlike animal cells they have a cell wall, chloroplasts and a large central vacuole. Parts are simplified and not to scale.'));
      panel.append(credit('Structures and functions: '+OPENSTAX+', chapter 4.'));
      showOrganelle();
    }
    function showOrganelle(){
      if(!infoBox)return;const o=ORGANELLES[state.organelle];const pick=api.dossierEl.querySelector('select');if(pick)pick.value=state.organelle;
      infoBox.replaceChildren(box('h3','astro-name',state.organelle),box('p','physics-guide',o.text));
      infoBox.append(box('p','physics-note','Found in: '+o.cells.map(c=>c==='animal'?'animal cells':'plant cells').join(' and ')+'.'));
      api.note('organelle:'+state.organelle,state.organelle);
    }
    // Deterministic layout so the cell looks the same on every visit.
    function layout(plant){
      let seed=plant?7:3;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
      const inCell=(r=.78)=>{for(;;){const p=[rnd()*2-1,rnd()*2-1,rnd()*2-1];if(Math.hypot(...p)<1&&Math.hypot(p[0]+.12,p[1]-.05,p[2])>.48){const k=r;return [p[0]*k*(plant?1.25:1),p[1]*k,p[2]*k];}}};
      const items=[];
      const nucleus=plant?[-.55,.1,.2]:[-.1,.05,0];
      items.push({name:'Nucleus',type:'glass',p:nucleus,r:.30,color:[.62,.52,.95]});
      items.push({name:'Nucleolus',type:'sphere',p:[nucleus[0]+.06,nucleus[1]+.04,nucleus[2]],r:.10,color:[.45,.32,.75],kind:'cell'});
      // Rough ER: folded sheets around the nucleus.
      for(let k=0;k<4;k++){const pts=[];const r=.40+k*.06;for(let i=0;i<=40;i++){const a=-.9+i/40*1.9,wav=.025*Math.sin(i*1.6);pts.push([nucleus[0]+Math.cos(a)*(r+wav),nucleus[1]+Math.sin(a)*(r+wav)*.9,nucleus[2]+.05*(k-1.5)]);}
        items.push({name:'Rough endoplasmic reticulum',type:'line',pts,width:2.6,color:[.55,.78,.95]});}
      for(let k=0;k<3;k++){const pts=[];for(let i=0;i<=30;i++){const a=2.3+i/30*1.3;pts.push([nucleus[0]+Math.cos(a)*(.44+k*.07),nucleus[1]+Math.sin(a)*(.44+k*.07),nucleus[2]-.15+.25*Math.sin(i*.5+k)]);}
        items.push({name:'Smooth endoplasmic reticulum',type:'line',pts,width:2.2,color:[.45,.85,.80]});}
      // Golgi: stacked arcs.
      const golgi=plant?[.05,-.35,.2]:[.42,-.25,.1];
      for(let k=0;k<5;k++){const pts=[];for(let i=0;i<=20;i++){const a=-.7+i/20*1.4;pts.push([golgi[0]+Math.sin(a)*.22,golgi[1]+k*.045-.1*Math.cos(a),golgi[2]+.05*Math.cos(a)]);}items.push({name:'Golgi apparatus',type:'line',pts,width:4.2-k*.3,color:[.98,.72,.45]});}
      // Mitochondria: capsules with folded inner membranes.
      for(let i=0;i<(plant?4:6);i++){const c=inCell(),a=rnd()*TURN,b=rnd()*TURN,len=.13;const d=[Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b)];
        items.push({name:'Mitochondria',type:'capsule',a:c.map((v,j)=>v-d[j]*len),b:c.map((v,j)=>v+d[j]*len),width:.085,color:[.95,.52,.35],inner:[1,.82,.6]});}
      if(plant)for(let i=0;i<7;i++){const c=inCell(.85),a=rnd()*TURN,b=rnd()*1-.5,len=.11;const d=[Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b)];
        items.push({name:'Chloroplasts',type:'capsule',a:c.map((v,j)=>v-d[j]*len),b:c.map((v,j)=>v+d[j]*len),width:.11,color:[.30,.68,.30],inner:[.6,.95,.5],stacks:true});}
      if(!plant){for(let i=0;i<4;i++)items.push({name:'Lysosomes',type:'sphere',p:inCell(),r:.05,color:[.85,.42,.62],kind:'cell'});
        const cs=[.25,.3,-.3];items.push({name:'Centrosome',type:'pair',p:cs,color:[.95,.9,.55]});}
      for(let i=0;i<6;i++)items.push({name:'Vesicles',type:'glass',p:[golgi[0]+(rnd()-.5)*.5,golgi[1]+(rnd()-.2)*.5,golgi[2]+(rnd()-.5)*.4],r:.035,color:[.95,.85,.6]});
      if(plant)items.push({name:'Central vacuole',type:'glass',p:[.32,.12,-.05],r:.48,color:[.45,.75,.95]});
      const ribo=[];for(let i=0;i<140;i++)ribo.push(inCell(.9));items.push({name:'Ribosomes',type:'dots',pts:ribo,color:[.85,.95,.85]});
      return {items,nucleus};
    }
    const layouts={};
    function drawCell(w,h,t){
      const plant=state.cell==='plant',L=layouts[state.cell]??=layout(plant),P=camera(w,h,Math.min(w,h)*(plant?.25:.36));
      hits=[];const back=[],front=[],strokes=[],points=[],spheres=[],sel=state.organelle;
      const lit=[-.4,.6,.7],on=name=>name===sel;
      // Outer boundary: a translucent membrane sphere for animal cells; a rounded box with a wall for plants.
      if(!plant){const c=P([0,0,0]);spheres.push({x:c[0],y:c[1],r:c[3]*1,kind:'glass',color:on('Plasma membrane')?[1,.85,.6]:[.55,.85,.78],alpha:.9,z:-9,seed:2});
        hits.push({x:c[0]+c[3]*.98,y:c[1],r:12,z:9,pick:()=>select('Plasma membrane')});hits.push({x:c[0]-c[3]*.98,y:c[1],r:12,z:9,pick:()=>select('Plasma membrane')});}
      else{
        const X=1.25,Y=.8,Z=.8,v=[];for(const sx of [-1,1])for(const sy of [-1,1])for(const sz of [-1,1])v.push(P([sx*X,sy*Y,sz*Z]));
        const faces=[[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]];
        for(const f of faces){const pts=f.map(i=>[v[i][0],v[i][1]]),z=f.reduce((a,i)=>a+v[i][2],0)/4;(z<0?back:front).push({points:pts,color:[.35,.55,.30,z<0?.22:.07],pattern:9});}
        const edges=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
        for(const [a,b] of edges)strokes.push({points:[[v[a][0],v[a][1]],[v[b][0],v[b][1]]],color:on('Cell wall')?[1,.88,.6,.95]:[.55,.85,.45,.8],width:on('Cell wall')?4:3});
        for(const i of [0,3,5,6])hits.push({x:v[i][0],y:v[i][1],r:14,z:9,pick:()=>select('Cell wall')});
        const m=[];for(const sx of [-1,1])for(const sy of [-1,1])for(const sz of [-1,1])m.push(P([sx*X*.95,sy*Y*.93,sz*Z*.93]));
        for(const [a,b] of edges)strokes.push({points:[[m[a][0],m[a][1]],[m[b][0],m[b][1]]],color:on('Plasma membrane')?[1,.88,.6,.9]:[.6,.9,.8,.45],width:1.4});
        hits.push({x:m[1][0],y:(m[1][1]+m[0][1])/2,r:10,z:9,pick:()=>select('Plasma membrane')});
      }
      renderer.fills(back);renderer.spheres(spheres.splice(0));
      // Interior, painted back to front.
      const draws=[];
      for(const it of L.items){
        const hi=on(it.name);
        if(it.type==='sphere'||it.type==='glass'){const p=P(it.p);draws.push([p[2],()=>renderer.spheres([{x:p[0],y:p[1],r:it.r*p[3],kind:it.type==='glass'?'glass':it.kind,color:hi?[1,.85,.55]:it.color,light:lit,alpha:it.type==='glass'?.95:1,seed:3,glow:hi?1.35:1}])]);hits.push({x:p[0],y:p[1],r:Math.max(5,it.r*p[3]),z:p[2],pick:()=>select(it.name)});}
        else if(it.type==='line'){const pts=it.pts.map(P),z=pts.reduce((a,p)=>a+p[2],0)/pts.length;draws.push([z,()=>renderer.strokes([{points:pts.map(p=>[p[0],p[1]]),color:hi?[1,.85,.55,.95]:[...it.color,.85],width:it.width*(pts[0][3]/200+.5)}])]);
          const m=pts[Math.floor(pts.length/2)];hits.push({x:m[0],y:m[1],r:8,z:m[2],pick:()=>select(it.name)});
          if(it.name==='Rough endoplasmic reticulum')for(let i=0;i<pts.length;i+=3)points.push({x:pts[i][0],y:pts[i][1],size:4,color:[.85,.95,.85,.8]});}
        else if(it.type==='capsule'){const a=P(it.a),b=P(it.b),z=(a[2]+b[2])/2,wd=it.width*a[3];
          draws.push([z,()=>{renderer.strokes([{points:[[a[0],a[1]],[b[0],b[1]]],color:hi?[1,.85,.55,1]:[...it.color,1],width:wd}]);
            const inner=[];const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len;
            if(it.stacks){for(let k=-2;k<=2;k++){const cx=(a[0]+b[0])/2+dx*k*.18,cy=(a[1]+b[1])/2+dy*k*.18;inner.push({points:[[cx-nx*wd*.3,cy-ny*wd*.3],[cx+nx*wd*.3,cy+ny*wd*.3]],color:[...it.inner,.9],width:Math.max(1.5,wd*.16)});}}
            else{const zig=[];for(let k=0;k<=8;k++){const s=.12+.76*k/8,o=(k%2?.28:-.28)*wd;zig.push([a[0]+dx*s+nx*o,a[1]+dy*s+ny*o]);}inner.push({points:zig,color:[...it.inner,.85],width:1.2});}
            renderer.strokes(inner);}]);
          hits.push({x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,r:Math.max(6,wd*.6),z,pick:()=>select(it.name)});}
        else if(it.type==='pair'){const c=P(it.p),u=P([it.p[0]+.07,it.p[1],it.p[2]]),v=P([it.p[0],it.p[1]+.07,it.p[2]+.04]);
          draws.push([c[2],()=>renderer.strokes([{points:[[2*c[0]-u[0],2*c[1]-u[1]],[u[0],u[1]]],color:hi?[1,.85,.55,1]:[...it.color,.95],width:5},{points:[[c[0],c[1]+6],[v[0],v[1]+6]],color:hi?[1,.85,.55,1]:[...it.color,.95],width:5}])]);
          hits.push({x:c[0],y:c[1],r:9,z:c[2],pick:()=>select(it.name)});}
        else if(it.type==='dots'){for(const q of it.pts){const p=P(q);points.push({x:p[0],y:p[1],size:hi?6:4,color:hi?[1,.88,.6,1]:[...it.color,.55]});}hits.push({x:P(it.pts[0])[0],y:P(it.pts[0])[1],r:6,z:0,pick:()=>select(it.name)});}
      }
      draws.sort((a,b)=>a[0]-b[0]).forEach(d=>d[1]());
      renderer.points(points);renderer.fills(front);renderer.strokes(strokes);
      return g=>{
        const n=P(L.nucleus);kit.labels(g,[[sel,w/2,h*.93,true]]);
        if(sel==='Nucleus'||sel==='Nucleolus'){g.strokeStyle='rgba(255,224,168,.8)';g.setLineDash([3,4]);g.beginPath();g.arc(n[0],n[1],.32*n[3],0,TURN);g.stroke();g.setLineDash([]);}
      };
    }
    function select(name){state.organelle=name;showOrganelle();repaint();}

    // ---- DNA ----
    function sequence(){return state.variant?HBB.slice(0,19)+'T'+HBB.slice(20):HBB;}
    function panelDna(panel){
      panel.append(box('p','physics-guide','DNA is two strands wound into a double helix. Each base pairs with its partner across the middle: adenine with thymine, guanine with cytosine. The order of bases spells out genes.'));
      const label=box('label','physics-range'),cap=box('span',''),out=box('output','');cap.append(box('span','','Codon along the gene'),out);
      const range=box('input','');range.type='range';range.min=0;range.max=HBB.length/3-1;range.step=1;range.value=state.offset;
      range.oninput=()=>{state.offset=Number(range.value);state.bp=null;showDna();repaint();};label.append(cap,range);panel.append(label);
      dnaBox=box('div','astro-info');panel.append(dnaBox);
      const row=box('div','physics-buttons');
      const v=action('Sickle-cell variant',()=>{state.variant=!state.variant;v.setAttribute('aria-pressed',String(state.variant));state.offset=6;range.value=6;state.bp=null;showDna();repaint();});
      v.setAttribute('aria-pressed',String(state.variant));row.append(v);panel.append(row);
      panel.append(box('p','physics-note','B-form DNA is about 2 nanometres wide and makes one full turn every 10.5 base pairs. Each base pair is held by hydrogen bonds: two between A and T, three between G and C.'));
      panel.append(credit('Gene: human <a href="https://www.ncbi.nlm.nih.gov/nuccore/NM_000518" target="_blank" rel="noopener">HBB, NCBI NM_000518</a>, the start of the coding sequence for the beta chain of haemoglobin. Genetic code: standard table. Background: '+OPENSTAX+', chapters 14 and 15.'));
      showDna();
    }
    function showDna(){
      if(!dnaBox)return;const seq=sequence(),i=state.offset,codon=seq.slice(i*3,i*3+3),aa=translate(codon);
      const out=api.dossierEl.querySelector('.physics-range output');if(out)out.textContent=(i+1)+' of '+HBB.length/3;
      dnaBox.replaceChildren();
      if(state.bp!==null){const b=seq[state.bp],[name,,pair]=BASES[b];dnaBox.append(box('h3','astro-name',name+' – '+BASES[pair][0]),box('p','physics-guide',(b==='A'||b==='T'?'An A–T pair is held by two hydrogen bonds.':'A G–C pair is held by three hydrogen bonds, so it is a little stronger.')+' Base '+(state.bp+1)+' of the sequence shown.'));api.note('dna:pair-'+(b==='A'||b==='T'?'AT':'GC'),b==='A'||b==='T'?'A–T base pair':'G–C base pair');}
      dnaBox.append(box('h3','astro-name','Codon '+(i+1)+': '+codon+' → '+AMINO[aa]));
      const mrna=codon.replace(/T/g,'U');
      dnaBox.insertAdjacentHTML('beforeend',api.facts({'DNA (coding strand)':codon,'Messenger RNA':mrna,'Amino acid':AMINO[aa]+' ('+aa+')'}));
      const prot=[];for(let k=0;k<seq.length/3;k++)prot.push(translate(seq.slice(k*3,k*3+3)));
      const p=box('p','dna-protein');p.setAttribute('aria-label','Protein so far: '+prot.join(''));
      prot.forEach((a,k)=>{const s=box('span',k===i?'is-on':'',a);if(state.variant&&k===6)s.classList.add('is-variant');p.append(s);});
      dnaBox.append(box('p','physics-note','Transcription copies the gene into messenger RNA, with U (uracil) in place of T. Ribosomes then read the RNA three bases at a time; each codon adds one amino acid to the protein. The first 31 amino acids of beta-globin:'),p);
      if(state.variant)dnaBox.append(box('p','physics-guide','In the sickle-cell variant a single A becomes T in codon 7, so GAG (glutamic acid) becomes GTG (valine). This one change makes haemoglobin stick together when oxygen is low, bending red blood cells into a sickle shape.'));
      api.note(state.variant?'dna:sickle':'dna:codon','DNA: '+(state.variant?'sickle-cell variant':'reading codons'));
    }
    function drawDna(w,h,t){
      if(!still()&&performance.now()-state.idle>3000)state.yaw+=.012;
      // B-DNA proportions: 2 nm wide, 0.34 nm per base pair, 10.5 base pairs per turn.
      const seq=sequence(),shown=33,start=clamp(state.offset*3-15,0,seq.length-shown),R=1,rise=2*R*.34/2;
      const len=(shown-1)*rise,S=Math.min(w*.76/len,h*.28/R),cx=w/2,cy=h*.44,tilt=clamp(state.pitch,-.6,.6)*.5;
      const strokes=[],points=[],draws=[];hits=[];
      // Drag turns the helix about its own axis (horizontal on screen).
      const strand=(i,phase)=>{const a=i*TURN/10.5+phase+state.yaw;return [(i-(shown-1)/2)*rise,Math.cos(a)*R,Math.sin(a)*R];};
      const H=([x,y,z])=>{const y1=y*Math.cos(tilt)-z*Math.sin(tilt),z1=y*Math.sin(tilt)+z*Math.cos(tilt),k=9/(9-z1);return [cx+x*S*k,cy-y1*S*k,z1/R*.5,S*k];};
      for(const [phase,col] of [[0,[.55,.92,.85]],[2.6,[.80,.70,1]]]){
        const pts=[];for(let s=0;s<=(shown-1)*6;s++){const p=H(strand(s/6,phase));pts.push([p[0],p[1],.3+.65*(p[2]+.5)]);}
        strokes.push({points:pts.map(p=>[p[0],p[1],clamp(p[2],.25,1)]),color:[...col,1],width:5});
      }
      for(let i=0;i<shown;i++){
        const k=start+i,b=seq[k],pair=BASES[b][2],A=H(strand(i,0)),B=H(strand(i,2.6)),M=[(A[0]+B[0])/2,(A[1]+B[1])/2],z=(A[2]+B[2])/2;
        const inCodon=Math.floor(k/3)===state.offset,on=state.bp===k,alpha=.4+.55*clamp(z+.5,0,1);
        draws.push([z,{points:[[A[0],A[1]],M],color:[...(on?[1,.95,.75]:BASES[b][1]),alpha],width:inCodon?7:5},{points:[M,[B[0],B[1]]],color:[...(on?[1,.95,.75]:BASES[pair][1]),alpha],width:inCodon?7:5}]);
        points.push({x:A[0],y:A[1],size:9,color:[.85,1,.95,.9]},{x:B[0],y:B[1],size:9,color:[.9,.85,1,.9]});
        hits.push({x:M[0],y:M[1],r:8,z,pick:()=>{state.bp=k;state.offset=Math.floor(k/3);const r=api.dossierEl.querySelector('input[type=range]');if(r)r.value=state.offset;showDna();repaint();}});
      }
      draws.sort((a,b)=>a[0]-b[0]);renderer.strokes(draws.flatMap(d=>[d[1],d[2]]));renderer.strokes(strokes);renderer.points(points);
      return g=>{
        // Sequence strip with the current codon.
        g.font='600 13px ui-monospace, SFMono-Regular, Menlo, monospace';g.textBaseline='middle';
        const y=h*.86,cw=Math.min(15,(w-40)/shown),x0=w/2-cw*shown/2;
        for(let i=0;i<shown;i++){const k=start+i,b=seq[k],inCodon=Math.floor(k/3)===state.offset;g.fillStyle=inCodon?'#ffe0a8':'rgb('+BASES[b][1].map(v=>Math.round(v*230)).join(',')+')';g.textAlign='center';g.fillText(b,x0+cw*(i+.5),y);
          if(k%3===0){g.fillStyle='rgba(214,244,230,.3)';g.fillRect(x0+cw*i,y+10,1,4);}}
        g.font='10px ui-monospace, monospace';g.fillStyle='rgba(214,244,230,.75)';g.fillText('Coding strand, bases '+(start+1)+' to '+(start+shown),w/2,y+22);
      };
    }

    // ---- Food web ----
    function panelEco(panel){
      panel.append(box('p','physics-guide','Arrows show energy flowing from food to feeder. Producers capture sunlight; each step up keeps only about 10% of the energy, so there are far fewer predators than plants. The bands on the left show how much of the producers’ energy reaches each level.'));
      const pick=box('select','');pick.setAttribute('aria-label','Choose a species');for(const name of Object.keys(SPECIES))pick.append(new Option(name,name));
      pick.value=state.species;pick.onchange=()=>{state.species=pick.value;showSpecies();repaint();};
      const label=box('label','physics-range');label.append(box('span','','Species'),pick);panel.append(label);
      infoBox=box('div','astro-info');panel.append(infoBox);
      const row=box('div','physics-buttons');const o=action('Remove sea otters',()=>{state.otters=!state.otters;o.setAttribute('aria-pressed',String(!state.otters));showSpecies();repaint();});o.setAttribute('aria-pressed',String(!state.otters));row.append(o);panel.append(row);
      panel.append(credit('Energy transfer: '+OPENSTAX+', chapter 46. Sea otters and kelp: Estes and Palmisano (1974), <i>Science</i> 185:1058. The web is simplified; each species has more links.'));
      showSpecies();
    }
    function showSpecies(){
      if(!infoBox)return;const s=SPECIES[state.species];const pick=api.dossierEl.querySelector('select');if(pick)pick.value=state.species;
      infoBox.replaceChildren(box('h3','astro-name',state.species),box('p','physics-guide',s.text));
      const eats=EATS.filter(e=>e[1]===state.species).map(e=>e[0]),eaten=EATS.filter(e=>e[0]===state.species).map(e=>e[1]);
      infoBox.insertAdjacentHTML('beforeend',api.facts({'Role':s.level===5?'Decomposer':LEVELS[s.level],'Eats':s.level===0?'Makes its own food from sunlight':s.level===5?'Dead matter and waste':eats.join(', '),'Eaten by':eaten.join(', ')||'No regular predators here'}));
      if(!state.otters)infoBox.append(box('p','physics-guide','Without sea otters, urchins multiply and graze the kelp down to bare rock. Studies in the Aleutian Islands in the 1970s found thick kelp forests around islands with otters and urchin barrens where otters were absent: a trophic cascade.'));
      api.note('species:'+state.species,state.species);
    }
    function drawEco(w,h,t){
      hits=[];const top=h*.10,bottom=h*.78,cx=w/2,sx=Math.min(w*.42,h*.8),pos={};
      for(const [name,s] of Object.entries(SPECIES)){const y=s.level===5?h*.90:bottom-(bottom-top)*s.level/4;pos[name]=[cx+s.x*sx,y];}
      const scale=name=>{if(state.otters)return 1;if(name==='Sea urchins')return 1.7;if(name==='Giant kelp')return .45;if(name==='Sea otter')return 0;if(name==='Abalone')return 1.2;return 1;};
      const strokes=[],points=[],spheres=[],labels=[];
      // Energy pyramid bands behind the web.
      const fills=[];for(let l=0;l<5;l++){const y=bottom-(bottom-top)*l/4,half=sx*(1.15-l*.2);fills.push({points:[[cx-half,y-18],[cx+half,y-18],[cx+half,y+18],[cx-half,y+18]],color:[.25,.45,.40,.16],pattern:0});labels.push([['Producers','Primary','Secondary','Tertiary','Apex'][l]+' · '+[100,10,1,.1,.01][l]+'%',Math.max(12,cx-sx*1.18),y,false,true,'left']);}
      renderer.fills(fills);
      const r0=Math.min(w,h)*.035;
      for(const [a,b] of EATS){
        if(scale(a)===0||scale(b)===0)continue;
        const A=pos[a],B=pos[b],dx=B[0]-A[0],dy=B[1]-A[1],len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len;
        const s=[A[0]+ux*r0*1.2,A[1]+uy*r0*1.2],e=[B[0]-ux*r0*1.3,B[1]-uy*r0*1.3],on=a===state.species||b===state.species;
        strokes.push({points:[s,e],color:on?[1,.88,.6,.9]:[.6,.95,.82,.45],width:on?2.2:1.4});
        strokes.push({points:[[e[0]-ux*8-uy*5,e[1]-uy*8+ux*5],e,[e[0]-ux*8+uy*5,e[1]-uy*8-ux*5]],color:on?[1,.88,.6,.9]:[.6,.95,.82,.6],width:1.6});
        for(let k=0;k<2;k++){const f=(t*.25+k/2+a.length*.07)%1;points.push({x:s[0]+(e[0]-s[0])*f,y:s[1]+(e[1]-s[1])*f,size:6,color:[1,.86,.55,.85]});}
      }
      // Dead matter flows to the decomposers.
      const dec=pos['Decomposers'];for(const name of ['Giant kelp','Phytoplankton']){const A=pos[name];strokes.push({points:[[A[0],A[1]+r0*1.2],[dec[0]+(A[0]-dec[0])*.2,dec[1]-r0*1.2]],color:[.75,.65,.5,.35],width:1});}
      renderer.strokes(strokes);
      for(const [name,s] of Object.entries(SPECIES)){
        const k=scale(name),p=pos[name],on=name===state.species;if(k===0){labels.push([name+' (removed)',p[0],p[1],on,true]);continue;}
        spheres.push({x:p[0],y:p[1],r:r0*Math.sqrt(k),kind:'cell',color:on?[1,.85,.55]:s.color,light:[-.4,.6,.7],seed:name.length,glow:on?1.4:1});
        hits.push({x:p[0],y:p[1],r:r0*1.2,z:0,pick:()=>{state.species=name;showSpecies();repaint();}});
        labels.push([name,p[0],p[1]+r0*Math.sqrt(k)+14,on]);
      }
      renderer.spheres(spheres);renderer.points(points);
      const px=Math.round(Math.max(11,Math.min(14,w/62)));
      return g=>kit.labels(g,labels,'700 '+px+'px ui-monospace, SFMono-Regular, Menlo, monospace',{chip:true});
    }

    build();
    return {
      open(id){
        const [kind,...rest]=String(id).split(':'),key=rest.join(':');
        if(kind==='organelle'){state.view='cell';state.organelle=ORGANELLES[key]?key:'Nucleus';if(!ORGANELLES[state.organelle].cells.includes(state.cell))state.cell=ORGANELLES[state.organelle].cells[0];}
        else if(kind==='dna'){state.view='dna';state.variant=key==='sickle';if(state.variant)state.offset=6;}
        else if(kind==='species'){state.view='eco';state.species=SPECIES[key]?key:'Sea otter';}
        build();
      },
      get webgl(){return renderer.webgl;},
      dispose(){renderer.release();}
    };
  }
  // Trackable: structures, DNA topics (codons, sickle-cell, A–T and G–C pairs), species.
  return {mount,total:Object.keys(ORGANELLES).length+4+Object.keys(SPECIES).length,_test:{translate,HBB}};
})();
