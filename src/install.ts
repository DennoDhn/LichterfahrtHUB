// PWA-Installation: Plattformerkennung, Systemdialog (beforeinstallprompt) und Anzeigeregeln.
// Vorrang hat Feature Detection (Ereignis vorhanden, display-mode, navigator.standalone, Touch-Punkte).
// Der User-Agent dient nur dort, wo es kein Merkmal gibt: Plattformname und In-App-Browser.

export type Platform =
  'ios' | 'ipados' | 'android' | 'windows' | 'macos' | 'linux' | 'chromeos' | 'andere'
export type Browser = 'safari' | 'chrome' | 'edge' | 'firefox' | 'samsung' | 'opera' | 'inapp' | 'andere'
export type Env = {
  platform: Platform
  browser: Browser
  /** Name des In-App-Browsers, falls erkannt (Instagram, Facebook …). */
  inApp?: string
  standalone: boolean
  /** Systemdialog über beforeinstallprompt steht bereit. */
  prompt: boolean
  mobile: boolean
}
/** Wie installiert werden kann. */
export type Method =
  | 'installiert'
  | 'systemdialog'
  | 'ios-teilen'
  | 'inapp-öffnen'
  | 'android-menü'
  | 'desktop-menü'
  | 'safari-dock'
  | 'nicht-unterstützt'

type Probe = {
  ua: string
  platform?: string
  maxTouchPoints?: number
  standaloneMedia?: boolean
  navigatorStandalone?: boolean
  referrer?: string
  prompt?: boolean
}

const inAppMarkers: [RegExp, string][] = [
  [/Instagram/i, 'Instagram'],
  [/FBAN|FBAV|FB_IAB|FBIOS/i, 'Facebook'],
  [/Messenger/i, 'Messenger'],
  [/WhatsApp/i, 'WhatsApp'],
  [/Line\//i, 'LINE'],
  [/musical_ly|BytedanceWebview|TikTok/i, 'TikTok'],
  [/LinkedInApp/i, 'LinkedIn'],
  [/Snapchat/i, 'Snapchat'],
  [/Pinterest/i, 'Pinterest'],
  [/Twitter|XApp/i, 'X'],
  [/GSA\//i, 'Google-App'],
]

/** Reine Erkennung aus Merkmalen, ohne Zugriff auf globale Objekte (testbar). */
export function detect(p: Probe): Env {
  const ua = p.ua
  const touchMac = p.platform === 'MacIntel' && (p.maxTouchPoints ?? 0) > 1
  const platform: Platform = /iPhone|iPod/.test(ua)
    ? 'ios'
    : /iPad/.test(ua) || touchMac
      ? 'ipados'
      : /Android/.test(ua)
        ? 'android'
        : /CrOS/.test(ua)
          ? 'chromeos'
          : /Windows/.test(ua)
            ? 'windows'
            : /Macintosh|Mac OS X/.test(ua)
              ? 'macos'
              : /Linux/.test(ua)
                ? 'linux'
                : 'andere'
  const inApp =
    inAppMarkers.find(([re]) => re.test(ua))?.[1] ?? (/; wv\)/.test(ua) ? 'App-Ansicht' : undefined)
  const browser: Browser = inApp
    ? 'inapp'
    : /EdgiOS|EdgA|Edg\//.test(ua)
      ? 'edge'
      : /SamsungBrowser/.test(ua)
        ? 'samsung'
        : /OPR\/|OPiOS|Opera/.test(ua)
          ? 'opera'
          : /FxiOS|Firefox\//.test(ua)
            ? 'firefox'
            : /CriOS|Chrome\//.test(ua)
              ? 'chrome'
              : /Safari\//.test(ua)
                ? 'safari'
                : 'andere'
  return {
    platform,
    browser,
    inApp,
    standalone: !!(
      p.standaloneMedia ||
      p.navigatorStandalone ||
      p.referrer?.startsWith('android-app://')
    ),
    prompt: !!p.prompt,
    mobile: platform === 'ios' || platform === 'ipados' || platform === 'android',
  }
}

/** Wählt den passenden Installationsweg. Ein vorhandener Systemdialog hat immer Vorrang. */
export function method(e: Env): Method {
  if (e.standalone) return 'installiert'
  if (e.browser === 'inapp') return 'inapp-öffnen'
  if (e.prompt) return 'systemdialog'
  if (e.platform === 'ios' || e.platform === 'ipados') return 'ios-teilen'
  if (e.platform === 'android') return 'android-menü'
  if (e.platform === 'macos' && e.browser === 'safari') return 'safari-dock'
  if (['chrome', 'edge', 'opera'].includes(e.browser)) return 'desktop-menü'
  return 'nicht-unterstützt'
}

// ---------- Laufzeit: Systemdialog und Installationsstatus ----------

type PromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}
let deferred: PromptEvent | undefined
let installedNow = false
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())
export const onInstall = (l: () => void) => {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}

