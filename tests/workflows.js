// 0.6.0 Platinum Presentation Edition: automatisierte Arbeitsabläufe plus Barrierefreiheit.
import { chromium } from 'playwright'
import { autoAsk, answered } from './ask.js'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8')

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
p.on('pageerror', (e) => {
  errors.push(e.message)
  console.error(e.stack)
})
// Rückfragen des eigenen Dialogsystems (tests/ask.js); Browserdialoge darf es nicht mehr geben.
await p.addInitScript(autoAsk)
p.on('dialog', (d) => {
  errors.push('Browserdialog: ' + d.message())
  void d.dismiss()
})
const root = process.env.URL || 'http://localhost:4173/'
const state = () => p.evaluate(() => JSON.parse(localStorage.getItem('lichterhub-v3')))
const ride = async (i = 0) => (await state()).events[i]
const click = (name, base = p) => base.getByRole('button', { name, exact: true }).first().click()
const route = async (view, id = 0) => {
  await p.goto(root + '#' + view + '/' + id)
  await p.locator('[data-view=' + view + ']').waitFor()
}
const passed = []
async function step(name, fn) {
  await fn()
  passed.push(name)
  console.log('✓ ' + passed.length + ' ' + name)
}
async function fresh() {
  await p.goto(root)
  await p.evaluate(() => localStorage.clear())
  await p.goto(root + '#home')
  await p.reload()
  await p.waitForSelector('h1')
}

