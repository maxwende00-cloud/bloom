/** Diary entries written by hand, and deleting any entry. */
import { db, type DiaryEntry, type DiaryType, type Pot } from './db'
import { uid } from '../lib/id'

export interface NewEntry {
  plantId: string
  day: string
  type: DiaryType
  text?: string
  photo?: Blob
  /** Photo entries: also use the photo as the plant's cover. */
  useAsCover?: boolean
  /** Repotted entries: the new pot, which also changes the watering interval. */
  newPot?: Pot
}

export async function addEntry(e: NewEntry): Promise<string> {
  const id = uid()
  await db.transaction('rw', db.plants, db.diary, async () => {
    // Back-dated entries sort by day first; `at` keeps same-day order.
    await db.diary.add({ id, plantId: e.plantId, day: e.day, at: Date.now(), type: e.type, text: e.text?.trim() || undefined, photo: e.photo })
    const plant = await db.plants.get(e.plantId)
    if (!plant) return
    const changes: Partial<typeof plant> = {}
    if (e.useAsCover && e.photo) changes.photo = e.photo
    if (e.type === 'repotted' && e.newPot) changes.pot = e.newPot
    if (Object.keys(changes).length) await db.plants.put({ ...plant, ...changes })
  })
  return id
}

/** Latest day among the remaining entries of a type, so deleting a watering moves the schedule back. */
async function latestDay(plantId: string, type: DiaryType): Promise<string | undefined> {
  const rest = await db.diary.where('plantId').equals(plantId).filter((x) => x.type === type).toArray()
  return rest.map((x) => x.day).sort().at(-1)
}

export async function deleteEntry(entry: DiaryEntry): Promise<void> {
  await db.transaction('rw', db.plants, db.diary, async () => {
    await db.diary.delete(entry.id)
    if (entry.type !== 'watered' && entry.type !== 'fertilized') return
    const plant = await db.plants.get(entry.plantId)
    if (!plant) return
    if (entry.type === 'watered') await db.plants.put({ ...plant, lastWateredOn: await latestDay(plant.id, 'watered') })
    else await db.plants.put({ ...plant, lastFertilizedOn: await latestDay(plant.id, 'fertilized') })
  })
}

/** All entries of a plant, newest first (by day, then time). */
export async function entriesOf(plantId: string): Promise<DiaryEntry[]> {
  const list = await db.diary.where('plantId').equals(plantId).toArray()
  return list.sort((a, b) => (a.day === b.day ? b.at - a.at : a.day < b.day ? 1 : -1))
}

/**
 * Change an entry's day, text, photo or (for hand-written entries) type. A changed watering or
 * fertilizing day moves the schedule, like deleting does.
 */
export async function updateEntry(entry: DiaryEntry, changes: { day: string; text?: string; photo?: Blob; type?: DiaryType; useAsCover?: boolean }): Promise<void> {
  await db.transaction('rw', db.plants, db.diary, async () => {
    const next: DiaryEntry = { ...entry, day: changes.day, text: changes.text?.trim() || undefined, photo: changes.photo, type: changes.type ?? entry.type }
    await db.diary.put(next)
    const plant = await db.plants.get(entry.plantId)
    if (!plant) return
    const updated = { ...plant }
    if (next.type === 'watered' || entry.type === 'watered') updated.lastWateredOn = await latestDay(plant.id, 'watered')
    if (next.type === 'fertilized' || entry.type === 'fertilized') updated.lastFertilizedOn = await latestDay(plant.id, 'fertilized')
    if (changes.useAsCover && changes.photo) updated.photo = changes.photo
    await db.plants.put(updated)
  })
}
