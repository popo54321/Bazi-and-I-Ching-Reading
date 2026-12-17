import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.ts'
import App from './App.tsx'
import { setUpInstall } from './install/install.ts'
import { getLang } from './i18n/lang.ts'
import { isNative, setUpNative } from './install/native.ts'

if (isNative()) {
  // The Android app: its own links, files and printing, and its own updates (HANDOVER "Android app").
  setUpNative()
  void import('./install/androidUpdate.ts').then((m) => m.startNativeUpdates())
} else {
  setUpInstall()
}
document.documentElement.lang = getLang()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
