// Usage: node digest.mjs <page.html> -> the fields of an NC State page that matter for Blattwerk
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const here = path.dirname(fileURLToPath(import.meta.url))
const text = execFileSync(process.execPath, [path.join(here, 'extract.mjs'), process.argv[2]], { encoding: 'utf8' })
const lines = text.split('\n')

const title = lines.find((l) => l.startsWith('## ') && l.length > 3) ?? ''
const want = ['Dimensions', 'Common Name(s)', 'Growth Rate', 'Maintenance', 'Light', 'Height', 'Width', 'Problems', 'Poison Severity', 'Poison Symptoms', 'Poison Toxic Principle', 'Plant Type', 'Country Or Region Of Origin', 'Cultivars / Varieties', 'Soil Drainage']
const out = [`# ${title.replace('## ', '')}`]

// Description block
const d0 = lines.findIndex((l) => l === '## Description')
if (d0 >= 0) {
  const d1 = lines.findIndex((l, i) => i > d0 && (l.startsWith('## ') || l.startsWith('Quick ID') || l.startsWith('VIDEO')))
  out.push('DESCRIPTION:', ...lines.slice(d0 + 1, d1 > 0 ? d1 : d0 + 15))
}
const ins = lines.find((l) => l.startsWith('Insects, Disease'))
if (ins) out.push(ins)

const seen = new Set()
for (let i = 0; i < lines.length; i++) {
  const m = /^## (.+?):?$/.exec(lines[i])
  if (!m || !want.includes(m[1]) || seen.has(m[1])) continue
  seen.add(m[1])
  const vals = []
  for (let j = i + 1; j < lines.length && !lines[j].startsWith('## ') && !/^[A-Z][A-Za-z ]+:$/.test(lines[j]) && vals.length < 12; j++) vals.push(lines[j].replace(/^- /, ''))
  out.push(`${m[1].toUpperCase()}: ${vals.join(' | ')}`)
}
const tags = lines.find((l, i) => lines[i - 1] === '## Tags:')
if (tags) {
  const t = tags.match(/problem for \w+|poisonous|toxic\w*|non-toxic|houseplant/g)
  out.push(`TAGS: ${[...new Set(t ?? [])].join(', ')}`)
}
console.log(out.join('\n'))
