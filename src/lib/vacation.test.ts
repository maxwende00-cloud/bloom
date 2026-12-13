import { describe, expect, it } from 'vitest'
import { isValidTrip, planPlant, planTrip, prepDay, tripLength, tripPhase, visitDays, type PlanInput } from './vacation'

const plastic = { sizeCm: 17, material: 'plastic' as const, drainage: true }
const plant = (id: string, summer: number, winter: number, extra: Partial<PlanInput> = {}): PlanInput => ({
  id, start: { summer, winter }, pot: plastic, learnedFactor: 1, checkFirst: false, ...extra,
})

// 20.–31. Dezember: mitten im Winter, keine Übergangszeit.
const trip = { from: '2026-12-20', to: '2026-12-31' }

describe('vacation plan', () => {
  it('counts the trip and the watering day before', () => {
    expect(tripLength(trip)).toBe(12)
    expect(prepDay(trip)).toBe('2026-12-19')
  })

  it('lets plants with a long winter interval manage alone', () => {
    const p = planPlant(plant('aloe', 14, 21), trip)
    expect(p.visits).toEqual([])
    expect(p.nextDue).toBe('2027-01-09') // 19.12. + 21
    expect(p.spareDays).toBe(8) // home on 1.1., due on 9.1.
  })

  it('schedules sitter visits for thirsty plants, restarting the interval at each visit', () => {
    const p = planPlant(plant('farn', 4, 5), trip)
    expect(p.visits).toEqual(['2026-12-24', '2026-12-29'])
  })

  it('uses pot and learned factors', () => {
    // 7 × 0.85 (Terrakotta) ≈ 6 days
    const terracotta = planPlant(plant('a', 7, 7, { pot: { ...plastic, material: 'terracotta' } }), trip)
    expect(terracotta.visits[0]).toBe('2026-12-25')
    // 10 × 1.3 = 13 days: lasts the trip
    const learned = planPlant(plant('b', 10, 10, { learnedFactor: 1.3 }), trip)
    expect(learned.visits).toEqual([])
  })

  it('a plant due exactly on the last day away needs a visit', () => {
    const p = planPlant(plant('x', 12, 12), trip) // 19.12. + 12 = 31.12.
    expect(p.visits).toEqual(['2026-12-31'])
  })

  it('splits and sorts, and groups visit days', () => {
    const plan = planTrip([plant('aloe', 14, 21), plant('farn', 4, 5), plant('einblatt', 7, 7)], trip)
    expect(plan.alone.map((p) => p.id)).toEqual(['aloe'])
    expect(plan.needHelp.map((p) => p.id)).toEqual(['farn', 'einblatt'])
    expect(visitDays(plan.needHelp)).toEqual([
      { day: '2026-12-24', plantIds: ['farn'] },
      { day: '2026-12-26', plantIds: ['einblatt'] },
      { day: '2026-12-29', plantIds: ['farn'] },
    ])
  })

  it('knows the phase of the trip', () => {
    expect(tripPhase(trip, '2026-12-13')).toBe('upcoming')
    expect(tripPhase(trip, '2026-12-20')).toBe('away')
    expect(tripPhase(trip, '2026-12-31')).toBe('away')
    expect(tripPhase(trip, '2027-01-01')).toBe('back')
    expect(tripPhase(trip, '2027-01-03')).toBe('back')
    expect(tripPhase(trip, '2027-01-04')).toBe('over')
  })

  it('validates the dates', () => {
    expect(isValidTrip('2026-12-20', '2026-12-31', '2026-12-13')).toBeNull()
    expect(isValidTrip('2026-12-20', '2026-12-10', '2026-12-13')).toMatch(/vor dem ersten/)
    expect(isValidTrip('2026-11-01', '2026-11-05', '2026-12-13')).toMatch(/vorbei/)
    expect(isValidTrip('', '2026-12-31', '2026-12-13')).toMatch(/beide/)
  })
})
