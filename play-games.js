// Quick-fire games for the twelve original stations, played in the Play tab (play-tab.js + activity.js).
// Facts are written for LULL from standard references (Encyclopaedia Britannica, NASA, the Royal Society
// of Chemistry, the CIA World Factbook and the station data). Each entry returns that station's games.
(()=>{
// activity.js may load after this file, so look its helpers up when they are used.
const Q=new Proxy({},{get:(_,k)=>globalThis.lullActivity[k]}),INK='#f2efe4',GOLD='#ffe0a8',MONO='ui-monospace, SFMono-Regular, Menlo, monospace',SERIF='Georgia, "Times New Roman", serif';
// A question from a table of [clue, answer, why] rows: the wrong answers come from the other rows.
const fromTable=(rows,prompt)=>()=>{const r=Q.any(rows);return Q.choice(prompt(r[0]),r[1],rows.map(x=>x[1]),r[2]);};
// A question from [question, right, [wrong, wrong, wrong], why] rows (the Learn course format).
const fixed=rows=>()=>{const [q,right,wrong,why]=Q.any(rows);const options=Q.shuffle([right,...wrong]);return {prompt:q,options,answer:options.indexOf(right),why};};
// Two rows, which has more of something.
const versus=(rows,prompt,value,unit,minRatio=1.3)=>()=>{let a,b;do{a=Q.any(rows);b=Q.any(rows);}while(a===b||Math.max(value(a),value(b))/Math.min(value(a),value(b))<minRatio);
  return {prompt,options:[a[0],b[0]],answer:value(a)>value(b)?0:1,why:a[0]+': '+unit(a)+'. '+b[0]+': '+unit(b)+'.'};};
// True or false statements: [statement, true?, why].
const truth=rows=>()=>{const [s,t,why]=Q.any(rows);return {prompt:'True or false? '+s,options:['True','False'],answer:t?0:1,why};};
const text=(g,t,x,y,size,col=INK,font=SERIF,weight=600)=>{g.font=weight+' '+size+'px '+font;g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y);};
const fmt=n=>n.toLocaleString('en-GB');

// ---------------- Anatomy ----------------
const ORGANS=[
 ['Pumps blood around your whole body, about 100,000 times a day.','Heart','The heart is a muscle about the size of your fist.'],
 ['Swaps gases: oxygen in, carbon dioxide out.','Lungs','Your lungs hold about 300 million tiny air sacs called alveoli.'],
 ['Cleans your blood and makes urine.','Kidneys','Your two kidneys filter all your blood about 40 times a day.'],
 ['Stores energy, cleans out toxins and makes bile to digest fat.','Liver','The liver is the largest organ inside the body, and it can regrow lost parts.'],
 ['Churns food with acid to start breaking down protein.','Stomach','Its acid is strong enough to dissolve metal, so it renews its lining every few days.'],
 ['Absorbs most of the nutrients from your food.','Small intestine','It’s about 6 metres long, folded up inside your belly.'],
 ['Soaks water back out of what’s left of your food.','Large intestine','It is home to trillions of helpful bacteria.'],
 ['Controls everything you think, feel and do.','Brain','Your brain uses about a fifth of your body’s energy.'],
 ['Protects you from germs, keeps water in and helps control your temperature.','Skin','Skin is your largest organ: about 2 square metres on an adult.'],
 ['Makes insulin to control the sugar in your blood.','Pancreas','It also makes juices that help digest food.'],
 ['Stores urine until you’re ready to go.','Bladder','An adult bladder holds about half a litre.'],
 ['Filters old red blood cells and helps fight infection.','Spleen','You can live without it, but you catch infections more easily.'],
 ['Stores bile from the liver until you eat a fatty meal.','Gallbladder','Bile breaks fat into tiny droplets so it can be digested.'],
 ['Makes hormones that set how fast your body burns energy.','Thyroid','It sits in your neck, shaped like a butterfly.']];
const BODY_NUMBERS=[
 ['How many bones are in an adult human skeleton?','206',['106','306','506'],'Babies are born with about 300; some fuse together as they grow.'],
 ['How many teeth does an adult usually have, including wisdom teeth?','32',['20','28','42'],'Children have 20 baby teeth.'],
 ['How many chambers does the human heart have?','4',['2','3','6'],'Two atria on top, two ventricles below.'],
 ['Roughly how much blood is in an adult body?','About 5 litres',['About 1 litre','About 15 litres','About 50 litres'],'Around 8% of your body weight.'],
 ['Which is the longest bone in your body?','The femur (thigh bone)',['The spine','The humerus (upper arm)','The tibia (shin)'],'It is about a quarter of your height.'],
 ['Which is the smallest bone in your body?','The stapes, in the ear',['The little toe bone','A finger bone','The kneecap'],'It is about 3 mm long and passes sound to the inner ear.'],
 ['How many pairs of ribs do most people have?','12',['8','10','16'],'The bottom two pairs “float”: they don’t join the breastbone.'],
 ['Roughly how many muscles move your skeleton?','About 600',['About 60','About 200','About 2,000'],'The biggest is the gluteus maximus, in your bottom.'],
 ['What is a normal resting heart rate for an adult?','60 to 100 beats a minute',['10 to 20','150 to 200','300'],'Fit athletes can be as low as 40.'],
 ['Which blood cells carry oxygen?','Red blood cells',['White blood cells','Platelets','Plasma'],'Their red colour comes from iron in haemoglobin.'],
 ['Which blood cells fight infection?','White blood cells',['Red blood cells','Platelets','Nerve cells'],'They hunt down germs and make antibodies.'],
 ['What do platelets do?','Help blood clot',['Carry oxygen','Fight germs','Carry sugar'],'They plug a cut so it stops bleeding.'],
 ['Which organ system includes your nerves and brain?','The nervous system',['The skeletal system','The digestive system','The lymphatic system'],'Nerve signals can travel at over 100 metres a second.'],
 ['What joins muscles to bones?','Tendons',['Ligaments','Cartilage','Veins'],'Ligaments join bone to bone.']];
// Where an organ sits on a simple outline of the body (0..1 across, 0..1 down).
const SPOTS=[['Brain',.5,.07],['Heart',.54,.31],['Lungs',.42,.3],['Liver',.42,.41],['Stomach',.57,.42],['Kidneys',.6,.48],['Bladder',.5,.6],['Small intestine',.5,.52],['Thyroid',.5,.19],['Femur (thigh bone)',.43,.72]];
function bodyAt(name){return (g,x,y,w,h,shown)=>{
  const s=Math.min(h/1.02,w*.9),ox=x+w/2-s*.5,oy=y+(h-s)/2,P=(u,v)=>[ox+u*s,oy+v*s];
  g.save();g.fillStyle='rgba(242,239,228,.1)';g.strokeStyle='rgba(242,239,228,.45)';g.lineWidth=1.5;g.beginPath();
  let [cx,cy]=P(.5,.08);g.ellipse(cx,cy,s*.07,s*.085,0,0,Math.PI*2);
  const body=[[.44,.16],[.56,.16],[.57,.2],[.68,.23],[.73,.46],[.68,.47],[.64,.3],[.63,.55],[.6,.97],[.53,.97],[.51,.63],[.49,.63],[.47,.97],[.4,.97],[.37,.55],[.36,.3],[.32,.47],[.27,.46],[.32,.23],[.43,.2]];
  body.forEach(([u,v],k)=>{const [px,py]=P(u,v);k?g.lineTo(px,py):g.moveTo(px,py);});g.closePath();g.fill();g.stroke();
  const spot=SPOTS.find(s=>s[0]===name);const [sx,sy]=P(spot[1],spot[2]);
  g.beginPath();g.arc(sx,sy,s*.028,0,Math.PI*2);g.fillStyle=GOLD;g.fill();g.beginPath();g.arc(sx,sy,s*.05,0,Math.PI*2);g.strokeStyle=GOLD;g.stroke();
  if(shown){g.font='700 13px '+MONO;g.fillStyle=GOLD;g.textAlign='left';g.textBaseline='middle';g.fillText(name,sx+s*.07,sy);}
  g.restore();};}

// ---------------- Chemistry ----------------
const ELEMENTS=[[1,'H','Hydrogen','The lightest and most common element in the universe: stars are mostly hydrogen.'],[2,'He','Helium','Lighter than air, so it fills party balloons. Discovered in the Sun before it was found on Earth.'],[3,'Li','Lithium','The lightest metal, used in rechargeable phone and car batteries.'],[6,'C','Carbon','The basis of all life. Diamond and pencil graphite are both pure carbon.'],[7,'N','Nitrogen','Makes up 78% of the air you breathe.'],[8,'O','Oxygen','About 21% of the air. You need it to release energy from food.'],[9,'F','Fluorine','Added to toothpaste (as fluoride) to protect teeth.'],[10,'Ne','Neon','Glows red-orange in electric signs.'],[11,'Na','Sodium','From its Latin name natrium. Half of table salt.'],[12,'Mg','Magnesium','Burns with a dazzling white light; used in fireworks.'],[13,'Al','Aluminium','The most common metal in Earth’s crust; drinks cans and foil.'],[14,'Si','Silicon','Sand is mostly silicon and oxygen. It runs every computer chip.'],[15,'P','Phosphorus','Used in match heads; your bones and DNA need it.'],[16,'S','Sulfur','A yellow solid that smells of rotten eggs when it reacts.'],[17,'Cl','Chlorine','Kills germs in swimming pools. The other half of table salt.'],[18,'Ar','Argon','The third most common gas in the air, used inside light bulbs.'],[19,'K','Potassium','From its Latin name kalium. Bananas are rich in it.'],[20,'Ca','Calcium','Builds bones, teeth and seashells.'],[26,'Fe','Iron','From the Latin ferrum. Earth’s core is mostly iron.'],[29,'Cu','Copper','From the Latin cuprum. Carries electricity in almost every wire.'],[30,'Zn','Zinc','Coats steel to stop it rusting (galvanising).'],[47,'Ag','Silver','From the Latin argentum. The best conductor of electricity of all.'],[50,'Sn','Tin','From the Latin stannum. Mixed with copper it makes bronze.'],[53,'I','Iodine','Your thyroid needs it; it is added to some table salt.'],[78,'Pt','Platinum','Rarer than gold; used in car exhaust converters.'],[79,'Au','Gold','From the Latin aurum. Never rusts, so ancient gold still shines.'],[80,'Hg','Mercury','From the Greek hydrargyrum, “liquid silver”. A metal that is liquid at room temperature.'],[82,'Pb','Lead','From the Latin plumbum, which also gives us the word plumber.'],[92,'U','Uranium','Fuel for nuclear power stations.']];
const FORMULAS=[['H₂O','Water','Two hydrogen atoms joined to one oxygen.'],['CO₂','Carbon dioxide','You breathe it out; plants take it in.'],['NaCl','Table salt','Sodium chloride: sodium plus chlorine.'],['O₂','Oxygen gas','Two oxygen atoms bonded together.'],['CH₄','Methane (natural gas)','Burned in gas cookers and boilers.'],['NH₃','Ammonia','Its sharp smell is in some cleaning products; most is made into fertiliser.'],['C₆H₁₂O₆','Glucose (sugar)','Plants make it from sunlight; your cells burn it for energy.'],['CaCO₃','Chalk (calcium carbonate)','Also limestone, marble and seashells.'],['NaHCO₃','Baking soda','Makes cakes rise by giving off carbon dioxide.'],['O₃','Ozone','A layer of it high in the sky blocks harmful ultraviolet light.'],['H₂O₂','Hydrogen peroxide','A bleach and antiseptic.'],['H₂SO₄','Sulfuric acid','The most made chemical in industry; in car batteries.'],['HCl','Hydrochloric acid','Your stomach makes it to digest food.'],['C₂H₅OH','Alcohol (ethanol)','The alcohol in drinks, and a fuel.']];
const STATES=[['Mercury','Liquid','The only metal that is liquid at room temperature.'],['Bromine','Liquid','The only non-metal element that is a liquid at room temperature.'],['Chlorine','Gas','A greenish-yellow gas.'],['Oxygen','Gas','Colourless, with no smell.'],['Iron','Solid','It melts at 1,538 °C.'],['Water','Liquid','Between 0 °C and 100 °C.'],['Carbon dioxide','Gas','Frozen, it becomes dry ice at −78 °C.'],['Gold','Solid','It melts at 1,064 °C.'],['Helium','Gas','It only turns liquid at −269 °C.'],['Sulfur','Solid','A crumbly yellow solid.'],['Gallium','Solid','Solid, but it melts in your hand at 30 °C!'],['Iodine','Solid','Grey crystals that turn straight into purple vapour when warmed.'],['Neon','Gas','One of the noble gases, which hardly react.'],['Olive oil','Liquid','A mixture of fats that stays liquid when warm.'],['Butter','Solid','Mostly solid fat; it melts at about 32 °C.']];
const tileOf=el=>(g,x,y,w,h,shown)=>{const s=Math.min(h*.9,w*.5),tx=x+w/2-s/2,ty=y+(h-s)/2;
  g.fillStyle='rgba(255,224,168,.1)';g.strokeStyle=GOLD;g.lineWidth=2;g.beginPath();g.roundRect?g.roundRect(tx,ty,s,s,10):g.rect(tx,ty,s,s);g.fill();g.stroke();
  g.textAlign='left';text(g,String(el[0]),tx+s*.16,ty+s*.14,Math.round(s*.11),INK,MONO,700);text(g,el[1],tx+s/2,ty+s*.5,Math.round(s*.42),GOLD,SERIF,700);
  if(shown)text(g,el[2],tx+s/2,ty+s*.84,Math.round(s*.1),INK);};

// ---------------- Geography ----------------
const CAPITALS=[['Australia','Canberra'],['Canada','Ottawa'],['Brazil','Brasília'],['Turkey','Ankara'],['Switzerland','Bern'],['New Zealand','Wellington'],['South Africa','Pretoria (government)'],['India','New Delhi'],['China','Beijing'],['Japan','Tokyo'],['Egypt','Cairo'],['Nigeria','Abuja'],['Kenya','Nairobi'],['Morocco','Rabat'],['Argentina','Buenos Aires'],['Peru','Lima'],['Mexico','Mexico City'],['United States','Washington, D.C.'],['Germany','Berlin'],['Spain','Madrid'],['Italy','Rome'],['Poland','Warsaw'],['Norway','Oslo'],['Russia','Moscow'],['South Korea','Seoul'],['Vietnam','Hanoi'],['Thailand','Bangkok'],['Indonesia','Jakarta'],['Pakistan','Islamabad'],['Saudi Arabia','Riyadh'],['Iran','Tehran'],['Ireland','Dublin'],['Portugal','Lisbon'],['Greece','Athens'],['Chile','Santiago'],['Colombia','Bogotá'],['Ethiopia','Addis Ababa'],['Philippines','Manila'],['Myanmar','Naypyidaw'],['Kazakhstan','Astana']];
const TRICKY={Australia:'Not Sydney! Canberra was built as a compromise between Sydney and Melbourne.',Canada:'Not Toronto: Ottawa sits between English- and French-speaking Canada.',Brazil:'Brasília was built from scratch in the 1950s to open up the interior.',Turkey:'Not Istanbul: Atatürk made Ankara the capital in 1923.',Switzerland:'Bern is officially the “federal city”.','New Zealand':'Wellington, at the bottom of the North Island, is the world’s southernmost capital of a country.','South Africa':'South Africa has three capitals: Pretoria, Cape Town and Bloemfontein.',Nigeria:'Abuja replaced Lagos in 1991.',Morocco:'Not Casablanca or Marrakesh.',Pakistan:'Islamabad was built in the 1960s, replacing Karachi.',Myanmar:'Naypyidaw replaced Yangon in 2005.',Kazakhstan:'Astana replaced Almaty in 1997.'};
const COUNTRY_SIZE=[['Russia',17098,144],['Canada',9985,40],['China',9597,1410],['United States',9834,335],['Brazil',8516,216],['Australia',7692,27],['India',3287,1430],['Argentina',2780,46],['Algeria',2382,46],['Mexico',1964,129],['Indonesia',1905,278],['Egypt',1002,113],['Nigeria',924,224],['France',644,68],['Japan',378,124],['Germany',358,84],['United Kingdom',244,68],['New Zealand',268,5.2],['Italy',301,59],['Bangladesh',148,173],['South Korea',100,52],['Netherlands',42,18],['Pakistan',882,240],['Philippines',300,117]];
const RECORDS=[
 ['What is the highest mountain above sea level?','Mount Everest',['K2','Kilimanjaro','Mont Blanc'],'8,849 m, on the border of Nepal and China.'],
 ['What is the largest ocean?','The Pacific',['The Atlantic','The Indian','The Southern'],'It covers about a third of Earth’s surface.'],
 ['Which is the largest hot desert?','The Sahara',['The Gobi','The Kalahari','The Arabian'],'Antarctica is the largest desert of all: a cold one.'],
 ['What is the largest country by area?','Russia',['Canada','China','United States'],'It spans 11 time zones.'],
 ['What is the smallest country?','Vatican City',['Monaco','San Marino','Liechtenstein'],'About 0.5 km², inside the city of Rome.'],
 ['Where is the deepest point in the ocean?','The Mariana Trench',['The Atlantic Ridge','The Dead Sea','The Arctic Basin'],'About 11 km down: deeper than Everest is tall.'],
 ['Which country has the most people?','India',['China','United States','Indonesia'],'India passed China in 2023, with over 1.4 billion people.'],
 ['What is the largest lake?','The Caspian Sea',['Lake Superior','Lake Victoria','Lake Baikal'],'Despite the name, it is a lake: water surrounded by land.'],
 ['What is the longest mountain range on land?','The Andes',['The Himalayas','The Rockies','The Alps'],'About 7,000 km down the west of South America.'],
 ['What is the largest island (not counting Australia)?','Greenland',['Madagascar','Borneo','Great Britain'],'Australia is counted as a continent.'],
 ['Which continent has the most countries?','Africa',['Europe','Asia','South America'],'54 countries.'],
 ['Which river carries the most water?','The Amazon',['The Nile','The Mississippi','The Yangtze'],'About a fifth of all river water flowing into the oceans.'],
 ['What is the deepest lake?','Lake Baikal',['Lake Superior','The Caspian Sea','Lake Tanganyika'],'1,642 m deep, in Siberia. It holds about a fifth of the world’s unfrozen fresh water.'],
 ['Where is the lowest land on Earth?','The shore of the Dead Sea',['Death Valley','The Netherlands','The Sahara'],'About 430 m below sea level.']];

// ---------------- Physics ----------------
const UNITS=[['Force','Newton (N)','Named after Isaac Newton. About the weight of an apple.'],['Energy','Joule (J)','Food labels use kilojoules or calories.'],['Power','Watt (W)','How fast energy is used: a kettle is about 3,000 W.'],['Electric current','Ampere (A)','How much charge flows each second.'],['Voltage','Volt (V)','The “push” that drives current; a phone battery is about 4 V.'],['Electrical resistance','Ohm (Ω)','How hard it is for current to flow.'],['Frequency','Hertz (Hz)','Cycles per second. Mains electricity in Europe is 50 Hz.'],['Pressure','Pascal (Pa)','Force on each square metre. Air pressure is about 101,000 Pa.'],['Temperature (scientific)','Kelvin (K)','0 K is absolute zero, −273.15 °C.'],['Mass','Kilogram (kg)','The only base unit with a prefix (kilo) in its name.'],['Electric charge','Coulomb (C)','About 6 billion billion electrons.'],['Distance','Metre (m)','Defined by how far light travels in 1/299,792,458 of a second.']];
const SPEEDS=[['Light',299792458,'300,000 km a second'],['Sound in air',343,'343 m/s (about 1,235 km/h)'],['A cheetah',30,'about 30 m/s (110 km/h)'],['A jet airliner',250,'about 250 m/s (900 km/h)'],['Earth around the Sun',29780,'about 30 km a second'],['A bullet from a rifle',1000,'about 1,000 m/s'],['Usain Bolt',12.4,'about 12 m/s at top speed'],['Sound in water',1480,'about 1,480 m/s'],['The International Space Station',7660,'about 7.7 km a second'],['A snail',.001,'about 1 mm a second'],['A peregrine falcon diving',89,'about 90 m/s (320 km/h)'],['Electric signals in nerves',100,'up to about 100 m/s']];
const PHYSICS_TRUTH=[
 ['Without air, a hammer and a feather fall at the same speed.',true,'An astronaut showed this on the Moon in 1971.'],
 ['Sound can travel through space.',false,'Sound needs something to travel through, like air or water. Space is almost empty.'],
 ['Heat always flows from hotter things to colder things.',true,'That’s why your hot drink cools down and an ice cube melts.'],
 ['Astronauts float because there is no gravity in orbit.',false,'Gravity there is still about 90% as strong. They float because they are falling around Earth all the time.'],
 ['Light from the Sun takes about 8 minutes to reach us.',true,'So you always see the Sun as it was 8 minutes ago.'],
 ['A heavier object always sinks.',false,'Whether something floats depends on its density, not its weight. A huge steel ship floats.'],
 ['Lightning is hotter than the surface of the Sun.',true,'A lightning bolt can reach about 30,000 °C, five times hotter.'],
 ['Magnets attract all metals.',false,'Iron, nickel and cobalt are attracted; aluminium, copper and gold are not.'],
 ['Energy can be created from nothing.',false,'Energy is never made or destroyed, only changed from one form to another.'],
 ['White light is a mix of all the colours of the rainbow.',true,'Newton split it with a prism in the 1660s.'],
 ['Things weigh less on the Moon, but their mass is the same.',true,'Mass is how much stuff; weight is gravity’s pull, which is about a sixth as strong on the Moon.'],
 ['Hot air rises because it is lighter (less dense) than cold air.',true,'Which is how hot-air balloons fly.'],
 ['Electric current flows best through rubber.',false,'Rubber is an insulator. Metals such as copper are good conductors.'],
 ['A rainbow can only be seen with the Sun behind you.',true,'Sunlight bounces back out of raindrops in front of you.']];

// ---------------- Astronomy ----------------
const PLANETS=[['Mercury',4879,57.9,'#9c9a96'],['Venus',12104,108.2,'#e6c77a'],['Earth',12756,149.6,'#4f86c6'],['Mars',6792,227.9,'#c8553d'],['Jupiter',142984,778.6,'#d8b48a'],['Saturn',120536,1433.5,'#e3cf8f'],['Uranus',51118,2872.5,'#9fd8de'],['Neptune',49528,4495.1,'#4b70dd']];
const PLANET_CLUES=[
 ['It has the Great Red Spot, a storm bigger than Earth.','Jupiter','The storm has raged for at least 190 years.'],
 ['It is the hottest planet, even though it isn’t closest to the Sun.','Venus','Its thick carbon dioxide air traps heat: about 465 °C.'],
 ['It is closest to the Sun and has almost no air.','Mercury','A year there lasts just 88 Earth days.'],
 ['It is red because its soil is full of rust.','Mars','Iron oxide dust covers the surface.'],
 ['It has the brightest, widest rings.','Saturn','The rings are ice and rock, but only about 10 metres thick in places.'],
 ['It spins on its side, rolling around the Sun.','Uranus','Something huge probably knocked it over long ago.'],
 ['It has the fastest winds in the Solar System.','Neptune','Over 2,000 km/h.'],
 ['It has the tallest volcano in the Solar System, Olympus Mons.','Mars','About 22 km high: two and a half Everests.'],
 ['A day on it is longer than its year.','Venus','It spins very slowly, and backwards.'],
 ['It is the biggest planet: all the others would fit inside it.','Jupiter','Over 1,300 Earths would fit inside.'],
 ['It would float in a giant bath, because it is less dense than water.','Saturn','It is mostly hydrogen and helium.'],
 ['It is the only planet known to have life.','Earth','So far!'],
 ['It is the farthest planet from the Sun.','Neptune','About 4.5 billion km away; sunlight takes over 4 hours to get there.'],
 ['It has a moon, Ganymede, that is bigger than the planet Mercury.','Jupiter','Ganymede is the largest moon in the Solar System.'],
 ['Its moon Titan has lakes of liquid methane.','Saturn','Titan is the only moon with a thick atmosphere.']];
const PHASES=[['New moon',0],['Waxing crescent',.125],['First quarter',.25],['Waxing gibbous',.375],['Full moon',.5],['Waning gibbous',.625],['Last quarter',.75],['Waning crescent',.875]];
const PHASE_WHY={'New moon':'The lit side faces away from us, so we see almost nothing.','Full moon':'The Moon is on the far side of Earth from the Sun, so we see its whole lit face.','First quarter':'Half lit on the right (in the northern hemisphere), a week after new moon.','Last quarter':'Half lit on the left (in the northern hemisphere), a week before new moon.'};
const moonAt=f=>(g,x,y,w,h)=>{const r=Math.min(h,w)*.38,cx=x+w/2,cy=y+h/2;
  g.fillStyle='#10141c';g.beginPath();g.arc(cx,cy,r,0,Math.PI*2);g.fill();g.strokeStyle='rgba(242,239,228,.25)';g.lineWidth=1;g.stroke();
  // The lit part: a half disc plus or minus an ellipse (northern hemisphere view: waxing lit on the right).
  const k=Math.cos(f*2*Math.PI),right=f<.5;g.fillStyle='#f1ead2';g.beginPath();
  g.arc(cx,cy,r,-Math.PI/2,Math.PI/2,!right);g.ellipse(cx,cy,Math.abs(k)*r,r,0,Math.PI/2,-Math.PI/2,(k>0)===right?true:false);g.fill();};
const SKY=[
 ['What is the brightest star in the night sky?','Sirius',['Polaris','Betelgeuse','Vega'],'Sirius, the Dog Star, is 8.6 light years away.'],
 ['Which star stays almost still over the North Pole?','Polaris, the North Star',['Sirius','Rigel','Alpha Centauri'],'Sailors used it to find north for centuries.'],
 ['What is the nearest star to Earth?','The Sun',['Proxima Centauri','Sirius','Polaris'],'The next nearest, Proxima Centauri, is 4.2 light years away.'],
 ['What is a light year?','The distance light travels in a year',['The time a planet takes to orbit','A year on another planet','The age of a star'],'About 9.5 trillion km.'],
 ['What is our galaxy called?','The Milky Way',['Andromeda','The Whirlpool','The Magellanic Cloud'],'It has 100 to 400 billion stars.'],
 ['How long does light from the Moon take to reach us?','About 1.3 seconds',['About 8 minutes','About 1 hour','About a day'],'The Moon is about 384,000 km away.'],
 ['What causes the seasons?','Earth’s tilted axis',['Earth’s distance from the Sun','The Moon','Sunspots'],'When your half of Earth tilts towards the Sun, it’s summer.'],
 ['What is a shooting star?','A speck of space dust burning up in the air',['A star falling','A comet passing','A satellite'],'Most are smaller than a grain of sand.'],
 ['Which constellation has a “belt” of three bright stars?','Orion',['The Plough','Cassiopeia','Scorpius'],'Orion the hunter is easy to spot in winter (northern hemisphere).'],
 ['Which is the closest large galaxy to the Milky Way?','Andromeda',['The Sombrero','The Pinwheel','The Large Magellanic Cloud'],'2.5 million light years away, and on course to collide with us in about 4.5 billion years.'],
 ['How old is the universe?','About 13.8 billion years',['About 4.5 billion years','About 6,000 years','About 100 billion years'],'Earth is about 4.5 billion years old.'],
 ['What is the Southern Cross?','A small constellation seen from the southern hemisphere',['A comet','A crater on the Moon','A star in Orion'],'It appears on the flags of Australia, New Zealand, Brazil, Samoa and Papua New Guinea.']];

// ---------------- Geology ----------------
const ROCKS=[['Granite','Igneous','Cooled slowly from magma deep underground, so its crystals grew big.'],['Basalt','Igneous','Cooled quickly from lava; most of the ocean floor is basalt.'],['Obsidian','Igneous','Volcanic glass: lava that cooled so fast no crystals formed.'],['Pumice','Igneous','Lava full of gas bubbles; light enough to float.'],['Sandstone','Sedimentary','Grains of sand cemented together.'],['Limestone','Sedimentary','Mostly the shells and skeletons of sea creatures.'],['Chalk','Sedimentary','A soft limestone of tiny plankton shells; the White Cliffs of Dover.'],['Shale','Sedimentary','Squashed mud; it splits into thin layers.'],['Coal','Sedimentary','Squashed plants from ancient swamps.'],['Conglomerate','Sedimentary','Rounded pebbles cemented together.'],['Marble','Metamorphic','Limestone changed by heat and pressure.'],['Slate','Metamorphic','Shale squeezed so it splits into flat sheets, used for roofs.'],['Gneiss','Metamorphic','Squeezed so hard its minerals line up in stripes.'],['Quartzite','Metamorphic','Sandstone baked into a very hard rock.'],['Schist','Metamorphic','Sparkly, flaky rock full of mica.']];
const MOHS=[['Talc',1],['Gypsum',2],['A fingernail',2.5],['Calcite',3],['A copper coin',3.5],['Fluorite',4],['Apatite',5],['Window glass',5.5],['Orthoclase feldspar',6],['A steel knife',6.5],['Quartz',7],['Topaz',8],['Corundum (ruby, sapphire)',9],['Diamond',10]];
const EARTH_TIMES=[['Earth forms',4540],['The Moon forms',4510],['First signs of life',3700],['Oxygen builds up in the air',2400],['The first animals',600],['The Cambrian explosion of life',538],['The first fish',530],['Plants spread onto land',470],['The first four-legged animals walk on land',375],['The first dinosaurs',233],['The first mammals',225],['Pangaea starts to break apart',175],['The first flowering plants',130],['An asteroid wipes out the dinosaurs',66],['The Himalayas start to rise',50],['The first humans (genus Homo)',2.8],['Modern humans (Homo sapiens)',.3],['The last ice age ends',.0117]];
const ma=x=>x>=1?fmt(x)+' million years ago':x>=.1?fmt(Math.round(x*1000))+' thousand years ago':'about '+fmt(Math.round(x*1e6/100)*100)+' years ago';

// ---------------- Biology ----------------
const CELL_PARTS=[['Nucleus','Holds the DNA and controls the cell.','The cell’s control centre.'],['Mitochondria','Release energy from food.','Often called the cell’s power stations.'],['Ribosomes','Build proteins.','A cell can have millions of them.'],['Cell membrane','Controls what goes in and out.','A thin, oily skin around every cell.'],['Cell wall','Gives plant cells a stiff box shape.','Made of cellulose; animal cells don’t have one.'],['Chloroplasts','Capture sunlight to make food.','They contain green chlorophyll; only plants and algae have them.'],['Vacuole','Stores water and keeps a plant cell firm.','When it empties, plants wilt.'],['Cytoplasm','The jelly where most of the cell’s chemistry happens.','It fills the cell around the other parts.']];
const ANIMALS=[['Whale','Mammal','It breathes air and feeds its babies milk.'],['Bat','Mammal','The only mammal that can truly fly.'],['Penguin','Bird','A bird that swims instead of flying.'],['Shark','Fish','A fish with a skeleton of cartilage, not bone.'],['Dolphin','Mammal','It breathes through a blowhole.'],['Frog','Amphibian','Starts life in water as a tadpole.'],['Salamander','Amphibian','Like frogs, it lays eggs in water.'],['Turtle','Reptile','Reptiles have scaly skin and lay eggs on land.'],['Platypus','Mammal','A mammal that lays eggs!'],['Seahorse','Fish','A fish in which the father carries the eggs.'],['Spider','Arachnid','Eight legs, so not an insect.'],['Butterfly','Insect','Six legs and three body parts.'],['Crocodile','Reptile','Closer relatives of birds than of lizards.'],['Ostrich','Bird','The biggest bird, too heavy to fly.'],['Octopus','Mollusc','A relative of snails, with three hearts and blue blood.'],['Snake','Reptile','A legless reptile.'],['Ant','Insect','There are about 20 quadrillion ants on Earth.'],['Scorpion','Arachnid','Eight legs, like spiders.']];
const LIFE=[
 ['How many chromosomes are in most human cells?','46',['23','48','100'],'23 pairs: one set from each parent.'],
 ['DNA is written with how many chemical “letters”?','4',['2','20','26'],'A, T, C and G.'],
 ['Which gas do plants give off in sunlight?','Oxygen',['Carbon dioxide','Nitrogen','Hydrogen'],'Photosynthesis turns carbon dioxide and water into sugar and oxygen.'],
 ['About how many cells make up a human body?','About 30 trillion',['About 30 thousand','About 30 million','About 30 billion'],'Plus even more bacteria living on and in us.'],
 ['Who explained evolution by natural selection?','Charles Darwin',['Isaac Newton','Gregor Mendel','Louis Pasteur'],'On the Origin of Species, 1859. Alfred Russel Wallace had the same idea.'],
 ['Who discovered penicillin, the first antibiotic?','Alexander Fleming',['Louis Pasteur','Marie Curie','Edward Jenner'],'In 1928, from mould on a forgotten dish.'],
 ['What do we call an animal that eats only plants?','A herbivore',['A carnivore','An omnivore','A decomposer'],'Cows, rabbits and elephants are herbivores.'],
 ['In a food chain, what are plants called?','Producers',['Consumers','Predators','Decomposers'],'They make their own food from sunlight.'],
 ['What breaks down dead plants and animals?','Decomposers, such as fungi and bacteria',['Producers','Herbivores','Predators'],'They return nutrients to the soil.'],
 ['What is the largest animal that has ever lived?','The blue whale',['Argentinosaurus','The African elephant','The megalodon'],'Up to about 30 m long.'],
 ['Roughly how much of our DNA do we share with chimpanzees?','About 98%',['About 50%','About 75%','100%'],'Small differences go a long way.'],
 ['What do red blood cells lack that most cells have?','A nucleus',['A membrane','Water','Proteins'],'It leaves more room for carrying oxygen.']];

// ---------------- Mathematics ----------------
const POLY=[[3,'Triangle'],[4,'Square'],[5,'Pentagon'],[6,'Hexagon'],[7,'Heptagon'],[8,'Octagon'],[9,'Nonagon'],[10,'Decagon'],[12,'Dodecagon']];
const polygonOf=n=>(g,x,y,w,h)=>{const r=Math.min(w,h)*.4,cx=x+w/2,cy=y+h/2+(n===3?r*.12:0);
  g.beginPath();for(let k=0;k<n;k++){const a=-Math.PI/2+(n%2?0:Math.PI/n)+k*2*Math.PI/n;k?g.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r):g.moveTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);}g.closePath();
  g.fillStyle='rgba(255,224,168,.12)';g.fill();g.strokeStyle=GOLD;g.lineWidth=2.5;g.stroke();
};
const MATHS_FACTS=[
 ['What do the angles in a triangle add up to?','180°',['90°','270°','360°'],'Tear off the corners and they make a straight line.'],
 ['What do the angles in any four-sided shape add up to?','360°',['180°','240°','400°'],'Split it into two triangles: 2 × 180°.'],
 ['How many faces does a cube have?','6',['4','8','12'],'And 8 corners and 12 edges.'],
 ['What is π (pi) close to?','3.14',['2.72','1.62','3.41'],'The distance round any circle divided by the distance across it.'],
 ['What is the only even prime number?','2',['4','0','6'],'Every other even number can be divided by 2.'],
 ['How many sides does a hexagon have?','6',['5','7','8'],'Bees build honeycomb in hexagons.'],
 ['What is 0.25 as a fraction?','A quarter',['A half','A third','A fifth'],'0.25 = 25/100 = 1/4.'],
 ['What is a right angle?','90°',['45°','180°','360°'],'The corner of a square.'],
 ['How many degrees in a full turn?','360°',['100°','180°','400°'],'The Babylonians chose 360, perhaps because it divides so neatly.'],
 ['What is the next prime number after 7?','11',['8','9','13'],'8, 9 and 10 can all be divided by something smaller.'],
 ['In a right-angled triangle, a² + b² = c² is the theorem of…','Pythagoras',['Euclid','Archimedes','Newton'],'c is the longest side, opposite the right angle.'],
 ['What is the name for the distance across a circle through its centre?','Diameter',['Radius','Circumference','Chord'],'The radius is half of it.'],
 ['How many edges does a cube have?','12',['6','8','24'],'4 on top, 4 on the bottom and 4 upright.'],
 ['Which number is a “perfect square”?','49',['48','50','45'],'7 × 7 = 49.']];
