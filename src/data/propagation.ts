/**
 * Propagation (Ableger) guide. Which methods suit a plant comes from its own NC State page
 * (plants.json `propagation`); how each method works and how cuttings are looked after while they
 * root is summarised, in our own words, from the NC State Extension Gardener Handbook, chapter 13
 * "Propagation". Rooting in a glass of water is not covered by that source, so the app says so
 * instead of inventing advice.
 */
export type PropagationMethod = 'division' | 'stem_cutting' | 'leaf_cutting' | 'layering' | 'root_cutting' | 'offsets' | 'seed' | 'grafting'

export const PROPAGATION_SOURCE = 'https://content.ces.ncsu.edu/extension-gardener-handbook/13-propagation'

export const methodLabel: Record<PropagationMethod, string> = {
  stem_cutting: 'Stecklinge',
  leaf_cutting: 'Blattstecklinge',
  offsets: 'Kindel',
  division: 'Teilung',
  layering: 'Absenker',
  root_cutting: 'Wurzelstecklinge',
  seed: 'Samen',
  grafting: 'Veredeln',
}

/** Order in which methods are offered: the ones that give an Ableger first. */
export const METHOD_ORDER: PropagationMethod[] = ['stem_cutting', 'leaf_cutting', 'offsets', 'division', 'layering', 'root_cutting', 'seed', 'grafting']

/** Methods that give the user an Ableger to track (not seeds or grafting). */
export const CUTTING_METHODS = new Set<PropagationMethod>(['stem_cutting', 'leaf_cutting', 'offsets', 'division', 'layering', 'root_cutting'])

/** How a method works, in a few steps (general, from the handbook). */
export const methodSteps: Partial<Record<PropagationMethod, string[]>> = {
  stem_cutting: [
    'Jeder Knoten am Trieb kann ein Ableger werden: ein Stück Trieb mit einem Blatt und der Knospe in der Blattachsel abschneiden.',
    'Den Knoten mit der Knospe etwa 2,5 cm tief ins Substrat stecken, das Blatt bleibt draußen.',
  ],
  leaf_cutting: [
    'Ein Blatt mit bis zu 4 cm Stiel abnehmen und den Stiel ins Substrat stecken.',
    'Am Stielende wachsen neue Pflänzchen. Haben sie eigene Wurzeln, können sie vom Blatt getrennt werden.',
  ],
  offsets: [
    'Kindel sind kleine Pflanzen am Fuß der Mutterpflanze oder an den Enden von Ausläufern.',
    'Sie können noch an der Mutterpflanze Wurzeln bilden oder abgetrennt direkt ins Substrat gesetzt werden.',
  ],
  division: [
    'Die Pflanze aus dem Topf nehmen und in mehrere Stücke teilen, jedes mit eigenen Wurzeln.',
    'Meist im Herbst oder zeitigen Frühling.',
  ],
  layering: [
    'Ein Trieb bleibt an der Mutterpflanze und wird dort, wo er Wurzeln bilden soll, auf Substrat gelegt.',
    'Hat er Wurzeln gebildet, wird er abgetrennt und ist eine eigene Pflanze.',
  ],
  root_cutting: [
    'Aus einem Stück Wurzel kann eine neue Pflanze treiben; meist nimmt man es von älteren Pflanzen in der Ruhezeit.',
  ],
}

/** Variants the handbook names for particular plants. */
export const speciesSteps: Record<string, string[]> = {
  // Cane cuttings: thick-stemmed plants (handbook: dumbcane, corn plant)
  dieffenbachie: [
    'Bei dicken Stämmen gehen Stammstücke: 5–8 cm lange, blattlose Stücke mit ein oder zwei Knoten schneiden.',
    'Waagerecht auf das Substrat legen oder zur Hälfte senkrecht einstecken, eine Knospe zeigt nach oben. Eintopfen, wenn Wurzeln und neue Triebe da sind.',
  ],
  'duftender-drachenbaum': [
    'Bei dicken Stämmen gehen Stammstücke: 5–8 cm lange, blattlose Stücke mit ein oder zwei Knoten schneiden.',
    'Waagerecht auf das Substrat legen oder zur Hälfte senkrecht einstecken, eine Knospe zeigt nach oben. Eintopfen, wenn Wurzeln und neue Triebe da sind.',
  ],
  // Fleshy leaves without a petiole (handbook: snake plant)
  bogenhanf: [
    'Die langen Blätter in 8–10 cm lange Stücke schneiden und senkrecht ins Substrat stecken.',
  ],
}

/** Looking after a cutting in substrate while it roots (general, from the handbook). */
export const rootingCare: string[] = [
  'Substrat: keimfrei, nährstoffarm, durchlässig und trotzdem feuchtigkeitshaltend, z. B. ein Teil Torf auf ein bis zwei Teile Perlit. Vorher gut wässern.',
  'Topf oder Schale mit Abzugslöchern.',
  'Hohe Luftfeuchte: eine durchsichtige Tüte oder eine abgeschnittene Plastikflasche darüber.',
  'Hell, aber ohne direkte Sonne.',
  'Nicht düngen, solange der Ableger Wurzeln bildet.',
  'Eintopfen, wenn sich Wurzeln (und neue Triebe) gebildet haben.',
]

export const WATER_GLASS_NOTE = 'Für das Bewurzeln im Wasserglas gibt die Quelle keine Pflegeangaben. Bloom erinnert dich deshalb nicht ans Gießen; schau einfach regelmäßig nach den Wurzeln.'
