import { DoodleFlower } from './Doodle'

/** Bloom mark: a hand-drawn flower on a cream disc, set in an olive pebble. */
export default function Logo() {
  return (
    <span className="logo-pebble" aria-hidden="true">
      <span className="logo-pebble__disc">
        <DoodleFlower size={24} strokeWidth={1.7} />
      </span>
    </span>
  )
}
