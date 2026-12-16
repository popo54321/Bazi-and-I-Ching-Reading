// The English words of the Flying Stars reading views. The Thai is in viewWords.th.ts.
import type { FlyingstarsViewWords } from './viewWords.types.ts'
import { TH } from './viewWords.th.ts'

export type { FlyingstarsViewWords } from './viewWords.types.ts'

export const EN: FlyingstarsViewWords = {
  fengShuiFlyingStars: 'Feng shui Flying Stars',
  yourHomes: 'Your homes',
  saveThePlacesYou: 'Save the places you spend time in, such as home and office. They are kept in this browser for this person only.',
  office: 'Office',
  home: 'Home',
  addAHome: 'Add a home',
  remove: (name) => `Remove ${name}?`,
  profileReading: 'Profile reading',
  yourDirectionsSouthAt: 'Your directions, south at the top',
  name: 'Name',
  facingDegrees: 'Facing degrees',
  yearBuiltOrMoved: 'Year built or moved in',
  eG2019: 'e.g. 2019',
  save: 'Save',
  cancel: 'Cancel',
  edit: 'edit',
  remove2: 'remove',
  peopleAndHealth: 'People and health',
  moneyAndActivity: 'Money and activity',
  suits: 'Suits:',
  flyingStarChartSouth: 'Flying star chart, south at the top',
  centre: 'centre',
  mountainStar: 'mountain star 山星',
  facingStar: 'facing star 向星',
  baseStar: 'base star 運星',
  yearStar: 'year star 年星',
  monthStar: 'month star 月星',
  compassOfThe24: (x) => `Compass of the 24 mountains, facing ${x} degrees`,
}

export const FLYINGSTARS_VIEW_WORDS = { en: EN, th: TH }
