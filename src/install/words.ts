// The English words of the install button. The Thai is in words.th.ts.
import type { InstallWords } from './words.types.ts'
import { TH } from './words.th.ts'

const EN: InstallWords = {
  installedAsAnApp: 'Installed as an app on this device. It works with no connection.',
  installTheApp: 'Install the app',
  itOpensFullScreen: 'It opens full screen from your home screen and works with no connection.',
  downloadForAndroid: 'Download for Android',
  testVersionForNow: 'For now this is a test version. Remove it before installing the final one.',
  appAndUpdates: 'App and updates',
  youHave: (date, kind) => `You have the Holy Moo version from ${date}, as ${kind}.`,
  kindAndroid: 'the Android app',
  kindHomeScreen: 'an app on your home screen',
  kindWebsite: 'a website',
  updatesArriveByThemselves:
    'New versions arrive by themselves. The website and the home screen app open the newest version whenever you are online. The Android app downloads it in the background and switches over when you next open the app or put it away. Your saved people stay on this device.',
  checkForNewVersion: 'Check for a new version',
  checking: 'Checking…',
  newVersionReady: 'A new version is ready.',
  updateNow: 'Update now',
  youHaveTheNewest: 'You have the newest version.',
  couldNotCheck: 'Couldn’t check. Are you online?',
  updateHistory: 'Update history',
  hideUpdateHistory: 'Hide update history',
  getTheApp: 'Get Holy Moo on your phone',
  androidPage: 'Android download page',
  iphoneWebApp: 'iPhone web app',
  androidSteps:
    'Android: tap “Download for Android” and open the file. Your phone will ask to let your browser “install unknown apps”: allow it for this download. The download page lists every version.',
  iphoneSteps: 'iPhone or iPad: open the iPhone web app in Safari, tap Share (the square with an arrow), then Add to Home Screen.',
  justUpdated: 'Holy Moo has just updated itself to the newest version.',
  downloadingUpdate: (percent) => `Downloading the new version: ${percent}%. It switches over by itself when the app is next opened or put away.`,
  newAndroidAppNeeded: 'This update needs the new Android app. Tap “Download for Android” below and install it over this one: your saved people stay.',
  movingFromOldApp:
    'Had the Android app before 17 December 2026? Your saved people stay in Chrome, not in the new app, so move them once: in the old app, go to Birth details and tap Download all, then install the new app and tap Load from file there.',
  jumpToGetTheApp: 'Get the app for Android or iPhone',
}

export const INSTALL_WORDS = { en: EN, th: TH }
