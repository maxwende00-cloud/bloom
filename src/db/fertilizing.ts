/** Database side of fertilizing: log entries, snooze, status. Undo uses the same token as watering. */
import { db, isRooting, type DiaryEntry, type Plant } from './db'
import type { UndoToken } from './watering'
import { getSpecies } from '../data/species'
import { fertSnoozeUntil, fertStatus, type FertStatus } from '../lib/fertilizing'
import { todayIso } from '../lib/dates'
import { uid } from '../lib/id'

export function fertStatusOf(plant: Plant, today = todayIso()): FertStatus | undefined {
  const plan = getSpecies(plant.speciesId)?.fertPlan
  // No fertilizer while an Ableger roots (rooting medium should be low in nutrients).
  if (!plan || isRooting(plant)) return undefined
  return fertStatus({ plan, lastFertilizedOn: plant.lastFertilizedOn, snoozedUntil: plant.fertSnoozedUntil }, today)
}

export async function markFertilized(plantIds: string[]): Promise<UndoToken> {
  const today = todayIso()
  return db.transaction('rw', db.plants, db.diary, async () => {
    const plants = (await db.plants.bulkGet(plantIds)).filter((p): p is Plant => Boolean(p))
    const entries: DiaryEntry[] = plants.map((p) => ({ id: uid(), plantId: p.id, day: today, at: Date.now(), type: 'fertilized' }))
    for (const p of plants) await db.plants.put({ ...p, lastFertilizedOn: today, fertSnoozedUntil: undefined })
    await db.diary.bulkAdd(entries)
    return { plants, entryIds: entries.map((e) => e.id) }
  })
}

/** "Später": ask again in a week. Not logged in the diary. */
export async function snoozeFertilizing(plantId: string): Promise<UndoToken> {
  const p = await db.plants.get(plantId)
  if (!p) return { plants: [], entryIds: [] }
  await db.plants.put({ ...p, fertSnoozedUntil: fertSnoozeUntil(todayIso()) })
  return { plants: [p], entryIds: [] }
}
