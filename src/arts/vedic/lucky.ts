// Hindu astrology's lucky colours and numbers: the colours of the house lords for a person, and the
// weekday planet's colour for a day, for the lucky colours card (src/lucky). Numbers are the planets'
// numbers in Indian numerology.
import type { Tr } from '../../i18n/lang.ts'
import type { ChartResult } from '../../chart/engine/chart.ts'
import type { GdPerson } from '../../calendar/gooddays/person.ts'
import type { YMD } from '../../core/time/index.ts'
import { safe } from '../../core/text/index.ts'
import { sw, type ArtLuck, type LuckRow, type Swatch } from '../../lucky/lucky.ts'
import { vedicFromChart } from './reading.ts'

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

// ---------- For a person and for a day (the registry's lucky slot) ----------

export function vedicPerson(p: GdPerson): ArtLuck | null {
  const v = safe(() => vedicFromChart(p.chart))
  return v ? vedicLuck(v.lagnaKnown ? v.lagna.sign : v.grahas[1].sign, v.lagnaKnown) : null
}

const vedicCache = new WeakMap<ChartResult, { firstSign: number; lagnaKnown: boolean } | null>()
function vedicStart(chart: ChartResult) {
  if (!vedicCache.has(chart)) {
    const v = safe(() => vedicFromChart(chart))
    vedicCache.set(chart, v ? { firstSign: v.lagnaKnown ? v.lagna.sign : v.grahas[1].sign, lagnaKnown: v.lagnaKnown } : null)
  }
  return vedicCache.get(chart)!
}

export function vedicLuckDay(_date: YMD, weekday: number, person: GdPerson | null): ArtLuck {
  const v = person ? vedicStart(person.chart) : null
  return v ? vedicPersonDayLuck(weekday, v.firstSign, v.lagnaKnown) : vedicDayLuck(weekday)
}
