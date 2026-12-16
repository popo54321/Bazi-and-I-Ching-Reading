// Lucky colours and numbers, art by art. Only arts with their own tradition
// of lucky colours or numbers appear: Thai (ทักษา), Chinese (the five
// elements), Hindu (the planets), Western (the ruling planet), Japanese
// (Nine Star Ki) and numerology. Each art gives colours and numbers for the
// occasions its own tradition knows; nothing is invented to fill a gap.
import type { Tr } from '../i18n/lang'
import type { Element } from '../core/ganzhi'
import { CONTROLS, GENERATES } from '../core/ganzhi'
import type { StrengthResult } from '../shared/analysis'
import * as S from 'suriyayatra'
import { DAY_SUITS } from '../systems/numerology/texts'
import { DAY_SUITS_TH } from '../systems/numerology/texts.th'

export interface Swatch {
  hex: string
  name: Tr
}

export interface LuckRow {
  occasion: Tr
  colours: Swatch[]
  numbers?: number[]
  /** The art's own word for the occasion (ศรี, กาลกิณี), shown in small grey type. */
  term?: string
  /** A short why, in the art's own terms. */
  why?: Tr
  /** True for colours and numbers to avoid. */
  avoid?: boolean
}

export type LuckArt = 'thai' | 'bazi' | 'vedic' | 'western' | 'ninestar' | 'numerology'

export interface ArtLuck {
  art: LuckArt
  title: Tr
  /** The art's own name for this chart (ทักษา, 五行), shown in small grey type beside the title. */
  term?: string
  /** What the day means for the person and what to do, in everyday words. Shown before the basis. */
  lead?: Tr
  /** What the colours rest on, in one sentence. */
  basis: Tr
  rows: LuckRow[]
  note?: Tr
}

/** The first letter in capitals, to start a sentence. */
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)
const sw = (hex: string, en: string, th: string): Swatch => ({ hex, name: { en, th } })

// ---------- Thai: the eight planets of ทักษา ----------

export type ThaiPlanet = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8

/** The colour of each weekday planet, as Thai almanacs give it. */
export const THAI_COLOUR: Record<ThaiPlanet, Swatch> = {
  1: sw('#c8312b', 'red', 'แดง'),
  2: sw('#e8c547', 'yellow', 'เหลือง'),
  3: sw('#e07fa8', 'pink', 'ชมพู'),
  4: sw('#2f8a4f', 'green', 'เขียว'),
  5: sw('#e0822b', 'orange', 'ส้ม'),
  6: sw('#5b9bd5', 'light blue', 'ฟ้า'),
  7: sw('#6b3fa0', 'purple', 'ม่วง'),
  8: sw('#55565c', 'grey', 'เทา'),
}
const THAI_PLANET: Record<ThaiPlanet, Tr> = {
  1: { en: 'Sun', th: 'อาทิตย์' }, 2: { en: 'Moon', th: 'จันทร์' }, 3: { en: 'Mars', th: 'อังคาร' }, 4: { en: 'Mercury', th: 'พุธ' },
  5: { en: 'Jupiter', th: 'พฤหัสบดี' }, 6: { en: 'Venus', th: 'ศุกร์' }, 7: { en: 'Saturn', th: 'เสาร์' }, 8: { en: 'Rahu', th: 'ราหู' },
}

/** The ทักษา places in the order the occasions are shown, with what each is worn for. */
const THAI_PLACES: { place: S.TaksaPlace; occasion: Tr }[] = [
  { place: 'เดช', occasion: { en: 'Work, authority and winning', th: 'การงาน อำนาจ ชนะคู่แข่ง' } },
  { place: 'ศรี', occasion: { en: 'Money, luck and charm', th: 'การเงิน โชคลาภ เสน่ห์' } },
  { place: 'มนตรี', occasion: { en: 'Help from elders and bosses', th: 'ผู้ใหญ่เมตตา มีคนอุปถัมภ์' } },
  { place: 'อายุ', occasion: { en: 'Health and long life', th: 'สุขภาพ อายุยืน' } },
  { place: 'บริวาร', occasion: { en: 'Family, partner and the people around you', th: 'ครอบครัว คู่ครอง คนรอบข้าง' } },
  { place: 'มูละ', occasion: { en: 'Property, savings and stability', th: 'ทรัพย์สิน เงินเก็บ ความมั่นคง' } },
  { place: 'อุตสาหะ', occasion: { en: 'Hard work and persistence', th: 'ความขยัน ความพากเพียร' } },
  { place: 'กาลกิณี', occasion: { en: 'Avoid', th: 'ห้ามใช้' } },
]

function thaiRows(from: ThaiPlanet): LuckRow[] {
  const t = S.taksa(from) as Record<S.TaksaPlace, ThaiPlanet>
  return THAI_PLACES.map(({ place, occasion }) => {
    const p = t[place]
    return {
      occasion,
      term: place,
      colours: [THAI_COLOUR[p]],
      numbers: [p],
      why: { en: `${THAI_PLANET[p].en} sits in ${place}`, th: `ดาว${THAI_PLANET[p].th}อยู่ตำแหน่ง${place}` },
      avoid: place === 'กาลกิณี',
    }
  })
}

/** Lucky colours for a person from their birth weekday (Wednesday night is Rahu, 8). */
export function thaiPersonLuck(birthPlanet: ThaiPlanet): ArtLuck {
  return {
    art: 'thai',
    title: { en: 'Thai ทักษา', th: 'ทักษา' },
    basis: {
      en: `Counted from your birth planet, ${THAI_PLANET[birthPlanet].en}, around the eight planets of ทักษา. Each place has its planet’s colour and number (Sun 1 to Rahu 8).`,
      th: `นับจากดาวประจำวันเกิดของคุณ คือดาว${THAI_PLANET[birthPlanet].th} เวียนไปตามดาวแปดดวงของทักษา แต่ละตำแหน่งใช้สีและเลขของดาวที่อยู่ตรงนั้น (อาทิตย์ 1 ถึงราหู 8)`,
    },
    rows: thaiRows(birthPlanet),
    note: {
      en: 'These hold every day of your life. For the colour to wear on a given day, see the Today tab, which sets your own ทักษา against that day’s planet.',
      th: 'ชุดนี้ใช้ได้ตลอดชีวิต ส่วนสีเสื้อประจำแต่ละวัน ดูได้ที่แท็บวันนี้ ซึ่งเทียบทักษาของคุณกับดาวประจำวันนั้น',
    },
  }
}

