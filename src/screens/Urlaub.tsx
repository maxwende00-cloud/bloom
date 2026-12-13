import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { Check, Pencil, Printer, Share2, Trash2 } from 'lucide-react'
import BackButton from '../components/BackButton'
import ScreenHeader from '../components/ScreenHeader'
import PlantImage from '../components/PlantImage'
import { DoodleSuitcase } from '../components/Doodle'
import { useToast } from '../components/Toast'
import { db, isRooting, type Plant, type Room } from '../db/db'
import { generalRules, getSpecies, type Species } from '../data/species'
import { addDays, daysBetween, parseIso } from '../lib/dates'
import { useToday } from '../lib/useToday'
import { saveTrip, useTrip } from '../lib/trip'
import { seasonPhase } from '../lib/watering'
import { isValidTrip, planTrip, prepDay, tripLength, tripPhase, visitDays, type PlantPlan, type Trip } from '../lib/vacation'

const dayFmt = new Intl.DateTimeFormat('de-DE', { weekday: 'short', day: 'numeric', month: 'short' })
const longFmt = new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'long' })
const fmt = (iso: string) => dayFmt.format(parseIso(iso))
const fmtLong = (iso: string) => longFmt.format(parseIso(iso))

interface Row { plant: Plant; species: Species; room?: Room; plan: PlantPlan }

/** Checklist for the days before leaving; only advice the app can back up. */
function checklist(trip: Trip, rows: Row[], needHelp: Row[], cuttings: Plant[]): { id: string; text: string }[] {
  const items = [{ id: 'water', text: `Am ${fmt(prepDay(trip))} alle Pflanzen mit der Fingerprobe prüfen und gießen, wo die Erde trocken ist. Der Plan geht davon aus.` }]
  const warmest = rows.filter((r) => r.species.tempMinC !== null).sort((a, b) => b.species.tempMinC! - a.species.tempMinC!)[0]
  if (warmest) {
    items.push({ id: 'temp', text: `Heizung nicht zu weit herunterdrehen: ${warmest.plant.nickname} braucht mindestens ${warmest.species.tempMinC} °C.` })
  }
  const sill = rows.filter((r) => r.plant.onWindowsill)
  const phase = seasonPhase(trip.from)
  if (sill.length && (phase === 'winter' || phase === 'to-winter')) {
    items.push({ id: 'sill', text: `Bei heruntergedrehter Heizung wird es an der Fensterbank besonders kalt: ${sill.map((r) => r.plant.nickname).join(', ')} ein Stück vom Fenster wegrücken.` })
  }
  const humid = rows.filter((r) => r.species.humidity?.startsWith('hoch'))
  if (humid.length >= 2) {
    items.push({ id: 'humid', text: `Pflanzen mit hohem Feuchtebedarf an einen hellen Platz zusammenstellen: ${humid.map((r) => r.plant.nickname).join(', ')}.` })
  }
  if (cuttings.length) {
    items.push({ id: 'cuttings', text: `Ableger im Blick behalten: ${cuttings.map((p) => p.nickname).join(', ')}. Für sie gibt es keinen Gießplan, sag deiner Pflanzensitterin oder deinem Pflanzensitter, worauf sie achten sollen.` })
  }
  if (needHelp.length) {
    items.push({ id: 'sheet', text: 'Pflegezettel teilen oder ausdrucken.' })
    items.push({ id: 'keys', text: 'Schlüssel übergeben und zeigen, wo die Pflanzen stehen.' })
  }
  return items
}

function sitterText(trip: Trip, needHelp: Row[]): string {
  const days = visitDays(needHelp.map((r) => r.plan))
  const byId = new Map(needHelp.map((r) => [r.plant.id, r]))
  const label = (r: Row) => `${r.plant.nickname} (${r.species.nameDe}${r.room ? `, ${r.room.name}` : ''})`
  const lines = [
    `Pflanzenplan${trip.sitter ? ` für ${trip.sitter}` : ''}: ${fmtLong(trip.from)} bis ${fmtLong(trip.to)}`,
    'Danke, dass du dich um meine Pflanzen kümmerst!',
    '',
    'Wann gießen:',
    ...days.map((d) => `• ${fmt(d.day)}: ${d.plantIds.map((id) => label(byId.get(id)!)).join(', ')}`),
    '',
    'So gießen:',
    ...needHelp.map((r) => `• ${label(r)}: ${r.species.waterRule}${r.plan.checkFirst ? ' Erst prüfen, ob die Erde ganz trocken ist.' : ''}`),
    '',
    `Fingerprobe: ${generalRules.finger_test}`,
    '',
    'Alle anderen Pflanzen brauchen in der Zeit kein Wasser.',
  ]
  return lines.join('\n')
}

