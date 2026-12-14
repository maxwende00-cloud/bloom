/**
 * "Was fehlt ihr?": a small, rule-based plant check (no AI). Pure functions, no database access.
 *
 * Evidence, strongest first:
 * 1. the plant's own problem list from the Lexikon ("Symptom: Ursache"), matched to the symptom,
 * 2. the answers (soil moisture, light, recent changes),
 * 3. what Bloom already knows about the plant (pot without drainage, windowsill in winter, radiator),
 * 4. general symptom-cause rules (UW-Madison "Houseplant Care" and patterns across the plant data).
 * Tips only state what the plant data or the general care article say. The app never names sources.
 */
import type { Species } from '../data/species'

export type SymptomId =
  | 'yellow' | 'brown_tips' | 'spots' | 'wilting' | 'curling' | 'dropping'
  | 'leggy' | 'faded' | 'scorched' | 'mushy' | 'pests' | 'no_flowers'

export type CauseId =
  | 'overwater' | 'underwater' | 'humidity' | 'tap_water' | 'too_much_sun' | 'too_little_light'
  | 'cold' | 'moved' | 'overfert' | 'potbound' | 'wet_leaves' | 'grey_mould' | 'nutrients' | 'pests' | 'normal'

export type Soil = 'wet' | 'moist' | 'dry' | 'unknown'
export type Light = 'sun' | 'bright' | 'dark' | 'unknown'
export type Change = 'moved' | 'draft' | 'heating' | 'fertilized' | 'roots_out' | 'none'

export const SYMPTOMS: { id: SymptomId; label: string; match: RegExp }[] = [
  { id: 'yellow', label: 'Gelbe Blätter', match: /gelb/i },
  { id: 'brown_tips', label: 'Braune Spitzen oder Ränder', match: /braune? (spitzen|ränder|blattspitzen|blattränder)|braune ränder|braune blätter/i },
  { id: 'spots', label: 'Flecken auf den Blättern', match: /flecken|rost|mehltau|schimmel/i },
  { id: 'wilting', label: 'Hängende, schlaffe Blätter', match: /welk|hängend|schlaff/i },
  { id: 'curling', label: 'Eingerollte oder runzlige Blätter', match: /eingerollt|gekräusel|gewellt|runzlig|rollen/i },
  { id: 'dropping', label: 'Blätter fallen ab', match: /blattfall|fallen|abwerf|fallende/i },
  { id: 'leggy', label: 'Lange, dünne Triebe oder kleine Blätter', match: /lange|dünne|kleine(re)? blätter|weniger einschnitt|lang/i },
  { id: 'faded', label: 'Blasse oder verblasste Farbe', match: /verblass|blass|zeichnung|grün werden|weniger zeichnung/i },
  { id: 'scorched', label: 'Helle, trockene oder verbrannte Stellen', match: /verbrannt|sonnenbrand|bleich|rötlich/i },
  { id: 'mushy', label: 'Matschiger Stängel oder fauliger Geruch', match: /fäule|matschig|fault|faul/i },
  { id: 'pests', label: 'Tierchen, Gespinste oder klebrige Blätter', match: /schädling|läuse|milben/i },
  { id: 'no_flowers', label: 'Blüht nicht', match: /blüt|blüh/i },
]