function mental(){
  const kind=Math.floor(Math.random()*5);let q,a,why;
  if(kind===0){const p=Q.any([10,20,25,50,75,15,5]),n=Q.any([20,40,60,80,120,200,360,400]);a=p*n/100;q='What is '+p+'% of '+n+'?';why=p+'% means '+p+' out of every 100, so '+(p===50?'half of '+n:p===25?'a quarter of '+n:p===75?'three quarters of '+n:p===10?n+' ÷ 10':p+'/100 × '+n)+' = '+fmt(a)+'.';}
  else if(kind===1){const x=3+Math.floor(Math.random()*13);a=x*x;q='What is '+x+' squared ('+x+' × '+x+')?';why=x+' × '+x+' = '+a+'.';}
  else if(kind===2){const x=6+Math.floor(Math.random()*7),y=6+Math.floor(Math.random()*7);a=x*y;q='What is '+x+' × '+y+'?';why=x+' × '+y+' = '+a+'.';}
  else if(kind===3){const d=Q.any([2,4,5,10]),n=d*(2+Math.floor(Math.random()*10));a=n/d;q='What is '+n+' ÷ '+d+'?';why=n+' ÷ '+d+' = '+a+'.';}
  else{const x=Q.any([.5,.25,.75,.1,.2]),f={.5:'a half',.25:'a quarter',.75:'three quarters',.1:'a tenth',.2:'a fifth'}[x];const n=Q.any([20,40,80,100,60]);a=x*n;q='What is '+f+' of '+n+'?';why=f[0].toUpperCase()+f.slice(1)+' of '+n+' is '+fmt(a)+'.';}
  const wrong=new Set();while(wrong.size<3){const d=Q.any([-10,-5,-2,-1,1,2,5,10,a*.5,-a*.5]);const v=Math.round((a+d)*100)/100;if(v!==a&&v>=0)wrong.add(v);}
  const options=Q.shuffle([a,...wrong]).map(v=>fmt(v));return {prompt:q,options,answer:options.indexOf(fmt(a)),why};
}

