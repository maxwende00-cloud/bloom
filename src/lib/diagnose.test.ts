import { describe, expect, it } from 'vitest'
import { diagnose, SYMPTOMS } from './diagnose'
import { getSpecies, species } from '../data/species'

const sp = (id: string) => getSpecies(id)!
const base = { soil: 'unknown' as const, light: 'unknown' as const, changes: [] }

describe('Was fehlt ihr?', () => {
  it('blames overwatering for yellow leaves in wet soil', () => {
    const r = diagnose(sp('efeutute'), { ...base, symptom: 'yellow', soil: 'wet' })
    expect(r.findings[0].cause).toBe('overwater')
    expect(r.findings[0].reasons).toContain('Die Erde ist nass.')
  })

  it('turns towards too little water when the soil is dry', () => {
    const r = diagnose(sp('efeutute'), { ...base, symptom: 'wilting', soil: 'dry' })
    expect(r.findings[0].cause).toBe('underwater')
    expect(r.findings.some((f) => f.cause === 'overwater')).toBe(false)
  })

  it("uses the plant's own problem list", () => {
    // Calatheas list brown tips from dry air or fluoride in tap water.
    const r = diagnose(sp('korbmarante'), { ...base, symptom: 'brown_tips' })
    expect(r.typical.length).toBeGreaterThan(0)
    expect(['humidity', 'tap_water']).toContain(r.findings[0].cause)
    expect(r.findings[0].reasons.some((x) => x.startsWith('Typisch für Korbmarante'))).toBe(true)
  })

  it('weighs the light answer and the plant’s light needs', () => {
    const r = diagnose(sp('zebra-korbmarante'), { ...base, symptom: 'scorched', light: 'sun' })
    expect(r.findings[0].cause).toBe('too_much_sun')
    const dark = diagnose(sp('efeutute'), { ...base, symptom: 'leggy', light: 'dark' })
    expect(dark.findings[0].cause).toBe('too_little_light')
  })

  it('does not blame light when the plant stands bright', () => {
    const r = diagnose(sp('efeutute'), { ...base, symptom: 'yellow', soil: 'wet', light: 'bright' })
    expect(r.findings.some((f) => f.cause === 'too_little_light')).toBe(false)
  })

  it('lists the plant’s pests for the pest symptom', () => {
    const r = diagnose(sp('monstera'), { ...base, symptom: 'pests' })
    expect(r.findings[0].cause).toBe('pests')
    expect(r.pests.length).toBeGreaterThan(0)
  })

  it('takes known facts about the plant into account', () => {
    const r = diagnose(sp('efeutute'), { ...base, symptom: 'yellow' }, { noDrainage: true })
    expect(r.findings[0].cause).toBe('overwater')
    expect(r.findings[0].reasons).toContain('Der Topf hat kein Abzugsloch.')
  })

  it('always returns at most three findings with tips, for every plant and symptom', () => {
    for (const s of species) {
      for (const sym of SYMPTOMS) {
        const r = diagnose(s, { ...base, symptom: sym.id })
        expect(r.findings.length).toBeLessThanOrEqual(3)
        for (const f of r.findings) expect(f.cause === 'normal' || f.tips.length > 0, `${s.id}/${sym.id}/${f.cause}`).toBe(true)
      }
    }
  })
})
