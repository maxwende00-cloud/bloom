import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { Search, X } from 'lucide-react'
import { DoodleBook, DoodleSprout } from './Doodle'
import Logo from './Logo'
import { db } from '../db/db'
import { getSpecies, normalize, searchSpecies } from '../data/species'
import Latin from './Latin'

/** Top section on the main tabs: logo, app name and a search over your plants and the Lexikon. */
export default function AppBar() {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const listId = useId()
  const { pathname } = useLocation()

  const plants = useLiveQuery(() => db.plants.toArray(), [])

  // Close and clear when navigating.
  useEffect(() => {
    setOpen(false)
    setQuery('')
  }, [pathname])

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [open])

  const q = normalize(query.trim())
  const results = useMemo(() => {
    if (!q) return { mine: [], lexikon: [] }
    const mine = (plants ?? [])
      .filter((p) => {
        const s = getSpecies(p.speciesId)
        return [p.nickname, s?.nameDe ?? '', s?.nameLatin ?? ''].some((t) => normalize(t).includes(q))
      })
      .slice(0, 6)
    return { mine, lexikon: searchSpecies(query).slice(0, 6) }
  }, [q, query, plants])

  const showPanel = open && q.length > 0

  return (
    <div className="app-bar">
      <div className="app-bar__brand">
        <Logo />
        <span className="app-bar__name">Blattwerk</span>
      </div>
      <div className="app-bar__search" ref={box}>
        <label className="search search--compact">
          <Search size={17} strokeWidth={1.75} aria-hidden="true" />
          <input
            type="search"
            placeholder="Suchen"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setOpen(true)
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={(e) => e.key === 'Escape' && (setQuery(''), setOpen(false))}
            aria-label="Pflanzen und Lexikon durchsuchen"
            aria-controls={listId}
            aria-expanded={showPanel}
          />
          {query && (
            <button type="button" className="search__clear" onClick={() => setQuery('')} aria-label="Suche leeren">
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </label>

        {showPanel && (
          <div className="search-panel" id={listId}>
            {results.mine.length > 0 && (
              <>
                <div className="search-panel__label">Meine Pflanzen</div>
                {results.mine.map((p) => (
                  <Link key={p.id} to={`/pflanze/${p.id}`} className="search-panel__row">
                    <DoodleSprout size={16} strokeWidth={1.75} aria-hidden="true" />
                    <span className="search-panel__name">{p.nickname}</span>
                    <span className="search-panel__sub">{getSpecies(p.speciesId)?.nameDe}</span>
                  </Link>
                ))}
              </>
            )}
            {results.lexikon.length > 0 && (
              <>
                <div className="search-panel__label">Lexikon</div>
                {results.lexikon.map((s) => (
                  <Link key={s.id} to={`/lexikon/${s.id}`} className="search-panel__row">
                    <DoodleBook size={16} strokeWidth={1.75} aria-hidden="true" />
                    <span className="search-panel__name">{s.nameDe}</span>
                    <span className="search-panel__sub search-panel__sub--latin"><Latin name={s.nameLatin} /></span>
                  </Link>
                ))}
              </>
            )}
            {results.mine.length === 0 && results.lexikon.length === 0 && (
              <div className="search-panel__empty">Nichts gefunden für „{query.trim()}“.</div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
