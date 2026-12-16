import { useEffect, useState } from 'react'
import { getLang, type Lang } from '../i18n/lang'
import { SYSTEMS_TH } from './systems.th'

export type SystemId = 'bazi' | 'thai' | 'western' | 'ninestar' | 'saju' | 'numerology' | 'flyingstars' | 'ziwei' | 'vedic'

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
      'Fits Thai customs and the temple calendar',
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
      'Far more modern writing in English than any other art here',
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
      'Quick, clear character types from your birth date alone',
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
    id: 'saju',
    name: 'Korean Saju',
    native: '사주팔자 · 四柱八字',
    ready: true,
    origin: 'Korea, from Chinese Ziping astrology. It was taught in the Joseon dynasty\'s 음양과 (yin-yang exam), whose 명과학 (fate science) section trained court fortune-tellers. Today it is the most consulted fortune system in Korea, from 철학관 (saju parlours) to phone apps, and is checked before weddings, house moves and the new year.',
    how: 'The same four pillars as Bazi, read the Korean way: each character becomes one of the ten 십성 against your day stem, with hidden stems weighed by days (월률분야), twelve life stages, the twelve 신살 stars, and a 용신 (useful element) found by balancing strength (억부) and climate (조후).',
    goodAt: [
      'A detailed, practical reading of character, work, money and marriage (배우자궁)',
      'Timing: ten-year 대운, each year\'s 세운 and the 삼재 years Koreans still watch',
      'The Korean almanac: lunar dates, 손 없는 날 for moving house, and Korean holidays',
      'Lucky elements, colours and directions from your 용신',
    ],
    limits: [
      'Shares Bazi\'s dependence on an accurate birth time',
      'Schools differ on some 신살 and on 용신 method; this follows the mainstream 자평 school',
      'Korean apps mix 만 나이 and 세는나이 when giving ages, which can confuse',
    ],
    needs: 'Date and time of birth, birth place (true solar time is the Korean practice), and gender for the 대운.',
  },
  {
    id: 'numerology',
    name: 'Numerology',
    native: 'Pythagorean · Chaldean · เลขศาสตร์',
    ready: true,
    origin: 'Greece and Babylon. The idea that numbers carry meaning goes back to Pythagoras (6th century BC); the letter values used today were set out in the early 20th century by L. Dow Balliett and refined by Hans Decoz. The older Chaldean system was made famous by the palmist Cheiro in the 1920s. Thailand has its own popular number lore, เลขศาสตร์, used for names, phone numbers and car plates.',
    how: 'Your birth date and the letters of your full birth name are turned into numbers and added until one digit is left (11, 22 and 33 are kept as master numbers). Each number from 1 to 9 has a character, and yearly, monthly and daily cycles show the timing.',
    goodAt: [
      'A clear, memorable picture of character and purpose',
      'Yearly timing through the nine-year Personal Year cycle',
      'Choosing or checking names, phone numbers and car plates (Thai เลขศาสตร์)',
      'Works without a birth time',
    ],
    limits: [
      'Depends on the exact spelling of the birth name, and Thai names have to be romanised',
      'Schools differ on small rules, such as when Y is a vowel',
      'Says little about the outer events of life compared with astrology',
    ],
    needs: 'Date of birth and the full name at birth. A Thai-script name is optional.',
  },
  {
    id: 'flyingstars',
    name: 'Feng shui Flying Stars',
    native: '玄空飛星 · Xuan Kong',
    ready: true,
    origin: 'China. Grew from the Lo Shu square and the Yellow River map; Jiang Dahong wrote down Xuan Kong in the 17th century, and Shen Zhurong\'s school (沈氏玄空, about 1900) gave the method most teachers use today. The Eight Mansions school (八宅) that gives your Gua number is older and simpler, and the two are often used together.',
    how: 'Each twenty-year period has its own ruling star. The way a home faces and the period it was built or moved into fix three stars in each of nine sectors: one for the period, one for people and health, one for money. Each year and month new stars visit the sectors. Your birth year also gives a Gua number with four good and four bad directions.',
    goodAt: [
      'Which room suits sleep, work or the front door, and which to keep quiet',
      'Seeing how each year and month changes a home, and where not to renovate',
      'Simple personal directions for your desk and bed from your Gua number',
      'Choosing days to move, renovate or start work with the Tong Shu almanac',
    ],
    limits: [
      'Needs an accurate compass reading of the facing and the right period',
      'Schools differ on replacement charts, the Gua 5 rule and how to judge flats',
      'Says nothing about the land outside unless you look at it yourself',
    ],
    needs: 'Date of birth and sex for the Gua number; for a home, its facing in compass degrees and the year it was built or moved into.',
  },
  {
    id: 'ziwei',
    name: 'Zi Wei Dou Shu',
    native: '紫微斗數 · Purple Star',
    ready: true,
    origin: 'China. Traditionally credited to the Taoist Chen Tuan (陳摶) in the 10th century and written down in the Ming dynasty book 紫微斗數全書. It spread through Taiwan and Hong Kong in the 20th century and is now, with Bazi, the most used Chinese birth chart.',
    how: 'Your lunar birth date and two-hour period place over 100 stars, led by 紫微 (the Purple Star), in twelve palaces, each one an area of life such as career, wealth or marriage. Your birth year stem turns four stars into carriers of gain, power, fame and obstacle, and ten-year and yearly periods move round the palaces.',
    goodAt: [
      'A detailed picture of each area of life, palace by palace',
      'Relationships, career and money, each read on its own',
      'Timing through ten-year periods, years, months and days',
      'Named star patterns (格局) that classical texts describe',
    ],
    limits: [
      'Needs the birth time: the two-hour period changes the whole chart',
      'Uses the lunar calendar, so the year starts at Chinese New Year, not 4 February',
      'Schools differ on star brightness, the 庚 stem transformations and leap months',
    ],
    needs: 'Date and time of birth, birth place for the time zone, and gender for the ten-year periods.',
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

/** An art's details in the reader's language: the Thai text over the English, with the same id and ready flag. */
export const systemText = (id: SystemId, lang: Lang = getLang()): SystemInfo => {
  const s = systemInfo(id)
  return lang === 'th' ? { ...s, ...SYSTEMS_TH[id] } : s
}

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
