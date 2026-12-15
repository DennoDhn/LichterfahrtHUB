import { readFileSync } from 'node:fs'
import { execSync } from 'node:child_process'

// Versionsinformationen entstehen beim Build: Version aus package.json, Build-ID aus Commit und Zeitpunkt.
// BUILD_ID in der Umgebung überschreibt die Build-ID (für Tests mit zwei Builds).
const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
let commit = 'lokal'
try {
  commit = execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
    .toString()
    .trim()
} catch {
  /* kein Git verfügbar */
}
const built = new Date()
const info = {
  name: 'LichterfahrtHUB Deutschland',
  edition: 'Platinum Presentation Edition',
  version: process.env.APP_VERSION || pkg.version,
  build:
    process.env.BUILD_ID ||
    `${pkg.version}-${commit}-${built.toISOString().slice(0, 16).replace(/[-:T]/g, '')}`,
  date: built.toISOString(),
}

export default {
  define: { __APP_INFO__: JSON.stringify(info) },
  build: { rollupOptions: { input: 'app.html' } },
  plugins: [
    {
      // Startbild: die Intro-Grafik direkt ins HTML, damit sie vor dem JavaScript sichtbar ist.
      name: 'launch',
      transformIndexHtml(html) {
        return html.replace(
          '<!--launch-->',
          readFileSync('src/intro.svg', 'utf8')
            .trim()
            // Im Startbild rein dekorativ: keine Rolle, kein zugänglicher Name.
            .replace(/ role="img" aria-label="[^"]*"/, ' aria-hidden="true" focusable="false"'),
        )
      },
    },
    {
      name: 'version-file',
      generateBundle() {
        this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify(info) })
      },
    },
  ],
}
