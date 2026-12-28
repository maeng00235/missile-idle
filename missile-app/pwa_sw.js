// 한 번 열면 인터넷 없이도 켜지도록 게임 파일을 저장해 둔다
const V='missile-__V__',F=__F__;
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('missile-')&&x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 if(r.mode==='navigate')e.respondWith(fetch(r.url,{cache:'no-cache'}).catch(()=>caches.match('./')));else e.respondWith(caches.match(r).then(m=>m||fetch(r)))});
