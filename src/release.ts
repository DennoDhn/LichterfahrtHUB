// Versionserkennung und kontrollierte Service-Worker-Aktualisierung.
// Ablauf: Der Browser lädt einen neuen Service Worker im Hintergrund. Er wartet, bis die Person
// „Jetzt aktualisieren“ wählt. Erst dann übernimmt er, und die Seite lädt genau einmal neu.
// Lokale Daten (localStorage) berührt die Aktualisierung nicht.

export const app = __APP_INFO__

export type Remote = { version: string; build: string; edition?: string }
export type UpdateState = {
  /** Service Worker: 'nicht unterstützt' | 'wird eingerichtet' | 'aktiv' | 'nicht registriert' | 'Fehler' */
  worker: string
  /** Neuer Build steht bereit (heruntergeladen, wartet auf Übernahme). */
  ready: boolean
  remote?: Remote
  checking: boolean
  lastCheck?: number
  message?: string
}

let state: UpdateState = {
  worker: 'serviceWorker' in navigator ? 'wird eingerichtet' : 'nicht unterstützt',
  ready: false,
  checking: false,
}
const listeners = new Set<() => void>()
const set = (patch: Partial<UpdateState>) => {
  state = { ...state, ...patch }
  listeners.forEach((l) => l())
}
export const updateState = () => state
export const onUpdate = (l: () => void) => {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}

let registration: ServiceWorkerRegistration | undefined
const RELOAD_KEY = 'lichterhub-update-reload'

async function readRemote(): Promise<Remote | undefined> {
  try {
    const r = await fetch('./version.json', { cache: 'no-store' })
    if (!r.ok) return undefined
    return (await r.json()) as Remote
  } catch {
    return undefined
  }
}

function watch(worker: ServiceWorker | null) {
  if (!worker) return
  const done = async () => {
    // Nur eine wartende Version mit vorhandener Steuerung ist ein Update (sonst Erstinstallation).
    if (worker.state === 'installed' && navigator.serviceWorker.controller) {
      const remote = await readRemote()
      set({
        ready: true,
        remote: remote || state.remote,
        message: state.message?.includes('wird geladen') ? 'Neue Version bereit.' : state.message,
      })
    }
  }
  if (worker.state === 'installed') void done()
  else worker.addEventListener('statechange', () => void done())
}

/** Registriert den Service Worker (nur im Produktionsbuild unter index.html bzw. Verzeichnis-URL). */
export function startRelease() {
  if (!('serviceWorker' in navigator)) return
  if (!(location.pathname.endsWith('/') || location.pathname.endsWith('index.html'))) {
    set({ worker: 'nicht registriert' })
    return
  }
  // Nach einer Übernahme genau einmal neu laden; ein zweites controllerchange in derselben Sitzung ignorieren.
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (sessionStorage.getItem(RELOAD_KEY) !== 'pending') return
    sessionStorage.setItem(RELOAD_KEY, 'done')
    location.reload()
  })
  navigator.serviceWorker
    .register('./sw.js')
    .then((reg) => {
      registration = reg
      set({ worker: reg.active ? 'aktiv' : 'wird eingerichtet' })
      reg.addEventListener('updatefound', () => watch(reg.installing))
      watch(reg.waiting)
      navigator.serviceWorker.ready.then(() => set({ worker: 'aktiv' }))
      // Regelmäßig prüfen, solange die Seite offen ist.
      setInterval(() => void checkForUpdate(true), 30 * 60 * 1000)
    })
    .catch(() => set({ worker: 'Fehler' }))
  if (sessionStorage.getItem(RELOAD_KEY) === 'done') {
    sessionStorage.removeItem(RELOAD_KEY)
    updated = true
  }
}

let updated = false
/** true genau einmal nach dem Neuladen, das ein Update übernommen hat. */
export const takeUpdated = () => {
  const u = updated
  updated = false
  return u
}

/** Fragt den Server nach einer neuen Version. Gibt eine verständliche Meldung zurück. */
export async function checkForUpdate(quiet = false) {
  if (!navigator.onLine) {
    if (!quiet) set({ message: 'Offline: Prüfung nicht möglich.' })
    return
  }
  set({ checking: true, message: undefined })
  const remote = await readRemote()
  try {
    await registration?.update()
  } catch {
    /* Netzwerkfehler: unten gemeldet */
  }
  if (registration?.waiting && navigator.serviceWorker.controller) watch(registration.waiting)
  const newer = remote && remote.build !== app.build
  set({
    checking: false,
    lastCheck: Date.now(),
    remote: remote || state.remote,
    message: quiet
      ? state.message
      : !remote
        ? 'Server nicht erreichbar.'
        : newer
          ? state.ready || registration?.waiting
            ? 'Neue Version bereit.'
            : 'Neue Version gefunden, wird geladen …'
          : 'Diese Version ist aktuell.',
  })
}

/** Gründe, die eine Übernahme jetzt verhindern (laufende Präsentation, offene Eingaben). */
export function blockers(presenting: boolean) {
  const reasons: string[] = []
  if (presenting) reasons.push('Eine Präsentation läuft. Bitte erst beenden.')
  const dialog = document.querySelector('dialog[open]:not(.update-dialog)')
  if (dialog) reasons.push('Ein Eingabefenster ist geöffnet. Bitte erst speichern oder schließen.')
  return reasons
}

const beforeUpdate: (() => void)[] = []
/** Wird unmittelbar vor der Übernahme aufgerufen, z. B. um den Demo-Zustand sofort zu speichern. */
export const onBeforeUpdate = (fn: () => void) => beforeUpdate.push(fn)

/** Übernimmt die wartende Version. Liefert false, wenn keine wartet. */
export function applyUpdate() {
  const waiting = registration?.waiting
  if (!waiting) return false
  beforeUpdate.forEach((fn) => fn())
  sessionStorage.setItem(RELOAD_KEY, 'pending')
  waiting.postMessage('activate-update')
  return true
}

export function workerMode() {
  return navigator.serviceWorker?.controller ? 'Offline-Speicher aktiv' : state.worker
}