/** In diesem Tab wurde gerade installiert (der Tab selbst bleibt eine Browseransicht). */
export const justInstalled = () => installedNow

/** Früh aufrufen (vor dem ersten Rendern), damit kein beforeinstallprompt verloren geht. */
export function captureInstall() {
  window.addEventListener('beforeinstallprompt', (ev) => {
    ev.preventDefault()
    deferred = ev as PromptEvent
    emit()
  })
  window.addEventListener('appinstalled', () => {
    deferred = undefined
    installedNow = true
    setPrefs({ installed: Date.now() })
    emit()
  })
  matchMedia('(display-mode: standalone)').addEventListener?.('change', emit)
}

export function env(): Env {
  const nav = navigator as Navigator & { standalone?: boolean }
  const e = detect({
    ua: navigator.userAgent,
    platform: navigator.platform,
    maxTouchPoints: navigator.maxTouchPoints,
    standaloneMedia:
      matchMedia('(display-mode: standalone)').matches ||
      matchMedia('(display-mode: window-controls-overlay)').matches ||
      matchMedia('(display-mode: minimal-ui)').matches,
    navigatorStandalone: nav.standalone,
    referrer: document.referrer,
    prompt: !!deferred,
  })
  return { ...e, standalone: e.standalone || installedNow }
}

/** Öffnet den Systemdialog. Nur nach einer Nutzeraktion aufrufen. */
export async function runPrompt(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
  const ev = deferred
  if (!ev) return 'unavailable'
  deferred = undefined // Ein Ereignis lässt sich nur einmal verwenden.
  emit()
  await ev.prompt()
  const { outcome } = await ev.userChoice
  if (outcome === 'dismissed') setPrefs({ installSnooze: Date.now() + 30 * DAY })
  return outcome
}

// ---------- Anzeigeregeln (eigener Speicher, unabhängig von den Demodaten) ----------

export const DAY = 24 * 60 * 60 * 1000
const PREFS = 'lichterhub-ui'
export type Prefs = {
  /** Willkommensfenster dauerhaft ausgeblendet. */
  welcomeNever?: boolean
  /** Bis zu diesem Zeitpunkt keinen automatischen Installationshinweis zeigen. */
  installSnooze?: number
  /** Installationshinweis dauerhaft abgelehnt. */
  installNever?: boolean
  installed?: number
}
export function prefs(): Prefs {
  try {
    return JSON.parse(localStorage.getItem(PREFS) || '{}') as Prefs
  } catch {
    return {}
  }
}
export function setPrefs(patch: Partial<Prefs>) {
  try {
    localStorage.setItem(PREFS, JSON.stringify({ ...prefs(), ...patch }))
  } catch {
    /* Speicher nicht verfügbar */
  }
}

/** Darf der Installationshinweis jetzt von selbst erscheinen? */
export function mayNudge(
  e: Env,
  p: Prefs,
  ctx: { now: number; presenting: boolean; welcomeOpen: boolean; engaged: boolean },
) {
  const m = method(e)
  if (m === 'installiert' || m === 'nicht-unterstützt' || m === 'desktop-menü' || m === 'safari-dock')
    return false
  if (p.installNever || p.installed || (p.installSnooze && p.installSnooze > ctx.now)) return false
  if (ctx.presenting || ctx.welcomeOpen || !ctx.engaged) return false
  return true
}
