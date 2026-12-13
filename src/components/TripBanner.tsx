import { Link } from 'react-router-dom'
import { DoodleSuitcase } from './Doodle'
import { useTrip } from '../lib/trip'
import { daysBetween, parseIso } from '../lib/dates'
import { tripPhase } from '../lib/vacation'

const fmt = new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'long' })
const d = (iso: string) => fmt.format(parseIso(iso))

/** Heute: a note about the planned trip (two weeks before, while away, and just after). */
export default function TripBanner({ today }: { today: string }) {
  const trip = useTrip()
  if (!trip) return null
  const phase = tripPhase(trip, today)
  if (phase === 'over') return null
  const until = daysBetween(today, trip.from)
  if (phase === 'upcoming' && until > 14) return null
  const text =
    phase === 'upcoming'
      ? { title: until === 1 ? 'Morgen geht’s los' : `Urlaub in ${until} Tagen`, sub: 'Plan und Checkliste für vor der Abreise ansehen' }
      : phase === 'away'
        ? { title: `Unterwegs bis ${d(trip.to)}`, sub: trip.sitter ? `${trip.sitter} kümmert sich. Zum Gießplan` : 'Zum Gießplan für die Pflanzensitter' }
        : { title: 'Willkommen zurück!', sub: 'Erst Fingerprobe, dann gießen. Hier den Urlaub beenden' }
  return (
    <Link to="/urlaub" className="trip-banner">
      <span className="trip-banner__icon" aria-hidden="true"><DoodleSuitcase size={22} /></span>
      <span><strong>{text.title}</strong>{text.sub}</span>
    </Link>
  )
}
