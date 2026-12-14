// Copy only built files into the existing branch-based GitHub Pages root.
import { cpSync, readdirSync, writeFileSync } from 'node:fs'
for (const name of readdirSync('dist')) cpSync('dist/' + name, name, { recursive: true })
writeFileSync('.nojekyll', '')
