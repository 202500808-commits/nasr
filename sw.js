const CACHE='nasr-v12';
const SHELL=['./index.html','./data/bank.js','./update.js','./manifest.webmanifest','./manifest-claude.webmanifest','./img/icon-192.png','./img/icon-512.png','./img/icon-maskable-512.png','./img/teacher.jpg','./audio/win_tracks/config.json'];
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
   const slow=new Promise(res=>setTimeout(()=>res(null),15000));
   const got2=await Promise.race([net,slow]);
   if(got2)return got2;
   return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>سنتر نصر</title><body style="background:#171d26;color:#e3e8f1;font-family:Tahoma,sans-serif;padding:28px;direction:rtl;text-align:center"><p style="font-size:18px;margin-top:30vh">بنجهّز اللعبة…</p><p style="color:#aab4c5;font-size:13px">لو الشاشة دي قعدت أكتر من ١٠ ثواني، اقفل الصفحة وافتحها تاني وانت متصل بالنت.</p><script>setTimeout(function(){location.reload()},4000)<\/script>',{status:200,headers:{'Content-Type':'text/html; charset=utf-8'}});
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
