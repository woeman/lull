// A Play tab for the original stations (the Arts & Culture stations have their own).
// It adds a Play button under each station's controls. Pressing it loads activity.js and play-games.js,
// puts the station's own picture away and shows quick-fire games on the stage. Pressing any other control
// brings the station back (rebuilt fresh) and then does what that control does.
// Relies on research-deck.js globals: mode, showModule, dropProjection, sharedProjection, subjectPainter,
// dossier, box, action, facts, el, loadDataGroup, viewer.
(()=>{
  const OLD=['anatomy','chemistry','geography','physics','astronomy','geology','biology','mathematics','history','economics','politics','philosophy'];
  const controls=document.getElementById('controls');if(!controls)return;
  let playing=null,session=null,kit=null,renderer=null;
  const label={anatomy:'Anatomy',chemistry:'Chemistry',geography:'Geography',physics:'Physics',astronomy:'Astronomy',geology:'Geology',biology:'Biology',mathematics:'Mathematics',history:'History',economics:'Economics',politics:'Politics',philosophy:'Philosophy'};

  function ensureButton(){
    if(!OLD.includes(mode)){controls.querySelector('[data-play-tab]')?.remove();return;}
    if(controls.querySelector('[data-play-tab]'))return;
    // Some stations hide their own controls (for example while a field case is open).
    if(!controls.children.length&&!['geography','physics','chemistry'].includes(mode))return;
    const b=action('Play',()=>start());b.dataset.playTab='';b.classList.add('play-tab');b.setAttribute('aria-pressed',String(playing===mode));
    controls.append(b);
  }
  new MutationObserver(ensureButton).observe(controls,{childList:true});

  function repaint(){subjectPainter?.(performance.now());}
  async function start(){
    const station=mode;
    if(playing===station)return;
    try{await loadDataGroup('play');}catch{dossier(label[station],'Play did not load','<p class="physics-note" role="status">Check the connection and try again.</p>');return;}
    if(mode!==station)return;
    const games=globalThis.lullPlayGames?.[station]?.();if(!games?.length)return;
    // Put the station's own picture and animation away; it is rebuilt when you leave Play.
    dropProjection();
    if(viewer){viewer.dispose();viewer=null;}
    el('stage').classList.remove('is-hologram','is-night');
    playing=station;
    controls.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.hasAttribute('data-play-tab'))));
    kit??=globalThis.lullStationGL;renderer??=kit.make();
    const flatView=kit.flatView();
    session=globalThis.lullActivity(station,games,{api:{box,action,facts,repaint},intro:'Quick-fire rounds of ten in plain English. Tap your answer on the board, read why, and try to beat your best score.'});
    dossier(label[station],'Play','<div class="physics-record astro-record"></div>');
    session.panel(el('dossier').querySelector('.astro-record'));
    el('screen-label').textContent='Tap an answer';
    sharedProjection('station-view play','Quick-fire questions',(g,w,h,t)=>{g.save();g.translate(-w/2,-h/2);kit.flatPaint(g,w,h,t,renderer,flatView,(W,H)=>session.draw(W,H));g.restore();});
    kit.flatGestures(el('stage').firstElementChild,flatView,{repaint,tap:(x,y)=>session.tap(x,y),turn:null});
    repaint();
  }
  // Any other control leaves Play: rebuild the station, then press the matching control.
  controls.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b||!playing||b.hasAttribute('data-play-tab'))return;
    e.preventDefault();e.stopImmediatePropagation();
    const buttons=[...controls.querySelectorAll('button:not([data-play-tab])')],index=buttons.indexOf(b),data={...b.dataset},text=b.textContent;
    leave();
    const again=[...controls.querySelectorAll('button:not([data-play-tab])')];
    const match=again.find(x=>Object.keys(data).length&&Object.entries(data).every(([k,v])=>x.dataset[k]===v))||again.find(x=>x.textContent===text)||again[index];
    match?.click();
  },true);
  function leave(){if(!playing)return;playing=null;session=null;showModule(mode);}
  // Switching station also ends Play.
  document.querySelectorAll('[role=tab][data-mode]').forEach(t=>t.addEventListener('click',()=>{playing=null;session=null;},true));
  ensureButton();
})();
