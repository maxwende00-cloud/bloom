/**
 * Backup file format: one JSON file with all rooms, plants and diary entries.
 * Photos (Blobs) are stored inline as base64 data URLs so the file is self-contained.
 * No database access here, so it can be unit-tested.
 */
import type { DiaryEntry, Plant, Room, Wish } from '../db/db'
import type { ThemePref } from './theme'
import type { Pets } from './settings'

// Internal id from the time the app was called Blattwerk; kept so existing backups still load.
export const BACKUP_APP = 'blattwerk'
export const BACKUP_FORMAT = 1

export interface BackupData {
  rooms: Room[]
  plants: Plant[]
  diary: DiaryEntry[]
  wishlist: Wish[]
}

export interface BackupSettings {
  theme?: ThemePref
  pets?: Pets
  name?: string
}

/** What sits in the file: same records, photos as data URLs. */
type Serialized<T> = Omit<T, 'photo'> & { photo?: string }

export interface BackupFile {
  app: typeof BACKUP_APP
  format: number
  exportedAt: string
  settings: BackupSettings
  data: { rooms: Room[]; plants: Serialized<Plant>[]; diary: Serialized<DiaryEntry>[]; wishlist?: Wish[] }
}

export class BackupError extends Error {}

// ---------- Blob <-> data URL (works in browsers and in Node for tests) ----------

export async function blobToDataUrl(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer())
  let bin = ''
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return `data:${blob.type || 'application/octet-stream'};base64,${btoa(bin)}`
}

export function dataUrlToBlob(url: string): Blob {
  const m = /^data:([^;,]*);base64,(.*)$/s.exec(url)
  if (!m) throw new BackupError('Ein Foto in der Sicherung ist beschädigt.')
  const bin = atob(m[2])
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  return new Blob([bytes], { type: m[1] })
}

async function withPhotoOut<T extends { photo?: Blob }>(rec: T): Promise<Serialized<T>> {
  const { photo, ...rest } = rec
  return photo ? { ...rest, photo: await blobToDataUrl(photo) } : rest
}

function withPhotoIn<T extends { photo?: Blob }>(rec: Serialized<T>): T {
  const { photo, ...rest } = rec
  return (photo ? { ...rest, photo: dataUrlToBlob(photo) } : rest) as unknown as T
}

// ---------- Export ----------

export async function toBackupFile(data: BackupData, settings: BackupSettings, now = new Date()): Promise<BackupFile> {
  return {
    app: BACKUP_APP,
    format: BACKUP_FORMAT,
    exportedAt: now.toISOString(),
    settings,
    data: {
      rooms: data.rooms,
      plants: await Promise.all(data.plants.map(withPhotoOut)),
      diary: await Promise.all(data.diary.map(withPhotoOut)),
      wishlist: data.wishlist,
    },
  }
}

export function backupFileName(now = new Date()): string {
  const d = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  return `bloom-backup-${d}.json`
}

// ---------- Import ----------

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x)
const isStr = (x: unknown): x is string => typeof x === 'string'
const isNum = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x)
const isDay = (x: unknown): x is string => isStr(x) && /^\d{4}-\d{2}-\d{2}$/.test(x)

function check(ok: boolean, what: string) {
  if (!ok) throw new BackupError(`Die Sicherung ist unvollständig oder beschädigt (${what}).`)
}

/** Parse and validate a backup file's text. Throws BackupError with a German message. */
export function parseBackup(text: string): { data: BackupData; settings: BackupSettings; exportedAt: string } {
  let json: unknown
  try {
    json = JSON.parse(text)
  } catch {
    throw new BackupError('Die Datei ist keine gültige JSON-Datei.')
  }
  if (!isObj(json) || json.app !== BACKUP_APP) throw new BackupError('Das ist keine Bloom-Sicherung.')
  if (!isNum(json.format) || json.format > BACKUP_FORMAT) {
    throw new BackupError('Diese Sicherung stammt aus einer neueren Bloom-Version. Bitte aktualisiere die App.')
  }
  const d = json.data
  check(isObj(d) && Array.isArray(d.rooms) && Array.isArray(d.plants) && Array.isArray(d.diary), 'Daten')
  const { rooms, plants, diary } = d as { rooms: unknown[]; plants: unknown[]; diary: unknown[] }

  for (const r of rooms) check(isObj(r) && isStr(r.id) && isStr(r.name) && isNum(r.createdAt), 'Raum')
  for (const p of plants) {
    check(
      isObj(p) && isStr(p.id) && isStr(p.speciesId) && isStr(p.nickname) && isStr(p.roomId) &&
        isObj(p.pot) && isNum(p.pot.sizeCm) && isStr(p.pot.material) && typeof p.pot.drainage === 'boolean' &&
        isDay(p.acquiredOn) && isNum(p.learnedFactor) && isNum(p.createdAt) &&
        (p.photo === undefined || isStr(p.photo)),
      'Pflanze',
    )
  }
  // Added after the first release of the format: older backups have no wishlist.
  const rawWishes = (d as { wishlist?: unknown }).wishlist
  const wishlist = Array.isArray(rawWishes) ? (rawWishes as unknown[]) : []
  for (const w of wishlist) {
    check(isObj(w) && isStr(w.id) && isStr(w.speciesId) && (w.priority === 1 || w.priority === 2 || w.priority === 3) && isDay(w.addedOn) && isNum(w.createdAt), 'Wunschliste')
  }
  for (const e of diary) {
    check(isObj(e) && isStr(e.id) && isStr(e.plantId) && isDay(e.day) && isNum(e.at) && isStr(e.type) && (e.photo === undefined || isStr(e.photo)), 'Tagebuch')
  }

  const settings = isObj(json.settings) ? json.settings : {}
  const theme = settings.theme === 'light' || settings.theme === 'dark' || settings.theme === 'system' ? settings.theme : undefined
  const pets = settings.pets === 'none' || settings.pets === 'cat' || settings.pets === 'dog' || settings.pets === 'both' ? settings.pets : undefined

  const name = isStr(settings.name) && settings.name.trim() ? settings.name.trim().slice(0, 30) : undefined

  return {
    data: {
      rooms: rooms as Room[],
      plants: (plants as Serialized<Plant>[]).map((p) => withPhotoIn<Plant>(p)),
      diary: (diary as Serialized<DiaryEntry>[]).map((e) => withPhotoIn<DiaryEntry>(e)),
      wishlist: wishlist as Wish[],
    },
    settings: { theme, pets, name },
    exportedAt: isStr(json.exportedAt) ? json.exportedAt : '',
  }
}

export function countPhotos(data: BackupData): number {
  return data.plants.filter((p) => p.photo).length + data.diary.filter((e) => e.photo).length
}
