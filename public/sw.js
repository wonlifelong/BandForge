const scope=new URL(self.registration.scope)
const prefix='ieltsforge-offline-'+scope.pathname+'-'
let activeCache
async function getCache(){if(activeCache)return activeCache;const keys=(await caches.keys()).filter(k=>k.startsWith(prefix));if(keys.length){activeCache=keys.at(-1);return activeCache}throw Error('No offline cache')}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const manifestResponse=await fetch(new URL('offline-assets.json',scope),{cache:'no-store'})
 if(!manifestResponse.ok)throw Error('Offline manifest unavailable')
 const manifest=await manifestResponse.json()
 const cacheName=prefix+manifest.version
 const cache=await caches.open(cacheName)
 const urls=manifest.assets.map(name=>new URL(name,scope)).filter(u=>u.origin===scope.origin&&u.pathname.startsWith(scope.pathname+'assets/'))
 await cache.addAll([scope,new URL('manifest.webmanifest',scope),new URL('icon.svg',scope),...urls])
 activeCache=cacheName
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{const name=await getCache();await Promise.all((await caches.keys()).filter(k=>k.startsWith(prefix)&&k!==name).map(k=>caches.delete(k)));await self.clients.claim()})()))
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url)
 if(event.request.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname)||url.pathname.includes('/api/'))return
 event.respondWith((async()=>{const cache=await caches.open(await getCache());try{const res=await fetch(event.request);if(res.ok)await cache.put(event.request,res.clone());return res}catch{const saved=await cache.match(event.request);if(saved)return saved;if(event.request.mode==='navigate')return await cache.match(scope);return Response.error()}})())
})
