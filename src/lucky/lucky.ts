// Lucky colours and numbers, art by art. Only arts with their own tradition
// of lucky colours or numbers appear: Thai (ทักษา), Chinese (the five
// elements), Hindu (the planets, now in src/arts/vedic/lucky.ts), Western (the ruling planet, now in src/arts/western/lucky.ts), Japanese
// (Nine Star Ki) and numerology. Each art gives colours and numbers for the
// occasions its own tradition knows; nothing is invented to fill a gap.
import type { Tr } from '../i18n/lang'
import type { Element } from '../core/ganzhi'
import { CONTROLS, GENERATES } from '../core/ganzhi'
import type { StrengthResult } from '../shared/analysis'
import type { ArtId } from '../arts/types'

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

export interface ArtLuck {
  art: ArtId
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

export const sw = (hex: string, en: string, th: string): Swatch => ({ hex, name: { en, th } })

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
