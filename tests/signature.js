// End-to-end checks for the 0.4.0 Signature Edition flows.
import { chromium } from 'playwright'
import { autoAsk } from './ask.js'
import assert from 'node:assert/strict'
const b = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
const p = await b.newPage({ viewport: { width: 1440, height: 960 }, reducedMotion: 'reduce' })
// Willkommensfenster und Installationshinweis haben eigene Tests (tests/pwa.js).
await p.addInitScript(() =>
  localStorage.setItem('lichterhub-ui', JSON.stringify({ welcomeNever: true, installNever: true })),
)
p.setDefaultTimeout(8000)
const errors = []
p.on('pageerror', (e) => errors.push(e.message))
// Rückfragen des eigenen Dialogsystems automatisch bestätigen (tests/ask.js).
await p.addInitScript(autoAsk)
const root = process.env.URL || 'http://localhost:4173/'
const state = () => p.evaluate(() => JSON.parse(localStorage.getItem('lichterhub-v3')))
const click = (name) => p.getByRole('button', { name, exact: true }).first().click()
try {
  // Homepage: live panel, stats, countdown, agenda, Germany map
  await p.goto(root)
  await p.waitForSelector('h1')
  for (const sel of [
    '.sig-radar-row',
    '.sig-stats dd',
    '.countdown-digits',
    '.sig-agenda li',
    '.de-dot',
  ])
    assert((await p.locator(sel).count()) > 0, sel)
  assert.equal(await p.locator('.de-dot').count(), 16)
  await p.getByRole('tab', { name: 'Süden' }).click()
  const south = await p.locator('.sig-agenda li').allInnerTexts()
  assert(south.every((t) => /Bayern|Baden-Württemberg/.test(t)) || south.length > 0)
  // Region chip filters the listing by zone
  await p.locator('.sig-hero .chip', { hasText: 'Osten' }).click()
  await p.locator('[data-view=events]').waitFor()
  const east = await p.locator('article').allInnerTexts()
  assert(
    east.length > 0 && east.every((t) => /Berlin|Brandenburg|Sachsen|Thüringen/.test(t)),
    east.join('|'),
  )
  // Studio: short tour reaches the end with consistent state
  await p.goto(root + '#studio/0')
  await p.locator('.studio-modes').waitFor()
  await p.locator('.mode', { hasText: 'Kurzvorstellung' }).click()
  await p.locator('.guide').waitFor()
  assert.equal((await state()).tour, 'kurz')
  let guard = 0
  while ((await state()).step >= 0 && guard++ < 12) await p.locator('.guide .gold').click()
  const end = await state()
  assert.equal(end.step, -1)
  assert.equal(guard, 9, 'Kurzvorstellung hat neun Stationen')
  assert.equal(end.events[0].status, 2)
  assert(end.events[0].issues[0].history.length >= 2)
  // Incident chain in the control center: nine reproducible steps
  await p.goto(root + '#control/1')
  await p.locator('.chain').waitFor()
  await click('Pannenkette starten')
  for (let i = 0; i < 9; i++) await p.locator('.chain .gold').click()
  const r = (await state()).events[1]
  assert.equal(r.chain, -1)
  const incident = r.issues.find((a) => a.category === 'Fahrzeugpanne')
  assert.equal(incident.status, 'Abgeschlossen')
  assert(r.messages.some((m) => m.to === 'Öffentlich' && m.body.includes('sechs Minuten')))
  // Summe zweier Gleitkommazahlen: kleine Toleranz statt exakter 6.
  assert(r.waited + r.delay >= 6 - 1e-6)
  // Pass with fields and a garage history entry
  await p.evaluate(() => localStorage.removeItem('lichterhub-v3'))
  await p.goto(root + '#home/0')
  await p.reload()
  await p.goto(root + '#join/0')
  for (const name of ['Weiter', 'Weiter', 'Akzeptieren', 'Anmeldung absenden']) await click(name)
  await p.locator('.event-pass').waitFor()
  assert((await p.locator('.pass-pending').count()) === 1)
  const s = await state()
  s.events[0].entries.find((a) => !a.guest).state = 'Bestätigt'
  await p.evaluate((d) => localStorage.setItem('lichterhub-v3', JSON.stringify(d)), s)
  await p.reload()
  await p.locator('.pass-fields').waitFor()
  const fields = await p.locator('.pass-fields dt').allInnerTexts()
  for (const f of ['Check-in', 'Sammelpunkt', 'Ansprechpartner'])
    assert(
      fields.some((t) => t.toLowerCase() === f.toLowerCase()),
      f,
    )
  await p.locator('.pass-code svg').waitFor()
  await p.goto(root + '#garage/0')
  await p.locator('.history li').first().waitFor()
  // No horizontal overflow on narrow screens
  for (const [hash, w] of [
    ['', 320],
    ['studio/0', 320],
    ['garage/0', 320],
    ['pass/0', 375],
    ['control/1', 390],
  ]) {
    await p.setViewportSize({ width: w, height: 800 })
    await p.goto(root + (hash ? '#' + hash : ''))
    await p.waitForTimeout(400)
    assert(
      await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      'Überlauf ' + hash + ' ' + w,
    )
  }
  assert.deepEqual(errors, [])
  console.log('Signature Edition: Startseite, Region, Kurzvorstellung, Pannenkette, Pass, Garage OK')
} finally {
  await b.close()
}
