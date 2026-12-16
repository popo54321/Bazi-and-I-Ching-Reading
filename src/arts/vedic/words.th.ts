// Thai words for the Hindu astrology (Jyotish) reading. Same shape as EN in
// words.ts. Signs, houses, planets and lunar mansions use the words Thai
// astrology already has (ราศีเมษ, ภพที่ 10, ดาวพฤหัสบดี, ฤกษ์ปุษยะ), the same
// as src/arts/thai/words.th.ts. Sanskrit terms are written in Thai script
// (ลัคนา, ทศา, โยค, โทษ, ดิถี); the Devanagari stays in the section headings.
// Plain mode is everyday Thai and never names Rahu or Ketu. Years stay in the
// Western count.
import { NAKSHATRA_TH, SIGN_TH } from 'suriyayatra'
import { thaiList } from '../../i18n/thai.ts'
import { SIGN_LORD, fmtDm, fmtTime, type Dignity, type Graha } from './vedic.ts'
import {
  BODY_DETAIL_TH,
  CAREER_BRIEF_TH,
  CAREER_TH,
  DIGNITY_SHORT_TH,
  DIGNITY_TH,
  GANA_TH,
  GRAHA_TEXT_TH,
  HOUSE_TEXT_TH,
  KAAL_SARP_TH,
  KARANA_GLOSS_TH,
  KARANA_NAME_TH,
  NAK_TEXT_TH,
  PARTNER_STYLE_TH,
  PLACEMENT_TONE_TH,
  SADE_SATI_TEXT_TH,
  SIGN_TEXT_TH,
  SPECIAL_TH,
  TITHI_GROUP_TEXT_TH,
  TITHI_GROUP_TH,
  VARA_TEXT_TH,
  VARA_TH,
  WEEKDAY_TH,
  YOGA_GLOSS_TH,
  YOGA_NAME_TH,
  tithiNameTh,
} from './texts.th.ts'
import {
  AREA_PLAIN_TH,
  AREA_SHORT_TH,
  BODY_PLAIN_TH,
  CAREER_FIELDS_TH,
  DOSHA_PLAIN_TH,
  KARANA_PLAIN_TH,
  MAHAPURUSHA_PLAIN_TH,
  NAK_PLAIN_TH,
  PLANET_PLAIN_TH,
  SIGN_PLAIN_TH,
  TITHI_PLAIN_TH,
} from './plainTexts.th.ts'
import type { FromPoint, Strength, VedicWords } from './words.types.ts'

const list = thaiList
const MONTH_SHORT = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.']
const MONTH_FULL = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม']
const parts = (ms: number, timeZone: string) =>
  Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone, year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(new Date(ms)).map((x) => [x.type, x.value]))
/** "1 ส.ค. 1944": Thai month, Western year. */
const date = (ms: number, tz: string) => {
  const p = parts(ms, tz)
  return `${Number(p.day)} ${MONTH_SHORT[Number(p.month) - 1]} ${p.year}`
}
const monthYear = (ms: number, tz: string) => {
  const p = parts(ms, tz)
  return `${MONTH_FULL[Number(p.month) - 1]} ${p.year}`
}

const GRAHA_TH: Record<Graha, string> = { Sun: 'อาทิตย์', Moon: 'จันทร์', Mars: 'อังคาร', Mercury: 'พุธ', Jupiter: 'พฤหัสบดี', Venus: 'ศุกร์', Saturn: 'เสาร์', Rahu: 'ราหู', Ketu: 'เกตุ' }
const GRAHA_SA_TH: Record<Graha, string> = { Sun: 'สูรยะ', Moon: 'จันทระ', Mars: 'มังคละ', Mercury: 'พุธ', Jupiter: 'คุรุ', Venus: 'ศุกระ', Saturn: 'ศนิ', Rahu: 'ราหู', Ketu: 'เกตุ' }
const graha = (p: Graha) => `ดาว${GRAHA_TH[p]}`
const grahas = (ps: Graha[]) => list(ps.map(graha))
const sign = (s: number) => `ราศี${SIGN_TH[s]}`
const nak = (n: number) => `ฤกษ์${NAKSHATRA_TH[n]}`
const norm = (x: number) => ((x % 360) + 360) % 360
const pos = (lon: number) => `${fmtDm(norm(lon) % 30)} ${sign(Math.floor(norm(lon) / 30))}`
const houseName = (h: number) => `ภพที่ ${h} (${HOUSE_TEXT_TH[h - 1].sa})`
const dig = (d: Dignity) => DIGNITY_TH[d]
const nums = (hs: number[]) => list(hs.map(String))
const verdict = (s: Strength, good: string, bad: string, mid: string) => (s === 'strong' ? good : s === 'weak' ? bad : mid)
const STRENGTH: Record<Strength, string> = { strong: 'มีกำลัง', weak: 'อ่อนกำลัง', mixed: 'กำลังปานกลาง' }
const fromWord: Record<FromPoint, string> = { lagna: 'ลัคนา', moon: 'ดาวจันทร์', venus: 'ดาวศุกร์' }
const kendraFrom = (f: 'lagna' | 'moon') => (f === 'lagna' ? 'ภพเกณฑ์นับจากลัคนา' : 'ภพเกณฑ์นับจากดาวจันทร์')
const firstChunks = (x: string, n: number) => x.split(' ').slice(0, n).join(' ')

