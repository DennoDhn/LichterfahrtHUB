/**
 * Demo-Zeitbasis. Alle Zeitangaben der Anwendung (Countdowns, Fristen,
 * Zeitstempel von Meldungen und Vorgängen) lesen ausschließlich über
 * `nowMs()`. Im Demo-Modus läuft eine eigene, gespeicherte Uhr ab einem
 * festen Ankerpunkt; im Systemmodus gilt die Gerätezeit. Beide werden nie
 * gemischt.
 */
export const ANCHOR = Date.parse('2026-12-14T17:10:00+01:00')
export type Clock = { mode: 'demo' | 'system'; at: number }
export const defaultClock = (): Clock => ({ mode: 'demo', at: ANCHOR })
let source: () => Clock = defaultClock
export function bindClock(get: () => Clock) {
  source = get
}
export function nowMs() {
  const c = source()
  return c.mode === 'system' ? Date.now() : c.at
}
/** Lässt die Demo-Uhr um reale Sekunden weiterlaufen. */
export function advance(c: Clock, seconds: number) {
  if (c.mode === 'demo') c.at += Math.round(seconds * 1000)
}
const berlin = (o: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', ...o })
export const clockTime = (ms = nowMs()) => berlin({ timeStyle: 'medium' }).format(ms)
export const clockShort = (ms = nowMs()) => berlin({ timeStyle: 'short' }).format(ms)
export const clockStamp = (ms = nowMs()) =>
  berlin({ dateStyle: 'medium', timeStyle: 'short' }).format(ms)
export const clockDate = (ms = nowMs()) =>
  berlin({ year: 'numeric', month: '2-digit', day: '2-digit' })
    .format(ms)
    .split('.')
    .reverse()
    .join('-')
/** Startzeitpunkt einer Veranstaltung (Winterzeit, MEZ). */
export const startOf = (r: { date: string; start: string }) =>
  Date.parse(r.date + 'T' + r.start + ':00+01:00')
export function until(target: number, from = nowMs()) {
  const left = Math.max(0, target - from)
  return {
    left,
    days: Math.floor(left / 86400000),
    hours: Math.floor(left / 3600000) % 24,
    minutes: Math.floor(left / 60000) % 60,
    seconds: Math.floor(left / 1000) % 60,
  }
}
export function countdownText(target: number, from = nowMs()) {
  const t = until(target, from)
  if (!t.left) return ''
  return (t.days ? t.days + ' Tg. ' : '') + t.hours + ' Std. ' + t.minutes + ' Min.'
}
