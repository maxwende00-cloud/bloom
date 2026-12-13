import { NavLink, useLocation } from 'react-router-dom'
import { DoodleHeart, DoodlePerson, DoodlePot, DoodleSun, type DoodleIcon } from './Doodle'

/** `alsoActive`: sub-pages that belong to a tab (plant pages under Regal, the Lexikon under Profil). */
const tabs: { to: string; key: string; label: string; icon: DoodleIcon; alsoActive?: string[] }[] = [
  { to: '/heute', key: 'heute', label: 'Heute', icon: DoodleSun },
  { to: '/regal', key: 'regal', label: 'Regal', icon: DoodlePot, alsoActive: ['/pflanze'] },
  { to: '/wuensche', key: 'wuensche', label: 'Wünsche', icon: DoodleHeart, alsoActive: ['/wuensche/', '/wunsch/'] },
  { to: '/profil', key: 'profil', label: 'Profil', icon: DoodlePerson, alsoActive: ['/lexikon', '/urlaub', '/raeume'] },
]

export default function BottomNav() {
  const { pathname } = useLocation()
  return (
    <nav className="bottom-nav" aria-label="Hauptnavigation">
      {tabs.map(({ to, key, label, icon: Icon, alsoActive = [] }) => {
        const extra = alsoActive.some((p) => pathname.startsWith(p))
        return (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `bottom-nav__item bottom-nav__item--${key}${isActive || extra ? ' active' : ''}`}
          >
            <span className="bottom-nav__pill">
              <Icon size={26} />
            </span>
            {label}
          </NavLink>
        )
      })}
    </nav>
  )
}
