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
