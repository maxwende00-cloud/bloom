/** Wishlist: plants you want, and moving one into the Regal once bought. */
import { db, type Wish, type WishPriority } from './db'
import { uid } from '../lib/id'
import { parseIso, todayIso } from '../lib/dates'

export interface WishInput {
  speciesId: string
  priority: WishPriority
  targetPriceEur?: number
  note?: string
}

export async function addWish(input: WishInput): Promise<string> {
  const id = uid()
  await db.wishlist.add({ ...input, note: input.note?.trim() || undefined, id, addedOn: todayIso(), createdAt: Date.now() })
  return id
}

export async function updateWish(id: string, input: WishInput): Promise<void> {
  const current = await db.wishlist.get(id)
  if (!current) throw new Error(`Wish ${id} not found`)
  // put() so a cleared price or note is really removed.
  await db.wishlist.put({ ...current, ...input, note: input.note?.trim() || undefined })
}

export async function removeWish(id: string): Promise<void> {
  await db.wishlist.delete(id)
}

export function wishForSpecies(speciesId: string) {
  return db.wishlist.where('speciesId').equals(speciesId).first()
}

/** Priority first (1 before 3), then oldest first. */
export async function allWishes(): Promise<Wish[]> {
  const list = await db.wishlist.toArray()
  return list.sort((a, b) => a.priority - b.priority || a.createdAt - b.createdAt)
}

const wholeEuro = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })
const withCents = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', minimumFractionDigits: 2, maximumFractionDigits: 2 })
/** "15 €" for whole euros, "19,90 €" otherwise. */
export const formatPrice = (eur: number) => (Number.isInteger(eur) ? wholeEuro : withCents).format(eur)

/**
 * The wish was bought and added as a plant: its note (and target price) become the
 * plant's first diary entry, and the wish is removed. Runs after the plant is saved.
 */
export async function completeWish(wishId: string, plantId: string): Promise<void> {
  await db.transaction('rw', db.wishlist, db.diary, async () => {
    const wish = await db.wishlist.get(wishId)
    if (!wish) return
    const parts = [`Von der Wunschliste (seit ${parseIso(wish.addedOn).toLocaleDateString('de-DE')})`]
    if (wish.note) parts.push(wish.note)
    if (wish.targetPriceEur !== undefined) parts.push(`Zielpreis ${formatPrice(wish.targetPriceEur)}`)
    // Slightly before "now" so it sorts below anything logged on the plant right after.
    await db.diary.add({ id: uid(), plantId, day: todayIso(), at: Date.now() - 1000, type: 'note', text: parts.join(' · ') })
    await db.wishlist.delete(wishId)
  })
}
