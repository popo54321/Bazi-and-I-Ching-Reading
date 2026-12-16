import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles'
import App from './App.tsx'
import { setUpInstall } from './install/install'
import { getLang } from './i18n/lang'

setUpInstall()
document.documentElement.lang = getLang()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
