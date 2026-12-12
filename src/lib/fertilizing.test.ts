import { describe, expect, it } from 'vitest'
import raw from '../../data/plants.json'
import { fertPlans, type FertPlan } from '../data/fertilize'
import { fertStatus, inGrowingSeason, seasonStart } from './fertilizing'

const general: FertPlan = { kind: 'interval', days: 45, source: '' }
const slowRelease: FertPlan = { kind: 'season-start', source: '', note: '' }

describe('fertilizer plans', () => {
  it('has a plan for every plant in plants.json', () => {
    const missing = raw.plants.filter((p) => !fertPlans[p.fertilize]).map((p) => p.id)
    expect(missing).toEqual([])
  })
  it('keeps "1-2 times a year" at no more than two reminders per season', () => {
    const p = fertPlans['balanced liquid fertilizer 1-2 times a year']
    expect(p.kind === 'interval' && Math.floor(182 / p.days) + 1).toBeLessThanOrEqual(2)
  })
})

describe('season', () => {
  it('runs April to September', () => {
    expect(inGrowingSeason('2026-03-31')).toBe(false)
    expect(inGrowingSeason('2026-04-01')).toBe(true)
    expect(inGrowingSeason('2026-09-30')).toBe(true)
    expect(inGrowingSeason('2026-10-01')).toBe(false)
  })
  it('knows the next season start', () => {
    expect(seasonStart('2026-12-12')).toBe('2027-04-01')
    expect(seasonStart('2026-02-01')).toBe('2026-04-01')
    expect(seasonStart('2026-06-15')).toBe('2026-04-01')
  })
})

describe('status', () => {
  it('pauses in winter', () => {
    expect(fertStatus({ plan: general, lastFertilizedOn: '2026-09-01' }, '2026-12-12')).toEqual({ state: 'paused', resumesOn: '2027-04-01' })
  })
  it('is due on April 1 after the winter break', () => {
    const s = fertStatus({ plan: general, lastFertilizedOn: '2025-09-10' }, '2026-04-03')
    expect(s).toMatchObject({ state: 'active', dueOn: '2026-04-01', isDue: true, reason: 'season-start' })
  })
  it('follows the interval within the season', () => {
    const s = fertStatus({ plan: general, lastFertilizedOn: '2026-05-01' }, '2026-05-20')
    expect(s).toMatchObject({ state: 'active', dueOn: '2026-06-15', isDue: false, daysUntil: 26 })
  })
  it('asks right away when nothing is logged yet', () => {
    expect(fertStatus({ plan: general }, '2026-06-10')).toMatchObject({ state: 'active', dueOn: '2026-06-10', isDue: true, reason: 'unknown' })
  })
  it('stops when the next date falls after September', () => {
    expect(fertStatus({ plan: general, lastFertilizedOn: '2026-09-01' }, '2026-09-05')).toEqual({ state: 'season-done', resumesOn: '2027-04-01' })
  })
  it('honours "später"', () => {
    const s = fertStatus({ plan: general, lastFertilizedOn: '2026-05-01', snoozedUntil: '2026-06-20' }, '2026-06-16')
    expect(s).toMatchObject({ dueOn: '2026-06-20', isDue: false, reason: 'snoozed' })
  })
  it('reminds slow-release plants once per season', () => {
    expect(fertStatus({ plan: slowRelease }, '2026-06-10')).toMatchObject({ state: 'active', dueOn: '2026-06-10', isDue: true, reason: 'unknown' })
    expect(fertStatus({ plan: slowRelease, lastFertilizedOn: '2025-04-05' }, '2026-04-10')).toMatchObject({ dueOn: '2026-04-01', reason: 'season-start' })
    expect(fertStatus({ plan: slowRelease, lastFertilizedOn: '2026-04-10' }, '2026-07-01')).toEqual({ state: 'season-done', resumesOn: '2027-04-01' })
  })
})
