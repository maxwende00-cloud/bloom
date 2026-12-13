/**
 * Watering engine. Pure functions, no database access.
 *
 * Interval = base(season) × potFactor × learnedFactor   (CLAUDE.md, docs/konzept.md)
 * - base: the species' start interval for summer (Apr–Sep) or winter (Oct–Mar),
 *   blended linearly over the first 3 weeks after each switch instead of jumping.
 * - pot: terracotta 0.85, plastic/glazed/glass 1.0; under 12 cm 0.85, over 25 cm 1.15.
 * - learned: 0.6–1.6, ×1.1 per "noch feucht", ×0.9 per "war schon trocken".
 * The interval is only the reminder guess; the dryness rule (finger test) decides.
 */
import type { DrynessCheck } from '../data/species'
import type { Pot } from '../db/db'
import { addDays, daysBetween, parseIso } from './dates'

export const LEARNED_MIN = 0.6
export const LEARNED_MAX = 1.6
export const LEARN_STEP = 0.1
export const EASE_DAYS = 21

export interface StartIntervals {
  summer: number
  winter: number
}

/** 1 = full summer, 0 = full winter, in between during the 3-week easing after Apr 1 / Oct 1. */
export function summerWeight(iso: string): number {
  const d = parseIso(iso)
  const month = d.getMonth() + 1
  const year = d.getFullYear()
  const pad = (m: number) => String(m).padStart(2, '0')
  const sinceSwitch = (m: number) => daysBetween(`${year}-${pad(m)}-01`, iso)
  if (month >= 4 && month <= 9) {
    const t = sinceSwitch(4)
    return t < EASE_DAYS ? t / EASE_DAYS : 1
  }
  if (month >= 10) {
    const t = sinceSwitch(10)
    return t < EASE_DAYS ? 1 - t / EASE_DAYS : 0
  }
  return 0
}

export type SeasonPhase = 'summer' | 'winter' | 'to-summer' | 'to-winter'

export function seasonPhase(iso: string): SeasonPhase {
  const w = summerWeight(iso)
  const month = parseIso(iso).getMonth() + 1
  if (w === 1) return 'summer'
  if (w === 0) return 'winter'
  return month >= 4 && month <= 9 ? 'to-summer' : 'to-winter'
}

export function baseInterval(start: StartIntervals, iso: string): number {
  const w = summerWeight(iso)
  return start.winter + (start.summer - start.winter) * w
}

export interface Factor {
  label: string
  value: number
}

export function potFactors(pot: Pot): Factor[] {
  const f: Factor[] = []
  if (pot.material === 'terracotta') f.push({ label: 'Terrakotta-Topf', value: 0.85 })
  if (pot.sizeCm < 12) f.push({ label: 'kleiner Topf', value: 0.85 })
  else if (pot.sizeCm > 25) f.push({ label: 'großer Topf', value: 1.15 })
  return f
}

export function clampLearned(x: number): number {
  return Math.min(LEARNED_MAX, Math.max(LEARNED_MIN, Math.round(x * 100) / 100))
}

export interface IntervalInput {
  start: StartIntervals
  pot: Pot
  learnedFactor: number
}

export interface IntervalResult {
  days: number
  base: number
  factors: Factor[]
}

export function intervalOn(input: IntervalInput, iso: string): IntervalResult {
  const base = baseInterval(input.start, iso)
  const factors = [...potFactors(input.pot)]
  if (input.learnedFactor !== 1) factors.push({ label: 'von dir gelernt', value: input.learnedFactor })
  const raw = factors.reduce((acc, f) => acc * f.value, base)
  return { days: Math.max(1, Math.round(raw)), base, factors }
}

/** After "noch feucht": look again in about a fifth of the interval, 1 to 4 days. */
export function snoozeDays(intervalDays: number): number {
  return Math.min(4, Math.max(1, Math.round(intervalDays * 0.2)))
}

export type Action = 'water' | 'check'

export interface PlantWaterState extends IntervalInput {
  drynessCheck: DrynessCheck
  lastWateredOn?: string
  snoozedUntil?: string
}

export interface WaterStatus {
  /** Day the next reminder is due. */
  dueOn: string
  /** Negative when overdue. */
  daysUntil: number
  isDue: boolean
  /** "check" for plants that must dry out fully, after "noch feucht", and when no watering is logged yet. */
  action: Action
  reason: 'scheduled' | 'snoozed' | 'unknown'
  interval: IntervalResult
  /** 0..1 how far through the current interval (for progress bars). */
  progress: number
}

export function waterStatus(p: PlantWaterState, today: string): WaterStatus {
  const interval = intervalOn(p, p.lastWateredOn ?? today)

  if (!p.lastWateredOn) {
    const dueOn = p.snoozedUntil && p.snoozedUntil > today ? p.snoozedUntil : today
    const daysUntil = daysBetween(today, dueOn)
    return { dueOn, daysUntil, isDue: daysUntil <= 0, action: 'check', reason: 'unknown', interval, progress: daysUntil <= 0 ? 1 : 0.5 }
  }

  let dueOn = addDays(p.lastWateredOn, interval.days)
  let reason: WaterStatus['reason'] = 'scheduled'
  if (p.snoozedUntil && p.snoozedUntil > dueOn) {
    dueOn = p.snoozedUntil
    reason = 'snoozed'
  }
  const daysUntil = daysBetween(today, dueOn)
  const elapsed = daysBetween(p.lastWateredOn, today)
  const span = Math.max(1, daysBetween(p.lastWateredOn, dueOn))
  const action: Action = p.drynessCheck === 'dry_fully' || reason === 'snoozed' ? 'check' : 'water'
  return {
    dueOn,
    daysUntil,
    isDue: daysUntil <= 0,
    action,
    reason,
    interval,
    progress: Math.min(1, Math.max(0, elapsed / span)),
  }
}

/** New learned factor and snooze date after the finger test says "noch feucht". */
export function afterStillMoist(p: PlantWaterState, today: string): { learnedFactor: number; snoozedUntil: string } {
  const learnedFactor = clampLearned(p.learnedFactor * (1 + LEARN_STEP))
  const days = intervalOn({ ...p, learnedFactor }, today).days
  return { learnedFactor, snoozedUntil: addDays(today, snoozeDays(days)) }
}

/** Watering before the reminder because the soil was already dry: shorten future intervals. */
export function afterEarlyDry(p: PlantWaterState): { learnedFactor: number } {
  return { learnedFactor: clampLearned(p.learnedFactor * (1 - LEARN_STEP)) }
}
