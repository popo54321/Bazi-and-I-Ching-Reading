// Numerology's lucky colours and numbers: the Life Path and Birthday numbers for a
// person, and the personal day number for a day (lucky/forPerson.ts gathers every art's).
import type { GdPerson } from '../../calendar/gooddays/person.ts'
import type { YMD } from '../../core/time/index.ts'
import { sw, type ArtLuck, type Swatch } from '../../lucky/lucky.ts'
import { personalDay } from './numerology.ts'
import { DAY_SUITS } from './texts.ts'
import { DAY_SUITS_TH } from './texts.th.ts'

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

/** The registry's lucky rules: for a person, and for a day with a person chosen. */
export const numerologyLucky = {
  person: (p: GdPerson): ArtLuck | null => (p.numerology ? numerologyLuck(p.numerology.lifePath.value, p.numerology.birthday.value) : null),
  day: (date: YMD, _weekday: number, person: GdPerson | null): ArtLuck | null =>
    person ? numerologyDayLuck(personalDay(person.birth, date.year, date.month, date.day).value) : null,
}
