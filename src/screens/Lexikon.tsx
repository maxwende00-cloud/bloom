import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, PawPrint, Search } from 'lucide-react'
import HangingPlant from '../components/HangingPlant'
import ScreenHeader from '../components/ScreenHeader'
import BackButton from '../components/BackButton'
import { searchSpecies, species } from '../data/species'
import Latin from '../components/Latin'

export default function Lexikon() {
  const [query, setQuery] = useState('')
  const [petSafeOnly, setPetSafeOnly] = useState(false)

  const results = useMemo(() => {
    const base = petSafeOnly ? species.filter((s) => s.toxicToPets === false) : species
    return searchSpecies(query, base)
  }, [query, petSafeOnly])

  return (
    <>
      <div className="top-bar">
        <BackButton fallback="/profil" />
      </div>
      <ScreenHeader kicker={`${species.length} Pflanzen`} title="Lexikon" />

      <label className="search">
        <Search size={18} strokeWidth={1.75} aria-hidden="true" />
        <input
          type="search"
          placeholder="Name oder lateinischer Name"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Lexikon durchsuchen"
        />
      </label>

      <div className="chip-row">
        <button
          type="button"
          className={`chip chip--toggle${petSafeOnly ? ' chip--on' : ''}`}
          aria-pressed={petSafeOnly}
          onClick={() => setPetSafeOnly((v) => !v)}
        >
          <PawPrint size={14} aria-hidden="true" /> Ungiftig für Haustiere
        </button>
      </div>

      {results.length === 0 ? (
        <p className="muted center">Keine Pflanze gefunden.</p>
      ) : (
        <ul className="species-list">
          {results.map((s) => (
            <li key={s.id}>
              <Link to={`/lexikon/${s.id}`} className="species-row">
                <div className="arch species-row__image">
                  <HangingPlant seed={s.id} />
                </div>
                <div className="species-row__text">
                  <div className="plant-name">{s.nameDe}</div>
                  <div className="latin-name"><Latin name={s.nameLatin} /></div>
                  <div className="species-row__meta">
                    {s.drynessShort}
                    {s.toxicToPets && <span className="tag tag--warn">Giftig</span>}
                    {s.toxicToPets === null && <span className="tag tag--unknown">Giftigkeit?</span>}
                  </div>
                </div>
                <ChevronRight size={20} strokeWidth={1.75} className="muted" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
