// Plain words for the Saju chart card on the Readings page: row names, cell
// words and notes, so the table makes sense without knowing Saju. The Korean
// terms stay as small grey notes or under "Details for Saju readers".
import type { Lang } from '../../i18n/lang.ts'
import { andList } from '../../core/text/index.ts'
import { thaiList } from '../../i18n/thai.ts'
import type { StrengthKo } from './chart.ts'
import type { Shinsal12 } from './sinsal.ts'

type Row = [plain: string, term: string]

export interface SajuViewWords {
  title: string
  you: string
  dayMaster: (element: string, image: string) => string
  strength: Record<StrengthKo, string>
  balance: (best: string, helper: string, care: string) => string
  rows: { god: Row; stem: Row; branch: Row; branchGod: Row; hidden: Row; stage: Row; shinsal: Row }
  own: string
  byYear: string
  byDay: string
  hiddenRole: Record<'여기' | '중기' | '정기', string>
  days: (n: number) => string
  shinsal: Record<Shinsal12, string>
  tableNote: string
  details: string
  elementsTitle: string
  seen: (n: number) => string
  tests: { season: string; seat: string; numbers: string; hour: string; yes: string; no: string }
  support: (p: number) => string
  johu: string
  /** A sentence end: a full stop in English, nothing in Thai. */
  stop: string
  list: (xs: string[]) => string
  daeunTitle: string
  age: (n: number) => string
  daeunNote: string
  seunTitle: string
  seunCols: [string, string, string, string]
  sign: (element: string, animal: string) => string
  then: (a: string, b: string) => string
  samjae: Record<'들삼재' | '눌삼재' | '날삼재', string>
}

const EN: SajuViewWords = {
  title: 'Korean Saju',
  you: 'you',
  dayMaster: (el, image) => `You are ${el}, like ${image}.`,
  strength: {
    극신강: 'Your core is very strong, so give that energy somewhere to go.',
    신강: 'Your core is strong and self-reliant.',
    중화: 'Your core is well balanced.',
    신약: 'You do best with backing from others.',
    극신약: 'You lean a lot on the people around you, so choose them well.',
  },
  balance: (best, helper, care) => `What balances you most: ${best}. Its helper: ${helper}. Go easy on: ${care}.`,
  rows: {
    god: ['Role in your life', '십성 十星'],
    stem: ['Top character', '천간 天干'],
    branch: ['Bottom character and animal', '지지 地支'],
    branchGod: ['Role of the bottom character', '십성 十星'],
    hidden: ['Hidden influences', '지장간 支藏干'],
    stage: ['Your strength here', '12운성 十二運星'],
    shinsal: ['Signs in this column', '12신살 十二神殺'],
  },
  own: 'the column itself',
  byYear: 'from birth year',
  byDay: 'from birth day',
  hiddenRole: { 여기: 'carried over', 중기: 'middle', 정기: 'main' },
  days: (n) => `${n} days`,
  shinsal: {
    겁살: 'pressure from others',
    재살: 'disputes',
    천살: 'things beyond your control',
    지살: 'setting out',
    연살: 'charm',
    월살: 'a slow patch',
    망신살: 'being in the spotlight',
    장성살: 'leadership',
    반안살: 'reward after effort',
    역마살: 'travel',
    육해살: 'small troubles',
    화개살: 'art and time alone',
  },
  tableNote:
    'Korean charts read right to left: the year is on the right and the hour on the left. Each row says what that character means for you. The small grey words are the Korean terms, for anyone who reads Saju.',
  details: 'Details for Saju readers',
  elementsTitle: 'Five elements',
  seen: (n) => `${n} seen`,
  tests: { season: 'Your birth season backs you', seat: 'Your day column backs you', numbers: 'Most characters back you', hour: 'Your birth hour backs you', yes: 'yes', no: 'no' },
  support: (p) => `${p}% of your chart backs you`,
  johu: 'To balance your birth season',
  stop: '.',
  list: (xs) => andList(xs),
  daeunTitle: 'Your life in ten-year periods',
  age: (n) => `age ${n}`,
  daeunNote:
    'Each box is ten years, starting at the age shown; the grey age is the Korean count, one or two years higher. The top word is what the first five years are about, the bottom word the last five. A green edge means a helpful stretch, red one that needs care, and the outlined box is now.',
  seunTitle: 'The next five years',
  seunCols: ['Year', 'Sign of the year', 'What it brings', 'Overall'],
  sign: (el, animal) => `${el} ${animal.toLowerCase()}`,
  then: (a, b) => (a === b ? a : `${a}, then ${b}`),
  samjae: { 들삼재: 'first of three years to take care', 눌삼재: 'second of three years to take care', 날삼재: 'last of three years to take care' },
}

