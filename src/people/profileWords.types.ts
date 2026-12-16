// The shape of the words in profileWords.ts and profileWords.th.ts, as a type only, so the two files
// need not import each other.

export interface ProfileWords {
  loadedFrom: (n: string | number, x: string | number, name: string | number) => string
  addPerson: string
  downloadAll: string
  loadFromFile: string
  unlock: (label: string | number) => string
  lock: (label: string | number) => string
  removeFromThisBrowser: (label: string | number) => string
  remove: (label: string | number) => string
  everythingStaysInThis: string
  isLockedSoThese: (label: string | number) => string
  yourChineseBirthChart: string
  thisIsYouMarked: string
  thisPersonIsMe: string
  read: (label: string | number) => string
}
