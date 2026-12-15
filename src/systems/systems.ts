import { useEffect, useState } from 'react'

export type SystemId = 'bazi' | 'thai' | 'western' | 'ninestar' | 'vedic'

export interface SystemInfo {
  id: SystemId
  name: string
  native: string
  /** Built and usable now. */
  ready: boolean
  origin: string
  how: string
  goodAt: string[]
  limits: string[]
  needs: string
}

export const SYSTEMS: SystemInfo[] = [
  {
    id: 'bazi',
    name: 'Bazi',
    native: '八字 · Four Pillars of Destiny',
    ready: true,
    origin: 'China. Grew out of Tang dynasty fate calculation (Li Xuzhong, 8th century) and took its modern form under Xu Ziping in the Song dynasty (10th century), which is why it is also called Ziping astrology. Still the main fate system used across China, Hong Kong, Taiwan, Singapore and Malaysia.',
    how: 'Your birth year, month, day and two-hour period each become a pillar of one Heavenly Stem and one Earthly Branch: eight characters in all. Each character carries one of the five elements, and the reading weighs how they support or fight your Day Master, the element of your birth day.',
    goodAt: [
      'Character and inner drives, in great detail',
      'Timing: ten-year luck pillars and each year show when life turns',
      'Practical guidance: useful elements, colours, directions and careers',
      'Picking good days, through the Chinese almanac',
    ],
    limits: [
      'Uses the sun-based Chinese calendar, so the year starts around 4 February, not 1 January',
      'Hour pillars change every two hours, so a wrong birth time can change the reading',
      'Many schools disagree on fine points such as the 23:00 hour',
    ],
    needs: 'Date and time of birth, birth place for the time zone, and gender for the luck pillars.',
  },
  {
    id: 'thai',
    name: 'Thai astrology',
    native: 'โหราศาสตร์ไทย',
    ready: true,
    origin: 'Thailand. Came from Indian Jyotish through Khmer and Mon courts and was adapted at the Ayutthaya and Rattanakosin courts, where court astrologers (โหรหลวง) set royal ceremonies. Still used across Thailand for names, weddings, ordinations and house moves.',
    how: 'Planets are placed in the sidereal zodiac (fixed against the stars) and numbered 1 to 9 and 0. The ascendant (ลัคนา) fixes the twelve houses. Your birth weekday sets your ทักษา, the eight roles each planet plays in your life.',
    goodAt: [
      'Lucky colours, directions and name letters from your birth weekday',
      'Life periods (มหาทักษา) that show which planet rules each stage',
      'Choosing auspicious days and times (ฤกษ์, ยามอัฐกาล)',
      'Fits Thai customs and temple calendar',
    ],
    limits: [
      'Traditional schools disagree on the exact star positions (สุริยยาตร against Lahiri)',
      'Many rules are taught by teachers rather than written down in one standard',
      'Most material is in Thai only',
    ],
    needs: 'Date and time of birth and birth place.',
  },
  {
    id: 'western',
    name: 'Western astrology',
    native: 'Tropical natal chart',
    ready: true,
    origin: 'Babylon and Hellenistic Egypt. Babylonian sky omens were joined with Greek geometry in Alexandria around the 2nd century BC; Ptolemy wrote it down in the Tetrabiblos (2nd century AD). Passed through Persian and Arabic scholars to medieval Europe, and revived as psychological astrology in the 20th century.',
    how: 'The Sun, Moon and planets are placed in the twelve signs, measured from the spring equinox (tropical zodiac). The ascendant and houses show where each part of life plays out, and the angles between planets (aspects) show how they work together.',
    goodAt: [
      'Psychology, motivation and relationships',
      'Exact planet positions to the minute, including outer planets',
      'Timing through transits and the planets moving over your chart',
      'Huge amount of modern writing in English',
    ],
    limits: [
      'Tropical signs have drifted about 24° from the actual constellations',
      'Houses need an accurate birth time and place',
      'Less of a practical "what to do" tradition than Bazi or Thai astrology',
    ],
    needs: 'Date, exact time and place of birth.',
  },
  {
    id: 'ninestar',
    name: 'Nine Star Ki',
    native: '九星気学 · Kyūsei Kigaku',
    ready: true,
    origin: 'Japan, from Chinese roots. Based on the Lo Shu magic square and the nine stars of Chinese Flying Star feng shui; Sonoda Shinjirō shaped it into Kyūsei Kigaku in the 1920s. Widely used in Japan for moving house, travel directions and timing.',
    how: 'Your birth year and month each give one of nine stars, linked to the eight trigrams and the five elements. Every year, month and day the stars move round the nine squares, which shows lucky and unlucky directions and times.',
    goodAt: [
      'Quick, clear character types from just your birth date',
      'Which directions to move or travel in this year and month',
      'Relationship compatibility between stars',
      'The Japanese calendar of lucky days (六曜, such as 大安)',
    ],
    limits: [
      'Less detailed than Bazi, as it ignores the birth hour',
      'Year starts around 4 February, like Bazi',
      'The six-day 六曜 cycle is popular custom rather than deep theory',
    ],
    needs: 'Date of birth. Time and place are not needed.',
  },
  {
    id: 'vedic',
    name: 'Vedic astrology',
    native: 'ज्योतिष · Jyotish',
    ready: true,
    origin: 'India. Rooted in the Vedanga Jyotisha (about 1000 BC) and shaped by Parashara’s Brihat Parashara Hora Shastra and Varahamihira’s Brihat Jataka (6th century AD). Still consulted across India and Nepal for marriages, naming, house moves and festivals.',
    how: 'Planets are placed against the fixed stars (sidereal zodiac, Lahiri ayanamsa). The rising sign (lagna) sets twelve whole-sign houses, and the Moon’s nakshatra (one of 27 lunar mansions) starts the Vimshottari dasha, a 120-year cycle of planetary periods.',
    goodAt: [
      'Timing: life periods (dashas) with dates, down to sub-periods',
      'The Moon and its nakshatra, the heart of Indian practice',
      'Yogas (special combinations) and marriage checks such as Kuja dosha',
      'The panchang: lunar days, Rahu Kalam and choosing good days',
    ],
    limits: [
      'Needs an accurate birth time: the lagna moves a sign in about two hours',
      'Schools differ on the ayanamsa; this app uses Lahiri, the Indian standard',
      'Some popular ideas, such as Kaal Sarp, are modern and not in the classical texts',
    ],
    needs: 'Date, time and place of birth.',
  },
]

export const systemInfo = (id: SystemId) => SYSTEMS.find((s) => s.id === id)!

const KEY = 'bazi.system.v1'

export function useSystem(): [SystemId | null, (s: SystemId | null) => void] {
  const [s, set] = useState<SystemId | null>(() => {
    const v = globalThis.localStorage?.getItem(KEY)
    const found = SYSTEMS.find((x) => x.id === v && x.ready)
    return found ? found.id : null
  })
  useEffect(() => {
    if (s) globalThis.localStorage?.setItem(KEY, s)
    else globalThis.localStorage?.removeItem(KEY)
  }, [s])
  return [s, set]
}