/** Today’s colours for everyone, counted from the day’s planet, plus the person’s own colour to avoid. */
export function thaiDayLuck(dayPlanet: ThaiPlanet, birthPlanet?: ThaiPlanet): ArtLuck {
  const rows = thaiRows(dayPlanet)
  if (birthPlanet) {
    const bad = (S.taksa(birthPlanet) as Record<S.TaksaPlace, ThaiPlanet>)['กาลกิณี']
    rows.push({
      occasion: { en: 'Your own colour to avoid, every day', th: 'สีอับของคุณเอง ห้ามใช้ทุกวัน' },
      term: 'กาลกิณี',
      colours: [THAI_COLOUR[bad]],
      numbers: [bad],
      why: { en: `born on a ${THAI_PLANET[birthPlanet].en} day`, th: `คนเกิดวัน${THAI_PLANET[birthPlanet].th}` },
      avoid: true,
    })
  }
  return {
    art: 'thai',
    title: { en: 'Thai colours of the day', th: 'สีมงคลประจำวัน' },
    term: 'ทักษา',
    lead: {
      en: 'The colour to wear today for each kind of matter. Pick the row for what matters most to you today, and skip the colour to avoid.',
      th: 'สีที่ควรใส่วันนี้ แยกตามเรื่อง เลือกแถวของเรื่องที่สำคัญกับคุณที่สุดวันนี้ และเลี่ยงสีที่ห้ามใช้',
    },
    basis: {
      en: `Today is ruled by ${THAI_PLANET[dayPlanet].en}. Counting the ทักษา from it gives the colour for each occasion; this is the chart printed in Thai newspapers.`,
      th: `วันนี้ดาว${THAI_PLANET[dayPlanet].th}เป็นเจ้าวัน นับทักษาจากดาวนี้ได้สีสำหรับแต่ละเรื่อง แบบเดียวกับตารางสีเสื้อมงคลที่ลงในหนังสือพิมพ์`,
    },
    rows,
  }
}

/** What each ทักษา place means when today's planet lands on it in your own ทักษา. */
const PLACE_TODAY: Record<S.TaksaPlace, Tr> = {
  บริวาร: { en: 'a day for family, your partner and the people around you', th: 'วันนี้เด่นเรื่องครอบครัว คู่ครอง และคนรอบข้าง' },
  อายุ: { en: 'a day to look after your health and energy', th: 'วันนี้เด่นเรื่องสุขภาพและกำลังวังชา' },
  เดช: { en: 'a strong day for work, authority and winning', th: 'วันนี้เด่นเรื่องงาน อำนาจ และการเอาชนะ' },
  ศรี: { en: 'a lucky day for money and charm', th: 'วันนี้เด่นเรื่องเงิน โชคลาภ และเสน่ห์' },
  มูละ: { en: 'a day for property, savings and laying foundations', th: 'วันนี้เด่นเรื่องทรัพย์สิน เงินเก็บ และการวางรากฐาน' },
  อุตสาหะ: { en: 'a day that rewards hard work', th: 'วันนี้ความขยันจะได้ผล' },
  มนตรี: { en: 'a day when elders and bosses are on your side', th: 'วันนี้ผู้ใหญ่และหัวหน้าเมตตา' },
  กาลกิณี: { en: 'your unlucky day: go carefully and put off big starts', th: 'วันนี้เป็นวันอับของคุณ ควรระวัง และเลื่อนการเริ่มเรื่องใหญ่ออกไป' },
}

/**
 * Today's colours for one person. The occasions come from the person's own ทักษา (counted from
 * their birth planet); today's planet says which place the day falls on for them; any colour that
 * is today's กาลกิณี (counted from the day's planet) or the person's own กาลกิณี is set aside.
 */
