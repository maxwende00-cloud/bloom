import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { DoodlePlus, DoodlePot } from '../components/Doodle'
import ScreenHeader from '../components/ScreenHeader'
import EmptyState from '../components/EmptyState'
import PlantImage from '../components/PlantImage'
import { db, isRooting, type Plant, type Room } from '../db/db'
import { rootingText } from '../db/cutting'
import { allRooms } from '../db/repo'
import { getSpecies } from '../data/species'
import WaterBar from '../components/WaterBar'
import { statusOf } from '../db/watering'
import { useToday } from '../lib/useToday'
import Latin from '../components/Latin'

function PlantCard({ plant, roomName }: { plant: Plant; roomName?: string }) {
  const s = getSpecies(plant.speciesId)
  const today = useToday()
  const status = statusOf(plant, today)
  return (
    <Link to={`/pflanze/${plant.id}`} className="plant-card">
      <PlantImage photo={plant.photo} className="plant-card__image" seed={plant.id} />
      <div>
        <div className="plant-name plant-name--sm">{plant.nickname}{plant.isExample && <span className="tag tag--example">Beispiel</span>}</div>
        <div className="latin-name latin-name--sm">{s ? <Latin name={s.nameLatin} /> : 'Unbekannte Art'}</div>
        {roomName && <div className="plant-card__room">{roomName}</div>}
      </div>
      {status && <WaterBar status={status} today={today} />}
      {isRooting(plant) && (
        <div className="plant-card__rooting">Ableger · {plant.cutting!.medium === 'water' ? 'im Wasserglas' : 'in Erde'} {rootingText(plant.cutting!.takenOn, today)}</div>
      )}
    </Link>
  )
}

export default function Regal() {
  const data = useLiveQuery(async () => {
    const [rooms, plants] = await Promise.all([allRooms(), db.plants.orderBy('createdAt').toArray()])
    return { rooms, plants }
  }, [])
  const [filter, setFilter] = useState<string>('alle')

  const addButton = (
    <Link to="/regal/neu" className="fab" aria-label="Pflanze hinzufügen">
      <DoodlePlus size={22} strokeWidth={2} aria-hidden="true" />
    </Link>
  )

  if (!data) return <ScreenHeader kicker="Deine Pflanzen" title="Regal" />

  const { rooms, plants } = data
  if (plants.length === 0) {
    return (
      <>
        <ScreenHeader kicker="Deine Pflanzen" title="Regal" aside={addButton} />
        <EmptyState
          icon={DoodlePot}
          title="Dein Regal ist noch leer"
          text="Füge deine erste Pflanze hinzu: Art aus dem Lexikon wählen, Spitzname geben, Raum festlegen."
          action={
            <div className="empty-state__actions">
              <Link to="/regal/neu" className="button button--primary">Erste Pflanze hinzufügen</Link>
              <Link to="/lexikon" className="button button--ghost">Lexikon ansehen</Link>
            </div>
          }
        />
      </>
    )
  }

  // Only rooms that hold plants; plants whose room is gone land in "Ohne Raum".
  const groups: { room: Pick<Room, 'id' | 'name'>; plants: Plant[] }[] = rooms
    .map((room) => ({ room, plants: plants.filter((p) => p.roomId === room.id) }))
    .filter((g) => g.plants.length > 0)
  const orphans = plants.filter((p) => !rooms.some((r) => r.id === p.roomId))
  if (orphans.length) groups.push({ room: { id: '_none', name: 'Ohne Raum' }, plants: orphans })

  const active = groups.some((g) => g.room.id === filter) ? filter : 'alle'
  const shown = active === 'alle' ? groups : groups.filter((g) => g.room.id === active)

  return (
    <>
      <ScreenHeader
        kicker={`${plants.length} ${plants.length === 1 ? 'Pflanze' : 'Pflanzen'}`}
        title="Regal"
        aside={addButton}
      />

      {groups.length > 1 && (
        <div className="room-tabs" role="tablist" aria-label="Räume">
          <button type="button" role="tab" aria-selected={active === 'alle'} className={`room-tab${active === 'alle' ? ' room-tab--on' : ''}`} onClick={() => setFilter('alle')}>
            Alle · {plants.length}
          </button>
          {groups.map((g) => (
            <button
              key={g.room.id}
              type="button"
              role="tab"
              aria-selected={active === g.room.id}
              className={`room-tab${active === g.room.id ? ' room-tab--on' : ''}`}
              onClick={() => setFilter(g.room.id)}
            >
              {g.room.name} · {g.plants.length}
            </button>
          ))}
        </div>
      )}

      {/* One continuous grid, filled left to right, then the next row. Plants stay sorted by room;
          with more than one room each card names its room (the tabs above filter by room). */}
      <div className="plant-grid">
        {shown.flatMap((g) => g.plants.map((p) => (
          <PlantCard key={p.id} plant={p} roomName={groups.length > 1 && active === 'alle' ? g.room.name : undefined} />
        )))}
      </div>
    </>
  )
}
