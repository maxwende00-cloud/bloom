import { describe, expect, it } from 'vitest'
import { milestones } from './diary'
import type { DiaryEntry } from '../db/db'

const leaf = (n: number, day: string): DiaryEntry => ({ id: `l${n}`, plantId: 'p', day, at: n, type: 'new_leaf' })

describe('milestones', () => {
  it('adds yearly anniversaries up to today', () => {
    const m = milestones('2024-06-01', [], '2026-12-12')
    expect(m.map((x) => [x.day, x.text])).toEqual([
      ['2025-06-01', '1 Jahr bei dir'],
      ['2026-06-01', '2 Jahre bei dir'],
    ])
  })
  it('has no anniversary in the first year', () => {
    expect(milestones('2026-03-01', [], '2026-12-12')).toEqual([])
  })
  it('counts new leaves at 1, 5 and 10', () => {
    const leaves = Array.from({ length: 10 }, (_, i) => leaf(i + 1, `2026-0${Math.min(9, i + 1)}-01`))
    const m = milestones('2026-11-01', leaves, '2026-12-12')
    expect(m.map((x) => x.text)).toEqual(['Erstes neues Blatt', '5. neues Blatt', '10. neues Blatt'])
    expect(m[2].day).toBe('2026-09-01')
  })
})
