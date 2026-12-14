import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
const root = process.env.URL || 'http://localhost:4174/LichterfahrtHUB/'
const out = '/tmp/' + process.argv[2]
mkdirSync(out, { recursive: true })
const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] })
let bad = 0
try {
  for (const width of [390, 820, 1440]) {
    const p = await browser.newPage({
      viewport: { width, height: width === 390 ? 844 : 980 },
      reducedMotion: 'reduce',
    })
    p.on('pageerror', (e) => {
      bad++
      console.log(e.message)
    })
    await p.goto(root)
    await p.waitForSelector('h1', { timeout: 10000 })
    for (const view of 'home events live map calendar ride join garage profile portal registry convoy organization schedule settings files partners crew inbox control editor post news favorites archive help admin pass'.split(
      ' ',
    )) {
      if (view === 'pass') {
        await p.goto(root + '#join/0')
        for (const name of [
          'Weiter',
          'Weiter',
          'Akzeptieren',
          'Anmeldung absenden',
          'Zum Veranstalter',
          'Bestätigen',
          'Pass anzeigen',
        ])
          await p.getByRole('button', { name, exact: true }).first().click({ timeout: 4000 })
      } else await p.goto(root + '#' + view + '/' + (['control', 'ride', 'post'].includes(view) ? 1 : 0))
      await p.waitForTimeout(view==='pass'?3400:340)
      if (['ride', 'control', 'post', 'editor'].includes(view))
        await p
          .waitForFunction(
            () =>
              document.querySelector('.gridmap') ||
              (document.querySelector('.leaflet-tile-loaded') &&
                !document.querySelector('.leaflet-tile:not(.leaflet-tile-loaded)')),
            null,
            { timeout: 6500 },
          )
          .catch(() => {})
      if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)) {
        bad++
        console.log('overflow', view, width)
      }
      await p.screenshot({ path: out + '/' + view + width + '.jpg', quality: 86, timeout: 6000 })
    }
    await p.close()
    console.log(width)
  }
} finally {
  await browser.close()
}
if (bad) process.exitCode = 1
