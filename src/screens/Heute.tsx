import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { DoodleCan, DoodleSnow, DoodleSun } from '../components/Doodle'
import ScreenHeader from '../components/ScreenHeader'
import EmptyState from '../components/EmptyState'
import PlantImage from '../components/PlantImage'
import WaterActions from '../components/WaterActions'
import FertActions from '../components/FertActions'
import { useToast } from '../components/Toast'
import { db, type Plant, type Room } from '../db/db'
import { markWatered, statusOf, undo } from '../db/watering'
import { fertStatusOf } from '../db/fertilizing'
import type { FertStatus } from '../lib/fertilizing'
import { getSpecies, type Species } from '../data/species'
import { dueReason } from '../lib/explain'
import { formatToday, formatTodayShort, relativeDay } from '../lib/dates'
import { useToday } from '../lib/useToday'
import { getName } from '../lib/settings'
import TripBanner from '../components/TripBanner'
import { heatingNotes } from '../lib/heating'
import { Heater } from 'lucide-react'
import { isRooting } from '../db/db'
import { rootingText } from '../db/cutting'
import { seasonPhase, type SeasonPhase, type WaterStatus } from '../lib/watering'
import { num } from '../lib/format'
import Latin from '../components/Latin'

interface Item {
  plant: Plant
  species: Species
  status: WaterStatus
  fert?: FertStatus
  room?: Room
}

const fertDue = (i: Item) => i.fert?.state === 'active' && i.fert.isDue

const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length

function seasonText(phase: SeasonPhase, items: Item[]): string {
  const summer = items.length ? num(avg(items.map((i) => i.species.startIntervalDays.summer)), 0) : ''
  const winter = items.length ? num(avg(items.map((i) => i.species.startIntervalDays.winter)), 0) : ''
  switch (phase) {
    case 'winter': return `Im Winter wächst alles langsamer. Deine Pflanzen brauchen im Schnitt alle ${winter} statt alle ${summer} Tage Wasser. Gedüngt wird erst wieder ab April.`
    case 'summer': return `Im Sommer wachsen Pflanzen und trinken mehr. Deine Pflanzen brauchen im Schnitt alle ${summer} statt alle ${winter} Tage Wasser.`
    case 'to-summer': return `Übergang zum Sommer: Bis 21. April werden die Gießabstände schrittweise kürzer.`
    case 'to-winter': return `Übergang zum Winter: Bis 21. Oktober werden die Gießabstände schrittweise länger. Düngepause bis April.`
  }
}

function DueCard({ item, today }: { item: Item; today: string }) {
  const { plant, species, status, room } = item
  return (
    <div className="due-card">
      <Link to={`/pflanze/${plant.id}`} className="due-card__main">
        <PlantImage photo={plant.photo} className="due-card__image" />
        <div className="due-card__text">
          <div className="plant-name">{plant.nickname}</div>
          <div className="latin-name"><Latin name={species.nameLatin} />{room && <span className="latin-up"> · {room.name}</span>}</div>
          <div className={`due-card__reason${status.daysUntil < 0 ? ' due-card__reason--late' : ''}`}>{dueReason(status, species, plant.lastWateredOn ?? today)}</div>
        </div>
      </Link>
      <div className="due-card__actions">
        <WaterActions plant={plant} species={species} status={status} />
      </div>
    </div>
  )
}

function WaterRoomButton({ items, roomName }: { items: Item[]; roomName: string }) {
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  return (
    <button
      type="button"
      className="button button--ghost button--xs"
      disabled={busy}
      onClick={async () => {
        setBusy(true)
        const token = await markWatered(items.map((i) => i.plant.id))
        toast(`${items.length} Pflanzen im ${roomName} gegossen`, () => undo(token))
        setBusy(false)
      }}
    >
      Alle {items.length} gegossen
    </button>
  )
}

