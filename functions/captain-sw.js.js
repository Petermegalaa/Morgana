// Service worker for the captain app (lets phones install it like an app). Network-first; the app needs live data.
const SW = `self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!new URL(e.request.url).pathname.startsWith('/captain'))return;
 e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open('cap1').then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request)))});
self.addEventListener('push',e=>e.waitUntil((async()=>{
 let items=[];try{const c=await caches.open('capk'),k=await c.match('/captain/_k');if(k){const r=await fetch('/api/captain/inbox',{headers:{'x-key':await k.text()}});const all=(await r.json()).items||[];
  const sr=await c.match('/captain/_seen'),seen=sr?+(await sr.text()):0;items=all.filter(x=>x.t>seen);if(!items.length&&all.length)items=[all[0]];
  if(all.length)await c.put('/captain/_seen',new Response(String(Math.max.apply(null,all.map(x=>x.t)))))}}catch(err){}
 if(!items.length)items=[{title:'⛵ Morgana',body:'عندك رحلة جديدة — افتح التطبيق',tag:'morgana'}];
 for(const it of items.slice(0,3))await self.registration.showNotification(it.title,{body:it.body,tag:it.tag,icon:'/img/app-192.png',badge:'/img/app-192.png',lang:'ar',dir:'rtl',data:{url:'/captain'}});
})()));
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{for(const c of l)if(c.url.includes('/captain')&&'focus' in c)return c.focus();return clients.openWindow('/captain')}))});`;
export const onRequestGet = () => new Response(SW, {headers: {'content-type': 'application/javascript', 'cache-control': 'no-cache', 'service-worker-allowed': '/'}});