export function thaiPersonDayLuck(dayPlanet: ThaiPlanet, birthPlanet: ThaiPlanet): ArtLuck {
  const mine = S.taksa(birthPlanet) as Record<S.TaksaPlace, ThaiPlanet>
  const todayBad = (S.taksa(dayPlanet) as Record<S.TaksaPlace, ThaiPlanet>)['กาลกิณี']
  const myBad = mine['กาลกิณี']
  const where = (Object.keys(mine) as S.TaksaPlace[]).find((k) => mine[k] === dayPlanet)!
  const rows: LuckRow[] = thaiRows(birthPlanet)
    .filter((r) => !r.avoid)
    .map((r) =>
      r.numbers![0] === todayBad
        ? { ...r, avoid: true, why: { en: `skip it today: ${THAI_PLANET[todayBad].en} is the day's unlucky planet (กาลกิณี)`, th: `วันนี้งดไว้ก่อน ดาว${THAI_PLANET[todayBad].th}เป็นดาวอับของวันนี้ (กาลกิณี)` } }
        : r,
    )
  rows.push({
    occasion: { en: 'Avoid today', th: 'ห้ามใช้วันนี้' },
    term: 'กาลกิณี',
    colours: [...new Map([myBad, todayBad].map((p) => [THAI_COLOUR[p].hex, THAI_COLOUR[p]])).values()],
    numbers: [...new Set([myBad, todayBad])],
    why: {
      en: myBad === todayBad ? `${THAI_PLANET[myBad].en} is the unlucky planet (กาลกิณี) both for you and for today` : `${THAI_PLANET[myBad].en} is your own unlucky planet (กาลกิณี); ${THAI_PLANET[todayBad].en} is today's`,
      th: myBad === todayBad ? `ดาว${THAI_PLANET[myBad].th}เป็นดาวอับ (กาลกิณี) ทั้งของคุณและของวันนี้` : `ดาว${THAI_PLANET[myBad].th}เป็นดาวอับ (กาลกิณี) ของคุณ ส่วนดาว${THAI_PLANET[todayBad].th}เป็นดาวอับของวันนี้`,
    },
    avoid: true,
  })
  return {
    art: 'thai',
    title: { en: 'Thai colours for you today', th: 'สีมงคลแบบไทยของคุณวันนี้' },
    term: 'ทักษา',
    lead: {
      en: `${cap(PLACE_TODAY[where].en)}. Wear the colour for what you want help with today, and skip the colours marked to avoid.`,
      th: `${PLACE_TODAY[where].th} ใส่สีของเรื่องที่อยากให้หนุนวันนี้ และเลี่ยงสีที่ขึ้นว่าห้ามใช้`,
    },
    basis: {
      en: `You were born on a ${THAI_PLANET[birthPlanet].en} day. Today's planet, ${THAI_PLANET[dayPlanet].en}, sits in your ${where}. The colours below are your own ทักษา, with today's กาลกิณี taken out.`,
      th: `คุณเกิดวัน${THAI_PLANET[birthPlanet].th} ดาวประจำวันนี้คือดาว${THAI_PLANET[dayPlanet].th} ซึ่งอยู่ตำแหน่ง${where}ในทักษาของคุณ สีด้านล่างนับจากทักษาของคุณเอง โดยตัดสีกาลกิณีของวันนี้ออกแล้ว`,
    },
    rows,
  }
}

// ---------- Chinese: the five elements ----------

export const ELEMENT_COLOURS: Record<Element, Swatch[]> = {
  Wood: [sw('#2f8a4f', 'green', 'เขียว'), sw('#2c7a7b', 'teal', 'เขียวอมฟ้า')],
  Fire: [sw('#c8312b', 'red', 'แดง'), sw('#e07fa8', 'pink', 'ชมพู'), sw('#6b3fa0', 'purple', 'ม่วง')],
  Earth: [sw('#d9b13b', 'yellow', 'เหลือง'), sw('#8a5a2b', 'brown', 'น้ำตาล'), sw('#d8c8a8', 'beige', 'ครีม')],
  Metal: [sw('#f4f1ea', 'white', 'ขาว'), sw('#c9a43b', 'gold', 'ทอง'), sw('#b8bcc4', 'silver', 'เงิน')],
  Water: [sw('#1d1d22', 'black', 'ดำ'), sw('#203a6b', 'navy blue', 'น้ำเงินเข้ม')],
}
/** The 河圖 (Yellow River Map) numbers of each element. */
export const ELEMENT_NUMBERS: Record<Element, number[]> = { Water: [1, 6], Fire: [2, 7], Wood: [3, 8], Metal: [4, 9], Earth: [5, 0] }
const ELEMENT_NAME: Record<Element, Tr> = {
  Wood: { en: 'Wood', th: 'ไม้' }, Fire: { en: 'Fire', th: 'ไฟ' }, Earth: { en: 'Earth', th: 'ดิน' }, Metal: { en: 'Metal', th: 'ทอง' }, Water: { en: 'Water', th: 'น้ำ' },
}
const generatedBy = (e: Element) => (Object.keys(GENERATES) as Element[]).find((k) => GENERATES[k] === e)!
const controlledBy = (e: Element) => (Object.keys(CONTROLS) as Element[]).find((k) => CONTROLS[k] === e)!

const elRow = (occasion: Tr, el: Element, why: Tr, avoid = false): LuckRow => ({ occasion, colours: ELEMENT_COLOURS[el], numbers: ELEMENT_NUMBERS[el], why, avoid })

