import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Check, Search } from 'lucide-react'
import BackButton from '../components/BackButton'
import { useToast } from '../components/Toast'
import { priorityLabel, PriorityHearts } from '../components/WishBits'
import { db, type WishPriority } from '../db/db'
import { addWish, updateWish, wishForSpecies } from '../db/wishlist'
import { getSpecies, searchSpecies } from '../data/species'
import Latin from '../components/Latin'

const PRIORITIES: WishPriority[] = [1, 2, 3]

/** "19,90" or "19.90" -> 19.9; empty -> undefined; nonsense -> NaN */
function parsePrice(text: string): number | undefined {
  const t = text.trim().replace('€', '').replace(',', '.').trim()
  if (!t) return undefined
  const n = Number(t)
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : NaN
}

/** New wish (/wuensche/neu, optional ?art=) or edit (/wunsch/:id/bearbeiten). */
export default function WunschForm() {
  const { id: editId } = useParams()
  const [search] = useSearchParams()
  const navigate = useNavigate()
  const toast = useToast()

  const [loaded, setLoaded] = useState(!editId)
  const [speciesId, setSpeciesId] = useState(search.get('art') ?? '')
  const [query, setQuery] = useState('')
  const [priority, setPriority] = useState<WishPriority>(2)
  const [price, setPrice] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!editId) return
    db.wishlist.get(editId).then((w) => {
      if (!w) return navigate('/wuensche', { replace: true })
      setSpeciesId(w.speciesId)
      setPriority(w.priority)
      setPrice(w.targetPriceEur !== undefined ? String(w.targetPriceEur).replace('.', ',') : '')
      setNote(w.note ?? '')
      setLoaded(true)
    })
  }, [editId, navigate])

  // New wish for a species that is already wished for: open that one instead.
  useEffect(() => {
    if (editId || !speciesId) return
    wishForSpecies(speciesId).then((w) => {
      if (w) {
        toast(`${getSpecies(speciesId)?.nameDe} steht schon auf deiner Wunschliste`)
        navigate(`/wunsch/${w.id}`, { replace: true })
      }
    })
  }, [editId, speciesId, navigate, toast])

  const species = getSpecies(speciesId)
  const results = useMemo(() => searchSpecies(query), [query])
  const priceValue = parsePrice(price)
  const priceInvalid = Number.isNaN(priceValue)

  async function save() {
    if (!species || priceInvalid || busy) return
    setBusy(true)
    const input = { speciesId: species.id, priority, targetPriceEur: priceValue, note }
    if (editId) {
      await updateWish(editId, input)
      navigate(`/wunsch/${editId}`, { replace: true })
    } else {
      const id = await addWish(input)
      toast(`${species.nameDe} auf die Wunschliste gesetzt`)
      navigate(`/wunsch/${id}`, { replace: true })
    }
  }

  if (!loaded) return null

  return (
    <div className="form-screen">
      <div className="top-bar"><BackButton fallback="/wuensche" /></div>
      <header className="screen-header">
        <div>
          <div className="screen-header__kicker">{species ? species.nameDe : 'Welche Pflanze?'}</div>
          <h1 className="screen-header__title">{editId ? 'Wunsch bearbeiten' : 'Neuer Wunsch'}</h1>
        </div>
      </header>

      {!species ? (
        <section className="form-section">
          <label className="search">
            <Search size={18} strokeWidth={1.75} aria-hidden="true" />
            <input type="search" placeholder="Pflanze aus dem Lexikon suchen" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Art suchen" autoFocus />
          </label>
          <ul className="pick-list" role="listbox" aria-label="Arten">
            {results.map((s) => (
              <li key={s.id}>
                <button type="button" role="option" aria-selected={false} className="pick-row" onClick={() => setSpeciesId(s.id)}>
                  <span className="pick-row__text">
                    <span className="plant-name plant-name--sm">{s.nameDe}</span>
                    <span className="latin-name"><Latin name={s.nameLatin} /></span>
                  </span>
                </button>
              </li>
            ))}
            {results.length === 0 && <li className="muted center">Keine Pflanze gefunden.</li>}
          </ul>
        </section>
      ) : (
        <section className="form-section">
          <fieldset className="field">
            <legend className="field__label">Wie sehr wünschst du sie dir?</legend>
            <div className="priority-picker" role="radiogroup" aria-label="Priorität">
              {PRIORITIES.map((p) => (
                <button
                  key={p}
                  type="button"
                  role="radio"
                  aria-checked={p === priority}
                  className={`priority-option${p === priority ? ' priority-option--on' : ''}`}
                  onClick={() => setPriority(p)}
                >
                  <PriorityHearts priority={p} size={15} />
                  {priorityLabel[p]}
                  {p === priority && <Check size={14} aria-hidden="true" className="priority-option__check" />}
                </button>
              ))}
            </div>
          </fieldset>

          <label className="field">
            <span className="field__label">Zielpreis (optional)</span>
            <div className="inline-number inline-number--price">
              <input className="input" inputMode="decimal" placeholder="z. B. 15" value={price} onChange={(e) => setPrice(e.target.value)} aria-invalid={priceInvalid} />
              <span>€</span>
            </div>
            {priceInvalid && <span className="field__hint field__hint--error">Bitte eine Zahl eingeben, z. B. 19,90.</span>}
          </label>

          <label className="field">
            <span className="field__label">Notiz (optional)</span>
            <textarea className="input textarea" rows={3} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} placeholder="z. B. Bauhaus hat sie für 15 €" />
            <span className="field__hint">Wird beim Kauf der erste Tagebucheintrag der Pflanze.</span>
          </label>

          {!editId && !search.get('art') && (
            <button type="button" className="button button--ghost" onClick={() => setSpeciesId('')}>Andere Pflanze wählen</button>
          )}
        </section>
      )}

      {species && (
        <div className="form-actions">
          <button type="button" className="button button--primary" disabled={busy || priceInvalid} onClick={save}>
            {editId ? 'Speichern' : 'Auf die Wunschliste'}
          </button>
        </div>
      )}
    </div>
  )
}
