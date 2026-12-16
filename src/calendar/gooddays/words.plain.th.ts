// ภาษาไทยแบบเข้าใจง่ายสำหรับหน้าหาฤกษ์ (ROADMAP 8e). Same shape as TH in words.th.ts: every
// reason, note and label leads with everyday Thai, and the art's own term follows after the
// TERM mark (term.ts) for the screen to show in small grey type. Entries left as TH were
// plain already. Today and the other pages keep using TH, so their text does not change.
import { THAI_GD_PLAIN_TH } from '../../arts/thai/goodDaysWords.th.ts'
import { NINESTAR_GD_PLAIN_TH } from '../../arts/ninestar/goodDaysWords.th.ts'
import { FLYINGSTARS_GD_PLAIN_TH } from '../../arts/flyingstars/goodDaysWords.th.ts'
import { NUMEROLOGY_GD_PLAIN_TH } from '../../arts/numerology/goodDaysWords.th.ts'
import type { GoodDaysWords } from './words.ts'
import { TH, list } from './words.th.ts'
import { joinTermed, termOf, textOf, withTerm } from './term.ts'
import { WESTERN_GD_PLAIN_TH } from '../../arts/western/goodDaysWords.plain.th.ts'
import { VEDIC_GD_PLAIN_TH } from '../../arts/vedic/goodDaysWords.plain.th.ts'
import { ZIWEI_GD_PLAIN_TH } from '../../arts/ziwei/goodDaysWords.plain.th.ts'
import { SAJU_GD_PLAIN_TH } from '../../arts/saju/goodDaysWords.plain.th.ts'
import { BAZI_GD_PLAIN_TH } from '../../arts/bazi/goodDaysWords.plain.th.ts'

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