/** Lucky colours from the Bazi chart: favourable elements, and the element of each Ten God for its occasion. */
export function chineseLuck(dayMaster: Element, strength: StrengthResult, gender: 'male' | 'female'): ArtLuck {
  const fav = strength.favourable
  const unfav = strength.unfavourable
  const wealth = CONTROLS[dayMaster]
  const influence = controlledBy(dayMaster)
  const resource = generatedBy(dayMaster)
  const output = GENERATES[dayMaster]
  const best = fav[0]
  /** An occasion's own element if it helps the chart; otherwise the chart's best element, which has to come first. */
  const occ = (occasion: Tr, el: Element, god: Tr) =>
    fav.includes(el)
      ? elRow(occasion, el, { en: `${ELEMENT_NAME[el].en} is your ${god.en}, and it helps your chart`, th: `ธาตุ${ELEMENT_NAME[el].th}คือ${god.th}ของคุณ และเป็นคุณกับดวง` })
      : elRow(occasion, best, {
          en: `your ${god.en} (${ELEMENT_NAME[el].en}) is too much for your chart now, so strengthen yourself first with ${ELEMENT_NAME[best].en}`,
          th: `${god.th} (ธาตุ${ELEMENT_NAME[el].th}) ยังหนักเกินไปสำหรับดวงคุณ จึงควรเสริมตัวเองด้วยธาตุ${ELEMENT_NAME[best].th}ก่อน`,
        })
  const rows: LuckRow[] = [
    ...fav.slice(0, 2).map((el, i) =>
      elRow(i === 0 ? { en: 'Every day, all-round luck (用神)', th: 'ทุกวัน เสริมดวงโดยรวม (用神)' } : { en: 'Every day, second choice', th: 'ทุกวัน ตัวเลือกรอง' }, el, {
        en: `${ELEMENT_NAME[el].en} balances your ${strength.label.toLowerCase()} Day Master`,
        th: `ธาตุ${ELEMENT_NAME[el].th}ช่วยปรับสมดุลธาตุประจำตัวของคุณ`,
      }),
    ),
    occ({ en: 'Money and deals', th: 'การเงิน ค้าขาย' }, wealth, { en: 'Wealth element (財)', th: 'ธาตุทรัพย์ (財)' }),
    occ({ en: 'Career, rank and exams of authority', th: 'การงาน ตำแหน่ง ความก้าวหน้า' }, influence, { en: 'Influence element (官)', th: 'ธาตุอำนาจ (官)' }),
    occ({ en: 'Study, support and health', th: 'การเรียน ผู้อุปถัมภ์ สุขภาพ' }, resource, { en: 'Resource element (印)', th: 'ธาตุอุปถัมภ์ (印)' }),
    occ({ en: 'Speaking, selling and creative work', th: 'การพูด การขาย งานสร้างสรรค์' }, output, { en: 'Output element (食傷)', th: 'ธาตุแสดงออก (食傷)' }),
    occ(
      { en: 'Love and marriage', th: 'ความรัก การแต่งงาน' },
      gender === 'male' ? wealth : influence,
      gender === 'male' ? { en: 'spouse star, Wealth (財)', th: 'ดาวคู่ครอง คือธาตุทรัพย์ (財)' } : { en: 'spouse star, Influence (官)', th: 'ดาวคู่ครอง คือธาตุอำนาจ (官)' },
    ),
    ...unfav.slice(0, 1).map((el) =>
      elRow({ en: 'Avoid in large amounts', th: 'ไม่ควรใช้มาก' }, el, { en: `${ELEMENT_NAME[el].en} tips your chart further out of balance`, th: `ธาตุ${ELEMENT_NAME[el].th}ทำให้ดวงเสียสมดุลยิ่งขึ้น` }, true),
    ),
  ]
  return {
    art: 'bazi',
    title: { en: 'Chinese 五行 colours', th: 'สีตามธาตุจีน 五行' },
    basis: {
      en: `Your Day Master is ${ELEMENT_NAME[dayMaster].en}. Colours follow the five elements, and numbers the 河圖 pairs (Water 1 and 6, Fire 2 and 7, Wood 3 and 8, Metal 4 and 9, Earth 5 and 0).`,
      th: `ธาตุประจำตัวของคุณคือธาตุ${ELEMENT_NAME[dayMaster].th} สีเป็นไปตามห้าธาตุ ส่วนเลขเป็นไปตามคู่เลขในแผนภูมิ 河圖 (น้ำ 1 กับ 6 ไฟ 2 กับ 7 ไม้ 3 กับ 8 ทอง 4 กับ 9 ดิน 5 กับ 0)`,
    },
    rows,
    note: {
      en: 'The favourable elements come from a first reading of chart strength; a full Bazi reading may refine them. Korean Saju uses the same five elements.',
      th: 'ธาตุที่เป็นคุณมาจากการประเมินกำลังดวงเบื้องต้น การอ่านดวงจีนแบบเต็มอาจปรับได้อีก ดวงเกาหลี (ซาจู) ใช้ห้าธาตุชุดเดียวกัน',
    },
  }
}

/** Today in the Chinese way: is the day’s element one the person needs? */
export function chineseDayLuck(dayStemElement: Element, dayGanZhi: string, strength: StrengthResult): ArtLuck {
  const good = strength.favourable.includes(dayStemElement)
  const bad = strength.unfavourable.includes(dayStemElement)
  const best = strength.favourable[0]
  const el = ELEMENT_NAME[dayStemElement]
  return {
    art: 'bazi',
    title: { en: 'Chinese colour for today', th: 'สีตามธาตุจีนวันนี้' },
    term: '五行',
    lead: good
      ? { en: `Today's element is ${el.en}, and it suits you, so the day is on your side. Wear its colours.`, th: `ธาตุของวันนี้คือธาตุ${el.th} ซึ่งเข้ากับคุณ วันนี้จึงหนุนคุณ ใส่สีของธาตุนี้ได้เลย` }
      : bad
        ? {
            en: `Today's element is ${el.en}, and it works against you. Wear your own lucky colours to balance it, and go easy on the day's colours.`,
            th: `ธาตุของวันนี้คือธาตุ${el.th} ซึ่งไม่เข้ากับคุณ ใส่สีมงคลของคุณเองช่วยถ่วง และอย่าใส่สีของวันมากนัก`,
          }
        : { en: `Today's element is ${el.en}, neither good nor bad for you. Wear your own lucky colours.`, th: `ธาตุของวันนี้คือธาตุ${el.th} ไม่ดีไม่ร้ายกับคุณ ใส่สีมงคลของคุณเองได้` },
    basis: {
      en: `Today in the Chinese calendar is ${dayGanZhi} (the day pillar, 日柱). Its first character, ${dayGanZhi.charAt(0)}, gives the day's element, which is weighed against the favourable elements (用神) of your Bazi chart.`,
      th: `วันนี้ในปฏิทินจีนคือวัน ${dayGanZhi} (เสาวัน 日柱) อักษรตัวแรก ${dayGanZhi.charAt(0)} บอกธาตุของวัน แล้วนำไปเทียบกับธาตุที่เป็นคุณ (用神) ในดวงปาจื้อของคุณ`,
    },
    rows: [
      elRow({ en: 'Wear today', th: 'ควรใส่วันนี้' }, good ? dayStemElement : best, good ? { en: 'goes with the day and with you', th: 'เข้ากับวันและเข้ากับคุณ' } : { en: 'your most helpful element', th: 'ธาตุที่เป็นคุณที่สุดของคุณ' }),
      ...(bad ? [elRow({ en: 'Go easy on today', th: 'วันนี้ไม่ควรใช้มาก' }, dayStemElement, { en: 'the day’s element, already strong today', th: 'ธาตุของวัน ซึ่งแรงอยู่แล้ววันนี้' }, true)] : []),
    ],
  }
}

// ---------- Hindu: the nine planets ----------

