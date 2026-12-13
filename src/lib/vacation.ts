/**
 * Urlaubsmodus: plan the plants' care for a trip. Pure functions, no database access.
 *
 * Assumption (also shown in the app): every plant gets its normal check the day before leaving,
 * so the trip starts with freshly watered plants. From there the usual interval
 * (season × pot × learned factor) says when each plant would need water again. A plant whose next
 * due day falls after the last day away manages alone; the others get sitter visits on those days.
 */
import { addDays, daysBetween } from './dates'
import { intervalOn, type IntervalInput } from './watering'

export interface Trip {
  /** First day away (ISO). */
  from: string
  /** Last day away (ISO); back home the day after. */
  to: string
  /** Optional name of the person looking after the plants. */
  sitter?: string
  /** Ids of checklist items already ticked. */
  done?: string[]
}

export interface PlanInput extends IntervalInput {
  id: string
  /** Plants that must dry out completely: the sitter should do the finger test first. */
  checkFirst: boolean
}

export interface PlantPlan {
  id: string
  /** Sitter visit days (ISO), empty when the plant manages alone. */
  visits: string[]
  /** First day the plant would need water after the pre-trip watering. */
  nextDue: string
  /** Days of slack after coming home (only when it manages alone). */
  spareDays: number
  checkFirst: boolean
}

export type TripPhase = 'upcoming' | 'away' | 'back' | 'over'

/** Days away, both ends included. */
export function tripLength(trip: Pick<Trip, 'from' | 'to'>): number {
  return daysBetween(trip.from, trip.to) + 1
}

/** The day before leaving: when everything gets its check. */
export function prepDay(trip: Pick<Trip, 'from'>): string {
  return addDays(trip.from, -1)
}

/** How many days after the return we still show the "welcome back" note. */
export const BACK_DAYS = 3

export function tripPhase(trip: Pick<Trip, 'from' | 'to'>, today: string): TripPhase {
  if (today < trip.from) return 'upcoming'
  if (today <= trip.to) return 'away'
  if (daysBetween(trip.to, today) <= BACK_DAYS) return 'back'
  return 'over'
}

export function isValidTrip(from: string, to: string, today: string): string | null {
  if (!from || !to) return 'Bitte beide Tage wählen.'
  if (to < from) return 'Der letzte Tag liegt vor dem ersten.'
  if (to < today) return 'Diese Reise ist schon vorbei.'
  if (daysBetween(from, to) > 365) return 'Bitte höchstens ein Jahr planen.'
  return null
}

export function planPlant(p: PlanInput, trip: Pick<Trip, 'from' | 'to'>): PlantPlan {
  let watered = prepDay(trip)
  const visits: string[] = []
  let next = addDays(watered, intervalOn(p, watered).days)
  const firstDue = next
  // Each visit restarts the interval, using the season of that day.
  while (next <= trip.to) {
    visits.push(next)
    watered = next
    next = addDays(watered, intervalOn(p, watered).days)
  }
  return {
    id: p.id,
    visits,
    nextDue: firstDue,
    spareDays: visits.length ? 0 : daysBetween(trip.to, firstDue) - 1,
    checkFirst: p.checkFirst,
  }
}

export function planTrip(plants: PlanInput[], trip: Pick<Trip, 'from' | 'to'>): { needHelp: PlantPlan[]; alone: PlantPlan[] } {
  const plans = plants.map((p) => planPlant(p, trip))
  return {
    needHelp: plans.filter((p) => p.visits.length > 0).sort((a, b) => a.visits[0].localeCompare(b.visits[0])),
    alone: plans.filter((p) => p.visits.length === 0).sort((a, b) => a.spareDays - b.spareDays),
  }
}

/** All sitter days in order, with the plants for each day. */
export function visitDays(needHelp: PlantPlan[]): { day: string; plantIds: string[] }[] {
  const byDay = new Map<string, string[]>()
  for (const p of needHelp) for (const d of p.visits) byDay.set(d, [...(byDay.get(d) ?? []), p.id])
  return [...byDay.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([day, plantIds]) => ({ day, plantIds }))
}
