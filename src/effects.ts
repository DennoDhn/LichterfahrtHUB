// Adaptive Effektsteuerung, Saisonebene, Klang- und Haptik-Einstellungen.
// Die Stufe wird als data-fx am <html> gesetzt; CSS entscheidet daran, welche dekorativen
// Ebenen laufen. Signale: prefers-reduced-motion, saveData, Kerne, Gerätespeicher und gemessene
// Bildzeiten. Kein User-Agent, keine Gerätekennung. Fehlende Signale gelten als unbekannt.

export type FxMode = 'auto' | 'cinematic' | 'balanced' | 'performance' | 'reduced'
export type FxLevel = Exclude<FxMode, 'auto'>
export type Season = 'christmas' | 'classic'
export type FxSettings = {
  mode: FxMode
  season: Season
  sound: boolean
  /** 0 bis 1 */
  volume: number
  haptics: boolean
}
export type Signals = {
  reducedMotion: boolean
  saveData?: boolean
  cores?: number
  memory?: number
  /** Gemessene Renderleistung dauerhaft schwach. */
  slowFrames?: boolean
}

export const fxDefaults: FxSettings = {
  mode: 'auto',
  season: 'christmas',
  sound: false,
  volume: 0.5,
  haptics: false,
}
const KEY = 'lichterhub-fx'

/** Reine Entscheidung (getestet): welche Stufe gilt für diese Einstellung und diese Signale? */
export function resolveFx(mode: FxMode, s: Signals): FxLevel {
  // Die Systemeinstellung „Bewegung reduzieren“ gilt immer, auch bei gewählter Stufe.
  if (s.reducedMotion) return 'reduced'
  if (mode !== 'auto') return mode
  if (s.saveData || s.slowFrames) return 'performance'
  if ((s.cores !== undefined && s.cores <= 4) || (s.memory !== undefined && s.memory <= 4))
    return 'balanced'
  return 'cinematic'
}

export const fxLabels: Record<FxMode, string> = {
  auto: 'Automatisch',
  cinematic: 'Cinematic',
  balanced: 'Ausgewogen',
  performance: 'Leistung',
  reduced: 'Reduzierte Bewegung',
}

let settings: FxSettings = read()
let slow = false
const listeners = new Set<() => void>()

function read(): FxSettings {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '{}') as Partial<FxSettings>
    return {
      mode: v.mode && v.mode in fxLabels ? v.mode : fxDefaults.mode,
      season: v.season === 'classic' ? 'classic' : 'christmas',
      sound: !!v.sound,
      volume: typeof v.volume === 'number' ? Math.min(1, Math.max(0, v.volume)) : fxDefaults.volume,
      haptics: !!v.haptics,
    }
  } catch {
    return { ...fxDefaults }
  }
}

export function signals(): Signals {
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean }
    deviceMemory?: number
  }
  return {
    reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
    saveData: nav.connection?.saveData,
    cores: nav.hardwareConcurrency || undefined,
    memory: nav.deviceMemory,
    slowFrames: slow,
  }
}

export const fx = () => settings
export const fxLevel = () => resolveFx(settings.mode, signals())
export const onFx = (l: () => void) => {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}

let snapshot = { ...settings, level: 'balanced' as FxLevel }
/** Für useSyncExternalStore: stabile Referenz bis zur nächsten Änderung. */
export const fxSnapshot = () => snapshot

function apply() {
  const level = fxLevel()
  snapshot = { ...settings, level }
  const html = document.documentElement
  html.dataset.fx = level
  html.dataset.season = settings.season
  listeners.forEach((l) => l())
}

export function setFx(patch: Partial<FxSettings>) {
  settings = { ...settings, ...patch }
  try {
    localStorage.setItem(KEY, JSON.stringify(settings))
  } catch {
    /* Speicher nicht verfügbar: Einstellung gilt für diese Sitzung */
  }
  apply()
}

/**
 * Misst nach dem Start einmalig rund zwei Sekunden lang die Bildzeiten (nur sichtbarer Tab).
 * Liegt der Median über 34 ms (unter etwa 30 Bildern pro Sekunde), gilt die Leistung als schwach,
 * und die automatische Stufe sinkt auf „Leistung“.
 */
function measure() {
  if (settings.mode !== 'auto' || document.hidden) return
  const times: number[] = []
  let last = 0
  const tick = (t: number) => {
    if (last) times.push(t - last)
    last = t
    if (times.length < 90 && !document.hidden) requestAnimationFrame(tick)
    else if (times.length >= 30) {
      const m = times.sort((a, b) => a - b)[times.length >> 1]
      if (m > 34) {
        slow = true
        apply()
      }
    }
  }
  requestAnimationFrame(tick)
}

/** Früh aufrufen: setzt Stufe und Saison, pausiert Animationen bei verborgenem Tab. */
export function startEffects() {
  apply()
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change', apply)
  const vis = () => {
    if (document.hidden) document.documentElement.dataset.hidden = ''
    else delete document.documentElement.dataset.hidden
  }
  document.addEventListener('visibilitychange', vis)
  vis()
  // Nach dem ersten Rendern messen, damit die Messung nicht den Start belastet.
  const idle = (window as Window & { requestIdleCallback?: (f: () => void) => void }).requestIdleCallback
  setTimeout(() => (idle ? idle(measure) : measure()), 1500)
}

/**
 * Pausiert dekorative Animationen eines Elements, solange es nicht im Bild ist
 * (Ref-Callback für Atmosphäre-Ebenen).
 */
export function whenVisible(el: HTMLElement | null) {
  if (!el || !('IntersectionObserver' in window)) return
  const io = new IntersectionObserver(([e]) => el.classList.toggle('offscreen', !e.isIntersecting))
  io.observe(el)
}

// ---------- Haptik ----------

export const hapticsSupported = () => typeof navigator.vibrate === 'function'
const patterns = { tap: 8, confirm: [12, 40, 12], success: [10, 60, 24] }
/** Kurzes Feedback; nur wenn unterstützt und eingeschaltet. */
export function buzz(kind: keyof typeof patterns = 'tap') {
  if (!settings.haptics || !hapticsSupported()) return false
  try {
    return navigator.vibrate(patterns[kind])
  } catch {
    return false
  }
}
