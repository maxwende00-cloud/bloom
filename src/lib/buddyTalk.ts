/** Lets any screen make the sprout buddy on the bottom bar talk or think (no state, just events). */
export type BuddyCue = { kind: 'talk'; ms: number } | { kind: 'think'; ms: number } | { kind: 'stop' }

const EVENT = 'bloom:buddy'

export function buddyCue(cue: BuddyCue): void {
  window.dispatchEvent(new CustomEvent<BuddyCue>(EVENT, { detail: cue }))
}

/** Roughly how long saying a line takes: a short base plus a little per character, capped. */
export const talkTime = (text: string) => Math.min(2600, 500 + text.length * 22)

export function onBuddyCue(fn: (cue: BuddyCue) => void): () => void {
  const h = (e: Event) => fn((e as CustomEvent<BuddyCue>).detail)
  window.addEventListener(EVENT, h)
  return () => window.removeEventListener(EVENT, h)
}

/** Where the buddy's mouth is on screen, for speech bubbles that fly out of it. */
export function buddyMouth(): { x: number; y: number } | null {
  const el = document.querySelector('.backdrop-buddy .buddy-art')
  if (!el) return null
  const r = el.getBoundingClientRect()
  if (!r.width) return null
  // Mouth sits at about x 110 / y 160 of the 220 x 200 drawing.
  return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.8 }
}
