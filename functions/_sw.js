// Service worker source shared by the captain app (/captain) and the staff app (/staff).
// Network-first page cache (the apps need live data) + phone notifications: a push carries no text, the worker
// fetches the latest messages from /api/captain/inbox with the key the page stored in the cache.
export const makeSW = (path, fallback) => `self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!new URL(e.request.url).pathname.startsWith('${path}'))return;
 e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open('pg${path.replace('/', '')}').then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request)))});
self.addEventListener('push',e=>e.waitUntil((async()=>{
 let items=[];try{const c=await caches.open('k${path.replace('/', '')}'),k=await c.match('${path}/_k');if(k){const r=await fetch('/api/captain/inbox',{headers:{'x-key':await k.text()}});const all=(await r.json()).items||[];
  const sr=await c.match('${path}/_seen'),seen=sr?+(await sr.text()):0;items=all.filter(x=>x.t>seen);if(!items.length&&all.length)items=[all[0]];
  if(all.length)await c.put('${path}/_seen',new Response(String(Math.max.apply(null,all.map(x=>x.t)))))}}catch(err){}
 if(!items.length)items=[{title:'⛵ Morgana',body:'${fallback}',tag:'morgana'}];
 for(const it of items.slice(0,5))await self.registration.showNotification(it.title,{body:it.body,tag:it.tag,icon:'/img/app-192.png',badge:'/img/app-192.png',lang:'ar',dir:'rtl',data:{url:'${path}'}});
})()));
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{for(const c of l)if(c.url.includes('${path}')&&'focus' in c)return c.focus();return clients.openWindow('${path}')}))});`;
export const swResponse = s => new Response(s, {headers: {'content-type': 'application/javascript', 'cache-control': 'no-cache', 'service-worker-allowed': '/'}});
