/**
 * Fertilizer reminder plans, translated from the free-text `fertilize` field in data/plants.json.
 * Keyed by that exact English text, so a new plant with a new text shows up in the tests.
 *
 * Rules: reminders only from April to September (growing season, none in winter: UW-Madison).
 * Where the source gives a frequency, the reminder sits inside it. Where it gives none, the
 * general rule applies (every 1-2 months, UW-Madison) and the plan says so.
 */

export type FertPlan =
  | { kind: 'interval'; days: number; source: string; note?: string }
  /** Controlled-release fertilizer: one reminder at the start of the growing season. */
  | { kind: 'season-start'; source: string; note: string }
  /** No reminders, e.g. the source gives no advice. */
  | { kind: 'none'; note: string }

const GENERAL = 'Allgemeine Regel: alle 1–2 Monate in der Wachstumszeit'
const NO_FREQUENCY = 'Für sie gilt die allgemeine Regel: alle 1–2 Monate in der Wachstumszeit.'

export const fertPlans: Record<string, FertPlan> = {
  'general rule: every 1-2 months spring to autumn, none in winter': { kind: 'interval', days: 45, source: GENERAL },
  'every other month, not in winter dormancy': { kind: 'interval', days: 60, source: 'Alle zwei Monate' },
  // 120 days keeps it at two reminders between April and September.
  'balanced liquid fertilizer 1-2 times a year': { kind: 'interval', days: 120, source: '1–2 Mal im Jahr' },
  '1/4 strength, flush soil between feedings; spring to autumn': {
    kind: 'interval', days: 45, source: GENERAL, note: `${NO_FREQUENCY} Nur ein Viertel der Dosis geben.`,
  },
  'light feeding only, overfeeding reduces plantlets': {
    kind: 'interval', days: 45, source: GENERAL, note: `${NO_FREQUENCY} Nur schwach dosieren.`,
  },
  'monthly in the growing season': { kind: 'interval', days: 30, source: 'Monatlich in der Wachstumszeit' },
  'low need: controlled-release spring to autumn': {
    kind: 'season-start', source: 'Langzeitdünger von Frühling bis Herbst',
    note: 'Langzeitdünger wirkt über Monate. Bloom erinnert einmal zum Start der Wachstumszeit; Menge nach Packung.',
  },
  'half strength twice a month or quarter strength weekly': {
    kind: 'interval', days: 14, source: 'Zweimal im Monat mit halber Dosis', note: 'Alternativ wöchentlich mit einem Viertel der Dosis.',
  },
  'every 1-2 months in spring and summer, none in winter': { kind: 'interval', days: 45, source: 'Alle 1–2 Monate im Frühling und Sommer' },
  'lightly once or twice in the growing season': { kind: 'interval', days: 90, source: 'Ein- bis zweimal in der Wachstumszeit, schwach dosiert' },
  'slow-release fertilizer in the growing season': { kind: 'season-start', source: 'Langzeitdünger in der Wachstumszeit', note: 'Bloom erinnert einmal zum Start der Wachstumszeit; Menge nach Packung.' },
  'four times a year in the growing season': { kind: 'interval', days: 45, source: 'Viermal in der Wachstumszeit' },
  'regularly in spring and summer': {
    kind: 'interval', days: 45, source: 'Regelmäßig im Frühling und Sommer', note: 'Bloom erinnert nach der allgemeinen Regel alle 1–2 Monate.',
  },
  'infrequently; slow-release fertilizer is ideal': {
    kind: 'season-start', source: 'Selten; ideal ist Langzeitdünger',
    note: 'Am besten selten düngen, mit Langzeitdünger. Bloom erinnert einmal zum Start der Wachstumszeit; Menge nach Packung.',
  },
  // Two feedings: new shoots in spring, then end of summer.
  'light feeding after new shoots form and at the end of summer': {
    kind: 'interval', days: 120, source: 'Leicht nach dem Austrieb und Ende Sommer', note: 'Zwei leichte Gaben pro Saison.',
  },
  'weekly liquid fertilizer in the growing season': { kind: 'interval', days: 7, source: 'Wöchentlich Flüssigdünger in der Wachstumszeit' },
  'periodically in the growing season, none in winter': {
    kind: 'interval', days: 45, source: 'Gelegentlich in der Wachstumszeit', note: 'Bloom erinnert nach der allgemeinen Regel alle 1–2 Monate.',
  },
  'monthly dilute liquid fertilizer during active growth': { kind: 'interval', days: 30, source: 'Monatlich verdünnter Flüssigdünger' },
  // Cyclamen grows in winter and rests in summer, and the source gives no fertilizer advice.
  'source gives no fertilizer advice': { kind: 'none', note: 'Zum Düngen gibt es noch keine Infos, darum keine Erinnerung.' },
}

export function fertPlanFor(fertilizeText: string): FertPlan | undefined {
  return fertPlans[fertilizeText]
}
