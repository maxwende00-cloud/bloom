import { useState } from 'react'
import { Link } from 'react-router-dom'
import { DoodlePot, DoodleSprout } from './Doodle'
import PotFields from './PotFields'
import { useToast } from './Toast'
import type { Plant, Pot } from '../db/db'
import { markRooted, rootingDays } from '../db/cutting'
import type { Species } from '../data/species'
import {
  CUTTING_METHODS, METHOD_ORDER, PROPAGATION_SOURCE, WATER_GLASS_NOTE, methodLabel, methodSteps, rootingCare, speciesSteps,
} from '../data/propagation'
import { parseIso } from '../lib/dates'

const dateFmt = new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'long' })

/** The methods for this species, in a useful order. */
function methodsOf(s: Species) {
  return METHOD_ORDER.filter((m) => s.propagation?.includes(m))
}

/** "So geht's": steps for this species' cutting methods (species variant first, where the source has one). */
function HowTo({ s }: { s: Species }) {
  const methods = methodsOf(s).filter((m) => CUTTING_METHODS.has(m))
  const special = speciesSteps[s.id]
  if (!methods.length && !special) return null
  return (
    <div className="howto">
      {special && (
        <div className="howto__block">
          <div className="howto__title">So geht’s bei {s.nameDe}</div>
          <ol>{special.map((t) => <li key={t}>{t}</li>)}</ol>
        </div>
      )}
      {methods.map((m) => methodSteps[m] && (
        <div key={m} className="howto__block">
          <div className="howto__title">{methodLabel[m]}</div>
          <ol>{methodSteps[m]!.map((t) => <li key={t}>{t}</li>)}</ol>
        </div>
      ))}
    </div>
  )
}

/** Lexikon and plant page: how this plant is propagated, from its source. */
export function PropagationInfo({ s, plantId }: { s: Species; plantId?: string }) {
  const methods = methodsOf(s)
  const [open, setOpen] = useState(false)
  return (
    <section className="card propagation" aria-label="Vermehrung">
      <h2 className="card__kicker propagation__title"><DoodleSprout size={16} aria-hidden="true" /> Vermehrung</h2>
      {methods.length ? (
        <div className="chip-row chip-row--tight">{methods.map((m) => <span key={m} className="chip">{methodLabel[m]}</span>)}</div>
      ) : (
        <p className="muted small">Keine Angabe in der Quelle.</p>
      )}
      {s.propagationNote && <p className="small">{s.propagationNote}</p>}
      {methods.some((m) => CUTTING_METHODS.has(m)) && (
        <>
          <button type="button" className="link-button" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? 'Anleitung ausblenden' : 'So geht’s'}
          </button>
          {open && <HowTo s={s} />}
        </>
      )}
      {plantId && methods.some((m) => CUTTING_METHODS.has(m)) && (
        <Link to={`/regal/neu?ableger=${plantId}`} className="button button--outline">
          <DoodleSprout size={16} aria-hidden="true" /> Ableger eintragen
        </Link>
      )}
      <a className="source-link small" href={PROPAGATION_SOURCE} target="_blank" rel="noreferrer">Quelle: NC State Extension, Gardener Handbook „Propagation“ und Pflanzenseite</a>
    </section>
  )
}

/** Plant page of an Ableger that is still rooting: the guide, and "it has roots" to start normal care. */
export function CuttingCard({ plant, s, parent, today }: { plant: Plant; s: Species; parent?: Plant; today: string }) {
  const toast = useToast()
  const [potting, setPotting] = useState(false)
  const [pot, setPot] = useState<Pot>({ sizeCm: 9, material: 'plastic', drainage: true })
  const c = plant.cutting!
  const days = rootingDays(c.takenOn, today)
  return (
    <section className="card cutting-card" aria-label="Ableger">
      <div className="cutting-card__head">
        <span className="cutting-card__icon" aria-hidden="true"><DoodleSprout size={24} /></span>
        <div>
          <div className="cutting-card__title">Ableger bildet Wurzeln</div>
          <div className="small muted">
            {c.medium === 'water' ? 'Im Wasserglas' : 'In Erde'} seit {dateFmt.format(parseIso(c.takenOn))}
            {' · '}{days === 0 ? 'heute' : days === 1 ? '1 Tag' : `${days} Tage`}
          </div>
          {parent && <div className="small">Von <Link to={`/pflanze/${parent.id}`} className="link">{parent.nickname}</Link></div>}
          {!parent && c.from && <div className="small">Von {c.from}</div>}
        </div>
      </div>

      {c.medium === 'water' ? (
        <p className="hint">{WATER_GLASS_NOTE}</p>
      ) : (
        <div className="howto__block">
          <div className="howto__title">Während er Wurzeln bildet</div>
          <ul>{rootingCare.map((t) => <li key={t}>{t}</li>)}</ul>
        </div>
      )}
      <HowTo s={s} />
      {s.propagationNote && <p className="small">{s.propagationNote}</p>}

      {potting ? (
        <div className="cutting-card__pot">
          <PotFields value={pot} onChange={setPot} />
          <div className="action-row">
            <button type="button" className="button button--ghost" onClick={() => setPotting(false)}>Abbrechen</button>
            <button
              type="button"
              className="button button--primary"
              disabled={pot.sizeCm <= 0}
              onClick={async () => {
                await markRooted(plant.id, pot)
                toast(`${plant.nickname} ist eingetopft. Ab jetzt erinnert Bloom ans Gießen.`)
              }}
            >
              Eingetopft
            </button>
          </div>
        </div>
      ) : (
        <button type="button" className="button button--primary" onClick={() => setPotting(true)}>
          <DoodlePot size={16} aria-hidden="true" /> Hat Wurzeln: eintopfen
        </button>
      )}
      <a className="source-link small" href={PROPAGATION_SOURCE} target="_blank" rel="noreferrer">Quelle: NC State Extension, Gardener Handbook „Propagation“</a>
    </section>
  )
}