export const CAUSES: Record<CauseId, { title: string; tips: string[] }> = {
  overwater: {
    title: 'Zu viel Wasser',
    tips: [
      'Erst wieder gießen, wenn die Erde 2–3 cm tief trocken ist (Fingerprobe).',
      'Nach dem Gießen 10–20 Minuten abtropfen lassen, dann das Wasser aus dem Untersetzer kippen.',
      'Nur Töpfe mit Abzugsloch: In nasser, schlecht belüfteter Erde faulen die Wurzeln.',
    ],
  },
  underwater: {
    title: 'Zu wenig Wasser',
    tips: [
      'Gründlich gießen, bis Wasser unten aus dem Topf läuft.',
      'Danach regelmäßig die Fingerprobe machen.',
      'Kleine Töpfe und Tontöpfe trocknen schneller aus als große und Plastiktöpfe.',
    ],
  },
  humidity: {
    title: 'Zu trockene Luft',
    tips: [
      'Einen Untersetzer mit nassen Kieseln unter den Topf stellen oder einen Luftbefeuchter nutzen.',
      'Nicht direkt neben die Heizung stellen.',
    ],
  },
  tap_water: {
    title: 'Chlor oder Fluorid im Leitungswasser',
    tips: [
      'Leitungswasser 24 Stunden stehen lassen, damit Chlor und Fluorid entweichen.',
      'Bei empfindlichen Pflanzen lieber Regen- oder destilliertes Wasser nehmen.',
    ],
  },
  too_much_sun: {
    title: 'Zu viel direkte Sonne',
    tips: ['Ein Stück vom Fenster weg oder hinter eine Gardine stellen: hell, aber ohne pralle Sonne.'],
  },
  too_little_light: {
    title: 'Zu wenig Licht',
    tips: ['Heller stellen, zum Beispiel näher ans Fenster.', 'Lange, dünne Triebe kannst du einkürzen; danach wächst sie kompakter.'],
  },
  cold: {
    title: 'Kälte oder kalte Zugluft',
    tips: ['Weg von kalter Zugluft und offenen Fenstern stellen.', 'Im Winter nicht direkt auf die kalte Fensterbank.'],
  },
  moved: {
    title: 'Standortwechsel',
    tips: ['Möglichst am selben Platz lassen; manche Pflanzen reagieren auf jeden Umzug mit Blattfall.'],
  },
  overfert: {
    title: 'Zu viel Dünger',
    tips: [
      'Nur in der Wachstumszeit düngen und nach Packungsangabe dosieren.',
      'Die Erde unter lauwarmem Wasser durchspülen, um überschüssige Salze auszuwaschen.',
    ],
  },
  potbound: {
    title: 'Topf zu klein',
    tips: ['Wachsen Wurzeln unten heraus oder kreisen sie dicht um den Ballen: zu Beginn der Wachstumszeit eine Topfgröße größer umtopfen.'],
  },
  wet_leaves: {
    title: 'Nasse Blätter',
    tips: ['Direkt auf die Erde gießen und die Blätter trocken lassen.', 'Für etwas Luftbewegung sorgen.'],
  },
  grey_mould: {
    title: 'Grauschimmel',
    tips: ['Wärmer und trockener stellen; befallene Teile abschneiden.'],
  },
  nutrients: {
    title: 'Nährstoffmangel',
    tips: ['In der Wachstumszeit regelmäßig düngen, nach Packungsangabe.'],
  },
  pests: {
    title: 'Schädlinge',
    tips: [
      'Befallene Pflanze ein bis zwei Wochen getrennt von den anderen stellen.',
      'Unter lauwarmem Wasser abbrausen; stark befallene Blätter abschneiden.',
      'Spinnmilben mögen es warm und trocken: etwas kühler stellen und die Luft befeuchten.',
    ],
  },
  normal: {
    title: 'Wahrscheinlich ganz normal',
    tips: [],
  },
}

/** General symptom -> cause weights, used when the plant's own list says nothing or to add options. */
const PRIOR: Record<SymptomId, Partial<Record<CauseId, number>>> = {
  yellow: { overwater: 3, underwater: 1, too_little_light: 1, potbound: 1, nutrients: 1 },
  brown_tips: { humidity: 2, tap_water: 2, underwater: 1, overfert: 1 },
  spots: { wet_leaves: 2, too_much_sun: 1, overwater: 1 },
  wilting: { underwater: 2, overwater: 2 },
  curling: { underwater: 2, humidity: 2, too_much_sun: 1 },
  dropping: { cold: 2, moved: 1, overwater: 1, underwater: 1, too_little_light: 1 },
  leggy: { too_little_light: 3 },
  faded: { too_little_light: 2, too_much_sun: 1 },
  scorched: { too_much_sun: 3, overfert: 1 },
  mushy: { overwater: 3 },
  pests: { pests: 5 },
  no_flowers: { too_little_light: 1, overwater: 1 },
}

