// The Year ahead page's month and date texts in Thai, the same shape as EN in
// words.ts. Years stay in the Western count. Each art's terms come from that
// art's own Thai word set, so the page reads the same as the art's reading.
// Each row leads with everyday Thai; the art's terms go in the small grey note.
import type { YMD } from '../calendar/gooddays/types'
import type { Verdict } from '../shared/flow'
import type { Aspect } from '../systems/western/western'
import type { Graha } from '../systems/vedic/vedic'
import { thaiList } from '../i18n/thai'
import { TH as BAZI_TH } from '../reading/baziWords.th'
import { PLAIN_LUCK, type PlainFacts } from '../chart/plainLuck'
import { TH as VEDIC_TH } from '../systems/vedic/words.th'
import { TH as NINESTAR_TH } from '../systems/ninestar/words.th'
import { PALACE_TH } from '../systems/ziwei/texts.th'
import { PERSONAL_MONTH_TH, PERSONAL_YEAR_TH } from '../systems/numerology/texts.th'
import { TH as THAI_TH } from '../systems/thai/words.th'
import { TH as WESTERN_TH } from '../systems/western/words.th'
import type { Samjae, Strength, ThaiPoint, YaWords } from './words'
import { areasOf } from './areas'

const MONTHS = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม']
const SHORT = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.']
const date = (d: YMD) => `${d.day} ${SHORT[d.month - 1]} ${d.year}`
const list = thaiList

/** The Vimshottari lords as Thai astrologers name them. */
const GRAHA: Record<string, string> = {
  Sun: 'ดาวอาทิตย์', Moon: 'ดาวจันทร์', Mars: 'ดาวอังคาร', Mercury: 'ดาวพุธ', Jupiter: 'ดาวพฤหัสบดี',
  Venus: 'ดาวศุกร์', Saturn: 'ดาวเสาร์', Rahu: 'ราหู', Ketu: 'เกตุ',
}
const graha = (g: string) => GRAHA[g] ?? g
const planet = (g: string) => VEDIC_TH.planetPlain[g as Graha]
/** What a Vedic planet brings, by how strong it is in the chart. */
const brings = (g: string, s: Strength) => (s === 'strong' ? `จะได้${planet(g).strong}` : s === 'weak' ? `ระวัง${planet(g).weak}` : `เรื่องเด่นคือ${planet(g).period}`)
const VERDICT: Record<Verdict, string> = { favourable: 'ปีที่ดี', mixed: 'ปีกลาง ๆ มีทั้งดีและไม่ดี', challenging: 'ปีที่ต้องระวัง' }

const SAMJAE_TITLE: Record<Samjae, string> = {
  들삼재: 'เข้าปีแรกในสามปีที่ต้องระวัง',
  눌삼재: 'เข้าปีที่สองในสามปีที่ต้องระวัง',
  날삼재: 'เข้าปีสุดท้ายในสามปีที่ต้องระวัง',
}
const SAMJAE_WAY: Record<Samjae, string> = { 들삼재: 'ขาเข้า', 눌삼재: 'ขาอยู่', 날삼재: 'ขาออก' }

/** A planet or point in the Western chart, with the career point spelt out. */
const westernPoint = (b: string) => (b === 'Midheaven' ? 'จุดกลางฟ้า (จุดการงาน)' : WESTERN_TH.point[b as keyof typeof WESTERN_TH.point])
const westernHit = (a: Aspect) => {
  const verb = a.name === 'Conjunction' || a.name === 'Opposition' ? WESTERN_TH.aspectName[a.name] : `ทำมุม${WESTERN_TH.aspectName[a.name]}กับ`
  return `${westernPoint(a.a)}จร${verb}${westernPoint(a.b)}ของคุณ`
}
const thaiPoint = (x: ThaiPoint) => (x === 'ascendant' ? 'ลัคนา' : THAI_TH.body(x))
const days = (t: { from: YMD; to: YMD }) => (t.from.month === t.to.month ? `${t.from.day} ถึง ${date(t.to)}` : `${date(t.from)} ถึง ${date(t.to)}`)

