import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { RotateCcw, Search } from 'lucide-react'
import BackButton from '../components/BackButton'
import { buddyCue, buddyMouth, talkTime } from '../lib/buddyTalk'
import PlantImage from '../components/PlantImage'
import { useToast } from '../components/Toast'
import Latin from '../components/Latin'
import { db, type Plant } from '../db/db'
import { addEntry } from '../db/diary'
import { getSpecies, searchSpecies, type Species } from '../data/species'
import { diagnose, MAX_SYMPTOMS, SYMPTOMS, type Change, type CheckResult, type Light, type Soil, type SymptomId } from '../lib/diagnose'
import { isHeatingSeason } from '../lib/heating'
import { useToday } from '../lib/useToday'

type Step = 'plant' | 'symptom' | 'soil' | 'light' | 'changes' | 'thinking' | 'result'

const SOILS: { v: Soil; label: string }[] = [
  { v: 'wet', label: 'Nass' }, { v: 'moist', label: 'Feucht' }, { v: 'dry', label: 'Trocken' }, { v: 'unknown', label: 'Weiß ich nicht' },
]
const LIGHTS: { v: Light; label: string }[] = [
  { v: 'sun', label: 'In direkter Sonne' }, { v: 'bright', label: 'Hell, ohne pralle Sonne' }, { v: 'dark', label: 'Eher dunkel' }, { v: 'unknown', label: 'Weiß ich nicht' },
]
const CHANGES: { v: Change; label: string }[] = [
  { v: 'moved', label: 'Umgestellt' }, { v: 'draft', label: 'Zugluft oder Kälte' }, { v: 'heating', label: 'Nah an der Heizung' },
  { v: 'fertilized', label: 'Gerade gedüngt' }, { v: 'roots_out', label: 'Wurzeln wachsen raus / Erde trocknet sehr schnell' },
]

