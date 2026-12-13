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

export interface CuttingInfo {
  /** Where it roots. */
  medium: 'water' | 'soil'
  /** ISO day it was taken. */
  takenOn: string
  /** ISO day it had roots and was potted; unset while rooting. */
  rootedOn?: string
  /** Free text when it came from elsewhere, e.g. "von Oma". */
  from?: string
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
  /** Stands next to a radiator (dry, warm air in the heating season). Optional like onWindowsill. */
  nearRadiator?: boolean
  /** 'cutting' for an Ableger; undefined (older plants) or 'new' for a plant bought or given as is. */
  origin?: 'new' | 'cutting'
  /** For an Ableger taken from one of the user's own plants: that plant's id (family tree later). */
  parentId?: string
  /** Rooting state of an Ableger. While rootedOn is unset it is rooting: no watering or fertilizer reminders. */
  cutting?: CuttingInfo
  /** Position in the Regal, set by dragging (older plants: none, ordered by createdAt). */
  sortOrder?: number
  /** The example plant added on a fresh install. */
  isExample?: boolean
  createdAt: number
}

/** Diary entry types. Watering and checks are logged automatically; the rest come in step 6. */
export type DiaryType = 'watered' | 'still_moist' | 'fertilized' | 'repotted' | 'new_leaf' | 'photo' | 'problem' | 'note' | 'cutting' | 'rooted'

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

/** An Ableger that has not rooted yet: no watering or fertilizer reminders. */
export function isRooting(p: Pick<Plant, 'cutting'>): boolean {
  return Boolean(p.cutting && !p.cutting.rootedOn)
}
