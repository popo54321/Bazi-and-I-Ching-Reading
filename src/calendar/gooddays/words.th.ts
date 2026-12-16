// Thai words for the Good days scorers. Same shape as EN in words.ts.
// Each art keeps its own terms in its own script (六曜, 12직, 化祿, 黃道…) as the
// English does; Hindu terms are written in Thai script, as in the Hindu reading,
// and Western signs and aspects use the Thai names (ราศีเมษ, กุม, ตรีโกณ…).
// The art's settled Thai comes from its own word set: ทักษา and ฤกษ์ from
// src/arts/thai, ตำหนัก from Zi Wei, ทิศ from core/luoshu (as Nine Star Ki names them), ก้านฟ้า and
// กิ่งดิน from Bazi, the 12직 and holidays from src/systems/saju/almanac.th.ts.
import { thActivity } from '../almanac'
import { thaiList } from '../../i18n/thai'
import type { Branch, Element, PillarName } from '../../core/ganzhi'
import type { Role } from '../purposes'
import { THAI_GD_TH } from '../../arts/thai/goodDaysWords.th'
import { TH as FS } from '../../systems/flyingstars/words.th'
import { PALACE_TH as DIR_TH, STARS, type Palace, type Star } from '../../core/luoshu'
import { NINESTAR_GD_TH } from '../../arts/ninestar/goodDaysWords.th'
import { HOLIDAY_TH, OFFICER_TH } from '../../systems/saju/almanac.th'
import { NUMEROLOGY_GD_TH } from '../../arts/numerology/goodDaysWords.th'
import { PALACE_TH } from '../../systems/ziwei/texts.th'
import type { Hua, PalaceName } from '../../systems/ziwei/ziwei'
import type { GoodDaysWords } from './words'
import { WESTERN_GD_TH } from '../../arts/western/goodDaysWords.th'
import { VEDIC_GD_TH } from '../../arts/vedic/goodDaysWords.th'

export const list = thaiList
export const semi = (xs: string[]) => xs.join(' · ')

// The almanac's own Thai activity words, so Good days and the almanac card say the same thing.
export { ACTIVITY_TH } from '../almanac'
export const act = thActivity
export const acts = (terms: string[]) => list(terms.map(act))

/** The twelve hour gods, under every spelling the Chinese and Korean almanacs use. */
export const GOD_TH: Record<string, string> = {
  青龍: 'มังกรเขียว', 青龙: 'มังกรเขียว', 靑龍: 'มังกรเขียว', 明堂: 'หอสว่าง', 金匱: 'หีบทอง', 金匮: 'หีบทอง', 天德: 'คุณธรรมสวรรค์', 玉堂: 'หอหยก',
  司命: 'ผู้คุมชะตา', 天刑: 'โทษสวรรค์', 朱雀: 'หงส์แดง', 白虎: 'เสือขาว', 天牢: 'คุกสวรรค์', 玄武: 'เต่าดำ', 勾陳: 'ตะขอเกี่ยว', 勾陈: 'ตะขอเกี่ยว',
}
export const god = (g: string) => (GOD_TH[g] ? `${g} (${GOD_TH[g]})` : g)
/** The twelve animals by branch, as Thai names them. */
export const ANIMAL: Record<Branch, string> = { 子: 'ชวด', 丑: 'ฉลู', 寅: 'ขาล', 卯: 'เถาะ', 辰: 'มะโรง', 巳: 'มะเส็ง', 午: 'มะเมีย', 未: 'มะแม', 申: 'วอก', 酉: 'ระกา', 戌: 'จอ', 亥: 'กุน' }
export const ANIMAL_LIST = Object.values(ANIMAL)
export const EL: Record<Element, string> = { Wood: 'ไม้', Fire: 'ไฟ', Earth: 'ดิน', Metal: 'ทอง', Water: 'น้ำ' }
export const PILLAR: Record<PillarName, string> = { year: 'ปี', month: 'เดือน', day: 'วัน', hour: 'ยาม' }
export const ROLE: Record<Role, string> = { Wealth: 'ธาตุทรัพย์', Output: 'ธาตุแสดงออก', Influence: 'ธาตุอำนาจ', Resource: 'ธาตุอุปถัมภ์', Companion: 'ธาตุเพื่อน' }
/** The twelve day officers (建除), keyed as lunar-typescript writes them. */
export const OFFICER: Record<string, string> = { 建: 'ตั้ง', 除: 'ขจัด', 满: 'เต็ม', 平: 'ราบ', 定: 'มั่น', 执: 'ยึด', 破: 'แตก', 危: 'ภัย', 成: 'สำเร็จ', 收: 'เก็บ', 开: 'เปิด', 闭: 'ปิด' }
export const officer = (zh: string) => (OFFICER[zh] ? `${zh} (${OFFICER[zh]})` : zh)

