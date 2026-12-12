/** Read everything for a backup, and write a parsed backup back into IndexedDB. */
import { db } from './db'
import { backupFileName, toBackupFile, type BackupData, type BackupSettings } from '../lib/backup'

const LAST_BACKUP_KEY = 'blattwerk.lastBackup'

export async function readAll(): Promise<BackupData> {
  return db.transaction('r', db.rooms, db.plants, db.diary, db.wishlist, async () => ({
    rooms: await db.rooms.toArray(),
    plants: await db.plants.toArray(),
    diary: await db.diary.toArray(),
    wishlist: await db.wishlist.toArray(),
  }))
}

/** Build the backup file. Returns the File so the caller can download or share it. */
export async function createBackup(settings: BackupSettings): Promise<File> {
  const file = await toBackupFile(await readAll(), settings)
  return new File([JSON.stringify(file)], backupFileName(), { type: 'application/json' })
}

export function markBackupDone() {
  localStorage.setItem(LAST_BACKUP_KEY, new Date().toISOString())
}

export function lastBackupAt(): Date | undefined {
  const v = localStorage.getItem(LAST_BACKUP_KEY)
  return v ? new Date(v) : undefined
}

export type ImportMode = 'replace' | 'merge'

/**
 * replace: delete everything on this device, then load the backup.
 * merge: add the backup's records; records with the same id are overwritten, everything else stays.
 * One transaction, so a failure leaves the database as it was.
 */
export async function importBackup(data: BackupData, mode: ImportMode): Promise<void> {
  await db.transaction('rw', [db.rooms, db.plants, db.diary, db.wishlist], async () => {
    if (mode === 'replace') {
      await Promise.all([db.rooms.clear(), db.plants.clear(), db.diary.clear(), db.wishlist.clear()])
      await db.rooms.bulkPut(data.rooms)
      await db.plants.bulkPut(data.plants)
      await db.diary.bulkPut(data.diary)
      await db.wishlist.bulkPut(data.wishlist)
      return
    }
    // Merge: a backup room with the same name as a room here becomes that room, so
    // "Wohnzimmer" does not show up twice.
    const key = (name: string) => name.trim().toLocaleLowerCase('de')
    const local = new Map((await db.rooms.toArray()).map((r) => [key(r.name), r.id]))
    const roomId = new Map<string, string>()
    const newRooms = []
    for (const r of data.rooms) {
      const existing = local.get(key(r.name))
      if (existing && existing !== r.id) roomId.set(r.id, existing)
      else newRooms.push(r)
    }
    await db.rooms.bulkPut(newRooms)
    await db.plants.bulkPut(data.plants.map((p) => ({ ...p, roomId: roomId.get(p.roomId) ?? p.roomId })))
    await db.diary.bulkPut(data.diary)
    // Merge the wishlist by species, so the same plant is not wished for twice.
    const wished = new Set((await db.wishlist.toArray()).map((w) => w.speciesId))
    await db.wishlist.bulkPut(data.wishlist.filter((w) => !wished.has(w.speciesId)))
  })
}
