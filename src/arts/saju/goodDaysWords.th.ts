// Thai words for Korean Saju's Good days scorer. Same shape as SAJU_GD_EN in goodDaysWords.ts.
// The 12직 and holidays are named as the Korean calendar's Thai names them (almanac.th.ts);
// Korean terms (손 없는 날, 12직, 삼재, 윤달, 시) stay in Hangul.
import { ANIMAL, GOD_TH } from '../../calendar/gooddays/hours.th.ts'
import { HOLIDAY_TH, OFFICER_TH } from './almanac.th.ts'
import { SI_KO, type SajuGdWords } from './goodDaysWords.ts'

/** The twelve animals in branch order, as Thai names them. */
export const ANIMAL_LIST = Object.values(ANIMAL)
/** Where 손 (the wandering spirit) is, in Thai. */
export const SON_DIR: Record<string, string> = { east: 'ตะวันออก', south: 'ใต้', west: 'ตะวันตก', north: 'เหนือ', none: 'กลาง' }
/** A 12직 officer: "12직 성 成 (สำเร็จ)". */
export const ko = (o: { ko: string; hanja: string }) => `12직 ${o.ko} ${o.hanja} (${OFFICER_TH[o.ko]?.name ?? o.hanja})`
const holiday = (h: { ko: string }) => (HOLIDAY_TH[h.ko] ? `${h.ko} ${HOLIDAY_TH[h.ko]}` : h.ko)

export const SAJU_GD_TH: SajuGdWords = {
  officer: ko,
  sonMove: (day) => `손 없는 날 (วันที่ ${day} ทางจันทรคติ) ผีเร่ร่อน 손 ไม่อยู่ คนเกาหลีเลือกวันนี้ย้ายบ้าน (บริษัทขนย้ายจะคิวแน่นและแพงขึ้น)`,
  sonHouse: (day) => `손 없는 날 (วันที่ ${day} ทางจันทรคติ) ไม่มี 손 อยู่ใกล้ ดีสำหรับงานบ้าน`,
  sonPlain: (day) => `손 없는 날 (วันที่ ${day} ทางจันทรคติ)`,
  notSon: (day, d) => `ไม่ใช่ 손 없는 날: วันที่ ${day} ทางจันทรคติ 손 อยู่ทิศ${SON_DIR[d] ?? d} อย่าย้ายหรือทำงานไปทางทิศ${SON_DIR[d] ?? d}`,
  breakDemolition: (o) => `${ko(o)}: วันแตก เลี่ยงแทบทุกเรื่อง แต่ดีสำหรับรื้อถอน`,
  breakFuneral: (o) => `${ko(o)}: ดีเฉพาะงานรื้อถอน`,
  breakBlock: (o) => `${ko(o)}: วันแตกของเดือน เลี่ยงแทบทุกเรื่อง`,
  officerAvoid: (o) => `${ko(o)}: เลี่ยง${OFFICER_TH[o.ko]?.avoid ?? ''}`,
  officerGood: (o) => `${ko(o)}: ดีสำหรับ${OFFICER_TH[o.ko]?.goodFor ?? ''}`,
  goodOfficer: (o) => `${ko(o)} เป็นเทพประจำวันฝ่ายดี (เหมาะกับ${OFFICER_TH[o.ko]?.goodFor ?? ''})`,
  closingOfficer: (o) => `${ko(o)} เป็นเทพประจำวันฝ่ายปิด (เลี่ยง${OFFICER_TH[o.ko]?.avoid ?? ''})`,
  clashDayRite: (gz, mine) => `วัน ${gz} ชง (충) กับกิ่งวันของคุณ ${mine}`,
  clashDayBlock: (gz, mine) => `วัน ${gz} ชง (충) กับกิ่งวันของคุณ ${mine} เลี่ยงการตัดสินใจเรื่องใหญ่ของตัวเอง การเซ็นสัญญา และการย้าย`,
  clashYear: (b, mine) => `กิ่งของวัน ${b} ชง (충) กับกิ่งปีของคุณ ${mine} (นักษัตรปีเกิด)`,
  samjae: (name) => `${name}: คุณอยู่ในช่วง 삼재 (สามปีเคราะห์) เริ่มเรื่องใหญ่ให้พอประมาณและเตรียมให้ดี`,
  leapGood: '윤달 (เดือนแทรก) ธรรมเนียมถือว่าผีสางไม่จับตา ดีสำหรับย้ายบ้าน ซ่อมแซม งานหลุมศพ และเตรียมชุดศพ',
  leapWedding: '윤달 (เดือนแทรก) ธรรมเนียมเลี่ยงงานแต่งในเดือนแทรก',
  holidayClosed: (h) => `${holiday(h)}: วันหยุดราชการของเกาหลี หน่วยงานปิด`,
  holidayFamily: (h) => `${holiday(h)}: วันรวมญาติ ไม่ใช้จัดงานแต่งหรือย้ายบ้าน`,
  holidayRite: (h) => `${holiday(h)}: วันประกอบพิธีตามประเพณี`,
  slotsNote: (shift, person) =>
    `시 (ยามคู่) ทั้งสิบสองของวันตามเวลาสุริยะท้องถิ่น แต่ละยามจึงเริ่ม${shift >= 0 ? 'หลัง' : 'ก่อน'}ชั่วโมงคี่ของนาฬิกาที่นี่ ${Math.abs(shift)} นาที (ปฏิทินเกาหลีเลื่อน 30 นาทีสำหรับโซล) ให้คะแนนจาก 황도시 และ 흑도시 ยาม 귀인시 ของก้านวัน และการชง${person ? 'กับวันและดวงของคุณ' : 'กับวัน'}`,
  god: (g) => `${g.yellow ? '황도시' : '흑도시'} ${g.ko} ${g.hanja}${GOD_TH[g.hanja] ? ` (${GOD_TH[g.hanja]})` : ''}`,
  gwiin: '귀인시 (ยามผู้มีพระคุณของก้านวัน)',
  clashDay: (b) => `ชงกับวัน ${b} (일파)`,
  clashMyDay: (b) => `ชง (충) กับกิ่งวันของคุณ ${b}`,
  clashMyYear: (b) => `ชง (충) กับกิ่งปีของคุณ ${b}`,
  hourLabel: (i, gz, branch, part) => {
    const name = `${SI_KO[i]}시 ${gz}時 (ยาม${ANIMAL_LIST[i]})`
    return branch === '子' ? (part === 1 ? `야자시 夜子時 ${name} ช่วงดึก` : `조자시 朝子時 ${name} ช่วงเช้ามืด`) : name
  },
}
