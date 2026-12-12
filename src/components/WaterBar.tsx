import type { WaterStatus } from '../lib/watering'
import { relativeDay } from '../lib/dates'

/** "Heute gießen" / "In 4 Tagen" with a bar that fills as the next watering approaches. */
export function waterWhen(status: WaterStatus, today: string): string {
  if (status.isDue) {
    if (status.reason === 'unknown') return 'Fingerprobe machen'
    if (status.daysUntil < 0) return status.action === 'check' ? 'Prüfen, überfällig' : 'Überfällig'
    return status.action === 'check' ? 'Heute prüfen' : 'Heute gießen'
  }
  if (status.daysUntil >= 3) return `In ${status.daysUntil} Tagen`
  const rel = relativeDay(status.dueOn, today)
  return rel.charAt(0).toUpperCase() + rel.slice(1)
}

export default function WaterBar({ status, today }: { status: WaterStatus; today: string }) {
  return (
    <div className="water-bar">
      <div className="water-bar__track">
        <div
          className={`water-bar__fill${status.isDue ? ' water-bar__fill--due' : ''}`}
          style={{ width: `${Math.max(6, status.progress * 100)}%` }}
        />
      </div>
      <div className="water-bar__label">{waterWhen(status, today)}</div>
    </div>
  )
}
