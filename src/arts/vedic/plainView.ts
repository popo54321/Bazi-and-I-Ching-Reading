// Plain words for the Vedic chart card on the Readings page: everyday words
// first, the Jyotish term after them in small grey type. Same idea as
// src/arts/bazi/plainChart.ts. The reading text itself lives in words.ts.
import type { Lang } from '../../i18n/lang.ts'
import type { DoshaStatus } from './words.ts'

export type Labelled = [string, string]

export interface VedicViewWords {
  title: Labelled
  rising: Labelled
  feelings: Labelled
  core: Labelled
  chapterNow: Labelled
  starTerm: (pada: number) => string
  noLagna: (timeKnown: boolean) => string
  style: string
  north: string
  south: string
  charts: { d1: Labelled; d9: Labelled; d10: Labelled }
  northNote: string
  southNote: string
  legend: string
  details: string
  method: (ayanamsa: string) => string
  d9Line: string
  col: { planet: Labelled; house: Labelled; strength: Labelled; star: Labelled }
  inSign: string
  risingRow: Labelled
  houseTerm: (h: number) => string
  starLord: (pada: number, lord: string) => string
  dignity: Record<string, string>
  flag: { retro: Labelled; combust: Labelled; vargottama: Labelled }
  dayTitle: Labelled
  moonDay: (day: number, waxing: boolean) => string
  limbs: { tithi: string; vara: string; nak: string; yoga: string; karana: string }
  limbTerm: { tithi: string; vara: string; nak: string; yoga: string; karana: string }
  chaptersTitle: Labelled
  chaptersNote: (lord: string, years: string) => string
  extrasTitle: Labelled
  noYoga: string
  yogaLead: string
  doshaStatus: Record<DoshaStatus, string>
  saturnTitle: Labelled
  saturnNow: string
  saturnNot: (sign: string, nth: string) => string
  saturnIn: (sign: string) => string
}

const EN: VedicViewWords = {
  title: ['Your Indian birth chart', 'ज्योतिष, Jyotish'],
  rising: ['How you come across', 'lagna, rising sign'],
  feelings: ['Your feelings', 'Moon sign and birth star'],
  core: ['Your core self', 'Sun sign'],
  chapterNow: ['Life chapter now', 'dasha'],
  starTerm: (pada) => `pada ${pada}`,
  noLagna: (timeKnown) =>
    `${timeKnown ? 'Add your birth place to find how you come across (the lagna).' : 'No birth time, so how you come across (the lagna) is unknown.'} The chart counts the parts of life from the Moon’s sign instead (Chandra lagna). If the Moon changed birth star that day, the star and the life-chapter dates may be off.`,
  style: 'Chart style:',
  north: 'North Indian',
  south: 'South Indian',
  charts: { d1: ['Main chart', 'Rasi D1'], d9: ['Marriage chart', 'Navamsa D9'], d10: ['Career chart', 'Dasamsa D10'] },
  northNote:
    'North Indian style: the top diamond is you (the 1st house, lagna) and the other eleven parts of life run anticlockwise from it. The small numbers are the signs (1 Aries to 12 Pisces).',
  southNote: 'South Indian style: the signs stay in fixed places (Pisces top left, then clockwise), and the box marked Asc with a slanted line is how you come across (lagna).',
  legend:
    'Su Sun, Mo Moon, Ma Mars, Me Mercury, Ju Jupiter, Ve Venus, Sa Saturn, Ra Rahu, Ke Ketu. ᴿ means the planet seems to move backwards (retrograde), ᶜ that it is hidden by the Sun (combust). Green is strong, red at its weakest. The marriage chart shows marriage and inner strength; the career chart shows your work.',
  details: 'Details for Vedic astrology readers',
  method: (a) =>
    `Worked out the way most Indian astrologers and apps do by default: signs measured against the fixed stars (sidereal zodiac, Lahiri or Chitrapaksha ayanamsa ${a}), one whole sign for each part of life (whole-sign houses), and the average path of Rahu and Ketu (mean nodes).`,
  d9Line: 'Signs in the marriage chart (navamsa D9):',
  col: {
    planet: ['Planet and what it brings', 'graha, rashi'],
    house: ['Part of life', 'house, bhava'],
    strength: ['How strong', 'dignity'],
    star: ['What its star adds', 'nakshatra, pada and lord'],
  },
  risingRow: ['You, as others see you', 'lagna'],
  inSign: 'in',
  houseTerm: (h) => `house ${h}`,
  starLord: (pada, lord) => `pada ${pada}, ruled by ${lord}`,
  dignity: {
    exalted: 'at its strongest',
    moolatrikona: 'very strong',
    'own sign': 'strong, at home',
    'great friend': 'well supported',
    friend: 'comfortable',
    neutral: 'average',
    enemy: 'uneasy',
    'great enemy': 'under strain',
    debilitated: 'at its weakest',
  },
  flag: {
    retro: ['seems to move backwards', 'retrograde'],
    combust: ['hidden by the Sun', 'combust'],
    vargottama: ['extra steady', 'vargottama'],
  },
  dayTitle: ['The day you were born', 'पञ्चाङ्ग, birth panchang'],
  moonDay: (day, waxing) => `day ${day} of the ${waxing ? 'waxing' : 'waning'} Moon`,
  limbs: { tithi: 'Moon day', vara: 'Weekday', nak: 'Moon’s star', yoga: 'Sun and Moon together', karana: 'Half of the Moon day' },
  limbTerm: { tithi: 'tithi', vara: 'vara', nak: 'nakshatra', yoga: 'yoga', karana: 'karana' },
  chaptersTitle: ['Your life chapters', 'विंशोत्तरी दशा, Vimshottari dasha'],
  chaptersNote: (lord, years) =>
    `Each chapter of life is ruled by a planet. At birth you had ${years} years of the ${lord} chapter left. Tap a chapter to see its shorter sub-chapters (antardashas). Years are counted as 365.25 days.`,
  extrasTitle: ['Special strengths and warning signs', 'योग yogas and दोष doshas'],
  noYoga: 'No special strength is fully formed in your chart.',
  yogaLead: 'brings',
  doshaStatus: { present: 'present', cancelled: 'there, but cancelled by other parts of your chart', partial: 'only partly there, so not counted', absent: 'not present' },
  saturnTitle: ['Saturn’s testing years', 'साढ़े साती, Sade Sati'],
  saturnNow: 'You are in Saturn’s testing years now.',
  saturnNot: (sign, nth) => `Not now. Saturn is in ${sign}, the ${nth} sign from your Moon.`,
  saturnIn: (sign) => `Saturn is in ${sign}.`,
}

