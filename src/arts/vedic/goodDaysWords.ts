// The words Hindu astrology's Good days scorer (goodDays.ts) writes: reasons, warnings, best
// times, choghadiya labels and notes, in English. The Thai is in goodDaysWords.th.ts and the plain
// screen words in goodDaysWords.plain(.th).ts. src/calendar/gooddays/words.ts puts these in
// GoodDaysWords as its vedic part, so the text is exactly as before.
import { DAY_NAME } from '../../calendar/gooddays/weekdays.ts'
import { LUNAR_MONTHS, TARAS } from './panchang.ts'
import { NAKSHATRAS, YOGAS, karanaName, tithiName } from './vedic.ts'

export type NakClass = 'fixed' | 'movable' | 'fierce' | 'mixed' | 'swift' | 'soft' | 'sharp'
export type VedicBar = 'rahu' | 'yama' | 'gulika' | 'vishti'
export type ChogNote = 'amrit' | 'shubh' | 'labh' | 'chalGood' | 'chal' | 'udvegGov' | 'udveg' | 'kaal' | 'rog'

export interface VedicGdWords {
  tithi: (shukla: boolean, tithi: number) => string
  amavasyaRite: string
  amavasya: string
  rikta: (tn: string) => string
  goodTithi: (tn: string) => string
  lateWaning: (tn: string) => string
  ekadashi: string
  purnima: string
  sankranti: string
  nakClass: Record<NakClass, string>
  nak: (n: number, cls: NakClass) => string
  nakSuits: (nn: string) => string
  nakAvoid: (nn: string) => string
  nakPlain: (nn: string) => string
  nakMoves: (n: number, time: string) => string
  beneficDay: (wd: number) => string
  harshDay: (wd: number) => string
  loanTuesday: string
  repayTuesday: string
  noHaircut: (wd: number) => string
  mahapata: (yoga: number) => string
  badYoga: (yoga: number) => string
  goodYoga: (yoga: number) => string
  vishti: (from: string, to: string | null) => string
  taraGood: (tara: number, birthNak: number) => string
  taraBad: (tara: number) => string
  taraNeutral: (tara: number) => string
  chandrashtamaBlock: string
  chandrashtama: string
  cbGood: (house: number) => string
  cbBad: (house: number, label: string) => string
  kharmas: (dhanu: boolean) => string
  chaturmas: (month: number) => string
  adhika: (month: number) => string
  shukraAsta: string
  guruAsta: string
  panchakaFuneral: string
  panchakaBed: (bed: boolean) => string
  panchakaSouth: string
  best: (o: { from: string; to: string; abhijit: 'is' | 'takes' | null; rahuFrom: string; rahuTo: string; bhadra: boolean }) => string
  panchang: (o: { sunrise: string; tithi: string; nak: number; yoga: number; karana: number }) => string
  slotsNote: string
  chog: (name: string, gloss: string) => string
  chogNote: Record<ChogNote, string>
  whose: (vara: number | null, night: boolean) => string
  bar: Record<VedicBar, { name: string; note: string }>
  barJoin: (names: string[]) => string
  abhijit: string
  abhijitNote: string
}

