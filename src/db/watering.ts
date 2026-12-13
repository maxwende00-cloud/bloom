/** Database side of watering: log entries, update plant state, and undo. */
import { db, isRooting, type DiaryEntry, type Plant } from './db'
import { getSpecies } from '../data/species'
import { afterEarlyDry, afterStillMoist, waterStatus, type PlantWaterState, type WaterStatus } from '../lib/watering'
import { todayIso } from '../lib/dates'
import { uid } from '../lib/id'

export function waterState(plant: Plant): PlantWaterState | undefined {
  const s = getSpecies(plant.speciesId)
  // A rooting Ableger has no watering schedule yet (see the Ableger guide on its page).
  if (!s || isRooting(plant)) return undefined
  return {
    start: s.startIntervalDays,
    pot: plant.pot,
    learnedFactor: plant.learnedFactor,
    drynessCheck: s.drynessCheck,
    lastWateredOn: plant.lastWateredOn,
    snoozedUntil: plant.snoozedUntil,
  }
}

export function statusOf(plant: Plant, today = todayIso()): WaterStatus | undefined {
  const st = waterState(plant)
  return st && waterStatus(st, today)
}

/** Everything needed to take an action back. */
export interface UndoToken {
  plants: Plant[]
  entryIds: string[]
}

function entry(plantId: string, type: DiaryEntry['type'], today: string, text?: string): DiaryEntry {
  return { id: uid(), plantId, day: today, at: Date.now(), type, text }
}

/**
 * Log a watering for one or more plants. `early` = watered before the reminder because the
 * soil was already dry, which shortens future intervals (learned factor ×0.9).
 */
export async function markWatered(plantIds: string[], opts: { early?: boolean } = {}): Promise<UndoToken> {
  const today = todayIso()
  return db.transaction('rw', db.plants, db.diary, async () => {
    const plants = (await db.plants.bulkGet(plantIds)).filter((p): p is Plant => Boolean(p))
    const entries: DiaryEntry[] = []
    for (const p of plants) {
      const st = waterState(p)
      const learned = opts.early && st ? afterEarlyDry(st).learnedFactor : p.learnedFactor
      await db.plants.put({ ...p, lastWateredOn: today, snoozedUntil: undefined, learnedFactor: learned })
      entries.push(entry(p.id, 'watered', today, opts.early ? 'Erde war schon trocken' : undefined))
    }
    await db.diary.bulkAdd(entries)
    return { plants, entryIds: entries.map((e) => e.id) }
  })
}

/** Finger test said "noch feucht": lengthen future intervals (×1.1) and ask again in a few days. */
export async function markStillMoist(plantId: string): Promise<UndoToken> {
  const today = todayIso()
  return db.transaction('rw', db.plants, db.diary, async () => {
    const p = await db.plants.get(plantId)
    if (!p) return { plants: [], entryIds: [] }
    const st = waterState(p)
    if (st) await db.plants.put({ ...p, ...afterStillMoist(st, today) })
    const e = entry(p.id, 'still_moist', today, 'Fingerprobe: Erde noch feucht')
    await db.diary.add(e)
    return { plants: [p], entryIds: [e.id] }
  })
}

export async function undo(token: UndoToken): Promise<void> {
  await db.transaction('rw', db.plants, db.diary, async () => {
    // Plants deleted in the meantime stay deleted.
    for (const p of token.plants) if (await db.plants.get(p.id)) await db.plants.put(p)
    await db.diary.bulkDelete(token.entryIds)
  })
}
