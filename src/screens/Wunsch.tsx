import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { Pencil, Trash2 } from 'lucide-react'
import { DoodleBook, DoodlePot } from '../components/Doodle'
import HangingPlant from '../components/HangingPlant'
import BackButton from '../components/BackButton'
import { useToast } from '../components/Toast'
import { FitList, PriorityHearts, priorityLabel, useOwnedPlants } from '../components/WishBits'
import { db } from '../db/db'
import { formatPrice, removeWish } from '../db/wishlist'
import { getSpecies } from '../data/species'
import { checkFit } from '../lib/fit'
import { getPets } from '../lib/settings'
import { parseIso } from '../lib/dates'
import Latin from '../components/Latin'

const dateFmt = new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'long', year: 'numeric' })

export default function Wunsch() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const [confirm, setConfirm] = useState(false)
  const data = useLiveQuery(async () => ({ wish: await db.wishlist.get(id) }), [id])
  const owned = useOwnedPlants()

  if (!data || !owned) return null
  const { wish } = data
  const s = wish && getSpecies(wish.speciesId)
  if (!wish || !s) {
    return (
      <>
        <div className="top-bar"><BackButton fallback="/wuensche" /></div>
        <p className="muted center">Diesen Wunsch gibt es nicht mehr. <Link to="/wuensche" className="link">Zur Wunschliste</Link></p>
      </>
    )
  }
  const fit = checkFit(s, owned, getPets())

  async function remove() {
    await removeWish(id)
    toast(`${s!.nameDe} von der Wunschliste entfernt`)
    navigate('/wuensche', { replace: true })
  }

  return (
    <article className="species-detail">
      <div className="hero hero--wish">
        <div className="hero__back"><BackButton fallback="/wuensche" /></div>
        <Link to={`/wunsch/${id}/bearbeiten`} className="icon-button hero__edit" aria-label="Wunsch bearbeiten">
          <Pencil size={20} strokeWidth={1.75} aria-hidden="true" />
        </Link>
        <HangingPlant seed={s.id} />
      </div>

      <header>
        <h1 className="species-detail__name">{s.nameDe}</h1>
        <div className="latin-name latin-name--lg"><Latin name={s.nameLatin} /> · gemerkt am {dateFmt.format(parseIso(wish.addedOn))}</div>
      </header>

      <div className="chip-row">
        <span className="chip"><PriorityHearts priority={wish.priority} size={14} /> {priorityLabel[wish.priority]}</span>
        {wish.targetPriceEur !== undefined && <span className="chip">bis {formatPrice(wish.targetPriceEur)}</span>}
      </div>

      {wish.note && <blockquote className="wish-note">„{wish.note}“</blockquote>}

      <Link to={`/regal/neu?art=${s.id}&wunsch=${wish.id}`} className="button button--primary">
        <DoodlePot size={18} /> Gekauft: ins Regal stellen
      </Link>

      <section className="card">
        <div className="card__kicker">Passt das zu mir?</div>
        <FitList items={fit.items} />
        <p className="hint">Licht vergleicht Bloom, sobald es Räume mit Fensterrichtung gibt.</p>
      </section>

      <Link to={`/lexikon/${s.id}`} className="button button--outline">
        <DoodleBook size={18} /> Pflege im Lexikon: {s.nameDe}
      </Link>

      <div className="danger-zone">
        {confirm ? (
          <>
            <span>{s.nameDe} von der Wunschliste entfernen?</span>
            <div className="danger-zone__buttons">
              <button type="button" className="button button--ghost" onClick={() => setConfirm(false)}>Abbrechen</button>
              <button type="button" className="button button--danger" onClick={remove}>Entfernen</button>
            </div>
          </>
        ) : (
          <button type="button" className="button button--ghost" onClick={() => setConfirm(true)}>
            <Trash2 size={16} aria-hidden="true" /> Von der Wunschliste entfernen
          </button>
        )}
      </div>
    </article>
  )
}
