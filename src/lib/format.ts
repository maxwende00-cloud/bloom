export { todayIso } from './dates'

/** "seit 3 Monaten bei dir" style text from an ISO date. */
export function sinceText(iso: string, now = new Date()): string {
  const [y, m, d] = iso.split('-').map(Number)
  const start = new Date(y, m - 1, d)
  const days = Math.floor((now.getTime() - start.getTime()) / 86_400_000)
  if (days <= 0) return 'seit heute bei dir'
  if (days === 1) return 'seit gestern bei dir'
  if (days < 31) return `seit ${days} Tagen bei dir`
  const months = (now.getFullYear() - start.getFullYear()) * 12 + now.getMonth() - start.getMonth() - (now.getDate() < start.getDate() ? 1 : 0)
  if (months < 12) return months <= 1 ? 'seit einem Monat bei dir' : `seit ${months} Monaten bei dir`
  const years = Math.floor(months / 12)
  return years === 1 ? 'seit einem Jahr bei dir' : `seit ${years} Jahren bei dir`
}

/** German decimal: 0.85 -> "0,85" */
export function num(n: number, digits = 2): string {
  return n.toLocaleString('de-DE', { minimumFractionDigits: 0, maximumFractionDigits: digits })
}
