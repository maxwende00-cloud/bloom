import { describe, expect, it } from 'vitest'
import { diagnose, SYMPTOMS } from './diagnose'
import { getSpecies, species } from '../data/species'

const sp = (id: string) => getSpecies(id)!
const base = { soil: 'unknown' as const, light: 'unknown' as const, changes: [] }

describe('Was fehlt ihr?', () => {
  it('blames overwatering for yellow leaves in wet soil', () => {
    const r = diagnose(sp('efeutute'), { ...base, symptoms: ['yellow'], soil: 'wet' })
    expect(r.findings[0].cause).toBe('overwater')
    expect(r.findings[0].reasons).toContain('Die Erde ist nass.')
  })

  it('turns towards too little water when the soil is dry', () => {
    const r = diagnose(sp('efeutute'), { ...base, symptoms: ['wilting'], soil: 'dry' })
    expect(r.findings[0].cause).toBe('underwater')
    expect(r.findings.some((f) => f.cause === 'overwater')).toBe(false)
  })

  it("uses the plant's own problem list", () => {
    // Calatheas list brown tips from dry air or fluoride in tap water.
    const r = diagnose(sp('korbmarante'), { ...base, symptoms: ['brown_tips'] })
    expect(r.typical.length).toBeGreaterThan(0)
    expect(['humidity', 'tap_water']).toContain(r.findings[0].cause)
    expect(r.findings[0].reasons.some((x) => x.startsWith('Typisch für Korbmarante'))).toBe(true)
  })

  it('weighs the light answer and the plant’s light needs', () => {
    const r = diagnose(sp('zebra-korbmarante'), { ...base, symptoms: ['scorched'], light: 'sun' })
    expect(r.findings[0].cause).toBe('too_much_sun')
    const dark = diagnose(sp('efeutute'), { ...base, symptoms: ['leggy'], light: 'dark' })
    expect(dark.findings[0].cause).toBe('too_little_light')
  })

  it('does not blame light when the plant stands bright', () => {
    const r = diagnose(sp('efeutute'), { ...base, symptoms: ['yellow'], soil: 'wet', light: 'bright' })
    expect(r.findings.some((f) => f.cause === 'too_little_light')).toBe(false)
  })

  it('lists the plant’s pests for the pest symptom', () => {
    const r = diagnose(sp('monstera'), { ...base, symptoms: ['pests'] })
    expect(r.findings[0].cause).toBe('pests')
    expect(r.pests.length).toBeGreaterThan(0)
  })

  it('takes known facts about the plant into account', () => {
    const r = diagnose(sp('efeutute'), { ...base, symptoms: ['yellow'] }, { noDrainage: true })
    expect(r.findings[0].cause).toBe('overwater')
    expect(r.findings[0].reasons).toContain('Der Topf hat kein Abzugsloch.')
  })

  it('always returns at most three findings with tips, for every plant and symptom', () => {
    for (const s of species) {
      for (const sym of SYMPTOMS) {
        const r = diagnose(s, { ...base, symptoms: [sym.id] })
        expect(r.findings.length).toBeLessThanOrEqual(3)
        for (const f of r.findings) expect(f.cause === 'normal' || f.tips.length > 0, `${s.id}/${sym.id}/${f.cause}`).toBe(true)
      }
    }
  })

  it('ranks the cause that explains several symptoms first', () => {
    const r = diagnose(sp('efeutute'), { ...base, symptoms: ['yellow', 'mushy'] })
    expect(r.findings[0].cause).toBe('overwater')
    expect(r.findings[0].explains).toEqual(['Gelbe Blätter', 'Matschiger Stängel oder fauliger Geruch'])
  })

  it('reads brown tips with curled leaves as dry air', () => {
    const r = diagnose(sp('efeutute'), { ...base, symptoms: ['brown_tips', 'curling'] })
    expect(r.findings[0].cause).toBe('humidity')
  })

  it('reads dropping leaves with a pale colour as too little light', () => {
    const r = diagnose(sp('efeutute'), { ...base, symptoms: ['dropping', 'faded'] })
    expect(r.findings[0].cause).toBe('too_little_light')
  })

  it('takes at most three symptoms and lists pests when they are among them', () => {
    const r = diagnose(sp('monstera'), { ...base, symptoms: ['yellow', 'spots', 'wilting', 'pests'] })
    expect(r.pests).toEqual([])
    const p = diagnose(sp('monstera'), { ...base, symptoms: ['yellow', 'pests'] })
    expect(p.pests.length).toBeGreaterThan(0)
  })
})
