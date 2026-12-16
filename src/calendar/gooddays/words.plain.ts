// Plain English for the Good days screen (ROADMAP 8e). Same shape as EN in words.ts: every
// reason, note and label leads with everyday words (why the day or hour is good or bad for
// this, and what to do), and the art's own term follows after the TERM mark (term.ts), for the
// screen to show in small grey type. Entries left as EN were plain already. Calendar files,
// Export and Today keep using EN, so their text does not change.
import { THAI_GD_PLAIN_EN } from '../../arts/thai/goodDaysWords'
import { NINESTAR_GD_PLAIN_EN } from '../../arts/ninestar/goodDaysWords'
import { FLYINGSTARS_GD_PLAIN_EN } from '../../arts/flyingstars/goodDaysWords'
import { NUMEROLOGY_GD_PLAIN_EN } from '../../arts/numerology/goodDaysWords'
import { EN, type GoodDaysWords } from './words'
import { joinTermed } from './term'
import { WESTERN_GD_PLAIN_EN } from '../../arts/western/goodDaysWords.plain'
import { VEDIC_GD_PLAIN_EN } from '../../arts/vedic/goodDaysWords.plain'
import { ZIWEI_GD_PLAIN_EN } from '../../arts/ziwei/goodDaysWords.plain'
import { SAJU_GD_PLAIN_EN } from '../../arts/saju/goodDaysWords.plain'
import { BAZI_GD_PLAIN_EN } from '../../arts/bazi/goodDaysWords.plain'

export const PLAIN_EN: GoodDaysWords = {
  ...EN,
  comma: (xs) => joinTermed(xs, ', '),
  semi: (xs) => joinTermed(xs, '; '),

  chinese: BAZI_GD_PLAIN_EN,

  thai: THAI_GD_PLAIN_EN,

  western: WESTERN_GD_PLAIN_EN,

  japanese: NINESTAR_GD_PLAIN_EN,

  korean: SAJU_GD_PLAIN_EN,

  numerology: NUMEROLOGY_GD_PLAIN_EN,

  flyingstars: FLYINGSTARS_GD_PLAIN_EN,

  ziwei: ZIWEI_GD_PLAIN_EN,

  vedic: VEDIC_GD_PLAIN_EN,
}
