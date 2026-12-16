// Thai words for the Compatibility page (ดวงสมพงษ์). Same shape as EN in words.ts.
// The arts' own terms stay in their script, as in English (六合, 용신, 化忌, ทักษา);
// the Thai names follow each art's own Thai word set: ธาตุประจำตัว and the สิบเทพ
// names from Bazi, ตำหนัก for Zi Wei palaces, เลขกัว for feng shui, ลัคนา and
// ราศี for the signs. The Hindu words are in src/arts/vedic/matchWords.th.ts.
import { thaiList } from '../i18n/thai.ts'
import type { Branch } from '../core/ganzhi/index.ts'
import { SAJU_MATCH_TH } from '../arts/saju/matchWords.th.ts'
import { BAZI_MATCH_TH } from '../arts/bazi/matchWords.th.ts'
import type { Aspect } from '../arts/western/western.ts'
import type { MatchWords } from './words.types.ts'
import { NUMEROLOGY_MATCH_TH } from '../arts/numerology/matchWords.th.ts'
import { THAI_MATCH_TH } from '../arts/thai/matchWords.th.ts'
import { VEDIC_MATCH_TH } from '../arts/vedic/matchWords.th.ts'
import { ZIWEI_MATCH_TH } from '../arts/ziwei/matchWords.th.ts'
import { NINESTAR_MATCH_TH } from '../arts/ninestar/matchWords.th.ts'
import { FLYINGSTARS_MATCH_TH } from '../arts/flyingstars/matchWords.th.ts'

const list = thaiList

export const ANIMAL: Record<Branch, string> = {
  子: 'ชวด', 丑: 'ฉลู', 寅: 'ขาล', 卯: 'เถาะ', 辰: 'มะโรง', 巳: 'มะเส็ง', 午: 'มะเมีย', 未: 'มะแม', 申: 'วอก', 酉: 'ระกา', 戌: 'จอ', 亥: 'กุน',
}

const POINT: Record<Aspect['a'], string> = {
  Sun: 'ดาวอาทิตย์', Moon: 'ดาวจันทร์', Mercury: 'ดาวพุธ', Venus: 'ดาวศุกร์', Mars: 'ดาวอังคาร', Jupiter: 'ดาวพฤหัสบดี', Saturn: 'ดาวเสาร์',
  Uranus: 'ดาวยูเรนัส', Neptune: 'ดาวเนปจูน', Pluto: 'ดาวพลูโต', Node: 'โหนดเหนือ', Lilith: 'ลิลิธ', Ascendant: 'ลัคนา', Midheaven: 'จุดกลางฟ้า (จุดการงาน)',
} as Record<Aspect['a'], string>
const W_ELEMENT: Record<string, string> = { Fire: 'ไฟ', Earth: 'ดิน', Air: 'ลม', Water: 'น้ำ' }
const BODY = { Sun: 'ดาวอาทิตย์', Moon: 'ดาวจันทร์' } as const


