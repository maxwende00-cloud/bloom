/**
 * Placeholder for plants without a photo: an original illustration of a plant in a terracotta pot,
 * hanging on cords from the top edge of its frame, in a soft watercolour style (layered flat fills,
 * no SVG filters, so it stays sharp at every size). The cord starts at y = 0: place the SVG at the
 * top of its container and it hangs from there. It sways gently (off with reduced motion).
 */

/** One leaf in local coordinates: base at (0,0), tip pointing down to (0,41). */
const LEAF = 'M0 0C11.5 5 16 19 4.4 35.4 2.6 38 1.2 39.6 0 41-1.2 39.6-2.8 38-4.6 35.6-15 21-13 6 0 0Z'
/** The right half, painted a little lighter for the watercolour look. */
const LEAF_HALF = 'M0 0C11.5 5 16 19 4.4 35.4 2.6 38 1.2 39.6 0 41 .9 27 .7 13 0 0Z'
const RIB = 'M0 1.5C1 14 1.1 26 0 39'
const VEINS = 'M.4 11 7.4 7.2M.6 19.5 8.6 15.2M.5 27.6 6.4 24.2M.2 14.6-6.6 10.4M.3 23-7.2 19'

type Leaf = { x: number; y: number; r: number; s: number; tone: 'dark' | 'light' }

// rotate(0) hangs straight down; 180 points up; positive angles swing the tip to the left.
// Like a real trailing plant: a few leaves arch up and out, most fall over the rim and hang down.
const BACK: Leaf[] = [
  { x: 45, y: 61, r: 128, s: 0.82, tone: 'dark' },
  { x: 55, y: 61, r: 234, s: 0.86, tone: 'dark' },
  { x: 50, y: 60, r: 168, s: 0.62, tone: 'light' },
]
// Front leaves fall over the left and right rim so the pot stays visible in the middle;
// one long leaf trails down below the pot on the right.
const FRONT: Leaf[] = [
  { x: 35, y: 61, r: 84, s: 0.8, tone: 'light' },
  { x: 37, y: 63, r: 34, s: 1.02, tone: 'dark' },
  { x: 65, y: 61, r: -82, s: 0.78, tone: 'dark' },
  { x: 63, y: 63, r: -30, s: 1.04, tone: 'light' },
  { x: 59, y: 81, r: -10, s: 0.92, tone: 'light' },
]

const TONES = {
  dark: { base: '#4F8A45', half: '#6FA556', vein: '#CFE5B4' },
  light: { base: '#79B05A', half: '#9CC873', vein: '#E6F2D2' },
}

function LeafShape({ x, y, r, s, tone }: Leaf) {
  const t = TONES[tone]
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <path d={LEAF} fill={t.base} />
      <path d={LEAF_HALF} fill={t.half} opacity={0.75} />
      <path d={RIB} stroke={t.vein} strokeWidth={1.1} fill="none" strokeLinecap="round" opacity={0.9} />
      <path d={VEINS} stroke={t.vein} strokeWidth={0.7} fill="none" strokeLinecap="round" opacity={0.65} />
    </g>
  )
}

/** Pot glazes: each plant keeps one, picked from its id, so the Regal does not look uniform. */
const POTS = [
  { body: '#D39C82', light: '#E2B39C', band: '#BF8569', rim: '#C98E73' }, // terracotta
  { body: '#A9B98A', light: '#C2CFA8', band: '#8E9E6A', rim: '#9BAB7A' }, // sage
  { body: '#9DC3D8', light: '#B9D6E5', band: '#7FA9C2', rim: '#8EB6CC' }, // dusty blue
  { body: '#EBC27D', light: '#F3D6A3', band: '#D9A95C', rim: '#E2B66B' }, // mustard
  { body: '#E9DDC3', light: '#F4ECDA', band: '#D2C2A2', rim: '#DED0B2' }, // cream
  { body: '#DCA6A0', light: '#E9C0BB', band: '#C68982', rim: '#D29790' }, // dusty rose
]

function potFor(seed?: string) {
  if (!seed) return POTS[0]
  let h = 0
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0
  return POTS[h % POTS.length]
}

export default function HangingPlant({ className = '', seed }: { className?: string; seed?: string }) {
  const pot = potFor(seed)
  return (
    <svg className={`hanging-plant ${className}`} viewBox="0 0 100 124" aria-hidden="true" focusable="false">
      <g className="hanging-plant__sway">
        {/* Cord from the top edge, splitting into three just above the pot */}
        <path d="M50 0V25M50 25 37.5 60M50 25 62.5 60" stroke="#A98466" strokeWidth={1} fill="none" strokeLinecap="round" />
        {BACK.map((l, i) => <LeafShape key={`b${i}`} {...l} />)}
        {/* Pot */}
        <g transform="translate(50 73) scale(1.1) translate(-50 -73)">
        <path d="M35.6 62.4H64.4L61.6 84.6Q50 87.6 38.4 84.6Z" fill={pot.body} />
        <path d="M35.6 62.4H44L42.4 86.2Q40 85.6 38.4 84.6Z" fill={pot.light} opacity={0.7} />
        <path d="M38.6 80.4Q50 83.2 61.4 80.4L61.6 84.6Q50 87.6 38.4 84.6Z" fill={pot.band} />
        <path d="M34.4 59.6Q50 62.4 65.6 59.6L65 65Q50 67.8 35 65Z" fill={pot.rim} />
        <path d="M35.8 60.4Q50 58.2 64.2 60.4Q50 62.2 35.8 60.4Z" fill="#6B5444" />
        </g>
        {FRONT.map((l, i) => <LeafShape key={`f${i}`} {...l} />)}
        {/* The front cord runs over the leaves, like a real hanger */}
        <path d="M50 25 51.5 66" stroke="#A98466" strokeWidth={1} fill="none" strokeLinecap="round" />
      </g>
    </svg>
  )
}
