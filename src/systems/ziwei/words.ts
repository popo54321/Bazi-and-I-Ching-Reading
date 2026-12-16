// Every word of the Zi Wei Dou Shu reading, kept apart from the rules in
// reading.ts. English is here; Thai is in words.th.ts with the same shape.
// The reading code picks one set with pick(ZIWEI_WORDS, lang).
import type { Lang } from '../../i18n/lang'
import type { Pattern } from './patterns'
import { PLAIN_AREA, PLAIN_BODY, PLAIN_STAR, plainCare, plainGood, plainIn, plainPattern, plainPeriod, type PlainStar } from './plainTexts'
import { AUX_TEXT, BRIGHT_TEXT, HUA_TEXT, MAIN_STAR_TEXT, MINOR_TEXT, PAIR_TEXT, PALACE_TEXT, type AuxText, type MainStarText, type PalaceText } from './texts'
import { dayReasonText, lunarText, noteText, type Bureau, type Brightness, type DayReason, type Hua, type LunarDate, type MainStar, type PalaceName, type ZiweiNote } from './ziwei'
import { TH } from './words.th'

/** A lunar date, as the chart input holds it. */
export interface LunarFacts {
  yearStem: string
  yearBranch: string
  month: number
  day: number
  isLeap: boolean
}

export interface ZiweiWords {
  /** "a, b and c" in this language. */
  list: (xs: string[]) => string
  mainStar: Record<MainStar, MainStarText>
  /** The first of a star's strengths, for the advice section. */
  strengthBrief: Record<MainStar, string>
  pair: Record<string, string>
  aux: Record<string, AuxText>
  minor: Record<string, string>
  bright: Record<Brightness, string>
  hua: Record<Hua, { en: string; short: string; text: string }>
  palace: Record<PalaceName, PalaceText>
  bureau: Record<Bureau['n'], string>
  plainStar: Record<MainStar, PlainStar>
  plainArea: Record<PalaceName, { area: string; short: string }>
  plainIn: (star: MainStar, palace: PalaceName) => string
  plainBody: Partial<Record<PalaceName, string>>
  plainGood: (p: PalaceName) => string
  plainCare: (p: PalaceName) => string
  plainPeriod: (p: PalaceName) => string
  plainPattern: (p: Pattern) => string
  patternName: (p: Pattern) => string
  patternText: (p: Pattern) => string
  auxPlain: Record<string, string>
  bodyTheme: Partial<Record<PalaceName, string>>
  note: (n: ZiweiNote) => string
  dayReason: (r: DayReason) => string
  lunarText: (l: LunarFacts) => string
  /** "15 February 2026". */
  date: (day: number, month: number, year: number) => string
  /** "1994 to 2003". */
  years: (from: number, to: number) => string
  schoolNote: string

  /** "命宮 Life palace", the palace's full label. */
  palaceLabel: (p: PalaceName) => string
  /** "遷移 palace", a short reference. */
  palaceRef: (p: PalaceName) => string
  brightNote: (kind: 'strong' | 'weak', bright: string) => string
  /** "a natural leader", or "a mix of a natural leader and a steady, reliable keeper". */
  who: (likes: string[]) => string
  gifts: (g: string[]) => string
  areaNone: string
  luckyPlain: string