// ---------------- History ----------------
const EVENTS=[['The pyramids of Giza are built',-2560],['Writing is invented in Mesopotamia',-3200],['Stonehenge’s great stones are raised',-2500],['The first Olympic Games in Greece',-776],['Rome is founded (by legend)',-753],['The Buddha teaches in India',-500],['Alexander the Great dies',-323],['The Great Wall of China is first joined up',-214],['Julius Caesar is murdered',-44],['The Roman Empire splits in two',395],['The Prophet Muhammad receives the Qur’an',610],['The Vikings raid Lindisfarne',793],['The Normans conquer England',1066],['Magna Carta is sealed',1215],['The Black Death reaches Europe',1347],['Gutenberg’s printing press',1450],['Columbus reaches the Americas',1492],['Shakespeare writes Hamlet',1600],['The American Declaration of Independence',1776],['The French Revolution begins',1789],['Napoleon is defeated at Waterloo',1815],['The first public railway opens',1825],['The British Empire abolishes slavery',1833],['The American Civil War ends',1865],['The First World War begins',1914],['The Russian Revolution',1917],['Women in the UK win the vote (over 30)',1918],['The Second World War ends',1945],['India becomes independent',1947],['The first person in space',1961],['The Moon landing',1969],['The Berlin Wall falls',1989],['Nelson Mandela becomes president of South Africa',1994],['The World Wide Web is invented',1989]];
const yearText=y=>y<0?Math.round(-y)+' BC':'AD '+y;
const PEOPLE=[['The first emperor of Rome','Augustus','He ruled from 27 BC; the month of August is named after him.'],['The Macedonian king who conquered an empire from Greece to India','Alexander the Great','He did it before he was 33.'],['The queen of Egypt who allied with Julius Caesar and Mark Antony','Cleopatra','The last active ruler of ancient Egypt.'],['The Mongol leader who built the largest land empire in history','Genghis Khan','His empire stretched from China to Europe.'],['The first emperor of a united China','Qin Shi Huang','Buried with the Terracotta Army.'],['The French general who crowned himself emperor in 1804','Napoleon Bonaparte','Finally defeated at Waterloo in 1815.'],['The US president who ended slavery after the Civil War','Abraham Lincoln','The 13th Amendment was passed in 1865.'],['The leader of India’s peaceful struggle for independence','Mahatma Gandhi','He led the Salt March in 1930.'],['The queen who ruled Britain for 63 years from 1837','Queen Victoria','Her record was beaten by Elizabeth II.'],['The British prime minister through most of the Second World War','Winston Churchill','“We shall fight on the beaches.”'],['The first woman to win a Nobel Prize, and the only person to win in two sciences','Marie Curie','Physics in 1903, chemistry in 1911.'],['The civil rights leader who said “I have a dream” in 1963','Martin Luther King Jr.','He spoke to 250,000 people in Washington.'],['The South African leader freed after 27 years in prison','Nelson Mandela','He became president in 1994.'],['The Soviet cosmonaut who was the first person in space','Yuri Gagarin','He orbited Earth once in 1961.'],['The Italian explorer who reached China and wrote about it around 1300','Marco Polo','His book inspired Columbus.']];
const century=y=>y<0?Math.ceil(-y/100)+(Math.ceil(-y/100)%10===1&&Math.ceil(-y/100)!==11?'st':Math.ceil(-y/100)%10===2&&Math.ceil(-y/100)!==12?'nd':Math.ceil(-y/100)%10===3&&Math.ceil(-y/100)!==13?'rd':'th')+' century BC':(c=>c+(c%10===1&&c!==11?'st':c%10===2&&c!==12?'nd':c%10===3&&c!==13?'rd':'th')+' century')(Math.floor((y-1)/100)+1);

