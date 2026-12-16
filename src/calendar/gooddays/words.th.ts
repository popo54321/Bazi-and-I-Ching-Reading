// Thai words for the Good days scorers. Same shape as EN in words.ts.
// Each art keeps its own terms in its own script (六曜, 12직, 化祿, 黃道…) as the
// English does; Hindu terms are written in Thai script, as in the Hindu reading,
// and Western signs and aspects use the Thai names (ราศีเมษ, กุม, ตรีโกณ…).
// The art's settled Thai comes from its own word set: ทักษา and ฤกษ์ from
// src/arts/thai, ตำหนัก from Zi Wei, ทิศ from core/luoshu (as Nine Star Ki names them), ก้านฟ้า and
// กิ่งดิน from Bazi, the 12직 and holidays from src/arts/saju/almanac.th.ts.
import { thaiList } from '../../i18n/thai'
import { THAI_GD_TH } from '../../arts/thai/goodDaysWords.th'
import { PALACE_TH as DIR_TH, type Palace } from '../../core/luoshu'
import { NINESTAR_GD_TH } from '../../arts/ninestar/goodDaysWords.th'
import { FLYINGSTARS_GD_TH } from '../../arts/flyingstars/goodDaysWords.th'
import { NUMEROLOGY_GD_TH } from '../../arts/numerology/goodDaysWords.th'
import type { GoodDaysWords } from './words.types'
import { WESTERN_GD_TH } from '../../arts/western/goodDaysWords.th'
import { VEDIC_GD_TH } from '../../arts/vedic/goodDaysWords.th'
import { ZIWEI_GD_TH } from '../../arts/ziwei/goodDaysWords.th'
import { SAJU_GD_TH } from '../../arts/saju/goodDaysWords.th'
import { BAZI_GD_TH } from '../../arts/bazi/goodDaysWords.th'

export const list = thaiList
export const semi = (xs: string[]) => xs.join(' · ')

// The almanac's own Thai activity words, so Good days and the almanac card say the same thing.
export { ACTIVITY_TH } from '../../core/almanac/almanac'

export { DAY_TH as DAY } from './weekdays'
export { ANIMAL, GOD_TH, hourName } from './hours.th'


export const dir = (p: Palace) => `ทิศ${DIR_TH[p]}`
export const dirs = (ps: Palace[]) => list(ps.map(dir))


export const TH: GoodDaysWords = {
  comma: list,
  semi,

  chinese: BAZI_GD_TH,

  thai: THAI_GD_TH,

  western: WESTERN_GD_TH,

  japanese: NINESTAR_GD_TH,

  korean: SAJU_GD_TH,

  numerology: NUMEROLOGY_GD_TH,

  flyingstars: FLYINGSTARS_GD_TH,

  ziwei: ZIWEI_GD_TH,

  vedic: VEDIC_GD_TH,
}
