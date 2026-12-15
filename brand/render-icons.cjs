// Erzeugt die PNG-Icons aus brand/icon.svg und brand/icon-maskable.svg.
// Aufruf: CHROME=/pfad/zu/chromium node brand/render-icons.cjs
// Danach auf 256 Farben reduzieren (z. B. Pillow: quantize(256, FASTOCTREE)), siehe docs/Signature-Design.md.
const { chromium } = require('playwright')
const fs = require('fs')
const path = require('path')
const D = __dirname + '/'
const P = path.join(__dirname, '../public/')
;(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined })
  for (const [src, out, size] of [
    ['icon.svg', '512.png', 512],
    ['icon.svg', '192.png', 192],
    ['icon.svg', 'apple-touch-icon.png', 180],
    ['icon-maskable.svg', 'maskable-512.png', 512],
  ]) {
    const p = await b.newPage({ viewport: { width: size, height: size } })
    const svg = fs
      .readFileSync(D + src, 'utf8')
      .replace(/width="512" height="512"/, `width="${size}" height="${size}"`)
    await p.setContent(`<style>html,body{margin:0;background:#050a12}svg{display:block}</style>${svg}`)
    await p.screenshot({ path: P + out })
    await p.close()
  }
  await b.close()
})()
