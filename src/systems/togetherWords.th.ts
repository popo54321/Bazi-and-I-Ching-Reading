// Thai words for "Read together". Same shape as EN in togetherWords.ts. Each
// art's own terms come from that art's Thai word set, so the summary names a
// palace, star or sign exactly as the art's own section does. Chinese, Korean
// and Japanese terms stay in their script, as in English.
import { NAKSHATRA_TH, SIGN_TH } from 'suriyayatra'
import type { Point, Sign } from '../astro/ephemeris'
import { thaiList } from '../i18n/thai'
import type { StrengthLabel } from '../shared/analysis'
import type { Verdict } from '../shared/flow'
import type { Element } from '../shared/ganzhi'
import type { Palace } from './flyingstars/flyingstars'
import { TH as FS } from './flyingstars/words.th'
import { PALACE_JA, STARS } from './ninestar/ninestar'
import { TH as NS } from './ninestar/words.th'
import { elKo } from './saju/korean'
import { TH as SJ } from './saju/words.th'
import { TH as TT } from './thai/words.th'
import type { Graha } from './vedic/vedic'
import { TH as WT } from './western/words.th'
import { MAIN_STAR_TH, PALACE_TH } from './ziwei/texts.th'
import { TH as ZW } from './ziwei/words.th'
import type { MainStar, PalaceName } from './ziwei/ziwei'
import type { DirEl, TogetherWords, ZwMains } from './togetherWords'

const list = thaiList
const E: Record<Element, string> = { Wood: 'ไม้', Fire: 'ไฟ', Earth: 'ดิน', Metal: 'ทอง', Water: 'น้ำ' }
const els = (xs: Element[]) => list(xs.map((e) => E[e]))
const STRENGTH: Record<StrengthLabel, string> = { 'Very strong': 'แข็งมาก', Strong: 'แข็ง', Balanced: 'สมดุล', Weak: 'อ่อน', 'Very weak': 'อ่อนมาก' }
const VERDICT: Record<Verdict, string> = { favourable: 'เป็นคุณ', mixed: 'กลางๆ', challenging: 'ท้าทาย' }
const GRAHA: Record<Graha, string> = { Sun: 'อาทิตย์', Moon: 'จันทร์', Mars: 'อังคาร', Mercury: 'พุธ', Jupiter: 'พฤหัสบดี', Venus: 'ศุกร์', Saturn: 'เสาร์', Rahu: 'ราหู', Ketu: 'เกตุ' }
const MONTH_SHORT = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.']
/** "15 ธ.ค. 2026" (Western years, as everywhere outside the Thai art). */
const date = (ms: number) => {
  const d = new Date(ms)
  return `${d.getUTCDate()} ${MONTH_SHORT[d.getUTCMonth()]} ${d.getUTCFullYear()}`
}
const monthYear = (ms: number) => {
  const d = new Date(ms)
  return `${MONTH_SHORT[d.getUTCMonth()]} ${d.getUTCFullYear()}`
}
/** "ทิศเหนือ", or the middle. */
const dir = (p: Palace) => (p === 'C' ? 'ตรงกลาง' : `ทิศ${NS.palace[p]}`)
const dirs = (ps: Palace[]) => list(ps.map(dir))
const describe = (ds: DirEl[]) => list(ds.map((d) => `${dir(d.p)} (ธาตุ${E[d.e]})`))
const zwStars = (m: ZwMains) => (m.stars.length ? `${m.stars.join(' ')}${m.borrowed ? ' (ยืมจากตำหนักตรงข้าม)' : ''}` : 'ไม่มีดาวหลัก')
const tam = (p: PalaceName) => ZW.palaceLabel(p)
const thSign = (s: number) => `ราศี${SIGN_TH[s]}`
const wSign = (s: Sign) => WT.sign[s]
const wPoint = (p: Point) => WT.point[p]
/** Cheiro's planets for the single numbers, with the Indian shadow planets he paired with 4 and 7. */
const CHEIRO_PLANET: Record<number, string> = {
  1: 'ดาวอาทิตย์', 2: 'ดาวจันทร์', 3: 'ดาวพฤหัสบดี', 4: 'ดาวยูเรนัส (ราหู)', 5: 'ดาวพุธ', 6: 'ดาวศุกร์', 7: 'ดาวเนปจูน (เกตุ)', 8: 'ดาวเสาร์', 9: 'ดาวอังคาร',
}