/** "ยาม 甲子 (ชวด)", with the 子 hour's two halves named. */
export const hourName = (gz: string, branch: Branch, part: -1 | 0 | 1, late: string) =>
  `ยาม ${gz} (${ANIMAL[branch]})${part === 1 ? ` ${late}` : branch === '子' ? ' ยาม 子 ช่วงต้น' : ''}`

export { DAY_TH as DAY } from './weekdays'


export const dir = (p: Palace) => `ทิศ${DIR_TH[p]}`
export const dirs = (ps: Palace[]) => list(ps.map(dir))

export const SON_DIR: Record<string, string> = { east: 'ตะวันออก', south: 'ใต้', west: 'ตะวันตก', north: 'เหนือ', none: 'กลาง' }
export const SI_KO = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해']
export const ko = (o: { ko: string; hanja: string }) => `12직 ${o.ko} ${o.hanja} (${OFFICER_TH[o.ko]?.name ?? o.hanja})`
export const holiday = (h: { ko: string }) => (HOLIDAY_TH[h.ko] ? `${h.ko} ${HOLIDAY_TH[h.ko]}` : h.ko)

export const FS_NAME: Record<Star, string> = { 1: 'หนึ่งขาว', 2: 'สองดำ', 3: 'สามเขียวหยก', 4: 'สี่เขียว', 5: 'ห้าเหลือง', 6: 'หกขาว', 7: 'เจ็ดแดง', 8: 'แปดขาว', 9: 'เก้าม่วง' }
export const ja2 = (s: Star) => STARS[s].ja.slice(0, 2)
const FS_WHY = {
  ruling: 'ดาวครองยุค 9',
  white: 'ดาวขาว',
  scholarGood: 'ดาวบัณฑิตและความรัก ดีสำหรับเรื่องนี้',
  scholar: 'ดาวบัณฑิตที่อ่อนโยน',
  quarrel: 'ดาววิวาท',
  robbery: 'ดาวโจร',
  sickness: 'ดาวโรค',
  five: 'ห้าเหลือง',
}

export const tam = (n: PalaceName) => `ตำหนัก${PALACE_TH[n].en}`
export const HUA: Record<Hua, string> = { 祿: 'ลาภ', 權: 'อำนาจ', 科: 'ชื่อเสียง', 忌: 'อุปสรรค' }

