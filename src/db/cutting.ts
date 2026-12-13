/** Database side of the Ableger tracker. */
import { db, type DiaryEntry, type Pot } from './db'
import { todayIso } from '../lib/dates'
import { uid } from '../lib/id'

/** The Ableger has roots and is potted: normal care (watering, fertilizer) starts now. */
export async function markRooted(plantId: string, pot: Pot): Promise<void> {
  const today = todayIso()
  await db.transaction('rw', db.plants, db.diary, async () => {
    const p = await db.plants.get(plantId)
    if (!p?.cutting) return
    // No watering logged yet: the first reminder is a finger test today.
    await db.plants.put({ ...p, pot, cutting: { ...p.cutting, rootedOn: today }, lastWateredOn: undefined, snoozedUntil: undefined })
    const entry: DiaryEntry = { id: uid(), plantId, day: today, at: Date.now(), type: 'rooted', text: `Eingetopft: ${pot.sizeCm} cm` }
    await db.diary.add(entry)
  })
}

/** Diary entries when an Ableger is added: one on the Ableger, one on its mother plant (if it is one of yours). */
export async function logCuttingStart(plantId: string, opts: { parentId?: string; parentName?: string; nickname: string; medium: 'water' | 'soil'; takenOn: string; from?: string }): Promise<void> {
  const where = opts.medium === 'water' ? 'im Wasserglas' : 'in Erde'
  const origin = opts.parentName ? `von ${opts.parentName}` : opts.from ? `von ${opts.from}` : ''
  const entries: DiaryEntry[] = [
    { id: uid(), plantId, day: opts.takenOn, at: Date.now(), type: 'cutting', text: `Ableger ${origin} ${where}`.replace(/\s+/g, ' ').trim() },
  ]
  if (opts.parentId) {
    entries.push({ id: uid(), plantId: opts.parentId, day: opts.takenOn, at: Date.now() + 1, type: 'cutting', text: `Ableger genommen: ${opts.nickname}` })
  }
  await db.diary.bulkAdd(entries)
}

export function rootingDays(takenOn: string, today = todayIso()): number {
  return Math.max(0, Math.round((Date.parse(today) - Date.parse(takenOn)) / 86_400_000))
}

/** "seit heute", "seit 1 Tag", "seit 12 Tagen". */
export function rootingText(takenOn: string, today = todayIso()): string {
  const d = rootingDays(takenOn, today)
  return d === 0 ? 'seit heute' : d === 1 ? 'seit 1 Tag' : `seit ${d} Tagen`
}
