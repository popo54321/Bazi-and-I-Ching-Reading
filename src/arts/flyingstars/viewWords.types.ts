// The shape of the words in viewWords.ts and viewWords.th.ts, as a type only, so the two files
// need not import each other.

export interface FlyingstarsViewWords {
  fengShuiFlyingStars: string
  yourHomes: string
  saveThePlacesYou: string
  office: string
  home: string
  addAHome: string
  remove: (name: string | number) => string
  profileReading: string
  yourDirectionsSouthAt: string
  name: string
  facingDegrees: string
  yearBuiltOrMoved: string
  eG2019: string
  save: string
  cancel: string
  edit: string
  remove2: string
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
  compassOfThe24: (x: string | number) => string
}