export type Graha = 'Sun' | 'Moon' | 'Mars' | 'Mercury' | 'Jupiter' | 'Venus' | 'Saturn' | 'Rahu' | 'Ketu'
const GRAHA_NAME: Record<Graha, Tr> = {
  Sun: { en: 'Sun (Surya)', th: 'อาทิตย์' }, Moon: { en: 'Moon (Chandra)', th: 'จันทร์' }, Mars: { en: 'Mars (Mangala)', th: 'อังคาร' },
  Mercury: { en: 'Mercury (Budha)', th: 'พุธ' }, Jupiter: { en: 'Jupiter (Guru)', th: 'พฤหัสบดี' }, Venus: { en: 'Venus (Shukra)', th: 'ศุกร์' },
  Saturn: { en: 'Saturn (Shani)', th: 'เสาร์' }, Rahu: { en: 'Rahu', th: 'ราหู' }, Ketu: { en: 'Ketu', th: 'เกตุ' },
}
export const GRAHA_COLOURS: Record<Graha, Swatch[]> = {
  Sun: [sw('#e0822b', 'orange', 'ส้ม'), sw('#c8312b', 'copper red', 'แดงอิฐ')],
  Moon: [sw('#f4f1ea', 'white', 'ขาว'), sw('#b8bcc4', 'silver', 'เงิน')],
  Mars: [sw('#c8312b', 'red', 'แดง')],
  Mercury: [sw('#2f8a4f', 'green', 'เขียว')],
  Jupiter: [sw('#e8c547', 'yellow', 'เหลือง')],
  Venus: [sw('#f4f1ea', 'white', 'ขาว'), sw('#e9c8d4', 'pale pink', 'ชมพูอ่อน')],
  Saturn: [sw('#1d1d22', 'black', 'ดำ'), sw('#203a6b', 'dark blue', 'น้ำเงินเข้ม')],
  Rahu: [sw('#55565c', 'smoky grey', 'เทาควันบุหรี่')],
  Ketu: [sw('#8a7a68', 'grey-brown', 'น้ำตาลเทา')],
}
/** Numbers of the planets in Indian numerology (अंक ज्योतिष). */
export const GRAHA_NUMBER: Record<Graha, number> = { Sun: 1, Moon: 2, Jupiter: 3, Rahu: 4, Mercury: 5, Venus: 6, Ketu: 7, Saturn: 8, Mars: 9 }
const SIGN_LORD: Graha[] = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter']

const grahaRow = (occasion: Tr, ps: Graha[], why: Tr, avoid = false): LuckRow => ({
  occasion,
  colours: ps.flatMap((p) => GRAHA_COLOURS[p]).filter((c, i, a) => a.findIndex((x) => x.hex === c.hex) === i),
  numbers: [...new Set(ps.map((p) => GRAHA_NUMBER[p]))],
  why,
  avoid,
})
const names = (ps: Graha[]) => ({ en: ps.map((p) => GRAHA_NAME[p].en).join(' and '), th: ps.map((p) => GRAHA_NAME[p].th).join(' และ') })

/**
 * Colours of the house lords, the way Hindu astrologers choose a person’s
 * colours and stones: the lagna lord for all-round luck, the 10th lord for
 * work, the 2nd and 11th lords for money, the 7th lord for marriage; lords
 * of the 6th, 8th and 12th (unless also the lagna lord) are avoided.
 * `firstSign` is the lagna’s sign (0 Aries), or the Moon’s when the time is unknown.
 */
export function vedicLuck(firstSign: number, lagnaKnown: boolean): ArtLuck {
  const lord = (h: number) => SIGN_LORD[(firstSign + h - 1) % 12]
  const l1 = lord(1)
  const money = [...new Set([lord(2), lord(11)])]
  const bad = [...new Set([lord(6), lord(8), lord(12)])].filter((p) => p !== l1 && p !== lord(5) && p !== lord(9))
  const rows: LuckRow[] = [
    grahaRow({ en: 'Every day, all-round luck', th: 'ทุกวัน เสริมดวงโดยรวม' }, [l1], { en: `${GRAHA_NAME[l1].en} rules your first house`, th: `ดาว${GRAHA_NAME[l1].th}เป็นเจ้าเรือนลัคนา` }),
    grahaRow({ en: 'Luck and blessings', th: 'โชค บุญบารมี' }, [...new Set([lord(5), lord(9)])], { en: `${names([...new Set([lord(5), lord(9)])]).en}, lords of the 5th and 9th houses`, th: `ดาว${names([...new Set([lord(5), lord(9)])]).th} เจ้าเรือนที่ 5 และ 9` }),
    grahaRow({ en: 'Work and career', th: 'การงาน อาชีพ' }, [lord(10)], { en: `${GRAHA_NAME[lord(10)].en} rules the 10th house`, th: `ดาว${GRAHA_NAME[lord(10)].th}เป็นเจ้าเรือนที่ 10` }),
    grahaRow({ en: 'Money', th: 'การเงิน' }, money, { en: `${names(money).en}, lords of the 2nd and 11th houses`, th: `ดาว${names(money).th} เจ้าเรือนที่ 2 และ 11` }),
    grahaRow({ en: 'Love and marriage', th: 'ความรัก การแต่งงาน' }, [...new Set([lord(7), 'Venus' as Graha])], {
      en: `${GRAHA_NAME[lord(7)].en} rules the 7th house; Venus stands for love in every chart`,
      th: `ดาว${GRAHA_NAME[lord(7)].th}เป็นเจ้าเรือนที่ 7 และดาวศุกร์เป็นตัวแทนความรักในทุกดวง`,
    }),
  ]
  if (bad.length) rows.push(grahaRow({ en: 'Avoid', th: 'ไม่ควรใช้' }, bad, { en: `${names(bad).en}, lords of the 6th, 8th or 12th house`, th: `ดาว${names(bad).th} เจ้าเรือนที่ 6 8 หรือ 12` }, true))
  return {
    art: 'vedic',
    title: { en: 'Hindu planet colours', th: 'สีตามดาวแบบฮินดู' },
    basis: lagnaKnown
      ? { en: 'From the lords of your houses, counted from the lagna. Numbers are the planets’ numbers in Indian numerology.', th: 'มาจากดาวเจ้าเรือนต่าง ๆ นับจากลัคนา ส่วนเลขคือเลขประจำดาวในเลขศาสตร์อินเดีย' }
      : { en: 'Birth time unknown, so the houses are counted from the Moon’s sign. Numbers are the planets’ numbers in Indian numerology.', th: 'ไม่ทราบเวลาเกิด จึงนับเรือนจากราศีที่ดวงจันทร์อยู่ ส่วนเลขคือเลขประจำดาวในเลขศาสตร์อินเดีย' },
    rows,
  }
}

