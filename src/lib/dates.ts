/** Local calendar days as ISO strings (yyyy-mm-dd). Watering works in whole days. */

export function toIso(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** Dev only: ?heute=2026-06-10 in the URL pretends it is that day, to test seasons. */
const override = import.meta.env?.DEV && typeof location !== 'undefined'
  ? new URLSearchParams(location.search).get('heute')
  : null

export function todayIso(): string {
  return override && /^\d{4}-\d{2}-\d{2}$/.test(override) ? override : toIso(new Date())
}

export function parseIso(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(iso: string, days: number): string {
  const d = parseIso(iso)
  d.setDate(d.getDate() + days)
  return toIso(d)
}

/** Whole days from a to b (positive when b is later). DST-safe via UTC. */
export function daysBetween(a: string, b: string): number {
  const [ay, am, ad] = a.split('-').map(Number)
  const [by, bm, bd] = b.split('-').map(Number)
  return Math.round((Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad)) / 86_400_000)
}

const longDate = new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'long' })

/** Heading for a future date: "Morgen, 13. Dezember" or "In 12 Tagen, 24. Dezember". */
export function dueHeading(iso: string, today = todayIso()): string {
  const n = daysBetween(today, iso)
  const date = longDate.format(parseIso(iso))
  if (n >= 7) return `In ${n} Tagen, ${date}`
  const rel = relativeDay(iso, today)
  return `${rel.charAt(0).toUpperCase()}${rel.slice(1)}, ${date}`
}

const weekday = new Intl.DateTimeFormat('de-DE', { weekday: 'long' })
const shortDate = new Intl.DateTimeFormat('de-DE', { weekday: 'short', day: 'numeric', month: 'short' })

/** "heute", "morgen", "in 3 Tagen", "Dienstag", "Mo., 21. Dez." */
export function relativeDay(iso: string, today = todayIso()): string {
  const n = daysBetween(today, iso)
  if (n < 0) return n === -1 ? 'gestern' : `vor ${-n} Tagen`
  if (n === 0) return 'heute'
  if (n === 1) return 'morgen'
  if (n === 2) return 'übermorgen'
  if (n < 7) return weekday.format(parseIso(iso))
  return shortDate.format(parseIso(iso))
}

/** "Sonntag, 13. Dezember" for the Heute header. */
export function formatToday(iso: string): string {
  return parseIso(iso).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })
}

/** "So., 13. Dez." where space is short (next to a greeting). */
export function formatTodayShort(iso: string): string {
  return parseIso(iso).toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'short' })
}
