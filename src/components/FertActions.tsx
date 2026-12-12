import { useState } from 'react'
import type { Plant } from '../db/db'
import { markFertilized, snoozeFertilizing } from '../db/fertilizing'
import { undo } from '../db/watering'
import { useToast } from './Toast'

/** "Gedüngt" + "später" for a plant whose fertilizer reminder is due. */
export default function FertActions({ plant, layout = 'compact' }: { plant: Plant; layout?: 'compact' | 'wide' }) {
  const toast = useToast()
  const [busy, setBusy] = useState(false)

  async function run(kind: 'fed' | 'later') {
    if (busy) return
    setBusy(true)
    try {
      const token = kind === 'fed' ? await markFertilized([plant.id]) : await snoozeFertilizing(plant.id)
      toast(kind === 'fed' ? `${plant.nickname} gedüngt` : `${plant.nickname}: Düngen in einer Woche`, () => undo(token))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className={`water-buttons water-buttons--${layout}`}>
      <button type="button" className="button button--sun button--sm" disabled={busy} onClick={() => run('fed')}>
        Gedüngt
      </button>
      <button type="button" className="button button--ghost button--xs" disabled={busy} onClick={() => run('later')}>
        später
      </button>
    </div>
  )
}