/** Which cause a line of the plant's own problem list points to (the part after the colon). */
const CAUSE_WORDS: [RegExp, CauseId][] = [
  [/zu viel wasser|nasse erde|erde zu (nass|feucht)|schlechter abfluss|nassem substrat|schlecht durchlässig/i, 'overwater'],
  [/zu wenig wasser|zu lange zu trocken|erde zu nass oder zu trocken|zu viel oder zu wenig wasser/i, 'underwater'],
  [/trockene luft|luftfeuchte|luftfeuchtigkeit/i, 'humidity'],
  [/fluorid|chlor|leitungswasser/i, 'tap_water'],
  [/direkte sonne|volle sonne|zu viel sonne|sonnenbrand|pralle sonne|zu starke/i, 'too_much_sun'],
  [/wenig licht/i, 'too_little_light'],
  [/zugluft|kälte|kalt|temperaturwechsel|temperaturschwankung|unter 10 °c/i, 'cold'],
  [/umzug|selben platz|umgestellt|standort/i, 'moved'],
  [/dünger|salz/i, 'overfert'],
  [/zu großem topf/i, 'overwater'],
  [/nass gemacht|nasse blätter|wasser auf den blättern|von oben gegossen|luftbewegung/i, 'wet_leaves'],
  [/grauschimmel/i, 'grey_mould'],
  [/mangel|nährstoff/i, 'nutrients'],
  [/normal/i, 'normal'],
]

/** How many symptoms you can pick at once. */
export const MAX_SYMPTOMS = 3

export interface CheckAnswers {
  /** One to three symptoms. */
  symptoms: SymptomId[]
  soil: Soil
  light: Light
  changes: Change[]
}

export interface PlantContext {
  /** Pot without drainage hole. */
  noDrainage?: boolean
  onWindowsill?: boolean
  nearRadiator?: boolean
  /** October to March. */
  winter?: boolean
}

export interface Finding {
  cause: CauseId
  title: string
  /** Why Bloom thinks so, in plain words. */
  reasons: string[]
  tips: string[]
  score: number
  /** Labels of the chosen symptoms this cause explains (only filled when several were chosen). */
  explains: string[]
}

export interface CheckResult {
  findings: Finding[]
  /** Lines from the plant's own list that fit the symptom (shown as "typisch für …"). */
  typical: string[]
  /** For the pest symptom: the pests this plant is known for. */
  pests: string[]
}

const SOIL_TEXT: Record<Exclude<Soil, 'unknown'>, string> = { wet: 'Die Erde ist nass.', moist: 'Die Erde ist feucht.', dry: 'Die Erde ist trocken.' }

