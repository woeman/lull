// Geology station: plate tectonics on a globe, the rock layers of the Grand
// Canyon, the rock cycle and the geologic time scale. Loaded with
// geology-data.js and station-gl.js the first time the station opens.
//
// Sources
//  Plate boundaries: P. Bird (2003) An updated digital model of plate boundaries, PB2002,
//    via github.com/fraxen/tectonicplates (Hugo Ahlenius, Nordpil), Open Data Commons Attribution.
//  Earthquakes: USGS, 20 Largest Earthquakes in the World since 1900, plus the 2025 Kamchatka event (USGS parameters).
//  Volcanoes: Smithsonian Institution Global Volcanism Program (locations and types).
//  Grand Canyon layers: U.S. National Park Service, Grand Canyon rock layer articles and numeric ages.
//  Time scale: International Commission on Stratigraphy, International Chronostratigraphic Chart v2024/12 (ages unchanged at period level in v2026/06).
(globalThis.lullStations??={}).geology=(()=>{
  const RAD=Math.PI/180,TURN=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const fmt=new Intl.NumberFormat('en');
  const BOUNDARY={
    OSR:['divergent','Oceanic spreading ridge'],CRB:['divergent','Continental rift'],
    OTF:['transform','Oceanic transform fault'],CTF:['transform','Continental transform fault'],
    SUB:['convergent','Subduction zone'],OCB:['convergent','Oceanic convergent boundary'],CCB:['convergent','Continental collision zone']
  };
  const MOTION={
    divergent:{name:'Divergent',color:[.28,.72,1],text:'The plates move apart. Hot rock rises, melts as the pressure drops, and forms new crust: new ocean floor along mid-ocean ridges such as the Mid-Atlantic Ridge, or a widening rift valley on land such as the East African Rift.'},
    convergent:{name:'Convergent',color:[1,.26,.20],text:'The plates move together. Where ocean crust meets another plate it sinks into the mantle at a subduction zone, making deep trenches, chains of volcanoes and the largest earthquakes. Where two continents meet, neither sinks and the crust crumples into mountains such as the Himalaya.'},
    transform:{name:'Transform',color:[1,.86,.14],text:'The plates slide past each other sideways. Crust is neither made nor destroyed, but friction locks the plates until they slip in earthquakes, as along the San Andreas Fault.'}
  };
  const PLATE_LABELS={NA:[-100,48],PA:[-150,-5],AF:[18,2],AN:[60,-78],EU:[60,55],AU:[133,-25],SA:[-58,-15],SO:[44,-8],NZ:[-95,-17],IN:[78,14],SU:[110,2],PS:[134,18],AR:[46,23],CA:[-76,15],CO:[-95,8],SC:[-45,-57]};
  // Volcanoes: [name, country, lon, lat, type, setting, note]
  const VOLCANOES=[
    ['Kīlauea','United States (Hawaiʻi)',-155.287,19.421,'Shield volcano','Hotspot','One of the world’s most active volcanoes, built by runny basalt lava from the Hawaiian hotspot.'],
    ['Mauna Loa','United States (Hawaiʻi)',-155.608,19.475,'Shield volcano','Hotspot','The largest active volcano on Earth by volume, its gentle slopes built from countless lava flows.'],
    ['Yellowstone','United States',-110.67,44.43,'Caldera','Hotspot','A supervolcano that has produced three huge caldera-forming eruptions, about 2.1, 1.3 and 0.6 million years ago. Its heat drives geysers such as Old Faithful.'],
    ['Mount St. Helens','United States',-122.18,46.20,'Stratovolcano','Subduction zone','On 18 May 1980 its north flank collapsed in a landslide and sideways blast, lowering the summit by about 400 m.'],
    ['Popocatépetl','Mexico',-98.622,19.023,'Stratovolcano','Subduction zone','A frequently active volcano about 70 km from Mexico City.'],
    ['Parícutin','Mexico',-102.251,19.493,'Cinder cone','Subduction zone','Born in a cornfield in 1943 and erupted until 1952, letting geologists watch a volcano grow from nothing.'],
    ['Mont Pelée','France (Martinique)',-61.17,14.81,'Stratovolcano','Subduction zone','In 1902 a pyroclastic flow destroyed the town of Saint-Pierre, killing about 28,000 people.'],
    ['Cotopaxi','Ecuador',-78.436,-0.677,'Stratovolcano','Subduction zone','One of the highest active volcanoes, its glacier-covered cone can send mudflows (lahars) far down the valleys.'],
    ['Villarrica','Chile',-71.93,-39.42,'Stratovolcano','Subduction zone','One of the few volcanoes with a lava lake in its summit crater, above the subducting Nazca Plate.'],
    ['Eyjafjallajökull','Iceland',-19.633,63.633,'Stratovolcano','Mid-ocean ridge','Its 2010 ash cloud closed much of European airspace for days. Iceland sits on the Mid-Atlantic Ridge above a hotspot.'],
    ['Hekla','Iceland',-19.70,63.98,'Stratovolcano','Mid-ocean ridge','One of Iceland’s most active volcanoes, erupting about twenty times since the year 874.'],
    ['Vesuvius','Italy',14.426,40.821,'Stratovolcano','Subduction zone','Its eruption in the year 79 buried the Roman towns of Pompeii and Herculaneum.'],
    ['Etna','Italy',14.999,37.748,'Stratovolcano','Subduction zone','One of the most active volcanoes in the world and the highest in Europe outside the Caucasus.'],
    ['Stromboli','Italy',15.213,38.789,'Stratovolcano','Subduction zone','Nicknamed the Lighthouse of the Mediterranean for its near-constant small explosions, which give their name to Strombolian eruptions.'],
    ['Santorini','Greece',25.396,36.404,'Caldera','Subduction zone','Its huge Bronze Age (Minoan) eruption, about 3,600 years ago, left the flooded caldera ringed by today’s islands.'],
    ['Nyiragongo','Democratic Republic of the Congo',29.25,-1.52,'Stratovolcano','Rift','Its unusually fluid lava can flow very fast; it often holds a lava lake. It lies in the western branch of the East African Rift.'],
    ['Erta Ale','Ethiopia',40.67,13.60,'Shield volcano','Rift','A basalt shield in the Afar region, where Africa is splitting apart, with a long-lived lava lake.'],
    ['Ol Doinyo Lengai','Tanzania',35.914,-2.764,'Stratovolcano','Rift','The only active volcano known to erupt natrocarbonatite lava, which is black when it erupts, at only about 500–600 °C, and weathers white.'],
    ['Kilimanjaro','Tanzania',37.35,-3.07,'Stratovolcano','Rift','The highest mountain in Africa, a volcano built beside the East African Rift. It is not known to have erupted in historical times.'],
    ['Fuji','Japan',138.731,35.358,'Stratovolcano','Subduction zone','Japan’s highest mountain, a near-perfect cone that last erupted in 1707.'],
    ['Sakurajima','Japan',130.657,31.593,'Stratovolcano','Subduction zone','One of Japan’s most active volcanoes, facing the city of Kagoshima across the bay.'],
    ['Pinatubo','Philippines',120.35,15.13,'Stratovolcano','Subduction zone','Its 1991 eruption, one of the largest of the 20th century, put enough sulfur into the stratosphere to cool the globe by about 0.5 °C for a year or more.'],
    ['Merapi','Indonesia',110.446,-7.54,'Stratovolcano','Subduction zone','One of Indonesia’s most active volcanoes, known for glowing avalanches of hot rock and gas (pyroclastic flows).'],
    ['Krakatau','Indonesia',105.423,-6.102,'Caldera','Subduction zone','Its 1883 eruption was heard thousands of kilometres away and its tsunamis killed about 36,000 people. Anak Krakatau has grown in the caldera since 1927.'],
    ['Tambora','Indonesia',118.0,-8.25,'Stratovolcano','Subduction zone','The 1815 eruption was the largest in recorded history. Its ash and sulfur led to 1816, the Year Without a Summer.'],
    ['Hunga Tonga–Hunga Haʻapai','Tonga',-175.382,-20.536,'Submarine volcano','Subduction zone','Its 2022 explosion sent a pressure wave around the world several times and a plume into the mesosphere.'],
    ['Ruapehu','New Zealand',175.57,-39.28,'Stratovolcano','Subduction zone','The North Island’s highest peak, with a crater lake that can drain in dangerous lahars.'],
    ['Erebus','Antarctica',167.17,-77.53,'Stratovolcano','Rift','The southernmost active volcano on Earth, with a long-lived lava lake.']
  ];
  // Earthquakes: [place, date, magnitude, lon, lat]. USGS 20 largest since 1900, plus 2025 Kamchatka.
  const QUAKES=[
    ['Bio-Bio, Chile','1960-05-22',9.5,-73.41,-38.14],['Southern Alaska','1964-03-28',9.2,-147.34,60.91],
    ['Off the west coast of northern Sumatra','2004-12-26',9.1,95.98,3.30],['Near the east coast of Honshu, Japan','2011-03-11',9.1,142.37,38.30],
    ['Off the east coast of Kamchatka, Russia','1952-11-04',9.0,159.78,52.62],['Offshore Bio-Bio, Chile','2010-02-27',8.8,-72.90,-36.12],
    ['Near the coast of Ecuador','1906-01-31',8.8,-79.37,0.96],['Off the east coast of Kamchatka, Russia','2025-07-29',8.8,160.165,52.53],
    ['Rat Islands, Aleutian Islands, Alaska','1965-02-04',8.7,178.72,51.25],['Eastern Xizang–India border region','1950-08-15',8.6,96.45,28.36],
    ['Off the west coast of northern Sumatra','2012-04-11',8.6,93.06,2.33],['Northern Sumatra, Indonesia','2005-03-28',8.6,97.11,2.09],
    ['Andreanof Islands, Aleutian Islands, Alaska','1957-03-09',8.6,-175.63,51.50],['South of Alaska','1946-04-01',8.6,-162.83,53.49],
    ['Banda Sea','1938-02-01',8.5,131.61,-5.05],['Atacama, Chile','1922-11-11',8.5,-69.85,-28.29],['Kuril Islands','1963-10-13',8.5,149.48,44.87],
    ['Near the east coast of Kamchatka, Russia','1923-02-03',8.4,160.47,54.49],['Southern Sumatra, Indonesia','2007-09-12',8.4,101.37,-4.44],
    ['Near the coast of southern Peru','2001-06-23',8.4,-73.64,-16.27],['Off the east coast of Honshu, Japan','1933-03-02',8.4,144.59,39.21]
  ];
  // Grand Canyon, top to bottom. [name, age text, rock type, environment, note, colour, pattern, display thickness, cliff]
  const LAYERS=[
    ['Kaibab Formation','270 million years','Limestone with chert','A shallow sea, like today’s Persian Gulf','Forms the canyon rim. It is the youngest rock in the canyon walls, dated with the fossils of sponges, brachiopods and other sea life.',[.86,.80,.64],3,1,true],
    ['Toroweap Formation','275 million years','Limestone, sandstone and gypsum','The coast of a shallow sea, like the Persian Gulf','Gypsum forms where sea water evaporates in a hot, dry climate.',[.80,.72,.58],3,.8,false],
    ['Coconino Sandstone','280 million years','Sandstone','Coastal desert dunes, like the Arabian Desert','Sloping cross-beds are the fronts of ancient sand dunes. Fossil tracks of animals that walked across them are preserved.',[.93,.88,.72],1,1.1,true],
    ['Hermit Formation','285 million years','Red siltstone and mudstone','Rivers and swamps in a dry setting, like the Nile delta','Soft, red rock that erodes into a slope. Its iron-rich mud has washed down and stained the cliffs below.',[.72,.34,.24],2,.9,false],
    ['Supai Group','290 to 320 million years','Red sandstone and siltstone','Coastal lowlands and dune fields, like the coast of Namibia','Alternating ledges and slopes record a coastline that moved back and forth.',[.75,.39,.27],1,2,false],
    ['Redwall Limestone','340 million years','Limestone','A tropical sea, like the Java Sea','The limestone is grey inside; its red face is a stain from the layers above. It holds fossil corals, brachiopods and crinoids.',[.71,.43,.36],3,1.6,true],
    ['Temple Butte Formation','385 million years','Dolomite and limestone','Shallow sea and tidal channels','Fills channels cut into the Muav Formation, so it is thin and patchy.',[.63,.58,.62],8,.35,true],
    ['Muav Formation','504 million years','Limestone and dolomite','A tropical sea, like the Bahama Banks','Between it and the Temple Butte about 120 million years of rock is missing: a gap called an unconformity.',[.67,.65,.56],8,1.1,true],
    ['Bright Angel Formation','506 million years','Shale and siltstone','A muddy sea floor, like the Gulf of Mexico','Soft green-grey shale that weathers into a broad slope. It preserves trilobite trails and burrows.',[.52,.62,.49],2,1.2,false],
    ['Tapeats Sandstone','508 million years','Sandstone','Sandy beaches and riverbeds as the sea spread over the land','It rests on much older rock across the Great Unconformity.',[.62,.50,.38],1,.7,true],
    ['Grand Canyon Supergroup','1,255 to 729 million years','Shale, sandstone, limestone and basalt lava','Ancient seas, rivers and lava flows','These layers were laid down flat and later tilted by faults. Their tilted tops were eroded flat before the Tapeats was deposited, an example of an angular unconformity.',[.58,.44,.40],2,0,false],
    ['Zoroaster Granite','1,740 million years','Granite','Magma that cooled slowly deep underground','The granite cuts across the schist, so it must be younger: the principle of cross-cutting relationships.',[.88,.68,.68],5,0,false],
    ['Vishnu Schist','1,750 million years','Schist','Volcanic and sedimentary rock buried, heated and squeezed during mountain building','The oldest rock in the canyon, exposed in the steep inner gorge beside the Colorado River.',[.36,.34,.38],6,0,false]
  ];
  const SUPERGROUP=[['Bass Formation',[.66,.60,.52],8],['Hakatai Shale',[.74,.36,.26],2],['Shinumo Sandstone',[.70,.56,.48],1],['Dox Formation',[.66,.44,.36],2],['Cardenas Basalt',[.32,.28,.30],7],['Chuar Group',[.48,.46,.44],2]];
  const PRINCIPLES='Superposition: in undisturbed layers the oldest are at the bottom. Original horizontality: sediment settles in flat layers, so tilted layers were moved later. Cross-cutting: a rock or fault that cuts others is younger than they are.';
  // Rock cycle nodes and processes.
  const NODES={
    sediment:{name:'Sediment',pos:[0,-.72],kind:'rock',color:[.86,.76,.55],text:'Loose grains made when rock is weathered and eroded, sorted by size: gravel, sand (1/16 to 2 mm), silt and clay (less than 1/256 mm). Rivers, wind, ice and waves carry it until it settles in layers.',rocks:[]},
    sedimentary:{name:'Sedimentary rock',pos:[.70,-.14],kind:'bands',color:[.80,.66,.48],text:'Formed when layers of sediment are buried, squeezed (compaction) and glued by minerals (cementation), or built from shells and chemical deposits.',
      rocks:[['Sandstone','Sand grains cemented together.'],['Shale','Compacted mud that splits into thin layers.'],['Limestone','Calcium carbonate, often from shells and coral.'],['Conglomerate','Rounded pebbles set in finer sediment.']]},
    metamorphic:{name:'Metamorphic rock',pos:[.43,.64],kind:'bands',color:[.62,.56,.66],text:'Any rock changed by heat and pressure deep underground, without melting. Minerals recrystallise and often line up in bands.',
      rocks:[['Slate','From shale, at low temperature and pressure.'],['Schist','From mudrock at higher grade, glittering with mica.'],['Gneiss','High-grade rock with light and dark bands.'],['Marble','From limestone.'],['Quartzite','From sandstone.']]},
    magma:{name:'Magma',pos:[-.43,.64],kind:'sun',color:[1,.5,.2],text:'Molten rock below the surface, at about 700 to 1,250 °C. When it erupts it is called lava.',rocks:[]},
    igneous:{name:'Igneous rock',pos:[-.70,-.14],kind:'rock',color:[.52,.52,.54],text:'Formed when magma or lava cools and crystallises. Slow cooling underground makes large crystals; fast cooling at the surface makes small crystals or glass.',
      rocks:[['Granite','Cooled slowly underground: large crystals of quartz, feldspar and mica.'],['Basalt','Fine-grained lava rock that makes up the ocean floor.'],['Obsidian','Volcanic glass that cooled too fast for crystals to grow.'],['Pumice','Frothy lava full of gas bubbles, light enough to float.']]}
  };
  const PROCESSES=[
    ['igneous','sediment','Weathering and erosion','Rain, ice, wind and living things break rock at the surface into grains, which are carried away.',0],
    ['sediment','sedimentary','Compaction and cementation','Buried sediment is squeezed by the weight above, and minerals in the water between grains glue them together.',0],
    ['sedimentary','metamorphic','Heat and pressure','Deep burial or the collision of plates heats and squeezes rock until its minerals change.',0],
    ['metamorphic','magma','Melting','At high enough temperature, often where plates subduct, rock melts.',0],
    ['magma','igneous','Cooling and crystallisation','Magma cools underground or erupts as lava and hardens.',0],
    ['igneous','metamorphic','Heat and pressure','Igneous rock can also be changed without melting.',.32],
    ['metamorphic','sediment','Uplift and weathering','Mountain building lifts deep rock to the surface, where it is worn away.',.32],
    ['sedimentary','magma','Melting','Sedimentary rock dragged deep enough can melt.',-.38]
  ];
  // Geologic time (Ma) with ICS chart colours.
  const EONS=[['Hadean',4567,4031,[.68,.01,.49],'Earth formed with the Solar System about 4,567 million years ago. A giant impact probably formed the Moon soon after. The oldest known mineral grains, zircons from Western Australia, are about 4,400 million years old.'],
    ['Archean',4031,2500,[.94,.02,.50],'The first continental crust formed and life appeared. Stromatolites, layered mounds built by microbes, are found in rocks about 3,500 million years old. The air had almost no oxygen.'],
    ['Proterozoic',2500,538.8,[.97,.21,.39],'Photosynthesising bacteria filled the air with oxygen in the Great Oxidation Event, about 2,400 million years ago. Complex cells evolved, the Earth froze over in Snowball Earth glaciations, and the first large soft-bodied animals appeared near the end.'],
    ['Phanerozoic',538.8,0,[.60,.85,.87],'The eon of visible life: animals with shells and skeletons, then plants, forests and life on land.']];
  const PERIODS=[['Cambrian',538.8,486.85,[.50,.63,.34],'Most major animal groups appear in the fossil record in the Cambrian explosion. Trilobites are common.'],
    ['Ordovician',486.85,443.1,[0,.57,.44],'Sea life diversifies and the first simple plants spread onto land. It ends with a mass extinction during an ice age.'],
    ['Silurian',443.1,419.62,[.70,.88,.71],'Coral reefs grow, jawed fishes spread, and the first plants with water-carrying tissues appear.'],
    ['Devonian',419.62,358.86,[.80,.55,.22],'The Age of Fishes. The first forests grow and the first four-limbed animals move onto land. A mass extinction strikes in the Late Devonian.'],
    ['Carboniferous',358.86,298.9,[.40,.65,.60],'Vast swamp forests later become coal. High oxygen allows giant insects, and the first reptiles appear.'],
    ['Permian',298.9,251.902,[.94,.25,.16],'The continents join in the supercontinent Pangaea. It ends with the largest mass extinction in Earth’s history, which wiped out most species in the sea.'],
    ['Triassic',251.902,201.4,[.51,.17,.57],'Life recovers. The first dinosaurs and the first mammals appear. It ends with another mass extinction.'],
    ['Jurassic',201.4,143.1,[.20,.70,.79],'Dinosaurs dominate the land while Pangaea breaks apart. The first birds evolve from small dinosaurs.'],
    ['Cretaceous',143.1,66.0,[.50,.78,.31],'Flowering plants appear. It ends when an asteroid strikes Chicxulub, Mexico, and the non-avian dinosaurs die out.'],
    ['Paleogene',66.0,23.04,[.99,.60,.32],'Mammals diversify into the space the dinosaurs left. Ice sheets start to grow on Antarctica.'],
    ['Neogene',23.04,2.58,[1,.90,.10],'Grasslands spread and the first members of the human lineage (hominins) appear in Africa.'],
    ['Quaternary',2.58,0,[.98,.98,.50],'Ice ages come and go in cycles. Our species, Homo sapiens, appears about 300,000 years ago.']];
  const EXTINCTIONS=[445,372,251.902,201.4,66.0];

  function unit(lon,lat){lon*=RAD;lat*=RAD;return [Math.cos(lat)*Math.cos(lon),Math.cos(lat)*Math.sin(lon),Math.sin(lat)];}

  function mount(api){
    const {box,action}=api,kit=globalThis.lullStationGL,renderer=kit.make(),flatView=kit.flatView(),D=globalThis.lullGeologyData;
    const state={view:'plates',lon:-30,lat:20,zoom:1,idle:0,show:{boundaries:true,volcanoes:true,quakes:true},pick:null,layer:0,node:'igneous',process:null,period:null};
    let canvas=null,hits=[],size=[1,1],infoBox=null;
    const repaint=()=>api.repaint();
    const steps=[];for(let i=0;i<D.steps.length;i+=7){const [lo1,la1,lo2,la2,c,v,name]=D.steps.slice(i,i+7);steps.push({a:unit(lo1,la1),b:unit(lo2,la2),cls:D.classes[c],v,name,lon:(lo1+lo2)/2,lat:(la1+la2)/2});}
    const land=D.land.map(r=>{const pts=[];for(let i=0;i<r.length;i+=2)pts.push(unit(r[i],r[i+1]));return pts;});

    function rail(){
      const c=api.controls;c.replaceChildren();
      for(const [key,label] of [['plates','Plate tectonics'],['layers','Rock layers'],['cycle','Rock cycle'],['time','Geologic time']]){
        const b=action(label,()=>{if(state.view!==key)api.fade(()=>{state.view=key;build();});});b.dataset.geology=key;b.setAttribute('aria-pressed',String(state.view===key));c.append(b);
      }
    }
    function credit(html){const p=box('p','physics-note');p.innerHTML=html;return p;}
    function build(){
      rail();
      api.dossier('Geology',{plates:'Plate tectonics',layers:'Rock layers of the Grand Canyon',cycle:'The rock cycle',time:'Geologic time'}[state.view],'<div class="physics-record astro-record"></div>');
      const panel=api.dossierEl.querySelector('.astro-record');
      ({plates:panelPlates,layers:panelLayers,cycle:panelCycle,time:panelTime})[state.view](panel);
      const hint={plates:'Plate tectonics · drag to turn the globe',layers:'Grand Canyon · tap a layer',cycle:'Rock cycle · tap a rock or a process',time:'Geologic time · tap an eon or period'}[state.view];
      api.label(hint);
      const draw={plates:drawPlates,layers:drawLayers,cycle:drawCycle,time:drawTime}[state.view];
      const FLAT=state.view!=='plates';if(state.view!==flatView.for){Object.assign(flatView,kit.flatView(),{for:state.view});}
      canvas=api.projection('station-view geology',hint,(g,w,h,t)=>{
        size=[w,h];if(FLAT){g.save();g.translate(-w/2,-h/2);kit.flatPaint(g,w,h,t,renderer,flatView,(W,H,tt)=>draw(W,H,tt));g.restore();return;}
        size=[w,h];renderer.begin(w,h,Math.min(2,devicePixelRatio||1));
        g.save();g.translate(-w/2,-h/2);const overlay=draw(w,h,t);renderer.end();g.drawImage(renderer.canvas,0,0,w,h);overlay?.(g);g.restore();
      });
      canvas.tabIndex=0;
      const tapAt=(x,y)=>{let best=null,bd=Infinity;for(const hit of hits){const d=hit.poly?(kit.inside(hit.poly,x,y)?-1:Infinity):Math.hypot(hit.x-x,hit.y-y)-hit.r;if(d<bd){bd=d;best=hit;}}if(best&&bd<14)best.pick();};
      if(FLAT){kit.flatGestures(canvas,flatView,{repaint,tap:tapAt,turn:null});return;}
      kit.gestures(canvas,{repaint,
        turn:state.view==='plates'?(dx,dy)=>{const k=60/(Math.min(...size)*.42*state.zoom);state.lon-=dx*k;state.lat=clamp(state.lat+dy*k,-85,85);state.idle=performance.now();}:null,
        zoom:state.view==='plates'?f=>{state.zoom=clamp(state.zoom*f,.7,5);state.idle=performance.now();}:null,
        tap:tapAt});
    }

    // ---- Plate tectonics ----
    function panelPlates(panel){
      panel.append(box('p','physics-guide','Earth’s rigid outer shell is broken into plates that move a few centimetres a year, about as fast as fingernails grow. Most earthquakes and volcanoes happen where plates meet.'));
      const legend=box('div','geo-legend');
      for(const [key,m] of Object.entries(MOTION)){const b=action(m.name+' boundaries',()=>{state.pick={type:'motion',key};showPick();repaint();},'control geo-key');b.style.setProperty('--key','rgb('+m.color.map(v=>Math.round(v*255)).join(',')+')');b.dataset.motion=key;legend.append(b);}
      panel.append(legend);panel.append(box('p','physics-note','Line styles follow geological maps: a double line where plates spread apart, dashes where they slide past each other, and teeth along subduction zones pointing towards the plate on top.'));
      infoBox=box('div','astro-info');panel.append(infoBox);
      const row=box('div','physics-buttons');
      for(const [key,text] of [['boundaries','Boundaries'],['volcanoes','Volcanoes'],['quakes','Earthquakes']]){
        const b=action(text,()=>{state.show[key]=!state.show[key];b.setAttribute('aria-pressed',String(state.show[key]));repaint();});b.setAttribute('aria-pressed',String(state.show[key]));row.append(b);
      }
      panel.append(row);
      const pick=box('select','');pick.setAttribute('aria-label','Choose a volcano');pick.append(new Option('Choose a volcano…',''));
      VOLCANOES.forEach((v,i)=>pick.append(new Option(v[0]+' · '+v[1],i)));
      pick.onchange=()=>{if(pick.value!==''){const v=VOLCANOES[pick.value];state.lon=v[2];state.lat=clamp(v[3],-60,60);state.idle=performance.now();state.pick={type:'volcano',i:Number(pick.value)};showPick();repaint();}};
      const label=box('label','physics-range');label.append(box('span','','Volcanoes'),pick);panel.append(label);
      panel.append(box('p','physics-note','Triangles mark well-known volcanoes; circles mark the largest earthquakes recorded since 1900, sized by magnitude. Each step of 1 in magnitude releases about 32 times more energy.'));
      panel.append(credit('Plate boundaries: PB2002, P. Bird (2003), <a href="https://github.com/fraxen/tectonicplates" target="_blank" rel="noopener">via Hugo Ahlenius, Nordpil</a> (ODC Attribution). Earthquakes: <a href="https://www.usgs.gov/programs/earthquake-hazards/science/20-largest-earthquakes-world-1900" target="_blank" rel="noopener">USGS</a>. Volcanoes: <a href="https://volcano.si.edu/" target="_blank" rel="noopener">Smithsonian Global Volcanism Program</a>. Coastlines: Natural Earth.'));
      showPick();
    }
    function showPick(){
      if(!infoBox)return;infoBox.replaceChildren();const p=state.pick;
      if(!p){infoBox.append(box('p','physics-note','Tap a boundary, a volcano or an earthquake on the globe, or choose a boundary type above.'));return;}
      if(p.type==='motion'){const m=MOTION[p.key];infoBox.append(box('h3','astro-name',m.name+' boundary'),box('p','physics-guide',m.text));api.note('motion:'+p.key,m.name+' boundaries');}
      else if(p.type==='step'){
        const s=p.step,[motion,kind]=BOUNDARY[s.cls],[a,b]=s.name.split(/[-\\/]/),names=[a,b].map(c=>D.plates[c]||c);
        infoBox.append(box('h3','astro-name',kind),box('p','physics-guide',MOTION[motion].text));
        infoBox.insertAdjacentHTML('beforeend',api.facts({'Plates':names.join(' and '),'Relative speed':s.v+' mm per year','Location':Math.abs(s.lat).toFixed(1)+'°'+(s.lat>=0?'N':'S')+' '+Math.abs(s.lon).toFixed(1)+'°'+(s.lon>=0?'E':'W')}));
        api.note('motion:'+motion,MOTION[motion].name+' boundaries');
      }
      else if(p.type==='volcano'){const v=VOLCANOES[p.i];infoBox.append(box('h3','astro-name',v[0]),box('p','physics-guide',v[6]));infoBox.insertAdjacentHTML('beforeend',api.facts({'Country':v[1],'Type':v[4],'Setting':v[5]}));api.note('volcano:'+v[0],v[0]);}
      else if(p.type==='quake'){const q=QUAKES[p.i];infoBox.append(box('h3','astro-name','Magnitude '+q[2]+' earthquake'));
        infoBox.insertAdjacentHTML('beforeend',api.facts({'Where':q[0],'Date':new Date(q[1]+'T12:00:00Z').toLocaleDateString(undefined,{day:'numeric',month:'long',year:'numeric'}),'Rank':'Among the 21 largest recorded since 1900'}));
        infoBox.append(box('p','physics-note','All of these great earthquakes struck at subduction zones, where one plate is forced beneath another along a huge fault.'));api.note('quake:'+q[1],'Magnitude '+q[2]+' · '+q[0]);}
    }
    function drawPlates(w,h,t){
      if(performance.now()-state.idle>5000&&!matchMedia('(prefers-reduced-motion: reduce)').matches)state.lon=(state.lon+.04+540)%360-180;
      const R=Math.min(w*.40,h*.40)*state.zoom,cx=w/2,cy=h*.46,l0=state.lon*RAD,p0=state.lat*RAD;
      const c0=Math.cos(p0),s0=Math.sin(p0),cl=Math.cos(l0),sl=Math.sin(l0);
      // Camera basis: e = east at centre, n = north at centre, f = out of the screen.
      const f=[c0*cl,c0*sl,s0],e=[-sl,cl,0],n=[-s0*cl,-s0*sl,c0];
      const project=v=>{const z=v[0]*f[0]+v[1]*f[1]+v[2]*f[2];return [cx+R*(v[0]*e[0]+v[1]*e[1]+v[2]*e[2]),cy-R*(v[0]*n[0]+v[1]*n[1]+v[2]*n[2]),z];};
      hits=[];
      renderer.spheres([{x:cx,y:cy,r:R,kind:'globe',color:[.04,.13,.18],glow:1.08,alpha:.96}]);
      const strokes=[];
      for(const ring of land){let pts=[];for(const v of ring){const p=project(v);pts.push(p[2]>0?[p[0],p[1]]:null);}strokes.push({points:pts,color:[.86,.80,.64,.42],width:.9,closed:true});}
      // Graticule
      for(let la=-60;la<=60;la+=30){const pts=[];for(let lo=-180;lo<=180;lo+=5){const p=project(unit(lo,la));pts.push(p[2]>0?[p[0],p[1]]:null);}strokes.push({points:pts,color:[.5,.8,.75,.12],width:1});}
      for(let lo=-180;lo<180;lo+=30){const pts=[];for(let la=-90;la<=90;la+=5){const p=project(unit(lo,la));pts.push(p[2]>0?[p[0],p[1]]:null);}strokes.push({points:pts,color:[.5,.8,.75,.12],width:1});}
      renderer.strokes(strokes);
      const labels=[];
      if(state.show.boundaries){
        // Each kind of boundary gets its own colour and line style, as on geological maps:
        // divergent = double line, transform = dashes, convergent = solid with teeth on the overriding plate.
        const casing=[],b=[],teeth=[];const sel=state.pick?.type==='motion'?state.pick.key:state.pick?.type==='step'?BOUNDARY[state.pick.step.cls][0]:null;
        let dash=0,tooth=0;
        for(const s of steps){
          const p=project(s.a),q=project(s.b);if(p[2]<=0||q[2]<=0)continue;
          const motion=BOUNDARY[s.cls][0],col=MOTION[motion].color,on=!sel||sel===motion,picked=state.pick?.step===s;
          const dx=q[0]-p[0],dy=q[1]-p[1],len=Math.hypot(dx,dy)||1,nx=dy/len,ny=-dx/len,a=on?1:.22,wd=(motion==='convergent'?2.6:2)*(picked?1.8:1);
          casing.push({points:[[p[0],p[1]],[q[0],q[1]]],color:[0,0,0,.6*a],width:motion==='divergent'?wd*3.4:wd+3});
          if(motion==='divergent'){for(const k of [-1,1])b.push({points:[[p[0]+nx*k*1.9,p[1]+ny*k*1.9],[q[0]+nx*k*1.9,q[1]+ny*k*1.9]],color:[...col,a],width:wd*.75});}
          else if(motion==='transform'){
            // 6 px dashes with 4 px gaps, carried along the boundary from step to step.
            let u=0;while(u<len){const phase=dash%10,run=phase<6?Math.min(6-phase,len-u):Math.min(10-phase,len-u);
              if(phase<6)b.push({points:[[p[0]+dx*u/len,p[1]+dy*u/len],[p[0]+dx*(u+run)/len,p[1]+dy*(u+run)/len]],color:[...col,a],width:wd});
              u+=run;dash+=run;}
          }else{
            b.push({points:[[p[0],p[1]],[q[0],q[1]]],color:[...col,a],width:wd});
            // PB2002 names subduction as A\B (A sinks under B) or A/B (B sinks under A); the first plate lies to the left.
            const side=s.name.includes('\\')?-1:s.name.includes('/')?1:0;tooth+=len;
            if(side&&tooth>13){tooth=0;const m=[(p[0]+q[0])/2,(p[1]+q[1])/2],ox=nx*side,oy=ny*side,ux=dx/len,uy=dy/len;
              teeth.push({points:[[m[0]-ux*3.4,m[1]-uy*3.4],[m[0]+ux*3.4,m[1]+uy*3.4],[m[0]+ox*5.5,m[1]+oy*5.5]],color:[...col,a],pattern:0});}
          }
          hits.push({x:(p[0]+q[0])/2,y:(p[1]+q[1])/2,r:4,pick:()=>{state.pick={type:'step',step:s};showPick();repaint();}});
        }
        renderer.strokes(casing);renderer.fills(teeth);
        renderer.strokes(b);
        for(const [code,[lo,la]] of Object.entries(PLATE_LABELS)){const p=project(unit(lo,la));if(p[2]>.3)labels.push([(D.plates[code]||code).toUpperCase(),p[0],p[1],false,true]);}
      }
      const marks=[];
      if(state.show.quakes)QUAKES.forEach((q,i)=>{const p=project(unit(q[3],q[4]));if(p[2]<=0)return;const r=3+(q[2]-8.3)*9;marks.push(['q',p[0],p[1],r,state.pick?.type==='quake'&&state.pick.i===i]);hits.push({x:p[0],y:p[1],r,pick:()=>{state.pick={type:'quake',i};showPick();repaint();}});});
      if(state.show.volcanoes)VOLCANOES.forEach((v,i)=>{const p=project(unit(v[2],v[3]));if(p[2]<=0)return;marks.push(['v',p[0],p[1],6,state.pick?.type==='volcano'&&state.pick.i===i]);hits.push({x:p[0],y:p[1],r:7,pick:()=>{state.pick={type:'volcano',i};showPick();repaint();}});if(state.pick?.type==='volcano'&&state.pick.i===i)labels.push([v[0],p[0],p[1]-14,true]);});
      return g=>{
        for(const [type,x,y,r,on] of marks){
          g.beginPath();
          if(type==='v'){g.moveTo(x,y-r);g.lineTo(x+r*.9,y+r*.6);g.lineTo(x-r*.9,y+r*.6);g.closePath();g.fillStyle=on?'#ffe0a8':'rgba(255,120,70,.92)';g.fill();g.strokeStyle='#2a0c05';g.lineWidth=1;g.stroke();}
          else{g.arc(x,y,r,0,TURN);g.fillStyle=on?'rgba(255,224,168,.45)':'rgba(220,170,255,.28)';g.fill();g.strokeStyle=on?'#ffe0a8':'rgba(230,200,255,.9)';g.lineWidth=1.2;g.stroke();}
        }
        kit.labels(g,labels,'700 '+Math.round(Math.max(10,Math.min(12,w/80)))+'px ui-monospace, SFMono-Regular, Menlo, monospace',{chip:true});
      };
    }

    // ---- Rock layers (Grand Canyon) ----
    function panelLayers(panel){
      panel.append(box('p','physics-guide','A cross-section through the Grand Canyon, Arizona. The Colorado River has cut down through nearly 2 billion years of Earth history. Tap a layer to read it.'));
      const pick=box('select','');pick.setAttribute('aria-label','Choose a layer');
      LAYERS.forEach((l,i)=>pick.append(new Option(l[0]+' · '+l[1],i)));pick.value=state.layer;
      pick.onchange=()=>{state.layer=Number(pick.value);showLayer();repaint();};
      const label=box('label','physics-range');label.append(box('span','','Layer, top to bottom'),pick);panel.append(label);
      infoBox=box('div','astro-info');panel.append(infoBox);
      panel.append(box('p','physics-note',PRINCIPLES));
      panel.append(box('p','physics-note','Between the Tapeats Sandstone (508 million years) and the Vishnu Schist (1,750 million years) about 1.2 billion years of rock is missing. This gap is the Great Unconformity. Thicknesses are simplified.'));
      panel.append(credit('Ages and settings: U.S. National Park Service, <a href="https://www.nps.gov/articles/000/grcatime-numeric-ages.htm" target="_blank" rel="noopener">Numeric Ages of Grand Canyon Rocks</a> and <a href="https://www.nps.gov/articles/000/grcatime-layered-paleozoic-rock.htm" target="_blank" rel="noopener">Layered Paleozoic Rocks</a>.'));
      showLayer();
    }
    function showLayer(){
      if(!infoBox)return;const l=LAYERS[state.layer];
      const pick=api.dossierEl.querySelector('select');if(pick)pick.value=state.layer;
      infoBox.replaceChildren(box('h3','astro-name',l[0]));
      infoBox.insertAdjacentHTML('beforeend',api.facts({'Age':l[1],'Rock':l[2],'Formed in':l[3]}));
      infoBox.append(box('p','physics-guide',l[4]));
      if(l[0]==='Grand Canyon Supergroup')infoBox.append(box('p','physics-note','Includes, from oldest: '+SUPERGROUP.map(s=>s[0]).join(', ')+'.'));
      api.note('layer:'+l[0],l[0]);
    }
    function drawLayers(w,h,t){
      hits=[];
      const narrow=w<620,x0=w*(narrow?.38:.29),x1=w*(narrow?.86:.80),top=h*.10,bottom=h*.86,depth=[w*.06,-h*.05];
      const pal=LAYERS.slice(0,10),sum=pal.reduce((a,l)=>a+l[7],0),yGU=top+(bottom-top)*.58,unitH=(yGU-top)/sum;
      const cx=(x0+x1)/2-w*.02;
      // Canyon half-width at each layer boundary: cliffs drop steeply, slopes step back.
      const ys=[top],hw=[(x1-x0)*.36];
      pal.forEach(l=>{const y=ys.at(-1)+l[7]*unitH;ys.push(y);hw.push(hw.at(-1)-l[7]*unitH*(l[8]?.12:.95));});
      const river=yGU+(bottom-yGU)*.62,gorge=[[yGU,hw.at(-1)],[river,(x1-x0)*.02]];
      const fills=[],outlines=[],selected=[];
      const sideColor=c=>c.map(v=>v*.72);
      const push=(poly,layer,color,pattern)=>{if(poly.length<3)return;fills.push({points:poly,color:[...color,1],pattern});hits.push({poly,pick:()=>{state.layer=layer;showLayer();repaint();}});if(layer===state.layer)selected.push(poly);};
      // Paleozoic layers, left and right of the canyon, plus the side face.
      pal.forEach((l,i)=>{
        const ya=ys[i],yb=ys[i+1],wa=hw[i],wb=hw[i+1];
        push([[x0,ya],[cx-wa,ya],[cx-wb,yb],[x0,yb]],i,l[5],l[6]);
        push([[cx+wa,ya],[x1,ya],[x1,yb],[cx+wb,yb]],i,l[5],l[6]);
        push([[x1,ya],[x1+depth[0],ya+depth[1]],[x1+depth[0],yb+depth[1]],[x1,yb]],i,sideColor(l[5]),l[6]);
      });
      // Plateau surface.
      const k=LAYERS[0][5].map(v=>v*1.08);
      push([[x0,top],[x0+depth[0],top+depth[1]],[cx-hw[0]+depth[0],top+depth[1]],[cx-hw[0],top]],0,k,3);
      push([[cx+hw[0],top],[cx+hw[0]+depth[0],top+depth[1]],[x1+depth[0],top+depth[1]],[x1,top]],0,k,3);
      // Below the Great Unconformity: slabs on each side of the inner gorge, then a full-width base.
      const slabs=[
        [[x0,yGU],[cx-gorge[0][1],yGU],[cx-gorge[1][1],river],[x0,river]],
        [[cx+gorge[0][1],yGU],[x1,yGU],[x1,river],[cx+gorge[1][1],river]],
        [[x0,river],[x1,river],[x1,bottom],[x0,bottom]],
        [[x1,yGU],[x1+depth[0],yGU+depth[1]],[x1+depth[0],bottom+depth[1]],[x1,bottom]]
      ];
      const iV=12,iG=11,iS=10;
      slabs.forEach((s,j)=>push(s,iV,j===3?sideColor(LAYERS[iV][5]):LAYERS[iV][5],6));
      // Zoroaster Granite dike cutting the schist on the left.
      const dike=[[x0+w*.06,bottom],[x0+w*.11,bottom],[x0+w*.17,yGU],[x0+w*.12,yGU]];
      slabs.slice(0,3).forEach(s=>push(kit.clip(dike,s),iG,LAYERS[iG][5],5));
      // Tilted Supergroup wedge on the right, truncated at the unconformity.
      const tilt=Math.tan(14*RAD),xp=cx+w*.02,bedH=(x1+depth[0]-xp)*tilt/SUPERGROUP.length;
      SUPERGROUP.forEach(([,color,pattern],b)=>{
        // Bed b lies between two parallel lines y = yGU + (x - xp)*tilt - offset.
        const lo=bedH*b,hi=bedH*(b+1);
        const band=[[xp-w,yGU-w*tilt-lo],[x1+depth[0]+w,yGU+(x1+depth[0]+w-xp)*tilt-lo],[x1+depth[0]+w,yGU+(x1+depth[0]+w-xp)*tilt-hi],[xp-w,yGU-w*tilt-hi]];
        // Keep only the part below the unconformity and right of the pinch-out.
        const below=[[xp,yGU],[x1+depth[0]+w,yGU-2*w],[x1+depth[0]+w,bottom+h],[xp,bottom+h]];
        const bed=kit.clip(band,below);
        slabs.forEach((s,j)=>{const c=kit.clip(bed,j===3?s:s.map(p=>p));if(c.length>2)push(j===3?c:c,iS,j===3?sideColor(color):color,pattern);});
      });
      // The Colorado River.
      fills.push({points:[[cx-gorge[1][1],river],[cx+gorge[1][1],river],[cx+gorge[1][1]*.7,river+5],[cx-gorge[1][1]*.7,river+5]],color:[.25,.55,.62,1],pattern:0});
      renderer.fills(fills);
      for(const poly of selected)outlines.push({points:poly,color:[1,.88,.6,.95],width:1.8,closed:true});
      outlines.push({points:[[x0-6,yGU],[x1+depth[0]+6,yGU+depth[1]*0]],color:[1,.7,.5,.65],width:1.2});
      renderer.strokes(outlines);
      return g=>{
        const labels=[];
        pal.forEach((l,i)=>{const y=(ys[i]+ys[i+1])/2;labels.push([l[0],x0-8,y,i===state.layer,false,'right']);});
        if(!narrow)labels.push(['Supergroup',x1+depth[0]+6,yGU+(x1-xp)*tilt*.5,state.layer===iS,false,'left']);
        labels.push([LAYERS[iG][0],x0-8,(river+bottom)/2-14,state.layer===iG,false,'right']);
        labels.push([LAYERS[iV][0],x0-8,(river+bottom)/2+6,state.layer===iV,false,'right']);
        labels.push(['Great Unconformity',x0-8,yGU,false,true,'right']);
        labels.push(['Colorado River',cx,river+16,false,true]);
        g.strokeStyle='rgba(214,244,230,.35)';g.lineWidth=1;
        pal.forEach((l,i)=>{const y=(ys[i]+ys[i+1])/2;g.beginPath();g.moveTo(x0-5,y);g.lineTo(x0,y);g.stroke();});
        kit.labels(g,labels,'600 '+(narrow?8.5:10)+'px ui-monospace, SFMono-Regular, Menlo, monospace');
      };
    }

    // ---- Rock cycle ----
    function panelCycle(panel){
      panel.append(box('p','physics-guide','Rock is constantly recycled. Over millions of years any rock can become any other, driven by heat from inside the Earth and by weather at the surface. The glowing grains show the main loop.'));
      infoBox=box('div','astro-info');panel.append(infoBox);
      const row=box('div','physics-buttons');
      for(const [key,n] of Object.entries(NODES))row.append(action(n.name,()=>{state.node=key;state.process=null;showNode();repaint();}));
      panel.append(row);
      panel.append(box('p','physics-note','Grain sizes follow the Wentworth scale. Lava temperatures are typical ranges: basalt lava is the hottest, rhyolite the coolest.'));
      showNode();
    }
    function showNode(){
      if(!infoBox)return;infoBox.replaceChildren();
      if(state.process!==null){const p=PROCESSES[state.process];infoBox.append(box('h3','astro-name',p[2]),box('p','physics-guide',p[3]),box('p','physics-note',NODES[p[0]].name+' → '+NODES[p[1]].name));api.note('process:'+p[2],p[2]);return;}
      const n=NODES[state.node];infoBox.append(box('h3','astro-name',n.name),box('p','physics-guide',n.text));
      if(n.rocks.length)infoBox.insertAdjacentHTML('beforeend',api.facts(Object.fromEntries(n.rocks)));
      api.note('rock:'+state.node,n.name);
    }
    function curve(a,b,bend){const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,dx=b[0]-a[0],dy=b[1]-a[1];return [mx-dy*bend,my+dx*bend];}
    function bez(a,c,b,s){const u=1-s;return [u*u*a[0]+2*u*s*c[0]+s*s*b[0],u*u*a[1]+2*u*s*c[1]+s*s*b[1]];}
    function drawCycle(w,h,t){
      hits=[];const S=Math.min(w*.40,h*.42),cx=w/2,cy=h*.47,P=k=>[cx+NODES[k].pos[0]*S,cy+NODES[k].pos[1]*S],R=S*.13;
      const strokes=[],points=[],labels=[];
      PROCESSES.forEach(([a,b,name,,bend],i)=>{
        const A=P(a),B=P(b),C=curve(A,B,bend),pts=[];
        const s0=.22,s1=.78;for(let k=0;k<=30;k++)pts.push(bez(A,C,B,s0+(s1-s0)*k/30));
        const on=state.process===i,main=bend===0;
        strokes.push({points:pts,color:on?[1,.88,.6,.95]:main?[.6,.95,.82,.7]:[.6,.95,.82,.35],width:on?2.4:main?1.8:1.2});
        const end=pts.at(-1),prev=pts.at(-3),ang=Math.atan2(end[1]-prev[1],end[0]-prev[0]),hl=9;
        strokes.push({points:[[end[0]-hl*Math.cos(ang-.45),end[1]-hl*Math.sin(ang-.45)],end,[end[0]-hl*Math.cos(ang+.45),end[1]-hl*Math.sin(ang+.45)]],color:on?[1,.88,.6,.95]:[.6,.95,.82,main?.8:.4],width:1.6});
        if(main)for(let k=0;k<4;k++){const s=(t*.12+k/4+i*.13)%1,p=bez(A,C,B,s0+(s1-s0)*s);points.push({x:p[0],y:p[1],size:7,color:[1,.86,.55,.9]});}
        const m=bez(A,C,B,.5);labels.push([name,m[0],m[1]+(main?0:0),on,!main]);
        hits.push({x:m[0],y:m[1],r:14,pick:()=>{state.process=i;showNode();repaint();}});
      });
      renderer.strokes(strokes);
      const spheres=Object.entries(NODES).map(([k,n])=>{const p=P(k);hits.push({x:p[0],y:p[1],r:R,pick:()=>{state.node=k;state.process=null;showNode();repaint();}});
        labels.push([n.name,p[0],p[1]+R+13,state.node===k&&state.process===null]);
        return {x:p[0],y:p[1],r:R,kind:n.kind,color:n.color,light:[-.5,.6,.65],seed:k.length,spin:t*.08,tilt:k==='metamorphic'?.5:0,detail:k==='sedimentary'?.6:k==='metamorphic'?.2:0,glow:n.kind==='sun'?1.7:state.node===k&&state.process===null?1.3:1};});
      renderer.spheres(spheres);renderer.points(points);
      return g=>kit.labels(g,labels,'700 11.5px ui-monospace, SFMono-Regular, Menlo, monospace',{chip:true});
    }

    // ---- Geologic time ----
    function panelTime(panel){
      panel.append(box('p','physics-guide','Earth is about 4,567 million years old. The left column shows all of it; the right column enlarges the last 539 million years, the Phanerozoic, when animals and plants became abundant. As in rock layers, the youngest is at the top. Red ticks mark the five great mass extinctions.'));
      const pick=box('select','');pick.setAttribute('aria-label','Choose a time span');
      for(const e of EONS)pick.append(new Option(e[0]+' eon',e[0]));
      for(const p of PERIODS)pick.append(new Option(p[0]+' period',p[0]));
      pick.value=state.period||'Phanerozoic';pick.onchange=()=>{state.period=pick.value;showPeriod();repaint();};
      const label=box('label','physics-range');label.append(box('span','','Eon or period'),pick);panel.append(label);
      infoBox=box('div','astro-info');panel.append(infoBox);
      panel.append(box('p','physics-note','If Earth’s history were squeezed into one day, the Phanerozoic would start at about 9:10 in the evening, the dinosaurs would die out at about 11:39 p.m., and modern humans would appear in the last 6 seconds.'));
      panel.append(credit('Ages and colours: <a href="https://stratigraphy.org/chart" target="_blank" rel="noopener">International Chronostratigraphic Chart</a>, International Commission on Stratigraphy (v2024/12).'));
      if(!state.period)state.period='Phanerozoic';showPeriod();
    }
    function showPeriod(){
      if(!infoBox)return;const all=[...EONS,...PERIODS],p=all.find(x=>x[0]===state.period);if(!p)return;
      const pick=api.dossierEl.querySelector('select');if(pick)pick.value=p[0];
      infoBox.replaceChildren(box('h3','astro-name',p[0]+(EONS.includes(p)?' eon':' period')));
      infoBox.insertAdjacentHTML('beforeend',api.facts({'Began':fmt.format(p[1])+' million years ago','Ended':p[2]?fmt.format(p[2])+' million years ago':'continues today','Lasted':fmt.format(Math.round((p[1]-p[2])*10)/10)+' million years'}));
      infoBox.append(box('p','physics-guide',p[4]));api.note('time:'+p[0],p[0]);
    }
    function drawTime(w,h,t){
      hits=[];const top=h*.08,bottom=h*.84,lx=w*.22,lw=w*.14,rx=w*.56,rw=w*.18,fills=[],strokes=[],labels=[];
      const ly=ma=>top+ma/4567*(bottom-top),ry=ma=>top+ma/538.8*(bottom-top);
      const add=(p,x,wd,y,isPer)=>{const y0=y(p[1]),y1=y(p[2]),poly=[[x,y0],[x+wd,y0],[x+wd,y1],[x,y1]];fills.push({points:poly,color:[...p[3],.92],pattern:0});
        hits.push({poly,pick:()=>{state.period=p[0];showPeriod();repaint();}});
        if(state.period===p[0])strokes.push({points:poly,color:[1,.95,.75,1],width:2.2,closed:true});
        labels.push([p[0],isPer?x+wd+8:x-8,(y0+y1)/2,state.period===p[0],false,isPer?'left':'right',(y0+y1)/2]);};
      EONS.forEach(e=>add(e,lx,lw,ly,false));PERIODS.forEach(p=>add(p,rx,rw,ry,true));
      // Connect the Phanerozoic sliver to the enlarged column.
      strokes.push({points:[[lx+lw,ly(538.8)],[rx,ry(538.8)]],color:[.8,.95,.9,.35],width:1});
      strokes.push({points:[[lx+lw,ly(0)],[rx,ry(0)]],color:[.8,.95,.9,.35],width:1});
      // Spread the period labels so the short recent periods stay readable.
      const right=labels.filter(l=>l[5]==='left').sort((a,b)=>a[2]-b[2]);
      for(let i=1;i<right.length;i++)right[i][2]=Math.max(right[i][2],right[i-1][2]+13);
      for(const l of right)if(Math.abs(l[2]-l[6])>2)strokes.push({points:[[rx+rw,l[6]],[rx+rw+6,l[2]]],color:[.8,.95,.9,.5],width:1});
      for(const ma of EXTINCTIONS){const y=ry(ma);strokes.push({points:[[rx-10,y],[rx+rw+4,y]],color:[1,.35,.3,.95],width:2});}
      renderer.fills(fills);renderer.strokes(strokes);
      return g=>{
        kit.labels(g,labels,'600 10.5px ui-monospace, SFMono-Regular, Menlo, monospace');
        g.font='10px ui-monospace, monospace';g.fillStyle='rgba(214,244,230,.75)';g.textAlign='center';
        g.fillText('All of Earth history',lx+lw/2,bottom+16);g.fillText('Last 539 million years',rx+rw/2,bottom+16);
        g.textAlign='right';g.fillText('Today',lx-8,top-8);g.fillText('4,567 Ma',lx-8,bottom+4);
        g.textAlign='center';g.fillText('Today',rx+rw/2,top-8);g.textAlign='right';g.fillText('539 Ma',rx-6,bottom+4);
      };
    }

    build();
    return {
      open(id){
        const [kind,...rest]=String(id).split(':'),key=rest.join(':');
        if(kind==='layer'){state.view='layers';state.layer=Math.max(0,LAYERS.findIndex(l=>l[0]===key));}
        else if(kind==='rock'){state.view='cycle';state.node=NODES[key]?key:'igneous';state.process=null;}
        else if(kind==='process'){state.view='cycle';state.process=Math.max(0,PROCESSES.findIndex(p=>p[2]===key));}
        else if(kind==='time'){state.view='time';state.period=key;}
        else if(kind==='volcano'){state.view='plates';const i=VOLCANOES.findIndex(v=>v[0]===key);if(i>=0){state.pick={type:'volcano',i};state.lon=VOLCANOES[i][2];state.lat=clamp(VOLCANOES[i][3],-60,60);state.idle=performance.now();}}
        else if(kind==='quake'){state.view='plates';const i=QUAKES.findIndex(q=>q[1]===key);if(i>=0){state.pick={type:'quake',i};state.lon=QUAKES[i][3];state.lat=QUAKES[i][4];state.idle=performance.now();}}
        else if(kind==='motion'){state.view='plates';state.pick={type:'motion',key};}
        build();
      },
      get webgl(){return renderer.webgl;},
      dispose(){renderer.release();}
    };
  }
  // Trackable items: 3 boundary types, volcanoes, earthquakes, layers, 5 rock-cycle stages, 8 processes (6 distinct names), 16 time spans.
  const processNames=new Set(PROCESSES.map(p=>p[2])).size;
  return {mount,total:3+VOLCANOES.length+QUAKES.length+LAYERS.length+Object.keys(NODES).length+processNames+EONS.length+PERIODS.length};
})();