  palaceP: {
    head: (label: string, gz: string, theme: string) => string
    star: (label: string, bright: string | undefined, text: string, note: string) => string
    borrowed: (opp: PalaceName, lines: string[]) => string
    auxItem: (name: string, en: string, text: string) => string
    helpful: (items: string[]) => string
    testing: (items: string[]) => string
    hua: (name: string, hua: Hua, en: string, text: string) => string
    minorItem: (name: string, text: string) => string
    minor: (items: string[]) => string
    body: string
  }
  core: {
    title: string
    plainTitle: string
    p1: (o: { lunar?: string; hour: string; gz: string; bodyBranch: string; body: PalaceName; bureau: string; bureauEn: string; ziweiBranch: string; n: number }) => string
    p2: string
    plain1: string
    plain2: (who: string, later: string) => string
    laterSame: string
    later: (area: string) => string
    plain3: (o: { year: number; began: boolean; notes: boolean }) => string
  }
  life: {
    title: string
    plainTitle: string
    empty: (o: { gz: string; oppLabel: string; oppBranch: string; stars: string[] }) => string
    holds: (gz: string, items: string[]) => string
    star: (o: { label: string; gloss: string; nature: string; strengths: string; watch: string; note: string }) => string
    auxItem: (name: string, en: string, text: string) => string
    aux: (items: string[]) => string
    facing: (name: PalaceName, mains: string[]) => string
    trines: (facing: string[]) => string
    rulers: (ming: string, shen: string) => string
    plain1: (o: { who: string; nature?: string; borrowed: boolean }) => string
    plain2: (o: { gifts: string; watch?: string; tone: 'strong' | 'weak' | null }) => string
  }
  body: {
    title: string
    plainTitle: string
    themeFallback: (p: PalaceName) => string
    sameLine: string
    plain1: (pull: string) => string
    plainFallback: (area: string) => string
  }
  palaces: {
    title: string
    plainTitle: string
    strong: (a0: string, a1: string | undefined, line: string) => string
    noStrong: string
    hard: (area: string, care: string) => string
    noHard: string
    loveWork: (love: string, work: string) => string
  }
  sihua: {
    title: string
    plainTitle: string
    intro: (stem: string) => string
    line: (o: { hua: Hua; en: string; star: string; label: string; text: string; general: string }) => string
    together: (lu: PalaceName, ji: PalaceName) => string
    plain1: (area: string, good: string) => string
    plain2: (a1: string, a2: string) => string
    plain3: (area: string, care: string) => string
  }
  patterns: {
    title: string
    plainTitle: string
    intro: string
    none: string
    bullet: (name: string, en: string, text: string) => string
    weakened: (harsh: string[]) => string
    plainCount: (n: number) => string
    plainWeakened: string
    plainNone: string
  }
  decade: {
    title: string
    plainTitle: string
    childTitle: string
    childPlainTitle: string
    next: string
    tone: (items: string[]) => string
    toneEmpty: (opp: PalaceName) => string
    outside: string
    p1: (o: { start: number; end: number; years: string; label: string; gz: string; period: string; tone: string }) => string
    p2: (o: { stem: string; luStar: string; luWhere: string; luText: string; jiStar: string; jiWhere: string; jiText: string }) => string
    plain1: (o: { years: string; period: string; gift?: string }) => string
    plain2: (lu?: string, ji?: string) => string
    plainNext: (year: number, period: string) => string
    child: (n: number, p: PalaceName) => string
    childPlain: (year: number, area: string) => string
  }
  year: {
    title: (thisYear: boolean, gz: string) => string
    plainTitle: (thisYear: boolean) => string
    p1: (o: { gz: string; start: string; end: string; age: number; label: string; branch: string; period: string; stars: string[]; colour: string }) => string
    huaItem: (hua: Hua, star: string, p: PalaceName, text: string) => string
    hua: (stem: string, items: string[]) => string
    minor: (label: string, period: string) => string
    inDecade: (childhood: boolean, p: PalaceName) => string
    plain1: (o: { start: string; end: string; period: string; tone: 'favourable' | 'challenging' | 'mixed' }) => string
    plain2: (lu: string, ji: string, care: string) => string
    plainMinor: (area: string) => string
  }
  advice: {
    title: string
    plainTitle: string
    buildItem: (name: string, brief: string) => string
    build: (items: string[]) => string
    luck: (p: PalaceName, theme: string) => string
    lesson: (p: PalaceName, theme: string) => string
    note: string
    plain1: (gifts: string) => string
    plain2: (lu: string, ji: string) => string
    plain3: (tip?: string) => string
  }
  headline: (o: { branch: string; stars: string; borrowed: boolean; bureau: string; body: PalaceName }) => string
  plainHeadline: (o: { borrowed: boolean; who: string; body: PalaceName }) => string
}

const list = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)
const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1)
const lc = (x: string) => x.charAt(0).toLowerCase() + x.slice(1)
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const byStar = <T,>(f: (s: MainStar) => T) => Object.fromEntries((Object.keys(MAIN_STAR_TEXT) as MainStar[]).map((s) => [s, f(s)])) as Record<MainStar, T>

