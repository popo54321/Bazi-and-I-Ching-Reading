// The English words of the page guard. The Thai is in pageGuardWords.th.ts.
import type { PageGuardWords } from './pageGuardWords.types'
import { TH } from './pageGuardWords.th'

export type { PageGuardWords } from './pageGuardWords.types'

export const EN: PageGuardWords = {
  thisPageHitAn: 'This page hit an error',
  theOtherTabsStill: 'The other tabs still work, and your saved people are safe. Try again first. If the page stays broken, copy the error and send it to whoever looks after the app.',
  tryAgain: 'Try again',
  resetThisPageS: 'Reset this page’s view and try again',
  copied: 'Copied',
  copyTheError: 'Copy the error',
}

export const PAGE_GUARD_WORDS = { en: EN, th: TH }