const TH: SajuViewWords = {
  title: 'ดวงซาจูเกาหลี',
  you: 'ตัวคุณ',
  dayMaster: (el, image) => `คุณเป็นธาตุ${el} เปรียบได้กับ${image}`,
  strength: {
    극신강: 'พลังในตัวคุณแข็งมาก ควรหางานหรือเป้าหมายให้พลังนี้ได้ใช้',
    신강: 'พลังในตัวคุณแข็ง ยืนได้ด้วยตัวเอง',
    중화: 'พลังในตัวคุณสมดุลดี',
    신약: 'คุณไปได้ดีเมื่อมีคนหนุน',
    극신약: 'คุณพึ่งคนรอบตัวมาก จึงควรเลือกคนให้ดี',
  },
  balance: (best, helper, care) => `ธาตุที่ช่วยคุณมากที่สุดคือ${best} ธาตุที่ช่วยเสริมคือ${helper} ส่วนธาตุที่ควรใช้แต่น้อยคือ${care}`,
  rows: {
    god: ['บทบาทในชีวิตคุณ', '십성 十星'],
    stem: ['ตัวบน', '천간 天干'],
    branch: ['ตัวล่างและนักษัตร', '지지 地支'],
    branchGod: ['บทบาทของตัวล่าง', '십성 十星'],
    hidden: ['พลังที่ซ่อนอยู่', '지장간 支藏干'],
    stage: ['แรงของคุณในเสานี้', '12운성 十二運星'],
    shinsal: ['สัญลักษณ์ในเสานี้', '12신살 十二神殺'],
  },
  own: 'ตัวเสาเอง',
  byYear: 'นับจากปีเกิด',
  byDay: 'นับจากวันเกิด',
  hiddenRole: { 여기: 'ค้างมา', 중기: 'กลาง', 정기: 'หลัก' },
  days: (n) => `${n} วัน`,
  shinsal: {
    겁살: 'ถูกคนอื่นกดดัน',
    재살: 'ข้อพิพาท',
    천살: 'เรื่องเหนือการควบคุม',
    지살: 'ออกเดินทางไปที่ใหม่',
    연살: 'เสน่ห์',
    월살: 'ช่วงติดขัด',
    망신살: 'ตกเป็นเป้าสายตา',
    장성살: 'ความเป็นผู้นำ',
    반안살: 'ได้ผลหลังลงแรง',
    역마살: 'การเดินทาง',
    육해살: 'เรื่องจุกจิก',
    화개살: 'ศิลปะและเวลาส่วนตัว',
  },
  tableNote: 'ดวงเกาหลีอ่านจากขวาไปซ้าย ปีอยู่ขวาสุด ชั่วโมงอยู่ซ้ายสุด แต่ละแถวบอกว่าตัวอักษรนั้นมีความหมายกับคุณอย่างไร ตัวเล็กสีเทาคือศัพท์เกาหลีสำหรับคนที่อ่านซาจูเป็น',
  details: 'รายละเอียดสำหรับคนที่อ่านซาจูเป็น',
  elementsTitle: 'ห้าธาตุ',
  seen: (n) => `เห็น ${n} ตัว`,
  tests: { season: 'ฤดูเกิดหนุนคุณ', seat: 'เสาวันหนุนคุณ', numbers: 'ตัวอักษรส่วนใหญ่หนุนคุณ', hour: 'ยามเกิดหนุนคุณ', yes: 'ใช่', no: 'ไม่' },
  support: (p) => `ดวงหนุนคุณ ${p}%`,
  johu: 'ธาตุที่ช่วยปรับฤดูเกิด',
  stop: '',
  list: (xs) => thaiList(xs),
  daeunTitle: 'ชีวิตคุณทีละสิบปี',
  age: (n) => `อายุ ${n}`,
  daeunNote:
    'แต่ละช่องคือสิบปี เริ่มที่อายุที่เขียนไว้ ตัวเลขสีเทาคืออายุแบบเกาหลี ซึ่งมากกว่าหนึ่งหรือสองปี คำบนคือเรื่องเด่นของห้าปีแรก คำล่างคือเรื่องเด่นของห้าปีหลัง ขอบสีเขียวคือช่วงที่ดี ขอบสีแดงคือช่วงที่ต้องระวัง ช่องที่มีกรอบคือช่วงตอนนี้',
  seunTitle: 'ห้าปีข้างหน้า',
  seunCols: ['ปี', 'สัญลักษณ์ของปี', 'เรื่องเด่น', 'ภาพรวม'],
  sign: (el, animal) => `${animal} ธาตุ${el}`,
  then: (a, b) => (a === b ? a : `${a} แล้วต่อด้วย${b}`),
  samjae: { 들삼재: 'ปีแรกในสามปีที่ต้องระวัง', 눌삼재: 'ปีที่สองในสามปีที่ต้องระวัง', 날삼재: 'ปีสุดท้ายในสามปีที่ต้องระวัง' },
}

export const SAJU_VIEW: Record<Lang, SajuViewWords> = { en: EN, th: TH } as Record<Lang, SajuViewWords>
