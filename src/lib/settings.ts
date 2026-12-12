/** Small device settings kept in localStorage (like the theme), included in backups. */
import { useState } from 'react'

export type Pets = 'none' | 'cat' | 'dog' | 'both'
const PETS_KEY = 'blattwerk.pets'

export const petsLabel: Record<Pets, string> = {
  none: 'Keine',
  cat: 'Katze',
  dog: 'Hund',
  both: 'Katze & Hund',
}

/** undefined = not answered yet. */
export function getPets(): Pets | undefined {
  const v = localStorage.getItem(PETS_KEY)
  return v === 'none' || v === 'cat' || v === 'dog' || v === 'both' ? v : undefined
}

export function setPets(p: Pets | undefined) {
  if (p) localStorage.setItem(PETS_KEY, p)
  else localStorage.removeItem(PETS_KEY)
}

export function usePets(): [Pets | undefined, (p: Pets) => void] {
  const [pets, set] = useState(getPets)
  return [pets, (p) => { setPets(p); set(p) }]
}