function TripForm({ trip, today, onDone }: { trip?: Trip; today: string; onDone: () => void }) {
  const [from, setFrom] = useState(trip?.from ?? addDays(today, 7))
  const [to, setTo] = useState(trip?.to ?? addDays(today, 14))
  const [sitter, setSitter] = useState(trip?.sitter ?? '')
  const [error, setError] = useState<string | null>(null)
  return (
    <form
      className="card vacation-form"
      onSubmit={(e) => {
        e.preventDefault()
        const err = isValidTrip(from, to, today)
        setError(err)
        if (err) return
        saveTrip({ from, to, sitter: sitter.trim() || undefined, done: trip?.done ?? [] })
        onDone()
      }}
    >
      <div className="field-row">
        <label className="field">
          <span className="field__label">Erster Tag weg</span>
          <input className="input" type="date" value={from} min={today} onChange={(e) => setFrom(e.target.value)} required />
        </label>
        <label className="field">
          <span className="field__label">Letzter Tag weg</span>
          <input className="input" type="date" value={to} min={from || today} onChange={(e) => setTo(e.target.value)} required />
        </label>
      </div>
      <label className="field">
        <span className="field__label">Wer gießt? <span className="muted">(optional)</span></span>
        <input className="input" type="text" value={sitter} maxLength={40} placeholder="z. B. Lotte von nebenan" onChange={(e) => setSitter(e.target.value)} />
      </label>
      {error && <p className="hint hint--warn" role="alert">{error}</p>}
      <button type="submit" className="button button--primary">{trip ? 'Plan aktualisieren' : 'Plan erstellen'}</button>
    </form>
  )
}

