import Dexie, { type EntityTable } from 'dexie'

export type PotMaterial = 'terracotta' | 'plastic' | 'glazed' | 'glass'

export interface Pot {
  sizeCm: number
  material: PotMaterial
  drainage: boolean
}

export interface Room {
  id: string
  name: string
  createdAt: number
}

export interface Plant {
  id: string
  speciesId: string
  nickname: string
  /** Resized JPEG, stored as a Blob in IndexedDB. */
  photo?: Blob
  roomId: string
  pot: Pot
  /** ISO date (yyyy-mm-dd). */
  acquiredOn: string
  /** Watering interval multiplier learned from "noch feucht" / "war trocken", 0.6–1.6. */
  learnedFactor: number
  /** ISO day of the last logged watering. */
  lastWateredOn?: string
  /** After "noch feucht": ask again on this ISO day. */
  snoozedUntil?: string
  /** ISO day of the last logged fertilizing. */
  lastFertilizedOn?: string
  /** After "später" on a fertilizer reminder. */
  fertSnoozedUntil?: string
  /** Stands on a windowsill (colder at the roots in winter). Optional: older plants have no value. */
  onWindowsill?: boolean
  /** The example plant added on a fresh install. */
  isExample?: boolean
  createdAt: number
}

/** Diary entry types. Watering and checks are logged automatically; the rest come in step 6. */
export type DiaryType = 'watered' | 'still_moist' | 'fertilized' | 'repotted' | 'new_leaf' | 'photo' | 'problem' | 'note'

export interface DiaryEntry {
  id: string
  plantId: string
  /** ISO day. */
  day: string
  /** Exact time, for ordering within a day. */
  at: number
  type: DiaryType
  text?: string
  photo?: Blob
}

export type WishPriority = 1 | 2 | 3

export interface Wish {
  id: string
  speciesId: string
  /** 1 = unbedingt, 2 = gern, 3 = irgendwann */
  priority: WishPriority
  targetPriceEur?: number
  note?: string
  /** ISO day. */
  addedOn: string
  createdAt: number
}

class BloomDB extends Dexie {
  rooms!: EntityTable<Room, 'id'>
  plants!: EntityTable<Plant, 'id'>
  diary!: EntityTable<DiaryEntry, 'id'>
  wishlist!: EntityTable<Wish, 'id'>

  constructor() {
    // Database name from the time the app was called Blattwerk. Never rename: installed apps would lose their data.
    super('blattwerk')
    // Only indexed fields are listed; other fields are stored as-is.
    this.version(1).stores({
      rooms: 'id, name, createdAt',
      plants: 'id, speciesId, roomId, createdAt',
    })
    this.version(2).stores({
      diary: 'id, plantId, day, type, [plantId+at]',
    })
    this.version(3).stores({
      wishlist: 'id, speciesId, priority, createdAt',
    })
  }
}

export const db = new BloomDB()

export const potMaterialLabel: Record<PotMaterial, string> = {
  terracotta: 'Terrakotta',
  plastic: 'Plastik',
  glazed: 'Keramik, glasiert',
  glass: 'Glas',
}
