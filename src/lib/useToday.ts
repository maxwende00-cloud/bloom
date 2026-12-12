/**
 * The current day as an ISO string that re-renders when the date changes: at midnight, and when
 * the app comes back to the foreground (an installed app often stays open in the background for days).
 */
import { useSyncExternalStore } from 'react'
import { todayIso } from './dates'

function subscribe(onChange: () => void): () => void {
  let timer = 0
  const schedule = () => {
    window.clearTimeout(timer)
    const now = new Date()
    const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 5)
    timer = window.setTimeout(() => {
      onChange()
      schedule()
    }, nextMidnight.getTime() - now.getTime())
  }
  const onVisible = () => {
    if (document.visibilityState === 'visible') {
      onChange()
      schedule() // timers can be frozen while the app is in the background
    }
  }
  schedule()
  document.addEventListener('visibilitychange', onVisible)
  window.addEventListener('focus', onVisible)
  return () => {
    window.clearTimeout(timer)
    document.removeEventListener('visibilitychange', onVisible)
    window.removeEventListener('focus', onVisible)
  }
}

export function useToday(): string {
  return useSyncExternalStore(subscribe, todayIso)
}
