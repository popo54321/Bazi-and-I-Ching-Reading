// Plain English for the Good days screen (ROADMAP 8e). Same shape as EN in words.ts: every
// reason, note and label leads with everyday words (why the day or hour is good or bad for
// this, and what to do), and the art's own term follows after the TERM mark (term.ts), for the
// screen to show in small grey type. Entries left as EN were plain already. Calendar files,
// Export and Today keep using EN, so their text does not change.
import { enActivity } from '../almanac'
import { BRANCH_INFO, type Branch, type Element, type PillarName } from '../../core/ganzhi'
import type { Role } from '../purposes'
import { THAI_GD_PLAIN_EN } from '../../arts/thai/goodDaysWords'
import { PALACE_EN, STARS, type Rokuyo, type Star } from '../../systems/ninestar/ninestar'
import { NUMEROLOGY_GD_PLAIN_EN } from '../../arts/numerology/goodDaysWords'
import type { Hua, PalaceName } from '../../systems/ziwei/ziwei'
import { ANIMAL, EN, HOUR_GOD_EN, KOKU, ROKUYO_EN, SI_KO, type FsMansion, type GoodDaysWords } from './words'
import { addTerm, cap, joinTermed, pt, termOf, textOf, withTerm } from './term'
import { WESTERN_GD_PLAIN_EN } from '../../arts/western/goodDaysWords.plain'
import { VEDIC_GD_PLAIN_EN } from '../../arts/vedic/goodDaysWords.plain'

const rk = (r: Rokuyo) => `${r} ${ROKUYO_EN[r]}`
const animal = (b: Branch) => BRANCH_INFO[b].animal
const lowerActs = (terms: string[]) => terms.map(enActivity).join(', ').toLowerCase()
const dirs = (ps: string[]) => ps.map((p) => PALACE_EN[p as keyof typeof PALACE_EN]).join(', ')
const godTerm = (lucky: boolean, god: string) => `${lucky ? '黃道 Yellow Path' : '黑道 Black Path'}, ${god} ${HOUR_GOD_EN[god] ?? ''}`.trim()
/** The 子 hour's two halves, in words. */
const ziPart = (branch: Branch, part: -1 | 0 | 1, late: string) => (part === 1 ? `, ${late}` : branch === '子' ? ', early part' : '')

/** What each Ten Gods role brings, in everyday words. */
const ROLE: Record<Role, string> = { Wealth: 'money', Output: 'ideas and results', Influence: 'standing and authority', Resource: 'support and learning', Companion: 'friends and allies' }
const PILLAR: Record<PillarName, string> = { year: 'birth year', month: 'birth month', day: 'birth day', hour: 'birth hour' }
/** Each Ming Gua direction's gift, in everyday words. */
const MANSION: Record<FsMansion, string> = { shengQi: 'success', tianYi: 'health', yanNian: 'relationships', fuWei: 'calm' }
const MANSION_ZH: Record<FsMansion, string> = { shengQi: '生氣', tianYi: '天醫', yanNian: '延年', fuWei: '伏位' }
/** The Zi Wei palaces as the parts of life they cover. */
export const PALACE_PLAIN: Record<PalaceName, string> = {
  命宮: 'self', 兄弟: 'brothers, sisters and peers', 夫妻: 'love and marriage', 子女: 'children', 財帛: 'money', 疾厄: 'health',
  遷移: 'travel and life away from home', 交友: 'friends and helpers', 官祿: 'work and career', 田宅: 'home and property', 福德: 'peace of mind', 父母: 'parents',
}
const HUA_PLAIN: Record<Hua, string> = { 祿: 'gain', 權: 'power', 科: 'recognition', 忌: 'an obstacle' }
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

  thai: THAI_GD_PLAIN_EN,

  western: WESTERN_GD_PLAIN_EN,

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

  numerology: NUMEROLOGY_GD_PLAIN_EN,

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

  vedic: VEDIC_GD_PLAIN_EN,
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
