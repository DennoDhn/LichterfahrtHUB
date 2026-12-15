import { chromium } from 'playwright'
import { autoAsk } from './ask.js'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
const page = await browser.newPage()
// Willkommensfenster und Installationshinweis haben eigene Tests (tests/pwa.js).
await page.addInitScript(() =>
  localStorage.setItem('lichterhub-ui', JSON.stringify({ welcomeNever: true, installNever: true })),
)
const errors = []
page.on('pageerror', (e) => {
  errors.push(e.message)
  console.error(e.stack, page.url())
})
const url = process.env.URL || 'http://localhost:4173/'
const click = (name) => page.getByRole('button', { name, exact: true }).first().click({ timeout: 7500 })
const shot = async (n) => {
  await page.waitForTimeout(380)
  await page.screenshot({ path: '/tmp/' + n + '.jpg' })
}
await page.goto(url)
await page.waitForSelector('h1', { timeout: 10000 })
for (const width of [1440, 390, 320, 375, 430, 768, 1024, 1920]) {
  await page.setViewportSize({ width, height: 920 })
  await shot('home' + width)
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
}
page.setDefaultTimeout(8500)
// Rückfragen des eigenen Dialogsystems automatisch bestätigen (tests/ask.js).
await page.addInitScript(autoAsk)
const state = () => page.evaluate(() => JSON.parse(localStorage.getItem('lichterhub-v3')))
const event = async () => (await state()).events[0]
const route = async (s) => {
  await page.goto(url + '#' + s + '/0')
  await page.waitForTimeout(300)
}
await page.setViewportSize({ width: 1440, height: 940 })
await page.getByRole('searchbox').fill('28790')
await click('Suchen')
await page.locator('article .fav').click()
await page.reload()
assert((await event()).fav)
await route('garage')
await click('Fahrzeug hinzufügen')
await page.locator('dialog [name=name]').fill('Deutz 06')
await click('Speichern')
await page.getByText('Deutz 06').waitFor()
await page.getByRole('button', { name: 'Bearbeiten' }).last().click()
await page.locator('dialog [name=name]').fill('Deutz 07')
await click('Speichern')
assert.equal((await state()).cars[1].name, 'Deutz 07')
await route('ride')
for (const a of [
  'Jetzt anmelden',
  'Weiter',
  'Weiter',
  'Akzeptieren',
  'Anmeldung absenden',
  'Zum Veranstalter',
  'Bestätigen',
  'Pass anzeigen',
  'Demo-Check-in',
])
  await click(a)
assert.equal((await event()).entries.find((a) => !a.guest).state, 'Eingecheckt')
await shot('pass')
await click('Weiteres Fahrzeug anmelden')
for (const action of ['Weiter', 'Weiter', 'Akzeptieren', 'Anmeldung absenden']) await click(action)
const two = (await event()).entries.filter((a) => !a.guest)
assert.equal(two.length, 2)
assert.notEqual(two[0].id, two[1].id)
assert.notEqual(two[0].car, two[1].car)
assert.equal(two[0].state, 'Eingecheckt')
assert.equal(two[1].state, 'Eingereicht')
await page.reload()
await page.getByLabel('Pass wechseln').selectOption(two[0].id)
await page.locator('.pass-code svg').waitFor()
await route('editor')
await page.getByLabel('Punktname').first().fill('Startplatz')
await click('Route veröffentlichen')
assert.equal((await event()).route[0].name, 'Startplatz')
await shot('editor')
await route('post')
await page.getByLabel('Postenstatus').selectOption('Einsatzbereit')
assert.equal((await event()).post, 'Einsatzbereit')
await route('control')
await click('Live starten')
await page.waitForTimeout(800)
await click('Pause')
assert((await event()).elapsed > 0)
await route('pass')
await click('Problem melden')
await click('Intern melden')
await route('control')
await click('Übernehmen')
assert.equal((await event()).issues[0].status, 'In Bearbeitung')
await click('+5 min')
await click('Öffentlich informieren')
await click('Veröffentlichen')
assert.equal((await event()).messages[0].to, 'Öffentlich')
await shot('control')
await route('portal')
await click('Neue Veranstaltung')
await page.locator('dialog [name=name]').fill('Testfahrt')
await click('Speichern')
await click('Veröffentlichen')
assert.equal((await state()).events[16].status, 0)
await page.evaluate(() => navigator.serviceWorker.ready.then(() => true))
assert.equal(await page.locator('link[rel=manifest]').getAttribute('href'), './app.webmanifest')
await page.context().setOffline(true)
await page.reload()
await click('Demo')
await click('Präsentation starten')
for (let i = 1; i <= 20; i++) {
  await page.locator('.guide .gold').click()
  assert.equal((await state()).step, i === 20 ? -1 : i)
  if (i === 16) await shot('radar')
  if (i === 14) assert.equal((await event()).delay, 5)
  if (i === 18) assert.equal((await event()).waited, 5)
}
assert.equal((await event()).status, 2)
assert.equal((await event()).issues[0].status, 'Gelöst')
for (const width of [320, 390, 768, 1024]) {
  await page.setViewportSize({ width, height: 840 })
  for (const view of [
    'portal',
    'control',
    'post',
    'editor',
    'profile',
    'ride',
    'events',
    'admin',
    'garage',
  ]) {
    await route(view)
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth))
      errors.push(view + ' ' + width)
    if (width === 390) await shot('m' + view)
  }
}
await browser.close()
assert.deepEqual(errors, [])
console.log('E2E OK')
