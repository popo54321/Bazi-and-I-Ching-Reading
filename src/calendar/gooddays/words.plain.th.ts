// ภาษาไทยแบบเข้าใจง่ายสำหรับหน้าหาฤกษ์ (ROADMAP 8e). Same shape as TH in words.th.ts: every
// reason, note and label leads with everyday Thai, and the art's own term follows after the
// TERM mark (term.ts) for the screen to show in small grey type. Entries left as TH were
// plain already. Today and the other pages keep using TH, so their text does not change.
import { THAI_GD_PLAIN_TH } from '../../arts/thai/goodDaysWords.th'
import { NINESTAR_GD_PLAIN_TH } from '../../arts/ninestar/goodDaysWords.th'
import { FLYINGSTARS_GD_PLAIN_TH } from '../../arts/flyingstars/goodDaysWords.th'
import { NUMEROLOGY_GD_PLAIN_TH } from '../../arts/numerology/goodDaysWords.th'
import type { GoodDaysWords } from './words'
import { TH, list } from './words.th'
import { joinTermed, termOf, textOf, withTerm } from './term'
import { WESTERN_GD_PLAIN_TH } from '../../arts/western/goodDaysWords.plain.th'
import { VEDIC_GD_PLAIN_TH } from '../../arts/vedic/goodDaysWords.plain.th'
import { ZIWEI_GD_PLAIN_TH } from '../../arts/ziwei/goodDaysWords.plain.th'
import { SAJU_GD_PLAIN_TH } from '../../arts/saju/goodDaysWords.plain.th'
import { BAZI_GD_PLAIN_TH } from '../../arts/bazi/goodDaysWords.plain.th'

export const PLAIN_TH: GoodDaysWords = {
  ...TH,
  comma: (xs) => withTerm(list(xs.map(textOf)), ...xs.map(termOf)),
  semi: (xs) => joinTermed(xs, ' · '),

  chinese: BAZI_GD_PLAIN_TH,

  thai: THAI_GD_PLAIN_TH,

  western: WESTERN_GD_PLAIN_TH,

  japanese: NINESTAR_GD_PLAIN_TH,

  korean: SAJU_GD_PLAIN_TH,

  numerology: NUMEROLOGY_GD_PLAIN_TH,

  flyingstars: FLYINGSTARS_GD_PLAIN_TH,

  ziwei: ZIWEI_GD_PLAIN_TH,

  vedic: VEDIC_GD_PLAIN_TH,
}
