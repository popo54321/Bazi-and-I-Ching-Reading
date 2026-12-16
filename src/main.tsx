import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.ts'
import App from './App.tsx'
import { setUpInstall } from './install/install.ts'
import { getLang } from './i18n/lang.ts'

setUpInstall()
document.documentElement.lang = getLang()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
