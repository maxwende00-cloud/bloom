import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, Monitor, Moon, Pencil, Sun } from 'lucide-react'
import { DoodleBook, DoodleFlower, DoodlePot, DoodleSuitcase, DoodleProblem } from '../components/Doodle'
import { useTrip } from '../lib/trip'
import { parseIso } from '../lib/dates'

const tripFmt = new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'short' })
const tripDate = (iso: string) => tripFmt.format(parseIso(iso))
import ScreenHeader from '../components/ScreenHeader'
import BackupCard from '../components/BackupCard'
import InstallCard from '../components/InstallCard'
import { species } from '../data/species'
import { useThemePref, type ThemePref } from '../lib/theme'
import { NAME_MAX, petsLabel, useName, usePets, type Pets } from '../lib/settings'

const petOptions: Pets[] = ['none', 'cat', 'dog', 'both']

const themes: { value: ThemePref; label: string; icon: typeof Sun }[] = [
  { value: 'system', label: 'System', icon: Monitor },
  { value: 'light', label: 'Hell', icon: Sun },
  { value: 'dark', label: 'Dunkel', icon: Moon },
]

export default function Profil() {
  const [theme, setTheme] = useThemePref()
  const [pets, setPets] = usePets()
  const [name, setName] = useName()
  const trip = useTrip()
  const shown = name.trim()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const save = () => { setName(draft.trim()); setEditing(false) }
  return (
    <>
      <ScreenHeader kicker={shown ? `Hallo, ${shown}!` : 'Einstellungen'} title="Profil" />

      <section className="card profile-card">
        <span className="profile-card__avatar" aria-hidden="true">
          {shown ? shown[0].toUpperCase() : <DoodleFlower size={30} />}
        </span>
        {shown && !editing ? (
          <>
            <div className="profile-card__who">
              <div className="profile-card__name">{shown}</div>
              <div className="muted small">Dein Profil auf diesem Gerät</div>
            </div>
            <button type="button" className="icon-button profile-card__edit" aria-label="Namen ändern" onClick={() => { setDraft(shown); setEditing(true) }}>
              <Pencil size={18} aria-hidden="true" />
            </button>
          </>
        ) : (
          <form
            className="field profile-card__field"
            onSubmit={(e) => { e.preventDefault(); save() }}
          >
            <label className="field__label" htmlFor="profile-name">Dein Name</label>
            <div className="inline-add">
              <input
                id="profile-name"
                className="input"
                type="text"
                value={draft}
                maxLength={NAME_MAX}
                autoComplete="given-name"
                autoFocus={editing}
                placeholder="Wie heißt du?"
                onChange={(e) => setDraft(e.target.value)}
              />
              <button type="submit" className="button button--primary" disabled={!draft.trim() && !shown}>Fertig</button>
            </div>
            <span className="field__hint">Bloom begrüßt dich damit auf der Heute-Seite. Bleibt nur auf diesem Gerät.</span>
          </form>
        )}
      </section>

      <nav className="menu" aria-label="Profil">
        <Link to="/lexikon" className="menu__item">
          <span className="menu__icon"><DoodleBook size={20} strokeWidth={1.75} aria-hidden="true" /></span>
          <span className="menu__text">
            <span className="menu__title">Lexikon</span>
            <span className="menu__sub">{species.length} Pflanzen mit Pflegewissen</span>
          </span>
          <ChevronRight size={20} strokeWidth={1.75} className="muted" aria-hidden="true" />
        </Link>
        <Link to="/raeume" className="menu__item">
          <span className="menu__icon menu__icon--rooms"><DoodlePot size={20} strokeWidth={1.75} aria-hidden="true" /></span>
          <span className="menu__text">
            <span className="menu__title">Räume</span>
            <span className="menu__sub">Umbenennen, löschen, neu anlegen</span>
          </span>
          <ChevronRight size={20} strokeWidth={1.75} className="muted" aria-hidden="true" />
        </Link>
        <Link to="/urlaub" className="menu__item">
          <span className="menu__icon menu__icon--trip"><DoodleSuitcase size={20} strokeWidth={1.75} aria-hidden="true" /></span>
          <span className="menu__text">
            <span className="menu__title">Urlaubsmodus</span>
            <span className="menu__sub">{trip ? `Weg vom ${tripDate(trip.from)} bis ${tripDate(trip.to)}` : 'Wer gießt, wenn du weg bist?'}</span>
          </span>
          <ChevronRight size={20} strokeWidth={1.75} className="muted" aria-hidden="true" />
        </Link>
        <Link to="/check" className="menu__item">
          <span className="menu__icon menu__icon--check"><DoodleProblem size={20} strokeWidth={1.75} aria-hidden="true" /></span>
          <span className="menu__text">
            <span className="menu__title">Was fehlt ihr?</span>
            <span className="menu__sub">Pflanzen-Check mit dem kleinen Sprössling</span>
          </span>
          <ChevronRight size={20} strokeWidth={1.75} className="muted" aria-hidden="true" />
        </Link>
      </nav>

      <h2 className="section-label">Einstellungen</h2>
      <section className="card">
        <fieldset className="field">
          <legend className="field__label">Darstellung</legend>
          <div className="segmented" role="radiogroup" aria-label="Darstellung">
            {themes.map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={theme === value}
                className={`segmented__item segmented__item--icon${theme === value ? ' segmented__item--on' : ''}`}
                onClick={() => setTheme(value)}
              >
                <Icon size={15} aria-hidden="true" /> {label}
              </button>
            ))}
          </div>
          <span className="field__hint">
            {theme === 'system' ? 'Folgt der Einstellung deines Geräts.' : theme === 'dark' ? 'Nachtgewächshaus: immer dunkel.' : 'Immer hell.'}
          </span>
        </fieldset>

        <fieldset className="field">
          <legend className="field__label">Haustiere im Haushalt</legend>
          <div className="chip-row" role="radiogroup" aria-label="Haustiere">
            {petOptions.map((p) => (
              <button
                key={p}
                type="button"
                role="radio"
                aria-checked={pets === p}
                className={`chip chip--toggle${pets === p ? ' chip--on' : ''}`}
                onClick={() => setPets(p)}
              >
                {petsLabel[p]}
              </button>
            ))}
          </div>
          <span className="field__hint">Für „Passt das zu mir?“ auf der Wunschliste: warnt bei giftigen Pflanzen.</span>
        </fieldset>
      </section>

      <InstallCard />

      <BackupCard theme={theme} onTheme={setTheme} />

    </>
  )
}
