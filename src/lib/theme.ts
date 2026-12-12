/**
 * Light / dark / follow the system. The choice lives in localStorage (not IndexedDB) because
 * index.html must read it synchronously before the first paint to avoid a flash.
 */
import { useEffect, useState } from 'react'

export type ThemePref = 'system' | 'light' | 'dark'
const KEY = 'blattwerk.theme'
const media = window.matchMedia('(prefers-color-scheme: dark)')

export function getThemePref(): ThemePref {
  const v = localStorage.getItem(KEY)
  return v === 'light' || v === 'dark' ? v : 'system'
}

function apply(pref: ThemePref) {
  const dark = pref === 'dark' || (pref === 'system' && media.matches)
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#191B12' : '#F3EAD3')
}

/** Call once at startup: applies the stored choice and follows system changes. */
export function initTheme() {
  apply(getThemePref())
  media.addEventListener('change', () => apply(getThemePref()))
}

export function useThemePref(): [ThemePref, (p: ThemePref) => void] {
  const [pref, setPref] = useState(getThemePref)
  useEffect(() => apply(pref), [pref])
  return [
    pref,
    (p) => {
      if (p === 'system') localStorage.removeItem(KEY)
      else localStorage.setItem(KEY, p)
      setPref(p)
    },
  ]
}
