// The shapes of the words in words.ts, as types only. The Thai words import them
// from here, so the English and Thai files no longer import each other.
import type { ThaiGdWords } from '../../arts/thai/goodDaysWords.ts'
import type { NineStarGdWords } from '../../arts/ninestar/goodDaysWords.ts'
import type { FlyingStarsGdWords } from '../../arts/flyingstars/goodDaysWords.ts'
import type { NumerologyGdWords } from '../../arts/numerology/goodDaysWords.ts'
import type { WesternGdWords } from '../../arts/western/goodDaysWords.ts'
import type { VedicGdWords } from '../../arts/vedic/goodDaysWords.ts'
import type { ZiweiGdWords } from '../../arts/ziwei/goodDaysWords.ts'
import type { SajuGdWords } from '../../arts/saju/goodDaysWords.ts'
import type { BaziGdWords } from '../../arts/bazi/goodDaysWords.ts'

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
