self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('message',e=>e.waitUntil((async()=>{const say=s=>e.source.postMessage(s);
 for(const u of ['mass-spec.js','research-deck.js','specimen-atlas.js','elevation.js','human-atlas.js?v=675fa6a9869c']){let r;
  try{r=await fetch(new URL(u,self.registration.scope+'../'));say(u+' headers '+r.status+' '+r.headers.get('content-encoding')+' '+r.headers.get('content-length'));}catch(x){say(u+' FETCH failed '+x.name+' '+x.message);continue;}
  const c=r.clone();try{say('   body '+(await r.arrayBuffer()).byteLength);}catch(x){say('   BODY failed '+x.message);}
  try{const k=await caches.open('zz');await k.put('x',c);say('   put ok');}catch(x){say('   PUT failed '+x.name+' '+x.message);}}
 await caches.delete('zz');say('sw done');})()));