interface Bubble { from: 'buddy' | 'me'; text: string }

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** "Was fehlt ihr?": a short chat with the sprout buddy that narrows down what a plant is missing. */
export default function Check() {
  const [params] = useSearchParams()
  const toast = useToast()
  const today = useToday()
  const plants = useLiveQuery(() => db.plants.orderBy('createdAt').toArray(), [])
  const [plant, setPlant] = useState<Plant | undefined>()
  const [species, setSpecies] = useState<Species | undefined>()
  const [step, setStep] = useState<Step>('plant')
  const [chat, setChat] = useState<Bubble[]>([])
  const [symptoms, setSymptoms] = useState<SymptomId[]>([])
  const [soil, setSoil] = useState<Soil>('unknown')
  const [light, setLight] = useState<Light>('unknown')
  const [changes, setChanges] = useState<Change[]>([])
  const [result, setResult] = useState<CheckResult>()
  const [query, setQuery] = useState('')
  const [saved, setSaved] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)
  const chatRef = useRef<HTMLDivElement>(null)
  /** How many bubbles have already flown in, so history is never animated again. */
  const shown = useRef(0)

  const say = (b: Bubble[]) => setChat((c) => [...c, ...b])
  const name = plant?.nickname ?? species?.nameDe ?? 'deiner Pflanze'

  // Start: a plant from the URL (plant page), otherwise ask which one.
  useEffect(() => {
    if (!plants || chat.length) return
    const preset = plants.find((p) => p.id === params.get('pflanze'))
    if (preset) {
      startWith(preset, getSpecies(preset.speciesId))
    } else {
      say([{ from: 'buddy', text: 'Hallo! Ich bin der kleine Sprössling. Welche Pflanze macht dir Sorgen?' }])
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plants])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'end' })
  }, [chat, step])

  // New buddy lines fly out of the sprout buddy's mouth on the bottom bar while he talks.
  useLayoutEffect(() => {
    const rows = chatRef.current?.querySelectorAll<HTMLElement>('.chat__row')
    if (!rows) return
    let delay = 0
    for (let i = shown.current; i < chat.length; i++) {
      const b = chat[i]
      const el = rows[i]?.querySelector<HTMLElement>('.chat__bubble')
      if (!el) continue
      if (b.from === 'me') {
        el.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'ease-out', fill: 'backwards' })
        continue
      }
      const start = delay
      window.setTimeout(() => buddyCue({ kind: 'talk', ms: talkTime(b.text) }), start)
      const mouth = buddyMouth()
      if (mouth && !reduceMotion()) {
        const r = el.getBoundingClientRect()
        const dx = mouth.x - r.left
        const dy = mouth.y - r.bottom
        el.style.transformOrigin = 'bottom left'
        el.animate(
          [
            { opacity: 0, transform: `translate(${dx}px, ${dy}px) scale(0.08)` },
            { opacity: 1, offset: 0.35 },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 520, delay: start, easing: 'cubic-bezier(.2,.9,.3,1.15)', fill: 'backwards' },
        )
      } else {
        el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: start, fill: 'backwards' })
      }
      delay += Math.min(900, talkTime(b.text) * 0.6)
    }
    shown.current = chat.length
  }, [chat])

  // Let the buddy think while the answer is worked out, and stop talking when leaving.
  useEffect(() => { if (step === 'thinking') buddyCue({ kind: 'think', ms: 1300 }) }, [step])
  useEffect(() => () => buddyCue({ kind: 'stop' }), [])

  function startWith(p: Plant | undefined, s: Species | undefined) {
    if (!s) return
    setPlant(p)
    setSpecies(s)
    const who = p?.nickname ?? s.nameDe
    say([
      ...(p || chat.length ? [{ from: 'me' as const, text: who }] : []),
      { from: 'buddy', text: `Oh je, was ist mit ${who} los? Was fällt dir auf? Du kannst bis zu ${MAX_SYMPTOMS} Dinge antippen.` },
    ])
    setStep('symptom')
  }

  function toggleSymptom(id: SymptomId) {
    setSymptoms((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : cur.length < MAX_SYMPTOMS ? [...cur, id] : cur))
  }

  const symptomText = (ids: SymptomId[]) => ids.map((id) => SYMPTOMS.find((x) => x.id === id)!.label).join(', ')

  function confirmSymptoms() {
    if (!symptoms.length) return
    say([
      { from: 'me', text: symptomText(symptoms) },
      symptoms.includes('pests')
        ? { from: 'buddy', text: 'Igitt, ungebetene Gäste! Wie fühlt sich die Erde etwa 2–3 cm tief an? Steck kurz einen Finger rein.' }
        : { from: 'buddy', text: 'Verstehe. Steck mal einen Finger etwa 2–3 cm tief in die Erde: Wie fühlt sie sich an?' },
    ])
    setStep('soil')
  }

  function pickSoil(v: Soil) {
    setSoil(v)
    say([{ from: 'me', text: SOILS.find((x) => x.v === v)!.label }, { from: 'buddy', text: `Danke! Und wo steht ${name}?` }])
    setStep('light')
  }

  function pickLight(v: Light) {
    setLight(v)
    say([{ from: 'me', text: LIGHTS.find((x) => x.v === v)!.label }, { from: 'buddy', text: 'Letzte Frage: Hat sich in letzter Zeit etwas verändert? Du kannst mehreres antippen.' }])
    setStep('changes')
  }

  function finish() {
    const picked = changes.length ? changes.map((c) => CHANGES.find((x) => x.v === c)!.label).join(', ') : 'Nichts davon'
    say([{ from: 'me', text: picked }, { from: 'buddy', text: 'Hmm, lass mich kurz überlegen …' }])
    setStep('thinking')
    const r = diagnose(species!, { symptoms, soil, light, changes }, {
      noDrainage: plant ? !plant.pot.drainage : undefined,
      onWindowsill: plant?.onWindowsill,
      nearRadiator: plant?.nearRadiator,
      winter: isHeatingSeason(today),
    })
    window.setTimeout(() => {
      setResult(r)
      say([{
        from: 'buddy',
        text: r.findings.length
          ? `Ich glaube, es liegt am ehesten an: ${r.findings[0].title}.`
          : 'Dazu finde ich leider nichts Eindeutiges. Beobachte sie ein paar Tage und mach regelmäßig die Fingerprobe.',
      }])
      setStep('result')
    }, 1100)
  }

  function restart() {
    shown.current = 0
    setChat([])
    setSymptoms([])
    setSoil('unknown')
    setLight('unknown')
    setChanges([])
    setResult(undefined)
    setSaved(false)
    if (plant || species) {
      const p = plant, s = species
      setChat([])
      window.setTimeout(() => startWith(p, s), 0)
    } else {
      setStep('plant')
      say([{ from: 'buddy', text: 'Welche Pflanze macht dir Sorgen?' }])
    }
  }

  async function saveToDiary() {
    if (!plant || !result?.findings.length) return
    await addEntry({ plantId: plant.id, day: today, type: 'problem', text: `${symptomText(symptoms)}. Vermutlich: ${result.findings.map((f) => f.title).join(', ')}.` })
    setSaved(true)
    toast('Im Tagebuch notiert')
  }

  const lexHits = query.trim() ? searchSpecies(query).slice(0, 6) : []

  return (
    <div className="plant-check">
      <div className="top-bar"><BackButton fallback={plant ? `/pflanze/${plant.id}` : '/profil'} /></div>
      <header className="screen-header">
        <div>
          <div className="screen-header__kicker">Pflanzen-Check</div>
          <h1 className="screen-header__title">Was fehlt ihr?</h1>
        </div>
      </header>

      <div className="chat" aria-live="polite" ref={chatRef}>
        {chat.map((b, i) => (
          <div key={i} className={`chat__row chat__row--${b.from}`}>
            <p className="chat__bubble">{b.text}</p>
          </div>
        ))}
        {step === 'thinking' && (
          <div className="chat__row chat__row--buddy chat__row--typing">
            <p className="chat__bubble chat__typing" aria-label="denkt nach"><span /><span /><span /></p>
          </div>
        )}

        {step === 'result' && result && (
          <div className="check-result">
            {result.findings.map((f, i) => (
              <section key={f.cause} className={`check-card${i === 0 ? ' check-card--top' : ''}`}>
                <div className="check-card__kicker">{i === 0 ? 'Am wahrscheinlichsten' : 'Auch möglich'}</div>
                <h2 className="check-card__title">{f.title}</h2>
                {f.explains.length > 1 && <p className="check-card__explains">Passt zu: {f.explains.join(', ')}</p>}
                {f.reasons.length > 0 && (
                  <ul className="check-card__reasons">{f.reasons.slice(0, 3).map((r) => <li key={r}>{r}</li>)}</ul>
                )}
                {f.tips.length > 0 && (
                  <>
                    <div className="check-card__label">Was hilft</div>
                    <ul className="check-card__tips">{f.tips.map((t) => <li key={t}>{t}</li>)}</ul>
                  </>
                )}
              </section>
            ))}
            {result.pests.length > 0 && (
              <p className="small">Bei {species?.nameDe} kommen besonders vor: {result.pests.join(', ')}.</p>
            )}
            <p className="small muted">Ich bin nur ein kleiner Sprössling und kann mich irren. Beobachte deine Pflanze ein paar Tage: Wird es nicht besser, frag noch einmal.</p>
            <div className="action-row">
              {plant && result.findings.length > 0 && (
                <button type="button" className="button button--primary" disabled={saved} onClick={saveToDiary}>
                  {saved ? 'Notiert' : 'Im Tagebuch notieren'}
                </button>
              )}
              <button type="button" className="button button--ghost" onClick={restart}><RotateCcw size={16} aria-hidden="true" /> Nochmal</button>
            </div>
            {plant && <Link to={`/pflanze/${plant.id}`} className="link small">Zurück zu {plant.nickname}</Link>}
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Answer choices */}
      <div className="chat-answers">
        {step === 'plant' && (
          <>
            {plants && plants.length > 0 && (
              <div className="chip-row">
                {plants.map((p) => (
                  <button key={p.id} type="button" className="chip chip--toggle chat-plant" onClick={() => startWith(p, getSpecies(p.speciesId))}>
                    <PlantImage photo={p.photo} className="chat-plant__img" seed={p.id} /> {p.nickname}
                  </button>
                ))}
              </div>
            )}
            <label className="search">
              <Search size={16} aria-hidden="true" />
              <input type="search" placeholder="Andere Art aus dem Lexikon" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Art suchen" />
            </label>
            {lexHits.map((s) => (
              <button key={s.id} type="button" className="pick-row" onClick={() => startWith(undefined, s)}>
                <span className="pick-row__text">
                  <span className="plant-name plant-name--sm">{s.nameDe}</span>
                  <span className="latin-name"><Latin name={s.nameLatin} /></span>
                </span>
              </button>
            ))}
          </>
        )}
        {step === 'symptom' && (
          <>
            <div className="chip-row">
              {SYMPTOMS.map((x) => {
                const on = symptoms.includes(x.id)
                const full = !on && symptoms.length >= MAX_SYMPTOMS
                return (
                  <button key={x.id} type="button" className={`chip chip--toggle${on ? ' chip--on' : ''}`} aria-pressed={on} disabled={full} onClick={() => toggleSymptom(x.id)}>
                    {x.label}
                  </button>
                )
              })}
            </div>
            <button type="button" className="button button--primary" disabled={!symptoms.length} onClick={confirmSymptoms}>
              {symptoms.length ? `Weiter (${symptoms.length} von ${MAX_SYMPTOMS})` : 'Tipp an, was dir auffällt'}
            </button>
          </>
        )}
        {step === 'soil' && (
          <div className="chip-row">{SOILS.map((x) => <button key={x.v} type="button" className="chip chip--toggle" onClick={() => pickSoil(x.v)}>{x.label}</button>)}</div>
        )}
        {step === 'light' && (
          <div className="chip-row">{LIGHTS.map((x) => <button key={x.v} type="button" className="chip chip--toggle" onClick={() => pickLight(x.v)}>{x.label}</button>)}</div>
        )}
        {step === 'changes' && (
          <>
            <div className="chip-row">
              {CHANGES.map((x) => (
                <button
                  key={x.v}
                  type="button"
                  className={`chip chip--toggle${changes.includes(x.v) ? ' chip--on' : ''}`}
                  aria-pressed={changes.includes(x.v)}
                  onClick={() => setChanges((c) => (c.includes(x.v) ? c.filter((y) => y !== x.v) : [...c, x.v]))}
                >
                  {x.label}
                </button>
              ))}
            </div>
            <button type="button" className="button button--primary" onClick={finish}>{changes.length ? 'Weiter' : 'Nichts davon'}</button>
          </>
        )}
      </div>
      {step === 'plant' && !plants?.length && <p className="muted small">Noch keine Pflanzen im Regal: such die Art einfach im Lexikon.</p>}
    </div>
  )
}
