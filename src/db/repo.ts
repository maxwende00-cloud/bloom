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
