// The shape of the words in words.ts and words.th.ts, as a type only, so the two files
// need not import each other.

export interface MatchPageWords {
  partnerOrMarriage: string
  businessPartners: string
  coworkerOrBoss: string
  friends: string
  parentAndChild: string
  brothersAndSisters: string
  goodLove: string
  goodBusiness: string
  goodCoworker: string
  goodFriend: string
  goodParent: string
  goodSiblings: string
  mixedLove: string
  mixedBusiness: string
  mixedCoworker: string
  mixedFriend: string
  mixedParent: string
  mixedSiblings: string
  hardLove: string
  hardBusiness: string
  hardCoworker: string
  hardFriend: string
  hardParent: string
  hardSiblings: string
  of100: (score: string | number) => string
  helps: string
  strains: string
  note: string
  and: (a: string | number, b: string | number) => string
  ofArtsSayGood: (good: string | number, length: string | number, x: string | number, score: string | number, x2: string | number) => string
  scoreInEachArt: string
  compatibility: string
  twoSavedPeopleCompared: string
  compatibilityNeedsTwoPeople: string
  firstPerson: string
  changeAtTheTop: string
  secondPerson: string
  matchFor: string
  oneOfThesePeople: string
  copyTheComparison: string
  howTheScoresWork: string
  scoreHelp: string
  inEachArtS: string
  theHinduScoreAdds: string
  ashtakootaOnDrikPanchang: string
  overallHelp: string
  ziweiNeedsTime: string
  forTwoMenTwo: string
}
