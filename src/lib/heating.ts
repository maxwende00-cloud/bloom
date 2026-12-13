/**
 * Heizungszeit (October to March): notes for plants on a cold windowsill or next to a radiator.
 * Plant-specific parts only use what the plant's source says (minimum temperature, humidity, notes);
 * the rest is general: cold glass cools the roots, heating air is dry and dries the soil faster.
 * No watering factor changes: no source gives one.
 */
import type { Plant } from '../db/db'
import type { Species } from '../data/species'
import { seasonPhase } from './watering'

export interface HeatingNote {
  kind: 'sill' | 'radiator'
  /** One short line for lists (Heute). */
  short: string
  /** The full note for the plant page. */
  text: string
}

export function isHeatingSeason(iso: string): boolean {
  const p = seasonPhase(iso)
  return p === 'winter' || p === 'to-winter'
}

const needsHumidity = (s: Species) => Boolean(s.humidity?.startsWith('hoch')) || /keine trockene Luft/i.test(s.note ?? '')
const fineWithHeating = (s: Species) => /(verträgt|kommt)[^.]*Heizungsluft/i.test(s.note ?? '')
const awayFromHeating = (s: Species) => /weg von Heizung/i.test(s.note ?? '')

export function heatingNotes(plant: Plant, s: Species, today: string): HeatingNote[] {
  if (!isHeatingSeason(today)) return []
  const notes: HeatingNote[] = []
  if (plant.onWindowsill) {
    notes.push({
      kind: 'sill',
      short: s.tempMinC != null ? `Fensterbank: kalte Wurzeln, braucht mind. ${s.tempMinC} °C` : 'Fensterbank: kalte Wurzeln möglich',
      text:
        'Fensterbank im Winter: Am kalten Glas und über der Fensterbank kühlen Erde und Wurzeln oft stärker ab als die Raumluft.' +
        (s.tempMinC != null ? ` ${s.nameDe} braucht laut Quelle mindestens ${s.tempMinC} °C.` : '') +
        ' Ein Untersetzer aus Kork oder Holz hält Kälte von unten ab; in kalten Nächten lieber ein Stück vom Fenster wegrücken.',
    })
  }
  if (plant.nearRadiator) {
    let extra = ''
    let short = 'Heizung: trockene Luft'
    if (awayFromHeating(s)) {
      extra = ` Laut Quelle sollte ${s.nameDe} nicht an der Heizung stehen.`
      short = 'Heizung: laut Quelle besser woanders'
    } else if (needsHumidity(s)) {
      extra = ` ${s.nameDe} braucht laut Quelle hohe Luftfeuchte: lieber ein Stück weg von der Heizung.`
      short = 'Heizung: braucht hohe Luftfeuchte'
    } else if (fineWithHeating(s)) {
      extra = ` ${s.nameDe} kommt laut Quelle gut mit Heizungsluft zurecht.`
      short = 'Heizung: kommt laut Quelle damit klar'
    }
    notes.push({
      kind: 'radiator',
      short,
      text: `Neben der Heizung: Die warme Luft ist trocken, und die Erde trocknet schneller aus. Mach öfter die Fingerprobe.${extra}`,
    })
  }
  return notes
}
