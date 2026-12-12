// Usage: node names-from-pages.mjs <map.json> -> { id: { accepted, synonyms[], cultivars[] } } read straight from the NC State pages
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const map = JSON.parse(readFileSync(process.argv[2], 'utf8')) // { id: "path/to/page.html" }
const out = {}
for (const [id, file] of Object.entries(map)) {
  const lines = execFileSync(process.execPath, [path.join(here, 'extract.mjs'), file], { encoding: 'utf8' }).split('\n')
  const accepted = lines[0].replace(/^## /, '').trim()
  const syn = []
  const p = lines.indexOf('## Previously known as:')
  if (p >= 0) for (let i = p + 1; i < lines.length && !lines[i].startsWith('## '); i++) syn.push(lines[i].replace(/^- /, '').trim())
  const cultivars = []
  const c = lines.findIndex((l) => l === '## Cultivars / Varieties:')
  if (c >= 0) {
    for (let i = c + 1; i < lines.length && !lines[i].startsWith('## '); i++) {
      const l = lines[i]
      if (l.startsWith('- ')) cultivars.push(l.slice(2).trim())
    }
  }
  out[id] = { accepted, synonyms: syn.filter(Boolean), cultivars: [...new Set(cultivars)].filter(Boolean) }
}
console.log(JSON.stringify(out, null, 1))
