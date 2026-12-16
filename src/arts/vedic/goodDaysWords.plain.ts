// Plain English for Hindu astrology on the Good days screen (ROADMAP 8e). Same shape as VEDIC_GD_EN:
// each reason leads with everyday words, and the art's own term follows after the TERM mark
// (src/calendar/gooddays/term.ts). Entries left as VEDIC_GD_EN were plain already.
import { DAY_NAME } from '../../calendar/gooddays/weekdays.ts'
import { addTerm, cap, pt, termOf, textOf, withTerm } from '../../calendar/gooddays/term.ts'
import { LUNAR_MONTHS, TARAS } from './panchang.ts'
import { NAKSHATRAS, YOGAS, karanaName, tithiName } from './vedic.ts'
import { VEDIC_GD_EN, type NakClass, type VedicGdWords } from './goodDaysWords.ts'

const ord = (n: number) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`
const NAK_PLAIN: Record<NakClass, string> = { fixed: 'steady', movable: 'moving', fierce: 'fierce', mixed: 'mixed', swift: 'quick', soft: 'gentle', sharp: 'sharp' }

export const VEDIC_GD_PLAIN_EN: VedicGdWords = {
  ...VEDIC_GD_EN,
  tithi: (shukla, t) => {
    const n = ((t - 1) % 15) + 1
    const text = t === 15 ? 'the full-moon day' : t === 30 ? 'the new-moon day' : `the ${ord(n)} day of the ${shukla ? 'waxing' : 'waning'} moon`
    return withTerm(text, `${shukla ? 'Shukla' : 'Krishna'} ${tithiName(t)}`)
  },
  amavasyaRite: withTerm('New moon: the day for rites to the ancestors.', 'Amavasya'),
  amavasya: withTerm('New moon: no new starts.', 'Amavasya'),
  rikta: (tn) => addTerm(cap(pt`${tn} is an “empty” day of the moon: avoided for happy starts.`), 'Rikta tithi'),
  goodTithi: (tn) => addTerm(cap(pt`${tn}: a lucky day of the moon.`), 'tithi'),
  lateWaning: (tn) => addTerm(cap(pt`${tn}: late in the waning moon, weaker for weddings and house-warming.`), 'tithi'),
  ekadashi: withTerm('A day of fasting and devotion.', 'Ekadashi'),
  purnima: withTerm('Full moon: a holy day for worship.', 'Purnima'),
  sankranti: withTerm('The Sun changes sign today: avoided for choosing a time.', 'Sankranti'),
  nakClass: NAK_PLAIN,
  nak: (n, cls) => withTerm(`a ${NAK_PLAIN[cls]} star group`, `${NAKSHATRAS[n]} nakshatra, ${VEDIC_GD_EN.nakClass[cls]}`),
  nakSuits: (nn) => pt`The Moon is in ${nn}, which suits this in the old books.`,
  nakAvoid: (nn) => pt`The Moon is in ${nn}, avoided for gentle and happy work.`,
  nakPlain: (nn) => pt`The Moon is in ${nn}.`,
  nakMoves: (n, time) => withTerm(`The Moon moves into the next star group at ${time}.`, `${NAKSHATRAS[n]} nakshatra`),
  beneficDay: (wd) => withTerm(`${DAY_NAME[wd]} is a kindly weekday for happy starts.`, `${['', 'Moon', '', 'Mercury', 'Jupiter', 'Venus'][wd]}, benefic`),
  harshDay: (wd) => withTerm(`${DAY_NAME[wd]} is a harsh weekday for happy starts.`, `${wd === 2 ? 'Mars' : 'Saturn'}, malefic`),
  loanTuesday: withTerm('Custom says a loan taken on a Tuesday is hard to clear.', 'Mangalvar'),
  repayTuesday: withTerm('Custom says a debt paid off on a Tuesday does not come back.', 'Mangalvar'),
  noHaircut: (wd) => withTerm(`No haircut on a ${wd === 2 ? 'Tuesday' : 'Saturday'}, by the old rules.`, 'Kshaura rules'),
  mahapata: (y) => withTerm('One of the two worst pairings of Sun and Moon: never used for choosing a time.', `${YOGAS[y]} yoga, Mahapata`),
  badYoga: (y) => withTerm('The pairing of Sun and Moon at sunrise is an unlucky one.', `${YOGAS[y]} yoga`),
  goodYoga: (y) => withTerm('The pairing of Sun and Moon today is a lucky one.', `${YOGAS[y]} yoga`),
  vishti: (from, to) => withTerm(`Don't hold happy events ${from}–${to ?? 'after midnight'}: an unlucky stretch.`, 'Vishti (Bhadra) karana'),
  taraGood: (tara, birthNak) => withTerm(`Today's star is good for you, counted from your birth star: ${TARAS[tara].text}.`, `Tara Bala: ${TARAS[tara].name} (${TARAS[tara].en}) from ${NAKSHATRAS[birthNak]}`),
  taraBad: (tara) => withTerm(`Today's star is poor for you, counted from your birth star: ${TARAS[tara].text}.`, `Tara Bala: ${TARAS[tara].name} (${TARAS[tara].en})`),
  taraNeutral: (tara) => withTerm(`Today's star is the same as your birth star: ${TARAS[tara].text.replace(/^the star of your birth: /, '')}.`, `Tara Bala: ${TARAS[tara].name} (${TARAS[tara].en})`),
  chandrashtamaBlock: withTerm('The Moon is in its hardest place for you: the most sensitive days of your month.', 'Chandrashtama, the 8th sign from your Moon'),
  chandrashtama: withTerm('The Moon is in its hardest place for you.', 'Chandrashtama, the 8th sign from your Moon'),
  cbGood: (house) => withTerm('The Moon is strong for you today.', `Chandra Bala: ${ord(house)} from your Moon`),
  cbBad: (house) => withTerm('The Moon is weak for you today.', `Chandra Bala: ${ord(house)} from your Moon`),
  kharmas: (dhanu) => withTerm(`A month when weddings and house-warmings are not held (the Sun is in ${dhanu ? 'Sagittarius' : 'Pisces'}).`, 'Kharmas'),
  chaturmas: (m) => withTerm('The four months when the gods sleep: weddings and house-warmings wait.', `Chaturmas (${LUNAR_MONTHS[m]})`),
  adhika: (m) => withTerm('An extra month in the Hindu calendar: avoided for ceremonies.', `Adhika ${LUNAR_MONTHS[m]}`),
  shukraAsta: withTerm('Venus is lost in the Sun’s glare: weddings and house-warmings are not held.', 'Shukra asta'),
  guruAsta: withTerm('Jupiter is lost in the Sun’s glare: weddings and house-warmings are not held.', 'Guru asta'),
  panchakaFuneral: withTerm('The Moon is in Aquarius or Pisces: a cremation now needs a special remedy (five effigies).', 'Panchaka'),
  panchakaBed: (bed) => withTerm(`No ${bed ? 'making or setting up a bed' : 'roofing'} while the Moon is in Aquarius or Pisces.`, 'Panchaka'),
  panchakaSouth: withTerm('Don’t set out towards the south today.', 'Panchaka'),
  best: (o) =>
    withTerm(
      `${o.from}–${o.to}${o.abhijit === 'is' ? ', the lucky midday stretch' : o.abhijit === 'takes' ? ', taking in the lucky midday stretch' : ''}, clear of the unlucky stretch ${o.rahuFrom}–${o.rahuTo}${o.bhadra ? ' and the unlucky half-day' : ''}`,
      o.abhijit ? 'Abhijit muhurta' : null,
      'Rahu Kalam',
      o.bhadra ? 'Bhadra' : null,
    ),
  panchang: (o) => withTerm(`Sunrise at ${o.sunrise}.`, `panchang: ${termOf(o.tithi) ?? o.tithi}, ${NAKSHATRAS[o.nak]}, ${YOGAS[o.yoga]} yoga, ${karanaName(o.karana)} karana`),
  slotsNote: withTerm(
    'Day and night are each cut into eight stretches, from sunrise and from sunset, as most North Indian almanacs give them. The unlucky stretches are marked poor and the lucky midday stretch good. Before sunrise it still counts as the night before.',
    'choghadiya, Rahu Kalam, Yamaganda, Gulika, Vishti (Bhadra), Abhijit muhurta',
  ),
  chog: (name, gloss) => withTerm(`${cap(gloss)} time`, `${name} choghadiya`),
  chogNote: {
    amrit: 'the best stretch, good for all work',
    shubh: 'lucky, good for ceremonies and starts',
    labh: 'gain, good for business and study',
    chalGood: 'moving, the stretch for travel',
    chal: 'moving: so-so, best for travel',
    udvegGov: 'unsettled, but good for dealing with government',
    udveg: 'unsettled: avoid new work',
    kaal: 'loss: avoid new work',
    rog: 'illness: avoid new work',
  },
  bar: {
    rahu: { name: withTerm('Unlucky stretch', 'Rahu Kalam'), note: 'no new starts' },
    yama: { name: withTerm('Unlucky stretch', 'Yamaganda'), note: 'no new starts' },
    gulika: { name: withTerm('Unlucky stretch', 'Gulika Kalam'), note: 'avoided for new starts' },
    vishti: { name: withTerm('Unlucky half-day', 'Vishti (Bhadra)'), note: 'no happy events' },
  },
  barJoin: (names) => withTerm([...new Set(names.map(textOf))].join(' + '), ...names.map(termOf)),
  abhijit: withTerm('Lucky midday stretch', 'Abhijit muhurta'),
  abhijitNote: 'the winning stretch around midday, good for any start',
}
