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

const NAME_KEY = 'blattwerk.name'
export const NAME_MAX = 30

/** The name the user gave themselves in Profil ('' = none). */
export function getName(): string {
  return (localStorage.getItem(NAME_KEY) ?? '').trim().slice(0, NAME_MAX)
}

export function setName(name: string) {
  const v = name.trim().slice(0, NAME_MAX)
  if (v) localStorage.setItem(NAME_KEY, v)
  else localStorage.removeItem(NAME_KEY)
}

export function useName(): [string, (n: string) => void] {
  const [name, set] = useState(getName)
  return [name, (n) => { setName(n); set(n.slice(0, NAME_MAX)) }]
}
