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
