/**
 * Example plant for a fresh install, so the Regal and Heute tab are not empty on day one.
 * Added once (remembered in localStorage); deleting it does not bring it back.
 */
import { db, type DiaryEntry, type Plant } from './db'
import { addRoom } from './repo'
import { addDays, todayIso } from '../lib/dates'
import { uid } from '../lib/id'

const FLAG = 'blattwerk.exampleSeeded'
export const EXAMPLE_SPECIES = 'monstera-thai-constellation'

export async function ensureExamplePlant(): Promise<void> {
  if (localStorage.getItem(FLAG)) return
  // Only on a really empty device, e.g. not after restoring a backup.
  if ((await db.plants.count()) > 0) {
    localStorage.setItem(FLAG, 'skipped')
    return
  }
  const today = todayIso()
  const room = await addRoom('Wohnzimmer')
  const plant: Plant = {
    id: uid(),
    speciesId: EXAMPLE_SPECIES,
    nickname: 'Stella',
    roomId: room.id,
    pot: { sizeCm: 21, material: 'plastic', drainage: true },
    acquiredOn: addDays(today, -380),
    learnedFactor: 1,
    // Winter interval is 14 days: due today, so the Heute tab shows her right away.
    lastWateredOn: addDays(today, -14),
    isExample: true,
    createdAt: Date.now(),
  }
  const t = Date.now()
  const entry = (daysAgo: number, type: DiaryEntry['type'], text?: string, n = 0): DiaryEntry => ({
    id: uid(), plantId: plant.id, day: addDays(today, -daysAgo), at: t - daysAgo * 86_400_000 + n, type, text,
  })
  const diary: DiaryEntry[] = [
    entry(380, 'note', 'Beispielpflanze: So sieht ein Tagebuch aus. Gießen und Düngen trägt Blattwerk selbst ein; Fotos, neue Blätter und Notizen kannst du ergänzen.'),
    entry(42, 'watered'),
    entry(28, 'watered'),
    entry(20, 'new_leaf', 'Neues Blatt mit cremeweißen Sprenkeln'),
    entry(14, 'watered'),
  ]
  await db.transaction('rw', db.plants, db.diary, async () => {
    await db.plants.add(plant)
    await db.diary.bulkAdd(diary)
  })
  localStorage.setItem(FLAG, 'added')
}