export default function Urlaub() {
  const today = useToday()
  const trip = useTrip()
  const toast = useToast()
  const [editing, setEditing] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const data = useLiveQuery(async () => {
    const [plants, rooms] = await Promise.all([db.plants.orderBy('createdAt').toArray(), db.rooms.toArray()])
    return { plants, rooms }
  }, [])

  const header = (
    <>
      <div className="top-bar"><BackButton fallback="/profil" /></div>
      <ScreenHeader kicker="Damit niemand verdurstet" title="Urlaubsmodus" />
    </>
  )

  if (!data) return header

  if (!trip || editing) {
    return (
      <>
        {header}
        {!trip && (
          <section className="vacation-intro">
            <span className="vacation-intro__icon"><DoodleSuitcase size={30} /></span>
            <p>Sag Bloom, wann du weg bist. Du siehst dann, welche Pflanzen das allein schaffen, wer an welchem Tag Wasser braucht, und bekommst einen Pflegezettel für deine Pflanzensitterin oder deinen Pflanzensitter.</p>
          </section>
        )}
        <TripForm trip={trip} today={today} onDone={() => setEditing(false)} />
        {editing && <button type="button" className="button button--ghost" onClick={() => setEditing(false)}>Abbrechen</button>}
      </>
    )
  }

  const rows: Row[] = []
  for (const plant of data.plants) {
    const species = getSpecies(plant.speciesId)
    // Ableger still rooting have no watering schedule; they are listed in the checklist instead.
    if (!species || isRooting(plant)) continue
    rows.push({ plant, species, room: data.rooms.find((r) => r.id === plant.roomId), plan: undefined as unknown as PlantPlan })
  }
  const plan = planTrip(rows.map((r) => ({
    id: r.plant.id, start: r.species.startIntervalDays, pot: r.plant.pot, learnedFactor: r.plant.learnedFactor, checkFirst: r.species.drynessCheck === 'dry_fully',
  })), trip)
  const rowById = new Map(rows.map((r) => [r.plant.id, r]))
  const needHelp = plan.needHelp.map((p) => ({ ...rowById.get(p.id)!, plan: p }))
  const alone = plan.alone.map((p) => ({ ...rowById.get(p.id)!, plan: p }))
  const all = [...needHelp, ...alone]
  const items = checklist(trip, all, needHelp, data.plants.filter((p) => isRooting(p)))
  const phase = tripPhase(trip, today)
  const done = new Set(trip.done ?? [])
  const toggle = (id: string) => {
    const next = new Set(done)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    saveTrip({ ...trip, done: [...next] })
  }
  const sitterName = trip.sitter ?? 'deine Pflanzensitterin oder deinen Pflanzensitter'

  async function share() {
    const text = sitterText(trip!, needHelp)
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Pflanzenplan', text })
        return
      }
      await navigator.clipboard.writeText(text)
      toast('Pflegezettel kopiert: jetzt in eine Nachricht einfügen')
    } catch (e) {
      if ((e as Error).name !== 'AbortError') toast('Teilen hat nicht geklappt')
    }
  }

  return (
    <>
      {header}

      <section className="summary-card vacation-card">
        <div className="vacation-card__top">
          <div>
            <div className="vacation-card__dates">{fmtLong(trip.from)} bis {fmtLong(trip.to)}</div>
            <div className="small">
              {tripLength(trip)} {tripLength(trip) === 1 ? 'Tag' : 'Tage'} weg
              {phase === 'upcoming' && ` · in ${daysBetween(today, trip.from)} ${daysBetween(today, trip.from) === 1 ? 'Tag' : 'Tagen'}`}
              {phase === 'away' && ' · gerade unterwegs'}
            </div>
          </div>
          <button type="button" className="icon-button" aria-label="Reise ändern" onClick={() => setEditing(true)}>
            <Pencil size={18} aria-hidden="true" />
          </button>
        </div>
        {all.length > 0 && (
          <div className="vacation-card__stats">
            <span><strong>{alone.length}</strong> {alone.length === 1 ? 'schafft' : 'schaffen'} das allein</span>
            <span><strong>{needHelp.length}</strong> {needHelp.length === 1 ? 'braucht' : 'brauchen'} Hilfe</span>
          </div>
        )}
      </section>

      {phase === 'back' && (
        <p className="hint">Willkommen zurück! Mach zuerst bei allen Pflanzen die Fingerprobe, bevor du gießt; die Erinnerungen laufen ab jetzt normal weiter.</p>
      )}

      {all.length === 0 && <p className="muted">Noch keine Pflanzen im Regal, also gibt es nichts zu planen.</p>}

      {needHelp.length > 0 && (
        <>
          <h2 className="section-label">Für {sitterName}</h2>
          <div className="vacation-list">
            {needHelp.map((r) => (
              <Link key={r.plant.id} to={`/pflanze/${r.plant.id}`} className="vacation-plant">
                <PlantImage photo={r.plant.photo} className="vacation-plant__image" seed={r.plant.id} />
                <div className="vacation-plant__body">
                  <div className="plant-name plant-name--sm">{r.plant.nickname}</div>
                  <div className="small muted">{r.species.nameDe}{r.room ? ` · ${r.room.name}` : ''}</div>
                  <div className="chip-row chip-row--tight">
                    {r.plan.visits.map((d) => <span key={d} className="chip chip--water">{fmt(d)}</span>)}
                  </div>
                  <div className="small">{r.species.waterRule}{r.plan.checkFirst && ' Erst prüfen, ob die Erde ganz trocken ist.'}</div>
                </div>
              </Link>
            ))}
          </div>
          <div className="action-row no-print">
            <button type="button" className="button button--primary" onClick={share}><Share2 size={16} aria-hidden="true" /> Pflegezettel teilen</button>
            <button type="button" className="button button--ghost" onClick={() => window.print()}><Printer size={16} aria-hidden="true" /> Drucken</button>
          </div>
        </>
      )}

      {alone.length > 0 && (
        <>
          <h2 className="section-label">Schaffen das allein</h2>
          <div className="vacation-alone">
            {alone.map((r) => (
              <div key={r.plant.id} className="vacation-alone__item">
                <span className="vacation-alone__ok" aria-hidden="true"><Check size={14} /></span>
                <span className="vacation-alone__name">{r.plant.nickname}</span>
                <span className="small muted">
                  {r.plan.spareDays <= 0 ? 'gießen, sobald du zurück bist' : `noch ${r.plan.spareDays} ${r.plan.spareDays === 1 ? 'Tag' : 'Tage'} Puffer`}
                </span>
              </div>
            ))}
          </div>
        </>
      )}

      {phase === 'upcoming' && all.length > 0 && (
        <>
          <h2 className="section-label">Vor der Abreise</h2>
          <ul className="checklist no-print">
            {items.map((it) => (
              <li key={it.id}>
                <label className={`checklist__item${done.has(it.id) ? ' checklist__item--done' : ''}`}>
                  <input type="checkbox" checked={done.has(it.id)} onChange={() => toggle(it.id)} />
                  <span>{it.text}</span>
                </label>
              </li>
            ))}
          </ul>
        </>
      )}

      <p className="small muted">
        Der Plan rechnet mit den Gieß-Intervallen aus deinem Regal (Jahreszeit, Topf, Gelerntes). Die Fingerprobe entscheidet immer zuletzt.
      </p>

      <div className="danger-zone no-print">
        {confirmDelete ? (
          <>
            <span>{phase === 'back' ? 'Urlaub beenden? Der Plan wird gelöscht, deine Pflanzen bleiben.' : 'Urlaub löschen? Deine Pflanzen bleiben, nur der Plan verschwindet.'}</span>
            <div className="danger-zone__buttons">
              <button type="button" className="button button--ghost" onClick={() => setConfirmDelete(false)}>Abbrechen</button>
              <button type="button" className="button button--danger" onClick={() => { saveTrip(undefined); setConfirmDelete(false); toast(phase === 'back' ? 'Willkommen zurück!' : 'Urlaub gelöscht') }}>{phase === 'back' ? 'Beenden' : 'Löschen'}</button>
            </div>
          </>
        ) : (
          <button type="button" className="button button--ghost" onClick={() => setConfirmDelete(true)}>
            <Trash2 size={16} aria-hidden="true" /> {phase === 'back' ? 'Urlaub beenden' : 'Urlaub löschen'}
          </button>
        )}
      </div>
    </>
  )
}
