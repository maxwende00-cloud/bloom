import { useState } from 'react'
import { Link } from 'react-router-dom'
import { RefreshCw } from 'lucide-react'
import HangingPlant from './HangingPlant'
import { DoodleHeart } from './Doodle'
import { useToast } from './Toast'
import type { OwnedPlant } from '../lib/fit'
import Latin from './Latin'
import { addWish } from '../db/wishlist'
import { species } from '../data/species'
import { suggestPlants } from '../lib/suggest'
import type { Pets } from '../lib/settings'
import { daysBetween } from '../lib/dates'
import { useToday } from '../lib/useToday'

/** Three plant ideas under the Wunschliste; they change daily, or with "Andere Ideen". */
export default function Suggestions({ owned, wishedIds, pets }: { owned: OwnedPlant[]; wishedIds: Set<string>; pets: Pets | undefined }) {
  const toast = useToast()
  const today = useToday()
  const [extra, setExtra] = useState(0)
  const dayNumber = daysBetween('2026-01-01', today)
  const ideas = suggestPlants(species, owned, wishedIds, pets, dayNumber + extra)
  if (!ideas.length) return null

  return (
    <section className="suggestions" aria-label="Vorschläge">
      <div className="suggestions__head">
        <div>
          <h2 className="suggestions__title">Vielleicht auch was für dich?</h2>
          <p className="small muted">{owned.length >= 2 ? 'Passend zu deinen Pflanzen ausgesucht.' : 'Beliebte, unkomplizierte Pflanzen für den Anfang.'}</p>
        </div>
        <button type="button" className="icon-button" aria-label="Andere Ideen" onClick={() => setExtra((n) => n + 1)}>
          <RefreshCw size={17} aria-hidden="true" />
        </button>
      </div>
      <ul className="suggestion-list">
        {ideas.map(({ species: s, reason, tags }) => (
          <li key={s.id} className="suggestion">
            <Link to={`/lexikon/${s.id}`} className="arch suggestion__image" aria-label={`${s.nameDe} im Lexikon`}>
              <HangingPlant seed={s.id} />
            </Link>
            <div className="suggestion__body">
              <Link to={`/lexikon/${s.id}`} className="suggestion__name">{s.nameDe}</Link>
              <div className="latin-name latin-name--sm"><Latin name={s.nameLatin} /></div>
              <p className="suggestion__reason">{reason}</p>
              <div className="suggestion__foot">
                {tags.map((t) => <span key={t} className="chip chip--ok chip--xs">{t}</span>)}
                <button
                  type="button"
                  className="button button--outline button--xs"
                  onClick={async () => {
                    await addWish({ speciesId: s.id, priority: 2 })
                    toast(`${s.nameDe} steht jetzt auf deiner Wunschliste`)
                  }}
                >
                  <DoodleHeart size={14} aria-hidden="true" /> Merken
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
