// Thai plain words for the Compatibility page. Same shape as EN in plainView.ts.
// Everyday Thai first; the terms in the small grey notes follow the Thai word
// sets of each art (words.th.ts here, and the Vedic set for ฤกษ์, ตารา, คณะ,
// นาฑี and กุชโทษ), so a term has the same name on the Readings page.
import { SAJU_MATCH_PLAIN_TH } from '../arts/saju/matchWords.th.ts'
import { BAZI_MATCH_PLAIN_TH } from '../arts/bazi/matchWords.th.ts'
import type { Aspect } from '../arts/western/western.ts'
import type { MatchPlainWords } from './plainView.types.ts'
import type { BranchKind } from './kinds.ts'
import { NUMEROLOGY_MATCH_PLAIN_TH } from '../arts/numerology/matchWords.th.ts'
import { THAI_MATCH_PLAIN_TH } from '../arts/thai/matchWords.th.ts'
import { VEDIC_MATCH_PLAIN_TH } from '../arts/vedic/matchWords.th.ts'
import { ZIWEI_MATCH_PLAIN_TH } from '../arts/ziwei/matchWords.th.ts'
import { NINESTAR_MATCH_PLAIN_TH } from '../arts/ninestar/matchWords.th.ts'
import { FLYINGSTARS_MATCH_PLAIN_TH } from '../arts/flyingstars/matchWords.th.ts'

const W_ELEMENT: Record<string, string> = { Fire: 'ไฟ', Earth: 'ดิน', Air: 'ลม', Water: 'น้ำ' }

const BRANCH_FRAG: Record<BranchKind, string> = {
  same: 'จังหวะชีวิตและนิสัยคล้ายกัน',
  combine: 'ผูกพันกันแน่นมาก',
  trine: 'มุ่งไปทางเดียวกัน',
  clash: 'สัญชาตญาณสวนทางกัน จึงมีปะทะและเรื่องเปลี่ยนกะทันหันได้',
  harm: 'เรื่องเล็กที่ทำให้เจ็บใจและเข้าใจผิดสะสมได้',
  punish: 'ขัดใจกันเรื่องเดิมซ้ำ ๆ ถ้าไม่คุยกันให้จบ',
  destroy: 'แผนที่วางไว้อาจล่มถ้าไม่ตกลงรายละเอียดให้ชัด',
  wonjin: 'หงุดหงิดใส่กันง่ายโดยไม่มีเหตุชัด',
  none: 'ไม่ส่งเสริมและไม่ขัดกัน',
}
const BRANCH_TERM: Record<BranchKind, string> = { same: 'กิ่งเดียวกัน', combine: '六合', trine: '三合', clash: '六沖', harm: '六害', punish: '刑', destroy: '破', wonjin: '원진 怨嗔', none: 'ไม่มีความสัมพันธ์พิเศษ' }


