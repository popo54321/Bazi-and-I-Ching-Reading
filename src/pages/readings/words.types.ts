// The shape of the words in words.ts and words.th.ts, as a type only, so the two files
// need not import each other.

export interface ReadingsPageWords {
  chooseATradition: string
  theArtsAreGrouped: string
  readTheArtsTogether: (name: string | number) => string
  read: (name: string | number) => string
  origin: string
  howItWorks: string
  goodAt: string
  limits: string
  needs: string
  readWith: (name: string | number) => string
  comingSoon: string
  agree: string
  differ: string
  note: string
  atAGlance: string
  readTogetherTitle: string
  allSystemsNote: string
  groupNote: (name: string | number) => string
  acrossTraditions: string
  whereTheyMeet: string
  tradition: (name: string | number) => string
  openTheIChing: string
  arts: (name: string | number) => string
  filterLabel: string
  filterAll: string
  readTogether: string
  hide: string
  show: string
  editDetails: string
  allSystems: string
  luckyTitle: string
  lifePeriods: string
  fixTheBirthDetails: string
  luckyNote: string
  familyFilterLabel: string
  familyFilterAll: string
}
