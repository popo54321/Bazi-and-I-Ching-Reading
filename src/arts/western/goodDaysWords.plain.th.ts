// Plain Thai for Western astrology on the Good days screen. Same shape as WESTERN_GD_TH, with the
// everyday words first and the art's term after the TERM mark (src/calendar/gooddays/term.ts).
import { DAY_TH as DAY } from '../../calendar/gooddays/weekdays.ts'
import { termOf, textOf, withTerm } from '../../calendar/gooddays/term.ts'
import type { WesternGdWords } from './goodDaysWords.ts'
import { ASPECT, WESTERN_GD_TH, GLOSS, MOD, PLANET, SIGN, TARGET } from './goodDaysWords.th.ts'

const MOD_WORD = { cardinal: 'เหมาะกับเรื่องที่อยากเริ่มให้เร็ว', fixed: 'เหมาะกับเรื่องที่อยากให้อยู่ยาว', mutable: 'เหมาะกับเรื่องที่อาจเปลี่ยนได้' }

export const WESTERN_GD_PLAIN_TH: WesternGdWords = {
  ...WESTERN_GD_TH,
  moonMod: (s, mod) => withTerm(`ดวงจันทร์อยู่${SIGN[s]} ${MOD_WORD[mod]}`, MOD[mod]),
  exaltTaurus: withTerm('ดวงจันทร์มีกำลังมากที่สุดในราศีพฤษภ มั่นคงและให้ผลงอกงาม', 'อุจจ์'),
  homeCancer: withTerm('ดวงจันทร์อยู่ราศีกรกฎซึ่งเป็นบ้านของตัวเอง มีกำลังดี', 'เกษตร'),
  fallScorpio: withTerm('ดวงจันทร์อ่อนกำลังในราศีพิจิก อารมณ์ลึก เรื่องอาจกลายเป็นร้าย', 'นิจ'),
  detrCapricorn: withTerm('ดวงจันทร์ไม่สบายตัวในราศีมังกร เย็นชาและทำอะไรก็ฝืด', 'ประ'),
  vocAll: (span) => withTerm(`ตลอดช่วงที่คุณใช้ได้ (${span}) ดวงจันทร์ไม่ทำมุมกับดาวใดอีกก่อนย้ายราศี ตำราว่าเรื่องที่เริ่มตอนนี้มักไม่เป็นผล`, 'ดวงจันทร์ว่างราศี'),
  vocPart: (span) => withTerm(`อย่าเริ่มเรื่องช่วง ${span} เพราะดวงจันทร์ไม่ทำมุมกับดาวใด`, 'ดวงจันทร์ว่างราศี'),
  mercury2: withTerm('ดาวพุธดูเหมือนเดินถอยหลัง โหรเลี่ยงการเซ็นสัญญา เปิดตัว ซื้อของ และวางแผนเดินทางช่วงนี้ เพราะมักล่าช้า ต้องแก้งาน และเข้าใจผิดกัน', 'ดาวพุธพักร์'),
  mercury1: withTerm('ดาวพุธดูเหมือนเดินถอยหลัง อาจล่าช้า ตรวจรายละเอียดซ้ำอีกรอบ', 'ดาวพุธพักร์'),
  mercuryStation: withTerm('ดาวพุธกำลังจะกลับทิศ แผนและการติดต่ออาจสะดุด', 'ดาวพุธหยุดนิ่ง'),
  venus2: withTerm('ดาวศุกร์ดูเหมือนเดินถอยหลัง ตำราว่ายังไม่ใช่เวลาแต่งงานหรือผูกมัด รักเก่าและความลังเลมักกลับมา', 'ดาวศุกร์พักร์'),
  venus1: withTerm('ดาวศุกร์ดูเหมือนเดินถอยหลัง ยังไม่ใช่เวลาเปลี่ยนลุคหรือซื้อของชิ้นใหญ่', 'ดาวศุกร์พักร์'),
  mars: withTerm('ดาวอังคารดูเหมือนเดินถอยหลัง ทำอะไรมักชะงักหรือย้อนกลับมาเล่นงาน เลี่ยงการผ่าตัด การทะเลาะ และการเริ่มก่อสร้างใหญ่', 'ดาวอังคารพักร์'),
  aspect: (tone, body, angle, target) => {
    const t = `${TARGET[target]}กำเนิดของคุณ`
    const text = tone === 'help' ? `วันนี้ดาว${PLANET[body]}ส่งผลดีต่อ${t}` : tone === 'pressure' ? `วันนี้ดาว${PLANET[body]}กดดัน${t}` : `วันนี้ดาว${PLANET[body]}เสียดสี${t}เล็กน้อย`
    return withTerm(text, `ดาว${PLANET[body]}จรทำมุม${ASPECT[angle]}`)
  },
  best: (from, to, ruler) => withTerm(`${from}–${to}: เหมาะกับ${GLOSS[ruler]}`, `ชั่วโมง${PLANET[ruler]}`),
  slotsNote: withTerm(
    'กลางวันและกลางคืนแบ่งเป็นสิบสองชั่วโมงเท่ากัน นับจากดวงอาทิตย์ขึ้นและตก แต่ละชั่วโมงมีดาวประจำ ให้คะแนนจากสิ่งที่ดาวนั้นเหมาะ และดูว่าดวงจันทร์ไม่ทำมุมกับดาวใดอยู่หรือไม่',
    'ชั่วโมงดาว ดวงจันทร์ว่างราศี',
  ),
  hourLabel: (o) => {
    const name = o.kind === 'prevNight' ? `ชั่วโมงกลางคืนที่ ${o.n} ของ${DAY[o.weekday]}` : o.kind === 'day' ? `ชั่วโมงกลางวันที่ ${o.n}` : `ชั่วโมงกลางคืนที่ ${o.n}`
    return withTerm(`ชั่วโมงของดาว${PLANET[o.ruler]}${o.before ? ' เริ่มก่อนเที่ยงคืน' : ''}${o.past ? ' ต่อเลยเที่ยงคืน' : ''}`, `ชั่วโมงดาว ${name}`)
  },
  hourMalefic: (ruler) => withTerm(`ดาว${PLANET[ruler]}ให้ผลแรง: ${GLOSS[ruler]}`, 'บาปเคราะห์'),
  voc: withTerm('ดวงจันทร์ไม่ทำมุมกับดาวใด เรื่องที่เริ่มตอนนี้มักไม่เป็นผล', 'ดวงจันทร์ว่างราศี'),
  plusVoc: (note) => withTerm(`${textOf(note)} แต่ดวงจันทร์ไม่ทำมุมกับดาวใด`, termOf(note), 'ดวงจันทร์ว่างราศี'),
}
