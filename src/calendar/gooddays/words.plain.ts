// Plain English for the Good days screen (ROADMAP 8e). Same shape as EN in words.ts: every
// reason, note and label leads with everyday words (why the day or hour is good or bad for
// this, and what to do), and the art's own term follows after the TERM mark (term.ts), for the
// screen to show in small grey type. Entries left as EN were plain already. Calendar files,
// Export and Today keep using EN, so their text does not change.
import { enActivity } from '../almanac'
import { BRANCH_INFO, type Branch, type Element, type PillarName } from '../../core/ganzhi'
import type { Role } from '../purposes'
import { DAY_PLANET_EN, DAY_PLANET_TH, S } from '../../systems/thai/thai'
import { REUK_TEXT, TAKSA_TEXT } from '../../systems/thai/texts'
import { PALACE_EN, STARS, type Rokuyo, type Star } from '../../systems/ninestar/ninestar'
import { DAY_SUITS } from '../../systems/numerology/texts'
import type { Hua, PalaceName } from '../../systems/ziwei/ziwei'
import { LUNAR_MONTHS, TARAS } from '../../systems/vedic/panchang'
import { NAKSHATRAS, YOGAS, karanaName, tithiName } from '../../systems/vedic/vedic'
import { ANIMAL, ASPECT_NAME, DAY_NAME, EN, HOUR_GLOSS, HOUR_GOD_EN, KOKU, ROKUYO_EN, SI_KO, type FsMansion, type GoodDaysWords, type NakClass } from './words'
import { addTerm, cap, joinTermed, pt, termOf, textOf, withTerm } from './term'

