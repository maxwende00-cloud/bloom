import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { BookOpen, X } from 'lucide-react'
import { DoodleCamera } from '../components/Doodle'
import BackButton from '../components/BackButton'
import PlantImage from '../components/PlantImage'
import PotFields from '../components/PotFields'
import { useToast } from '../components/Toast'
import { db, type DiaryType, type Pot } from '../db/db'
import { addEntry, updateEntry } from '../db/diary'
import { getSpecies } from '../data/species'
import { diaryMeta, manualTypes } from '../lib/diary'
import { resizePhoto } from '../lib/image'
import { todayIso } from '../lib/dates'

const placeholder: Partial<Record<DiaryType, string>> = {
  photo: 'Bildunterschrift (optional)',
  note: 'Was ist dir aufgefallen?',
  new_leaf: 'z. B. Das 12. Blatt, mit zwei Schlitzen',
  repotted: 'z. B. Neue Erde, Wurzeln sahen gesund aus',
  problem: 'Was siehst du? z. B. gelbe Blätter unten',
}

export default function Eintrag() {
  const { id = '' } = useParams()
  const [search] = useSearchParams()
  const navigate = useNavigate()
  const toast = useToast()
  const fileInput = useRef<HTMLInputElement>(null)
  const editId = search.get('bearbeiten')
  const data = useLiveQuery(async () => ({ plant: await db.plants.get(id), entry: editId ? await db.diary.get(editId) : undefined }), [id, editId])
  const plant = data?.plant
  const editing = data?.entry

  const initialType = search.get('typ') as DiaryType | null
  const [type, setType] = useState<DiaryType>(initialType && manualTypes.includes(initialType) ? initialType : 'note')
  const [day, setDay] = useState(todayIso())
  const [text, setText] = useState('')
  const [photo, setPhoto] = useState<Blob>()
  const [useAsCover, setUseAsCover] = useState(false)
  const [pot, setPot] = useState<Pot>()
  const [busy, setBusy] = useState(false)

  // Prefill the pot and the cover choice once the plant has loaded.
  useEffect(() => {
    if (!plant) return
    setPot((p) => p ?? plant.pot)
    if (!editId) setUseAsCover((c) => c || !plant.photo)
  }, [plant, editId])

  // Editing: fill the form from the entry once.
  const [prefilled, setPrefilled] = useState(false)
  useEffect(() => {
    if (!editing || prefilled) return
    setType(editing.type)
    setDay(editing.day)
    setText(editing.text ?? '')
    setPhoto(editing.photo)
    setPrefilled(true)
  }, [editing, prefilled])
  const autoType = Boolean(editing && !manualTypes.includes(editing.type))

  if (!data) return null
  if (!plant) {
    return (
      <>
        <div className="top-bar"><BackButton fallback="/regal" /></div>
        <p className="muted center">Diese Pflanze gibt es nicht mehr. <Link to="/regal" className="link">Zum Regal</Link></p>
      </>
    )
  }
  const s = getSpecies(plant.speciesId)

  const valid =
    (type === 'photo' ? Boolean(photo) : true) &&
    ((type === 'note' || type === 'problem') ? Boolean(text.trim() || photo) : true) &&
    (type === 'repotted' ? Boolean(pot && pot.sizeCm > 0) : true)

  async function save() {
    if (!valid || busy || !plant) return
    setBusy(true)
    if (editing) {
      await updateEntry(editing, { day, text, photo, type: autoType ? undefined : type, useAsCover: Boolean(photo) && useAsCover })
      toast('Eintrag geändert')
      navigate(-1)
      return
    }
    await addEntry({
      plantId: plant.id,
      day,
      type,
      text,
      photo,
      useAsCover: Boolean(photo) && useAsCover,
      newPot: type === 'repotted' ? pot : undefined,
    })
    toast(`${diaryMeta[type].label} gespeichert`)
    navigate(`/pflanze/${plant.id}`, { replace: true })
  }

  return (
    <div className="form-screen">
      <div className="top-bar"><BackButton fallback={`/pflanze/${id}`} /></div>
      <header className="screen-header">
        <div>
          <div className="screen-header__kicker">{plant.nickname}</div>
          <h1 className="screen-header__title">{editId ? 'Eintrag ändern' : 'Neuer Eintrag'}</h1>
        </div>
      </header>

      <section className="form-section">
        {autoType ? (
          <p className="hint">{diaryMeta[type].label}: Datum und Notiz lassen sich ändern.{(type === 'watered' || type === 'fertilized') && ' Ein anderes Datum verschiebt auch die nächste Erinnerung.'}</p>
        ) : (
        <fieldset className="field">
          <legend className="field__label">Art des Eintrags</legend>
          <div className="type-grid" role="radiogroup" aria-label="Art des Eintrags">
            {manualTypes.map((t) => {
              const Icon = diaryMeta[t].icon
              return (
                <button
                  key={t}
                  type="button"
                  role="radio"
                  aria-checked={t === type}
                  className={`type-tile type-tile--${t}${t === type ? ' type-tile--on' : ''}`}
                  onClick={() => setType(t)}
                >
                  <span className="type-tile__icon"><Icon size={26} /></span>
                  {diaryMeta[t].label}
                </button>
              )
            })}
          </div>
        </fieldset>
        )}

        <fieldset className="field">
          <legend className="field__label">Foto{type === 'photo' ? '' : ' (optional)'}</legend>
          <div className="photo-picker">
            <PlantImage photo={photo} className="photo-picker__image photo-picker__image--sm" iconSize={28} alt="Foto für den Eintrag" />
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
                onChange={async (e) => {
                  const f = e.target.files?.[0]
                  e.target.value = ''
                  if (f) setPhoto(await resizePhoto(f))
                }}
              />
            </div>
          </div>
          {photo && (
            <label className="check">
              <input type="checkbox" checked={useAsCover} onChange={(e) => setUseAsCover(e.target.checked)} />
              Als Titelbild von {plant.nickname} verwenden
            </label>
          )}
        </fieldset>

        <label className="field">
          <span className="field__label">{type === 'photo' ? 'Bildunterschrift' : 'Text'}{type === 'note' || type === 'problem' ? '' : ' (optional)'}</span>
          <textarea
            className="input textarea"
            rows={3}
            maxLength={500}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={placeholder[type]}
          />
        </label>

        {type === 'problem' && s && s.problems.length > 0 && (
          <div className="card card--inset">
            <div className="card__kicker">Typisch bei {s.nameDe}</div>
            <ul className="problem-list problem-list--sm">
              {s.problems.map((p) => <li key={p}><span>{p}</span></li>)}
            </ul>
            <Link to={`/lexikon/${s.id}`} className="link small"><BookOpen size={12} aria-hidden="true" /> Mehr im Lexikon</Link>
          </div>
        )}

        {type === 'repotted' && pot && !editId && (
          <>
            <p className="hint">Neuer Topf? Bloom passt damit auch den Gießabstand an.</p>
            <PotFields value={pot} onChange={setPot} />
          </>
        )}

        <label className="field">
          <span className="field__label">Datum</span>
          <input className="input" type="date" value={day} max={todayIso()} onChange={(e) => setDay(e.target.value || todayIso())} />
        </label>
      </section>

      <div className="form-actions">
        <button type="button" className="button button--primary" disabled={!valid || busy} onClick={save}>
          Eintrag speichern
        </button>
      </div>
    </div>
  )
}
