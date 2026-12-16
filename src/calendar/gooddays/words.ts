// The words the Good days scorers write: reasons, warnings, best times, slot labels and
// slot notes, for every art. The rules (scores, which case applies) stay in each art's file;
// only the wording lives here. EN is the English the scorers have always written, word for
// word; the Thai is in words.th.ts. Sentences are functions that take the facts.
import { THAI_GD_EN } from '../../arts/thai/goodDaysWords.ts'
import { NINESTAR_GD_EN } from '../../arts/ninestar/goodDaysWords.ts'
import { FLYINGSTARS_GD_EN } from '../../arts/flyingstars/goodDaysWords.ts'
import { NUMEROLOGY_GD_EN } from '../../arts/numerology/goodDaysWords.ts'
import { WESTERN_GD_EN } from '../../arts/western/goodDaysWords.ts'
import { VEDIC_GD_EN } from '../../arts/vedic/goodDaysWords.ts'
import { ZIWEI_GD_EN } from '../../arts/ziwei/goodDaysWords.ts'
import { SAJU_GD_EN } from '../../arts/saju/goodDaysWords.ts'
import { BAZI_GD_EN } from '../../arts/bazi/goodDaysWords.ts'
import type { GoodDaysWords } from './words.types.ts'

export type { GoodDaysWords } from './words.types.ts'

// ---------- English ----------


export const EN: GoodDaysWords = {
  comma: (xs) => xs.join(', '),
  semi: (xs) => xs.join('; '),

  chinese: BAZI_GD_EN,

  thai: THAI_GD_EN,

  western: WESTERN_GD_EN,

  japanese: NINESTAR_GD_EN,

  korean: SAJU_GD_EN,

  numerology: NUMEROLOGY_GD_EN,

  flyingstars: FLYINGSTARS_GD_EN,

  ziwei: ZIWEI_GD_EN,

  vedic: VEDIC_GD_EN,
}

// The word set a scorer uses is chosen in wordSet.ts (gdWords), with the plain screen sets beside these.
