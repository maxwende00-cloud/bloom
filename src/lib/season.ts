/** Summer = April to September, winter = October to March (northern hemisphere). */
export type Season = 'summer' | 'winter'

export function seasonOf(date: Date): Season {
  const month = date.getMonth() + 1
  return month >= 4 && month <= 9 ? 'summer' : 'winter'
}

export function formatToday(date: Date): string {
  return date.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })
}
