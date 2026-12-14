const cacheName='watchcue-v2-posters-1'
const shell=['./','index.html','night.css','studio.css','icon.png','small.png','watch.webmanifest','episodes.json','chart.json','airdates.json',...['app','artwork','catalog','discover','holidays','library','more','quiz','recommend','studio','themes','titles','watch'].map(f=>f+'.js')]
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(shell.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'}))).then(()=>self.skipWaiting()))))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('watchcue-')&&k!==cacheName).map(k=>caches.delete(k))))))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.includes('/api/')||!u.href.startsWith(self.registration.scope))return
 const path=u.href.slice(self.registration.scope.length)
 if(!shell.includes(path||'./')&&!/^art\/\d+.webp$/.test(path))return
 e.respondWith(caches.open(cacheName).then(async c=>{
 const cached=await c.match(e.request)
 if(cached)return cached
 const r=await fetch(e.request)
 if(r.ok&&!r.redirected&&r.headers.get('Content-Type')?.includes('image'))await c.put(e.request,r.clone())
 return r
 }))
})
