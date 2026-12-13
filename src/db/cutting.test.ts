import { describe, expect, it } from 'vitest'
import { isRooting, type Plant } from './db'
import { waterState } from './watering'
import { fertStatusOf } from './fertilizing'
import { rootingDays } from './cutting'

const base: Plant = {
  id: 'p', speciesId: 'efeutute', nickname: 'Mini', roomId: 'r', pot: { sizeCm: 9, material: 'glass', drainage: true },
  acquiredOn: '2026-12-01', learnedFactor: 1, createdAt: 0,
}

describe('Ableger', () => {
  it('has no watering or fertilizer reminders while it roots', () => {
    const rooting: Plant = { ...base, origin: 'cutting', cutting: { medium: 'water', takenOn: '2026-12-01' } }
    expect(isRooting(rooting)).toBe(true)
    expect(waterState(rooting)).toBeUndefined()
    expect(fertStatusOf(rooting, '2026-06-10')).toBeUndefined()
  })

  it('gets normal care once it has roots', () => {
    const rooted: Plant = { ...base, origin: 'cutting', cutting: { medium: 'soil', takenOn: '2026-11-01', rootedOn: '2026-12-01' } }
    expect(isRooting(rooted)).toBe(false)
    expect(waterState(rooted)).toBeDefined()
    expect(isRooting(base)).toBe(false)
  })

  it('counts rooting days', () => {
    expect(rootingDays('2026-12-01', '2026-12-13')).toBe(12)
    expect(rootingDays('2026-12-13', '2026-12-13')).toBe(0)
  })
})
