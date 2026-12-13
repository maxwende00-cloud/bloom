import { Link } from 'react-router-dom'
import { ChevronRight, Monitor, Moon, Sun } from 'lucide-react'
import { DoodleBook, DoodleFlower } from '../components/Doodle'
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
  const shown = name.trim()
  return (
    <>
      <ScreenHeader kicker={shown ? `Hallo, ${shown}!` : 'Einstellungen'} title="Profil" />

      <section className="card profile-card">
        <span className="profile-card__avatar" aria-hidden="true">
          {shown ? shown[0].toUpperCase() : <DoodleFlower size={30} />}
        </span>
        <label className="field profile-card__field">
          <span className="field__label">Dein Name</span>
          <input
            className="input"
            type="text"
            value={name}
            maxLength={NAME_MAX}
            autoComplete="given-name"
            placeholder="Wie heißt du?"
            onChange={(e) => setName(e.target.value)}
            onBlur={(e) => setName(e.target.value.trim())}
          />
          <span className="field__hint">Bloom begrüßt dich damit auf der Heute-Seite. Bleibt nur auf diesem Gerät.</span>
        </label>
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

      <p className="muted small">Der Urlaubsmodus kommt später hierher.</p>
    </>
  )
}