export default function Heute() {
  const today = useToday()
  const greetName = getName()
  const data = useLiveQuery(async () => {
    const [plants, rooms, todays] = await Promise.all([
      db.plants.toArray(),
      db.rooms.orderBy('createdAt').toArray(),
      db.diary.where('day').equals(today).toArray(),
    ])
    return { plants, rooms, todays }
  }, [today])

  const phase = seasonPhase(today)
  const winterish = phase === 'winter' || phase === 'to-winter'
  const header = (
    <>
    <ScreenHeader
      kicker={greetName ? `Hallo ${greetName}! · ${formatTodayShort(today)}` : formatToday(today)}
      title="Heute"
      aside={
        <span className={`season-chip ${winterish ? 'season-chip--winter' : 'season-chip--summer'}`}>
          {phase === 'winter' ? <DoodleSnow size={14} aria-hidden="true" /> : phase === 'summer' ? <DoodleSun size={14} aria-hidden="true" /> : <DoodleSun size={14} aria-hidden="true" />}
          {phase === 'winter' ? 'Wintermodus' : phase === 'summer' ? 'Sommermodus' : 'Übergang'}
        </span>
      }
    />
    <TripBanner today={today} />
    </>
  )
  if (!data) return header

  const roomById = new Map(data.rooms.map((r) => [r.id, r]))
  const items: Item[] = data.plants.flatMap((plant) => {
    const species = getSpecies(plant.speciesId)
    const status = statusOf(plant, today)
    return species && status
      ? [{ plant, species, status, fert: fertStatusOf(plant, today), room: roomById.get(plant.roomId) }]
      : []
  })

  // Ableger still rooting: no reminders, just a gentle look at how long they have been at it.
  const rooting = data.plants.filter((p) => isRooting(p))
  const cuttingsSection = rooting.length > 0 && (
    <>
      <h2 className="section-label">Ableger</h2>
      <div className="upcoming">
        {rooting.map((p) => {
          return (
            <Link key={p.id} to={`/pflanze/${p.id}`} className="upcoming__item">
              <div className="plant-name plant-name--sm">{p.nickname}</div>
              <div className="upcoming__when">{p.cutting!.medium === 'water' ? 'Wasserglas' : 'In Erde'} · {rootingText(p.cutting!.takenOn, today)}</div>
            </Link>
          )
        })}
      </div>
    </>
  )

  if (items.length === 0) {
    return (
      <>
        {header}
        {cuttingsSection}
        <EmptyState
          icon={DoodleCan}
          title="Noch nichts zu gießen"
          text="Sobald du Pflanzen in dein Regal stellst, siehst du hier, wer heute Durst hat und warum."
          action={<Link to="/regal/neu" className="button button--primary">Erste Pflanze hinzufügen</Link>}
        />
      </>
    )
  }

  const due = items.filter((i) => i.status.isDue).sort((a, b) => a.status.daysUntil - b.status.daysUntil)
  const upcoming = items
    .filter((i) => !i.status.isDue && i.status.daysUntil <= 7)
    .sort((a, b) => a.status.daysUntil - b.status.daysUntil)
  const toFeed = items.filter(fertDue)
  // Progress counts tasks (a watering and a feeding are two), done = handled today and no longer due.
  const doneWater = new Set(data.todays.filter((e) => e.type === 'watered' || e.type === 'still_moist').map((e) => e.plantId))
  const doneFeed = new Set(data.todays.filter((e) => e.type === 'fertilized').map((e) => e.plantId))
  const done =
    [...doneWater].filter((id) => !due.some((d) => d.plant.id === id)).length +
    [...doneFeed].filter((id) => !toFeed.some((d) => d.plant.id === id)).length
  const total = due.length + toFeed.length + done
  const plantsWaiting = new Set([...due, ...toFeed].map((i) => i.plant.id)).size

  // Group due plants by room, in the user's room order.
  const groups = new Map<string, Item[]>()
  for (const i of due) {
    const key = i.room?.id ?? '_none'
    groups.set(key, [...(groups.get(key) ?? []), i])
  }
  const orderedGroups = [...groups.entries()].sort(
    ([a], [b]) => (roomById.get(a)?.createdAt ?? Infinity) - (roomById.get(b)?.createdAt ?? Infinity),
  )

  // Heating season: windowsill and radiator plants, with what their source says.
  const heating = items.flatMap(({ plant, species }) => heatingNotes(plant, species, today).map((note) => ({ plant, note })))

  const title =
    plantsWaiting > 0
      ? `${plantsWaiting} ${plantsWaiting === 1 ? 'Pflanze braucht' : 'Pflanzen brauchen'} dich!`
      : done > 0 ? 'Alles erledigt für heute' : 'Heute hat niemand Durst'

  return (
    <>
      {header}

      <section className="summary-card">
        <div className="summary-card__top">
          <div className="summary-card__title">{title}</div>
          {total > 0 && <div className="summary-card__count">{done} von {total} erledigt</div>}
        </div>
        {total > 0 && (
          <div className="summary-card__bar" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} aria-label="Heute erledigt">
            <div style={{ width: `${(done / total) * 100}%` }} />
          </div>
        )}
        <p className="summary-card__text">{seasonText(phase, items)}</p>
      </section>

      {heating.length > 0 && (
        <section className="heating-card" aria-label="Heizungszeit">
          <div className="heating-card__title"><Heater size={16} aria-hidden="true" /> Heizungszeit</div>
          <ul>
            {heating.map(({ plant, note }) => (
              <li key={plant.id + note.kind}>
                <Link to={`/pflanze/${plant.id}`} className="link">{plant.nickname}</Link>: {note.short}
              </li>
            ))}
          </ul>
        </section>
      )}

      {due.length > 0 && (
        <>
          <h2 className="section-label">Fällig</h2>
          {orderedGroups.map(([roomId, list]) => {
            const waterable = list.filter((i) => i.status.action === 'water')
            const roomName = roomById.get(roomId)?.name ?? 'Ohne Raum'
            return (
              <section key={roomId} className="due-group" aria-label={roomName}>
                {(orderedGroups.length > 1 || waterable.length > 1) && (
                  <div className="due-group__head">
                    <span>{roomName}</span>
                    {waterable.length > 1 && <WaterRoomButton items={waterable} roomName={roomName} />}
                  </div>
                )}
                {list.map((i) => <DueCard key={i.plant.id} item={i} today={today} />)}
              </section>
            )
          })}
        </>
      )}

      {toFeed.length > 0 && (
        <>
          <h2 className="section-label">Düngen</h2>
          {toFeed.map(({ plant, species, room }) => (
            <div key={plant.id} className="due-card">
              <Link to={`/pflanze/${plant.id}`} className="due-card__main">
                <PlantImage photo={plant.photo} className="due-card__image" />
                <div className="due-card__text">
                  <div className="plant-name">{plant.nickname}</div>
                  <div className="latin-name"><Latin name={species.nameLatin} />{room && <span className="latin-up"> · {room.name}</span>}</div>
                  <div className="due-card__reason due-card__reason--sun">{species.fertPlan && 'source' in species.fertPlan ? species.fertPlan.source : ''}</div>
                </div>
              </Link>
              <div className="due-card__actions">
                <FertActions plant={plant} />
              </div>
            </div>
          ))}
        </>
      )}

      {cuttingsSection}

      {upcoming.length > 0 && (
        <>
          <h2 className="section-label">Demnächst</h2>
          <div className="upcoming">
            {upcoming.map(({ plant, species, status }) => (
              <Link key={plant.id} to={`/pflanze/${plant.id}`} className="upcoming__item">
                <div className="plant-name plant-name--sm">{plant.nickname}</div>
                <div className="upcoming__when">{species.nameDe} · {relativeDay(status.dueOn, today)}</div>
              </Link>
            ))}
          </div>
        </>
      )}
    </>
  )
}
