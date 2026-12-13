/**
 * "Passt das zu mir?": compares a wished species with your plants and household.
 * Uses only facts from the species data (toxicity, watering rule, humidity, minimum
 * temperature, indoor size); no invented care data. Light matching comes with the
 * room plan in v2.
 */
import type { Species } from '../data/species'
import type { Pets } from './settings'

export type FitTone = 'good' | 'warn' | 'info'

export interface FitItem {
  tone: FitTone
  text: string
}

export interface FitResult {
  items: FitItem[]
  /** warn if anything needs attention, good if something matches, info otherwise. */
  tone: FitTone
  /** One line for the list card. */
  headline: string
}

export interface OwnedPlant {
  nickname: string
  species: Species
}

const petWord: Record<Exclude<Pets, 'none'>, string> = {
  cat: 'deine Katze',
  dog: 'deinen Hund',
  both: 'deine Katze und deinen Hund',
}

const isHighHumidity = (s: Species) => s.humidity?.startsWith('hoch') ?? false

/** Largest number in a size text like "60-300" or "Ranke 180–240+". */
export function maxSizeCm(size: string): number | undefined {
  const nums = size.match(/\d+/g)?.map(Number)
  return nums?.length ? Math.max(...nums) : undefined
}

function names(list: OwnedPlant[], max = 2): string {
  const n = list.slice(0, max).map((p) => p.nickname)
  return list.length > max ? `${n.join(', ')} und weiteren` : n.join(' und ')
}

export function checkFit(wish: Species, owned: OwnedPlant[], pets: Pets | undefined): FitResult {
  const items: FitItem[] = []

  // 1. Pets
  if (wish.petToxicity.disputed) {
    if (pets !== 'none') items.push({ tone: 'warn', text: 'Bei der Giftigkeit für Haustiere sind sich die Quellen uneins. Vorsichtshalber außer Reichweite stellen.' })
  } else if (wish.toxicToPets) {
    if (pets && pets !== 'none') items.push({ tone: 'warn', text: `Giftig für Haustiere: nichts für ${petWord[pets]}, oder nur außer Reichweite.` })
    else if (pets === 'none') items.push({ tone: 'info', text: 'Giftig für Haustiere. Bei dir sind keine Tiere eingetragen.' })
    else items.push({ tone: 'warn', text: 'Giftig für Haustiere. Leben Tiere bei dir? Trag es im Profil ein.' })
  } else if (wish.toxicToPets === false && pets && pets !== 'none') {
    items.push({ tone: 'good', text: `Ungiftig für Haustiere, also okay für ${petWord[pets]}.` })
  } else if (wish.toxicToPets === null && pets !== 'none') {
    items.push({ tone: 'info', text: 'Ob sie für Haustiere giftig ist, sagen die Quellen nicht.' })
  }

  // 2. Already owned
  const same = owned.filter((p) => p.species.id === wish.id)
  if (same.length) items.push({ tone: 'info', text: `${wish.nameDe} steht schon in deinem Regal: ${names(same)}.` })

  // 3. Watering rule
  const others = owned.filter((p) => p.species.id !== wish.id)
  const sameRule = others.filter((p) => p.species.drynessCheck === wish.drynessCheck)
  if (sameRule.length) {
    items.push({ tone: 'good', text: `Gleiche Gießregel wie ${names(sameRule)}: ${wish.drynessShort}.` })
  } else if (others.length) {
    items.push({ tone: 'info', text: `Neue Gießregel für dein Regal: ${wish.drynessShort}.` })
  }

  // 4. Humidity
  if (isHighHumidity(wish)) {
    const humid = owned.filter((p) => isHighHumidity(p.species))
    if (humid.length) items.push({ tone: 'good', text: `Braucht hohe Luftfeuchtigkeit wie ${names(humid)}.` })
    else items.push({ tone: 'warn', text: 'Braucht hohe Luftfeuchtigkeit. Davon hast du bisher keine Pflanze.' })
  } else if (wish.humidity === 'niedrig') {
    items.push({ tone: 'good', text: 'Kommt mit trockener Luft zurecht.' })
  }

  // 5. Warmth
  if (wish.tempMinC !== null && wish.tempMinC >= 16) {
    items.push({ tone: 'info', text: `Mag es warm: nicht unter ${wish.tempMinC} °C.` })
  }

  // 6. Size
  const size = wish.sizeText ? maxSizeCm(wish.sizeText) : undefined
  if (size !== undefined && size >= 200) items.push({ tone: 'info', text: `Kann im Zimmer bis ${size} cm groß werden.` })

  const tone: FitTone = items.some((i) => i.tone === 'warn') ? 'warn' : items.some((i) => i.tone === 'good') ? 'good' : 'info'
  const first = items.find((i) => i.tone === tone) ?? items[0]
  const headline =
    tone === 'warn' ? first.text
    : tone === 'good' ? `Passt zu dir: ${first.text}`
    : first ? first.text : 'Noch nichts zu vergleichen.'

  return { items, tone, headline }
}
