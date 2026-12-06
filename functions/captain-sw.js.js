// Service worker for the captain app (lets phones install it like an app). Network-first; the app needs live data.
const SW = `self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!new URL(e.request.url).pathname.startsWith('/captain'))return;
 e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open('cap1').then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request)))});`;
export const onRequestGet = () => new Response(SW, {headers: {'content-type': 'application/javascript', 'cache-control': 'no-cache', 'service-worker-allowed': '/'}});