const TH: VedicViewWords = {
  title: ['ดวงกำเนิดแบบอินเดีย', 'ज्योतिष โหราศาสตร์ฮินดู'],
  rising: ['บุคลิกที่คนอื่นเห็น', 'ลัคนา'],
  feelings: ['ใจและอารมณ์', 'ราศีและฤกษ์ของดาวจันทร์'],
  core: ['ตัวตนหลัก', 'ราศีของดาวอาทิตย์'],
  chapterNow: ['ช่วงชีวิตตอนนี้', 'ทศา'],
  starTerm: (pada) => `บาทที่ ${pada}`,
  noLagna: (timeKnown) =>
    `${timeKnown ? 'ใส่สถานที่เกิด จะได้รู้ลัคนา (บุคลิกที่คนอื่นเห็น)' : 'ไม่มีเวลาเกิด จึงไม่รู้ลัคนา (บุคลิกที่คนอื่นเห็น)'} แอปจึงนับเรื่องต่างๆ ในชีวิตจากราศีของดาวจันทร์แทน (จันทรลัคนา) ถ้าวันนั้นดาวจันทร์ย้ายฤกษ์ ฤกษ์และวันที่ของแต่ละช่วงชีวิตอาจคลาดได้`,
  style: 'แบบผังดวง:',
  north: 'แบบอินเดียเหนือ',
  south: 'แบบอินเดียใต้',
  charts: { d1: ['ผังหลัก', 'ราศีจักร D1'], d9: ['ผังคู่ครอง', 'นวางศ์ D9'], d10: ['ผังการงาน', 'ทศางศ์ D10'] },
  northNote: 'แบบอินเดียเหนือ ช่องข้าวหลามตัดบนสุดคือตัวคุณ (ภพที่ 1 ลัคนา) แล้วเรื่องอื่นๆ อีกสิบเอ็ดเรื่องเวียนทวนเข็มนาฬิกา ตัวเลขเล็กคือราศี (1 เมษ ถึง 12 มีน)',
  southNote: 'แบบอินเดียใต้ ราศีอยู่กับที่ (มีนอยู่มุมซ้ายบน แล้วเวียนตามเข็มนาฬิกา) ช่องที่เขียนว่าลัคนาและมีเส้นเฉียงคือบุคลิกที่คนอื่นเห็น (ถ้าไม่รู้ลัคนาจะเขียนว่า ล.จันทร์)',
  legend:
    'อา ดาวอาทิตย์ จ ดาวจันทร์ อ ดาวอังคาร พ ดาวพุธ พฤ ดาวพฤหัสบดี ศ ดาวศุกร์ ส ดาวเสาร์ รา ดาวราหู เก ดาวเกตุ ส่วน ᴿ คือดาวที่ดูเหมือนเดินถอยหลัง (พักร์) ᶜ คือดาวที่ถูกแสงดวงอาทิตย์กลบ (อัสตังคต) สีเขียวคือมีกำลัง สีแดงคืออ่อนที่สุด ผังคู่ครองดูเรื่องแต่งงานและกำลังใจข้างใน ผังการงานดูเรื่องอาชีพ',
  details: 'รายละเอียดสำหรับคนที่อ่านดวงฮินดูเป็น',
  method: (a) =>
    `คำนวณแบบที่โหรและโปรแกรมของอินเดียส่วนใหญ่ใช้เป็นค่าตั้งต้น คือวัดราศีเทียบกับดาวฤกษ์ (จักรราศีนิรายนะ อยนางศ์ลาหิรีหรือจิตรปักษ์ ${a}) นับหนึ่งราศีเป็นหนึ่งภพ และใช้ราหูเกตุแบบเฉลี่ย`,
  d9Line: 'ราศีในผังคู่ครอง (นวางศ์ D9):',
  col: {
    planet: ['ดาว สิ่งที่ดาวให้ และราศีที่อยู่', ''],
    house: ['เรื่องในชีวิต', 'ภพ'],
    strength: ['แรงแค่ไหน', 'กำลังดาว'],
    star: ['นิสัยที่ตำแหน่งนี้ให้', 'ฤกษ์ บาท และเจ้าฤกษ์'],
  },
  risingRow: ['ตัวคุณในสายตาคนอื่น', 'ลัคนา'],
  inSign: 'อยู่',
  houseTerm: (h) => `ภพที่ ${h}`,
  starLord: (pada, lord) => `บาทที่ ${pada} เจ้าฤกษ์${lord}`,
  dignity: {
    exalted: 'แรงที่สุด',
    moolatrikona: 'แรงมาก',
    'own sign': 'แรง อยู่บ้านตัวเอง',
    'great friend': 'มีคนหนุนมาก',
    friend: 'สบายๆ',
    neutral: 'กลางๆ',
    enemy: 'อึดอัด',
    'great enemy': 'ลำบาก',
    debilitated: 'อ่อนที่สุด',
  },
  flag: {
    retro: ['ดูเหมือนเดินถอยหลัง', 'พักร์'],
    combust: ['ถูกแสงดวงอาทิตย์กลบ', 'อัสตังคต'],
    vargottama: ['มั่นคงขึ้น', 'วรโคตมะ'],
  },
  dayTitle: ['วันที่คุณเกิด', 'पञ्चाङ्ग ปัญจางค์วันเกิด'],
  moonDay: (day, waxing) => `${waxing ? 'ข้างขึ้น' : 'ข้างแรม'} ${day} ค่ำ`,
  limbs: { tithi: 'วันทางจันทรคติ', vara: 'วันในสัปดาห์', nak: 'ฤกษ์ของดาวจันทร์', yoga: 'ดวงอาทิตย์กับดวงจันทร์รวมกัน', karana: 'ครึ่งวันทางจันทรคติ' },
  limbTerm: { tithi: 'ดิถี', vara: 'วาร', nak: 'ฤกษ์', yoga: 'โยค', karana: 'กรณ' },
  chaptersTitle: ['ช่วงต่างๆ ของชีวิต', 'विंशोत्तरी दशा วิมโศตตรีทศา'],
  chaptersNote: (lord, years) => `แต่ละช่วงของชีวิตมีดาวดวงหนึ่งคุม ตอนเกิดคุณเหลือช่วงของ${lord}อีก ${years} ปี แตะช่วงไหนก็ได้เพื่อดูช่วงย่อยข้างใน (อันตรทศา) นับปีละ 365.25 วัน`,
  extrasTitle: ['จุดเด่นพิเศษและสัญญาณเตือน', 'योग โยค และ दोष โทษ'],
  noYoga: 'ในดวงไม่มีจุดเด่นพิเศษที่ครบเงื่อนไข',
  yogaLead: 'ให้',
  doshaStatus: { present: 'มี', cancelled: 'มี แต่ส่วนอื่นในดวงหักล้างไปแล้ว', partial: 'มีแค่บางส่วน จึงไม่นับ', absent: 'ไม่มี' },
  saturnTitle: ['ช่วงทดสอบของดาวเสาร์', 'साढ़े साती สาเฑสาตี'],
  saturnNow: 'ตอนนี้คุณอยู่ในช่วงทดสอบของดาวเสาร์',
  saturnNot: (sign, nth) => `ตอนนี้ไม่ใช่ ดาวเสาร์อยู่${sign} ราศีที่ ${nth} นับจากดาวจันทร์ของคุณ`,
  saturnIn: (sign) => `ดาวเสาร์อยู่${sign}`,
}

export const VEDIC_VIEW: Record<Lang, VedicViewWords> = { en: EN, th: TH }
