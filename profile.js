// LULL learner profile.
// Keeps a private, local record of what has been explored: which
// structures, elements, places and instruments have been studied, flag quiz
// results, active study time per station and the days studied. Everything is
// stored in this browser under `lull.profile`; nothing is sent anywhere.
// Experiment progress is not copied here: it is read live from the existing
// `lull.field.*` and `lull.quen.*` saves so earlier work always counts.
// research-deck.js reports activity through note/station/flagAnswer/filed and
// supplies totals and navigation through connect().
globalThis.lullProfile=(()=>{
  const KEY='lull.profile',RECENT=8,IDLE=120000,TICK=15000;
  const stations=['anatomy','chemistry','geography','physics','astronomy','geology','biology','mathematics','history','economics','politics','philosophy','wonders','art','music','literature','mythology','film'];
  const stationNames={anatomy:'Anatomy',chemistry:'Chemistry',geography:'Geography',physics:'Physics',astronomy:'Astronomy',geology:'Geology',biology:'Biology',mathematics:'Mathematics',history:'History',economics:'Economics',politics:'Politics',philosophy:'Philosophy',wonders:'Wonders of the World',art:'Art & Architecture',music:'Music',literature:'Literature & Poetry',mythology:'Mythology & Religion',film:'Film'};
  const kinds={anatomy:'Structure',element:'Element',place:'Place',lab:'Instrument',astronomy:'Sky object',geology:'Geology',biology:'Biology',mathematics:'Mathematics',history:'History',economics:'Economics',politics:'Politics',philosophy:'Philosophy',wonders:'Wonder',art:'Art',music:'Music',literature:'Literature',mythology:'Myth',film:'Film',filed:'Experiment done'};
  const blank=()=>({version:1,name:'',started:new Date().toISOString(),days:[],time:{anatomy:0,chemistry:0,geography:0,physics:0,astronomy:0,geology:0,biology:0,mathematics:0,history:0,economics:0,politics:0,philosophy:0,wonders:0,art:0,music:0,literature:0,mythology:0,film:0},
    anatomy:[],element:[],place:[],lab:[],astronomy:[],geology:[],biology:[],mathematics:[],history:[],economics:[],politics:[],philosophy:[],wonders:[],art:[],music:[],literature:[],mythology:[],film:[],filed:[],flags:{answered:0,correct:0,streak:0,best:0,known:[]},recent:[]});
  let deck=null,station='',lastInput=0,saveTimer=0,stored=true;
  const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
  const strings=list=>Array.isArray(list)?[...new Set(list.filter(v=>typeof v==='string'))]:[];

  function read(){
    const p=blank();let old=null;
    try{old=JSON.parse(localStorage.getItem(KEY));}catch{}
    if(!old||typeof old!=='object')return p;
    if(typeof old.name==='string')p.name=old.name.slice(0,60);
    if(typeof old.started==='string'&&!isNaN(Date.parse(old.started)))p.started=old.started;
    for(const k of ['days','anatomy','element','place','lab','astronomy','geology','biology','mathematics','history','economics','politics','philosophy','wonders','art','music','literature','mythology','film','filed'])p[k]=strings(old[k]);
    for(const s of stations)if(Number.isFinite(old.time?.[s])&&old.time[s]>0)p.time[s]=old.time[s];
    const f=old.flags||{};
    for(const k of ['answered','correct','streak','best'])if(Number.isInteger(f[k])&&f[k]>0)p.flags[k]=f[k];
    p.flags.known=strings(f.known);
    if(Array.isArray(old.recent))p.recent=old.recent.filter(r=>r&&typeof r.kind==='string'&&typeof r.id==='string'&&typeof r.label==='string'&&Object.hasOwn(kinds,r.kind)).slice(0,RECENT);
    return p;
  }
  let p=read();
  function save(){
    clearTimeout(saveTimer);saveTimer=0;
    try{localStorage.setItem(KEY,JSON.stringify(p));stored=true;}catch{stored=false;}
  }
  function later(){if(!saveTimer)saveTimer=setTimeout(save,1500);}
  addEventListener('pagehide',()=>{if(saveTimer)save();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&saveTimer)save();});

  function studiedToday(){const d=today();if(!p.days.includes(d)){p.days.push(d);later();}}
  function remember(kind,id,label){
    p.recent=[{kind,id,label,at:new Date().toISOString()},...p.recent.filter(r=>r.kind!==kind||r.id!==id)].slice(0,RECENT);
  }
  // Something was looked at: kind is anatomy, element, place, lab or a station such as astronomy.
  function note(kind,id,label=id){
    if(!Object.hasOwn(kinds,kind)||kind==='filed'||typeof id!=='string'||!id)return;
    if(!p[kind].includes(id))p[kind].push(id);
    remember(kind,id,String(label));studiedToday();later();
  }
  function filed(key,title=key){
    if(typeof key!=='string'||p.filed.includes(key))return;
    p.filed.push(key);remember('filed',key,String(title));studiedToday();later();
  }
  function flagAnswer(code,correct){
    const f=p.flags;f.answered++;
    if(correct){f.correct++;f.streak++;f.best=Math.max(f.best,f.streak);if(!f.known.includes(code))f.known.push(code);}
    else f.streak=0;
    studiedToday();later();
  }
  // Study time counts only while the page is visible and someone has used it in the last two minutes.
  function setStation(name){if(stations.includes(name))station=name;}
  function active(){lastInput=Date.now();}
  for(const type of ['pointerdown','keydown','wheel','touchstart'])addEventListener(type,active,{passive:true,capture:true});
  setInterval(()=>{
    if(!station||document.hidden||Date.now()-lastInput>IDLE)return;
    p.time[station]+=TICK/1000;studiedToday();later();
  },TICK);

  // ---- Progress page --------------------------------------------------------
  function box(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;}
  function button(text,fn,cls='signal-secondary'){const b=box('button',cls,text);b.type='button';b.onclick=fn;return b;}
  function duration(seconds){
    const m=Math.round(seconds/60);if(m<1)return seconds>0?'under a minute':'none yet';
    const h=Math.floor(m/60),r=m%60;return h?h+' h'+(r?' '+r+' min':''):m+' min';
  }
  function streakDays(){
    const set=new Set([...p.days,...learnSave().days]);let n=0;const d=new Date();
    if(!set.has(today()))d.setDate(d.getDate()-1);
    for(;;){const k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');if(!set.has(k))break;n++;d.setDate(d.getDate()-1);}
    return n;
  }
  function meter(label,value,total,detail){
    const row=box('div','profile-meter'),head=box('div','profile-meter-head');
    head.append(box('span','',label),box('strong','',total?value+' / '+total:String(value)));
    const bar=box('div','profile-bar');bar.setAttribute('role','img');
    const pct=total?Math.min(100,Math.round(value/total*100)):0;
    bar.setAttribute('aria-label',total?label+': '+value+' of '+total+' ('+pct+'%)':label+': '+value);
    const fill=box('span','');fill.style.width=(total?Math.max(value?2:0,pct):0)+'%';bar.append(fill);
    row.append(head,bar);if(detail)row.append(box('small','',detail));return row;
  }
  // Standard 18-column layout, with the lanthanides and actinides on rows 9 and 10.
  function cell(n){
    const starts=[1,3,11,19,37,55,87,119];let period=starts.findIndex(s=>n<s);
    const i=n-starts[period-1];
    if(period===1)return [1,n===1?1:18];
    if(period<=3)return [period,i<2?i+1:i+11];
    if(period<=5)return [period,i+1];
    if(i<2)return [period,i+1];
    if(i<17)return [period+3,i+1];
    return [period,i-13];
  }
  function elementTable(seen){
    const grid=box('div','profile-elements');grid.setAttribute('role','img');
    const list=deck?.elements||[];
    grid.setAttribute('aria-label','Periodic table: '+seen.size+' of '+list.length+' elements studied');
    for(const [i,e] of list.entries()){
      const [row,col]=cell(i+1),c=box('span',seen.has(e.symbol)?'is-seen':'',e.symbol);
      c.title=e.name+(seen.has(e.symbol)?' · studied':'');c.style.gridArea=row+'/'+col;grid.append(c);
    }
    return grid;
  }
  // The Learn page keeps its own save (lull.learn); read it defensively.
  function learnSave(){
    let l=null;try{l=JSON.parse(localStorage.getItem('lull.learn'));}catch{}
    const o=l&&typeof l==='object'?l:{};
    return {lessons:o.lessons&&typeof o.lessons==='object'?o.lessons:{},quizzes:o.quizzes&&typeof o.quizzes==='object'?o.quizzes:{},history:Array.isArray(o.history)?o.history:[],days:Array.isArray(o.days)?o.days.filter(d=>typeof d==='string'):[],totals:o.totals&&typeof o.totals==='object'?o.totals:{}};
  }
  function section(title){const s=box('section','profile-section');s.append(box('h3','',title));return s;}
  function go(kind,id){deck?.open?.[kind]?.(id);}

  function render(body,close){
    if(saveTimer)save();p=read();
    const t=deck?.totals?.()||{},cases=deck?.cases?.()||[],filedCount=cases.filter(c=>c.filed).length;
    body.classList.add('profile-page');

    const who=section('Learner');
    const nameLabel=box('label','signal-field','Name (optional, kept on this device)'),name=box('input','');
    name.type='text';name.maxLength=60;name.autocomplete='off';name.value=p.name;name.placeholder='Add a name';
    name.oninput=()=>{p.name=name.value.slice(0,60);later();};nameLabel.append(name);
    const since=new Date(p.started),days=new Set([...p.days,...learnSave().days]).size,streak=streakDays();
    const facts=box('dl','profile-facts');
    for(const [k,v] of [['Days studied',String(days)],['Days in a row',streak?String(streak):'—'],['Active study time',duration(stations.reduce((a,s)=>a+p.time[s],0))],['Tracking since',since.toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})]]){
      const d=box('div','');d.append(box('dt','',k),box('dd','',v));facts.append(d);
    }
    who.append(nameLabel,facts);body.append(who);

    const st=section('Stations');
    const flags=p.flags,accuracy=flags.answered?Math.round(flags.correct/flags.answered*100)+'% correct over '+flags.answered+' answers · best run '+flags.best:'No quiz answers yet';
    st.append(
      meter('Anatomy · structures inspected',p.anatomy.length,t.anatomy,'Time here: '+duration(p.time.anatomy)),
      meter('Biology · cell structures, DNA topics and species studied',p.biology.length,t.biology,'Time here: '+duration(p.time.biology)),
      meter('Chemistry · elements studied',p.element.length,t.elements,'Time here: '+duration(p.time.chemistry)),
      elementTable(new Set(p.element)),
      meter('Geography · places looked up',p.place.length,0,'Time here: '+duration(p.time.geography)),
      meter('Flag quiz · flags identified',flags.known.length,t.flags,accuracy),
      meter('Physics · instruments used',p.lab.length,t.labs,'Time here: '+duration(p.time.physics)),
      meter('Geology · plates, volcanoes, earthquakes, rocks and time spans studied',p.geology.length,t.geology,'Time here: '+duration(p.time.geology)),
      meter('Astronomy · planets, Sun, Moon and constellations studied',p.astronomy.length,t.astronomy,'Time here: '+duration(p.time.astronomy)),
      meter('Mathematics · surfaces, solids, conics and calculus ideas explored',p.mathematics.length,t.mathematics,'Time here: '+duration(p.time.mathematics)),
      meter('Philosophy · philosophers, big questions and thought experiments explored',p.philosophy.length,t.philosophy,'Time here: '+duration(p.time.philosophy)),
      meter('History · empires and years explored',p.history.length,t.history,'Time here: '+duration(p.time.history)),
      meter('Economics · income years, trade routes, market changes and economists explored',p.economics.length,t.economics,'Time here: '+duration(p.time.economics)),
      meter('Politics · thinkers, ideologies, ideas, systems and landmarks explored',p.politics.length,t.politics,'Time here: '+duration(p.time.politics)),
      meter('Wonders of the World · wonders explored',p.wonders.length,t.wonders,'Time here: '+duration(p.time.wonders)),
      meter('Art & Architecture · artists, styles, building parts and colour harmonies explored',p.art.length,t.art,'Time here: '+duration(p.time.art)),
      meter('Music · scales, chords, keys, musicians and instruments explored',p.music.length,t.music,'Time here: '+duration(p.time.music)),
      meter('Literature & Poetry · poems, books, characters and writers’ desks explored',p.literature.length,t.literature,'Time here: '+duration(p.time.literature)),
      meter('Mythology & Religion · religions, gods and myths explored',p.mythology.length,t.mythology,'Time here: '+duration(p.time.mythology)),
      meter('Film · frame rates, shots and films explored',p.film.length,t.film,'Time here: '+duration(p.time.film))
    );
    body.append(st);

    // Lessons and quizzes from the Learn page (learn.html), read from its own save.
    const learn=learnSave(),lessonTotal=Object.values(learn.totals).reduce((a,n)=>a+n,0);
    const les=section('Lessons and quizzes');
    if(lessonTotal||learn.history.length){
      const done=Object.values(learn.lessons).filter(r=>r?.done).length,answered=learn.history.reduce((a,r)=>a+(r.n||0),0),right=learn.history.reduce((a,r)=>a+(r.score||0),0);
      les.append(meter('Lessons completed',done,lessonTotal,learn.history.length?learn.history.length+(learn.history.length===1?' quiz':' quizzes')+' taken · '+(answered?Math.round(right/answered*100):0)+'% of answers right':'No quizzes taken yet'));
      for(const s of stations){
        const total=learn.totals[s]||0;if(!total)continue;
        const d=Object.entries(learn.lessons).filter(([id,r])=>id.startsWith(s+'-')&&r?.done).length,q=learn.quizzes[s];
        if(d||q)les.append(meter(stationNames[s]+' lessons',d,total,q?'Best quiz: '+q.best+'%':'No quiz yet'));
      }
    }else les.append(box('p','field-empty','No lessons yet. Learn walks through each subject a step at a time, then checks what you learned.'));
    const go2=box('a','field-link','Open Learn ↗');go2.href='learn.html';go2.style.display='inline-flex';go2.style.marginTop='8px';
    les.append(go2);body.append(les);

    const inv=section('Experiments');
    inv.append(meter('Experiments done',filedCount,cases.length,null));
    const open=cases.filter(c=>!c.filed);
    if(open.length){
      const list=box('div','profile-links');list.append(box('small','','Not done yet'));
      for(const c of open)list.append(button(c.title+' ↗',()=>{close();go('case',c.key);},'field-link'));
      inv.append(list);
    }
    const labsLeft=Object.entries(deck?.labs||{}).filter(([k])=>!p.lab.includes(k));
    if(labsLeft.length){
      const list=box('div','profile-links');list.append(box('small','','Instruments not yet used'));
      for(const [k,n] of labsLeft)list.append(button(n+' ↗',()=>{close();go('lab',k);},'field-link'));
      inv.append(list);
    }
    body.append(inv);

    const rec=section('Recently explored');
    if(p.recent.length){
      const list=box('div','profile-recent');
      for(const r of p.recent){
        const kind=r.kind==='filed'?'case':r.kind;
        const b=button('',()=>{close();go(kind,r.id);},'field-file');
        const cap=box('span','field-file-caption');cap.append(box('small','',kinds[r.kind]),box('strong','',r.kind==='filed'?cases.find(c=>c.key===r.id)?.title??r.label:r.label));
        b.append(cap,box('span','field-file-status','↗'));list.append(b);
      }
      rec.append(list);
    }else rec.append(box('p','field-empty','Nothing yet. Inspect a structure, study an element or open an instrument and it will appear here.'));
    body.append(rec);

    const keep=section('Your data');
    keep.append(box('p','profile-note',stored?'Your profile and experiments are saved in this browser only. Download a backup to move them to another device.':'Browser storage is unavailable, so this profile lasts only for this visit.'));
    const row=box('div','profile-actions'),status=box('small','field-save','');status.setAttribute('role','status');status.dataset.profileStatus='';
    const file=box('input','');file.type='file';file.accept='application/json,.json';file.hidden=true;
    file.onchange=async()=>{
      const f=file.files[0];file.value='';if(!f)return;
      try{status.textContent=restore(JSON.parse(await f.text()))+' saves restored. Reloading…';setTimeout(()=>location.reload(),900);}
      catch(e){status.textContent='That file is not a LULL backup.';}
    };
    const clear=button('Clear tracking',()=>{
      if(clear.dataset.armed){localStorage.removeItem(KEY);p=blank();save();body.replaceChildren();render(body,close);body.querySelector('[data-profile-status]').textContent='Tracking cleared. Experiments and saved views were kept.';return;}
      clear.dataset.armed='1';clear.textContent='Press again to clear tracking';
      status.textContent='This clears the station counts on this page. Experiments, saved views and lessons stay.';
    });
    row.append(button('Download backup',download),button('Restore backup',()=>file.click()),clear,file);
    keep.append(row,status);body.append(keep);
  }

  // ---- Backup ---------------------------------------------------------------
  function ours(key){return key&&(key.startsWith('lull.')||key.startsWith('lull-'));}
  function download(){
    if(saveTimer)save();
    const data={};
    try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(ours(k))data[k]=localStorage.getItem(k);}}catch{}
    const blob=new Blob([JSON.stringify({app:'lull',backup:1,saved:new Date().toISOString(),data},null,1)],{type:'application/json'});
    const a=box('a','');a.href=URL.createObjectURL(blob);a.download='lull-backup-'+today()+'.json';
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  }
  function restore(backup){
    if(backup?.app!=='lull'||!backup.data||typeof backup.data!=='object')throw new Error('not a backup');
    const entries=Object.entries(backup.data).filter(([k,v])=>ours(k)&&typeof v==='string');
    clearTimeout(saveTimer);saveTimer=0;
    for(const [k,v] of entries)localStorage.setItem(k,v);
    p=read();return entries.length;
  }

  return {note,filed,flagAnswer,station:setStation,render,connect(adapter){deck=adapter;},get data(){return p;}};
})();
