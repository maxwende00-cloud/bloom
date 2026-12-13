import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { Check, Plus, Search, X } from 'lucide-react'
import { DoodleCamera, DoodlePot, DoodleSprout } from '../components/Doodle'
import BackButton from '../components/BackButton'
import PlantImage from '../components/PlantImage'
import { db, type CuttingInfo, type Plant, type Pot } from '../db/db'
import { logCuttingStart } from '../db/cutting'
import PotFields from '../components/PotFields'
import { addPlant, addRoom, allRooms, updatePlant } from '../db/repo'
import { completeWish } from '../db/wishlist'
import { getSpecies, searchSpecies } from '../data/species'
import { resizePhoto } from '../lib/image'
import { todayIso } from '../lib/format'
import Latin from '../components/Latin'

const STEPS = ['Art', 'Name & Foto', 'Standort & Topf'] as const
type Origin = 'new' | 'own' | 'other'
type Rooting = 'water' | 'soil' | 'rooted'

const ROOM_SUGGESTIONS = ['Wohnzimmer', 'Schlafzimmer', 'Küche', 'Bad', 'Flur', 'Arbeitszimmer']

export default function PflanzeForm() {
  const { id: editId } = useParams()
  const [search] = useSearchParams()
  const navigate = useNavigate()
  const isEdit = Boolean(editId)

  const rooms = useLiveQuery(allRooms, [])
  const fileInput = useRef<HTMLInputElement>(null)

  const presetSpecies = search.get('art')
  const presetParent = search.get('ableger')
  const plants = useLiveQuery(() => db.plants.orderBy('createdAt').toArray(), [])
  const [step, setStep] = useState(presetSpecies && getSpecies(presetSpecies) ? 1 : 0)
  // Where the plant comes from: bought/given, an Ableger of one of your plants, or one from elsewhere.
  const [origin, setOrigin] = useState<Origin>(presetParent ? 'own' : 'new')
  const [parentId, setParentId] = useState(presetParent ?? '')
  const [from, setFrom] = useState('')
  const [rooting, setRooting] = useState<Rooting>('water')
  const isCutting = !isEdit && origin !== 'new'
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
  const [nearRadiator, setNearRadiator] = useState(false)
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
      setNearRadiator(Boolean(p.nearRadiator))
      setStep(1)
      setLoaded(true)
    })
  }, [editId, navigate])

  // Ableger of your own plant: same species, same room to start with.
  useEffect(() => {
    if (origin !== 'own' || !parentId || !plants) return
    const parent = plants.find((p) => p.id === parentId)
    if (!parent) return
    setSpeciesId(parent.speciesId)
    setRoomId((r) => r || parent.roomId)
  }, [origin, parentId, plants])
  const parent = plants?.find((p) => p.id === parentId)

  const species = getSpecies(speciesId)
  const results = useMemo(() => searchSpecies(query), [query])
  const unusedSuggestions = ROOM_SUGGESTIONS.filter(
    (s) => !rooms?.some((r) => r.name.toLocaleLowerCase('de') === s.toLocaleLowerCase('de')),
  )

  const needsPot = !(isCutting && rooting === 'water')
  const canNext = [Boolean(species) && (origin !== 'own' || Boolean(parent)), true, Boolean(roomId) && (!needsPot || pot.sizeCm > 0)][step]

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
    const cutting: CuttingInfo | undefined = isCutting
      ? { medium: rooting === 'water' ? 'water' : 'soil', takenOn: acquiredOn, rootedOn: rooting === 'rooted' ? acquiredOn : undefined, from: origin === 'other' && from.trim() ? from.trim().slice(0, 40) : undefined }
      : undefined
    const input: Omit<Plant, 'id' | 'createdAt' | 'learnedFactor'> = {
      speciesId: species.id,
      nickname: nickname.trim() || species.nameDe,
      photo,
      roomId,
      // An Ableger in a glass of water has no pot yet; it gets one when it is potted.
      pot: needsPot ? pot : { sizeCm: 9, material: 'glass', drainage: true },
      onWindowsill,
      nearRadiator,
      acquiredOn,
      ...(isCutting ? { origin: 'cutting' as const, cutting, parentId: origin === 'own' ? parentId : undefined } : isEdit ? {} : { origin: 'new' as const }),
    }
    if (editId) {
      await updatePlant(editId, input)
      navigate(`/pflanze/${editId}`, { replace: true })
    } else {
      const id = await addPlant(input)
      if (isCutting && cutting) {
        await logCuttingStart(id, { parentId: input.parentId, parentName: parent?.nickname, nickname: input.nickname, medium: cutting.medium, takenOn: cutting.takenOn, from: cutting.from })
      }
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
          <h1 className="screen-header__title">{isEdit ? 'Bearbeiten' : isCutting ? 'Neuer Ableger' : 'Neue Pflanze'}</h1>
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

      {step === 0 && !isEdit && !presetSpecies && (
        <fieldset className="field">
          <legend className="field__label">Woher kommt sie?</legend>
          <div className="origin-grid" role="radiogroup" aria-label="Herkunft">
            {([
              ['new', 'Neue Pflanze', 'gekauft oder geschenkt', DoodlePot],
              ['own', 'Ableger', 'von einer deiner Pflanzen', DoodleSprout],
              ['other', 'Ableger', 'von woanders', DoodleSprout],
            ] as const).map(([value, title, sub, Icon]) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={origin === value}
                aria-label={`${title} ${sub}`}
                className={`origin-tile${origin === value ? ' origin-tile--on' : ''}`}
                disabled={value === 'own' && !plants?.length}
                onClick={() => { setOrigin(value); if (value !== 'own') setParentId('') }}
              >
                <span className="origin-tile__icon"><Icon size={22} aria-hidden="true" /></span>
                <span className="origin-tile__title">{title}</span>
                <span className="origin-tile__sub">{sub}</span>
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {step === 0 && origin === 'own' && !isEdit && (
        <section className="form-section">
          <ul className="pick-list" role="listbox" aria-label="Mutterpflanze">
            {plants?.map((p) => {
              const ps = getSpecies(p.speciesId)
              return (
                <li key={p.id}>
                  <button type="button" role="option" aria-selected={p.id === parentId} className={`pick-row${p.id === parentId ? ' pick-row--on' : ''}`} onClick={() => setParentId(p.id)}>
                    <PlantImage photo={p.photo} className="pick-row__image" seed={p.id} />
                    <span className="pick-row__text">
                      <span className="plant-name plant-name--sm">{p.nickname}</span>
                      <span className="latin-name">{ps ? <Latin name={ps.nameLatin} /> : ''}</span>
                    </span>
                    {p.id === parentId && <Check size={20} aria-hidden="true" />}
                  </button>
                </li>
              )
            })}
          </ul>
          <p className="muted small">Von welcher deiner Pflanzen stammt der Ableger? Die Art wird übernommen.</p>
        </section>
      )}

      {step === 0 && (isEdit || origin !== 'own') && (
        <section className="form-section">
          {origin === 'other' && !isEdit && (
            <label className="field">
              <span className="field__label">Von wem? <span className="muted">(optional)</span></span>
              <input className="input" value={from} maxLength={40} placeholder="z. B. Oma, Pflanzentausch" onChange={(e) => setFrom(e.target.value)} />
            </label>
          )}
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
            <span className="field__label">{isCutting ? 'Abgenommen am' : 'Bei dir seit'}</span>
            <input className="input" type="date" value={acquiredOn} max={todayIso()} onChange={(e) => setAcquiredOn(e.target.value || todayIso())} />
          </label>

          {isCutting && (
            <fieldset className="field">
              <legend className="field__label">Wie bewurzelt er sich?</legend>
              <div className="segmented">
                {([['water', 'Wasserglas'], ['soil', 'In Erde'], ['rooted', 'Hat Wurzeln']] as const).map(([v, label]) => (
                  <button key={v} type="button" className={`segmented__item${rooting === v ? ' segmented__item--on' : ''}`} aria-pressed={rooting === v} onClick={() => setRooting(v)}>{label}</button>
                ))}
              </div>
              <span className="field__hint">
                {rooting === 'rooted'
                  ? 'Schon eingetopft: Bloom erinnert ab jetzt ans Gießen wie bei jeder Pflanze.'
                  : 'Solange er Wurzeln bildet, gibt es keine Gieß- und Düngeerinnerungen. Die Anleitung findest du auf seiner Seite.'}
              </span>
            </fieldset>
          )}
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

          <fieldset className="field">
            <legend className="field__label">Steht sie nah an der Heizung?</legend>
            <div className="segmented">
              <button type="button" className={`segmented__item${nearRadiator ? ' segmented__item--on' : ''}`} aria-pressed={nearRadiator} onClick={() => setNearRadiator(true)}>Ja</button>
              <button type="button" className={`segmented__item${!nearRadiator ? ' segmented__item--on' : ''}`} aria-pressed={!nearRadiator} onClick={() => setNearRadiator(false)}>Nein</button>
            </div>
            <span className="field__hint">Heizungsluft ist trocken; die Erde trocknet dort schneller aus.</span>
          </fieldset>

          {needsPot ? <PotFields value={pot} onChange={setPot} /> : <p className="muted small">Den Topf trägst du ein, sobald der Ableger Wurzeln hat und eingetopft wird.</p>}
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
