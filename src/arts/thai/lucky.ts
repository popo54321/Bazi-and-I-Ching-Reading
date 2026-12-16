// Thai astrology's lucky colours and numbers: the eight planets of ทักษา, for a person
// (from their birth weekday) and for a day (lucky/forPerson.ts gathers every art's).
import * as S from 'suriyayatra'
import type { GdPerson } from '../../calendar/gooddays/person.ts'
import type { Tr } from '../../i18n/lang.ts'
import type { YMD } from '../../core/time/index.ts'
import { sw, type ArtLuck, type LuckRow, type Swatch } from '../../lucky/lucky.ts'

/** The first letter in capitals, to start a sentence. */
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)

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

/** The registry's lucky rules: for a person, and for a day with or without a person chosen. */
export const thaiLucky = {
  person: (p: GdPerson): ArtLuck | null => (p.thaiPlanet ? thaiPersonLuck(p.thaiPlanet as ThaiPlanet) : null),
  day: (_date: YMD, weekday: number, person: GdPerson | null): ArtLuck =>
    person?.thaiPlanet ? thaiPersonDayLuck((weekday + 1) as ThaiPlanet, person.thaiPlanet as ThaiPlanet) : thaiDayLuck((weekday + 1) as ThaiPlanet),
}
