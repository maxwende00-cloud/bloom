import { describe, expect, it } from 'vitest'
import {
  afterEarlyDry, afterStillMoist, baseInterval, intervalOn, potFactors, seasonPhase, snoozeDays, summerWeight, waterStatus,
  type PlantWaterState,
} from './watering'
import { daysBetween, relativeDay } from './dates'

const monstera = { summer: 7, winter: 14 }
const plasticPot = { sizeCm: 17, material: 'plastic' as const, drainage: true }

function plant(over: Partial<PlantWaterState> = {}): PlantWaterState {
  return { start: monstera, pot: plasticPot, learnedFactor: 1, drynessCheck: 'top_third', ...over }
}

describe('season', () => {
  it('is full winter in December and full summer in July', () => {
    expect(summerWeight('2026-12-12')).toBe(0)
    expect(summerWeight('2026-07-01')).toBe(1)
    expect(seasonPhase('2026-12-12')).toBe('winter')
  })
  it('eases from winter to summer over 3 weeks from April 1', () => {
    expect(summerWeight('2026-04-01')).toBe(0)
    expect(summerWeight('2026-04-11')).toBeCloseTo(10 / 21)
    expect(summerWeight('2026-04-22')).toBe(1)
    expect(seasonPhase('2026-04-11')).toBe('to-summer')
    expect(baseInterval(monstera, '2026-04-11')).toBeCloseTo(14 - 7 * (10 / 21))
  })
  it('eases from summer to winter over 3 weeks from October 1', () => {
    expect(summerWeight('2026-10-01')).toBe(1)
    expect(summerWeight('2026-10-22')).toBe(0)
    expect(seasonPhase('2026-10-08')).toBe('to-winter')
  })
})

describe('interval', () => {
  it('uses the plain base in a plastic pot', () => {
    expect(intervalOn(plant(), '2026-12-12').days).toBe(14)
    expect(intervalOn(plant(), '2026-07-12').days).toBe(7)
  })
  it('applies pot factors', () => {
    expect(potFactors({ sizeCm: 10, material: 'terracotta', drainage: true }).map((f) => f.value)).toEqual([0.85, 0.85])
    expect(potFactors({ sizeCm: 28, material: 'glazed', drainage: true }).map((f) => f.value)).toEqual([1.15])
    // 14 × 0.85 × 1.15 = 13.685 -> 14
    expect(intervalOn(plant({ pot: { sizeCm: 28, material: 'terracotta', drainage: true } }), '2026-12-12').days).toBe(14)
  })
  it('never goes below one day', () => {
    expect(intervalOn(plant({ start: { summer: 1, winter: 1 }, learnedFactor: 0.6 }), '2026-12-12').days).toBe(1)
  })
})

describe('learning', () => {
  it('grows 10 % per "noch feucht", capped at 1.6', () => {
    let p = plant()
    for (let i = 0; i < 10; i++) p = { ...p, ...afterStillMoist(p, '2026-12-12') }
    expect(p.learnedFactor).toBe(1.6)
    expect(afterStillMoist(plant(), '2026-12-12').learnedFactor).toBe(1.1)
  })
  it('shrinks 10 % per "war schon trocken", floored at 0.6', () => {
    expect(afterEarlyDry(plant()).learnedFactor).toBe(0.9)
    let p = plant()
    for (let i = 0; i < 10; i++) p = { ...p, ...afterEarlyDry(p) }
    expect(p.learnedFactor).toBe(0.6)
  })
  it('snoozes 1 to 4 days', () => {
    expect(snoozeDays(3)).toBe(1)
    expect(snoozeDays(14)).toBe(3)
    expect(snoozeDays(45)).toBe(4)
    expect(daysBetween('2026-12-12', afterStillMoist(plant(), '2026-12-12').snoozedUntil)).toBe(3)
  })
})

describe('status', () => {
  it('asks for a finger test when nothing is logged yet', () => {
    const s = waterStatus(plant(), '2026-12-12')
    expect(s).toMatchObject({ isDue: true, action: 'check', reason: 'unknown', dueOn: '2026-12-12' })
  })
  it('is due after the interval and says "water"', () => {
    const s = waterStatus(plant({ lastWateredOn: '2026-11-28' }), '2026-12-12')
    expect(s).toMatchObject({ isDue: true, action: 'water', daysUntil: 0, progress: 1 })
  })
  it('counts overdue days', () => {
    expect(waterStatus(plant({ lastWateredOn: '2026-11-20' }), '2026-12-12').daysUntil).toBe(-8)
  })
  it('is not due right after watering', () => {
    const s = waterStatus(plant({ lastWateredOn: '2026-12-12' }), '2026-12-12')
    expect(s).toMatchObject({ isDue: false, daysUntil: 14, progress: 0 })
  })
  it('says "check" for plants that must dry out fully', () => {
    const s = waterStatus(plant({ drynessCheck: 'dry_fully', lastWateredOn: '2026-11-01' }), '2026-12-12')
    expect(s.action).toBe('check')
  })
  it('moves the reminder after "noch feucht" and asks to check again', () => {
    const s = waterStatus(plant({ lastWateredOn: '2026-11-28', snoozedUntil: '2026-12-15' }), '2026-12-12')
    expect(s).toMatchObject({ isDue: false, dueOn: '2026-12-15', action: 'check', reason: 'snoozed' })
  })
  it('uses the interval from the day of the last watering', () => {
    // Watered in late September (summer, 7 days): due in early October, not after a winter interval.
    expect(waterStatus(plant({ lastWateredOn: '2026-09-28' }), '2026-10-05').dueOn).toBe('2026-10-05')
  })
})

describe('dates', () => {
  it('handles DST changes', () => {
    expect(daysBetween('2026-03-28', '2026-03-30')).toBe(2)
    expect(daysBetween('2026-10-24', '2026-10-26')).toBe(2)
  })
  it('names days relative to today', () => {
    expect(relativeDay('2026-12-12', '2026-12-12')).toBe('heute')
    expect(relativeDay('2026-12-13', '2026-12-12')).toBe('morgen')
    expect(relativeDay('2026-12-15', '2026-12-12')).toBe('Dienstag')
  })
})