/** Hindu colour of the day: the weekday lord’s colour (0 Sunday). */
export function vedicDayLuck(weekday: number): ArtLuck {
  const p: Graha = (['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'] as Graha[])[weekday]
  return {
    art: 'vedic',
    title: { en: 'Hindu colour of the day', th: 'สีประจำวันแบบฮินดู' },
    basis: { en: `Each weekday belongs to a planet; today is ${GRAHA_NAME[p].en}’s day.`, th: `แต่ละวันมีดาวเจ้าวัน วันนี้เป็นวันของดาว${GRAHA_NAME[p].th}` },
    rows: [grahaRow({ en: 'Wear today, for any purpose', th: 'ควรใส่วันนี้ ใช้ได้ทุกเรื่อง' }, [p], { en: `${GRAHA_NAME[p].en} rules the day`, th: `ดาว${GRAHA_NAME[p].th}เป็นเจ้าวัน` })],
  }
}

/**
 * Today's Hindu colour for one person: the weekday's planet judged by the houses it rules in their
 * chart. Lord of the 1st, 5th or 9th: wear it. Lord only of the 6th, 8th or 12th: leave it and wear
 * the lagna lord instead. Anything else: the lagna lord's colour, with the day's colour also fine.
 */
export function vedicPersonDayLuck(weekday: number, firstSign: number, lagnaKnown: boolean): ArtLuck {
  const p: Graha = (['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'] as Graha[])[weekday]
  const lord = (h: number) => SIGN_LORD[(firstSign + h - 1) % 12]
  const l1 = lord(1)
  const houses = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter((h) => lord(h) === p)
  const good = houses.some((h) => h === 1 || h === 5 || h === 9)
  const bad = !good && houses.length > 0 && houses.every((h) => h === 6 || h === 8 || h === 12)
  const from = lagnaKnown ? { en: 'your lagna', th: 'ลัคนาของคุณ' } : { en: 'your Moon sign (birth time unknown)', th: 'ราศีจันทร์ของคุณ (ไม่ทราบเวลาเกิด)' }
  const ruled: Tr = houses.length
    ? { en: `rules your ${houses.map((h) => `${h}${h === 1 ? 'st' : h === 2 ? 'nd' : h === 3 ? 'rd' : 'th'}`).join(' and ')} house${houses.length > 1 ? 's' : ''}`, th: `เป็นเจ้าเรือนที่ ${houses.join(' และ ')} ของคุณ` }
    : { en: 'rules none of your houses', th: 'ไม่ได้เป็นเจ้าเรือนใดของคุณ' }
  const rows: LuckRow[] = [
    good
      ? grahaRow({ en: 'Wear today', th: 'ควรใส่วันนี้' }, [p], { en: `${GRAHA_NAME[p].en}, today's planet, ${ruled.en}`, th: `ดาว${GRAHA_NAME[p].th} เจ้าวันนี้ ${ruled.th}` })
      : grahaRow({ en: 'Wear today', th: 'ควรใส่วันนี้' }, [l1], { en: `${GRAHA_NAME[l1].en}, the lord of ${from.en}`, th: `ดาว${GRAHA_NAME[l1].th} เจ้าเรือนของ${from.th}` }),
  ]
  if (bad) rows.push(grahaRow({ en: 'Leave aside today', th: 'วันนี้ไม่ควรใช้' }, [p], { en: `${GRAHA_NAME[p].en}, today's planet, ${ruled.en}`, th: `ดาว${GRAHA_NAME[p].th} เจ้าวันนี้ ${ruled.th}` }, true))
  const pn = { en: GRAHA_NAME[p].en.replace(/ \(.*\)$/, ''), th: GRAHA_NAME[p].th }
  const ln = { en: GRAHA_NAME[l1].en.replace(/ \(.*\)$/, ''), th: GRAHA_NAME[l1].th }
  return {
    art: 'vedic',
    title: { en: 'Hindu colour for you today', th: 'สีตามดาวแบบฮินดูของคุณวันนี้' },
    lead: good
      ? { en: `Today's planet, ${pn.en}, is on your side. Wear its colour.`, th: `ดาวประจำวันนี้คือดาว${pn.th} ซึ่งหนุนคุณ ใส่สีของดาวนี้ได้เลย` }
      : bad
        ? { en: `Today's planet, ${pn.en}, does not suit you. Wear the colour of ${ln.en} instead, and leave ${pn.en}'s colour aside.`, th: `ดาวประจำวันนี้คือดาว${pn.th} ซึ่งไม่เข้ากับคุณ ใส่สีของดาว${ln.th}แทน และงดสีของดาว${pn.th}ไว้ก่อน` }
        : { en: `Today's planet, ${pn.en}, is neither good nor bad for you, so wear the colour of your own planet, ${ln.en}.`, th: `ดาวประจำวันนี้คือดาว${pn.th} ไม่ดีไม่ร้ายกับคุณ จึงใส่สีของดาวประจำตัวคุณ คือดาว${ln.th}` },
    basis: {
      en: `Today is ${GRAHA_NAME[p].en}'s day. Counted from ${from.en}, it ${ruled.en}, so ${good ? 'the day is on your side' : bad ? 'its colour does not suit you today' : 'it is neutral for you'}.`,
      th: `วันนี้เป็นวันของดาว${GRAHA_NAME[p].th} นับจาก${from.th} ดาวนี้${ruled.th} ${good ? 'วันนี้จึงหนุนคุณ' : bad ? 'สีของดาวนี้จึงไม่เหมาะกับคุณวันนี้' : 'จึงเป็นกลางกับคุณ'}`,
    },
    rows,
  }
}

