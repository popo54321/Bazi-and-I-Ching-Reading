// The English words of the Places to pray page. The Thai is in words.th.ts.
import type { PrayWords } from './words.types.ts'
import { TH } from './words.th.ts'

const EN: PrayWords = {
  title: 'Places to pray',
  intro: 'Which temple or shrine people visit to ask for love, work, money, health and more, and how to pray there: what to bring, what to say and how to give thanks when a wish comes true. Thailand first, then the rest of Asia.',
  notice: 'Opening hours and customs change. Check before you go, dress politely, and follow what the temple or shrine asks.',
  cowAlt: 'The cow with its hooves joined in a wai',
  country: 'Country',
  askFor: 'To ask for',
  countries: {
    thailand: 'Thailand',
    myanmar: 'Myanmar',
    laos: 'Laos',
    cambodia: 'Cambodia',
    vietnam: 'Vietnam',
    malaysia: 'Malaysia',
    singapore: 'Singapore',
    indonesia: 'Indonesia',
    china: 'China',
    'hong-kong': 'Hong Kong',
    taiwan: 'Taiwan',
    japan: 'Japan',
    korea: 'Korea',
    india: 'India',
    nepal: 'Nepal',
    'sri-lanka': 'Sri Lanka',
  },
  wish: { love: 'Love', work: 'Work', money: 'Money', health: 'Health', study: 'Study and exams', children: 'Having a baby', safety: 'Safe travel', luck: 'Good luck' },
  kind: {
    'buddhist-temple': 'Buddhist temple',
    'hindu-shrine': 'Hindu shrine',
    'chinese-shrine': 'Chinese shrine',
    'shinto-shrine': 'Shinto shrine',
    'spirit-shrine': 'Spirit shrine',
    'city-pillar': 'City pillar shrine',
  },
  whoIsThere: 'Who is worshipped there',
  why: 'Why people go',
  howToPray: 'How to pray there',
  offerings: 'What to bring',
  beforeYouGo: 'Before you go',
  map: 'Open in a map',
}

export const PRAY_WORDS = { en: EN, th: TH }
