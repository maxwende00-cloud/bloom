/**
 * Hand-drawn icon set ("Doodles"): simple line drawings with slightly uneven strokes,
 * so they look drawn rather than constructed. Same props as Lucide icons, so they can be
 * swapped in anywhere. 24×24 grid, round caps, currentColor.
 */
import type { SVGProps } from 'react'

export type DoodleProps = Omit<SVGProps<SVGSVGElement>, 'children'> & { size?: number; strokeWidth?: number }
export type DoodleIcon = (props: DoodleProps) => React.JSX.Element

/**
 * The hand-drawn wobble is an SVG turbulence filter. Instead of one filter per icon, a handful
 * of shared filters is rendered once (<DoodleFilters /> in App): four "handwriting" variants so
 * neighbouring icons wobble differently, each in a light version for small icons (one noise
 * octave, less displacement: cheaper to draw and crisper) and a full one for larger icons.
 */
const VARIANTS = [10, 17, 24, 31]

export function DoodleFilters() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: 'absolute' }}>
      {VARIANTS.map((seed, i) => [
        <filter key={`s${i}`} id={`doodle-s${i}`} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.055" numOctaves="1" seed={seed} result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="0.8" xChannelSelector="R" yChannelSelector="G" />
        </filter>,
        <filter key={`l${i}`} id={`doodle-l${i}`} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.055" numOctaves="2" seed={seed} result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.5" xChannelSelector="R" yChannelSelector="G" />
        </filter>,
      ])}
    </svg>
  )
}

let iconCounter = 0

function make(paths: string[], name: string, filled: string[] = []): DoodleIcon {
  const variant = iconCounter++ % VARIANTS.length
  const Icon = ({ size = 24, strokeWidth = 1.8, ...rest }: DoodleProps) => {
    const filter = `url(#doodle-${size < 18 ? 's' : 'l'}${variant})`
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        overflow="visible"
        {...rest}
      >
        <g filter={filter}>
          {paths.map((d) => <path key={d} d={d} />)}
          {filled.map((d) => <path key={d} d={d} fill="currentColor" stroke="none" />)}
        </g>
      </svg>
    )
  }
  Icon.displayName = `Doodle${name}`
  return Icon
}

export const DoodleSun = make([
  'M12 7.6c2.5-.1 4.5 2 4.4 4.5-.1 2.4-2.1 4.3-4.6 4.2-2.4-.1-4.1-2.2-4-4.6.1-2.3 1.9-4 4.2-4.1z',
  'M12.1 2.7v2.1', 'M11.9 19.3v2', 'M4.5 4.9l1.5 1.4', 'M18 17.8l1.4 1.5',
  'M2.7 12.2h2.1', 'M19.2 11.8h2.2', 'M4.8 19.3l1.4-1.5', 'M17.9 6.1l1.5-1.4',
], 'Sun')

export const DoodleSnow = make([
  'M12 3.2c.1 5.9.1 11.8-.1 17.6', 'M4.4 7.7c5.1 2.9 10.2 5.8 15.2 8.8', 'M4.5 16.6c5-3 10.1-6 15.2-8.9',
  'M9.9 4.9l2.1 1.6 2-1.7', 'M10 19.2l2-1.6 2.1 1.5',
], 'Snow')

/** Potted plant: the shelf tab. */
export const DoodlePot = make([
  'M5.7 11.5c4.3-.3 8.6-.3 12.8.1l-.1 1.9c-4.2.2-8.5.2-12.7-.1z',
  'M6.7 13.4l1.2 6.8c.1.6.6 1 1.2 1h5.8c.6 0 1.1-.4 1.2-1l1.2-6.7',
  'M12.1 11.3c-.1-2.3.2-4.4 1-6.4',
  'M13 6.5c1.1-2 3.2-2.9 5.3-2.6-.3 2.2-2.2 3.8-4.6 3.9',
  'M12.3 9c-1.4-1.6-3.6-2.1-5.4-1.4.6 1.9 2.7 3 4.9 2.6',
], 'Pot')

export const DoodleHeart = make([
  'M12 20.1c-3.3-2.4-7.5-5.5-8.1-9.2-.4-2.8 1.3-5.1 3.9-5.2 1.8-.1 3.2.9 4.2 2.5.9-1.7 2.5-2.8 4.3-2.6 2.5.3 4 2.6 3.6 5.2-.6 3.8-4.6 6.9-7.9 9.3z',
  'M12 8.2c.3-1.6 1.1-2.9 2.5-3.7',
], 'Heart')

export const DoodlePerson = make([
  'M12 4c2 0 3.5 1.6 3.4 3.6-.1 2-1.6 3.5-3.5 3.4-1.9 0-3.4-1.6-3.3-3.6C8.7 5.5 10.1 4 12 4z',
  'M4.7 20.3c.5-3.8 3.6-6.4 7.4-6.3 3.9.1 6.9 2.6 7.3 6.2',
], 'Person')

export const DoodleCan = make([
  'M5.1 10.3c3.1-.3 6.2-.3 9.3.1l-.6 8.5c-.1.8-.7 1.3-1.5 1.3H7.2c-.8 0-1.4-.6-1.5-1.3l-.6-8.6z',
  'M14.1 13.3l4.5-4.2', 'M17.5 8.2l2.6 1.8',
  'M7.3 10.1c-.2-2.4 1.2-4 2.9-4 1.8 0 3.2 1.5 3 4',
  'M20.4 12.8v.7', 'M21.3 15.3v.7',
], 'Can')

