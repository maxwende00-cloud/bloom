import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { DoodleNote, DoodlePlus } from '../components/Doodle'
import BackButton from '../components/BackButton'
import DiaryTimeline from '../components/DiaryTimeline'
import EmptyState from '../components/EmptyState'
import { db } from '../db/db'
import { entriesOf } from '../db/diary'
import { autoTypes, milestones } from '../lib/diary'
import { todayIso } from '../lib/dates'

export default function Tagebuch() {
  const { id = '' } = useParams()
  const [hideCare, setHideCare] = useState(false)
  const data = useLiveQuery(async () => ({ plant: await db.plants.get(id), entries: await entriesOf(id) }), [id])

  if (!data) return null
  const { plant, entries } = data
  if (!plant) {
    return (
      <>
        <div className="top-bar"><BackButton fallback="/regal" /></div>
        <p className="muted center">Diese Pflanze gibt es nicht mehr. <Link to="/regal" className="link">Zum Regal</Link></p>
      </>
    )
  }

  const shown = hideCare ? entries.filter((e) => !autoTypes.includes(e.type)) : entries
  const careCount = entries.length - entries.filter((e) => !autoTypes.includes(e.type)).length

  return (
    <>
      <div className="top-bar"><BackButton fallback={`/pflanze/${id}`} /></div>
      <header className="screen-header">
        <div>
          <div className="screen-header__kicker">{plant.nickname}</div>
          <h1 className="screen-header__title">Tagebuch</h1>
        </div>
        <Link to={`/pflanze/${id}/eintrag`} className="fab" aria-label="Neuer Eintrag">
          <DoodlePlus size={22} strokeWidth={2} aria-hidden="true" />
        </Link>
      </header>

      {careCount > 0 && (
        <div className="chip-row">
          <button
            type="button"
            className={`chip chip--toggle${hideCare ? ' chip--on' : ''}`}
            aria-pressed={hideCare}
            onClick={() => setHideCare((v) => !v)}
          >
            Gießen & Düngen ausblenden
          </button>
        </div>
      )}

      {entries.length === 0 ? (
        <EmptyState
          icon={DoodleNote}
          title="Noch keine Einträge"
          text="Halte fest, wie sich deine Pflanze entwickelt: Fotos, neue Blätter, Umtopfen oder Probleme. Gießen und Düngen trägt Blattwerk selbst ein."
          action={<Link to={`/pflanze/${id}/eintrag`} className="button button--primary">Ersten Eintrag schreiben</Link>}
        />
      ) : (
        <section className="card">
          <DiaryTimeline entries={shown} milestones={milestones(plant.acquiredOn, entries, todayIso())} deletable />
        </section>
      )}
    </>
  )
}
