import { useCallback, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { Heater, Pencil, PawPrint, Snowflake, Trash2, TriangleAlert, ChevronRight } from 'lucide-react'
import { DoodleBook, DoodleCamera, DoodleDrop, DoodlePlus } from '../components/Doodle'
import BuddyAvatar from '../components/BuddyAvatar'
import HangingPlant from '../components/HangingPlant'
import PhotoViewer from '../components/PhotoViewer'
import BackButton from '../components/BackButton'
import WaterActions from '../components/WaterActions'
import FertCard from '../components/FertCard'
import DiaryTimeline from '../components/DiaryTimeline'
import { useToast } from '../components/Toast'
import { db, isRooting, potMaterialLabel } from '../db/db'
import { CuttingCard, PropagationInfo } from '../components/Propagation'
import { entriesOf } from '../db/diary'
import { milestones } from '../lib/diary'
import { deletePlant } from '../db/repo'
import { markWatered, statusOf, undo } from '../db/watering'
import { getSpecies } from '../data/species'
import { sinceText } from '../lib/format'
import { dueHeading } from '../lib/dates'
import { useToday } from '../lib/useToday'
import { heatingNotes } from '../lib/heating'
import { intervalFormula, seasonOutlook } from '../lib/explain'
import { usePhotoUrl } from '../lib/usePhotoUrl'
import Latin from '../components/Latin'


export default function Pflanze() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [viewing, setViewing] = useState(false)
  const closeViewer = useCallback(() => setViewing(false), [])
  const today = useToday()

  const data = useLiveQuery(async () => {
    const plant = await db.plants.get(id)
    const room = plant ? await db.rooms.get(plant.roomId) : undefined
    const entries = await entriesOf(id)
    // Family: the plant this Ableger came from, and Ableger taken from this plant.
    const parent = plant?.parentId ? await db.plants.get(plant.parentId) : undefined
    const children = await db.plants.filter((p) => p.parentId === id).toArray()
    return { plant, room, entries, parent, children }
  }, [id])
  const photoUrl = usePhotoUrl(data?.plant?.photo)

  if (!data) return null
  const { plant, room, entries, parent, children } = data
  if (!plant) {
    return (
      <>
        <div className="top-bar"><BackButton fallback="/regal" /></div>
        <p className="muted center">Diese Pflanze gibt es nicht mehr. <Link to="/regal" className="link">Zum Regal</Link></p>
      </>
    )
  }
  const s = getSpecies(plant.speciesId)
  const marks = milestones(plant.acquiredOn, entries, today)
  const status = statusOf(plant, today)

  async function remove() {
    await deletePlant(id)
    navigate('/regal', { replace: true })
  }

  async function wateredEarly() {
    if (!plant) return
    const token = await markWatered([plant.id], { early: true })
    toast(`${plant.nickname} gegossen, Abstand wird kürzer`, () => undo(token))
  }

  let nextTitle = ''
  if (status) {
    if (status.reason === 'unknown') nextTitle = 'Fingerprobe machen'
    else if (status.daysUntil < 0) nextTitle = `Seit ${status.daysUntil === -1 ? 'gestern' : `${-status.daysUntil} Tagen`} fällig`
    else if (status.daysUntil === 0) nextTitle = status.action === 'check' ? 'Heute prüfen' : 'Heute'
    else nextTitle = dueHeading(status.dueOn, today)
  }

  return (
    <article className="species-detail">
      <div className={`hero${photoUrl ? ' hero--photo' : ''}`}>
        {photoUrl && (
          <button type="button" className="hero__photo-button" aria-label={`Foto von ${plant.nickname} ganz ansehen`} onClick={() => setViewing(true)}>
            <img src={photoUrl} alt={`Foto von ${plant.nickname}`} />
          </button>
        )}
        <div className="hero__back"><BackButton fallback="/regal" /></div>
        <Link to={`/pflanze/${plant.id}/bearbeiten`} className="icon-button hero__edit" aria-label="Bearbeiten">
          <Pencil size={20} strokeWidth={1.75} aria-hidden="true" />
        </Link>
        {!photoUrl && <HangingPlant seed={plant.id} />}
      </div>
      {viewing && photoUrl && <PhotoViewer src={photoUrl} alt={`Foto von ${plant.nickname}`} onClose={closeViewer} />}

      <header>
        <h1 className="species-detail__name">{plant.nickname}</h1>
        <div className="latin-name latin-name--lg">
          {s && <><Latin name={s.nameLatin} />{' · '}</>}{sinceText(plant.acquiredOn)}
        </div>
      </header>

      {plant.isExample && (
        <p className="example-note">
          <strong>Beispielpflanze.</strong> Probier hier alles aus: gießen, düngen, Tagebuch, bearbeiten. Wenn du sie nicht mehr brauchst, lösch sie ganz unten; sie kommt nicht wieder.
        </p>
      )}

      {s && (
        <section className="about-card" aria-label={`Über ${s.nameDe}`}>
          <h2 className="about-card__title">Über {plant.nickname === s.nameDe ? 'diese Pflanze' : `${s.nameDe}`}</h2>
          <p className="about-text">{s.about}</p>
        </section>
      )}

      <div className="chip-row">
        <span className="chip">{room?.name ?? 'Ohne Raum'}</span>
        {isRooting(plant) ? (
          <span className="chip chip--sprout">Ableger</span>
        ) : (
          <span className="chip">Topf {plant.pot.sizeCm} cm {potMaterialLabel[plant.pot.material]}</span>
        )}
        {plant.onWindowsill && <span className="chip">Fensterbank</span>}
        {plant.nearRadiator && <span className="chip">An der Heizung</span>}
        {!plant.pot.drainage && !isRooting(plant) && (
          <span className="chip chip--warn"><TriangleAlert size={14} aria-hidden="true" /> Kein Abzugsloch</span>
        )}
        {s?.toxicToPets && (
          <span className="chip chip--warn"><PawPrint size={14} aria-hidden="true" /> Giftig für Haustiere</span>
        )}
        {s && s.toxicToPets === null && (
          <span className="chip chip--unknown"><PawPrint size={14} aria-hidden="true" /> Giftigkeit unbekannt</span>
        )}
      </div>

      {s && heatingNotes(plant, s, today).map((n) => (
        <p key={n.kind} className="hint hint--warn">
          {n.kind === 'sill' ? <Snowflake size={14} aria-hidden="true" /> : <Heater size={14} aria-hidden="true" />}
          <span>{n.text}</span>
        </p>
      ))}

      {(parent || plant.cutting?.from || children.length > 0) && !isRooting(plant) && (
        <p className="family-line small">
          {parent && <>Ableger von <Link to={`/pflanze/${parent.id}`} className="link">{parent.nickname}</Link>. </>}
          {!parent && plant.cutting?.from && <>Ableger von {plant.cutting.from}. </>}
          {children.length > 0 && (
            <>
              {children.length === 1 ? 'Ableger: ' : `${children.length} Ableger: `}
              {children.map((c, i) => <span key={c.id}>{i > 0 && ', '}<Link to={`/pflanze/${c.id}`} className="link">{c.nickname}</Link></span>)}
            </>
          )}
        </p>
      )}

      {s && isRooting(plant) && <CuttingCard plant={plant} s={s} parent={parent} today={today} />}

      {s && status && (
        <section className="card">
          <div className="next-water">
            <div>
              <div className="next-water__label">Nächstes Gießen</div>
              <div className="next-water__title">{nextTitle}</div>
            </div>
            {status.isDue && status.action === 'water' && <WaterActions plant={plant} species={s} status={status} />}
          </div>

          {status.isDue && status.action === 'check' && <WaterActions plant={plant} species={s} status={status} layout="wide" />}

          <div className="dryness">
            <DoodleDrop size={22} strokeWidth={1.75} aria-hidden="true" />
            <div>
              <div className="dryness__title">{s.drynessShort}</div>
              <div className="dryness__rule">{s.waterRule}</div>
            </div>
          </div>

          <div className="why">
            {status.reason === 'unknown' ? (
              <>Noch kein Gießen erfasst. Mach die Fingerprobe und tippe dann auf „Trocken, gegossen“ oder „Noch feucht“. Danach rechnet Bloom mit etwa {status.interval.days} Tagen.</>
            ) : (
              <>
                <strong>Warum alle {status.interval.days} Tage?</strong> {intervalFormula(status, plant.lastWateredOn ?? today)}.{' '}
                {status.reason === 'snoozed' && 'Beim letzten Prüfen war die Erde noch feucht, darum fragt Bloom bald nochmal. '}
                {seasonOutlook(s, today)}
              </>
            )}
          </div>

          {!status.isDue && status.reason !== 'unknown' && (
            <button type="button" className="button button--outline" onClick={wateredEarly}>
              Erde schon trocken, jetzt gegossen
            </button>
          )}
          <Link to={`/lexikon/${s.id}`} className="button button--ghost">
            <DoodleBook size={16} aria-hidden="true" /> Pflege im Lexikon: {s.nameDe}
          </Link>
        </section>
      )}

      {s && !isRooting(plant) && <FertCard plant={plant} species={s} today={today} />}

      {!isRooting(plant) && (
        <Link to={`/check?pflanze=${plant.id}`} className="check-cta">
        <BuddyAvatar size={52} />
        <span className="check-cta__text">
          <span className="check-cta__title">Was fehlt {plant.nickname}?</span>
          <span className="check-cta__sub">Gelbe Blätter, braune Spitzen, Schädlinge? Frag den kleinen Sprössling.</span>
        </span>
        <ChevronRight size={20} strokeWidth={1.75} aria-hidden="true" />
        </Link>
      )}

      {s && !isRooting(plant) && <PropagationInfo s={s} plantId={plant.id} />}

      <div className="diary-actions">
        <Link to={`/pflanze/${plant.id}/eintrag?typ=photo`} className="button button--outline">
          <DoodleCamera size={16} aria-hidden="true" /> Foto
        </Link>
        <Link to={`/pflanze/${plant.id}/eintrag`} className="button button--outline">
          <DoodlePlus size={16} aria-hidden="true" /> Tagebuch
        </Link>
      </div>

      <section>
        <div className="section-head">
          <h2 className="section-label">Tagebuch</h2>
          {entries.length > 0 && (
            <Link to={`/pflanze/${plant.id}/tagebuch`} className="link small">{entries.length === 1 ? 'Ganzes Tagebuch' : `Alle ${entries.length} Einträge`}</Link>
          )}
        </div>
        {entries.length + marks.length > 0 ? (
          <DiaryTimeline entries={entries} milestones={marks} limit={4} />
        ) : (
          <p className="muted small">Noch keine Einträge. Gießen und Düngen trägt Bloom automatisch ein; Fotos und Notizen kannst du selbst festhalten.</p>
        )}
      </section>

      <div className="danger-zone">
        {confirmDelete ? (
          <>
            <span>{plant.nickname} wirklich löschen? Das lässt sich nicht rückgängig machen.</span>
            <div className="danger-zone__buttons">
              <button type="button" className="button button--ghost" onClick={() => setConfirmDelete(false)}>Abbrechen</button>
              <button type="button" className="button button--danger" onClick={remove}>Löschen</button>
            </div>
          </>
        ) : (
          <button type="button" className="button button--ghost" onClick={() => setConfirmDelete(true)}>
            <Trash2 size={16} aria-hidden="true" /> Pflanze löschen
          </button>
        )}
      </div>
    </article>
  )
}
