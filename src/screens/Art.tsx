import { Link, useParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { wishForSpecies } from '../db/wishlist'
import { Bug, Droplets, ExternalLink, Info, PawPrint, Ruler, Sprout, Sun, Thermometer, TriangleAlert, type LucideIcon } from 'lucide-react'
import { DoodleDrop, DoodleHeart, DoodlePlus } from '../components/Doodle'
import HangingPlant from '../components/HangingPlant'
import type { ReactNode } from 'react'
import BackButton from '../components/BackButton'
import { generalRules, generalSource, getSpecies, toxGradeLabel } from '../data/species'
import Latin from '../components/Latin'
import { PropagationInfo } from '../components/Propagation'

function CareRow({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: ReactNode }) {
  return (
    <div className="care-row">
      <Icon size={20} strokeWidth={1.75} className="care-row__icon" aria-hidden="true" />
      <div>
        <div className="care-row__label">{label}</div>
        <div className="care-row__value">{children}</div>
      </div>
    </div>
  )
}

function WishButton({ speciesId }: { speciesId: string }) {
  const wish = useLiveQuery(async () => ({ w: await wishForSpecies(speciesId) }), [speciesId])
  if (!wish) return null
  return wish.w ? (
    <Link to={`/wunsch/${wish.w.id}`} className="button button--outline">
      <DoodleHeart size={16} /> Auf der Wunschliste
    </Link>
  ) : (
    <Link to={`/wuensche/neu?art=${speciesId}`} className="button button--outline">
      <DoodleHeart size={16} /> Wünschen
    </Link>
  )
}

export default function Art() {
  const { id = '' } = useParams()
  const s = getSpecies(id)

  if (!s) {
    return (
      <>
        <div className="top-bar"><BackButton fallback="/lexikon" /></div>
        <p className="muted center">Diese Pflanze gibt es im Lexikon nicht. <Link to="/lexikon" className="link">Zum Lexikon</Link></p>
      </>
    )
  }

  return (
    <article className="species-detail">
      <div className="hero">
        <div className="hero__back"><BackButton fallback="/lexikon" /></div>
        <HangingPlant seed={s.id} />
      </div>

      <header>
        <h1 className="species-detail__name">{s.nameDe}</h1>
        <div className="latin-name latin-name--lg"><Latin name={s.nameLatin} /></div>
        {s.namesDeAlt.length > 0 && <div className="also-called">Auch: {s.namesDeAlt.join(', ')}</div>}
        {s.synonyms.length > 0 && <div className="also-called">Früher: <span className="latin-name">{s.synonyms.slice(0, 3).map((n, i) => <span key={n}>{i > 0 && ', '}<Latin name={n} /></span>)}</span></div>}
        {s.cultivarOf && (
          <div className="also-called">Sorte von <Link to={`/lexikon/${s.cultivarOf}`} className="link"><Latin name={getSpecies(s.cultivarOf)?.nameLatin ?? ''} /></Link></div>
        )}
      </header>

      <p className="about-text">{s.about}</p>

      <div className="action-row">
        <Link to={`/regal/neu?art=${s.id}`} className="button button--primary">
          <DoodlePlus size={16} aria-hidden="true" /> In mein Regal
        </Link>
        <WishButton speciesId={s.id} />
      </div>

      <div className="chip-row">
        <span className={`chip ${s.toxicToPets ? 'chip--warn' : s.toxicToPets === false ? 'chip--ok' : ''}`}>
          <PawPrint size={14} aria-hidden="true" />
          {s.petToxicity.disputed ? 'Haustiere: Quellen uneins' : s.toxicToPets ? 'Giftig für Haustiere' : s.toxicToPets === false ? 'Ungiftig für Haustiere' : 'Haustiere: keine Angabe'}
        </span>
        {s.growthRate && <span className="chip">Wachstum {s.growthRate}</span>}
        {s.humidity && <span className="chip">Luftfeuchte {s.humidity}</span>}
      </div>

      {(s.petToxicity.ch || s.petToxicity.us !== null) && (
        <section className="card tox-card">
          <div className="card__kicker">Giftigkeit</div>
          <ul className="tox-list">
            <li>
              <span className="tox-list__source">Clinitox (Uni Zürich)</span>
              {s.petToxicity.ch ? (
                <a href={s.petToxicity.ch.url} target="_blank" rel="noreferrer" className={`tox-list__value${s.petToxicity.ch.grade === 'none' ? ' tox-list__value--ok' : ' tox-list__value--warn'}`}>
                  {toxGradeLabel[s.petToxicity.ch.grade]}
                </a>
              ) : <span className="tox-list__value muted">nicht verzeichnet</span>}
            </li>
            <li>
              <span className="tox-list__source">NC State Extension</span>
              <span className={`tox-list__value${s.petToxicity.us === true ? ' tox-list__value--warn' : s.petToxicity.us === false ? ' tox-list__value--ok' : ' muted'}`}>
                {s.petToxicity.us === true ? 'giftig für Haustiere' : s.petToxicity.us === false ? 'ungiftig für Haustiere' : 'keine Angabe'}
              </span>
            </li>
          </ul>
          {s.petToxicity.disputed && (
            <p className="small">Die Quellen sind sich nicht einig. Bloom warnt deshalb vorsichtshalber, wenn Tiere bei dir leben.</p>
          )}
        </section>
      )}

      <section className="card">
        <div className="card__kicker">Gießen</div>
        <div className="dryness">
          <DoodleDrop size={22} strokeWidth={1.75} aria-hidden="true" />
          <div>
            <div className="dryness__title">{s.drynessShort}</div>
            <div className="dryness__rule">{s.drynessRule}</div>
          </div>
        </div>
        <p className="card__text">{s.waterRule}</p>
        <div className="intervals">
          <div className="interval interval--summer">
            <div className="interval__label">Sommer</div>
            <div className="interval__value">alle {s.startIntervalDays.summer} Tage</div>
          </div>
          <div className="interval interval--winter">
            <div className="interval__label">Winter</div>
            <div className="interval__value">alle {s.startIntervalDays.winter} Tage</div>
          </div>
        </div>
        <p className="hint">
          <Info size={14} aria-hidden="true" />
          Das ist nur der Startwert für die Erinnerung. Entscheidend ist die Fingerprobe: {generalRules.finger_test}
        </p>
        {s.note && <p className="hint hint--warn"><Droplets size={14} aria-hidden="true" />{s.note}</p>}
      </section>

      <section className="card">
        <div className="card__kicker">Pflege</div>
        <CareRow icon={Sun} label="Licht">{s.light}</CareRow>
        <CareRow icon={Sprout} label="Düngen">{s.fertilize}</CareRow>
        <CareRow icon={Thermometer} label="Mindesttemperatur">
          {s.tempMinC !== null ? `${s.tempMinC} °C` : <span className="muted">keine Angabe in der Quelle</span>}
        </CareRow>
        <CareRow icon={Ruler} label="Größe im Zimmer">
          {s.sizeText ?? <span className="muted">keine Angabe in der Quelle</span>}
        </CareRow>
        {!s.humidity && (
          <CareRow icon={Droplets} label="Luftfeuchte"><span className="muted">keine Angabe in der Quelle</span></CareRow>
        )}
      </section>

      <section className="card">
        <div className="card__kicker">Typische Probleme</div>
        <ul className="problem-list">
          {s.problems.map((p) => {
            const [symptom, cause] = p.split(/:\s(.+)/)
            return (
              <li key={p}>
                <TriangleAlert size={16} strokeWidth={1.75} aria-hidden="true" />
                <span>{cause ? <><strong>{symptom}:</strong> {cause}</> : p}</span>
              </li>
            )
          })}
        </ul>
        {s.problems.length === 0 && <p className="muted small">Die Quelle nennt keine typischen Probleme.</p>}
        {s.pests.length > 0 && (
          <>
            <div className="card__kicker card__kicker--sub"><Bug size={14} aria-hidden="true" /> Schädlinge</div>
            <div className="chip-row">
              {s.pests.map((p) => <span key={p} className="chip chip--plain">{p}</span>)}
            </div>
          </>
        )}
      </section>

      <PropagationInfo s={s} />

      {s.cultivars.length > 0 && (
        <section className="card">
          <div className="card__kicker">Bekannte Sorten</div>
          <div className="chip-row">
            {s.cultivars.map((c) => <span key={c} className="chip chip--plain chip--cultivar">{c}</span>)}
          </div>
        </section>
      )}

      <footer className="sources">
        Quellen:{' '}
        <a href={s.source} target="_blank" rel="noreferrer" className="link">
          NC State Extension <ExternalLink size={12} aria-hidden="true" />
        </a>
        {', '}
        {s.sourceExtra && (
          <>
            <a href={s.sourceExtra} target="_blank" rel="noreferrer" className="link">
              UW-Madison ({s.nameLatin.split(' ').slice(0, 2).join(' ')}) <ExternalLink size={12} aria-hidden="true" />
            </a>
            {', '}
          </>
        )}
        <a href={generalSource} target="_blank" rel="noreferrer" className="link">
          UW-Madison (allgemein) <ExternalLink size={12} aria-hidden="true" />
        </a>
        . Stand der Daten: 12. Dezember 2026.
      </footer>
    </article>
  )
}
