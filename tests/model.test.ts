import { test, expect } from 'vitest'
import { seed, tick, position, timeline, distance } from '../src/model'
test('Mandanten bleiben getrennt', () => {
  const { events } = seed()
  expect(events.filter((e) => e.status === 1)).toHaveLength(3)
  events[0].draft[0].name = 'Neu'
  expect(events[0].route[0].name).toBe('Festplatz')
  const other = structuredClone(events[2])
  tick(events[1], 5)
  expect(events[2]).toEqual(other)
})
test('Verzögerung, Pause und Signalverlust', () => {
  const e = seed().events[1]
  e.delay = 3
  tick(e, 6)
  expect(e.delay).toBe(1)
  e.paused = true
  tick(e, 6)
  expect(e.delay).toBe(1)
  e.paused = false
  e.lost = true
  tick(e, 6)
  expect(e.delay).toBe(1)
  e.lost = false
  tick(e, 6)
  expect(e.elapsed).toBe(10)
})
test('Interpolation mit Halt', () => {
  const { route } = seed().events[0],
    a = timeline(route)[3]
  expect(position(route, a.min + 1).km).toBeCloseTo(a.km)
  expect(position(route, 1).km).toBeCloseTo(0.2)
  expect(distance(route[0], route[0])).toBe(0)
})
import { admit, checkIn } from '../src/participation'
import { mode, pathOf } from '../src/geometry'
test('Zwei Fahrzeuge erhalten getrennte Ausweise und Freigaben', () => {
  const r = seed().events[0]
  const first = admit(r, 'A', '0', 'Nein')!,
    second = admit(r, 'B', '1', 'Ja')!
  expect(admit(r, 'A', '0', 'Nein')).toBeUndefined()
  expect(first.id).not.toBe(second.id)
  expect(checkIn(first)).toBe(false)
  second.state = 'Bestätigt'
  expect(checkIn(second)).toBe(true)
  expect(first.state).toBe('Eingereicht')
})
test('Geometrie, Export und Fahrt folgen derselben Straße', () => {
  for (const e of seed().events.slice(0, 4)) {
    expect(mode(e.route)).toBe('Straßenverlauf')
    expect(pathOf(e.route).length).toBeGreaterThan(30)
    const t = timeline(e.route)
    for (const point of t) expect(position(e.route, point.min).km).toBeCloseTo(point.km)
    e.route[1].lat += 0.01
    expect(mode(e.route)).toBe('Straße + Luftlinie')
  }
})
test('Wartezeit bleibt nach dem Halt in der Uhrzeit erhalten', () => {
  const e = seed().events[1]
  e.delay = 5
  tick(e, 18)
  expect(e.waited).toBe(5)
  expect(e.delay).toBe(0)
  expect(e.elapsed).toBe(10)
})
test('Kein Einreichen bei geschlossener Teilnahme oder doppelter Anmeldung', () => {
  const r = seed().events[0]
  const before = r.entries.length
  r.off.push('Anmeldung')
  expect(admit(r, 'A', '0', 'Nein')).toBeUndefined()
  r.off = []
  r.status = 1
  expect(admit(r, 'B', '1', 'Ja')).toBeUndefined()
  expect(r.entries).toHaveLength(before)
})

import { fleet } from '../src/convoy'
import { matchRoad, importedPoints } from '../src/geometry'
import { activate } from '../src/Tours'
import { planLength, placed, reorder } from '../src/organization'
import { restore } from '../src/model'
import { vi } from 'vitest'

test('Mehrere Regionen teilen dieselbe Organisation mit gültigen Mitgliedschaften', () => {
  const { orgs, events } = seed()
  expect(events[0].org).toBe(events[4].org)
  expect(events[0].state).not.toBe(events[4].state)
  for (const e of events)
    expect(e.eventMembers.every((id) => orgs[e.org].members.some((m) => m.user === id))).toBe(true)
  expect(orgs.filter((o) => o.members.some((m) => m.user === 1)).length).toBeGreaterThan(1)
})
test('Aufstelllänge, Gruppen und Abstand folgen den bestätigten Fahrzeugen', () => {
  const e = seed().events[1]
  const n = placed(e).length,
    km = planLength(e)
  e.gap++
  expect(planLength(e)).toBe(km + n - 1)
  const first = e.entries[0]
  reorder(e.entries, 0, 3)
  expect(e.entries[3]).toBe(first)
  expect(fleet(e).reduce((n, g) => n + g.items, 0)).toEqual(n)
  for (let i = 0; i < 60; i++) {
    const slots = fleet(e)
    expect(slots.slice(1).every((a, j) => slots[j].pos.km >= a.pos.km)).toBe(true)
    tick(e, 4)
  }
  e.lost = true
  expect(fleet(e).every((g) => g.velocity === 0)).toBe(true)
})
test('Variantenwechsel nur bei Stillstand und identischer gefahrener Strecke', () => {
  const e = seed().events[1]
  const alt = e.tours[1]
  expect(activate(e, alt.points, alt.name)).toMatch(/pausieren/)
  e.paused = true
  const before = fleet(e).map((g) => g.pos.km)
  expect(activate(e, alt.points, alt.name)).toBe('Route veröffentlicht')
  expect(fleet(e).map((g) => g.pos.km)).toEqual(before)
  expect(e.posts.some((p) => !p.available)).toBe(true)
  const invalid = structuredClone(e.route)
  invalid[0].lat += 0.01
  expect(activate(e, invalid, 'Fehler')).toMatch(/Wechsel/)
  expect(e.versions).toHaveLength(1)
})
test('Import behält alle Stützpunkte, akzeptiert nur gültige Koordinaten', () => {
  const coords = Array.from({ length: 73 }, (_, i) => [8 + i * 0.01, 53])
  const points = importedPoints(coords)
  expect(mode(points)).toContain('ungeprüft')
  expect([...new Set(pathOf(points).map((p) => p.lng))]).toEqual(coords.map((c) => c[0]))
  expect(() =>
    importedPoints([
      [2, 3],
      [2, 99],
    ]),
  ).toThrow()
  expect(matchRoad(points)).toBeUndefined()
  const e = seed().events[0]
  e.draft[1].lat += 0.0002
  expect(mode(matchRoad(e.draft)!)).toBe('Straßenverlauf')
})
test('Speicherübernahme aus v2 erhält eigene Angaben und begrenzt Posten', () => {
  const old = seed()
  old.version = 2
  old.events.forEach((r) => (r.org = r.id))
  old.events[0].route.splice(2)
  old.events[0].name = 'Eigene Fahrt'
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => (key === 'lichterhub-v2' ? JSON.stringify(old) : null),
  })
  try {
    const db = restore()
    expect(db.events[0].name).toBe('Eigene Fahrt')
    expect(db.events[0].posts.every((p) => p.point < 2)).toBe(true)
    expect(db.version).toBe(3)
    expect(db.events[4].org).toEqual(0)
  } finally {
    vi.unstubAllGlobals()
  }
})
import { switchPerson, memberPages } from '../src/work'
test('Rollenvorschau beachtet Mitglied und Veranstaltung, Favoriten wechseln mit dem Profil', () => {
  const db = seed(),
    e = db.events[0]
  db.scopePreview = true
  e.fav = true
  expect(memberPages(db, e)).toBeNull()
  switchPerson(db, 2)
  expect(e.fav).toBe(false)
  expect(memberPages(db, e)).toContain('registry')
  expect(memberPages(db, e)).not.toContain('editor')
  e.eventMembers = []
  expect(memberPages(db, e)).toEqual([])
  switchPerson(db, 0)
  expect(e.fav).toBe(true)
})
