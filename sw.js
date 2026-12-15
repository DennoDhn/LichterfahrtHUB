// LichterfahrtHUB Service Worker (vom Build erzeugt, siehe cache.js).
// Ein Service Worker gehört zu genau einem Build: Er liefert nur Dateien aus seinem eigenen Cache.
// Eine neue Version wartet, bis die Seite sie ausdrücklich übernimmt (Nachricht "activate-update").
// So mischt eine geöffnete Seite nie Dateien zweier Builds.
const CACHE = "lh-0.6.2-18f1c34-202612150803"
const BUILD = "0.6.2-18f1c34-202612150803"
const FILES = ["./","0.webp","1.webp","192.png","2.webp","3.webp","512.png","Manrope.txt","app.webmanifest","apple-touch-icon.png","badge0.svg","badge1.svg","badge2.svg","badge3.svg","favicon.svg","hero.webp","index.html","mark.svg","maskable-512.png","night-mobile.webp","night.webp","assets/Control-DQ-bwpBv.js","assets/Crew-DIahyLdq.js","assets/Map-CIGW-MKW.css","assets/Map-CgIvQMkI.js","assets/OfficePages-DSI0iSBJ.js","assets/Onboarding-CqCoY_R9.js","assets/Platform-DN86_jlO.js","assets/Roster-CetYGKkh.js","assets/RouteStudio-DCPVsaev.js","assets/Studio-8xQ-Ec2D.js","assets/Wizard-CY-0CdEs.js","assets/app-D3HwTFWI.css","assets/app-Qz1fUSCD.js","assets/basemap-D2iQjKsO.js","assets/check-gpcRsUF9.js","assets/esm-Dkm8S54H.js","assets/manrope-cyrillic-wght-normal-DfGDO6bq.woff2","assets/manrope-greek-wght-normal-DYTlBpHj.woff2","assets/manrope-latin-ext-wght-normal-C-cYlMBm.woff2","assets/manrope-latin-wght-normal-B6Sd7_ZV.woff2","assets/manrope-vietnamese-wght-normal-CYN2vEce.woff2","assets/minimize-ZmELxf4A.js","assets/ops-BR-BxVL9.js"]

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
