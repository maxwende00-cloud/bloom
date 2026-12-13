/**
 * The app speaks for itself: no "laut Quelle", no source names in anything the user reads.
 * Missing information is "noch keine Infos". (Sources stay documented in docs/datencheck.md.)
 */
import { describe, expect, it } from 'vitest'
import raw from '../../data/plants.json'
import de from '../../data/plants.de.json'

const FORBIDDEN = /quelle|NC State|Clinitox|UW-Madison|Extension|keine Angabe/i

function strings(o: unknown, out: string[] = []): string[] {
  if (typeof o === 'string') out.push(o)
  else if (o && typeof o === 'object') for (const v of Object.values(o)) strings(v, out)
  return out
}

/** Every app source file as text (tests excluded). */
const files = Object.entries(
  import.meta.glob<string>(['../**/*.ts', '../**/*.tsx', '!../**/*.test.ts'], { query: '?raw', import: 'default', eager: true }),
)

/** Text in quotes or between JSX tags, outside comments. */
function uiText(source: string): string[] {
  const code = source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')
  const quoted = [...code.matchAll(/(['"`])((?:\\.|(?!\1).)*)\1/g)].map((m) => m[2])
  const jsx = [...code.matchAll(/>([^<>{}\n]+)</g)].map((m) => m[1])
  return [...quoted, ...jsx].filter((t) => !/^https?:\/\//.test(t))
}

describe('wording', () => {
  it('plant texts never mention sources', () => {
    const texts = [...(raw as { plants: { de: unknown }[] }).plants.flatMap((p) => strings(p.de)), ...strings(de)]
    expect(texts.filter((t) => FORBIDDEN.test(t))).toEqual([])
  })

  it('app texts never mention sources', () => {
    expect(files.length).toBeGreaterThan(30)
    const hits = files.flatMap(([f, src]) => uiText(src).filter((t) => FORBIDDEN.test(t)).map((t) => `${f}: ${t}`))
    expect(hits).toEqual([])
  })
})