// ---------------- Economics ----------------
const ECON_TERMS=[['Prices across the economy rising over time.','Inflation','UK inflation hit over 11% in 2022.'],['The total value of everything a country produces in a year.','GDP','Gross domestic product.'],['Two quarters in a row when the economy shrinks.','Recession','A deep, long one is called a depression.'],['What you give up when you choose one thing over another.','Opportunity cost','The cost of a night at the cinema includes the evening you could have spent elsewhere.'],['A single company that controls a whole market.','Monopoly','With no rivals, it can charge more.'],['The price of borrowing money.','Interest rate','Central banks raise it to cool inflation.'],['When a government spends more than it collects in tax in a year.','Budget deficit','The deficits add up to the national debt.'],['How much of one currency you get for another.','Exchange rate','A weaker pound makes holidays abroad dearer.'],['A small share of ownership in a company.','Share (stock)','Shareholders can earn a slice of the profits.'],['The bank that runs a country’s money, like the Bank of England.','Central bank','It sets interest rates and issues banknotes.'],['How many people want to buy something at each price.','Demand','When prices rise, people usually buy less.'],['How much sellers offer at each price.','Supply','Higher prices tempt sellers to make more.'],['Buying goods from other countries.','Imports','Exports are what a country sells abroad.'],['Splitting work into small tasks so each worker gets faster.','Division of labour','Adam Smith’s pin factory example.']];
const MARKET=[['A frost destroys half the orange crop. What happens to the price of orange juice?','It goes up','Less supply, same demand: prices rise.'],['A new factory makes phone chargers much more cheaply. What happens to their price?','It goes down','More supply pushes prices down.'],['A celebrity makes a brand of trainers suddenly fashionable. What happens to their price?','It goes up','More demand, same supply: prices rise.'],['People discover a food is bad for you. What happens to its price?','It goes down','Demand falls, so sellers cut prices.'],['The government puts a new tax on sugary drinks. What happens to their shop price?','It goes up','The tax raises sellers’ costs.'],['Thousands of new homes are built in a town. What happens to rents there?','They go down','More homes to rent means landlords compete.'],['A heatwave hits. What happens to the price of ice cream and fans?','It goes up','Demand jumps.'],['The central bank raises interest rates. What happens to the cost of a mortgage?','It goes up','Borrowing gets more expensive.'],['The pound gets weaker against the dollar. What happens to the price of US goods in the UK?','It goes up','Each dollar costs more pounds.'],['A good harvest floods the market with wheat. What happens to wheat prices?','They go down','More supply, prices fall.']];

