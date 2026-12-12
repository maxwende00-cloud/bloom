// Usage: node col-check.mjs <names.txt> -> status of each Latin name in the Catalogue of Life (latest release, 3LR).
// Kew's POWO site blocks scripts, so the Catalogue of Life (which uses Kew's World Checklist for plants) is the reference.
import { readFileSync } from 'node:fs'

const names = readFileSync(process.argv[2], 'utf8').split('\n').map((s) => s.trim()).filter(Boolean)
for (const n of names) {
  const res = await fetch('https://api.checklistbank.org/dataset/3LR/match/nameusage?q=' + encodeURIComponent(n))
  const j = await res.json()
  const u = j.usage
  if (!u) { console.log(`${n} | no match (${j.type})`); continue }
  const acc = u.status === 'accepted' ? u : (u.classification ?? [])[0]
  console.log(`${n.padEnd(30)} | ${u.status.padEnd(18)} | ${u.name} ${u.authorship ?? ''}${u.status !== 'accepted' && acc ? `  ->  ${acc.name} ${acc.authorship ?? ''}` : ''}`)
  await new Promise((r) => setTimeout(r, 300))
}
