import { lazy, Suspense, useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import BottomNav from './components/BottomNav'
import AppBar from './components/AppBar'
import UpdatePrompt from './components/UpdatePrompt'
import ErrorBoundary from './components/ErrorBoundary'
import { DoodleFilters } from './components/Doodle'
import SproutBuddy from './components/SproutBuddy'
import { ToastProvider } from './components/Toast'
// The daily screens load with the app; everything else is split off and loaded on first use
// (the service worker precaches those chunks too, so they still open instantly offline).
import Heute from './screens/Heute'
import Regal from './screens/Regal'
import Pflanze from './screens/Pflanze'

const Wuensche = lazy(() => import('./screens/Wuensche'))
const Profil = lazy(() => import('./screens/Profil'))
const Lexikon = lazy(() => import('./screens/Lexikon'))
const Art = lazy(() => import('./screens/Art'))
const PflanzeForm = lazy(() => import('./screens/PflanzeForm'))
const Tagebuch = lazy(() => import('./screens/Tagebuch'))
const Eintrag = lazy(() => import('./screens/Eintrag'))
const Wunsch = lazy(() => import('./screens/Wunsch'))
const WunschForm = lazy(() => import('./screens/WunschForm'))
const Urlaub = lazy(() => import('./screens/Urlaub'))
const Raeume = lazy(() => import('./screens/Raeume'))
const Check = lazy(() => import('./screens/Check'))

export default function App() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  const isTab = ['/heute', '/regal', '/wuensche', '/profil'].includes(pathname)

  return (
    <ToastProvider>
      <DoodleFilters />
      {/* The sprout buddy stands on the bottom navigation, in front of the content. */}
      <SproutBuddy />
      <div className="app">
        <main className="app-main">
          {isTab && <AppBar />}
          <ErrorBoundary key={pathname}>
            <Suspense fallback={null}>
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
                <Route path="/urlaub" element={<Urlaub />} />
                <Route path="/raeume" element={<Raeume />} />
                <Route path="/check" element={<Check />} />
                <Route path="/lexikon/:id" element={<Art />} />
                <Route path="*" element={<Navigate to="/heute" replace />} />
              </Routes>
            </Suspense>
          </ErrorBoundary>
        </main>
        <BottomNav />
        <UpdatePrompt />
      </div>
    </ToastProvider>
  )
}