// ---------------- Philosophy ----------------
const BRANCHES=[['Is it ever right to lie?','Ethics','Ethics asks how we should live and what is right or wrong.'],['How can I be sure I’m not dreaming right now?','Epistemology','Epistemology is the study of knowledge: what we can know and how.'],['Does God exist?','Philosophy of religion','Arguments for and against have been debated for thousands of years.'],['What makes something beautiful?','Aesthetics','The philosophy of beauty and art.'],['If an argument’s steps are true, must its conclusion be true?','Logic','Logic studies good reasoning.'],['Is the mind the same thing as the brain?','Philosophy of mind','The “mind–body problem”.'],['Do we have free will, or is everything already decided?','Metaphysics','Metaphysics asks what reality is fundamentally like.'],['What makes a government legitimate?','Political philosophy','Why should anyone obey the state?'],['What is time?','Metaphysics','Metaphysics also asks about time, space and causes.'],['Should we eat animals?','Ethics','A question in applied ethics.'],['What does it mean for a word to mean something?','Philosophy of language','Wittgenstein said meaning is use.'],['Can science ever prove a theory true?','Philosophy of science','Karl Popper said science can only prove theories false.']];

// ---------------- The games for each station ----------------
const thinkerGames=(T,noun,what)=>[
  {id:'work',name:'Who wrote it?',make(){const t=Q.any(T.thinkers);return Q.choice('Who wrote '+t[3]+'?',t[0],T.thinkers.filter(x=>Math.abs(x[6]-t[6])<300).map(x=>x[0]),t[0]+' ('+t[1]+'): '+t[4]);}},
  {id:'idea',name:'Whose idea?',make(){const t=Q.any(T.thinkers),near=T.thinkers.filter(x=>x!==t&&Math.abs(x[6]-t[6])<400).map(x=>x[0]);return Q.choice('Which '+noun+' said this? “'+Q.hide(t[4],t[0])+'”',t[0],near.length>=3?near:T.thinkers.map(x=>x[0]),t[0]+' ('+t[1]+', '+t[2]+'). Key work: '+t[3]+'.');}}];
