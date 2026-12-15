import { chromium } from 'playwright'
import { autoAsk, answered } from './ask.js'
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
p.setDefaultTimeout(7500)
const errors = []
p.on('pageerror', (e) => {
  errors.push(e.message)
  console.error(e.message)
})
// Rückfragen des eigenen Dialogsystems automatisch bestätigen (tests/ask.js).
await p.addInitScript(autoAsk)
const root = process.env.URL || 'http://localhost:4174/LichterfahrtHUB/'
const state = () => p.evaluate(() => JSON.parse(localStorage.getItem('lichterhub-v3')))
const ride = async (i = 0) => (await state()).events[i]
const click = (name, base = p) => base.getByRole('button', { name, exact: true }).first().click()
const route = async (view, id = 0) => {
  await p.goto(root + '#' + view + '/' + id)
  await p.locator('[data-view=' + view + ']').waitFor()
}
try {
  await p.goto(root)
  await p.waitForSelector('h1')
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => true))
  await p.context().setOffline(true)
  await route('events')
  await p.getByLabel('Fahrzeug', { exact: true }).selectOption('Quad')
  const filtered = await p.locator('article').count()
  assert(filtered > 0 && filtered < 16)
  await route('admin')
  await p.getByRole('tab', { name: 'Moderation' }).click()
  const liveRow = p.locator('.line').filter({ hasText: 'Hamburger Lichterfahrt' })
  await answered(p, () => click('Ausblenden', liveRow))
  assert.equal((await ride(1)).status, 1)
  await route('ride', 1)
  await p.getByText('Fahrt nicht veröffentlicht').waitFor()
  await route('admin')
  await p.getByRole('tab', { name: 'Moderation' }).click()
  await click('Freigeben', liveRow)
  assert.equal((await ride(1)).status, 1)
  assert.equal((await ride(1)).hidden, false)
  await click('Für Veranstalter')
  await p.locator('.context select').first().selectOption('1')
  assert.equal((await ride((await state()).selected)).org, 1)
  await p.locator('.context select').last().selectOption('9')
  assert.equal((await state()).selected, 9)
  await click('Neue Veranstaltung')
  await p.locator('dialog input[name=name]').fill('Kreuzfahrt Demo')
  await p.locator('dialog [name=region]').selectOption('Schwanewede')
  await click('Speichern')
  await click('Veröffentlichen')
  assert.equal((await ride(16)).org, 1)
  assert.equal((await ride(16)).city, (await ride()).city)
  await p.locator('.context select').first().selectOption('0')
  await p.locator('.rail button').filter({ hasText: 'Teilnehmer' }).click()
  await p.getByLabel('Status filtern').selectOption('Eingereicht')
  await p.getByLabel('Alle sichtbaren auswählen').check()
  await answered(p, () => click('Bestätigen'))
  assert(!(await ride()).entries.some((a) => a.state === 'Eingereicht'))
  await p.getByLabel('Status filtern').selectOption('')
  const download = p.waitForEvent('download')
  await click('CSV')
  assert((await download).suggestedFilename().endsWith('.csv'))
  await click('Aufstellung')
  await p.getByPlaceholder('Neue Gruppe').fill('Schlepper')
  await click('Gruppe erstellen')
  assert.equal((await ride()).groups.at(-1).name, 'Schlepper')
  const a = (await ride()).entries
  await p.locator('.convoy-row').first().getByRole('button').last().press('Enter')
  assert.equal((await ride()).entries[0].id, a[1].id)
  await p.locator('.convoy-row').nth(1).dragTo(p.locator('.convoy-row').first())
  assert.equal((await ride()).entries[0].id, a[0].id)
  await p.getByLabel('Gruppenleitung').first().selectOption({ index: 1 })
  assert.equal((await ride()).groups[0].leader, a[0].id)
  await route('crew')
  await click('Posten hinzufügen')
  await p.locator('.posts summary').last().click()
  await p.locator('.posts [name=material]').last().fill('Testfunk')
  await click('Schicht speichern')
  assert.equal((await ride()).posts.at(-1).material, 'Testfunk')
  await click('Einsatz öffnen')
  await click('Einsatzbereit')
  assert.equal((await ride()).posts.at(-1).state, 'Einsatzbereit')
  await click('Demo')
  await p.getByLabel('Demo-Profil').selectOption('0')
  await click('Veranstalter', p.locator('dialog'))
  await click('Nachrichten', p.locator('.rail'))
  await p.getByLabel('Ziel', { exact: true }).selectOption('An Nele Beispiel')
  await p.getByLabel('Mitteilung').fill('Private Testmeldung')
  await click('Nachricht senden')
  await click('Demo')
  await p.getByLabel('Demo-Profil').selectOption('1')
  await click('Teilnehmer', p.locator('dialog'))
  await route('news')
  await p.locator('.note').filter({ hasText: 'Private Testmeldung' }).getByRole('button').click()
  assert.deepEqual((await ride()).messages[0].seen, [0, 1])
  await route('ride')
  assert.equal(await p.getByText('Private Testmeldung').count(), 0)
  await click('Demo')
  await p.getByLabel('Rollen im Veranstalterportal simulieren').check()
  await click('Veranstalter', p.locator('dialog'))
  await p.getByText('Rollenvorschau', { exact: true }).waitFor()
  await route('editor')
  await p.locator('.routes').waitFor()
  await click('Demo')
  await p.getByLabel('Rollen im Veranstalterportal simulieren').uncheck()
  await p.keyboard.press('Escape')

  await p.getByLabel('Route importieren').setInputFiles({
    name: 'route.gpx',
    mimeType: 'application/gpx+xml',
    buffer: Buffer.from(
      '<gpx><trk><trkseg><trkpt lat="53" lon="8"/><trkpt lat="53.1" lon="8.1"/></trkseg></trk></gpx>',
    ),
  })
  await p.waitForFunction(
    () => JSON.parse(localStorage.getItem('lichterhub-v3')).events[0].draft.length === 2,
  )
  await p.locator('.routes button').first().click()
  await p.getByPlaceholder('Tourname').fill('Testtour')
  await click('Entwurf als Tour speichern')
  await click('Route veröffentlichen')
  assert.equal((await ride()).versions.length, 1)
  assert.equal((await ride()).route.length, 2)
  assert.equal((await ride(1)).route.length, 7)
  await p.getByLabel('Route importieren').setInputFiles({
    name: 'route.geojson',
    mimeType: 'application/geo+json',
    buffer: Buffer.from(
      JSON.stringify({
        type: 'LineString',
        coordinates: [
          [8, 53],
          [8.1, 53],
          [8.1, 53.05],
        ],
      }),
    ),
  })
  await p.waitForFunction(
    () => JSON.parse(localStorage.getItem('lichterhub-v3')).events[0].draft.length === 3,
  )
  assert.equal((await ride()).route.length, 2)
  await route('ride', 1)
  await p.getByLabel('Streckenpunkt', { exact: true }).selectOption('4')
  await click('Bei Annäherung erinnern')
  await p.reload()
  assert((await ride(1)).alarm)
  await route('control', 1)
  await click('GPS trennen')
  assert((await ride(1)).lost)
  await click('GPS verbinden')
  await click('Panne auslösen')
  await click('Übernehmen')
  await p.getByPlaceholder('Interne Notiz').fill('Testbericht')
  await click('Dokumentieren')
  assert((await ride(1)).issues[0].history.at(-1).includes('Testbericht'))
  await click('Demo')
  const sceneCount = await p.locator('.scenarios button').count()
  await p.keyboard.press('Escape')
  assert(sceneCount >= 16)
  for (let i = 0; i < sceneCount; i++) {
    await click('Demo')
    await p.locator('.scenarios button').nth(i).click()
    await p.locator('.scene').waitFor()
    await click('Szenario pausieren')
    assert((await state()).frozen)
    await click('Szenario pausieren')
    for (let j = 0; j < 5 && (await state()).scenario >= 0; j++) await p.locator('.scene .gold').click()
    assert.equal((await state()).scenario, -1)
  }
  assert.deepEqual(errors, [])
  console.log('Organisation, Disposition und ' + sceneCount + ' Szenarien OK')
} finally {
  await b.close()
}
