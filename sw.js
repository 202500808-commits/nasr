const CACHE='nasr-v10';
const SHELL=['./','./index.html','./update.js','./manifest.webmanifest','./manifest-claude.webmanifest','./img/icon-192.png','./img/icon-512.png','./img/icon-maskable-512.png','./img/teacher.jpg','./audio/win_tracks/config.json'];
self.addEventListener('install',e=>{
 e.waitUntil(caches.open(CACHE).then(c=>Promise.all(SHELL.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
 e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('message',e=>{if(e.data&&e.data.type==='SKIP_WAITING'){self.skipWaiting()}});
/* network first, always fresh: a new build must win over anything cached */
const fresh=url=>fetch(new Request(url,{cache:'no-store',credentials:'same-origin'}));
self.addEventListener('fetch',e=>{
 const req=e.request;
 if(req.method!=='GET')return;
 const url=new URL(req.url);
 if(url.origin!==location.origin)return;
 const p=url.pathname;
 const netFirst=()=>fresh(req.url).then(r=>{
   if(r&&r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(req,cp)).catch(()=>{})}
   return r;
 }).catch(()=>null);
 if(req.mode==='navigate'||/\/index\.html$/.test(p)){
  /* newest first, but never wait more than 1.2s for the network */
  e.respondWith((async()=>{
   const cached=(await caches.match(req))||(await caches.match(p))||(await caches.match('./index.html'));
   const net=fresh(req.url).then(r=>{
     if(r&&r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(req,cp)).catch(()=>{})}
     return r;
   }).catch(()=>null);
   if(cached){
     const timeout=new Promise(res=>setTimeout(()=>res(null),1200));
     const got=await Promise.race([net,timeout]);
     return got||cached;
   }
   return (await net)||new Response('<!doctype html><meta charset="utf-8"><title>سنتر نصر</title><p style="font-family:sans-serif;padding:24px;direction:rtl">افتح اللعبة مرة واحدة وانت متصل بالنت عشان تشتغل من غير نت.</p>',{status:200,headers:{'Content-Type':'text/html; charset=utf-8'}});
  })());
  return;
 }
 if(/\/audio\/(?:win_tracks\/config|name_songs\/index)\.json$/.test(p)){
  e.respondWith(netFirst()
   .then(r=>r||caches.match(req))
   .then(r=>r||new Response('{}',{headers:{'Content-Type':'application/json'}})));
  return;
 }
 if(/\/update\.js$/.test(p)||/\/sw\.js$/.test(p)){
  e.respondWith(netFirst().then(r=>r||caches.match(req)));
  return;
 }
 /* images, audio and everything else: cache first, refresh in the background */
 e.respondWith(caches.match(req).then(hit=>{
  const net=fetch(req).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(req,cp)).catch(()=>{})}return r}).catch(()=>hit);
  return hit||net;
 }));
});
