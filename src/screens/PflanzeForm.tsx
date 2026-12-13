import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { Check, Plus, Search, X } from 'lucide-react'
import { DoodleCamera } from '../components/Doodle'
import BackButton from '../components/BackButton'
import PlantImage from '../components/PlantImage'
import { db, type Pot } from '../db/db'
import PotFields from '../components/PotFields'
import { addPlant, addRoom, allRooms, updatePlant } from '../db/repo'
import { completeWish } from '../db/wishlist'
import { getSpecies, searchSpecies } from '../data/species'
import { resizePhoto } from '../lib/image'
import { todayIso } from '../lib/format'
import Latin from '../components/Latin'

const STEPS = ['Art', 'Name & Foto', 'Standort & Topf'] as const
const ROOM_SUGGESTIONS = ['Wohnzimmer', 'Schlafzimmer', 'Küche', 'Bad', 'Flur', 'Arbeitszimmer']

export default function PflanzeForm() {
  const { id: editId } = useParams()
  const [search] = useSearchParams()
  const navigate = useNavigate()
  const isEdit = Boolean(editId)

  const rooms = useLiveQuery(allRooms, [])
  const fileInput = useRef<HTMLInputElement>(null)

  const presetSpecies = search.get('art')
  const [step, setStep] = useState(presetSpecies && getSpecies(presetSpecies) ? 1 : 0)
  const [loaded, setLoaded] = useState(!isEdit)
  const [query, setQuery] = useState('')
  const [speciesId, setSpeciesId] = useState(presetSpecies ?? '')
  const [nickname, setNickname] = useState('')
  const [photo, setPhoto] = useState<Blob>()
  const [acquiredOn, setAcquiredOn] = useState(todayIso())
  const [roomId, setRoomId] = useState('')
  const [newRoom, setNewRoom] = useState('')
  const [pot, setPot] = useState<Pot>({ sizeCm: 14, material: 'plastic', drainage: true })
  const [onWindowsill, setOnWindowsill] = useState(false)
  const [busy, setBusy] = useState(false)

  // Edit mode: load the plant once.
  useEffect(() => {
    if (!editId) return
    db.plants.get(editId).then((p) => {
      if (!p) return navigate('/regal', { replace: true })
      setSpeciesId(p.speciesId)
      setNickname(p.nickname)
      setPhoto(p.photo)
      setAcquiredOn(p.acquiredOn)
      setRoomId(p.roomId)
      setPot(p.pot)
      setOnWindowsill(Boolean(p.onWindowsill))
      setStep(1)
      setLoaded(true)
    })
  }, [editId, navigate])

  const species = getSpecies(speciesId)
  const results = useMemo(() => searchSpecies(query), [query])
  const unusedSuggestions = ROOM_SUGGESTIONS.filter(
    (s) => !rooms?.some((r) => r.name.toLocaleLowerCase('de') === s.toLocaleLowerCase('de')),
  )

  const canNext = [Boolean(species), true, Boolean(roomId) && pot.sizeCm > 0][step]

  async function pickPhoto(file: File | undefined) {
    if (!file) return
    setPhoto(await resizePhoto(file))
  }

  async function createRoom(name: string) {
    if (!name.trim()) return
    const room = await addRoom(name)
    setRoomId(room.id)
    setNewRoom('')
  }

  async function save() {
    if (!species || !roomId || busy) return
    setBusy(true)
    const input = {
      speciesId: species.id,
      nickname: nickname.trim() || species.nameDe,
      photo,
      roomId,
      pot,
      onWindowsill,
      acquiredOn,
    }
    if (editId) {
      await updatePlant(editId, input)
      navigate(`/pflanze/${editId}`, { replace: true })
    } else {
      const id = await addPlant(input)
      // Bought from the wishlist: the wish's note becomes the first diary entry, then the wish goes.
      const wishId = search.get('wunsch')
      if (wishId) await completeWish(wishId, id)
      navigate(`/pflanze/${id}`, { replace: true })
    }
  }

  if (!loaded) return null

  return (
    <div className="form-screen">
      <div className="top-bar"><BackButton fallback="/regal" /></div>
      <header className="screen-header">
        <div>
          <div className="screen-header__kicker">Schritt {step + 1} von 3 · {STEPS[step]}</div>
          <h1 className="screen-header__title">{isEdit ? 'Bearbeiten' : 'Neue Pflanze'}</h1>
        </div>
      </header>

      <ol className="stepper" aria-label="Schritte">
        {STEPS.map((label, i) => (
          <li key={label}>
            <button
              type="button"
              className={`stepper__dot${i === step ? ' stepper__dot--current' : ''}${i < step ? ' stepper__dot--done' : ''}`}
              onClick={() => (isEdit || i < step) && setStep(i)}
              disabled={!isEdit && i > step}
              aria-current={i === step ? 'step' : undefined}
              aria-label={label}
            />
          </li>
        ))}
      </ol>

      {step === 0 && (
        <section className="form-section">
          <label className="search">
            <Search size={18} strokeWidth={1.75} aria-hidden="true" />
            <input
              type="search"
              placeholder="Welche Pflanze ist es?"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Art suchen"
              autoFocus={!isEdit}
            />
          </label>
          <ul className="pick-list" role="listbox" aria-label="Arten">
            {results.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={s.id === speciesId}
                  className={`pick-row${s.id === speciesId ? ' pick-row--on' : ''}`}
                  onClick={() => setSpeciesId(s.id)}
                >
                  <span className="pick-row__text">
                    <span className="plant-name plant-name--sm">{s.nameDe}</span>
                    <span className="latin-name"><Latin name={s.nameLatin} /></span>
                  </span>
                  {s.id === speciesId && <Check size={20} aria-hidden="true" />}
                </button>
              </li>
            ))}
            {results.length === 0 && <li className="muted center">Keine Pflanze gefunden.</li>}
          </ul>
          <p className="muted small">Deine Art fehlt? Das Lexikon wächst; Neuzugänge kommen nur mit Quelle dazu.</p>
        </section>
      )}

      {step === 1 && species && (
        <section className="form-section">
          <div className="photo-picker">
            <PlantImage photo={photo} className="photo-picker__image" iconSize={40} alt="Foto deiner Pflanze" />
            <div className="photo-picker__actions">
              <button type="button" className="button button--outline" onClick={() => fileInput.current?.click()}>
                <DoodleCamera size={16} aria-hidden="true" /> {photo ? 'Anderes Foto' : 'Foto aufnehmen'}
              </button>
              {photo && (
                <button type="button" className="button button--ghost" onClick={() => setPhoto(undefined)}>
                  <X size={16} aria-hidden="true" /> Foto entfernen
                </button>
              )}
              <input
                ref={fileInput}
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => {
                  pickPhoto(e.target.files?.[0])
                  e.target.value = ''
                }}
              />
            </div>
          </div>

          <label className="field">
            <span className="field__label">Spitzname</span>
            <input
              className="input"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder={species.nameDe}
              maxLength={40}
            />
            <span className="field__hint">{species.nameDe} · <span className="latin-name"><Latin name={species.nameLatin} /></span></span>
          </label>

          <label className="field">
            <span className="field__label">Bei dir seit</span>
            <input className="input" type="date" value={acquiredOn} max={todayIso()} onChange={(e) => setAcquiredOn(e.target.value || todayIso())} />
          </label>
        </section>
      )}

      {step === 2 && (
        <section className="form-section">
          <fieldset className="field">
            <legend className="field__label">Raum</legend>
            <div className="chip-row">
              {rooms?.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  className={`chip chip--toggle${r.id === roomId ? ' chip--on' : ''}`}
                  aria-pressed={r.id === roomId}
                  onClick={() => setRoomId(r.id)}
                >
                  {r.name}
                </button>
              ))}
              {unusedSuggestions.map((name) => (
                <button key={name} type="button" className="chip chip--toggle chip--dashed" onClick={() => createRoom(name)}>
                  <Plus size={12} aria-hidden="true" /> {name}
                </button>
              ))}
            </div>
            <form
              className="inline-add"
              onSubmit={(e) => {
                e.preventDefault()
                createRoom(newRoom)
              }}
            >
              <input
                className="input"
                value={newRoom}
                onChange={(e) => setNewRoom(e.target.value)}
                placeholder="Anderer Raum, z. B. Balkonzimmer"
                maxLength={30}
                aria-label="Neuer Raum"
              />
              <button type="submit" className="button button--outline" disabled={!newRoom.trim()}>Anlegen</button>
            </form>
          </fieldset>

          <fieldset className="field">
            <legend className="field__label">Steht auf der Fensterbank?</legend>
            <div className="segmented">
              <button type="button" className={`segmented__item${onWindowsill ? ' segmented__item--on' : ''}`} aria-pressed={onWindowsill} onClick={() => setOnWindowsill(true)}>Ja</button>
              <button type="button" className={`segmented__item${!onWindowsill ? ' segmented__item--on' : ''}`} aria-pressed={!onWindowsill} onClick={() => setOnWindowsill(false)}>Nein</button>
            </div>
            <span className="field__hint">Im Winter wird es dort an den Wurzeln oft deutlich kälter als im Raum.</span>
          </fieldset>

          <PotFields value={pot} onChange={setPot} />
        </section>
      )}

      <div className="form-actions">
        {step < 2 ? (
          <button type="button" className="button button--primary" disabled={!canNext} onClick={() => setStep(step + 1)}>
            Weiter
          </button>
        ) : (
          <button type="button" className="button button--primary" disabled={!canNext || busy} onClick={save}>
            {isEdit ? 'Speichern' : 'Ins Regal stellen'}
          </button>
        )}
        {isEdit && step < 2 && (
          <button type="button" className="button button--outline" disabled={!species || !roomId || busy} onClick={save}>
            Speichern
          </button>
        )}
      </div>
    </div>
  )
}
