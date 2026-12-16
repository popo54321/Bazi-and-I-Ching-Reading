// ภาษาไทยแบบเข้าใจง่ายสำหรับดวงเกาหลีในหน้าหาฤกษ์ (ROADMAP 8e). Same shape as SAJU_GD_TH: each
// reason leads with everyday Thai, and the art's own term follows after the TERM mark
// (src/calendar/gooddays/term.ts). Entries left as SAJU_GD_TH were plain already.
import { withTerm } from '../../calendar/gooddays/term.ts'
import { HOLIDAY_TH, OFFICER_TH } from './almanac.th.ts'
import type { SajuGdWords } from './goodDaysWords.ts'
import { ANIMAL_LIST, SAJU_GD_TH, SON_DIR, ko } from './goodDaysWords.th.ts'

/** Korean holidays that HOLIDAY_TH does not name. */
const HOLIDAY_MORE: Record<string, string> = { 섣달그믐: 'วันสิ้นปีตามจันทรคติ (วันหยุด)', 동지: 'วันเหมายัน (กินโจ๊กถั่วแดง)', 한식: 'วันฮันชิก (กินอาหารเย็น ไปไหว้หลุมศพ)' }
const holidayName = (h: { ko: string; en: string }) => HOLIDAY_TH[h.ko] ?? HOLIDAY_MORE[h.ko] ?? h.en

export const SAJU_GD_PLAIN_TH: SajuGdWords = {
  ...SAJU_GD_TH,
  sonMove: (day) => withTerm('วันที่ผีเร่ร่อนไม่อยู่ คนเกาหลีเลือกวันนี้ย้ายบ้าน (บริษัทขนย้ายจะคิวแน่นและแพงขึ้น)', `손 없는 날 วันที่ ${day} ทางจันทรคติ`),
  sonHouse: (day) => withTerm('ผีเร่ร่อนไม่อยู่ใกล้ ดีกับงานบ้าน', `손 없는 날 วันที่ ${day} ทางจันทรคติ`),
  sonPlain: (day) => withTerm('วันที่ผีเร่ร่อนไม่อยู่', `손 없는 날 วันที่ ${day} ทางจันทรคติ`),
  notSon: (day, d) => withTerm(`วันนี้ผีเร่ร่อนอยู่ทิศ${SON_DIR[d] ?? d} อย่าย้ายหรือทำงานไปทางทิศนั้น`, `ไม่ใช่ 손 없는 날 วันที่ ${day} ทางจันทรคติ`),
  breakDemolition: (o) => withTerm('วันแตก เลี่ยงแทบทุกเรื่อง แต่ดีกับการรื้อถอน', ko(o)),
  breakFuneral: (o) => withTerm('ดีเฉพาะงานรื้อถอน', ko(o)),
  breakBlock: (o) => withTerm('วันแตกของเดือน เลี่ยงแทบทุกเรื่อง', ko(o)),
  officerAvoid: (o) => withTerm(`ปฏิทินเกาหลีให้เลี่ยง${OFFICER_TH[o.ko]?.avoid ?? ''}วันนี้`, ko(o)),
  officerGood: (o) => withTerm(`ปฏิทินเกาหลีว่าวันนี้ดีกับ${OFFICER_TH[o.ko]?.goodFor ?? ''}`, ko(o)),
  goodOfficer: (o) => withTerm(`วันดีในรอบสิบสองวันของปฏิทินเกาหลี (เหมาะกับ${OFFICER_TH[o.ko]?.goodFor ?? ''})`, ko(o)),
  closingOfficer: (o) => withTerm(`วันปิดในรอบสิบสองวันของปฏิทินเกาหลี (เลี่ยง${OFFICER_TH[o.ko]?.avoid ?? ''})`, ko(o)),
  clashDayRite: (gz, mine) => withTerm('วันนี้ขัดกับวันเกิดของคุณ', `${gz} 충 กิ่งวัน ${mine}`),
  clashDayBlock: (gz, mine) => withTerm('วันนี้ขัดกับวันเกิดของคุณ เลี่ยงการตัดสินใจเรื่องใหญ่ การเซ็นสัญญา และการย้าย', `${gz} 충 กิ่งวัน ${mine}`),
  clashYear: (b, mine) => withTerm('วันนี้ขัดกับปีเกิดของคุณ (ปีนักษัตรของคุณ)', `${b} 충 กิ่งปี ${mine}`),
  samjae: (name) => withTerm('คุณอยู่ในช่วงสามปีเคราะห์ เริ่มเรื่องใหญ่ให้พอประมาณและเตรียมให้ดี', `삼재 ${name}`),
  leapGood: withTerm('เดือนแทรก ธรรมเนียมถือว่าผีสางไม่จับตา ดีกับการย้ายบ้าน ซ่อมแซม งานหลุมศพ และเตรียมชุดศพ', '윤달'),
  leapWedding: withTerm('ธรรมเนียมเลี่ยงงานแต่งในเดือนแทรก', '윤달'),
  holidayClosed: (h) => withTerm(`${holidayName(h)}: วันหยุดราชการของเกาหลี หน่วยงานปิด`, h.ko),
  holidayFamily: (h) => withTerm(`${holidayName(h)}: วันรวมญาติ ไม่ใช้จัดงานแต่งหรือย้ายบ้าน`, h.ko),
  holidayRite: (h) => withTerm(`${holidayName(h)}: วันประกอบพิธีตามประเพณี`, h.ko),
  slotsNote: (shift, person) =>
    withTerm(
      `แบ่งวันเป็นช่วงละสองชั่วโมงตามเวลาดวงอาทิตย์ท้องถิ่น แต่ละช่วงจึงเริ่ม${shift >= 0 ? 'หลัง' : 'ก่อน'}ชั่วโมงคี่ของนาฬิกาที่นี่ ${Math.abs(shift)} นาที ให้คะแนนจากยามดียามร้าย ยามผู้ช่วยของวัน และการขัดกับ${person ? 'วันและดวงของคุณ' : 'วัน'}`,
      '시 황도시 흑도시 귀인시',
    ),
  god: (g) => withTerm(g.yellow ? 'ยามดี' : 'ยามไม่ดี', SAJU_GD_TH.god(g)),
  gwiin: withTerm('ยามผู้ช่วยของวัน', '귀인시'),
  clashDay: (b) => withTerm('ขัดกับตัววันเอง', `${b} 일파`),
  clashMyDay: (b) => withTerm('ขัดกับวันเกิดของคุณ', `충 กิ่งวัน ${b}`),
  clashMyYear: (b) => withTerm('ขัดกับปีเกิดของคุณ', `충 กิ่งปี ${b}`),
  hourLabel: (i, gz, branch, part) =>
    withTerm(`ยาม${ANIMAL_LIST[i]}${branch === '子' ? (part === 1 ? ' ช่วงดึก' : ' ช่วงเช้ามืด') : ''}`, `${branch === '子' ? (part === 1 ? '야자시 夜子時 ' : '조자시 朝子時 ') : ''}${['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'][i]}시 ${gz}時`),
}