export const TH: MatchPlainWords = {
  looksAt: (m) => `ดูจาก${m}`,
  details: (art) => `รายละเอียดสำหรับคนที่อ่าน${art}เป็น`,
  compared: (m) => `ตามตำรา ดูจาก ${m}`,
  method: {
    bazi: 'ธาตุเกิดของทั้งคู่เข้ากันแค่ไหน และแต่ละคนเติมอะไรให้อีกฝ่าย',
    ziwei: 'แต่ละคนส่งผลกับเรื่องไหนในชีวิตของอีกฝ่าย ทั้งเรื่องดีและเรื่องที่ต้องระวัง',
    flyingstars: 'เลขฮวงจุ้ยประจำตัวและทิศที่เหมาะกับทั้งคู่',
    ninestar: 'ธาตุของดาวเกิดของทั้งคู่หนุนกันหรือข่มกัน',
    saju: 'ปีเกิด ความใกล้ชิดกันลึก ๆ และสิ่งที่แต่ละคนเติมให้อีกฝ่าย',
    thai: 'วันเกิดของทั้งคู่ และบุคลิกที่คนอื่นเห็น',
    vedic: 'ดาวจันทร์ตอนเกิดของทั้งคู่ เทียบกันแปดข้อ เต็ม 36 คะแนน และโทษดาวอังคารที่ดูก่อนแต่งงาน',
    vedicWork: 'ดาวจันทร์ตอนเกิดของทั้งคู่ เฉพาะสี่ข้อที่ใช้ดูเรื่องงาน',
    vedicKin: 'ดาวจันทร์ตอนเกิดของทั้งคู่ เฉพาะสี่ข้อที่ใช้ดูอุปนิสัยและไมตรี',
    western: 'ดาวในดวงของทั้งคู่เจอกันอย่างไร ทั้งตัวตน ใจ ความรัก แรงขับ และบุคลิกที่คนอื่นเห็น',
    westernWork: 'ดาวในดวงของทั้งคู่เจอกันอย่างไร ทั้งตัวตน วิธีคิด โชค ความรับผิดชอบ และเป้าหมายการงาน',
    westernKin: 'ดาวในดวงของทั้งคู่เจอกันอย่างไร ทั้งตัวตน ใจ วิธีคิด โชค และความรับผิดชอบ',
    numerology: 'ตัวเลขจากวันเกิดและชื่อ และช่วงชีวิตของแต่ละคนในปีนี้',
  },

  branch: BRANCH_FRAG,
  branchTerm: BRANCH_TERM,
  dayBranch: (love, k) => `${love ? 'ในชีวิตส่วนตัวด้วยกัน' : 'ในชีวิตประจำวัน'} ${BRANCH_FRAG[k]}`,
  dayTerm: (x, y, love, k) => `กิ่งวัน ${x} กับ ${y} ${BRANCH_TERM[k]}${love ? ' (ตำหนักคู่ครอง 夫妻宮)' : ''}`,
  yearAnimals: (x, y, k) => `ปีเกิดของทั้งคู่ (ปี${x}กับปี${y}) ${BRANCH_FRAG[k]}`,
  yearTerm: (x, y, k) => `กิ่งปี ${x} กับ ${y} ${BRANCH_TERM[k]}`,
  ...BAZI_MATCH_PLAIN_TH,
  ...SAJU_MATCH_PLAIN_TH,

  ...ZIWEI_MATCH_PLAIN_TH,

  ...FLYINGSTARS_MATCH_PLAIN_TH,

  ...THAI_MATCH_PLAIN_TH,

  ...VEDIC_MATCH_PLAIN_TH,

  ...NINESTAR_MATCH_PLAIN_TH,
  noTimes: 'ไม่รู้เวลาเกิดของคนใดคนหนึ่ง ตำแหน่งดาวจันทร์จึงอาจคลาดไปไม่กี่องศา และไม่ได้ดูบุคลิกที่คนอื่นเห็น (ลัคนา)',

  point: {
    Sun: 'ตัวตน',
    Moon: 'ใจและอารมณ์',
    Mercury: 'วิธีคิดและพูด',
    Venus: 'วิธีรัก',
    Mars: 'แรงขับ',
    Jupiter: 'ความใจกว้าง',
    Saturn: 'ความรับผิดชอบ',
    Uranus: 'ความต้องการอิสระ',
    Neptune: 'ความฝัน',
    Pluto: 'ความเข้มข้น',
    Node: 'ทิศทางชีวิต',
    Lilith: 'ด้านที่ซ่อนไว้',
    Ascendant: 'บุคลิกที่คนอื่นเห็น',
    Midheaven: 'เป้าหมายการงาน',
  } as Record<Aspect['a'], string>,
  verb: { Conjunction: 'ผูกอยู่กับ', Opposition: 'สวนทางกับ', Trine: 'ไปด้วยกันได้ดีกับ', Square: 'ขัดกับ', Sextile: 'เข้ากันได้ดีกับ', Quincunx: 'ไม่ค่อยลงรอยกับ' },
  contact: (a, pa, verb, b, pb) => `${pa}ของ ${a} ${verb}${pb}ของ ${b}`,
  contactTerm: (pa, name, pb, orb) => `${pa} ${name} ${pb} ${orb}°`,
  lighter: (n, easy) => `ยังมีจุดเชื่อมเล็ก ๆ อีก ${n} จุด ส่วนใหญ่${easy ? 'ราบรื่น' : 'ตึง'}`,
  lighterTerm: 'มุมดาวรอง',
  sameElement: { Sun: 'แรงขับของทั้งคู่เป็นแบบเดียวกัน', Moon: 'ต้องการทางใจแบบเดียวกัน' },
  complement: { Sun: 'แรงขับของทั้งคู่หนุนกัน', Moon: 'ความต้องการทางใจของทั้งคู่หนุนกัน' },
  elementTerm: (body, x, y) => `${body === 'Sun' ? 'ดาวอาทิตย์' : 'ดาวจันทร์'}อยู่ราศีธาตุ${W_ELEMENT[x] ?? x}${y ? `กับธาตุ${W_ELEMENT[y] ?? y}` : 'ทั้งคู่'}`,

  ...NUMEROLOGY_MATCH_PLAIN_TH,
}
