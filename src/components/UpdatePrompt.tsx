import { useEffect } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { useToast } from './Toast'

/**
 * Service worker registration. Shows a banner when a new version is ready (the app only
 * reloads when you tap it) and a short note the first time the app works offline.
 */
export default function UpdatePrompt() {
  const toast = useToast()
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    offlineReady: [offlineReady, setOfflineReady],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, reg) {
      // Look for a new version once an hour while the app is open.
      if (reg) setInterval(() => void reg.update(), 60 * 60 * 1000)
    },
  })

  useEffect(() => {
    if (!offlineReady) return
    toast('Blattwerk funktioniert jetzt auch ohne Internet.')
    setOfflineReady(false)
  }, [offlineReady, setOfflineReady, toast])

  if (!needRefresh) return null
  return (
    <div className="update-banner" role="status">
      <span>Neue Version von Blattwerk ist da.</span>
      <div className="update-banner__buttons">
        <button type="button" className="button button--ghost button--xs" onClick={() => setNeedRefresh(false)}>Später</button>
        <button type="button" className="button button--primary button--sm" onClick={() => void updateServiceWorker(true)}>Neu laden</button>
      </div>
    </div>
  )
}
