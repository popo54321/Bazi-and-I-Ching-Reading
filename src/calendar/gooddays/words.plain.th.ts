// ภาษาไทยแบบเข้าใจง่ายสำหรับหน้าหาฤกษ์ (ROADMAP 8e). Same shape as TH in words.th.ts: every
// reason, note and label leads with everyday Thai, and the art's own term follows after the
// TERM mark (term.ts) for the screen to show in small grey type. Entries left as TH were
// plain already. Today and the other pages keep using TH, so their text does not change.
import type { Branch, PillarName } from '../../core/ganzhi'
import type { Role } from '../purposes'
import { DAY_PLANET_TH, S } from '../../systems/thai/thai'
import { TH as THAI } from '../../systems/thai/words.th'
import type { Rokuyo, Star } from '../../systems/ninestar/ninestar'
import { HOLIDAY_TH, OFFICER_TH } from '../../systems/saju/almanac.th'
import { DAY_SUITS_TH } from '../../systems/numerology/texts.th'
import type { Hua, PalaceName } from '../../systems/ziwei/ziwei'
import { KARANA_NAME_TH, LUNAR_MONTH_TH, TARA_TH, WEEKDAY_TH, YOGA_NAME_TH, tithiNameTh } from '../../systems/vedic/texts.th'
import { karanaName } from '../../systems/vedic/vedic'
import type { FsMansion, GoodDaysWords, NakClass } from './words'
import { ANIMAL, ANIMAL_LIST, ASPECT, CHOG, CHOG_GLOSS, DAY, EL, FS_NAME, GLOSS, MOD, NAK, PLANET, ROKUYO, SIGN, SON_DIR, TARGET, TH, act, acts, dirs, god, ja2, ko, list, officer } from './words.th'
import { addTerm, joinTermed, pt, termOf, textOf, withTerm } from './term'

const rk = (r: Rokuyo) => `${r} (${ROKUYO[r]})`
const godTerm = (lucky: boolean, g: string) => `${lucky ? '黃道 ทางเหลือง' : '黑道 ทางดำ'} ${god(g)}`
const ziPart = (branch: Branch, part: -1 | 0 | 1, late: string) => (part === 1 ? ` ${late}` : branch === '子' ? ' ช่วงต้น' : '')

const ROLE: Record<Role, string> = { Wealth: 'เรื่องเงิน', Output: 'ไอเดียและผลงาน', Influence: 'ตำแหน่งและอำนาจ', Resource: 'คนช่วยเหลือและการเรียนรู้', Companion: 'เพื่อนและพวกพ้อง' }
const PILLAR: Record<PillarName, string> = { year: 'ปีเกิด', month: 'เดือนเกิด', day: 'วันเกิด', hour: 'เวลาเกิด' }
const MOD_WORD = { cardinal: 'เหมาะกับเรื่องที่อยากเริ่มให้เร็ว', fixed: 'เหมาะกับเรื่องที่อยากให้อยู่ยาว', mutable: 'เหมาะกับเรื่องที่อาจเปลี่ยนได้' }
const MANSION: Record<FsMansion, string> = { shengQi: 'ความสำเร็จ', tianYi: 'สุขภาพ', yanNian: 'ความสัมพันธ์', fuWei: 'ความสงบ' }
const MANSION_ZH: Record<FsMansion, string> = { shengQi: '生氣', tianYi: '天醫', yanNian: '延年', fuWei: '伏位' }
/** ตำหนักจื่อเวยในชื่อเรื่องที่ดูแล */
export const PALACE_PLAIN_TH: Record<PalaceName, string> = {
  命宮: 'ตัวคุณเอง', 兄弟: 'พี่น้องและเพื่อนร่วมงาน', 夫妻: 'ความรักและคู่ครอง', 子女: 'ลูก', 財帛: 'เงิน', 疾厄: 'สุขภาพ',
  遷移: 'การเดินทางและชีวิตนอกบ้าน', 交友: 'เพื่อนและคนช่วยงาน', 官祿: 'การงาน', 田宅: 'บ้านและที่ดิน', 福德: 'ความสบายใจ', 父母: 'พ่อแม่',
}
const HUA_PLAIN: Record<Hua, string> = { 祿: 'โชคลาภ', 權: 'อำนาจ', 科: 'ชื่อเสียง', 忌: 'อุปสรรค' }
const NAK_PLAIN: Record<NakClass, string> = { fixed: 'มั่นคง', movable: 'เคลื่อนไหว', fierce: 'ดุ', mixed: 'ผสม', swift: 'ว่องไว', soft: 'อ่อนโยน', sharp: 'แข็งกร้าว' }
const FS_WHY = {
  ruling: 'ดาวที่ดีที่สุดของยุคนี้',
  white: 'ดาวขาวที่ให้โชค',
  scholarGood: 'หนุนการเรียนและความรัก ดีกับเรื่องนี้',
  scholar: 'ดาวอ่อนโยนที่หนุนการเรียน',
  quarrel: 'ทำให้ทะเลาะกันง่าย',
  robbery: 'ระวังเสียเงินและของหาย',
  sickness: 'ระวังเจ็บป่วย',
  five: 'ดาวร้ายที่สุด',
}
const ROKUYO_TIME: Record<Rokuyo, string | undefined> = { 大安: 'ได้ทั้งวัน', 先勝: 'ช่วงเช้าก่อนเที่ยง', 友引: 'ช่วงเช้าหรือเย็น เลี่ยง 11:00–13:00', 先負: 'ช่วงบ่ายตั้งแต่ 14:00', 赤口: 'เฉพาะ 11:00–13:00', 仏滅: undefined }
/** "先勝: ก่อนเที่ยงเป็นช่วงดี" → คำไทยนำ ชื่อ 六曜 เป็นคำศัพท์ */
const splitHead = (s: string) => {
  const i = s.indexOf(': ')
  return i < 0 ? s : withTerm(s.slice(i + 2), s.slice(0, i))
}
const mapHours = (r: Record<Rokuyo, string[]>) => Object.fromEntries(Object.entries(r).map(([k, xs]) => [k, xs.map(splitHead)])) as Record<Rokuyo, string[]>
const reukText = (r: S.ReukGroup) => THAI.reuk[r].replace(/^ฤกษ์ของ\S+\s*/, '')
/** Korean holidays that HOLIDAY_TH does not name. */
const HOLIDAY_MORE: Record<string, string> = { 섣달그믐: 'วันสิ้นปีตามจันทรคติ (วันหยุด)', 동지: 'วันเหมายัน (กินโจ๊กถั่วแดง)', 한식: 'วันฮันชิก (กินอาหารเย็น ไปไหว้หลุมศพ)' }
const holidayName = (h: { ko: string; en: string }) => HOLIDAY_TH[h.ko] ?? HOLIDAY_MORE[h.ko] ?? h.en
const BAD_DIRS = 'ทิศที่มีดาวร้าย: 五黃 二黑 三煞 歲破 月破'

