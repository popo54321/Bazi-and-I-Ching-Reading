// The shapes of the words in words.ts, as types only. The Thai words import them
// from here, so the English and Thai files no longer import each other.
import type { ThaiGdWords } from '../../arts/thai/goodDaysWords'
import type { NineStarGdWords } from '../../arts/ninestar/goodDaysWords'
import type { FlyingStarsGdWords } from '../../arts/flyingstars/goodDaysWords'
import type { NumerologyGdWords } from '../../arts/numerology/goodDaysWords'
import type { WesternGdWords } from '../../arts/western/goodDaysWords'
import type { VedicGdWords } from '../../arts/vedic/goodDaysWords'
import type { ZiweiGdWords } from '../../arts/ziwei/goodDaysWords'
import type { SajuGdWords } from '../../arts/saju/goodDaysWords'
import type { BaziGdWords } from '../../arts/bazi/goodDaysWords'

export interface GoodDaysWords {
  /** "a, b, c": items inside a sentence. */
  comma: (xs: string[]) => string
  /** "a; b": separate clauses, as in a slot's note. */
  semi: (xs: string[]) => string

  chinese: BaziGdWords

  thai: ThaiGdWords

  western: WesternGdWords

  japanese: NineStarGdWords

  korean: SajuGdWords

  numerology: NumerologyGdWords

  flyingstars: FlyingStarsGdWords

  ziwei: ZiweiGdWords

  vedic: VedicGdWords
}
