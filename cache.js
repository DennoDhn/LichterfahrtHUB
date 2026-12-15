// Nach dem Vite-Build: index.html anlegen und einen Service Worker erzeugen, der genau zu diesem Build gehört.
import { readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
// Zielordner wie beim Vite-Build (Standard dist); OUT erlaubt Testbuilds in anderen Ordnern.
const out = process.env.OUT || 'dist'
renameSync(out + '/app.html', out + '/index.html')
const info = JSON.parse(readFileSync(out + '/version.json', 'utf8'))
const files = readdirSync(out, { recursive: true }).filter(
  (f) => f !== 'assets' && f !== 'sw.js' && f !== 'version.json',
)
const sw = readFileSync('sw.template.js', 'utf8')
  .replace('__CACHE__', JSON.stringify('lh-' + info.build))
  .replace('__BUILD__', JSON.stringify(info.build))
  .replace('__FILES__', JSON.stringify(['./', ...files]))
writeFileSync(out + '/sw.js', sw)