const rk = (r: Rokuyo) => `${r} ${ROKUYO_EN[r]}`
const animal = (b: Branch) => BRANCH_INFO[b].animal
const lowerActs = (terms: string[]) => terms.map(enActivity).join(', ').toLowerCase()
const dirs = (ps: string[]) => ps.map((p) => PALACE_EN[p as keyof typeof PALACE_EN]).join(', ')
const godTerm = (lucky: boolean, god: string) => `${lucky ? '黃道 Yellow Path' : '黑道 Black Path'}, ${god} ${HOUR_GOD_EN[god] ?? ''}`.trim()
/** The 子 hour's two halves, in words. */
const ziPart = (branch: Branch, part: -1 | 0 | 1, late: string) => (part === 1 ? `, ${late}` : branch === '子' ? ', early part' : '')
const ord = (n: number) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`

/** What each Ten Gods role brings, in everyday words. */
const ROLE: Record<Role, string> = { Wealth: 'money', Output: 'ideas and results', Influence: 'standing and authority', Resource: 'support and learning', Companion: 'friends and allies' }
const PILLAR: Record<PillarName, string> = { year: 'birth year', month: 'birth month', day: 'birth day', hour: 'birth hour' }
const MOD_WORD = { cardinal: 'good for a quick start', fixed: 'good for what should last', mutable: 'good for what may change' }
/** Each Ming Gua direction's gift, in everyday words. */
const MANSION: Record<FsMansion, string> = { shengQi: 'success', tianYi: 'health', yanNian: 'relationships', fuWei: 'calm' }
const MANSION_ZH: Record<FsMansion, string> = { shengQi: '生氣', tianYi: '天醫', yanNian: '延年', fuWei: '伏位' }
/** The Zi Wei palaces as the parts of life they cover. */
export const PALACE_PLAIN: Record<PalaceName, string> = {
  命宮: 'self', 兄弟: 'brothers, sisters and peers', 夫妻: 'love and marriage', 子女: 'children', 財帛: 'money', 疾厄: 'health',
  遷移: 'travel and life away from home', 交友: 'friends and helpers', 官祿: 'work and career', 田宅: 'home and property', 福德: 'peace of mind', 父母: 'parents',
}
const HUA_PLAIN: Record<Hua, string> = { 祿: 'gain', 權: 'power', 科: 'recognition', 忌: 'an obstacle' }
const NAK_PLAIN: Record<NakClass, string> = { fixed: 'steady', movable: 'moving', fierce: 'fierce', mixed: 'mixed', swift: 'quick', soft: 'gentle', sharp: 'sharp' }
const FS_STAR_SHORT = (s: Star) => `${STARS[s].ja.slice(0, 2)} ${STARS[s].en.replace(/ (Water|Earth|Wood|Metal|Fire)$/, '')}`
const FS_WHY = {
  ruling: 'the brightest star of this era',
  white: 'a lucky white star',
  scholarGood: 'favours study and romance, good for this',
  scholar: 'a gentle star for study',
  quarrel: 'brings arguments',
  robbery: 'brings loss and theft',
  sickness: 'brings illness',
  five: 'the worst star',
}
/** Rokuyo slot notes ("先勝: before noon is lucky") as words with the 六曜 name as the term. */
const splitHead = (s: string) => {
  const i = s.indexOf(': ')
  return i < 0 ? s : withTerm(s.slice(i + 2).replace(/^./, (c) => c.toUpperCase()), s.slice(0, i))
}
const mapHours = (r: Record<Rokuyo, string[]>) => Object.fromEntries(Object.entries(r).map(([k, xs]) => [k, xs.map(splitHead)])) as Record<Rokuyo, string[]>
const ROKUYO_TIME: Record<Rokuyo, string | undefined> = { 大安: 'any time of day', 先勝: 'the morning, before noon', 友引: 'morning or evening; avoid 11:00–13:00', 先負: 'the afternoon, from 14:00', 赤口: 'only 11:00–13:00', 仏滅: undefined }
const elWord = (el: Element) => el.toLowerCase()

export const PLAIN_EN: GoodDaysWords = {
  ...EN,
  comma: (xs) => joinTermed(xs, ', '),
  semi: (xs) => joinTermed(xs, '; '),

  chinese: {
    ...EN.chinese,
    pathHour: (lucky, god) => withTerm(lucky ? 'a lucky hour in the Chinese almanac' : 'an unlucky hour in the Chinese almanac', godTerm(lucky, god)),
    clashDay: withTerm('clashes with the day itself', '日破'),
    nothing: 'the almanac rates this hour bad for everything',
    clashMyDay: (b) => withTerm('clashes with your birth chart', `冲 day branch ${b}`),
    elHelps: (el) => `the hour's ${elWord(el)} element is good for you`,
    elWeak: (el) => `the hour's ${elWord(el)} element works against you`,
    clashMyYear: (b) => withTerm('clashes with your birth year', `冲 year branch ${b}`),
    hourLabel: (stem, branch, part) => withTerm(`${animal(branch)} hour${ziPart(branch, part, 'late part, counted with the next day')}`, `${stem}${branch}`),
    bestWhy: (f) => [
      ...(f.lucky ? [withTerm('a lucky hour', `黃道 ${f.god}`)] : []),
      ...(f.fits.length ? [`good for ${f.fits.map(enActivity).join(', ').toLowerCase()}`] : []),
      ...(f.el ? [`its ${elWord(f.el)} element is good for you`] : []),
    ],
    best: (range, gz, why) => withTerm(`${range}${why.length ? `: ${why.map(textOf).join(', ')}` : ''}`, `${gz} hour`, ...why.map(termOf)),
    slotsNote: (chart) =>
      withTerm(`The day in two-hour blocks. Each block is rated by the Chinese almanac's lucky and unlucky hours${chart ? ' and by your birth chart' : ''}.`, '時辰, 黃道 and 黑道 hours'),
    dayPillar: () => '',
    day: (f) => {
      const reasons: string[] = []
      const warnings: string[] = []
      if (f.nothing) warnings.push(withTerm('The Chinese almanac says today is good for nothing important.', '诸事不宜'))
      if (f.suits.length) reasons.push(withTerm(`The almanac marks today good for ${lowerActs(f.suits)}.`, `宜 ${f.suits.join(' ')}`))
      if (f.avoid.length) warnings.push(withTerm(`The almanac says avoid ${lowerActs(f.avoid)} today.`, `忌 ${f.avoid.join(' ')}`))
      if (f.yellow) reasons.push(withTerm('A lucky day in the Chinese almanac.', godTerm(true, f.god)))
      else warnings.push(withTerm('An unlucky day in the Chinese almanac.', godTerm(false, f.god)))
      const off = `建除 ${f.officer} ${f.officerEn}`
      if (f.officerGood === true) reasons.push(withTerm('Today is a good day in the almanac’s 12-day cycle.', off))
      else if (f.officerGood === false) warnings.push(withTerm('Today is a weak day in the almanac’s 12-day cycle: poor for new starts.', off))
      if (f.mansion) reasons.push(withTerm('The star group that rules today is a lucky one.', `二十八宿 ${f.mansion}`))
      const p = f.person
      if (p) {
        if (p.clashDay) warnings.push(withTerm('Today clashes with your own birth day: a poor day for you personally.', `冲 day branch ${p.day}, your 破日`))
        if (p.clashYear) warnings.push(withTerm('Today clashes with your birth year (your Chinese zodiac animal).', `冲 year branch ${p.year}`))
        const note = (n: (typeof p.notes)[number]) =>
          n.kind === 'el'
            ? withTerm(`the day's ${elWord(n.el)} element ${n.good ? 'helps you' : 'works against you'}`, `day ${n.what}`)
            : withTerm(`it clashes with your ${n.with.map((x) => PILLAR[x]).join(' and ')}`, n.zh)
        if (p.verdict === 'favourable') reasons.push(pt`Today suits your birth chart: ${joinTermed(p.notes.filter((n) => n.kind === 'el' && n.good).map(note), ', ')}.`)
        if (p.verdict === 'challenging') warnings.push(pt`Today does not sit well with your birth chart: ${joinTermed(p.notes.map(note), ', ')}.`)
        for (const h of p.harmony) reasons.push(withTerm('Today gets on well with your own birth day.', h.zh))
        if (p.helps.length) reasons.push(withTerm(`Today brings ${p.helps.map((r) => ROLE[r]).join(' and ')}, which this matter needs.`, '十神 Ten Gods'))
      }
      return { reasons, warnings }
    },
  },

  thai: {
    ...EN.thai,
    thongchai: withTerm("This year's luckiest weekday in the Thai calendar: good for starting things.", 'วันธงชัย'),
    athibodi: withTerm('Good for taking up a post and for dealing with bosses and officials.', 'วันอธิบดี'),
    ubatBlock: withTerm("An unlucky weekday this Thai year: the old books say don't hold weddings, openings or other happy events.", 'วันอุบาทว์'),
    ubat: withTerm('An unlucky weekday this Thai year.', 'วันอุบาทว์'),
    lokaBlock: withTerm("This year's worst weekday in the Thai calendar for anything new.", 'วันโลกาวินาศ'),
    loka: withTerm('A bad weekday this Thai year.', 'วันโลกาวินาศ'),
    goodDithi: (names) => withTerm('A lucky day of the lunar month.', `ดิถี ${names.join(', ')}`),
    banBlock: (names) => withTerm('The old books ban happy ceremonies on this day of the lunar month.', names.join(', ')),
    ban: (names) => withTerm('A day of the lunar month the old books warn against.', names.join(', ')),
    badDithi: (names) => withTerm('An unlucky day of the lunar month.', `ดิถี ${names.join(', ')}`),
    akkhaniroth: (_th, en) => withTerm(`The old books say avoid ${en} today.`, 'ดิถีอัคนิโรธ'),
    kalakiniBlock: (wd) => withTerm(`${DAY_NAME[wd]} is the unlucky weekday for someone born on your day: avoid it for anything important.`, 'วันกาลกิณี, ทักษา'),
    kalakini: (wd) => withTerm(`${DAY_NAME[wd]} is your unlucky weekday.`, 'วันกาลกิณี'),
    placeServes: (wd, place) => withTerm(`${DAY_NAME[wd]} brings you ${TAKSA_TEXT[place].text}, which helps with this.`, `วัน${place}, ทักษา`),
    placeGood: (wd, place) => withTerm(`${DAY_NAME[wd]} is a good weekday for you (${TAKSA_TEXT[place].en.toLowerCase()}).`, `วัน${place}, ทักษา`),
    holyPrayer: withTerm('A Buddhist holy day: the best day for merit, prayer and temple visits.', 'วันพระ'),
    holyAvoid: withTerm('A Buddhist holy day: custom avoids this today, as monks keep their own observances.', 'วันพระ'),
    noWedWednesday: withTerm('Thai custom says don’t marry on a Wednesday: Mercury is unsteady, and a marriage should last.', 'ห้ามแต่งงานวันพุธ'),
    samrot7: (friday) => withTerm(`Weddings are avoided on the 7th day of the waxing or waning moon${friday ? ', above all on a Friday' : ''}.`, 'สมรส 7'),
    riangmon: withTerm('A traditional wedding day.', 'ดิถีเรียงหมอน'),
    noMoveSaturday: withTerm('Thai custom says don’t move into a new house on a Saturday.', 'ห้ามขึ้นบ้านใหม่วันเสาร์'),
    noHaircutWednesday: withTerm('Thai custom says no haircut on a Wednesday.', 'ห้ามตัดผมวันพุธ'),
    noCremationFriday: withTerm('Thai custom says no cremation on a Friday.', 'ห้ามเผาศพวันศุกร์'),
    phaophi15: withTerm('Cremation is avoided on the 15th day of the moon.', 'เผาผี 15'),
    reukSuits: (r) => withTerm(`The Moon this morning suits this: ${REUK_TEXT[r].split(': ')[1]}.`, S.REUK_TH[r]),
    reukHarsh: (r) => withTerm(`The Moon this morning is in a harsh spot: ${REUK_TEXT[r].split(': ')[1]}.`, `${S.REUK_TH[r]}, ฤกษ์ร้าย`),
    reukPlain: (r) => withTerm(`The Moon this morning brings ${REUK_TEXT[r].split(': ')[1]}.`, S.REUK_TH[r]),
    best: (o) =>
      withTerm(
        `${o.from}–${o.to}${o.why.length ? `: ${o.why.map(textOf).join(', ')}` : ''}`,
        `ยามอัฐกาล, ${o.night ? 'night' : 'day'} watch ${o.index}, ${DAY_PLANET_TH[o.planet]} ${DAY_PLANET_EN[o.planet]}`,
        ...o.why.map(termOf),
      ),
    yourPlanet: (place) => withTerm(`its planet is good for you (${TAKSA_TEXT[place].en.toLowerCase()})`, `ดาว${place}`),
    kalakiniPlanet: withTerm('its planet is your unlucky one', 'ดาวกาลกิณี'),
    reukName: (r) => withTerm(`the Moon brings ${REUK_TEXT[r].split(': ')[1].split(',')[0]}`, S.REUK_TH[r]),
    harsh: (r) => withTerm('the Moon is in a harsh spot', `${S.REUK_TH[r]}, ฤกษ์ร้าย`),
    watchLabel: (o) =>
      withTerm(
        `${o.night ? 'Night' : 'Day'} block ${o.index}${o.prevWeekday !== null ? `, ${DAY_NAME[o.prevWeekday]} night` : ''}`,
        `${o.night ? 'ยามกลางคืน' : 'ยามกลางวัน'}, ${DAY_PLANET_TH[o.planet]} ${DAY_PLANET_EN[o.planet]}`,
      ),
    slotsNote: withTerm(
      'The day in blocks of an hour and a half: eight by day from 06:00 and eight by night from 18:00. Each block is rated by the weekday you were born on and by the Moon. Before 06:00 it still counts as the night before, as Thai custom has it.',
      'ยามอัฐกาล, ทักษา, ฤกษ์',
    ),
  },

  western: {
    ...EN.western,
    moonMod: (s, mod) => withTerm(`The Moon is in ${s}: ${MOD_WORD[mod]}.`, `${mod} sign`),
    exaltTaurus: withTerm('The Moon is at its strongest in Taurus: steady and fruitful.', 'exalted'),
    homeCancer: withTerm('The Moon is strong in Cancer, its own sign.', 'domicile'),
    fallScorpio: withTerm('The Moon is weak in Scorpio: feelings run deep and things can turn sour.', 'fall'),
    detrCapricorn: withTerm('The Moon is ill at ease in Capricorn: cool and hard going.', 'detriment'),
    vocAll: (span) =>
      withTerm(`All through the hours you can use (${span}), the Moon is idle: it makes no more contact with other planets before it changes sign. The old advice is that what starts now comes to nothing.`, 'Moon void of course'),
    vocPart: (span) => withTerm(`Don't start anything ${span}: the Moon is idle then.`, 'Moon void of course'),
    mercury2: withTerm('Mercury seems to move backwards: astrologers avoid signing, launching, buying and travel plans now (delays, rework, misunderstandings).', 'Mercury retrograde'),
    mercury1: withTerm('Mercury seems to move backwards: expect delays and check the details twice.', 'Mercury retrograde'),
    mercuryStation: withTerm('Mercury is about to turn round: plans and messages may jolt.', 'Mercury station'),
    venus2: withTerm('Venus seems to move backwards: the old advice is not to marry or commit now; old loves and doubts return.', 'Venus retrograde'),
    venus1: withTerm('Venus seems to move backwards: not a time for a new look or big purchases.', 'Venus retrograde'),
    mars: withTerm('Mars seems to move backwards: effort stalls or backfires, so avoid surgery, fights and big building starts.', 'Mars retrograde'),
    aspect: (tone, body, angle, target) => {
      const t = target === 'Ascendant' ? 'rising sign' : target
      const b = body === 'Moon' || body === 'Sun' ? `the ${body}` : body
      const text = tone === 'help' ? `Today ${b} works well with your birth ${t}: a helpful day for you.` : tone === 'pressure' ? `Today ${b} puts pressure on your birth ${t}.` : `Today ${b} rubs a little against your birth ${t}.`
      return withTerm(text, `transiting ${body} ${ASPECT_NAME[angle]} natal ${target}`)
    },
    best: (from, to, ruler) => withTerm(`${from}–${to}: good for ${HOUR_GLOSS[ruler]}`, `hour of ${ruler}`),
    slotsNote: withTerm(
      'Daylight and darkness are each cut into twelve equal hours, from sunrise and from sunset. Each hour belongs to a planet and is rated by what that planet is good for, and by whether the Moon is idle.',
      'planetary hours, Moon void of course',
    ),
    hourLabel: (o) => {
      const name = o.kind === 'prevNight' ? `night hour ${o.n} of ${DAY_NAME[o.weekday]}` : o.kind === 'day' ? `day hour ${o.n}` : `night hour ${o.n}`
      return withTerm(`${o.ruler} hour${o.before ? ', from before midnight' : ''}${o.past ? ', on past midnight' : ''}`, `planetary hour, ${name}`)
    },
    hourMalefic: (ruler) => withTerm(`${ruler} is a harsh planet: ${HOUR_GLOSS[ruler]}`, 'malefic'),
    voc: withTerm('the Moon is idle: what starts now comes to nothing', 'Moon void of course'),
    plusVoc: (note) => withTerm(`${textOf(note)}; but the Moon is idle`, termOf(note), 'Moon void of course'),
  },

  japanese: {
    ...EN.japanese,
    taian: (r) => withTerm('The luckiest day of the six-day cycle: good for everything.', rk(r)),
    tomobikiFuneral: (r) => withTerm('Never hold a funeral today: it would “pull a friend” after the dead.', rk(r)),
    tomobikiCelebration: (r) => withTerm('Good for weddings and parties, which “bring friends” to share the joy.', rk(r)),
    tomobiki: (r) => withTerm('Good in the morning and the evening.', rk(r)),
    sensho: (r) => withTerm('Good in the morning, poor in the afternoon.', rk(r)),
    senbu: (r) => withTerm('Keep the morning quiet; the afternoon is better.', rk(r)),
    shakko: (r) => withTerm('Unlucky except around noon (11:00–13:00).', rk(r)),
    butsumetsuCelebration: (r) => withTerm('The unluckiest day of the six-day cycle: no weddings or engagements.', rk(r)),
    butsumetsuRites: (r) => withTerm('No bar to rites for the dead today.', rk(r)),
    butsumetsu: (r) => withTerm('The unluckiest day of the six-day cycle: most people avoid starting things or moving.', rk(r)),
    mark: {
      tensha: withTerm('The luckiest day in the Japanese calendar, when heaven forgives everything: good for any start.', '天赦日 Heaven’s pardon day'),
      ichiryuLoan: withTerm('Whatever starts today grows many times over, and so would a debt: don’t borrow.', '一粒万倍日 One grain, ten-thousandfold'),
      ichiryu: withTerm('What starts today grows many times over (debts too, so don’t borrow).', '一粒万倍日 One grain, ten-thousandfold'),
      ichiryuFuneral: withTerm('Grief may “multiply” today, so some people avoid funerals.', '一粒万倍日'),
      fujoju: withTerm('A day when whatever starts does not come to fruit.', '不成就日 Day of no success'),
      fujojuPlain: withTerm('A day when things started tend not to succeed.', '不成就日 Day of no success'),
      sanrinbo: withTerm('Builders never start work today (they say a fire would spread to three houses).', '三隣亡'),
      sanrinboMove: withTerm('Builders avoid this day, and some people also avoid moving in or buying a house.', '三隣亡'),
      tora: withTerm('Tiger day: the tiger travels far and comes home, so it is good for travel and money.', '寅の日'),
      toraWedding: withTerm('Weddings are avoided on a tiger day (the bride may “come home”).', '寅の日'),
      toraFuneral: withTerm('Funerals are avoided on a tiger day (death may “come back”).', '寅の日'),
      miWedding: withTerm('Some people avoid weddings today, as the goddess Benzaiten is jealous.', '巳の日'),
    },
    mi: (strong) => withTerm(`A day of the goddess Benzaiten: good for money and the arts${strong ? ', and the strongest of them (every 60 days)' : ''}.`, strong ? '己巳の日 Snake day' : '巳の日 Snake day'),
    starSupports: (star, mine) => withTerm("The day's energy supports you.", `day star ${star}, your main star ${mine} (九星 Nine Star Ki)`),
    starSame: (star) => withTerm("The day's energy matches yours.", `day star ${star} (九星 Nine Star Ki)`),
    starControls: (star, mine) => withTerm("The day's energy presses on you: a day of pressure.", `day star ${star}, your main star ${mine} (九星 Nine Star Ki)`),
    noDirection: withTerm('No direction is lucky for you both this year and this month, so a move now goes against your Japanese stars.', '九星 Nine Star Ki'),
    rokuyoTime: ROKUYO_TIME,
    best: (r, heads) => withTerm(`${cap(ROKUYO_TIME[r] ?? '')}${heads ? `; head ${dirs(heads)}` : ''}`, rk(r)),
    rokuyoHours: mapHours(EN.japanese.rokuyoHours),
    tomobikiFuneralHour: splitHead(EN.japanese.tomobikiFuneralHour),
    butsumetsuRitesHour: splitHead(EN.japanese.butsumetsuRitesHour),
    kokuLabel: (k, part) => {
      const [zh, an] = KOKU[k].split(' ')
      const name = `${an} hour`
      const text = part === 'night' ? `${name}, from 23:00 the night before` : part === 'on' ? `${name}, on to 01:00` : part ? `${name}, ${part} part` : name
      return withTerm(text, `${zh}の刻`)
    },
    slotsNote: (r) => withTerm('The day in two-hour blocks, rated by the good and bad times of today in the six-day cycle.', `刻, 六曜 ${rk(r)}`),
  },

  korean: {
    ...EN.korean,
    sonMove: (day) => withTerm('A day free of the wandering spirit: the day Koreans choose for moving (expect moving firms to be busy and dearer).', `손 없는 날, lunar day ${day}`),
    sonHouse: (day) => withTerm('No wandering spirit about: good for work on the house.', `손 없는 날, lunar day ${day}`),
    sonPlain: (day) => withTerm('A day free of the wandering spirit.', `손 없는 날, lunar day ${day}`),
    notSon: (day, dir) => withTerm(`The wandering spirit is in the ${dir} today: don't move or work towards the ${dir}.`, `not a 손 없는 날, lunar day ${day}`),
    breakDemolition: (o) => withTerm('A “breaking” day: avoid almost everything, but it is good for knocking things down.', EN.korean.officer(o)),
    breakFuneral: (o) => withTerm('Good only for knocking things down.', EN.korean.officer(o)),
    breakBlock: (o) => withTerm('The month’s “breaking” day: avoid almost everything.', EN.korean.officer(o)),
    officerAvoid: (o) => withTerm(`The Korean almanac says avoid ${o.avoid} today.`, EN.korean.officer(o)),
    officerGood: (o) => withTerm(`The Korean almanac rates today good for ${o.goodFor}.`, EN.korean.officer(o)),
    goodOfficer: (o) => withTerm(`A good day in the Korean almanac’s 12-day cycle (good for ${o.goodFor}).`, EN.korean.officer(o)),
    closingOfficer: (o) => withTerm(`A “closing” day in the Korean almanac’s 12-day cycle (avoid ${o.avoid}).`, EN.korean.officer(o)),
    clashDayRite: (gz, mine) => withTerm('Today clashes with your own birth day.', `${gz} 충 day branch ${mine}`),
    clashDayBlock: (gz, mine) => withTerm('Today clashes with your own birth day: avoid big personal decisions, signing or moving.', `${gz} 충 day branch ${mine}`),
    clashYear: (b, mine) => withTerm('Today clashes with your birth year (your zodiac animal).', `${b} 충 year branch ${mine}`),
    samjae: (name) => withTerm('You are in your three hard years: keep big starts modest and well prepared.', `삼재, ${name}`),
    leapGood: withTerm('A leap month: custom says the spirits are not watching, so it is good for moving, repairs, graves and burial clothes.', '윤달'),
    leapWedding: withTerm('Custom avoids weddings in a leap month.', '윤달'),
    holidayClosed: (h) => withTerm(`${h.en}: a public holiday in Korea, so offices are closed.`, h.ko),
    holidayFamily: (h) => withTerm(`${h.en}: a family holiday, not used for weddings or moves.`, h.ko),
    holidayRite: (h) => withTerm(`${h.en}: a traditional day for rites.`, h.ko),
    slotsNote: (shift, person) =>
      withTerm(
        `The day in two-hour blocks by local sun time, so each starts ${Math.abs(shift)} minutes ${shift >= 0 ? 'after' : 'before'} the odd hour on the clock here. Each block is rated by the lucky and unlucky hours, the day's helper hour and clashes${person ? ' with the day and your chart' : ' with the day'}.`,
        '시, 황도시 and 흑도시, 귀인시',
      ),
    god: (g) => withTerm(g.yellow ? 'a lucky hour' : 'an unlucky hour', `${g.yellow ? '황도시' : '흑도시'} ${g.ko} ${g.hanja} (${g.en})`),
    gwiin: withTerm('a helper hour for the day', '귀인시'),
    clashDay: (b) => withTerm('clashes with the day itself', `${b} 일파`),
    clashMyDay: (b) => withTerm('clashes with your birth day', `충 day branch ${b}`),
    clashMyYear: (b) => withTerm('clashes with your birth year', `충 year branch ${b}`),
    hourLabel: (i, gz, branch, part) =>
      withTerm(`${ANIMAL[i]} hour${branch === '子' ? (part === 1 ? ', late part' : ', early part') : ''}`, `${branch === '子' ? (part === 1 ? '야자시 夜子時 ' : '조자시 朝子時 ') : ''}${SI_KO[i]}시 ${gz}時`),
  },

  numerology: {
    ...EN.numerology,
    name: (who, label) => withTerm(who === 'Personal' ? `Your number for the day, ${label}` : `Everyone's number for the day, ${label}`, `${who} Day`),
    master: (name, master) => addTerm(pt`${name}: a rare double number that suits this${master === 11 ? ' (inspiration and insight)' : ' (building something that lasts)'}.`, 'master number'),
    mine: (lp) => withTerm(`Your number for the day matches your life number, ${lp}: a day that feels like your own.`, 'Personal Day = Life Path'),
    test: (ch) => withTerm(`Your number for the day matches the lesson you are working on now, ${ch}: that lesson tends to show up today.`, 'Challenge number'),
    year9: withTerm('You are in the last year of a nine-year cycle, a year for finishing rather than founding: keep new ventures small until January.', 'Personal Year 9'),
    year1: withTerm('You are in the first year of a new nine-year cycle: good for beginnings.', 'Personal Year 1'),
    month: (label) => withTerm(`Your number for this month, ${label}, also suits this.`, 'Personal Month'),
    slotsNote: withTerm("Numerology rates whole days, not hours: the day's numbers hold from midnight to midnight.", 'Personal and Universal Day'),
    best: (name, n) => pt`${name}: ${DAY_SUITS[n].suits}. The best number for this.`,
    good: (name, n) => pt`${name}: ${DAY_SUITS[n].suits}.`,
    poor: (name, n) => pt`${name}: a poor fit; this number is better for ${DAY_SUITS[n].suits}, and warns against ${DAY_SUITS[n].avoid}.`,
  },

  flyingstars: {
    ...EN.flyingstars,
    star: FS_STAR_SHORT,
    s9: (name) => withTerm('The day’s star is the brightest one of this 20-year era: good for celebrations.', `day star ${name}, Period 9 (2024–2043)`),
    white: (name) => withTerm('The day’s star is one of the three lucky white stars: good for most things.', `day star ${name}`),
    s4Good: (name) => withTerm('The day’s star favours study and romance: good for this.', `day star ${name}`),
    s4: (name) => withTerm('The day’s star is a gentle one that favours study and romance.', `day star ${name}`),
    s3: (name) => withTerm('The day’s star brings arguments: quarrels and gossip come easily.', `day star ${name}`),
    s7: (name) => withTerm('The day’s star brings loss and theft: guard your money and agreements.', `day star ${name}`),
    s2: (name) => withTerm('The day’s star brings illness.', `day star ${name}`),
    s5Block: (name) => withTerm('The day’s star is the worst one, and it sits in the centre: never move in or break ground today.', `day star ${name}`),
    s5: (name) => withTerm('The day’s star is the heaviest bad-luck star.', `day star ${name}`),
    breaker: (off) => withTerm('The month’s breaking day: avoid important starts.', off, '月破 month breaker'),
    verdict: (off, reasons) => addTerm(cap(pt`${joinTermed(reasons.map(fsPlain), '; ')}.`), off),
    goodOfficer: (off) => withTerm('A good day in the almanac’s 12-day cycle.', off),
    closeOfficer: (off) => withTerm('A “closing” day in the almanac’s 12-day cycle: poor for new starts.', off),
    yearBreaker: (b, yb) => withTerm('The worst kind of day in the year: today clashes with the year itself.', `歲破日 year breaker, ${b} 冲 ${yb}`),
    clashBirth: (b) => withTerm('Today clashes with your birth year.', `冲 ${b}`),
    affliction: { y5: "this year's worst star", y2: "this year's sickness star", ySanSha: "this year's danger side", yBreak: 'clashes with the year', m5: "this month's worst star", m2: "this month's sickness star", mBreak: 'clashes with the month' },
    travelAvoid: (list) => withTerm(`Directions not to head towards: ${list.join('; ')}.`, 'afflicted directions: 五黃 二黑 三煞 歲破 月破'),
    houseAvoid: (list) => withTerm(`Don't break ground, renovate or move towards: ${list.join('; ')}.`, 'afflicted directions: 五黃 二黑 三煞 歲破 月破'),
    kuaClear: (kua, ds) =>
      withTerm(`Your own lucky directions that are clear this month: ${ds.map((d) => `${PALACE_EN[d.p]} (${MANSION[d.m]})`).join(', ')}.`, `Ming Gua ${kua}: ${ds.map((d) => MANSION_ZH[d.m]).join(' ')}`),
    kuaNone: (kua) => withTerm('All your own lucky directions have a bad star on them this month.', `Ming Gua ${kua}`),
    slotsNote: withTerm(
      'The day in two-hour blocks, each with its own star. Each block is rated by what its star means for this, by whether the hour clashes with the day and by any clash with your birth year.',
      '時家紫白 hourly flying stars',
    ),
    hourWhy: FS_WHY,
    hourStar: (s, why) => withTerm(FS_WHY[why], `star ${STARS[s].ja.slice(0, 2)}`),
    hourBreaker: (b) => withTerm('clashes with the day', `hour breaker, ${b}`),
    hourClashBirth: (b) => withTerm('clashes with your birth year', `冲 ${b}`),
    hourLabel: (o) => withTerm(`${animal(o.branch)} hour${ziPart(o.branch, o.late ? 1 : 0, "late part, the next day's")}`, `${o.branch}, star ${o.star} ${STARS[o.star].ja.slice(0, 2)}`),
  },

  ziwei: {
    ...EN.ziwei,
    palace: (n) => withTerm(PALACE_PLAIN[n], `${n}宮`.replace('宮宮', '宮')),
    dayIn: (p) => addTerm(pt`The day falls on the ${p} part of your chart, the part that rules this matter.`, '流日'),
    dayNear: (p, main) => addTerm(pt`The day falls on the ${p} part of your chart, which backs up the ${main} part.`, '流日'),
    hua: (stem, star, h) => withTerm(`the day brings ${HUA_PLAIN[h]}`, `day stem ${stem}: ${star} 化${h}`),
    jiMain: (label, main) => cap(pt`${label} to the ${main} part of your chart: trouble lands right on this matter.`),
    jiIn: (label, p) => cap(pt`${label} to the ${p} part of your chart.`),
    jiNear: (label, main, from) => cap(pt`${label} to the ${from} part of your chart, which presses on the ${main} part.`),
    huaIn: (label, p) => cap(pt`${label} to the ${p} part of your chart.`),
    luNear: (label, main) => cap(pt`${label} that backs up the ${main} part of your chart.`),
    generalGood: (reasons) => withTerm('A good day for you in general.', reasons.join('; ')),
    generalCaution: (reasons) => withTerm('A day to take care in general.', reasons.join('; ')),
    hourJi: (star, palace) => withTerm(`an obstacle for ${PALACE_PLAIN[palace]}`, `${star} 化忌`),
    hourHua: (star, h) => withTerm(`brings ${HUA_PLAIN[h]}`, `${star} 化${h}`),
    hourPalace: (palace) => withTerm(`the hour falls on ${PALACE_PLAIN[palace]}`, `${palace}`),
    best: (range, gz, why) => withTerm(`${range}: ${why.map(textOf).join(', ')}`, `${gz} hour`, ...why.map(termOf)),
    noTouch: withTerm('nothing in this hour touches this matter', '四化'),
    hourLabel: (gz, branch, palace, part) => addTerm(pt`${animal(branch)} hour${ziPart(branch, part, "late part, the next day's first hour")}, on ${palace}`, gz),
    slotsNote: (palaces) =>
      withTerm(
        `The day in two-hour blocks. Each block is rated by whether the hour brings gain, power or recognition to the ${palaces.map(textOf).join(' and ')} part of your chart, or an obstacle onto it, and whether the hour falls there.`,
        '流時, 化祿 化權 化科 化忌',
        ...palaces.map(termOf),
      ),
  },

  vedic: {
    ...EN.vedic,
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
    nak: (n, cls) => withTerm(`a ${NAK_PLAIN[cls]} star group`, `${NAKSHATRAS[n]} nakshatra, ${EN.vedic.nakClass[cls]}`),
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
  },
}

/** The Flying Stars almanac verdicts (systems/flyingstars/words.ts) with their Chinese terms taken out. */
function fsPlain(s: string): string {
  return s
    .replace(/, though it is a 閉 Close day, so keep it simple/, ', but it is a “closing” day, so keep it simple')
    .replace(/^閉 Close day: /, 'a “closing” day: ')
    .replace(/^破 Destruction day \(月破\): /, 'the month’s breaking day: ')
    .replace(/a good officer, but/, 'a good day in the 12-day cycle, but')
    .replace(/^the almanac lists (.+) as suitable(.*)$/, (_, ws: string, rest: string) => withTerm(`the almanac marks today good for ${ws.split(', ').map((w) => enActivity(w).toLowerCase()).join(', ')}${rest}`, `宜 ${ws.split(', ').join(' ')}`))
    .replace(/the almanac says avoid (.+)$/, (_, ws: string) => withTerm(`the almanac says avoid ${ws.split(', ').map((w) => enActivity(w).toLowerCase()).join(', ')}`, `忌 ${ws.split(', ').join(' ')}`))
}