export const VEDIC_GD_EN: VedicGdWords = {
  tithi: (shukla, tithi) => `${shukla ? 'Shukla' : 'Krishna'} ${tithiName(tithi)}`,
  amavasyaRite: 'Amavasya (new moon): the day for rites to the ancestors.',
  amavasya: 'Amavasya (new moon): no new starts.',
  rikta: (tn) => `${tn} is a Rikta (empty) tithi: avoided for auspicious starts.`,
  goodTithi: (tn) => `${tn}: a favourable tithi.`,
  lateWaning: (tn) => `${tn}: late in the waning fortnight, weaker for weddings and house-warming.`,
  ekadashi: 'Ekadashi: a day of fasting and devotion.',
  purnima: 'Purnima (full moon): a holy day for worship.',
  sankranti: 'Sankranti (the Sun changes sign today): avoided for muhurta.',
  nakClass: { fixed: 'fixed (Dhruva)', movable: 'movable (Chara)', fierce: 'fierce (Ugra)', mixed: 'mixed (Mishra)', swift: 'swift (Kshipra)', soft: 'soft (Mridu)', sharp: 'sharp (Tikshna)' },
  nak: (n, cls) => `${NAKSHATRAS[n]}, a ${VEDIC_GD_EN.nakClass[cls]} nakshatra`,
  nakSuits: (nn) => `The Moon is in ${nn}, classically suited to this.`,
  nakAvoid: (nn) => `The Moon is in ${nn}, avoided for gentle and auspicious work.`,
  nakPlain: (nn) => `The Moon is in ${nn}.`,
  nakMoves: (n, time) => `It moves into ${NAKSHATRAS[n]} at ${time}.`,
  beneficDay: (wd) => `${['', 'Monday (Moon)', '', 'Wednesday (Mercury)', 'Thursday (Jupiter)', 'Friday (Venus)'][wd]}: a benefic weekday.`,
  harshDay: (wd) => `${wd === 2 ? 'Tuesday (Mars)' : 'Saturday (Saturn)'}: a harsh weekday for auspicious starts.`,
  loanTuesday: 'Tuesday (Mangalvar): custom holds that a loan taken on a Tuesday is hard to clear.',
  repayTuesday: 'Tuesday (Mangalvar): custom holds that a debt repaid on a Tuesday does not come back.',
  noHaircut: (wd) => `No haircut on a ${wd === 2 ? 'Tuesday' : 'Saturday'} by the Kshaura rules.`,
  mahapata: (y) => `${YOGAS[y]} yoga: one of the two great evil yogas (Mahapata), never used for muhurta.`,
  badYoga: (y) => `${YOGAS[y]} yoga at sunrise: counted inauspicious.`,
  goodYoga: (y) => `${YOGAS[y]} yoga: an auspicious yoga.`,
  vishti: (from, to) => `Vishti (Bhadra) karana ${from}–${to ?? 'after midnight'}: no auspicious work in that time.`,
  taraGood: (tara, birthNak) => `Tara Bala: ${TARAS[tara].name} (${TARAS[tara].en}) from your birth star ${NAKSHATRAS[birthNak]}, ${TARAS[tara].text}.`,
  taraBad: (tara) => `Tara Bala: ${TARAS[tara].name} (${TARAS[tara].en}) from your birth star, ${TARAS[tara].text}.`,
  taraNeutral: (tara) => `Tara Bala: ${TARAS[tara].name} (${TARAS[tara].en}), ${TARAS[tara].text}.`,
  chandrashtamaBlock: `Chandrashtama: the Moon is in the 8th sign from your Moon, the most sensitive days of the month.`,
  chandrashtama: 'Chandrashtama: the Moon is in the 8th sign from your Moon.',
  cbGood: (house) => `Chandra Bala: the Moon is ${house}${['', 'st', 'nd', 'rd'][house] ?? 'th'} from your Moon, a strong Moon for you.`,
  cbBad: (house, label) => `Chandra Bala: ${label} (${house}th from your Moon).`,
  kharmas: (dhanu) => `Kharmas: the Sun is in ${dhanu ? 'Dhanu (Sagittarius)' : 'Meena (Pisces)'}, a month when weddings and house-warming are not held.`,
  chaturmas: (m) => `Chaturmas (${LUNAR_MONTHS[m]}): the gods' sleep from Devshayani to Prabodhini Ekadashi; weddings and house-warming wait.`,
  adhika: (m) => `Adhika (extra) ${LUNAR_MONTHS[m]}: the leap month is avoided for ceremonies.`,
  shukraAsta: 'Shukra asta: Venus is combust (too close to the Sun); weddings and house-warming are not held.',
  guruAsta: 'Guru asta: Jupiter is combust (too close to the Sun); weddings and house-warming are not held.',
  panchakaFuneral: 'Panchaka: the Moon is in Aquarius or Pisces; a cremation now needs the five-effigy remedy.',
  panchakaBed: (bed) => `Panchaka: no ${bed ? 'making or setting a bed' : 'roofing'} while the Moon is in Aquarius or Pisces.`,
  panchakaSouth: 'Panchaka: do not set out towards the south.',
  best: (o) => `${o.from}–${o.to}${o.abhijit === 'is' ? ' (Abhijit muhurta)' : o.abhijit === 'takes' ? ', taking in Abhijit muhurta' : ''}, clear of Rahu Kalam ${o.rahuFrom}–${o.rahuTo}${o.bhadra ? ' and Bhadra' : ''}`,
  panchang: (o) => `Panchang at sunrise (${o.sunrise}): ${o.tithi}, ${NAKSHATRAS[o.nak]}, ${YOGAS[o.yoga]} yoga, ${karanaName(o.karana)} karana.`,
  slotsNote:
    'The day and night choghadiya (eight each, from sunrise and from sunset, as most North Indian panchangs give them), with Rahu Kalam, Yamaganda, Gulika and Vishti (Bhadra) marked poor and Abhijit muhurta good; before sunrise it is still the previous Hindu day\'s night.',
  chog: (name, gloss) => `${name} choghadiya (${gloss})`,
  chogNote: {
    amrit: 'the best choghadiya, good for all work',
    shubh: 'auspicious, good for ceremonies and starts',
    labh: 'gain, good for business and study',
    chalGood: 'moving, the choghadiya for travel',
    chal: 'moving: neutral, best for travel',
    udvegGov: 'anxiety, but held good for dealings with government',
    udveg: 'anxiety: avoided for new work',
    kaal: 'loss: avoided for new work',
    rog: 'illness: avoided for new work',
  },
  whose: (vara, night) => (vara !== null ? `, ${DAY_NAME[vara]}'s night` : night ? ', night' : ''),
  bar: {
    rahu: { name: 'Rahu Kalam', note: "Rahu's period: no new starts" },
    yama: { name: 'Yamaganda', note: "Yama's period: no new starts" },
    gulika: { name: 'Gulika Kalam', note: "Gulika's period (Saturn's son): avoided for new starts" },
    vishti: { name: 'Vishti (Bhadra)', note: 'Vishti karana: no auspicious work' },
  },
  barJoin: (names) => names.join(' + '),
  abhijit: 'Abhijit muhurta',
  abhijitNote: 'the victorious midday muhurta, good for any start',
}
