// Thai words for Western astrology's Good days scorer. Same shape as WESTERN_GD_EN in goodDaysWords.ts.
// Signs and aspects use the Thai names (ราศีเมษ, กุม, ตรีโกณ…).
import type { Body, Sign } from '../../astro/ephemeris.ts'
import { DAY_TH as DAY } from '../../calendar/gooddays/weekdays.ts'
import type { WesternGdWords } from './goodDaysWords.ts'

export const SIGN: Record<Sign, string> = {
  Aries: 'ราศีเมษ', Taurus: 'ราศีพฤษภ', Gemini: 'ราศีเมถุน', Cancer: 'ราศีกรกฎ', Leo: 'ราศีสิงห์', Virgo: 'ราศีกันย์',
  Libra: 'ราศีตุลย์', Scorpio: 'ราศีพิจิก', Sagittarius: 'ราศีธนู', Capricorn: 'ราศีมังกร', Aquarius: 'ราศีกุมภ์', Pisces: 'ราศีมีน',
}
export const MOD = { cardinal: 'จรราศี', fixed: 'สถิรราศี', mutable: 'ทวิภาวะราศี' }
export const PLANET: Record<Body, string> = {
  Sun: 'อาทิตย์', Moon: 'จันทร์', Mercury: 'พุธ', Venus: 'ศุกร์', Mars: 'อังคาร', Jupiter: 'พฤหัส', Saturn: 'เสาร์',
  Uranus: 'ยูเรนัส', Neptune: 'เนปจูน', Pluto: 'พลูโต',
} as Record<Body, string>
export const ASPECT: Record<number, string> = { 0: 'กุม', 60: 'โยค', 90: 'จตุโกณ', 120: 'ตรีโกณ', 180: 'เล็ง' }
export const TARGET = { Sun: 'ดาวอาทิตย์', Moon: 'ดาวจันทร์', Ascendant: 'ลัคนา' }
export const GLOSS: Record<string, string> = {
  Sun: 'ยศศักดิ์ ฐานะ และการติดต่อผู้ใหญ่',
  Moon: 'การเดินทาง มหาชน และเรื่องบ้าน',
  Mercury: 'การเขียน เซ็นเอกสาร ค้าขาย และส่งข่าว',
  Venus: 'ความรัก การแต่งงาน ความงาม และความสุขสบาย',
  Mars: 'การทะเลาะ ของมีคม และความรีบร้อน',
  Jupiter: 'ผลได้ กฎหมาย และโชคดี',
  Saturn: 'ความล่าช้า ภาระ และการปิดฉาก',
}
const ECLIPSE_KIND: Record<string, string> = { total: 'เต็มดวง', partial: 'บางส่วน', annular: 'วงแหวน', penumbral: 'เงามัว', hybrid: 'ผสม' }
const MONTH_SHORT = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.']

