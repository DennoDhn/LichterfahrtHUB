// 0.6.1/0.6.2: Willkommen, Installationshinweise, Offlinebetrieb und kontrollierte Aktualisierung.
// Alle Prüfungen laufen in Chromium mit simulierten Geräten (User-Agent, Touch-Merkmale,
// nachgebildetes beforeinstallprompt). Echte Geräte ersetzt das nicht (siehe docs/Release-0.6.1.md).
//
// Ablauf: Der Test baut zusätzlich einen zweiten Build (Version 0.6.2-test) in einen temporären
// Ordner und liefert über einen eigenen Server erst Build A (dist), dann Build B aus.
import { chromium, devices } from 'playwright'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createServer } from 'node:http'
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { extname, join, normalize } from 'node:path'
import { createRequire } from 'node:module'
const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8')

const A = 'dist'
const work = mkdtempSync(join(tmpdir(), 'lh-pwa-'))
const B = join(work, 'b')
execFileSync(
  'npx',
  ['vite', 'build', '--base=./', '--outDir', B, '--emptyOutDir', '--logLevel', 'error'],
  {
    env: { ...process.env, APP_VERSION: '0.6.2-test', BUILD_ID: 'test-b-' + Date.now() },
    stdio: 'inherit',
  },
)
execFileSync('node', ['cache.js'], { env: { ...process.env, OUT: B }, stdio: 'inherit' })
const infoA = JSON.parse(readFileSync(join(A, 'version.json'), 'utf8'))
const infoB = JSON.parse(readFileSync(join(B, 'version.json'), 'utf8'))
assert.notEqual(infoA.build, infoB.build)

// Kleiner statischer Server mit umschaltbarem Wurzelordner, optional unter /LichterfahrtHUB/.
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain',
}
let served = A
const server = createServer((req, res) => {
  let path = decodeURIComponent(new URL(req.url, 'http://x').pathname)
  if (!path.startsWith('/LichterfahrtHUB/')) {
    res.writeHead(404).end()
    return
  }
  path = normalize(path.slice('/LichterfahrtHUB/'.length) || 'index.html')
  if (path.endsWith('/')) path += 'index.html'
  const file = join(served, path)
  if (path.startsWith('..') || !existsSync(file) || statSync(file).isDirectory()) {
    res.writeHead(404).end('nicht gefunden')
    return
  }
  res.writeHead(200, {
    'content-type': types[extname(file)] || 'application/octet-stream',
    'cache-control': 'no-cache',
  })
  res.end(readFileSync(file))
}).listen(0)
const root = `http://localhost:${server.address().port}/LichterfahrtHUB/`

const b = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
const errors = []
const passed = []
async function step(name, fn) {
  await fn()
  passed.push(name)
  console.log('✓ ' + passed.length + ' ' + name)
}
async function open(options = {}, init, arg) {
  const ctx = await b.newContext({
    viewport: { width: 390, height: 844 },
    reducedMotion: 'reduce',
    ...options,
  })
  if (init) await ctx.addInitScript(init, arg)
  const p = await ctx.newPage()
  p.setDefaultTimeout(8000)
  p.on('pageerror', (e) => errors.push(e.message))
  // Die Anwendung darf keine Browserdialoge (alert, confirm) verwenden.
  p.on('dialog', (d) => {
    errors.push('Browserdialog: ' + d.message())
    void d.dismiss()
  })
  return { ctx, p }
}
// axe-core (WCAG 2.1 A/AA, inklusive Farbkontrast) für einen Ausschnitt; keine schweren Befunde erlaubt.
async function axe(p, selector) {
  await p.addScriptTag({ content: axeSource })
  const r = await p.evaluate(
    (sel) =>
      // eslint-disable-next-line no-undef
      window.axe.run(sel, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
      }),
    selector,
  )
  const bad = r.violations.filter((v) => ['serious', 'critical'].includes(v.impact))
  for (const v of r.violations)
    console.log('  a11y', selector, v.impact, v.id, v.nodes[0]?.target.join(' '))
  assert.equal(bad.length, 0, 'axe ' + selector)
}
// Optional: Bildschirmfotos für die Dokumentation (SHOTS=Ordner).
const shot = (p, name) =>
  process.env.SHOTS ? p.screenshot({ path: join(process.env.SHOTS, name + '.png') }) : null
