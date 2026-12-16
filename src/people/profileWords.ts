// The English words of the person's profile page. The Thai is in profileWords.th.ts.
import type { ProfileWords } from './profileWords.types.ts'
import { TH } from './profileWords.th.ts'

export type { ProfileWords } from './profileWords.types.ts'

export const EN: ProfileWords = {
  loadedFrom: (n, x, name) => `Loaded ${n} ${x} from ${name}.`,
  addPerson: '+ Add person',
  downloadAll: 'Download all',
  loadFromFile: 'Load from file',
  unlock: (label) => `🔓 Unlock ${label}`,
  lock: (label) => `🔒 Lock ${label}`,
  removeFromThisBrowser: (label) => `Remove ${label} from this browser?`,
  remove: (label) => `Remove ${label}`,
  everythingStaysInThis: 'Everything stays in this browser; nothing is sent anywhere. Download a file to keep a backup or to move your people to another device.',
  isLockedSoThese: (label) => `${label} is locked, so these birth details cannot be changed or removed by accident. Tap Unlock above to edit them.`,
  yourChineseBirthChart: 'Your Chinese birth chart in short: one column each for the year, month, day and hour you were born, with its element and animal underneath. Open the reading to see what they mean for you.',
  thisIsYouMarked: 'This is you, marked “me” in the list at the top of the page.',
  thisPersonIsMe: 'This person is me',
  read: (label) => `Read ${label} →`,
}

export const PROFILE_WORDS = { en: EN, th: TH }
