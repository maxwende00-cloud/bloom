import { describe, expect, it } from 'vitest'
import raw from '../../data/plants.json'
import de from '../../data/plants.de.json'
import { getSpecies, searchSpecies, species } from './species'

type Raw = (typeof raw.plants)[number] & { cultivar_of?: string; de: { problems: string[]; light: string; water_rule: string; fertilize: string } }
const plants = raw.plants as Raw[]
const levels = Object.keys(raw.dryness_check_levels)

describe('plant data', () => {
  it('has 100 plants with unique ids and Latin names', () => {
    expect(plants).toHaveLength(100)
    expect(new Set(plants.map((p) => p.id)).size).toBe(100)
    expect(new Set(plants.map((p) => p.name_latin)).size).toBe(100)
  })

  it('cites an approved source page for every plant (NC State, or Missouri Botanical Garden)', () => {
    const approved = /^https:\/\/(plants\.ces\.ncsu\.edu\/plants\/[a-z0-9-]+\/|www\.missouribotanicalgarden\.org\/PlantFinder\/PlantFinderDetails\.aspx\?taxonid=\d+)$/
    for (const p of plants) expect(p.source, p.id).toMatch(approved)
  })

  it('has German text for every plant, with matching problem lists', () => {
    for (const p of plants) {
      expect(p.de.light && p.de.water_rule && p.de.fertilize, p.id).toBeTruthy()
      expect(p.de.problems.length, p.id).toBe(p.problems.length)
    }
  })

  it('uses only known dryness levels, humidity and growth values', () => {
    for (const p of plants) {
      expect(levels, p.id).toContain(p.dryness_check)
      if (p.humidity !== null) expect(Object.keys(de.humidity), p.id).toContain(p.humidity)
      if (p.growth_rate !== null) expect(Object.keys(de.growth_rate), p.id).toContain(p.growth_rate)
    }
  })

  it('has a German name for every pest', () => {
    const missing = plants.flatMap((p) => p.pests).filter((x) => !(x in de.pests))
    expect(missing).toEqual([])
  })

  it('keeps the reminder estimates plausible', () => {
    for (const p of plants) {
      const { summer, winter } = p.start_interval_days
      expect(summer, p.id).toBeGreaterThan(0)
      expect(winter, p.id).toBeGreaterThan(0)
    }
  })

  it('links cultivar entries to an existing species entry', () => {
    for (const p of plants.filter((x) => x.cultivar_of)) expect(getSpecies(p.cultivar_of!), p.id).toBeDefined()
  })

  it('lists Thai Constellation as a Monstera deliciosa cultivar', () => {
    expect(getSpecies('monstera')?.cultivars).toContain("'Thai Constellation'")
    expect(getSpecies('monstera-thai-constellation')?.nameLatin).toBe("Monstera deliciosa 'Thai Constellation'")
  })
})

describe('search', () => {
  it('finds plants by old Latin names and other German names', () => {
    // Both former Sansevierias: Bogenhanf (S. trifasciata) and Dracaena angolensis (S. cylindrica).
    expect(searchSpecies('Sansevieria').map((s) => s.id)).toEqual(expect.arrayContaining(['bogenhanf', 'zylinder-bogenhanf']))
    expect(searchSpecies('Saintpaulia').map((s) => s.id)).toEqual(['usambaraveilchen'])
    expect(searchSpecies('Dypsis').map((s) => s.id)).toEqual(['goldfruchtpalme'])
    expect(searchSpecies('friedenslilie').map((s) => s.id)).toEqual(['einblatt'])
    expect(searchSpecies('thai').map((s) => s.id)).toEqual(['monstera-thai-constellation'])
  })

  it('sorts the Lexikon by German name', () => {
    const names = species.map((s) => s.nameDe)
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'de')))
  })
})

describe('botanical name typesetting', async () => {
  const { latinParts } = await import('../components/Latin')
  it('keeps cultivar names, var. and × upright', () => {
    expect(latinParts("Monstera deliciosa 'Thai Constellation'")).toEqual([
      { text: 'Monstera deliciosa', italic: true },
      { text: " 'Thai Constellation'", italic: false },
    ])
    expect(latinParts('Dracaena reflexa var. angustifolia').map((p) => p.italic)).toEqual([true, false, true])
    expect(latinParts('Alocasia × mortfontanensis').map((p) => p.text)).toEqual(['Alocasia', ' ×', ' mortfontanensis'])
  })
  it('gives every plant a short German portrait', () => {
    for (const s of species) {
      expect(s.about, s.id).toMatch(/\S/)
      expect(s.about.length, s.id).toBeLessThan(400)
    }
  })
  it('names only known propagation methods, and has a guide for every cutting method used', async () => {
    const { METHOD_ORDER, CUTTING_METHODS, methodSteps } = await import('./propagation')
    for (const s of species) {
      if (s.propagation === null) continue
      expect(s.propagation.length, s.id).toBeGreaterThan(0)
      for (const m of s.propagation) {
        expect(METHOD_ORDER, s.id).toContain(m)
        if (CUTTING_METHODS.has(m)) expect(methodSteps[m], m).toBeDefined()
      }
    }
    expect(getSpecies('efeutute')?.propagation).toEqual(['stem_cutting'])
  })
})
