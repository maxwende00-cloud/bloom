/** German explanations for the watering engine ("explain, don't just remind"). */
import type { Species } from '../data/species'
import { num } from './format'
import { seasonPhase, type WaterStatus } from './watering'

const phaseLabel = { summer: 'Sommer', winter: 'Winter', 'to-summer': 'Übergang zum Sommer', 'to-winter': 'Übergang zum Winter' }

export function seasonLabel(iso: string): string {
  return phaseLabel[seasonPhase(iso)]
}

/** "Winter-Basis 14 Tage × Terrakotta-Topf 0,85 × von dir gelernt 1,1 ≈ 12 Tage" */
export function intervalFormula(status: WaterStatus, onDay: string): string {
  const phase = seasonPhase(onDay)
  const baseLabel = phase === 'summer' ? 'Sommer-Basis' : phase === 'winter' ? 'Winter-Basis' : 'Übergangs-Basis'
  const parts = [`${baseLabel} ${num(status.interval.base, 1)} Tage`, ...status.interval.factors.map((f) => `${f.label} ${num(f.value)}`)]
  const exact = status.interval.factors.length === 0 && Number.isInteger(status.interval.base)
  return exact ? parts[0] : `${parts.join(' × ')} ≈ ${status.interval.days} Tage`
}

/** What happens at the next season switch, for the plant page. */
export function seasonOutlook(s: Species, today: string): string {
  switch (seasonPhase(today)) {
    case 'winter': return `Ab April geht es schrittweise zurück auf die Sommer-Basis von ${s.startIntervalDays.summer} Tagen.`
    case 'to-summer': return `Bis 21. April wird die Basis schrittweise kürzer, bis auf ${s.startIntervalDays.summer} Tage.`
    case 'summer': return `Ab Oktober wird die Basis schrittweise länger, bis auf ${s.startIntervalDays.winter} Tage im Winter.`
    case 'to-winter': return `Bis 21. Oktober wird die Basis schrittweise länger, bis auf ${s.startIntervalDays.winter} Tage.`
  }
}

/** Short reason line for a due plant on the Heute tab. `intervalDay`: the day the interval was set (last watering). */
export function dueReason(status: WaterStatus, s: Species, intervalDay: string): string {
  if (status.reason === 'unknown') return `Noch nichts erfasst. Fingerprobe: ${s.drynessShort}?`
  if (status.reason === 'snoozed') return `Nochmal prüfen: ${s.drynessShort}?`
  const late = status.daysUntil < 0 ? ` · seit ${status.daysUntil === -1 ? 'gestern' : `${-status.daysUntil} Tagen`} fällig` : ''
  if (status.action === 'check') return `Erst prüfen: ${s.drynessShort}?${late}`
  return `${seasonLabel(intervalDay)}: alle ${status.interval.days} Tage${late}`
}