/** A Bazi month in plain words: what each half brings, whether it helps, and where to take care. */
function baziMonth(f: PlainFacts): string {
  const theme = BAZI_TH.rolePlain
  const tone = (t: PlainFacts['stemTone']) => (t === 'good' ? ' ช่วงนี้ไปได้ดี' : t === 'bad' ? ' ช่วงนี้ต้องออกแรงมากกว่าปกติ' : '')
  const a = theme[f.stemGod].theme
  const b = theme[f.branchGod].theme
  const both = f.stemTone && f.stemTone === f.branchTone
  const head =
    a === b
      ? `ทั้งเดือนเด่นเรื่อง${a}${tone(f.stemTone ?? f.branchTone)}`
      : both
        ? `ต้นเดือนเด่นเรื่อง${a} ปลายเดือนเด่นเรื่อง${b} ${f.stemTone === 'good' ? 'ทั้งสองช่วงไปได้ดี' : 'ทั้งสองช่วงต้องออกแรงมากกว่าปกติ'}`
        : `ต้นเดือนเด่นเรื่อง${a}${tone(f.stemTone)} ปลายเดือนเด่นเรื่อง${b}${tone(f.branchTone)}`
  const { care, help } = areasOf(f)
  const area = PLAIN_LUCK.th.area
  return [head, care.length ? `ระวัง${list(care.map((k) => `เรื่อง${area[k]}`))}` : '', help.length ? `มีคนช่วยใน${list(help.map((k) => `เรื่อง${area[k]}`))}` : ''].filter(Boolean).join(' ')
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

  bazi: {
    monthTitle: (f) => {
      const s = PLAIN_LUCK.th.godShort
      return f.stemGod === f.branchGod || s[f.stemGod] === s[f.branchGod] ? `เด่นเรื่อง${s[f.stemGod]}ทั้งเดือน` : `เรื่อง${s[f.stemGod]}มาก่อน แล้วตามด้วยเรื่อง${s[f.branchGod]}`
    },
    monthText: baziMonth,
    monthTerm: (gz) => `เสาเดือน ${gz} (月柱) เดือนจีนเริ่มราววันที่ 6`,
    yearTitle: (v) => `เปลี่ยนปีจีน: โดยรวมเป็น${VERDICT[v]}สำหรับคุณ`,
    yearTerm: (gz) => `ปี ${gz} (流年) นับจาก 立春 วันเริ่มฤดูใบไม้ผลิตามปฏิทินสุริยคติจีน`,
    luckTitle: 'ช่วงสิบปีใหม่ของชีวิตเริ่มขึ้น',
    luckTerm: (stem, branch) => `วัยจรสิบปี ${stem}${branch} (大運)`,
  },
  vedic: {
    monthTitle: (maha, antar) => (maha === antar ? `ช่วง${planet(maha).short}` : `ช่วง${planet(maha).short} มีเรื่อง${planet(antar).short}แทรกเข้ามา`),
    monthText: (o) => `ไปจนถึง ${date(o.until)} ${brings(o.antar, o.as)} ${planet(o.antar).tip}`,
    monthTerm: (maha, antar) => `มหาทศา${graha(maha)} ${maha === antar ? `อันตรทศาแรก (${graha(antar)})` : `อันตรทศา${graha(antar)}`} (วิมโศตรี)`,
    mahaTitle: (lord) => `ชีวิตเข้าช่วงใหม่: ${planet(lord).short}`,
    mahaText: (lord, years) => `อีก ${years} ปีข้างหน้า เรื่องเด่นคือ${planet(lord).period} ${planet(lord).tip}`,
    mahaTerm: (lord) => `มหาทศา${graha(lord)} (วิมโศตรี)`,
    antarTitle: (lord) => `ช่วงย่อยใหม่: ${planet(lord).short}`,
    antarText: (lord, months, s) => `ราว ${months} เดือนข้างหน้า ${brings(lord, s)}`,
    antarTerm: (maha, antar) => `อันตรทศา${graha(maha)}–${graha(antar)}`,
  },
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
  ninestar: {
    monthTitle: (p) => NINESTAR_TH.periodPlain[p].short,
    monthText: (p) => NINESTAR_TH.periodPlain[p].text,
    monthTerm: (p) => `ดาวของคุณอยู่ช่อง${NINESTAR_TH.palace[p]}ในผังของเดือน`,
    yearTitle: (p) => `ทั้งปีเป็น${NINESTAR_TH.periodPlain[p].short}`,
    yearText: (p) => NINESTAR_TH.periodPlain[p].text,
    yearTerm: (p) => `ปีใหม่ของเก้าดาวเริ่มที่ 立春 ดาวของคุณย้ายไปช่อง${NINESTAR_TH.palace[p]}`,
  },
  ziwei: {
    monthTitle: (name) => `เดือนนี้${PALACE_TH[name].period}`,
    monthText: (good, caution) => `${good ? `มีวันดี ${good} วัน` : 'ไม่มีวันดี'} ${caution ? `และมีวันที่ต้องระวัง ${caution} วัน` : 'และไม่มีวันที่ต้องระวัง'}`,
    monthTerm: (name) => `ตำหนักประจำเดือน (流月) ${name} ตำหนัก${PALACE_TH[name].en} นับตามเดือนจันทรคติ`,
    yearTitle: (name) => `ตรุษจีน: ปีนี้${PALACE_TH[name].period}`,
    yearText: (name) => `ด้านนี้ของชีวิตคือ${PALACE_TH[name].theme}`,
    yearTerm: (name) => `ตำหนักประจำปี (流年) ${name} ตำหนัก${PALACE_TH[name].en}`,
  },
  numerology: {
    monthTitle: (n) => `เดือนนี้เหมาะจะ${PERSONAL_MONTH_TH[n]}`,
    monthTerm: (shown) => `เลขเดือนส่วนตัว ${shown}`,
    yearTitle: (n) => `ตั้งแต่วันนี้: ${PERSONAL_YEAR_TH[n].theme}`,
    yearText: (n) => PERSONAL_YEAR_TH[n].text,
    yearTerm: (shown) => `เลขปีส่วนตัว ${shown}`,
  },
  saju: {
    title: (kind) => SAMJAE_TITLE[kind],
    text: 'ความเชื่อพื้นบ้านเกาหลีถือว่าทุกสิบสองปี ทุกคนมีสามปีที่ต้องระวัง ปีแบบนี้ให้เริ่มเรื่องใหญ่แต่พอดีและเตรียมตัวให้พร้อม ระวังดีลเสี่ยง สัญญา และการเดินทางเป็นพิเศษ',
    term: (stem, branch, kind) => `ปี 삼재 (三災) ${kind} ${SAMJAE_WAY[kind]} คือปี ${stem}${branch} นับจาก 입춘`,
  },
  thai: {
    title: (houses) => `เรื่อง${list(houses.slice(0, 3).map((h) => THAI_TH.houseLower(h)))}มีความเคลื่อนไหว`,
    trigger: (t) => `${days(t)} มีความเคลื่อนไหวเรื่อง${list(t.houses.map((h) => THAI_TH.houseLower(h)))}`,
    term: (t) => {
      const hits = [
        { verb: 'กุม', pts: t.joins.map(thaiPoint) },
        { verb: 'เล็ง', pts: t.faces.map(thaiPoint) },
      ]
        .filter((g) => g.pts.length)
        .map((g) => `${g.verb}${list(g.pts)}ของคุณ`)
      return `${THAI_TH.body(t.body)}ใน${THAI_TH.sign(t.sign)} ${hits.join(' และ')}`
    },
    join: (xs) => [...new Set(xs)].join(' '),
    joinTerms: (xs) => `ดาวจร: ${xs.join(' ')}`,
  },
}