export const EN: ZiweiWords = {
  list,
  mainStar: MAIN_STAR_TEXT,
  strengthBrief: byStar((s) => MAIN_STAR_TEXT[s].strengths.split(',')[0]),
  pair: PAIR_TEXT,
  aux: AUX_TEXT,
  minor: MINOR_TEXT,
  bright: BRIGHT_TEXT,
  hua: HUA_TEXT,
  palace: PALACE_TEXT,
  bureau: { 2: 'Water 2', 3: 'Wood 3', 4: 'Metal 4', 5: 'Earth 5', 6: 'Fire 6' },
  plainStar: PLAIN_STAR,
  plainArea: PLAIN_AREA,
  plainIn,
  plainBody: PLAIN_BODY,
  plainGood,
  plainCare,
  plainPeriod,
  plainPattern,
  patternName: (p) => p.en,
  patternText: (p) => p.text,
  auxPlain: {
    擎羊: 'There is a sharp edge in you that gives real drive when you steer it well.',
    陀羅: 'You can hesitate or get bogged down at times, and patience is what gets you moving.',
    火星: 'You can be hasty and quick to flare, so count to ten before big decisions.',
    鈴星: 'You can carry hidden tension, so find a regular way to let off steam.',
    地空: 'You have original ideas, but things you grip too tightly can slip away.',
    地劫: 'Money can go out suddenly, so keep a cushion of savings.',
    祿存: 'You are careful with money and good at building steady income.',
    天馬: 'You have a restless streak and do well with travel and change.',
  },
  bodyTheme: {
    命宮: 'Body and Life share a palace (命身同宮): you are very much yourself all through life, with a strong, single direction.',
    夫妻: 'Your Body palace is in the Spouse palace: partnership becomes central in later life, and your partner shapes you a lot.',
    財帛: 'Your Body palace is in the Wealth palace: earning and managing money become a main concern as you grow older.',
    遷移: 'Your Body palace is in the Travel palace: you are often on the move, and life away from home shapes you.',
    官祿: 'Your Body palace is in the Career palace: work becomes your identity in later life.',
    福德: 'Your Body palace is in the Wellbeing palace: inner peace, interests and enjoyment matter more as you age.',
  },
  note: noteText,
  dayReason: dayReasonText,
  lunarText: (l) => lunarText({ ...l, year: 0 } as LunarDate),
  date: (d, m, y) => `${d} ${MONTHS[m - 1]} ${y}`,
  years: (a, b) => `${a} to ${b}`,
  schoolNote:
    'This chart follows the 三合 (San He) method used by most modern software: the year starts at Chinese New Year, days 1 to 15 of a leap month count as that month and days 16 onward as the next, and the 庚 stem uses the common 陽武陰同 table (some schools put 化科 on 天府 or 天同 instead).',

  palaceLabel: (p) => `${p} ${PALACE_TEXT[p].en} palace`,
  palaceRef: (p) => `${p} palace`,
  brightNote: (kind, b) => (kind === 'strong' ? ` It is ${b} here, so its good side shows easily.` : ` It is ${b} here, so its gifts take more effort to bring out.`),
  who: (likes) => (likes.length > 1 ? `a mix of ${list(likes)}` : (likes[0] ?? 'someone shaped by circumstance')),
  gifts: (g) => (g.length > 1 ? `${g.slice(0, -1).join('; ')}, as well as ${g[g.length - 1]}` : (g[0] ?? 'adaptability')),
  areaNone: 'This area is shaped mostly by what you make of it.',
  luckyPlain: 'Helpful people and good learning tend to come your way.',

  palaceP: {
    head: (label, gz, theme) => `${label} (${gz}): ${theme}.`,
    star: (label, bright, text, note) => `${label}${bright ? `, ${bright}` : ''}: ${text}${note}`,
    borrowed: (opp, lines) => `No main star sits here, so it borrows from the opposite ${opp} palace (借星): ${lines.join(' ')} Borrowed stars act more softly, so this area is shaped more by the minor stars and by what you make of it.`,
    auxItem: (name, en, text) => `${name} (${en}, ${text})`,
    helpful: (items) => `Helpful stars: ${list(items)}.`,
    testing: (items) => `Testing stars: ${list(items)}.`,
    hua: (name, h, en, text) => `${name} carries 化${h} (${en}): ${text}.`,
    minorItem: (name, text) => `${name} (${text})`,
    minor: (items) => `Minor stars: ${list(items)}.`,
    body: 'Your 身宮 (Body palace) is here too, so this area grows in weight as you get older.',
  },
  core: {
    title: 'Your chart at a glance',
    plainTitle: 'Your reading in brief',
    p1: (o) =>
      `Born ${o.lunar ?? ''}${o.lunar !== undefined ? ', ' : ''}${o.hour} hour. Your 命宮 (Life palace) is in ${o.gz} and your 身宮 (Body palace) in ${o.bodyBranch}, in the ${o.body} palace. Your 五行局 (element bureau) is ${o.bureau} (${o.bureauEn}), which sets where 紫微 lands (${o.ziweiBranch}) and when your first ten-year period starts (nominal age ${o.n}).`,
    p2: 'The Life palace shows who you are. The Body palace shows where life pulls you more and more after about 30. The other eleven palaces each cover one area of life and are counted round the board from the Life palace.',
    plain1: 'This reading maps twelve areas of your life, from love and money to health and home, using the date and hour you were born.',
    plain2: (who, later) => `At heart you are ${who}. ${later}`,
    laterSame: 'You stay true to that all through life.',
    later: (area) => `As you get older, life pulls you more and more towards ${area}.`,
    plain3: (o) => `Life moves in ten-year chapters, each with its own focus. Your first chapter ${o.began ? 'began' : 'begins'} in about ${o.year}.${o.notes ? ' Your birth date or time sits near a boundary, so the detail explains how it was counted.' : ''}`,
  },
  life: {
    title: 'Life palace and character',
    plainTitle: 'Your core nature',
    empty: (o) =>
      `Your 命宮 (Life palace) in ${o.gz} has no main star (命無正曜). The rule is to borrow the stars of the opposite palace, your ${o.oppLabel} in ${o.oppBranch}: ${list(o.stars)}. Borrowed stars work more softly, so you are more adaptable than a person with them in the Life palace itself, more shaped by surroundings and the people near you, and often at your best away from home.`,
    holds: (gz, items) => `Your 命宮 (Life palace) is in ${gz}, holding ${list(items)}.`,
    star: (o) => `${o.label}, ${o.gloss}: you are ${o.nature}. Strengths: ${o.strengths}. Watch for ${o.watch}.${o.note}`,
    auxItem: (name, en, text) => `${name} (${en}), which ${text}`,
    aux: (items) => `Also in the Life palace: ${list(items)}.`,
    facing: (name, mains) => `${name} (${mains.length ? mains.join(' ') : 'no main star'})`,
    trines: (facing) =>
      `A palace is read together with its 三方四正 (three sides and four squares): the two trines and the opposite palace. Facing your Life palace are your ${list(facing)}. Together they describe how you act (Career), what you gain (Wealth) and how the world meets you (Travel).`,
    rulers: (ming, shen) => `Your 命主 (Life ruler) is ${ming} and your 身主 (Body ruler) is ${shen}; these are the stars to watch when they are lit up by the years.`,
    plain1: (o) => `You are ${o.who}. ${o.nature ?? ''}${o.borrowed ? ' You are also more adaptable than most, shaped by the people and places around you, and often at your best away from home.' : ''}`.trim(),
    plain2: (o) =>
      `Your gifts are ${o.gifts}. Watch out for ${o.watch ?? 'drifting'}.${o.tone === 'strong' ? ' These qualities come out easily for you.' : o.tone === 'weak' ? ' These gifts take a bit more effort to bring out, so be patient with yourself.' : ''}`,
  },
  body: {
    title: 'Body palace',
    plainTitle: 'Where life pulls you later on',
    themeFallback: (p) => `Your Body palace is in the ${p} palace.`,
    sameLine: 'Your core nature, described above, simply deepens with age.',
    plain1: (pull) => `${pull} This pull grows stronger from around your thirties.`,
    plainFallback: (area) => `As you get older, ${area} matters more and more.`,
  },
  palaces: {
    title: 'The twelve palaces',
    plainTitle: 'Each area of your life',
    strong: (a0, a1, line) => `Your strongest area is ${a0}${a1 ? `, followed by ${a1}` : ''}. ${line}`,
    noStrong: 'No single area of your life stands out as especially easy, so steady effort pays everywhere.',
    hard: (area, care) => `The area that asks for most care is ${area}. ${cap(care)}.`,
    noHard: 'No area of your life is marked as especially hard.',
    loveWork: (love, work) => `${love} At work, ${lc(work)}`,
  },
  sihua: {
    title: 'The four transformations',
    plainTitle: 'Where life flows, and where it sticks',
    intro: (stem) => `Your birth year stem ${stem} turns four stars into carriers of 化祿 (Prosperity), 化權 (Power), 化科 (Fame) and 化忌 (Obstacle). They show where life flows easily and where it asks for work.`,
    line: (o) => `化${o.hua} (${o.en}) on ${o.star} in your ${o.label}: ${cap(o.text)}. In general this ${o.general}.`,
    together: (lu, ji) =>
      `Read together: your easiest gains come through the ${lu} ${PALACE_TEXT[lu].en.toLowerCase()} area, and your life lesson lies in the ${ji} ${PALACE_TEXT[ji].en.toLowerCase()} area. 化忌 is not bad luck as such; it marks where you care most and so where you can get stuck.`,
    plain1: (area, good) => `Your easiest luck lies in ${area}. ${cap(good)}.`,
    plain2: (a1, a2) => `You gain influence through ${a1}, and a good name through ${a2}.`,
    plain3: (area, care) => `Your main life lesson lies in ${area}. ${cap(care)}. This is not bad luck; it marks what you care about most, so go gently there.`,
  },
  patterns: {
    title: 'Chart patterns',
    plainTitle: 'Special combinations',
    intro: 'Patterns are star combinations the classics name. Only those your chart actually meets are listed. A pattern raises or lowers the level of the chart; it does not decide it alone.',
    none: 'Your chart does not meet the conditions of the best-known named patterns. That is common and not a bad sign: the reading then rests on the palaces and transformations above.',
    bullet: (name, en, text) => `${name} (${en}): ${text}`,
    weakened: (harsh) => `Your Life palace and its trines also hold ${list(harsh)}. Classical texts say such stars weaken a good pattern (破格), so its promise tends to come through effort and patience rather than ease.`,
    plainCount: (n) => `The old books single out ${n === 1 ? 'one special combination' : `${n} special combinations`} in your birth map.`,
    plainWeakened: 'Some tougher influences sit close to your core, so these promises tend to come through effort and patience rather than ease.',
    plainNone: 'Your birth map does not have any of the famous named combinations. That is common and not a bad sign; the rest of the reading tells your story.',
  },
  decade: {
    title: 'Your current ten-year period',
    plainTitle: 'Your current ten-year chapter',
    childTitle: 'Childhood period',
    childPlainTitle: 'Your early childhood years',
    next: 'Next:',
    tone: (items) => `The stars here set its tone: ${list(items)}.`,
    toneEmpty: (opp) => `It has no main star, so it borrows from the opposite ${opp} palace and the decade is shaped by circumstances more than by one strong drive.`,
    outside: 'outside the chart',
    p1: (o) => `Nominal ages ${o.start} to ${o.end} (about ${o.years}): your ten-year period (大限) is in the ${o.label} (${o.gz}). This decade ${o.period}. ${o.tone}`,
    p2: (o) => `The decade's stem ${o.stem} sends 化祿 to ${o.luStar} in your ${o.luWhere} (${o.luText}) and 化忌 to ${o.jiStar} in your ${o.jiWhere} (${o.jiText}). Lean into the first and handle the second with patience.`,
    plain1: (o) => `From about ${o.years}, this ten-year chapter ${o.period}. ${o.gift ? `It rewards ${o.gift}.` : 'It is shaped more by circumstances than by one strong drive, so stay flexible.'}`,
    plain2: (lu, ji) => [lu ? `Good things flow through ${lu}, so lean into it.` : '', ji ? `Go gently with ${ji}.` : ''].filter(Boolean).join(' ') || 'Take each year as it comes.',
    plainNext: (year, period) => `From about ${year}, the next chapter ${period}.`,
    child: (n, p) => `Before the first ten-year period starts at nominal age ${n}, the childhood rule (童限) uses the ${p} palace this year.`,
    childPlain: (year, area) => `These are the early childhood years, before the first ten-year chapter begins in about ${year}. For now the focus this year is ${area}.`,
  },
  year: {
    title: (thisYear, gz) => `${thisYear ? 'This year' : 'Next year'}: ${gz}`,
    plainTitle: (thisYear) => `${thisYear ? 'This year' : 'Next year'} for you`,
    p1: (o) =>
      `The ${o.gz} year runs from ${o.start} to ${o.end} (Chinese New Year to New Year). You are ${o.age} by Chinese reckoning. The year's palace (流年命宮) is your ${o.label} in ${o.branch}, so this year ${o.period}. ${o.stars.length ? `Its stars, ${list(o.stars)}, colour the year: ${o.colour}` : 'It has no main star, so the year follows the opposite palace and outside events more than your own push.'}`,
    huaItem: (h, star, p, text) => `化${h} on ${star} falls in your ${p} palace (${text})`,
    hua: (stem, items) => `The year's four transformations (流年四化) from the stem ${stem}: ${items.join('; ')}.`,
    minor: (label, period) => `Your one-year minor period (小限) is in the ${label}, which adds a second theme: it ${period}.`,
    inDecade: (childhood, p) => `This year sits inside your ${childhood ? 'childhood period (童限)' : 'ten-year period'} in the ${p} palace, which sets the background mood.`,
    plain1: (o) =>
      `From ${o.start} to ${o.end}, the year ${o.period}. ${o.tone === 'favourable' ? 'On balance it is a helpful year, so use it to push ahead.' : o.tone === 'challenging' ? 'It is a year to go steadily and protect what you have.' : 'It is a mixed year, with gains and pressures that roughly balance out.'}`,
    plain2: (lu, ji, care) => `Good things flow through ${lu} this year. Go carefully with ${ji}. ${cap(care)}.`,
    plainMinor: (area) => `A second theme running through the year is ${area}.`,
  },
  advice: {
    title: 'Practical advice',
    plainTitle: 'What to do with all this',
    buildItem: (name, brief) => `${name} gives ${brief}`,
    build: (items) => `Build on your Life stars: ${list(items)}. Choose work and roles where these are used every day.`,
    luck: (p, theme) => `Your natural luck runs through the ${p} palace (化祿): ${theme}. Invest time there.`,
    lesson: (p, theme) => `Your lesson sits in the ${p} palace (化忌): ${theme}. Go slowly, keep things in writing and do not let worry run the show.`,
    note: 'Zi Wei readings are tendencies, not fixed fate. The tradition itself says the chart shows the weather; how you sail is up to you.',
    plain1: (gifts) => `Lean on what you do best: ${gifts}. Choose work and roles that use these strengths every day.`,
    plain2: (lu, ji) => `Put time into ${lu}, where luck comes most naturally. With ${ji}, go slowly, keep things in writing and do not let worry run the show.`,
    plain3: (tip) => `${tip ?? ''} Treat all of this as a weather forecast, not fixed fate: how you sail is up to you.`.trim(),
  },
  headline: (o) => `${o.branch} Life palace${!o.borrowed ? ` with ${o.stars}` : ` (empty, borrowing ${o.stars})`}, ${o.bureau}, Body palace in ${o.body}`,
  plainHeadline: (o) => `You are ${o.borrowed ? 'adaptable, and at heart' : 'at heart'} ${o.who}, ${o.body === '命宮' ? 'true to yourself all through life' : `drawn more to ${PLAIN_AREA[o.body].short.toLowerCase()} with age`}.`,
}

export const ZIWEI_WORDS: Record<Lang, ZiweiWords> = { en: EN, th: TH }
