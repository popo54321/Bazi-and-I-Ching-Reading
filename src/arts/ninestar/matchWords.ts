// Nine Star Ki's words on the Compatibility page. match/words.ts and match/plainView.ts
// take these fields into their word sets (MatchWords, MatchPlainWords).
import { STARS, type Relation, type Star } from './ninestar.ts'

export interface NineStarMatchWords {
  starName: (s: Star) => string
  rel: Record<Relation, (a: string, b: string) => string>
  starLine: (label: string, x: string, y: string, rel: string) => string
  mainStars: string
  monthStars: string
}

/** The plain words the page shows first, with the art's term kept apart. */
export interface NineStarMatchPlainWords {
  starWhere: { main: string; month: string }
  rel: Record<Relation, (a: string, b: string) => string>
  starLine: (where: string, rel: string) => string
  starTerm: (main: boolean, x: string, y: string, r: Relation) => string
}

export const NINESTAR_MATCH_EN: NineStarMatchWords = {
  starName: (s) => `${STARS[s].ja} (${STARS[s].en})`,
  rel: {
    same: () => 'share an element (比和): easy and familiar, with the same blind spots',
    'supports-you': (a, b) => `are 相生, the best match in Nine Star Ki: ${b}'s element feeds ${a}'s`,
    'you-support': (a, b) => `are 相生, the best match in Nine Star Ki: ${a}'s element feeds ${b}'s`,
    'you-control': (a, b) => `are 相剋: ${a}'s element controls ${b}'s, so ${a} can dominate without meaning to`,
    'controls-you': (a, b) => `are 相剋: ${b}'s element controls ${a}'s, so ${a} can feel pressed`,
  },
  starLine: (label, x, y, rel) => `${label}: ${x} and ${y} ${rel}.`,
  mainStars: 'Main stars (本命星, how you meet the world)',
  monthStars: 'Month stars (月命星, your inner nature)',
}

export const NINESTAR_MATCH_PLAIN_EN: NineStarMatchPlainWords = {
  starWhere: { main: 'In how you meet the world', month: 'In your inner natures' },
  rel: {
    same: () => 'you are alike: easy and familiar, with the same blind spots',
    'supports-you': (a, b) => `${b} feeds and supports ${a}`,
    'you-support': (a, b) => `${a} feeds and supports ${b}`,
    'you-control': (a, b) => `${a} can dominate ${b} without meaning to`,
    'controls-you': (a, b) => `${b} can dominate ${a}, so ${a} may feel pressed`,
  },
  starLine: (where, rel) => `${where}, ${rel}.`,
  starTerm: (main, x, y, r) => `${main ? '本命星 main stars' : '月命星 month stars'}: ${x} + ${y}, ${r === 'same' ? '比和' : r === 'supports-you' || r === 'you-support' ? '相生' : '相剋'}`,
}
