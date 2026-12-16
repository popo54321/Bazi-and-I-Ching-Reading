// The English words of the install button. The Thai is in words.th.ts.
import type { InstallWords } from './words.types.ts'
import { TH } from './words.th.ts'

const EN: InstallWords = {
  installedAsAnApp: 'Installed as an app on this device. It works with no connection.',
  installTheApp: 'Install the app',
  itOpensFullScreen: 'It opens full screen from your home screen and works with no connection.',
  downloadForAndroid: 'Download for Android',
  allowUnknownApps: 'Your phone will ask you to let your browser "install unknown apps". Allow it for this download.',
  updatesByItself: 'The app opens this site, so it stays up to date with no new download.',
  testVersionForNow: 'For now this is a test version. Remove it before installing the final one.',
}

export const INSTALL_WORDS = { en: EN, th: TH }
