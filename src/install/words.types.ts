// The shape of the words in words.ts and words.th.ts, as a type only, so the two files
// need not import each other.

export interface InstallWords {
  installedAsAnApp: string
  installTheApp: string
  itOpensFullScreen: string
  downloadForAndroid: string
  testVersionForNow: string
  /** App and updates card (AppCard.tsx). */
  appAndUpdates: string
  youHave: (date: string, kind: string) => string
  kindAndroid: string
  kindHomeScreen: string
  kindWebsite: string
  updatesArriveByThemselves: string
  checkForNewVersion: string
  checking: string
  newVersionReady: string
  updateNow: string
  youHaveTheNewest: string
  couldNotCheck: string
  updateHistory: string
  hideUpdateHistory: string
  getTheApp: string
  androidPage: string
  iphoneWebApp: string
  androidSteps: string
  iphoneSteps: string
  /** The link near the top of the home page that jumps to the card. */
  justUpdated: string
  downloadingUpdate: (percent: number) => string
  newAndroidAppNeeded: string
  movingFromOldApp: string
  jumpToGetTheApp: string
}
