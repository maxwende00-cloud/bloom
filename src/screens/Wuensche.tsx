import { Link } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { ChevronRight } from 'lucide-react'
import { DoodleHeart, DoodlePlus } from '../components/Doodle'
import HangingPlant from '../components/HangingPlant'
import ScreenHeader from '../components/ScreenHeader'
import EmptyState from '../components/EmptyState'
import { PriorityHearts, useOwnedPlants } from '../components/WishBits'
import { allWishes, formatPrice } from '../db/wishlist'
import { getSpecies } from '../data/species'
import { checkFit } from '../lib/fit'
import { getPets } from '../lib/settings'
import Latin from '../components/Latin'
import Suggestions from '../components/Suggestions'

export default function Wuensche() {
  const wishes = useLiveQuery(allWishes, [])
  const owned = useOwnedPlants()
  const pets = getPets()

  const addButton = (
    <Link to="/wuensche/neu" className="fab" aria-label="Wunsch hinzufügen">
      <DoodlePlus size={22} strokeWidth={2} />
    </Link>
  )

  if (!wishes || !owned) return <ScreenHeader kicker="Wunschliste" title="Wünsche" />

  if (wishes.length === 0) {
    return (
      <>
        <ScreenHeader kicker="Wunschliste" title="Wünsche" aside={addButton} />
        <EmptyState
          icon={DoodleHeart}
          title="Noch keine Wünsche"
          text="Merke dir Pflanzen aus dem Lexikon, mit Zielpreis und Notiz. Bloom prüft, ob sie zu dir und deinen Pflanzen passen."
          action={<Link to="/wuensche/neu" className="button button--primary">Ersten Wunsch merken</Link>}
        />
        <Suggestions owned={owned} wishedIds={new Set()} pets={pets} />
      </>
    )
  }

  return (
    <>
      <ScreenHeader
        kicker={`${wishes.length} ${wishes.length === 1 ? 'Pflanze' : 'Pflanzen'} gemerkt`}
        title="Wünsche"
        aside={addButton}
      />
      <ul className="wish-list">
        {wishes.map((w) => {
          const s = getSpecies(w.speciesId)
          if (!s) return null
          const fit = checkFit(s, owned, pets)
          return (
            <li key={w.id}>
              <Link to={`/wunsch/${w.id}`} className="wish-card">
                <div className="wish-card__top">
                  <div className="arch wish-card__image"><HangingPlant seed={w.speciesId} /></div>
                  <div className="wish-card__text">
                    <div className="plant-name">{s.nameDe}</div>
                    <div className="latin-name"><Latin name={s.nameLatin} /></div>
                  </div>
                  <div className="wish-card__meta">
                    <PriorityHearts priority={w.priority} />
                    {w.targetPriceEur !== undefined && <div className="wish-card__price">bis {formatPrice(w.targetPriceEur)}</div>}
                  </div>
                  <ChevronRight size={18} className="muted" aria-hidden="true" />
                </div>
                <div className={`wish-card__fit wish-card__fit--${fit.tone}`}>{fit.headline}</div>
                {w.note && <div className="wish-card__note">„{w.note}“</div>}
              </Link>
            </li>
          )
        })}
      </ul>
      <p className="muted small center-text">Gekauft? Öffne den Wunsch und tippe auf „Gekauft“. Dann zieht die Pflanze ins Regal und deine Notiz wird ihr erster Tagebucheintrag.</p>
      <Suggestions owned={owned} wishedIds={new Set(wishes.map((w) => w.speciesId))} pets={pets} />
    </>
  )
}
