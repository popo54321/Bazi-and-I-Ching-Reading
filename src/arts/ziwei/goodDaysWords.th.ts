// Thai words for Zi Wei Dou Shu's Good days scorer. Same shape as ZIWEI_GD_EN in goodDaysWords.ts.
// Palaces are ตำหนัก, as in the Zi Wei word set (texts.th.ts); 四化 terms stay in Chinese.
import { hourName } from '../../calendar/gooddays/hours.th.ts'
import { thaiList as list } from '../../i18n/thai.ts'
import type { PalaceName } from './chart.ts'
import type { ZiweiGdWords } from './goodDaysWords.ts'
import type { Hua } from './stars.ts'
import { PALACE_TH } from './texts.th.ts'

const semi = (xs: string[]) => xs.join(' · ')
const tam = (n: PalaceName) => `ตำหนัก${PALACE_TH[n].en}`
const HUA: Record<Hua, string> = { 祿: 'ลาภ', 權: 'อำนาจ', 科: 'ชื่อเสียง', 忌: 'อุปสรรค' }

export const ZIWEI_GD_TH: ZiweiGdWords = {
  palace: (n) => `${tam(n)} (${n})`,
  dayIn: (p) => `วันนี้ตกใน${p}ของคุณ (流日) ซึ่งเป็นตำหนักของเรื่องนี้`,
  dayNear: (p, main) => `วันนี้ตกใน${p}ของคุณ ซึ่งหันหน้าเข้าหาหรือหนุน${main}`,
  hua: (stem, star, h) => `ก้านวัน ${stem} ทำให้ ${star} เป็น 化${h} (${HUA[h]})`,
  jiMain: (label, main) => `${label} ใน${main}ของคุณ อุปสรรคตกตรงเรื่องนี้พอดี`,
  jiIn: (label, p) => `${label} ใน${p}ของคุณ`,
  jiNear: (label, main, from) => `${label} กดดัน${main}จาก${from}`,
  huaIn: (label, p) => `${label} ใน${p}ของคุณ`,
  luNear: (label, main) => `${label} หนุน${main}`,
  generalGood: (reasons) => `โดยรวมเป็นวันดี: ${semi(reasons)}`,
  generalCaution: (reasons) => `โดยรวมเป็นวันที่ต้องระวัง: ${semi(reasons)}`,
  hourJi: (star, palace) => `${star} 化忌 ที่${tam(palace)}ของคุณ`,
  hourHua: (star, h) => `${star} 化${h}`,
  hourPalace: (palace) => `ยามนี้อยู่ที่${tam(palace)}`,
  best: (range, gz, why) => `${range} (ยาม ${gz}: ${list(why)})`,
  noTouch: 'ไม่มีดาวแปรตัวไหนแตะเรื่องนี้',
  hourLabel: (gz, branch, palace, part) => `${hourName(gz, branch, part, 'ยาม 子 ช่วงดึก เป็นยามแรกของวันถัดไป')} ใน${palace}ของคุณ`,
  slotsNote: (palaces) =>
    `流時 ยามคู่ทั้งสิบสองของวันตามเวลานาฬิกา ให้คะแนนจากก้านของยามว่านำ 化祿 化權 หรือ 化科 มาที่${list(palaces)}ของคุณ หรือนำ 化忌 มาทับ และยามนั้นตกในตำหนักนั้นหรือไม่`,
}
