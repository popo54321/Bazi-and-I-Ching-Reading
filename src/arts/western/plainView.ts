// Plain words for the Western chart card on the Readings page: everyday words
// first, the astrology term after them in small grey type. Same idea as
// src/arts/bazi/plainChart.ts. The reading text itself lives in words.ts.
import type { Lang } from '../../i18n/lang.ts'
import type { Dignity } from './western.ts'

export type Labelled = [string, string]

export interface WesternViewWords {
  title: Labelled
  noTime: string
  noPlace: string
  rising: Labelled
  career: Labelled
  houses: Labelled
  options: { placidus: string; whole: string; equal: string }
  lines: string
  details: string
  method: string
  col: { planet: Labelled; sign: Labelled; house: Labelled; strength: Labelled }
  houseTerm: (h: number) => string
  area: string[]
  dignity: Record<Dignity, string>
  ordinary: string
  retro: Labelled
  wheel: { label: string; rising: string }
}

const EN: WesternViewWords = {
  title: ['Your birth chart', 'natal chart'],
  noTime: 'No birth time, so the parts of life (houses) and how you come across (the rising sign) are left out, and the Moon may be a few degrees off.',
  noPlace: 'Add your birth place to see the parts of life (houses) and how you come across (the rising sign).',
  rising: ['How you come across', 'rising sign, Ascendant'],
  career: ['Where your career points', 'Midheaven, MC'],
  houses: ['How the parts of life are drawn', 'house system'],
  options: { placidus: 'Placidus (most common today)', whole: 'Whole sign (the oldest way)', equal: 'Equal' },
  lines:
    'The lines in the wheel join planets that affect each other: blue for an easy link, red for a tense one (aspects). The small numbers are the twelve parts of life (houses).',
  details: 'Details for Western astrology readers',
  method: 'Tropical zodiac: the signs are measured from the spring equinox, as in most Western astrology.',
  col: {
    planet: ['Planet and the side of you it shows', 'planet or point'],
    sign: ['Where it sits', 'sign and degree'],
    house: ['Part of life', 'house'],
    strength: ['How strong', 'dignity'],
  },
  houseTerm: (h) => `house ${h}`,
  area: ['yourself', 'money', 'talking and short trips', 'home', 'fun and romance', 'daily work and health', 'partners', 'shared money and deep change', 'travel and beliefs', 'career', 'friends and hopes', 'rest and hidden things'],
  dignity: { domicile: 'strong, at home', exaltation: 'at its best', detriment: 'uneasy', fall: 'at its weakest' },
  ordinary: 'ordinary',
  retro: ['seems to move backwards', 'retrograde ℞'],
  wheel: { label: 'Birth chart wheel', rising: 'Rising' },
}

const TH: WesternViewWords = {
  title: ['ดวงกำเนิดของคุณ', 'ดวงกำเนิดแบบตะวันตก'],
  noTime: 'ไม่มีเวลาเกิด จึงไม่แสดงเรือน (เรื่องต่างๆ ในชีวิต) และลัคนา (บุคลิกที่คนอื่นเห็น) และดาวจันทร์อาจคลาดไปไม่กี่องศา',
  noPlace: 'ใส่สถานที่เกิด จึงจะเห็นเรือน (เรื่องต่างๆ ในชีวิต) และลัคนา (บุคลิกที่คนอื่นเห็น)',
  rising: ['บุคลิกที่คนอื่นเห็น', 'ลัคนา'],
  career: ['ทิศทางการงาน', 'จุดกลางฟ้า MC'],
  houses: ['วิธีแบ่งเรื่องในชีวิต', 'ระบบเรือน'],
  options: { placidus: 'พลาซิดัส (ใช้มากที่สุดในปัจจุบัน)', whole: 'เรือนเต็มราศี (แบบเก่าแก่ที่สุด)', equal: 'เรือนเท่ากัน' },
  lines: 'เส้นในวงดวงโยงดาวที่ส่งผลถึงกัน สีน้ำเงินคือเข้ากันง่าย สีแดงคือตึงกัน (มุมดาว) ตัวเลขเล็กคือเรื่องในชีวิตสิบสองเรื่อง (เรือน)',
  details: 'รายละเอียดสำหรับคนที่อ่านดวงตะวันตกเป็น',
  method: 'ใช้จักรราศีแบบสายนะ นับราศีจากวันวสันตวิษุวัต ตามที่โหราศาสตร์ตะวันตกส่วนใหญ่ใช้',
  col: {
    planet: ['ดาวและด้านของคุณ', ''],
    sign: ['อยู่ราศีไหน', ''],
    house: ['เรื่องในชีวิต', 'เรือน'],
    strength: ['แรงแค่ไหน', 'กำลังดาว'],
  },
  houseTerm: (h) => `เรือนที่ ${h}`,
  area: ['ตัวเอง', 'เงิน', 'การพูดคุยและการเดินทางใกล้', 'บ้าน', 'ความสนุกและความรัก', 'งานประจำวันและสุขภาพ', 'คู่ชีวิตและหุ้นส่วน', 'เงินร่วมกับคนอื่นและความเปลี่ยนแปลงลึกๆ', 'การเดินทางและความเชื่อ', 'การงาน', 'เพื่อนและความหวัง', 'การพักและเรื่องที่ซ่อนอยู่'],
  dignity: { domicile: 'แรง อยู่บ้านตัวเอง', exaltation: 'ดีที่สุด', detriment: 'อึดอัด', fall: 'อ่อนที่สุด' },
  ordinary: 'ปกติ',
  retro: ['ดูเหมือนเดินถอยหลัง', 'พักร์ ℞'],
  wheel: { label: 'วงดวงกำเนิด', rising: 'ลัคนา' },
}

export const WESTERN_VIEW: Record<Lang, WesternViewWords> = { en: EN, th: TH }
