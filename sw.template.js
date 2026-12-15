// LichterfahrtHUB Service Worker (vom Build erzeugt, siehe cache.js).
// Ein Service Worker gehört zu genau einem Build: Er liefert nur Dateien aus seinem eigenen Cache.
// Eine neue Version wartet, bis die Seite sie ausdrücklich übernimmt (Nachricht "activate-update").
// So mischt eine geöffnete Seite nie Dateien zweier Builds.
const CACHE = __CACHE__
const BUILD = __BUILD__
const FILES = __FILES__

self.addEventListener('install', (event) => {
  // cache: 'reload' umgeht den HTTP-Cache, damit kein älteres index.html in den neuen Build gerät.
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))),
  )
})

self.addEventListener('activate', (event) => {
  // Nur eigene, veraltete Caches entfernen (Präfix "lh-"), fremde Caches bleiben unberührt.
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('lh-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('message', (event) => {
  if (event.data === 'activate-update') self.skipWaiting()
  if (event.data === 'build') event.source?.postMessage({ build: BUILD })
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return
  const url = new URL(request.url)
  // Versionsdatei immer frisch aus dem Netz, damit die Update-Prüfung den Server sieht.
  if (url.pathname.endsWith('/version.json')) return
  if (request.mode === 'navigate') {
    // Seitenaufrufe (auch mit #Route oder ?Parameter) erhalten die index.html dieses Builds.
    event.respondWith(
      caches.open(CACHE).then((cache) =>
        cache.match('./index.html').then((hit) => hit || fetch(request)),
      ),
    )
    return
  }
  event.respondWith(
    caches.open(CACHE).then((cache) => cache.match(request, { ignoreSearch: true }).then((hit) => hit || fetch(request))),
  )
})
