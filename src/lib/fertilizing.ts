/**
 * Fertilizer engine. Pure functions, no database access.
 * Growing season April to September (same summer as watering); no reminders October to March.
 */
import type { FertPlan } from '../data/fertilize'
import { addDays, daysBetween, parseIso } from './dates'

export const SNOOZE_DAYS = 7

export function inGrowingSeason(iso: string): boolean {
  const m = parseIso(iso).getMonth() + 1
  return m >= 4 && m <= 9
}

/** April 1 of the current season if we are in it, otherwise of the next one. */
export function seasonStart(iso: string): string {
  const d = parseIso(iso)
  const y = d.getFullYear()
  const m = d.getMonth() + 1
  return m >= 10 ? `${y + 1}-04-01` : `${y}-04-01`
}

export function seasonEnd(iso: string): string {
  return `${parseIso(seasonStart(iso)).getFullYear()}-09-30`
}

export interface FertInput {
  plan: FertPlan
  lastFertilizedOn?: string
  snoozedUntil?: string
}

export type FertStatus =
  | { state: 'none' }
  | { state: 'paused'; resumesOn: string }
  | { state: 'season-done'; resumesOn: string }
  | { state: 'active'; dueOn: string; daysUntil: number; isDue: boolean; reason: 'scheduled' | 'unknown' | 'season-start' | 'snoozed' }

export function fertStatus(input: FertInput, today: string): FertStatus {
  if (input.plan.kind === 'none') return { state: 'none' }
  const start = seasonStart(today)
  if (!inGrowingSeason(today)) return { state: 'paused', resumesOn: start }
  const end = seasonEnd(today)
  const nextSeason = `${parseIso(start).getFullYear() + 1}-04-01`
  const last = input.lastFertilizedOn
  const fedThisSeason = last !== undefined && last >= start

  let dueOn: string
  let reason: 'scheduled' | 'unknown' | 'season-start' | 'snoozed'
  if (input.plan.kind === 'season-start' && fedThisSeason) {
    return { state: 'season-done', resumesOn: nextSeason }
  } else if (!last) {
    // Nothing logged yet: ask today rather than claim it is weeks overdue.
    dueOn = today
    reason = 'unknown'
  } else if (!fedThisSeason || input.plan.kind === 'season-start') {
    // Last feeding was before the winter break: start fresh in April.
    dueOn = start
    reason = 'season-start'
  } else if (input.plan.kind === 'interval') {
    dueOn = addDays(last, input.plan.days)
    reason = 'scheduled'
  } else {
    dueOn = start
    reason = 'scheduled'
  }

  if (input.snoozedUntil && input.snoozedUntil > dueOn) {
    dueOn = input.snoozedUntil
    reason = 'snoozed'
  }
  if (dueOn > end) return { state: 'season-done', resumesOn: nextSeason }

  const daysUntil = daysBetween(today, dueOn)
  return { state: 'active', dueOn, daysUntil, isDue: daysUntil <= 0, reason }
}

export function fertSnoozeUntil(today: string): string {
  return addDays(today, SNOOZE_DAYS)
}
