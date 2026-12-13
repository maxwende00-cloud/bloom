/**
 * The planned trip, kept in localStorage (`blattwerk.vacation`) like the other small settings.
 * A new key only: nothing in the plant database changes, so updates stay data-safe.
 */
import { useSyncExternalStore } from 'react'
import type { Trip } from './vacation'

const KEY = 'blattwerk.vacation'
const EVENT = 'bloom:trip'

const isDay = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)

export function getTrip(): Trip | undefined {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<Trip> | null
    if (!raw || !isDay(raw.from) || !isDay(raw.to)) return undefined
    return {
      from: raw.from,
      to: raw.to,
      sitter: typeof raw.sitter === 'string' && raw.sitter.trim() ? raw.sitter.trim().slice(0, 40) : undefined,
      done: Array.isArray(raw.done) ? raw.done.filter((d): d is string => typeof d === 'string') : [],
    }
  } catch {
    return undefined
  }
}

export function saveTrip(trip: Trip | undefined): void {
  if (trip) localStorage.setItem(KEY, JSON.stringify(trip))
  else localStorage.removeItem(KEY)
  window.dispatchEvent(new Event(EVENT))
}

let cache: { raw: string | null; trip: Trip | undefined } = { raw: null, trip: undefined }

function snapshot(): Trip | undefined {
  const raw = localStorage.getItem(KEY)
  if (raw !== cache.raw) cache = { raw, trip: getTrip() }
  return cache.trip
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener(EVENT, onChange)
  window.addEventListener('storage', onChange)
  return () => {
    window.removeEventListener(EVENT, onChange)
    window.removeEventListener('storage', onChange)
  }
}

/** The current trip; re-renders when it is saved, ticked or deleted. */
export function useTrip(): Trip | undefined {
  return useSyncExternalStore(subscribe, snapshot)
}
