// LichterfahrtHUB Service Worker (vom Build erzeugt, siehe cache.js).
// Ein Service Worker gehört zu genau einem Build: Er liefert nur Dateien aus seinem eigenen Cache.
// Eine neue Version wartet, bis die Seite sie ausdrücklich übernimmt (Nachricht "activate-update").
// So mischt eine geöffnete Seite nie Dateien zweier Builds.
const CACHE = "lh-0.6.1-29f0100-202612150600"
const BUILD = "0.6.1-29f0100-202612150600"
const FILES = ["./","0.webp","1.webp","192.png","2.webp","3.webp","512.png","Manrope.txt","app.webmanifest","badge0.svg","badge1.svg","badge2.svg","badge3.svg","hero.webp","index.html","mark.svg","night-mobile.webp","night.webp","assets/Control-C3B_DMrQ.js","assets/Crew-cfG4fbkr.js","assets/Map-CIGW-MKW.css","assets/Map-DvE39Jnf.js","assets/OfficePages-ncjU2nSd.js","assets/Onboarding-BYNw4U2p.js","assets/Platform-BrHdxP8P.js","assets/Roster-BxkBaMeZ.js","assets/RouteStudio-BmYsM5S-.js","assets/Studio-Cl-i87Ye.js","assets/Wizard-SCTmE2Hi.js","assets/app-B2TTnZgr.css","assets/app-DgCEDTPA.js","assets/basemap-D2iQjKsO.js","assets/check-vXIfZ8eE.js","assets/esm-DWFGv6aK.js","assets/info-DswwslAh.js","assets/manrope-cyrillic-wght-normal-DfGDO6bq.woff2","assets/manrope-greek-wght-normal-DYTlBpHj.woff2","assets/manrope-latin-ext-wght-normal-C-cYlMBm.woff2","assets/manrope-latin-wght-normal-B6Sd7_ZV.woff2","assets/manrope-vietnamese-wght-normal-CYN2vEce.woff2","assets/minimize-Buj_doK5.js","assets/ops-BxHynJzy.js"]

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
