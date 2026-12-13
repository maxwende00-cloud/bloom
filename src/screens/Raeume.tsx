import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Check, Pencil, Trash2, X } from 'lucide-react'
import BackButton from '../components/BackButton'
import ScreenHeader from '../components/ScreenHeader'
import { useToast } from '../components/Toast'
import { db, type Room } from '../db/db'
import { addRoom, allRooms, deleteRoom, renameRoom } from '../db/repo'

function RoomRow({ room, count, others }: { room: Room; count: number; others: Room[] }) {
  const toast = useToast()
  const [mode, setMode] = useState<'view' | 'rename' | 'delete'>('view')
  const [name, setName] = useState(room.name)
  const [error, setError] = useState<string | null>(null)
  const [picked, setMoveTo] = useState('')
  // The list of other rooms can change while this page is open (a new room was just added).
  const moveTo = others.some((o) => o.id === picked) ? picked : others[0]?.id ?? ''

  if (mode === 'rename') {
    return (
      <li className="room-row room-row--edit">
        <form
          className="inline-add"
          onSubmit={async (e) => {
            e.preventDefault()
            const err = await renameRoom(room.id, name)
            setError(err)
            if (!err) { setMode('view'); toast(`Umbenannt in „${name.trim()}“`) }
          }}
        >
          <input className="input" value={name} maxLength={30} autoFocus aria-label="Neuer Name" onChange={(e) => setName(e.target.value)} />
          <button type="submit" className="icon-button" aria-label="Speichern"><Check size={18} aria-hidden="true" /></button>
          <button type="button" className="icon-button" aria-label="Abbrechen" onClick={() => { setMode('view'); setName(room.name); setError(null) }}><X size={18} aria-hidden="true" /></button>
        </form>
        {error && <p className="hint hint--warn" role="alert">{error}</p>}
      </li>
    )
  }

  if (mode === 'delete') {
    return (
      <li className="room-row room-row--edit">
        {count === 0 ? (
          <p className="small">„{room.name}“ ist leer und wird gelöscht.</p>
        ) : others.length ? (
          <label className="field">
            <span className="small">
              {count === 1 ? 'Die Pflanze' : `Die ${count} Pflanzen`} aus „{room.name}“ ziehen um nach:
            </span>
            <select className="input" value={moveTo} onChange={(e) => setMoveTo(e.target.value)}>
              {others.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </label>
        ) : (
          <p className="small">In „{room.name}“ stehen noch Pflanzen. Leg zuerst einen anderen Raum an, damit sie umziehen können.</p>
        )}
        <div className="danger-zone__buttons">
          <button type="button" className="button button--ghost" onClick={() => setMode('view')}>Abbrechen</button>
          <button
            type="button"
            className="button button--danger"
            disabled={count > 0 && !others.length}
            onClick={async () => {
              await deleteRoom(room.id, count ? moveTo : undefined)
              toast(`„${room.name}“ gelöscht`)
            }}
          >
            Löschen
          </button>
        </div>
      </li>
    )
  }

  return (
    <li className="room-row">
      <div className="room-row__text">
        <span className="room-row__name">{room.name}</span>
        <span className="small muted">{count === 0 ? 'leer' : count === 1 ? '1 Pflanze' : `${count} Pflanzen`}</span>
      </div>
      <button type="button" className="icon-button" aria-label={`${room.name} umbenennen`} onClick={() => setMode('rename')}><Pencil size={17} aria-hidden="true" /></button>
      <button type="button" className="icon-button" aria-label={`${room.name} löschen`} onClick={() => setMode('delete')}><Trash2 size={17} aria-hidden="true" /></button>
    </li>
  )
}

export default function Raeume() {
  const data = useLiveQuery(async () => {
    const [rooms, plants] = await Promise.all([allRooms(), db.plants.toArray()])
    return { rooms, plants }
  }, [])
  const [newRoom, setNewRoom] = useState('')
  if (!data) return null
  const { rooms, plants } = data
  return (
    <>
      <div className="top-bar"><BackButton fallback="/profil" /></div>
      <ScreenHeader kicker="Wo deine Pflanzen stehen" title="Räume" />
      {rooms.length === 0 && <p className="muted">Noch keine Räume. Sie entstehen auch, wenn du eine Pflanze hinzufügst.</p>}
      <ul className="room-list">
        {rooms.map((r) => (
          <RoomRow key={r.id} room={r} count={plants.filter((p) => p.roomId === r.id).length} others={rooms.filter((o) => o.id !== r.id)} />
        ))}
      </ul>
      <form
        className="inline-add"
        onSubmit={async (e) => {
          e.preventDefault()
          if (!newRoom.trim()) return
          await addRoom(newRoom)
          setNewRoom('')
        }}
      >
        <input className="input" value={newRoom} maxLength={30} placeholder="Neuer Raum, z. B. Balkonzimmer" aria-label="Neuer Raum" onChange={(e) => setNewRoom(e.target.value)} />
        <button type="submit" className="button button--outline" disabled={!newRoom.trim()}>Anlegen</button>
      </form>
    </>
  )
}
