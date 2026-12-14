import { readdirSync, renameSync, writeFileSync } from 'node:fs'
renameSync('dist/app.html', 'dist/index.html')
const files = readdirSync('dist', { recursive: true }).filter((f) => f !== 'assets')
writeFileSync(
  'dist/sw.js',
  `const name='lh-${Date.now()}'
self.oninstall=e=>e.waitUntil(caches.open(name).then(c=>c.addAll(${JSON.stringify(['./', ...files])})).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('lh-')&&k!==name).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))
self.onfetch=e=>{if(e.request.url.startsWith(self.registration.scope))e.respondWith(caches.open(name).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)))}
`,
)