export const TH: TogetherWords = {
  list,
  couldNot: (msg) => `สรุปไม่ได้: ${msg}`,
  bazi: {
    dm: 'ธาตุประจำตัว 日主',
    dmValue: (stem, polarity, el) => `${stem} ${E[el]}${polarity === 'Yang' ? 'หยาง' : 'หยิน'}`,
    strength: 'กำลังของดวง 旺衰',
    strengthValue: (label, percent) => `${STRENGTH[label]} (แรงหนุน ${Math.round(percent)}%)`,
    useful: 'ธาตุที่เป็นคุณ 喜用',
    unhelpful: 'ธาตุที่ควรเลี่ยง 忌',
    elements: els,
    luck: 'วัยจรตอนนี้ 大運',
    luckValue: (o) => `${o.gz} ปี ${o.start} ถึง ${o.end}: ${VERDICT[o.verdict]}`,
  },
  ziwei: {
    noTime: 'จื่อเวยโต้วซู่ต้องใช้เวลาเกิด',
    stars: zwStars,
    life: ZW.palaceLabel('命宮'),
    lifeValue: (gz, m) => `${gz}: ${zwStars(m)}`,
    body: '身宮 ตำหนักกาย',
    palace: tam,
    bureau: '五行局 ธาตุประจำดวง',
    bureauValue: (b) => `${b.name} (ธาตุ${ZW.bureau[b.n]})`,
    decade: '大限 รอบสิบปีตอนนี้',
    decadeValue: (o) => `${tam(o.palace)}${o.start ? ` อายุ ${o.start} ถึง ${o.end}` : ' (ใช้กฎวัยเด็ก)'}: ${zwStars(o.m)}`,
    year: '流年 ปีนี้',
    yearValue: (gz, p) => `ปี ${gz} อยู่ที่${tam(p)}`,
  },
  flyingstars: {
    gua: '命卦 เลขกั้ว',
    guaValue: (kua, group) => `${kua} ลักษณ์ ${FS.kua[kua].trigram} กลุ่ม${FS.group[group]}`,
    good: 'ทิศดี',
    avoid: 'ทิศที่ควรเลี่ยง',
    mansions: (xs) => list(xs.map(({ dir: d, m }) => `${dir(d)} (${FS.mansion[m].zh} ${FS.mansion[m].en})`)),
    home: 'บ้าน',
    noHome: 'ยังไม่ได้เพิ่มบ้าน เพิ่มได้ในส่วนฮวงจุ้ยเพื่อดูผังดาวเหินของบ้าน',
  },
  ninestar: {
    main: '本命星 ดาวประจำปีเกิด',
    month: '月命星 ดาวประจำเดือนเกิด',
    star: (s) => `${STARS[s].ja} (${NS.starEn[s]})`,
    tilt: '傾斜 วังเอียง',
    tiltValue: (p) => (p ? `${PALACE_JA[p]} (${dir(p)})` : 'ไม่มี (ดาวทั้งสองเป็น 五黄)'),
    dirs: (y) => `ทิศดีสำหรับย้ายบ้านและเดินทางในปี ${y}`,
    dirsValue: (ps) => (ps.length ? dirs(ps) : 'ปีนี้ไม่มี ถ้าจะย้ายครั้งใหญ่ให้อยู่ใกล้บ้านไว้ก่อน'),
  },
  saju: {
    day: '일주 เสาวัน',
    strength: '신강/신약 กำลังของดวง',
    useful: '용신 ธาตุที่เป็นคุณ',
    usefulValue: (o) => `${elKo(o.yongsin)} ได้จาก ${o.method}, 희신 ${elKo(o.huisin)}, 기신 ${elKo(o.gisin)}`,
    luck: '대운 วัยจรตอนนี้',
    luckValue: (o) => `${o.gz} ปี ${o.start} ถึง ${o.end}: ${SJ.verdictKo[o.verdict]}`,
    samjae: '삼재 สามภัย',
    samjaeValue: (a, b) => `ปี ${a} ถึง ${b}`,
  },
  thai: {
    born: 'วันเกิด',
    bornValue: (p) => `${TT.weekday[p].day} (${TT.dayPlanetName(p)}) สีประจำวันคือสี${TT.weekday[p].colour}`,
    rising: 'ลัคนา',
    moon: 'ดาวจันทร์',
    sign: (s) => TT.sign(s),
    maha: 'มหาทักษา',
    mahaValue: (p, a, b) => `ช่วง${TT.dayPlanetName(p)} ${TT.date(a)} ถึง ${TT.date(b)}`,
    animal: 'ปีนักษัตร',
    animalValue: (_en, th) => `ปี${th}`,
  },
  vedic: {
    lagna: (known) => (known ? 'ลัคนา' : 'จันทรลัคนา (ใช้ดาวจันทร์เป็นภพแรก)'),
    sign: thSign,
    nak: 'ฤกษ์ของดาวจันทร์',
    nakValue: (n, s) => `ฤกษ์${NAKSHATRA_TH[n]} ใน${thSign(s)}`,
    dasha: 'ทศาตอนนี้',
    dashaValue: (maha, antar, end) => `${GRAHA[maha]}–${GRAHA[antar]} ถึง ${date(end)}`,
    sadeSati: 'สาเฑสาตี (เสาร์เจ็ดปีครึ่ง)',
    sadeSatiNow: (end) => `กำลังเกิดอยู่ ถึง ${date(end)}`,
    sadeSatiNext: (start, end) => `รอบหน้า ${monthYear(start)} ถึง ${monthYear(end)}`,
  },
  western: {
    sun: 'ดาวอาทิตย์',
    moon: 'ดาวจันทร์',
    rising: 'ลัคนา',
    ruler: 'เจ้าเรือนลัคนา',
    strongest: 'ธาตุที่เด่นที่สุด',
    sign: wSign,
    point: wPoint,
    element: (e) => WT.element[e],
  },
  numerology: {
    lifePath: 'เลขเส้นทางชีวิต',
    expression: 'เลขแสดงออก',
    birthday: 'เลขวันเกิด',
    year: (y) => `เลขปีส่วนตัว ${y}`,
    cheiro: 'เลขวันเกิดแบบไคโร',
    cheiroValue: (n) => `${n} ${CHEIRO_PLANET[n]}`,
  },
  notes: {
    dirAgreeTitle: 'ทิศ: ดวงจีนกับฮวงจุ้ยตรงกัน',
    dirAgree: (o) =>
      `ธาตุที่เป็นคุณในดวงจีนของคุณ (${els(o.fav)}) อยู่ที่${describe(o.meet)} และทิศเหล่านี้ก็เป็นทิศดีของกั้ว ${o.kua} ด้วย จะหันหน้า นั่ง หรือนอนไปทางนั้น ก็มีทั้งสองศาสตร์หนุนอยู่`,
    dirPartlyTitle: 'ทิศ: ตรงกันบางส่วน',
    dirPartly: (o) =>
      `ดวงจีนกับฮวงจุ้ยเห็นตรงกันที่${describe(o.meet)} แต่แยกทางกันที่${describe(o.clash)} ธาตุที่เป็นคุณของคุณอยู่ทางนั้นก็จริง แต่เป็นทิศอ่อนของกั้ว ${o.kua} ใช้ทิศที่ตรงกันก่อน`,
    dirDifferTitle: 'ทิศ: ดวงจีนกับฮวงจุ้ยต่างกัน',
    dirDiffer: (o) =>
      `ธาตุที่เป็นคุณในดวงจีนของคุณ (${els(o.fav)}) อยู่ที่${describe(o.clash)} แต่ทิศเหล่านี้เป็นทิศอ่อนของกั้ว ${o.kua} ซึ่งมีทิศดีคือ${dirs(o.good)} ครูหลายคนแก้เรื่องนี้โดยใช้ทิศของกั้วกับทางที่หันหน้าและที่นอน ส่วนธาตุที่เป็นคุณให้เติมผ่านสี วัสดุ งาน และสิ่งรอบตัวแทน`,
    trigramTitle: 'ลักษณ์ของคุณกับธาตุที่เป็นคุณ',
    trigram: (o) =>
      `กั้ว ${o.kua} คือลักษณ์ ${FS.kua[o.kua].trigram} เป็นธาตุ${E[o.el]} ในดวงจีน ธาตุ${E[o.el]}${o.state === 'useful' ? 'เป็นธาตุที่เป็นคุณ ทิศของตัวเอง (伏位) จึงเหมาะกับคุณเป็นสองเท่า' : o.state === 'unhelpful' ? 'เป็นธาตุที่คุณมีมากเกินอยู่แล้ว ให้พึ่งทิศดีทิศอื่นมากกว่าทิศของลักษณ์ตัวเอง' : 'ไม่ได้ช่วยและไม่ได้ทำร้าย'}`,
    lifeStarsTitle: 'ดาวในตำหนักชีวิตกับธาตุในดวงจีน',
    lifeStars: (o) => {
      const desc = (xs: MainStar[]) => list(xs.map((st) => `${st} (${MAIN_STAR_TH[st].element})`))
      const parts = [`ตำหนักชีวิตในจื่อเวยของคุณ${o.borrowed ? 'ยืมดาว' : 'มีดาว'} ${desc(o.all)}`]
      if (o.good.length) parts.push(`${desc(o.good)} มีธาตุที่เป็นคุณในดวงจีน ด้านนี้ของนิสัยจึงหนุนคุณ`)
      if (o.bad.length) parts.push(`${desc(o.bad)} มีธาตุที่ดวงจีนบอกว่าคุณมีพอแล้ว ด้านนี้จึงควรใช้แต่พอดี`)
      return parts.join(' ')
    },
    stageTitle: 'ช่วงชีวิตนี้ มองได้สองแบบ',
    stage: (o) =>
      `ดวงจีน: วัยจร ${o.gz} (ปี ${o.start} ถึง ${o.end}) ${VERDICT[o.verdict]}สำหรับคุณ จื่อเวย: รอบสิบปีนี้อยู่ที่${tam(o.palace)} (${PALACE_TH[o.palace].theme}) มี${zwStars(o.m)}${o.ji ? ` ส่วน 化忌 ของปีนี้ (จุดที่มีเรื่องให้ระวัง) ตกที่${tam(o.ji)}` : ''} ดวงจีนบอกว่าช่วงนี้ดีแค่ไหน ส่วนจื่อเวยบอกว่าช่วงนี้วนอยู่กับเรื่องไหนของชีวิต`,
    elementTitle: 'เทียบกับสายอื่น: ธาตุของคุณ',
    element: (o) =>
      `ดาวประจำปีเกิด ${o.ja} ของคุณเป็นธาตุ${E[o.nsEl]} ได้จากปีเกิด ส่วนธาตุประจำตัวในดวงจีน ${o.stem} ได้จากวันเกิด เป็นธาตุ${E[o.dm]} ${o.nsEl === o.dm ? 'ทั้งสองศาสตร์ให้ธาตุเดียวกัน ลักษณะของธาตุนี้จึงเด่นในตัวคุณ' : 'เก้าดาวพูดถึงตัวตนด้านนอกที่มากับปีเกิด ส่วนดวงจีนพูดถึงตัวตนข้างใน ธาตุทั้งสองจึงมีให้เห็นในตัวคุณ'}`,
    nsDirsTitle: (y) => `เทียบกับสายอื่น: ทิศในปี ${y}`,
    nsDirs: (o) =>
      o.both.length
        ? `ทิศดีของเก้าดาวปีนี้สำหรับเดินทางและย้ายบ้านมี${dirs(o.both)} ซึ่งเป็นทิศดีของกั้ว ${o.kua} ในฮวงจุ้ยจีนด้วย ย้ายหรือเดินทางไปทางนั้นจึงมีทั้งสองศาสตร์หนุน`
        : `ทิศของเก้าดาวปีนี้ไม่ตรงกับทิศของกั้ว ${o.kua} ในฮวงจุ้ยจีนเลย เก้าดาวใช้กับการเดินทางและย้ายบ้านในปีนี้ ส่วนทิศของกั้วใช้กับทางที่หันหน้าและที่นอนไปตลอดชีวิต`,
    sajuTitle: 'เทียบกับสายอื่น: ซาจูกับดวงจีน',
    saju: (o) =>
      `ซาจูอ่านแปดตัวอักษรชุดเดียวกับดวงจีน 용신 (ธาตุที่เป็นคุณ) ของซาจูคือ ${elKo(o.yongsin)} ได้จาก${o.method === '조후' ? ' 조후 (ปรับร้อนหนาว)' : ' 억부 (เสริมหรือลดกำลัง)'} ส่วนธาตุที่เป็นคุณในดวงจีนคือ${els(o.fav)} ${o.agree ? 'สองศาสตร์ตรงกัน' : 'ที่ต่างกันเพราะซาจูให้ฤดูเป็นตัวตัดสินในเดือนหน้าร้อนและหน้าหนาว ทั้งสองแบบเป็นวิธีตามตำราดั้งเดิม'}`,
    sajuLuckTitle: 'เทียบกับสายอื่น: วัยจรตอนนี้',
    sajuLuck: (o) =>
      `대운 ของเกาหลี ${o.gzKo} อ่านว่า ${SJ.verdictKo[o.verdictKo]} ส่วนวัยจรของจีน ${o.gz} อ่านว่า${VERDICT[o.verdict]} ${o.verdictKo === o.verdict ? 'สองศาสตร์ตรงกัน' : 'ที่ให้น้ำหนักต่างกันเพราะซาจูวัดเทียบกับ 용신 ของตัวเอง'}`,
    risingTitle: 'เทียบกับสายอื่น: ลัคนา',
    rising: (o) =>
      `โหราศาสตร์ไทยให้ลัคนาของคุณอยู่${thSign(o.thai)} โหราศาสตร์ฮินดูให้ลัคนาอยู่${thSign(o.vedic)} ${o.thai === o.vedic ? `ดวงแบบ${o.from === 'thai' ? 'ฮินดู' : 'ไทย'}ก็ตรงกัน` : 'ที่ต่างกันเพราะโหราศาสตร์ไทยใช้ตำแหน่งดาวแบบสุริยยาตร์ ส่วนโหราศาสตร์ฮินดูใช้อายนางศะลาหิรี ต่างกันไม่กี่องศา แต่มีผลเมื่อดาวอยู่ใกล้ขอบราศี'}`,
    moonTitle: 'เทียบกับสายอื่น: ราศีของดาวจันทร์',
    moon: (o) =>
      `ดาวจันทร์ของคุณอยู่${thSign(o.thai)}ในดวงแบบไทย และอยู่${thSign(o.vedic)}ในดวงแบบฮินดู${o.thai === o.vedic ? ' ทั้งสองแบบจึงอ่านเรื่องจิตใจของคุณเหมือนกัน' : ''}`,
    westernTitle: (o) => `${o.what === 'lifePath' ? 'เลขเส้นทางชีวิต' : 'เลขวันเกิดแบบไคโร'} ${o.single} กับ${wPoint(o.planet)}`,
    western: (o) => {
      const links = o.links.map((l) =>
        l.kind === 'sun' ? `เป็นเจ้าราศีของดาวอาทิตย์ (${wSign(l.sign)})` : l.kind === 'ruler' ? 'เป็นเจ้าเรือนลัคนาของคุณ' : `มีกำลังใน${wSign(l.sign)} (${l.own ? 'เป็นเกษตร อยู่ราศีของตัวเอง' : 'เป็นอุจจ์'})`,
      )
      const p = wPoint(o.planet)
      return `ไคโรผูกเลข ${o.single} กับ${p} ในดวงกำเนิดของคุณ ${p}อยู่${wSign(o.sign)}${o.house ? ` เรือนที่ ${o.house}` : ''}${o.dignity === 'detriment' || o.dignity === 'fall' ? ` (เป็น${WT.dignityName[o.dignity]} ข้อดีของดาวจึงต้องแลกด้วยความพยายาม)` : ''} ${links.length ? `โหราศาสตร์หนุนเลขนี้ เพราะดาวนี้${list(links)}` : 'ให้อ่านความหมายของเลขผ่านตำแหน่งดาวนี้'}`
    },
  },
}