export const PLAIN_TH: GoodDaysWords = {
  ...TH,
  comma: (xs) => withTerm(list(xs.map(textOf)), ...xs.map(termOf)),
  semi: (xs) => joinTermed(xs, ' · '),

  chinese: {
    ...TH.chinese,
    pathHour: (lucky, g) => withTerm(lucky ? 'ยามดีตามปฏิทินจีน' : 'ยามไม่ดีตามปฏิทินจีน', godTerm(lucky, g)),
    clashDay: withTerm('ขัดกับตัววันเอง', '日破'),
    clashMyDay: (b) => withTerm('ขัดกับดวงเกิดของคุณ', `ชงกิ่งวัน ${b}`),
    clashMyYear: (b) => withTerm('ขัดกับปีเกิดของคุณ', `ชงกิ่งปี ${b}`),
    hourLabel: (stem, branch, part) => withTerm(`ยาม${ANIMAL[branch]}${ziPart(branch, part, 'ช่วงดึก นับเป็นของวันถัดไป')}`, `${stem}${branch}`),
    bestWhy: (f) => [
      ...(f.lucky ? [withTerm('ยามดี', `黃道 ${god(f.god)}`)] : []),
      ...(f.fits.length ? [`เหมาะกับ${acts(f.fits)}`] : []),
      ...(f.el ? [`ธาตุ${EL[f.el]}ของยามนี้ช่วยคุณ`] : []),
    ],
    best: (range, gz, why) => withTerm(`${range}${why.length ? `: ${list(why.map(textOf))}` : ''}`, `ยาม ${gz}`, ...why.map(termOf)),
    slotsNote: (chart) => withTerm(`แบ่งวันเป็นช่วงละสองชั่วโมง ให้คะแนนจากยามดียามร้ายในปฏิทินจีน${chart ? ' และดวงเกิดของคุณ' : ''}`, '時辰 ยามทางเหลืองและทางดำ'),
    dayPillar: () => '',
    day: (f) => {
      const reasons: string[] = []
      const warnings: string[] = []
      if (f.nothing) warnings.push(withTerm('ปฏิทินจีนว่าวันนี้ไม่เหมาะกับเรื่องสำคัญเลย', '诸事不宜'))
      if (f.suits.length) reasons.push(withTerm(`ปฏิทินจีนว่าวันนี้เหมาะกับ${acts(f.suits)}`, `宜 ${f.suits.join(' ')}`))
      if (f.avoid.length) warnings.push(withTerm(`ปฏิทินจีนให้เลี่ยง${acts(f.avoid)}วันนี้`, `忌 ${f.avoid.join(' ')}`))
      if (f.yellow) reasons.push(withTerm('วันดีตามปฏิทินจีน', godTerm(true, f.god)))
      else warnings.push(withTerm('วันไม่ดีตามปฏิทินจีน', godTerm(false, f.god)))
      const off = `建除 ${officer(f.officer)}`
      if (f.officerGood === true) reasons.push(withTerm('ในรอบสิบสองวันของปฏิทิน วันนี้เป็นวันดี', off))
      else if (f.officerGood === false) warnings.push(withTerm('ในรอบสิบสองวันของปฏิทิน วันนี้เป็นวันอ่อน ไม่ดีกับการเริ่มเรื่องใหม่', off))
      if (f.mansion) reasons.push(withTerm('กลุ่มดาวประจำวันนี้เป็นกลุ่มดี', `二十八宿 ${f.mansion}`))
      const p = f.person
      if (p) {
        if (p.clashDay) warnings.push(withTerm('วันนี้ขัดกับวันเกิดของคุณ ไม่ดีกับตัวคุณเอง', `ชงกิ่งวัน ${p.day} (破日 ของคุณ)`))
        if (p.clashYear) warnings.push(withTerm('วันนี้ขัดกับปีเกิดของคุณ (ปีนักษัตรของคุณ)', `ชงกิ่งปี ${p.year}`))
        const note = (n: (typeof p.notes)[number]) =>
          n.kind === 'el'
            ? withTerm(`ธาตุ${EL[n.el]}ของวัน${n.good ? 'ช่วยคุณ' : 'ไม่ดีกับคุณ'}`, n.what === 'stem' ? 'ก้านฟ้าของวัน' : 'กิ่งดินของวัน')
            : withTerm(`ขัดกับ${list(n.with.map((x) => PILLAR[x]))}ของคุณ`, n.zh)
        if (p.verdict === 'favourable') reasons.push(pt`วันนี้เข้ากับดวงเกิดของคุณ: ${PLAIN_TH_COMMA(p.notes.filter((n) => n.kind === 'el' && n.good).map(note))}`)
        if (p.verdict === 'challenging') warnings.push(pt`วันนี้ไม่ค่อยเข้ากับดวงเกิดของคุณ: ${PLAIN_TH_COMMA(p.notes.map(note))}`)
        for (const h of p.harmony) reasons.push(withTerm('วันนี้เข้ากันได้ดีกับวันเกิดของคุณ', h.zh))
        if (p.helps.length) reasons.push(withTerm(`วันนี้นำ${list(p.helps.map((r) => ROLE[r]))}มา ช่วยเรื่องที่จะทำ`, '十神 สิบเทพ'))
      }
      return { reasons, warnings }
    },
  },

  thai: {
    ...TH.thai,
    thongchai: withTerm('วันในสัปดาห์ที่ดีที่สุดของปีนี้ เหมาะกับการเริ่มงาน', 'วันธงชัย'),
    athibodi: withTerm('เหมาะกับรับตำแหน่ง และติดต่อเจ้านายหรือผู้ใหญ่', 'วันอธิบดี'),
    ubatBlock: withTerm('วันร้ายประจำปีนี้ ตำราห้ามจัดงานแต่ง เปิดกิจการ และงานมงคลอื่น', 'วันอุบาทว์'),
    ubat: withTerm('วันร้ายประจำปีนี้', 'วันอุบาทว์'),
    lokaBlock: withTerm('วันที่ร้ายที่สุดของปีนี้สำหรับเริ่มเรื่องใหม่', 'วันโลกาวินาศ'),
    loka: withTerm('วันไม่ดีประจำปีนี้', 'วันโลกาวินาศ'),
    goodDithi: (names) => withTerm('ค่ำนี้เป็นวันดีตามตำรา', `ดิถี ${list(names)}`),
    banBlock: (names) => withTerm('ตำราห้ามจัดงานมงคลในค่ำนี้', list(names)),
    ban: (names) => withTerm('ค่ำนี้ตำราห้ามไว้', list(names)),
    badDithi: (names) => withTerm('ค่ำนี้ไม่ดีตามตำรา', `ดิถี ${list(names)}`),
    akkhaniroth: (th) => withTerm(`ตำราห้าม${th}ในวันนี้`, 'ดิถีอัคนิโรธ'),
    kalakiniBlock: (wd) => withTerm(`${DAY[wd]}เป็นวันอัปมงคลของคนที่เกิดวันเดียวกับคุณ เลี่ยงเรื่องสำคัญทุกอย่าง`, 'วันกาลกิณี ตามทักษา'),
    kalakini: (wd) => withTerm(`${DAY[wd]}เป็นวันอัปมงคลของคุณ`, 'วันกาลกิณี'),
    placeServes: (wd, place) => withTerm(`${DAY[wd]}ให้${THAI.taksa[place].text}กับคุณ ช่วยเรื่องนี้ได้`, `วัน${place} ตามทักษา`),
    placeGood: (wd, place) => withTerm(`${DAY[wd]}เป็นวันดีของคุณ (${THAI.taksa[place].en})`, `วัน${place} ตามทักษา`),
    samrot7: (friday) => withTerm(`เลี่ยงแต่งงานวันขึ้นหรือแรม 7 ค่ำ${friday ? ' โดยเฉพาะถ้าตรงกับวันศุกร์' : ''}`, 'สมรส 7'),
    riangmon: withTerm('วันแต่งงานตามธรรมเนียม', 'ดิถีเรียงหมอน'),
    phaophi15: withTerm('เลี่ยงเผาศพวัน 15 ค่ำ', 'เผาผี 15'),
    reukSuits: (r) => withTerm(`ดวงจันทร์ช่วงเช้าเข้ากับเรื่องนี้ ${reukText(r)}`, S.REUK_TH[r]),
    reukHarsh: (r) => withTerm(`ดวงจันทร์ช่วงเช้าอยู่ตำแหน่งร้าย ${reukText(r)}`, `${S.REUK_TH[r]} ฤกษ์ร้าย`),
    reukPlain: (r) => withTerm(`ดวงจันทร์ช่วงเช้า ${reukText(r)}`, S.REUK_TH[r]),
    best: (o) =>
      withTerm(`${o.from}–${o.to}${o.why.length ? `: ${list(o.why.map(textOf))}` : ''}`, `ยามอัฐกาล ยาม${o.night ? 'กลางคืน' : 'กลางวัน'}ที่ ${o.index} ดาว${DAY_PLANET_TH[o.planet]}`, ...o.why.map(termOf)),
    yourPlanet: (place) => withTerm(`ดาวประจำช่วงนี้ดีกับคุณ (${THAI.taksa[place].en})`, `ดาว${place}`),
    kalakiniPlanet: withTerm('ดาวประจำช่วงนี้เป็นดาวอัปมงคลของคุณ', 'ดาวกาลกิณี'),
    reukName: (r) => withTerm(`ดวงจันทร์${reukText(r).split(' ')[0]}`, S.REUK_TH[r]),
    harsh: (r) => withTerm('ดวงจันทร์อยู่ตำแหน่งร้าย', `${S.REUK_TH[r]} ฤกษ์ร้าย`),
    watchLabel: (o) =>
      withTerm(`ช่วง${o.night ? 'กลางคืน' : 'กลางวัน'}ที่ ${o.index}${o.prevWeekday !== null ? ` ของคืน${DAY[o.prevWeekday]}` : ''}`, `ยาม${o.night ? 'กลางคืน' : 'กลางวัน'} ดาว${DAY_PLANET_TH[o.planet]}`),
    slotsNote: withTerm(
      'แบ่งวันเป็นช่วงละชั่วโมงครึ่ง กลางวันแปดช่วงเริ่ม 06:00 กลางคืนแปดช่วงเริ่ม 18:00 ให้คะแนนแต่ละช่วงจากวันเกิดของคุณและดวงจันทร์ ก่อน 06:00 ยังนับเป็นคืนของวันก่อนตามแบบไทย',
      'ยามอัฐกาล ทักษา ฤกษ์',
    ),
  },

  western: {
    ...TH.western,
    moonMod: (s, mod) => withTerm(`ดวงจันทร์อยู่${SIGN[s]} ${MOD_WORD[mod]}`, MOD[mod]),
    exaltTaurus: withTerm('ดวงจันทร์มีกำลังมากที่สุดในราศีพฤษภ มั่นคงและให้ผลงอกงาม', 'อุจจ์'),
    homeCancer: withTerm('ดวงจันทร์อยู่ราศีกรกฎซึ่งเป็นบ้านของตัวเอง มีกำลังดี', 'เกษตร'),
    fallScorpio: withTerm('ดวงจันทร์อ่อนกำลังในราศีพิจิก อารมณ์ลึก เรื่องอาจกลายเป็นร้าย', 'นิจ'),
    detrCapricorn: withTerm('ดวงจันทร์ไม่สบายตัวในราศีมังกร เย็นชาและทำอะไรก็ฝืด', 'ประ'),
    vocAll: (span) => withTerm(`ตลอดช่วงที่คุณใช้ได้ (${span}) ดวงจันทร์ไม่ทำมุมกับดาวใดอีกก่อนย้ายราศี ตำราว่าเรื่องที่เริ่มตอนนี้มักไม่เป็นผล`, 'ดวงจันทร์ว่างราศี'),
    vocPart: (span) => withTerm(`อย่าเริ่มเรื่องช่วง ${span} เพราะดวงจันทร์ไม่ทำมุมกับดาวใด`, 'ดวงจันทร์ว่างราศี'),
    mercury2: withTerm('ดาวพุธดูเหมือนเดินถอยหลัง โหรเลี่ยงการเซ็นสัญญา เปิดตัว ซื้อของ และวางแผนเดินทางช่วงนี้ เพราะมักล่าช้า ต้องแก้งาน และเข้าใจผิดกัน', 'ดาวพุธพักร์'),
    mercury1: withTerm('ดาวพุธดูเหมือนเดินถอยหลัง อาจล่าช้า ตรวจรายละเอียดซ้ำอีกรอบ', 'ดาวพุธพักร์'),
    mercuryStation: withTerm('ดาวพุธกำลังจะกลับทิศ แผนและการติดต่ออาจสะดุด', 'ดาวพุธหยุดนิ่ง'),
    venus2: withTerm('ดาวศุกร์ดูเหมือนเดินถอยหลัง ตำราว่ายังไม่ใช่เวลาแต่งงานหรือผูกมัด รักเก่าและความลังเลมักกลับมา', 'ดาวศุกร์พักร์'),
    venus1: withTerm('ดาวศุกร์ดูเหมือนเดินถอยหลัง ยังไม่ใช่เวลาเปลี่ยนลุคหรือซื้อของชิ้นใหญ่', 'ดาวศุกร์พักร์'),
    mars: withTerm('ดาวอังคารดูเหมือนเดินถอยหลัง ทำอะไรมักชะงักหรือย้อนกลับมาเล่นงาน เลี่ยงการผ่าตัด การทะเลาะ และการเริ่มก่อสร้างใหญ่', 'ดาวอังคารพักร์'),
    aspect: (tone, body, angle, target) => {
      const t = `${TARGET[target]}กำเนิดของคุณ`
      const text = tone === 'help' ? `วันนี้ดาว${PLANET[body]}ส่งผลดีต่อ${t}` : tone === 'pressure' ? `วันนี้ดาว${PLANET[body]}กดดัน${t}` : `วันนี้ดาว${PLANET[body]}เสียดสี${t}เล็กน้อย`
      return withTerm(text, `ดาว${PLANET[body]}จรทำมุม${ASPECT[angle]}`)
    },
    best: (from, to, ruler) => withTerm(`${from}–${to}: เหมาะกับ${GLOSS[ruler]}`, `ชั่วโมง${PLANET[ruler]}`),
    slotsNote: withTerm(
      'กลางวันและกลางคืนแบ่งเป็นสิบสองชั่วโมงเท่ากัน นับจากดวงอาทิตย์ขึ้นและตก แต่ละชั่วโมงมีดาวประจำ ให้คะแนนจากสิ่งที่ดาวนั้นเหมาะ และดูว่าดวงจันทร์ไม่ทำมุมกับดาวใดอยู่หรือไม่',
      'ชั่วโมงดาว ดวงจันทร์ว่างราศี',
    ),
    hourLabel: (o) => {
      const name = o.kind === 'prevNight' ? `ชั่วโมงกลางคืนที่ ${o.n} ของ${DAY[o.weekday]}` : o.kind === 'day' ? `ชั่วโมงกลางวันที่ ${o.n}` : `ชั่วโมงกลางคืนที่ ${o.n}`
      return withTerm(`ชั่วโมงของดาว${PLANET[o.ruler]}${o.before ? ' เริ่มก่อนเที่ยงคืน' : ''}${o.past ? ' ต่อเลยเที่ยงคืน' : ''}`, `ชั่วโมงดาว ${name}`)
    },
    hourMalefic: (ruler) => withTerm(`ดาว${PLANET[ruler]}ให้ผลแรง: ${GLOSS[ruler]}`, 'บาปเคราะห์'),
    voc: withTerm('ดวงจันทร์ไม่ทำมุมกับดาวใด เรื่องที่เริ่มตอนนี้มักไม่เป็นผล', 'ดวงจันทร์ว่างราศี'),
    plusVoc: (note) => withTerm(`${textOf(note)} แต่ดวงจันทร์ไม่ทำมุมกับดาวใด`, termOf(note), 'ดวงจันทร์ว่างราศี'),
  },

  japanese: {
    ...TH.japanese,
    taian: (r) => withTerm('วันดีที่สุดในรอบหกวัน ทำได้ทุกเรื่อง', rk(r)),
    tomobikiFuneral: (r) => withTerm('ห้ามจัดงานศพวันนี้ เพราะจะ "ดึงเพื่อน" ตามผู้ตายไป', rk(r)),
    tomobikiCelebration: (r) => withTerm('ดีกับงานแต่งและงานฉลอง ที่ "ดึงเพื่อน" มาร่วมยินดี', rk(r)),
    tomobiki: (r) => withTerm('ดีช่วงเช้าและช่วงเย็น', rk(r)),
    sensho: (r) => withTerm('ช่วงเช้าดี ช่วงบ่ายไม่ดี', rk(r)),
    senbu: (r) => withTerm('ช่วงเช้าอยู่นิ่ง ๆ ไว้ ช่วงบ่ายดีกว่า', rk(r)),
    shakko: (r) => withTerm('ไม่ดี ยกเว้นช่วงเที่ยง (11:00–13:00)', rk(r)),
    butsumetsuCelebration: (r) => withTerm('วันที่ร้ายที่สุดในรอบหกวัน ไม่จัดงานแต่งและงานหมั้น', rk(r)),
    butsumetsuRites: (r) => withTerm('ไม่ห้ามพิธีเกี่ยวกับผู้ล่วงลับ', rk(r)),
    butsumetsu: (r) => withTerm('วันที่ร้ายที่สุดในรอบหกวัน คนส่วนใหญ่เลี่ยงการเริ่มเรื่องใหม่และการย้าย', rk(r)),
    mark: {
      tensha: withTerm('วันที่ดีที่สุดในปฏิทินญี่ปุ่น ฟ้าให้อภัยทุกอย่าง เริ่มอะไรก็ดี', '天赦日 วันฟ้าอภัย'),
      ichiryuLoan: withTerm('อะไรที่เริ่มวันนี้จะงอกเงยหลายเท่า หนี้ก็เช่นกัน อย่ากู้เงิน', '一粒万倍日 วันเมล็ดเดียวงอกหมื่นเท่า'),
      ichiryu: withTerm('อะไรที่เริ่มวันนี้จะงอกเงยหลายเท่า (หนี้ก็เช่นกัน อย่ากู้เงิน)', '一粒万倍日 วันเมล็ดเดียวงอกหมื่นเท่า'),
      ichiryuFuneral: withTerm('ความโศกอาจ "งอกเงย" บางคนจึงเลี่ยงจัดงานศพวันนี้', '一粒万倍日'),
      fujoju: withTerm('วันที่เริ่มอะไรก็มักไม่ออกดอกออกผล', '不成就日 วันไม่สำเร็จ'),
      fujojuPlain: withTerm('วันที่เริ่มอะไรมักไม่สำเร็จ', '不成就日 วันไม่สำเร็จ'),
      sanrinbo: withTerm('ช่างไม่เริ่มงานก่อสร้างวันนี้ (เชื่อว่าไฟจะลามไปสามหลัง)', '三隣亡'),
      sanrinboMove: withTerm('ช่างก่อสร้างเลี่ยงวันนี้ บางคนเลี่ยงการขึ้นบ้านใหม่และซื้อบ้านด้วย', '三隣亡'),
      tora: withTerm('วันเสือ เสือไปได้ไกลแล้วกลับบ้าน ดีกับการเดินทางและเรื่องเงิน', '寅の日'),
      toraWedding: withTerm('วันเสือ เลี่ยงงานแต่ง (เจ้าสาวอาจ "กลับบ้าน")', '寅の日'),
      toraFuneral: withTerm('วันเสือ เลี่ยงงานศพ (ความตายอาจ "กลับมา")', '寅の日'),
      miWedding: withTerm('บางคนเลี่ยงงานแต่งวันนี้ เพราะเทพีเบ็นไซเท็นขี้หึง', '巳の日'),
    },
    mi: (strong) => withTerm(`วันของเทพีเบ็นไซเท็น ดีกับเรื่องเงินและศิลปะ${strong ? ' และเป็นวันที่แรงที่สุด (มาทุก 60 วัน)' : ''}`, strong ? '己巳の日 วันงู' : '巳の日 วันงู'),
    starSupports: (star, mine) => withTerm('พลังของวันหนุนคุณ', `ดาวประจำวัน ${star} ดาวประจำตัว ${mine} (九星 เก้าดาว)`),
    starSame: (star) => withTerm('พลังของวันเข้ากับคุณ', `ดาวประจำวัน ${star} (九星 เก้าดาว)`),
    starControls: (star, mine) => withTerm('พลังของวันกดคุณ วันนี้จะรู้สึกกดดัน', `ดาวประจำวัน ${star} ดาวประจำตัว ${mine} (九星 เก้าดาว)`),
    noDirection: withTerm('ปีนี้และเดือนนี้ไม่มีทิศไหนดีกับคุณทั้งสองชั้น ถ้าย้ายตอนนี้จะขัดกับดาวของคุณ', '九星 เก้าดาว'),
    rokuyoTime: ROKUYO_TIME,
    best: (r, heads) => withTerm(`${ROKUYO_TIME[r] ?? ''}${heads ? ` มุ่งไป${dirs(heads)}` : ''}`, rk(r)),
    rokuyoHours: mapHours(TH.japanese.rokuyoHours),
    tomobikiFuneralHour: splitHead(TH.japanese.tomobikiFuneralHour),
    butsumetsuRitesHour: splitHead(TH.japanese.butsumetsuRitesHour),
    kokuLabel: (k, part) => {
      const name = `ยาม${ANIMAL_LIST[k]}`
      const text = part === 'night' ? `${name} เริ่ม 23:00 ของคืนก่อน` : part === 'on' ? `${name} ถึง 01:00` : part === 'first' ? `${name} ช่วงแรก` : part === 'second' ? `${name} ช่วงหลัง` : name
      return withTerm(text, `${'子丑寅卯辰巳午未申酉戌亥'[k]}の刻`)
    },
    slotsNote: (r) => withTerm('แบ่งวันเป็นช่วงละสองชั่วโมง ให้คะแนนตามช่วงดีช่วงร้ายของวันนี้ในรอบหกวัน', `刻 六曜 ${rk(r)}`),
  },

  korean: {
    ...TH.korean,
    sonMove: (day) => withTerm('วันที่ผีเร่ร่อนไม่อยู่ คนเกาหลีเลือกวันนี้ย้ายบ้าน (บริษัทขนย้ายจะคิวแน่นและแพงขึ้น)', `손 없는 날 วันที่ ${day} ทางจันทรคติ`),
    sonHouse: (day) => withTerm('ผีเร่ร่อนไม่อยู่ใกล้ ดีกับงานบ้าน', `손 없는 날 วันที่ ${day} ทางจันทรคติ`),
    sonPlain: (day) => withTerm('วันที่ผีเร่ร่อนไม่อยู่', `손 없는 날 วันที่ ${day} ทางจันทรคติ`),
    notSon: (day, d) => withTerm(`วันนี้ผีเร่ร่อนอยู่ทิศ${SON_DIR[d] ?? d} อย่าย้ายหรือทำงานไปทางทิศนั้น`, `ไม่ใช่ 손 없는 날 วันที่ ${day} ทางจันทรคติ`),
    breakDemolition: (o) => withTerm('วันแตก เลี่ยงแทบทุกเรื่อง แต่ดีกับการรื้อถอน', ko(o)),
    breakFuneral: (o) => withTerm('ดีเฉพาะงานรื้อถอน', ko(o)),
    breakBlock: (o) => withTerm('วันแตกของเดือน เลี่ยงแทบทุกเรื่อง', ko(o)),
    officerAvoid: (o) => withTerm(`ปฏิทินเกาหลีให้เลี่ยง${OFFICER_TH[o.ko]?.avoid ?? ''}วันนี้`, ko(o)),
    officerGood: (o) => withTerm(`ปฏิทินเกาหลีว่าวันนี้ดีกับ${OFFICER_TH[o.ko]?.goodFor ?? ''}`, ko(o)),
    goodOfficer: (o) => withTerm(`วันดีในรอบสิบสองวันของปฏิทินเกาหลี (เหมาะกับ${OFFICER_TH[o.ko]?.goodFor ?? ''})`, ko(o)),
    closingOfficer: (o) => withTerm(`วันปิดในรอบสิบสองวันของปฏิทินเกาหลี (เลี่ยง${OFFICER_TH[o.ko]?.avoid ?? ''})`, ko(o)),
    clashDayRite: (gz, mine) => withTerm('วันนี้ขัดกับวันเกิดของคุณ', `${gz} 충 กิ่งวัน ${mine}`),
    clashDayBlock: (gz, mine) => withTerm('วันนี้ขัดกับวันเกิดของคุณ เลี่ยงการตัดสินใจเรื่องใหญ่ การเซ็นสัญญา และการย้าย', `${gz} 충 กิ่งวัน ${mine}`),
    clashYear: (b, mine) => withTerm('วันนี้ขัดกับปีเกิดของคุณ (ปีนักษัตรของคุณ)', `${b} 충 กิ่งปี ${mine}`),
    samjae: (name) => withTerm('คุณอยู่ในช่วงสามปีเคราะห์ เริ่มเรื่องใหญ่ให้พอประมาณและเตรียมให้ดี', `삼재 ${name}`),
    leapGood: withTerm('เดือนแทรก ธรรมเนียมถือว่าผีสางไม่จับตา ดีกับการย้ายบ้าน ซ่อมแซม งานหลุมศพ และเตรียมชุดศพ', '윤달'),
    leapWedding: withTerm('ธรรมเนียมเลี่ยงงานแต่งในเดือนแทรก', '윤달'),
    holidayClosed: (h) => withTerm(`${holidayName(h)}: วันหยุดราชการของเกาหลี หน่วยงานปิด`, h.ko),
    holidayFamily: (h) => withTerm(`${holidayName(h)}: วันรวมญาติ ไม่ใช้จัดงานแต่งหรือย้ายบ้าน`, h.ko),
    holidayRite: (h) => withTerm(`${holidayName(h)}: วันประกอบพิธีตามประเพณี`, h.ko),
    slotsNote: (shift, person) =>
      withTerm(
        `แบ่งวันเป็นช่วงละสองชั่วโมงตามเวลาดวงอาทิตย์ท้องถิ่น แต่ละช่วงจึงเริ่ม${shift >= 0 ? 'หลัง' : 'ก่อน'}ชั่วโมงคี่ของนาฬิกาที่นี่ ${Math.abs(shift)} นาที ให้คะแนนจากยามดียามร้าย ยามผู้ช่วยของวัน และการขัดกับ${person ? 'วันและดวงของคุณ' : 'วัน'}`,
        '시 황도시 흑도시 귀인시',
      ),
    god: (g) => withTerm(g.yellow ? 'ยามดี' : 'ยามไม่ดี', TH.korean.god(g)),
    gwiin: withTerm('ยามผู้ช่วยของวัน', '귀인시'),
    clashDay: (b) => withTerm('ขัดกับตัววันเอง', `${b} 일파`),
    clashMyDay: (b) => withTerm('ขัดกับวันเกิดของคุณ', `충 กิ่งวัน ${b}`),
    clashMyYear: (b) => withTerm('ขัดกับปีเกิดของคุณ', `충 กิ่งปี ${b}`),
    hourLabel: (i, gz, branch, part) =>
      withTerm(`ยาม${ANIMAL_LIST[i]}${branch === '子' ? (part === 1 ? ' ช่วงดึก' : ' ช่วงเช้ามืด') : ''}`, `${branch === '子' ? (part === 1 ? '야자시 夜子時 ' : '조자시 朝子時 ') : ''}${['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'][i]}시 ${gz}時`),
  },

  numerology: {
    ...TH.numerology,
    name: (who, label) => withTerm(who === 'Personal' ? `เลขประจำวันของคุณ ${label}` : `เลขประจำวันของทุกคน ${label}`, who === 'Personal' ? 'เลขวันส่วนตัว' : 'เลขวันสากล'),
    master: (name, master) => addTerm(pt`${name}: เลขคู่พิเศษที่เหมาะกับเรื่องนี้${master === 11 ? ' (แรงบันดาลใจและการหยั่งรู้)' : ' (สร้างสิ่งที่อยู่ได้นาน)'}`, 'เลขมาสเตอร์'),
    best: (name, n) => pt`${name}: เหมาะกับ${DAY_SUITS_TH[n].suits} เป็นเลขที่ดีที่สุดสำหรับเรื่องนี้`,
    good: (name, n) => pt`${name}: เหมาะกับ${DAY_SUITS_TH[n].suits}`,
    poor: (name, n) => pt`${name}: ไม่ค่อยเข้ากับเรื่องนี้ เลขนี้เหมาะกับ${DAY_SUITS_TH[n].suits}มากกว่า และเตือนเรื่อง${DAY_SUITS_TH[n].avoid}`,
    mine: (lp) => withTerm(`เลขประจำวันตรงกับเลขชีวิตของคุณ (${lp}) วันนี้จะรู้สึกเป็นวันของตัวเอง`, 'เลขวันส่วนตัว = เลขเส้นทางชีวิต'),
    test: (ch) => withTerm(`เลขประจำวันตรงกับบทเรียนที่คุณกำลังเจอ (${ch}) บทเรียนนั้นมักโผล่มาวันนี้`, 'เลขบททดสอบ'),
    year9: withTerm('คุณอยู่ในปีสุดท้ายของรอบเก้าปี เป็นปีของการปิดงานมากกว่าตั้งต้น เรื่องใหม่ให้ทำแต่เล็ก ๆ ไปจนถึงมกราคม', 'ปีส่วนตัว 9'),
    year1: withTerm('คุณอยู่ในปีแรกของรอบเก้าปีใหม่ ดีกับการเริ่มต้น', 'ปีส่วนตัว 1'),
    month: (label) => withTerm(`เลขประจำเดือนนี้ของคุณ (${label}) ก็เหมาะกับเรื่องนี้`, 'เลขเดือนส่วนตัว'),
    slotsNote: withTerm('ศาสตร์ตัวเลขดูทั้งวัน ไม่แบ่งเป็นชั่วโมง เลขประจำวันใช้ได้ตั้งแต่เที่ยงคืนถึงเที่ยงคืน', 'เลขวันส่วนตัว เลขวันสากล'),
  },

  flyingstars: {
    ...TH.flyingstars,
    star: (s: Star) => `${ja2(s)} ${FS_NAME[s]}`,
    s9: (name) => withTerm('ดาวประจำวันเป็นดาวที่ดีที่สุดของยุค 20 ปีนี้ เหมาะกับงานฉลอง', `ดาวประจำวัน ${name} ยุค 9 (2024–2043)`),
    white: (name) => withTerm('ดาวประจำวันเป็นหนึ่งในสามดาวขาวที่ให้โชค ดีกับเรื่องส่วนใหญ่', `ดาวประจำวัน ${name}`),
    s4Good: (name) => withTerm('ดาวประจำวันหนุนการเรียนและความรัก ดีกับเรื่องนี้', `ดาวประจำวัน ${name}`),
    s4: (name) => withTerm('ดาวประจำวันอ่อนโยน หนุนการเรียนและความรัก', `ดาวประจำวัน ${name}`),
    s3: (name) => withTerm('ดาวประจำวันทำให้ทะเลาะและนินทากันง่าย', `ดาวประจำวัน ${name}`),
    s7: (name) => withTerm('ดาวประจำวันนำการเสียเงินและของหาย ระวังเงินและข้อตกลง', `ดาวประจำวัน ${name}`),
    s2: (name) => withTerm('ดาวประจำวันนำความเจ็บป่วย', `ดาวประจำวัน ${name}`),
    s5Block: (name) => withTerm('ดาวประจำวันเป็นดาวร้ายที่สุดและอยู่กลางผัง ห้ามขึ้นบ้านใหม่หรือเปิดหน้าดินวันนี้', `ดาวประจำวัน ${name}`),
    s5: (name) => withTerm('ดาวประจำวันเป็นดาวร้ายที่หนักที่สุด', `ดาวประจำวัน ${name}`),
    officer: (zh) => `วัน${officer(zh)}`,
    breaker: (off) => withTerm('วันแตกของเดือน เลี่ยงการเริ่มเรื่องสำคัญ', off, '月破'),
    verdict: (off, reasons) => addTerm(joinTermed(reasons.map(fsPlainTh), ' · '), off),
    goodOfficer: (off) => withTerm('วันดีในรอบสิบสองวันของปฏิทิน', off),
    closeOfficer: (off) => withTerm('วันปิดในรอบสิบสองวันของปฏิทิน ไม่ดีกับการเริ่มเรื่องใหม่', off),
    yearBreaker: (b, yb) => withTerm('วันร้ายที่สุดในรอบปี เพราะวันนี้ขัดกับตัวปีเอง', `歲破日 วันแตกของปี ${b} ชง ${yb}`),
    clashBirth: (b) => withTerm('วันนี้ขัดกับปีเกิดของคุณ', `ชง ${b}`),
    affliction: { y5: 'ดาวร้ายที่สุดของปี', y2: 'ดาวเจ็บป่วยของปี', ySanSha: 'ทิศอันตรายของปี', yBreak: 'ขัดกับปี', m5: 'ดาวร้ายที่สุดของเดือน', m2: 'ดาวเจ็บป่วยของเดือน', mBreak: 'ขัดกับเดือน' },
    travelAvoid: (xs) => withTerm(`ทิศที่ไม่ควรมุ่งหน้าไป: ${xs.join(' · ')}`, BAD_DIRS),
    houseAvoid: (xs) => withTerm(`อย่าเปิดหน้าดิน ซ่อมแซม หรือย้ายไปทาง: ${xs.join(' · ')}`, BAD_DIRS),
    kuaClear: (kua, ds) => withTerm(`ทิศดีประจำตัวคุณที่ไม่มีดาวร้ายในเดือนนี้: ${list(ds.map((d) => `${dirs([d.p])} (${MANSION[d.m]})`))}`, `เลขกัว ${kua}: ${ds.map((d) => MANSION_ZH[d.m]).join(' ')}`),
    kuaNone: (kua) => withTerm('ทิศดีประจำตัวคุณทุกทิศมีดาวร้ายทับในเดือนนี้', `เลขกัว ${kua}`),
    slotsNote: withTerm('แบ่งวันเป็นช่วงละสองชั่วโมง แต่ละช่วงมีดาวของตัวเอง ให้คะแนนจากความหมายของดาวนั้นต่อเรื่องที่ทำ ดูว่ายามนั้นขัดกับวันหรือไม่ และขัดกับปีเกิดของคุณหรือไม่', '時家紫白 ดาวเหินประจำยาม'),
    hourWhy: FS_WHY,
    hourStar: (s, why) => withTerm(FS_WHY[why], `ดาว ${ja2(s)}`),
    hourBreaker: (b) => withTerm('ขัดกับวัน', `ยามแตก ${b}`),
    hourClashBirth: (b) => withTerm('ขัดกับปีเกิดของคุณ', `ชง ${b}`),
    hourLabel: (o) => withTerm(`ยาม${ANIMAL[o.branch]}${ziPart(o.branch, o.late ? 1 : 0, 'ช่วงดึก นับเป็นของวันถัดไป')}`, `${o.branch} ดาว ${o.star} ${ja2(o.star)}`),
  },

  ziwei: {
    ...TH.ziwei,
    palace: (n) => withTerm(PALACE_PLAIN_TH[n], `${n}宮`.replace('宮宮', '宮')),
    dayIn: (p) => addTerm(pt`วันนี้ตกที่เรื่อง${p}ในดวงของคุณ ตรงกับเรื่องที่จะทำ`, '流日'),
    dayNear: (p, main) => addTerm(pt`วันนี้ตกที่เรื่อง${p}ในดวงของคุณ ซึ่งหนุนเรื่อง${main}`, '流日'),
    hua: (stem, star, h) => withTerm(`วันนี้นำ${HUA_PLAIN[h]}มา`, `ก้านวัน ${stem}: ${star} 化${h}`),
    jiMain: (label, main) => pt`${label}ที่เรื่อง${main}ในดวงของคุณ อุปสรรคตกตรงเรื่องนี้พอดี`,
    jiIn: (label, p) => pt`${label}ที่เรื่อง${p}ในดวงของคุณ`,
    jiNear: (label, main, from) => pt`${label}ที่เรื่อง${from}ในดวงของคุณ ซึ่งกดดันเรื่อง${main}`,
    huaIn: (label, p) => pt`${label}ที่เรื่อง${p}ในดวงของคุณ`,
    luNear: (label, main) => pt`${label} หนุนเรื่อง${main}ในดวงของคุณ`,
    generalGood: (reasons) => withTerm('โดยรวมเป็นวันดีของคุณ', reasons.join(' · ')),
    generalCaution: (reasons) => withTerm('โดยรวมเป็นวันที่ต้องระวัง', reasons.join(' · ')),
    hourJi: (star, palace) => withTerm(`มีอุปสรรคกับเรื่อง${PALACE_PLAIN_TH[palace]}`, `${star} 化忌`),
    hourHua: (star, h) => withTerm(`นำ${HUA_PLAIN[h]}มา`, `${star} 化${h}`),
    hourPalace: (palace) => withTerm(`ยามนี้ตกที่เรื่อง${PALACE_PLAIN_TH[palace]}`, palace),
    best: (range, gz, why) => withTerm(`${range}: ${list(why.map(textOf))}`, `ยาม ${gz}`, ...why.map(termOf)),
    noTouch: withTerm('ยามนี้ไม่มีอะไรแตะเรื่องนี้', '四化'),
    hourLabel: (gz, branch, palace, part) => addTerm(pt`ยาม${ANIMAL[branch]}${ziPart(branch, part, 'ช่วงดึก เป็นยามแรกของวันถัดไป')} ตกที่เรื่อง${palace}`, gz),
    slotsNote: (palaces) =>
      withTerm(
        `แบ่งวันเป็นช่วงละสองชั่วโมง ให้คะแนนจากว่ายามนั้นนำโชคลาภ อำนาจ หรือชื่อเสียงมาที่เรื่อง${list(palaces.map(textOf))}ในดวงของคุณ หรือนำอุปสรรคมาทับ และยามนั้นตกที่เรื่องนั้นหรือไม่`,
        '流時 化祿 化權 化科 化忌',
        ...palaces.map(termOf),
      ),
  },

  vedic: {
    ...TH.vedic,
    tithi: (shukla, t) => {
      const n = ((t - 1) % 15) + 1
      const text = t === 15 ? 'วันเพ็ญ' : t === 30 ? 'วันจันทร์ดับ' : `${shukla ? 'ขึ้น' : 'แรม'} ${n} ค่ำ`
      return withTerm(text, `${shukla ? 'ศุกลปักษ์' : 'กฤษณปักษ์'} ${tithiNameTh(t)}`)
    },
    amavasyaRite: withTerm('วันจันทร์ดับ วันทำพิธีให้บรรพบุรุษ', 'อมาวสยา'),
    amavasya: withTerm('วันจันทร์ดับ ไม่เริ่มเรื่องใหม่', 'อมาวสยา'),
    rikta: (tn) => addTerm(pt`${tn} เป็นวัน "ว่าง" ตามตำราฮินดู เลี่ยงการเริ่มงานมงคล`, 'ดิถีริกตา'),
    goodTithi: (tn) => addTerm(pt`${tn}: วันดีตามตำราฮินดู`, 'ดิถี'),
    lateWaning: (tn) => addTerm(pt`${tn}: ปลายข้างแรม กำลังอ่อนสำหรับงานแต่งและขึ้นบ้านใหม่`, 'ดิถี'),
    ekadashi: withTerm('วันถือศีลอดและบูชา', 'เอกาทศี'),
    purnima: withTerm('วันเพ็ญ วันศักดิ์สิทธิ์สำหรับบูชา', 'ปูรณิมา'),
    sankranti: withTerm('ดวงอาทิตย์ย้ายราศีวันนี้ ตำราเลี่ยงไม่ใช้หาเวลาดี', 'สงกรานต์'),
    nakClass: NAK_PLAIN,
    nak: (n, cls) => withTerm(`กลุ่มดาวแบบ${NAK_PLAIN[cls]}`, `นักษัตร${NAK[n]} กลุ่ม${TH.vedic.nakClass[cls]}`),
    nakSuits: (nn) => pt`ดวงจันทร์อยู่${nn} ตำราว่าเหมาะกับเรื่องนี้`,
    nakAvoid: (nn) => pt`ดวงจันทร์อยู่${nn} ตำราเลี่ยงสำหรับงานอ่อนโยนและงานมงคล`,
    nakPlain: (nn) => pt`ดวงจันทร์อยู่${nn}`,
    nakMoves: (n, time) => withTerm(`ดวงจันทร์ย้ายเข้ากลุ่มดาวถัดไปเวลา ${time}`, `นักษัตร${NAK[n]}`),
    beneficDay: (wd) => withTerm(`${WEEKDAY_TH[wd]}เป็นวันที่ดีกับการเริ่มงานมงคล`, 'วันของดาวศุภเคราะห์'),
    harshDay: (wd) => withTerm(`${WEEKDAY_TH[wd]}เป็นวันแรง ไม่เหมาะกับเริ่มงานมงคล`, 'วันของดาวบาปเคราะห์'),
    loanTuesday: withTerm('ธรรมเนียมว่ากู้เงินวันอังคารแล้วใช้คืนยาก', 'มังคลวาร'),
    repayTuesday: withTerm('ธรรมเนียมว่าใช้หนี้วันอังคารแล้วหนี้จะไม่กลับมาอีก', 'มังคลวาร'),
    noHaircut: (wd) => withTerm(`ตามตำราโบราณ ห้ามตัดผม${WEEKDAY_TH[wd]}`, 'ตำราเกษากรรม'),
    mahapata: (y) => withTerm('ดวงอาทิตย์กับดวงจันทร์จับคู่กันแบบร้ายที่สุดแบบหนึ่ง ไม่ใช้หาเวลาดีเลย', `โยค${YOGA_NAME_TH[y]} มหาปาตะ`),
    badYoga: (y) => withTerm('ดวงอาทิตย์กับดวงจันทร์ตอนเช้าจับคู่กันแบบไม่ดี', `โยค${YOGA_NAME_TH[y]}`),
    goodYoga: (y) => withTerm('ดวงอาทิตย์กับดวงจันทร์วันนี้จับคู่กันแบบดี', `โยค${YOGA_NAME_TH[y]}`),
    vishti: (from, to) => withTerm(`อย่าจัดงานมงคลช่วง ${from}–${to ?? 'หลังเที่ยงคืน'} เป็นช่วงไม่ดี`, 'กรณะวิษฏิ (ภัทรา)'),
    taraGood: (tara, birthNak) => withTerm(`ดาวของวันดีกับคุณเมื่อนับจากดาวตอนเกิด ${TARA_TH[tara].text}`, `ตาราพละ: ${TARA_TH[tara].name} (${TARA_TH[tara].en}) จากนักษัตร${NAK[birthNak]}`),
    taraBad: (tara) => withTerm(`ดาวของวันไม่ดีกับคุณเมื่อนับจากดาวตอนเกิด ${TARA_TH[tara].text.replace('ฤกษ์ที่ยากที่สุด', 'วันที่ยากที่สุด')}`, `ตาราพละ: ${TARA_TH[tara].name} (${TARA_TH[tara].en})`),
    taraNeutral: (tara) => withTerm('ดาวของวันตรงกับดาวตอนเกิดของคุณ อ่อนไหว ให้วันนี้เรียบ ๆ ไว้', `ตาราพละ: ${TARA_TH[tara].name} (${TARA_TH[tara].en})`),
    chandrashtamaBlock: withTerm('ดวงจันทร์อยู่ตำแหน่งที่ยากที่สุดสำหรับคุณ เป็นช่วงที่อ่อนไหวที่สุดของเดือน', 'จันทราษฏมะ ราศีที่ 8 จากดวงจันทร์กำเนิด'),
    chandrashtama: withTerm('ดวงจันทร์อยู่ตำแหน่งที่ยากที่สุดสำหรับคุณ', 'จันทราษฏมะ ราศีที่ 8 จากดวงจันทร์กำเนิด'),
    cbGood: (house) => withTerm('วันนี้ดวงจันทร์มีกำลังสำหรับคุณ', `จันทรพละ: ราศีที่ ${house} จากดวงจันทร์กำเนิด`),
    cbBad: (house) => withTerm('วันนี้ดวงจันทร์อ่อนกำลังสำหรับคุณ', `จันทรพละ: ราศีที่ ${house} จากดวงจันทร์กำเนิด`),
    kharmas: (dhanu) => withTerm(`เดือนที่ไม่จัดงานแต่งและขึ้นบ้านใหม่ (ดวงอาทิตย์อยู่${dhanu ? 'ราศีธนู' : 'ราศีมีน'})`, 'ขรมาส'),
    chaturmas: (m) => withTerm('สี่เดือนที่เทพบรรทม งานแต่งและขึ้นบ้านใหม่ต้องรอ', `จาตุรมาส (${LUNAR_MONTH_TH[m]})`),
    adhika: (m) => withTerm('เดือนแทรกในปฏิทินฮินดู เลี่ยงงานพิธี', `อธิกมาส ${LUNAR_MONTH_TH[m]}`),
    shukraAsta: withTerm('ดาวศุกร์จมอยู่ในแสงดวงอาทิตย์ ไม่จัดงานแต่งและขึ้นบ้านใหม่', 'ศุกร์อัสตะ'),
    guruAsta: withTerm('ดาวพฤหัสบดีจมอยู่ในแสงดวงอาทิตย์ ไม่จัดงานแต่งและขึ้นบ้านใหม่', 'คุรุอัสตะ'),
    panchakaFuneral: withTerm('ดวงจันทร์อยู่ราศีกุมภ์หรือมีน ถ้าเผาศพตอนนี้ต้องทำพิธีแก้ด้วยหุ่นห้าตัว', 'ปัญจกะ'),
    panchakaBed: (bed) => withTerm(`ห้าม${bed ? 'ทำหรือตั้งเตียง' : 'มุงหลังคา'}ขณะดวงจันทร์อยู่ราศีกุมภ์หรือมีน`, 'ปัญจกะ'),
    panchakaSouth: withTerm('อย่าออกเดินทางไปทางทิศใต้วันนี้', 'ปัญจกะ'),
    best: (o) =>
      withTerm(
        `${o.from}–${o.to}${o.abhijit === 'is' ? ' ช่วงเที่ยงที่ดี' : o.abhijit === 'takes' ? ' รวมช่วงเที่ยงที่ดี' : ''} พ้นช่วงร้าย ${o.rahuFrom}–${o.rahuTo}${o.bhadra ? ' และช่วงไม่ดีครึ่งวัน' : ''}`,
        o.abhijit ? 'อภิชิตมุหูรตะ' : null,
        'ราหูกาล',
        o.bhadra ? 'ภัทรา' : null,
      ),
    panchang: (o) => withTerm(`อาทิตย์ขึ้นเวลา ${o.sunrise}`, `ปัญจางค์: ${termOf(o.tithi) ?? o.tithi} นักษัตร${NAK[o.nak]} โยค${YOGA_NAME_TH[o.yoga]} กรณะ${KARANA_NAME_TH[karanaName(o.karana)] ?? ''}`),
    slotsNote: withTerm(
      'กลางวันและกลางคืนแบ่งเป็นอย่างละแปดช่วง นับจากอาทิตย์ขึ้นและอาทิตย์ตก ตามปฏิทินอินเดียเหนือส่วนใหญ่ ช่วงร้ายขึ้นว่าไม่ดี ช่วงเที่ยงที่ดีขึ้นว่าดี ก่อนอาทิตย์ขึ้นยังนับเป็นคืนของวันก่อน',
      'โจฆฑิยะ ราหูกาล ยมคัณฑะ คุลิกกาล วิษฏิ อภิชิตมุหูรตะ',
    ),
    chog: (name) => withTerm(`ช่วง${CHOG_GLOSS[name] ?? ''}`, `โจฆฑิยะ${CHOG[name] ?? ''}`),
    chogNote: {
      amrit: 'ช่วงที่ดีที่สุด ทำได้ทุกงาน',
      shubh: 'มงคล ดีกับงานพิธีและการเริ่มงาน',
      labh: 'ผลได้ ดีกับธุรกิจและการเรียน',
      chalGood: 'เคลื่อนไหว เป็นช่วงสำหรับการเดินทาง',
      chal: 'เคลื่อนไหว กลาง ๆ เหมาะกับการเดินทางที่สุด',
      udvegGov: 'ความกังวล แต่ดีกับการติดต่อราชการ',
      udveg: 'ความกังวล เลี่ยงการเริ่มงานใหม่',
      kaal: 'สูญเสีย เลี่ยงการเริ่มงานใหม่',
      rog: 'เจ็บป่วย เลี่ยงการเริ่มงานใหม่',
    },
    bar: {
      rahu: { name: withTerm('ช่วงร้าย', 'ราหูกาล'), note: 'ไม่เริ่มเรื่องใหม่' },
      yama: { name: withTerm('ช่วงร้าย', 'ยมคัณฑะ'), note: 'ไม่เริ่มเรื่องใหม่' },
      gulika: { name: withTerm('ช่วงร้าย', 'คุลิกกาล'), note: 'เลี่ยงการเริ่มเรื่องใหม่' },
      vishti: { name: withTerm('ช่วงไม่ดีครึ่งวัน', 'วิษฏิ (ภัทรา)'), note: 'ห้ามทำงานมงคล' },
    },
    barJoin: (names) => withTerm([...new Set(names.map(textOf))].join(' + '), ...names.map(termOf)),
    abhijit: withTerm('ช่วงเที่ยงที่ดี', 'อภิชิตมุหูรตะ'),
    abhijitNote: 'ช่วงแห่งชัยชนะตอนเที่ยงวัน เริ่มอะไรก็ดี',
  },
}

function PLAIN_TH_COMMA(xs: string[]): string {
  return withTerm(list(xs.map(textOf)), ...xs.map(termOf))
}

/** คำตัดสินจากปฏิทินฮวงจุ้ย (systems/flyingstars/words.th.ts) โดยเอาคำจีนออก */
function fsPlainTh(s: string): string {
  return s.replace(' แต่เป็นวันปิด (閉) ', ' แต่เป็นวันปิด ').replace(/^閉 วันปิด: /, 'วันปิด: ').replace(/^破 วันแตก \(月破\): /, 'วันแตกของเดือน: ').replace('เทพประจำวันดี แต่', 'วันดีในรอบสิบสองวัน แต่')
    .replace(/^ปฏิทินบอกว่า (.+) ทำได้(.*)$/, (_, ws: string, rest: string) => withTerm(`ปฏิทินบอกว่าวันนี้${list(ws.split(' ').map(act))}ได้${rest}`, `宜 ${ws}`))
    .replace(/^ปฏิทินให้เลี่ยง (.+)$/, (_, ws: string) => withTerm(`ปฏิทินให้เลี่ยง${list(ws.split(' ').map(act))}`, `忌 ${ws}`))
}
