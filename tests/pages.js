import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const version = JSON.parse(readFileSync('package.json', 'utf8')).version
const root = process.env.URL || 'https://dennodhn.github.io/LichterfahrtHUB/'
const b = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  const page = await b.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  // Willkommensfenster und Installationshinweis haben eigene Tests (tests/pwa.js).
  await page.addInitScript(() =>
    localStorage.setItem('lichterhub-ui', JSON.stringify({ welcomeNever: true, installNever: true })),
  )
  const errors = []
  page.setDefaultTimeout(15000)
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('response', (resp) => {
    if (resp.url().startsWith(root) && resp.status() >= 400)
      errors.push(resp.status() + ' ' + resp.url())
  })
  const response = await page.goto(root)
  assert.equal(response.status(), 200)
  await page.waitForSelector('h1')
  const footer = await page.locator('footer').innerText()
  console.log(root, footer)
  assert(footer.includes(version))
  const bundle = await page.locator('script[type=module]').getAttribute('src')
  assert(readFileSync('dist/index.html', 'utf8').includes(bundle))
  assert.equal(await page.locator('link[rel=manifest]').getAttribute('href'), './app.webmanifest')
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null)
  assert.equal(await page.evaluate(() => navigator.serviceWorker.ready.then((w) => w.scope)), root)
  console.log('Build und Service Worker', bundle)
  await page.getByRole('searchbox').fill('Schwanewede')
  await page.getByRole('button', { name: 'Suchen', exact: true }).click()
  await page.locator('article a').first().click()
  await page.locator('.legend').waitFor()
  console.log(await page.locator('h2').first().innerText(), await page.locator('.legend').innerText())
  await page.goto(root + '#portal/0')
  await page.reload()
  await page.locator('.office-title').waitFor()
  await page.locator('.bottom button').nth(1).click()
  assert.equal(
    await page
      .locator('.person')
      .first()
      .waitFor()
      .then(() => page.locator('.person').count()),
    48,
  )
  await page.goto(root + '#control/1')
  await page.locator('.telemetry').waitFor()
  assert.equal(await page.locator('.tracks button').count(), 5)
  await page.context().setOffline(true)
  await page.reload()
  await page.locator('.gridmap').waitFor()
  console.log('Offline', await page.locator('.legend').innerText())
  await page.getByRole('button', { name: 'Demo', exact: true }).click()
  assert.equal(await page.locator('.scenarios button').count(), 17)
  assert.deepEqual(errors, [])
  console.log('Pages OK')
} finally {
  await b.close()
}
