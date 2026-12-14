import { clockTime, nowMs } from './clock'
import type { Store, Ride, Entry } from './model'
import { profiles } from './organization'
export type Work = {
  db: Store
  e: Ride
  save: (msg?: string) => void
  go: (page: string, r?: Ride) => void
  open: (name: string) => void
}
export function carName(db: Store, a: Entry) {
  return db.cars.find((c) => c.id === a.car)?.name || a.car
}
export function shortDate(e: Ride) {
  return new Date(e.date + 'T12:00').toLocaleDateString('de-DE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}
export function mail(w: Work, body: string, to: string, urgent = false) {
  const { db, e, save } = w
  const m = {
    body: body.trim(),
    to,
    urgent,
    read: false,
    time: clockTime(),
    author: db.person,
    seen: [db.person],
    at: nowMs(),
  }
  if (!m.body) return
  if (to === 'Organisation') db.orgMail.unshift({ ...m, org: e.org })
  else e.messages.unshift(m)
  save('Lokal gesendet · ' + profiles[db.person])
}

export function data(f: HTMLFormElement) {
  return Object.fromEntries(new FormData(f)) as Record<string, string>
}
export function csv(rows: string[][]) {
  const text = rows
    .map((row) =>
      row
        .map((cell) => '"' + (/^[\s]*[=@+\-]/.test(cell) ? "'" : '') + cell.replaceAll('"', '""') + '"')
        .join(';'),
    )
    .join('\r\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob(['\ufeff', text], { type: 'text/csv;charset=utf-8' }))
  a.download = 'Teilnehmer-Demo.csv'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}
export function memberPages(db: Store, e: Ride) {
  const member = db.orgs[e.org].members.find((m) => m.user === db.person)
  if (!db.scopePreview || member?.role === 'Leitung') return null
  if (!member || !e.eventMembers.includes(db.person)) return []
  const rights: Record<string, string[]> = {
    Disposition: ['registry', 'convoy', 'editor', 'crew', 'inbox', 'files', 'control'],
    'Check-in': ['registry', 'convoy'],
    Streckenplanung: ['editor', 'files'],
    Helferteam: ['crew', 'inbox'],
  }
  return ['schedule', ...(rights[member.role] ?? [])]
}
export function switchPerson(db: Store, id: number) {
  if (id === db.person) return
  db.preferences[db.person] = {
    settings: db.settings,
    events: db.events.map((e) => ({ fav: e.fav, watch: e.watch, alarm: e.alarm })),
  }
  const pref = db.preferences[id]
  db.settings = pref?.settings ?? []
  db.events.forEach((e, i) => {
    const a = pref?.events[i]
    e.fav = a?.fav ?? false
    e.watch = Math.min(a?.watch ?? 3, e.route.length - 1)
    e.alarm = !!a?.alarm && a.watch === e.watch
  })
  db.person = id
  db.user = true
}