export const TH: MatchWords = {
  list,
  artName: { bazi: 'ดวงจีน', ziwei: 'จื่อเวย', flyingstars: 'ฮวงจุ้ย', ninestar: 'ดาวเก้าดวง', saju: 'ดวงเกาหลี', thai: 'ดวงไทย', vedic: 'ดวงฮินดู', western: 'โหราศาสตร์ตะวันตก', numerology: 'เลขศาสตร์' },
  method: {
    bazi: 'ธาตุประจำตัว ธาตุที่แต่ละคนเติมให้อีกฝ่าย และกิ่งวันกับกิ่งปี',
    ziwei: '四化 จากปีเกิดของแต่ละคนที่บินเข้าตำหนักของอีกฝ่าย',
    flyingstars: 'เลขกัวของทั้งสองคนตามสำนักแปดทิศ',
    ninestar: 'ธาตุของดาวประจำปีเกิดและดาวประจำเดือนเกิดของทั้งคู่',
    saju: '겉궁합 จากนักษัตรปีเกิด 속궁합 จากเสาวัน และ 용신 ของแต่ละคน',
    thai: 'ดาวประจำวันเกิดเป็นคู่ตามตำราไทย ตำแหน่งในทักษาของกันและกัน และลัคนา',
    vedic: 'คุณมิลาน (อัษฏกูฏ) การเทียบดาวจันทร์ของทั้งคู่แบบ 36 คะแนน และกุชโทษ (มังคลิกโทษ)',
    vedicWork: 'กูฏที่ใช้ดูเรื่องงานจากดาวจันทร์ของทั้งคู่',
    western: 'ดาวอาทิตย์ ดาวจันทร์ ดาวศุกร์ ดาวอังคาร และลัคนาของสองดวงเทียบกัน',
    westernWork: 'ดาวอาทิตย์ ดาวพุธ ดาวพฤหัสบดี ดาวเสาร์ และจุดการงานของสองดวงเทียบกัน',
    vedicKin: 'กูฏที่ใช้ดูอุปนิสัยและไมตรีจากดาวจันทร์ของทั้งคู่',
    westernKin: 'ดาวอาทิตย์ ดาวจันทร์ ดาวพุธ ดาวพฤหัสบดี และดาวเสาร์ของสองดวงเทียบกัน',
    numerology: 'เลขเส้นทางชีวิตและเลขวันเกิด เลขจากชื่อถ้าบันทึกไว้ และเลขปีส่วนตัวของปีนี้',
  },
  headline: {
    good: { love: 'คู่ที่เข้ากันดี', business: 'คู่ทำงานที่เข้ากันดี', coworker: 'ทำงานด้วยกันง่าย', friend: 'เป็นเพื่อนกันได้อย่างเป็นธรรมชาติ', parent: 'พ่อแม่ลูกที่ผูกพันกันดี', siblings: 'พี่น้องที่สนิทกัน' },
    mixed: { love: 'มีทั้งเรื่องที่ง่ายและเรื่องที่ต้องออกแรง', business: 'ทำงานด้วยกันได้ถ้าแบ่งหน้าที่ชัด', coworker: 'ทำงานด้วยกันได้ถ้าแบ่งหน้าที่ชัด', friend: 'เป็นเพื่อนที่ดี แต่ต้องรู้จักให้และรับ', parent: 'รักกันดี แต่มีกระทบกระทั่งบ้าง', siblings: 'สนิทกัน แต่ก็แข่งกันบ้างตามประสาพี่น้อง' },
    hard: { love: 'คู่ที่ต้องใช้ความอดทนมาก', business: 'คู่ทำงานที่ยาก', coworker: 'ทำงานข้างกันได้ยาก', friend: 'มิตรภาพที่ต้องออกแรงรักษา', parent: 'ความสัมพันธ์ที่ต้องใช้ความอดทน', siblings: 'พี่น้องที่ขัดกันง่าย' },
  },
  skip: { unread: 'อ่านดวงไม่ได้', needsTime: 'ต้องรู้เวลาเกิดอย่างน้อยหนึ่งคน' },

  ...BAZI_MATCH_TH,

  ...SAJU_MATCH_TH,

  ...ZIWEI_MATCH_TH,

  ...FLYINGSTARS_MATCH_TH,

  ...THAI_MATCH_TH,

  ...VEDIC_MATCH_TH,

  ...NINESTAR_MATCH_TH,

  point: (k) => POINT[k],
  aspectVerb: { Conjunction: 'อยู่ตรงกับ', Opposition: 'อยู่ตรงข้ามกับ', Trine: 'ส่งเสริม', Square: 'ขัดกับ', Sextile: 'ช่วย', Quincunx: 'ไม่ค่อยลงรอยกับ' },
  aspectName: (n) => ({ Conjunction: 'กุม', Opposition: 'เล็ง', Trine: 'ตรีโกณ', Square: 'จตุโกณ', Sextile: 'โยค', Quincunx: 'ควินคันซ์' })[n],
  contact: (a, pa, verb, b, pb, name, orb) => `${pa}ของ ${a} ${verb}${pb}ของ ${b} (${name} คลาดจากมุมตรง ${orb}°)`,
  lighter: (n, easy) => `ยังมีมุมเบา ๆ อีก ${n} มุม รวมแล้ว${easy ? 'ส่วนใหญ่ราบรื่น' : 'ส่วนใหญ่ตึง'}`,
  sameElement: (body, el) => `${BODY[body]}ของทั้งคู่อยู่ราศีธาตุ${W_ELEMENT[el] ?? el} ${body === 'Sun' ? 'มีแรงขับแบบเดียวกัน' : 'ต้องการทางใจแบบเดียวกัน'}`,
  complement: (body, x, y) => `${BODY[body]}ของคนหนึ่งอยู่ราศีธาตุ${W_ELEMENT[x] ?? x} อีกคนอยู่ธาตุ${W_ELEMENT[y] ?? y} เป็นธาตุที่หนุนกัน`,
  fewContacts: 'ดวงทั้งสองมีมุมใกล้ชิดกันน้อย ความสัมพันธ์จึงอยู่ที่เป้าหมายร่วมมากกว่าแรงดึงดูด',
  noTimes: 'ไม่รู้เวลาเกิดของคนใดคนหนึ่ง ตำแหน่งดาวจันทร์จึงอาจคลาดไปไม่กี่องศา และไม่ได้ดูลัคนา',

  ...NUMEROLOGY_MATCH_TH,
}