try {
  await fresh()
  await step('Demo-Zeit startet reproduzierbar am Ankerpunkt', async () => {
    await route('portal')
    await p.locator('.countdown').getByText('Start in 23 Std.').waitFor()
    assert.match(await p.locator('.foot-legal').textContent(), /14\.12\.2026, 17:1\d \(simuliert\)/)
  })
  await step('Demo-Zeit lässt sich verstellen und wirkt auf Countdowns', async () => {
    await route('studio')
    await click('+1 Std.')
    await route('portal')
    await p.locator('.countdown').getByText('Start in 22 Std.').waitFor()
    await route('studio')
    await click('Ankerzeit')
  })
  await step('Handlungsbedarf priorisiert und führt zum Bereich', async () => {
    await route('portal')
    const need = p.locator('.need').filter({ hasText: 'Anmeldungen warten auf Prüfung' })
    await need.waitFor()
    await need.getByRole('button').click()
    await p.locator('[data-view=registry]').waitFor()
  })
  await step('Assistent: Entwurf anlegen und Pflichtangaben erfassen', async () => {
    await route('create')
    await click('Neuer Entwurf')
    await p.locator('#wz-name').fill('Testfahrt Workflow')
    await click('Weiter')
    await p.locator('#wz-region').selectOption('Kiel')
    await p.locator('#wz-meeting').fill('Hafen')
    await p.locator('#wz-date').fill('2026-12-20')
    await click('Weiter')
    await p.locator('#wz-deadline').fill('2026-12-18')
    await p.getByLabel('Traktor').check()
    assert.equal(await p.locator('.creator-steps button').count(), 7)
    assert.equal((await state()).drafts[0].values.region, 'Kiel')
  })
  await step('Assistent: Entwurf übersteht Neuladen', async () => {
    await p.reload()
    await p.locator('.creator-form').waitFor()
    assert.equal(await p.getByLabel('Traktor').isChecked(), true)
    assert.equal((await state()).drafts[0].step, 2)
  })
  await step('Assistent: Veröffentlichen erst ohne fehlende Angaben', async () => {
    await p.locator('.creator-steps button').last().click()
    await p.getByText('Alle Pflichtangaben sind vollständig.').waitFor()
    const before = (await state()).events.length
    await click('Veröffentlichen')
    await p.locator('.office-title').getByText('Testfahrt Workflow').waitFor()
    const s = await state()
    assert.equal(s.events.length, before + 1)
    assert.equal(s.events.at(-1).city, 'Kiel')
    assert.equal(s.events.at(-1).status, 0)
    assert.equal(s.drafts[0].published, before)
  })
  await step('Assistent: Entwurf löschen nur nach Bestätigung', async () => {
    await route('create')
    await click('Neuer Entwurf')
    const n = (await state()).drafts.length
    await answered(p, () => p.locator('.draft-chip.on .icon').click(), false)
    assert.equal((await state()).drafts.length, n)
    await answered(p, () => p.locator('.draft-chip.on .icon').click())
    assert.equal((await state()).drafts.length, n - 1)
  })
  await step('Teilnehmer: Detailbereich und Zulassung', async () => {
    await route('registry')
    await p.getByLabel('Status filtern').selectOption('Eingereicht')
    await p.locator('.person > div').first().click()
    await p.locator('.detail-pane').waitFor()
    const id = (await ride()).entries.find((a) => a.state === 'Eingereicht').id
    await p.locator('.detail-pane').getByRole('button', { name: 'Zulassen' }).click()
    assert.equal((await ride()).entries.find((a) => a.id === id).state, 'Bestätigt')
    await p.getByLabel('Status filtern').selectOption('')
  })
  await step('Teilnehmer: Sammelaktion verlangt Bestätigung', async () => {
    await p.getByLabel('Status filtern').selectOption('In Prüfung')
    await p.getByLabel('Alle sichtbaren auswählen').check()
    await answered(p, () => click('Bestätigen'), false)
    assert((await ride()).entries.some((a) => a.state === 'In Prüfung'))
    await answered(p, () => click('Bestätigen'))
    assert(!(await ride()).entries.some((a) => a.state === 'In Prüfung'))
    await p.getByLabel('Status filtern').selectOption('')
  })
  await step('Teilnehmer: Anwesenheit je Gruppe zählt mit', async () => {
    await p.locator('.person > div').first().click()
    const before = await p.locator('.attendance b').first().textContent()
    await p.locator('.detail-pane').getByRole('button', { name: 'Anwesend melden' }).click()
    const after = await p.locator('.attendance b').first().textContent()
    assert.equal(+after.split('/')[0], +before.split('/')[0] + 1)
  })
  await step('Konvoi: Fahrzeug per Tastatur verschieben', async () => {
    await route('convoy')
    const first = (await ride()).entries.find(
      (a) => a.state === 'Bestätigt' || a.state === 'Eingecheckt',
    )
    await p.locator('#car-' + first.id).focus()
    await p.keyboard.press('Shift+ArrowRight')
    const order = (await ride()).entries.filter((a) => ['Bestätigt', 'Eingecheckt'].includes(a.state))
    assert.notEqual(order[0].id, first.id)
    assert.equal(order[1].id, first.id)
  })
  await step('Konvoi: Gruppenabstand verändert die Gesamtlänge', async () => {
    const total = () => p.locator('.convoy-stats dd').nth(1).textContent()
    const before = parseInt(await total())
    await p.getByLabel('Abstand Gruppen (m)').fill('60')
    const after = parseInt(await total())
    assert(after > before)
    assert.equal((await ride()).groupGap, 60)
  })
  await step('Route: neuer Punkt wird als ungeprüfte Luftlinie gekennzeichnet', async () => {
    await route('editor')
    await p.locator('.atlas .leaflet-container').waitFor()
    await p.waitForTimeout(1500)
    const n = (await ride()).draft.length
    const box = await p.locator('.atlas .leaflet-container').boundingBox()
    await p.mouse.click(box.x + box.width * 0.15, box.y + box.height * 0.35)
    assert.equal((await ride()).draft.length, n + 1)
    await p.locator('.leg-Luftlinie').first().waitFor()
    await p.locator('.route-state').getByText('Straße + Luftlinie').waitFor()
  })
  await step('Route: Veröffentlichung legt Version an', async () => {
    const v = (await ride()).versions.length
    await click('Route veröffentlichen')
    assert.equal((await ride()).versions.length, v + 1)
    await p.locator('.routes button').first().click()
    await p.getByText('Versionsverlauf').waitFor()
  })
  await step('Route: GPX- und GeoJSON-Export', async () => {
    for (const name of ['GPX', 'GeoJSON']) {
      const d = p.waitForEvent('download')
      await click(name)
      assert.match((await d).suggestedFilename(), /route\.(gpx|geojson)/)
    }
  })
  await step('Leitstelle: Ansichtsmodi Karte und Vorfall', async () => {
    await route('control', 1)
    await click('Karte')
    assert.equal(await p.locator('.console').isVisible(), false)
    await click('Vorfall')
    await p.locator('.console').waitFor()
    await click('Fahrzeug')
    await p.locator('.slot-detail').waitFor()
    await click('Gesamt')
  })
  await step('Vorfall: Meldung mit Fahrzeug und Chronik', async () => {
    await click('Melden', p.locator('.cases'))
    const sel = p.locator('dialog select[name=vehicle]')
    const value = await sel.locator('option').nth(2).getAttribute('value')
    await sel.selectOption(value)
    await click('Intern melden')
    const a = (await ride(1)).issues[0]
    assert.equal(a.vehicle, value)
    await p.locator('.case-vehicle b').first().waitFor()
    await p.locator('.case-timeline li').first().waitFor()
  })
  await step('Vorfall: Fahrzeugzuordnung wird protokolliert', async () => {
    const sel = p.getByLabel('Fahrzeug zuordnen').first()
    const value = await sel.locator('option').nth(3).getAttribute('value')
    await sel.selectOption(value)
    const a = (await ride(1)).issues[0]
    assert.equal(a.vehicle, value)
    assert.match(a.history.at(-1), /zugeordnet/)
  })
  await step('Schichtplan: Überschneidung wird erkannt', async () => {
    await route('crew')
    const user = (await ride()).posts[0].user
    await p.getByLabel('Besetzung Posten 3').selectOption(String(user))
    await p.locator('.shift-rows li.lv-warn').first().waitFor()
    await route('portal')
    await p.locator('.need').filter({ hasText: 'Schichtüberschneidungen' }).waitFor()
  })
  await step('Schichtplan: unbesetzter Posten wird dringend gemeldet', async () => {
    await route('crew')
    await p.getByLabel('Besetzung Posten 4').selectOption('-1')
    await p.locator('.shift-rows li.lv-bad').waitFor()
    await route('portal')
    await p.locator('.need.lv-bad').filter({ hasText: 'Posten ohne Besetzung' }).waitFor()
  })
  await step('Administration: getrennte Bereiche, Diagnose und Moderation', async () => {
    await route('admin')
    await p.getByRole('tab', { name: 'Diagnose' }).click()
    await p.locator('.diag').getByText('0.6.1', { exact: true }).waitFor()
    await p.getByRole('tab', { name: 'Nutzer' }).click()
    await p.locator('.data-table').waitFor()
    await p.getByRole('tab', { name: 'Moderation' }).click()
    const row = p.locator('.line').filter({ hasText: 'Lichterfahrt Kassel' })
    await answered(p, () => click('Ausblenden', row), false)
    assert.equal((await state()).events.find((r) => r.city === 'Kassel').hidden, false)
    await answered(p, () => click('Ausblenden', row))
    assert.equal((await state()).events.find((r) => r.city === 'Kassel').hidden, true)
  })
  await step('Studio: Szene „Veranstaltung erstellen“ veröffentlicht genau einmal', async () => {
    await route('studio')
    await p.locator('.studio-scenes button').filter({ hasText: 'Veranstaltung erstellen' }).click()
    await p.locator('.scene').waitFor()
    const base = (await state()).events.length
    await p.locator('.scene .gold').click()
    await p.locator('.scene .gold').click()
    assert.equal((await state()).events.length, base + 1)
    await p.locator('.scene .gold').click()
    assert.equal((await state()).scenario, -1)
    assert.equal((await state()).events.length, base + 1)
    assert.equal((await state()).events.filter((r) => r.name === 'Lichterfahrt am Deich').length, 1)
  })
  await step(
    'Studio: Standardvorstellung läuft nach Neuladen ohne Doppelausführung weiter',
    async () => {
      await fresh()
      await route('studio')
      await p.locator('.studio-modes button').filter({ hasText: 'Starten' }).nth(1).click()
      await p.locator('.guide').waitFor()
      for (let i = 0; i < 4; i++) await p.locator('.guide .gold').click()
      const before = await state()
      const title = await p.locator('.guide small').first().textContent()
      await p.reload()
      await p.locator('.guide').waitFor()
      await p.getByText('Vorführung nach dem Neuladen fortgesetzt', { exact: false }).waitFor()
      const after = await state()
      assert.equal(after.step, before.step)
      assert.equal(after.events[0].entries.length, before.events[0].entries.length)
      assert.equal(after.events[0].issues.length, before.events[0].issues.length)
      assert.equal(await p.locator('.guide small').first().textContent(), title)
      await p.locator('.guide .gold').click()
      assert.equal((await state()).step > before.step, true)
    },
  )

  // Mobile Breiten ohne horizontalen Überlauf
  for (const width of [320, 375, 390]) {
    await p.setViewportSize({ width, height: 800 })
    for (const view of ['home', 'create', 'registry', 'convoy', 'editor', 'crew', 'control', 'admin']) {
      await route(view, view === 'control' ? 1 : 0)
      await p.waitForTimeout(150)
      assert(
        await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        'Überlauf ' + view + ' ' + width,
      )
    }
  }
  await p.setViewportSize({ width: 1440, height: 960 })

  // Automatisierte Barrierefreiheitsprüfung (axe-core, WCAG 2 A/AA). Farbkontrast wird separat
  // bewertet, da Bildhintergründe automatisiert nicht zuverlässig messbar sind.
  const report = []
  let heavy = 0
  for (const view of [
    'home',
    'portal',
    'create',
    'registry',
    'convoy',
    'editor',
    'crew',
    'control',
    'admin',
    'studio',
    'post',
  ]) {
    await route(view, ['control', 'post'].includes(view) ? 1 : 0)
    await p.waitForTimeout(300)
    await p.addScriptTag({ content: axeSource })
    const r = await p.evaluate(() =>
      // eslint-disable-next-line no-undef
      axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
        rules: { 'color-contrast': { enabled: false } },
      }),
    )
    const serious = r.violations.filter((v) => ['serious', 'critical'].includes(v.impact))
    report.push(
      view + ': ' + serious.length + ' schwer, ' + (r.violations.length - serious.length) + ' leicht',
    )
    for (const v of serious)
      console.log('  a11y', view, v.id, v.nodes.length, v.nodes[0]?.target.join(' '))
    heavy += serious.length
  }
  console.log(report.join('\n'))
  assert.equal(heavy, 0, 'Schwere Barrieren gefunden')
  assert.deepEqual(errors, [])
  console.log('Workflows 0.6.1: ' + passed.length + ' Abläufe, mobile Breiten und Barrierefreiheit OK')
} finally {
  await b.close()
}