export const TH: GoodDaysWords = {
  comma: list,
  semi,

  chinese: {
    pathHour: (lucky, g) => `${lucky ? 'ยามทางเหลือง (黃道)' : 'ยามทางดำ (黑道)'} ${god(g)}`,
    clashDay: 'ชงกับวัน (日破)',
    suits: (terms) => `ปฏิทินว่าเหมาะกับ${acts(terms)}`,
    avoid: (terms) => `ปฏิทินให้เลี่ยง${acts(terms)}`,
    nothing: 'ปฏิทินว่าไม่เหมาะกับอะไรเลย',
    clashMyDay: (b) => `ชงกับกิ่งวันของคุณ (${b})`,
    elHelps: (el) => `ยามธาตุ${EL[el]}ช่วยคุณ`,
    elWeak: (el) => `ธาตุ${EL[el]}ไม่ดีกับคุณ`,
    clashMyYear: (b) => `ชงกับกิ่งปีของคุณ (${b})`,
    hourLabel: (stem, branch, part) => hourName(`${stem}${branch}`, branch, part, 'ยาม 子 ช่วงดึก นับรวมกับวันถัดไป'),
    bestWhy: (f) => [...(f.lucky ? [`ยามทางเหลือง (${god(f.god)})`] : []), ...(f.fits.length ? [`เหมาะกับ${acts(f.fits)}`] : []), ...(f.el ? [`ยามธาตุ${EL[f.el]}ช่วยคุณ`] : [])],
    best: (range, gz, why) => `${range} (ยาม ${gz}${why.length ? `: ${list(why)}` : ''})`,
    slotsNote: (chart) => `ยามคู่ทั้งสิบสองของวันตามเวลานาฬิกา ให้คะแนนจากเทพประจำยาม (ทางเหลืองหรือทางดำ) และรายการดีร้ายของแต่ละยามในปฏิทิน${chart ? ' รวมทั้งดวงปาจื้อของคุณ' : ''}`,
    dayPillar: (gz) => `เสาวัน ${gz}`,
    day: (f) => {
      const reasons: string[] = []
      const warnings: string[] = []
      if (f.nothing) warnings.push('ปฏิทินจีนว่าวันนี้ "ไม่เหมาะกับอะไรเลย"')
      if (f.suits.length) reasons.push(`ปฏิทินจีนว่าเหมาะกับ${acts(f.suits)}`)
      if (f.avoid.length) warnings.push(`ปฏิทินจีนให้เลี่ยง${acts(f.avoid)}`)
      if (f.yellow) reasons.push(`วันทางเหลือง (黃道) ${god(f.god)}`)
      else warnings.push(`วันทางดำ (黑道) ${god(f.god)}`)
      if (f.officerGood === true) reasons.push(`เทพประจำวัน ${officer(f.officer)} เป็นฝ่ายดี`)
      else if (f.officerGood === false) warnings.push(`เทพประจำวัน ${officer(f.officer)} ไม่ดีสำหรับเริ่มเรื่องใหม่`)
      if (f.mansion) reasons.push(`ดาวฤกษ์ประจำวัน ${f.mansion} เป็นดาวดี`)
      const p = f.person
      if (p) {
        if (p.clashDay) warnings.push(`กิ่งดินของวันชงกับกิ่งวันของคุณ ${p.day} (เป็น 破日 ของคุณเอง)`)
        if (p.clashYear) warnings.push(`กิ่งดินของวันชงกับกิ่งปีของคุณ ${p.year} (นักษัตรปีเกิด)`)
        const note = (n: (typeof p.notes)[number]) =>
          n.kind === 'el'
            ? `${n.what === 'stem' ? 'ก้านฟ้า' : 'กิ่งดิน'}ธาตุ${EL[n.el]}${n.good ? 'ให้คุณ' : 'ให้โทษ'}`
            : `ชงกับกิ่ง${list(n.with.map((w) => PILLAR[w]))}ของคุณ (${n.zh})`
        if (p.verdict === 'favourable') reasons.push(`ดีกับดวงคุณ: ${list(p.notes.filter((n) => n.kind === 'el' && n.good).map(note))}`)
        if (p.verdict === 'challenging') warnings.push(`ไม่ค่อยเข้ากับดวงคุณ: ${list(p.notes.map(note))}`)
        for (const h of p.harmony) reasons.push(`${h.zh} กับเสาวันของคุณ`)
        if (p.helps.length) reasons.push(`สิบเทพของวันนำ${list(p.helps.map((r) => ROLE[r]))}มา ช่วยเรื่องนี้`)
      }
      return { reasons, warnings }
    },
  },

  thai: THAI_GD_TH,

  western: WESTERN_GD_TH,

  japanese: NINESTAR_GD_TH,

  korean: {
    officer: ko,
    sonMove: (day) => `손 없는 날 (วันที่ ${day} ทางจันทรคติ) ผีเร่ร่อน 손 ไม่อยู่ คนเกาหลีเลือกวันนี้ย้ายบ้าน (บริษัทขนย้ายจะคิวแน่นและแพงขึ้น)`,
    sonHouse: (day) => `손 없는 날 (วันที่ ${day} ทางจันทรคติ) ไม่มี 손 อยู่ใกล้ ดีสำหรับงานบ้าน`,
    sonPlain: (day) => `손 없는 날 (วันที่ ${day} ทางจันทรคติ)`,
    notSon: (day, d) => `ไม่ใช่ 손 없는 날: วันที่ ${day} ทางจันทรคติ 손 อยู่ทิศ${SON_DIR[d] ?? d} อย่าย้ายหรือทำงานไปทางทิศ${SON_DIR[d] ?? d}`,
    breakDemolition: (o) => `${ko(o)}: วันแตก เลี่ยงแทบทุกเรื่อง แต่ดีสำหรับรื้อถอน`,
    breakFuneral: (o) => `${ko(o)}: ดีเฉพาะงานรื้อถอน`,
    breakBlock: (o) => `${ko(o)}: วันแตกของเดือน เลี่ยงแทบทุกเรื่อง`,
    officerAvoid: (o) => `${ko(o)}: เลี่ยง${OFFICER_TH[o.ko]?.avoid ?? ''}`,
    officerGood: (o) => `${ko(o)}: ดีสำหรับ${OFFICER_TH[o.ko]?.goodFor ?? ''}`,
    goodOfficer: (o) => `${ko(o)} เป็นเทพประจำวันฝ่ายดี (เหมาะกับ${OFFICER_TH[o.ko]?.goodFor ?? ''})`,
    closingOfficer: (o) => `${ko(o)} เป็นเทพประจำวันฝ่ายปิด (เลี่ยง${OFFICER_TH[o.ko]?.avoid ?? ''})`,
    clashDayRite: (gz, mine) => `วัน ${gz} ชง (충) กับกิ่งวันของคุณ ${mine}`,
    clashDayBlock: (gz, mine) => `วัน ${gz} ชง (충) กับกิ่งวันของคุณ ${mine} เลี่ยงการตัดสินใจเรื่องใหญ่ของตัวเอง การเซ็นสัญญา และการย้าย`,
    clashYear: (b, mine) => `กิ่งของวัน ${b} ชง (충) กับกิ่งปีของคุณ ${mine} (นักษัตรปีเกิด)`,
    samjae: (name) => `${name}: คุณอยู่ในช่วง 삼재 (สามปีเคราะห์) เริ่มเรื่องใหญ่ให้พอประมาณและเตรียมให้ดี`,
    leapGood: '윤달 (เดือนแทรก) ธรรมเนียมถือว่าผีสางไม่จับตา ดีสำหรับย้ายบ้าน ซ่อมแซม งานหลุมศพ และเตรียมชุดศพ',
    leapWedding: '윤달 (เดือนแทรก) ธรรมเนียมเลี่ยงงานแต่งในเดือนแทรก',
    holidayClosed: (h) => `${holiday(h)}: วันหยุดราชการของเกาหลี หน่วยงานปิด`,
    holidayFamily: (h) => `${holiday(h)}: วันรวมญาติ ไม่ใช้จัดงานแต่งหรือย้ายบ้าน`,
    holidayRite: (h) => `${holiday(h)}: วันประกอบพิธีตามประเพณี`,
    slotsNote: (shift, person) =>
      `시 (ยามคู่) ทั้งสิบสองของวันตามเวลาสุริยะท้องถิ่น แต่ละยามจึงเริ่ม${shift >= 0 ? 'หลัง' : 'ก่อน'}ชั่วโมงคี่ของนาฬิกาที่นี่ ${Math.abs(shift)} นาที (ปฏิทินเกาหลีเลื่อน 30 นาทีสำหรับโซล) ให้คะแนนจาก 황도시 และ 흑도시 ยาม 귀인시 ของก้านวัน และการชง${person ? 'กับวันและดวงของคุณ' : 'กับวัน'}`,
    god: (g) => `${g.yellow ? '황도시' : '흑도시'} ${g.ko} ${g.hanja}${GOD_TH[g.hanja] ? ` (${GOD_TH[g.hanja]})` : ''}`,
    gwiin: '귀인시 (ยามผู้มีพระคุณของก้านวัน)',
    clashDay: (b) => `ชงกับวัน ${b} (일파)`,
    clashMyDay: (b) => `ชง (충) กับกิ่งวันของคุณ ${b}`,
    clashMyYear: (b) => `ชง (충) กับกิ่งปีของคุณ ${b}`,
    hourLabel: (i, gz, branch, part) => {
      const name = `${SI_KO[i]}시 ${gz}時 (ยาม${ANIMAL_LIST[i]})`
      return branch === '子' ? (part === 1 ? `야자시 夜子時 ${name} ช่วงดึก` : `조자시 朝子時 ${name} ช่วงเช้ามืด`) : name
    },
  },

  numerology: NUMEROLOGY_GD_TH,

  flyingstars: {
    star: (s) => `${ja2(s)} (${FS_NAME[s]})`,
    s9: (name) => `ดาวประจำวัน ${name}: ดาวครองยุค 9 (2024–2043) สว่างและเหมาะกับงานฉลอง`,
    white: (name) => `ดาวประจำวัน ${name}: หนึ่งในสามดาวขาว ดีกับเรื่องส่วนใหญ่`,
    s4Good: (name) => `ดาวประจำวัน ${name}: ดาวบัณฑิตและความรัก ดีสำหรับเรื่องนี้`,
    s4: (name) => `ดาวประจำวัน ${name}: ดาวอ่อนโยน หนุนการเรียนและความรัก`,
    s3: (name) => `ดาวประจำวัน ${name}: ดาววิวาท ทะเลาะและนินทากันง่าย`,
    s7: (name) => `ดาวประจำวัน ${name}: ดาวโจร ระวังเงินและข้อตกลง`,
    s2: (name) => `ดาวประจำวัน ${name}: ดาวโรค`,
    s5Block: (name) => `ดาวประจำวัน ${name}: ห้าเหลืองเข้ากลางผัง ห้ามขึ้นบ้านใหม่หรือเปิดหน้าดินวันนี้`,
    s5: (name) => `ดาวประจำวัน ${name}: ห้าเหลือง ดาวเคราะห์ที่หนักที่สุด`,
    officer: (zh) => `วัน${officer(zh)}`,
    breaker: (off) => `${off} (月破 วันแตกของเดือน): เลี่ยงการเริ่มเรื่องสำคัญ`,
    verdict: (off, reasons) => `${off}: ${semi(reasons)}`,
    goodOfficer: (off) => `${off}: เทพประจำวันฝ่ายดี`,
    closeOfficer: (off) => `${off}: ไม่ดีสำหรับเริ่มเรื่องใหม่`,
    nothing: 'ปฏิทินบอกว่าวันนี้ไม่เหมาะกับอะไรเลย',
    yearBreaker: (b, yb) => `歲破日 วันแตกของปี: กิ่งของวัน ${b} ชงกับ ${yb} ของปี เป็นวันร้ายที่สุดในรอบปี`,
    clashBirth: (b) => `วันนี้ชงกับกิ่งปีเกิดของคุณ ${b}`,
    affliction: { y5: 'ปี 五黃', y2: 'ปี 二黑', ySanSha: 'ปี 三煞', yBreak: '歲破', m5: 'เดือน 五黃', m2: 'เดือน 二黑', mBreak: '月破' },
    afflicted: (p, what) => `${dir(p)} (${list(what)})`,
    travelAvoid: (xs) => `ทิศที่มีดาวร้าย อย่ามุ่งหน้าไป: ${semi(xs)}`,
    houseAvoid: (xs) => `อย่าเปิดหน้าดิน ซ่อมแซม หรือย้ายไปทาง: ${semi(xs)}`,
    kuaClear: (kua, ds) => `ทิศดีตามเลขกัว ${kua} ของคุณที่ไม่มีดาวร้ายในเดือนนี้: ${list(ds.map((d) => `${dir(d.p)} (${FS.mansion[d.m].zh} ${FS.mansion[d.m].en})`))}`,
    kuaNone: (kua) => `ทิศดีทุกทิศตามเลขกัว ${kua} ของคุณมีดาวร้ายทับในเดือนนี้`,
    slotsNote:
      'ยามคู่ทั้งสิบสองของวันตามเวลานาฬิกา กับดาวเหินประจำยาม (時家紫白 เดินขึ้นหลังเหมายันและเดินลงหลังครีษมายัน) ให้คะแนนจากดาวนั้นเทียบกับเรื่องที่ทำ จากยามแตก (ยามที่ชงกิ่งของวัน) และจากการชงกับปีเกิดของคุณ ไม่มีเทพประจำยามที่เชื่อถือได้ จึงไม่ได้ใช้',
    hourWhy: FS_WHY,
    hourStar: (s, why) => `${ja2(s)} ${FS_WHY[why]}`,
    hourBreaker: (b) => `ยามแตก ชงกับวัน ${b}`,
    hourClashBirth: (b) => `ชงกับปีเกิดของคุณ ${b}`,
    hourLabel: (o) => `ยาม ${o.branch} (${ANIMAL[o.branch]}) ดาว ${o.star} ${ja2(o.star)}${o.late ? ' ยาม 子 ช่วงดึก นับเป็นของวันถัดไป' : o.branch === '子' ? ' ยาม 子 ช่วงต้น' : ''}`,
  },

  ziwei: {
    palace: (n) => `${tam(n)} (${n})`,
    dayIn: (p) => `วันนี้ตกใน${p}ของคุณ (流日) ซึ่งเป็นตำหนักของเรื่องนี้`,
    dayNear: (p, main) => `วันนี้ตกใน${p}ของคุณ ซึ่งหันหน้าเข้าหาหรือหนุน${main}`,
    hua: (stem, star, h) => `ก้านวัน ${stem} ทำให้ ${star} เป็น 化${h} (${HUA[h]})`,
    jiMain: (label, main) => `${label} ใน${main}ของคุณ อุปสรรคตกตรงเรื่องนี้พอดี`,
    jiIn: (label, p) => `${label} ใน${p}ของคุณ`,
    jiNear: (label, main, from) => `${label} กดดัน${main}จาก${from}`,
    huaIn: (label, p) => `${label} ใน${p}ของคุณ`,
    luNear: (label, main) => `${label} หนุน${main}`,
    generalGood: (reasons) => `โดยรวมเป็นวันดี: ${semi(reasons)}`,
    generalCaution: (reasons) => `โดยรวมเป็นวันที่ต้องระวัง: ${semi(reasons)}`,
    hourJi: (star, palace) => `${star} 化忌 ที่${tam(palace)}ของคุณ`,
    hourHua: (star, h) => `${star} 化${h}`,
    hourPalace: (palace) => `ยามนี้อยู่ที่${tam(palace)}`,
    best: (range, gz, why) => `${range} (ยาม ${gz}: ${list(why)})`,
    noTouch: 'ไม่มีดาวแปรตัวไหนแตะเรื่องนี้',
    hourLabel: (gz, branch, palace, part) => `${hourName(gz, branch, part, 'ยาม 子 ช่วงดึก เป็นยามแรกของวันถัดไป')} ใน${palace}ของคุณ`,
    slotsNote: (palaces) =>
      `流時 ยามคู่ทั้งสิบสองของวันตามเวลานาฬิกา ให้คะแนนจากก้านของยามว่านำ 化祿 化權 หรือ 化科 มาที่${list(palaces)}ของคุณ หรือนำ 化忌 มาทับ และยามนั้นตกในตำหนักนั้นหรือไม่`,
  },

  vedic: VEDIC_GD_TH,
}
