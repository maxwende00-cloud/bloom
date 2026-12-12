import { useState } from 'react'
import type { Plant } from '../db/db'
import { markStillMoist, markWatered, undo } from '../db/watering'
import { useToast } from './Toast'
import type { Species } from '../data/species'
import type { WaterStatus } from '../lib/watering'

type Props = { plant: Plant; species: Species; status: WaterStatus; layout?: 'compact' | 'wide' }

/**
 * Buttons for a due plant. "water": Gegossen + Noch feucht.
 * "check": Prüfen first opens the finger-test rule, then Trocken → gegossen / Noch feucht.
 */
export default function WaterActions({ plant, species, status, layout = 'compact' }: Props) {
  const toast = useToast()
  const [checking, setChecking] = useState(layout === 'wide')
  const [busy, setBusy] = useState(false)

  async function run(kind: 'watered' | 'moist') {
    if (busy) return
    setBusy(true)
    try {
      const token = kind === 'watered' ? await markWatered([plant.id]) : await markStillMoist(plant.id)
      toast(kind === 'watered' ? `${plant.nickname} gegossen` : `${plant.nickname}: noch feucht, später nochmal`, () => undo(token))
    } finally {
      setBusy(false)
    }
  }

  if (status.action === 'check' && !checking) {
    return (
      <button type="button" className="button button--outline button--sm" onClick={() => setChecking(true)}>
        Prüfen
      </button>
    )
  }

  if (status.action === 'check') {
    return (
      <div className="check-panel">
        <p className="check-panel__rule">{species.drynessRule}.</p>
        <div className="check-panel__buttons">
          <button type="button" className="button button--primary button--sm" disabled={busy} onClick={() => run('watered')}>
            Trocken, gegossen
          </button>
          <button type="button" className="button button--outline button--sm" disabled={busy} onClick={() => run('moist')}>
            Noch feucht
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className={`water-buttons water-buttons--${layout}`}>
      <button type="button" className="button button--primary button--sm" disabled={busy} onClick={() => run('watered')}>
        Gegossen
      </button>
      <button type="button" className="button button--ghost button--xs" disabled={busy} onClick={() => run('moist')}>
        noch feucht
      </button>
    </div>
  )
}
