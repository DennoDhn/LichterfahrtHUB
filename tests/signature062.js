// 0.6.2 Christmas Signature Edition: Startbild, Effektstufen, Saison, Dialogsystem,
// Ereignisphasen, Leerzustände, Scroll-Wiederherstellung und Robustheit der Deko-Ebenen.
// Läuft gegen den Produktionsbuild unter Unterpfad (Standard: http://localhost:4174/LichterfahrtHUB/).
import { chromium } from 'playwright'
import assert from 'node:assert/strict'

const root = process.env.URL || 'http://localhost:4174/LichterfahrtHUB/'
const b = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
const quiet = () =>
  localStorage.setItem('lichterhub-ui', JSON.stringify({ welcomeNever: true, installNever: true }))
const passed = []
const errors = []
async function check(name, fn) {
  const t = Date.now()
  await fn()
  passed.push(name)
  console.log('✓ ' + passed.length + ' ' + name + ' (' + (Date.now() - t) + ' ms)')
}
async function page(opts = {}, init = quiet) {
  const c = await b.newContext({ viewport: { width: 1280, height: 900 }, ...opts })
  const p = await c.newPage()
  p.setDefaultTimeout(8000)
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('dialog', (d) => {
    errors.push('Browserdialog: ' + d.message())
    void d.dismiss()
  })
  if (init) await p.addInitScript(init)
  return { c, p }
}
const fx = (p) =>
  p.evaluate(() => [document.documentElement.dataset.fx, document.documentElement.dataset.season])