export function diagnose(s: Species, a: CheckAnswers, ctx: PlantContext = {}): CheckResult {
  const score = new Map<CauseId, number>()
  const reasons = new Map<CauseId, string[]>()
  const add = (c: CauseId, n: number, why?: string) => {
    score.set(c, (score.get(c) ?? 0) + n)
    if (why && n > 0) reasons.set(c, [...(reasons.get(c) ?? []), why])
  }
  const picked = [...new Set(a.symptoms)].slice(0, MAX_SYMPTOMS)
  /** Which chosen symptoms each cause can explain. */
  const explained = new Map<CauseId, Set<SymptomId>>()
  const explain = (c: CauseId, sym: SymptomId) => explained.set(c, (explained.get(c) ?? new Set()).add(sym))
  const typical: string[] = []
  const normalNotes: string[] = []

  for (const id of picked) {
    const symptom = SYMPTOMS.find((x) => x.id === id)!
    // 1. The plant's own problem list.
    const lines = s.problems.filter((p) => symptom.match.test(p.split(':')[0]) || (id === 'mushy' && /fäule/i.test(p)))
    for (const line of lines) {
      const fresh = !typical.includes(line)
      if (fresh) typical.push(line)
      const cause = line.includes(':') ? line.split(':').slice(1).join(':') : line
      for (const [re, c] of CAUSE_WORDS) {
        if (!re.test(cause)) continue
        explain(c, id)
        if (!fresh) continue
        add(c, 3, `Typisch für ${s.nameDe}: ${line}`)
        if (c === 'normal') normalNotes.push(line)
      }
    }
    // 2. General rules for the symptom.
    for (const [c, n] of Object.entries(PRIOR[id]) as [CauseId, number][]) {
      add(c, n)
      explain(c, id)
    }
  }

  // A cause that explains several of the chosen symptoms at once is much more likely.
  for (const [c, syms] of explained) if (syms.size > 1) add(c, 2 * (syms.size - 1))

  // 3. Answers.
  if (a.soil === 'wet') { add('overwater', 3, SOIL_TEXT.wet); add('underwater', -3) }
  if (a.soil === 'dry') { add('underwater', 3, SOIL_TEXT.dry); add('overwater', -2) }
  if (a.soil === 'moist' && (s.drynessCheck === 'dry_between' || s.drynessCheck === 'dry_fully')) {
    add('overwater', 1, `${s.nameDe} mag es zwischendurch trocken, die Erde ist aber feucht.`)
  }
  if (a.soil === 'dry' && s.drynessCheck === 'moist') add('underwater', 1, `${s.nameDe} möchte gleichmäßig feucht stehen.`)
  const sunShy = /keine (direkte|volle) sonne|verbrenn|direkte sonne (verbrennt|bleicht)/i.test(s.light)
  if (a.light === 'sun') {
    add('too_much_sun', sunShy ? 3 : 2, sunShy ? `Sie steht in der Sonne, ${s.nameDe} verträgt aber keine pralle Sonne.` : 'Sie steht in direkter Sonne.')
    add('too_little_light', -2)
  }
  if (a.light === 'bright') add('too_little_light', -2)
  if (a.light === 'dark') { add('too_little_light', 2, 'Sie steht eher dunkel.'); add('too_much_sun', -2) }
  if (a.changes.includes('moved')) add('moved', 2, 'Sie wurde kürzlich umgestellt.')
  if (a.changes.includes('draft')) add('cold', 3, 'Es zieht oder war kalt.')
  if (a.changes.includes('heating')) add('humidity', 2, 'Sie steht nah an der Heizung.')
  if (a.changes.includes('fertilized')) add('overfert', 2, 'Sie wurde kürzlich gedüngt.')
  if (a.changes.includes('roots_out')) add('potbound', 3, 'Wurzeln wachsen heraus oder die Erde trocknet sehr schnell aus.')

  // 4. What Bloom knows about the plant.
  if (ctx.noDrainage) add('overwater', 1, 'Der Topf hat kein Abzugsloch.')
  if (ctx.winter && ctx.onWindowsill) add('cold', 1, 'Sie steht im Winter auf der Fensterbank.')
  if (ctx.winter && ctx.nearRadiator && !a.changes.includes('heating')) add('humidity', 1, 'Sie steht in der Heizungszeit nah an der Heizung.')
  if (s.humidity?.startsWith('hoch')) add('humidity', 1, `${s.nameDe} braucht hohe Luftfeuchte.`)

  const findings: Finding[] = [...score.entries()]
    .filter(([, n]) => n > 0)
    .sort((x, y) => y[1] - x[1])
    .slice(0, 3)
    .map(([cause, n]) => ({
      cause,
      title: CAUSES[cause].title,
      reasons: reasons.get(cause) ?? [],
      tips: cause === 'normal' ? normalNotes : CAUSES[cause].tips,
      score: n,
      explains: picked.length > 1
        ? picked.filter((id) => explained.get(cause)?.has(id)).map((id) => SYMPTOMS.find((x) => x.id === id)!.label)
        : [],
    }))

  return { findings, typical, pests: picked.includes('pests') ? s.pests : [] }
}
