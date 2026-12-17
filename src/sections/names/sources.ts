// Where the name and number rules come from. Each page was opened while writing
// (17 December 2026). The letter values and the 1–100 meanings are the ones the
// numerology art already uses (src/arts/numerology/thaiNumbers.ts, thaiTexts.ts).
import type { Source } from '../content.types.ts'

export const NAME_SOURCES: readonly Source[] = [
  { title: 'Letters to avoid in a name for each birth day (อักษรกาลกิณี)', by: 'Wongnai', url: 'https://www.wongnai.com/articles/baby-names' },
  { title: 'Letter values of เลขศาสตร์', by: 'sinsae.com, s-momclub.com and programcalculator.com' },
  { title: 'Meanings of totals 1 to 100 (ความหมายผลรวม)', by: 'Sanook Horoscope', url: 'https://www.sanook.com/horoscope/84525/' },
]

export const PHONE_SOURCES: readonly Source[] = [
  { title: 'เบอร์มงคล ผลรวมเบอร์โทรศัพท์แบบไหนเสริมพลังแห่งโชคลาภ (lucky and bad-luck digits for each birth day)', by: 'Thairath Online', year: 2021, url: 'https://www.thairath.co.th/horoscope/belief/2272055' },
  { title: 'Meanings of totals 1 to 100 (ความหมายผลรวม)', by: 'Sanook Horoscope', url: 'https://www.sanook.com/horoscope/84525/' },
  { title: 'Meanings of digit pairs (ความหมายคู่เลข)', by: 'simdeedonjai.com, checked against muutelu.com' },
]

export const PLATE_SOURCES: readonly Source[] = [
  { title: 'แนะนำวิธีเลือกเลขทะเบียนรถมงคล 2569 (the two ways to add up a plate, and bad-luck digits and letters by birth day)', by: 'Wongnai', year: 2026, url: 'https://www.wongnai.com/articles/lucky-car-registration' },
  { title: 'Letter values of เลขศาสตร์', by: 'sinsae.com, s-momclub.com and programcalculator.com' },
  { title: 'Meanings of totals 1 to 100 (ความหมายผลรวม)', by: 'Sanook Horoscope', url: 'https://www.sanook.com/horoscope/84525/' },
]
