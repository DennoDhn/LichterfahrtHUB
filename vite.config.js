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

// Statische Darstellung der Intro-Grafik im Startbild (Endzustand, keine Bewegung).
const launchCss = [
  '#launch .intro{display:block;overflow:visible}',
  '#launch .v,#launch .rd{fill:none;stroke:#eac775;stroke-width:2.1;stroke-linecap:round;stroke-linejoin:round}',
  '#launch .rd{stroke:#a98136;stroke-width:1.2;opacity:.55}',
  '#launch .tr,#launch .up{fill:none;stroke:url(#ig);stroke-width:2.4;stroke-linecap:round}',
  '#launch .up{stroke-width:1.6}',
  '#launch .mir{opacity:.08}',
].join('')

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
            .replace(/ role="img" aria-label="[^"]*"/, ' aria-hidden="true" focusable="false"')
            // Ruhend und ohne die Animationsregeln der Grafik: Deren Universalselektoren
            // (.intro.still *) verteuerten das erste Rendern der App messbar (TBT).
            .replace(/<style>[\s\S]*?<\/style>/, `<style>${launchCss}</style>`),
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
