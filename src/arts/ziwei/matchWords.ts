// Zi Wei Dou Shu's words on the Compatibility page (合盤). match/words.ts and match/plainView.ts
// take these fields into their word sets (MatchWords, MatchPlainWords).
import { PALACE_TEXT } from './texts.ts'
import type { PalaceName } from './chart.ts'
import type { Hua } from './stars.ts'

export interface ZiweiMatchWords {
  palaceGloss: (p: PalaceName) => string
  hua: Record<'祿' | '權' | '科' | '忌', string>
  where: (me: string, p: PalaceName) => string
  fly: (other: string, stem: string, star: string, hua: string, huaWord: string, where: string) => string
  jiMing: (other: string, me: string) => string
  luKey: (other: string, me: string) => string
  mingOn: (other: string, me: string, p: PalaceName) => string
  oneWay: (name: string) => string
}

export interface ZiweiMatchPlainWords {
  area: Record<PalaceName, string>
  hua: Record<Hua, (other: string, me: string, area: string) => string>
  jiMing: (other: string, me: string) => string
  luKey: string
  huaTerm: (stem: string, star: string, hua: Hua, me: string, p: PalaceName) => string
  mingOn: (other: string, me: string, love: boolean, area: string) => string
  mingTerm: (other: string, me: string, p: PalaceName) => string
}

export const ZIWEI_MATCH_EN: ZiweiMatchWords = {
  palaceGloss: (p) => PALACE_TEXT[p].en.toLowerCase(),
  hua: { 祿: 'blessing and money', 權: 'power', 科: 'reputation', 忌: 'trouble and worry' },
  where: (me, p) => `${me}'s ${p} palace (${PALACE_TEXT[p].en.toLowerCase()})`,
  fly: (o, stem, star, hua, word, where) => `${o}'s birth-year stem ${stem} turns ${star} into 化${hua} (${word}) in ${where}.`,
  jiMing: (o, me) => `${o} weighs on ${me} personally.`,
  luKey: (o, me) => `${o} brings ${me} luck where it counts.`,
  mingOn: (o, me, p) => `${o}'s 命宮 sits on ${me}'s ${p} palace (${PALACE_TEXT[p].en.toLowerCase()}): ${o} is the kind of person ${me}'s chart looks for there.`,
  oneWay: (name) => `Only ${name}'s birth time is known, so the stars are read one way only.`,
}

export const ZIWEI_MATCH_PLAIN_EN: ZiweiMatchPlainWords = {
  area: {
    命宮: 'life as a whole',
    兄弟: 'siblings and peers',
    夫妻: 'love',
    子女: 'children',
    財帛: 'money',
    疾厄: 'health',
    遷移: 'travel and life away from home',
    交友: 'friendships',
    官祿: 'work',
    田宅: 'home and property',
    福德: 'peace of mind',
    父母: 'parents',
  },
  hua: {
    祿: (o, me, area) => `${o} brings ${me} luck and money when it comes to ${area}.`,
    權: (o, me, area) => `${o} gives ${me} more drive and more say when it comes to ${area}.`,
    科: (o, me, area) => `${o} helps ${me}'s good name when it comes to ${area}.`,
    忌: (o, me, area) => `${o} can be a source of worry for ${me} when it comes to ${area}.`,
  },
  jiMing: (o, me) => `${o} can weigh on ${me} personally.`,
  luKey: 'This is where it counts for this bond.',
  huaTerm: (stem, star, hua, me, p) => `${stem} turns ${star} into 化${hua}, in ${me}'s ${p} palace`,
  mingOn: (o, me, love, area) => (love ? `${o} is the kind of partner ${me}'s chart looks for.` : `${o} is the kind of person ${me}'s chart looks for when it comes to ${area}.`),
  mingTerm: (o, me, p) => `${o}'s 命宮 on ${me}'s ${p} palace`,
}
