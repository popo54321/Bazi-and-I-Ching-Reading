// Thai words for the Good days scorers. Same shape as EN in words.ts.
// Each art keeps its own terms in its own script (六曜, 12직, 化祿, 黃道…) as the
// English does; Hindu terms are written in Thai script, as in the Hindu reading,
// and Western signs and aspects use the Thai names (ราศีเมษ, กุม, ตรีโกณ…).
// The art's settled Thai comes from its own word set: ทักษา and ฤกษ์ from
// src/arts/thai, ตำหนัก from Zi Wei, ทิศ from core/luoshu (as Nine Star Ki names them), ก้านฟ้า and
// กิ่งดิน from Bazi, the 12직 and holidays from src/arts/saju/almanac.th.ts.
import { thActivity } from '../almanac'
import { thaiList } from '../../i18n/thai'
import { GOD_TH, hourName } from './hours.th'
import type { Element, PillarName } from '../../core/ganzhi'
import type { Role } from '../purposes'
import { THAI_GD_TH } from '../../arts/thai/goodDaysWords.th'
import { PALACE_TH as DIR_TH, type Palace } from '../../core/luoshu'
import { NINESTAR_GD_TH } from '../../arts/ninestar/goodDaysWords.th'
import { FLYINGSTARS_GD_TH } from '../../arts/flyingstars/goodDaysWords.th'
import { NUMEROLOGY_GD_TH } from '../../arts/numerology/goodDaysWords.th'
import type { GoodDaysWords } from './words'
import { WESTERN_GD_TH } from '../../arts/western/goodDaysWords.th'
import { VEDIC_GD_TH } from '../../arts/vedic/goodDaysWords.th'
import { ZIWEI_GD_TH } from '../../arts/ziwei/goodDaysWords.th'
import { SAJU_GD_TH } from '../../arts/saju/goodDaysWords.th'

export const list = thaiList
export const semi = (xs: string[]) => xs.join(' · ')

// The almanac's own Thai activity words, so Good days and the almanac card say the same thing.
export { ACTIVITY_TH } from '../almanac'
export const act = thActivity
export const acts = (terms: string[]) => list(terms.map(act))

export const god = (g: string) => (GOD_TH[g] ? `${g} (${GOD_TH[g]})` : g)
export const EL: Record<Element, string> = { Wood: 'ไม้', Fire: 'ไฟ', Earth: 'ดิน', Metal: 'ทอง', Water: 'น้ำ' }
export const PILLAR: Record<PillarName, string> = { year: 'ปี', month: 'เดือน', day: 'วัน', hour: 'ยาม' }
export const ROLE: Record<Role, string> = { Wealth: 'ธาตุทรัพย์', Output: 'ธาตุแสดงออก', Influence: 'ธาตุอำนาจ', Resource: 'ธาตุอุปถัมภ์', Companion: 'ธาตุเพื่อน' }
/** The twelve day officers (建除), keyed as lunar-typescript writes them. */
export const OFFICER: Record<string, string> = { 建: 'ตั้ง', 除: 'ขจัด', 满: 'เต็ม', 平: 'ราบ', 定: 'มั่น', 执: 'ยึด', 破: 'แตก', 危: 'ภัย', 成: 'สำเร็จ', 收: 'เก็บ', 开: 'เปิด', 闭: 'ปิด' }
export const officer = (zh: string) => (OFFICER[zh] ? `${zh} (${OFFICER[zh]})` : zh)

export { DAY_TH as DAY } from './weekdays'
export { ANIMAL, GOD_TH, hourName } from './hours.th'


export const dir = (p: Palace) => `ทิศ${DIR_TH[p]}`
export const dirs = (ps: Palace[]) => list(ps.map(dir))


