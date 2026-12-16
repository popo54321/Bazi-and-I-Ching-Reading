// Thai words for the Good days scorers. Same shape as EN in words.ts.
// Each art keeps its own terms in its own script (六曜, 12직, 化祿, 黃道…) as the
// English does; Hindu terms are written in Thai script, as in the Hindu reading,
// and Western signs and aspects use the Thai names (ราศีเมษ, กุม, ตรีโกณ…).
// The art's settled Thai comes from its own word set: ทักษา and ฤกษ์ from
// src/systems/thai, ตำหนัก from Zi Wei, ทิศ from Nine Star Ki, ก้านฟ้า and
// กิ่งดิน from Bazi, the 12직 and holidays from src/systems/saju/almanac.th.ts.
import { thActivity } from '../almanac'
import { thaiList } from '../../i18n/thai'
import type { Branch, Element, PillarName } from '../../core/ganzhi'
import type { Role } from '../purposes'
import type { Body, Sign } from '../../astro/ephemeris'
import { DAY_PLANET_TH, S, type DayPlanet } from '../../systems/thai/thai'
import { TH as THAI } from '../../systems/thai/words.th'
import { TH as NS } from '../../systems/ninestar/words.th'
import { TH as FS } from '../../systems/flyingstars/words.th'
import { STARS, type Palace, type Rokuyo, type Star } from '../../systems/ninestar/ninestar'
import { HOLIDAY_TH, OFFICER_TH } from '../../systems/saju/almanac.th'
import { DAY_SUITS_TH } from '../../systems/numerology/texts.th'
import { PALACE_TH } from '../../systems/ziwei/texts.th'
import type { Hua, PalaceName } from '../../systems/ziwei/ziwei'
import { KARANA_NAME_TH, LUNAR_MONTH_TH, TARA_TH, VARA_TH, WEEKDAY_TH, YOGA_NAME_TH, tithiNameTh } from '../../systems/vedic/texts.th'
import { karanaName } from '../../systems/vedic/vedic'
import type { GoodDaysWords } from './words'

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

export const DAY = ['วันอาทิตย์', 'วันจันทร์', 'วันอังคาร', 'วันพุธ', 'วันพฤหัสบดี', 'วันศุกร์', 'วันเสาร์']

export const SIGN: Record<Sign, string> = {
  Aries: 'ราศีเมษ', Taurus: 'ราศีพฤษภ', Gemini: 'ราศีเมถุน', Cancer: 'ราศีกรกฎ', Leo: 'ราศีสิงห์', Virgo: 'ราศีกันย์',
  Libra: 'ราศีตุลย์', Scorpio: 'ราศีพิจิก', Sagittarius: 'ราศีธนู', Capricorn: 'ราศีมังกร', Aquarius: 'ราศีกุมภ์', Pisces: 'ราศีมีน',
}
export const MOD = { cardinal: 'จรราศี', fixed: 'สถิรราศี', mutable: 'ทวิภาวะราศี' }
export const PLANET: Record<Body, string> = {
  Sun: 'อาทิตย์', Moon: 'จันทร์', Mercury: 'พุธ', Venus: 'ศุกร์', Mars: 'อังคาร', Jupiter: 'พฤหัส', Saturn: 'เสาร์',
  Uranus: 'ยูเรนัส', Neptune: 'เนปจูน', Pluto: 'พลูโต',
} as Record<Body, string>
export const ASPECT: Record<number, string> = { 0: 'กุม', 60: 'โยค', 90: 'จตุโกณ', 120: 'ตรีโกณ', 180: 'เล็ง' }
export const TARGET = { Sun: 'ดาวอาทิตย์', Moon: 'ดาวจันทร์', Ascendant: 'ลัคนา' }
export const GLOSS: Record<string, string> = {
  Sun: 'ยศศักดิ์ ฐานะ และการติดต่อผู้ใหญ่',
  Moon: 'การเดินทาง มหาชน และเรื่องบ้าน',
  Mercury: 'การเขียน เซ็นเอกสาร ค้าขาย และส่งข่าว',
  Venus: 'ความรัก การแต่งงาน ความงาม และความสุขสบาย',
  Mars: 'การทะเลาะ ของมีคม และความรีบร้อน',
  Jupiter: 'ผลได้ กฎหมาย และโชคดี',
  Saturn: 'ความล่าช้า ภาระ และการปิดฉาก',
}
const ECLIPSE_KIND: Record<string, string> = { total: 'เต็มดวง', partial: 'บางส่วน', annular: 'วงแหวน', penumbral: 'เงามัว', hybrid: 'ผสม' }
const MONTH_SHORT = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.']

