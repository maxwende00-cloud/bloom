import { db, type Plant, type Room } from './db'
import { uid } from '../lib/id'

export async function addRoom(name: string): Promise<Room> {
  const trimmed = name.trim()
  const existing = await db.rooms.filter((r) => r.name.toLocaleLowerCase('de') === trimmed.toLocaleLowerCase('de')).first()
  if (existing) return existing
  const room: Room = { id: uid(), name: trimmed, createdAt: Date.now() }
  await db.rooms.add(room)
  return room
}

export type PlantInput = Omit<Plant, 'id' | 'createdAt' | 'learnedFactor'>

export async function addPlant(input: PlantInput): Promise<string> {
  const id = uid()
  await db.plants.add({ ...input, id, learnedFactor: 1, createdAt: Date.now() })
  return id
}

export async function updatePlant(id: string, input: PlantInput): Promise<void> {
  // A missing photo in the input means "removed"; Dexie's update ignores undefined, so write the full record.
  const current = await db.plants.get(id)
  if (!current) throw new Error(`Plant ${id} not found`)
  await db.plants.put({ ...current, ...input, photo: input.photo })
}

export async function deletePlant(id: string): Promise<void> {
  await db.transaction('rw', db.plants, db.diary, async () => {
    await db.diary.where('plantId').equals(id).delete()
    await db.plants.delete(id)
  })
}

/** Rooms sorted by creation, so the user's own order stays stable. */
export function allRooms() {
  return db.rooms.orderBy('createdAt').toArray()
}

/** Rename a room. Returns an error text when another room already has that name. */
export async function renameRoom(id: string, name: string): Promise<string | null> {
  const trimmed = name.trim().slice(0, 30)
  if (!trimmed) return 'Bitte einen Namen eingeben.'
  const clash = await db.rooms.filter((r) => r.id !== id && r.name.toLocaleLowerCase('de') === trimmed.toLocaleLowerCase('de')).first()
  if (clash) return `Es gibt schon einen Raum „${clash.name}“.`
  await db.rooms.update(id, { name: trimmed })
  return null
}

/** Delete a room; its plants move to `moveTo` first (required when the room still has plants). */
export async function deleteRoom(id: string, moveTo?: string): Promise<void> {
  await db.transaction('rw', db.rooms, db.plants, async () => {
    const plants = await db.plants.where('roomId').equals(id).toArray()
    if (plants.length && !moveTo) throw new Error('Room still has plants')
    for (const p of plants) await db.plants.put({ ...p, roomId: moveTo! })
    await db.rooms.delete(id)
  })
}

/** Order key for the Regal: the dragged position, else when the plant was added. */
export const regalOrder = (p: Plant): number => p.sortOrder ?? p.createdAt

/** Save a new Regal order (all plant ids, first to last). */
export async function saveRegalOrder(ids: string[]): Promise<void> {
  await db.transaction('rw', db.plants, async () => {
    const plants = await db.plants.bulkGet(ids)
    await db.plants.bulkPut(plants.flatMap((p, i) => (p ? [{ ...p, sortOrder: i }] : [])))
  })
}
