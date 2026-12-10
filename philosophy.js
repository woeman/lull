// Philosophy station: philosophers from many traditions in a 3D time tunnel, a board of the big questions
// with the main answers to each, and a board of famous thought experiments.
// Loaded with station-gl.js, thinker-tunnel.js, card-board.js and philosophy-data.js the first time it opens.
//
// Sources: Stanford Encyclopedia of Philosophy, Internet Encyclopedia of Philosophy and Encyclopaedia
// Britannica. All summaries are written for LULL.
(globalThis.lullStations??={}).philosophy=(()=>{
  const CREDIT='Written for LULL from the <a href="https://plato.stanford.edu/" target="_blank" rel="noopener">Stanford Encyclopedia of Philosophy</a>, the <a href="https://iep.utm.edu/" target="_blank" rel="noopener">Internet Encyclopedia of Philosophy</a> and Encyclopaedia Britannica.';
  function mount(api){
    const kit=globalThis.lullStationGL,renderer=kit.make(),flatView=kit.flatView();
    const T=globalThis.lullPhilosophyThinkers,I=globalThis.lullPhilosophyIdeas;
    const tunnel=globalThis.lullThinkerTunnel(T,{api,kit,renderer,noun:'philosopher',
      intro:'Philosophy as a tunnel through time, from ancient Greece, India and China to today. Each coloured lane is a tradition or movement, each point a philosopher, and the lines show who learned from or answered whom. Drag sideways to travel through time, drag up or down to roll the tunnel, and tap a point to read about that person.',
      credit:CREDIT});
    const state={view:'thinkers'};
    const toThinker=name=>api.fade(()=>{state.view='thinkers';build();tunnel.open(name);});
    const boards={
      questions:globalThis.lullCardBoard(I.questions,{api,noun:'answer',note:'question',credit:CREDIT,thinkers:T.thinkers,openThinker:toThinker,
        intro:'Philosophy asks questions that evidence alone cannot settle. Each column is one big question; the cards are the main answers people have defended. Tap a card to see who held it and what it claims.',
        facts:(it,g)=>({'Question':g.replace(/\s*\(.*\)$/,''),'Held by':it[1]})}),
      experiments:globalThis.lullCardBoard(I.experiments,{api,noun:'thought experiment',note:'experiment',credit:CREDIT,thinkers:T.thinkers,openThinker:toThinker,
        intro:'A thought experiment is an imagined situation that tests an idea. Philosophers use them to find out what we really believe. Tap a card, try to answer it yourself, then read on.',
        facts:(it,g)=>({'Theme':g,'From':it[1]})})
    };
    let canvas=null;
    const repaint=()=>api.repaint();
    function rail(){
      const c=api.controls;c.replaceChildren();
      for(const [key,label] of [['thinkers','Philosophers through time'],['questions','Big questions'],['experiments','Thought experiments']]){
        const b=api.action(label,()=>{if(state.view!==key)api.fade(()=>{state.view=key;build();});});b.dataset.philosophy=key;b.setAttribute('aria-pressed',String(state.view===key));c.append(b);
      }
    }
    function build(){
      rail();const v=state.view,FLAT=v!=='thinkers';
      api.dossier('Philosophy',{thinkers:'Philosophers through time',questions:'Big questions',experiments:'Thought experiments'}[v],'<div class="physics-record astro-record"></div>');
      const panel=api.dossierEl.querySelector('.astro-record');
      if(FLAT)boards[v].panel(panel);else tunnel.panel(panel);
      const hint=FLAT?{questions:'Big questions',experiments:'Thought experiments'}[v]+' · tap a card · zoom with the buttons':'Drag sideways to travel through time · tap a philosopher';
      api.label(hint);
      if(v!==flatView.for){Object.assign(flatView,kit.flatView(),{for:v});}
      canvas=api.projection('station-view philosophy',hint,(g,w,h,t)=>{
        g.save();g.translate(-w/2,-h/2);
        if(FLAT){kit.flatPaint(g,w,h,t,renderer,flatView,(W,H)=>boards[v].draw(W,H));g.restore();return;}
        renderer.begin(w,h,Math.min(2,devicePixelRatio||1));const overlay=tunnel.draw(w,h);renderer.end();
        tunnel.backdrop(g,w,h);g.drawImage(renderer.canvas,0,0,w,h);overlay?.(g);g.restore();
      });
      canvas.tabIndex=0;
      if(FLAT)kit.flatGestures(canvas,flatView,{repaint,tap:(x,y)=>boards[v].tap(x,y),turn:null});
      else kit.gestures(canvas,{repaint,turn:(dx,dy)=>tunnel.turn(dx,dy),zoom:f=>tunnel.zoom(f),tap:(x,y)=>tunnel.tap(x,y)});
    }
    build();
    return {
      open(id){
        const [kind,...rest]=String(id).split(':'),key=rest.join(':');
        if(kind==='thinker'){state.view='thinkers';build();tunnel.open(key);return;}
        if(kind==='question'){state.view='questions';boards.questions.open(key);}
        if(kind==='experiment'){state.view='experiments';boards.experiments.open(key);}
        build();
      },
      get webgl(){return renderer.webgl;},
      dispose(){renderer.release();}
    };
  }
  // Trackable: philosophers, answers to the big questions, thought experiments.
  const T=globalThis.lullPhilosophyThinkers,I=globalThis.lullPhilosophyIdeas,count=b=>b?b.reduce((a,[,items])=>a+items.length,0):0;
  return {mount,total:(T?.thinkers.length||0)+count(I?.questions)+count(I?.experiments)};
})();
