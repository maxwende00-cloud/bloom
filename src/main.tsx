import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import '@fontsource-variable/fraunces/standard.css'
import '@fontsource-variable/fraunces/standard-italic.css'
import '@fontsource-variable/inter'
import '@fontsource-variable/shantell-sans'
import '@fontsource/schoolbell/latin-400.css'
import '../design/tokens.css'
import './styles/app.css'
import App from './App'
import { initTheme } from './lib/theme'
import { initInstallCapture, protectStorageWhenInstalled } from './lib/install'
import { ensureExamplePlant } from './db/example'
import { hideSplash } from './lib/splash'

initTheme()
initInstallCapture()
protectStorageWhenInstalled()
void ensureExamplePlant()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
)
hideSplash()
