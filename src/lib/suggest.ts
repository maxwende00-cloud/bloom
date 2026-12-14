/**
 * "Vielleicht auch was für dich?": three plant ideas for the Wunschliste.
 * With plants on the shelf: Lexikon plants you don't own or wish for yet, matched to one of your
 * plants by the same watering rhythm, a liking for humid air, or a similar light need. Without
 * (enough) plants: well-known easy picks. Every reason only states what the data says; the tone is
 * playful, the facts are not invented. Pet owners never get plants that a source calls toxic.
 */
import type { Pets } from './settings'
import type { Species } from '../data/species'

export type LightClass = 'sunny' | 'shady' | 'bright'

/** Rough light group from the source's light text. */
export function lightClass(s: Pick<Species, 'light'>): LightClass {
  const t = s.light.toLowerCase()
  // Only positive statements count: "volle Sonne bleicht" or "bei zu wenig Licht wird sie schwach" do not.
  if (/volle sonne( bis|,| \(| gibt)|sonnig|etwas direkter? sonne/.test(t)) return 'sunny'
  if (/^wenig licht|(verträgt|übersteht|wächst auch bei|braucht)[^;]*wenig[^;]*licht|(verträgt|übersteht)[^;]*schatten|tiefe[nr]? schatten|bis (tiefer )?schatten|^halbschatten$/.test(t)) return 'shady'
  return 'bright'
}

export interface OwnedForSuggest {
  nickname: string
  species: Species
}

export interface Suggestion {
  species: Species
  /** One playful, data-backed sentence. */
  reason: string
  /** The plant on your shelf it was matched with, if any. */
  buddy?: string
  /** Extra little tags, e.g. "ungiftig". */
  tags: string[]
}

const humid = (s: Species) => Boolean(s.humidity?.startsWith('hoch'))

/** Easy, well-known picks for an empty or small shelf, each with a line backed by its data. */
export const POPULAR: { id: string; reason: string }[] = [
  { id: 'efeutute', reason: 'Der Klassiker unter den Rankpflanzen: hält auch lange Zeit mit wenig Licht durch.' },
  { id: 'gruenlilie', reason: 'Bringt den Nachwuchs gleich mit: An langen Ausläufern wachsen kleine Kindel zum Weiterverschenken.' },
  { id: 'ufopflanze', reason: 'Runde Blätter wie kleine Ufos, und sie bildet Kindel, mit denen du Freunde beglücken kannst.' },
  { id: 'bogenhanf', reason: 'Kommt sogar mit sehr wenig Licht aus: ideal für die Ecke, in der sonst nichts wächst.' },
  { id: 'schusterpalme', reason: 'Ihr englischer Spitzname heißt „Gusseisenpflanze“, so robust ist sie, sogar im Schatten.' },
  { id: 'monstera', reason: 'Die mit den Löchern: In der Natur klettert sie bis zu 20 m hoch, bei dir bleibt sie bei etwa 2 m.' },
  { id: 'geldbaum', reason: 'Wächst mit den Jahren zu einem kleinen Baum, und aus einem einzigen Blatt wird leicht eine neue Pflanze.' },
  { id: 'kentia', reason: 'Sehr robust: verträgt wenig Licht, Heizungsluft und Trockenheit.' },
]

interface Match { score: number; kind: string; variants: string[]; buddy: string }


function bestMatch(c: Species, owned: OwnedForSuggest[]): Match | null {
  let best: Match | null = null
  for (const o of owned) {
    const s = o.species
    const n = o.nickname
    const options: Match[] = []
    if (c.drynessCheck === s.drynessCheck) {
      options.push({ score: 3, buddy: n, kind: 'water', variants: [
        `${c.nameDe} und ${n} trinken im gleichen Takt: ein Gießgang, zwei zufriedene Pflanzen.`,
        `Gießbuddy gefunden: ${c.nameDe} mag es mit dem Wasser genau wie ${n}. Die zwei könnten sich eine Gießkanne teilen.`,
        `${n} bekommt Gesellschaft im gleichen Gießrhythmus. Weniger Grübeln, mehr Gießen.`,
      ] })
    }
    if (humid(c) && humid(s)) {
      options.push({ score: 3, buddy: n, kind: 'humid', variants: [
        `Liebt feuchte Luft genau wie ${n}. Stell sie zusammen, dann machen sie sich ihr eigenes kleines Dschungelklima.`,
        `Noch ein Fan von feuchter Luft: Neben ${n} entsteht eine kleine Regenwald-WG.`,
        `${c.nameDe} hat es so gern feucht wie ${n}. Zusammen gestellt, halten die beiden die Luft um sich herum feuchter.`,
      ] })
    }
    const lc = lightClass(c)
    if (lc === lightClass(s)) {
      const text = lc === 'sunny'
        ? `Gehört wie ${n} zum Sonnenanbeter-Club: am liebsten hell und mit etwas Sonne.`
        : lc === 'shady'
          ? `Kommt wie ${n} auch mit einer schattigeren Ecke klar. Die zwei teilen sich gern den ruhigen Platz.`
          : `Teilt sich gern einen hellen Platz ohne pralle Sonne mit ${n}.`
      const text2 = lc === 'sunny'
        ? `${c.nameDe} und ${n} sind beide Sonnenkinder: Ein heller Platz mit etwas Sonne macht beide glücklich.`
        : lc === 'shady'
          ? `Auch ${c.nameDe} braucht keinen Logenplatz am Fenster, genau wie ${n}.`
          : `${c.nameDe} und ${n} mögen beide helles Licht, aber keine pralle Sonne.`
      options.push({ score: 2, buddy: n, kind: 'light', variants: [text, text2] })
    }
    const score = options.reduce((sum, m) => sum + m.score, 0)
    if (options.length && (!best || score > best.score)) best = { ...options[0], score }
  }
  return best
}

export function suggestPlants(
  all: Species[],
  owned: OwnedForSuggest[],
  wishedIds: Set<string>,
  pets: Pets | undefined,
  /** Varies the picks from day to day (e.g. the day number). */
  rotate = 0,
  count = 3,
): Suggestion[] {
  const ownedIds = new Set(owned.map((o) => o.species.id))
  const withPets = Boolean(pets && pets !== 'none')
  const allowed = (s: Species) =>
    !ownedIds.has(s.id) && !wishedIds.has(s.id) && !(withPets && s.toxicToPets !== false) &&
    // A cultivar of a plant you have, or the other way round, is no news.
    !(s.cultivarOf && ownedIds.has(s.cultivarOf)) && !owned.some((o) => o.species.cultivarOf === s.id)
  const tagsOf = (s: Species) => (s.toxicToPets === false ? ['ungiftig für Haustiere'] : [])

  // Candidate pool: plants matched to yours (best first), then popular easy picks.
  type Candidate = { s: Species; m?: Match; popular?: string }
  const pool: Candidate[] = []
  if (owned.length >= 2) {
    const scored = all
      .filter(allowed)
      .map((s) => ({ s, m: bestMatch(s, owned) }))
      .filter((x): x is { s: Species; m: Match } => x.m !== null)
      .sort((a, b) => b.m.score - a.m.score || a.s.nameDe.localeCompare(b.s.nameDe, 'de'))
    // Take turns between your plants (best match first for each), so neighbouring ideas pair
    // with different plants of yours and any window of three is varied.
    const byBuddy = new Map<string, Candidate[]>()
    for (const c of scored.slice(0, Math.max(count * 4, 12))) {
      const list = byBuddy.get(c.m.buddy) ?? []
      list.push(c)
      byBuddy.set(c.m.buddy, list)
    }
    const queues = [...byBuddy.values()]
    while (queues.some((q) => q.length)) for (const q of queues) if (q.length) pool.push(q.shift()!)
  }
  // Popular picks fill a small pool, so every refresh still has something new to show.
  if (pool.length < count * 3) {
    for (const p of POPULAR) {
      const s = all.find((x) => x.id === p.id)
      if (s && allowed(s) && !pool.some((c) => c.s.id === s.id)) pool.push({ s, popular: p.reason })
    }
  }
  if (!pool.length) return []

  // Each step (a new day or a tap on refresh) moves on by a whole set of ideas.
  const start = ((rotate * count) % pool.length + pool.length) % pool.length
  const ring = [...pool.slice(start), ...pool.slice(0, start)]

  const result: Suggestion[] = []
  const kindCount: Record<string, number> = {}
  for (const { s: sp, m, popular } of ring.slice(0, count)) {
    if (m) {
      // Repeated kinds of match get the next phrasing.
      const n = kindCount[m.kind] ?? 0
      kindCount[m.kind] = n + 1
      result.push({ species: sp, reason: m.variants[n % m.variants.length], buddy: m.buddy, tags: tagsOf(sp) })
    } else {
      result.push({ species: sp, reason: popular!, tags: tagsOf(sp) })
    }
  }
  return result
}
