/** Diary presentation: labels, icons, colours and milestones. No database access. */
import { DoodleCamera, DoodleCan, DoodleDrop, DoodleLeaf, DoodleNote, DoodlePot, DoodleProblem, DoodleRepot, DoodleSprout, type DoodleIcon } from '../components/Doodle'
import type { DiaryEntry, DiaryType } from '../db/db'
import { daysBetween, parseIso, toIso } from './dates'

export const diaryMeta: Record<DiaryType, { label: string; icon: DoodleIcon }> = {
  watered: { label: 'Gegossen', icon: DoodleCan },
  still_moist: { label: 'Geprüft', icon: DoodleDrop },
  fertilized: { label: 'Gedüngt', icon: DoodleSprout },
  repotted: { label: 'Umgetopft', icon: DoodleRepot },
  new_leaf: { label: 'Neues Blatt', icon: DoodleLeaf },
  photo: { label: 'Foto', icon: DoodleCamera },
  problem: { label: 'Problem', icon: DoodleProblem },
  note: { label: 'Notiz', icon: DoodleNote },
  cutting: { label: 'Ableger', icon: DoodleSprout },
  rooted: { label: 'Wurzeln & eingetopft', icon: DoodlePot },
}

/** Types the user adds by hand, in the order the form shows them. */
export const manualTypes: DiaryType[] = ['photo', 'note', 'new_leaf', 'repotted', 'problem']

/** Entries logged automatically from the Heute tab. */
export const autoTypes: DiaryType[] = ['watered', 'still_moist', 'fertilized']

export interface Milestone {
  kind: 'milestone'
  id: string
  day: string
  text: string
  /** Time of the entry it belongs to (leaf milestones), so it sits right above that entry. */
  at?: number
}

const LEAF_STEPS = [1, 5, 10, 25, 50, 100]

/**
 * Milestones are computed, not stored: yearly anniversaries since acquiredOn (up to today)
 * and leaf counts (1st, 5th, 10th, ... "Neues Blatt" entry).
 */
export function milestones(acquiredOn: string, entries: DiaryEntry[], today: string): Milestone[] {
  const out: Milestone[] = []
  const start = parseIso(acquiredOn)
  for (let year = 1; ; year++) {
    const d = new Date(start)
    d.setFullYear(start.getFullYear() + year)
    const iso = toIso(d)
    if (daysBetween(iso, today) < 0) break
    out.push({ kind: 'milestone', id: `year-${year}`, day: iso, text: year === 1 ? '1 Jahr bei dir' : `${year} Jahre bei dir` })
  }
  const leaves = entries.filter((e) => e.type === 'new_leaf').sort((a, b) => a.at - b.at)
  leaves.forEach((e, i) => {
    const n = i + 1
    if (LEAF_STEPS.includes(n)) out.push({ kind: 'milestone', id: `leaf-${n}`, day: e.day, at: e.at, text: n === 1 ? 'Erstes neues Blatt' : `${n}. neues Blatt` })
  })
  return out
}