try {
  await check(
    'Startbild liegt im HTML, fängt keine Eingaben ab und verschwindet mit dem ersten Rendern',
    async () => {
      const { c, p } = await page()
      // App-Skript künstlich verzögern, um das Startbild sicher zu sehen.
      await p.route(/assets\/app-.*\.js$/, async (r) => {
        await new Promise((ok) => setTimeout(ok, 1200))
        await r.continue()
      })
      await p.goto(root, { waitUntil: 'commit' })
      await p.waitForSelector('#launch svg.intro')
      const s = await p.evaluate(() => {
        const l = document.getElementById('launch')
        return {
          pe: getComputedStyle(l).pointerEvents,
          hidden: l.getAttribute('aria-hidden'),
          svgRole: l.querySelector('svg').getAttribute('role'),
        }
      })
      assert.deepEqual(s, { pe: 'none', hidden: 'true', svgRole: null })
      await p.waitForSelector('h1')
      // Keine Mindestdauer: spätestens nach der Ausblendung (0,26 s) plus Puffer ist es weg.
      await p.waitForFunction(() => !document.getElementById('launch'), null, { timeout: 1500 })
      await c.close()
    },
  )

  await check('Schneller Start: Startbild wird ohne künstliche Wartezeit entfernt', async () => {
    const { c, p } = await page()
    const t = Date.now()
    await p.goto(root)
    await p.waitForFunction(() => !document.getElementById('launch'))
    const ms = Date.now() - t
    assert.ok(ms < 3000, 'Startbild zu lange sichtbar: ' + ms + ' ms')
    await c.close()
  })

  await check('Startet die App nicht, bietet das Startbild nach 10 s „Neu laden“ an', async () => {
    const { c, p } = await page()
    await p.route(/assets\/app-.*\.js$/, (r) => r.abort())
    await p.goto(root, { waitUntil: 'commit' })
    await p.waitForSelector('#launch.slow', { timeout: 13000 })
    assert.equal(await p.getByRole('alert').textContent(), 'Der Start dauert länger als üblich.')
    assert.ok(await p.getByRole('button', { name: 'Neu laden' }).isVisible())
    await c.close()
  })

  await check('Effektstufe: automatisch gesetzt, wählbar, bleibt nach dem Neuladen', async () => {
    const { c, p } = await page()
    await p.goto(root + '#settings/0')
    const [level, season] = await fx(p)
    assert.ok(['cinematic', 'balanced', 'performance'].includes(level), level)
    assert.equal(season, 'christmas')
    await p.getByRole('radio', { name: /^Leistung/ }).check()
    assert.deepEqual(await fx(p), ['performance', 'christmas'])
    await p.getByRole('radio', { name: /^Klassisches Midnight Gold/ }).check()
    await p.reload()
    await p.waitForSelector('.appearance')
    assert.deepEqual(await fx(p), ['performance', 'classic'])
    assert.ok(await p.getByRole('radio', { name: /^Leistung/ }).isChecked())
    await c.close()
  })

  await check('Systemvorgabe „Bewegung reduzieren“ gewinnt immer', async () => {
    const { c, p } = await page({ reducedMotion: 'reduce' }, () => {
      localStorage.setItem('lichterhub-ui', JSON.stringify({ welcomeNever: true, installNever: true }))
      localStorage.setItem('lichterhub-fx', JSON.stringify({ mode: 'cinematic' }))
    })
    await p.goto(root + '#settings/0')
    await p.waitForSelector('.appearance')
    assert.equal((await fx(p))[0], 'reduced')
    assert.ok(await p.getByText('Dein System verlangt reduzierte Bewegung').isVisible())
    await c.close()
  })

  await check('Kaputte Effekt-Einstellungen blockieren die App nicht', async () => {
    const { c, p } = await page({}, () => {
      localStorage.setItem('lichterhub-ui', JSON.stringify({ welcomeNever: true, installNever: true }))
      localStorage.setItem('lichterhub-fx', '{kaputt')
    })
    await p.goto(root)
    await p.waitForSelector('h1')
    assert.equal((await fx(p))[1], 'christmas')
    await c.close()
  })

  await check('Verborgener Tab: Animationen pausieren (html[data-hidden])', async () => {
    const { c, p } = await page()
    await p.goto(root)
    await p.waitForSelector('h1')
    await p.evaluate(() => {
      Object.defineProperty(document, 'hidden', { value: true, configurable: true })
      document.dispatchEvent(new Event('visibilitychange'))
    })
    assert.equal(await p.evaluate(() => 'hidden' in document.documentElement.dataset), true)
    await p.evaluate(() => {
      Object.defineProperty(document, 'hidden', { value: false, configurable: true })
      document.dispatchEvent(new Event('visibilitychange'))
    })
    assert.equal(await p.evaluate(() => 'hidden' in document.documentElement.dataset), false)
    await c.close()
  })

  await check('Deko-Ebenen fangen keine Klicks ab und verdecken keine Bedienelemente', async () => {
    const { c, p } = await page({}, () => {
      localStorage.setItem('lichterhub-ui', JSON.stringify({ welcomeNever: true, installNever: true }))
      localStorage.setItem('lichterhub-fx', JSON.stringify({ mode: 'cinematic' }))
    })
    await p.goto(root)
    await p.waitForSelector('.atmo .atmo-bokeh', { state: 'attached', timeout: 5000 })
    const r = await p.evaluate(() => {
      const deco = [...document.querySelectorAll('.atmo, .atmo *, .light-chain')]
      const pe = deco.every((el) => getComputedStyle(el).pointerEvents === 'none')
      // Jeder Bedienknopf im Hero ist an seiner Mitte selbst das oberste Element.
      const hits = [...document.querySelectorAll('.sig-hero button, .sig-hero input')]
        .filter((el) => el.getBoundingClientRect().width)
        .map((el) => {
          const q = el.getBoundingClientRect()
          const top = document.elementFromPoint(q.x + q.width / 2, q.y + q.height / 2)
          return el === top || el.contains(top)
        })
      return { pe, n: deco.length, hits: hits.length, ok: hits.every(Boolean) }
    })
    assert.ok(r.n > 10 && r.pe, 'Deko-Ebenen mit pointer-events')
    assert.ok(r.hits > 3 && r.ok, 'Bedienelement verdeckt')
    // Suche funktioniert durch die Atmosphäre hindurch.
    await p.getByRole('searchbox').first().fill('Hamburg')
    await c.close()
  })

  await check('Leistung: keine Bokeh-/Schneeebene; Klassisch: keine Weihnachtsdetails', async () => {
    const { c, p } = await page({}, () => {
      localStorage.setItem('lichterhub-ui', JSON.stringify({ welcomeNever: true, installNever: true }))
      localStorage.setItem('lichterhub-fx', JSON.stringify({ mode: 'performance', season: 'classic' }))
    })
    await p.goto(root)
    await p.waitForSelector('.atmo', { state: 'attached', timeout: 5000 })
    const r = await p.evaluate(() => ({
      bokeh: getComputedStyle(document.querySelector('.atmo-bokeh')).display,
      chains: [...document.querySelectorAll('.xmas')].every(
        (el) => getComputedStyle(el).display === 'none',
      ),
    }))
    assert.deepEqual(r, { bokeh: 'none', chains: true })
    await c.close()
  })

  await check('Klänge und Haptik sind aus, bis sie ausdrücklich eingeschaltet werden', async () => {
    const { c, p } = await page({}, () => {
      localStorage.setItem('lichterhub-ui', JSON.stringify({ welcomeNever: true, installNever: true }))
      window.__audio = 0
      window.__vibrate = 0
      const A = window.AudioContext
      window.AudioContext = class extends A {
        constructor() {
          super()
          window.__audio++
        }
      }
      navigator.vibrate = () => {
        window.__vibrate++
        return true
      }
    })
    await p.goto(root + '#settings/0')
    await p.waitForSelector('.appearance')
    assert.equal(await p.evaluate(() => window.__audio + window.__vibrate), 0)
    await p.getByRole('switch', { name: /^Klänge/ }).check()
    assert.equal(await p.evaluate(() => window.__audio), 1)
    assert.ok(await p.getByRole('slider', { name: 'Lautstärke' }).isVisible())
    await p.getByRole('switch', { name: /^Haptik/ }).check()
    assert.equal(await p.evaluate(() => window.__vibrate), 1)
    await c.close()
  })

  await check(
    'Dialogsystem: destruktiv mit Fokus auf Abbrechen, Escape bricht ab, Fokus kehrt zurück',
    async () => {
      const { c, p } = await page()
      await p.goto(root + '#garage/0')
      const remove = p
        .getByRole('button', { name: 'Entfernen', exact: true })
        .and(p.locator(':enabled'))
        .first()
      const buttons = p.getByRole('button', { name: 'Entfernen', exact: true })
      const before = await buttons.count()
      await remove.click()
      const d = p.locator('dialog.ask.danger[open]')
      await d.waitFor()
      assert.equal(
        await p.evaluate(() => document.activeElement?.className.includes('ask-cancel')),
        true,
      )
      await p.keyboard.press('Escape')
      await d.waitFor({ state: 'detached' })
      assert.equal(await p.evaluate(() => document.activeElement?.textContent?.trim()), 'Entfernen')
      assert.equal(await buttons.count(), before)
      await remove.click()
      await d.waitFor()
      await d.getByRole('button', { name: 'Fahrzeug entfernen' }).click()
      await d.waitFor({ state: 'detached' })
      await p.getByText('Fahrzeug entfernt').waitFor()
      assert.equal(await buttons.count(), before - 1)
      await c.close()
    },
  )

  await check(
    'Dialogsystem mobil: Bottom Sheet am unteren Rand, auch auf gescrollter Seite',
    async () => {
      const { c, p } = await page({
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        isMobile: true,
      })
      await p.goto(root + '#garage/0')
      await p.evaluate(() => scrollTo(0, 400))
      await p
        .getByRole('button', { name: 'Entfernen', exact: true })
        .and(p.locator(':enabled'))
        .first()
        .click()
      const d = p.locator('dialog.ask[open]')
      await d.waitFor()
      await p.waitForTimeout(400)
      const r = await d.boundingBox()
      assert.ok(Math.abs(r.y + r.height - 844) < 2, 'Sheet nicht unten: ' + JSON.stringify(r))
      assert.equal(r.width, 390)
      await d.getByRole('button', { name: 'Abbrechen' }).click()
      await c.close()
    },
  )

  await check('Ereignisphasen: live mit Lichtspur, beendet mit Abschluss aus echten Daten', async () => {
    const { c, p } = await page()
    await p.goto(root + '#ride/1')
    await p.waitForSelector('.banner.phase-live')
    await p.goto(root + '#ride/14')
    await p.getByRole('heading', { name: 'Danke für dieses Lichtermeer.' }).waitFor()
    const n = await p.locator('.finale dd').first().textContent()
    await p.waitForFunction(() => localStorage.getItem('lichterhub-v3'), null, { timeout: 8000 })
    const real = await p.evaluate(
      () =>
        JSON.parse(localStorage.getItem('lichterhub-v3'))
          .events.find((e) => e.id === 14)
          .entries.filter((a) => a.state === 'Teilgenommen').length,
    )
    assert.ok(real > 0)
    assert.equal(Number(n), real)
    assert.ok(await p.getByText('kennt keine Beträge').isVisible())
    await c.close()
  })

  await check('Leerzustand: Erklärung, Illustration und nächster Schritt', async () => {
    const { c, p } = await page()
    await p.goto(root + '#events/0')
    await p.getByRole('searchbox').first().fill('zzzzqq')
    const e = p.locator('.empty')
    await e.getByRole('heading', { name: 'Keine passenden Fahrten' }).waitFor()
    assert.equal(await e.locator('svg.empty-art').getAttribute('aria-hidden'), 'true')
    await e.getByRole('button', { name: 'Filter zurücksetzen' }).click()
    await e.waitFor({ state: 'detached' })
    await c.close()
  })

  await check('Zurück stellt die Scrollposition wieder her, neue Seiten beginnen oben', async () => {
    const { c, p } = await page({ viewport: { width: 390, height: 844 } })
    await p.goto(root + '#events/0')
    await p.waitForSelector('.cards, .grid')
    await p.evaluate(() => scrollTo(0, 900))
    await p.waitForTimeout(150)
    const y = await p.evaluate(() => scrollY)
    await p.evaluate(() => (location.hash = '#ride/1'))
    await p.waitForTimeout(300)
    assert.equal(await p.evaluate(() => scrollY), 0)
    await p.goBack()
    await p.waitForTimeout(400)
    const back = await p.evaluate(() => scrollY)
    assert.ok(Math.abs(back - y) < 4, 'erwartet ' + y + ', war ' + back)
    await c.close()
  })

  await check('Intro-Vorschau im Systembereich: abspielbar, schließbar, Fokus zurück', async () => {
    const { c, p } = await page()
    await p.goto(root + '#settings/0')
    const open = p.getByRole('button', { name: 'Intro ansehen' })
    await open.click()
    const d = p.locator('dialog.intro-sheet[open]')
    await d.getByRole('img', { name: /LichterfahrtHUB Deutschland/ }).waitFor()
    await d.getByRole('button', { name: 'Schließen' }).click()
    await d.waitFor({ state: 'detached' })
    assert.equal(await p.evaluate(() => document.activeElement?.textContent?.trim()), 'Intro ansehen')
    await c.close()
  })

  await check('Systembereich nennt Version 0.6.2 und Christmas Signature Edition', async () => {
    const { c, p } = await page()
    await p.goto(root + '#settings/0')
    await p.locator('.system-panel').getByText('0.6.2', { exact: true }).waitFor()
    await p.locator('.system-panel').getByText('Christmas Signature Edition').waitFor()
    await c.close()
  })

  assert.deepEqual(errors, [])
  console.log('Signature 0.6.2: ' + passed.length + ' Abläufe OK')
} finally {
  await b.close()
}