export const WESTERN_GD_TH: WesternGdWords = {
  moonSuits: (s) => `เที่ยงวันดวงจันทร์อยู่${SIGN[s]} ราศีที่เหมาะกับเรื่องนี้`,
  moonMod: (s, mod) => `ดวงจันทร์อยู่${SIGN[s]} ซึ่งเป็น${MOD[mod]} (${mod === 'fixed' ? 'เหมาะกับสิ่งที่อยากให้ยั่งยืน' : mod === 'cardinal' ? 'เหมาะกับการเริ่มให้เร็ว' : 'เหมาะกับสิ่งที่อาจเปลี่ยนได้'})`,
  exaltTaurus: 'ดวงจันทร์เป็นอุจจ์ในราศีพฤษภ มั่นคงและให้ผลงอกงาม',
  homeCancer: 'ดวงจันทร์เป็นเกษตรในราศีกรกฎ',
  fallScorpio: 'ดวงจันทร์เป็นนิจในราศีพิจิก อารมณ์ลึกและเรื่องอาจกลายเป็นร้าย',
  detrCapricorn: 'ดวงจันทร์เป็นประในราศีมังกร เย็นชาและทำอะไรก็ฝืด',
  newMoon: 'วันจันทร์ดับ รอให้เห็นจันทร์เสี้ยวก่อนค่อยเริ่ม',
  waxing: (pct) => `ดวงจันทร์ข้างขึ้น (เดินมาแล้ว ${pct}% ของทางสู่วันเพ็ญ) ดีสำหรับเรื่องที่อยากให้เติบโต`,
  waning: 'ดวงจันทร์ข้างแรม เหมาะกับปิดงานมากกว่าเริ่มงาน',
  waningTreat: 'ดวงจันทร์ข้างแรม ตามตำราเป็นช่วงรักษาโรคและกำจัดสิ่งที่ไม่ต้องการ',
  fullSurgery: 'ใกล้วันเพ็ญ ตำราเก่าให้เลี่ยงการผ่าตัด (บวมและเลือดออกมากกว่าปกติ)',
  span: (from, to) => `${from}–${to ?? 'หลังเที่ยงคืน'}`,
  vocAll: (span) => `ดวงจันทร์ว่างราศีตลอดช่วงเวลาที่คุณใช้ได้ (${span}) ตำราว่าเรื่องที่เริ่มตอนนี้มักไม่เป็นผล`,
  vocPart: (span) => `ดวงจันทร์ว่างราศีช่วง ${span} อย่าเริ่มเรื่องในช่วงนั้น`,
  mercury2: 'ดาวพุธพักร์ (เดินถอยหลัง) โหรที่หาฤกษ์เลี่ยงการเซ็นสัญญา เปิดตัว ซื้อของ และวางแผนเดินทางช่วงนี้ เพราะมักล่าช้า ต้องแก้งาน และเข้าใจผิดกัน',
  mercury1: 'ดาวพุธพักร์ (เดินถอยหลัง) อาจล่าช้า ตรวจรายละเอียดซ้ำอีกรอบ',
  mercuryStation: 'ดาวพุธหยุดนิ่งเพื่อกลับทิศภายในหนึ่งวัน แผนการและการติดต่ออาจสะดุด',
  venus2: 'ดาวศุกร์พักร์ (เดินถอยหลัง) ตำราว่าไม่ใช่เวลาแต่งงานหรือผูกมัด รักเก่าและความลังเลมักกลับมา',
  venus1: 'ดาวศุกร์พักร์ (เดินถอยหลัง) ยังไม่ใช่เวลาเปลี่ยนลุคหรือซื้อของชิ้นใหญ่',
  mars: 'ดาวอังคารพักร์ (เดินถอยหลัง) ทำอะไรมักชะงักหรือย้อนกลับมาเล่นงาน เลี่ยงการผ่าตัด การทะเลาะ และการเริ่มก่อสร้างใหญ่',
  eclipse: (o) => {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: o.tz, day: 'numeric', month: 'numeric' }).formatToParts(new Date(o.at))
    const day = parts.find((x) => x.type === 'day')?.value
    const month = Number(parts.find((x) => x.type === 'month')?.value)
    const kind = ECLIPSE_KIND[o.kind]
    return `${o.solar ? 'สุริยุปราคา' : 'จันทรุปราคา'}${kind ? kind : ''} เวลา ${o.time} วันที่ ${day} ${MONTH_SHORT[month - 1]}`
  },
  eclipseDay: (name) => `วันคราส: ${name} ตำราเลี่ยงการเริ่มเรื่องใหม่ทุกอย่างในวันคราส`,
  eclipseNear: (name) => `ไม่เกินสามวันจาก${name} เลี่ยงการเริ่มเรื่องใหม่`,
  aspect: (tone, body, angle, target) => {
    const text = `ดาว${PLANET[body]}จรทำมุม${ASPECT[angle]}กับ${TARGET[target]}กำเนิดของคุณ`
    return tone === 'help' ? `${text} ส่งผลดีต่อคุณ` : tone === 'pressure' ? `${text} วันนี้จะรู้สึกถูกกดดัน` : `${text} มีแรงเสียดทานเล็กน้อย`
  },
  best: (from, to, ruler) => `${from}–${to} (ชั่วโมง${PLANET[ruler]})`,
  slotsNote: 'ชั่วโมงดาว: กลางวันและกลางคืนแบ่งเป็นสิบสองชั่วโมงเท่ากัน นับจากดวงอาทิตย์ขึ้นและตก แต่ละชั่วโมงมีดาวครอง ให้คะแนนจากดาวนั้นเทียบกับเรื่องที่ทำ และดูว่าดวงจันทร์ว่างราศีหรือไม่',
  hourLabel: (o) => {
    const name = o.kind === 'prevNight' ? `ชั่วโมงกลางคืนที่ ${o.n} ของ${DAY[o.weekday]}` : o.kind === 'day' ? `ชั่วโมงกลางวันที่ ${o.n}` : `ชั่วโมงกลางคืนที่ ${o.n}`
    return `ชั่วโมง${PLANET[o.ruler]} (${name}${o.before ? ' เริ่มก่อนเที่ยงคืน' : ''}${o.past ? ' ต่อเลยเที่ยงคืน' : ''})`
  },
  hourSuits: (ruler) => `ดาว${PLANET[ruler]}เหมาะกับเรื่องนี้: ${GLOSS[ruler]}`,
  hourMalefic: (ruler) => `ดาว${PLANET[ruler]}เป็นบาปเคราะห์: ${GLOSS[ruler]}`,
  hourPlain: (ruler) => `ดาว${PLANET[ruler]}: ${GLOSS[ruler]}`,
  voc: 'ดวงจันทร์ว่างราศี เรื่องที่เริ่มตอนนี้มักไม่เป็นผล',
  plusVoc: (note) => `${note} แต่ดวงจันทร์ว่างราศี`,
}
