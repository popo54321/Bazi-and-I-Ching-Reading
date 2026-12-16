// The Year ahead page's month and date texts in Thai, the same shape as EN in
// words.ts. Years stay in the Western count. Each art's terms come from that
// art's own Thai word set, so the page reads the same as the art's reading.
// Each row leads with everyday Thai; the art's terms go in the small grey note.
import type { YMD } from '../calendar/gooddays/types.ts'
import type { Aspect } from '../arts/western/western.ts'
import { thaiList } from '../i18n/thai.ts'
import { NINESTAR_YA_TH } from '../arts/ninestar/yearAheadWords.th.ts'
import { NUMEROLOGY_YA_TH } from '../arts/numerology/yearAheadWords.th.ts'
import { THAI_YA_TH } from '../arts/thai/yearAheadWords.th.ts'
import { VEDIC_YA_TH } from '../arts/vedic/yearAheadWords.th.ts'
import { ZIWEI_YA_TH } from '../arts/ziwei/yearAheadWords.th.ts'
import { SAJU_YA_TH } from '../arts/saju/yearAheadWords.th.ts'
import { TH as WESTERN_TH } from '../arts/western/words.th.ts'
import type { YaWords } from './words.types.ts'
import { BAZI_YA_TH } from '../arts/bazi/yearAheadWords.th.ts'

const MONTHS = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม']
const SHORT = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.']
const date = (d: YMD) => `${d.day} ${SHORT[d.month - 1]} ${d.year}`
const list = thaiList

/** A planet or point in the Western chart, with the career point spelt out. */
const westernPoint = (b: string) => (b === 'Midheaven' ? 'จุดกลางฟ้า (จุดการงาน)' : WESTERN_TH.point[b as keyof typeof WESTERN_TH.point])
const westernHit = (a: Aspect) => {
  const verb = a.name === 'Conjunction' || a.name === 'Opposition' ? WESTERN_TH.aspectName[a.name] : `ทำมุม${WESTERN_TH.aspectName[a.name]}กับ`
  return `${westernPoint(a.a)}จร${verb}${westernPoint(a.b)}ของคุณ`
}

export const TH: YaWords = {
  months: MONTHS,
  date,
  monthLabel: (y, m) => `${MONTHS[m - 1]} ${y}`,
  art: {
    bazi: { name: 'ดวงจีน', how: 'เทียบเดือนจีนแต่ละเดือนกับดวงกำเนิดของคุณ (เสาเดือน 月柱)' },
    vedic: { name: 'ฮินดู', how: 'ดูว่าตอนนี้คุณอยู่ช่วงชีวิตไหนและช่วงย่อยไหน แต่ละช่วงมีดาวดวงหนึ่งคุม (วิมโศตรีทศา)' },
    western: { name: 'ตะวันตก', how: 'ดูดาวเดินช้าตั้งแต่ดาวพฤหัสบดีถึงดาวพลูโต เวลาเดินมาทำมุมกับจุดสำคัญในดวงกำเนิดของคุณ' },
    ninestar: { name: 'เก้าดาว', how: 'ดูว่าดาวประจำตัวของคุณไปอยู่ช่องไหนในผังของเดือน' },
    ziwei: { name: 'จื่อเวย', how: 'ดูว่าเดือนจันทรคติแต่ละเดือนเน้นด้านไหนของชีวิตคุณ แล้วนับวันดีกับวันที่ต้องระวัง (流月)' },
    numerology: { name: 'เลขศาสตร์', how: 'คิดเลขประจำแต่ละเดือนจากวันเกิดของคุณ (เลขเดือนส่วนตัว)' },
    thai: { name: 'ไทย', how: 'ดูช่วงที่ดาวบนฟ้าตอนนี้ไปกระทบดวงกำเนิดของคุณ (ดาวจร)' },
    saju: { name: 'เกาหลี', how: 'ดูสามปีที่ต้องระวัง ซึ่งวนมาทุกสิบสองปี (삼재)' },
  },

  bazi: BAZI_YA_TH,
  vedic: VEDIC_YA_TH,
  western: {
    title: (hits) => `เรื่องที่เด่น: ${list([...new Set(hits.map((a) => WESTERN_TH.plainPoint[a.b]))])}`,
    text: (hits, more) => `${hits.map((a) => WESTERN_TH.now.plainTransit(a)).join(' ')}${more > 0 ? ` และยังมีเรื่องเล็กกว่านี้อีก ${more} เรื่อง` : ''}`,
    term: (hits, more) => `${list(hits.map(westernHit))}${more > 0 ? ` และมุมที่เบากว่านี้อีก ${more} มุม` : ''} (ดาวจร)`,
    noneTitle: 'เดือนที่นิ่ง',
    noneText: 'ไม่มีแรงใหญ่จากข้างนอกมากระทบ เดือนนี้จึงไปตามแรงของคุณเอง',
    noneTerm: 'ไม่มีดาวเดินช้าทำมุมใกล้กับดาวส่วนตัวของคุณ',
    returnTitle: (body) => (body === 'Jupiter' ? 'รอบใหม่ของการเติบโต' : 'ถึงเวลาทบทวนชีวิตและโตขึ้นอีกขั้น'),
    returnText: (body) =>
      body === 'Jupiter'
        ? 'มาราวทุก 12 ปี มีโอกาสได้เรียน ได้เดินทาง หรือได้ขยับขยาย ก็รับไว้'
        : 'มาราวทุก 29 ปี ชีวิตจะขอให้คุณรับผิดชอบแบบผู้ใหญ่ในอีกขั้น อะไรที่ไม่ได้ผลแล้วก็ปล่อยไป',
    returnTerm: (body) => (body === 'Jupiter' ? 'ดาวพฤหัสบดีกลับมาอยู่ตรงที่เคยอยู่ตอนคุณเกิด' : 'ดาวเสาร์กลับมาอยู่ตรงที่เคยอยู่ตอนคุณเกิด'),
    birthdayTitle: 'วันเกิดของคุณ',
    birthdayText: 'ปีใหม่ของชีวิตคุณเริ่มขึ้น เป็นวันที่ดีสำหรับตั้งเป้าของปีข้างหน้า',
    birthdayTerm: 'ดาวอาทิตย์กลับมาอยู่ตรงที่เคยอยู่ตอนคุณเกิด',
    retroTitle: 'ตรวจข้อความ แผนเดินทาง และสัญญาให้ดีอีกรอบ',
    retroText: (until) => `ไปจนถึง ${date(until)} เรื่องคลาดเคลื่อนและล่าช้าเกิดง่ายกว่าปกติ เหมาะกับการทบทวนและเก็บงานให้จบ`,
    retroTerm: 'ดาวพุธพักร์ (ดูเหมือนเดินถอยหลัง)',
  },
  ninestar: NINESTAR_YA_TH,
  ziwei: ZIWEI_YA_TH,
  numerology: NUMEROLOGY_YA_TH,
  saju: SAJU_YA_TH,
  thai: THAI_YA_TH,
}
