/**
 * Lexikon: the read-only species database from data/plants.json (with each plant's
 * German text in its "de" block) plus shared German labels from data/plants.de.json.
 * Care data is never invented here: null in the data means "keine Angabe in der Quelle".
 */
import raw from '../../data/plants.json'
import type { PropagationMethod } from './propagation'

/** Clinitox (University of Zurich, veterinary toxicology) grading. */
export type ToxGrade = 'none' | 'weak' | 'toxic' | 'strong' | 'very_strong' | 'rare_very_strong'

export const toxGradeLabel: Record<ToxGrade, string> = {
  none: 'ungiftig',
  weak: 'schwach giftig',
  toxic: 'giftig',
  strong: 'stark giftig',
  very_strong: 'sehr stark giftig',
  rare_very_strong: 'in Ausnahmefällen sehr stark giftig',
}

export interface PetToxicity {
  /** Clinitox grading, when the plant has an entry there. */
  ch: { grade: ToxGrade; url: string } | null
  /** NC State page: toxic to pets yes/no, null when it says nothing. */
  us: boolean | null
  /** Both sources cover it and they disagree. */
  disputed: boolean
}

function petFields(us: boolean | null, ch: { grade: ToxGrade; url: string } | null): { toxicToPets: boolean | null; petToxicity: PetToxicity } {
  const chToxic = ch ? ch.grade !== 'none' : null
  const disputed = us !== null && chToxic !== null && us !== chToxic
  const toxicToPets = chToxic === true || us === true ? true : chToxic === false || us === false ? false : null
  return { toxicToPets, petToxicity: { ch, us, disputed } }
}
import de from '../../data/plants.de.json'
import { fertPlanFor, type FertPlan } from './fertilize'

export type DrynessCheck = 'moist' | 'top_2cm' | 'top_third' | 'dry_between' | 'dry_fully'

export interface Species {
  id: string
  nameDe: string
  /** Other German names (shown and searchable). */
  namesDeAlt: string[]
  nameLatin: string
  /** Older botanical names, e.g. Sansevieria trifasciata. */
  synonyms: string[]
  cultivars: string[]
  /** For a cultivar entry like Monstera 'Thai Constellation': the species entry id. */
  cultivarOf?: string
  light: string
  waterRule: string
  drynessCheck: DrynessCheck
  drynessShort: string
  drynessRule: string
  startIntervalDays: { summer: number; winter: number }
  fertilize: string
  /** Reminder plan derived from the source text. */
  fertPlan?: FertPlan
  tempMinC: number | null
  humidity: string | null
  growthRate: string | null
  /** German, with unit, e.g. "60–300 cm"; null when the source gives no indoor size. */
  sizeText: string | null
  /**
   * Whether to warn pet owners. Combines both sources, cautiously: true if Clinitox (Zürich) rates the
   * plant toxic, or if the sources disagree; false only when no source calls it toxic; null when
   * neither source covers it. Details for display in `petToxicity`.
   */
  toxicToPets: boolean | null
  petToxicity: PetToxicity
  problems: string[]
  pests: string[]
  note?: string
  /** A few sentences about the plant (origin, growth, name), written from its source page. */
  about: string
  /** Propagation methods named on the source page; null when it names none. */
  propagation: PropagationMethod[] | null
  /** Plant-specific propagation tip from the source page. */
  propagationNote?: string
  source: string
  sourceExtra?: string
}

type RawPlant = (typeof raw.plants)[number] & {
  cultivar_of?: string
  source_extra?: string
  de: { light: string; water_rule: string; fertilize: string; problems: string[]; size?: string; note?: string; about: string; propagation_note?: string }
}

const deDict = de as unknown as {
  dryness_check: Record<DrynessCheck, { short: string; rule: string }>
  humidity: Record<string, string>
  growth_rate: Record<string, string>
  general_rules: Record<string, string>
  pests: Record<string, string>
}

function pest(en: string): string {
  const t = deDict.pests[en]
  if (t === undefined && import.meta.env.DEV) console.warn(`[lexikon] missing German pest name: "${en}"`)
  return t ?? en
}

function sizeText(p: RawPlant): string | null {
  if (p.de.size) return p.de.size
  if (!p.size_indoor_cm) return null
  return /^[\d-]+$/.test(p.size_indoor_cm) ? `${p.size_indoor_cm.replace('-', '–')} cm` : p.size_indoor_cm
}

function toSpecies(p: RawPlant): Species {
  const dry = deDict.dryness_check[p.dryness_check as DrynessCheck]
  return {
    id: p.id,
    nameDe: p.name_de,
    namesDeAlt: p.names_de_alt,
    nameLatin: p.name_latin,
    synonyms: p.synonyms,
    cultivars: p.cultivars,
    cultivarOf: p.cultivar_of,
    light: p.de.light,
    waterRule: p.de.water_rule,
    drynessCheck: p.dryness_check as DrynessCheck,
    drynessShort: dry.short,
    drynessRule: dry.rule,
    startIntervalDays: { summer: p.start_interval_days.summer, winter: p.start_interval_days.winter },
    fertilize: p.de.fertilize,
    fertPlan: fertPlanFor(p.fertilize),
    tempMinC: p.temp_min_c ?? null,
    humidity: p.humidity ? (deDict.humidity[p.humidity] ?? p.humidity) : null,
    growthRate: p.growth_rate ? (deDict.growth_rate[p.growth_rate] ?? p.growth_rate) : null,
    sizeText: sizeText(p),
    ...petFields(p.toxic_to_pets ?? null, (p.toxicity_ch as { grade: ToxGrade; url: string } | null) ?? null),
    problems: p.de.problems,
    pests: p.pests.map(pest),
    note: p.de.note,
    about: p.de.about,
    propagation: (p.propagation as PropagationMethod[] | null) ?? null,
    propagationNote: p.de.propagation_note,
    source: p.source,
    sourceExtra: p.source_extra,
  }
}

export const species: Species[] = (raw.plants as RawPlant[])
  .map(toSpecies)
  .sort((a, b) => a.nameDe.localeCompare(b.nameDe, 'de'))

const byId = new Map(species.map((s) => [s.id, s]))

export function getSpecies(id: string): Species | undefined {
  return byId.get(id)
}

export const generalRules = deDict.general_rules
export const generalSource = raw.sources.general

/** Lower-case, umlauts folded, so "glucksfeder" finds "Glücksfeder". */
export function normalize(s: string): string {
  return s
    .toLocaleLowerCase('de')
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
}

/** Matches German name, other German names, Latin name and old Latin names. */
export function searchSpecies(query: string, list: Species[] = species): Species[] {
  const q = normalize(query.trim())
  if (!q) return list
  return list.filter((s) => [s.nameDe, s.nameLatin, ...s.namesDeAlt, ...s.synonyms].some((t) => normalize(t).includes(q)))
}
