// ภาษาไทยแบบเข้าใจง่ายสำหรับจื่อเวยในหน้าหาฤกษ์ (ROADMAP 8e). Same shape as ZIWEI_GD_TH: each
// reason leads with everyday Thai, and the art's own term follows after the TERM mark
// (src/calendar/gooddays/term.ts). Entries left as ZIWEI_GD_TH were plain already.
import type { Branch } from '../../core/ganzhi/index.ts'
import { ANIMAL } from '../../calendar/gooddays/hours.th.ts'
import { addTerm, pt, termOf, textOf, withTerm } from '../../calendar/gooddays/term.ts'
import { thaiList as list } from '../../i18n/thai.ts'
import type { PalaceName } from './chart.ts'
import type { ZiweiGdWords } from './goodDaysWords.ts'
import { ZIWEI_GD_TH } from './goodDaysWords.th.ts'
import type { Hua } from './stars.ts'

const ziPart = (branch: Branch, part: -1 | 0 | 1, late: string) => (part === 1 ? ` ${late}` : branch === '子' ? ' ช่วงต้น' : '')
/** ตำหนักจื่อเวยในชื่อเรื่องที่ดูแล */
export const PALACE_PLAIN_TH: Record<PalaceName, string> = {
  命宮: 'ตัวคุณเอง', 兄弟: 'พี่น้องและเพื่อนร่วมงาน', 夫妻: 'ความรักและคู่ครอง', 子女: 'ลูก', 財帛: 'เงิน', 疾厄: 'สุขภาพ',
  遷移: 'การเดินทางและชีวิตนอกบ้าน', 交友: 'เพื่อนและคนช่วยงาน', 官祿: 'การงาน', 田宅: 'บ้านและที่ดิน', 福德: 'ความสบายใจ', 父母: 'พ่อแม่',
}
const HUA_PLAIN: Record<Hua, string> = { 祿: 'โชคลาภ', 權: 'อำนาจ', 科: 'ชื่อเสียง', 忌: 'อุปสรรค' }

export const ZIWEI_GD_PLAIN_TH: ZiweiGdWords = {
  ...ZIWEI_GD_TH,
  palace: (n) => withTerm(PALACE_PLAIN_TH[n], `${n}宮`.replace('宮宮', '宮')),
  dayIn: (p) => addTerm(pt`วันนี้ตกที่เรื่อง${p}ในดวงของคุณ ตรงกับเรื่องที่จะทำ`, '流日'),
  dayNear: (p, main) => addTerm(pt`วันนี้ตกที่เรื่อง${p}ในดวงของคุณ ซึ่งหนุนเรื่อง${main}`, '流日'),
  hua: (stem, star, h) => withTerm(`วันนี้นำ${HUA_PLAIN[h]}มา`, `ก้านวัน ${stem}: ${star} 化${h}`),
  jiMain: (label, main) => pt`${label}ที่เรื่อง${main}ในดวงของคุณ อุปสรรคตกตรงเรื่องนี้พอดี`,
  jiIn: (label, p) => pt`${label}ที่เรื่อง${p}ในดวงของคุณ`,
  jiNear: (label, main, from) => pt`${label}ที่เรื่อง${from}ในดวงของคุณ ซึ่งกดดันเรื่อง${main}`,
  huaIn: (label, p) => pt`${label}ที่เรื่อง${p}ในดวงของคุณ`,
  luNear: (label, main) => pt`${label} หนุนเรื่อง${main}ในดวงของคุณ`,
  generalGood: (reasons) => withTerm('โดยรวมเป็นวันดีของคุณ', reasons.join(' · ')),
  generalCaution: (reasons) => withTerm('โดยรวมเป็นวันที่ต้องระวัง', reasons.join(' · ')),
  hourJi: (star, palace) => withTerm(`มีอุปสรรคกับเรื่อง${PALACE_PLAIN_TH[palace]}`, `${star} 化忌`),
  hourHua: (star, h) => withTerm(`นำ${HUA_PLAIN[h]}มา`, `${star} 化${h}`),
  hourPalace: (palace) => withTerm(`ยามนี้ตกที่เรื่อง${PALACE_PLAIN_TH[palace]}`, palace),
  best: (range, gz, why) => withTerm(`${range}: ${list(why.map(textOf))}`, `ยาม ${gz}`, ...why.map(termOf)),
  noTouch: withTerm('ยามนี้ไม่มีอะไรแตะเรื่องนี้', '四化'),
  hourLabel: (gz, branch, palace, part) => addTerm(pt`ยาม${ANIMAL[branch]}${ziPart(branch, part, 'ช่วงดึก เป็นยามแรกของวันถัดไป')} ตกที่เรื่อง${palace}`, gz),
  slotsNote: (palaces) =>
    withTerm(
      `แบ่งวันเป็นช่วงละสองชั่วโมง ให้คะแนนจากว่ายามนั้นนำโชคลาภ อำนาจ หรือชื่อเสียงมาที่เรื่อง${list(palaces.map(textOf))}ในดวงของคุณ หรือนำอุปสรรคมาทับ และยามนั้นตกที่เรื่องนั้นหรือไม่`,
      '流時 化祿 化權 化科 化忌',
      ...palaces.map(termOf),
    ),
}