export const ROKUYO: Record<Rokuyo, string> = { 大安: 'สงบสุขใหญ่', 赤口: 'ปากแดง', 先勝: 'ชนะก่อน', 友引: 'ดึงเพื่อน', 先負: 'แพ้ก่อน', 仏滅: 'วันพระพุทธเจ้าดับ' }
export const rk = (r: Rokuyo) => `${r} (${ROKUYO[r]})`
export const dir = (p: Palace) => `ทิศ${NS.palace[p]}`
export const dirs = (ps: Palace[]) => list(ps.map(dir))
export const ROKUYO_TIME: Record<Rokuyo, string | undefined> = {
  大安: 'ได้ทั้งวัน (大安 ดีตลอดวัน)',
  先勝: 'ช่วงเช้าก่อนเที่ยง (先勝 "ใครเร็วคนนั้นชนะ")',
  友引: 'ช่วงเช้าหรือเย็น เลี่ยง 11:00–13:00 (友引)',
  先負: 'ช่วงบ่ายตั้งแต่ 14:00 (先負 "รีบแล้วแพ้")',
  赤口: 'เฉพาะ 11:00–13:00 (赤口 ดีแค่ช่วงเที่ยง)',
  仏滅: undefined,
}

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

/** The 27 nakshatras as Thai astrology writes them. */
export const NAK = [
  'อัศวินี', 'ภรณี', 'กฤตติกา', 'โรหิณี', 'มฤคศิรา', 'อารทรา', 'ปุนัพสุ', 'ปุษยะ', 'อาศเลษา', 'มาฆะ', 'ปุรพผลคุนี', 'อุตรผลคุนี', 'หัสตะ', 'จิตรา',
  'สวาตี', 'วิสาขา', 'อนุราธา', 'เชษฐา', 'มูละ', 'ปุรพาษาฒ', 'อุตราษาฒ', 'ศรวณะ', 'ธนิษฐา', 'ศตภิษัช', 'ปุรพภัทรบท', 'อุตรภัทรบท', 'เรวดี',
]
export const CHOG: Record<string, string> = { Udveg: 'อุทเวค', Chal: 'จร', Labh: 'ลาภ', Amrit: 'อมฤต', Kaal: 'กาล', Shubh: 'ศุภ', Rog: 'โรค' }
export const CHOG_GLOSS: Record<string, string> = { Udveg: 'ความกังวล', Chal: 'เคลื่อนไหว', Labh: 'ผลได้', Amrit: 'น้ำอมฤต', Kaal: 'สูญเสีย', Shubh: 'มงคล', Rog: 'เจ็บป่วย' }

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

  thai: {
    thongchai: 'วันธงชัย วันดีที่สุดของปีนี้สำหรับเริ่มงาน',
    athibodi: 'วันอธิบดี เหมาะกับรับตำแหน่งและติดต่อผู้ใหญ่',
    ubatBlock: 'วันอุบาทว์ของปีนี้ ตำราห้ามทำงานมงคล',
    ubat: 'วันอุบาทว์ของปีนี้',
    lokaBlock: 'วันโลกาวินาศ วันร้ายที่สุดของปีนี้สำหรับเริ่มสิ่งใหม่',
    loka: 'วันโลกาวินาศของปีนี้',
    goodDithi: (names) => `ดิถีดี: ${list(names)}`,
    banBlock: (names) => `วันนี้ตำราห้ามงานมงคล: ${list(names)}`,
    ban: (names) => `วันต้องห้ามตามตำรา: ${list(names)}`,
    badDithi: (names) => `ดิถีร้าย: ${list(names)}`,
    akkhaniroth: (th) => `ดิถีอัคนิโรธ วันนี้ตำราห้าม${th}`,
    kalakiniBlock: (wd) => `${DAY[wd]}เป็นวันกาลกิณีของคุณตามทักษา เลี่ยงเรื่องสำคัญทุกอย่าง`,
    kalakini: (wd) => `${DAY[wd]}เป็นวันกาลกิณีของคุณ`,
    placeServes: (wd, place) => `${DAY[wd]}เป็นวัน${place}ของคุณ (${THAI.taksa[place].en}: ${THAI.taksa[place].text}) ช่วยเรื่องนี้ได้`,
    placeGood: (wd, place) => `${DAY[wd]}เป็นวัน${place}ของคุณ (${THAI.taksa[place].en})`,
    holyPrayer: 'วันพระ วันที่ดีที่สุดสำหรับทำบุญ สวดมนต์ และไปวัด',
    holyAvoid: 'วันพระ ธรรมเนียมเลี่ยงเรื่องนี้ในวันพระ เพราะพระสงฆ์มีกิจของท่าน',
    noWedWednesday: 'ธรรมเนียมห้ามแต่งงานวันพุธ เพราะดาวพุธไม่นิ่ง แต่ชีวิตคู่ควรยั่งยืน',
    samrot7: (friday) => `สมรส 7: เลี่ยงแต่งงานวันขึ้นหรือแรม 7 ค่ำ${friday ? ' โดยเฉพาะถ้าตรงกับวันศุกร์' : ''}`,
    riangmon: 'ดิถีเรียงหมอน วันแต่งงานตามธรรมเนียม',
    noMoveSaturday: 'ธรรมเนียมห้ามขึ้นบ้านใหม่วันเสาร์',
    noHaircutWednesday: 'ธรรมเนียมห้ามตัดผมวันพุธ',
    noCremationFriday: 'ธรรมเนียมห้ามเผาศพวันศุกร์',
    phaophi15: 'เผาผี 15: เลี่ยงเผาศพวัน 15 ค่ำ',
    reukSuits: (r) => `ช่วงเช้าดวงจันทร์ให้${S.REUK_TH[r]} (${THAI.reuk[r]}) เหมาะกับเรื่องนี้`,
    reukHarsh: (r) => `ช่วงเช้าดวงจันทร์ให้${S.REUK_TH[r]} (${THAI.reuk[r]}) เป็นหนึ่งในสามฤกษ์ร้าย`,
    reukPlain: (r) => `ช่วงเช้าดวงจันทร์ให้${S.REUK_TH[r]} (${THAI.reuk[r]})`,
    best: (o) => `${o.from}–${o.to} (ยาม${o.night ? 'กลางคืน' : 'กลางวัน'}ที่ ${o.index} ดาว${DAY_PLANET_TH[o.planet]}เป็นเจ้ายาม${o.why.length ? `: ${list(o.why)}` : ''})`,
    yourPlanet: (place) => `ดาว${place}ของคุณ`,
    kalakiniPlanet: 'ดาวกาลกิณีของคุณ',
    reukName: (r) => S.REUK_TH[r],
    harsh: (r) => `${S.REUK_TH[r]} ซึ่งเป็นฤกษ์ร้าย`,
    watchLabel: (o) => `ยาม${o.night ? 'กลางคืน' : 'กลางวัน'}ที่ ${o.index} (ดาว${DAY_PLANET_TH[o.planet as DayPlanet]})${o.prevWeekday !== null ? ` ของคืน${DAY[o.prevWeekday]}` : ''}`,
    slotsNote:
      'ยามอัฐกาล กลางวันแปดยามเริ่ม 06:00 กลางคืนแปดยามเริ่ม 18:00 ยามละชั่วโมงครึ่ง แต่ละยามมีดาวเป็นเจ้ายาม ให้คะแนนจากทักษาของคุณและฤกษ์ของดวงจันทร์ ก่อน 06:00 ยังนับเป็นยามกลางคืนของวันก่อนตามแบบไทย',
  },

  western: {
    moonSuits: (s) => `เที่ยงวันดวงจันทร์อยู่${SIGN[s]} ราศีที่เหมาะกับเรื่องนี้`,
    moonMod: (s, mod) => `ดวงจันทร์อยู่${SIGN[s]} ซึ่งเป็น${MOD[mod]} (${mod === 'fixed' ? 'เหมาะกับสิ่งที่อยากให้ยั่งยืน' : mod === 'cardinal' ? 'เหมาะกับการเริ่มให้เร็ว' : 'เหมาะกับสิ่งที่อาจเปลี่ยนได้'})`,
    exaltTaurus: 'ดวงจันทร์เป็นอุจจ์ในราศีพฤษภ มั่นคงและให้ผลงอกงาม',
    homeCancer: 'ดวงจันทร์เป็นเกษตรในราศีกรกฎ',
    fallScorpio: 'ดวงจันทร์เป็นนิจในราศีพิจิก อารมณ์ลึกและเรื่องอาจกลายเป็นร้าย',
    detrCapricorn: 'ดวงจันทร์เป็นประในราศีมังกร เย็นชาและทำอะไรก็ฝืด',
    newMoon: 'วันจันทร์ดับ รอให้เห็นจันทร์เสี้ยวก่อนค่อยเริ่ม',
    waxing: (pct) => `ดวงจันทร์ข้างขึ้น (เดินมาแล้ว ${pct}% ของทางสู่วันเพ็ญ) ดีสำหรับเรื่องที่อยากให้เติบโต`,
    waning: 'ดวงจันทร์ข้างแรม เหมาะกับปิดงานมากกว่าเริ่มงาน',
    waningTreat: 'ดวงจันทร์ข้างแรม ตามตำราเป็นช่วงรักษาโรคและกำจัดสิ่งที่ไม่ต้องการ',
    fullSurgery: 'ใกล้วันเพ็ญ ตำราเก่าให้เลี่ยงการผ่าตัด (บวมและเลือดออกมากกว่าปกติ)',
    span: (from, to) => `${from}–${to ?? 'หลังเที่ยงคืน'}`,
    vocAll: (span) => `ดวงจันทร์ว่างราศีตลอดช่วงเวลาที่คุณใช้ได้ (${span}) ตำราว่าเรื่องที่เริ่มตอนนี้มักไม่เป็นผล`,
    vocPart: (span) => `ดวงจันทร์ว่างราศีช่วง ${span} อย่าเริ่มเรื่องในช่วงนั้น`,
    mercury2: 'ดาวพุธพักร์ (เดินถอยหลัง) โหรที่หาฤกษ์เลี่ยงการเซ็นสัญญา เปิดตัว ซื้อของ และวางแผนเดินทางช่วงนี้ เพราะมักล่าช้า ต้องแก้งาน และเข้าใจผิดกัน',
    mercury1: 'ดาวพุธพักร์ (เดินถอยหลัง) อาจล่าช้า ตรวจรายละเอียดซ้ำอีกรอบ',
    mercuryStation: 'ดาวพุธหยุดนิ่งเพื่อกลับทิศภายในหนึ่งวัน แผนการและการติดต่ออาจสะดุด',
    venus2: 'ดาวศุกร์พักร์ (เดินถอยหลัง) ตำราว่าไม่ใช่เวลาแต่งงานหรือผูกมัด รักเก่าและความลังเลมักกลับมา',
    venus1: 'ดาวศุกร์พักร์ (เดินถอยหลัง) ยังไม่ใช่เวลาเปลี่ยนลุคหรือซื้อของชิ้นใหญ่',
    mars: 'ดาวอังคารพักร์ (เดินถอยหลัง) ทำอะไรมักชะงักหรือย้อนกลับมาเล่นงาน เลี่ยงการผ่าตัด การทะเลาะ และการเริ่มก่อสร้างใหญ่',
    eclipse: (o) => {
      const parts = new Intl.DateTimeFormat('en-GB', { timeZone: o.tz, day: 'numeric', month: 'numeric' }).formatToParts(new Date(o.at))
      const day = parts.find((x) => x.type === 'day')?.value
      const month = Number(parts.find((x) => x.type === 'month')?.value)
      const kind = ECLIPSE_KIND[o.kind]
      return `${o.solar ? 'สุริยุปราคา' : 'จันทรุปราคา'}${kind ? kind : ''} เวลา ${o.time} วันที่ ${day} ${MONTH_SHORT[month - 1]}`
    },
    eclipseDay: (name) => `วันคราส: ${name} ตำราเลี่ยงการเริ่มเรื่องใหม่ทุกอย่างในวันคราส`,
    eclipseNear: (name) => `ไม่เกินสามวันจาก${name} เลี่ยงการเริ่มเรื่องใหม่`,
    aspect: (tone, body, angle, target) => {
      const text = `ดาว${PLANET[body]}จรทำมุม${ASPECT[angle]}กับ${TARGET[target]}กำเนิดของคุณ`
      return tone === 'help' ? `${text} ส่งผลดีต่อคุณ` : tone === 'pressure' ? `${text} วันนี้จะรู้สึกถูกกดดัน` : `${text} มีแรงเสียดทานเล็กน้อย`
    },
    best: (from, to, ruler) => `${from}–${to} (ชั่วโมง${PLANET[ruler]})`,
    slotsNote: 'ชั่วโมงดาว: กลางวันและกลางคืนแบ่งเป็นสิบสองชั่วโมงเท่ากัน นับจากดวงอาทิตย์ขึ้นและตก แต่ละชั่วโมงมีดาวครอง ให้คะแนนจากดาวนั้นเทียบกับเรื่องที่ทำ และดูว่าดวงจันทร์ว่างราศีหรือไม่',
    hourLabel: (o) => {
      const name = o.kind === 'prevNight' ? `ชั่วโมงกลางคืนที่ ${o.n} ของ${DAY[o.weekday]}` : o.kind === 'day' ? `ชั่วโมงกลางวันที่ ${o.n}` : `ชั่วโมงกลางคืนที่ ${o.n}`
      return `ชั่วโมง${PLANET[o.ruler]} (${name}${o.before ? ' เริ่มก่อนเที่ยงคืน' : ''}${o.past ? ' ต่อเลยเที่ยงคืน' : ''})`
    },
    hourSuits: (ruler) => `ดาว${PLANET[ruler]}เหมาะกับเรื่องนี้: ${GLOSS[ruler]}`,
    hourMalefic: (ruler) => `ดาว${PLANET[ruler]}เป็นบาปเคราะห์: ${GLOSS[ruler]}`,
    hourPlain: (ruler) => `ดาว${PLANET[ruler]}: ${GLOSS[ruler]}`,
    voc: 'ดวงจันทร์ว่างราศี เรื่องที่เริ่มตอนนี้มักไม่เป็นผล',
    plusVoc: (note) => `${note} แต่ดวงจันทร์ว่างราศี`,
  },

  japanese: {
    taian: (r) => `${rk(r)}: วันดีที่สุดในหกวัน ทำได้ทุกเรื่อง`,
    tomobikiFuneral: (r) => `${rk(r)}: ห้ามจัดงานศพเด็ดขาด เพราะจะ "ดึงเพื่อน" ตามผู้ตายไป`,
    tomobikiCelebration: (r) => `${rk(r)}: ดีสำหรับงานแต่งและงานฉลอง ซึ่ง "ดึงเพื่อน" มาร่วมยินดี`,
    tomobiki: (r) => `${rk(r)}: ดีช่วงเช้าและช่วงเย็น`,
    sensho: (r) => `${rk(r)}: ช่วงเช้าดี ช่วงบ่ายไม่ดี`,
    senbu: (r) => `${rk(r)}: ช่วงเช้าให้อยู่นิ่ง ๆ ช่วงบ่ายดีกว่า`,
    shakko: (r) => `${rk(r)}: ไม่ดี ยกเว้นช่วงเที่ยง (11:00–13:00)`,
    butsumetsuCelebration: (r) => `${rk(r)}: วันที่โชคร้ายที่สุดในหกวัน ไม่จัดงานแต่งและงานหมั้น`,
    butsumetsuRites: (r) => `${rk(r)}: ไม่ห้ามพิธีเกี่ยวกับผู้ล่วงลับ`,
    butsumetsu: (r) => `${rk(r)}: วันที่โชคร้ายที่สุดในหกวัน คนส่วนใหญ่เลี่ยงการเริ่มเรื่องใหม่และการย้าย`,
    mark: {
      tensha: '天赦日 วันฟ้าอภัย วันที่ดีที่สุดในปฏิทินญี่ปุ่น ฟ้าให้อภัยทุกสิ่ง เริ่มอะไรก็ดี',
      ichiryuLoan: '一粒万倍日 วันเมล็ดเดียวงอกหมื่นเท่า หนี้ที่ก่อวันนี้ก็งอกเงยด้วย จึงเลี่ยงการกู้ยืม',
      ichiryu: '一粒万倍日 วันเมล็ดเดียวงอกหมื่นเท่า สิ่งที่เริ่มวันนี้จะงอกเงย (หนี้ก็เช่นกัน อย่ากู้ยืม)',
      ichiryuFuneral: '一粒万倍日: ความโศกอาจ "งอกเงย" บางคนจึงเลี่ยงจัดงานศพวันนี้',
      fujoju: '不成就日 วันไม่สำเร็จ สิ่งที่เริ่มวันนี้มักไม่ออกดอกออกผล',
      fujojuPlain: '不成就日 วันไม่สำเร็จ',
      sanrinbo: '三隣亡 วันพินาศสามบ้าน ช่างไม่เริ่มงานก่อสร้างวันนี้ (เชื่อว่าไฟจะลามไปสามหลัง)',
      sanrinboMove: '三隣亡: วันที่ช่างก่อสร้างเลี่ยง บางคนรวมการขึ้นบ้านใหม่และการซื้อบ้านด้วย',
      tora: '寅の日 วันเสือ เสือไปได้พันลี้แล้วกลับบ้าน ดีสำหรับการเดินทางและเรื่องเงิน',
      toraWedding: '寅の日 วันเสือ เลี่ยงงานแต่ง (เจ้าสาวอาจ "กลับบ้าน")',
      toraFuneral: '寅の日 วันเสือ เลี่ยงงานศพ (ความตายอาจ "กลับมา")',
      miWedding: '巳の日: บางคนเลี่ยงงานแต่ง เพราะเทพีเบ็นไซเท็นขี้หึง',
    },
    mi: (strong) => `${strong ? '己巳の日' : '巳の日'} วันงูของเทพีเบ็นไซเท็น ดีสำหรับเรื่องเงินและศิลปะ${strong ? ' และเป็นวันที่แรงที่สุด (มาทุก 60 วัน)' : ''}`,
    starSupports: (star, mine) => `ดาวประจำวัน ${star} หนุนดาวประจำตัว ${mine} ของคุณ`,
    starSame: (star) => `ดาวประจำวัน ${star} เป็นธาตุเดียวกับดาวประจำตัวของคุณ`,
    starControls: (star, mine) => `ดาวประจำวัน ${star} ข่มดาวประจำตัว ${mine} ของคุณ วันนี้จะรู้สึกกดดัน`,
    noDirection: 'ปีนี้และเดือนนี้ไม่มีทิศไหนดีกับคุณทั้งสองชั้น ถ้าย้ายตอนนี้จะขัดกับเก้าดาว',
    moveDirections: (ps) => `ทิศดีสำหรับย้ายไป (ปี เดือน และวันตรงกันหมด): ${dirs(ps)}`,
    yearMonthDirections: (ps) => `ทิศดีของปีนี้และเดือนนี้: ${dirs(ps)} (แต่ไม่ดีในวันนี้เอง)`,
    travelDirections: (ps) => `ทิศดีสำหรับเดินทางไปวันนี้: ${dirs(ps)}`,
    rokuyoTime: ROKUYO_TIME,
    best: (r, heads) => `${ROKUYO_TIME[r]}${heads ? ` มุ่งไป${dirs(heads)}` : ''}`,
    rokuyoHours: {
      大安: ['大安: ดีตลอดวัน'],
      先勝: ['先勝: ก่อนเที่ยงเป็นช่วงดี', '先勝: ต้นบ่าย ก่อนถึงช่วงร้าย', '先勝: ช่วงบ่ายที่ไม่ดี', '先勝: ช่วงเย็น พ้นช่วงร้ายแล้ว'],
      友引: ['友引: กลางคืนและช่วงเช้าเป็นช่วงดี', '友引: ช่วงเที่ยงไม่ดี', '友引: ระหว่างเที่ยงกับเย็น', '友引: ช่วงเย็นและกลางคืนเป็นช่วงดี'],
      先負: ['先負: ก่อนเที่ยงไม่ดี', '先負: ต้นบ่าย เริ่มกลับมาดี', '先負: ช่วงบ่ายและเย็นเป็นช่วงดี'],
      仏滅: ['仏滅: ไม่ดีตลอดวัน'],
      赤口: ['赤口: ไม่ดี นอกจากช่วงเที่ยง', '赤口: ดีเฉพาะช่วงเที่ยง', '赤口: ไม่ดี นอกจากช่วงเที่ยง'],
    },
    tomobikiFuneralHour: '友引: ห้ามจัดงานศพไม่ว่ายามไหน',
    butsumetsuRitesHour: '仏滅: ไม่ห้ามพิธีเกี่ยวกับผู้ล่วงลับ',
    kokuLabel: (k, part) => {
      const name = `${'子丑寅卯辰巳午未申酉戌亥'[k]}の刻 (ยาม${ANIMAL_LIST[k]})`
      return part === 'night' ? `${name} เริ่ม 23:00 ของคืนก่อน` : part === 'on' ? `${name} ถึง 01:00` : part === 'first' ? `${name} ช่วงแรก` : part === 'second' ? `${name} ช่วงหลัง` : name
    },
    slotsNote: (r) => `刻 ทั้งสิบสองของวัน (ช่วงละสองชั่วโมงตามนาฬิกา) ให้คะแนนตามช่วงดีร้ายของ ${rk(r)} ตามธรรมเนียม`,
  },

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

  numerology: {
    name: (who, label) => `เลข${who === 'Personal' ? 'วันส่วนตัว' : 'วันสากล'} ${label}`,
    master: (name, master) => `${name}: วันเลขมาสเตอร์ที่เหมาะกับเรื่องนี้${master === 11 ? ' (แรงบันดาลใจและการหยั่งรู้)' : ' (สร้างสิ่งที่อยู่ได้นาน)'}`,
    best: (name, n) => `${name}: เหมาะกับ${DAY_SUITS_TH[n].suits} เป็นเลขที่ดีที่สุดสำหรับเรื่องนี้`,
    good: (name, n) => `${name}: เหมาะกับ${DAY_SUITS_TH[n].suits}`,
    poor: (name, n) => `${name}: ไม่ค่อยเข้ากับเรื่องนี้ เลขนี้เหมาะกับ${DAY_SUITS_TH[n].suits}มากกว่า และเตือนเรื่อง${DAY_SUITS_TH[n].avoid}`,
    mine: (lp) => `เลขวันส่วนตัวตรงกับเลขเส้นทางชีวิต ${lp} ของคุณ วันนี้จะรู้สึกเป็นวันของตัวเอง`,
    test: (ch) => `เลขวันส่วนตัวตรงกับเลขบททดสอบ ${ch} ที่คุณกำลังเจออยู่ บทเรียนนั้นมักโผล่มาวันนี้`,
    year9: 'คุณอยู่ในปีส่วนตัว 9 ปีของการปิดงานมากกว่าการตั้งต้น เรื่องใหม่ให้ทำแต่เล็ก ๆ ไปจนถึงมกราคม',
    year1: 'คุณอยู่ในปีส่วนตัว 1 จุดเริ่มของรอบเก้าปีใหม่ ดีสำหรับการเริ่มต้น',
    month: (label) => `เลขเดือนส่วนตัว ${label} ของคุณก็เหมาะกับเรื่องนี้`,
    slotsNote: 'ศาสตร์ตัวเลขดูทั้งวัน ไม่แบ่งเป็นชั่วโมง เลขวันส่วนตัวและเลขวันสากลใช้ได้ตั้งแต่เที่ยงคืนถึงเที่ยงคืน',
  },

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

  vedic: {
    tithi: (shukla, t) => `${shukla ? 'ศุกลปักษ์' : 'กฤษณปักษ์'} ${tithiNameTh(t)}`,
    amavasyaRite: 'อมาวสยา (วันจันทร์ดับ) วันทำพิธีให้บรรพบุรุษ',
    amavasya: 'อมาวสยา (วันจันทร์ดับ) ไม่เริ่มเรื่องใหม่',
    rikta: (tn) => `${tn} เป็นดิถีริกตา (ดิถีว่าง) เลี่ยงการเริ่มงานมงคล`,
    goodTithi: (tn) => `${tn}: ดิถีดี`,
    lateWaning: (tn) => `${tn}: ปลายข้างแรม กำลังอ่อนสำหรับงานแต่งและขึ้นบ้านใหม่`,
    ekadashi: 'เอกาทศี วันถือศีลอดและบูชา',
    purnima: 'ปูรณิมา (วันเพ็ญ) วันศักดิ์สิทธิ์สำหรับบูชา',
    sankranti: 'สงกรานต์ (ดวงอาทิตย์ย้ายราศีวันนี้) ตำราเลี่ยงในการหาฤกษ์',
    nakClass: { fixed: 'คงที่ (ธรุวะ)', movable: 'เคลื่อนไหว (จร)', fierce: 'ดุร้าย (อุคระ)', mixed: 'ผสม (มิศระ)', swift: 'ว่องไว (กษิประ)', soft: 'อ่อนโยน (มฤทุ)', sharp: 'แหลมคม (ตีกษณะ)' },
    nak: (n, cls) => `นักษัตร${NAK[n]} กลุ่ม${TH.vedic.nakClass[cls]}`,
    nakSuits: (nn) => `ดวงจันทร์อยู่${nn} ตำราว่าเหมาะกับเรื่องนี้`,
    nakAvoid: (nn) => `ดวงจันทร์อยู่${nn} ตำราเลี่ยงสำหรับงานอ่อนโยนและงานมงคล`,
    nakPlain: (nn) => `ดวงจันทร์อยู่${nn}`,
    nakMoves: (n, time) => `ย้ายเข้านักษัตร${NAK[n]} เวลา ${time}`,
    beneficDay: (wd) => `${WEEKDAY_TH[wd]} (${VARA_TH[wd]}) วันของดาวศุภเคราะห์`,
    harshDay: (wd) => `${WEEKDAY_TH[wd]} (${VARA_TH[wd]}) วันของดาวบาปเคราะห์ ไม่เหมาะกับเริ่มงานมงคล`,
    loanTuesday: 'วันอังคาร (มังคลวาร) ธรรมเนียมว่ากู้เงินวันอังคารแล้วใช้คืนยาก',
    repayTuesday: 'วันอังคาร (มังคลวาร) ธรรมเนียมว่าใช้หนี้วันอังคารแล้วหนี้จะไม่กลับมาอีก',
    noHaircut: (wd) => `ตามตำราเกษากรรม ห้ามตัดผม${WEEKDAY_TH[wd]}`,
    mahapata: (y) => `โยค${YOGA_NAME_TH[y]}: หนึ่งในสองโยคร้ายใหญ่ (มหาปาตะ) ไม่ใช้หาฤกษ์เลย`,
    badYoga: (y) => `โยค${YOGA_NAME_TH[y]}ตอนอาทิตย์ขึ้น นับเป็นโยคไม่ดี`,
    goodYoga: (y) => `โยค${YOGA_NAME_TH[y]}: โยคมงคล`,
    vishti: (from, to) => `กรณะวิษฏิ (ภัทรา) ${from}–${to ?? 'หลังเที่ยงคืน'}: ห้ามทำงานมงคลในช่วงนั้น`,
    taraGood: (tara, birthNak) => `ตาราพละ: ${TARA_TH[tara].name} (${TARA_TH[tara].en}) นับจากนักษัตรเกิด${NAK[birthNak]}ของคุณ ${TARA_TH[tara].text}`,
    taraBad: (tara) => `ตาราพละ: ${TARA_TH[tara].name} (${TARA_TH[tara].en}) นับจากนักษัตรเกิดของคุณ ${TARA_TH[tara].text}`,
    taraNeutral: (tara) => `ตาราพละ: ${TARA_TH[tara].name} (${TARA_TH[tara].en}) ${TARA_TH[tara].text}`,
    chandrashtamaBlock: 'จันทราษฏมะ: ดวงจันทร์อยู่ราศีที่ 8 จากดวงจันทร์กำเนิดของคุณ ช่วงที่อ่อนไหวที่สุดของเดือน',
    chandrashtama: 'จันทราษฏมะ: ดวงจันทร์อยู่ราศีที่ 8 จากดวงจันทร์กำเนิดของคุณ',
    cbGood: (house) => `จันทรพละ: ดวงจันทร์อยู่ราศีที่ ${house} จากดวงจันทร์กำเนิดของคุณ เป็นดวงจันทร์ที่มีกำลังสำหรับคุณ`,
    cbBad: (house) => `จันทรพละ: ดวงจันทร์อ่อนกำลัง (ราศีที่ ${house} จากดวงจันทร์กำเนิดของคุณ)`,
    kharmas: (dhanu) => `ขรมาส: ดวงอาทิตย์อยู่${dhanu ? 'ราศีธนู' : 'ราศีมีน'} เดือนที่ไม่จัดงานแต่งและขึ้นบ้านใหม่`,
    chaturmas: (m) => `จาตุรมาส (${LUNAR_MONTH_TH[m]}): ช่วงเทพบรรทม ตั้งแต่เทวศยนีถึงประโพธินีเอกาทศี งานแต่งและขึ้นบ้านใหม่ต้องรอ`,
    adhika: (m) => `อธิกมาส (เดือนแทรก) ${LUNAR_MONTH_TH[m]}: เลี่ยงงานพิธีในเดือนแทรก`,
    shukraAsta: 'ศุกร์อัสตะ: ดาวศุกร์อยู่ใกล้ดวงอาทิตย์เกินไป ไม่จัดงานแต่งและขึ้นบ้านใหม่',
    guruAsta: 'คุรุอัสตะ: ดาวพฤหัสบดีอยู่ใกล้ดวงอาทิตย์เกินไป ไม่จัดงานแต่งและขึ้นบ้านใหม่',
    panchakaFuneral: 'ปัญจกะ: ดวงจันทร์อยู่ราศีกุมภ์หรือมีน ถ้าเผาศพตอนนี้ต้องทำพิธีแก้ด้วยหุ่นห้าตัว',
    panchakaBed: (bed) => `ปัญจกะ: ห้าม${bed ? 'ทำหรือตั้งเตียง' : 'มุงหลังคา'}ขณะดวงจันทร์อยู่ราศีกุมภ์หรือมีน`,
    panchakaSouth: 'ปัญจกะ: อย่าออกเดินทางไปทางทิศใต้',
    best: (o) => `${o.from}–${o.to}${o.abhijit === 'is' ? ' (อภิชิตมุหูรตะ)' : o.abhijit === 'takes' ? ' รวมช่วงอภิชิตมุหูรตะ' : ''} พ้นราหูกาล ${o.rahuFrom}–${o.rahuTo}${o.bhadra ? ' และภัทรา' : ''}`,
    panchang: (o) => `ปัญจางค์ตอนอาทิตย์ขึ้น (${o.sunrise}): ${o.tithi} นักษัตร${NAK[o.nak]} โยค${YOGA_NAME_TH[o.yoga]} กรณะ${KARANA_NAME_TH[karanaName(o.karana)] ?? ''}`,
    slotsNote:
      'โจฆฑิยะกลางวันและกลางคืน (อย่างละแปดช่วง นับจากอาทิตย์ขึ้นและอาทิตย์ตก ตามปัญจางค์อินเดียเหนือส่วนใหญ่) ราหูกาล ยมคัณฑะ คุลิกกาล และวิษฏิ (ภัทรา) ถือเป็นช่วงไม่ดี อภิชิตมุหูรตะเป็นช่วงดี ก่อนอาทิตย์ขึ้นยังนับเป็นกลางคืนของวันฮินดูก่อนหน้า',
    chog: (name) => `โจฆฑิยะ${CHOG[name] ?? ''} (${CHOG_GLOSS[name] ?? ''})`,
    chogNote: {
      amrit: 'โจฆฑิยะที่ดีที่สุด ทำได้ทุกงาน',
      shubh: 'มงคล ดีสำหรับงานพิธีและการเริ่มงาน',
      labh: 'ผลได้ ดีสำหรับธุรกิจและการเรียน',
      chalGood: 'เคลื่อนไหว เป็นช่วงสำหรับการเดินทาง',
      chal: 'เคลื่อนไหว กลาง ๆ เหมาะกับการเดินทางที่สุด',
      udvegGov: 'ความกังวล แต่ถือว่าดีสำหรับติดต่อราชการ',
      udveg: 'ความกังวล เลี่ยงการเริ่มงานใหม่',
      kaal: 'สูญเสีย เลี่ยงการเริ่มงานใหม่',
      rog: 'เจ็บป่วย เลี่ยงการเริ่มงานใหม่',
    },
    whose: (vara, night) => (vara !== null ? ` กลางคืนของ${WEEKDAY_TH[vara]}` : night ? ' กลางคืน' : ''),
    bar: {
      rahu: { name: 'ราหูกาล', note: 'ช่วงของราหู ไม่เริ่มเรื่องใหม่' },
      yama: { name: 'ยมคัณฑะ', note: 'ช่วงของพระยม ไม่เริ่มเรื่องใหม่' },
      gulika: { name: 'คุลิกกาล', note: 'ช่วงของคุลิกะ (โอรสของดาวเสาร์) เลี่ยงการเริ่มเรื่องใหม่' },
      vishti: { name: 'วิษฏิ (ภัทรา)', note: 'กรณะวิษฏิ ห้ามทำงานมงคล' },
    },
    barJoin: (names) => names.join(' + '),
    abhijit: 'อภิชิตมุหูรตะ',
    abhijitNote: 'มุหูรตะแห่งชัยชนะตอนเที่ยงวัน เริ่มอะไรก็ดี',
  },
}
