import { DoodleSprout } from './Doodle'

/** Blattwerk mark: a hand-drawn sprout on a moss pebble. */
export default function Logo() {
  return (
    <span className="logo-pebble" aria-hidden="true">
      <DoodleSprout size={24} strokeWidth={2.1} />
    </span>
  )
}
