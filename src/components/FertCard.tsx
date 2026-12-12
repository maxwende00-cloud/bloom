import { useState } from 'react'
import { DoodleSprout } from './Doodle'
import FertActions from './FertActions'
import { useToast } from './Toast'
import type { Plant } from '../db/db'
import { fertStatusOf, markFertilized } from '../db/fertilizing'
import { undo } from '../db/watering'
import type { Species } from '../data/species'
import { dueHeading, parseIso } from '../lib/dates'

const dayFmt = new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'long' })

/** Fertilizer section of the plant page: next date, why, and the source rule. */
export default function FertCard({ plant, species, today }: { plant: Plant; species: Species; today: string }) {
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  const status = fertStatusOf(plant, today)
  const plan = species.fertPlan

  let title = 'Keine Erinnerung'
  if (status?.state === 'paused') title = 'Winterpause bis April'
  else if (status?.state === 'season-done') title = 'Für diese Saison erledigt'
  else if (status?.state === 'active') {
    if (status.daysUntil < 0) title = `Seit ${status.daysUntil === -1 ? 'gestern' : `${-status.daysUntil} Tagen`} fällig`
    else if (status.daysUntil === 0) title = 'Heute düngen'
    else title = dueHeading(status.dueOn, today)
  }

  let why = ''
  if (plan?.kind === 'interval') why = `Blattwerk erinnert alle ${plan.days} Tage, nur von April bis September.`
  else if (plan) why = plan.note
  if (plan?.kind === 'interval' && plan.note) why += ` ${plan.note}`
  if (status?.state === 'paused') why += ' Gedüngt wird nur während des Wachstums; zu viel Dünger verbrennt die Blätter.'

  async function fedNow() {
    setBusy(true)
    const token = await markFertilized([plant.id])
    toast(`${plant.nickname} gedüngt`, () => undo(token))
    setBusy(false)
  }

  const isDue = status?.state === 'active' && status.isDue

  return (
    <section className="card">
      <div className="next-water">
        <div>
          <div className="next-water__label">Nächstes Düngen</div>
          <div className="next-water__title">{title}</div>
        </div>
        {isDue && <FertActions plant={plant} />}
      </div>

      <div className="dryness dryness--sun">
        <DoodleSprout size={22} strokeWidth={1.75} aria-hidden="true" />
        <div className="dryness__rule">{species.fertilize}</div>
      </div>

      {why && <div className="why why--sun">{why}</div>}

      {plant.lastFertilizedOn && (
        <div className="muted small">Zuletzt gedüngt: {dayFmt.format(parseIso(plant.lastFertilizedOn))}</div>
      )}

      {status?.state === 'active' && !isDue && (
        <button type="button" className="button button--outline" disabled={busy} onClick={fedNow}>
          Heute gedüngt
        </button>
      )}
    </section>
  )
}
