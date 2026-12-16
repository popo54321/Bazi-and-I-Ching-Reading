// The shape of the words in viewWords.ts and viewWords.th.ts, as a type only, so the two files
// need not import each other.

export interface FlyingstarsViewWords {
  fengShuiFlyingStars: string
  yourHomes: string
  saveThePlacesYou: string
  office: string
  home: string
  addAHome: string
  removeConfirm: (name: string | number) => string
  profileReading: string
  yourDirections: string
  name: string
  facingDegrees: string
  yearBuiltOrMoved: string
  yearExample: string
  save: string
  cancel: string
  edit: string
  remove: string
  peopleAndHealth: string
  moneyAndActivity: string
  suits: string
  flyingStarChartSouth: string
  centre: string
  mountainStar: string
  facingStar: string
  baseStar: string
  yearStar: string
  monthStar: string
  compassLabel: (x: string | number) => string
}