// ---------- Western: the ruling planet ----------

type WPlanet = 'Sun' | 'Moon' | 'Mercury' | 'Venus' | 'Mars' | 'Jupiter' | 'Saturn'
const W_NAME: Record<WPlanet, Tr> = {
  Sun: { en: 'the Sun', th: 'อาทิตย์' }, Moon: { en: 'the Moon', th: 'จันทร์' }, Mercury: { en: 'Mercury', th: 'พุธ' }, Venus: { en: 'Venus', th: 'ศุกร์' },
  Mars: { en: 'Mars', th: 'อังคาร' }, Jupiter: { en: 'Jupiter', th: 'พฤหัส' }, Saturn: { en: 'Saturn', th: 'เสาร์' },
}
/** Traditional planetary colours (as in William Lilly, 1647, simplified). */
const W_COLOURS: Record<WPlanet, Swatch[]> = {
  Sun: [sw('#e0a52b', 'gold', 'ทอง'), sw('#e0822b', 'orange', 'ส้ม')],
  Moon: [sw('#f4f1ea', 'white', 'ขาว'), sw('#b8bcc4', 'silver', 'เงิน')],
  Mercury: [sw('#9a9a8e', 'dove grey', 'เทานกพิราบ'), sw('#d9b13b', 'mixed yellow', 'เหลืองหม่น')],
  Venus: [sw('#2f8a4f', 'green', 'เขียว'), sw('#e9c8d4', 'pale pink', 'ชมพูอ่อน')],
  Mars: [sw('#c8312b', 'red', 'แดง')],
  Jupiter: [sw('#4a3a8a', 'royal purple', 'ม่วงเข้ม'), sw('#2f5fa0', 'blue', 'น้ำเงิน')],
  Saturn: [sw('#1d1d22', 'black', 'ดำ'), sw('#4a3f35', 'dark brown', 'น้ำตาลเข้ม')],
}
const W_RULER: WPlanet[] = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter']
const W_SIGN: Tr[] = [
  { en: 'Aries', th: 'เมษ' }, { en: 'Taurus', th: 'พฤษภ' }, { en: 'Gemini', th: 'เมถุน' }, { en: 'Cancer', th: 'กรกฎ' }, { en: 'Leo', th: 'สิงห์' }, { en: 'Virgo', th: 'กันย์' },
  { en: 'Libra', th: 'ตุลย์' }, { en: 'Scorpio', th: 'พิจิก' }, { en: 'Sagittarius', th: 'ธนู' }, { en: 'Capricorn', th: 'มังกร' }, { en: 'Aquarius', th: 'กุมภ์' }, { en: 'Pisces', th: 'มีน' },
]

/** Colours of the planets that rule the Sun sign and, when known, the rising sign. */
export function westernLuck(sunSign: number, ascSign: number | null): ArtLuck {
  const sr = W_RULER[sunSign]
  const rows: LuckRow[] = [
    { occasion: { en: 'Every day, your Sun sign', th: 'ทุกวัน ตามราศีอาทิตย์' }, colours: W_COLOURS[sr], why: { en: `${W_SIGN[sunSign].en} is ruled by ${W_NAME[sr].en}`, th: `ราศี${W_SIGN[sunSign].th}มีดาว${W_NAME[sr].th}เป็นเจ้าราศี` } },
  ]
  if (ascSign !== null && W_RULER[ascSign] !== sr) {
    const ar = W_RULER[ascSign]
    rows.push({ occasion: { en: 'First impressions, your rising sign', th: 'ภาพลักษณ์ภายนอก ตามลัคนา' }, colours: W_COLOURS[ar], why: { en: `${W_SIGN[ascSign].en} rising is ruled by ${W_NAME[ar].en}`, th: `ลัคนาราศี${W_SIGN[ascSign].th}มีดาว${W_NAME[ar].th}เป็นเจ้าราศี` } })
  }
  rows.push({ occasion: { en: 'Love and charm', th: 'ความรัก เสน่ห์' }, colours: W_COLOURS.Venus, why: { en: 'Venus rules love in every chart', th: 'ดาวศุกร์ดูแลเรื่องความรักในทุกดวง' } })
  rows.push({ occasion: { en: 'Money and growth', th: 'การเงิน การเติบโต' }, colours: W_COLOURS.Jupiter, why: { en: 'Jupiter, the greater benefic, rules increase', th: 'ดาวพฤหัส ดาวศุภเคราะห์ใหญ่ ดูแลความงอกเงย' } })
  return {
    art: 'western',
    title: { en: 'Western planet colours', th: 'สีตามดาวแบบตะวันตก' },
    basis: { en: 'From the traditional ruling planets and their colours. Western astrology has no fixed lucky numbers, so none are given.', th: 'มาจากดาวเจ้าราศีแบบดั้งเดิมและสีของดาว โหราศาสตร์ตะวันตกไม่มีเลขมงคลที่ตายตัว จึงไม่ได้ใส่เลขไว้' },
    rows,
  }
}

// ---------- Japanese: Nine Star Ki ----------

