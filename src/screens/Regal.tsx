import { useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  DndContext, KeyboardSensor, MouseSensor, TouchSensor, closestCenter, useSensor, useSensors, type DragEndEvent,
} from '@dnd-kit/core'
import { SortableContext, arrayMove, rectSortingStrategy, sortableKeyboardCoordinates, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { DoodlePlus, DoodlePot } from '../components/Doodle'
import ScreenHeader from '../components/ScreenHeader'
import EmptyState from '../components/EmptyState'
import PlantImage from '../components/PlantImage'
import { db, isRooting, type Plant, type Room } from '../db/db'
import { rootingText } from '../db/cutting'
import { allRooms, regalOrder, saveRegalOrder } from '../db/repo'
import { getSpecies } from '../data/species'
import WaterBar from '../components/WaterBar'
import { statusOf } from '../db/watering'
import { useToday } from '../lib/useToday'
import Latin from '../components/Latin'

function PlantCard({ plant, roomName, justDragged }: { plant: Plant; roomName?: string; justDragged: React.RefObject<boolean> }) {
  const s = getSpecies(plant.speciesId)
  const today = useToday()
  const status = statusOf(plant, today)
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: plant.id })
  const style: CSSProperties = { transform: CSS.Transform.toString(transform), transition }
  return (
    <Link
      ref={setNodeRef}
      style={style}
      to={`/pflanze/${plant.id}`}
      className={`plant-card${isDragging ? ' plant-card--dragging' : ''}`}
      // A drag ends with a click on the card: do not open the plant then.
      onClick={(e) => { if (justDragged.current) e.preventDefault() }}
      {...attributes}
      {...listeners}
      aria-roledescription="verschiebbare Pflanze"
    >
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
    const [rooms, plants] = await Promise.all([allRooms(), db.plants.toArray()])
    return { rooms, plants: plants.sort((a, b) => regalOrder(a) - regalOrder(b)) }
  }, [])
  const [filter, setFilter] = useState<string>('alle')
  // Order shown while a drop is being saved, so the card does not jump back for a moment.
  const [pending, setPending] = useState<string[] | null>(null)
  const justDragged = useRef(false)

  // Touch: hold still for a moment, then drag (a quick swipe still scrolls). Mouse: hold or drag a little.
  const sensors = useSensors(
    useSensor(TouchSensor, { activationConstraint: { delay: 350, tolerance: 8 } }),
    useSensor(MouseSensor, { activationConstraint: { delay: 250, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const addButton = (
    <Link to="/regal/neu" className="fab" aria-label="Pflanze hinzufügen">
      <DoodlePlus size={22} strokeWidth={2} aria-hidden="true" />
    </Link>
  )

  if (!data) return <ScreenHeader kicker="Deine Pflanzen" title="Regal" />

  const { rooms } = data
  const plants = pending
    ? pending.map((id) => data.plants.find((p) => p.id === id)).filter((p): p is Plant => Boolean(p))
    : data.plants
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

  // Rooms that hold plants (for the tabs); plants whose room is gone count as "Ohne Raum".
  const roomOf = (p: Plant): Pick<Room, 'id' | 'name'> => rooms.find((r) => r.id === p.roomId) ?? { id: '_none', name: 'Ohne Raum' }
  const tabs: { room: Pick<Room, 'id' | 'name'>; count: number }[] = []
  for (const r of [...rooms, { id: '_none', name: 'Ohne Raum' }]) {
    const count = plants.filter((p) => roomOf(p).id === r.id).length
    if (count) tabs.push({ room: r, count })
  }
  const active = tabs.some((t) => t.room.id === filter) ? filter : 'alle'
  const shown = active === 'alle' ? plants : plants.filter((p) => roomOf(p).id === active)

  async function onDragEnd({ active: a, over }: DragEndEvent) {
    justDragged.current = true
    window.setTimeout(() => { justDragged.current = false }, 0)
    if (!over || a.id === over.id) return
    // Reorder the visible cards, then put them back into the slots they held in the full order,
    // so filtering by room and sorting inside it keeps the other rooms' order.
    const visibleIds = shown.map((p) => p.id)
    const moved = arrayMove(visibleIds, visibleIds.indexOf(String(a.id)), visibleIds.indexOf(String(over.id)))
    const visibleSet = new Set(visibleIds)
    let k = 0
    const all = plants.map((p) => (visibleSet.has(p.id) ? moved[k++] : p.id))
    setPending(all)
    navigator.vibrate?.(10)
    await saveRegalOrder(all)
    setPending(null)
  }

  return (
    <>
      <ScreenHeader
        kicker={`${plants.length} ${plants.length === 1 ? 'Pflanze' : 'Pflanzen'}`}
        title="Regal"
        aside={addButton}
      />

      {tabs.length > 1 && (
        <div className="room-tabs" role="tablist" aria-label="Räume">
          <button type="button" role="tab" aria-selected={active === 'alle'} className={`room-tab${active === 'alle' ? ' room-tab--on' : ''}`} onClick={() => setFilter('alle')}>
            Alle · {plants.length}
          </button>
          {tabs.map((t) => (
            <button
              key={t.room.id}
              type="button"
              role="tab"
              aria-selected={active === t.room.id}
              className={`room-tab${active === t.room.id ? ' room-tab--on' : ''}`}
              onClick={() => setFilter(t.room.id)}
            >
              {t.room.name} · {t.count}
            </button>
          ))}
        </div>
      )}

      {/* One continuous grid in your own order (hold a card and drag to rearrange). With more than
          one room each card names its room; the tabs above filter by room. */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={() => navigator.vibrate?.(8)}
        onDragEnd={onDragEnd}
        accessibility={{
          screenReaderInstructions: { draggable: 'Leertaste drücken, um die Pflanze aufzunehmen; mit den Pfeiltasten verschieben, Leertaste zum Ablegen, Escape zum Abbrechen.' },
        }}
      >
        <SortableContext items={shown.map((p) => p.id)} strategy={rectSortingStrategy}>
          <div className="plant-grid">
            {shown.map((p) => (
              <PlantCard key={p.id} plant={p} justDragged={justDragged} roomName={tabs.length > 1 && active === 'alle' ? roomOf(p).name : undefined} />
            ))}
          </div>
        </SortableContext>
      </DndContext>
      {shown.length > 1 && <p className="muted small center">Gedrückt halten und ziehen, um deine Pflanzen umzustellen.</p>}
    </>
  )
}
