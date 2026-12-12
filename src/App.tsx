import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import BottomNav from './components/BottomNav'
import AppBar from './components/AppBar'
import UpdatePrompt from './components/UpdatePrompt'
import buddyUrl from './assets/sprout-buddy.svg'
import { ToastProvider } from './components/Toast'
import Heute from './screens/Heute'
import Regal from './screens/Regal'
import Wuensche from './screens/Wuensche'
import Profil from './screens/Profil'
import Lexikon from './screens/Lexikon'
import Art from './screens/Art'
import Pflanze from './screens/Pflanze'
import PflanzeForm from './screens/PflanzeForm'
import Tagebuch from './screens/Tagebuch'
import Eintrag from './screens/Eintrag'
import Wunsch from './screens/Wunsch'
import WunschForm from './screens/WunschForm'

export default function App() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  const isTab = ['/heute', '/regal', '/wuensche', '/profil'].includes(pathname)

  return (
    <ToastProvider>
      {/* The sprout buddy peeks over the bottom navigation, behind the content (decorative). */}
      <img className="backdrop-buddy" src={buddyUrl} alt="" aria-hidden="true" />
      <div className="app">
        <main className="app-main">
          {isTab && <AppBar />}
          <Routes>
            <Route path="/" element={<Navigate to="/heute" replace />} />
            <Route path="/heute" element={<Heute />} />
            <Route path="/regal" element={<Regal />} />
            <Route path="/regal/neu" element={<PflanzeForm />} />
            <Route path="/pflanze/:id" element={<Pflanze />} />
            <Route path="/pflanze/:id/bearbeiten" element={<PflanzeForm />} />
            <Route path="/pflanze/:id/tagebuch" element={<Tagebuch />} />
            <Route path="/pflanze/:id/eintrag" element={<Eintrag />} />
            <Route path="/wuensche" element={<Wuensche />} />
            <Route path="/wuensche/neu" element={<WunschForm />} />
            <Route path="/wunsch/:id" element={<Wunsch />} />
            <Route path="/wunsch/:id/bearbeiten" element={<WunschForm />} />
            <Route path="/profil" element={<Profil />} />
            <Route path="/lexikon" element={<Lexikon />} />
            <Route path="/lexikon/:id" element={<Art />} />
            <Route path="*" element={<Navigate to="/heute" replace />} />
          </Routes>
        </main>
        <BottomNav />
        <UpdatePrompt />
      </div>
    </ToastProvider>
  )
}
