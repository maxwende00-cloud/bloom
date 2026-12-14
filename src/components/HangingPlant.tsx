/**
 * Placeholder for plants without a photo: an original illustration of a plant in a pot, hanging on
 * cords from the top edge of its frame, in a soft watercolour style (layered flat fills, no SVG
 * filters, so it stays sharp at every size). The cord starts at y = 0: place the SVG at the top of
 * its container and it hangs from there. It sways gently (off with reduced motion).
 *
 * Every plant gets its own look from its id (`seed`): leaf shape, leaf colouring, growth form,
 * small angle differences and pot colour. Same id, same drawing.
 */

/** Small deterministic random numbers from a string. */
function rng(seed = '') {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619) >>> 0
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0
    h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0
    h ^= h >>> 16
    return (h >>> 0) / 4294967296
  }
}
const pick = <T,>(r: () => number, list: T[]): T => list[Math.floor(r() * list.length) % list.length]

/** Leaf outline, base at (0,0), tip pointing down to (0,len): w = half width, belly = where it is widest. */
function leafPaths(w: number, len: number, belly: number) {
  const b = len * belly
  const right = `C${w * 0.9} ${len * 0.12} ${w * 1.18} ${b} ${w * 0.32} ${len * 0.86}Q${w * 0.12} ${len * 0.96} 0 ${len}`
  const left = `Q${-w * 0.12} ${len * 0.96} ${-w * 0.32} ${len * 0.86}C${-w * 1.18} ${b} ${-w * 0.9} ${len * 0.12} 0 0Z`
  const veins: string[] = []
  for (const t of [0.28, 0.48, 0.68]) {
    const y = len * t
    const vx = w * (0.62 - Math.abs(t - belly) * 0.6)
    veins.push(`M.3 ${y.toFixed(1)} ${vx.toFixed(1)} ${(y - len * 0.08).toFixed(1)}M-.3 ${(y + len * 0.06).toFixed(1)} ${(-vx).toFixed(1)} ${(y - len * 0.02).toFixed(1)}`)
  }
  return {
    full: `M0 0${right}${left}`,
    half: `M0 0${right}Q.9 ${len * 0.66} 0 0Z`,
    rib: `M0 1.5C1 ${len * 0.34} 1.1 ${len * 0.64} 0 ${len * 0.95}`,
    veins: veins.join(''),
  }
}

/** Leaf shapes: broad, slender, heart-like, long and round. */
const SHAPES = [
  leafPaths(13, 41, 0.42),
  leafPaths(7, 45, 0.45),
  leafPaths(16, 34, 0.34),
  leafPaths(9.5, 50, 0.5),
  leafPaths(14.5, 30, 0.5),
]

/** Leaf colourings: [base, lighter half, vein] for a darker and a lighter leaf tone. */
const PALETTES = [
  { dark: ['#4F8A45', '#6FA556', '#CFE5B4'], light: ['#79B05A', '#9CC873', '#E6F2D2'] }, // fresh green
  { dark: ['#3E6E3C', '#55884D', '#B9D6A4'], light: ['#5E9150', '#7DAB67', '#D3E7C1'] }, // deep green
  { dark: ['#4F8A45', '#E3E9C6', '#F4F6E6'], light: ['#6FA556', '#EDF1D6', '#FAFBF0'] }, // variegated, cream half
  { dark: ['#6E9A4A', '#9DBE5E', '#E4EFC3'], light: ['#94B95A', '#BBD37A', '#EEF5D2'] }, // lime
  { dark: ['#5D7F67', '#8FAA92', '#DCE7DA'], light: ['#7F9E86', '#A9C1AB', '#E8F0E6'] }, // silvery sage
]

type Leaf = { x: number; y: number; r: number; s: number; tone: 'dark' | 'light' }

// rotate(0) hangs straight down; 180 points up; positive angles swing the tip to the left.
// Growth forms: how many leaves stand up behind the pot and how many fall over the rim.
const FORMS: { back: Leaf[]; front: Leaf[] }[] = [
  { // trailing: a few up, most hang over the rim, one long trailer
    back: [{ x: 45, y: 61, r: 128, s: 0.82, tone: 'dark' }, { x: 55, y: 61, r: 234, s: 0.86, tone: 'dark' }, { x: 50, y: 60, r: 168, s: 0.62, tone: 'light' }],
    front: [{ x: 35, y: 61, r: 84, s: 0.8, tone: 'light' }, { x: 37, y: 63, r: 34, s: 1.02, tone: 'dark' }, { x: 65, y: 61, r: -82, s: 0.78, tone: 'dark' }, { x: 63, y: 63, r: -30, s: 1.04, tone: 'light' }, { x: 59, y: 81, r: -10, s: 0.92, tone: 'light' }],
  },
  { // upright bush: leaves fan out above the pot, only short ones over the rim
    back: [{ x: 44, y: 61, r: 150, s: 0.9, tone: 'dark' }, { x: 56, y: 61, r: 210, s: 0.92, tone: 'dark' }, { x: 50, y: 60, r: 180, s: 0.8, tone: 'light' }, { x: 40, y: 62, r: 122, s: 0.7, tone: 'light' }, { x: 60, y: 62, r: 238, s: 0.72, tone: 'light' }],
    front: [{ x: 36, y: 62, r: 70, s: 0.7, tone: 'dark' }, { x: 64, y: 62, r: -70, s: 0.7, tone: 'dark' }],
  },
  { // long trailers: two long strands hang far down on both sides
    back: [{ x: 47, y: 61, r: 140, s: 0.74, tone: 'dark' }, { x: 53, y: 61, r: 220, s: 0.76, tone: 'light' }],
    front: [{ x: 36, y: 62, r: 40, s: 0.9, tone: 'light' }, { x: 64, y: 62, r: -38, s: 0.92, tone: 'dark' }, { x: 37, y: 80, r: 12, s: 0.86, tone: 'dark' }, { x: 62, y: 82, r: -14, s: 0.9, tone: 'light' }, { x: 40, y: 98, r: 6, s: 0.74, tone: 'light' }],
  },
  { // compact and leafy: many short leaves around the rim
    back: [{ x: 46, y: 61, r: 155, s: 0.7, tone: 'light' }, { x: 54, y: 61, r: 205, s: 0.7, tone: 'light' }, { x: 42, y: 62, r: 120, s: 0.66, tone: 'dark' }, { x: 58, y: 62, r: 240, s: 0.66, tone: 'dark' }],
    front: [{ x: 34, y: 62, r: 88, s: 0.66, tone: 'dark' }, { x: 66, y: 62, r: -88, s: 0.66, tone: 'light' }, { x: 38, y: 64, r: 45, s: 0.72, tone: 'light' }, { x: 62, y: 64, r: -45, s: 0.72, tone: 'dark' }],
  },
]

