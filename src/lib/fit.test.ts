import { describe, expect, it } from 'vitest'
import { checkFit, maxSizeCm } from './fit'
import { getSpecies, type Species } from '../data/species'

const sp = (id: string) => getSpecies(id) as Species
const own = (nickname: string, id: string) => ({ nickname, species: sp(id) })

describe('Passt das zu mir?', () => {
  it('warns about toxic plants when pets live here', () => {
    const r = checkFit(sp('monstera'), [], 'cat')
    expect(r.tone).toBe('warn')
    expect(r.items[0].text).toContain('deine Katze')
  })

  it('asks about pets when unknown, and only informs when there are none', () => {
    expect(checkFit(sp('monstera'), [], undefined).items[0]).toMatchObject({ tone: 'warn', text: expect.stringContaining('Profil') })
    expect(checkFit(sp('monstera'), [], 'none').items[0]).toMatchObject({ tone: 'info' })
  })

  it('praises pet-safe plants for pet owners', () => {
    expect(checkFit(sp('gruenlilie'), [], 'dog').items[0]).toMatchObject({ tone: 'good', text: expect.stringContaining('deinen Hund') })
  })

  it('finds plants with the same watering rule', () => {
    // Monstera and its cultivar Thai Constellation both use "top_third".
    const r = checkFit(sp('monstera-thai-constellation'), [own('Frida', 'monstera')], 'none')
    expect(r.items.some((i) => i.tone === 'good' && i.text.includes('Frida'))).toBe(true)
  })

  it('warns when nothing on the shelf needs high humidity', () => {
    const r = checkFit(sp('korbmarante'), [own('Zami', 'gluecksfeder')], 'none')
    expect(r.items).toContainEqual({ tone: 'warn', text: 'Braucht hohe Luftfeuchtigkeit. Davon hast du bisher keine Pflanze.' })
    expect(r.headline).toBe('Braucht hohe Luftfeuchtigkeit. Davon hast du bisher keine Pflanze.')
  })

  it('mentions plants you already own and big sizes', () => {
    const r = checkFit(sp('gummibaum'), [own('Gustav', 'gummibaum')], 'none')
    expect(r.items.map((i) => i.text)).toEqual(expect.arrayContaining(['Gummibaum steht schon in deinem Regal: Gustav.', 'Kann im Zimmer bis 300 cm groß werden.']))
  })

  it('says so when the source has no pet information', () => {
    expect(checkFit(sp('kroton'), [], 'cat').items[0]).toEqual({ tone: 'info', text: 'Ob sie für Haustiere giftig ist, sagt die Quelle nicht.' })
  })

  it('reads the largest size from the text', () => {
    expect(maxSizeCm('60–300')).toBe(300)
    expect(maxSizeCm('Ranke 180–240+')).toBe(240)
    expect(maxSizeCm('im Zimmer kompakt')).toBeUndefined()
  })
})