export const TH: GoodDaysWords = {
  comma: list,
  semi,

  chinese: {
    pathHour: (lucky, g) => `${lucky ? 'ยามทางเหลือง (黃道)' : 'ยามทางดำ (黑道)'} ${god(g)}`,
    clashDay: 'ชงกับวัน (日破)',
    suits: (terms) => `ปฏิทินว่าเหมาะกับ${acts(terms)}`,
    avoid: (terms) => `ปฏิทินให้เลี่ยง${acts(terms)}`,
    nothing: 'ปฏิทินว่าไม่เหมาะกับอะไรเลย',
    clashMyDay: (b) => `ชงกับกิ่งวันของคุณ (${b})`,
    elHelps: (el) => `ยามธาตุ${EL[el]}ช่วยคุณ`,
    elWeak: (el) => `ธาตุ${EL[el]}ไม่ดีกับคุณ`,
    clashMyYear: (b) => `ชงกับกิ่งปีของคุณ (${b})`,
    hourLabel: (stem, branch, part) => hourName(`${stem}${branch}`, branch, part, 'ยาม 子 ช่วงดึก นับรวมกับวันถัดไป'),
    bestWhy: (f) => [...(f.lucky ? [`ยามทางเหลือง (${god(f.god)})`] : []), ...(f.fits.length ? [`เหมาะกับ${acts(f.fits)}`] : []), ...(f.el ? [`ยามธาตุ${EL[f.el]}ช่วยคุณ`] : [])],
    best: (range, gz, why) => `${range} (ยาม ${gz}${why.length ? `: ${list(why)}` : ''})`,
    slotsNote: (chart) => `ยามคู่ทั้งสิบสองของวันตามเวลานาฬิกา ให้คะแนนจากเทพประจำยาม (ทางเหลืองหรือทางดำ) และรายการดีร้ายของแต่ละยามในปฏิทิน${chart ? ' รวมทั้งดวงปาจื้อของคุณ' : ''}`,
    dayPillar: (gz) => `เสาวัน ${gz}`,
    day: (f) => {
      const reasons: string[] = []
      const warnings: string[] = []
      if (f.nothing) warnings.push('ปฏิทินจีนว่าวันนี้ "ไม่เหมาะกับอะไรเลย"')
      if (f.suits.length) reasons.push(`ปฏิทินจีนว่าเหมาะกับ${acts(f.suits)}`)
      if (f.avoid.length) warnings.push(`ปฏิทินจีนให้เลี่ยง${acts(f.avoid)}`)
      if (f.yellow) reasons.push(`วันทางเหลือง (黃道) ${god(f.god)}`)
      else warnings.push(`วันทางดำ (黑道) ${god(f.god)}`)
      if (f.officerGood === true) reasons.push(`เทพประจำวัน ${officer(f.officer)} เป็นฝ่ายดี`)
      else if (f.officerGood === false) warnings.push(`เทพประจำวัน ${officer(f.officer)} ไม่ดีสำหรับเริ่มเรื่องใหม่`)
      if (f.mansion) reasons.push(`ดาวฤกษ์ประจำวัน ${f.mansion} เป็นดาวดี`)
      const p = f.person
      if (p) {
        if (p.clashDay) warnings.push(`กิ่งดินของวันชงกับกิ่งวันของคุณ ${p.day} (เป็น 破日 ของคุณเอง)`)
        if (p.clashYear) warnings.push(`กิ่งดินของวันชงกับกิ่งปีของคุณ ${p.year} (นักษัตรปีเกิด)`)
        const note = (n: (typeof p.notes)[number]) =>
          n.kind === 'el'
            ? `${n.what === 'stem' ? 'ก้านฟ้า' : 'กิ่งดิน'}ธาตุ${EL[n.el]}${n.good ? 'ให้คุณ' : 'ให้โทษ'}`
            : `ชงกับกิ่ง${list(n.with.map((w) => PILLAR[w]))}ของคุณ (${n.zh})`
        if (p.verdict === 'favourable') reasons.push(`ดีกับดวงคุณ: ${list(p.notes.filter((n) => n.kind === 'el' && n.good).map(note))}`)
        if (p.verdict === 'challenging') warnings.push(`ไม่ค่อยเข้ากับดวงคุณ: ${list(p.notes.map(note))}`)
        for (const h of p.harmony) reasons.push(`${h.zh} กับเสาวันของคุณ`)
        if (p.helps.length) reasons.push(`สิบเทพของวันนำ${list(p.helps.map((r) => ROLE[r]))}มา ช่วยเรื่องนี้`)
      }
      return { reasons, warnings }
    },
  },

  thai: THAI_GD_TH,

  western: WESTERN_GD_TH,

  japanese: NINESTAR_GD_TH,

  korean: SAJU_GD_TH,

  numerology: NUMEROLOGY_GD_TH,

  flyingstars: FLYINGSTARS_GD_TH,

  ziwei: ZIWEI_GD_TH,

  vedic: VEDIC_GD_TH,
}
