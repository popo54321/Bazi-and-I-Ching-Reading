// The English words of the install button. The Thai is in words.th.ts.
import type { InstallWords } from './words.types'
import { TH } from './words.th'

export type { InstallWords } from './words.types'

export const EN: InstallWords = {
  installedAsAnApp: 'Installed as an app on this device. It works with no connection.',
  installTheApp: 'Install the app',
  itOpensFullScreen: 'It opens full screen from your home screen and works with no connection.',
}

export const INSTALL_WORDS = { en: EN, th: TH }
