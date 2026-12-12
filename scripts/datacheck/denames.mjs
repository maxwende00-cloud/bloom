// Usage: node denames.mjs <names.txt> -> German Wikipedia title + first sentences per Latin name.
// Polite: 10 titles per request, 4 s between requests.
import { readFileSync } from 'node:fs'

const names = readFileSync(process.argv[2], 'utf8').split('\n').map((s) => s.trim()).filter(Boolean)
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

for (let i = 0; i < names.length; i += 10) {
  const batch = names.slice(i, i + 10)
  const url = 'https://de.wikipedia.org/w/api.php?action=query&format=json&redirects=1&prop=extracts&exintro=1&explaintext=1&exsentences=2&exlimit=20&titles=' + encodeURIComponent(batch.join('|'))
  const res = await fetch(url, { headers: { 'User-Agent': 'BlattwerkDataCheck/1.0 (research script)' } })
  const j = await res.json()
  const redirect = Object.fromEntries((j.query.redirects ?? []).map((r) => [r.from, r.to]))
  const norm = Object.fromEntries((j.query.normalized ?? []).map((r) => [r.from, r.to]))
  const pages = Object.values(j.query.pages)
  for (const n of batch) {
    const t0 = norm[n] ?? n
    const title = redirect[t0] ?? t0
    const p = pages.find((x) => x.title === title)
    const text = p && p.missing === undefined ? (p.extract ?? '').replace(/\s+/g, ' ').slice(0, 300) : '(kein Artikel)'
    console.log(`### ${n} => ${p && p.missing === undefined ? title : '-'}\n   ${text}`)
  }
  await wait(4000)
}