const NS_COLOUR: Record<number, Swatch> = {
  1: sw('#f4f1ea', 'white', 'ขาว'), 2: sw('#1d1d22', 'black', 'ดำ'), 3: sw('#2c7a7b', 'jade blue', 'ฟ้าอมเขียว'), 4: sw('#2f8a4f', 'green', 'เขียว'),
  5: sw('#d9b13b', 'yellow', 'เหลือง'), 6: sw('#f4f1ea', 'white', 'ขาว'), 7: sw('#c8312b', 'red', 'แดง'), 8: sw('#f4f1ea', 'white', 'ขาว'), 9: sw('#6b3fa0', 'purple', 'ม่วง'),
}
const NS_ELEMENT: Record<number, Element> = { 1: 'Water', 2: 'Earth', 3: 'Wood', 4: 'Wood', 5: 'Earth', 6: 'Metal', 7: 'Metal', 8: 'Earth', 9: 'Fire' }

/** The main star’s own colour and number, and the colours of the stars that feed it. */
export function nineStarLuck(honmei: number, starName: string | Tr): ArtLuck {
  const name: Tr = typeof starName === 'string' ? { en: starName, th: starName } : starName
  const feeder = generatedBy(NS_ELEMENT[honmei])
  const feeders = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((s) => NS_ELEMENT[s] === feeder)
  return {
    art: 'ninestar',
    title: { en: 'Nine Star Ki 九星', th: 'เก้าดาว 九星' },
    basis: { en: `Your main star is ${name.en}. Its name carries its colour and its number.`, th: `ดาวประจำปีเกิดของคุณคือ ${name.th ?? name.en} ชื่อดาวบอกทั้งสีและเลขของดาว` },
    rows: [
      { occasion: { en: 'Every day, your own star', th: 'ทุกวัน ดาวของคุณเอง' }, colours: [NS_COLOUR[honmei]], numbers: [honmei], why: { en: 'the colour in your star’s name', th: 'สีในชื่อดาวของคุณ' } },
      {
        occasion: { en: 'Support and recovery', th: 'มีคนหนุน ฟื้นตัว' },
        colours: [...new Map(feeders.map((s) => [NS_COLOUR[s].hex, NS_COLOUR[s]])).values()],
        numbers: feeders,
        why: { en: 'stars whose element feeds yours (相生)', th: 'ดาวที่ธาตุหนุนธาตุของคุณ (相生)' },
      },
    ],
  }
}

// ---------- Numerology ----------

/** Colours often given for the numbers 1–9 in Western numerology; books differ. */
const NUM_COLOUR: Record<number, Swatch> = {
  1: sw('#c8312b', 'red', 'แดง'), 2: sw('#e0822b', 'orange', 'ส้ม'), 3: sw('#e8c547', 'yellow', 'เหลือง'), 4: sw('#2f8a4f', 'green', 'เขียว'),
  5: sw('#2f5fa0', 'blue', 'น้ำเงิน'), 6: sw('#3b3f8a', 'indigo', 'คราม'), 7: sw('#8a4fb0', 'violet', 'ม่วง'), 8: sw('#e07fa8', 'rose', 'ชมพูกุหลาบ'), 9: sw('#c9a43b', 'gold', 'ทอง'),
}
const single = (n: number): number => (n > 9 ? single(String(n).split('').reduce((a, d) => a + Number(d), 0)) : n)

export function numerologyLuck(lifePath: number, birthday: number): ArtLuck {
  const lp = single(lifePath)
  const bd = single(birthday)
  return {
    art: 'numerology',
    title: { en: 'Numerology', th: 'เลขศาสตร์' },
    basis: { en: 'Your Life Path and Birthday numbers are your lucky numbers. The colours are the ones most numerology books give for each number.', th: 'เลขเส้นทางชีวิตและเลขวันเกิดคือเลขมงคลของคุณ ส่วนสีเป็นสีที่หนังสือเลขศาสตร์ส่วนใหญ่ให้ไว้กับแต่ละเลข' },
    rows: [
      { occasion: { en: 'Every day, your Life Path', th: 'ทุกวัน เลขเส้นทางชีวิต' }, colours: [NUM_COLOUR[lp]], numbers: [...new Set([lifePath, lp])], why: { en: 'the number of your whole life', th: 'เลขของทั้งชีวิต' } },
      { occasion: { en: 'Your natural gift, your Birthday number', th: 'พรสวรรค์ เลขวันเกิด' }, colours: [NUM_COLOUR[bd]], numbers: [...new Set([birthday, bd])], why: { en: 'the day of the month you were born', th: 'วันที่ที่คุณเกิด' } },
    ],
    note: { en: 'Number colours are a modern custom and vary between books.', th: 'สีของเลขเป็นธรรมเนียมสมัยใหม่ และแต่ละตำราให้ไว้ไม่ตรงกัน' },
  }
}

/** Today's numerology colour for one person: their personal day number (personal month + the day). */
export function numerologyDayLuck(personalDayValue: number): ArtLuck {
  const n = single(personalDayValue)
  return {
    art: 'numerology',
    title: { en: 'Numerology for you today', th: 'เลขศาสตร์ของคุณวันนี้' },
    lead: { en: `Today suits ${DAY_SUITS[n].suits}. It is less good for ${DAY_SUITS[n].avoid}.`, th: `วันนี้เหมาะกับ${DAY_SUITS_TH[n].suits} ไม่ค่อยเหมาะกับ${DAY_SUITS_TH[n].avoid}` },
    basis: { en: `Your personal day number today is ${n}, worked out from your birth date and today's date.`, th: `เลขวันส่วนตัวของคุณวันนี้คือ ${n} คิดจากวันเกิดของคุณกับวันที่วันนี้` },
    rows: [{ occasion: { en: 'Wear today', th: 'ควรใส่วันนี้' }, colours: [NUM_COLOUR[n]], numbers: [n], why: { en: `the colour of ${n}`, th: `สีของเลข ${n}` } }],
    note: { en: 'Number colours are a modern custom and vary between books.', th: 'สีของเลขเป็นธรรมเนียมสมัยใหม่ และแต่ละตำราให้ไว้ไม่ตรงกัน' },
  }
}
