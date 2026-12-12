/** Small shared pieces for the wishlist: priority hearts, fit list, owned-plant lookup. */
import { useLiveQuery } from 'dexie-react-hooks'
import { Info } from 'lucide-react'
import { DoodleHeart, DoodleProblem, DoodleSprout } from './Doodle'
import type { WishPriority } from '../db/db'
import { db } from '../db/db'
import { getSpecies } from '../data/species'
import type { FitItem, FitTone, OwnedPlant } from '../lib/fit'

export const priorityLabel: Record<WishPriority, string> = { 1: 'Unbedingt', 2: 'Gern', 3: 'Irgendwann' }

/** Three hearts, filled by priority: 1 → three, 3 → one. */
export function PriorityHearts({ priority, size = 16 }: { priority: WishPriority; size?: number }) {
  const filled = 4 - priority
  return (
    <span className="hearts" role="img" aria-label={`Priorität: ${priorityLabel[priority]}`}>
      {[0, 1, 2].map((i) => (
        <DoodleHeart key={i} size={size} strokeWidth={2} className={i < filled ? 'hearts__on' : 'hearts__off'} />
      ))}
    </span>
  )
}

/** Your plants with their species, for the fit check. */
export function useOwnedPlants(): OwnedPlant[] | undefined {
  return useLiveQuery(async () => {
    const plants = await db.plants.toArray()
    return plants.flatMap((p) => {
      const species = getSpecies(p.speciesId)
      return species ? [{ nickname: p.nickname, species }] : []
    })
  }, [])
}

const toneIcon: Record<FitTone, typeof DoodleSprout | typeof Info> = { good: DoodleSprout, warn: DoodleProblem, info: Info }

export function FitList({ items }: { items: FitItem[] }) {
  return (
    <ul className="fit-list">
      {items.map((i) => {
        const Icon = toneIcon[i.tone]
        return (
          <li key={i.text} className={`fit-list__item fit-list__item--${i.tone}`}>
            <Icon size={18} strokeWidth={1.9} aria-hidden="true" />
            <span>{i.text}</span>
          </li>
        )
      })}
    </ul>
  )
}
