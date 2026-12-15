import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
const root = process.env.URL || 'http://localhost:4174/LichterfahrtHUB/'
const out = '/tmp/' + process.argv[2]
mkdirSync(out, { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
let bad = 0
try {
  const widths = (process.env.WIDTHS || '390,820,1440').split(',').map(Number)
  for (const width of widths) {
    const p = await browser.newPage({
      viewport: { width, height: width < 600 ? 844 : 980 },
      reducedMotion: 'reduce',
    })
    // Willkommensfenster und Installationshinweis haben eigene Tests (tests/pwa.js).
    await p.addInitScript(() =>
      localStorage.setItem('lichterhub-ui', JSON.stringify({ welcomeNever: true, installNever: true })),
    )
    p.on('pageerror', (e) => {
      bad++
      console.log(e.message)
    })
    await p.goto(root)
    await p.waitForSelector('h1', { timeout: 10000 })
    for (const view of 'home events live map calendar ride join garage profile portal registry convoy organization schedule settings files partners crew inbox control editor post news favorites archive help admin studio create pass'.split(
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
          await p.getByRole('button', { name, exact: true }).first().click({ timeout: 9000 })
      } else await p.goto(root + '#' + view + '/' + (['control', 'ride', 'post'].includes(view) ? 1 : 0))
      await p.waitForTimeout(view === 'pass' ? 3400 : 340)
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
    await p.goto(root + '#profile/0')
    const open = async (name) =>
      p.getByRole('button', { name, exact: true }).filter({ visible: true }).last().click()
    for (const [key, name] of [
      ['login', 'Anmelden'],
      ['register', 'Registrieren'],
      ['demo', 'Demo'],
      ['vehicle', 'Fahrzeug hinzufügen'],
      ['problem', 'Problem melden'],
    ]) {
      if (key === 'vehicle') await p.goto(root + '#garage/0')
      if (key === 'problem') await p.goto(root + '#post/1')
      await open(name)
      const dialog = p.locator('dialog')
      await dialog.waitFor()
      await p.waitForTimeout(380)
      if (await dialog.evaluate((el) => el.scrollWidth > el.clientWidth + 1)) {
        bad++
        console.log('dialog overflow', key, width)
      }
      await p.screenshot({ path: out + '/' + key + width + '.jpg', quality: 86 })
      if (key !== 'login') await p.keyboard.press('Escape')
    }
    await p.close()
    console.log(width)
  }
} finally {
  await browser.close()
}
if (bad) process.exitCode = 1