const ui = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('lichterhub-ui') || '{}'))
const db = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('lichterhub-v3') || 'null'))
const quiet = () =>
  localStorage.getItem('lichterhub-ui') ||
  localStorage.setItem('lichterhub-ui', JSON.stringify({ welcomeNever: true }))
// Die Anwendung speichert periodisch; vor einer Änderung auf den ersten Speicherstand warten.
const saved = (p) =>
  p.waitForFunction(() => localStorage.getItem('lichterhub-v3') !== null, null, { timeout: 15000 })
const controlled = (p) =>
  p.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 15000 })
const UA = {
  iphone: devices['iPhone 13'].userAgent,
  ipad: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15',
  android: devices['Pixel 7'].userAgent,
  instagram:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 357.0.0.25.101',
}

try {
  await step('Erster Besuch: Willkommensfenster mit Präsentation, Erkunden, Hinweisen', async () => {
    const { ctx, p } = await open()
    await p.goto(root)
    const w = p.locator('dialog.welcome[open]')
    await w.waitFor()
    await w.getByRole('heading', { name: 'Willkommen' }).waitFor()
    await w.getByRole('button', { name: /Geführte Präsentation starten/ }).waitFor()
    await w.getByRole('button', { name: 'Selbst erkunden' }).waitFor()
    for (const t of ['Keine Registrierung', 'Beispieldaten', 'lokal in diesem Browser'])
      assert.ok((await w.innerText()).includes(t), t)
    await w.getByRole('button', { name: 'Fenster schließen' }).waitFor()
    await axe(p, 'dialog.welcome')
    await shot(p, 'willkommen-390')
    // Escape schließt; in derselben Sitzung erscheint es nicht erneut.
    await p.keyboard.press('Escape')
    await w.waitFor({ state: 'detached' })
    await p.reload()
    await p.waitForSelector('h1')
    await p.waitForTimeout(400)
    assert.equal(await p.locator('dialog.welcome').count(), 0)
    // Neuer Besuch (neuer Tab): ohne „Nicht erneut anzeigen“ wieder da.
    const p2 = await ctx.newPage()
    await p2.goto(root)
    await p2.locator('dialog.welcome[open]').waitFor()
    await ctx.close()
  })

  await step('„Nicht erneut anzeigen“ gilt dauerhaft', async () => {
    const { ctx, p } = await open()
    await p.goto(root)
    const w = p.locator('dialog.welcome[open]')
    await w.getByLabel('Nicht erneut anzeigen').check()
    await w.getByRole('button', { name: 'Selbst erkunden' }).click()
    assert.equal((await ui(p)).welcomeNever, true)
    const p2 = await ctx.newPage()
    await p2.goto(root)
    await p2.waitForSelector('h1')
    await p2.waitForTimeout(400)
    assert.equal(await p2.locator('dialog.welcome').count(), 0)
    await ctx.close()
  })

  await step(
    'Präsentation aus dem Willkommensfenster, mit Rückfrage bei vorhandenen Daten',
    async () => {
      const { ctx, p } = await open()
      await p.goto(root)
      await p
        .locator('dialog.welcome[open]')
        .getByRole('button', { name: /Geführte Präsentation/ })
        .click()
      await p.locator('.guide').waitFor()
      await p.waitForFunction(() => JSON.parse(localStorage.getItem('lichterhub-v3')).step === 0)
      // Laufende Präsentation: nach dem Neuladen kein Willkommensfenster, Vorführung läuft weiter.
      const p2 = await ctx.newPage()
      await p2.goto(root)
      await p2.locator('.guide').waitFor()
      await p2.waitForTimeout(400)
      assert.equal(await p2.locator('dialog.welcome').count(), 0)
      await ctx.close()

      // Vorhandene Daten mit eigener Änderung: erst Rückfrage im eigenen Fenster, „Zurück“ ändert nichts.
      const c = await open()
      await c.p.goto(root)
      await c.p.locator('dialog.welcome[open]').getByRole('button', { name: 'Selbst erkunden' }).click()
      await saved(c.p)
      await c.p.evaluate(() => {
        const s = JSON.parse(localStorage.getItem('lichterhub-v3'))
        s.events[2].fav = true
        s.events[2].name = 'Eigene Änderung'
        localStorage.setItem('lichterhub-v3', JSON.stringify(s))
      })
      const p3 = await c.ctx.newPage()
      await p3.goto(root)
      const w = p3.locator('dialog.welcome[open]')
      await w.getByRole('button', { name: /Geführte Präsentation/ }).click()
      await w.getByRole('heading', { name: 'Vorhandene Demodaten' }).waitFor()
      await w.getByRole('button', { name: 'Zurück' }).click()
      await w.getByRole('heading', { name: 'Willkommen' }).waitFor()
      assert.equal((await db(p3)).events[2].name, 'Eigene Änderung')
      await w.getByRole('button', { name: /Geführte Präsentation/ }).click()
      await w.getByRole('button', { name: 'Beispieldaten laden und starten' }).click()
      await p3.locator('.guide').waitFor()
      await p3.waitForFunction(() => {
        const s = JSON.parse(localStorage.getItem('lichterhub-v3'))
        return s.step === 0 && s.events[2].name !== 'Eigene Änderung'
      })
      await c.ctx.close()
    },
  )

  await step('iPhone: Anleitung über das Teilen-Menü, kein Systemdialog', async () => {
    const { ctx, p } = await open({ ...devices['iPhone 13'] }, quiet)
    await p.goto(root + '#profile')
    await p.locator('.system-panel').getByRole('button', { name: 'App installieren' }).click()
    const s = p.locator('dialog.install[open]')
    for (const t of ['Teilen-Menü öffnen', 'Zum Home-Bildschirm', 'Als Web-App öffnen', 'Hinzufügen'])
      await s.getByText(t, { exact: true }).waitFor()
    assert.ok((await s.innerText()).includes('Auf dem iPhone'))
    assert.equal(await s.getByRole('button', { name: 'App jetzt installieren' }).count(), 0)
    await axe(p, 'dialog.install')
    await shot(p, 'install-iphone')
    // Sheet ist als Bottom Sheet am unteren Rand verankert.
    const box = await s.boundingBox()
    assert.ok(
      Math.abs(box.y + box.height - p.viewportSize().height) < 2,
      'Bottom Sheet ' + JSON.stringify(box),
    )
    await s.getByRole('button', { name: 'Vielleicht später' }).click()
    // Manuell geöffnet: kein Zurückstellen.
    assert.equal((await ui(p)).installSnooze, undefined)
    assert.ok((await p.locator('.system-panel').innerText()).includes('erkennt ein Browser-Tab nicht'))
    await ctx.close()
  })

  await step('iPad mit Desktop-Kennung (MacIntel + Touch) wird als iPad erkannt', async () => {
    const { ctx, p } = await open(
      { userAgent: UA.ipad, viewport: { width: 820, height: 1180 }, hasTouch: true },
      () => {
        localStorage.getItem('lichterhub-ui') ||
          localStorage.setItem('lichterhub-ui', JSON.stringify({ welcomeNever: true }))
        Object.defineProperty(Navigator.prototype, 'platform', { get: () => 'MacIntel' })
        Object.defineProperty(Navigator.prototype, 'maxTouchPoints', { get: () => 5 })
      },
    )
    await p.goto(root + '#profile')
    await p.locator('.system-panel').getByRole('button', { name: 'App installieren' }).click()
    const s = p.locator('dialog.install[open]')
    await s.getByText('Auf dem iPad', { exact: false }).waitFor()
    await s.getByText('Oben rechts auf das Teilen-Symbol tippen.').waitFor()
    await ctx.close()
  })

  await step('Automatischer Hinweis erst nach Nutzung; „Vielleicht später“ stellt zurück', async () => {
    const { ctx, p } = await open({ ...devices['iPhone 13'] }, quiet)
    await p.goto(root)
    await p.waitForSelector('h1')
    await p.waitForTimeout(600)
    assert.equal(await p.locator('dialog.install').count(), 0, 'nicht sofort')
    for (const v of ['events', 'map', 'news', 'home']) {
      await p.evaluate((v) => (location.hash = v + '/0'), v)
      await p.waitForTimeout(150)
    }
    const s = p.locator('dialog.install[open]')
    await s.waitFor()
    await s.getByRole('button', { name: 'Nicht mehr vorschlagen' }).waitFor()
    await s.getByRole('button', { name: 'Vielleicht später' }).click()
    const until = (await ui(p)).installSnooze
    assert.ok(until > Date.now() + 6 * 864e5, 'mindestens sechs Tage zurückgestellt')
    // Neuer Tab: trotz Nutzung kein erneuter Hinweis.
    const p2 = await ctx.newPage()
    await p2.goto(root)
    for (const v of ['events', 'map', 'news', 'home']) {
      await p2.evaluate((v) => (location.hash = v + '/0'), v)
      await p2.waitForTimeout(150)
    }
    await p2.waitForTimeout(400)
    assert.equal(await p2.locator('dialog.install').count(), 0)
    await ctx.close()
  })

  await step(
    'Ablehnung „Nicht mehr vorschlagen“ bleibt; kein Hinweis während der Präsentation',
    async () => {
      const { ctx, p } = await open({ ...devices['iPhone 13'] }, quiet)
      await p.goto(root)
      for (const v of ['events', 'map', 'news', 'home']) {
        await p.evaluate((v) => (location.hash = v + '/0'), v)
        await p.waitForTimeout(150)
      }
      await p
        .locator('dialog.install[open]')
        .getByRole('button', { name: 'Nicht mehr vorschlagen' })
        .click()
      assert.equal((await ui(p)).installNever, true)
      // Im Systembereich lässt sich die Ablehnung zurücknehmen.
      await p.goto(root + '#profile')
      await p.getByRole('button', { name: 'Installationshinweise wieder zulassen' }).click()
      assert.equal((await ui(p)).installNever, false)
      await ctx.close()

      // Präsentation läuft: auch nach Nutzung kein automatischer Hinweis.
      const c = await open({ ...devices['iPhone 13'] }, quiet)
      await c.p.goto(root)
      await saved(c.p)
      await c.p.evaluate(() => {
        const s = JSON.parse(localStorage.getItem('lichterhub-v3'))
        s.step = 1
        localStorage.setItem('lichterhub-v3', JSON.stringify(s))
        location.reload()
      })
      await c.p.locator('.guide').waitFor()
      for (const v of ['events', 'map', 'news', 'home']) {
        await c.p.evaluate((v) => (location.hash = v + '/0'), v)
        await c.p.waitForTimeout(150)
      }
      await c.p.waitForTimeout(400)
      assert.equal(await c.p.locator('dialog.install').count(), 0)
      await c.ctx.close()
    },
  )

  // Nachgebildetes beforeinstallprompt (Chromium feuert es headless nicht); outcome kommt als Argument.
  const fakePrompt = (outcome) => {
    localStorage.getItem('lichterhub-ui') ||
      localStorage.setItem('lichterhub-ui', JSON.stringify({ welcomeNever: true }))
    window.__prompted = 0
    addEventListener('load', () => {
      const ev = new Event('beforeinstallprompt', { cancelable: true })
      ev.prompt = async () => void window.__prompted++
      ev.userChoice = Promise.resolve({ outcome: window.__outcome || 'accepted' })
      dispatchEvent(ev)
    })
    window.__outcome = outcome
  }
  await step('Android: Systemdialog nach Klick, Ergebnis und appinstalled', async () => {
    const { ctx, p } = await open({ ...devices['Pixel 7'] }, fakePrompt, 'accepted')
    await p.goto(root + '#profile')
    await p.locator('.system-panel').getByRole('button', { name: 'App installieren' }).click()
    const s = p.locator('dialog.install[open]')
    await s.waitFor()
    await shot(p, 'install-android')
    await s.getByRole('button', { name: 'App jetzt installieren' }).click()
    await p.waitForFunction(() => window.__prompted === 1)
    await s.locator('.install-state').waitFor()
    await p.evaluate(() => dispatchEvent(new Event('appinstalled')))
    assert.ok((await ui(p)).installed > 0)
    await s.getByRole('button', { name: 'Schließen', exact: true }).click()
    // Installiert: kein Installationsknopf mehr im Systembereich.
    assert.equal(
      await p.locator('.system-panel').getByRole('button', { name: 'App installieren' }).count(),
      0,
    )
    await p.locator('.system-panel').getByText('Browser (App wurde installiert)').waitFor()
    await ctx.close()
  })

  await step('Android: abgelehnter Systemdialog stellt 30 Tage zurück', async () => {
    const { ctx, p } = await open({ ...devices['Pixel 7'] }, fakePrompt, 'dismissed')
    await p.goto(root + '#profile')
    await p.locator('.system-panel').getByRole('button', { name: 'App installieren' }).click()
    await p
      .locator('dialog.install[open]')
      .getByRole('button', { name: 'App jetzt installieren' })
      .click()
    await p.waitForFunction(
      () => JSON.parse(localStorage.getItem('lichterhub-ui')).installSnooze > Date.now() + 29 * 864e5,
    )
    await ctx.close()
  })

  await step('Android ohne beforeinstallprompt: Anleitung über das Browsermenü', async () => {
    const { ctx, p } = await open({ ...devices['Pixel 7'] }, quiet)
    await p.goto(root + '#profile')
    await p.locator('.system-panel').getByRole('button', { name: 'App installieren' }).click()
    const s = p.locator('dialog.install[open]')
    await s.getByText('Browsermenü öffnen', { exact: true }).waitFor()
    assert.equal(await s.getByRole('button', { name: 'App jetzt installieren' }).count(), 0)
    await ctx.close()
  })

  await step('Bereits installiert (display-mode: standalone): keine Installationshinweise', async () => {
    const { ctx, p } = await open({ ...devices['Pixel 7'] }, () => {
      localStorage.getItem('lichterhub-ui') ||
        localStorage.setItem('lichterhub-ui', JSON.stringify({ welcomeNever: true }))
      const real = window.matchMedia.bind(window)
      window.matchMedia = (q) =>
        q.includes('display-mode: standalone')
          ? { matches: true, media: q, addEventListener() {}, removeEventListener() {} }
          : real(q)
    })
    await p.goto(root + '#profile')
    const panel = p.locator('.system-panel')
    await panel.getByText('Installierte App').waitFor()
    assert.equal(await panel.getByRole('button', { name: 'App installieren' }).count(), 0)
    for (const v of ['events', 'map', 'news', 'home']) {
      await p.evaluate((v) => (location.hash = v + '/0'), v)
      await p.waitForTimeout(150)
    }
    await p.waitForTimeout(400)
    assert.equal(await p.locator('dialog.install').count(), 0)
    await ctx.close()
  })

  await step('In-App-Browser: Anleitung zum Öffnen im Systembrowser', async () => {
    const { ctx, p } = await open({ userAgent: UA.instagram, isMobile: true, hasTouch: true }, quiet)
    await p.goto(root + '#profile')
    await p.locator('.system-panel').getByRole('button', { name: 'App installieren' }).click()
    const s = p.locator('dialog.install[open]')
    await s.getByText('Instagram', { exact: false }).first().waitFor()
    await s.getByText('Im Browser öffnen', { exact: true }).waitFor()
    await s.getByRole('button', { name: 'Link kopieren' }).waitFor()
    await shot(p, 'install-inapp')
    await ctx.close()
  })

  await step('Menüeintrag „App installieren“ (mobil) und Fußzeile (Desktop)', async () => {
    const { ctx, p } = await open({ ...devices['iPhone 13'] }, quiet)
    await p.goto(root)
    await p.getByRole('button', { name: 'Menü' }).click()
    await p.locator('dialog[open]').getByRole('button', { name: 'App installieren' }).click()
    await p.locator('dialog.install[open]').waitFor()
    assert.equal(await p.locator('dialog[open]').count(), 1, 'Menü geschlossen, nur das Sheet offen')
    await ctx.close()
    const d = await open({ viewport: { width: 1440, height: 900 } }, quiet)
    await d.p.goto(root)
    await d.p.locator('footer').getByRole('button', { name: 'App installieren' }).click()
    await d.p.locator('dialog.install[open]').waitFor()
    await shot(d.p, 'install-desktop')
    await d.ctx.close()
  })

  await step('Systembereich: Version und Build aus dem Build, Service Worker, Offline', async () => {
    served = A
    const { ctx, p } = await open({}, quiet)
    await p.goto(root)
    await controlled(p).catch(async () => {
      await p.reload()
      await controlled(p)
    })
    // Gesteuerte Seite: Offline-Speicher aktiv.
    await p.goto(root + '#profile')
    const panel = p.locator('.system-panel')
    for (const t of [
      infoA.name,
      infoA.edition,
      infoA.version,
      infoA.build,
      'Browser',
      'Online',
      'Offline-Speicher aktiv',
    ])
      await panel.getByText(t, { exact: true }).first().waitFor()
    assert.ok((await p.locator('footer').innerText()).includes(infoA.build))
    await panel.scrollIntoViewIfNeeded()
    await shot(p, 'systembereich')
    const scope = await p.evaluate(async () => (await navigator.serviceWorker.getRegistration()).scope)
    assert.ok(scope.endsWith('/LichterfahrtHUB/'), scope)
    await panel.getByRole('button', { name: 'Auf Updates prüfen' }).click()
    await panel.getByText('Diese Version ist aktuell.').waitFor()
    // Offline: Neuladen und Seitenwechsel funktionieren aus dem Cache.
    await ctx.setOffline(true)
    await p.reload()
    await p.waitForSelector('h1, h2')
    await panel.getByText('Offline', { exact: true }).waitFor()
    await panel.getByRole('button', { name: 'Auf Updates prüfen' }).click()
    await panel.getByText('Offline: Prüfung nicht möglich.').waitFor()
    await p.goto(root + '#events/0')
    await p.locator('[data-view=events]').waitFor()
    await p.goto(root + '?quelle=test#map/0')
    await p.locator('[data-view=map]').waitFor()
    await ctx.close()
  })

  await step(
    'Neuer Build: Hinweis, Sperre während der Präsentation, genau ein Neuladen, Daten bleiben',
    async () => {
      served = A
      const { ctx, p } = await open({}, quiet)
      let loads = 0
      p.on('load', () => loads++)
      await p.goto(root)
      await controlled(p).catch(async () => {
        await p.reload()
        await controlled(p)
      })
      // Eigene Daten: Favorit, geänderter Name, Entwurf im Assistenten.
      await saved(p)
      await p.evaluate(() => {
        const s = JSON.parse(localStorage.getItem('lichterhub-v3'))
        s.events[3].fav = true
        s.events[3].name = 'Bleibt erhalten'
        s.cars.push({ ...s.cars[0], id: 'TEST1', name: 'Testfahrzeug' })
        localStorage.setItem('lichterhub-v3', JSON.stringify(s))
        location.reload()
      })
      await p.waitForSelector('h1')
      const before = await db(p)
      const prefsBefore = await ui(p)

      served = B
      await p.goto(root + '#profile')
      await p.locator('.system-panel').getByRole('button', { name: 'Auf Updates prüfen' }).click()
      const note = p.locator('.update-notice')
      await note.waitFor({ timeout: 15000 })
      const text = await note.innerText()
      assert.ok(text.includes(infoA.version) && text.includes(infoB.version), text)
      await axe(p, '.update-notice')
      await shot(p, 'update-hinweis')
      await axe(p, '.system-panel')
      // Seite läuft weiter mit Build A (nichts gemischt, nichts automatisch übernommen).
      assert.ok((await p.locator('footer').innerText()).includes(infoA.build))

      // Laufende Präsentation: kein Hinweis, Übernahme gesperrt.
      await saved(p)
      await p.evaluate(() => {
        const s = JSON.parse(localStorage.getItem('lichterhub-v3'))
        s.step = 2
        localStorage.setItem('lichterhub-v3', JSON.stringify(s))
        location.reload()
      })
      await p.locator('.guide').waitFor()
      await p.goto(root + '#profile')
      await p
        .locator('.system-panel')
        .getByText('Version ' + infoB.version + ' bereit')
        .waitFor({ timeout: 15000 })
      assert.equal(await note.count(), 0, 'kein Hinweis während der Präsentation')
      await p.locator('.system-panel').getByRole('button', { name: 'Jetzt aktualisieren' }).click()
      await p.getByText('Eine Präsentation läuft. Bitte erst beenden.').waitFor()
      assert.ok((await p.locator('footer').innerText()).includes(infoA.build))

      // Präsentation beenden, dann übernehmen.
      await saved(p)
      await p.evaluate(() => {
        const s = JSON.parse(localStorage.getItem('lichterhub-v3'))
        s.step = -1
        localStorage.setItem('lichterhub-v3', JSON.stringify(s))
        location.reload()
      })
      await note.waitFor({ timeout: 15000 })
      const loadsBefore = loads
      await note.getByRole('button', { name: 'Jetzt aktualisieren' }).click()
      await p.waitForFunction(
        (build) => document.querySelector('footer')?.innerText.includes(build),
        infoB.build,
        {
          timeout: 15000,
        },
      )
      // 0.6.2: Erfolgsmeldung genau nach dem Update-Neuladen.
      await p.getByText('Aktualisiert auf Version ' + infoB.version, { exact: false }).waitFor()
      await p.waitForTimeout(2500)
      assert.equal(loads - loadsBefore, 1, 'genau ein Neuladen')
      assert.equal(await note.count(), 0)

      // Alle geladenen Skripte und Stile stammen aus Build B.
      const assets = await p.evaluate(() =>
        performance
          .getEntriesByType('resource')
          .map((e) => e.name)
          .filter((n) => n.includes('/assets/'))
          .map((n) => n.slice(n.indexOf('assets/'))),
      )
      for (const a of assets) assert.ok(existsSync(join(B, a)), 'aus Build B: ' + a)
      // Nur der Cache des aktuellen Builds bleibt.
      const keys = await p.evaluate(() => caches.keys())
      assert.deepEqual(keys, ['lh-' + infoB.build])

      // Daten und Einstellungen unverändert übernommen.
      const after = await db(p)
      assert.equal(after.events[3].name, 'Bleibt erhalten')
      assert.equal(after.events[3].fav, true)
      assert.ok(after.cars.some((c) => c.id === 'TEST1'))
      assert.equal(after.cars.length, before.cars.length)
      assert.deepEqual(await ui(p), prefsBefore)

      // Erneutes Laden: kein weiteres automatisches Neuladen, keine Schleife.
      await p.reload()
      await p.waitForTimeout(2500)
      assert.equal(loads - loadsBefore, 2)
      assert.ok((await p.locator('footer').innerText()).includes(infoB.build))
      await ctx.close()
    },
  )

  await step('„Später“ blendet den Hinweis für diese Sitzung aus', async () => {
    served = A
    const { ctx, p } = await open({}, quiet)
    await p.goto(root)
    await controlled(p).catch(async () => {
      await p.reload()
      await controlled(p)
    })
    served = B
    await p.goto(root + '#profile')
    await p.locator('.system-panel').getByRole('button', { name: 'Auf Updates prüfen' }).click()
    const note = p.locator('.update-notice')
    await note.waitFor({ timeout: 15000 })
    await note.getByRole('button', { name: 'Später' }).click()
    await p.reload()
    await p.waitForSelector('h1, h2')
    await p.waitForTimeout(1500)
    assert.equal(await note.count(), 0)
    assert.ok((await p.locator('footer').innerText()).includes(infoA.build))
    await ctx.close()
  })

  assert.deepEqual(errors, [])
  console.log('PWA 0.6.2: ' + passed.length + ' Abläufe OK (simulierte Geräte in Chromium)')
} catch (e) {
  console.error('Fehler nach ' + passed.length + ' Abläufen:', errors)
  throw e
} finally {
  await b.close()
  server.close()
  rmSync(work, { recursive: true, force: true })
}