/** Pot glazes. */
const POTS = [
  { body: '#D39C82', light: '#E2B39C', band: '#BF8569', rim: '#C98E73' }, // terracotta
  { body: '#A9B98A', light: '#C2CFA8', band: '#8E9E6A', rim: '#9BAB7A' }, // sage
  { body: '#9DC3D8', light: '#B9D6E5', band: '#7FA9C2', rim: '#8EB6CC' }, // dusty blue
  { body: '#EBC27D', light: '#F3D6A3', band: '#D9A95C', rim: '#E2B66B' }, // mustard
  { body: '#E9DDC3', light: '#F4ECDA', band: '#D2C2A2', rim: '#DED0B2' }, // cream
  { body: '#DCA6A0', light: '#E9C0BB', band: '#C68982', rim: '#D29790' }, // dusty rose
]

function LeafShape({ leaf, shape, palette, veins }: { leaf: Leaf; shape: ReturnType<typeof leafPaths>; palette: typeof PALETTES[number]; veins: boolean }) {
  const [base, half, vein] = palette[leaf.tone]
  return (
    <g transform={`translate(${leaf.x} ${leaf.y}) rotate(${leaf.r}) scale(${leaf.s})`}>
      <path d={shape.full} fill={base} />
      <path d={shape.half} fill={half} opacity={0.78} />
      <path d={shape.rib} stroke={vein} strokeWidth={1.1} fill="none" strokeLinecap="round" opacity={0.9} />
      {veins && <path d={shape.veins} stroke={vein} strokeWidth={0.7} fill="none" strokeLinecap="round" opacity={0.6} />}
    </g>
  )
}

export default function HangingPlant({ className = '', seed }: { className?: string; seed?: string }) {
  // Without a seed (e.g. the add-plant form) the classic look; otherwise a look of its own.
  const r = rng(seed ?? '')
  const pot = seed ? pick(r, POTS) : POTS[0]
  const shape = seed ? pick(r, SHAPES) : SHAPES[0]
  const palette = seed ? pick(r, PALETTES) : PALETTES[0]
  const form = seed ? pick(r, FORMS) : FORMS[0]
  const veins = seed ? r() > 0.25 : true
  // Small per-leaf differences in angle and size, so no two plants of the same form match exactly.
  const jitter = (l: Leaf): Leaf => (seed ? { ...l, r: l.r + (r() - 0.5) * 16, s: l.s * (0.92 + r() * 0.16) } : l)
  const back = form.back.map(jitter)
  const front = form.front.map(jitter)

  return (
    <svg className={`hanging-plant ${className}`} viewBox="0 0 100 124" aria-hidden="true" focusable="false">
      <g className="hanging-plant__sway">
        {/* Cord from the top edge, splitting into three just above the pot */}
        <path d="M50 0V25M50 25 37.5 60M50 25 62.5 60" stroke="#A98466" strokeWidth={1} fill="none" strokeLinecap="round" />
        {back.map((l, i) => <LeafShape key={`b${i}`} leaf={l} shape={shape} palette={palette} veins={veins} />)}
        {/* Pot */}
        <g transform="translate(50 73) scale(1.1) translate(-50 -73)">
          <path d="M35.6 62.4H64.4L61.6 84.6Q50 87.6 38.4 84.6Z" fill={pot.body} />
          <path d="M35.6 62.4H44L42.4 86.2Q40 85.6 38.4 84.6Z" fill={pot.light} opacity={0.7} />
          <path d="M38.6 80.4Q50 83.2 61.4 80.4L61.6 84.6Q50 87.6 38.4 84.6Z" fill={pot.band} />
          <path d="M34.4 59.6Q50 62.4 65.6 59.6L65 65Q50 67.8 35 65Z" fill={pot.rim} />
          <path d="M35.8 60.4Q50 58.2 64.2 60.4Q50 62.2 35.8 60.4Z" fill="#6B5444" />
        </g>
        {front.map((l, i) => <LeafShape key={`f${i}`} leaf={l} shape={shape} palette={palette} veins={veins} />)}
        {/* The front cord runs over the leaves, like a real hanger */}
        <path d="M50 25 51.5 66" stroke="#A98466" strokeWidth={1} fill="none" strokeLinecap="round" />
      </g>
    </svg>
  )
}