globalThis.lullPlayGames={
  anatomy:()=>[
    {id:'organ',name:'What does it do?',make:fromTable(ORGANS,c=>'Which organ does this? '+c)},
    {id:'where',name:'Where is it?',make(){const s=Q.any(SPOTS);return Q.choice('What is at the gold dot?',s[0],SPOTS.map(x=>x[0]),(ORGANS.find(o=>o[1]===s[0])||[,'',s[0]+' is shown here.'])[2],4,{visual:bodyAt(s[0])});}},
    {id:'numbers',name:'Body by numbers',make:fixed(BODY_NUMBERS)}],
  chemistry:()=>[
    {id:'symbol',name:'Name the element',make(){const e=Q.any(ELEMENTS);return Q.choice('Which element has the symbol '+e[1]+'?',e[2],ELEMENTS.map(x=>x[2]),e[2]+' (atomic number '+e[0]+'). '+e[3],4,{visual:tileOf(e)});}},
    {id:'formula',name:'Everyday formulas',make:fromTable(FORMULAS,f=>'What is '+f+'?')},
    {id:'state',name:'Solid, liquid or gas?',make(){const s=Q.any(STATES);return {prompt:'At room temperature (about 20 °C), what is '+s[0].toLowerCase().replace(/^(\w)/,c=>c)+'?',options:['Solid','Liquid','Gas'],answer:['Solid','Liquid','Gas'].indexOf(s[1]),why:s[2]};}}],
  geography:()=>[
    {id:'capital',name:'Capital cities',make(){const [c,cap]=Q.any(CAPITALS);return Q.choice('What is the capital of '+c+'?',cap,CAPITALS.map(x=>x[1]),TRICKY[c]||cap+' is the capital of '+c+'.');}},
    {id:'bigger',name:'Which is bigger?',make:versus(COUNTRY_SIZE,'Which country has more land?',r=>r[1],r=>fmt(r[1]*1000)+' km²')},
    {id:'people',name:'Which has more people?',make:versus(COUNTRY_SIZE,'Which country has more people?',r=>r[2],r=>(r[2]>=1000?(r[2]/1000).toFixed(2)+' billion':fmt(r[2])+' million')+' people')},
    {id:'records',name:'World records',make:fixed(RECORDS)}],
  physics:()=>[
    {id:'units',name:'What’s it measured in?',make:fromTable(UNITS,q=>'What unit do scientists use for '+q.toLowerCase()+'?')},
    {id:'faster',name:'Which is faster?',make:versus(SPEEDS,'Which is faster?',r=>r[1],r=>r[2],1.4)},
    {id:'truth',name:'True or false?',make:truth(PHYSICS_TRUTH)}],
  astronomy:()=>[
    {id:'planet',name:'Which planet?',make:fromTable(PLANET_CLUES,c=>'Which planet? '+c)},
    {id:'phase',name:'Moon phases',make(){const [name,f]=Q.any(PHASES);return Q.choice('Which phase of the Moon is this? (as seen from the northern hemisphere)',name,PHASES.map(p=>p[0]),PHASE_WHY[name]||(f<.5?'Waxing means growing: more is lit each night.':'Waning means shrinking: less is lit each night.'),4,{visual:moonAt(f)});}},
    {id:'bigger',name:'Which is bigger?',make(){let a,b;do{a=Q.any(PLANETS);b=Q.any(PLANETS);}while(a===b||Math.max(a[1],b[1])/Math.min(a[1],b[1])<1.15);
      return {prompt:'Which planet is bigger?',options:[a[0],b[0]],answer:a[1]>b[1]?0:1,why:a[0]+': '+fmt(a[1])+' km across. '+b[0]+': '+fmt(b[1])+' km across.',visual:(g,x,y,w,h,shown)=>{const m=Math.max(a[1],b[1]),R=Math.min(h*.42,w*.2);[[a,x+w*.3],[b,x+w*.7]].forEach(([p,cx])=>{const r=shown?Math.max(3,R*p[1]/m):R*.6;g.beginPath();g.arc(cx,y+h*.45,r,0,Math.PI*2);g.fillStyle=shown?p[3]:'rgba(242,239,228,.12)';g.fill();text(g,p[0],cx,y+h*.45+R+16,13,INK,MONO,700);});}};}},
    {id:'sky',name:'Night sky',make:fixed(SKY)}],
  geology:()=>[
    {id:'rock',name:'What kind of rock?',make(){const r=Q.any(ROCKS);return {prompt:'Is '+r[0].toLowerCase()+' igneous, sedimentary or metamorphic?',options:['Igneous (from melted rock)','Sedimentary (from layers)','Metamorphic (changed by heat and pressure)'],answer:['Igneous','Sedimentary','Metamorphic'].indexOf(r[1]),why:r[2]};}},
    {id:'harder',name:'Which is harder?',make:versus(MOHS,'Which is harder: which would scratch the other?',r=>r[1],r=>'Mohs hardness '+r[1],1.15)},
    {id:'deep',name:'Deep time',make(){let a,b;do{a=Q.any(EARTH_TIMES);b=Q.any(EARTH_TIMES);}while(a===b||Math.max(a[1],b[1])/Math.min(a[1],b[1])<1.4);return {prompt:'Which happened first?',options:[a[0],b[0]],answer:a[1]>b[1]?0:1,why:a[0]+': '+ma(a[1])+'. '+b[0]+': '+ma(b[1])+'.'};}}],
  biology:()=>[
    {id:'cell',name:'Inside the cell',make:fromTable(CELL_PARTS.map(([n,j,w])=>[j,n,w]),j=>'Which part of a cell does this? '+j)},
    {id:'animal',name:'What kind of animal?',make(){const a=Q.any(ANIMALS);return Q.choice('What kind of animal is a '+a[0].toLowerCase()+'?',a[1],ANIMALS.map(x=>x[1]),a[2]);}},
    {id:'life',name:'Life by numbers',make:fixed(LIFE)}],
  mathematics:()=>[
    {id:'mental',name:'Mental maths',make:mental},
    {id:'shape',name:'Name the shape',make(){const [n,name]=Q.any(POLY);return Q.choice('What is this shape called?',name,POLY.map(p=>p[1]),(/^[AEIOU]/.test(name)?'An ':'A ')+name.toLowerCase()+' has '+n+' sides. Its inside angles add up to '+(n-2)*180+'°.',4,{visual:polygonOf(n)});}},
    {id:'facts',name:'Maths facts',make:fixed(MATHS_FACTS)}],
  history:()=>[
    {id:'first',name:'Which came first?',make(){let a,b;do{a=Q.any(EVENTS);b=Q.any(EVENTS);}while(a===b||Math.abs(a[1]-b[1])<40);return {prompt:'Which came first?',options:[a[0],b[0]],answer:a[1]<b[1]?0:1,why:a[0]+': '+yearText(a[1])+'. '+b[0]+': '+yearText(b[1])+'.'};}},
    {id:'who',name:'Who was it?',make:fromTable(PEOPLE,c=>'Who was '+c.charAt(0).toLowerCase()+c.slice(1)+'?')},
    {id:'century',name:'Which century?',make(){const e=Q.any(EVENTS),c=century(e[1]),near=[-300,-200,-100,100,200,300].map(d=>century(e[1]+d)).filter(x=>x!==c);return Q.choice('In which century? '+e[0]+'.',c,near,e[0]+': '+yearText(e[1])+'.');}}],
  economics:()=>[
    {id:'term',name:'Name the idea',make:fromTable(ECON_TERMS,d=>'What’s the word for this? '+d)},
    {id:'market',name:'Up or down?',make(){const m=Q.any(MARKET),up=/up$/.test(m[1]);return {prompt:m[0],options:[m[1].replace(/ (up|down)$/,' up'),m[1].replace(/ (up|down)$/,' down')],answer:up?0:1,why:m[2]};}},
    ...(globalThis.lullEconomicsThinkers?thinkerGames(globalThis.lullEconomicsThinkers,'economist').slice(0,1):[])],
  politics:()=>{const P=globalThis.lullPoliticsIdeas,cards=k=>P[k].flatMap(([g,items])=>items);return [
    {id:'system',name:'Name the system',make(){const all=cards('systems'),c=Q.any(all);return Q.choice('Which system of government is this? '+Q.hide(c[2],c[0]),c[0],all.map(x=>x[0]),'Examples: '+c[1]+'.');}},
    {id:'ideology',name:'Name the ideology',make(){const all=cards('ideologies'),c=Q.any(all);return Q.choice('Which political idea is this? “'+Q.hide(c[2],c[0])+'”',c[0],all.map(x=>x[0]),'Key thinkers: '+c[1]+'.');}},
    ...thinkerGames(globalThis.lullPoliticsThinkers,'thinker').slice(0,1)];},
  philosophy:()=>{const I=globalThis.lullPhilosophyIdeas,exps=I.experiments.flatMap(([g,items])=>items);return [
    {id:'branch',name:'Which branch?',make:fromTable(BRANCHES,q=>'Which part of philosophy asks: “'+q+'”')},
    {id:'experiment',name:'Thought experiments',make(){const c=Q.any(exps);return Q.choice('Which thought experiment is this? “'+Q.hide(c[2],c[0])+'”',c[0],exps.map(x=>x[0]),'From '+c[1]+'.');}},
    ...thinkerGames(globalThis.lullPhilosophyThinkers,'philosopher').slice(1)];}
};
})();
