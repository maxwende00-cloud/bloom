import { describe, expect, it } from 'vitest'
import { lightClass, suggestPlants, type OwnedForSuggest } from './suggest'
import { getSpecies, species } from '../data/species'

const own = (nickname: string, id: string): OwnedForSuggest => ({ nickname, species: getSpecies(id)! })

describe('Vorschläge', () => {
  it('groups light needs only by positive statements', () => {
    expect(lightClass(getSpecies('aloe')!)).toBe('sunny')
    expect(lightClass(getSpecies('weihnachtskaktus')!)).toBe('bright') // "volle Sonne bleicht"
    expect(lightClass(getSpecies('alpenveilchen')!)).toBe('bright') // "bei wenig Licht wird sie schwach"
    expect(lightClass(getSpecies('schusterpalme')!)).toBe('shady')
    expect(lightClass(getSpecies('efeutute')!)).toBe('shady')
  })

  it('suggests popular easy plants when the shelf is empty', () => {
    const s = suggestPlants(species, [], new Set(), undefined)
    expect(s.map((x) => x.species.id)).toEqual(['efeutute', 'gruenlilie', 'ufopflanze'])
    expect(s[0].reason).toMatch(/wenig Licht/)
  })

  it('matches plants to yours and names the buddy', () => {
    const owned = [own('Fern', 'schwertfarn'), own('Mia', 'gebetspflanze')]
    const s = suggestPlants(species, owned, new Set(), undefined)
    expect(s).toHaveLength(3)
    for (const x of s) {
      expect(owned.map((o) => o.species.id)).not.toContain(x.species.id)
      if (x.buddy) expect(x.reason).toContain(x.buddy)
    }
    expect(s.some((x) => x.buddy)).toBe(true)
  })

  it('never suggests owned, wished or (with pets) toxic plants, nor a cultivar of one you own', () => {
    const owned = [own('Didem', 'efeutute'), own('Mo', 'monstera'), own('Lu', 'gruenlilie')]
    const s = suggestPlants(species, owned, new Set(['ufopflanze']), 'cat')
    for (const x of s) {
      expect(['efeutute', 'monstera', 'gruenlilie', 'ufopflanze', 'monstera-thai-constellation']).not.toContain(x.species.id)
      expect(x.species.toxicToPets).toBe(false)
    }
  })

  it('varies the picks with the rotation', () => {
    const owned = [own('Fern', 'schwertfarn'), own('Mia', 'gebetspflanze')]
    const a = suggestPlants(species, owned, new Set(), undefined, 0).map((x) => x.species.id).join()
    const b = suggestPlants(species, owned, new Set(), undefined, 1).map((x) => x.species.id).join()
    expect(a).not.toBe(b)
  })
  it('words the three ideas differently', () => {
    const owned = [own('Fern', 'schwertfarn'), own('Mia', 'gebetspflanze'), own('Didem', 'efeutute')]
    for (let r = 0; r < 10; r++) {
      const reasons = suggestPlants(species, owned, new Set(), undefined, r).map((x) => x.reason.replace(/^\S+/, ''))
      expect(new Set(reasons).size, reasons.join(' | ')).toBe(reasons.length)
    }
  })
  it('shows a fresh set on every refresh, with an empty or a full shelf', () => {
    const ids = (owned: OwnedForSuggest[], r: number) => suggestPlants(species, owned, new Set(), undefined, r).map((x) => x.species.id)
    // Empty shelf: popular picks rotate instead of staying the same.
    expect(ids([], 0)).not.toEqual(ids([], 1))
    expect(ids([], 1)).toHaveLength(3)
    // Full shelf: the next set shares no plant with the previous one.
    const owned = [own('Fern', 'schwertfarn'), own('Mia', 'gebetspflanze'), own('Didem', 'efeutute')]
    const a = ids(owned, 0)
    const b = ids(owned, 1)
    expect(b).toHaveLength(3)
    expect(a.filter((x) => b.includes(x))).toEqual([])
  })
})
