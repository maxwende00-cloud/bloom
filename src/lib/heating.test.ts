import { describe, expect, it } from 'vitest'
import { heatingNotes } from './heating'
import { getSpecies } from '../data/species'
import type { Plant } from '../db/db'

const plant = (speciesId: string, extra: Partial<Plant>): Plant => ({
  id: 'p', speciesId, nickname: 'X', roomId: 'r', pot: { sizeCm: 14, material: 'plastic', drainage: true },
  acquiredOn: '2026-01-01', learnedFactor: 1, createdAt: 0, ...extra,
})

describe('Heizungszeit', () => {
  it('says nothing in summer or for plants away from window and radiator', () => {
    expect(heatingNotes(plant('gebetspflanze', { nearRadiator: true }), getSpecies('gebetspflanze')!, '2026-07-01')).toEqual([])
    expect(heatingNotes(plant('gebetspflanze', {}), getSpecies('gebetspflanze')!, '2026-12-13')).toEqual([])
  })

  it('warns humidity lovers next to the radiator', () => {
    const [n] = heatingNotes(plant('gebetspflanze', { nearRadiator: true }), getSpecies('gebetspflanze')!, '2026-12-13')
    expect(n.kind).toBe('radiator')
    expect(n.text).toMatch(/hohe Luftfeuchte/)
  })

  it('reassures plants whose source says heating air is fine', () => {
    const [n] = heatingNotes(plant('elefantenfuss', { nearRadiator: true }), getSpecies('elefantenfuss')!, '2026-12-13')
    expect(n.text).toMatch(/gut mit Heizungsluft/)
  })

  it('names the minimum temperature on a cold windowsill', () => {
    const s = getSpecies('schwertfarn')!
    const [n] = heatingNotes(plant('schwertfarn', { onWindowsill: true }), s, '2026-12-13')
    expect(n.kind).toBe('sill')
    if (s.tempMinC != null) expect(n.text).toContain(`${s.tempMinC} °C`)
  })
})
