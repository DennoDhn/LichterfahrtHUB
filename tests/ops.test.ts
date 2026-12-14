import { test, expect } from 'vitest'
import { seed } from '../src/model'
import { ANCHOR, bindClock, nowMs, advance, countdownText, startOf, defaultClock } from '../src/clock'
import { attention, overlaps, unstaffed, convoyLength } from '../src/ops'
import { missing } from '../src/drafts'

test('Demo-Zeit ist reproduzierbar und unabhängig von der Systemzeit', () => {
  const db = seed()
  bindClock(() => db.clock)
  expect(nowMs()).toBe(ANCHOR)
  expect(countdownText(startOf(db.events[0]))).toBe('23 Std. 50 Min.')
  advance(db.clock, 3600)
  expect(countdownText(startOf(db.events[0]))).toBe('22 Std. 50 Min.')
  db.clock.mode = 'system'
  advance(db.clock, 3600)
  expect(db.clock.at).toBe(ANCHOR + 3600000)
  expect(Math.abs(nowMs() - Date.now())).toBeLessThan(1000)
  bindClock(defaultClock)
})
test('Handlungsbedarf erkennt Prüfungen, Posten und Überschneidungen', () => {
  const db = seed()
  bindClock(() => db.clock)
  const e = db.events[0]
  expect(attention(db, e).map((n) => n.id)).toContain('entries')
  e.posts[1].available = false
  e.posts[2].user = e.posts[0].user
  expect(unstaffed(e)).toHaveLength(1)
  expect(overlaps(e)).toEqual([[0, 2]])
  const needs = attention(db, e)
  expect(needs[0].level).toBe('bad')
  expect(needs.map((n) => n.id)).toEqual(expect.arrayContaining(['posts', 'shifts']))
  bindClock(defaultClock)
})
test('Konvoilänge unterscheidet echte und geschätzte Werte', () => {
  const e = seed().events[0]
  const c = convoyLength(e)
  expect(c.vehicles).toBe(c.known + c.estimated)
  expect(c.meters).toBeGreaterThan(c.gaps)
})
test('Assistent meldet fehlende Pflichtangaben und Fristfehler', () => {
  const list = missing({ name: 'Test' })
  expect(list.some((m) => m.label === 'Region')).toBe(true)
  const ok = missing({
    name: 'T',
    org: '0',
    region: 'Kiel',
    meeting: 'Platz',
    date: '2026-12-20',
    start: '17:00',
    deadline: '2026-12-21',
    capacity: '10',
    types: 'Traktor',
    gap: '8',
    pace: '12',
    route: 'x',
    posts: '2',
    terms: 'x',
  })
  expect(ok.map((m) => m.label)).toEqual(['Anmeldeschluss liegt nach dem Termin'])
})