export const DoodleDrop = make([
  'M12 3.4c2.6 3.4 5.4 6.6 5.4 10.2 0 3.1-2.4 5.6-5.5 5.6-3 0-5.4-2.5-5.3-5.6.1-3.7 2.8-6.8 5.4-10.2z',
  'M9.6 14.2c.1 1.3.9 2.3 2.1 2.6',
], 'Drop')

export const DoodleSprout = make([
  'M12 21c0-3.6-.1-7.1.3-10.4',
  'M12.2 12.4C10.6 9.6 7.4 8.3 4.4 9.1c1.2 3 4.6 4.4 7.8 3.3z',
  'M12.4 10.9c1.4-3.1 4.6-4.7 7.6-4-.9 3.1-4.2 4.9-7.6 4z',
], 'Sprout')

export const DoodleLeaf = make([
  'M5.1 19c-.5-6.7 4.4-13 14.5-14.2.9 9.6-4.9 14.7-11.6 14.6',
  'M5.1 19c3.4-4.3 6.6-7.5 10.3-10.3',
  'M3.8 20.4l1.3-1.4',
], 'Leaf')

export const DoodleCamera = make([
  'M4 8.4c0-.8.6-1.4 1.4-1.4h2.4l1.5-2h5.4l1.4 2h2.6c.8 0 1.4.6 1.4 1.4v9.3c0 .8-.6 1.4-1.4 1.4H5.4c-.8 0-1.4-.6-1.4-1.4V8.4z',
  'M12 9.6c1.9 0 3.3 1.5 3.3 3.3 0 1.9-1.5 3.3-3.4 3.3-1.8 0-3.2-1.5-3.2-3.3 0-1.9 1.5-3.3 3.3-3.3z',
], 'Camera')

export const DoodleNote = make([
  'M6 4.2c3.6-.2 7.2-.2 10.8.1l-.2 9.1', 'M16.4 17.2l-.1 2.7c-3.5.2-7 .2-10.5 0L6 4.2',
  'M8.6 8.4h5.6', 'M8.6 11.6h5', 'M8.6 14.8h3.2',
  'M14.6 18.6l5.3-6.7 1.6 1.2-5.3 6.7-2 .7.4-1.9z',
], 'Note')

/** Pot with an arrow: repotted. */
export const DoodleRepot = make([
  'M6.2 12.6c3.9-.2 7.8-.2 11.7.1l-.1 1.6c-3.8.2-7.7.2-11.5 0z',
  'M7.1 14.4l1 5.7c.1.6.6 1 1.2 1h5.4c.6 0 1.1-.4 1.2-1l1-5.6',
  'M12 10.6c0-2.3.1-4.5-.1-6.8', 'M9.4 6.3L12 3.6l2.7 2.6',
], 'Repot')

export const DoodleProblem = make([
  'M12 3.9c3.1 5 6.1 10.1 8.9 15.3.3.6-.1 1.3-.8 1.3H3.9c-.7 0-1.1-.7-.8-1.3 2.8-5.2 5.8-10.3 8.9-15.3z',
  'M12.1 9.6c-.1 1.6-.1 3.1 0 4.6',
], 'Problem', ['M12 16.4c.6 0 1 .4 1 1s-.4 1-1 1-1-.5-1-1 .4-1 1-1z'])

export const DoodleBook = make([
  'M12 6.6c-2.4-1.6-5.3-2-8-1.5v13.3c2.8-.5 5.6 0 8 1.5 2.4-1.5 5.2-2 8-1.5V5.1c-2.7-.5-5.6-.1-8 1.5z',
  'M12 6.7c.1 4.2.1 8.5-.1 12.7',
], 'Book')

/** Suitcase: Urlaubsmodus. */
export const DoodleSuitcase = make([
  'M4.2 8.3c5.2-.3 10.4-.3 15.6 0 .7.1 1.1.6 1.1 1.3l-.2 8.9c0 .7-.5 1.2-1.2 1.2-5.1.2-10.1.2-15.2 0-.7 0-1.2-.6-1.2-1.3l.1-8.8c0-.7.4-1.2 1-1.3z',
  'M9 8.1c-.1-1.3 0-2.4.2-3.3.9-.3 4.4-.3 5.5 0 .2 1 .3 2.1.2 3.3',
  'M8.1 8.6c.1 3.6.1 7.2-.1 10.8', 'M15.9 8.6c-.1 3.6 0 7.2.1 10.8',
], 'Suitcase')

export const DoodlePlus = make(['M12 5.2c.1 4.6.1 9.1-.1 13.6', 'M5.3 12.1c4.5-.2 9-.2 13.5.1'], 'Plus')


/** Five-petal flower: the Bloom logo. */
export const DoodleFlower = make([
  'M10.45 9.52C5.29 2.25 18.71 2.25 13.55 9.52',
  'M14.23 10.05C20.36 2.91 23.75 16.48 14.98 13.05',
  'M14.89 13.31C23.28 15.65 13.03 23.96 12.48 15.26',
  'M11.57 15.27C11.14 24.47 0.3 16 9.13 13.36',
  'M9.02 13.05C0.63 16.34 3.9 3.21 9.77 10.05',
  'M12 9.6c1.4 0 2.5 1.1 2.4 2.6-.1 1.4-1.2 2.4-2.6 2.3-1.3-.1-2.3-1.2-2.2-2.6.1-1.3 1.1-2.3 2.4-2.3z'
], 'Flower')