export const TH: VedicWords = {
  list,
  cap: (x) => x,
  date,
  monthYear,
  graha,
  signName: sign,
  rashi: sign,
  signEn: sign,
  nak,
  pos,
  houseName,
  nakBrief: (n) => firstChunks(NAK_TEXT_TH[n].text, 2),
  themeBrief: (h) => firstChunks(HOUSE_TEXT_TH[h - 1].themes, 1),
  weekday: (d) => WEEKDAY_TH[d],
  vara: (d) => VARA_TH[d],
  tithiName: tithiNameTh,
  yogaName: (y) => YOGA_NAME_TH[y],
  karanaName: (k) => KARANA_NAME_TH[k] ?? k,
  flag: { retro: 'เป็นพักร์ (วักรี เดินถอยหลัง)', combust: 'เป็นอัสตังคต (อยู่ใกล้ดวงอาทิตย์จนแสงถูกกลบ)', vargottama: 'เป็นวรโคตมะ (อยู่ราศีเดียวกันในนวางศ์ จึงมีกำลังขึ้น)' },

  signText: SIGN_TEXT_TH,
  nakText: NAK_TEXT_TH,
  gana: GANA_TH,
  grahaText: GRAHA_TEXT_TH,
  houseText: HOUSE_TEXT_TH,
  placementTone: PLACEMENT_TONE_TH,
  partnerStyle: PARTNER_STYLE_TH,
  dignity: DIGNITY_TH,
  tithiGroup: TITHI_GROUP_TH,
  tithiGroupText: TITHI_GROUP_TEXT_TH,
  varaText: VARA_TEXT_TH,
  yogaGloss: YOGA_GLOSS_TH,
  karanaGloss: KARANA_GLOSS_TH,
  sadeSatiText: SADE_SATI_TEXT_TH,
  special: SPECIAL_TH,
  career: CAREER_TH,
  careerBrief: (p) => CAREER_BRIEF_TH[p],
  bodyDetail: BODY_DETAIL_TH,

  signPlain: SIGN_PLAIN_TH,
  nakPlain: NAK_PLAIN_TH,
  planetPlain: PLANET_PLAIN_TH,
  areaPlain: AREA_PLAIN_TH,
  areaShort: AREA_SHORT_TH,
  bodyPlain: BODY_PLAIN_TH,
  mahapurushaPlain: MAHAPURUSHA_PLAIN_TH,
  doshaPlain: DOSHA_PLAIN_TH,
  careerFields: CAREER_FIELDS_TH,
  tithiPlain: TITHI_PLAIN_TH,
  karanaPlain: KARANA_PLAIN_TH,
  colourChoice: (p) => GRAHA_TEXT_TH[p].colour.replace(' และ', ' หรือ'),
  heartJoin: (s) => SIGN_PLAIN_TH[s].heartShort.replace(' ', ' และ'),

  lordSentence: (o) => `เจ้าเรือนคือ${graha(o.lord)} ซึ่ง${PLACEMENT_TONE_TH[o.house - 1]} ${graha(o.lord)}${dig(o.dignity)}${o.flags.length ? ` และ${list(o.flags)}` : ''}`,
  periodMeaning: (o) => {
    const rule =
      o.p === 'Rahu' || o.p === 'Ketu'
        ? `${graha(o.p)}ไม่มีราศีเป็นของตัวเอง จึงทำงานแทนเจ้าราศีที่ตัวเองอยู่ (${graha(SIGN_LORD[o.sign])})`
        : `${graha(o.p)}เป็นเจ้าเรือน${list(o.ruled.map((h) => `ภพที่ ${h} (${firstChunks(HOUSE_TEXT_TH[h - 1].themes, 1)})`))} ในดวงคุณ`
    return o.known ? `${rule} และอยู่ในภพที่ ${o.house} (${HOUSE_TEXT_TH[o.house - 1].themes}) เรื่องเหล่านี้จึงเด่นขึ้นมา` : rule
  },
  phaseLine: (p, tz) => {
    if (p.kind === 'sade-sati') return `สาเฑสาตี ${date(p.start, tz)} ถึง ${date(p.end, tz)} (${p.parts.map((x) => `${x.house === 12 ? 'ช่วงขาขึ้น' : x.house === 1 ? 'ช่วงหนักที่สุด' : 'ช่วงขาลง'}ตั้งแต่ ${date(x.start, tz)}`).join(', ')})`
    return `${p.kind === 'ashtama' ? 'อัษฏมศนิ (ดาวเสาร์อยู่ภพที่ 8 จากดาวจันทร์)' : 'กัณฏกศนิ (ดาวเสาร์อยู่ภพที่ 4 จากดาวจันทร์)'} ${date(p.start, tz)} ถึง ${date(p.end, tz)}`
  },

  overview: {
    title: 'ดวงของคุณโดยสรุป',
    native: 'जन्म कुण्डली',
    p1: (ay) =>
      `โหราศาสตร์ฮินดู (ชโยติษ แปลว่า ศาสตร์แห่งแสง) วัดตำแหน่งดาวเทียบกับดาวฤกษ์ที่อยู่กับที่ เรียกว่าจักรราศีแบบนิรายนะ ระยะห่างระหว่างจักรราศีนี้กับจักรราศีแบบตะวันตกเรียกว่าอยนางศ์ ตอนคุณเกิดมีค่า ${ay} ตามค่าลาหิรี (จิตรปักษ์) ที่ปฏิทินของรัฐบาลอินเดียและโหรอินเดียส่วนใหญ่ใช้ ดาวส่วนใหญ่จึงถอยไปหนึ่งราศีเมื่อเทียบกับดวงแบบตะวันตก`,
    lagna: (o) =>
      `ลัคนาของคุณ (ราศีที่ขึ้นทางขอบฟ้าตะวันออก คือภพที่ 1) อยู่${sign(o.lagna)} ${fmtDm(o.deg)} ใน${nak(o.lagnaNak)} ดาวจันทร์อยู่${sign(o.moonSign)} ใน${nak(o.moonNak)} และดาวอาทิตย์อยู่${sign(o.sunSign)}`,
    noLagna: (o) =>
      `ไม่มี${o.timeKnown ? 'ละติจูดของที่เกิด' : 'เวลาเกิด'} จึงหาลัคนาไม่ได้ คำทำนายนี้ใช้ราศีของดาวจันทร์เป็นภพที่ 1 แทน (จันทรลัคนา) ซึ่งเป็นวิธีเก่าแก่ที่โหรยอมรับ ดาวจันทร์ของคุณอยู่${sign(o.moonSign)} ใน${nak(o.moonNak)} และดาวอาทิตย์อยู่${sign(o.sunSign)}`,
    moonFirst: (now) =>
      `โหรอินเดียดูดาวจันทร์ก่อนอย่างอื่น ราศีของดาวจันทร์ (ราศีเกิด) กับฤกษ์ของดาวจันทร์บอกเรื่องจิตใจ และเป็นตัวตั้งนาฬิกาช่วงชีวิตที่เรียกว่าทศา${now ? ` ตอนนี้คุณอยู่ในมหาทศา (ช่วงใหญ่) ของ${graha(now.maha)} และอันตรทศา (ช่วงย่อย) ของ${graha(now.antar)}` : ''}`,
  },
  lagna: {
    title: (known) => (known ? 'ลัคนาและเจ้าเรือนลัคนา' : 'จันทรลัคนา: ใช้ดาวจันทร์เป็นภพที่ 1'),
    native: 'लग्न',
    sign: (o) => `${sign(o.sign)}เป็นราศีธาตุ${SIGN_TEXT_TH[o.sign].element} ประเภท${SIGN_TEXT_TH[o.sign].quality} มี${graha(o.lord)}เป็นเจ้าราศี เมื่อเป็น${o.known ? 'ลัคนา' : 'จันทรลัคนา'}ของคุณ จึงทำให้คุณ${SIGN_TEXT_TH[o.sign].lagna}`,
    star: (o) => `องศาลัคนาตกใน${nak(o.nak)} (บาทที่ ${o.pada}) มี${graha(o.lord)}เป็นเจ้าฤกษ์ ซึ่งเติมลักษณะของตัวเองเข้ามา คือ${firstChunks(NAK_TEXT_TH[o.nak].text, 2)}`,
    lord: (o) =>
      `เจ้าเรือนลัคนา (ลัคเนศ) ของคุณคือ${graha(o.lord)} ดาวที่กุมทิศทางชีวิต ดาวดวงนี้${PLACEMENT_TONE_TH[o.house - 1]} และ${dig(o.dignity)}${o.flags.length ? ` ${list(o.flags)}` : ''} ${o.strength === 'strong' ? 'เจ้าเรือนลัคนาที่มีกำลังถือเป็นจุดดีที่สุดจุดหนึ่งในดวง สุขภาพดี มั่นใจ และฟื้นตัวเก่ง' : o.strength === 'weak' ? 'เจ้าเรือนลัคนาที่อ่อนกำลังบอกให้ตั้งใจดูแลสุขภาพและความเชื่อมั่นในตัวเอง กิจวัตรที่สม่ำเสมอและวิธีแก้ด้านล่างช่วยได้' : 'กำลังอยู่ระดับกลาง ความพยายามสม่ำเสมอจะให้ผล'}`,
    inFirst: (ps) => `${grahas(ps)}อยู่ในภพที่ 1 ของคุณ จึงแต่งเติมรูปลักษณ์และท่าทีด้วย${list(ps.map((p) => firstChunks(GRAHA_TEXT_TH[p].karaka, 1)))}`,
    emptyFirst: 'ไม่มีดาวอยู่ในภพที่ 1 เจ้าเรือนลัคนากับตัวราศีจึงมีเสียงดังที่สุด',
    aspected: (ps, jupiter) => `${grahas(ps)}ส่งทฤษฏิ (สายตา) มาที่ภพที่ 1 ของคุณ${jupiter ? ' ทฤษฏิของดาวพฤหัสบดีตำราถือว่าเป็นเครื่องคุ้มครอง' : ''}`,
  },
  moon: {
    title: 'ราศีและฤกษ์ของดาวจันทร์',
    native: 'चन्द्र राशि · नक्षत्र',
    sign: (o) => `ราศีของดาวจันทร์ (ราศีเกิด) ของคุณคือ${sign(o.sign)} ${SIGN_TEXT_TH[o.sign].moon} ดาวจันทร์${dig(o.dignity)}${o.house !== null ? ` อยู่ใน${houseName(o.house)}` : ''}`,
    star: (o) => {
      const nt = NAK_TEXT_TH[o.nak]
      return `ฤกษ์เกิด (ชันมนักษัตร) ของคุณคือ${nak(o.nak)} บาทที่ ${o.pada} มี${graha(o.lord)}เป็นเจ้าฤกษ์ เทพประจำฤกษ์คือ${nt.deity} สัญลักษณ์คือ${nt.symbol} คนที่เกิดในฤกษ์นี้${nt.text}`
    },
    gana: (o) => `${nak(o.nak)}อยู่ใน${GANA_TH[NAK_TEXT_TH[o.nak].gana]} คณะเป็นข้อหนึ่งที่ใช้ตอนดูดวงคู่แต่งงาน ราศีนวางศ์ (ส่วนที่เก้า) ของดาวจันทร์คือ${sign(o.d9)} ซึ่งบอกละเอียดขึ้นว่าความรู้สึกแสดงออกอย่างไรกับคนใกล้ชิด`,
    paksha: (o) =>
      `คุณเกิด${o.shukla ? 'ข้างขึ้น (ศุกลปักษ์) ดวงจันทร์กำลังโต' : 'ข้างแรม (กฤษณปักษ์) ดวงจันทร์กำลังหด'} และห่างจากดวงอาทิตย์ ${Math.round(o.distance)}° ${o.strong ? 'ดวงจันทร์ที่ห่างดวงอาทิตย์ขนาดนี้นับว่ามีกำลัง (ปักษพละ) ใจจึงฟื้นตัวเก่ง' : 'ดวงจันทร์ที่ใกล้ดวงอาทิตย์ขนาดนี้นับว่ากำลังน้อยกว่า (ปักษพละ) การพักผ่อน กิจวัตร และคนรอบตัวที่ใจดีจึงสำคัญกับความสงบในใจมากขึ้น'}`,
  },
  sun: {
    title: 'ดาวอาทิตย์: วิญญาณและเป้าหมาย',
    native: 'सूर्य',
    sign: (o) => `ดาวอาทิตย์ของคุณอยู่${sign(o.sign)} ${dig(o.dignity)}${o.house !== null ? ` อยู่ใน${houseName(o.house)}` : ''} ในชโยติษ ดาวอาทิตย์เป็นอาตมการกะ คือตัวแทนวิญญาณ ${SIGN_TEXT_TH[o.sign].sun}`,
    star: (o) =>
      `ดาวอาทิตย์อยู่ใน${nak(o.nak)} บาทที่ ${o.pada}${o.house !== null ? ` การอยู่ภพที่ ${o.house} ทำให้เป้าหมายชีวิตไปลงที่${HOUSE_TEXT_TH[o.house - 1].themes}` : ''} ${o.western !== null ? `ในดวงแบบตะวันตก ดาวอาทิตย์ของคุณจะอยู่${sign(o.western)} ความต่างนี้มาจากอยนางศ์` : `ในดวงแบบตะวันตก ดาวอาทิตย์ของคุณก็อยู่${sign(o.sign)}เหมือนกัน โดยอยู่ช่วงท้ายราศี`}`,
  },
  planets: {
    title: 'ดาวเคราะห์ทั้งเก้า',
    native: 'नवग्रह',
    intro: 'ดาวแต่ละดวงดูจากกำลังในราศี ภพที่อยู่ และดูว่าเป็นอัสตังคตหรือพักร์หรือไม่ ดาวราหูกับดาวเกตุเป็นจุดตัดของวงโคจรดวงจันทร์และเดินถอยหลังเสมอ แอปนี้ใช้ตำแหน่งเฉลี่ยของราหูเกตุแบบที่โปรแกรมอินเดียส่วนใหญ่ใช้ และใช้ความเห็นที่แพร่หลายว่าราหูเป็นอุจในราศีพฤษภ เกตุเป็นอุจในราศีพิจิก (ตำราแต่ละสายเห็นต่างกันเรื่องนี้)',
    bullet: (o) => {
      const { p } = o
      const t = GRAHA_TEXT_TH[p]
      const sa = GRAHA_SA_TH[p] !== GRAHA_TH[p] ? ` (${GRAHA_SA_TH[p]})` : ''
      return `${graha(p)}${sa} ${pos(o.lon)} ${nak(o.nak)} บาทที่ ${o.pada}${o.house !== null ? ` ภพที่ ${o.house}` : ''}: ${dig(o.dignity)}${o.flags.length ? ` ${list(o.flags)}` : ''} ${graha(p)}เป็นตัวแทนของ${t.karaka} ${o.strength === 'strong' ? `อยู่ในที่ดี จึงให้${t.strong}` : o.strength === 'weak' ? `เมื่อถูกกดดัน อาจออกมาเป็น${t.weak}` : `ปนกันทั้ง${firstChunks(t.strong, 1)} และ${firstChunks(t.weak, 1)}อยู่บ้าง`}`
    },
  },
  houses: {
    title: 'ภพทั้งสิบสอง',
    native: 'भाव',
    intro: (known) =>
      `นับภพทีละราศีเต็มๆ จาก${known ? 'ลัคนา' : 'จันทรลัคนา'}ของคุณ ตามแบบปาราศรดั้งเดิม แต่ละภพอ่านจากเจ้าเรือน (ดาวที่เป็นเจ้าราศีของภพนั้น) และดาวที่อยู่ในภพ ภพเกณฑ์ (1 4 7 และ 10) เป็นเสาหลัก ภพตรีโกณ (1 5 และ 9) นำโชค ส่วนภพทุสถาน (6 8 และ 12) นำการต่อสู้ที่ทำให้แข็งแรงขึ้น`,
    bullet: (o) =>
      `${houseName(o.house)} ${sign(o.sign)} ว่าด้วย${HOUSE_TEXT_TH[o.house - 1].themes} ${o.lordSentence}${o.occ.length ? ` ดาวในภพนี้: ${list(o.occ.map((x) => `${graha(x.p)}${x.mark === 'debilitated' ? ' (นิจ)' : x.mark === 'strong' ? ' (มีกำลัง)' : ''}`))}` : ''}`,
  },
  work: {
    title: 'การงานและการเงิน',
    native: 'कर्म · धन',
    tenth: (o) => `ภพที่ 10 (กัมมภพ) บอกเรื่องงาน ภพที่ 10 ของคุณคือ${sign(o.sign)} ${o.lordSentence}${o.occ.length ? ` ${grahas(o.occ)}ในภพที่ 10 หล่อหลอมบทบาทของคุณในสังคมโดยตรง` : ''}`,
    d10: (o) => `ทศางศ์ (D10) ดวงย่อยสำหรับอาชีพ มีลัคนาอยู่${sign(o.sign)} มี${graha(SIGN_LORD[o.sign])}เป็นเจ้าราศี เมื่อดูรวมกันชี้ไปทาง${o.careers.map((p) => `${CAREER_BRIEF_TH[p]} (${graha(p)})`).join(' ')}`,
    noD10: (lord) => `ไม่มีเวลาเกิด ดวงอาชีพทศางศ์ (D10) จึงเชื่อถือไม่ได้ ดูจากดาวจันทร์แล้ว งานอย่าง${CAREER_TH[lord]}เหมาะกับคุณ`,
    money: (o) => `เรื่องเงินดูจากภพที่ 2 (เงินเก็บ กดุมภภพ) และภพที่ 11 (รายได้ ลาภภพ) ซึ่งมี${grahas(o.lords)}เป็นเจ้าเรือน ${o.rows.map((r, i) => `เจ้าเรือนที่ ${i === 0 ? 2 : 11} คือ${graha(r.p)} อยู่ภพที่ ${r.house} ${dig(r.dignity)}`).join(' ')}`,
    dhana: (n) => `คุณมีธนโยค (โยคแห่งทรัพย์) ${n} โยค ดูรายละเอียดได้ที่หัวข้อโยคด้านล่าง ${n > 1 ? 'โยคเหล่านี้' : 'โยคนี้'}ให้ผลมากที่สุดในทศาของดาวที่สร้างโยค`,
    noDhana: 'ไม่มีธนโยคแบบตำรา รายได้จึงมักมาจากงานที่ทำสม่ำเสมอมากกว่าลาภลอย ทศาของเจ้าเรือนที่ 11 คือช่วงที่ควรสร้างฐานะ',
  },
  love: {
    title: 'ความรักและการแต่งงาน',
    native: 'कलत्र · विवाह',
    seventh: (o) => `ภพที่ 7 (ปัตนิภพ) บอกเรื่องคู่และการแต่งงาน ภพที่ 7 ของคุณคือ${sign(o.sign)} คุณจึงถูกใจคนที่${PARTNER_STYLE_TH[o.sign]} ${o.lordSentence}${o.occ.length ? ` ${grahas(o.occ)}ในภพที่ 7 แต่งเติมทั้งตัวคู่และวิธีที่คุณมีความสัมพันธ์` : ''}`,
    venus: (o) =>
      `ดาวศุกร์ (ศุกระ) ดาวแห่งความรัก${dig(o.dignity)} อยู่${sign(o.sign)}${o.house !== null ? ` ในภพที่ ${o.house}` : ''}${o.combust ? ' และเป็นอัสตังคต คุณจึงอาจรู้สึกรักมากกว่าที่แสดงออก' : ''}${o.jupiter ? ` ตำราดั้งเดิมยังดูสามีจากดาวพฤหัสบดีด้วย ซึ่ง${dig(o.jupiter.dignity)} อยู่${sign(o.jupiter.sign)}` : ''}`,
    d9: (o) => `นวางศ์ (D9) ดวงของการแต่งงานและกำลังภายใน มีลัคนาอยู่${sign(o.d9)} ราศีที่ 7 ของนวางศ์คือ${sign((o.d9 + 6) % 12)} มี${graha(SIGN_LORD[(o.d9 + 6) % 12])}เป็นเจ้าราศี เป็นอีกมุมหนึ่งของคู่ครอง${o.same ? ' ทั้งสองดวงได้เจ้าเรือนที่ 7 ดวงเดียวกัน ภาพจึงชัด' : ''}`,
    kuja: (s) => `กุชโทษ (โทษของดาวอังคารที่ดูก่อนแต่งงาน): ${s === 'present' ? 'มี ดูที่หัวข้อโทษด้านล่าง' : s === 'cancelled' ? 'เกิดขึ้นแต่ถูกหักล้าง ดูที่หัวข้อโทษด้านล่าง' : 'ไม่มี'}`,
  },
  health: {
    title: 'สุขภาพ',
    native: 'आरोग्य',
    vitality: (o) => `ชโยติษดูพลังชีวิตจากลัคนา เจ้าเรือนลัคนา และดาวอาทิตย์ และดูจิตใจจากดาวจันทร์ เจ้าเรือนลัคนาของคุณ${STRENGTH[o.lagnaLord]} ดาวอาทิตย์${STRENGTH[o.sun]} และดาวจันทร์${STRENGTH[o.moon]}`,
    body: (o) => `ตามตำรา ${sign(o.sign)}ที่เป็น${o.known ? 'ลัคนา' : 'จันทรลัคนา'}โยงร่างกายของคุณกับ${BODY_DETAIL_TH[o.sign]} ให้ถือเป็นเครื่องเตือนให้ดูแลตัวเอง ไม่ใช่การวินิจฉัยโรค`,
    strain: (in6, in8) =>
      `${[in6.length ? `${grahas(in6)}ในภพที่ 6` : '', in8.length ? `${grahas(in8)}ในภพที่ 8` : ''].filter(Boolean).join(' และ')} บอกให้พักผ่อนและดูแลตัวเองสม่ำเสมอ โดยเฉพาะในทศาของ${grahas([...in6, ...in8])}`,
    noStrain: 'ไม่มีดาวอยู่ในภพที่ 6 หรือภพที่ 8 นับเป็นสัญญาณที่สงบสำหรับสุขภาพ',
    doctor: 'มีปัญหาสุขภาพเมื่อไรให้ไปพบแพทย์ โหราศาสตร์มีไว้ให้ใคร่ครวญเท่านั้น',
  },
  yogas: {
    title: 'โยค: การรวมตัวพิเศษของดาว',
    native: 'योग',
    intro: 'โยคคือการรวมตัวของดาวที่ตำราบอกผลไว้ ที่แสดงตรงนี้มีเฉพาะโยคที่ครบเงื่อนไขในดวงคุณ โยคให้ผลมากที่สุดในทศาของดาวที่สร้างโยคนั้น',
    none: 'โยคหลักที่ตรวจในแอปนี้ (คชเกสรี พุธาทิตย์ ปัญจมหาบุรุษทั้งห้า ราชโยค ธนโยค และนีจภังค์) ไม่มีโยคใดครบเงื่อนไข เรื่องนี้พบได้บ่อยและไม่ใช่สัญญาณร้าย กำลังของดาวและทศาเป็นตัวกำหนดดวง',
    noLagna: 'ราชโยค ธนโยค และมหาบุรุษโยคต้องใช้ลัคนา จึงไม่ได้ตรวจเมื่อไม่มีเวลาเกิด',
    bullet: (y) => `${y.name} (${y.gloss}): ${y.formedBy} ${y.notes.join(' ')}`,
  },
  doshas: {
    title: 'โทษ: จุดเสียในดวงและสิ่งที่หักล้าง',
    native: 'दोष',
    intro: 'โทษคือรูปแบบในดวงที่โหรตรวจ โดยเฉพาะก่อนแต่งงาน ส่วนใหญ่ถูกหักล้างหรือเบาลงด้วยปัจจัยอื่น และไม่มีข้อไหนตัดสินชีวิตได้ แอปแสดงสถานะไว้ให้อ่านอย่างใจเย็น',
    bullet: (d) => {
      const st = d.status === 'present' ? 'มี' : d.status === 'cancelled' ? 'เกิดขึ้นแต่ถูกหักล้าง' : d.status === 'partial' ? 'มีบางส่วน จึงไม่นับ' : 'ไม่มี'
      const extra =
        d.id === 'kaalsarp' && d.status === 'present'
          ? ' กาลสรรปโทษเป็นแนวคิดสมัยใหม่ ไม่มีในตำราดั้งเดิมอย่างพฤหัตปาราศรโหราศาสตร์ โหรหลายคนจึงไม่ค่อยให้น้ำหนัก'
          : d.id === 'kuja' && d.status === 'present'
            ? ' ตามธรรมเนียมจะจับคู่กับคนที่มีโทษเดียวกัน และหลายตำราว่าโทษนี้เบาลงหลังอายุ 28'
            : ''
      return `${d.name} (${d.gloss}): ${st} ${d.detail}${d.cancellations.length ? ` ถูกหักล้างเพราะ${list(d.cancellations)}` : ''}${extra}`
    },
  },
  dasha: {
    title: (maha, antar) => `ช่วงชีวิต: มหาทศา${graha(maha)} อันตรทศา${graha(antar)}`,
    native: 'विंशोत्तरी दशा',
    intro: (o) => `วิมโศตตรีทศาแบ่งชีวิต 120 ปีเป็นช่วงของดาวเก้าดวงเรียงตามลำดับตายตัว คุณเกิดใน${nak(o.nak)} มี${graha(o.lord)}เป็นเจ้าฤกษ์ และเหลือช่วงของ${graha(o.lord)}อีก ${o.years.toFixed(1)} ปี ดาวเจ้าทศาแต่ละดวงทำงานผ่านภพที่ตัวเองเป็นเจ้าเรือนและภพที่ตัวเองอยู่ในดวงคุณ`,
    maha: (o) =>
      `มหาทศา (ช่วงใหญ่): ${graha(o.lord)} ตั้งแต่ ${date(o.start, o.tz)} ถึง ${date(o.end, o.tz)} เป็น${GRAHA_TEXT_TH[o.lord].dasha} ${o.meaning}${o.strength === 'strong' ? ` ${graha(o.lord)}มีกำลังในดวงคุณ ช่วงนี้จึงเป็นช่วงที่ดีช่วงหนึ่ง` : o.strength === 'weak' ? ` ${graha(o.lord)}ถูกกดดันในดวงคุณ ผลจึงมาพร้อมความเหนื่อย วิธีแก้ด้านล่างเลือกมาเพื่อดาวดวงนี้` : ''}`,
    antar: (o) =>
      `อันตรทศา (ช่วงย่อย): ${graha(o.antar)} ตั้งแต่ ${date(o.start, o.tz)} ถึง ${date(o.end, o.tz)} ${o.maha === o.antar ? 'ช่วงย่อยแรกซ้ำกับเจ้ามหาทศา เรื่องของดาวดวงนี้จึงชัดที่สุด' : `เป็น${firstChunks(GRAHA_TEXT_TH[o.antar].dasha, 3)} ที่มีสีของ${graha(o.maha)}ปนอยู่ ${o.meaning}`}${o.angle === null || o.tense === null ? '' : o.tense ? ` ${graha(o.antar)}อยู่ภพที่ ${o.angle} จาก${graha(o.maha)} เป็นมุมที่ตึง จึงอาจมีแรงเสียดทานระหว่างเรื่องของสองดาว` : ` ${graha(o.antar)}อยู่ภพที่ ${o.angle} จาก${graha(o.maha)} เป็นมุมที่ช่วยกัน สองดาวจึงทำงานด้วยกันได้ดี`}`,
    praty: (lord, end, tz) => `ปรัตยันตรทศา (ช่วงย่อยของช่วงย่อย): ${graha(lord)} ถึง ${date(end, tz)}`,
    next: (lord, start, tz) => `มหาทศาถัดไป: ${graha(lord)} ตั้งแต่ ${date(start, tz)} เป็น${firstChunks(GRAHA_TEXT_TH[lord].dasha, 3)}`,
    bullet: (o) =>
      `${graha(o.maha)}–${graha(o.antar)} ${date(o.start, o.tz)} ถึง ${date(o.end, o.tz)}: ${firstChunks(GRAHA_TEXT_TH[o.antar].dasha, 3)}${!o.known ? '' : o.ruled.length ? ` ${graha(o.antar)}เป็นเจ้าเรือนภพที่ ${nums(o.ruled)}` : ` ${graha(o.antar)}ทำงานแทน${graha(o.signLord)} เจ้าราศีที่ตัวเองอยู่`}`,
  },
  sadesati: {
    title: (running) => (running ? 'สาเฑสาตี: กำลังเกิดขึ้นตอนนี้' : 'ดาวเสาร์และสาเฑสาตี'),
    native: 'साढ़े साती',
    intro: 'สาเฑสาตี (แปลว่า เจ็ดปีครึ่ง) คือช่วงที่ดาวเสาร์เดินผ่านราศีก่อนราศีดาวจันทร์ ราศีดาวจันทร์ และราศีถัดไป รวมราวเจ็ดปีครึ่ง มาประมาณทุกสามสิบปี เป็นช่วงที่มีแรงกดดันและทำให้คนโตขึ้น',
    now: (o) => {
      const { curr, tz } = o
      return `ตอนนี้ดาวเสาร์อยู่${sign(o.sign)} ภพที่ ${o.house} นับจากดาวจันทร์ ${curr?.kind === 'sade-sati' ? `สาเฑสาตีของคุณเริ่ม ${date(curr.start, tz)} ถึง ${date(curr.end, tz)}${o.part !== null ? ` ตอนนี้อยู่ใน${SADE_SATI_TEXT_TH[o.part]}` : ''}` : curr?.kind === 'ashtama' ? `นี่คืออัษฏมศนิ (ดาวเสาร์อยู่ภพที่ 8 จากดาวจันทร์ ถึง ${date(curr.end, tz)}) สองปีครึ่งที่ทดสอบสุขภาพและแผนการ ทำอะไรให้ระวัง` : curr?.kind === 'kantaka' ? `นี่คือกัณฏกศนิ (ดาวเสาร์อยู่ภพที่ 4 จากดาวจันทร์ ถึง ${date(curr.end, tz)}) เรื่องบ้านและความสงบในใจต้องดูแลเป็นพิเศษ` : 'ตอนนี้คุณไม่ได้อยู่ในสาเฑสาตี'}`
    },
    next: (start, tz) => `สาเฑสาตีครั้งต่อไปของคุณเริ่ม ${date(start, tz)}`,
    help: 'ดาวเสาร์ให้รางวัลกับการทำงานสุจริต ความอดทน และการรับใช้ผู้อื่น วิธีแก้ตามธรรมเนียมคือสวดบทหนุมานจาลีสาหรือมนตร์ของพระศนิในวันเสาร์ และให้ทานแก่ผู้สูงอายุและผู้ใช้แรงงาน',
  },
  panchang: {
    title: 'ปัญจางค์วันเกิด: องค์ห้าของวันที่คุณเกิด',
    native: 'जन्म पञ्चाङ्ग',
    intro: 'ปัญจางค์ (องค์ห้า) คือปฏิทินโหราศาสตร์ฮินดูของช่วงเวลานั้น องค์แต่ละองค์ของเวลาเกิดเติมคุณลักษณะให้ดวง',
    tithi: (o) => `ดิถี (วันทางจันทรคติ): ${o.shukla ? 'ศุกลปักษ์' : 'กฤษณปักษ์'} ${tithiNameTh(o.tithi)} วันที่ ${((o.tithi - 1) % 15) + 1} ของ${o.shukla ? 'ข้างขึ้น' : 'ข้างแรม'} เป็นดิถีกลุ่ม${TITHI_GROUP_TH[o.group]} ${TITHI_GROUP_TEXT_TH[o.group]}`,
    vara: (o) => `วาร (วัน นับจากพระอาทิตย์ขึ้น): ${VARA_TH[o.vara]} (${WEEKDAY_TH[o.vara]}) ${VARA_TEXT_TH[o.vara]}${o.sunrise ? ` วันนั้นพระอาทิตย์ขึ้นเวลา ${fmtTime(o.sunrise, o.tz)} น.` : ''}`,
    nak: (o) => `ฤกษ์: ${nak(o.nak)} มี${graha(o.lord)}เป็นเจ้าฤกษ์`,
    yoga: (y) => `โยค (ดวงอาทิตย์รวมดวงจันทร์): ${YOGA_NAME_TH[y]} (${YOGA_GLOSS_TH[y]})`,
    karana: (k) => `กรณ (ครึ่งดิถี): ${KARANA_NAME_TH[k] ?? k} ${KARANA_GLOSS_TH[k]}`,
  },
  remedies: {
    title: 'วิธีแก้แบบง่ายๆ',
    native: 'उपाय',
    intro: 'อุปาย (วิธีแก้) ในชโยติษมุ่งให้ใจนิ่งและปรับนิสัยให้เข้ากับด้านดีของดาว วิธีง่ายๆ ด้านล่างคือมนตร์ (บทสวดสั้นๆ มักสวด 108 จบ) วันของดาว สีของดาว และการให้ทาน เลือกมาให้เจ้าทศาตอนนี้ เจ้าเรือนลัคนา และดาวที่อ่อนกำลัง',
    gems: 'คนมักขายอัญมณีเป็นเครื่องแก้ดวง แอปนี้ไม่แนะนำให้ซื้อ ตำราดั้งเดิมให้มนตร์ การให้ทาน และการทำดีมาก่อน และว่ากันว่าใส่พลอยผิดเม็ดจะให้โทษ',
    bullet: (p) => {
      const t = GRAHA_TEXT_TH[p]
      return `${graha(p)}${GRAHA_SA_TH[p] !== GRAHA_TH[p] ? ` (${GRAHA_SA_TH[p]})` : ''}: ${t.mantra} ทำใน${t.day} ใส่หรือพกสี${t.colour} และให้ทานเป็น${t.charity}`
    },
  },
  headline: (o) =>
    `${o.known ? 'ลัคนา' : 'จันทรลัคนา'}${sign(o.lagna)} · ดาวจันทร์${sign(o.moonSign)} ${nak(o.moonNak)}${o.now ? ` · ตอนนี้อยู่ในทศา${graha(o.now.maha)}–${graha(o.now.antar)}` : ''}${o.sadeSati ? ' · อยู่ในสาเฑสาตี' : ''}`,

  plain: {
    headline: (o) => {
      const lifeNow = o.now ? ` และตอนนี้ชีวิตวนอยู่กับ${PLANET_PLAIN_TH[o.now].short}` : ''
      return o.known ? `คนอื่นมองว่าคุณ${SIGN_PLAIN_TH[o.lagna].short} ส่วนข้างในคุณ${SIGN_PLAIN_TH[o.moonSign].heartShort}${lifeNow}` : `ลึกๆ แล้วคุณ${SIGN_PLAIN_TH[o.moonSign].short}${lifeNow}`
    },
    overview: {
      title: 'ดวงของคุณโดยสรุป',
      intro: 'คำทำนายนี้มาจากโหราศาสตร์อินเดีย ซึ่งดูว่าดวงอาทิตย์ ดวงจันทร์ และดาวต่างๆ อยู่ตรงไหนบนท้องฟ้าตอนที่คุณเกิด',
      known: (o) => `สรุปสั้นๆ คนอื่นมองว่าคุณ${SIGN_PLAIN_TH[o.lagna].short} และข้างในคุณ${SIGN_PLAIN_TH[o.moonSign].heartShort.replace(' ', ' และ')}`,
      unknown: (o) => `ไม่มี${o.timeKnown ? 'สถานที่เกิด' : 'เวลาเกิด'} คำทำนายนี้จึงเริ่มจากดวงจันทร์ ซึ่งบอกเรื่องความรู้สึก ข้างในคุณ${SIGN_PLAIN_TH[o.moonSign].heartShort.replace(' ', ' และ')}`,
      chapter: (lord, end, tz) => `โหราศาสตร์อินเดียแบ่งชีวิตเป็นบทยาวๆ แต่ละบทมีเรื่องหลักของตัวเอง ตอนนี้คุณอยู่ในบทที่ว่าด้วย${PLANET_PLAIN_TH[lord].period} ไปจนถึง${monthYear(end, tz)}`,
    },
    lagna: {
      title: (known) => (known ? 'คนอื่นมองคุณอย่างไร' : 'ตัวตนข้างในของคุณ'),
      unknown: (s) => `ไม่มีเวลาเกิด จึงใช้ดวงจันทร์แทนวิธีที่คุณพบเจอโลก ${SIGN_PLAIN_TH[s].like}`,
      lord: (s, house) =>
        `${verdict(s, 'ดาวที่คุมทิศทางชีวิตของคุณอยู่ในสภาพดี เป็นสัญญาณของความอึด ความมั่นใจ และการฟื้นตัวเก่ง', 'ดาวที่คุมทิศทางชีวิตของคุณถูกกดดันอยู่บ้าง จึงควรตั้งใจดูแลพลังและความเชื่อมั่นในตัวเอง กิจวัตรสม่ำเสมอช่วยได้', 'ดาวที่คุมทิศทางชีวิตของคุณมีกำลังปานกลาง ความพยายามสม่ำเสมอจึงเป็นสิ่งที่ให้ผล')} ดาวดวงนี้พาชีวิตคุณไปทาง${AREA_PLAIN_TH[house - 1]}`,
      touch: (ps, jupiter) => `ท่าทีของคุณยังมี${list(ps.map((p) => PLANET_PLAIN_TH[p].touch))}ผสมอยู่ด้วย${jupiter ? ' และมีสัญญาณของการคุ้มครองแบบตำราด้วย เวลาล้ม ชีวิตมักมีอะไรมารับไว้' : ''}`,
      protection: 'ดวงคุณมีสัญญาณของการคุ้มครองแบบตำรา เวลาล้ม ชีวิตมักมีอะไรมารับไว้',
    },
    moon: {
      title: 'ความรู้สึกและโลกภายใน',
      heart: (o) => `${SIGN_PLAIN_TH[o.sign].heart}${o.firm ? ' ดวงจันทร์ของคุณอยู่ในที่ดีที่สุดที่หนึ่ง ความรู้สึกจึงมีฐานที่มั่นคง' : o.debilitated ? ' ดวงจันทร์ของคุณอยู่ในที่ที่ยากที่สุด ความรู้สึกอาจเก็บเข้าข้างใน การได้คุยกับคนที่ไว้ใจช่วยได้' : ''}`,
      star: (n) => `ตอนคุณเกิด ดวงจันทร์อยู่ในส่วนของท้องฟ้าที่บอกว่าคุณ${NAK_PLAIN_TH[n]}`,
      phase: (o) =>
        o.far
          ? `ตอนนั้นดวงจันทร์กำลัง${o.growing ? 'โต' : 'หด'}และสว่าง อยู่ห่างดวงอาทิตย์มาก แสดงว่าใจคุณฟื้นตัวเก่ง`
          : `ตอนนั้นดวงจันทร์กำลัง${o.growing ? 'โต' : 'หด'} แต่ยังอยู่ใกล้ดวงอาทิตย์ ความสงบในใจจึงต้องดูแล การพักผ่อน กิจวัตร และคนรอบตัวที่ใจดีช่วยได้`,
    },
    sun: {
      title: 'เป้าหมายในชีวิต',
      purpose: (o) => `${SIGN_PLAIN_TH[o.sign].purpose}${o.dignity === 'exalted' ? ' ดวงอาทิตย์ของคุณมีกำลังมากที่สุด ความมั่นใจและพลังใจจึงมาง่าย' : o.dignity === 'debilitated' ? ' ดวงอาทิตย์ของคุณอ่อนที่สุดในตำแหน่งนี้ ความมั่นใจจึงเป็นสิ่งที่ต้องค่อยๆ สร้าง และมักสร้างได้ดีเมื่อมีคนอื่นอยู่ข้างๆ' : ''}`,
      area: (h) => `คุณจะรู้สึกว่าได้ทำสิ่งที่ใช่ที่สุดผ่านเรื่อง${AREA_PLAIN_TH[h - 1]}`,
      western: (o) =>
        o.western !== o.sign
          ? `ดูดวงตามคอลัมน์ทั่วไปจะบอกว่าคุณเป็นคน${sign(o.western)} แต่โหราศาสตร์อินเดียวัดเทียบกับดวงดาวจริงบนฟ้า ดวงอาทิตย์ของคุณจึงอยู่${sign(o.sign)}`
          : `ดวงอาทิตย์ของคุณอยู่${sign(o.sign)}ทั้งในโหราศาสตร์อินเดียและในคอลัมน์ดูดวงทั่วไป`,
    },
    planets: {
      title: 'จุดแข็งและจุดที่ต้องดูแล',
      strong: (ps) => `ด้านที่คุณแข็งแรงที่สุด: ${list(ps.map((p) => PLANET_PLAIN_TH[p].word))} คุณพึ่ง${PLANET_PLAIN_TH[ps[0]].strong}ได้`,
      noStrong: 'ไม่มีด้านไหนในดวงที่เด่นเป็นพิเศษ พรสวรรค์ของคุณจึงโตจากการฝึกฝนสม่ำเสมอ มากกว่าจะมีมาให้พร้อมใช้',
      weak: (ps) => `ด้านที่ต้องดูแลมากขึ้น: ${list(ps.map((p) => PLANET_PLAIN_TH[p].word))} ระวัง${PLANET_PLAIN_TH[ps[0]].weak}`,
      noWeak: 'ไม่มีอะไรในดวงที่ถูกกดดันจริงจัง นับเป็นสัญญาณดีเงียบๆ',
      mixed: (ps) => `${list(ps.map((p) => PLANET_PLAIN_TH[p].word))}อยู่ตรงกลาง มีทั้งวันที่ดีและวันที่ยากกว่า`,
    },
    houses: {
      title: 'ด้านต่างๆ ของชีวิต',
      intro: (known) => `ดวงของคุณแบ่งชีวิตเป็นสิบสองด้าน${known ? '' : ' ในที่นี้นับจากดวงจันทร์'}`,
      best: (hs) => `ชีวิตมีแรงหนุนมากที่สุดเรื่อง${list(hs.map((h) => AREA_SHORT_TH[h - 1]))} ทุ่มพลังไปตรงนั้นก่อน`,
      noBest: 'ไม่มีด้านไหนโดดเด่นกว่าด้านอื่นมาก ชีวิตค่อนข้างสมดุล',
      hard: (hs) => `เรื่อง${list(hs.map((h) => AREA_SHORT_TH[h - 1]))}ต้องออกแรงมากกว่า แต่แรงที่ใส่ไปจะทำให้แข็งแรงจริง อย่าเพิ่งถอดใจ`,
      noHard: 'ไม่มีด้านไหนของชีวิตที่ดูเป็นเรื่องยากเป็นพิเศษ',
    },
    work: {
      title: 'การงานและการเงิน',
      fields: (fields, s) =>
        `งานที่มักเหมาะกับคุณ เช่น ${list(fields)} ${verdict(s, 'สัญญาณเรื่องงานในดวงอยู่ในที่ดี ทำงานสม่ำเสมอแล้วมักมีคนเห็นและได้รางวัล', 'สัญญาณเรื่องงานในดวงถูกกดดันอยู่บ้าง ความก้าวหน้าจึงมาจากความไม่ยอมแพ้ เลือกทางแล้วเดินให้สุด', 'สัญญาณเรื่องงานในดวงปนกัน ความก้าวหน้าจึงมาจากความพยายามที่สม่ำเสมอและใจเย็น')}`,
      dhana: (n) => `ดวงของคุณมีสัญญาณสร้างฐานะแบบตำรา ${n} อย่าง มักให้ผลในบางบทของชีวิต ไม่ได้มาทีเดียวหมด`,
      noDhana: 'ไม่มีสัญญาณรวยทางลัดแบบตำรา เงินจึงมักมาจากการทำงานสม่ำเสมอ มากกว่าลาภลอย',
      income: (s) => (s === 'weak' ? 'รายได้อาจขึ้นลงบ้าง ทำงบง่ายๆ และมีเงินสำรองไว้ช่วยได้' : s === 'strong' ? 'รายได้และคนที่ช่วยเหลือมีแรงหนุนดี รักษาเครือข่ายไว้ให้อุ่น' : 'การออมสม่ำเสมอเหมาะกับคุณมากกว่าการเสี่ยงก้อนใหญ่'),
    },
    love: {
      title: 'ความรักและคู่ชีวิต',
      partner: (sg, s) => `คุณถูกใจคนที่${PARTNER_STYLE_TH[sg]} ${verdict(s, 'เรื่องคู่ชีวิตมีแรงหนุนดีในดวงของคุณ', 'ความสัมพันธ์ใกล้ชิดต้องใช้ความอดทนและการคุยกันตรงๆ จากทั้งสองฝ่าย', 'ความสัมพันธ์จะเติบโตด้วยความใส่ใจและการคุยกันอย่างจริงใจ')}`,
      venus: (o) =>
        `${verdict(o.venus, 'ความรักและความอ่อนโยนเป็นจุดแข็งของคุณ', 'เรื่องรักต้องใส่ใจมากขึ้นหน่อย ระวังใช้เงินเกินตัวหรือมองข้ามคนที่อยู่ข้างๆ', 'ความรักของคุณมั่นคง มีขึ้นมีลงเหมือนคนทั่วไป')}${o.combust ? ' คุณอาจรู้สึกรักมากกว่าที่แสดงออก ลองพูดออกมาบ้าง' : ''}${o.jupiter ? ` ตำราดั้งเดิมยังดูคู่ของผู้หญิงจากดาวพฤหัสบดีด้วย ซึ่งในดวงคุณ${verdict(o.jupiter, 'อยู่ในที่ดี', 'ถูกกดดันอยู่บ้าง', 'มีกำลังปานกลาง')}` : ''}`,
      kuja: (s) =>
        s === 'present'
          ? 'หมอดูคู่แบบดั้งเดิมจะบอกว่าคุณมีความร้อนแรงเรื่องคู่ ตามธรรมเนียมมักจับคู่กับคนที่มีแบบเดียวกัน และหลายคนว่าจะเบาลงหลังอายุยี่สิบปลายๆ'
          : s === 'cancelled'
            ? 'ความร้อนแรงเรื่องคู่ที่หมอดูคู่ดั้งเดิมตรวจนั้นมีอยู่ แต่ถูกหักล้างไปแล้ว จึงไม่ต้องกังวล'
            : 'ความร้อนแรงเรื่องคู่ที่หมอดูคู่ดั้งเดิมตรวจนั้นไม่มีในดวงคุณ',
    },
    health: {
      title: 'สุขภาพและพลังงาน',
      energy: (o) =>
        `${o.nWeak >= 2 ? 'พลังของคุณต้องตั้งใจดูแล นอนให้พอ กินให้ตรงเวลา และขยับร่างกาย' : o.nStrong >= 2 ? 'ดวงของคุณชี้ว่าพื้นฐานร่างกายแข็งแรงและฟื้นตัวเก่ง' : 'พลังของคุณดูมั่นคงโดยรวม และนิสัยดีๆ จะรักษาไว้ได้'} ตามตำรา ดวงของคุณโยงกับ${BODY_PLAIN_TH[o.sign]} ให้ถือเป็นเครื่องเตือนให้ดูแลตัวเอง ไม่ใช่การวินิจฉัยโรค`,
      rest: (ps) => `มีสัญญาณให้พักผ่อนสม่ำเสมอ โดยเฉพาะในบทชีวิตที่ว่าด้วย${list(ps.map((p) => PLANET_PLAIN_TH[p].short))}`,
      calm: 'ไม่มีอะไรในดวงที่ชี้ว่าร่างกายต้องรับภาระพิเศษ นับเป็นสัญญาณที่สงบ',
      doctor: 'กังวลเรื่องสุขภาพเมื่อไรให้ไปพบแพทย์ คำทำนายนี้มีไว้ให้ใคร่ครวญเท่านั้น',
    },
    yogas: {
      title: 'จุดเด่นพิเศษในดวง',
      count: (n, meanings) => `ดวงของคุณมีรูปแบบพิเศษ ${n} อย่าง ${n > 1 ? 'รวมกันแล้วชี้ไปที่' : 'ชี้ไปที่'}${list(meanings)}`,
      allWeak: 'มีปัจจัยอื่นทำให้อ่อนลง จึงน่าจะออกผลแบบเบาๆ ไม่หวือหวา',
      someWeak: 'บางอย่างถูกปัจจัยอื่นทำให้อ่อนลง อย่างนั้นจะออกผลเบากว่า',
      full: 'ทุกอย่างครบถ้วน จึงเป็นทุนที่ดีจริง',
      when: (known) => `มักออกผลมากที่สุดในบทชีวิตที่ผูกกับดาวที่สร้างรูปแบบนั้น${known ? '' : ' บางรูปแบบต้องใช้เวลาเกิด จึงไม่ได้ตรวจ'}`,
      none: 'ไม่มีรูปแบบพิเศษใหญ่ๆ ที่ครบเงื่อนไขในดวงคุณ เรื่องนี้พบได้บ่อยและไม่ต้องกังวล',
      rest: (known) => `ส่วนอื่นของดวงเป็นตัวเล่าเรื่องแทน${known ? '' : ' บางรูปแบบต้องใช้เวลาเกิด จึงไม่ได้ตรวจ'}`,
      meaning: (id) => {
        if (id === 'gajakesari') return 'ชื่อเสียงดีที่คุ้มครองคุณ'
        if (id === 'budhaditya') return 'สมองที่เฉียบคม'
        if (id.startsWith('mahapurusha-')) return MAHAPURUSHA_PLAIN_TH[id.slice(12) as Graha] ?? 'พรสวรรค์ที่โดดเด่น'
        if (id.startsWith('yogakaraka-') || id.startsWith('raja-')) return 'การเลื่อนฐานะ'
        if (id.startsWith('dhana-')) return 'การสร้างฐานะ'
        if (id.startsWith('neecha-')) return 'การเปลี่ยนจุดอ่อนเป็นจุดแข็ง'
        return 'พรสวรรค์พิเศษ'
      },
    },
    doshas: {
      title: 'สัญญาณเตือน ดูอย่างใจเย็น',
      present: (ids) => {
        const tips = ids.map((id) =>
          id === 'kuja' ? 'หมอดูคู่มักจับคนที่ร้อนแรงเรื่องรักคู่กับคนที่เป็นแบบเดียวกัน' : id === 'kaalsarp' ? 'เรื่องดาวรวมกันฝั่งเดียวเป็นแนวคิดใหม่ และหมอดูหลายคนไม่ค่อยให้น้ำหนัก' : 'ดวงจันทร์โดดเดี่ยวหมายถึงบางทีความรู้สึกเหมือนไม่มีใครหนุน จึงควรอยู่กับคนดีๆ และพูดคุยระบายบ้าง',
        )
        return `จากสัญญาณเตือนสามอย่างที่หมอดูตรวจ ดวงของคุณมี${list(ids.map((id) => DOSHA_PLAIN_TH[id]))} ${tips.join(' ')}`
      },
      none: 'สัญญาณเตือนสามอย่างที่หมอดูตรวจ ไม่มีอย่างไหนทำงานในดวงคุณ',
      cancelled: (ids) => `${list(ids.map((id) => DOSHA_PLAIN_TH[id]))}มีแค่บางส่วนหรือถูกหักล้างไปแล้ว จึงไม่นับ`,
      calm: 'ไม่มีข้อไหนตัดสินชีวิตได้ เป็นแค่เรื่องที่ควรรู้ไว้',
    },
    dasha: {
      title: 'บทชีวิตตอนนี้',
      chapter: (o) =>
        `โหราศาสตร์อินเดียแบ่งชีวิตเป็นบทยาวๆ ตั้งแต่${monthYear(o.start, o.tz)} ถึง${monthYear(o.end, o.tz)} บทของคุณว่าด้วย${PLANET_PLAIN_TH[o.lord].period} ${verdict(o.strength, 'ดาวที่อยู่เบื้องหลังมีกำลังในดวงคุณ บทนี้จึงเป็นบทที่ดีบทหนึ่ง', 'ดาวที่อยู่เบื้องหลังถูกกดดันในดวงคุณ ผลจึงต้องแลกด้วยความพยายาม', 'ดาวที่อยู่เบื้องหลังมีกำลังปานกลาง ความพยายามสม่ำเสมอจะให้ผล')}`,
      opening: (lord, end, tz) => `ถึง${monthYear(end, tz)} คุณอยู่ในช่วงเปิดของบทนี้ ซึ่งเรื่องเหล่านี้ชัดที่สุด ${PLANET_PLAIN_TH[lord].tip}`,
      within: (o) => `ถึง${monthYear(o.end, o.tz)} เรื่องที่เด่นในบทนี้คือ${PLANET_PLAIN_TH[o.lord].period}${o.tense === true ? ' สองเรื่องนี้ดึงไปคนละทางอยู่บ้าง จึงอาจมีแรงเสียดทาน' : o.tense === false ? ' สองเรื่องนี้ไปด้วยกันได้ดี' : ''} ${PLANET_PLAIN_TH[o.lord].tip}`,
      next: (lord, start, tz) => `ตั้งแต่${monthYear(start, tz)} บทใหม่ที่ว่าด้วย${PLANET_PLAIN_TH[lord].period}จะเริ่มขึ้น`,
    },
    sadesati: {
      title: (running) => (running ? 'ช่วงทดสอบของดาวเสาร์: กำลังเกิดขึ้น' : 'ช่วงทดสอบของดาวเสาร์'),
      now: (o) => {
        const tip = o.part === 12 ? ' ตอนนี้อยู่ช่วงก่อตัว ให้เก็บกวาดสิ่งที่รกและเตรียมตัว' : o.part === 1 ? ' ตอนนี้อยู่ช่วงหนักที่สุด ใจเย็นกับตัวเองและดูแลสุขภาพ' : o.part === 2 ? ' ตอนนี้กำลังคลายตัว เรื่องเงินและครอบครัวถูกทดสอบ แต่ความพยายามก่อนหน้าเริ่มให้ผล' : ''
        return o.kind === 'sade-sati'
          ? `ทุกราวสามสิบปี ดาวเสาร์จะนำช่วงกดดันยาวเจ็ดปีครึ่งมาให้ ช่วงของคุณไปจนถึง${monthYear(o.end, o.tz)} และเป็นช่วงที่ทำให้โตขึ้น${tip}`
          : o.kind === 'ashtama'
            ? `ดาวเสาร์อยู่ในตำแหน่งที่ทดสอบคุณไปจนถึง${monthYear(o.end, o.tz)} ระวังเรื่องสุขภาพและแผนใหญ่`
            : o.kind === 'kantaka'
              ? `ถึง${monthYear(o.end, o.tz)} ดาวเสาร์กดดันเรื่องบ้านและความสงบในใจ ดูแลทั้งสองเรื่องเป็นพิเศษ`
              : 'ตอนนี้คุณไม่ได้อยู่ในช่วงทดสอบของดาวเสาร์'
      },
      next: (start, tz) => `ช่วงทดสอบเจ็ดปีครึ่งครั้งต่อไปของคุณเริ่ม${monthYear(start, tz)}`,
      help: 'ดาวเสาร์ให้รางวัลกับการทำงานสุจริต ความอดทน และการช่วยคนอื่น เวลารู้สึกหนัก ให้ยึดสามอย่างนี้ไว้',
    },
    panchang: {
      title: 'วันที่คุณเกิด',
      day: (o) =>
        o.beforeSunrise
          ? `คุณเกิดก่อนพระอาทิตย์ขึ้น ปฏิทินอินเดียจึงนับว่าคุณเกิด${WEEKDAY_TH[o.vara]} ซึ่งตามตำราเป็น${VARA_TEXT_TH[o.vara]}`
          : `คุณเกิด${WEEKDAY_TH[o.vara]} ซึ่งตามตำราเป็น${VARA_TEXT_TH[o.vara]}`,
      moon: (o) =>
        `ตอนนั้นดวงจันทร์กำลัง${o.growing ? 'โต' : 'หด'} เป็นวัน${TITHI_PLAIN_TH[o.group]} ${o.karana === 'Vishti' ? 'ช่วงเวลาย่อยที่คุณเกิดตามตำราไม่เหมาะกับการเริ่มเรื่องใหม่ คุณจึงอาจถนัดงานปิดท้ายมากกว่า' : `ช่วงเวลาย่อยที่คุณเกิดตามตำรา${KARANA_PLAIN_TH[o.karana] ?? 'เป็นช่วงกลางๆ'}`}`,
    },
    remedies: {
      title: 'สิ่งง่ายๆ ที่อาจช่วยได้',
      intro: (ps) => `วิธีแก้ตามธรรมเนียมนั้นง่าย คือบทสวดสั้นๆ วันประจำสัปดาห์ สีหนึ่งสี และการให้ ของคุณเลือกมาเพื่อหนุน${list(ps.map((p) => PLANET_PLAIN_TH[p].word))}`,
      example: (p) => `เช่น ทุก${GRAHA_TEXT_TH[p].day} ใส่สี${GRAHA_TEXT_TH[p].colour.replace(' และ', ' หรือ')} และให้${PLANET_PLAIN_TH[p].charity}`,
      gems: 'แอปนี้ไม่แนะนำให้ซื้ออัญมณี ความใจดี นิสัยที่สม่ำเสมอ และการให้มาก่อน',
    },
  },

  yoga: {
    link: { together: 'อยู่ราศีเดียวกัน', exchange: 'แลกเรือนกัน (ปริวรรตน์)', mutual: 'ส่งทฤษฏิถึงกัน' },
    weak: (n) => {
      switch (n.kind) {
        case 'debilitated':
          return `${graha(n.p)}เป็นนิจ`
        case 'combust':
          return `${graha(n.p)}เป็นอัสตังคต (ใกล้ดวงอาทิตย์เกินไป)`
        case 'dusthana':
          return `${graha(n.p)}อยู่ภพที่ ${n.house} ซึ่งเป็นภพทุสถาน (ภพแห่งความลำบาก)`
        case 'rules':
          return `${graha(n.p)}เป็นเจ้าเรือนภพที่ ${nums(n.houses)} ด้วย`
      }
    },
    gajakesari: {
      name: 'คชเกสรีโยค',
      gloss: 'ช้างกับสิงห์',
      formedBy: 'ดาวพฤหัสบดีอยู่ภพเกณฑ์ (1 4 7 หรือ 10) นับจากดาวจันทร์',
      from: (h) => `ดาวพฤหัสบดีอยู่ราศีที่ ${h} นับจากดาวจันทร์`,
      weak: 'ดาวพฤหัสบดีอ่อนกำลัง (เป็นนิจ อัสตังคต หรืออยู่ราศีศัตรู) ตำราจึงว่าโยคนี้ให้ผลน้อยลง',
    },
    budhaditya: {
      name: 'พุธาทิตยโยค',
      gloss: 'ดาวพุธกับดาวอาทิตย์',
      formedBy: (h) => `ดาวอาทิตย์กับดาวพุธอยู่ด้วยกันใน${h !== null ? `ภพที่ ${h}` : 'ราศีเดียวกัน'}`,
      combust: (d) => `ดาวพุธห่างดาวอาทิตย์ ${d.toFixed(0)}° อยู่ในระยะอัสตังคต โยคที่พบบ่อยนี้จึงทำงานเงียบๆ และจะเต็มที่เมื่อดาวพุธอยู่ห่างกว่านี้`,
      clear: (d) => `ดาวพุธห่างดาวอาทิตย์ ${d.toFixed(0)}° พ้นระยะอัสตังคต โยคนี้จึงให้ผลเต็ม`,
    },
    mahapurusha: {
      name: (nm) => `${nm}โยค`,
      gloss: (gift) => `หนึ่งในห้าโยคของมหาบุรุษ (ปัญจมหาบุรุษ) ให้${gift}`,
      formedBy: (p) => `${graha(p)}อยู่ราศีเกษตรหรือราศีอุจในภพเกณฑ์`,
      at: (p, d, h) => `${graha(p)}เป็น${DIGNITY_SHORT_TH[d]}ในภพที่ ${h}`,
      combust: (p) => `${graha(p)}เป็นอัสตังคต ตำราว่าทำให้โยคนี้หมองลง`,
      names: {
        Mars: ['รุจก', 'ความกล้า แรงผลักดัน และอำนาจบังคับบัญชา'],
        Mercury: ['ภัทร', 'สติปัญญา ฝีปาก และหัวการค้า'],
        Jupiter: ['หังส', 'ปัญญา ศีลธรรม และความนับถือ'],
        Venus: ['มาลัพย', 'ความสง่างาม ความสุขสบาย และรสนิยมทางศิลปะ'],
        Saturn: ['ศศ', 'อำนาจ ความอดทน และการเป็นผู้นำคนหมู่มาก'],
      },
    },
    yogakaraka: {
      name: 'โยคการกะ',
      gloss: 'ดาวดวงเดียวที่เป็นเจ้าเรือนทั้งภพเกณฑ์และภพตรีโกณ ถือเป็นดาวที่ดีที่สุดสำหรับลัคนานี้',
      formedBy: (p, hs) => `${graha(p)} เจ้าเรือนภพที่ ${nums(hs)}`,
      reduced: (ns) => `ผลลดลงเพราะ${list(ns)}`,
      good: (p, h) => `${graha(p)}อยู่ดีในภพที่ ${h} จึงให้ผลได้ โดยเฉพาะในทศาของตัวเอง`,
    },
    raja: {
      name: 'ราชโยค',
      gloss: 'การรวมตัวแบบราชา เจ้าเรือนแห่งการกระทำ (ภพเกณฑ์) มาเชื่อมกับเจ้าเรือนแห่งโชค (ภพตรีโกณ)',
      formedBy: (o) => `${graha(o.a)} (เจ้าเรือนภพที่ ${nums(o.ar)}) กับ${graha(o.b)} (เจ้าเรือนภพที่ ${nums(o.br)}) ${o.link}`,
      mixed: (ns) => `กำลังปนกันเพราะ${list(ns)}`,
      good: 'ดาวทั้งสองไม่มีจุดอ่อนหลัก โยคนี้จึงมีกำลัง โดยเฉพาะในทศาของสองดาวนี้',
    },
    dhana: {
      name: 'ธนโยค',
      gloss: 'การรวมตัวแห่งทรัพย์ เจ้าเรือนรายได้และเงินเก็บมาเชื่อมกับเจ้าเรือนแห่งโชค',
      weaker: (ns) => `อ่อนลงเพราะ${list(ns)}`,
      good: 'ดาวทั้งสองมีกำลังพอสมควร',
    },
    neecha: {
      name: 'นีจภังคโยค',
      gloss: 'การหักล้างความเป็นนิจ',
      rule: (r) => {
        switch (r.kind) {
          case 'dispositor-kendra':
            return `${graha(r.q)} เจ้าราศีที่ดาวนั้นอยู่ อยู่ใน${kendraFrom(r.from)}`
          case 'exalted-kendra':
            return `${graha(r.q)} ซึ่งเป็นอุจในราศีนั้น อยู่ใน${kendraFrom(r.from)}`
          case 'exaltlord-kendra':
            return `${graha(r.q)} เจ้าราศีอุจของ${graha(r.p)} อยู่ใน${kendraFrom(r.from)}`
          case 'dispositor-joins':
            return `${graha(r.q)}มาอยู่ด้วยหรือส่งทฤษฏิมา`
          case 'exchange':
            return `${graha(r.p)}กับ${graha(r.q)}แลกเรือนกัน`
          case 'navamsa':
            return `${graha(r.p)}เป็นอุจในนวางศ์`
        }
      },
      formedBy: (p, rules) => `${graha(p)}เป็นนิจ แต่ได้รับการช่วยเพราะ${list(rules)}`,
      note: (n) => `ตำราดั้งเดิม (ผลทีปิกา และพฤหัตปาราศรโหราศาสตร์) ว่าดาวที่ได้รับการช่วยแบบนี้จะยกฐานะได้หลังลำบากช่วงแรก บางทีดีกว่าดาวธรรมดาเสียอีก ${n >= 2 ? 'ครบตั้งแต่สองข้อขึ้นไป นับว่ามีกำลัง' : 'ครบหนึ่งข้อ'}`,
    },
  },
  dosha: {
    kemadruma: {
      name: 'เกมทรุมโยค',
      gloss: 'ดวงจันทร์โดดเดี่ยว',
      absent: (ps) => `ไม่เกิด เพราะ${grahas(ps)}อยู่ติดดาวจันทร์ (ราศีที่ 2 หรือ 12 นับจากดาวจันทร์)`,
      detail: 'ไม่มีดาว (นอกจากดาวอาทิตย์ ราหู และเกตุ) อยู่ในราศีก่อนหรือหลังดาวจันทร์',
    },
    kuja: {
      name: 'กุชโทษ (มังคลิกโทษ)',
      gloss: 'โทษของดาวอังคารที่ดูก่อนแต่งงาน',
      absent: (o) => `ดาวอังคารไม่ได้อยู่ภพที่ 1 2 4 7 8 หรือ 12 นับจาก${o.known ? 'ลัคนา' : 'ดาวจันทร์'}${o.where.length ? ` แต่อยู่ในตำแหน่งเหล่านั้นเมื่อนับจาก${list(o.where.map((x) => fromWord[x]))} ซึ่งโหรส่วนใหญ่ถือว่าเบา` : ''}`,
      detail: (o) => `ดาวอังคารอยู่ภพที่ ${o.house} นับจาก${o.known ? 'ลัคนา' : 'ดาวจันทร์'}${o.also.length ? ` (และเมื่อนับจาก${list(o.also.map((x) => fromWord[x]))}ก็เข้าเกณฑ์ด้วย)` : ''}`,
    },
    kaalSarp: {
      name: 'กาลสรรปโทษ',
      gloss: 'งูแห่งกาลเวลา ดาวทุกดวงอยู่ฝั่งเดียวของแกนราหู–เกตุ',
      type: (h, known) => `${KAAL_SARP_TH[h - 1]}${known ? '' : ' (นับจากดาวจันทร์)'}`,
      present: (o) => `ดาวทั้งเจ็ดอยู่ระหว่าง${o.rahuFirst ? 'ราหูกับเกตุ' : 'เกตุกับราหู'} ดูจากภพของราหูแล้วเป็นแบบ${o.type}${o.rahuFirst ? '' : ' เมื่อดาวถูกขนาบจากเกตุไปราหู บางสำนักเรียกว่ากาลอมฤต ซึ่งเบากว่า'}`,
      partial: (out) => `ดาวหกดวงอยู่ฝั่งเดียวของแกนราหูเกตุ มีแค่${graha(out)}อยู่นอก จึงไม่เกิด บางสำนักเรียกว่ากาลสรรปบางส่วน`,
      absent: (a, b) => `ดาวอยู่ทั้งสองฝั่งของแกนราหู–เกตุ (ฝั่งหนึ่ง ${a} ดวง อีกฝั่ง ${b} ดวง)`,
    },
    cancel: (c) => {
      switch (c.kind) {
        case 'with-moon':
          return `${grahas(c.ps)}อยู่กับดาวจันทร์`
        case 'kendra-moon':
          return `${grahas(c.ps)}อยู่ภพเกณฑ์นับจากดาวจันทร์`
        case 'kendra-lagna':
          return `${grahas(c.ps)}อยู่ภพเกณฑ์นับจากลัคนา`
        case 'jupiter-moon':
          return 'ดาวพฤหัสบดีส่งทฤษฏิถึงดาวจันทร์'
        case 'mars-own':
          return 'ดาวอังคารอยู่ราศีเกษตร'
        case 'mars-exalted':
          return 'ดาวอังคารเป็นอุจ'
        case 'textbook':
          return `ดาวอังคารในภพที่ ${c.house} ในราศีนี้เป็นข้อยกเว้นตามตำรา`
        case 'yogakaraka':
          return 'สำหรับลัคนากรกฎหรือลัคนาสิงห์ ดาวอังคารเป็นโยคการกะ จึงไม่ให้โทษ'
        case 'mars-joined':
          return `ดาวอังคารมี${grahas(c.ps)}อยู่ด้วย`
        case 'jupiter-mars':
          return 'ดาวพฤหัสบดีส่งทฤษฏิถึงดาวอังคาร'
        case 'first-protects':
          return `${grahas(c.ps)}ในภพที่ 1 คอยคุ้มครอง`
      }
    },
  },
}
